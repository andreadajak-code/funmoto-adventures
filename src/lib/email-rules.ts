export function parseRecipients(value: string) {
  const items = value.split(/[,;]+/).map(item => item.trim()).filter(Boolean);
  if (!items.length || items.some(item => !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(item))) throw new Error("Check every recipient email address");
  return [...new Set(items)];
}
export function escapeMailSearch(value: string) {
  return value.replace(/[(),"\\%_]/g, " ").trim();
}
export function replyRecipient(email: { direction: string; from_email?: string | null; to_emails?: string[] }) {
  return email.direction === "out" ? email.to_emails?.[0] ?? "" : email.from_email ?? "";
}