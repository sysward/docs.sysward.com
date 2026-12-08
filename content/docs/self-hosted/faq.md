---
title: "FAQ"
description: "Appliance frequently asked questions"
lead: ""
date: 2020-11-12T13:26:54+01:00
lastmod: 2026-12-07T00:00:00+00:00
draft: false
images: []
menu:
  docs:
    parent: "self-hosted"
weight: 90
toc: true
---

## How do I know if an upgrade is available without upgrading?

Check the remote version:

```bash
curl https://updates.sysward.com/appliance-version
```

Check your local version:

```bash
cat /opt/sysward/appliance-version
```

If they don't match, a newer version is available — see
[How to Update](/docs/self-hosted/how-to-update/).

## How do I install a custom SSL certificate?

Replace `/opt/sysward/sysward.cert` and `/opt/sysward/sysward.key` with your
own and restart nginx. Full details:
[Custom SSL Certificates](/docs/self-hosted/custom-ssl/).

## How do I restart nginx?

```bash
sudo systemctl restart nginx
```

## How do I back up the appliance?

Dump the PostgreSQL databases and save your `.env` — see
[Backup & Restore](/docs/self-hosted/backup-restore/).

## I've lost my password

1. Switch to the root user: `sudo su`
2. Run the password reset command:

```bash
cd /opt/sysward
source .env && ./web users:reset YOUR_EMAIL_HERE
```

## How do I add people to my appliance?

Invite them from **Organization Settings** — see
[Invite a user](/docs/account-billing/organization/#invite-a-user). Invitations
are sent by email, so [set up email](/docs/self-hosted/email/) first.

## Can I run more than one organization on one appliance?

Yes. An appliance starts with the one organization the installer creates, and
new people join it by invitation. Each further organization is separate, with
its own members, hosts and API tokens.

To create another organization:

1. Log in to your appliance server and add this line to `/opt/sysward/.env`:

   ```bash
   APPLIANCE_SIGNUP=open
   ```

2. Restart SysWard:

   ```bash
   sudo systemctl restart sysward
   ```

3. Create the organization's first account. There is no sign-up page on the
   appliance, so send the request directly:

   ```bash
   curl -k -i https://YOUR_APPLIANCE/users \
     --data-urlencode "email=OWNER_EMAIL" \
     --data-urlencode "password=CHOOSE_A_PASSWORD"
   ```

   Replace `OWNER_EMAIL` with the owner's real email address. A `302` response
   pointing to `/dashboard` means the account and its organization were
   created. Sign in with that email and password.

4. Remove the line from `/opt/sysward/.env` and restart SysWard again.

While the setting is on, anyone who can reach the appliance can create an
organization the same way, without confirming the email address they give, so
turn it off once you are done. Organizations created while it was on stay
after you turn it off.

## Does the appliance work air-gapped?

An internet connection to the license server is required by default. If you
need a fully air-gapped installation,
[reach out to us](https://sysward.com/contact).
