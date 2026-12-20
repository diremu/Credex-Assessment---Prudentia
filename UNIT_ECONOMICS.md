# Unit economics

## Converted customer value

Prudentia is a free lead-gen tool for Meterline's paid optimization offer.

| Assumption | Value |
| --- | ---: |
| Offer | 6-week LLM cost audit + implementation (fixed fee) + optional optimization retainer |
| Implementation fee | $10,000 one-time |
| Retainer | $3,000/month, 12-month minimum ($36,000 recurring ACV) |
| Year-1 contract value | $46,000 ($10,000 + $36,000) |
| Blended gross margin | 70% (delivery/engineering 22%, tooling/payments/support 8%) |
| Year-1 gross profit per customer | $32,200 |
| Planning lifetime | 24 months paid: $10,000 + 2 × $36,000 = $82,000 revenue; **$57,400 gross profit** |

The retainer is where the value compounds: Meterline keeps a customer only if the recommended model, caching, and batch changes show up on the invoice.

## Funnel from report to paying customer

| Stage | Conversion | Notes |
| --- | ---: | --- |
| Landing visitor → completed report | 30% | completed = at least one priced workload line and a deterministic report |
| Completed report → booked call | 8% | CTA is on the report; trigger-timed traffic from pricing changes and bill spikes |
| Booked call → paying customer | 25% | qualified call: $5k+/month API spend, owner of budget, implementation window |
| **Report → paying customer** | **2.0%** | 0.08 × 0.25 |

To add **32 gross customers in 18 months** (28 still active after 4 churned):
`32 ÷ 0.25 = 128 calls` and `128 ÷ 0.08 = 1,600 completed reports`.
That is ~89 reports/month on average, exiting at ~115/month, and ~7 calls/month.

## CAC per GTM channel (18 months)

Costs include cash spend plus founder/team time at a loaded rate; no paid ads.

| Channel | 18-mo loaded cost | Reports | Customers | CAC |
| --- | ---: | ---: | ---: | ---: |
| Content/SEO and public teardowns | $54,000 | 760 | 15 | $3,600 |
| Communities, X, Show HN | $18,000 | 400 | 8 | $2,250 |
| Partner/VC/operator referrals | $27,000 | 240 | 5 | $5,400 |
| Warm network + targeted outbound | $12,000 | 200 | 4 | $3,000 |
| **Blended** | **$111,000** | **1,600** | **32** | **$3,469** |

Partner CAC is highest because it includes a 10% first-year referral fee (~$4,600 per customer). Content and community carry more time cost but produce most volume. Check: `$111,000 ÷ 32 = $3,468.75`; `1,600` reports × 2% = 32 customers.

**Payback and LTV:** monthly retainer gross profit is `$3,000 × 70% = $2,100`. CAC payback is `$3,469 ÷ $2,100 = 1.7 months` (before counting the implementation fee). Year-1 gross profit / CAC = `$32,200 ÷ $3,469 = 9.3×`; over the 24-month plan, `$57,400 ÷ $3,469 = 16.5×`.

## What must be true for $1M ARR in 18 months

`28 active accounts × $3,000/month × 12 = $1,008,000 ARR` at month 18.

All of the following must hold together:

1. **Funnel holds at scale:** 8% report→call and 25% call→close (2% report→customer), with at least 1,600 reports over 18 months.
2. **Demand ramps:** ~25 reports/month in months 1–3, 60 in months 4–6, 110 in months 7–12, and 115 in months 13–18 (`75 + 180 + 660 + 690 = 1,605`).
3. **Sales capacity:** ~128 calls over 18 months (~7/month). By month 7, close at least 2 customers/month; 32 gross wins minus at most 4 churned accounts leaves 28 active.
4. **Pricing holds:** year-one value ≥$46,000, recurring ACV ≥$36,000, sales cycle ≤45 days; no discounting below the 12-month minimum.
5. **Gross margin ≥70%:** the tool does the baseline/extraction work, the audit playbook is reused, and delivery stays ≤30% of contract value. At $1M ARR, gross profit is ~$700,000/year.
6. **CAC ≤$5,000 blended and payback <6 months:** the $111,000 acquisition budget is recovered by month 3–4 of each customer's retainer.
7. **Retention:** at most 4 churned accounts by month 18; savings are verified on the first invoice so renewal is evidence-based.

If report→call falls below 4% or call→close below 15%, the math breaks: 1,600 reports would produce fewer than 10–12 customers and only ~$400k ARR. The plan only works when trigger-timed traffic, a visible savings report, and a qualified sales conversation all line up.
