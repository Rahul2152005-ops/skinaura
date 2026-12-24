export interface Article {
  id: string;
  category: string;
  title: string;
  author: string;
  readTime: string;
  summary: string;
  sections: { heading: string; body: string }[];
  accent: 'purple' | 'pink' | 'blue' | 'green';
}

export const SKIN_ARTICLES: Article[] = [
  {
    id: 'skin-cancer-prevention',
    category: 'Prevention',
    title: 'Complete Guide to Skin Cancer Prevention',
    author: 'Dr. Sarah Mitchell',
    readTime: '5 min read',
    summary:
      'Daily sun protection habits, ABCDE warning signs, and when to schedule a full-body dermatology check.',
    accent: 'pink',
    sections: [
      {
        heading: 'Daily Broad-Spectrum Protection',
        body: 'Apply SPF 30 or higher broad-spectrum sunscreen 15 minutes before going outdoors, even on cloudy days. Reapply every two hours and after swimming or heavy sweating.',
      },
      {
        heading: 'Recognizing Warning Signs (ABCDE)',
        body: 'Watch existing moles for Asymmetry, irregular Borders, uneven Color, Diameter larger than 6mm, and Evolving size, shape, or symptoms such as itching or bleeding.',
      },
      {
        heading: 'When to Consult a Dermatologist',
        body: 'Book a professional skin evaluation once a year, or sooner if you notice any new, changing, or non-healing spot anywhere on your body.',
      },
    ],
  },
  {
    id: 'managing-psoriasis',
    category: 'Condition Guide',
    title: 'Understanding & Managing Psoriasis Flare-Ups',
    author: 'Dr. James Wilson',
    readTime: '4 min read',
    summary:
      'Practical routines to calm redness, dryness, and scaling while working closely with your dermatologist.',
    accent: 'purple',
    sections: [
      {
        heading: 'Keep the Skin Barrier Hydrated',
        body: 'Fragrance-free creams and ointments applied immediately after lukewarm showers help lock in moisture and reduce flaking and irritation.',
      },
      {
        heading: 'Identify Common Triggers',
        body: 'Stress, cold dry weather, skin injuries, and certain infections can trigger flares. Logging symptoms alongside scan photos helps your doctor tailor treatment.',
      },
      {
        heading: 'Targeted Medical Care',
        body: 'Dermatologists may recommend topical corticosteroids, vitamin D analogues, or phototherapy depending on severity and body area.',
      },
    ],
  },
  {
    id: 'eczema-vs-dermatitis',
    category: 'Skincare',
    title: 'Eczema vs. Contact Dermatitis: Key Differences',
    author: 'Dr. Emily Carter',
    readTime: '4 min read',
    summary:
      'How to tell chronic atopic dermatitis apart from allergic reactions and soothe irritated skin safely.',
    accent: 'blue',
    sections: [
      {
        heading: 'Atopic Dermatitis (Eczema)',
        body: 'Often begins early in life and causes recurring dry, itchy patches behind the knees, inside elbows, or on the cheeks and neck.',
      },
      {
        heading: 'Contact Dermatitis',
        body: 'Appears after direct exposure to an irritant or allergen such as harsh soaps, fragrances, metals, or plants, usually confined to the area of contact.',
      },
      {
        heading: 'Gentle Daily Routine',
        body: 'Use mild soap-free cleansers, avoid hot water, and consult a specialist before using medicated creams on sensitive areas like the face.',
      },
    ],
  },
  {
    id: 'acne-care-basics',
    category: 'Routine',
    title: 'Evidence-Based Acne Care Without Over-Drying',
    author: 'Dr. Michael Chen',
    readTime: '3 min read',
    summary:
      'Build a simple morning and evening routine that clears breakouts while protecting your skin barrier.',
    accent: 'green',
    sections: [
      {
        heading: 'Cleanse Gently Twice Daily',
        body: 'Over-washing and harsh scrubs worsen inflammation. A mild gel cleanser morning and night is sufficient for most skin types.',
      },
      {
        heading: 'Introduce Actives Gradually',
        body: 'Start salicylic acid, benzoyl peroxide, or retinoids slowly (2–3 times per week) to minimize peeling and irritation.',
      },
      {
        heading: 'Never Skip Moisturizer & SPF',
        body: 'Use a non-comedogenic moisturizer and lightweight sunscreen daily, especially when using active acne treatments.',
      },
    ],
  },
];
