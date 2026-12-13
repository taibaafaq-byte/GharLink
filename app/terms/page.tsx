import { PageHeader } from "@/components/ui";

const S = [
  ["Marketplace role", "GharLink connects customers with independent service professionals. Professionals set their own prices through offers; GharLink does not set fixed prices."],
  ["Offers and bookings", "An offer is a proposal. A booking is created only when a customer accepts an offer. Accepting one offer closes the others for that request."],
  ["Cancellation policy", "Customers may cancel free of charge before the professional marks themselves on the way. After that, a reasonable call-out fee may apply."],
  ["Conduct", "Users must provide accurate information, treat each other respectfully and keep communication within GharLink."],
  ["Reviews", "Reviews must be honest and based on a completed booking. We may remove abusive content."],
  ["Prototype notice", "This is a demonstration. Profiles, prices, reviews, badges and statistics are fictional."],
];
export default function Page() {
  return (<><PageHeader title="Terms & Conditions" sub="Draft for demonstration purposes. Last updated December 2026." /><div className="container-x max-w-3xl space-y-6 py-12">{S.map(([t, d], i) => <section key={t}><h2 className="text-lg font-extrabold text-navy">{i + 1}. {t}</h2><p className="mt-1 text-slate-600">{d}</p></section>)}</div></>);
}
