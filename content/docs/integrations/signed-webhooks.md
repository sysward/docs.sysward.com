---
title: "Signed webhooks"
description: "Send SysWard events to your own systems as signed JSON, and check the signature on each request."
lead: ""
date: 2026-12-08T00:00:00+00:00
lastmod: 2026-12-08T00:00:00+00:00
draft: false
images: []
menu:
  docs:
    parent: "integrations"
weight: 12
toc: true
---

A signed webhook sends a JSON message to an address you choose each time something
happens in SysWard: a host has new security updates, a host stops reporting, or a host
comes back. Each request carries a signature, so your system can check that SysWard
sent it and that nobody changed it on the way.

Signed webhooks are one type of destination on the [Alerts](/docs/integrations/alerts/)
page. To post to Slack or Discord, see [Webhooks & Notifications](/docs/integrations/webhooks/).

## Set up a signed webhook

Only owners can add a destination. You need an address on your side that accepts a
`POST` request with a JSON body.

1. Open **Alerts** in the sidebar and add a destination.
2. Choose **Webhook** as the type.
3. Enter a **Name** (up to 80 characters), the **Address** of your receiver, and the
   events you want to receive under **Send me**.
4. Save. SysWard shows the **signing secret** once. Copy it and store it where your
   receiver can read it.
5. Click **Send test**. Your receiver gets a `ping` event, and the result appears in the
   delivery log.

The address must start with `https://`. SysWard refuses addresses on private or
internal networks on the hosted service. On the self-hosted appliance they are allowed.

The signing secret starts with `whsec_`. SysWard shows it only when you create the
destination and when you rotate it. It does not show the address again either, only its
host name. See [Rotate the signing secret](#rotate-the-signing-secret).

## What SysWard sends

Every event is a `POST` with a JSON body and these headers:

| Header | Value |
| --- | --- |
| `Content-Type` | `application/json` |
| `User-Agent` | `SysWard-Webhook/1` |
| `X-SysWard-Event` | The event type, for example `host.offline`. |
| `X-SysWard-Delivery` | The delivery ID. It stays the same when SysWard retries the same delivery. |
| `X-SysWard-Signature` | `t=<unix seconds>,v1=<signature>`. See [Verify the signature](#verify-the-signature). |

The body is an envelope with the same fields for every event:

```json
{
  "id": "evt_1042",
  "type": "host.offline",
  "created_at": "2026-12-08T14:00:00Z",
  "organization_id": 7,
  "data": {}
}
```

| Field | Meaning |
| --- | --- |
| `id` | The event ID. It is the same for every destination that receives the event. |
| `type` | The event type. |
| `created_at` | When the event happened, in UTC. |
| `organization_id` | Your organization. |
| `data` | The details. Its fields depend on the event type. |

Host names and package names come from your machines. They are sent as JSON strings and
are cut to 255 characters. Treat them as data, not as markup or commands.

The `url` in a host is a link to the host in SysWard. It is left out when SysWard does
not know its own address.

## Events

Choose the events a destination receives when you add it. You can change the choice
later. `host.offline` and `host.online` are sent only when the
[host offline alert](/docs/integrations/alerts/#host-offline-alert) is turned on.

### security_updates.pending

A host checked in with security updates that SysWard had not told you about before. It
is sent at the same moment as the Slack or Discord message and the email about new
security updates. It lists up to 50 packages and sets `packages_truncated` to `true`
when there are more.

```json
{
  "id": "evt_1043",
  "type": "security_updates.pending",
  "created_at": "2026-12-08T14:05:12Z",
  "organization_id": 7,
  "data": {
    "host": {
      "id": 1412,
      "hostname": "web-01.example.com",
      "url": "https://sysward.com/agents/1412/details"
    },
    "pending_security": 2,
    "pending_updates": 9,
    "packages": [
      { "name": "openssl", "candidate_version": "3.0.13-0ubuntu3.4" },
      { "name": "curl", "candidate_version": "8.5.0-2ubuntu10.6" }
    ],
    "packages_truncated": false
  }
}
```

### host.offline

A host has not reported for longer than the time you set. SysWard sends one event for
each outage, not one for each minute the host stays quiet.

```json
{
  "id": "evt_1044",
  "type": "host.offline",
  "created_at": "2026-12-08T14:03:11Z",
  "organization_id": 7,
  "data": {
    "host": {
      "id": 1412,
      "hostname": "web-01.example.com",
      "url": "https://sysward.com/agents/1412/details"
    },
    "last_seen_at": "2026-12-08T12:58:40Z",
    "offline_after_minutes": 60
  }
}
```

### host.offline_bulk

When more than 10 hosts of your organization go offline in the same pass, SysWard sends
one `host.offline_bulk` event instead of one `host.offline` event for each. Destinations
that receive `host.offline` receive it, and you do not choose it separately. It lists up
to 50 hosts. `count` is the total, and `truncated` is `true` when the list is shorter
than the total.

```json
{
  "id": "evt_1045",
  "type": "host.offline_bulk",
  "created_at": "2026-12-08T14:03:11Z",
  "organization_id": 7,
  "data": {
    "count": 12,
    "hosts": [
      {
        "id": 1412,
        "hostname": "web-01.example.com",
        "url": "https://sysward.com/agents/1412/details",
        "last_seen_at": "2026-12-08T12:58:40Z"
      },
      {
        "id": 1413,
        "hostname": "web-02.example.com",
        "url": "https://sysward.com/agents/1413/details",
        "last_seen_at": "2026-12-08T12:59:02Z"
      }
    ],
    "truncated": false,
    "offline_after_minutes": 60
  }
}
```

The list above is shortened. A real event with `count` 12 lists 12 hosts.

### host.online

A host that was reported as offline has reported again. It is sent only for hosts that
had an offline alert.

```json
{
  "id": "evt_1046",
  "type": "host.online",
  "created_at": "2026-12-08T15:20:47Z",
  "organization_id": 7,
  "data": {
    "host": {
      "id": 1412,
      "hostname": "web-01.example.com",
      "url": "https://sysward.com/agents/1412/details"
    },
    "offline_since": "2026-12-08T14:03:11Z",
    "last_seen_at": "2026-12-08T15:20:30Z"
  }
}
```

### host.online_bulk

When more than 10 of your hosts that were reported as offline report again in the same
pass, SysWard sends one `host.online_bulk` event instead of one `host.online` event for
each. Destinations that receive `host.online` receive it, and you do not choose it
separately. It lists up to 50 hosts. `count` is the total, and `truncated` is `true`
when the list is shorter than the total.

```json
{
  "id": "evt_1048",
  "type": "host.online_bulk",
  "created_at": "2026-12-08T15:21:02Z",
  "organization_id": 7,
  "data": {
    "count": 12,
    "hosts": [
      {
        "id": 1412,
        "hostname": "web-01.example.com",
        "url": "https://sysward.com/agents/1412/details",
        "offline_since": "2026-12-08T14:03:11Z",
        "last_seen_at": "2026-12-08T15:20:30Z"
      },
      {
        "id": 1413,
        "hostname": "web-02.example.com",
        "url": "https://sysward.com/agents/1413/details",
        "offline_since": "2026-12-08T14:03:11Z",
        "last_seen_at": "2026-12-08T15:20:41Z"
      }
    ],
    "truncated": false
  }
}
```

The list above is shortened. A real event with `count` 12 lists 12 hosts.

### ping

The test event that **Send test** sends. You cannot subscribe to it.

```json
{
  "id": "evt_1047",
  "type": "ping",
  "created_at": "2026-12-08T15:30:00Z",
  "organization_id": 7,
  "data": {
    "message": "This is a test from SysWard."
  }
}
```

## Verify the signature

Check the signature on every request before you act on it. Anyone who knows your
receiver's address can send it a request. Only SysWard and you know the signing secret.

The signature is an HMAC-SHA256 in hexadecimal. To check one:

1. Read the **raw** request body as bytes. Do not parse the JSON and write it out again:
   a different spacing or key order gives a different signature.
2. Read `X-SysWard-Signature` and take the timestamp `t` and the signature `v1` from it.
3. Reject the request if `t` is more than 5 minutes away from your clock.
4. Build the string `<t>.<raw body>`: the timestamp, a dot, then the body bytes.
5. Compute the HMAC-SHA256 of that string. The key is the whole signing secret exactly as
   shown, including `whsec_`. Do not decode it.
6. Compare your result with `v1` in constant time. If they differ, reject the request
   with a `4xx` status.

Because the timestamp is part of the signed string, someone who captured a request cannot
send it again later with a new timestamp.

The examples below use a made-up secret. Use your own.

| | |
| --- | --- |
| Secret | `whsec_dGhpcy1pcy1hLXRlc3Qtc2VjcmV0LW5vdC1hLXJlYWwtb25l` |
| Body | `{"id":"evt_1042","type":"host.offline","created_at":"2026-12-08T14:00:00Z","organization_id":7,"data":{"host":{"id":1412,"hostname":"web-01.example.com"}}}` |
| Header | `t=1796738400,v1=7a1773667a897d6dbf0a1387a7c6b0f865c9e66a9b71c1eced6da7cfa36ad3d8` |

With the clock at `1796738400`, each function below accepts this request. It rejects the
request if the body, the secret, or the timestamp changed, and when the clock is 10
minutes later.

### Python

This uses only the standard library.

```python
import hashlib
import hmac
import time

TOLERANCE_SECONDS = 300  # reject anything older (or newer) than 5 minutes


def verify_signature(secret, header, raw_body, now=None, tolerance=TOLERANCE_SECONDS):
    """Return True if the X-SysWard-Signature header is valid for raw_body.

    secret    the signing secret exactly as shown, including the whsec_ prefix
    header    the value of the X-SysWard-Signature header
    raw_body  the request body as bytes, before any JSON parsing
    """
    if now is None:
        now = time.time()

    timestamp = None
    signatures = []
    for part in header.split(","):
        key, _, value = part.strip().partition("=")
        if key == "t":
            timestamp = value
        elif key == "v1":
            signatures.append(value)
    if timestamp is None or not signatures:
        return False

    try:
        sent_at = int(timestamp)
    except ValueError:
        return False
    if abs(now - sent_at) > tolerance:
        return False

    signed = timestamp.encode() + b"." + raw_body
    expected = hmac.new(secret.encode(), signed, hashlib.sha256).hexdigest()
    return any(hmac.compare_digest(expected, s) for s in signatures)
```

In a web framework, pass the bytes of the request exactly as received. In Flask, that is
`request.get_data()`:

```python
@app.post("/sysward")
def sysward():
    header = request.headers.get("X-SysWard-Signature", "")
    if not verify_signature(SECRET, header, request.get_data()):
        return "invalid signature", 400
    event = request.get_json()
    # act on event["type"] and event["data"]
    return "", 204
```

### Node.js

This uses only the built-in `crypto` module. `timingSafeEqual` throws when the two
values have different lengths, so the function checks the length first.

```javascript
const crypto = require("crypto");

const TOLERANCE_SECONDS = 300; // reject anything older (or newer) than 5 minutes

// secret:  the signing secret exactly as shown, including the whsec_ prefix
// header:  the value of the X-SysWard-Signature header
// rawBody: the request body as a Buffer, before any JSON parsing
function verifySignature(secret, header, rawBody, now = Date.now() / 1000, tolerance = TOLERANCE_SECONDS) {
  let timestamp = null;
  const signatures = [];
  for (const part of String(header || "").split(",")) {
    const [key, value = ""] = part.trim().split("=");
    if (key === "t") timestamp = value;
    if (key === "v1") signatures.push(value);
  }
  if (!/^\d+$/.test(timestamp || "") || signatures.length === 0) return false;
  if (Math.abs(now - Number(timestamp)) > tolerance) return false;

  const expected = crypto
    .createHmac("sha256", secret)
    .update(`${timestamp}.`)
    .update(rawBody)
    .digest();

  return signatures.some((sig) => {
    const given = Buffer.from(sig, "hex");
    return given.length === expected.length && crypto.timingSafeEqual(given, expected);
  });
}
```

In Express, read the raw body with `express.raw`. Do not use `express.json` on this
route, because it replaces the bytes with a parsed object:

```javascript
const express = require("express");
const app = express();

app.post("/sysward", express.raw({ type: "application/json" }), (req, res) => {
  const header = req.get("X-SysWard-Signature");
  if (!verifySignature(process.env.SYSWARD_WEBHOOK_SECRET, header, req.body)) {
    return res.status(400).send("invalid signature");
  }
  const event = JSON.parse(req.body.toString("utf8"));
  // act on event.type and event.data
  res.sendStatus(204);
});
```

### Go

This uses only the standard library.

```go
package main

import (
    "crypto/hmac"
    "crypto/sha256"
    "encoding/hex"
    "math"
    "strconv"
    "strings"
    "time"
)

const tolerance = 5 * time.Minute // reject anything older (or newer) than this

// verifySignature reports whether header (the X-SysWard-Signature value) is a
// valid signature of rawBody under secret. The secret is the string exactly as
// shown, including the whsec_ prefix. rawBody is the body before JSON parsing.
func verifySignature(secret, header string, rawBody []byte, now time.Time) bool {
    var timestamp string
    var signatures []string
    for _, part := range strings.Split(header, ",") {
        key, value, _ := strings.Cut(strings.TrimSpace(part), "=")
        switch key {
        case "t":
            timestamp = value
        case "v1":
            signatures = append(signatures, value)
        }
    }
    sentAt, err := strconv.ParseInt(timestamp, 10, 64)
    if err != nil || len(signatures) == 0 {
        return false
    }
    if math.Abs(float64(now.Unix()-sentAt)) > tolerance.Seconds() {
        return false
    }

    mac := hmac.New(sha256.New, []byte(secret))
    mac.Write([]byte(timestamp + "."))
    mac.Write(rawBody)
    expected := mac.Sum(nil)

    for _, s := range signatures {
        given, err := hex.DecodeString(s)
        if err == nil && hmac.Equal(given, expected) {
            return true
        }
    }
    return false
}
```

In an `net/http` handler, read the body once with `io.ReadAll(r.Body)` and pass those
bytes in. Call it with `time.Now()`:

```go
func handler(w http.ResponseWriter, r *http.Request) {
    body, err := io.ReadAll(http.MaxBytesReader(w, r.Body, 1<<20))
    if err != nil {
        http.Error(w, "bad request", http.StatusBadRequest)
        return
    }
    if !verifySignature(secret, r.Header.Get("X-SysWard-Signature"), body, time.Now()) {
        http.Error(w, "invalid signature", http.StatusBadRequest)
        return
    }
    // decode body and act on the event
    w.WriteHeader(http.StatusNoContent)
}
```

## Retries and duplicates

SysWard counts a delivery as done when your receiver answers with a `2xx` status within
10 seconds. Answer quickly, and do the slow work after you have replied.

Anything else is a failed attempt: a different status, a timeout, a connection error, or
a redirect. SysWard does not follow redirects, so give the final address. It tries again
after about 1 minute, 5 minutes, 30 minutes, and 2 hours. That is 5 attempts in all.
After the fifth failure the delivery is marked failed.

SysWard turns a destination off when 20 deliveries in a row have failed for good and it
has been failing for at least 24 hours. It records this in your audit log, and the Alerts
page shows why. Fix the receiver and turn the destination back on from the Alerts page.
A delivery that works resets the count.

A request can arrive more than once, for example when your receiver processed it but its
answer did not reach SysWard. Drop repeats by the event `id` in the body:

- **The event `id`** is the same on every retry, and the signature covers it. It is also
  the same for every destination that receives the event, so it works when several of
  your destinations feed one system. Each retry carries a new timestamp and signature
  over the same body.
- **`X-SysWard-Delivery`** is the same on every retry of one delivery. The signature
  covers the timestamp and the body, not the headers, so use this header to find a
  delivery in your logs and in the delivery log, not to decide what to drop.

Events can arrive out of order, because a retry of an older event can land after a newer
one. Use `created_at` when order matters.

## Rotate the signing secret

Click **Rotate secret** on the destination on the Alerts page. SysWard shows the
new secret once. **The old secret stops working at once.** Requests sent after that are
signed with the new one, so update your receiver straight away. A request that is
already waiting for a retry is signed with the new secret when it is sent.

If your receiver can hold two secrets, accept both until the change has reached every
copy of it.

## Use with Zapier, Make or n8n

Tools such as Zapier, Make, and n8n can receive a SysWard event. Create a trigger that
catches a webhook (in Zapier it is **Catch Hook**), copy the address it gives you, and
use that as the **Address** of a SysWard webhook destination. Send a test to see the
event arrive, then use its fields in the steps that follow.

These triggers do not check the signature for you. The address they give you is
effectively the secret, so keep it private. If you want to check the signature, add a
code step that runs one of the functions above on the raw body. Not every tool gives a
code step the raw body. If yours does not, rely on the private address.

## Troubleshooting

**SysWard does not save the address.** On the hosted service it must be an `https://`
address. Private, internal, and local addresses are not accepted, and neither are
addresses with a user name or password in them. Fix the address, or use the self-hosted
appliance for receivers on your own network.

**The test shows `unreachable` or `timeout`.** SysWard could not connect, or your receiver
did not answer within 10 seconds. Check that the address is reachable from the internet,
that its name resolves to a public address, and that its certificate is valid.

**The test shows `http_error`.** Your receiver answered with something other than `2xx`.
The log shows the status code. SysWard does not keep or show what your receiver said, so
look in your own logs. A `401` or `403` means your receiver rejected the request. A `3xx` status means your address redirects. Use the final address.

**The signature never matches.** The usual causes are:

- The body was parsed and written out again before checking. Use the raw bytes.
- The secret is not the current one, or `whsec_` was cut off. Use the whole string.
- A proxy or framework changed the body, for example by decoding it or adding a trailing
  newline.
- Your server's clock is more than 5 minutes off. Synchronize it with NTP.

**Deliveries stopped.** Look at the destination on the Alerts page. If it was turned off
after repeated failures, it says so. Fix the cause and turn it back on.

See [Alerts](/docs/integrations/alerts/#the-delivery-log) for what every failure
category means.
