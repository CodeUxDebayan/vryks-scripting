export const faqMeta = {
  title: 'Copywriting FAQ: AI, Voice, Revisions, Pricing | VRYKS Copy',
  description:
    'Straight answers on copywriting vs content writing, how VRYKS Copy uses AI, writing in your voice, ownership, revisions and pricing.',
};

export type FaqItem = { q: string; a: string; featuredHome?: boolean };

export const faqItems: FaqItem[] = [
  {
    q: "What's the difference between copywriting and content writing?",
    a: 'Copywriting asks the reader to act: buy, book, sign up or reply. Content writing teaches, explains or entertains, so the reader trusts you before you ask. Most brands need both. VRYKS Copy writes both and tells you which one a page needs.',
    featuredHome: true,
  },
  {
    q: 'Are you an agency?',
    a: 'No. VRYKS is a creative and media studio. Writers, designers, filmmakers and developers work under one roof, so your words never wait on another supplier.',
  },
  {
    q: 'Do you use AI?',
    a: 'Yes, for research and speed, the way a writer uses a library. Every line you receive is chosen, edited and checked by a person, against our 35 checks and our banned list. We never use AI to invent facts, quotes or results.',
    featuredHome: true,
  },
  {
    q: 'Can you write in my voice?',
    a: "Yes. Before we write for a new brand, we build a voice card with you: how you sound, what you'd never say, the words you own. Every draft is checked against it. For founders, we also study what you've already written and said.",
    featuredHome: true,
  },
  {
    q: 'How many revisions do I get?',
    a: "It's set out in your written scope before we start. Because the research and the voice card come first, most drafts need refining, not rewriting.",
  },
  {
    q: 'Who owns the copy?',
    a: 'You do. Once the work is paid for, the words are yours to use anywhere.',
    featuredHome: true,
  },
  {
    q: 'How long does it take?',
    a: "It depends on the job. A set of ads and a ten-page website aren't the same brief. Your timeline is agreed in writing before we start.",
  },
  {
    q: 'Do you write SEO content?',
    a: 'Yes. We write pages and articles to rank on Google and to be quoted in AI answers from Google AI Overviews, ChatGPT search, Perplexity, Gemini and Copilot. Every piece is written for a person first.',
  },
  {
    q: 'Do you check facts?',
    a: 'Every fact, figure and quote is checked against a source before it goes into a draft. Sources travel in a separate file, so your copy stays clean and stays true.',
  },
  {
    q: 'Which languages do you write in?',
    a: 'English, Hindi, Bengali, Arabic, French and Spanish, with vetted partners for German, Russian, Japanese and Mandarin.',
  },
  {
    q: 'Can you also design it, film it or run the ads?',
    a: 'Yes. The VRYKS studio designs, films and builds, and VRYKS Marketing runs the channels. One brief can cover all of it.',
  },
  {
    q: 'Can I hire you for one small piece?',
    a: "Usually as part of a project or a monthly writing desk, where we can do it properly. If a piece is too small for us to do well, we'll tell you on the call.",
  },
];

export const homeFaqSection = {
  headline: 'Before you *book.*',
  items: [
    faqItems[0],
    faqItems[2],
    faqItems[3],
    faqItems[5],
    {
      q: 'How does pricing work?',
      a: "There's no price list. After the Working Session, you get a written scope and price for the job you actually have, before anything starts.",
    },
  ],
  button: { label: 'All questions', to: '/faq' },
};

export const faqPageCopy = {
  hero: {
    eyebrow: 'FAQ',
    headline: 'Questions people ask before they *hire* a writer.',
  },
  cta: {
    headline: 'Still have a question? Ask it on the *call.*',
    body: 'Bring your site, your brief, or your skepticism to a 45-minute Working Session.',
    button: { label: 'Book a Working Session', to: '/start' },
  },
};

export const startMeta = {
  title: 'Book a Working Session | VRYKS Copy',
  description:
    "Book 45 minutes with a VRYKS director. Send the page, script or bio you're least happy with, and we'll tell you what we'd change first.",
};

export const startCopy = {
  hero: {
    eyebrow: 'Start',
    headline: "Send us the page you're *least* proud of.",
    subheadline:
      "Or the script, the ad, the bio. Then book 45 minutes with a VRYKS director. We'll arrive having read it, and your competitors, and tell you what we'd change first.",
  },
  whatHappens: [
    { step: 'Before the call', text: "We read your brand, your competitors and what you've already published." },
    {
      step: 'On the call',
      text: "We talk about who you're writing for and what you need them to do. If we're not the right fit, we'll say so.",
    },
    { step: 'After the call', text: 'If it’s a fit, you get a written scope and price. No surprises.' },
  ],
  form: {
    headline: 'Tell us what needs writing.',
    auditHeadline: 'Get the free Brand Audit.',
    auditNote:
      "Along with your brand and everywhere it shows up online, we'll read your words and send you, in writing, the lines we'd change first. No obligation.",
    needsOptions: [
      'Website',
      'Ads',
      'Scripts',
      'Social',
      'SEO content',
      'Email',
      'Founder posts',
      'Sales copy',
      'Brand voice',
      'Not sure yet',
    ],
    budgetOptions: [
      'Under $2,500 / ₹2L (Single project)',
      '$2,500 – $7,500 / ₹2L – ₹6L',
      '$7,500 – $15,000 / ₹6L – ₹12L',
      '$15,000+ / Monthly desk or Residency',
      'Prefer to discuss',
    ],
    submitButton: 'Request my session',
    auditSubmitButton: 'Request my Brand Audit',
    confirmation: "Got it. We'll read what you sent and reply within 1 business day with times for your session.",
    auditConfirmation: "Got it. We'll read your brand and words and send your written Brand Audit within 2 business days.",
    errorMissingEmail: 'We need a work email to send the invite.',
    errorBrokenLink: "That link didn't open for us. Check it, or paste the text instead.",
  },
  alternative: {
    headline: 'Not ready for a call?',
    body: "Get the free Brand Audit. Along with your brand and everywhere it shows up online, we'll read your words and send you, in writing, the lines we'd change first. No obligation.",
    button: 'Get the free Brand Audit',
  },
};

export const notFoundCopy = {
  metaTitle: 'This page has no copy yet | VRYKS Copy',
  metaDescription: 'Unusual for us. Return to VRYKS Copy home.',
  headline: 'This page has no *copy* yet.',
  body: "Unusual for us. Let's get you back.",
  button: { label: 'Back to home', to: '/' },
};
