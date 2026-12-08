---
title: "Single sign-on"
description: "Let your members sign in to SysWard with your identity provider using OpenID Connect."
lead: ""
date: 2026-12-08T00:00:00+00:00
lastmod: 2026-12-08T00:00:00+00:00
draft: false
images: []
menu:
  docs:
    parent: "account-billing"
weight: 14
toc: true
---

Single sign-on lets your members sign in to SysWard through your identity provider
instead of a SysWard password. SysWard uses OpenID Connect and acts as the relying
party. It works with any OpenID Connect provider that publishes a discovery document,
including Okta, Microsoft Entra ID, Google Workspace, Keycloak, and Auth0. SAML is not
supported.

Only [owners](/docs/account-billing/roles/) can set up single sign-on. You find it
under **Account > Organization > Single sign-on**.

## Before you start

You need:

- Owner access to your SysWard organization.
- Admin access to your identity provider.
- The email domain or domains your members use. Only addresses on these domains can
  sign in.

## Set up single sign-on

1. In your identity provider, create a web application. Use a confidential client with
   the authorization code flow.
2. Register the redirect URI that the SysWard settings page shows. It has the form
   `https://<your SysWard address>/sso/callback`. On SysWard Cloud it is
   `https://sysward.com/sso/callback`.
3. Copy the issuer URL, the client ID, and the client secret from your provider.
4. In SysWard, open **Account > Organization > Single sign-on** and fill in the
   settings described in the next section.
5. Click **Test connection**. SysWard checks the issuer before you save.
6. Save the settings, then turn on **Enabled**. SysWard can turn single sign-on on
   only when it can reach your provider.

SysWard requests the scopes `openid email profile` and uses PKCE. The provider must
sign ID tokens with an asymmetric algorithm from the RS256, PS256, ES256, or EdDSA
families.

## Settings reference

| Setting | What it does |
| --- | --- |
| **Sign-in name** | The name your members type on the sign-in page. Use 3 to 40 lowercase letters, digits, or hyphens. It is also part of the sign-in address, `https://<address>/sso/<sign-in name>`. |
| **Issuer URL** | The address of your identity provider. SysWard reads the provider's discovery document from here. |
| **Client ID** | The client ID of the web application you created. |
| **Client secret** | The client secret of that application. SysWard stores it encrypted and never shows it again. Leave the field empty to keep the saved secret. Enter it again if you change the issuer. |
| **Allowed email domains** | Required. Only addresses on these domains can sign in. See [Allowed email domains](#allowed-email-domains). |
| **Create members on first sign-in** | When on, a person who signs in for the first time and has no member in your organization gets one. On by default. |
| **Default role** | The role given to a new member, and to a member whose groups match no mapping. **Read-only** by default. |
| **Groups claim** | The name of the claim in the ID token that lists a member's groups. The default is `groups`. |
| **Group mappings** | A list of group names, each with a role. See [Group mappings](#group-mappings). |
| **Require single sign-on** | When on, members who are not owners can sign in only through the provider. See [Require single sign-on](#require-single-sign-on). |
| **Only accept email addresses the provider marks as verified** | When on, SysWard accepts an address only if the provider reports it as verified. On by default. |
| **Address of this appliance** | Appliance only. The address that members use to reach the appliance. See [On the appliance](#on-the-appliance). |
| **Enabled** | Turns single sign-on on or off for the organization. |

### Allowed email domains

On SysWard Cloud, an owner can add only the domain of their own confirmed email
address. Public mailbox providers, such as gmail.com, cannot be added. An owner whose
email address is on another domain adds that domain.

## How members sign in

A member signs in in one of two ways:

- On the sign-in page, choose **Use single sign-on**, enter your organization's
  sign-in name, and sign in at your provider.
- Open the sign-in address, `https://<address>/sso/<sign-in name>`. The sign-in page
  opens with the sign-in name filled in. Choose **Continue with single sign-on**. You
  can bookmark the address or add it to your identity provider's app list.

SysWard decides who gets in in this order:

1. A person who signed in through the provider before signs in to the same member.
2. Otherwise, if a member of your organization has the same email address, SysWard
   connects that member to the provider identity.
3. Otherwise, if **Create members on first sign-in** is on, SysWard creates a new
   member with the default role.

At every sign-in the address must be on an allowed domain, and the provider must mark
it as verified unless you turned off **Only accept email addresses the provider marks
as verified**. An email address that belongs to an account in a different SysWard
organization is refused. SysWard records every refusal in the [audit log](/docs/account-billing/audit-log/)
with the reason. The person sees a general message.

A single sign-on sign-in does not ask for SysWard's own authentication code. The
multi-factor rules of your identity provider apply.

Signing out of SysWard does not sign the person out of the identity provider.

## Owners connect their own account

SysWard does not connect an existing owner's account to single sign-on on its own.
An owner connects their account when they choose to:

1. Sign in with your password.
2. Open **Account > Organization > Single sign-on**.
3. Click **Connect my account**.

Until you do this, you sign in with your password. A member that single sign-on
created and that you later made an owner needs no extra step.

After you connect your account, whoever manages your identity provider can sign in
as you.

## Members matched by email address

A member who already had a SysWard account is matched to the identity provider by
email address the first time they use single sign-on. A session that starts this way
has three limits until the member connects the account themselves:

- It cannot turn two-factor authentication on or off. Sign in with your password to
  do that.
- It cannot connect the account to single sign-on. Sign in with your password, then
  click **Connect my account**.
- It ends if the member is made an owner. An owner signs in with a password, or
  through single sign-on after connecting their own account.

## Group mappings

When you add at least one group mapping, SysWard sets a member's role at every
sign-in. The role is the highest role that any of the member's groups maps to. If none
of the groups match, the member gets the default role. Mappings never change the
organization's creator, who stays the owner.

Without mappings, new members get the default role and existing members keep the role
they have.

## Require single sign-on

When you turn on **Require single sign-on**, members who are not owners can sign in
only through the provider. Owners can always sign in with a password, so an outage at
your provider cannot lock you out of your organization.

## Provider notes

### Okta

Add a groups claim to the ID token in the application's sign-on settings. Without it,
SysWard receives no groups and group mappings have no effect.

### Microsoft Entra ID

- Entra ID sends group object IDs. Use the IDs as the group names in your mappings.
- Entra ID does not send `email_verified`. If people cannot change their own address
  in Entra ID, turn off **Only accept email addresses the provider marks as
  verified**.

### Google Workspace

Create a web application OAuth client in Google Cloud and register the redirect URI
from the SysWard settings page. The issuer URL is `https://accounts.google.com`. Add
the domain of your Google Workspace to **Allowed email domains**.

### Keycloak

Add a **Group Membership** mapper to the client. Set the token claim name to `groups`
and turn off **Full group path**, so that SysWard receives plain group names. Add the
claim to the ID token.

## Remove single sign-on

Use the remove button on the same page. SysWard also forgets which members
you connected, so those members sign in with a password afterward. A member who never
had a password uses **Forgot password** on the sign-in page.

## Troubleshooting

A person sees one of these messages on the sign-in page.

**Your organization's single sign-on did not let you in. Ask an owner of your SysWard
organization for access.**

SysWard refused the sign-in. An owner can open the [audit log](/docs/account-billing/audit-log/)
and find the refused attempt, which lists the reason.

**That single sign-on address is not available. Check the address with an owner of
your SysWard organization.**

The sign-in name is wrong, or single sign-on is off for the organization. Check the
sign-in name and the **Enabled** setting.

**Your organization's identity provider could not complete the sign-in. Try again, or
ask an owner of your SysWard organization.**

SysWard could not reach the provider, or it did not accept the provider's answer.
Check that the issuer URL, client ID, and client secret are correct, and that the
provider is available.

An owner whose account is not yet connected sees a message that says so when they
sign in through the provider. Sign in with your password and follow
[Owners connect their own account](#owners-connect-their-own-account).

## On the appliance

Single sign-on works the same way on the self-hosted appliance, with these
differences:

- The settings include **Address of this appliance**. Enter the address that members
  use to open the appliance.
- The sign-in page shows a button for each organization that has single sign-on
  turned on.
