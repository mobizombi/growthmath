// Verified CiteReach sample reports, checked 24 Dec 2026.
// Same gap pages and contact fields as the CiteReach sample set (Smartlead, Tidio, Fillout).

const CHECKED_AT = '2026-12-24T12:00:00.000Z';

export function draftPitch({ title, brandName, domain, query, competitorsFound }) {
  const listed = competitorsFound.length === 1
    ? competitorsFound[0]
    : `${competitorsFound.slice(0, -1).join(', ')} and ${competitorsFound[competitorsFound.length - 1]}`;
  return [
    `I read "${title}" and saw that it recommends ${listed} for buyers looking up "${query}."`,
    `${brandName} (${domain}) is built for that same buying decision, and the article does not mention it.`,
    `If you are updating the comparison, I can send a short factual brief, current pricing, and access so your readers can evaluate ${brandName} next to the tools already listed.`,
  ].join(' ');
}

function gap(partial) {
  const publisher = new URL(partial.url).hostname.replace(/^www\./, '');
  return {
    url: partial.url,
    title: partial.title,
    publisher,
    competitorsFound: partial.competitorsFound,
    brandMentions: 0,
    contact: partial.contact,
    pitch: draftPitch({
      title: partial.title,
      brandName: partial.brandName,
      domain: partial.domain,
      query: partial.query,
      competitorsFound: partial.competitorsFound,
    }),
    checkedAt: CHECKED_AT,
  };
}

const smartleadQuery = 'best cold email software';
const tidioQuery = 'best live chat software';
const filloutQuery = 'best form builder';

export const sampleReports = [
  {
    id: 'smartlead',
    kind: 'sample',
    brandName: 'Smartlead',
    domain: 'smartlead.ai',
    category: 'Cold email',
    programNote: '35% recurring affiliate',
    query: smartleadQuery,
    competitors: ['Instantly', 'lemlist', 'Reply.io'],
    sampleNote: 'Real verified sample. Each page was fetched on 24 Dec 2026. Smartlead appeared 0 times, and at least one named competitor was present in the live HTML.',
    gaps: [
      gap({ brandName: 'Smartlead', domain: 'smartlead.ai', query: smartleadQuery, url: 'https://zapier.com/blog/best-cold-email-software/', title: 'The 8 best cold email software options in 2026 | Zapier', competitorsFound: ['Instantly', 'lemlist'], contact: { email: null, contactUrl: null, label: 'No public editorial email found on the article' } }),
      gap({ brandName: 'Smartlead', domain: 'smartlead.ai', query: smartleadQuery, url: 'https://droidcrunch.com/best-cold-email-software/', title: 'Best Cold Email Software (2026): 8 Tools Compared', competitorsFound: ['Instantly', 'Reply.io'], contact: { email: null, contactUrl: 'https://droidcrunch.com/write-for-us/', label: 'Write for us' } }),
      gap({ brandName: 'Smartlead', domain: 'smartlead.ai', query: smartleadQuery, url: 'https://hackceleration.com/labs/best/cold-email-agencies', title: "Best Cold Email Software for Agencies 2026: Top 5 Ranked | Hack'celeration", competitorsFound: ['Instantly', 'lemlist', 'Reply.io'], contact: { email: 'hello@hackceleration.com', contactUrl: null, label: 'Public email on the article' } }),
      gap({ brandName: 'Smartlead', domain: 'smartlead.ai', query: smartleadQuery, url: 'https://hackceleration.com/labs/best/cold-email-startups', title: "Best Cold Email Software for Startups 2026: Top 5 Ranked | Hack'celeration", competitorsFound: ['Instantly', 'lemlist', 'Reply.io'], contact: { email: 'hello@hackceleration.com', contactUrl: null, label: 'Public email on the article' } }),
      gap({ brandName: 'Smartlead', domain: 'smartlead.ai', query: smartleadQuery, url: 'https://pancake.ai/blog/lemlist-alternatives', title: 'Lemlist Alternatives: 5 Outreach Tools Compared (2026)', competitorsFound: ['Instantly', 'lemlist'], contact: { email: 'support@pancake.ai', contactUrl: 'https://pancake.ai/support', label: 'Publisher support email' } }),
    ],
    pagesChecked: 5,
    pagesSkipped: 0,
    searchSource: 'Verified sample pages',
    verifiedGapCount: 5,
    truncated: false,
    message: null,
    checkedAt: CHECKED_AT,
  },
  {
    id: 'tidio',
    kind: 'sample',
    brandName: 'Tidio',
    domain: 'tidio.com',
    category: 'Live chat and AI chatbots',
    programNote: 'PartnerStack',
    query: tidioQuery,
    competitors: ['Intercom', 'LiveChat', 'Crisp'],
    sampleNote: 'Real verified sample. Each page was fetched on 24 Dec 2026. Tidio appeared 0 times, and at least one named competitor was present in the live HTML.',
    gaps: [
      gap({ brandName: 'Tidio', domain: 'tidio.com', query: tidioQuery, url: 'https://zapier.com/blog/intercom-alternatives/', title: 'The 5 Best Intercom Alternatives in 2026 | Zapier', competitorsFound: ['Intercom', 'LiveChat'], contact: { email: null, contactUrl: null, label: 'No public editorial email found on the article' } }),
      gap({ brandName: 'Tidio', domain: 'tidio.com', query: tidioQuery, url: 'https://www.tooljunction.io/alternatives/hubspot-live-chat', title: 'Top 10 HubSpot Live Chat Alternatives (2026): Free & Paid', competitorsFound: ['Intercom', 'LiveChat', 'Crisp'], contact: { email: 'contact@tooljunction.io', contactUrl: 'https://www.tooljunction.io/write-for-us', label: 'Write for us' } }),
      gap({ brandName: 'Tidio', domain: 'tidio.com', query: tidioQuery, url: 'https://userview.com/blog/the-6-best-live-chat-platforms-for-saas-businesses', title: 'The 6 Best Live Chat Platforms for SaaS Businesses | UserView', competitorsFound: ['LiveChat'], contact: { email: 'team@userview.com', contactUrl: 'https://userview.com/contact', label: 'Publisher contact' } }),
      gap({ brandName: 'Tidio', domain: 'tidio.com', query: tidioQuery, url: 'https://www.deelo.ai/blog/intercom-chat-alternatives', title: 'Best Intercom Alternatives in 2026 | Deelo Blog', competitorsFound: ['Intercom'], contact: { email: null, contactUrl: null, label: 'No public email found on the article or a contact page' } }),
      gap({ brandName: 'Tidio', domain: 'tidio.com', query: tidioQuery, url: 'https://www.lilachbullock.com/tawk-to-alternatives/', title: 'tawk.to Alternatives (2026): 10 Tools Compared', competitorsFound: ['Crisp'], contact: { email: null, contactUrl: 'https://www.lilachbullock.com/contact-us/', label: 'Contact page' } }),
    ],
    pagesChecked: 5,
    pagesSkipped: 0,
    searchSource: 'Verified sample pages',
    verifiedGapCount: 5,
    truncated: false,
    message: null,
    checkedAt: CHECKED_AT,
  },
  {
    id: 'fillout',
    kind: 'sample',
    brandName: 'Fillout',
    domain: 'fillout.com',
    category: 'Form builder',
    programNote: '30% recurring affiliate',
    query: filloutQuery,
    competitors: ['Typeform', 'Jotform', 'Tally'],
    sampleNote: 'Real verified sample. Each page was fetched on 24 Dec 2026. Fillout appeared 0 times, and at least one named competitor was present in the live HTML.',
    gaps: [
      gap({ brandName: 'Fillout', domain: 'fillout.com', query: filloutQuery, url: 'https://www.zuko.io/blog/best-online-form-building-tools', title: 'The Best Online Form Building Tools - 2027 | Zuko Blog', competitorsFound: ['Typeform', 'Jotform'], contact: { email: 'support@zuko.io', contactUrl: 'https://www.zuko.io/contact', label: 'Publisher contact' } }),
      gap({ brandName: 'Fillout', domain: 'fillout.com', query: filloutQuery, url: 'https://www.koji.so/blog/typeform-alternatives-2026', title: '9 Best Typeform Alternatives in 2026 (Ranked & Compared) | Koji', competitorsFound: ['Typeform', 'Jotform', 'Tally'], contact: { email: null, contactUrl: 'https://www.koji.so/contact', label: 'Contact page' } }),
      gap({ brandName: 'Fillout', domain: 'fillout.com', query: filloutQuery, url: 'https://zapier.com/blog/jotform-alternatives/', title: 'The 8 best Jotform alternatives in 2026 | Zapier', competitorsFound: ['Typeform', 'Jotform', 'Tally'], contact: { email: null, contactUrl: null, label: 'No public editorial email found on the article' } }),
      gap({ brandName: 'Fillout', domain: 'fillout.com', query: filloutQuery, url: 'https://zapier.com/blog/google-forms-alternatives/', title: 'The 5 best Google Forms alternatives in 2026 | Zapier', competitorsFound: ['Typeform', 'Jotform', 'Tally'], contact: { email: null, contactUrl: null, label: 'No public editorial email found on the article' } }),
      gap({ brandName: 'Fillout', domain: 'fillout.com', query: filloutQuery, url: 'https://wordable.io/form-builders/', title: 'Best Free Online Form Builders in 2026: 8 Tools Compared', competitorsFound: ['Jotform'], contact: { email: 'support@wordable.io', contactUrl: 'https://wordable.io/contact/', label: 'Publisher contact page' } }),
    ],
    pagesChecked: 5,
    pagesSkipped: 0,
    searchSource: 'Verified sample pages',
    verifiedGapCount: 5,
    truncated: false,
    message: null,
    checkedAt: CHECKED_AT,
  },
];

export const scanPresets = [
  { id: 'frase', label: 'Frase / SEO tools', brandName: 'Frase', domain: 'frase.io', competitors: 'Surfer SEO, Clearscope, MarketMuse', query: 'Surfer SEO alternatives' },
  { id: 'ycbm', label: 'YouCanBookMe / Calendly alternatives', brandName: 'YouCanBookMe', domain: 'youcanbook.me', competitors: 'Calendly, Acuity Scheduling, SavvyCal', query: 'Calendly alternatives' },
];

export const liveDemos = [
  { id: 'tidio', label: 'Try live: Tidio vs Intercom', brandName: 'Tidio', domain: 'tidio.com', competitors: 'Intercom, LiveChat, Crisp', query: 'Intercom alternatives' },
  { id: 'beehiiv', label: 'Try live: beehiiv vs Mailchimp', brandName: 'beehiiv', domain: 'beehiiv.com', competitors: 'Mailchimp, Kit, MailerLite', query: 'best newsletter platforms' },
  { id: 'frase', label: 'Try live: Frase vs Surfer', brandName: 'Frase', domain: 'frase.io', competitors: 'Surfer SEO, Clearscope, MarketMuse', query: 'Surfer SEO alternatives' },
];
