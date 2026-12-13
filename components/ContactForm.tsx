"use client";
import { useState } from "react";
import { Mail, MapPin, Phone } from "lucide-react";
import { useStore } from "@/lib/store";

export function ContactForm({ support = false }: { support?: boolean }) {
  const { toast, user } = useStore();
  const [sent, setSent] = useState(false);
  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_320px]">
      <form className="card space-y-4 p-6" onSubmit={(e) => { e.preventDefault(); setSent(true); toast("Message sent. We'll reply within 24 hours."); }}>
        {sent ? <p className="py-10 text-center font-bold text-ok">Thank you! Your message has been received (demo: nothing leaves your browser).</p> : (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2"><div><label className="label" htmlFor="cn">Name</label><input id="cn" required className="input" defaultValue={user?.name} /></div><div><label className="label" htmlFor="ce">Email</label><input id="ce" type="email" required className="input" defaultValue={user?.email} /></div></div>
            {support && <div><label className="label" htmlFor="ct">Topic</label><select id="ct" className="input"><option>Problem with a booking</option><option>Offer or pricing question</option><option>Account help</option><option>Report a safety concern</option></select></div>}
            <div><label className="label" htmlFor="cm">Message</label><textarea id="cm" required minLength={10} rows={5} className="input" /></div>
            <button className="btn-primary">Send message</button>
          </>
        )}
      </form>
      <aside className="space-y-4">
        {[[Phone, "UAN", "051 111 000 000 (demo)"], [Mail, "Email", "support@gharlink.pk"], [MapPin, "Office", "Blue Area, Islamabad"]].map(([I, a, b]) => { const Ic = I as typeof Phone; return <div key={a as string} className="card flex items-center gap-3 p-4"><span className="grid h-10 w-10 place-items-center rounded-xl bg-sky text-brand"><Ic className="h-5 w-5" /></span><div><p className="text-xs font-bold text-slate-400">{a as string}</p><p className="font-semibold text-navy">{b as string}</p></div></div>; })}
        <p className="text-xs text-slate-400">Support hours: Mon–Sat, 9am–9pm PKT.</p>
      </aside>
    </div>
  );
}
