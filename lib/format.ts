export const fmt = (n: number | null | undefined) => (n == null ? "Open to offers" : `₨${n.toLocaleString("en-PK")}`);

export const ago = (t: number) => {
  const m = Math.round((Date.now() - t) / 60000);
  if (m < 1) return "Just now";
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} hr ago`;
  return `${Math.round(h / 24)} days ago`;
};

export const STATUS_LABEL: Record<string, string> = {
  published: "Request Published",
  receiving_offers: "Receiving Offers",
  accepted: "Offer Accepted",
  on_the_way: "Professional On The Way",
  in_progress: "Service In Progress",
  completed: "Completed",
  cancelled: "Cancelled",
  confirmed: "Offer Accepted",
};

export const STATUS_STYLE: Record<string, string> = {
  published: "bg-slate-100 text-slate-700",
  receiving_offers: "bg-amber-50 text-amber-700",
  accepted: "bg-sky text-brand",
  confirmed: "bg-sky text-brand",
  on_the_way: "bg-indigo-50 text-indigo-700",
  in_progress: "bg-violet-50 text-violet-700",
  completed: "bg-green-50 text-ok",
  cancelled: "bg-red-50 text-red-600",
};

export const initials = (n: string) => n.split(" ").map((x) => x[0]).slice(0, 2).join("").toUpperCase();
