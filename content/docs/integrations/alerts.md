---
title: "Alerts"
description: "Send SysWard events to webhooks, Microsoft Teams, Jira, and ServiceNow, get an alert when a host stops reporting, and email digests and reports."
lead: ""
date: 2026-12-08T00:00:00+00:00
lastmod: 2026-12-08T00:00:00+00:00
draft: false
images: []
menu:
  docs:
    parent: "integrations"
weight: 11
toc: true
---

The **Alerts** page (sidebar > **Alerts**) is where you decide who hears about what.
It has four parts:

- **Destinations:** places SysWard sends events to, such as a webhook, a Microsoft Teams
  channel, a Jira project, or a ServiceNow table.
- **Alert rules:** an alert when a host stops reporting, and a weekly digest email.
- **Scheduled reports:** the compliance report, emailed on a schedule.
- **Recent deliveries:** the delivery log, with what SysWard sent in the last 30 days and how it went.

The Slack or Discord address on [Organization Settings](/docs/account-billing/organization/)
keeps working as before. It is separate from destinations. See
[Webhooks & Notifications](/docs/integrations/webhooks/).

## Destinations

A destination is a place SysWard sends events to. Each organization can have up to 10.

| Type | What SysWard does | What you need | Guide |
| --- | --- | --- | --- |
| **Webhook** | Sends a signed JSON message to your address. | An `https://` address that accepts a `POST`. | [Signed webhooks](/docs/integrations/signed-webhooks/) |
| **Microsoft Teams** | Posts a card to a channel. | A Teams Workflows webhook address. | [Teams, Jira and ServiceNow](/docs/integrations/teams-jira-servicenow/#microsoft-teams) |
| **Jira** | Creates an issue in a Jira Cloud project. | Your site address, an account email, an API token, and a project key. | [Teams, Jira and ServiceNow](/docs/integrations/teams-jira-servicenow/#jira) |
| **ServiceNow** | Creates a record in a table, `incident` by default. | Your instance address, a user name, and a password. | [Teams, Jira and ServiceNow](/docs/integrations/teams-jira-servicenow/#servicenow) |

To add one, click **Add destination**, choose the type, fill in the fields, and choose
the events it receives under **Send me**. Click **Send test** to check it works before a real event does.

Things that apply to every type:

- **Addresses must start with `https://`** on the hosted service. SysWard refuses
  private and internal addresses there. The self-hosted appliance allows them.
- **SysWard does not show an address or a credential again** after you save it. It shows
  only the host name. To change the address of a Jira or ServiceNow destination, enter
  the API token or password again too.
- **Each destination chooses its events.** You can change them later.
- **You can turn a destination off** without deleting it, and turn it back on later.
- **Deleting a destination** also deletes its delivery log.

## Events

| Event | When it is sent | Webhook | Teams | Jira and ServiceNow |
| --- | --- | --- | --- | --- |
| `security_updates.pending` | A host checked in with security updates SysWard had not reported before. This is when the Slack or Discord message and the email about new security updates are sent. | Yes | Yes | Yes |
| `host.offline` | A host has not reported for the time you set. See [Host offline alert](#host-offline-alert). | Yes | Yes | Yes |
| `host.online` | A host that was reported as offline has reported again. | Yes | Yes | No |
| `ping` | You clicked **Send test**. | Yes | Yes | Yes |

When more than 10 hosts of your organization go offline in the same pass, SysWard sends
one `host.offline_bulk` event instead of one for each host. It goes to every destination
that receives `host.offline`, and it lists up to 50 hosts with the total. Jira and
ServiceNow get one ticket for the group.

When more than 10 of your hosts that were reported as offline report again in the same
pass, SysWard sends one `host.online_bulk` event instead of one `host.online` for each.
It goes to every destination that receives `host.online`.

A host coming back does not need a ticket, so a Jira or ServiceNow destination cannot
receive `host.online`.

Events have an hourly allowance. One host sends at most 4 events of each kind in an hour.
Your organization sends at most 200 events of each kind an hour, or 2 for each host your
plan covers when that is more. An event past the allowance is not sent and is not kept for later. A
host marked **Over limit** in the host list sends no events.

For the contents of each event, see [Signed webhooks](/docs/integrations/signed-webhooks/#events).

## Alert rules

### Host offline alert

SysWard can alert you when a host stops reporting. It is off by default.

| Setting | What it does |
| --- | --- |
| **Host offline alert** | Turns the alert on or off. |
| **Alert after a host has been silent for** | How long a host may stay quiet before SysWard alerts. From 15 minutes to 7 days (10,080 minutes). The default is 60 minutes. |
| **Also send an email to members who receive notifications** | Also sends an email. See below. |

How it works:

- **One alert for each outage.** SysWard alerts once when a host goes quiet, not every
  minute it stays quiet. When the host reports again, SysWard sends `host.online` to
  destinations that receive it. If it goes quiet again later, that is a new outage and a
  new alert.
- **No backlog when you turn it on.** A host that is already past the time when you turn
  the alert on, or when you change the time, does not alert. Only a host that was still
  within the time and then goes quiet can.
- **Destinations get it if they chose `host.offline`.** Turning the alert on is not
  enough on its own. Add `host.offline` to a destination to receive it there.
- **Hosts over your plan's limit are not watched.** A host marked **Over limit** in the
  host list does not alert and is not counted.
- **Emails go to members who receive email alerts.** That is the **Receive email alerts**
  setting on each member's [Profile](/docs/account-billing/profile/). A member you
  invited starts receiving them after they first sign in with their password. A member
  that single sign-on created receives them from the start. SysWard sends at
  most one host-offline email for your organization every 15 minutes. It lists the hosts
  that went quiet since the last one (up to 50 and the total), so you do not get one
  email for each host. Destinations are not held back: they get each event as it happens.
- **A gap across the whole service does not alert every host.** If most hosts across
  most organizations on the service go quiet at around the same time, SysWard holds back
  offline alerts for up to 30 minutes for the organizations whose own hosts are mostly
  quiet. An organization with most of its hosts still reporting is alerted as usual.

### Weekly digest

The weekly digest is an email summary of your fleet. It is off by default. You choose the
weekday and the hour, in UTC. SysWard sends it to members who receive email alerts. An
invited member is included after they first sign in with their password. It contains:

- the number of hosts, and how many are not reporting
- pending security updates, and how many hosts have them
- other pending updates
- the five hosts with the most pending security updates
- updates installed and update jobs that failed in the last 7 days
- a link to the dashboard

SysWard sends nothing for an organization with no hosts. If SysWard cannot send a digest
within 24 hours of its time, it skips that week instead of sending it late.

## Scheduled reports

A scheduled report emails a summary of the compliance report on a schedule. You can have up to 20 schedules.

| Setting | What it does |
| --- | --- |
| **Name** | A name for the schedule, up to 80 characters. It appears in the email subject. |
| **How often** | **Weekly** or **Monthly**. |
| **Day of the week** or **Day of the month** | The weekday for a weekly report, or the day of the month (1 to 28) for a monthly one. |
| **Hour (UTC)** | The hour to send, in UTC. |
| **Recipients** | Up to 20 members of your organization. A member you invited appears in the list after they first sign in with their password. |

Use **Turn off** and **Turn on** on a schedule to pause it without deleting it.

A weekly report covers the 7 days before it is sent. A monthly report covers the
previous calendar month. The email shows:

- known exploited vulnerabilities that are open, past their due date, and due soon
- open critical and high findings, and how many have been open longer than your target
- findings resolved in the period, how many were critical or high, and how many were fixed
  within the target
- the median time to fix
- the number of hosts, and how many have CVE data

It does not carry an attachment. It links to the **Compliance** page for the same period,
where you can see every finding. The link needs a SysWard sign-in.

Recipients must be members of your organization. An invited member can be chosen after
they first sign in with their password.
SysWard cannot send a report to anyone else. A member who leaves your organization stops
receiving it without you changing the schedule.

Click **Send now** on a schedule to email it at once to its recipients. You can do this
up to 5 times an hour for your organization.

## The delivery log

The delivery log, **Recent deliveries** on the page, lists what SysWard sent to your destinations in the last 30 days, newest
first. You can show one destination or all of them. For each delivery it shows:

- the destination and the event
- the **status**: waiting to be sent or retried, being sent, `delivered`, or `failed`
- how many attempts it took
- the HTTP status your receiver answered with, when there was one
- the **failure category**, when it failed
- for Jira and ServiceNow, the ticket key or number that was created

SysWard never stores or shows what the other side answered. If you need that, look in the
logs of your own receiver or ticketing system.

### Failure categories

The Alerts page describes a failure in words. The API returns the category.

| Category | On the Alerts page | What it means | What to do |
| --- | --- | --- | --- |
| `unreachable` | The address could not be reached, or is not one SysWard sends to | SysWard could not connect: the name did not resolve, the connection was refused, or the TLS certificate was not valid. It is also what you see when the name resolves to an address SysWard does not send to. On the hosted service that is any private, internal, or local address. | Check the address, your firewall, and the certificate. |
| `timeout` | The request timed out | The other side did not finish answering within 10 seconds. | Make it answer faster, and do slow work after you reply. |
| `http_error` | The service answered with an error | The other side answered with a status that is not `2xx`. This includes `3xx` redirects, which SysWard does not follow, and `401` or `403` when a user name, token, or permission is wrong. | Read the HTTP status in the log, then check the other side. |
| `bad_secret` | The stored credential could not be used | SysWard could not read the address or credential it saved for this destination. It does not retry. | Open the destination and save the address and the credential again. |
| `disabled` | The destination is turned off | The destination was turned off before the delivery could be sent. | Turn the destination on again. |
| `internal` | Something went wrong on our side | SysWard could not complete the delivery. | Contact SysWard support if it keeps happening. |

### Retries and turning a destination off

A `2xx` answer within 10 seconds is a success. SysWard follows no redirects. For any
other failure except `bad_secret`, `disabled`, and `internal`, it tries again after about
1 minute, 5 minutes, 30 minutes, and 2 hours, so 5 attempts in all.

Jira and ServiceNow have one exception. When the request reached them and no answer came
back, SysWard does not send it again, because the ticket may already exist. The delivery
is marked failed. See
[Tickets are created, not updated](/docs/integrations/teams-jira-servicenow/#tickets-are-created-not-updated).

SysWard turns a destination off when 20 deliveries in a row have failed for good and it
has been failing for at least 24 hours. It writes this to the audit log, and the Alerts
page shows why. Fix the cause and turn the destination on again. A delivery that works
resets the count. Only `unreachable`, `timeout`, and `http_error` count towards it.

Deliveries to one destination are sent one at a time, oldest first. A retry of an older
event can arrive after a newer one. Different destinations are sent in parallel.

A test from **Send test** is sent once and is not retried. You can send up to 10 a minute.

## Who can do what

Members who can only view see the Alerts page but cannot change anything.

| Action | Owner | Patch operator | Read-only |
| --- | --- | --- | --- |
| See destinations, rules, schedules, and the delivery log | Yes | Yes | Yes |
| Add, change, delete, rotate the secret of, and test destinations | Yes | No | No |
| Change the host offline alert and the weekly digest | Yes | Yes | No |
| Add, change, delete, and send scheduled reports | Yes | Yes | No |

A destination receives your organization's host data and holds credentials, so only
owners manage destinations. An API token cannot create or change destinations either. A
token with the `read` scope can list them. See [REST API](/docs/integrations/api/).

## Limits

An organization can have at most 2,000 deliveries waiting. Past that, new events are not
queued for it until its destinations catch up.

| Limit | Value |
| --- | --- |
| Destinations for each organization | 10 |
| Scheduled reports for each organization | 20 |
| Recipients for each scheduled report | 20 |
| Name length | 80 characters |
| Address length | 2,048 characters |
| Time without a report | 15 minutes to 7 days |
| Hosts in one offline email or bulk event | 50 |
| Packages in one `security_updates.pending` event | 50 |
| Deliveries waiting to be sent for each organization | 2,000 |
| Events from one host, for each kind | 4 an hour |
| Events of each kind for each organization | 200 an hour, or 2 for each host your plan covers if that is more |
| Time to answer a delivery | 10 seconds |
| Delivery log | 30 days |
| Tests | 10 a minute |
| **Send now** | 5 an hour |

## Read destinations with the API

A token with the `read` scope can list your destinations and their deliveries, for
example to show their health in a dashboard. See
[REST API](/docs/integrations/api/#scopes-and-operations). An address or secret is never
returned.
