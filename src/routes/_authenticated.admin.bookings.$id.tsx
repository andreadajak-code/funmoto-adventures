import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";
import { getBookingAdmin, updateBookingStatus, approveBooking } from "@/lib/booking.functions";
import { adminHead, money, shortDate } from "@/lib/admin-ui";
import { PageHeader } from "@/components/admin/PageHeader";
import { QueryState } from "@/components/admin/QueryState";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { ArrowLeft, Mail, Phone, CalendarRange, Users, Bike, Save, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/admin/bookings/$id")({ component: BookingDetail, head: () => adminHead("Booking details") });
function BookingDetail() {
  const { id } = Route.useParams();
  const get = useServerFn(getBookingAdmin), update = useServerFn(updateBookingStatus);
  const qc = useQueryClient();
  const query = useQuery({ queryKey: ["admin-booking", id], queryFn: () => get({ data: { id } }) });
  const [status, setStatus] = useState("pending"), [notes, setNotes] = useState("");
  const booking = query.data?.booking;
  useEffect(() => { if (booking) { setStatus(booking.status); setNotes(booking.notes ?? ""); } }, [booking]);
  const approveFn = useServerFn(approveBooking);
  const approve = useMutation({ mutationFn: () => approveFn({ data: { id } }), onSuccess: (r) => { toast.success(r.calendar ? "Approved — added to Google Calendar and payment link emailed" : "Approved and payment link emailed (calendar event failed)"); qc.invalidateQueries({ queryKey: ["admin-booking", id] }); qc.invalidateQueries({ queryKey: ["admin-bookings"] }); }, onError: error => toast.error(error.message) });
  const save = useMutation({ mutationFn: () => update({ data: { id, status: status as "pending" | "confirmed" | "cancelled" | "completed" | "refunded", notes } }), onSuccess: () => { toast.success("Booking updated"); qc.invalidateQueries({ queryKey: ["admin-booking", id] }); qc.invalidateQueries({ queryKey: ["admin-bookings"] }); qc.invalidateQueries({ queryKey: ["admin-overview"] }); }, onError: error => toast.error(error.message) });
  if (query.isLoading || query.error) return <QueryState loading={query.isLoading} error={query.error} retry={() => query.refetch()} />;
  if (!booking) return <p>Booking not found.</p>;
  const customer = booking.customers;
  return <div className="max-w-4xl"><Button asChild variant="ghost" className="mb-4 -ml-3"><Link to="/admin/bookings"><ArrowLeft className="size-4" />Bookings</Link></Button><PageHeader title={booking.code} subtitle={booking.tours?.title ?? booking.type.replaceAll("_", " ")} />
    <div className="grid gap-4 sm:grid-cols-2"><section className="space-y-4 border-t pt-5"><h2 className="text-xl">Ride details</h2><p className="flex items-start gap-3 text-sm"><CalendarRange className="size-5 shrink-0 text-primary" />{shortDate(booking.start_date)} → {shortDate(booking.end_date)}</p><p className="flex items-center gap-3 text-sm"><Users className="size-5 text-primary" />{booking.party_size} riders</p>{query.data?.bikes.map(row => <p key={row.id} className="flex items-start gap-3 text-sm"><Bike className="size-5 shrink-0 text-primary" />{row.units} × {row.bikes?.name}</p>)}</section>
    <section className="space-y-3 border-t pt-5"><h2 className="text-xl">Customer</h2><p className="font-medium">{customer?.full_name ?? "No customer attached"}</p>{customer?.email && <Button asChild variant="outline" className="max-w-full"><a href={`mailto:${customer.email}`}><Mail className="size-4 shrink-0" /><span className="truncate">{customer.email}</span></a></Button>}{customer?.phone && <Button asChild variant="outline"><a href={`tel:${customer.phone}`}><Phone className="size-4" />{customer.phone}</a></Button>}<p className="text-sm text-muted-foreground">{customer?.country} {customer?.license_class && `· Licence ${customer.license_class}`}</p></section></div>
    <section className="mt-6 border-t pt-5"><h2 className="mb-4 text-xl">Booking total</h2><dl className="space-y-2 text-sm"><div className="flex justify-between gap-3"><dt>Ride</dt><dd>{money(booking.subtotal_cents, booking.currency)}</dd></div><div className="flex justify-between gap-3"><dt>Add-ons</dt><dd>{money(booking.addons_cents, booking.currency)}</dd></div><div className="flex justify-between gap-3"><dt>Deposit</dt><dd>{money(booking.deposit_cents, booking.currency)}</dd></div><div className="flex justify-between gap-3 border-t pt-3 text-xl font-bold"><dt>Total</dt><dd>{money(booking.total_cents, booking.currency)}</dd></div></dl>{query.data?.addons.map(addon => <p className="mt-2 text-sm text-muted-foreground" key={addon.id}>{addon.qty} × {addon.name}</p>)}</section>
    <section className="mt-6 space-y-4 border-t pt-5"><h2 className="text-xl">Manage booking</h2>{booking.approved_at ? <p className="flex items-center gap-2 text-sm"><CheckCircle2 className="size-4 text-primary" />Approved {shortDate(booking.approved_at.slice(0, 10))} · {booking.paid_at ? "deposit paid" : "awaiting deposit payment"}{booking.calendar_event_id ? " · in Google Calendar" : ""}</p> : booking.status === "pending" ? <div className="space-y-2 border border-border p-4"><p className="text-sm">Not approved yet — the customer can't pay and nothing is confirmed. Approving adds it to Google Calendar and emails the customer a deposit payment link.</p><Button className="w-full sm:w-auto" disabled={approve.isPending} onClick={() => approve.mutate()}><CheckCircle2 className="size-4" />{approve.isPending ? "Approving…" : "Approve booking"}</Button></div> : null}<div className="space-y-2"><Label>Status</Label><Select value={status} onValueChange={setStatus}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{["pending", "confirmed", "cancelled", "completed", "refunded"].map(value => <SelectItem key={value} value={value}>{value}</SelectItem>)}</SelectContent></Select></div><p className="text-xs text-muted-foreground">Setting status to confirmed also approves the booking. Cancelling removes it from Google Calendar. Status changes never charge or refund a payment.</p><Label htmlFor="booking-notes">Crew notes</Label><Textarea id="booking-notes" rows={5} value={notes} onChange={event => setNotes(event.target.value)} /><Button disabled={save.isPending} onClick={() => save.mutate()}><Save className="size-4" />{save.isPending ? "Saving…" : "Save changes"}</Button></section>
  </div>;
}