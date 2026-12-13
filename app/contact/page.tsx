import { PageHeader } from "@/components/ui";
import { ContactForm } from "@/components/ContactForm";

export default function Page() {
  return (<><PageHeader title="Contact Us" sub="Questions, partnerships or feedback? We’d love to hear from you." /><div className="container-x py-12"><ContactForm /></div></>);
}
