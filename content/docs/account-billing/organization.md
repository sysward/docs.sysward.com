---
title: "Organization & Users"
description: "Manage organization-wide settings, notification webhooks, the dead-agent timeout, and your users."
lead: ""
date: 2020-10-13T15:21:01+02:00
lastmod: 2026-12-08T00:00:00+00:00
draft: false
images: []
menu:
  docs:
    parent: "account-billing"
weight: 10
toc: true
---

<a href="/images/organization.png" target=_blank><img src="/images/organization.png" alt="SysWard Organization Settings page" class="img-fluid rounded"/></a>

## Organization settings

The **Organization Settings** page controls organization-wide options:

- **Organization name** — the name shown across the app and in your browser tab. In a [sub-organization](/docs/account-billing/sub-organizations/) the name is shown and not edited here: an owner of the parent organization renames it.
- **Webhook URL** — a Slack or Discord webhook that SysWard posts notifications
  to. Use the `https` address your chat service gives you. On the hosted service
  the address must be on a public host. An appliance can also post to a chat
  server on your own network.
- **Agent dead timeout** — how long a host can go without checking in before
  it's counted as a *dead* agent on the [dashboard](/docs/using-sysward/dashboard/).

Click **Save** to apply your changes. Only owners can change these settings.

## Users

The **Users** table lists everyone in your organization with their ID, email,
timezone, and last login. Use the filter box to find a specific user.

Every user has a [role](/docs/account-billing/roles/): owner, patch operator, or
read-only. Only owners can invite and remove users, change their roles, and change
organization settings.

### Invite a user

In the **Invite User** section, enter an **Email address**, choose a **Role**, and
click **Invite** to send an invitation to join your organization. The default role is
**Read-only**.

### Change a user's role

Owners can change a user's role in the **Users** table. See
[Roles](/docs/account-billing/roles/) for what each role can do.

### Sign-in and activity

- Set up [single sign-on](/docs/account-billing/single-sign-on/) so users sign in
  through your identity provider.
- Review who changed what in the [audit log](/docs/account-billing/audit-log/).
