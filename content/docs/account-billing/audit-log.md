---
title: "Audit log"
description: "See who changed what in your organization, when, and from where, and export the log as CSV."
lead: ""
date: 2026-12-08T00:00:00+00:00
lastmod: 2026-12-08T00:00:00+00:00
draft: false
images: []
menu:
  docs:
    parent: "account-billing"
weight: 16
toc: true
---

The audit log lists who did what in your organization, when, from where, and from
which address. Only [owners](/docs/account-billing/roles/) can see it. Open
**Account > Audit log**.

## What each entry shows

Each entry records:

- **Who** made the change.
- **What** they did.
- **When** it happened.
- **Where** it came from: the app, an API token, a connected app or MCP tool, single
  sign-on, or the system.
- **The address** the request came from.

## What the log covers

- Sign-ins and sign-outs, and single sign-on attempts that SysWard refused
- Member invitations, removals, and role changes
- Changes to organization settings and single sign-on settings
- Password and two-factor authentication changes
- Groups, and moving or deleting hosts
- Upgrade jobs and schedules
- Package holds
- Patch policies, and each window in which a policy queued something or restarted
  hosts
- Vulnerability acknowledgements
- Scanner imports (uploads and deletions)
- Managed macOS updates
- API tokens and connected apps

Members who are not owners can see the part of the log that is about their own API
tokens and connected apps on the [API activity](/docs/integrations/api-activity/)
page.

A refused single sign-on attempt appears with the reason. The person who was refused
sees only a general message. See
[Single sign-on troubleshooting](/docs/account-billing/single-sign-on/#troubleshooting).

## Filter the log

Narrow the list with these filters:

- **Kind of change**
- **Where** the change came from
- **Member**
- **From** and **to** dates

## Export to CSV

Click **Export CSV** to download the rows that match your current filters. An export
holds up to 50,000 rows.

## How long entries are kept

SysWard keeps audit log entries for 400 days.
