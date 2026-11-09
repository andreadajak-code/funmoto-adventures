self.addEventListener("push", event => {
  let data = { title: "Funmoto ADVentures", body: "New crew activity", url: "/admin" };
  try { data = { ...data, ...event.data.json() }; } catch { /* keep safe defaults */ }
  event.waitUntil(self.registration.showNotification(data.title, { body: data.body, icon: "/icons/app-icon.png", badge: "/icons/app-icon.png", data: { url: data.url } }));
});
self.addEventListener("notificationclick", event => {
  event.notification.close();
  const target = new URL(event.notification.data?.url || "/admin", self.location.origin);
  if (target.origin !== self.location.origin) return;
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const client of windows) if (new URL(client.url).origin === target.origin) { await client.navigate(target.href); await client.focus(); return; }
    await self.clients.openWindow(target.href);
  })());
});