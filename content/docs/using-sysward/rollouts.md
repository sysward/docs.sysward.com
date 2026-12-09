---
title: "Rollouts"
description: "Patch groups one after another: a test group first, production later, and a hold on the later groups when the first patching goes wrong."
lead: ""
date: 2026-12-08T00:00:00+00:00
lastmod: 2026-12-08T00:00:00+00:00
draft: false
images: []
menu:
  docs:
    parent: "using-sysward"
weight: 66
toc: true
---

A rollout patches [groups](/docs/using-sysward/groups/) one after another. It is an
ordered list of groups, for example test, then staging, then production. Each group
keeps its own [patch policy](/docs/using-sysward/patch-policies/): what to install and
its weekly maintenance window. The rollout adds one rule. A later group is patched
only after the group before it has finished a window without too many failed jobs and
the wait you set has passed.

Use a rollout when you patch a test group first and want the groups that matter most
held back if the first patching goes wrong. Without a rollout, each group's policy
runs on its own and knows nothing of the others.

Find rollouts under **Fleet**, in **Rollouts**.

## Before you start

- Each group in a rollout needs its own patch policy, switched on, with its own
  window. A group with no policy is not patched. A group after the first also waits
  while the group before it has no policy switched on.
- A group can be in one rollout only.
- A rollout has from 2 to 20 groups.
- An organization can have up to 50 rollouts.

## Create a rollout

1. Open **Rollouts** and click **New rollout**.
2. Enter a **Name**, up to 100 characters.
3. Under **Groups, in the order they are patched**, choose a group in **Group to add**
   and click **Add**. Repeat for each group. Use **Up**, **Down**, and **Remove** to
   put them in order. Groups that are already in another rollout are not listed.
4. Under **Wait between groups**, set **Wait** and its **Unit** (minutes, hours, or
   days). A group is patched only this long after the group before it finished its
   window. The wait can be from none to 30 days.
5. Set **Failed jobs allowed before it stops**. This is how many failed jobs in a
   group's window the rollout lets through. More than this stops the rollout.
6. Leave **Rollout switched on** on, or switch it off.
7. Click **Save**.

A new rollout waits 1 day between groups and allows 0 failed jobs, so the first failed
job stops it.

To change a rollout, click **Edit** on it. The form is the same.

## How the order works

The first group is patched in its own window, as it was before. A rollout never holds
it back.

Each later group is patched in its own window, and only when all of these are true:

- The group before it has finished a window since this group was last patched.
- All the jobs from that window have finished. If the group before it has had several
  windows since this group was last patched, this covers all of them.
- The wait has passed since that window ended.
- The rollout is not stopped.

Until then, the group's hosts are left alone, even while its window is open. Each group
still uses its own days, start time, and length. If the group's window is already open
when the last of these becomes true, its hosts are patched as they check in. Otherwise
they are patched in the next window.

Only windows that ended after the rollout took its present shape count. A rollout
starts afresh when you create it, change its groups or their order, or switch it on:
a later group then waits for a new window of the group before it.

## What the page says about each group

Each group in a rollout shows its patch policy in a sentence, its last window
(**Last window:** the date, then the number of hosts, jobs, and failed jobs, or **Has
not run yet**), and one of these lines:

| Line | What it means |
| --- | --- |
| Patched in its own window. | The first group. It is never held back. |
| Being patched now. | The group's open window is being used. |
| Ready to be patched: at once if its window is open now, otherwise when the next one opens, *date and time*. | The group is ready. Hosts are patched as they check in if the window is open. Otherwise the next window is used. |
| Waiting until *date and time*. | The group before it has finished, and the wait is not over yet. |
| Waiting for *group* to be patched. | The group before it has not finished a window yet. |
| Waiting for *n* jobs in *group* to finish. | The group before it has jobs that have not reported back. |
| Waiting: *group* has no patch policy switched on. | The group before it has no policy, or its policy is off. This group is not patched ahead of it. |
| *n* jobs failed in *group*. The rollout will stop when this group's window opens. | More jobs failed in the group before it than the rollout allows. |
| Held: the rollout is stopped. | The rollout is stopped. |
| This group has no patch policy switched on. | The group has no policy to run. |
| The rollout is switched off: this group follows its own policy. | The rollout does not hold anything back. |

A group's own page shows its place in a rollout in the **Automatic patching** section:
**Stage** *n* **of the rollout** *name*, followed by the same lines.

## When a rollout stops

A rollout stops when more jobs failed in the group before than **Failed jobs allowed
before it stops**.

- Upgrade jobs and restart jobs count as failures. Cancelled jobs do not.
- Failed jobs are counted over every window of the group before since the later group
  was last patched, so a clean window does not hide an earlier one that failed.
- A job whose host never comes back has not finished, so it holds the rollout, and the
  page says which group is waiting for how many jobs. The rollout waits until someone
  cancels the job. Jobs of a host that was deleted are not waited for.
- Jobs that are still out come first. While any job of the group before has not
  ended, the rollout waits and does not stop, even if other jobs have already failed.
  It counts the failures when every job has ended.
- The stop is recorded when the next group's window opens. Before that, the page
  already shows the failed jobs and says the rollout will stop.
- While a rollout is stopped, no later group is patched, whatever its window. A group
  that had started its window when the rollout stopped patches no more hosts in it. A
  host that was already patched in that window still gets the restart its policy asks
  for.
- A stopped rollout stays stopped when you edit it, switch it off and on, or change
  the order of its groups. Only **Resume** starts it again.
- The first group keeps its windows while the rollout is stopped, so you can see a fix
  work there.

A stopped rollout shows **Stopped on** *date and time*: *n* jobs failed in *group*. A
table lists the host, the package, and the error of the failed jobs. When there are
many, it shows the first ones and says **Showing the first** *n* **of** *total* **failed
jobs.** The panel also has a **Resume** button for members who can change
rollouts.

## Resume a stopped rollout

Look at the failed jobs first, then click **Resume**. Resuming accepts
the failures that stopped the rollout, so the same failures do not stop it again. A job
that fails in a later window of the same group stops the rollout again. The next group
is patched in its window: at once if that window is open now, otherwise when the next
one opens. Jobs that have not reported back still hold it.

Owners and patch operators can resume a rollout. See [Roles](/docs/account-billing/roles/).

## Switch a rollout off

Edit the rollout, switch off **Rollout switched on**, and save. SysWard keeps the
rollout, and it holds nothing back. Each group's patch policy runs on its own again,
including groups that were being held. Switch it on again to go back to the order: each
later group then waits for a new window of the group before it.

## Remove a group or a rollout

To take a group out of a rollout, click **Edit**, click **Remove** beside the group,
and save. A rollout needs at least 2 groups. A group that is in a rollout cannot be
deleted: take it out of the rollout first. The Groups page and the API say which
rollout the group is in.

Click **Delete** on a rollout to remove it. Its groups keep their patch policies, which
then run on their own windows without waiting for each other. A group that was held
back is patched in its window: at once if that window is open now, otherwise in the
next one. This also applies when the rollout is stopped, so look at a stopped rollout's
failed jobs before you delete it or take a held group out. Neither action cancels jobs
that are already queued.

## The audit log

These actions are recorded in the [audit log](/docs/account-billing/audit-log/):

- **Created a rollout**
- **Changed a rollout**
- **Removed a rollout**
- **Resumed a rollout**
- **A rollout stopped itself**, with **System** as where it came from
- **A rollout released its next group**, with **System** as where it came from, when
  a later group's window is let through

Use the **Rollouts** filter to list only these entries.

## What a rollout does not do

- Each group installs what its own policy selects when its turn comes. A rollout does
  not carry the package versions from the first group to the later ones.
- A step is a whole group. A rollout cannot patch part of a group first.
- Only job results decide a stop. A rollout does not check that a service is still
  running.

## Who can change a rollout

Owners and patch operators can create, change, delete, and resume rollouts. Changing
one needs both the permission to manage groups and the permission to patch. Read-only
members can see rollouts. See [Roles](/docs/account-billing/roles/).

## Use the API or an assistant

You can read, create, change, delete, and resume rollouts through the
[REST API](/docs/integrations/api/#rollouts) and the
[MCP server](/docs/integrations/mcp/#rollout-tools).
