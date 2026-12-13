export type Role = "customer" | "provider" | "admin";

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  password: string;
  city: string;
  role: Role;
  proId?: string;
}

export type Availability = "Available now" | "Available today" | "Booked this week";

export interface Pro {
  id: string;
  name: string;
  business: string;
  category: string;
  gender: "m" | "f";
  bio: string;
  experience: number;
  areas: string[];
  city: string;
  skills: string[];
  rating: number;
  jobs: number;
  reviewCount: number;
  verified: boolean;
  availability: Availability;
  portfolio: number;
}

export type RequestStatus =
  | "published"
  | "receiving_offers"
  | "accepted"
  | "on_the_way"
  | "in_progress"
  | "completed"
  | "cancelled";

export interface ServiceRequest {
  id: string;
  customerId: string;
  customerName: string;
  category: string;
  title: string;
  description: string;
  extra?: string;
  city: string;
  area: string;
  address: string;
  when: string;
  date?: string;
  budget: number | null;
  budgetMode: "amount" | "range" | "open";
  budgetRange?: string;
  photos: number;
  status: RequestStatus;
  acceptedOfferId?: string;
  createdAt: number;
}

export type OfferStatus = "pending" | "accepted" | "rejected" | "withdrawn";

export interface Offer {
  id: string;
  requestId: string;
  proId: string;
  price: number;
  arrivalMin: number;
  completionHrs: number;
  message: string;
  status: OfferStatus;
  createdAt: number;
}

export type BookingStatus = "confirmed" | "on_the_way" | "in_progress" | "completed" | "cancelled";

export interface Booking {
  id: string;
  requestId: string;
  offerId: string;
  customerId: string;
  proId: string;
  price: number;
  status: BookingStatus;
  createdAt: number;
}

export interface Review {
  id: string;
  proId: string;
  author: string;
  rating: number;
  text: string;
  date: string;
  bookingId?: string;
}

export interface Notification {
  id: string;
  userId: string;
  type: "offer" | "accepted" | "confirmed" | "completed" | "cancelled" | "info";
  text: string;
  href?: string;
  read: boolean;
  createdAt: number;
}

export interface Application {
  id: string;
  name: string;
  category: string;
  city: string;
  submitted: string;
  status: "pending" | "approved" | "rejected";
}

export interface Complaint {
  id: string;
  against: string;
  by: string;
  reason: string;
  date: string;
  status: "open" | "resolved";
}

export interface DB {
  users: User[];
  pros: Pro[];
  requests: ServiceRequest[];
  offers: Offer[];
  bookings: Booking[];
  reviews: Review[];
  notifications: Notification[];
  applications: Application[];
  complaints: Complaint[];
  sessionUserId: string | null;
}
