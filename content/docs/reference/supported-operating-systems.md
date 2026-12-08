---
title: "Supported Operating Systems"
description: "The Linux distributions the SysWard agent manages, grouped by package manager."
lead: ""
date: 2026-07-09T00:00:00+00:00
lastmod: 2026-07-09T00:00:00+00:00
draft: false
images: []
menu:
  docs:
    parent: "reference"
weight: 10
toc: true
---

The SysWard Linux agent identifies your distribution from
`/etc/os-release`. It manages packages using each distribution's native package
manager:

| Family | Distributions | Package manager |
| --- | --- | --- |
| Debian | Debian, Ubuntu | `apt` |
| RHEL | Red Hat Enterprise Linux, CentOS, Rocky Linux, AlmaLinux, Oracle Linux, Amazon Linux, Fedora | `yum` / `dnf` |
| SUSE | SUSE Linux Enterprise, openSUSE | `zypper` |
| Arch | Arch Linux, Manjaro | `pacman` |

Package holds are honored per package manager (`apt-mark hold`, `yum`/`dnf`
versionlock, and the equivalents), so the packages you
[hold](/docs/using-sysward/agents/) stay pinned during upgrades.

The agent also runs on Apple Silicon and Intel Macs
([install on a Mac](/docs/getting-started/install/#install-on-a-mac)) and on
x64 Windows 11 25H2 and 26H2 and Windows Server 2019, 2022, and 2025
([install on Windows](/docs/getting-started/windows/)).

{{< alert icon="💡" text="For Linux, make sure your servers run a supported distribution with its standard package manager available." >}}
