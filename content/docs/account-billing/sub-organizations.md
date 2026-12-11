---
title: "Sub-organizations"
description: "Give each customer, business unit, or environment its own hosts, settings, and audit log, and compare them from one place."
lead: ""
date: 2026-12-08T00:00:00+00:00
lastmod: 2026-12-08T00:00:00+00:00
draft: false
images: []
menu:
  docs:
    parent: "account-billing"
weight: 18
toc: true
---

An organization can have sub-organizations, for example one for each customer,
business unit, or environment. Each sub-organization has its own hosts, groups, jobs,
scheduled jobs, vulnerability decisions (acknowledgements), settings (name, offline
time, and Slack webhook), and audit log. Nothing is shared between them except the
people.

{{< alert icon="💡" text="Sub-organizations are available on the self-hosted appliance. On the hosted service they are switched on per organization; contact support." >}}

Open **Account > Sub-organizations**. Owners of your organization see the page once
the feature is available. Other members see it when they have been given access to at
least one sub-organization, and for them it is read-only.

## Create a sub-organization

1. Open **Account > Sub-organizations**.
2. Click **New sub-organization**.
3. Enter a name. It can be up to 100 characters and must be unique among your
   sub-organizations.

The owner who creates a sub-organization becomes an owner in it. You can have up to
100 sub-organizations. To change a name, click **Rename**. The name is changed here
only: inside a sub-organization, the Organization page shows the name and does not
edit it.

## Give members access

Click **Access** on a sub-organization. It lists every member of your organization
with a role select:

- **No access**
- **Read-only**
- **Patch operator**
- **Owner**

The change is saved at once. The roles mean the same as on the
[Roles](/docs/account-billing/roles/) page.

The role here is separate from the member's role in your own organization. Somebody
can be read-only in your organization and an owner in one sub-organization.

Only members of your organization can be given access. Invite them to your
organization first, as described in
[Organization & Users](/docs/account-billing/organization/). Taking access away takes
effect on the member's next request.

Giving, changing, and removing access, and creating, renaming, and removing
sub-organizations, are recorded in your organization's
[audit log](/docs/account-billing/audit-log/). Changes made inside a sub-organization
are recorded in that sub-organization's own audit log.

## Switch between organizations

When a member has access to a sub-organization, the organization name at the top of
the sidebar becomes a menu. It lists the organizations with the member's role in
each. Choosing one reloads the app in that organization.

While you are in a sub-organization, the sidebar shows **Sub-organization of** and the
name of your organization. The **Open** button on the Sub-organizations page does the
same as the menu.

A new sign-in always starts in your own organization.

A browser tab works in the organization it was opened in. If you switch organization
in one tab, another tab that is still open on the earlier organization reloads at the
dashboard of the new one the next time you use it, and does not save what you were
entering. The same happens when your access to a sub-organization is removed while
you have it open.

## Install hosts in a sub-organization

Each sub-organization has its own install command. Switch into the sub-organization
and open the Install page (see
[Installing the Agent](/docs/getting-started/install/)). The command there carries a
key that belongs to your access to that sub-organization. Hosts installed with it
report to the sub-organization.

The command on your own organization's Install page enrolls hosts in your own
organization. Read-only access shows no install command.

A host that names a group at install joins it. When that group has a patch policy
switched on, the host joins only if the access the command belongs to is patch
operator or owner in the sub-organization. The role the member has in your own
organization does not count there.

{{< alert icon="⚠️" text="If a member's access to a sub-organization is removed, or the member leaves your organization, hosts that were installed with that member's command for it stop reporting until they are reinstalled with a current command. To reinstall, run the current install command on the host." >}}

## Compare organizations

The Sub-organizations page lists your organization and each sub-organization, with a
Total row. Owners see every sub-organization. Other members see the ones they have
access to.

| Column | What it counts |
| --- | --- |
| **Hosts** | Hosts in the organization. |
| **Offline** | Hosts that have not checked in within that organization's own offline time. |
| **Open critical and high** | Open critical and high vulnerabilities, counted once for each host and vulnerability. |
| **Open more than 30 days** | Those open vulnerabilities that are older than the 30-day remediation target. |
| **Known exploited, open** | CVEs from CISA's Known Exploited Vulnerabilities catalog on its hosts that have no decision recorded. |

Each row matches that organization's own Compliance page.

## Remove a sub-organization

Click **Remove** on the sub-organization. Removing works only when the
sub-organization has no hosts, so delete its hosts first. The page tells you
how many are left.

When it is removed, members can no longer switch into it, its install commands stop
working, and its settings and audit log are no longer reachable. Its patch policies,
rollouts, alert destinations, alert rules, and scheduled reports are switched off.
This cannot be undone from the app.

## What stays with your organization

- **Sign-in.** Members always sign in to your organization. Single sign-on and
  two-factor authentication apply there. See
  [Single sign-on](/docs/account-billing/single-sign-on/).
- **API tokens and connected assistants.** They are created in your own organization
  and act for it. The API tokens, API activity, and single sign-on pages are not
  available inside a sub-organization.
- **Email.** Alert emails, the weekly digest, and scheduled reports of a
  sub-organization go to its own members, the people invited into it. Access given
  from your organization does not add a recipient. Alert destinations such as a
  webhook or a chat channel work in a sub-organization as anywhere.
- **The subscription.** A sub-organization is covered by your organization's
  [subscription](/docs/account-billing/subscription/).

## API and assistants

`GET /api/v2/sub-organizations` returns the same numbers as the table above, for a
token of your organization. A token lists what the member who created it sees on
this page: every sub-organization for an owner, and the ones the member has access to
otherwise. See the
[API guide](/docs/integrations/api/#sub-organizations). Assistants can read the same
data with the `list_sub_organizations` tool. See the
[MCP server](/docs/integrations/mcp/).
