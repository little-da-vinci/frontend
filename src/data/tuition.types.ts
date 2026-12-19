export interface PricingTier {
  title: string;
  amount: string;
  unit: string;
  featuredFlag?: string;
  outcomes: string[];
  ctaLabel: string;
  ctaHref: string;
  ctaVariant: 'primary' | 'outline';
}

export interface FaqItem {
  question: string;
  answer: string;
  open?: boolean;
}
