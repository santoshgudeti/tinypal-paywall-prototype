export type TierId = 'core' | 'family_plus';
export type ChildCount = 1 | 2 | 3 | 4;

export interface PlanTier {
  id: TierId;
  name: string;
  tagline: string;
  badge?: string;
  basePriceMonthly: number;
  extraChildIncrement: number; // 20% of selected tier's 1-child base price
  pricesByChildCount: Record<ChildCount, number>;
  skusByChildCount: Record<ChildCount, string>;
  features: {
    label: string;
    detail?: string;
    included: boolean;
  }[];
}

export const PLAN_TIERS: Record<TierId, PlanTier> = {
  core: {
    id: 'core',
    name: 'Core',
    tagline: 'Everyday goal tracking for parents',
    basePriceMonthly: 9.99,
    extraChildIncrement: 2.0,
    pricesByChildCount: {
      1: 9.99,
      2: 11.99,
      3: 13.99,
      4: 15.99,
    },
    skusByChildCount: {
      1: 'tinypal_core_1child_monthly',
      2: 'tinypal_core_2kids_monthly',
      3: 'tinypal_core_3kids_monthly',
      4: 'tinypal_core_4kids_monthly',
    },
    features: [
      { label: 'Unlimited child goals & milestones', included: true },
      { label: '1 parent / caregiver login', included: true },
      { label: 'AI Reading Partner for kids', included: false },
      { label: 'AI Bedtime Partner for kids', included: false },
      { label: '2nd Caregiver access (partner / family)', included: false },
    ],
  },
  family_plus: {
    id: 'family_plus',
    name: 'Family Plus',
    tagline: 'Full AI co-pilot for kids & co-parents',
    badge: 'Most Popular',
    basePriceMonthly: 19.99,
    extraChildIncrement: 4.0,
    pricesByChildCount: {
      1: 19.99,
      2: 23.99,
      3: 27.99,
      4: 31.99,
    },
    skusByChildCount: {
      1: 'tinypal_plus_1child_monthly',
      2: 'tinypal_plus_2kids_monthly',
      3: 'tinypal_plus_3kids_monthly',
      4: 'tinypal_plus_4kids_monthly',
    },
    features: [
      { label: 'Unlimited child goals & milestones', included: true },
      { label: 'AI Reading Partner (per child)', detail: 'Interactive read-alouds', included: true },
      { label: 'AI Bedtime Partner (per child)', detail: 'Calm wind-down stories', included: true },
      { label: '2nd Caregiver access', detail: 'Partner, co-parent, or nanny', included: true },
      { label: 'Member rate on 1:1 Specialist Consults', detail: 'Save $10/session', included: true },
    ],
  },
};

export const SPECIALIST_ADDON = {
  id: 'specialist_consult_1on1',
  title: '1:1 Child Development Specialist',
  subtitle: 'Live 30-min video session with a vetted specialist',
  standardPrice: 49,
  memberPrice: 39,
  billingType: 'One-time purchase · Not a subscription',
  sku: 'tinypal_specialist_1on1_session',
  note: 'Illustrative pricing — final rate depends on specialist unit economics.',
};

export function formatPrice(amount: number): string {
  return `$${amount.toFixed(2)}`;
}
