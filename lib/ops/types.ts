// Shapes shared by the admin API and the admin portal (types only — safe for client code).

export type StaffRole = "guide";
export type Position = "lead" | "guide";
/** Who found the client: us (20% commission) or the Nepali partner (10%). */
export type ClientSource = "ours" | "partner";
export type Response = "pending" | "accepted" | "declined";
export type DepartureStatus = "scheduled" | "cancelled";
export type DepositStatus = "paid" | "processing" | "failed";
export type MessageStatus = "queued" | "sent" | "delivered" | "read" | "failed" | "simulated" | "skipped" | "received";

export interface Staff {
  id: number;
  name: string;
  role: StaffRole;
  /** Digits only, with country code (e.g. 9779812345678). */
  phone: string;
  whatsappOptIn: boolean;
  notes: string;
  active: boolean;
  /** Upcoming, non-cancelled treks this person is on. */
  upcoming: { departureId: number; trekTitle: string; startDate: string; endDate: string }[];
}

export interface TeamMember {
  assignmentId: number;
  staffId: number;
  name: string;
  role: StaffRole;
  phone: string;
  position: Position;
  response: Response;
  responseAt: string | null;
}

export interface Departure {
  id: number;
  trekId: string;
  trekTitle: string;
  startDate: string;
  endDate: string;
  clientName: string;
  groupSize: number;
  meeting: string;
  teamNotes: string;
  internalNotes: string;
  contactEmail: string;
  contactPhone: string;
  status: DepartureStatus;
  source: "admin" | "booking";
  clientSource: ClientSource;
  /** Partner referral code the client booked with, if any. */
  referralCode: string | null;
  /** Total trip price in USD as agreed; null until entered. */
  tripPriceUsd: number | null;
  commission: Commission;
  depositStatus: DepositStatus | null;
  createdAt: string;
  updatedAt: string;
  team: TeamMember[];
}

/** Another trek that overlaps the dates of the one being staffed. */
export interface Busy {
  staffId: number;
  departureId: number;
  trekTitle: string;
  startDate: string;
  endDate: string;
}

export interface MessageRow {
  id: number;
  direction: "out" | "in";
  staffId: number | null;
  staffName: string | null;
  departureId: number | null;
  trekTitle: string | null;
  startDate: string | null;
  kind: string;
  template: string | null;
  body: string;
  bodyEn: string | null;
  phone: string | null;
  status: MessageStatus;
  error: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface DeliveryReport {
  sent: number;
  simulated: number;
  failed: number;
  skipped: number;
}

export interface CatalogueTrek {
  id: string;
  title: string;
  region: string;
  days: number;
}

export interface Commission {
  /** 0.2 for clients we find, 0.1 for clients the partner brings. */
  rate: number;
  /** USD base the commission is calculated on, or null if there is no price to work from. */
  base: number | null;
  /** True when the base is the published price × group size rather than an entered price. */
  estimated: boolean;
  amount: number | null;
}

export type PayoutState = "upcoming" | "needs_price" | "due" | "approved" | "sent" | "cancelled";

/**
 * What we settle with the Nepali partner for one booking. The client's online deposit is held
 * by us and the partner collects the balance on arrival, so:
 *   net = deposit collected − our commission on the whole trip price.
 * Positive: we owe the partner that much. Negative: the partner owes us.
 */
export interface Payout {
  departureId: number;
  trekTitle: string;
  clientName: string;
  groupSize: number;
  startDate: string;
  clientSource: ClientSource;
  referralCode: string | null;
  depositCents: number;
  commissionRate: number;
  /** Null until there's a trip price (entered, or the catalogue price) to work from. */
  commissionCents: number | null;
  netCents: number | null;
  state: PayoutState;
  reference: string;
  approvedAt: string | null;
  sentAt: string | null;
}

export interface PayoutTotals {
  /** Ready to approve and wire (positive nets only). */
  dueCents: number;
  /** Approved, waiting to be wired. */
  approvedCents: number;
  /** Partner owes us on bookings that are due or approved. */
  owedToUsCents: number;
}
