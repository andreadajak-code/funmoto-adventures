# Architecture
- Keep existing Deno IMAP/SMTP adapters for mailbox transport; their socket APIs cannot be mechanically ported to the app runtime.
- Keep dashboard business operations in authenticated TanStack server functions with server-validated crew permissions.
- Scope dashboard layout rules to the admin shell so dashboard refinements do not change public pages.
- Save tours, bikes, and journal chapter collections through the transactional save_dashboard_record RPC; partial replacement must not erase existing content.
- Persist encrypted VAPID configuration and queue event notifications in the database; the dedicated messaging worker never caches app pages.
- Use the managed authenticated maintenance callback for mailbox polling and notification delivery; publishing is required before hosted callbacks reach new code.