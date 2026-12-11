---
title: "Tags and tag-based groups"
description: "Label hosts with tags, filter by them, and let a group follow a tag so its members are the hosts that carry it."
lead: ""
date: 2026-12-08T00:00:00+00:00
lastmod: 2026-12-08T00:00:00+00:00
draft: false
images: []
menu:
  docs:
    parent: "using-sysward"
weight: 35
toc: true
---

A tag is a short label on a host, such as `env:prod`, `role:web` or `team-billing`.
A host can carry up to 20 tags. Use them to find hosts, and to decide which hosts are
in a [group](/docs/using-sysward/groups/).

## Tag a host

Owners and patch operators can change tags. Read-only members see them.

1. Open **Agents**.
2. Open the menu at the end of the host's row and choose **Edit tags**. The same
   button is on the host's own page.
3. Type a tag and press Enter. Remove a tag with the cross beside it.
4. Select **Save**.

A tag is 1 to 64 characters: lower-case letters, digits and `. _ : / = -`, starting
with a letter or a digit. Capital letters are stored as lower case. A `key:value`
form such as `env:prod` is a convention, not a rule: SysWard treats the whole tag as
one label.

Tags are set by the members of your organization, in the app, through the
[API](/docs/integrations/api/) or by a connected
[assistant](/docs/integrations/mcp/). A host cannot tag itself: nothing the agent
reports adds or removes a tag.

## Find hosts by tag

Tags show under each host's name on the **Agents** page. Select a tag to list the
hosts that carry it, or type part of a tag in the filter box, which also matches the
host's name, operating system, address and group.

## Tag-based groups

A group can follow a tag. Its members are then exactly the hosts that carry that
tag:

- Give a host the tag and it joins the group.
- Remove the tag and the host leaves the group, and is in no group until you put it
  in one.

Everything that works on a group works on a tag-based group: its overview, upgrades
for the whole group, filters and exports.

**Create one.** On **Groups**, select **New Group**, name it, and fill in **Members
by tag**. Hosts that already carry the tag move into the new group.

**Turn an existing group into one.** On **Groups**, select **Members by tag** in the
group's row and enter a tag. The hosts already in the group are given the tag, so
nobody leaves, and other hosts that carry the tag join. Clear the field to go back
to choosing members by hand: the hosts stay where they are and keep the tag as a
plain tag.

### Rules

| Rule | Why |
| --- | --- |
| A tag belongs to one group at a time. | A host is in one group, so two groups cannot follow the same tag. |
| A host carries the tag of one tag-based group at most. | Carrying two would put it in two groups. SysWard refuses the change and names the conflict. |
| You cannot move a host into or out of a tag-based group by hand. | Its tag decides. Change the host's tags instead. The move dialog says which tag holds the host. |
| An agent started with `-group` does not move a tagged host. | A host that carries a group's tag stays in that group, and an agent cannot put itself into a tag-based group by naming it. |
| Through the API, tagging a host into a group whose patch policy is switched on needs the `patch` scope as well as `manage`. | The host is then patched in that group's window. See [Patch policies and maintenance windows](/docs/using-sysward/patch-policies/). |

Deleting a tag-based group works as for any group. The hosts keep the tag as a
plain tag.

## The audit log

Tag changes are in the [audit log](/docs/account-billing/audit-log/), with the tags
before and after: **Changed a host's tags** and **Changed a group's tag**. When a
group starts to follow a tag, each host the tag brings in from elsewhere also gets a
**Moved a host** entry that records the group it was in.
