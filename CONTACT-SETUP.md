# Contact form: Vercel + Resend

The website posts contact questions to `/api/contact`. Vercel runs
`api/contact.js`, which sends a plain-text email through Resend to
**team@peakcognitivelongevity.com**. The visitor's email is the Reply-To address.
Visitors do not need an email app. There are no additional npm dependencies.

## Required before launch

1. Create a [Resend account](https://resend.com) and add a sending domain in its
   Domains dashboard. A dedicated subdomain such as
   `mail.peakcognitivelongevity.com` can separate website sending from your
   existing email service.
2. Add the DNS records Resend provides at your domain's DNS provider. Wait for
   verification. Do not replace the existing MX records for your team's inbox.
   Resend's default test sender is not suitable for delivering to the team inbox.
3. Create a Resend API key with sending access to that domain.
4. In Vercel, import this GitHub repository. Use the repository root, Framework
   Preset **Other**, no build command, and the root/static output directory
   (not a nonexistent `dist` folder). Vercel automatically deploys the `api`
   directory as Node.js functions alongside the static website.
5. In Vercel's Project Settings > Environment Variables, set:
   - `RESEND_API_KEY`: your private Resend key.
   - `CONTACT_FROM_EMAIL`: a plain address on the verified domain, such as
     `website@mail.peakcognitivelongevity.com`. Do not use the visitor's address.
   - `CONTACT_ALLOWED_ORIGINS`, if needed: comma-separated exact origins,
     such as `https://your-project.vercel.app`, without paths or trailing slashes.
6. Enable the variables for Production and any Preview environments you intend
   to test. Redeploy after adding or changing them.
7. Connect your domain to Vercel. The apex and `www` origins for
   `peakcognitivelongevity.com` are already allowed. The current Vercel deployment
   hostname is also allowed automatically; add stable aliases explicitly.
8. Configure a Vercel Firewall rate-limit rule for POST requests to
   `/api/contact` (for example, five requests per minute per IP, if supported by
   your plan). Test it and monitor traffic and Resend usage. The form has a
   honeypot and origin checks, but these do not replace rate limiting or a
   CAPTCHA for sustained abuse.

Never paste API keys into chat, HTML, or GitHub. `.env.example` contains only
variable names; local `.env` files and Vercel-generated files are ignored.

## Verification

### Google reCAPTCHA v2 (required before deploying the CAPTCHA update)

Create an **"I'm not a robot" Checkbox (v2)** key pair in the
[Google reCAPTCHA admin console](https://www.google.com/recaptcha/admin/create).
Register `peakcognitivelongevity.com` and
`my-website-project-jade.vercel.app` as domains (no scheme, path, or hash).
The apex domain registration also covers `www`. Register `localhost` separately
only if you need local integration testing.

In Vercel, set `RECAPTCHA_SITE_KEY` to the public site key and
`RECAPTCHA_SECRET_KEY` to the private secret key for Production and Preview,
then deploy the updated code. Never share or commit the secret.
`/api/contact-config` exposes only the public site key. The API verifies each
token with Google and checks the returned hostname before contacting Resend.
Missing keys, expired/invalid tokens, and Google service failures fail closed.
Phone and email are required in both the browser form and the API.

Test an incomplete CAPTCHA, a completed challenge, and an expired challenge.
Confirm only valid submissions reach the inbox. Review Google's terms and the
site's privacy disclosures for the use of reCAPTCHA.

### Free e-book

The photo-backed homepage banner and desktop/mobile **Free E-book** tabs open
`#ebook` inside the existing site navigation. The cover, description, chapter
highlights, author information, and disclosures are native site content.
Only the supplied GoHighLevel opt-in form (`JvGwX8MG7DenmjwVKses`) is embedded
directly, retaining the provider-hosted form and signup automation. The iframe
has an explicit 540px height and allows normal internal scrolling. The optional
provider resize/launcher script is omitted because it hid the inline form while
waiting for a resize handshake in browser testing.
The alpine banner image is rendered at 35% opacity, independently of the text.
This repository does not duplicate or collect e-book signups. Contact
alternatives are shown if the form is unavailable. Check the embedded form and
actual e-book delivery after deployment. Do not submit production signup forms
during automated testing.

Run the automated checks with Node.js 22 or later:

```powershell
node --test scripts\contact.test.js
```

For local function testing, run `vercel dev` with the Vercel CLI and local
environment variables (allow its exact localhost origin). A plain static
server cannot run `/api/contact`.

After deployment, submit a non-sensitive test question:

- Confirm a submission acknowledgement appears without opening an email app.
- Confirm the actual email arrives at the team inbox, including spam checks.
- Reply to it and confirm the reply targets the visitor's email.
- Check Resend delivery events. API acceptance does not guarantee inbox delivery.
- Confirm invalid fields are rejected and a failed request keeps the visitor's
  entries and displays contact alternatives.

Do not consider live delivery verified until the inbox test passes. With missing
configuration the endpoint returns an explicit error, never a success message.

## Privacy and scope

### Email-list signup

The Contact and Program pages embed the same provider-hosted inquiry form
(`HHOTwxuO0dmsCvMv06dR`). Health Experts Alliance manages its fields, CAPTCHA,
consent, submission confirmation, email segment, and follow-up automation.
Both embeds use a 640px height to accommodate the provider's Cloudflare CAPTCHA
and submit button, with internal scrolling available for taller content.
Before publishing, confirm CAPTCHA is enabled, configure the success message
("Thank you. You should be receiving an email to your inbox shortly."), and
verify that a test subscriber enters the intended segment and receives the
follow-up email. The website cannot verify these provider-side settings.

This is a general-inquiry form, not a medical-record submission portal. Its text
asks visitors not to include sensitive health information or emergency requests.
Resend processes the contact details and message; review its terms, retention,
and your privacy policy before launch. No form contents or credentials are
written to application logs. Do not use this flow for protected health
information without an appropriate compliance review.
