---
title: "API activity"
description: "See what your API tokens and connected apps changed, when, how, and from which address."
lead: ""
date: 2026-12-08T00:00:00+00:00
lastmod: 2026-12-08T00:00:00+00:00
draft: false
images: []
menu:
  docs:
    parent: "integrations"
weight: 9
toc: true
---

The API activity page lists every change made with an
[API token](/docs/integrations/api/) or by a
[connected app](/docs/integrations/mcp/), and every change a member made to one.
Open **Account > API activity**.

The page is there when your organization has API access, on the hosted service and
on the self-hosted appliance.

## What is listed

- **Changes a token or app made:** creating and cancelling patch jobs, running a
  patch plan, creating, renaming, and deleting groups, moving hosts, holding and
  releasing packages, and acknowledging vulnerabilities.
- **Changes to a token or app:** created or connected, given or losing patch or
  manage access, revoked or disconnected.
- **Answers to an app that asked to connect:** approved or refused.

Reading data is not recorded. A token that only reads appears when it is created and
when it is revoked. To see when a token was last used at all, look at **Last used**
on **Account > API tokens**.

## What each entry shows

| Column | What it holds |
| --- | --- |
| **Time** | When it happened, in your browser's time zone. Hover for the time in UTC. |
| **What** | The change. A change made through the API names what it changed by its ID, for example `group 12`. |
| **Token or app** | The token or connected app, with a note when it has since been revoked. An app that was refused has no connection and is shown by its host name. |
| **Member** | The member the token or app belongs to, or the member who made the change in SysWard. |
| **How** | **REST API**, **MCP tool** with the tool's name, or **A member, in SysWard**. |
| **Address and request ID** | The address the request came from, and the ID that the API returned in the `X-Request-Id` header. |

The request ID is how you match an entry to a line in your own script's log: the API
sends the same value back on every response. Include it when you contact support.

## Filter the list

- **Token or app:** everything, all API tokens, all connected apps, or one of them.
  Revoked tokens and disconnected apps stay in the list, because their entries are
  still there.
- **How:** REST API, MCP, or a member in SysWard.
- **From** and **to** dates.

Click **Load more** at the bottom for older entries.

To go straight to one token or app, open **Account > API tokens** and click
**Activity** next to it.

## Who sees what

- **Owners** see the activity of every member's tokens and apps.
- **Patch operators and read-only members** see the activity of the tokens and apps
  they created, and their own answers to apps that asked to connect.

When an owner changes or revokes your token, you see that it happened and who did
it. The address it was done from is shown to owners only.

Owners also see these entries in the [audit log](/docs/account-billing/audit-log/),
together with everything else that changed in the organization. The audit log can
be exported as CSV.

## How long entries are kept

API activity is part of the audit log and is kept for the same time: 400 days.

## Next steps

- Create and manage tokens in the [REST API](/docs/integrations/api/) guide.
- Connect an assistant with the [MCP server](/docs/integrations/mcp/).
- See how [roles](/docs/account-billing/roles/) limit what a token can do.
