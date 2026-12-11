---
title: "Patch policies and maintenance windows"
description: "Patch a group automatically in a weekly maintenance window: choose the days, the time, and which updates to install."
lead: ""
date: 2026-12-08T00:00:00+00:00
lastmod: 2026-12-08T00:00:00+00:00
draft: false
images: []
menu:
  docs:
    parent: "using-sysward"
weight: 65
toc: true
---

A patch policy patches a [group](/docs/using-sysward/groups/) for you in a weekly
maintenance window. You choose the days, the start time, how long the window is open,
and whether to install security updates only or all updates. Unlike a one-off job on
the [Scheduled Jobs](/docs/using-sysward/scheduled_jobs/) page, a policy recurs every
week until you switch it off.

## What a policy does

A group has at most one policy. A policy has these settings:

- **Patch automatically**: switches the policy on or off.
- **Updates**: **Security updates only** or **All updates**.
- **Days**: the days of the week the window opens.
- **Start time**: when the window opens.
- **Length**: from 30 minutes to 24 hours. A window may run past midnight.
- **Time zone**: an IANA name such as `Europe/London`.

Policies are set per group, so you can patch a test group on one night and a
production group on another.

## Set up a policy

1. Open **Groups** and select the group.
2. In the **Automatic patching** section, click **Set up automatic patching**. **Patch automatically** is switched on.
3. Choose **Security updates only** or **All updates**.
4. Choose the days of the week the window opens.
5. Enter the start time and the length of the window.
6. Check the time zone. The form starts with your browser's time zone.
7. Click **Preview** to see what a window would do now (see below).
8. Save the policy.

A new policy form starts with Monday to Friday, 02:00, a length of 2 hours, and
security updates.

After you save, the section shows the policy in a sentence, whether a window is open
now, and when the next one opens. Below that it lists the latest runs. Each run shows
the window, the kind of update, the number of hosts, the number of jobs queued, and
the number of packages skipped.

## Preview

**Preview** shows, host by host, what would be queued if a window opened now for the
kind of update you have chosen. For each host it shows how many packages are on hold
and why a host would be left alone. It works before you save, and it writes nothing.

The preview lists up to 500 hosts and the first 20 package names for each.

## What happens in a window

SysWard does not patch everything at a fixed moment. While a window is open, each
host in the group has its pending updates queued once, the next time its agent checks
for jobs. Agents check every five minutes. The agent then installs the updates like
any other upgrade job.

- A host gets one turn per window. An update that fails in a window is not retried
  until the next window.
- A host that is offline for the whole window is not patched until the next window.
- Updates that become pending after a host's turn wait for the next window.
- A window installs the kind of update the policy had when the window began to be
  used. If you change **Updates** while a window is open, the change applies from the
  next window. Switching **Patch automatically** off stops an open window at once.
- A host takes its turn only when its agent has sent its package list within the last
  30 minutes, so that SysWard acts on a current list of pending updates. A host that has been off
  takes its turn about five minutes after it comes back, if the window is still open.
- A window sets when updates are queued, not when they finish. A host that takes its
  turn just before the window closes installs its updates after it. Jobs a host did
  not collect, because it went offline after its turn, run when it next checks for
  jobs. Choose a window long enough for your slowest hosts.
- Changing the start time, the days, or the time zone while a window is open starts
  a new window, and each host gets a turn in it.

Jobs that a policy queues appear in the host's history with **System** as the user.

### Clock changes

On the day clocks go forward, a start time that does not exist that day begins later
by the size of the change: 02:30 becomes 03:30 where clocks skip from 02:00 to 03:00.
On the day clocks go back, a repeated start time begins once,
at its first occurrence.

## What a policy leaves alone

- Packages on [hold](/docs/using-sysward/agents/#held-and-unheld-packages) on a host
  are not upgraded.
- Macs are not patched by a policy.
- A host that shares its identity with another machine is skipped.
- A pending update whose name, as the host reported it, is not a plain package name
  is never installed. Names use letters, digits, and `+ . _ : @ ~ -`.
- At most 2,000 packages are queued for one host in one window.
- At most 200,000 jobs are queued for one group in one window. Hosts after that take
  their turn in the next window.

## Switch off or remove a policy

Switch **Patch automatically** off to stop a policy. SysWard keeps it, and it does
nothing until you switch it on again. **Remove policy** deletes it. Neither cancels
jobs that are already queued. Deleting a group deletes its policy and the record of
its past windows, and the audit log records **Removed a patch policy** as well.

## Patch groups in order

To patch a test group first and a production group later, put the groups in a
[rollout](/docs/using-sysward/rollouts/). Each group keeps its own policy, and a later
group is patched only after the group before it has finished cleanly.

## Who can change a policy

Owners and patch operators can change a policy. Changing one needs both the
permission to manage groups and the permission to patch. Read-only members can see a
policy and preview it. See [Roles](/docs/account-billing/roles/).

A host whose agent names a group joins that group when it checks in. For a host that
is already registered, joining a group with a policy switched on also needs the
permission to patch: SysWard checks the role of the member whose agent key the host
uses. If that member is read-only, the host stays in its current group. A host that
registers for the first time joins the group it names, with one exception: when that
group has a policy switched on and the member is read-only, the host is registered
without a group. An owner or a patch operator can then move it into the group.

## The audit log

These actions are recorded in the [audit log](/docs/account-billing/audit-log/):

- **Saved a patch policy**
- **Removed a patch policy**
- **Ran a patch policy**, for each window in which a policy queued something
- **Moved a host**, with **System** as where it came from, when a check-in puts a
  registered host into a group with a policy switched on

A **Ran a patch policy** entry shows **System** as where it came from and records the
member who last saved the policy. Use the **Patch policies** filter to list only
these entries.

## Use the API or an assistant

You can read, preview, set, and remove a policy through the
[REST API](/docs/integrations/api/#patch-policies) and the
[MCP server](/docs/integrations/mcp/#patch-policy-tools).
