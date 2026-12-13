"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Bell, LayoutDashboard, LogOut, Menu, Plus, X } from "lucide-react";
import { Logo } from "./ui";
import { useStore } from "@/lib/store";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/services", label: "Explore Services" },
  { href: "/how-it-works", label: "How It Works" },
  { href: "/become-a-provider", label: "Become a Provider" },
  { href: "/about", label: "About Us" },
];

export function Navbar() {
  const { user, db, logout, toast } = useStore();
  const [open, setOpen] = useState(false);
  const path = usePathname();
  const router = useRouter();
  const unread = user ? db.notifications.filter((n) => n.userId === user.id && !n.read).length : 0;
  const dash = user?.role === "admin" ? { href: "/admin", label: "Admin" } : user?.role === "provider" ? { href: "/provider", label: "Provider Dashboard" } : { href: "/dashboard", label: "My Dashboard" };
  const active = (h: string) => (h === "/" ? path === "/" : path.startsWith(h));
  const doLogout = () => { logout(); setOpen(false); toast("You have been logged out."); router.push("/"); };

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/90 backdrop-blur-lg">
      <div className="container-x flex h-16 items-center justify-between gap-4">
        <Link href="/" aria-label="GharLink home"><Logo /></Link>
        <nav className="hidden items-center gap-1 xl:flex">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className={`rounded-lg px-3 py-2 text-sm font-semibold transition hover:bg-sky hover:text-brand ${active(l.href) ? "text-brand" : "text-slate-600"}`}>{l.label}</Link>
          ))}
        </nav>
        <div className="hidden items-center gap-2 xl:flex">
          {user ? (
            <>
              <Link href="/notifications" className="relative rounded-xl p-2.5 text-slate-600 hover:bg-sky hover:text-brand" aria-label="Notifications">
                <Bell className="h-5 w-5" />
                {unread > 0 && <span className="absolute right-1 top-1 grid h-4 min-w-4 place-items-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">{unread}</span>}
              </Link>
              <Link href={dash.href} className="btn-ghost"><LayoutDashboard className="h-4 w-4" />{dash.label}</Link>
              <button onClick={doLogout} className="btn-ghost"><LogOut className="h-4 w-4" />Logout</button>
            </>
          ) : (
            <>
              <Link href="/login" className="btn-ghost">Login</Link>
              <Link href="/register" className="btn-outline">Sign Up</Link>
            </>
          )}
          {user?.role !== "provider" && user?.role !== "admin" && <Link href="/request/new" className="btn-primary"><Plus className="h-4 w-4" />Post a Request</Link>}
        </div>
        <button className="rounded-xl p-2 xl:hidden" onClick={() => setOpen(!open)} aria-label="Menu">{open ? <X /> : <Menu />}</button>
      </div>
      {open && (
        <div className="border-t border-slate-100 bg-white xl:hidden">
          <div className="container-x flex flex-col gap-1 py-3">
            {LINKS.map((l) => <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="rounded-lg px-3 py-3 font-semibold text-navy hover:bg-sky">{l.label}</Link>)}
            {user ? (
              <>
                <Link href={dash.href} onClick={() => setOpen(false)} className="rounded-lg px-3 py-3 font-semibold text-brand hover:bg-sky">{dash.label}</Link>
                <Link href="/notifications" onClick={() => setOpen(false)} className="rounded-lg px-3 py-3 font-semibold text-navy hover:bg-sky">Notifications {unread > 0 && `(${unread})`}</Link>
                <button onClick={doLogout} className="rounded-lg px-3 py-3 text-left font-semibold text-red-600 hover:bg-red-50">Logout</button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2 pt-2">
                <Link href="/login" onClick={() => setOpen(false)} className="btn-outline">Login</Link>
                <Link href="/register" onClick={() => setOpen(false)} className="btn-outline">Sign Up</Link>
              </div>
            )}
            {user?.role !== "provider" && user?.role !== "admin" && <Link href="/request/new" onClick={() => setOpen(false)} className="btn-primary mt-2"><Plus className="h-4 w-4" />Post a Request</Link>}
          </div>
        </div>
      )}
    </header>
  );
}
