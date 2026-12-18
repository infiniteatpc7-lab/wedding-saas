# Wedding invitation studio

Use Node 24 and npm ci. Configure these server-only variables in .env.local or in the hosting environment.

- DATABASE_URL holds the pooled Neon Postgres connection string with sslmode=verify-full.
- INVITE_ADMIN_EMAIL sets the admin sign-in email.
- INVITE_ADMIN_PASSWORD holds the admin password. Quote the value in .env.local if it contains a hash sign.

Run npm run db:migrate to initialize the tables, then npm run dev. Open /templates for the English and Gujarati demos or /admin to sign in. Save drafts, preview, then publish to /invite/<slug>. Published invitations collect replies by phone number. Demo invitations do not store replies.

## Upgrading from SQLite

Stop writes to the old app and back up .data. Run npm run db:migrate -- --sqlite once from the project root. It reads .data/weddings.sqlite and imports invitations and replies in a transaction. Existing Postgres keys are skipped. Admin sessions start fresh. Keep .data/media for uploaded files.

## Hosting

Run npm run build and npm start on a Node server. Use persistent disk for .data/media or move uploads to shared object storage before using ephemeral hosting. Set all three variables on the host. Use a stable HTTPS domain for guest links and QR codes. Anyone with the link can view a published invitation.

The legacy out folder and public/index-preview.html are static snapshots. They do not run the studio or database routes.

## Per-invitation music

Open Music in the editor to preview or replace the song with an MP3 up to 16 MB. Publish to apply it. The app stores tracks as 2 MB parts in Neon and serves byte ranges. Uploaded tracks count against database storage, including earlier revisions. Photos and video still require persistent file storage.
