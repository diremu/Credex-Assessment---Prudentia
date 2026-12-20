# Metrics

## North Star: qualified reports delivered

A **qualified report** is a completed deterministic report with at least one priced workload line and at least **$500/month in modeled savings**. It is the smallest unit of value Prudentia delivers: the user has described a real workload, seen an auditable number, and has something worth acting on or forwarding.

It is the right North Star because it predicts revenue without pretending the tool is a daily habit: a report with material savings leads to a share or a call; a $0 report does not. It is measurable without storing prompts or user data — only computed totals and line counts.

## Three input metrics

1. **Report completion rate** — report starts → completed priced report. Covers extraction success, review drop-off, and time to a deterministic answer. Guardrail: extraction success ≥98%.
2. **Share/forward rate** — share links copied or opened per completed report. Prudentia is used a few times a year, so the report has to travel to the budget owner. Target: ≥20% of completed reports shared.
3. **Report → call rate** — booked calls (or lead form submissions) per completed report. Target: ≥8%. This is where user value becomes pipeline.

Guards: median savings per qualified report (target >$500), unpriced-line rate, report latency, extraction error rate.

## Instrument first

Before driving traffic, log these events (no prompt text, no raw descriptions; hash or truncate identifiers):

- `report_started` (source page, has description/manual mode)
- `extraction_succeeded` / `extraction_failed` (error code, latency)
- `line_edited` (field name only, not value)
- `report_completed` (line count, priced/unpriced count, savings bucket, provider count, top lever)
- `share_link_created` and `shared_report_viewed` (referrer, no workload payload)
- `call_cta_clicked` and `call_booked` (report savings bucket, source)
- `return_report_created` (days since first report)

Use an analytics tool with a strict field allowlist. Report totals can be emitted server-side from `/api/report`; share and call actions are client events.

## The number that changes direction

**Report → call rate.** If the 60-day rolling rate is below **3% after 200 qualified reports** (or below 2% overall), stop pushing acquisition and fix the offer: the report CTA, the price/scope of the offer, or the target trigger moment. Traffic cannot fix a report that people read but do not act on. Secondary kill signal: if >40% of completed reports show under $200/month savings, the positioning or targeting is wrong, not the button copy.

## Fit for an occasional lead-gen tool

Prudentia is not a DAU product. A team needs it when an invoice spikes, a pricing page changes, a model launches, or a board review approaches — a few times a year per company. Do not optimize daily active users, streaks, or sessions per user. Measure **cohort trigger usage**: of reports created in a quarter, how many produced a call, proposal, or closed customer within 90 days; how many companies return at the next pricing change; and how many shared reports a second stakeholder opens. Success is a high-intent, low-frequency tool that creates sales conversations, not a daily dashboard.
