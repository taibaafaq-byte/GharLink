import Link from "next/link";
import { PageHeader } from "@/components/ui";
import { ContactForm } from "@/components/ContactForm";

export default function Page() {
  return (
    <>
      <PageHeader title="Customer Support" sub="We’re here to help with bookings, offers, payments and safety." />
      <div className="container-x py-12">
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">{[["Browse FAQs", "/faq"], ["Trust & Safety", "/safety"], ["Cancellation policy", "/terms"]].map(([t, h]) => <Link key={t} href={h} className="card p-5 text-center font-bold text-brand transition hover:-translate-y-1">{t}</Link>)}</div>
        <ContactForm support />
      </div>
    </>
  );
}
