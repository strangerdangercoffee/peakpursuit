# Trip details: what every trek includes

> Source of truth for the facts we state about every trip. Confirmed by Raj, December 2026.
> If a fact changes, update it here first, then wherever it appears on the site
> (About page "What every trek includes", booking page, gear pages, trek catalogue).

| Topic | Policy |
|---|---|
| **Group size** | Group trips are up to **12 people**. Private treks are also available. |
| **Deposit** | **50%** of the trip price to book. The balance is paid in cash on arrival in Kathmandu. |
| **Meals** | **3 meals a day** on the trek, plus **3 cups of tea or coffee** a day (non-alcoholic). Other drinks are extra. |
| **Drinking water** | Included on the trek, **except at Gorak Shep** (Everest Base Camp route), where guests buy their own. |
| **Gear included at no charge** | Heavy-weight down jacket, sleeping bag, duffel bag, trekking poles, microspikes. |

## Where these appear on the site

- `app/(site)/about/page.tsx`: "What every trek includes" cards (all five).
- `lib/pricing.ts`: `DEPOSIT_RATE = 0.5`, `MAX_GROUP_SIZE = 12`.
- Homepage "Small Group Focus" card and the booking page group-size step (12).

## Not yet matching (to fix)

- Booking page, `/gear` and `/prepare` still list the duffel, sleeping bag, down jacket and
  trekking poles as paid rentals. Microspikes aren't listed anywhere.
- The trek catalogue's `included` lists (`data/treks/*.ts`) don't mention meals, water or the
  included gear, and list "Personal gear" under excluded.
