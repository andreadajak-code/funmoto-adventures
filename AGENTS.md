# Architecture
- Keep existing Deno IMAP/SMTP adapters for mailbox transport; their socket APIs cannot be mechanically ported to the app runtime.
- Keep dashboard business operations in authenticated TanStack server functions with server-validated crew permissions.
- Scope dashboard layout rules to the admin shell so dashboard refinements do not change public pages.
- Save tours, bikes, and journal chapter collections through the transactional save_dashboard_record RPC; partial replacement must not erase existing content.
- Persist encrypted VAPID configuration and queue event notifications in the database; the dedicated messaging worker never caches app pages.
- Use the managed authenticated maintenance callback for mailbox polling and notification delivery; publishing is required before hosted callbacks reach new code.
- Share public contact/footer settings through the anonymous read-only site-settings function; dashboard controls must match actual public consumers, and unsupported saved fields remain preserved but hidden.
- Keep homepage editor groups aligned with rendered sections and retain removed-section data on saves so layout changes do not erase stored content.
- Keep the homepage photo collection in a browser-safe asset manifest and its animated gallery in a dedicated component so photo navigation and motion stay isolated from page content.