# Skillora rebuild plan

## Outcome
Replace the EduHope education-support experience with Skillora: a premium marketplace where customers discover, book, and manage trusted local services, and professionals can offer their skills.

## Phase 1 — Brand and usable marketplace interface
- Replace Skillora’s visual identity, typography, navigation, page copy, metadata, and app icon/manifest.
- Build a responsive public home page with location-aware service search, categories, featured professionals, trust signals, and clear customer/professional entry points.
- Add a customer workspace, professional workspace, and administrator entry view with loading, empty, and error states.
- Retire all EduHope-facing public navigation and copy.

## Phase 2 — Account and data foundation
- Create the secure data structure for accounts, roles, provider profiles, categories, services, addresses, availability, bookings, payments, reviews, messages, notifications, reports, payouts, commissions, and audit activity.
- Enforce private access for every sensitive record and support accounts that act as both customer and provider.

## Later phases
- Add verified professional onboarding and private document handling.
- Add real service discovery, availability, bookings, and conversations.
- Connect an approved payment provider for server-verified payments, refunds, commissions, and payouts.
- Complete the administrator verification and safety workflows, then run security and end-to-end checks.

## Technical approach
- Keep the web app installable without adding offline caching until offline use is specifically requested.
- Preserve the existing backend data safely but stop exposing the retired education-support flows.
- Use secure server-side actions for private data and payment verification; no payment secrets or private documents will reach browsers.
