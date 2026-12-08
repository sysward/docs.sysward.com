---
title: "Scanner imports"
description: "Upload a vulnerability scanner's CSV export and see its findings beside what SysWard knows about your hosts."
lead: ""
date: 2026-12-08T00:00:00+00:00
lastmod: 2026-12-08T00:00:00+00:00
draft: false
images: []
menu:
  docs:
    parent: "using-sysward"
weight: 57
toc: true
---

If you run a vulnerability scanner as well as SysWard, you can upload the scanner's
CSV export. SysWard matches the hosts in the file to your SysWard hosts and shows each
finding beside what it knows: whether it sees the same CVE on the host, and whether a
fixed package version is published. Open **Scanner imports** in the sidebar.

An import changes nothing on your hosts. It is a second list to compare with, and it
does not add CVEs to the **CVE Alerts** page.

## Upload an export

1. In your scanner, export the findings as CSV (UTF-8).
2. Open **Scanner imports**.
3. Choose the file. Leave **Scanner** on **Recognise from the file**, or choose the
   scanner if the file is not recognised.
4. Click **Upload**.

Owners and patch operators can upload and delete imports. Read-only members can read
them. See [Roles](/docs/account-billing/roles/).

## Supported exports

SysWard recognises the layout from the column headers.

| Scanner | Export | Columns SysWard reads |
| --- | --- | --- |
| Tenable | Nessus and Tenable Vulnerability Management CSV | `Plugin ID`, `CVE`, `Host` (or `DNS Name`, `NetBIOS Name`, `IP Address`), `Risk`, `CVSS v3.0 Base Score`, `Name` |
| Qualys | VM scan report CSV | `QID`, `CVE ID`, `DNS` (or `FQDN`, `NetBIOS`), `IP`, `Severity`, `CVSS3.1 Base`, `Title` |
| Rapid7 | InsightVM CSV export | `Vulnerability CVE IDs`, `Asset Names`, `Asset IP Address`, `Vulnerability Severity Level`, `Vulnerability CVSS Score`, `Vulnerability Title` |
| CrowdStrike | Falcon Spotlight CSV | `CVE ID`, `Hostname`, `LocalIP`, `Severity`, `Base Score`, `Product` |
| Any other | A CSV with one finding per row | A host name or address column (`host`, `hostname`, `asset`, `dns`, `fqdn`, `ip`) and a CVE column (`cve`, `cve id`, `cves`). Optional: `severity`, `cvss`, `title`. |

A minimal file that SysWard accepts:

```csv
host,cve,severity,cvss,title
web-01.example.com,CVE-2024-6387,high,8.1,OpenSSH regreSSHion
10.20.0.14,CVE-2023-4911,high,7.8,glibc Looney Tunables
```

A cell can hold several CVE IDs, separated by commas, semicolons, or spaces. A CVE ID
counts when its year is 1999 or later and not in the future.

## What is kept and what is skipped

A finding is one CVE on one host. The same CVE on the same host on several rows (for
example on several ports) is one finding.

A row is skipped, and counted under **Rows skipped**, when:

- it names no CVE ID (configuration checks and informational plugins), or
- it names no host and no address, or
- the scanner marks it as fixed, closed, or not vulnerable.

Vendor risk ratings such as Tenable VPR, Qualys TruRisk, and CrowdStrike ExPRT are
not imported.

## How hosts are matched

Each host in the file is matched to at most one of your SysWard hosts, in this order:

1. The full host name, without regard to case, against the host's name and its custom
   name.
2. The address, against the addresses the agent reports for the host's network
   interfaces.
3. The short name (the part before the first dot), when the file or SysWard has only
   the short name.

SysWard does not guess:

- If a name or an address fits two of your hosts, it matches neither.
- If the name is one of your hosts and the address belongs to a different one, it
  matches neither.
- A name that every machine has, such as `localhost`, is never matched by name. A row
  with such a name is listed and matched by its address.

Hosts that match nothing are listed under **Hosts not in SysWard**. These are machines your
scanner sees that have no SysWard agent.

## Read an import

The import's page shows:

- **Findings**, **CVEs**, **Hosts in SysWard** (matched hosts out of all hosts in the
  file), **Rows read**, and **Rows skipped**.
- **Hosts not in SysWard**, with the number of findings on each.
- **Findings by CVE**, highest [risk score](/docs/using-sysward/cves/#the-risk-score)
  first. For each CVE you see the risk score, the CVSS score, the severity, the
  scanner's title, the number of hosts the scanner reported, and what SysWard knows.

The **In SysWard** column reads one of:

| Text | Meaning |
| --- | --- |
| Found by SysWard on 2 of 3 matched hosts; a fix is published for 2 | SysWard has the same CVE open on two of the matched hosts, and both can be patched now. |
| Found by SysWard on 1 of 1 matched host; no fix is published yet | SysWard sees it, and the distribution has not published a fixed package. |
| Not found by SysWard on the 3 matched hosts | The scanner reports it and SysWard does not. Common reasons: the finding is in software that was not installed from a package, the distribution has already patched it in a backport, or the host has not checked in since. |
| None of its hosts are in SysWard | Every host the scanner names for this CVE is unmatched. |

When SysWard has the CVE, its ID links to the CVE on the **CVE Alerts** page, where
you patch it as usual.

The CVSS score shown is the one from the National Vulnerability Database when SysWard
has it, and otherwise the score in the file. For a CVE that only your scanner reports,
SysWard looks up the CVSS score and EPSS at its next daily refresh, a few thousand new
CVEs each day, so the risk scores of a new import can change over the following days.

## Limits

- A file can be up to 10 MB, 200,000 rows, and 50,000 findings. Export fewer assets at
  a time if yours is larger.
- The file must be UTF-8 CSV text with commas between the columns. Spreadsheet files
  (`.xlsx`), compressed files, and UTF-16 text are refused.
- The header row must be within the first 40 lines of the file.
- SysWard keeps your 10 most recent imports. Uploading another removes the oldest.
- Your organization can run one upload at a time and start 6 a minute. When SysWard
  is busy reading other uploads it asks you to retry in a few seconds.

When a file is refused, nothing from it is stored and the page says why.

## Delete an import

Click **Delete** beside the import and confirm. The import and its findings are
removed. Nothing on your hosts changes.

## Uploads in the audit log

Every upload and deletion is recorded in the
[audit log](/docs/account-billing/audit-log/) with the file's name, the scanner, and
the member or API token that made it.

## Upload from a script

The [REST API](/docs/integrations/api/#import-a-scanner-export) accepts the same
files, so a scheduled job can upload each new export. An assistant connected through
[MCP](/docs/integrations/mcp/) can list and read imports.
