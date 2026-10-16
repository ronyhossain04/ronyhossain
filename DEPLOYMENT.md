# Production deployment

Configure the variables in `.env.example` in the production environment. Never commit `.env` or secret values.

## Required production settings

- `DATABASE_URL` and `DIRECT_URL`: production PostgreSQL connection strings.
- `ADMIN_EMAIL` and `ADMIN_PASSWORD`: the initial admin credentials used by the setup script.
- `ADMIN_SECRET`: a private, randomly generated secret used to sign admin sessions. Do not use the development fallback.
- `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`: server-side image upload credentials. Keep the service-role key private.
- `BREVO_API_KEY` and `BREVO_SENDER_EMAIL`: Brevo API key and a verified sender address.
- `BREVO_NEWSLETTER_LIST_ID`: numeric Brevo contact-list ID for newsletter signups.
- `CONTACT_EMAIL`: inbox that receives contact-form messages.

`BREVO_SENDER_NAME` and `SUPABASE_STORAGE_BUCKET` are optional; defaults are `Rony Hossain` and `article-images`.

The contact form sends email using Brevo. Newsletter signups are added to the configured Brevo list only after the visitor checks the consent box. Configure a confirmed, verified sender and the correct list in Brevo before enabling public signups.

## Build and validation

Run `bunx tsc --noEmit`, `bun run lint`, and `bun run build` before deploying. TypeScript build errors are not ignored.
