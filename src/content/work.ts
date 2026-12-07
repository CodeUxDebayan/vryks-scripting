export const workMeta = {
  title: 'Copywriting Samples and Case Studies | VRYKS Copy',
  description:
    "Read VRYKS Copy's writing: opening lines, reel scripts and brand teardowns, plus case studies showing what happened after the words went live.",
};

export type WorkFilter =
  | 'All writing'
  | 'Brand teardowns'
  | 'Reel scripts'
  | 'Carousels'
  | 'Website copy'
  | 'Ads'
  | 'Email';

export const workFilters: WorkFilter[] = [
  'All writing',
  'Brand teardowns',
  'Reel scripts',
  'Carousels',
  'Website copy',
  'Ads',
  'Email',
];

export type OpeningLine = {
  id: string;
  line: string;
  format: Exclude<WorkFilter, 'All writing'>;
  secondaryTag?: Exclude<WorkFilter, 'All writing'>;
  fullTitle: string;
  body: string[];
  note: string;
};

export const openingLines: OpeningLine[] = [
  {
    id: 'photoshop-orders',
    line: 'Photoshop now takes orders.',
    format: 'Carousels',
    secondaryTag: 'Brand teardowns',
    fullTitle: 'Photoshop now takes orders.',
    body: [
      'For thirty years, you moved every slider yourself. Now you type a sentence into a bar and wait eight seconds.',
      'That changed the job of creative software overnight—and changed how Adobe had to explain what a tool is for.',
      'Notice the first line: zero adjectives, zero "AI-powered workflow transformation". Just one concrete shift that a designer immediately feels in their wrist.',
    ],
    note: 'Sample full teardown text — replace with the published carousel slides.',
  },
  {
    id: 'rampur-two-numbers',
    line: "Rampur's new brand idea is just two numbers.",
    format: 'Carousels',
    secondaryTag: 'Brand teardowns',
    fullTitle: "Rampur's new brand idea is just two numbers.",
    body: [
      'Most spirits brands write three paragraphs about heritage, copper stills, and Himalayan water.',
      'Distilling an entire positioning line down to two numbers forces curiosity in the first slide before a single adjective appears.',
      'Slide two gives the proof. Slide three earns the bottle shot.',
    ],
    note: 'Sample full teardown text — replace with the published carousel slides.',
  },
  {
    id: 'nhl-ice-logos',
    line: "The NHL's ice logos aren't real.",
    format: 'Carousels',
    secondaryTag: 'Brand teardowns',
    fullTitle: "The NHL's ice logos aren't real.",
    body: [
      'What looks painted under four inches of ice to twenty thousand people in the arena is replaced digitally on broadcast in real time.',
      'A viewer in Toronto sees one sponsor; a viewer in Stockholm sees another, on the exact same rink.',
      'Good opening lines break an assumption in under six words.',
    ],
    note: 'Sample full teardown text — replace with the published carousel slides.',
  },
  {
    id: 'gta-vi-silence',
    line: "GTA VI's $3.79 billion day started with silence.",
    format: 'Carousels',
    secondaryTag: 'Brand teardowns',
    fullTitle: "GTA VI's $3.79 billion day started with silence.",
    body: [
      'Every studio fights for daily attention. Rockstar went dark, let anticipation compound, and then dropped ninety seconds without a tagline.',
      'Restraint is a distribution strategy when the product is strong enough to hold the room.',
    ],
    note: 'Sample full teardown text — replace with the published carousel slides.',
  },
  {
    id: 'maybelline-two-stops',
    line: 'Maybelline just added two full stops to one of the most famous lines in advertising.',
    format: 'Reel scripts',
    fullTitle: 'Maybelline: Two Full Stops (Reel Script)',
    body: [
      '0–6s | VO: Maybelline just added two full stops to one of the most famous lines in advertising. | On screen: Maybelline added two full stops. | Visual: Kinetic type — the old line slides in, two full stops drop onto it like weights.',
      "6–12s | VO: For 35 years it was: Maybe she's born with it. Maybe it's Maybelline. | On screen: 35 years | Visual: Two-second archive clip, the line retyped over it.",
      '12–24s | VO: Turning a question into two full stops changes who gets the credit. | On screen: Punctuation as positioning. | Visual: Side-by-side comparison of the 1991 lockup and the new campaign frame.',
    ],
    note: 'Excerpt from the VRYKS reel script — expand with remaining beats if desired.',
  },
];

export type CaseStudy = {
  slug: string;
  title: string;
  oneLineResult: string;
  brandType: string;
  market: string;
  whatWeWrote: string;
  keyNumber: string;
  metaDescription: string;
  beforeLine: string;
  whatWasWrong: string;
  whatWeDecided: string;
  pieces: { label: string; before: string; after: string }[];
  metrics: { metric: string; before: string; after: string; period: string }[];
  testimonial: { quote: string; name: string; role: string; brand: string };
  isSample?: boolean;
};

// Placeholder case studies matching the exact Case Study template — awaiting real client case studies from user
export const caseStudies: CaseStudy[] = [
  {
    slug: 'sample-b2b-payments-rewrite',
    title: '[Case Study 01 · B2B Payments Homepage]',
    oneLineResult: 'Replaced category jargon with a five-second settlement promise; demo requests more than doubled.',
    brandType: 'B2B Fintech',
    market: 'India & SEA',
    whatWeWrote: 'Homepage, product pages, onboarding emails',
    keyNumber: '2.4× demo requests',
    metaDescription: 'B2B Fintech: what the old copy got wrong, what we wrote, and the conversion lift after launch.',
    beforeLine: '“We empower modern enterprises with seamless, scalable, next-gen payment orchestration solutions.”',
    whatWasWrong: 'Six banned adjectives and zero mention of who pays, how fast funds clear, or what breaks today.',
    whatWeDecided: 'Speak directly to CFOs tired of T+3 settlement delays: lead with the exact clearing window and proof.',
    pieces: [
      {
        label: 'Hero Headline',
        before: 'Empowering seamless enterprise payment orchestration.',
        after: 'Cross-border B2B settlements in 4 hours, not 4 business days.',
      },
      {
        label: 'Primary CTA',
        before: 'Get Started Today',
        after: 'See your settlement corridor',
      },
    ],
    metrics: [
      { metric: 'Qualified demo requests', before: '1.8%', after: '4.3%', period: '60 days post-launch' },
      { metric: 'Above-the-fold scroll depth', before: '41%', after: '74%', period: '60 days post-launch' },
      { metric: 'Sales email reply rate', before: '4.2%', after: '13.1%', period: 'First outbound sprint' },
    ],
    testimonial: {
      quote: '“[Client testimonial placeholder — awaiting your real client quote.]”',
      name: '[Client Name]',
      role: '[Role]',
      brand: '[Brand]',
    },
    isSample: true,
  },
  {
    slug: 'sample-d2c-skincare-scripts',
    title: '[Case Study 02 · Consumer Brand Scripts & Ads]',
    oneLineResult: 'Rebuilt 18 paid and organic reel hooks around ingredient honesty instead of lifestyle clichés.',
    brandType: 'Consumer Skincare',
    market: 'India D2C',
    whatWeWrote: 'Reel scripts, Meta ad copy, launch emails',
    keyNumber: '41% 3-sec hold',
    metaDescription: 'Consumer Skincare: replacing soft lifestyle openers with 3-second script hooks.',
    beforeLine: '“Elevate your daily ritual with our holistic, curated botanical formulation.”',
    whatWasWrong: 'Soft adjectives that looked identical to forty competing serums in the same Meta feed.',
    whatWeDecided: 'Open every script on the single honest objection buyers leave in 3-star reviews.',
    pieces: [
      {
        label: '0–3s Reel Hook',
        before: 'Ready to transform your morning glow?',
        after: 'If your niacinamide pills under sunscreen, look at the fourth ingredient.',
      },
      {
        label: 'Launch Email Subject',
        before: 'Introducing our newest skincare game-changer!',
        after: 'Why we cut 7 ingredients from our best-seller',
      },
    ],
    metrics: [
      { metric: '3-second video hold rate', before: '19%', after: '41%', period: '30 days' },
      { metric: 'Meta outbound CTR', before: '0.84%', after: '1.92%', period: '30 days' },
      { metric: 'Launch email open rate', before: '24%', after: '44%', period: 'Launch week' },
    ],
    testimonial: {
      quote: '“[Client testimonial placeholder — awaiting your real client quote.]”',
      name: '[Client Name]',
      role: '[Role]',
      brand: '[Brand]',
    },
    isSample: true,
  },
  {
    slug: 'sample-founder-voice-residency',
    title: '[Case Study 03 · Founder Voice & Sales Deck]',
    oneLineResult: 'Built a brand voice card and rewrote the enterprise credentials deck and founder LinkedIn series.',
    brandType: 'Architecture & Design Studio',
    market: 'UK & Middle East',
    whatWeWrote: 'Brand voice card, pitch deck, founder ghostwriting',
    keyNumber: '£420k pipeline',
    metaDescription: 'Architecture & Design Studio: turning a generic credentials deck into a clear argument.',
    beforeLine: '“A bespoke, multidisciplinary studio delivering cutting-edge spatial experiences.”',
    whatWasWrong: 'Every studio claims to be bespoke and multidisciplinary; the deck hid why clients actually hired them.',
    whatWeDecided: 'Anchor every slide headline in an operational claim and write founder posts from recorded voice memos.',
    pieces: [
      {
        label: 'Deck Opener',
        before: 'Who We Are: Award-Winning Spatial Innovators',
        after: 'Retail spaces built to pay back their fit-out in 11 months.',
      },
      {
        label: 'LinkedIn Opener',
        before: 'Thrilled to share some thoughts on the future of retail!',
        after: 'Most flagship stores fail because the lighting budget gets cut in week six.',
      },
    ],
    metrics: [
      { metric: 'Inbound commercial briefs', before: '2 / quarter', after: '7 / quarter', period: 'Q1–Q2' },
      { metric: 'Deck-to-shortlist rate', before: '28%', after: '62%', period: '6 months' },
      { metric: 'Average post saves', before: '14', after: '190+', period: '90 days' },
    ],
    testimonial: {
      quote: '“[Client testimonial placeholder — awaiting your real client quote.]”',
      name: '[Client Name]',
      role: '[Role]',
      brand: '[Brand]',
    },
    isSample: true,
  },
];

export const workCopy = {
  hero: {
    eyebrow: 'Work',
    headline: 'Judge us by the *first* line.',
    subheadline: "Your readers will. Here's our writing, and what happened after it went live.",
  },
  openingLinesLabel: 'Opening Lines',
  caseStudiesLabel: 'Case Studies',
  confidentialityNote: 'Much of our client writing is ghostwritten or confidential. On the call, we’ll show you what we can.',
  cta: {
    headline: 'Your first line could be *next.*',
    body: 'Bring us the page, script, or deck you want rewritten first.',
    button: { label: 'Book a Working Session', to: '/start' },
  },
};
