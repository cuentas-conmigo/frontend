# Google Play listing

What Play Console asks for, ready to paste. The long descriptions are the same as the App Store ones in `store.config.js`; keep both in sync.

The demo password is never written here: it is `DEMO_CLAVE` in the backend's `infra/.demo.env`.

## Files

| Play Console field | File |
|---|---|
| App icon (512 × 512) | `icon-512.png` |
| Feature graphic (1024 × 500) | `feature-graphic.png` |
| Phone screenshots (2 to 8) | `phone/*.png`: the iOS screenshots, padded to exactly 9:16 (1620 × 2880), the only portrait ratio Play accepts |
| Full descriptions | `description-es-419.txt`, `description-en-US.txt`, exported from `store.config.js` |

## Create the app

- **App name:** Cuentas conmigo
- **Default language:** Spanish (Latin America), es-419
- **App or game:** App. **Free or paid:** Free.

## Main store listing

**es-419**

- **Short description (80 max):** Cobra las cuotas de tus talleres con CoDi, con letra grande y voz.
- **Full description:** `description-es-419.txt`.

**en-US** (add it under Manage translations)

- **Short description:** Collect your workshop fees with CoDi, with large text and read-aloud.
- **Full description:** `description-en-US.txt`.

**Store settings**

- **Category:** Business.
- **Email:** develop@tuentyfaiv.com
- **Website:** https://cuentasconmigo.tuentyfaiv.com
- **Privacy policy:** https://cuentasconmigo.tuentyfaiv.com/privacidad

## App content

- **App access:** "All or some functionality is restricted". Add one set of instructions:
  - **Name:** Cuenta de demostración
  - **Username:** mariagonzalez
  - **Password:** `DEMO_CLAVE`
  - **Other information:** the review notes in `store.config.js`, steps 1 to 6.
- **Ads:** No.
- **Content rating:** category "All other app types". Answer No to violence, sexuality, language, controlled substances, gambling, user interaction or content sharing, location sharing and digital purchases.
- **Target audience:** 18 and over. Not designed for children.
- **News app:** No. **Health:** none. **Government app:** No.
- **Financial features:** the app requests payments through Pey on CoDi, Banco de México's system; it does not hold money, lend or invest. Pick the payments option that fits, and check whether the form asks for a license. Pey holds the payment license, not us.
- **Data safety:**
  - **Collects data:** Yes.
  - **Shares data with third parties:** No. Pey processes charges on our behalf, which Play does not count as sharing.
  - **Encrypted in transit:** see the note below before answering.
  - **Users can request deletion:** Yes, in the app and at https://cuentasconmigo.tuentyfaiv.com/soporte#borrar-cuenta
  - **Data types:** all collected, required, for App functionality and Account management:
    - Personal info: Name; Phone number; User IDs (the username).
    - Financial info: Purchase history (the payment records).
  - Photos stay on the phone: the app keeps only the photo's local address and the consent record. This matches the App Store answers.

**Encryption note:** the app talks to CloudFront over HTTPS, but CloudFront reaches the server over plain HTTP (`origin_protocol_policy = "http-only"` in the backend's `infra/cdn.tf`). Answer "Yes" only after that hop is encrypted.

## Closed test (required before production)

New personal accounts need at least 12 testers opted in for 14 days in a row before they can apply for production.

1. **Testing → Closed testing:** create a track, countries: Mexico.
2. **Testers:** an email list with 15 or more Google accounts (the team, the judges, pilot instructors, family), so a few drop-outs don't reset the 14 days.
3. **Create release:** upload the `.aab` from the EAS build. Release notes: "Primera versión."
4. **Publishing overview → Send changes for review.**
5. Once it's approved, send testers the opt-in link. Each one opens it on an Android phone with that Google account, joins, installs from Play, and uses the app a few times over the two weeks.
6. After 14 days: **Dashboard → Apply for production**, answer the questions about the test, then publish to production once Google approves.

Later builds can be uploaded with `eas submit -p android` once a Google service account key is set up. Point `submit.production.android.track` in `eas.json` at the track you use: `alpha` is closed testing.
