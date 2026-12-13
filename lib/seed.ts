import { CATEGORIES } from "./catalog";
import type { DB, Pro, Review, Availability } from "./types";

const MALE = ["Imran Qureshi", "Bilal Raza", "Kamran Abbasi", "Faisal Mehmood", "Zeeshan Malik", "Tariq Hussain", "Adeel Sheikh", "Naveed Akhtar", "Rashid Mughal", "Saad Chaudhry", "Waqas Butt", "Shahid Iqbal", "Irfan Gill", "Junaid Rana", "Mudassar Khan", "Asif Siddiqui", "Hamza Niazi", "Yasir Awan", "Salman Javed", "Noman Tariq", "Arslan Yousaf", "Rizwan Ali", "Kashif Nawaz", "Danish Farooq"];
const FEMALE = ["Nazia Bibi", "Saima Khalid", "Rubina Akram", "Farah Naeem", "Shazia Parveen", "Mehwish Anwar", "Sadia Latif", "Uzma Rehman"];
const BIZ_SUFFIX: Record<string, string[]> = {
  plumbing: ["Plumbing Works", "Pipe Masters"], electrical: ["Electric Services", "Power Solutions"], cleaning: ["Clean Homes", "Sparkle Services"],
  painting: ["Paint Works", "Colour Studio"], gardening: ["Green Gardens", "Lawn & Landscape"], maid: ["Home Helpers", "Ghar Sahulat"],
  carpentry: ["Wood Works", "Furniture Fix"], ac: ["Cool Care AC", "Chill Tech"], appliance: ["Appliance Clinic", "Repair Hub"],
  pest: ["Pest Shield", "Safe Home Fumigation"], shifting: ["Movers & Packers", "Easy Shift"], events: ["Event Crew", "Shaadi Helpers"],
  deepclean: ["Deep Shine", "Eid Clean Team"], laundry: ["Fresh Press Laundry", "Dhobi Express"], tank: ["Tank Care", "AquaClean"],
  handyman: ["Fix-It Services", "All Rounder Repairs"],
};
const SKILLS: Record<string, string[]> = {
  plumbing: ["Leak repair", "Geyser fitting", "Drain cleaning", "Water motor", "Bathroom fittings"],
  electrical: ["House wiring", "UPS & inverter", "Fan & light fitting", "Short-circuit fix", "DB board"],
  cleaning: ["Kitchen cleaning", "Bathroom scrubbing", "Floor polishing", "Window cleaning"],
  painting: ["Interior emulsion", "Exterior weather shield", "Wood polish", "Texture & design"],
  gardening: ["Lawn mowing", "Rooftop garden", "Plant care", "Tree trimming"],
  maid: ["Daily cooking help", "Cleaning", "Child care", "Elderly care"],
  carpentry: ["Wardrobes", "Kitchen cabinets", "Door repair", "Custom furniture"],
  ac: ["Split AC install", "Gas refilling", "Inverter AC repair", "Duct cleaning"],
  appliance: ["Fridge repair", "Washing machine", "Microwave & oven", "Geyser repair"],
  pest: ["Termite treatment", "Cockroach gel", "Dengue fumigation", "Bed bugs"],
  shifting: ["Packing", "Loading & unloading", "Furniture dismantling", "Truck & Suzuki"],
  events: ["Serving & setup", "Mehndi arrangements", "Cooking helpers", "Cleanup crew"],
  deepclean: ["Sofa shampoo", "Carpet washing", "Post-construction clean", "Kitchen degreasing"],
  laundry: ["Wash & fold", "Steam press", "Dry-clean pick-up", "Wedding wear care"],
  tank: ["Underground tank", "Rooftop tank", "Disinfection", "Motor check"],
  handyman: ["TV & shelf mounting", "Furniture assembly", "Curtain rods", "Lock repair"],
};
const BIOS = [
  "Careful, punctual and tidy. I treat every home like my own and explain the problem and the price before starting.",
  "Years of hands-on work across Islamabad and Rawalpindi. Fair rates, quality materials and a clean finish.",
  "Family-run service with a focus on honest work and quick response. Happy to visit and assess before quoting.",
];
const AREAS_ISB = ["F-6", "F-7", "F-8", "F-10", "F-11", "G-9", "G-10", "G-11", "I-8", "DHA Phase 2", "Bahria Town", "E-11"];
const AREAS_RWP = ["Bahria Town", "DHA Phase 1", "PWD", "Satellite Town", "Saddar", "Chaklala"];
const AVAIL: Availability[] = ["Available now", "Available today", "Available now", "Booked this week"];

const named: Pro[] = [
  { id: "pro-ahmed", name: "Ahmed Raza", business: "Ahmed Plumbing Services", category: "plumbing", gender: "m", bio: "Six years fixing kitchens, bathrooms and water lines across Islamabad sectors. Fixed, upfront quotes and genuine fittings.", experience: 6, areas: ["F-10", "F-11", "G-9", "G-10", "G-11"], city: "Islamabad", skills: SKILLS.plumbing, rating: 4.8, jobs: 312, reviewCount: 214, verified: true, availability: "Available now", portfolio: 6 },
  { id: "pro-hassan", name: "Hassan Ali", business: "Hassan Home Repairs", category: "plumbing", gender: "m", bio: "Eight years of experience in residential plumbing, geysers and bathroom renovation. Known for clean work and long-lasting repairs.", experience: 8, areas: ["F-6", "F-7", "F-8", "F-10", "I-8"], city: "Islamabad", skills: SKILLS.plumbing, rating: 4.9, jobs: 486, reviewCount: 341, verified: true, availability: "Available today", portfolio: 8 },
  { id: "pro-usman", name: "Usman Tariq", business: "Usman Plumbing Solutions", category: "plumbing", gender: "m", bio: "Fast-response plumber covering Islamabad and Rawalpindi. Affordable rates for everyday leaks and blockages.", experience: 4, areas: ["F-10", "G-10", "I-8", "PWD", "Bahria Town"], city: "Islamabad", skills: SKILLS.plumbing, rating: 4.6, jobs: 158, reviewCount: 97, verified: true, availability: "Available now", portfolio: 4 },
];

function gen(): Pro[] {
  const out: Pro[] = [];
  let m = 0, f = 0;
  CATEGORIES.forEach((c, ci) => {
    for (let k = 0; k < 3; k++) {
      if (c.id === "plumbing") continue;
      const female = ["maid", "cleaning", "deepclean", "laundry", "events"].includes(c.id) && k !== 2;
      const name = female ? FEMALE[f++ % FEMALE.length] : MALE[m++ % MALE.length];
      const seed = ci * 3 + k;
      const rawCity = seed % 3 === 0 ? "Rawalpindi" : "Islamabad";
      const pool = rawCity === "Islamabad" ? AREAS_ISB : AREAS_RWP;
      const start = (seed * 2) % pool.length;
      const areas = [0, 1, 2, 3].map((i) => pool[(start + i) % pool.length]);
      out.push({
        id: `pro-${c.id}-${k + 1}`, name, business: `${name.split(" ")[0]} ${BIZ_SUFFIX[c.id][k % 2]}`, category: c.id,
        gender: female ? "f" : "m", bio: BIOS[k % 3], experience: 2 + ((seed * 3) % 11), areas, city: rawCity, skills: SKILLS[c.id],
        rating: Math.round((4.4 + ((seed * 7) % 6) / 10) * 10) / 10, jobs: 40 + ((seed * 53) % 400), reviewCount: 20 + ((seed * 31) % 200),
        verified: seed % 5 !== 4, availability: AVAIL[seed % 4], portfolio: 3 + (seed % 5),
      });
    }
  });
  return out;
}

const REVIEW_TEXT = [
  "Arrived on time, explained everything clearly and the price matched the offer. Very satisfied.",
  "Professional and polite. Left the place spotless. Will book again for sure.",
  "Fixed the issue in under an hour. Good value compared to the other offers I received.",
  "Honest work and respectful of our home. Highly recommended for families.",
  "Great communication through the app. Showed up when promised.",
];
const CUSTOMERS = ["Ayesha Khan", "Omar Farooq", "Hina Siddiqui", "Bushra Malik", "Talha Mahmood", "Maryam Aslam", "Fatima Zahra", "Usama Qadir", "Sana Javed", "Haris Rauf"];

function genReviews(pros: Pro[]): Review[] {
  const out: Review[] = [];
  pros.forEach((p, i) => {
    for (let k = 0; k < 3; k++) {
      out.push({
        id: `rev-${p.id}-${k}`, proId: p.id, author: CUSTOMERS[(i + k * 3) % CUSTOMERS.length],
        rating: k === 2 && i % 4 === 0 ? 4 : 5, text: REVIEW_TEXT[(i + k) % REVIEW_TEXT.length],
        date: ["2 weeks ago", "1 month ago", "2 months ago"][k],
      });
    }
  });
  return out;
}

export function buildSeed(): DB {
  const now = Date.now();
  const pros = [...named, ...gen()];
  const users: DB["users"] = [
    { id: "u-ayesha", name: "Ayesha Khan", email: "ayesha@demo.pk", phone: "0300 1234567", password: "demo123", city: "Islamabad", role: "customer" },
    { id: "u-omar", name: "Omar Farooq", email: "omar@demo.pk", phone: "0321 7654321", password: "demo123", city: "Rawalpindi", role: "customer" },
    { id: "u-hina", name: "Hina Siddiqui", email: "hina@demo.pk", phone: "0333 5557788", password: "demo123", city: "Islamabad", role: "customer" },
    { id: "u-bushra", name: "Bushra Malik", email: "bushra@demo.pk", phone: "0345 2223344", password: "demo123", city: "Islamabad", role: "customer" },
    { id: "u-admin", name: "GharLink Admin", email: "admin@gharlink.pk", phone: "051 1112233", password: "admin123", city: "Islamabad", role: "admin" },
    ...pros.map((p) => ({
      id: `u-${p.id}`, name: p.name, email: p.id === "pro-ahmed" ? "ahmed@demo.pk" : `${p.id}@demo.pk`, phone: "0300 0000000",
      password: "demo123", city: p.city, role: "provider" as const, proId: p.id,
    })),
  ];

  const base = (o: Partial<DB["requests"][number]> & Pick<DB["requests"][number], "id" | "customerId" | "customerName" | "category" | "title" | "description" | "area" | "when" | "budget">): DB["requests"][number] => ({
    city: "Islamabad", address: "", budgetMode: o.budget ? "amount" : "open", photos: 0, status: "receiving_offers", createdAt: now - 3600_000, ...o,
  });
  const requests = [
    base({ id: "req-demo", customerId: "u-ayesha", customerName: "Ayesha Khan", category: "plumbing", title: "Fix a leaking kitchen sink", description: "Water drips from under the kitchen sink every time we use the tap. The pipe joint looks loose and the cabinet floor is getting damp. Need it fixed today.", area: "F-10", address: "House 14, Street 22, F-10/3, Islamabad", when: "Today", budget: 2000, photos: 2, createdAt: now - 20 * 60_000 }),
    base({ id: "req-2", customerId: "u-omar", customerName: "Omar Farooq", category: "ac", title: "Split AC not cooling – gas refill", description: "1.5 ton inverter split AC in the bedroom is blowing warm air. Probably needs gas refill and a service.", area: "Bahria Town", city: "Rawalpindi", address: "Phase 4, Bahria Town, Rawalpindi", when: "Tomorrow", budget: 4500, createdAt: now - 2 * 3600_000 }),
    base({ id: "req-3", customerId: "u-hina", customerName: "Hina Siddiqui", category: "deepclean", title: "Eid deep clean – 3 bedroom portion", description: "Full deep clean of a 3 bedroom upper portion including kitchen degreasing, sofa shampoo and carpet wash.", area: "G-11", address: "Street 5, G-11/2, Islamabad", when: "Pick date & time", date: "2026-12-20 10:00", budget: 12000, createdAt: now - 5 * 3600_000 }),
    base({ id: "req-4", customerId: "u-bushra", customerName: "Bushra Malik", category: "electrical", title: "Ceiling fan and switchboard replacement", description: "Two ceiling fans not working and a burnt switchboard in the drawing room.", area: "F-8", address: "House 9, F-8/1, Islamabad", when: "As soon as possible", budget: 3000, createdAt: now - 40 * 60_000 }),
    base({ id: "req-5", customerId: "u-omar", customerName: "Omar Farooq", category: "events", title: "Helpers for walima arrangement", description: "Need 6 helpers for serving and setup for a family walima dinner at home.", area: "DHA Phase 1", city: "Rawalpindi", address: "DHA Phase 1, Rawalpindi", when: "Pick date & time", date: "2026-12-27 15:00", budget: null, budgetMode: "open", createdAt: now - 8 * 3600_000 }),
    base({ id: "req-6", customerId: "u-hina", customerName: "Hina Siddiqui", category: "tank", title: "Rooftop water tank cleaning", description: "1000 litre rooftop tank needs full cleaning and disinfection.", area: "I-8", address: "I-8/3, Islamabad", when: "Tomorrow", budget: 3500, createdAt: now - 3 * 3600_000 }),
    base({ id: "req-7", customerId: "u-bushra", customerName: "Bushra Malik", category: "painting", title: "Paint two bedrooms (emulsion)", description: "Two bedrooms, about 12x14 ft each, light colour emulsion. Furniture can be shifted.", area: "F-11", address: "F-11 Markaz, Islamabad", when: "Pick date & time", date: "2026-12-22 09:00", budget: 28000, createdAt: now - 26 * 3600_000 }),
    base({ id: "req-8", customerId: "u-ayesha", customerName: "Ayesha Khan", category: "gardening", title: "Lawn trimming and rooftop plants", description: "Monthly lawn mowing and care for rooftop pots.", area: "F-10", address: "House 14, Street 22, F-10/3", when: "Today", budget: 2500, status: "completed", createdAt: now - 20 * 24 * 3600_000 }),
    base({ id: "req-9", customerId: "u-ayesha", customerName: "Ayesha Khan", category: "carpentry", title: "Fix kitchen cabinet door hinges", description: "Two cabinet doors have broken hinges.", area: "F-10", address: "House 14, Street 22, F-10/3", when: "Tomorrow", budget: 1800, status: "cancelled", createdAt: now - 12 * 24 * 3600_000 }),
  ];

  const offers: DB["offers"] = [
    { id: "off-1", requestId: "req-demo", proId: "pro-ahmed", price: 1500, arrivalMin: 30, completionHrs: 1, message: "Assalam o Alaikum! I can come within 30 minutes with a spare pipe joint and sealant. Price includes parts.", status: "pending", createdAt: now - 15 * 60_000 },
    { id: "off-2", requestId: "req-demo", proId: "pro-hassan", price: 1800, arrivalMin: 45, completionHrs: 1.5, message: "I'll check the full under-sink plumbing and fix the root cause so it does not leak again. 30-day service warranty.", status: "pending", createdAt: now - 12 * 60_000 },
    { id: "off-3", requestId: "req-demo", proId: "pro-usman", price: 1300, arrivalMin: 25, completionHrs: 1, message: "Close to F-10 right now, can reach in 25 minutes. Basic fix, parts extra if needed.", status: "pending", createdAt: now - 10 * 60_000 },
    { id: "off-4", requestId: "req-2", proId: "pro-ac-1", price: 4000, arrivalMin: 90, completionHrs: 2, message: "Gas refill with leak check and full service.", status: "pending", createdAt: now - 3600_000 },
    { id: "off-5", requestId: "req-2", proId: "pro-ac-2", price: 4800, arrivalMin: 120, completionHrs: 2, message: "Includes indoor and outdoor unit cleaning.", status: "pending", createdAt: now - 3000_000 },
    { id: "off-6", requestId: "req-4", proId: "pro-electrical-1", price: 2800, arrivalMin: 40, completionHrs: 2, message: "Will bring branded switches and fan capacitors.", status: "pending", createdAt: now - 20 * 60_000 },
    { id: "off-7", requestId: "req-8", proId: "pro-gardening-1", price: 2200, arrivalMin: 60, completionHrs: 3, message: "Lawn mowing, edging and pot care.", status: "accepted", createdAt: now - 20 * 24 * 3600_000 },
  ];
  const bookings: DB["bookings"] = [
    { id: "bk-1", requestId: "req-8", offerId: "off-7", customerId: "u-ayesha", proId: "pro-gardening-1", price: 2200, status: "completed", createdAt: now - 20 * 24 * 3600_000 },
  ];
  requests.find((r) => r.id === "req-8")!.acceptedOfferId = "off-7";

  const reviews = genReviews(pros);
  reviews.push({ id: "rev-ay-1", proId: "pro-gardening-1", author: "Ayesha Khan", rating: 5, text: "Lawn looks great. Neat and on time.", date: "3 weeks ago", bookingId: "bk-1" });

  const notifications: DB["notifications"] = [
    { id: "n-1", userId: "u-ayesha", type: "offer", text: "Usman Plumbing Solutions offered ₨1,300 for “Fix a leaking kitchen sink”.", href: "/requests/req-demo", read: false, createdAt: now - 10 * 60_000 },
    { id: "n-2", userId: "u-ayesha", type: "offer", text: "Hassan Home Repairs offered ₨1,800 for “Fix a leaking kitchen sink”.", href: "/requests/req-demo", read: false, createdAt: now - 12 * 60_000 },
    { id: "n-3", userId: "u-ayesha", type: "offer", text: "Ahmed Plumbing Services offered ₨1,500 for “Fix a leaking kitchen sink”.", href: "/requests/req-demo", read: false, createdAt: now - 15 * 60_000 },
    { id: "n-4", userId: "u-ayesha", type: "completed", text: "Your gardening service was completed. Please leave a review.", href: "/dashboard", read: true, createdAt: now - 20 * 24 * 3600_000 },
    { id: "n-5", userId: "u-pro-ahmed", type: "info", text: "New plumbing request near you in F-10: “Fix a leaking kitchen sink”.", href: "/provider", read: false, createdAt: now - 20 * 60_000 },
  ];

  const applications: DB["applications"] = [
    { id: "app-1", name: "Mohsin Raza", category: "electrical", city: "Rawalpindi", submitted: "2 days ago", status: "pending" },
    { id: "app-2", name: "Samina Yousuf", category: "maid", city: "Islamabad", submitted: "3 days ago", status: "pending" },
    { id: "app-3", name: "Tahir Mehmood", category: "ac", city: "Islamabad", submitted: "4 days ago", status: "pending" },
    { id: "app-4", name: "Gulzar Ahmed", category: "painting", city: "Rawalpindi", submitted: "5 days ago", status: "pending" },
  ];
  const complaints: DB["complaints"] = [
    { id: "cmp-1", against: "Arslan Yousaf", by: "Hina Siddiqui", reason: "Arrived two hours late without notice", date: "Yesterday", status: "open" },
    { id: "cmp-2", against: "Kashif Nawaz", by: "Omar Farooq", reason: "Final price differed from accepted offer", date: "3 days ago", status: "open" },
    { id: "cmp-3", against: "Danish Farooq", by: "Bushra Malik", reason: "Incomplete work", date: "1 week ago", status: "resolved" },
  ];

  return { users, pros, requests, offers, bookings, reviews, notifications, applications, complaints, sessionUserId: null };
}
