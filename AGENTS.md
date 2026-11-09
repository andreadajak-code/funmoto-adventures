# Architecture
- Keep existing Deno IMAP/SMTP adapters for mailbox transport; their socket APIs cannot be mechanically ported to the app runtime.
- Keep dashboard business operations in authenticated TanStack server functions with server-validated crew permissions.
- Scope dashboard layout rules to the admin shell so dashboard refinements do not change public pages.