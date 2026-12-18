# TinyPal Paywall — Business, Technical & Billing Architecture

## 1. Business Model & ARPU Rationale

The paywall is structured to **grow Average Revenue Per User (ARPU) from existing traffic without increasing Customer Acquisition Cost (CAC)**:

| Plan / Add-on | 1 Child | 2 Children (+20%) | 3 Children (+40%) | 4 Children (+60%) | Billing |
| --- | --- | --- | --- | --- | --- |
| **Core** (Unlimited goals, 1 parent login*) | `$9.99/mo` | `$11.99/mo` | `$13.99/mo` | `$15.99/mo` | Monthly recurring |
| **Family Plus** (Goals + Reading Partner + Bedtime Partner + 2nd Caregiver) | `$19.99/mo` | `$23.99/mo` | `$27.99/mo` | `$31.99/mo` | Monthly recurring |
| **1:1 Specialist Consultation** (Live 30-min video\*\*) | `$49` (`$39` Family Plus member rate) | — | — | — | One-time purchase (human service) |

*Note: All dollar amounts above are illustrative proposed mockup pricing, not TinyPal's existing prices; final pricing depends on TinyPal's AI compute and specialist unit economics.*  
*\*Packaging assumption: The **1 parent / caregiver login** limit on Core is our proposed packaging assumption to make **2nd Caregiver access** a clear Family Plus differentiator—TinyPal's original brief did not specify this restriction.*
*\*\*Session format assumption: The **30-minute** duration for specialist consultations is an illustrative assumption, not specified in the brief.*

### Why this packaging works
1. **Low-marginal-cost features drive the upgrade:** Reading Partner, Bedtime Partner, and 2nd Caregiver access are software/AI features that build daily habit and household lock-in, justifying a ~2x tier jump from Core to Family Plus.
2. **Proportional multi-child scaling (+20% of selected tier):** Because Family Plus delivers per-child AI reading and bedtime personalization, scaling `+20%` of the *selected tier* (`+$4/child` on Family Plus vs `+$2/child` on Core) aligns revenue with per-child compute cost.
3. **Margin protection on human labor:** 1:1 child development specialist consultations carry real per-session labor cost. Keeping them as a separate one-time purchase prevents heavy users from eroding subscription margins, while offering a `$10` member discount (`$39` vs `$49`) rewards Family Plus subscribers.
4. **Monthly-only for v1 simplicity:** Keeping the initial paywall monthly-only reduces cognitive load and SKU count. Annual plans (e.g., 20% discount) are recommended as a fast-follow pricing experiment.

---

## 2. How We Built It (Prototype vs. Production)

### Interactive Prototype (Zero-Cost / Local)
- **Stack:** Vite + React + TypeScript + Tailwind CSS + `lucide-react`.
- **Tinu Voice Helper (Prototype Scope & Limitations):** Uses browser-native `SpeechRecognition` and `speechSynthesis` APIs paired with a deterministic local keyword/pattern matcher (`src/utils/tinuVoice.ts`) that extracts child count, bedtime/reading needs, caregiver sharing, and specialist intent—updating the paywall state in real time. Because it is a deterministic rule-based matcher rather than an LLM, complex or ambiguous conversational phrasing may fall back to defaults; 1-tap sample prompt chips provide a reliable preview fallback.
- **Non-blocking UX:** Pricing, selected child count, monthly cadence, and the sticky Subscribe CTA remain visible and usable without interacting with Tinu or granting microphone access.

### Production Implementation Plan
- **Entitlement & Billing Layer:** Cross-platform receipt validation (e.g., RevenueCat or a lightweight backend webhook service) syncing App Store Server Notifications v2 and Google Play Real-Time Developer Notifications (RTDN) to a `family_entitlements` table (`tier`, `max_children`, `caregiver_seats`).
- **Tinu Voice Pipeline:** Stream audio via WebRTC/WebSocket to a low-latency ASR + small intent/tool-calling model that returns structured UI state (`{ tier, childCount, highlightSpecialist }`) alongside a concise spoken response.

---

## 3. iOS & Android Billing Rules & Product Structure

### Subscription SKUs (Core & Family Plus × 1–4 Children)
Native mobile stores do not support arbitrary dynamic formulas (`base * (1 + 0.2 * n)`) at checkout. All prices must map to pre-configured store products:
- **Cross-Platform 8-SKU Model (Proposed Implementation Choice):** As one clean cross-platform option, we propose 8 predefined monthly subscription products/SKUs across both stores (`tinypal_core_1child_monthly` .. `tinypal_core_4kids_monthly` and `tinypal_plus_1child_monthly` .. `tinypal_plus_4kids_monthly`) so entitlement logic stays identical on iOS and Android. This 8-SKU structure is an implementation choice—not universally mandatory—and remains subject to store configuration and current policy.
- **Apple App Store (StoreKit 2):** Place all 8 SKUs inside **one Subscription Group** (`tinypal_family_plans`), enabling native StoreKit upgrade/downgrade proration when parents add a child or upgrade to Family Plus.
- **Google Play Billing:** Android can use configured subscription products and base plans for the 8 child-count combinations. Note that Google Play subscription add-ons combine distinct subscription products rather than acting as a multi-quantity multiplier on a single extra-child SKU (multi-quantity purchases apply to one-time consumable products, not recurring subscription add-ons).

### 1:1 Specialist Consultation Exception
- **Human Service vs. Digital Subscription:** Live 1:1 specialist consultations are a human-delivered service, clearly separated in the UI from recurring digital AI subscriptions.
- **Apple App Store Guideline 3.1.3(d) & Google Play 1:1 Service Exceptions:** Live, real-time **1:1** human consultations between two individuals *may qualify* for external payment (e.g., Stripe) rather than store IAP, subject to store policy, regional rules, service format, participant count (strictly 1:1, not group sessions), and recording/replay conditions (pre-recorded or replayable digital content can trigger IAP requirements). Alternatively, it can be sold as a one-time IAP consumable if unified in-app checkout is preferred.

*Compliance caveat: Both Apple App Store Review Guidelines and Google Play Payments policies evolve regularly. Final SKU structure and external-checkout eligibility for consultations must be verified against current official Apple and Google documentation prior to app submission.*

---

## 4. Child Privacy & Voice Data Handling

Because TinyPal is a product for parents and children, voice features require strict privacy boundaries:
- **Explicit Parent Permission:** Microphone access is never triggered automatically; it only starts when a parent explicitly taps **Talk** and grants browser/OS microphone permission.
- **No App-Side Audio Recording or Retention:** This prototype does not record, store, or transmit raw microphone audio to any TinyPal backend.
- **Browser / Vendor Speech Processing:** Web-browser `SpeechRecognition` implementations may route audio through browser or OS vendor speech services; therefore, we do not claim that voice processing is entirely local or never stored by the browser/OS vendor.
- **No Child Voice Required on Paywall:** Children never need to speak to Tinu on the paywall. Sample prompts and direct subscription remain fully usable without microphone access.
- **Production Privacy Review:** Before shipping voice features in production—especially any kid-facing Reading or Bedtime voice interactions—TinyPal must undergo formal **COPPA** and applicable children's privacy compliance review (verifiable parental consent, data minimization, and vendor DPAs).
