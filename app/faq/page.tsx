import { PageHeader } from "@/components/ui";
import { Faq } from "@/components/Sections";

export default function Page() {
  return (<><PageHeader title="Frequently Asked Questions" sub="Everything about posting requests, comparing offers and hiring." /><div className="container-x py-12"><Faq /></div></>);
}
