import { PageHeader } from "@/components/ui";

const S = [
  ["Information we collect", "Name, email, phone number, city, addresses you enter for service requests, and photos you upload with a request."],
  ["How we use it", "To show your request to nearby professionals, process bookings, send notifications and improve safety. Your phone number is shared only after you accept an offer."],
  ["Prototype storage", "In this demonstration, all data is stored only in your browser’s local storage and is never sent to a server."],
  ["Your choices", "You can edit your profile, delete your account and request a copy of your data by contacting support."],
  ["Security", "Production deployments will use encrypted transport and database access controls (Supabase Row Level Security)."],
];
export default function Page() {
  return (<><PageHeader title="Privacy Policy" sub="Draft for demonstration purposes. Last updated December 2026." /><div className="container-x max-w-3xl space-y-6 py-12">{S.map(([t, d]) => <section key={t}><h2 className="text-lg font-extrabold text-navy">{t}</h2><p className="mt-1 text-slate-600">{d}</p></section>)}</div></>);
}
