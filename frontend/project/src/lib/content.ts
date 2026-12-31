export interface Product {
  name: string;
  origin: string;
  notes: string;
  price: string;
  roast: 'Light' | 'Medium' | 'Dark';
  image: string;
  badge?: string;
}

export const products: Product[] = [
  {
    name: 'Yirgacheffe Dawn',
    origin: 'Ethiopia · Gedeb',
    notes: 'Jasmine · Bergamot · Peach',
    price: '$21',
    roast: 'Light',
    image:
      'https://images.pexels.com/photos/19162213/pexels-photo-19162213.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    badge: 'Single Origin',
  },
  {
    name: 'Huila Reserve',
    origin: 'Colombia · Huila',
    notes: 'Caramel · Red Apple · Cacao',
    price: '$19',
    roast: 'Medium',
    image:
      'https://images.pexels.com/photos/30444143/pexels-photo-30444143.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    badge: 'Best Seller',
  },
  {
    name: 'Sumatra Nightfall',
    origin: 'Indonesia · Kerinci',
    notes: 'Dark Chocolate · Cedar · Molasses',
    price: '$20',
    roast: 'Dark',
    image:
      'https://images.pexels.com/photos/33682397/pexels-photo-33682397.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  },
  {
    name: 'Kirinyaga Gold',
    origin: 'Kenya · Kirinyaga',
    notes: 'Blackcurrant · Tomato Leaf · Honey',
    price: '$23',
    roast: 'Light',
    image:
      'https://images.pexels.com/photos/4085282/pexels-photo-4085282.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    badge: 'New Harvest',
  },
  {
    name: 'Antigua Crema',
    origin: 'Guatemala · Antigua',
    notes: 'Toffee · Orange Zest · Almond',
    price: '$18',
    roast: 'Medium',
    image:
      'https://images.pexels.com/photos/15408927/pexels-photo-15408927.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  },
  {
    name: 'Wild Belle Blend',
    origin: 'House Blend · Seasonal',
    notes: 'Milk Chocolate · Plum · Brown Sugar',
    price: '$17',
    roast: 'Medium',
    image:
      'https://images.pexels.com/photos/9899790/pexels-photo-9899790.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    badge: 'Espresso',
  },
];

export interface Testimonial {
  quote: string;
  author: string;
  role: string;
}

export const testimonials: Testimonial[] = [
  {
    quote:
      'The Yirgacheffe Dawn is the most floral cup I have brewed at home. You can tell every batch is roasted the week it ships.',
    author: 'Maya Lindqvist',
    role: 'Home brewer, Portland',
  },
  {
    quote:
      'We switched our cafe to Wild Belle Blend and our regulars noticed within a week. Consistent, forgiving on espresso, and beautiful in milk.',
    author: 'Daniel Okafor',
    role: 'Owner, Fern & Filter Cafe',
  },
  {
    quote:
      'Ember & Oak makes specialty coffee feel welcoming instead of intimidating. Their tasting notes actually match what ends up in the cup.',
    author: 'Sofia Marchetti',
    role: 'Subscriber since 2023',
  },
];

export const faqs = [
  {
    question: 'When are orders roasted and shipped?',
    answer:
      'Every order is roasted to order on Monday and Thursday and shipped the same afternoon, so your beans arrive within days of the roast — never sitting in a warehouse.',
  },
  {
    question: 'Whole bean or ground?',
    answer:
      'We ship whole bean by default to protect freshness. If you do not have a grinder, choose your brew method at checkout and we will grind to match it.',
  },
  {
    question: 'How does the subscription work?',
    answer:
      'Pick a frequency — weekly, fortnightly, or monthly — and we rotate a curated single origin with a blend, always at 10% below the one-off price. Pause, skip, or cancel anytime.',
  },
  {
    question: 'Do you work directly with farms?',
    answer:
      'Yes. We buy from eleven partner farms across Ethiopia, Colombia, Kenya, Guatemala, and Indonesia, paying on average 2.4x the commodity price and publishing every contract annually.',
  },
];
