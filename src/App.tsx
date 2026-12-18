import { useRef, useState } from 'react';
import {
  Check,
  Minus,
  Sparkles,
  Users,
  CalendarClock,
  ArrowRight,
  Info,
} from 'lucide-react';
import {
  type ChildCount,
  PLAN_TIERS,
  SPECIALIST_ADDON,
  type TierId,
  formatPrice,
} from './data/pricing';
import { TinuHelper } from './components/TinuHelper';
import { CheckoutModal, type CheckoutTarget } from './components/CheckoutModal';

const CHILD_OPTIONS: ChildCount[] = [1, 2, 3, 4];
const TIER_OPTIONS: TierId[] = ['family_plus', 'core'];

export function App() {
  const [selectedTier, setSelectedTier] = useState<TierId>('family_plus');
  const [childCount, setChildCount] = useState<ChildCount>(2);
  const [activeSubscriptionTier, setActiveSubscriptionTier] = useState<TierId | null>(null);
  const [highlightSpecialist, setHighlightSpecialist] = useState(false);
  const [checkoutTarget, setCheckoutTarget] = useState<CheckoutTarget | null>(null);
  const childRadioRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const tierRadioRefs = useRef<Array<HTMLDivElement | null>>([]);

  const activeTier = PLAN_TIERS[selectedTier];
  const activePrice = activeTier.pricesByChildCount[childCount];
  const isActiveFamilyPlusMember = activeSubscriptionTier === 'family_plus';
  const specialistPrice = isActiveFamilyPlusMember
    ? SPECIALIST_ADDON.memberPrice
    : SPECIALIST_ADDON.standardPrice;

  const handleChildKeyDown = (e: React.KeyboardEvent, idx: number) => {
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      nextIdx = (idx + 1) % CHILD_OPTIONS.length;
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      nextIdx = (idx - 1 + CHILD_OPTIONS.length) % CHILD_OPTIONS.length;
    }
    if (nextIdx !== null) {
      e.preventDefault();
      setChildCount(CHILD_OPTIONS[nextIdx]);
      childRadioRefs.current[nextIdx]?.focus();
    }
  };

  const handleTierKeyDown = (e: React.KeyboardEvent, idx: number) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setSelectedTier(TIER_OPTIONS[idx]);
      return;
    }
    let nextIdx: number | null = null;
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
      nextIdx = (idx + 1) % TIER_OPTIONS.length;
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
      nextIdx = (idx - 1 + TIER_OPTIONS.length) % TIER_OPTIONS.length;
    }
    if (nextIdx !== null) {
      e.preventDefault();
      setSelectedTier(TIER_OPTIONS[nextIdx]);
      tierRadioRefs.current[nextIdx]?.focus();
    }
  };

  const handleTinuRecommendation = (
    tier: TierId,
    children: ChildCount,
    specialist: boolean
  ) => {
    setSelectedTier(tier);
    setChildCount(children);
    setHighlightSpecialist(specialist);
  };

  return (
    <div className="min-h-screen bg-slate-100 py-0 sm:py-8 px-0 sm:px-4 flex flex-col items-center justify-start">
      {/* Subtle desktop-only label so reviewers on laptops see this as an intentional mobile app screen */}
      <div className="hidden sm:flex items-center gap-2 mb-3 rounded-full bg-white/90 px-3.5 py-1 text-xs font-semibold text-slate-600 shadow-2xs border border-slate-200/80">
        <span className="h-2 w-2 rounded-full bg-indigo-500" />
        <span>Mobile App Preview (430px)</span>
      </div>

      {/* Mobile-first paywall container (full-width on mobile, realistic scrollable phone frame on desktop) */}
      <main className="relative w-full max-w-md bg-white sm:rounded-[2.5rem] sm:border-[6px] sm:border-slate-900/90 sm:shadow-2xl sm:overflow-hidden flex flex-col min-h-screen sm:min-h-0 sm:h-[820px] sm:max-h-[86vh]">
        {/* Top Content Scrollable Area */}
        <div className="p-5 pb-6 space-y-5 flex-1 sm:overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {/* 1. TinyPal branding & headline */}
          <header className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-600 text-white font-bold text-sm">
                  TP
                </div>
                <span className="text-base font-bold tracking-tight text-slate-900">
                  TinyPal
                </span>
              </div>
              {/* 2. Monthly pricing clarity badge */}
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                Monthly · Cancel anytime
              </span>
            </div>

            <h1 className="text-2xl font-extrabold tracking-tight text-slate-950 leading-snug">
              Grow together, every day.
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              Choose the plan that fits your family. Add extra children at{' '}
              <span className="font-semibold text-slate-900">+20% per child</span>.
            </p>
          </header>

          {/* 3. Child-count selector */}
          <section
            aria-label="Number of children"
            className="rounded-2xl border border-slate-200 bg-slate-50/80 p-3.5"
          >
            <div className="flex items-center justify-between mb-2.5">
              <div className="flex items-center gap-1.5">
                <Users className="h-4 w-4 text-indigo-600" />
                <span className="text-xs font-bold uppercase tracking-wide text-slate-700">
                  Children in your plan
                </span>
              </div>
              <span className="text-xs font-semibold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-full">
                {childCount === 1
                  ? 'Base price'
                  : `+${(childCount - 1) * 20}% total (+20% / extra child)`}
              </span>
            </div>

            <div className="grid grid-cols-4 gap-2" role="radiogroup" aria-label="Child count">
              {CHILD_OPTIONS.map((count, idx) => {
                const isSelected = childCount === count;
                return (
                  <button
                    key={count}
                    ref={(el) => {
                      childRadioRefs.current[idx] = el;
                    }}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    tabIndex={isSelected ? 0 : -1}
                    onClick={() => setChildCount(count)}
                    onKeyDown={(e) => handleChildKeyDown(e, idx)}
                    className={`rounded-xl py-2.5 text-center transition border focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 ${
                      isSelected
                        ? 'border-indigo-600 bg-indigo-600 text-white shadow-xs'
                        : 'border-slate-200 bg-white text-slate-800 hover:border-indigo-300'
                    }`}
                  >
                    <div className="text-base font-bold leading-none">{count}</div>
                    <div
                      className={`mt-1 text-[11px] font-medium ${
                        isSelected ? 'text-indigo-100' : 'text-slate-500'
                      }`}
                    >
                      {count === 1 ? 'child' : 'children'}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 4. Stacked Core and Family Plus cards */}
          <section aria-label="Subscription plans">
            <div role="radiogroup" aria-label="Choose a subscription plan" className="space-y-3">
              {TIER_OPTIONS.map((tierId, idx) => {
                const tier = PLAN_TIERS[tierId];
                const isSelected = selectedTier === tierId;
                const price = tier.pricesByChildCount[childCount];
                const isPlus = tierId === 'family_plus';

                return (
                  <div
                    key={tier.id}
                    ref={(el) => {
                      tierRadioRefs.current[idx] = el;
                    }}
                    role="radio"
                    aria-checked={isSelected}
                    tabIndex={isSelected ? 0 : -1}
                    onClick={() => setSelectedTier(tier.id)}
                    onKeyDown={(e) => handleTierKeyDown(e, idx)}
                    className={`w-full cursor-pointer text-left rounded-2xl p-4 transition border-2 relative focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 ${
                      isSelected
                        ? 'border-indigo-600 bg-indigo-50/40 shadow-sm'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <h2 className="text-lg font-bold text-slate-950">{tier.name}</h2>
                          {tier.badge && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-indigo-600 px-2.5 py-0.5 text-[11px] font-bold text-white">
                              <Sparkles className="h-3 w-3" />
                              {tier.badge}
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-xs text-slate-600">{tier.tagline}</p>
                      </div>

                      <div className="text-right shrink-0">
                        <div className="text-xl font-extrabold text-slate-950 leading-none">
                          {formatPrice(price)}
                          <span className="text-xs font-semibold text-slate-500">/mo</span>
                        </div>
                        <div className="mt-1 text-[11px] font-medium text-slate-500">
                          for {childCount} {childCount === 1 ? 'child' : 'children'}
                        </div>
                      </div>
                    </div>

                    {/* Feature checklist */}
                    <ul className="mt-3.5 space-y-2 border-t border-slate-200/80 pt-3">
                      {tier.features.map((feat) => (
                        <li
                          key={feat.label}
                          className={`flex items-start gap-2 text-xs ${
                            feat.included ? 'text-slate-800' : 'text-slate-400'
                          }`}
                        >
                          {feat.included ? (
                            <Check
                              className={`h-4 w-4 shrink-0 mt-0.5 ${
                                isPlus ? 'text-indigo-600' : 'text-emerald-600'
                              }`}
                            />
                          ) : (
                            <Minus className="h-4 w-4 shrink-0 mt-0.5 text-slate-300" />
                          )}
                          <span>
                            <span className={feat.included ? 'font-medium' : ''}>
                              {feat.label}
                            </span>
                            {feat.detail && feat.included && (
                              <span className="text-slate-500"> — {feat.detail}</span>
                            )}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </section>

          {/* 5. Tinu voice helper */}
          <TinuHelper onApplyRecommendation={handleTinuRecommendation} />

          {/* 7. Separate specialist consultation card (clearly one-time, not a subscription) */}
          <section
            aria-label="One-time specialist consultation"
            className={`rounded-2xl border p-4 transition ${
              highlightSpecialist
                ? 'border-amber-400 bg-amber-50/70 ring-2 ring-amber-200'
                : 'border-slate-200 bg-slate-50'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-900">
                  <CalendarClock className="h-3 w-3" />
                  {SPECIALIST_ADDON.billingType}
                </span>
                <h3 className="text-sm font-bold text-slate-900">
                  {SPECIALIST_ADDON.title}
                </h3>
                <p className="text-xs text-slate-600">{SPECIALIST_ADDON.subtitle}</p>
              </div>

              <div className="text-right shrink-0">
                <div className="text-lg font-extrabold text-slate-950">
                  {formatPrice(specialistPrice)}
                </div>
                <div className="text-[11px] font-semibold text-emerald-700">
                  {isActiveFamilyPlusMember
                    ? `Active Family Plus rate (reg. $${SPECIALIST_ADDON.standardPrice})`
                    : `$${SPECIALIST_ADDON.memberPrice} for active Family Plus subscribers`}
                </div>
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-200/80 pt-3">
              <p className="flex items-center gap-1 text-[11px] text-slate-500">
                <Info className="h-3.5 w-3.5 shrink-0" />
                Illustrative pricing · Book anytime
              </p>
              <button
                type="button"
                onClick={() =>
                  setCheckoutTarget({
                    kind: 'specialist',
                    isActiveFamilyPlusMember,
                  })
                }
                className="shrink-0 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-900 hover:bg-slate-100 transition"
              >
                Book 1:1 Session
              </button>
            </div>
          </section>
        </div>

        {/* 6. Sticky subscription CTA */}
        <div className="sticky sm:static bottom-0 left-0 right-0 shrink-0 border-t border-slate-200 bg-white/95 backdrop-blur-md px-5 py-3.5 shadow-[0_-4px_20px_rgba(15,23,42,0.06)]">
          <div className="flex items-center justify-between text-xs text-slate-600 mb-2">
            <span>
              Selected:{' '}
              <strong className="text-slate-900">
                {activeTier.name} · {childCount}{' '}
                {childCount === 1 ? 'child' : 'children'}
              </strong>
            </span>
            <span className="font-bold text-slate-900">
              {formatPrice(activePrice)}/month
            </span>
          </div>

          <button
            type="button"
            onClick={() =>
              setCheckoutTarget({
                kind: 'subscription',
                tierId: selectedTier,
                childCount,
              })
            }
            className="w-full flex items-center justify-center gap-2 rounded-2xl bg-indigo-600 py-3.5 px-4 text-sm font-bold text-white shadow-sm hover:bg-indigo-700 active:scale-[0.99] transition"
          >
            <span>
              Subscribe to {activeTier.name} · {formatPrice(activePrice)}/mo
            </span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </main>

      <CheckoutModal
        target={checkoutTarget}
        onClose={() => setCheckoutTarget(null)}
        onSubscriptionConfirmed={(tierId) => setActiveSubscriptionTier(tierId)}
      />
    </div>
  );
}

export default App;
