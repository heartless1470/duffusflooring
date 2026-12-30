# Duffus Flooring owner WhatsApp notifications

**Inactive by default.** The feature uses Meta's official WhatsApp Business Cloud API, not personal WhatsApp Web automation. The preview never sends alerts even if secrets are accidentally set. Contact submissions still go to the existing private Blob inbox first.

## Proposed message template (not yet submitted or approved)

Name: `duffus_new_enquiry`, language: `en_US`. Ask Meta to review and classify the template; do not assume utility approval or free delivery.

```
New website enquiry for Duffus Flooring.

Name: {{1}}
Phone: {{2}}
Email: {{3}}
Service: {{4}}
Enquiry: {{5}}
Reference: {{6}}

See the admin inbox for the full enquiry.
```

Sample values: Preview Customer, 8765550100, test@example.invalid, Hardwood Installation, I would like a quote, message_test. The WhatsApp alert includes truncated field values to stay within template limits. The original complete (existing 2000-character limit) enquiry remains in the inbox. Recipient is the owner only; no customer auto-response.

## Before enabling

- Verify the owner consents to receive messages and controls the designated +1 (876) 314-1008 WhatsApp account. Set the production recipient in a server environment variable, not on the website.
- Connect a dedicated official WhatsApp Business sender, confirm the sender/recipient are different and the token has the necessary messaging permission. Set up a Meta-approved template. Verify current market/category rates and get explicit budget approval before letting paid deliveries occur.
- Fix the existing admin authentication fallback and verify restricted access and existing storage in staging before allowing any production notification. Review public contact spam abuse and enable suitable edge rate limiting before production.
- Configure all of these in **production only**: `DUFFUS_WHATSAPP_TOKEN` (secret), `DUFFUS_WHATSAPP_PHONE_ID`, `DUFFUS_WHATSAPP_OWNER` (digits only, country code), `DUFFUS_WHATSAPP_TEMPLATE`, `DUFFUS_WHATSAPP_API_VERSION` (a verified supported Graph API version), `DUFFUS_WHATSAPP_DEDUPE_SECRET` (32+ chars, secret), `DUFFUS_WHATSAPP_DAILY_LIMIT` (1–10), and existing private `BLOB_READ_WRITE_TOKEN`. Leave `DUFFUS_WHATSAPP_ENABLED` unset or false until approval and a test-recipient setup.
- The daily budget is in Jamaica local time; failed/duplicate attempts consume slots. Every enquiry remains in the inbox even beyond the cap or during failures. A create-only private Blob reservation guards against multiple function instances; it fails closed when uncertain. Verify actual provider create-only semantics in an isolated storage test before activation. Guard files contain no plaintext PII; review retention/cleanup policy. Existing storage uses a whole-collection write; concurrency safety is a separate issue, not solved here.
- Send one authorized synthetic test message only after owner permission, test number setup and cost approval. API acceptance means queued, not delivered; check the receiver/Meta delivery status before marking working.
- No repeated delivery retries; provider failures leave the lead saved and logs only show coarse status. To disable, unset the feature flag and redeploy.
