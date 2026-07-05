# Wealth Engine v1.0

## Question
"What is the user's true financial state right now?"

## Sub-Engines

| Engine | Question |
|--------|----------|
| Asset | Register & value assets |
| Liability | Track debts |
| Net Worth | Assets − Liabilities |
| Allocation | Where is wealth concentrated? |
| Growth | Day/week/month/year change |
| Goals | Progress & projections |
| Health Score | 5 factors × 20 points |

## Orchestrator
`calculateWealthState(input)` → single `WealthState` object feeding all UI cards.

## Insight Engine
Max 3 insights, ranked by priority. Feeds the daily summary card.

## Principle
Summary first, details on demand (Bottom Sheets).
