# Unit economics

Prudentia is a free lead-gen tool for Meterline's paid cost-optimization offer.

## Customer value

| Assumption | Value |
| --- | ---: |
| Offer | 6-week LLM cost audit + implementation, then optimization retainer |
| Implementation fee | $10,000 one-time |
| Retainer | $3,000/month, 12-month minimum ($36,000 recurring ACV) |
| Year-1 contract value | $46,000 ($10,000 + $36,000) |
| Blended gross margin | 70% (delivery 22%, tooling/payments/support 8%) |
| Year-1 gross profit | $32,200 |
| Planning lifetime | 24 months paid: $10,000 + 2 × $36,000 = $82,000 revenue; **$57,400 gross profit** |

The retainer compounds only if recommended model, caching, and batch changes show up on the invoice.

## Funnel: report → paying customer

| Stage | Conversion | Note |
| --- | ---: | --- |
| Landing → completed report | 30% | At least one priced line and a deterministic report |
| Completed report → booked call | 8% | CTA on the report; trigger-timed traffic |
| Booked call → paying customer | 25% | Qualified: $5k+/month spend, budget owner, implementation window |
| **Report → paying customer** | **2.0%** | 8% × 25% |

For **32 gross customers in 18 months** (28 active after 4 churned): `32 ÷ 0.25 = 128 calls`; `128 ÷ 0.08 = 1,600 completed reports`. That averages ~89 reports/month (exiting ~115/month) and ~7 calls/month.

## CAC per channel (18 months, loaded time + cash)

| Channel (matches `GTM.md`) | Cost | Reports | Customers | CAC |
| --- | ---: | ---: | ---: | ---: |
| Warm network + targeted outbound | $12,000 | 200 | 4 | $3,000 |
| Build-in-public on X | $12,000 | 180 | 4 | $3,000 |
| Communities (Show HN, Reddit, Slacks) | $18,000 | 260 | 5 | $3,600 |
| Creator/newsletter pitches | $24,000 | 360 | 7 | $3,429 |
| Public teardown artifacts | $45,000 | 600 | 12 | $3,750 |
| **Blended** | **$111,000** | **1,600** | **32** | **$3,469** |

Costs are loaded founder/editorial time plus cash; the Meterline Bill Index sits inside the teardown/partner distribution line. Check: `$111,000 ÷ 32 = $3,469`; `1,600 × 2% = 32`. Retainer gross profit is `$3,000 × 70% = $2,100/month`, so payback is `$3,469 ÷ $2,100 = 1.7 months`. Year-1 gross profit ÷ CAC = `9.3×`; over 24 months, `16.5×`.

## What must be true for $1M ARR in 18 months

`28 active accounts × $3,000/month × 12 = $1,008,000 ARR`.

1. **Funnel holds:** 8% report→call and 25% call→close; at least 1,600 reports.
2. **Demand ramps:** ~25 reports/month in months 1–3, 60 in 4–6, 110 in 7–12, 115 in 13–18 (`75 + 180 + 660 + 690 = 1,605`).
3. **Sales capacity:** ~7 calls/month (128 total); by month 7 close 2 customers/month; 32 gross wins minus ≤4 churned leaves 28 active.
4. **Pricing holds:** year-one value ≥$46,000, recurring ACV ≥$36,000, sales cycle ≤45 days, no discounting below the 12-month minimum.
5. **Gross margin ≥70%:** reusable audit playbook, delivery ≤30% of contract value; at $1M ARR gross profit is ~$700k/year.
6. **CAC ≤$5,000 and payback <6 months:** the $111,000 budget is recovered by month 3–4 of each retainer.
7. **Retention:** ≤4 churned accounts; savings are verified on the first invoice so renewal is evidence-based.

If report→call falls below 4% or call→close below 15%, 1,600 reports produce only 10–12 customers (~$400k ARR). The plan requires trigger-timed traffic, a visible savings report, and a qualified sales conversation.
