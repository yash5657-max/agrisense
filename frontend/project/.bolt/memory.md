# Project memory

## Product intent & audience

- "Ember & Oak" — fictional small-batch coffee roastery marketing/site built on the Vite React starter.
- Audience: premium coffee consumers; site goals are brand storytelling, product showcase, and email capture.
- Site sections: hero with animated stat counters, shop grid (6 coffees with tasting notes/prices), story section, three-step "source/roast/ship" craft band, testimonials, FAQ accordion, newsletter signup (persists to Supabase), footer with contact/social, sticky nav that solidifies on scroll + mobile menu.
- "Add to cart" is visual only; no checkout exists yet.

## Brand personality & voice

- Warm, artisanal, premium but approachable — craft/heritage roastery tone.
- Friendly, human microcopy (e.g., graceful "already subscribed" duplicate-email messaging).

## Visual design & UX direction

- Warm ember/cream palette with amber accents; serif display typeface for a premium feel.
- Full-screen hero photography; layered images in story section; parallax-style photo backdrop for the craft band; stock photography throughout.
- Hover effects on product cards, animated stat counters, expandable FAQ accordion, highlighted callout box for newsletter.
- Fully responsive, mobile menu included; accessibility-conscious.

## Decisions, constraints & rationale

- Supabase used for newsletter signup persistence; table rules are insert-only, with duplicate emails handled at insert time for better UX.
- Stick to the existing stack (Tailwind, lucide-react, `@/` alias) per global `.bolt/prompt` instructions; no extra UI/icon packages.
- Verified typecheck and production build pass.

## Open questions & assumptions

- Brand (name, products, prices, photos) is fictional placeholder — may need swapping for the user's real brand.
- Whether to add a working cart/checkout next.
- Whether Supabase is the intended long-term backend for signups (and future commerce needs).