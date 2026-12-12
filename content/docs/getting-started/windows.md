---
title: "Install the agent on Windows"
description: "Download, verify, and install the SysWard agent on a Windows host."
lead: ""
date: 2026-12-07T00:00:00+00:00
lastmod: 2026-12-07T00:00:00+00:00
draft: false
images: []
menu:
  docs:
    parent: "getting-started"
    identifier: "install-agent-windows"
weight: 30
toc: true
---

The SysWard Windows agent runs as a Windows service. It reports installed
software, pending Windows updates, and reboot status, and it installs updates
through Windows Update. For what you can do with a Windows host once it reports,
see [Windows hosts](/docs/using-sysward/windows/).

## Supported versions

The agent runs on x64 editions of:

- Windows 11 25H2 and 26H2
- Windows Server 2019, 2022, and 2025

Use an activated Windows installation or an active evaluation.

## What you need

- An elevated Windows PowerShell session on the host (Run as administrator).
- An owner or patch operator signed in to SysWard. The **Install Agent** page
  shows the commands with your API key and the publisher name filled in. Choose
  **Windows** in its **Operating system** list.

If **Windows** is not in that list, the Windows agent is not yet available on your
SysWard. Contact support to ask when it will be.

The simplest way to install is to copy the commands from that page. The rest of
this page explains what they do.

## Download, verify, and install

The commands on the **Install Agent** page do three things: download the
installer into a new folder under `C:\Windows\Temp`, check its signature, and
run it only if the check passes. A new folder is used each time so that the file
that is checked is the file that was just downloaded.

```powershell
$expectedPublisher = 'PUBLISHER_FROM_THE_INSTALL_AGENT_PAGE'
$folder = Join-Path $env:SystemRoot ('Temp\sysward-' + [guid]::NewGuid())
New-Item -ItemType Directory -Path $folder | Out-Null
$installer = Join-Path $folder 'install-sysward.ps1'
Invoke-WebRequest -Uri 'https://github.com/sysward/windows-agent-source/releases/latest/download/install-sysward.ps1' -OutFile $installer
$signature = Get-AuthenticodeSignature -FilePath $installer
if ($signature.Status -eq 'Valid' -and $signature.TimeStamperCertificate -and $signature.SignerCertificate.Subject -ceq $expectedPublisher) {
    $env:SYSWARD_API_KEY = 'YOUR_API_KEY'
    powershell.exe -NoProfile -ExecutionPolicy RemoteSigned -File $installer -ServerUrl 'https://sysward.com'
} else {
    Write-Error 'The installer signature or publisher could not be verified. Do not run it.'
}
```

- `$expectedPublisher` is the publisher shown on the **Install Agent** page. The
  installer runs only when its signature is valid, is timestamped, and names
  exactly that publisher.
- `SYSWARD_API_KEY` is your organization's API key.
- `-ServerUrl` is `https://sysward.com`. On a self-hosted appliance, it is the
  appliance's HTTPS address.

If you see the error instead, do not run the installer. Download it again from
the **Install Agent** page's commands, and contact support if the check still
fails.

The installer runs the agent service as LocalSystem.

## Verify the installation

Open the [Agents](/docs/using-sysward/agents/) page. The host appears there
after its first check-in.

## Automatic agent upgrades

The agent's updater checks for a new release at startup and every 30 minutes. It
verifies the release manifest and the package SHA-256 before it replaces the
service. If the replacement fails to start or check in, the updater restores the
previous service.

## Uninstall

On the **Install Agent** page, choose **Windows**. The **Uninstall** section shows
the same download and signature check, and runs the installer with `-Uninstall`
only if the check passes:

```powershell
powershell.exe -NoProfile -ExecutionPolicy RemoteSigned -File $installer -Uninstall
```

This removes the agent service and the update task. The installer keeps the
enrollment settings and logs.
