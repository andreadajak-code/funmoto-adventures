# Dashboard overhaul
- [x] Audit signed-in screens and current email/notification workflows.
- [x] Rebuild mobile navigation, overview, lists, editors, and settings without changing public page content.
- [x] Restore booking detail/actions, customer records, and media management.
- [x] Repair email search, reading, syncing, sending, and thread handling; verify test email in Sent.
- [x] Implement secure web push registration, delivery, preferences, and queued background events.
- [x] Run focused rule tests and signed-in saves, duplication, booking status, uploads, and mailbox workflows.
- [ ] Hosted scheduled callback verification — requires publishing the new callback (published URL currently returns 404).
- [ ] Real phone push delivery verification — browser sandbox rejects push registration; enable and send a test in the published/installed app.
- [ ] Payment confirmation webhook verification — missing provider-issued STRIPE_WEBHOOK_SECRET; existing handler correctly refuses unverified requests.