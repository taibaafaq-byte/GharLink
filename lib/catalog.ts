import {
  Wrench, Zap, SprayCan, PaintRoller, Flower2, UserRound, Hammer, Snowflake, WashingMachine,
  Bug, Truck, PartyPopper, Sparkles, Shirt, Droplets, Settings2, type LucideIcon,
} from "lucide-react";

export interface Category {
  id: string;
  name: string;
  short: string;
  desc: string;
  icon: LucideIcon;
  typical: string;
}

export const CATEGORIES: Category[] = [
  { id: "plumbing", name: "Plumbing", short: "Plumbing", desc: "Leaking taps, blocked drains, geyser and motor fitting.", icon: Wrench, typical: "₨1,000 – 5,000" },
  { id: "electrical", name: "Electrical Services", short: "Electrical", desc: "Wiring, fans, switches, UPS and load-shedding fixes.", icon: Zap, typical: "₨800 – 6,000" },
  { id: "cleaning", name: "Home Cleaning", short: "Cleaning", desc: "Regular home cleaning for flats, kothis and portions.", icon: SprayCan, typical: "₨2,500 – 8,000" },
  { id: "painting", name: "Painting", short: "Painting", desc: "Interior and exterior painting, polish and distemper.", icon: PaintRoller, typical: "₨8,000 – 60,000" },
  { id: "gardening", name: "Gardening", short: "Gardening", desc: "Lawn care, rooftop gardens, planting and trimming.", icon: Flower2, typical: "₨1,500 – 10,000" },
  { id: "maid", name: "Maid Services", short: "Maid", desc: "Trusted part-time and full-time domestic help.", icon: UserRound, typical: "₨10,000 – 30,000 / mo" },
  { id: "carpentry", name: "Carpentry", short: "Carpentry", desc: "Wardrobes, doors, kitchen cabinets and furniture repair.", icon: Hammer, typical: "₨1,500 – 40,000" },
  { id: "ac", name: "AC Installation & Repair", short: "AC Repair", desc: "Split AC install, gas refill, service and repair.", icon: Snowflake, typical: "₨1,500 – 12,000" },
  { id: "appliance", name: "Appliance Repair", short: "Appliances", desc: "Fridge, washing machine, oven and microwave repair.", icon: WashingMachine, typical: "₨1,000 – 8,000" },
  { id: "pest", name: "Pest Control", short: "Pest Control", desc: "Termite, cockroach, mosquito and dengue fumigation.", icon: Bug, typical: "₨3,000 – 15,000" },
  { id: "shifting", name: "Home Shifting", short: "Shifting", desc: "Packing, loading and moving across Islamabad & Rawalpindi.", icon: Truck, typical: "₨6,000 – 40,000" },
  { id: "events", name: "Event Helpers", short: "Events", desc: "Helpers for weddings, mehndi, Eid and family gatherings.", icon: PartyPopper, typical: "₨3,000 – 25,000" },
  { id: "deepclean", name: "Deep Cleaning", short: "Deep Clean", desc: "Eid-ready deep clean: sofas, carpets, kitchens, bathrooms.", icon: Sparkles, typical: "₨6,000 – 25,000" },
  { id: "laundry", name: "Laundry & Ironing", short: "Laundry", desc: "Wash, press and pick-up for everyday and wedding wear.", icon: Shirt, typical: "₨800 – 4,000" },
  { id: "tank", name: "Water Tank Cleaning", short: "Tank Cleaning", desc: "Underground and rooftop water tank cleaning and disinfection.", icon: Droplets, typical: "₨3,000 – 9,000" },
  { id: "handyman", name: "General Handyman", short: "Handyman", desc: "Small repairs, mounting, assembly and odd jobs.", icon: Settings2, typical: "₨800 – 5,000" },
];

export const catById = (id: string) => CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[0];

export const CITIES: Record<string, string[]> = {
  Islamabad: ["F-6", "F-7", "F-8", "F-10", "F-11", "G-9", "G-10", "G-11", "I-8", "DHA Phase 2", "Bahria Town", "E-11"],
  Rawalpindi: ["Bahria Town", "DHA Phase 1", "PWD", "Satellite Town", "Saddar", "Chaklala", "Adiala Road", "Westridge"],
};

export const BUDGET_RANGES = ["Under ₨1,000", "₨1,000 – 2,500", "₨2,500 – 5,000", "₨5,000 – 10,000", "₨10,000 – 25,000", "₨25,000+"];

export const SCHEDULES = [
  { id: "asap", label: "As soon as possible", sub: "Offers within minutes" },
  { id: "today", label: "Today", sub: "Within the day" },
  { id: "tomorrow", label: "Tomorrow", sub: "Plan ahead" },
  { id: "date", label: "Pick date & time", sub: "Scheduled booking" },
];
