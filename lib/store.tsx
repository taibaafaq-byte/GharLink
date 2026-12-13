"use client";
/**
 * GharLink demo data layer.
 * All reads/writes go through this store so it can be swapped for Supabase later:
 * each action below maps 1:1 to a table operation (users, professional_profiles,
 * service_requests, price_offers, bookings, reviews, notifications, verification_applications).
 * See lib/supabase.ts for the client wiring.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2 } from "lucide-react";
import { buildSeed } from "./seed";
import { catById } from "./catalog";
import { fmt } from "./format";
import type { Booking, BookingStatus, DB, Offer, Pro, ServiceRequest, User } from "./types";

const KEY = "gharlink.demo.v1";
const uid = (p: string) => `${p}-${Math.random().toString(36).slice(2, 9)}`;

export interface RequestInput {
  category: string; title: string; description: string; extra?: string; city: string; area: string; address: string;
  when: string; date?: string; budget: number | null; budgetMode: "amount" | "range" | "open"; budgetRange?: string; photos: number;
}
export interface OfferInput { price: number; arrivalMin: number; completionHrs: number; message: string }
export interface RegisterInput { name: string; email: string; phone: string; password: string; city: string; role: "customer" | "provider"; category?: string; experience?: number; areas?: string[]; skills?: string[]; bio?: string }

interface Ctx {
  db: DB; ready: boolean; user: User | null; pro: Pro | null;
  toast: (m: string) => void;
  register: (i: RegisterInput) => { ok: boolean; error?: string; user?: User };
  login: (email: string, pw: string) => { ok: boolean; error?: string; user?: User };
  logout: () => void;
  publishRequest: (i: RequestInput) => string;
  submitOffer: (requestId: string, i: OfferInput) => void;
  withdrawOffer: (offerId: string) => void;
  acceptOffer: (offerId: string) => string | null;
  setBookingStatus: (bookingId: string, s: BookingStatus) => void;
  cancelRequest: (requestId: string) => void;
  addReview: (bookingId: string, rating: number, text: string) => void;
  markRead: (id: string) => void;
  markAllRead: () => void;
  updatePro: (patch: Partial<Pro>) => void;
  decideApplication: (id: string, status: "approved" | "rejected") => void;
  resolveComplaint: (id: string) => void;
  fileComplaint: (against: string, reason: string) => void;
  resetDemo: () => void;
}

const C = createContext<Ctx | null>(null);
export const useStore = () => {
  const c = useContext(C);
  if (!c) throw new Error("useStore outside provider");
  return c;
};

export function StoreProvider({ children }: { children: ReactNode }) {
  const [db, setDb] = useState<DB>(() => buildSeed());
  const [ready, setReady] = useState(false);
  const [toasts, setToasts] = useState<{ id: number; m: string }[]>([]);
  const dbRef = useRef(db);
  dbRef.current = db;

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setDb(JSON.parse(raw));
    } catch { /* ignore corrupt storage */ }
    setReady(true);
  }, []);
  useEffect(() => {
    if (ready) localStorage.setItem(KEY, JSON.stringify(db));
  }, [db, ready]);
  // cross-tab sync
  useEffect(() => {
    const h = (e: StorageEvent) => { if (e.key === KEY && e.newValue) setDb(JSON.parse(e.newValue)); };
    window.addEventListener("storage", h);
    return () => window.removeEventListener("storage", h);
  }, []);

  const toast = useCallback((m: string) => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, m }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3800);
  }, []);

  const user = db.users.find((u) => u.id === db.sessionUserId) ?? null;
  const pro = user?.proId ? db.pros.find((p) => p.id === user.proId) ?? null : null;

  const addNote = (d: DB, userId: string, type: DB["notifications"][number]["type"], text: string, href?: string): DB => ({
    ...d, notifications: [{ id: uid("n"), userId, type, text, href, read: false, createdAt: Date.now() }, ...d.notifications],
  });

  const applyOffer = (d: DB, requestId: string, proId: string, i: OfferInput): DB => {
    const req = d.requests.find((r) => r.id === requestId);
    const p = d.pros.find((x) => x.id === proId);
    if (!req || !p || req.acceptedOfferId || req.status === "cancelled") return d;
    const existing = d.offers.find((o) => o.requestId === requestId && o.proId === proId && o.status === "pending");
    let next: DB;
    if (existing) {
      next = { ...d, offers: d.offers.map((o) => (o.id === existing.id ? { ...o, ...i, createdAt: Date.now() } : o)) };
    } else {
      const offer: Offer = { id: uid("off"), requestId, proId, ...i, status: "pending", createdAt: Date.now() };
      next = { ...d, offers: [...d.offers, offer] };
    }
    next = { ...next, requests: next.requests.map((r) => (r.id === requestId && r.status === "published" ? { ...r, status: "receiving_offers" } : r)) };
    return addNote(next, req.customerId, "offer", `${p.business} ${existing ? "updated their offer to" : "offered"} ${fmt(i.price)} for “${req.title}”.`, `/requests/${requestId}`);
  };

  const api: Ctx = {
    db, ready, user, pro, toast,

    register(i) {
      const d = dbRef.current;
      if (d.users.some((u) => u.email.toLowerCase() === i.email.toLowerCase())) return { ok: false, error: "An account with this email already exists." };
      const u: User = { id: uid("u"), name: i.name, email: i.email, phone: i.phone, password: i.password, city: i.city, role: i.role };
      let next: DB = { ...d };
      if (i.role === "provider") {
        const proId = uid("pro");
        u.proId = proId;
        const p: Pro = {
          id: proId, name: i.name, business: `${i.name.split(" ")[0]} ${catById(i.category ?? "handyman").short} Services`, category: i.category ?? "handyman", gender: "m",
          bio: i.bio || "New on GharLink. Ready to help households in my area.", experience: i.experience ?? 1, areas: i.areas?.length ? i.areas : ["F-10"], city: i.city,
          skills: i.skills?.length ? i.skills : [catById(i.category ?? "handyman").short], rating: 0, jobs: 0, reviewCount: 0, verified: false, availability: "Available now", portfolio: 0,
        };
        next.pros = [...next.pros, p];
        next.applications = [{ id: uid("app"), name: i.name, category: p.category, city: i.city, submitted: "Just now", status: "pending" }, ...next.applications];
      }
      next.users = [...next.users, u];
      next.sessionUserId = u.id;
      next = addNote(next, u.id, "info", `Welcome to GharLink, ${i.name.split(" ")[0]}! ${i.role === "provider" ? "Your profile is pending verification (demo)." : "Post your first request to receive offers."}`);
      setDb(next);
      return { ok: true, user: u };
    },
    login(email, pw) {
      const u = dbRef.current.users.find((x) => x.email.toLowerCase() === email.trim().toLowerCase());
      if (!u || u.password !== pw) return { ok: false, error: "Incorrect email or password." };
      setDb((d) => ({ ...d, sessionUserId: u.id }));
      return { ok: true, user: u };
    },
    logout() { setDb((d) => ({ ...d, sessionUserId: null })); },

    publishRequest(i) {
      const d0 = dbRef.current;
      const u = d0.users.find((x) => x.id === d0.sessionUserId);
      const id = uid("req");
      const req: ServiceRequest = { id, customerId: u?.id ?? "guest", customerName: u?.name ?? "Guest", ...i, status: "published", createdAt: Date.now() };
      setDb((d) => addNote({ ...d, requests: [req, ...d.requests] }, u?.id ?? "guest", "info", `Your request “${i.title}” is live. Nearby professionals can now submit offers.`, `/requests/${id}`));
      // Demo: nearby professionals respond over the next few seconds.
      const cands = d0.pros.filter((p) => p.category === i.category && p.id !== "none").sort((a, b) => Number(b.areas.includes(i.area)) - Number(a.areas.includes(i.area))).slice(0, 3);
      const base = i.budget ?? 2500;
      cands.forEach((p, idx) => {
        setTimeout(() => {
          const factor = [0.82, 1.0, 0.9][idx] * (0.95 + p.rating / 100);
          const price = Math.max(300, Math.round((base * factor) / 50) * 50);
          setDb((d) => applyOffer(d, id, p.id, {
            price, arrivalMin: [30, 45, 25][idx] + (p.availability === "Available now" ? 0 : 40), completionHrs: [1, 2, 1.5][idx],
            message: ["Assalam o Alaikum! I can take this job and will bring all required tools.", "I've handled similar jobs nearby. Happy to inspect first and confirm the price.", "Available in your area. Quality work with a service warranty."][idx],
          }));
        }, 3500 + idx * 5500);
      });
      return id;
    },

    submitOffer(requestId, i) {
      const p = dbRef.current.users.find((x) => x.id === dbRef.current.sessionUserId)?.proId;
      if (!p) return;
      setDb((d) => applyOffer(d, requestId, p, i));
    },
    withdrawOffer(offerId) {
      setDb((d) => ({ ...d, offers: d.offers.map((o) => (o.id === offerId && o.status === "pending" ? { ...o, status: "withdrawn" } : o)) }));
    },

    acceptOffer(offerId) {
      const d = dbRef.current;
      const offer = d.offers.find((o) => o.id === offerId);
      const req = offer && d.requests.find((r) => r.id === offer.requestId);
      if (!offer || !req || req.acceptedOfferId || offer.status !== "pending") return null;
      const p = d.pros.find((x) => x.id === offer.proId)!;
      const booking: Booking = { id: uid("bk"), requestId: req.id, offerId, customerId: req.customerId, proId: offer.proId, price: offer.price, status: "confirmed", createdAt: Date.now() };
      let next: DB = {
        ...d,
        offers: d.offers.map((o) => (o.requestId !== req.id ? o : o.id === offerId ? { ...o, status: "accepted" } : o.status === "pending" ? { ...o, status: "rejected" } : o)),
        requests: d.requests.map((r) => (r.id === req.id ? { ...r, status: "accepted", acceptedOfferId: offerId } : r)),
        bookings: [booking, ...d.bookings],
      };
      next = addNote(next, `u-${offer.proId}`, "accepted", `${req.customerName} accepted your offer of ${fmt(offer.price)} for “${req.title}”. Booking confirmed!`, "/provider");
      next = addNote(next, req.customerId, "confirmed", `Booking confirmed with ${p.business} for ${fmt(offer.price)}.`, `/requests/${req.id}`);
      d.offers.filter((o) => o.requestId === req.id && o.id !== offerId && o.status === "pending").forEach((o) => {
        next = addNote(next, `u-${o.proId}`, "info", `“${req.title}” was awarded to another professional.`, "/provider");
      });
      setDb(next);
      return booking.id;
    },

    setBookingStatus(bookingId, s) {
      setDb((d) => {
        const b = d.bookings.find((x) => x.id === bookingId);
        if (!b) return d;
        const req = d.requests.find((r) => r.id === b.requestId)!;
        const p = d.pros.find((x) => x.id === b.proId)!;
        let next: DB = {
          ...d,
          bookings: d.bookings.map((x) => (x.id === bookingId ? { ...x, status: s } : x)),
          requests: d.requests.map((r) => (r.id === b.requestId ? { ...r, status: s === "confirmed" ? "accepted" : s } : r)),
        };
        if (s === "completed") {
          next.pros = next.pros.map((x) => (x.id === b.proId ? { ...x, jobs: x.jobs + 1 } : x));
          next = addNote(next, b.customerId, "completed", `“${req.title}” is completed. Rate ${p.business}!`, `/requests/${req.id}`);
          next = addNote(next, `u-${b.proId}`, "completed", `Job completed: “${req.title}”. ${fmt(b.price)} added to earnings.`, "/provider");
        } else if (s === "cancelled") {
          next = addNote(next, b.customerId, "cancelled", `Booking for “${req.title}” was cancelled.`, `/requests/${req.id}`);
          next = addNote(next, `u-${b.proId}`, "cancelled", `Booking for “${req.title}” was cancelled by the customer.`, "/provider");
        } else if (s === "on_the_way") next = addNote(next, b.customerId, "info", `${p.business} is on the way.`, `/requests/${req.id}`);
        else if (s === "in_progress") next = addNote(next, b.customerId, "info", `${p.business} has started the work.`, `/requests/${req.id}`);
        return next;
      });
    },

    cancelRequest(requestId) {
      setDb((d) => {
        const req = d.requests.find((r) => r.id === requestId);
        if (!req) return d;
        const bk = d.bookings.find((b) => b.requestId === requestId && b.status !== "completed" && b.status !== "cancelled");
        let next: DB = {
          ...d,
          requests: d.requests.map((r) => (r.id === requestId ? { ...r, status: "cancelled" } : r)),
          offers: d.offers.map((o) => (o.requestId === requestId && o.status === "pending" ? { ...o, status: "rejected" } : o)),
          bookings: d.bookings.map((b) => (bk && b.id === bk.id ? { ...b, status: "cancelled" } : b)),
        };
        next = addNote(next, req.customerId, "cancelled", `Request “${req.title}” was cancelled.`);
        if (bk) next = addNote(next, `u-${bk.proId}`, "cancelled", `Booking for “${req.title}” was cancelled by the customer.`, "/provider");
        return next;
      });
    },

    addReview(bookingId, rating, text) {
      setDb((d) => {
        const b = d.bookings.find((x) => x.id === bookingId);
        const u = d.users.find((x) => x.id === d.sessionUserId);
        if (!b || !u || d.reviews.some((r) => r.bookingId === bookingId)) return d;
        const reviews = [{ id: uid("rev"), proId: b.proId, author: u.name, rating, text, date: "Just now", bookingId }, ...d.reviews];
        const mine = reviews.filter((r) => r.proId === b.proId);
        const avg = Math.round((mine.reduce((s, r) => s + r.rating, 0) / mine.length) * 10) / 10;
        return { ...d, reviews, pros: d.pros.map((p) => (p.id === b.proId ? { ...p, reviewCount: p.reviewCount + 1, rating: p.reviewCount > 5 ? p.rating : avg } : p)) };
      });
    },

    markRead: (id) => setDb((d) => ({ ...d, notifications: d.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)) })),
    markAllRead: () => setDb((d) => ({ ...d, notifications: d.notifications.map((n) => (n.userId === d.sessionUserId ? { ...n, read: true } : n)) })),
    updatePro(patch) {
      const pid = dbRef.current.users.find((x) => x.id === dbRef.current.sessionUserId)?.proId;
      if (pid) setDb((d) => ({ ...d, pros: d.pros.map((p) => (p.id === pid ? { ...p, ...patch } : p)) }));
    },
    decideApplication(id, status) {
      setDb((d) => {
        const a = d.applications.find((x) => x.id === id);
        return {
          ...d, applications: d.applications.map((x) => (x.id === id ? { ...x, status } : x)),
          pros: status === "approved" && a ? d.pros.map((p) => (p.name === a.name ? { ...p, verified: true } : p)) : d.pros,
        };
      });
    },
    resolveComplaint: (id) => setDb((d) => ({ ...d, complaints: d.complaints.map((c) => (c.id === id ? { ...c, status: "resolved" } : c)) })),
    fileComplaint(against, reason) {
      setDb((d) => {
        const u = d.users.find((x) => x.id === d.sessionUserId);
        return { ...d, complaints: [{ id: uid("cmp"), against, by: u?.name ?? "Anonymous", reason, date: "Just now", status: "open" }, ...d.complaints] };
      });
    },
    resetDemo() { const s = buildSeed(); setDb(s); localStorage.setItem(KEY, JSON.stringify(s)); },
  };

  const value = useMemo(() => api, [db, ready]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <C.Provider value={value}>
      {ready ? children : <div className="grid min-h-screen place-items-center text-sm font-semibold text-brand">Loading GharLink…</div>}
      <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[100] flex flex-col items-center gap-2 px-4">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div key={t.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className="pointer-events-auto flex max-w-md items-center gap-2 rounded-xl bg-navy px-4 py-3 text-sm font-medium text-white shadow-xl">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-green-400" /> {t.m}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </C.Provider>
  );
}
