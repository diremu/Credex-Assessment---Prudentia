# Metrics

## North Star: qualified reports delivered

A **qualified report** is a completed deterministic report with at least one priced workload line and **≥$500/month in modeled savings** — the smallest unit of value: an auditable number worth acting on or forwarding. It predicts revenue without pretending the tool is a daily habit: material savings lead to a share or call; a $0 report does not. It is measurable without storing prompts or user data.

## Three input metrics

1. **Report completion rate** — report starts → completed priced report. Covers extraction success and review drop-off. Guardrail: extraction success ≥98%.
2. **Share/forward rate** — share links copied or opened per completed report. Prudentia is used a few times a year, so the report must travel to the budget owner. Target: ≥20%.
3. **Report → call rate** — booked calls or lead forms per completed report. Target: ≥8%; this is where value becomes pipeline.

Guardrails: median savings per qualified report (> $500), unpriced-line rate, report latency, extraction error rate.

## Instrument first

Log events with a strict field allowlist (no prompt text; hash or truncate identifiers):

- `report_started` (source page, description/manual mode)
- `extraction_succeeded` / `extraction_failed` (error code, latency)
- `line_edited` (field name only)
- `report_completed` (line count, priced/unpriced count, savings bucket, provider count, top lever)
- `share_link_created`, `shared_report_viewed` (referrer; no payload)
- `call_cta_clicked`, `call_booked` (savings bucket, source)
- `return_report_created` (days since first report)

Report totals can be emitted server-side from `/api/report`; share and call actions are client events.

## The number that changes direction

**Report → call rate.** If the 60-day rolling rate falls below **3% after 200 qualified reports** (or below 2% overall), stop acquisition and fix the offer: the report CTA, scope/price, or trigger moment. Traffic cannot fix a report people read but do not act on. Secondary signal: if >40% of completed reports show under $200/month savings, targeting or positioning is wrong.

## Fit for an occasional lead-gen tool

Prudentia is not a DAU product. A team needs it when an invoice spikes, prices change, a model launches, or a board review approaches — a few times a year. Do not optimize daily active users, streaks, or sessions per user. Measure **cohort trigger usage**: of reports created in a quarter, how many produced a call, proposal, or closed customer within 90 days; how many companies return at the next pricing change; and how many shared reports a second stakeholder opens.
