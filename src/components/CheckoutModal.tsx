import { useState } from 'react';
import { CheckCircle2, ShieldCheck, Smartphone, X } from 'lucide-react';
import {
  type ChildCount,
  PLAN_TIERS,
  SPECIALIST_ADDON,
  type TierId,
  formatPrice,
} from '../data/pricing';

export type CheckoutTarget =
  | {
      kind: 'subscription';
      tierId: TierId;
      childCount: ChildCount;
    }
  | {
      kind: 'specialist';
      isActiveFamilyPlusMember: boolean;
    };

interface CheckoutModalProps {
  target: CheckoutTarget | null;
  onClose: () => void;
  onSubscriptionConfirmed?: (tierId: TierId) => void;
}

export function CheckoutModal({
  target,
  onClose,
  onSubscriptionConfirmed,
}: CheckoutModalProps) {
  const [platform, setPlatform] = useState<'ios' | 'android'>('ios');
  const [confirmed, setConfirmed] = useState(false);

  if (!target) return null;

  const isSubscription = target.kind === 'subscription';
  const tier = isSubscription ? PLAN_TIERS[target.tierId] : null;
  const price = isSubscription
    ? tier!.pricesByChildCount[target.childCount]
    : target.isActiveFamilyPlusMember
      ? SPECIALIST_ADDON.memberPrice
      : SPECIALIST_ADDON.standardPrice;

  const sku = isSubscription
    ? tier!.skusByChildCount[target.childCount]
    : SPECIALIST_ADDON.sku;

  const title = isSubscription
    ? `${tier!.name} · ${target.childCount} ${target.childCount === 1 ? 'child' : 'children'}`
    : SPECIALIST_ADDON.title;

  const billingNote = isSubscription
    ? platform === 'ios'
      ? 'Apple App Store IAP · Single Subscription Group (native upgrade/downgrade proration)'
      : 'Google Play Billing · Predefined subscription product/base plan SKU'
    : platform === 'ios'
      ? '1:1 Live Human Service · May qualify for external checkout (Apple 3.1.3(d)), subject to store policy & service format, or one-time IAP'
      : '1:1 Live Human Service · May qualify for external checkout (1:1 online service), subject to store policy & format, or one-time consumable IAP';

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/50 p-0 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Simulated checkout"
    >
      <div className="w-full max-w-md rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
              <Smartphone className="h-3 w-3" />
              Simulated Checkout
            </span>
            <h3 className="mt-1.5 text-lg font-bold text-slate-900">{title}</h3>
          </div>
          <button
            type="button"
            onClick={() => {
              setConfirmed(false);
              onClose();
            }}
            aria-label="Close checkout"
            className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {confirmed ? (
          <div className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-center">
            <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
            <p className="mt-2 text-base font-bold text-emerald-950">
              Simulated purchase complete!
            </p>
            <p className="mt-1 text-xs text-emerald-800">
              {isSubscription
                ? `Unlocked ${tier!.name} for ${target.childCount} ${
                    target.childCount === 1 ? 'child' : 'children'
                  } (${formatPrice(price)}/mo).`
                : `Reserved 1:1 Specialist Session (${formatPrice(price)} one-time).`}
            </p>
            <button
              type="button"
              onClick={() => {
                setConfirmed(false);
                onClose();
              }}
              className="mt-4 w-full rounded-xl bg-emerald-600 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              Back to Paywall
            </button>
          </div>
        ) : (
          <>
            {/* Platform toggle to inspect iOS vs Android SKU mapping */}
            <div className="mt-4 flex rounded-xl bg-slate-100 p-1">
              {(['ios', 'android'] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPlatform(p)}
                  className={`flex-1 rounded-lg py-1.5 text-xs font-semibold transition ${
                    platform === p
                      ? 'bg-white text-slate-900 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {p === 'ios' ? 'Apple App Store (iOS)' : 'Google Play (Android)'}
                </button>
              ))}
            </div>

            <div className="mt-4 space-y-2.5 rounded-2xl border border-slate-200 bg-slate-50 p-3.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-600">Charge</span>
                <span className="text-base font-bold text-slate-900">
                  {formatPrice(price)}
                  {isSubscription ? '/mo' : ' one-time'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-600">Billing cadence</span>
                <span className="font-semibold text-slate-900">
                  {isSubscription ? 'Monthly auto-renewing' : 'One-time (non-recurring)'}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-600">Store SKU</span>
                <code className="rounded bg-slate-200/80 px-1.5 py-0.5 font-mono text-[11px] text-slate-900">
                  {sku}
                </code>
              </div>
              <p className="border-t border-slate-200 pt-2 text-[11px] leading-relaxed text-slate-600">
                {billingNote}
              </p>
            </div>

            <div className="mt-4 flex items-center gap-2 text-[11px] text-slate-500">
              <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
              <span>Zero real charges — local interactive prototype only.</span>
            </div>

            <button
              type="button"
              onClick={() => {
                setConfirmed(true);
                if (isSubscription) {
                  onSubscriptionConfirmed?.(target.tierId);
                }
              }}
              className="mt-4 w-full rounded-2xl bg-indigo-600 py-3.5 text-sm font-bold text-white shadow-sm hover:bg-indigo-700"
            >
              {isSubscription
                ? `Confirm ${formatPrice(price)}/mo Subscription`
                : `Confirm ${formatPrice(price)} One-Time Session`}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
