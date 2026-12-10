UXIOM GROUP LIMITED — WEBSITE PACKAGE
======================================

Brand:
  UXIOM GROUP
  Tagline: Technology. Strategy. Business Growth.
  Legal company name: Uxiom Group Limited

Primary domain strategy:
  uxiomgroup.com       Main consulting website (recommended)
  uxiomgroup.co.uk     Redirect to uxiomgroup.com
  uxiomsecurity.com    Retain for specialist cybersecurity positioning
Contact:
  consulting@uxiomsecurity.com

CONTENTS
--------
- index.html                  Main consulting-led website
- styles.css / script.js      Responsive styling and interactions
- privacy.html                Starter privacy notice (must be completed)
- assets/                     Primary logo, icon, monochrome logo, favicon
- worker/src/index.js         Cloudflare Worker form endpoint using Turnstile + Microsoft Graph
- wrangler.toml               Worker configuration starter

IMPORTANT STATUS
----------------
This package is a deployable website starter, NOT a live or fully configured service.
The contact form will not deliver email until you configure:
1. A Cloudflare Turnstile widget and replace YOUR_TURNSTILE_SITE_KEY in index.html.
2. Worker secrets listed below.
3. Microsoft Entra application registration and Microsoft Graph application permission
   Mail.Send with admin consent, restricted to the intended mailbox where possible.
4. Deploy the Worker and route /api/* to it, while serving the static site from Pages.
5. Test successful delivery, invalid inputs, spam verification and failure handling.

WORKER SECRETS
--------------
Set these as encrypted Worker secrets/environment variables (never in frontend files):
- TURNSTILE_SECRET_KEY
- M365_TENANT_ID
- M365_CLIENT_ID
- M365_CLIENT_SECRET
- M365_SENDER_MAILBOX (optional; defaults to consulting@uxiomsecurity.com)

Microsoft Graph setup outline:
- Create an app registration in Microsoft Entra admin centre.
- Use client credentials flow.
- Add Microsoft Graph APPLICATION permission Mail.Send and grant admin consent.
- Restrict the app's mailbox access to the sender mailbox using your organisation's
  supported Exchange Online application access controls / RBAC for Applications.
- Use a dedicated sender mailbox if possible.
- Do not share passwords or client secrets in chat or source control.

DEPLOYMENT OVERVIEW
-------------------
Recommended simplest deployment:
A. Create a GitHub repository and upload the contents of this folder.
B. In Cloudflare, create a Pages project and connect the repository.
   Build command: (leave blank)
   Build output directory: /
C. Deploy the Worker separately (recommended) using Wrangler from this folder,
   after configuring the Worker secrets.
D. Attach a Worker route for /api/* on the deployed site, or use a Pages Function
   implementation if you prefer a single Pages project.
E. Add uxiomgroup.com as the Pages custom domain.
F. Set uxiomgroup.co.uk to redirect to https://uxiomgroup.com using a Cloudflare
   Redirect Rule or Bulk Redirect.
G. Keep Microsoft 365 DNS records intact when moving DNS to Cloudflare:
   MX, SPF TXT, autodiscover, DKIM CNAME records and any DMARC TXT record.
   Verify mail flow before and after any nameserver change.

SECURITY BEFORE LAUNCH
----------------------
- Enable MFA on Cloudflare and GitHub.
- Use least-privilege access for the Entra application.
- Keep all secrets out of GitHub and browser JavaScript.
- Configure Turnstile and request rate limiting.
- Review Cloudflare WAF/security settings.
- Enforce HTTPS and enable DNSSEC after nameserver migration is complete.
- Add/verify SPF, DKIM and DMARC for outbound mail.
- Complete the privacy notice with the correct legal details, lawful basis,
  retention period, data subject rights and contact information.
- Do not invite visitors to submit confidential, health, financial or special-category data.
- Test the form from an external email account before publishing.

PORTFOLIO ACCURACY
------------------
The six project pages/tiles are explicitly labelled as illustrative technical
demonstrations, not commissioned client engagements. Do not add client names,
testimonials, certifications, measured savings or outcomes unless verified.

The privacy page is a starter template and is not legal advice. Review it for
your actual data processing before launch.
