---
title: "Microsoft Teams, Jira and ServiceNow"
description: "Post SysWard alerts to a Microsoft Teams channel, or create Jira issues and ServiceNow records from them."
lead: ""
date: 2026-12-08T00:00:00+00:00
lastmod: 2026-12-08T00:00:00+00:00
draft: false
images: []
menu:
  docs:
    parent: "integrations"
weight: 13
toc: true
---

These three types of [destination](/docs/integrations/alerts/#destinations) turn a
SysWard event into a message in Microsoft Teams, an issue in Jira, or a record in
ServiceNow. Only owners can add them. Open **Alerts** in the sidebar, add a destination,
and choose the type.

All three receive `security_updates.pending` and `host.offline`. Teams also receives
`host.online`. A host coming back does not need a ticket, so Jira and ServiceNow do not.
See [Events](/docs/integrations/alerts/#events).

Every address and credential you enter is stored encrypted and is never shown again. The
page shows only the host name.

## Microsoft Teams

SysWard posts a card to a Teams channel through a Teams Workflow.

### What you need in Teams

1. In the Teams channel, create a Workflow from the template **Post to a channel when a
   webhook request is received**.
2. Choose the team and channel it posts to.
3. Copy the **URL** that the Workflow gives you.

Treat the URL like a password. Anyone who has it can post to the channel.

### Fields in SysWard

| Field | What to enter |
| --- | --- |
| **Name** | A name for you to recognize it, up to 80 characters. |
| **Address** | The Workflow URL. |
| **Send me** | The events to post. |

Click **Send test**. A test card should appear in the channel.

### What the card looks like

The card is an Adaptive Card with:

- a bold title, such as `Host offline: web-01.example.com`
- a sentence, such as `web-01.example.com has not reported for more than 60 minutes.`
- a list of facts, such as **Host** and **Last seen**
- an **Open in SysWard** button that opens the host. It is left out when SysWard does not
  know its own address.

For `security_updates.pending` the facts are the host, the number of security updates, the
number of other updates, and the first 10 package names. A `host.offline_bulk` or
`host.online_bulk` event posts one card with the number of hosts and the first 10 names.

Host and package names come from your machines. The card shows them as plain text, so a
name cannot add links or formatting.

## Jira

SysWard creates an issue in a Jira Cloud project.

### What you need in Jira

- A Jira Cloud site, such as `https://example.atlassian.net`.
- A project, and its **project key** (for example `OPS`).
- An Atlassian account that can create issues in that project. A separate account for
  SysWard makes it clear which issues came from it.
- An **API token** for that account. You create it in the account's Atlassian security
  settings.

### Fields in SysWard

| Field | What to enter |
| --- | --- |
| **Name** | A name for you to recognize it, up to 80 characters. |
| **Site address** | Your Jira Cloud address, for example `https://example.atlassian.net`. |
| **Account email** | The email address of the account that owns the API token. |
| **API token** | The token you created. |
| **Project key** | The key of the project, for example `OPS`. It uses capital letters, digits, and underscores, and starts with a letter. |
| **Issue type** | Optional. The type of issue to create. The default is `Task`. It must exist in the project. |
| **Send me** | **New security updates on a host** and **Host offline**. |

To change the site address later, you must enter the API token again.

### What the issue looks like

| Part | Value |
| --- | --- |
| **Summary** | `Pending security updates on web-01.example.com` or `Host offline: web-01.example.com`. For a group of hosts, `12 hosts offline`. |
| **Description** | One line that says what happened, a line for each fact, and an **Open in SysWard** link. |
| **Label** | `sysward` |
| **Project and type** | The project key and issue type you entered. |

SysWard sets nothing else: no assignee, priority, or component. For a
`security_updates.pending` event the description reads:

```text
web-01.example.com has 2 pending security updates.
Host: web-01.example.com
Security updates: 2
Other updates: 5
Packages: openssl, curl
Open in SysWard
```

The key of the new issue, for example `OPS-123`, shows in the
[delivery log](/docs/integrations/alerts/#the-delivery-log).

## ServiceNow

SysWard creates a record in a ServiceNow table, using the Table API.

### What you need in ServiceNow

- Your instance address, such as `https://example.service-now.com`.
- A user with a role that can create records in the table through the Table API. SysWard
  signs in with the user name and password (basic authentication), so use an account made
  for integrations.
- The table to create records in. The default is `incident`.

### Fields in SysWard

| Field | What to enter |
| --- | --- |
| **Name** | A name for you to recognize it, up to 80 characters. |
| **Instance address** | Your ServiceNow address, for example `https://example.service-now.com`. |
| **Username** | The ServiceNow user. |
| **Password** | The user's password. |
| **Table** | Optional. The name of the table, for example `incident`. It uses lowercase letters, digits, and underscores, and starts with a letter. The default is `incident`. |
| **Send me** | **New security updates on a host** and **Host offline**. |

To change the instance address later, you must enter the password again.

### What the record looks like

| Field | Value |
| --- | --- |
| `short_description` | `Pending security updates on web-01.example.com` or `Host offline: web-01.example.com`. For a group of hosts, `12 hosts offline`. |
| `description` | A sentence, a blank line, a line for each fact, and the link to the host in SysWard, as plain text. |
| `urgency` and `impact` | `2` for both. |
| `category` | `software` |
| `correlation_id` | `sysward-evt-` and the event number, for example `sysward-evt-1044`. It is the number in the event ID `evt_1044` that a webhook receives. |

For a `host.offline` event the description reads:

```text
web-01.example.com has not reported for more than 60 minutes.

Host: web-01.example.com
Last seen: 2026-12-08 12:58 UTC

https://sysward.com/agents/1412/details
```

The number of the new record, for example `INC0012345`, shows in the
[delivery log](/docs/integrations/alerts/#the-delivery-log).

## Tickets are created, not updated

SysWard creates **one ticket for each event**. It does not update a ticket later, add
comments, or close it. When a host comes back, the ticket stays as it is, and Jira and
ServiceNow are not told. Close tickets yourself, or with your own automation.

A new event is a new ticket. If a host has new security updates twice, you get two
tickets.

One event never creates two tickets. If Jira or ServiceNow received the request and its
answer did not reach SysWard within 10 seconds, SysWard marks the delivery as failed and
does not send it again, because the ticket may already exist. Look for the ticket in Jira
or ServiceNow before you create one by hand. When Jira or ServiceNow could not be reached
at all, or answered with an error, SysWard tries again as usual.

**Send test** creates a real issue or record with the title `SysWard test alert`. Close
or delete it afterward.

## Troubleshooting

Open the [delivery log](/docs/integrations/alerts/#the-delivery-log) and look at the
failure category and the HTTP status. SysWard does not keep what Jira, ServiceNow, or Teams
answered, so check the logs on that side if you need more.

| Category and status | What it usually means | What to do |
| --- | --- | --- |
| `unreachable` | SysWard could not connect, the certificate was not valid, or the name resolves to an address SysWard does not send to (on the hosted service, any private or internal address). | Check the address and the certificate. For a ServiceNow instance or Jira site behind a firewall, allow SysWard to reach it. |
| `timeout` | The service did not answer within 10 seconds. | SysWard tries again by itself. |
| `http_error`, `401` or `403` | The credentials or permissions are wrong. The API token or password may be wrong or expired, the Jira account email may not match the token, or the user cannot create records. | Fix the account in Jira or ServiceNow, or edit the destination and enter the credential again. |
| `http_error`, `404` | The address, the Jira project, or the ServiceNow table was not found. | Check the address, the project key, or the table name. |
| `http_error`, `400` | The service refused the content. In Jira, the issue type may not exist in the project, or the project may require other fields. | Check the issue type and the project's required fields. |
| `http_error`, `5xx` | The service had a problem. | SysWard tries again by itself. |
| `http_error`, `3xx` | The address redirects. SysWard does not follow redirects, so it never sends your credential to another address. | Enter the final address. |
| `bad_secret` | SysWard could not read the address or credential it saved. It does not retry. | Open the destination and save the address and the credential again. |

For Teams, a `2xx` answer means the Workflow accepted the card. If nothing appears in the
channel, check the Workflow's run history in Teams.

See [Alerts](/docs/integrations/alerts/#failure-categories) for every category and for
how retries work. SysWard turns a destination off when 20 deliveries in a row have failed
and it has been failing for at least 24 hours.
