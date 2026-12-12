---
title: "Windows hosts"
description: "What SysWard shows and does for a Windows host: updates, holds, vulnerabilities, reboot status, Chocolatey and WinGet."
lead: ""
date: 2026-12-07T00:00:00+00:00
lastmod: 2026-12-08T00:00:00+00:00
draft: false
images: []
menu:
  docs:
    parent: "using-sysward"
    identifier: "windows-hosts"
weight: 58
toc: true
---

A Windows host reports to SysWard through the Windows agent. To add one, see
[Install the agent on Windows](/docs/getting-started/windows/).

## What SysWard shows

- Installed software.
- Pending Windows updates.
- Whether the host needs a reboot.
- Chocolatey packages and machine-wide WinGet packages.

The host appears on the [Agents](/docs/using-sysward/agents/) page like any
other server.

## Install Windows updates

From the host's page you can install:

- selected updates,
- all pending updates, or
- security updates only.

The agent installs them through Windows Update, using the machine's update
policy. The job and its result appear on the
[Scheduled Jobs](/docs/using-sysward/scheduled_jobs/) and
[History](/docs/using-sysward/history/) pages.

## Hold an update

Hold an update to hide it in Windows Update so it is not installed. Release the
hold to unhide it.

## Reboot status

SysWard shows whether a Windows host needs a reboot, on the Agents page and on
the host's page.

## Vulnerabilities

SysWard matches each Windows host against Microsoft's security advisories and
lists the CVEs that apply to it on the host's page and under
[CVE alerts](/docs/using-sysward/cves/). Installed desktop applications are
matched against published CVEs as well.

## Chocolatey and WinGet

SysWard lists the Chocolatey packages and the machine-wide WinGet packages
installed on the host. When a newer version of one is available, it appears on
the host's **Pending** tab next to the Windows updates, in the **Chocolatey** or
**WinGet** section, with the installed version and the version it would move to.

Select **Upgrade** on a row to upgrade that package. **Apply updates** includes
these packages along with the Windows updates. The host installs exactly the
version shown. If a newer version is published before the job runs, the job
fails with "no longer offered" and the row shows the new version after the
host's next check-in.

### What WinGet upgrades need on the host

- Windows 11, or Windows Server 2025.
- PowerShell 7 and the `Microsoft.WinGet.Client` PowerShell module, both
  installed for all users under `C:\Program Files`.
- A version of the SysWard agent that reports WinGet upgrades. A host with an
  earlier agent lists its WinGet packages and offers no upgrades for them.

### Which WinGet packages are offered

A WinGet package is offered for upgrade when all of these are true:

- It is installed for the whole machine, not for one user.
- It comes from the `winget` community repository or another repository of the
  same type that the host is set up to use. Packages from the Microsoft Store
  are not offered.
- WinGet itself reports an upgrade for it.
- It is installed once on the host.

Upgrades run silently as the system account, with no one signed in. An
application that is open may need to be closed first; if its installer says the
application is in use, the job fails with that reason and nothing changes.

Through the [REST API](/docs/integrations/api/) and
[MCP](/docs/integrations/mcp/), name a WinGet package as it appears on the
Pending tab, for example `winget/7zip.7zip`.

## Not available on Windows

- Installing software that is not on the host yet. SysWard upgrades what is
  installed.
- Upgrading WinGet packages installed for one user, or from the Microsoft Store.
