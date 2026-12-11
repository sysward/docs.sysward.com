---
title: "CVEs"
description: "Review CVEs affecting your fleet, see every host a vulnerability touches, and apply fixes."
lead: ""
date: 2020-10-13T15:21:01+02:00
lastmod: 2026-12-08T00:00:00+00:00
draft: false
images: []
menu:
  docs:
    parent: "using-sysward"
weight: 50
toc: true
---

<a href="/images/cve_alerts.png" target=_blank><img src="/images/cve_alerts.png" alt="SysWard CVE Alerts table listing vulnerabilities across the fleet" class="img-fluid rounded"/></a>

The **CVE Alerts** page lists every known vulnerability affecting the packages
installed across your infrastructure. Each row shows:

- **Agent** — the affected server
- **Package** and **Version** — the vulnerable package and its installed version
- **CVE** — the identifier, linked to its public advisory (opens in a new tab)
- **Severity** — Critical, High, Medium, or Low
- **First Seen** — when SysWard first detected it

Use the **Filter** box to narrow the list by host, package, or CVE. Select a
**CVE ID** to list every host affected by that same vulnerability, so you can
see its blast radius at a glance.

## CVSS scores

The **By CVE** view shows a **CVSS** column, and a CVE's details show the score with
its version and vector, for example `7.5 (version 3.1)` and
`CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:N/I:N/A:H`.

- The score is the CVSS base score published by the National Vulnerability Database
  (NVD). SysWard refreshes it once a day.
- When a CVE has several scores, SysWard shows version 3.1, then 3.0, then 4.0, then
  2.0, whichever exists first. The version is always shown, so a version 4.0 or 2.0
  score is not mistaken for a version 3 score.
- **none** means NVD has not published a score for the CVE, or SysWard has not yet
  looked it up. A CVE that is new to your hosts gets its score at the next daily
  refresh.
- **Severity** still comes from your distribution's security team, so it can differ
  from the band a CVSS score falls in. A distribution often rates a CVE lower than NVD
  when its own build is less exposed.

On a self-hosted appliance without internet access, no CVSS scores are shown and the
risk score is estimated from the severity.

## The risk score

**Risk** is one number from 0 to 100 for each CVE, to sort by. Half of it is how
severe the CVE is and half is how likely it is to be exploited:

```text
risk = 5 x severity + 50 x likelihood     (rounded to a whole number)
```

- **Severity** is the CVSS base score, 0 to 10. When SysWard has no CVSS score it uses
  9.5 for critical, 8.0 for high, 5.5 for medium, 2.0 for low, and 5.0 for unknown, and
  marks the risk score with `~` to show it is estimated.
- **Likelihood** is 1 when the CVE is in CISA's Known Exploited Vulnerabilities
  catalog. Otherwise it comes from the CVE's EPSS probability: 0 at 0.1% or less, one
  third at 1%, two thirds at 10%, and 1 at 100%. It is 0 when there is no EPSS value.

Examples:

| CVE | CVSS | Exploitation | Risk |
| --- | --- | --- | --- |
| Known exploited, CVSS 7.4 | 7.4 | In CISA's catalog | 87 |
| CVSS 7.5 with an EPSS of 42% | 7.5 | EPSS 42% | 81 |
| Critical, CVSS 9.8, EPSS 0.1% | 9.8 | EPSS 0.1% | 49 |
| High severity, no CVSS score, no EPSS | none | None | 40~ |

A CVE that attackers are using scores above a more severe one that nobody is
exploiting. A CVE's details list the three inputs under **Scores**, so you can check
the number.

Click the **Risk** or **CVSS** column header to sort by it. Click again to reverse the
order, and a third time to return to the default order (known exploited first, then
severity).

## Applying fixes

Where a fixed package version is available, the row shows an **Upgrade** action —
apply it directly from this page to queue the upgrade on the affected host. Rows
marked **No upgrade** don't have a fixed package available yet.

{{< alert icon="💡" text="Vulnerabilities are matched against installed package versions on every agent check-in, so the list reflects what's actually running on your servers." >}}
