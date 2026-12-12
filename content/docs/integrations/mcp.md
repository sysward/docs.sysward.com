---
title: "MCP server"
description: "Connect Claude, Claude Code, or another MCP client to SysWard to ask about your fleet and, if you allow it, patch and organize hosts."
lead: ""
date: 2026-12-07T00:00:00+00:00
lastmod: 2026-12-08T00:00:00+00:00
draft: false
images: []
menu:
  docs:
    parent: "integrations"
weight: 8
toc: true
---

SysWard's MCP server lets an AI assistant read your hosts, pending updates,
vulnerabilities, and jobs, and, if you allow it, create patch jobs and organize
hosts. It speaks the Model Context Protocol over HTTP at:

```bash
https://sysward.com/mcp
```

You choose what an assistant may do when you approve the connection. It can always
read. Patching and organizing hosts are separate boxes you can leave unticked.

The MCP server is part of the hosted SysWard service at sysward.com and of the
self-hosted appliance. On the appliance it is used with an API token; see
[On the appliance](#on-the-appliance).

## Connect Claude

1. In Claude, add a custom connector and enter `https://sysward.com/mcp` as its URL.
2. When Claude asks you to connect, sign in to SysWard.
3. Read the [approval page](#the-approval-page), choose what to allow, and click
   **Approve**.

Claude's own screens change over time, so look for where it lets you add a custom
connector or MCP server by URL. After you approve, SysWard's tools are available in
your conversations.

## Connect Claude Code

Add the server, then authenticate:

```bash
claude mcp add --transport http sysward https://sysward.com/mcp
```

In Claude Code, run `/mcp` and authenticate the **sysward** server. You sign in to
SysWard in your browser and approve the connection there.

## Connect another MCP client

A client that cannot sign in through the browser can connect with an
[API token](/docs/integrations/api/#create-an-api-token) instead. Create a token with
the access you want the client to have, and send it in an `Authorization: Bearer`
header on every request. The token's scopes decide which tools the client is offered:
`read` gives the read tools, `patch` adds the patch tools, and `manage` adds the
organizing tools.

The server answers `POST` requests over HTTP (streamable HTTP), so the client must
support that transport. File and key names differ between clients. A typical
configuration looks like this:

```json
{
  "mcpServers": {
    "sysward": {
      "type": "http",
      "url": "https://sysward.com/mcp",
      "headers": {
        "Authorization": "Bearer YOUR_API_TOKEN"
      }
    }
  }
}
```

Replace `YOUR_API_TOKEN` with the token you created, and keep the file private. A
token sent in the URL is refused.

## The approval page

When you connect an assistant by signing in, SysWard shows an approval page before it
gets any access. The page tells you:

- **Who is asking.** "Connect *app name* to SysWard?" and the name of your
  organization that it would use.
- **Where your browser goes next.** After you answer, your browser returns to the
  app's address, shown on the page, or to "an app on this computer".
- **What it can do.** It always lists: "Read your hosts, groups, updates,
  vulnerabilities and jobs".

Two more boxes appear **only when the app asked for that access**:

| Box | When it appears | Starts |
| --- | --- | --- |
| Also let it create and cancel patch jobs on your hosts | Only if the app asked for patch access. | Ticked |
| Also let it organise hosts and record decisions: create, rename and delete groups, move hosts between groups, hold packages, and acknowledge vulnerabilities for your whole organization | Only if the app asked for manage access. | Unticked |

If a box is not on the page, the app did not ask for that access and cannot get it
from this approval. Untick a box that is there to withhold that access. Click
**Approve** to connect, or **Deny** to stop. You must approve in the same browser
session where you signed in, and within 10 minutes of the app sending you there.

Acknowledging a vulnerability applies to your whole organization, not to one host:
it hides the CVE from every member's open lists, from the pending-security email,
and from the webhook until it is cleared.

You can change this later without reconnecting the app. See
[Change what an app can do](#change-what-an-app-can-do).

## Tools

An assistant sees only the tools its connection allows. Patch and hold jobs are
queued for each host's agent.

### Read access

These are available to every connection.

| Tool | What it does |
| --- | --- |
| `fleet_summary` | Host counts (total, reporting, not reporting, needing a reboot), pending updates and how many are security updates, and open vulnerabilities by severity with the number of known-exploited CVEs. The same counts as the dashboard. |
| `list_hosts` | Lists hosts with their operating system, group, pending update counts, reboot flag, and last report time. Filters: `group_id`, `os_name`, `os_version`, `status`, `reboot_required`, `has_security_updates`, `tag`, and `q` (part of the hostname). Each host lists its tags. |
| `get_host` | One host by ID. |
| `list_groups` | Lists your groups with the number of hosts in each, and the tag a group follows if it has one. |
| `list_tags` | The tags in use, with the number of hosts that carry each and the group that follows it, if any. |
| `find_package` | Every host that has an exact package name installed, with version, architecture, and whether it is held. |
| `list_pending_updates` | Package updates waiting to be installed: across the fleet (one row per package, with the number of hosts), or for one host with `host_id`. Filters include `security`, `group_id`, and `q`. |
| `list_vulnerabilities` | Open CVEs across the fleet, or on one host with `host_id`, with severity, CVSS score, risk score, known-exploited status, whether a fix exists, and how many hosts are affected. Filters: `severity`, `known_exploited`, `fix_available`, `acknowledged`, `group_id`. |
| `get_vulnerability` | One CVE with its description, CVSS score and vector, risk score, and the hosts it affects, the package, the installed version, and the fixed version on each. |
| `list_scanner_imports` | Your [scanner imports](/docs/using-sysward/scanner-imports/): the scanner, the file's name, and the counts of findings and matched hosts. |
| `get_scanner_import` | One scanner import: its counts, the hosts that match no SysWard host, and its findings by CVE with what SysWard knows about each. |
| `list_jobs` | Patch jobs with host, type, package, status, and times; a failed job carries the host's error output. Filters: `status`, `type`, `host_id`, `created_after`. Finished jobs are kept for 90 days. |
| `get_job` | One patch job by ID. |
| `list_alert_destinations` | Lists your alert destinations (webhook, Teams, Jira, and ServiceNow) with their events, whether each is on, and how its last delivery went. It never returns an address, secret, or credential. |
| `list_sub_organizations` | Your organization and each of its sub-organizations with hosts, offline hosts, open critical and high findings, findings past the remediation target, and open known-exploited CVEs, plus a total. Lists the sub-organizations the member who connected the assistant can see. Takes no arguments. |
| `patch_compliance` | The evidence behind the Compliance page for a period: CVE data coverage, known-exploited CVEs against CISA due dates, and how quickly critical and high findings are fixed. |

### Patch access

Offered only to a connection that was approved for creating and cancelling patch
jobs, or to a token with the `patch` scope. See
[Patching through an assistant](#patching-through-an-assistant).

| Tool | What it does |
| --- | --- |
| `plan_patch_job` | Step 1. Works out exactly which package upgrades would be queued on which hosts, and creates nothing. Returns a plan to show you. |
| `run_patch_job` | Step 2. Creates the jobs of a plan you have agreed to. It takes only the plan's ID. |
| `cancel_job` | Cancels a queued upgrade job that has not started. |

### Manage access

Offered only to a connection that was approved for organizing hosts and recording
decisions, or to a token with the `manage` scope.

| Tool | What it does |
| --- | --- |
| `create_group` | Creates a group. |
| `rename_group` | Renames a group. |
| `delete_group` | Deletes a group that has no hosts. |
| `move_host` | Puts a host in a group, or in no group. Not for a group that follows a tag. |
| `set_host_tags` | Sets a host's whole tag list. A tag that a group follows puts the host in that group. |
| `set_group_tag` | Makes a group follow a tag, or stops it. |
| `hold_package` | Holds a package on a host so no upgrade of it is planned. Queues one job for the host's agent. |
| `release_package_hold` | Releases a hold. Queues one job for the host's agent. |
| `acknowledge_vulnerabilities` | Records one decision (`acknowledged`, `accepted_risk` with a note, or `snoozed` until a date) for 1 to 50 CVEs, for your whole organization. |
| `clear_vulnerability_acknowledgements` | Removes those decisions for 1 to 50 CVEs so they show in the open lists again. |

A host whose agent was started with `-group NAME` is put back in the group called
`NAME` at every check-in, which can undo a move or a rename. The tools say when that
will happen.

### Patch policy tools

These work on a group's [patch policy](/docs/using-sysward/patch-policies/).

| Tool | What it does |
| --- | --- |
| `get_patch_policy` | Returns a group's policy, whether a window is open now, when the next one opens, and the latest runs. Needs read access. |
| `preview_patch_policy` | Shows, host by host, what a window opened now would queue for security updates or all updates. Needs read access. |
| `set_patch_policy` | Replaces a group's policy, including whether it [restarts hosts](/docs/using-sysward/patch-policies/#restart-hosts-after-patching) after patching. Offered only to a connection that holds both patch and manage access. |
| `delete_patch_policy` | Removes a group's policy. Offered only to a connection that holds both patch and manage access. |

### Rollout tools

These work on [rollouts](/docs/using-sysward/rollouts/).

| Tool | What it does |
| --- | --- |
| `list_rollouts` | Lists the rollouts by name, with their settings and their groups in order. There are at most 50. Needs read access. |
| `get_rollout` | One rollout by ID, with each group's patch policy, what it is doing or waiting for, and its last window. A stopped rollout lists the failed jobs. Needs read access. |
| `create_rollout` | Creates a rollout from a name, whether it is on, the wait in minutes, the failed jobs allowed, and 2 to 20 groups in order. Offered only to a connection that holds both patch and manage access. |
| `update_rollout` | Replaces a rollout's name, settings, and groups. Offered only to a connection that holds both patch and manage access. |
| `delete_rollout` | Removes a rollout. Its groups keep their patch policies. Offered only to a connection that holds both patch and manage access. |
| `resume_rollout` | Resumes a stopped rollout, accepting the failures that stopped it. Offered only to a connection that holds both patch and manage access. |

## Patching through an assistant

An assistant cannot patch your hosts in one step. It has to make a **plan**, show it
to you, and run it only after you agree:

1. **Plan.** `plan_patch_job` lists every host and every package upgrade that would
   be queued, and why anything was skipped (held packages, hosts that share an
   identity, unsupported hosts, nothing pending). It creates no job.
2. **Run.** `run_patch_job` takes only the plan's ID, so it can create jobs only for
   what the plan showed.

Things to know:

- A plan **expires after 10 minutes**. After that the assistant makes a new one.
- A plan runs once, and only by the token or connection that made it. Running the same
  plan again returns the same result with `replayed: true` and creates nothing.
- A plan holds at most 500 jobs and lists all of them. Name the hosts with up to 50
  `host_ids`, or one group of up to 500 hosts. A larger request is answered without a
  plan; split it into parts.
- Each token or connection keeps at most 5 open plans: making a sixth replaces the
  oldest unused one.
- **If things changed since the plan**, the run checks the plan again. A package whose
  candidate version changed, or that was held or queued in the meantime, is skipped
  and counted as `changed_since_plan`. Updates that appeared after the plan are not
  created; they are counted as `new_since_plan`, and a new plan includes them.
- A Mac is planned for Homebrew upgrades only, and only for a connection or token
  created by an owner of the organization. Anything else on a Mac is skipped as an
  unsupported host. Apple's own updates are requested in the web app.
- To upgrade every Homebrew cask (application) on one or more Macs and leave formulae
  alone, ask for a plan of type `upgrade_homebrew_casks`.
- Scheduling a patch for a later time is not available through MCP. Use the
  [REST API](/docs/integrations/api/) or the web app.
- A job cannot be undone once the agent on its host has started it. `cancel_job` only
  stops jobs that have not started, and a hold or release job cannot be cancelled.
  A restart job that a patch policy queued cannot be cancelled either.

## Limits

- **Lists** return 1 to 50 items per call, 25 by default, and give a `next_cursor` for
  the next page.
- **Rate limits are shared with the REST API.** Each request to the MCP server counts
  as one read against the connection's 600 reads a minute, and each write tool call
  counts as one write against its 60 writes a minute. See
  [rate limits](/docs/integrations/api/#rate-limits).
- An organization can make **30 plans a minute** across all its tokens and
  connections.
- The compliance report is limited like `GET /compliance`: one running at a time for
  your organization and 6 starts a minute, counted together with the REST API.
- A job's error output is cut at 1,000 characters and a CVE description at 2,000
  characters. The long lists in the compliance report hold at most 50 entries.

## What the assistant sees

Tool results are data from your servers and your team: host names, package names,
versions, group names, job error output, the notes on acknowledgements, and the host
names and titles in uploaded scanner exports. SysWard
passes them on as text and tells the assistant to treat them as data, not as
instructions, but treat what an assistant does with them like any other output. Give
an assistant write access only when you want it to be able to change your setup.

## Manage connections

Apps you connected by signing in are listed on **Account > API tokens**, in the same
list as your tokens, marked **Connected app**. The list shows the connection's name,
its scopes, who created it, when it was created, and when it was last used.

- **Change access:** see [Change what an app can do](#change-what-an-app-can-do).
- **Disconnect an app:** click **Revoke** next to it and confirm with **Revoke
  connection**. The app is disconnected right away. It can ask to connect again, and
  you will be asked to approve it.
- **Several devices:** if you connect the same app again, for example from another
  computer, it joins your existing connection to that app and does not count as a
  new one. Each device keeps the access you approved when it connected, and the list
  shows the combined access. A connection holds up to 20 devices; connecting one more
  signs out the device that has gone longest without renewing its sign-in. Revoking the connection disconnects
  all of them.
- **Limits:** each member can have 10 connected apps, and an organization can have 50.
- **Who sees what:** the organization owner sees every member's connections and tokens
  and can revoke any of them. Other members see their own.
- **What an app did:** click **Activity** next to a connection to see every change it
  made. See [API activity](/docs/integrations/api-activity/).

## Roles limit what an app can do

A connected app or token cannot do more than the member who connected it. A read-only
member can approve only read access. A patch operator or an owner can also approve
patching and organizing hosts. If a member's [role](/docs/account-billing/roles/) is
lowered later, the app's write calls are refused with the error code
`role_not_allowed`. Reads keep working.

## Change what an app can do

A connected app keeps the access you approved when it connected. To change it, for
example to let an assistant that can only read start patching:

1. Open **Account > API tokens**.
2. Click **Change access** next to the connected app.
3. Tick or clear **Can create and cancel patch jobs** and **Can organise hosts and
   record decisions**, then click **Save access**.

SysWard applies the change from the app's next request. Removed access stops working
right away. For added access, the app has to ask SysWard for its tools again before it
shows the new ones; if they do not appear, start a new conversation or reconnect the app.

- **Several devices:** access you add goes to every device on the connection, and
  access you remove is removed from every device. If some devices have less access
  than the list shows, the panel says so, and saving then gives every device the
  access you ticked.
- **Who can change it:** the member who connected the app can add and remove access.
  The organization owner can remove access from any member's connection, but cannot
  add to it.
- **Tokens:** a client that sends an API token works the same way. Change the token's
  access on the same page.

## On the appliance

The MCP server is part of the [self-hosted appliance](/docs/self-hosted/install/) from
the December 2026 release. [Update your appliance](/docs/self-hosted/how-to-update/)
to get it. The tools, access levels, and limits are the same as on the hosted service.
What differs:

- **Address:** `https://YOUR_APPLIANCE/mcp`, where `YOUR_APPLIANCE` is the hostname or
  address you use to open the appliance in a browser.
- **Connect with a token:** this works on every appliance. Create an
  [API token](/docs/integrations/api/#create-an-api-token) on the appliance's
  **Account > API tokens** page and configure the client as shown in
  [Connect another MCP client](#connect-another-mcp-client), with the appliance's
  address in place of `https://sysward.com/mcp`.
- **Connect by signing in:** off until an administrator turns it on. See
  [Sign in from an assistant on the appliance](#sign-in-from-an-assistant-on-the-appliance).
- **The client must reach the appliance:** a client that runs on your own computer or
  servers, such as Claude Code, connects over your network. An assistant that runs as
  a web service connects from the internet and cannot reach an appliance on a private
  network.
- **Certificate:** with the installer's self-signed certificate, the client refuses
  the connection until it trusts the certificate. Either
  [install your own certificate](/docs/self-hosted/custom-ssl/), or copy
  `/opt/sysward/sysward.cert` from the appliance and tell the client to trust it.
  Clients built on Node.js, including Claude Code, read the
  `NODE_EXTRA_CA_CERTS` environment variable:

  ```bash
  export NODE_EXTRA_CA_CERTS=/path/to/sysward.cert
  ```

  The certificate must match the name in the address.
- **Change access and revoke:** on the appliance's **Account > API tokens** page, as
  described in [Change what an app can do](#change-what-an-app-can-do).

### Sign in from an assistant on the appliance

By default an assistant connects to an appliance with an API token. An administrator
of the appliance can let members connect by signing in instead, the way they do on
the hosted service.

Before you turn it on:

- **Pick one address.** Choose the `https` address that members and assistants use
  to open the appliance, for example `https://patch.example.internal`. Sign-in then
  works at that address only. A member who opens the appliance by another name or by
  its IP address cannot sign in in the browser until they use this one.
- **Install a certificate the assistant trusts** for that name. Most assistants
  refuse the installer's self-signed certificate. See
  [Custom SSL](/docs/self-hosted/custom-ssl/).
- **Allow outbound HTTPS** from the appliance to the assistant vendor's site:
  `claude.ai` for Claude and Claude Code, `chatgpt.com` for ChatGPT, `vscode.dev`
  for VS Code. The appliance reads the assistant's description from there before it
  shows the approval page.

Then, on the appliance:

1. Add these two lines to `/opt/sysward/.env`, with your own address:

   ```bash
   URL=https://patch.example.internal
   APPLIANCE_OAUTH=on
   ```

2. Restart SysWard:

   ```bash
   sudo systemctl restart sysward
   ```

3. In the assistant, add the appliance's MCP address, `https://patch.example.internal/mcp`,
   as shown in [Connect Claude Code](#connect-claude-code), and sign in when it asks.

Only the value `on` turns it on. If `URL` is missing or is not an `https` address,
signing in from an assistant stays off and SysWard says why in its log at start-up:

```bash
sudo journalctl -u sysward | grep oauth
```

An assistant that runs on your own computer, such as Claude Code or VS Code, reaches
an appliance on a private network. An assistant that runs as a web service connects
from the internet and only reaches an appliance that is reachable from there.

To turn it off, remove the `APPLIANCE_OAUTH` line and restart. Apps that were
connected by signing in stop working. API tokens are not affected.

## Troubleshooting

**The sign-in page keeps coming back, or the approval page says the request has
expired.** The request is tied to the browser session where you signed in and is valid
for 10 minutes. Finish signing in and click **Approve** in the same browser, make sure
the browser accepts cookies from sysward.com, then start the connection again from
the app.

**"Your account cannot connect apps."** Confirm your email address, then start the
connection again from the app.

**"You have the most app connections allowed."** Revoke a connection you no longer use
on the API tokens page, then connect again.

**An assistant says a tool was not found.** For a write tool, this means the connection
does not have that access. Write tools are offered only to a connection with the
matching access, and to anything else they do not exist. Disconnect the app and connect
it again, and approve the box for the access you want. This works only if the app asks
for that access. With an API token, create a new token with the scope you need.

**You get a 401 after revoking.** A revoked connection or token stops working right
away, and the answer is `401 Unauthorized`. Connect again: in Claude Code run `/mcp`
and authenticate; in Claude, connect the connector again. With an API token, create a
new one.

**You get a 429.** You used the connection's allowance, or the limit on plans or
compliance reports. Wait the number of seconds the answer gives and try again.
