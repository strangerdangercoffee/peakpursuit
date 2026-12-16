// Shared pricing rules for online checkout. Used by the booking page (to show
// totals) and by /api/checkout (to decide what is actually charged), so the two
// can never disagree. All money is handled in integer cents.

/**
 * Share of the trip price collected online as a deposit. The rest is paid in
 * cash at the Kathmandu office on arrival.
 */
export const DEPOSIT_RATE = 0.5;

/**
 * Discount on the online deposit when the client pays by US bank account (ACH)
 * instead of card. Sized to roughly offset the card processing fee.
 */
export const BANK_DISCOUNT_RATE = 0.03;

export const PRIVATE_GUIDE_PER_PERSON = 200;
export const MIN_GROUP_SIZE = 1;
export const MAX_GROUP_SIZE = 12;

export type PayMethod = "card" | "bank";

export const isPayMethod = (v: unknown): v is PayMethod => v === "card" || v === "bank";

export interface QuoteInput {
  /** Whole-dollar price per person from the trek catalogue. */
  pricePerPerson: number;
  groupSize: number;
  privateGuide: boolean;
  method: PayMethod;
  /** Whole-dollar cost per person of the chosen upgrades (see data/addons.ts). */
  addonsPerPerson?: number;
}

export interface Quote {
  /** Whole trip price. */
  totalCents: number;
  /** Deposit at the list (card) price. */
  depositListCents: number;
  /** What is charged online for the chosen payment method. */
  depositDueCents: number;
  /** How much less the deposit costs by bank than by card. */
  bankSavingsCents: number;
  /** Remainder of the trip price, paid in cash on arrival. */
  balanceCents: number;
}

export function quote({ pricePerPerson, groupSize, privateGuide, method, addonsPerPerson = 0 }: QuoteInput): Quote {
  const perPersonCents = Math.round((pricePerPerson + (privateGuide ? PRIVATE_GUIDE_PER_PERSON : 0) + addonsPerPerson) * 100);
  const totalCents = perPersonCents * groupSize;
  const depositListCents = Math.round(totalCents * DEPOSIT_RATE);
  const depositBankCents = Math.round(depositListCents * (1 - BANK_DISCOUNT_RATE));
  return {
    totalCents,
    depositListCents,
    depositDueCents: method === "bank" ? depositBankCents : depositListCents,
    bankSavingsCents: depositListCents - depositBankCents,
    balanceCents: totalCents - depositListCents,
  };
}

/** "$3,600" for whole dollars, "$3,492.50" otherwise. */
export function formatUsd(cents: number): string {
  const whole = cents % 100 === 0;
  return (cents / 100).toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: whole ? 0 : 2,
    maximumFractionDigits: 2,
  });
}
