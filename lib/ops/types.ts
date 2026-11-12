// Shapes shared by the admin API and the admin portal (types only — safe for client code).

export type StaffRole = "guide" | "porter";
export type Position = "lead" | "guide" | "porter";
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
