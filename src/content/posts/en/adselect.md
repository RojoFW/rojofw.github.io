---
title: "AdSelect: anatomy of an alleged scam disguised as ad revenue"
pubDatetime: 2026-11-10T04:00:00-00:00
description: "Changing domains, manipulable referrals, an improvised dashboard, and an outage on withdrawal day: why I believe AdSelect followed a scam pattern."
tags:
  - phishing
  - scam
  - pentesting
featured: false
draft: false
timezone: "America/Havana"
---

# AdSelect: when the dollars on the dashboard never reach your pocket

## 0. Acknowledgments
First, I want to thank my colleague [@daymar03](https://github.com/daymar03) for contributing to this investigation.


## 1. Context: why I believe AdSelect was a scam

In recent days, platforms promising to make us “millionaires” through simple tasks have appeared. XenPaid had already wasted the time of people I know; then AdSelect arrived with an all too familiar proposition. In Cuba, where financial pressure is real, a platform promising dollars for watching ads and bringing in friends does not need much to become popular.

AdSelect advertised **$3 to $5 for watching ads** and **$10 per referral**, along with other commissions. It raised my suspicions immediately. After examining its domains, inspecting the frontend, analyzing its API, and testing its referral logic, my assessment is clear: **I believe AdSelect followed the pattern of a scam, rather than that of a sustainable and trustworthy business**.

I do not base that conclusion on a recently registered domain or a poorly built website alone. It is the **combination** of income promises, rushed changes, weak controls, similarities to XenPaid, and especially **the platform going down on the announced withdrawal date** that forms the pattern.

> **Scope and timeline:** the technical analysis mainly covers **November 10 and 11, 2026**. The tests of the former `/admin` panel were reconstructed from screenshots of an earlier version. The outage on the scheduled withdrawal day is a later observation added in this update; this article does not include an independent availability record or a failed withdrawal transaction. This is my technical and critical assessment, not a judicial identification of the operators.

## 2. OSINT: domains and public traces

### 2.1. `adselect.net`

I checked the [Who.is history for `adselect.net`](https://who.is/history/adselect.net) and the [ICANN lookup tool](https://lookup.icann.org/). The queries showed the following:

| Field | Observed value |
| --- | --- |
| Registrant | Hidden by a privacy service |
| Registrar | Namecheap |
| Domain creation | December 7, 2003 |
| Last update | November 9, 2026 |
| Expiration | December 7, 2027 |
| Statuses | `clientHold`, `clientTransferProhibited` |
| DNS servers | Cloudflare |

The domain had existed since 2003, but **that does not mean AdSelect had operated since then**. The November 9 update, just as the platform was changing, caught my attention. I suspect the domain may have been reacquired or reused recently; **the update date alone does not establish a sale or a change of ownership**. Proving that would require a more complete registration history.

Privacy services and Cloudflare are not suspicious on their own. The `clientHold` status, however, can affect domain resolution. Combined with the rapid changes, the history did not convey stability.

The searches also surfaced similar names, including `adselect.cc`. Similarity of name does not establish a connection either. For this second domain, the registration queries showed:

| Field | Observed value |
| --- | --- |
| Domain creation | November 5, 2026 |
| Expiration | November 5, 2027 |
| Registrant | Hidden by PrivacyGuardian.org |
| Registrar | NameSilo, LLC |
| DNS servers | Cloudflare |
| Status | `clientTransferProhibited` |

`adselect.cc` had been registered only a few days before my review. I do not assume it was operated by the same people as the other domains, but its appearance around the same time strengthened the case for following the trail of names and changes.

### 2.2. Wayback Machine

I then checked the [Wayback Machine](https://web.archive.org/) to see what the site looked like before the changes. The timeline and first snapshot help establish **which version** we are examining.

![Timeline of AdSelect snapshots in the Wayback Machine](../../../assets/images/blog/adselect/timeline.png)

![Earliest located appearance in the web archive](../../../assets/images/blog/adselect/aparicion.png)

This was one of the older dashboard views:

![Earlier view of the AdSelect dashboard](../../../assets/images/blog/adselect/dashboard_old.png)

The historical comparison matters because **the age of a domain is not the age of this business**. An attractive dashboard screenshot does not prove that anyone received the balance it displayed, either.

## 3. Inside: a frontend that inspires little confidence

The first thing that struck me about the dashboard was its **strong “vibe coding” feel**: sloppy copy, inconsistent interface details, and an experience that seemed to have been assembled in a hurry. I cannot prove AI was used to write the code, and that would not be a problem in itself; my criticism is that **a platform claiming to manage money should demonstrate much more rigor**. But let us get technical.

![First dashboard screenshot](../../../assets/images/blog/adselect/dashboard_1.png)

![Second dashboard screenshot](../../../assets/images/blog/adselect/dashboard_2.png)

### 3.1. Observed technology

When I queried `https://adselect.org/` with WhatWeb, the response included `X-Powered-By: Next.js`, Cloudflare, the page title, and `support@adselect.net`. The header points to **Next.js**; on its own, it does not identify the server’s entire architecture.

In the browser console, `window.next?.version` returned `16.1.6` during the review. That version is a point-in-time observation: it could change with any deployment.

### 3.2. Routes in the JavaScript files

Next.js is a **JavaScript framework**, not a language. The browser receives JavaScript files generated from the application code. Even when they are bundled and hard to read, routes used by the frontend may still appear in them.

I opened the developer tools and searched for `/api` in the loaded files. This is the view where I started the search:

![Browser debugger panel](../../../assets/images/blog/adselect/depurador.png)

![Global search for API routes in loaded files](../../../assets/images/blog/adselect/busqueda_global.png)

![Results of a local search for API routes](../../../assets/images/blog/adselect/busqueda_local.png)

The following routes appeared from `/login` and `/register`. I also tried automated enumeration with [JSRecon](https://github.com/js-recon/js-recon).

| Route found | Apparent function |
| --- | --- |
| `/api/auth/forgot` | Account recovery |
| `/api/auth/forgot-id` | User ID recovery |
| `/api/auth/login` | Sign-in |
| `/api/auth/me` | Session lookup |
| `/api/auth/register` | Registration |
| `/api/auth/register-paid` | Payment-related registration |
| `/api/auth/register-paid/invoice` | Invoice for paid registration |
| `/api/auth/register-paid/proof` | Proof of paid registration |
| `/api/auth/username-check` | Username availability |
| `/api/brand` | Brand or configuration data |
| `/api/checkout/status` | Payment or withdrawal status |
| `/api/pixel-log` | Event log |
| `/api/public/registration-mode` | Registration mode |
| `/api/public/sponsor` | Sponsor data |

Exposed routes are not automatically a vulnerability, but they help reconstruct how the system works. Days earlier, `/admin` had also revealed part of the administrative view’s logic. I revisit it below because it illustrates **the contrast between the appearance of a financial platform and the improvised nature of some frontend decisions**. That earlier observation helps explain how the original interface was built.

### 3.3. The former admin panel: an alterable facade

> **Note on historical evidence:** the following reconstructs a test against an earlier version of AdSelect from retained notes and screenshots. **That behavior was no longer available to reproduce during the later review**, after the site changed. This section therefore explains how the interface worked at that time, not how the platform works now. The linked screenshots document the original test; they should not be read as evidence of current administrative access.

While reviewing the JavaScript files, I found an `/admin` route and session-checking logic. In the version examined, the interface queried the session endpoint—identified during enumeration as `/api/auth/me`—and used the `role` field to decide which screen to show. If the user lacked the expected role, the browser eventually redirected them away from the admin view.

One detail mattered: **the code for that screen reached the browser before the redirect decision was complete**. This made it possible to study the interface without demonstrating that the server had granted administrator privileges.

To test this, I used Burp Suite’s **Match and Replace** feature, which substitutes parts of HTTP responses as they pass through the proxy. The goal was not to change the account on the server, but to observe what happened when the frontend received a session response with a different role value.

The steps were:

1. I opened `/admin` with an ordinary session.
2. The application queried the session data, and the response showed the `member` role.
3. I configured Match and Replace so that the response delivered to the browser showed `admin` as the role.
4. After receiving the modified response, the frontend displayed the admin screen that previously would not remain visible.

This is the replacement configuration retained from that test:

![Match and Replace configuration used in the test](../../../assets/images/blog/adselect/match_and_replace.png)

For comparison, here is the **unmodified** response with the original role:

![Original session response before Match and Replace](../../../assets/images/blog/adselect/respueta_sin_match_replace.png)

And here is the response **modified locally** by the proxy:

![Session response modified with Match and Replace](../../../assets/images/blog/adselect/respuesta_con_match_replace.png)

The result was this view of the former admin dashboard:

![Historical view of the AdSelect admin panel](../../../assets/images/blog/adselect/admin_dashboard.png)

The key distinction is this: **I could view an admin screen, but I could not access its privileged functions**. The change affected the response seen by the browser; there is no evidence that the role stored on the server changed or that the admin APIs accepted unauthorized operations.

The result exposed a poorly considered design decision: **displaying the panel depended on a value that could be changed in the response received by the browser**. I did not gain real access to admin functions or demonstrate privilege escalation; the backend could still have enforced its own checks. Even so, exposing an internal console this way was not what I expected from a platform claiming to manage balances and payments.

#### 3.3.1. Panel copy: another sign of improvisation

In that view, I found unnatural English phrases and turns of phrase that reminded me of English as used in India. I kept the screenshots because they are part of the historical investigation and show **the poor editorial care and inconsistent language** of that interface.

![Phrases observed in the former admin interface](../../../assets/images/blog/adselect/textos_indish.png)

![More inconsistent copy from the former panel](../../../assets/images/blog/adselect/textos_indish_2.png)

I will not attribute a scam to people of any particular nationality: **regional features in someone’s English do not establish who built the site or whether its author is a scammer**. The relevant criticism is that the text was odd, an admin interface was exposed to the client, and the product showed signs of having received little review.

The version shown in these screenshots **was no longer accessible during the later review**. I present them as historical evidence of how the application looked, not as a current vulnerability.

## 4. Active analysis: weak controls on a platform promising money

Burp Suite requests revealed three concerning behaviors. On a site that manages accounts and supposed rewards, **business controls matter as much as security controls**:

1. **Password recovery.** The flow appeared to request an email address and phone number to change the password. If those two pieces of information are sufficient and there is no additional verification, account takeover could be possible. The screenshot shows the observed flow, but does not by itself prove that someone else’s account could be taken over.

![Request observed in the password recovery flow](../../../assets/images/blog/adselect/forgot.png)

2. **User ID recovery.** The `forgot-id` response appeared to reveal partially masked data. The risk depends on which fields can be queried, how many requests are allowed, and how much information can be reconstructed.

![First response in the forgot-id flow](../../../assets/images/blog/adselect/forgot-id-1.png)

![Second response in the forgot-id flow](../../../assets/images/blog/adselect/forgot-id-2.png)

3. **Registration and referrals.** The form allowed repeated registration requests. If the system credits bonuses for fictitious accounts without adequate controls, the earnings counter could be inflated. Cloudflare’s rate limiting slows the requests; it does not validate that every account belongs to a different person.

![Observed registration request](../../../assets/images/blog/adselect/register.png)

## 5. Proof of concept: creating a balance is easy; cashing it out is another story

To explore the referral case, I used [M.A.C.A.C.O](https://github.com/RojoFW/M.A.C.A.C.O), a tool I developed to repeat POST requests from a template. I wanted to see whether the dashboard credited bonuses when accounts tied to the same sponsor were created.

The next screenshot shows **the balance displayed by the interface** after the test:

![Balance shown on the dashboard after the referral test](../../../assets/images/blog/adselect/ingresos.png)

So, do we have **$420**? Heh... if only it were that easy. **All that remained was to “withdraw” it.**

That was the most revealing part: the system could display rewards originating from repeated registrations, but **a balance in a database is not the same as available money or a real withdrawal**. The test suggests an apparent weakness in referral accounting; it does not show that a payment was completed, nor does it tell us whether the backend would later invalidate those registrations.

Even with that limitation, the result is serious from a trust perspective: if a platform promises referral payments, **it should carefully validate whom it rewards**. Here, the dashboard figure rose much more easily than its legitimacy could be verified.

## 6. Similarities to XenPaid: the same playbook

The visual and functional similarity to **XenPaid**, an earlier platform that was no longer available during my review, was another warning sign. My impression is that AdSelect followed the same playbook: ads, rewards, referrals, and the expectation of accumulating money that could supposedly be withdrawn later.


![AdSelect page on the left and XenPaid page on the right](../../../assets/images/blog/adselect/comparativa_adselect_xenpaid.png)

I do not need to claim that both sites belonged to the same people for this to matter. My criticism concerns **the repeated model** and the absence of a convincing explanation of where the promised payouts would come from.

## 7. Domain changes and an outage on withdrawal day

While preparing the investigation, I lost access to `adselect.net` and found the site at `adselect.org`. The `.org` registration showed creation and update on **November 10, 2026, at 02:53 UTC**, with Namecheap as registrar, Cloudflare for DNS, and the statuses `clientTransferProhibited` and `addPeriod`.

By **November 11**, the site had changed drastically and appeared to be running on WordPress. Moving from the Next.js version I had inspected to a different presentation while also changing domains did not inspire confidence in its stability.

For me, the decisive sign came later: **according to what was observed, AdSelect stopped working on the scheduled withdrawal day (November 12)**. While supposed earnings were accumulating, the balance remained visible and built expectations. When it was time to see whether those numbers could become money, the platform was no longer available.

That outcome **fits a pattern of fraud involving fictitious rewards**: users are attracted by apparent earnings, referrals are encouraged, and the system stops responding when it is time to pay. This article does not present evidence of a failed transfer or technical availability records from that date; I describe the reported outage and explain why, together with the other findings, it weighs so heavily in my assessment.

## 8. Conclusion: my assessment of AdSelect

**In my view, AdSelect was a scam.** I do not reach that conclusion because of a poorly translated phrase, its use of Next.js, or domain privacy. I reach it because of the accumulation of facts and observations:

1. **Unstable domains and infrastructure.** An old domain updated recently, another newly registered, and a visible migration within days. The supposed reacquisition of `adselect.net` is a hypothesis, not an established fact.
2. **Weak business logic.** The recovery, registration, and referral flows showed shortcomings or conditions that justified serious distrust of a platform claiming to handle money.
3. **Improvised product.** An inconsistent interface, an admin panel that could be viewed by changing a browser response, and striking similarities to XenPaid; the last point does not establish shared operators.
4. **Earnings that mostly existed on screen.** The referral test showed the apparent balance growing without documenting an actual withdrawal.
5. **The timing of the collapse.** According to the recorded observation, the platform became unavailable precisely when withdrawals were supposed to be verified.
