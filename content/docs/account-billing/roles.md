---
title: "Roles"
description: "What owners, patch operators, and read-only members can do, and how to change a member's role."
lead: ""
date: 2026-12-08T00:00:00+00:00
lastmod: 2026-12-08T00:00:00+00:00
draft: false
images: []
menu:
  docs:
    parent: "account-billing"
weight: 12
toc: true
---

Every member of your organization has one of three roles. The role decides what the
member can change. All three roles can see every host, package, vulnerability, and job
in the organization.

## What each role can do

| Action | Owner | Patch operator | Read-only |
| --- | --- | --- | --- |
| See hosts, packages, vulnerabilities, jobs, and schedules | Yes | Yes | Yes |
| Change your own profile (password, two-factor authentication, email preferences) | Yes | Yes | Yes |
| Upgrade packages, schedule upgrades, and cancel jobs and schedules | Yes | Yes | No |
| Create and delete groups, and move hosts between groups | Yes | Yes | No |
| Change a host's tags and the tag a group follows | Yes | Yes | No |
| Add hosts (see the install command and the agent API key, and install new hosts with that key) | Yes | Yes | No |
| Delete hosts | Yes | Yes | No |
| Hold and release packages | Yes | Yes | No |
| Change a group's [patch policy](/docs/using-sysward/patch-policies/) | Yes | Yes | No |
| See and preview a group's patch policy | Yes | Yes | Yes |
| Create, change, delete, and resume [rollouts](/docs/using-sysward/rollouts/) | Yes | Yes | No |
| See rollouts | Yes | Yes | Yes |
| Acknowledge vulnerabilities | Yes | Yes | No |
| Upload and delete [scanner imports](/docs/using-sysward/scanner-imports/) | Yes | Yes | No |
| Run managed macOS updates and Homebrew upgrades | Yes | No | No |
| Change organization settings and the webhook | Yes | No | No |
| Invite and remove members, and change their roles | Yes | No | No |
| Configure [single sign-on](/docs/account-billing/single-sign-on/) | Yes | No | No |
| See the [audit log](/docs/account-billing/audit-log/) | Yes | No | No |
| See the [API activity](/docs/integrations/api-activity/) of their own tokens and apps | Yes | Yes | Yes |
| See the API activity of every member's tokens and apps | Yes | No | No |

## The organization's creator

The person who created the organization is its owner. That role cannot be changed or
removed.

## Existing members

When roles were introduced, every existing member became a patch operator, so they
keep patching as before. Member management and organization settings are for owners.

## Choose a role when you invite someone

Owners invite members from the **Users** table on the
[Organization page](/docs/account-billing/organization/). The invitation includes a
role. The default is **Read-only**.

## Change a member's role

Only owners can change roles.

1. Open **Account > Organization**.
2. In the **Users** table, find the member.
3. Choose a new role for that member.

Members that sign in through
[single sign-on](/docs/account-billing/single-sign-on/) can also receive their role
from the groups their identity provider sends. See
[Group mappings](/docs/account-billing/single-sign-on/#group-mappings).

## Roles in sub-organizations

A member has a separate role in each [sub-organization](/docs/account-billing/sub-organizations/)
they can access, and it does not have to match their role in your own organization.
The roles mean the same in every organization.

## Roles and the agent API key

Each member has an agent API key, and the install command carries it. A new host can be
installed with the key of an owner or a patch operator. If you make a member read-only,
hosts already installed with their key keep reporting, and their key no longer adds new
hosts. Use an owner's or a patch operator's key in install scripts and images.

## Roles and API tokens

An API token or a connected app cannot do more than the member who made it. The role
decides which scopes a member can give a token:

| Role | Scopes the member can use |
| --- | --- |
| Read-only | `read` |
| Patch operator | `read`, `patch`, and `manage` |
| Owner | `read`, `patch`, and `manage` |

If you lower a member's role later, write requests from that member's existing tokens
and connected apps are refused with the error code `role_not_allowed`. Read requests
keep working. See [Access levels](/docs/integrations/api/#access-levels) for what each
scope allows.
