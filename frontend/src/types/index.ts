export type Category = "wedding" | "birthday" | "event" | "anniversary" | "invitation";
export type Layout = "classic" | "minimal" | "traditional" | "floral" | "party" | "modern" | "luxury" | "polaroid";
export type Rsvp = "attending" | "busy" | "maybe";

export interface Template {
  id: number;
  slug: string;
  name: string;
  category: Category;
  style_tags: string[];
  badge: "hot" | "new" | null;
  layout: Layout;
  config: { palette?: Palette; font?: string };
  highlights: string[];
  description: string;
  preview_image: string;
  is_active: boolean;
  sort_order: number;
}

export interface Palette {
  primary?: string;
  bg?: string;
  text?: string;
}

export interface Person {
  name: string;
  role: string;
  father: string;
  mother: string;
  address: string;
}

export interface ScheduleItem {
  time: string;
  label: string;
}

export interface GiftAccount {
  owner_label: string;
  bank_name: string;
  bank_bin: string;
  account_no: string;
  account_name: string;
}

export interface CardContent {
  host_names: string;
  subtitle: string;
  message: string;
  event_datetime: string | null;
  lunar_date: string;
  ceremony_datetime: string | null;
  ceremony_place: string;
  venue: string;
  address: string;
  maps_url: string | null;
  cover_image: string;
  images: string[];
  host_a: Person;
  host_b: Person;
  schedule: ScheduleItem[];
  dress_code: string;
  gifts: GiftAccount[];
  closing: string;
}

export interface Card {
  id: number;
  slug: string;
  title: string;
  template_id: number;
  content: CardContent;
  palette: Palette;
  font: string;
  status: "trial" | "active" | "expired";
  is_public: boolean;
  trial_expires_at: string | null;
  activated_at: string | null;
  view_count: number;
  created_at: string;
  template: Template;
}

export interface PublicCard {
  slug: string;
  title: string;
  content: CardContent;
  palette: Palette;
  font: string;
  template: Template;
}

export interface GuestbookEntry {
  id: number;
  guest_name: string;
  message: string;
  rsvp: Rsvp;
  is_hidden: boolean;
  created_at: string;
}

export interface User {
  id: number;
  email: string;
  full_name: string;
  role: "user" | "admin";
}

export interface Payment {
  id: number;
  card_id: number;
  amount: number;
  transfer_code: string;
  status: "pending" | "submitted" | "confirmed" | "rejected";
  created_at: string;
  confirmed_at: string | null;
}

export interface PaymentInstructions {
  payment: Payment;
  qr_url: string;
  bank_account_no: string;
  bank_account_name: string;
  bank_bin: string;
  transfer_content: string;
}

export interface AdminStats {
  total_cards: number;
  total_users: number;
  total_entries: number;
  active_templates: number;
  rsvp_attending: number;
  rsvp_busy: number;
  rsvp_maybe: number;
  attending_rate: number;
  pending_payments: number;
  revenue_vnd: number;
}
