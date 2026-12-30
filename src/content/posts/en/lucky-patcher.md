---
title: "Is Lucky Patcher a virus? I opened up its code to find out"
pubDatetime: 2026-12-30T09:00:00-00:00
description: "As kids we passed it around over Zapya and the virus talk was nonsense. Years later I analyzed its code: a trojan that never shows up, an empty check, and a door that can be left open."
tags:
  - malware
  - android
  - reverse-engineering
featured: false
draft: false
timezone: "America/Havana"
---

If you had an Android phone years ago, you were probably told two things about Lucky Patcher: that it got you everything for free in games, and that it was a virus.

I tested the first one as a kid. The second one stayed on my to-do list. So I downloaded version 12.10.19, opened up its code and started reading. Let's take it one step at a time.

## 1. What Lucky Patcher is

It is an Android app that **modifies other apps** and, in some cases, the system itself. People use it to remove ads, simulate in-game purchases and get past license checks.

Many apps ask themselves a very simple question: "did this user pay?". Lucky Patcher works to make sure the answer is always yes. There is no real purchase, and whoever made the app earns nothing.

## 2. A little history: the APK that arrived over Zapya

When I was 12, in Cuba, we had no internet. Apps went from one phone to another over Zapya, a file-sharing app that works without a connection, and that is how Lucky Patcher reached me.

We used it in Zombie Tsunami to buy every costume and power-up. I also remember a copy of Terraria that asked me for a license: I patched it and it stopped asking. I did the same with Minecraft PE.

A virus? Nonsense. We were kids, and we had no way to check anyway.

Today I see it differently. It was like accepting a pill with no box and no leaflet because it had cured someone else's headache. Maybe it was exactly what it claimed to be. The problem is that **nobody could know**.

![An APK passes from phone to phone until it reaches mine; the first one in the chain is dark](../../../assets/images/blog/lucky-patcher/cadena-zapya-en.svg)

In security, that journey is called the **distribution chain**. If you cannot verify where a file came from, you are trusting everyone who touched it before you, all at once.

## 3. What is known so far

The app is attributed to a developer known as ChelpuS, whose real identity is not public in the sources consulted. [It is not on Google Play](https://www.clubic.com/en/download-sheet428064-lucky-patcher.html): it is installed from an APK, Android's installation file.

The problem it exploits is not new either. Berkeley researchers [tested 295 apps](https://cs.cornell.edu/%7Etmagrino/papers/freemarket.pdf) with a tool of their own and managed to simulate purchases in **174 of them, almost 59%**. In 2016, [another academic paper](https://international-symposium.org/amies_2016/proceedings_2016/Kannengiesser_Neutze_Baumgarten_Song_AmiEs_2016_Paper.pdf) named Lucky Patcher as one of the most widely used tools of this kind.

What about antivirus software? Most of it detected nothing. On VirusTotal, which gathers the results of dozens of engines, only a few saw something:

![VirusTotal shows 7 of 67 detections, with labels such as PUA, riskware and tool](../../../assets/images/blog/lucky-patcher/virustotal-motores.png)

[Seven of 67 engines](https://www.virustotal.com/gui/file/5cbf5d8e8642de23de839f2a467cd755aff9557f73a92978978393839f8f9e49) flagged version 12.10.19. The headline speaks of a malicious file, but the labels tell another story: *riskware*, *tool* or PUA, meaning risky software, a tool or a potentially unwanted application. **None of the seven classifies it as a trojan.**

## 4. How it works

Picture a building with a doorman. Before letting you in, he calls the front office and asks: "did this person pay?". There are three ways to sneak in.

![A doorman guards a building and checks with the office: you can swap the doorman, impersonate the office or change the rules](../../../assets/images/blog/lucky-patcher/tres-enganos-en.svg)

**Swap the doorman.** Lucky Patcher looks for known code patterns in the app and replaces them, so that the app lets you through even without a license. That is the case of games that ask for one, like that old Terraria, although there is no record of which method that version used.

**Impersonate the office.** When a game asks Google Play about a purchase, Lucky Patcher answers in its place. The code shows how it makes the receipt: it invents an order number starting with `GPA.` and marks the purchase as completed. It is a homemade receipt. If the shop does not check the stamp, it works.

**Change the building's rules.** With *root*, which grants full control of the phone, it can modify Android so that it stops checking app signatures. At this point you are no longer fooling one doorman: you are removing the controls for everyone who comes after, including people you do not know.

So why does it sometimes fail? Because some games keep the accounts on their own server. You can forge the receipt, but not the ledger kept in another office.

## 5. Why people say it is a virus

Because several of its behaviors match those of malware. The analysis found these:

| What it does | In everyday terms | Why it matters |
| --- | --- | --- |
| Asks you to disable Play Protect | The repairman asks you to turn off the alarm so he can work | With no alarm you are exposed to anyone, not just to him |
| Can install itself under a seemingly random name | Someone changes the sign on their door | It is harder to recognize |
| Ships an `eula.doc` that is actually code | A box labeled as documents with tools inside | It reduces transparency |
| Can switch servers remotely | Your supplier moves to another warehouse without telling you | You are trusting whoever controls that list |
| Offers a modified Google Play | You replace the guard with one you do not know | Google Play manages your apps and your account |

These are legitimate reasons to be suspicious. On the other hand, the signs that would give away an attack did not appear: hidden collection of personal data, other apps downloaded on the sly or code loaded in secret. **Their absence from the code reviewed does not prove they do not exist.**

### The banking trojan nobody ran

The same VirusTotal report includes a far more alarming result:

![Zenbox classifies the file as MALWARE BANKER TROJAN EVADER](../../../assets/images/blog/lucky-patcher/zenbox-etiqueta.png)

`MALWARE BANKER TROJAN EVADER`. With a label like that, the case would seem closed. However, the full report from Zenbox, the automated system that assigned it, ends with this line:

> *Unable to instrument or execute APK, no dynamic information has been logged.*

**It had not managed to run the app.** It is like reading a scathing restaurant review and discovering, in the last line, that the critic only looked at the menu.

Even so, the accusation deserved to be checked. One of the rules suspected that the app drew fake windows to steal card details. The code contains two windows that appear over other apps, but they are notices with text and buttons, **with no field to type anything into**.

Nothing in the code reviewed supports the banking trojan label. But this is how a rumor can start: someone shares the headline and nobody opens the report.

## 6. The door that really is left open

The most important finding was not a hidden thief, but a lock with no bolt.

Think of two people writing letters to each other. In the middle, someone opens them, changes one line and seals the envelope again:

![Ana writes to Beto to meet at 5; an intruder in the middle changes the time to 8](../../../assets/images/blog/lucky-patcher/mitm-clasico-en.svg)

This is a **man-in-the-middle attack**, or MITM. On the internet we protect ourselves with HTTPS: the server shows a certificate, which works as its ID card, and the app checks that it is genuine.

Lucky Patcher first tries an HTTP address, which does not even ask for ID. And when it uses HTTPS, the function in charge of checking it is this one:

```java
public void checkServerTrusted(X509Certificate[] certificates, String type) {
}
```

No code is missing here: **it is empty**. It is a guard who asks for your ID, does not look at it and lets you in.

### The parcel that weighs the right amount

There is a second check. When it downloads its update, the app verifies that the size matches. No verification of the signature, that is, of who made the file, was observed in that process.

![A balanced scale with two parcels: they weigh the same, but one has a broken seal](../../../assets/images/blog/lucky-patcher/peso-precinto-en.svg)

It is like receiving a parcel, checking that it weighs what the label says and not noticing that the seal is broken.

### Leo and the coffee shop Wi-Fi

Let's put the pieces together. **The story is fictional and the attack has not been reproduced**, but every step is grounded in the code analyzed.

Leo uses Lucky Patcher and turned off Play Protect, as the app suggested. He sits down in a coffee shop and connects to the free Wi-Fi, unaware that an attacker controls it.

![Leo asks for a new version; the attacker, in the middle, answers with a different file instead of the real server](../../../assets/images/blog/lucky-patcher/mitm-en.svg)

1. The app asks whether there is a new version.
2. The attacker answers before the server does: "yes, take this".
3. Leo sees the notice inside an app he trusts and accepts.
4. The file weighs what was expected, so it passes the check.
5. If Leo completes the installation, he will have an app chosen by her. And the alarm is off.

How far could it go? Without *root*, Android would keep that app limited to its permissions. If Leo granted it *root*, it could control almost the entire phone.

Simple habits break the chain: do not update over public Wi-Fi, do not turn off Play Protect and do not give *root* to an app you do not know. The developer's part would be to check the certificate and verify the signature before installing.

## 7. So, is it a virus?

**The analysis found no evidence that Lucky Patcher 12.10.19 is a virus or a trojan.** That does not make it a safe app either.

The word that describes it best is ***riskware***: a program that can put you at risk even if it was not created to attack you. Like a locksmith who, to open your door, removes the bolt and walks away. He stole nothing. But tonight you sleep with the door open.

I would not install it on the phone where I keep my bank, my photos and my accounts. If you have already used it:

- Uninstall it, and reinstall the apps you modified from the official store.
- Turn Play Protect back on.
- If you changed parts of Android, consider restoring the system.

And behind every simulated purchase there is someone who made a game and never got paid for it. At 12, that did not even cross my mind.

Back then people told me "that's a virus" and I answered that it was nonsense. Neither side had any proof. After reading the code, my answer is less comfortable and much more interesting: **I did not find a hidden thief, but I did find a tool that can leave the door open.**

> **Scope:** this is a static analysis of version 12.10.19, downloaded from the official Lucky Patcher link. The code was reviewed with jadx, apktool, Ghidra and REA, without running the app. Runtime observations come from the VirusTotal reports. Parameter names in the code snippet were changed to make it easier to read. SHA-256: `5cbf5d8e8642de23de839f2a467cd755aff9557f73a92978978393839f8f9e49`
