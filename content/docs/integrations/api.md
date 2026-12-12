---
title: "REST API"
description: "Read your hosts, updates, and vulnerabilities from scripts, and patch or organize hosts with an API token."
lead: ""
date: 2026-12-07T00:00:00+00:00
lastmod: 2026-12-08T00:00:00+00:00
draft: false
images: []
menu:
  docs:
    parent: "integrations"
weight: 6
toc: true
---

The SysWard REST API lets scripts, pipelines, and other tools read your hosts,
groups, installed packages, pending updates, vulnerabilities, and patch jobs. With
the right access it can also create and cancel patch jobs and organize your hosts.

- **Base URL:** `https://sysward.com/api/v2/`
- **Format:** JSON, with `snake_case` field names and RFC 3339 timestamps in UTC.
- **Availability:** the hosted SysWard service at sysward.com, and the self-hosted
  appliance. See [On the appliance](#on-the-appliance) for what differs there.

Every operation, parameter, and response is listed in the
[API reference](/docs/integrations/api-reference/). The same description is
published as an [OpenAPI document](https://sysward.com/api/v2/openapi.json) that you
can load into API tools and code generators. It needs no token.

## Create an API token

1. Sign in to SysWard and open **Account > API tokens**.
2. Under **Create token**, enter a **Name** that tells you where the token is used
   (up to 64 characters).
3. Choose when it **Expires**: **No expiry**, **30 days**, **90 days**, or **365 days**.
4. Choose the access it has (see below), then click **Create token**.
5. Copy the token from the **Copy your new token** panel and store it somewhere
   safe. Click **I have saved the token** when you are done.

A token is shown **once**. SysWard keeps only a hash of it, so a lost token cannot
be recovered. Revoke it and create a new one. Tokens start with `swt_`.

A token belongs to your organization and only ever sees that organization's data.
An organization can have at most 25 active tokens. Revoke one to create another.

The **Active tokens** list shows each token's name, its first characters, its
scopes, who created it, when it was created, when it was last used, and when it
expires. The organization owner sees every member's tokens and can revoke any of
them. Other members see their own.

To revoke a token, click **Revoke** next to it and confirm. Anything using the token
stops working right away, and this cannot be undone. A token also stops working on
its own when it expires.

### Access levels

Every token can read. The two boxes under **Scopes** add more:

| Label on the page | Scope | What the token can do |
| --- | --- | --- |
| **Read** (always included) | `read` | Every `GET` request: hosts, groups, packages, updates, vulnerabilities, jobs, the compliance report, and exports. |
| **Can create and cancel patch jobs** | `patch` | Queue package upgrades on your hosts, schedule them for later, and cancel jobs and scheduled jobs. |
| **Can organise hosts and record decisions** | `manage` | Create, rename, and delete groups, move hosts between groups, set a host's tags and the tag a group follows, hold and release packages, acknowledge vulnerabilities for your whole organization, and upload and delete scanner imports. |

`patch` and `manage` are independent. A token with `read` and `manage` can organize
hosts but cannot create patch jobs, and a token with `read` and `patch` cannot
organize hosts. Give write access only to tools that should be able to change your
setup.

### Access depends on your role

A token cannot do more than the member who created it. Your
[role](/docs/account-billing/roles/) decides which scopes you can give a token:

| Role | Scopes you can give |
| --- | --- |
| Read-only | `read` |
| Patch operator | `read`, `patch`, and `manage` |
| Owner | `read`, `patch`, and `manage` |

If a member's role is lowered later, write requests from that member's tokens are
refused with `403` and the code `role_not_allowed`. Read requests keep working.

### Change access

You can change what a token can do without creating a new one:

1. Open **Account > API tokens**.
2. Click **Change access** next to the token.
3. Tick or clear **Can create and cancel patch jobs** and **Can organise hosts and
   record decisions**, then click **Save access**.

The change applies from the token's next request. The token itself stays the same,
so nothing that uses it needs to be updated.

The member who created a token can add and remove access. The organization owner can
remove access from any member's token, but cannot add to it. Every token keeps `read`.

### See what a token did

Click **Activity** next to a token on **Account > API tokens** to see every change
made with it, with the time, the address, and the request ID. See
[API activity](/docs/integrations/api-activity/).

## Authenticate

Send the token in an `Authorization` header on every request:

```bash
curl -sS "https://sysward.com/api/v2/summary" \
  -H "Authorization: Bearer $SYSWARD_TOKEN"
```

The examples on this page assume the token is in the `SYSWARD_TOKEN` environment
variable.

- **A token in the URL is refused.** A token in the query string gets a `400` with
  `code: token_in_query`. Always use the header.
- **`401 Unauthorized`** means the token is missing, malformed, unknown, expired, or
  revoked. The answer is the same for every one of these reasons, and it carries
  `WWW-Authenticate: Bearer`:

  ```json
  {
    "type": "about:blank",
    "title": "Unauthorized",
    "status": 401,
    "detail": "A valid API token is required.",
    "code": "unauthorized",
    "request_id": "5b1d8c0e-3f4a-4c43-9a55-2d3f7b8f6a10"
  }
  ```

- **`403 Forbidden`** means the token is valid but lacks the scope the operation
  needs. The `detail` names the scope, for example
  `This token does not have the patch scope.`, and `code` is `insufficient_scope`.
  A write from a token whose creator's role no longer allows it also gets `403`, with
  `code` set to `role_not_allowed`.

An ID that belongs to another organization and an ID that does not exist give the
same `404`.

## Scopes and operations

| Scope | Operations |
| --- | --- |
| `read` | Every `GET`: `/summary`, `/compliance`, `/hosts`, `/hosts/{id}`, `/hosts/{id}/packages`, `/hosts/{id}/updates`, `/hosts/{id}/vulnerabilities`, `/hosts/{id}/jobs`, `/groups`, `/groups/{id}`, `/tags`, `/updates`, `/vulnerabilities`, `/vulnerabilities/{cve}`, `/packages`, `/jobs`, `/jobs/{id}`, `/schedules`, `/rollouts`, `/rollouts/{id}`, `/sub-organizations`, `/scanner-imports`, `/scanner-imports/{id}`, `/export/hosts`, `/export/vulnerabilities`, `/alerts/destinations`, `/alerts/deliveries`. |
| `patch` | `POST /jobs`, `DELETE /jobs/{id}`, `DELETE /schedules/{id}`. |
| `manage` | `POST /groups`, `PATCH /groups/{id}`, `DELETE /groups/{id}`, `PUT /hosts/{id}/group`, `PUT /hosts/{id}/tags`, `PUT /groups/{id}/tag`, `POST /hosts/{id}/holds`, `POST /hosts/{id}/holds/release`, `PUT /vulnerabilities/{cve}/acknowledgement`, `DELETE /vulnerabilities/{cve}/acknowledgement`, `POST /scanner-imports`, `DELETE /scanner-imports/{id}`. |
| `patch` and `manage` | `PUT /groups/{id}/policy`, `DELETE /groups/{id}/policy`. See [Patch policies](#patch-policies). Also `POST /rollouts`, `PUT /rollouts/{id}`, `DELETE /rollouts/{id}`, `POST /rollouts/{id}/resume`. See [Rollouts](#rollouts). |

`GET /openapi.json` is the one operation that needs no token. Every write is made in
one transaction (all of it happens or none of it does) and is recorded in your
organization's [audit log](/docs/account-billing/audit-log/) with the token that made
it.

## Pagination

List operations use cursors. They accept two query parameters:

- `limit`: the page size. The default is 100 and the most is 500. A larger value is
  capped at 500. Zero or a negative value is rejected with `400`.
- `cursor`: the `next_cursor` of the previous page. Treat it as opaque. A cursor
  works only on the list it came from.

A list answers `{"data": [...], "next_cursor": "..."}`. Pass `next_cursor` back as
`cursor` until it is `null`. Every list has a stable order (an ID, a package name, or
a CVE ID), so a list never skips or repeats a row while hosts check in.

`GET /vulnerabilities/{cve}` pages through the hosts a CVE affects the same way, in
`affected_hosts` and `next_cursor`.

## Rate limits

Each token may make **600 reads and 60 writes a minute**. A write is any request that
is not a `GET`. Every authenticated response carries:

| Header | Meaning |
| --- | --- |
| `RateLimit-Limit` | Requests allowed a minute for this token and kind of request. |
| `RateLimit-Remaining` | Requests left in the current allowance. |
| `RateLimit-Reset` | Seconds until the allowance is full again. |

A request over the limit gets `429` with `code: rate_limited` and a `Retry-After`
header giving the seconds to wait. An export counts as one request. A coarser limit of
3,000 requests a minute per client IP address applies before the token is checked, and
also answers `429` with `Retry-After`.

Some expensive operations have their own limits, shared by all tokens of an
organization: see [Exports](#exports) and [The compliance report](#the-compliance-report).
Requests from an [MCP connection](/docs/integrations/mcp/) count against the same
allowance as the REST API.

## Errors

Every error is `application/problem+json`
([RFC 9457](https://www.rfc-editor.org/rfc/rfc9457)):

| Field | Meaning |
| --- | --- |
| `type` | `about:blank` when the status says it all. |
| `title` | The HTTP status text. |
| `status` | The HTTP status code. |
| `detail` | What went wrong, for a person. |
| `code` | A stable, machine-readable code. Branch on this, not on `detail`. |
| `request_id` | The request ID, also in the `X-Request-Id` header. Quote it when you contact support. |

Send your own `X-Request-Id` (up to 64 letters, digits, `.`, `_`, or `-`) to have it
echoed back. A `409` for a group name that is taken also carries `group_id` (the
group that has the name), and `group_not_empty` carries `host_count`, and `group_in_rollout` carries `rollout_id`.

| Status | `code` | Meaning |
| --- | --- | --- |
| 400 | `validation_failed` | A parameter or body field is missing or not valid. |
| 400 | `invalid_parameter` | A path or query parameter is missing or not valid. |
| 400 | `token_in_query` | An API token was sent in the URL. |
| 400 | `idempotency_key_required` | `POST /jobs` needs an `Idempotency-Key` header (not for a dry run). |
| 400 | `invalid_idempotency_key` | The key must be 1 to 128 visible ASCII characters. |
| 401 | `unauthorized` | The token is missing, malformed, unknown, expired, or revoked. |
| 403 | `insufficient_scope` | The token lacks the scope the operation needs. |
| 403 | `role_not_allowed` | The role of the member who created the token does not allow this write. |
| 404 | `not_found` | No such resource in your organization. |
| 405 | `method_not_allowed` | The method is not allowed on that path. |
| 409 | `conflict` | A group name is taken by another group (`group_id` names it). |
| 409 | `group_not_empty` | A group that still has hosts cannot be deleted (`host_count`). |
| 409 | `group_from_tag` | The host's group is set by a tag, so it cannot be moved by hand. Change its tags. |
| 409 | `group_changed` | The host is not in the group named by `only_if_group_id`. Nothing was changed. |
| 409 | `tag_in_use` | Another group already follows the tag (`group_id` names it). |
| 409 | `tag_conflict` | The host would carry the tags of two tag-based groups. |
| 409 | `group_in_rollout` | A group that is in a rollout cannot be deleted. Take it out of the rollout first (`rollout_id` names it). |
| 409 | `idempotency_key_reused` | The `Idempotency-Key` was already used with a different request. |
| 409 | `job_already_finished` | The job has finished and cannot be cancelled. |
| 409 | `job_not_cancellable` | A queued hold or release job, or a restart, cannot be cancelled. |
| 409 | `schedule_already_finished` | The scheduled job has already finished and cannot be cancelled. |
| 413 | `payload_too_large` | The request body is larger than 64 KiB. |
| 415 | `unsupported_media_type` | The request body is not `application/json`. |
| 422 | `too_many_jobs` | One request would create more than 5,000 jobs. |
| 422 | `too_many_hosts` | A group of more than 500 hosts was named as a target. |
| 422 | `too_many_schedules` | The organization would pass 10,000 pending scheduled jobs. |
| 422 | `too_many_groups` | The organization would pass 2,000 groups. |
| 422 | `too_many_tags` | A host carries at most 20 tags. |
| 422 | `package_not_installed` | A hold names a package the host does not have installed. |
| 422 | `unsupported_host` | The host's operating system has no package holds. |
| 422 | `invalid_acknowledgement` | The acknowledgement is not valid. See [Acknowledge a vulnerability](#acknowledge-a-vulnerability). |
| 429 | `rate_limited` | The token, or the organization for exports and reports, used its allowance. Wait `Retry-After` seconds. |
| 429 | `export_in_progress` | An export is already running for your organization. |
| 429 | `report_in_progress` | A compliance report is already running for your organization. |
| 429 | `create_in_progress` | Another request is creating jobs for your organization. Retry the same request with the same key. |
| 429 | `idempotency_storage_full` | The token's stored responses are full. Wait `Retry-After` seconds. |
| 503 | `temporarily_unavailable` | The service could not take the request in time. Nothing was written. Wait `Retry-After` seconds and retry. |
| 500 | `internal_error` | Something went wrong on our side. Retry, and quote the `request_id` if it keeps happening. |

Request bodies are JSON, at most 64 KiB, and a field the API does not know is an
error. New fields, endpoints, and optional parameters can be added without notice, so
write your client to ignore response fields it does not know.

Host names, package names, versions, group names, and job error output come from your
hosts or your members. They are returned as JSON strings with control characters
removed. Treat them as untrusted input in your own tools.

## Idempotency keys

`POST /jobs` is the one request that needs an `Idempotency-Key` header, so a retry
after a timeout cannot patch twice. The key is 1 to 128 visible ASCII characters, for
example a UUID.

- The same key with the same request, within 24 hours, returns the first response
  unchanged with the header `Idempotency-Replayed: true`, and does nothing.
- The same key with a different request is `409` with `code: idempotency_key_reused`.
- A request that fails is not remembered, so you can retry it with the same key.
- Keys belong to the token that sent them.

A dry run needs no key. The organizing writes (`manage`) need none either: each one
sets a state, such as this host in that group, so repeating it is harmless and gives
the same answer. Where a repeat changes nothing, the answer says `changed: false` and
nothing is added to the audit log.

## Dry runs

`POST /jobs?dry_run=true` answers what would be created and creates nothing: no jobs,
no scheduled jobs, no change to any package, no audit record, and no idempotency
record. The answer has the same shape as the real one, with `dry_run: true` and an
`id` of `null` on the entries. See the [worked example](#create-a-patch-job-dry-run-first).

## Exports

`GET /export/hosts` and `GET /export/vulnerabilities` stream the whole set in one
request, with no row cap.

- **NDJSON** is the default: one object per line, then a last line
  `{"_end": true, "count": N}`.
- **CSV:** send `Accept: text/csv` for a header row and then one row per item. CSV
  text that begins with `=`, `+`, `-`, `@`, a tab, or a carriage return is prefixed
  with a single quote so a spreadsheet does not read it as a formula.

If something fails after the first bytes are sent, the server aborts the connection,
so treat an export as complete only when the transfer finished without an error and,
for NDJSON, the last line is `_end` with a `count` equal to the number of lines
before it.

An organization can have one export running at a time, across all of its tokens, and
can start 6 a minute. A second export while one runs is `429` with
`code: export_in_progress` and `Retry-After: 5`. An export is cut off after 10
minutes, and the client must accept each batch within 30 seconds.

```bash
curl -sS "https://sysward.com/api/v2/export/hosts" \
  -H "Authorization: Bearer $SYSWARD_TOKEN" \
  -H "Accept: text/csv" -o hosts.csv
```

## The compliance report

`GET /compliance` returns the evidence behind the **Compliance** page, calculated by
the same code: how much of your fleet has usable CVE data (`coverage`), which
known-exploited vulnerabilities are open and how they stand against CISA's due dates
(`known_exploited`), and how long critical and high findings stay open and how many
were fixed in the period (`remediation`).

The period is `from` to `to`, both inclusive, as `YYYY-MM-DD` dates in UTC. With
neither, it is the last 90 days up to today. A period can be at most 400 days. Every
list in the report holds at most 50 entries and has a `*_total` beside it.

An organization can have one report running at a time and can start 6 a minute. A
second report while one runs is `429` with `code: report_in_progress` and
`Retry-After: 5`.

## Alert destinations

Two operations let you read the [alert destinations](/docs/integrations/alerts/) of your
organization and what was sent to them. Both need the `read` scope.

- `GET /alerts/destinations` returns `{"data": [...]}` with one entry for each destination:
  `id`, `kind`, `name`, `host`, `event_types`, `enabled`, `disabled_reason`,
  `last_delivery_at`, `last_delivery_status`, and `created_at`. It is not paged, because an
  organization has at most 10.
- `GET /alerts/deliveries` returns the delivery log, newest first, as
  `{"data": [...], "next_cursor": ...}`. Each delivery has `id`, `destination` (`id` and
  `name`), `event_id`, `event_type`, `status`, `attempts`, `http_status`, `error`, `ticket`,
  `created_at`, `last_attempt_at`, and `next_attempt_at`. It accepts `destination_id`,
  `status`, `limit`, and `cursor`. Deliveries are kept for 30 days.

An address, a signing secret, or a credential is never returned. You cannot create or
change a destination with an API token: do that on the Alerts page, as an owner.

## Sub-organizations

`GET /sub-organizations` returns one row for your organization and one for each of its
[sub-organizations](/docs/account-billing/sub-organizations/), with a total. It needs
the `read` scope and a token of your organization. The sub-organizations listed are
the ones the member who created the token can see in the app: all of them for an
owner, and the ones the member has access to otherwise. It returns numbers only: the
hosts, groups, and jobs of a sub-organization are not read through the token of your
organization. An organization without sub-organizations gets one row.

SysWard prepares one of these reports at a time for an organization. A request that
arrives while another is being prepared gets `429` with the code `report_in_progress`
and a `Retry-After` header.

The first entry is your own organization (`parent: true`). `target_days` is the
remediation target used for `over_target`.

```bash
curl -sS "https://sysward.com/api/v2/sub-organizations" \
  -H "Authorization: Bearer $SYSWARD_TOKEN"
```

```json
{
  "target_days": 30,
  "organizations": [
    {"id": 12, "name": "Example MSP", "parent": true, "hosts": 4, "hosts_offline": 0, "open_findings": 3, "over_target": 0, "kev_open": 0},
    {"id": 57, "name": "Client A", "parent": false, "hosts": 38, "hosts_offline": 2, "open_findings": 21, "over_target": 4, "kev_open": 1}
  ],
  "total": {"hosts": 42, "hosts_offline": 2, "open_findings": 24, "over_target": 4, "kev_open": 1},
  "generated_at": "2026-12-08T15:04:05Z"
}
```

## Worked examples

The responses below are shortened, and the values are illustrative. Field names and
shapes follow the [API reference](/docs/integrations/api-reference/).

### List hosts

Hosts that are reporting, two at a time. Filters combine, and a full list is in
[`GET /hosts`](/docs/integrations/api-reference/#get-hosts).

```bash
curl -sS "https://sysward.com/api/v2/hosts?status=reporting&limit=2" \
  -H "Authorization: Bearer $SYSWARD_TOKEN"
```

```json
{
  "data": [
    {
      "id": 1412,
      "hostname": "web-01",
      "display_name": "web-01",
      "os_name": "ubuntu",
      "os_version": "24.04",
      "group": { "id": 7, "name": "Production" },
      "pending_updates": 6,
      "pending_security_updates": 2,
      "reboot_required": false,
      "status": "reporting",
      "last_report_at": "2026-12-04T15:00:12Z",
      "agent_version": "1087",
      "cpu_count": 4,
      "memory": 8143512,
      "shares_identifier": false,
      "created_at": "2026-03-18T09:30:00Z"
    },
    {
      "id": 1413,
      "hostname": "db-01",
      "display_name": "db-01",
      "os_name": "ubuntu",
      "os_version": "24.04",
      "group": { "id": 7, "name": "Production" },
      "pending_updates": 3,
      "pending_security_updates": 0,
      "reboot_required": false,
      "status": "reporting",
      "last_report_at": "2026-12-04T15:01:40Z",
      "agent_version": "1087",
      "cpu_count": 8,
      "memory": 16287024,
      "shares_identifier": false,
      "created_at": "2026-03-18T09:31:00Z"
    }
  ],
  "next_cursor": "Zzs..."
}
```

Pass `next_cursor` back as `cursor` to get the next two hosts.

### Pending security updates across the fleet

Packages with a security update waiting on at least one host, with the number of hosts
waiting. `GET /updates` is ordered by package name.

```bash
curl -sS "https://sysward.com/api/v2/updates?security=true&limit=100" \
  -H "Authorization: Bearer $SYSWARD_TOKEN"
```

```json
{
  "data": [
    {
      "name": "openssh-server",
      "security": true,
      "host_count": 2,
      "candidate_versions": ["1:9.6p1-3ubuntu13.4"]
    },
    {
      "name": "openssl",
      "security": true,
      "host_count": 14,
      "candidate_versions": ["3.0.13-0ubuntu3.4"]
    }
  ],
  "next_cursor": null
}
```

Add `group_id=7` to look at one group, or use `GET /hosts/{id}/updates` for one host.

### Hosts affected by a CVE

`GET /vulnerabilities/{cve}` returns the CVE and a page of the hosts it affects, with
the package, the installed version, and the version that fixes it. The CVE ID is
matched without regard to case.

```bash
curl -sS "https://sysward.com/api/v2/vulnerabilities/CVE-2024-6387" \
  -H "Authorization: Bearer $SYSWARD_TOKEN"
```

```json
{
  "cve": "CVE-2024-6387",
  "severity": "high",
  "known_exploited": false,
  "epss": 0.0123,
  "cvss_score": 8.1,
  "cvss_version": "3.1",
  "cvss_vector": "CVSS:3.1/AV:N/AC:H/PR:N/UI:N/S:U/C:H/I:H/A:H",
  "risk_score": 59,
  "risk_estimated": false,
  "fix_available": true,
  "affected_host_count": 1,
  "acknowledged": false,
  "description": "A signal handler race condition in OpenSSH's server (sshd).",
  "link": "https://nvd.nist.gov/vuln/detail/CVE-2024-6387",
  "affected_hosts": [
    {
      "host": { "id": 1412, "hostname": "web-01", "display_name": "web-01" },
      "package": "openssh-server",
      "installed_version": "1:9.6p1-3ubuntu13.3",
      "fixed_version": "1:9.6p1-3ubuntu13.4"
    }
  ],
  "next_cursor": null
}
```

A CVE that none of your hosts has is `404`, the same answer as for an unknown CVE.
`GET /vulnerabilities` lists every open CVE, and takes the filters `severity`,
`known_exploited`, `fix_available`, `acknowledged`, and `group_id`.

`cvss_score` is the CVSS base score from the National Vulnerability Database, with its
version in `cvss_version`. It is `null` when no score is known. `risk_score` is a
number from 0 to 100 built from the CVSS score, CISA's Known Exploited
Vulnerabilities catalog, and EPSS. `risk_estimated` is `true` when no CVSS score was
known and the severity was used in its place. See
[The risk score](/docs/using-sysward/cves/#the-risk-score) for the rule.

### Create a patch job (dry run first)

This needs a token with the `patch` scope. Creating jobs is a two-step habit: ask what
would happen, then do it.

First, the dry run. It needs no `Idempotency-Key` and writes nothing:

```bash
curl -sS -X POST "https://sysward.com/api/v2/jobs?dry_run=true" \
  -H "Authorization: Bearer $SYSWARD_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"type": "upgrade_packages", "hosts": [1412], "packages": ["openssl"]}'
```

```json
{
  "dry_run": true,
  "run_at": null,
  "results": [
    {
      "host": { "id": 1412, "hostname": "web-01", "display_name": "web-01" },
      "reason": null,
      "jobs": [
        {
          "id": null,
          "host": { "id": 1412, "hostname": "web-01", "display_name": "web-01" },
          "type": "upgrade_package",
          "value": "openssl",
          "status": "pending",
          "error_message": null,
          "error_truncated": false,
          "created_at": null,
          "updated_at": null,
          "finished_at": null
        }
      ],
      "schedules": [],
      "skipped": [],
      "skipped_total": 0
    }
  ]
}
```

If the plan looks right, send the same body without `dry_run`, and with an
`Idempotency-Key`:

```bash
curl -sS -X POST "https://sysward.com/api/v2/jobs" \
  -H "Authorization: Bearer $SYSWARD_TOKEN" \
  -H "Idempotency-Key: $(uuidgen)" \
  -H "Content-Type: application/json" \
  -d '{"type": "upgrade_packages", "hosts": [1412], "packages": ["openssl"]}'
```

The answer has the same shape, with `dry_run: false` and real job IDs. The request
`type` is one of:

| `type` | Upgrades |
| --- | --- |
| `upgrade_all` | Every pending update on each host, except held packages and ones already queued. On a Mac: every pending Homebrew update. |
| `upgrade_packages` | The packages in `packages` (1 to 100 names), where each is a pending update. |
| `fix_vulnerability` | What fixes the CVE in `cve` on each host. |
| `upgrade_homebrew_casks` | Every pending Homebrew cask (application) update on each Mac. Formulae are left alone. A host that is not a Mac is skipped with `unsupported_host`. |

Name the targets with `hosts` (1 to 500 host IDs) or `group_id`, never both. Add
`run_at` (RFC 3339, in the future, at most 366 days ahead) to schedule the jobs
instead of queueing them now. There is one entry in `results` per host. Packages that
got no job are in `skipped` with a `reason`: `held`, `already_queued`,
`already_scheduled`, `not_pending`, `invalid_name`, `unsupported_host`,
`shared_identity`, or `no_fix`. `invalid_name` means the name the host reported for
the package is not a plain package name, and SysWard never creates a job for one.

On a Windows host, `upgrade_all` includes the pending Chocolatey and WinGet
upgrades, and `upgrade_packages` takes their names as the Pending tab shows them,
for example `winget/7zip.7zip`. If the host stopped offering that version since its
last check-in, the package is skipped with `not_pending`.

A Mac is included for Homebrew upgrades only, and only for a token created by an
owner of the organization. It is never included with `run_at`: there are no
scheduled upgrades on Macs. Anything else on a Mac is skipped with
`unsupported_host`. Apple's own updates are requested in the web app.

Follow a job with `GET /jobs/{id}`, whose `status` is `pending`, `completed`,
`failed`, or `cancelled`. Cancel one that has not started with `DELETE /jobs/{id}`.

### Tag a host

This needs a token with the `manage` scope. The request replaces the host's whole tag
list: a tag you leave out is removed, and an empty list removes them all. See
[Tags and tag-based groups](/docs/using-sysward/tags/) for what a tag may contain.

```bash
curl -sS -X PUT "https://sysward.com/api/v2/hosts/1412/tags" \
  -H "Authorization: Bearer $SYSWARD_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"tags": ["env:prod", "role:web"]}'
```

```json
{
  "host_id": 1412,
  "tags": ["env:prod", "role:web"],
  "changed": true,
  "group": { "id": 7, "name": "Production" }
}
```

`group` is where the host is afterwards. If `env:prod` is the tag a group follows,
the host is now in that group. List hosts by tag with `GET /hosts?tag=env:prod`, and
the tags in use, with the number of hosts and the group each belongs to, with
`GET /tags`.

Make a group follow a tag with `PUT /groups/{id}/tag` and `{"tag": "env:prod"}`, or
create it that way with `"match_tag"` in `POST /groups`. `{"tag": null}` goes back
to choosing members by hand.

A tag write that puts hosts into a group whose
[patch policy](/docs/using-sysward/patch-policies/) is switched on needs the `patch`
scope as well as `manage`, because those hosts are then patched in the group's
window. Without it the answer is `403` with `code: insufficient_scope` and nothing
changes.

### Move a host to a group

This needs a token with the `manage` scope. Use `{"group_id": null}` to take the host
out of its group.

```bash
curl -sS -X PUT "https://sysward.com/api/v2/hosts/1412/group" \
  -H "Authorization: Bearer $SYSWARD_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"group_id": 7}'
```

```json
{
  "host_id": 1412,
  "group_id": 7,
  "group_name": "Production",
  "changed": true,
  "agent_group": null,
  "reverts_at_next_check_in": false
}
```

An agent started with `-group NAME` puts its host back in the group called `NAME`
every time it checks in. When that would undo your move, `reverts_at_next_check_in` is
`true` and `agent_group` shows the name the agent reported.

To act on what you read earlier, add `only_if_group_id`. The move is then made only if
the host is in that group at the moment of the write. If somebody has moved it in the
meantime, nothing is changed and the answer is `409` with `code: group_changed`.

```bash
curl -sS -X PUT "https://sysward.com/api/v2/hosts/1412/group" \
  -H "Authorization: Bearer $SYSWARD_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"group_id": null, "only_if_group_id": 7}'
```

### Acknowledge a vulnerability

This needs a token with the `manage` scope. **The decision applies to your whole
organization**, not to one host: it hides the CVE from the open lists, from the
pending-security email, and from the webhook, for every member, until you clear it
(or, for `snoozed`, until the snooze ends). It is the same decision you can record on
the vulnerabilities page.

`status` is one of:

| `status` | Meaning |
| --- | --- |
| `acknowledged` | Seen and handled elsewhere. |
| `accepted_risk` | The risk is accepted. A `note` is required. |
| `snoozed` | Hidden until `snoozed_until`, which is required, in the future, and within 366 days. |

`note` is at most 500 characters and is shown to the other members of your
organization.

```bash
curl -sS -X PUT "https://sysward.com/api/v2/vulnerabilities/CVE-2024-6387/acknowledgement" \
  -H "Authorization: Bearer $SYSWARD_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"status": "accepted_risk", "note": "Not reachable from the internet; fixed in the next image."}'
```

```json
{
  "cve": "CVE-2024-6387",
  "status": "accepted_risk",
  "snoozed_until": null,
  "note": "Not reachable from the internet; fixed in the next image.",
  "set_by": { "id": 12, "email": "ops@example.com" },
  "updated_at": "2026-12-06T09:30:00Z",
  "changed": true
}
```

Recording the decision a CVE already has is a success with `changed: false`. To bring a
CVE back into the open lists, send `DELETE` to the same path, which answers `204`.

### Import a scanner export

`POST /scanner-imports` stores the findings of a vulnerability scanner's CSV export
and matches its hosts to your SysWard hosts. It needs the `manage` scope. Send the
file as the request body with `Content-Type: text/csv`. `name` is a label for your own
reference, and `source` names the layout (`tenable`, `qualys`, `rapid7`,
`crowdstrike`, or `generic`). Leave `source` out to have the layout recognised from
the header row.

```bash
curl -sS -X POST "https://sysward.com/api/v2/scanner-imports?name=december-scan.csv" \
  -H "Authorization: Bearer $SYSWARD_TOKEN" \
  -H "Content-Type: text/csv" \
  --data-binary @december-scan.csv
```

```json
{
  "id": 41,
  "source": "tenable",
  "name": "december-scan.csv",
  "rows_read": 1840,
  "rows_skipped": 212,
  "findings": 1311,
  "hosts_matched": 37,
  "hosts_unmatched": 4,
  "created_at": "2026-12-08T09:30:00Z",
  "created_by": null,
  "via_api": true
}
```

`GET /scanner-imports/41` returns the hosts that matched none of yours and the
findings by CVE. For each CVE it gives the number of hosts the scanner reported
(`hosts`), how many of those are SysWard hosts (`matched_hosts`), on how many of those
SysWard has the CVE open (`seen_hosts`), and on how many a fixed version is published
(`fixable_hosts`).

A file can be up to 10 MB. A file that is not CSV text, or whose columns are not
recognised, is refused with `422` and a `code` that says why, and nothing is stored.
Your organization keeps its 10 most recent imports, can run one import at a time, and
can start 6 a minute. See [Scanner imports](/docs/using-sysward/scanner-imports/) for
the supported exports and how hosts are matched.

## Patch policies

A [patch policy](/docs/using-sysward/patch-policies/) patches a group automatically
in a weekly maintenance window. A group has at most one.

| Operation | Scope | What it does |
| --- | --- | --- |
| `GET /groups/{id}/policy` | `read` | Returns `policy` (or `null`), `current_window`, `next_window`, and `runs`. |
| `GET /groups/{id}/policy/preview?updates=security` | `read` | Shows what a window opened now would queue. `updates` is `security` or `all`. |
| `PUT /groups/{id}/policy` | `patch` and `manage` | Replaces the policy. |
| `DELETE /groups/{id}/policy` | `patch` and `manage` | Removes the policy. It answers `204`, also when there was no policy. |

`PUT` and `DELETE` need a token with **both** the `patch` and `manage` scopes. A token
with only one of them is refused with `403`.

`PUT` replaces the whole policy, so the body needs all six fields:

| Field | Value |
| --- | --- |
| `enabled` | `true` or `false`. |
| `updates` | `security` or `all`. |
| `days` | An array of `sun`, `mon`, `tue`, `wed`, `thu`, `fri`, `sat`. |
| `start` | The start time as `HH:MM`. |
| `duration_minutes` | From 30 to 1440. |
| `timezone` | An IANA name such as `Europe/London`. |

One more field is optional. `reboot` (`true` or `false`)
[restarts hosts that need it](/docs/using-sysward/patch-policies/#restart-hosts-after-patching)
after patching. Leaving it out of a `PUT` switches it off. Each run in `runs` has
`reboots`, the number of hosts sent a restart in that window, and each host in a
preview has `reboot_required` and `can_restart`.

A restart is a job of type `reboot` with the value `restart` in `GET /jobs` (filter
with `type=reboot`). It cannot be cancelled: `DELETE /jobs/{id}` answers `409` with
the code `job_not_cancellable`, because the job is handed to the host in the request
that queues it.

```bash
curl -sS -X PUT "https://sysward.com/api/v2/groups/7/policy" \
  -H "Authorization: Bearer $SYSWARD_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"enabled": true, "updates": "security", "days": ["tue", "sat"], "start": "02:00", "duration_minutes": 120, "timezone": "Europe/London"}'
```

A token with `manage` but not `patch` cannot put hosts under a policy that is
switched on, or remove a policy. These requests are refused with `403` and the code
`insufficient_scope`:

- moving a host into a group whose policy is switched on
- releasing a package hold on a host in such a group
- renaming a group whose policy is switched on
- renaming or deleting a group when another group of the same name has a policy
  switched on, because hosts that report that name would then join it
- deleting a group that has a policy

Deleting a group deletes its policy, and the audit log records both.

## Rollouts

A [rollout](/docs/using-sysward/rollouts/) patches groups one after another.

| Operation | Scope | What it does |
| --- | --- | --- |
| `GET /rollouts` | `read` | Lists the rollouts by name, with their groups in order. There are at most 50, so the list is not paged. |
| `GET /rollouts/{id}` | `read` | Returns a rollout with what each group is doing or waiting for. A stopped rollout says why, with the failed jobs in `stopped.failures`. |
| `POST /rollouts` | `patch` and `manage` | Creates a rollout. It answers `201`. |
| `PUT /rollouts/{id}` | `patch` and `manage` | Replaces the rollout's name, settings, and groups. |
| `DELETE /rollouts/{id}` | `patch` and `manage` | Removes the rollout. It answers `204`. |
| `POST /rollouts/{id}/resume` | `patch` and `manage` | Resumes a stopped rollout. The request has no body. A rollout that is not stopped gets `409` with the code `conflict`. |

Creating, changing, deleting, and resuming need a token with **both** the `patch` and
`manage` scopes. A token with only one of them is refused with `403`.

`POST` and `PUT` need all five fields:

| Field | Value |
| --- | --- |
| `name` | 1 to 100 characters. |
| `enabled` | `true` or `false`. A rollout that is off is kept and holds nothing back. |
| `wait_minutes` | From 0 to 43200 (30 days). |
| `max_failed_jobs` | From 0 to 10000. More failed jobs than this in a group stops the rollout. |
| `groups` | The group IDs in the order they are patched, from 2 to 20. A group can be in one rollout only. |

A group that does not exist and a group of another organization are refused with the
same `400`. An organization can have 50 rollouts.

```bash
curl -sS -X POST "https://sysward.com/api/v2/rollouts" \
  -H "Authorization: Bearer $SYSWARD_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name": "Staging then production", "enabled": true, "wait_minutes": 1440, "max_failed_jobs": 0, "groups": [9, 7]}'
```

The response:

```json
{
  "id": 3,
  "name": "Staging then production",
  "enabled": true,
  "wait_minutes": 1440,
  "max_failed_jobs": 0,
  "stopped": null,
  "stages": [
    {"position": 0, "group_id": 9, "group_name": "Staging", "policy": null, "state": "first", "after_group_id": null,
     "pending_jobs": 0, "failed_jobs": 0, "ready_at": null, "next_window": null, "last_run": null},
    {"position": 1, "group_id": 7, "group_name": "Production", "policy": null, "state": "waiting_policy", "after_group_id": 9,
     "pending_jobs": 0, "failed_jobs": 0, "ready_at": null, "next_window": null, "last_run": null}
  ],
  "updated_at": "2026-12-08T10:00:00Z"
}
```

Each stage's `state` is one of `first`, `released`, `ready`, `waiting_run`,
`waiting_jobs`, `waiting_policy`, `no_policy`, `failed`, `stopped`, or `off`. They
match the lines on the Rollouts page. `GET /groups/{id}/policy` also returns
`rollout`, the group's place in a rollout, or `null`.

## On the appliance

The API is part of the [self-hosted appliance](/docs/self-hosted/install/) from the
December 2026 release. [Update your appliance](/docs/self-hosted/how-to-update/) to
get it. It works the same way as on the hosted service, with these differences:

- **Base URL:** `https://YOUR_APPLIANCE/api/v2/`, where `YOUR_APPLIANCE` is the
  hostname or address you use to open the appliance in a browser. The OpenAPI
  document is at `https://YOUR_APPLIANCE/api/v2/openapi.json`.
- **Tokens:** create them on **Account > API tokens** on the appliance. A token from
  sysward.com does not work on an appliance, and the other way round.
- **Certificate:** the installer generates a self-signed certificate, so API clients
  refuse the connection until they trust it. Either
  [install your own certificate](/docs/self-hosted/custom-ssl/), or give the client
  the appliance's certificate. Copy `/opt/sysward/sysward.cert` from the appliance
  and pass it to the client, for example:

  ```bash
  curl --cacert sysward.cert \
    -H "Authorization: Bearer YOUR_API_TOKEN" \
    https://YOUR_APPLIANCE/api/v2/summary
  ```

  The certificate must match the name in the URL. Do not turn certificate checking
  off in scripts that send a token.
- **No internet needed:** the API works on an appliance with no internet access.
- **Turning it off:** the API is on by default. To turn it off, add
  `PUBLIC_API_ACCESS=off` to `/opt/sysward/.env` and run
  `sudo systemctl restart sysward`. Existing tokens stop working until you remove the
  line and restart again.

## Next steps

- Look up any operation in the [API reference](/docs/integrations/api-reference/).
- Let an AI assistant use SysWard through the [MCP server](/docs/integrations/mcp/).
- See what your tokens changed on the [API activity](/docs/integrations/api-activity/) page.
