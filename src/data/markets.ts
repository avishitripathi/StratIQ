import { IndustryDataset, IndustryId, MarketReport } from '../types';

export const INITIAL_INDUSTRIES: Record<IndustryId, IndustryDataset> = {
  pm: {
    id: 'pm',
    name: 'Project Management Software',
    benchmarkFeatures: 12,
    opportunitiesCount: 4,
    defaultSelectedIds: ['pm-trello', 'pm-clickup'],
    competitors: [
      {
        id: 'pm-trello',
        name: 'Trello',
        shortName: 'Trello',
        priceMonthly: 5,
        priceLabel: '$5 / user / mo',
        freePlan: 'Yes (10 boards)',
        hasFreePlan: true,
        keyFeatures: 'Kanban boards, checklists, Butler automation',
        targetAudience: 'Small teams & freelancers',
        featuresSupported: 5,
      },
      {
        id: 'pm-asana',
        name: 'Asana',
        shortName: 'Asana',
        priceMonthly: 10.99,
        priceLabel: '$10.99 / user / mo',
        freePlan: 'Yes (up to 10 users)',
        hasFreePlan: true,
        keyFeatures: 'Timelines, goals, workload management',
        targetAudience: 'Mid-market & ops teams',
        featuresSupported: 10,
      },
      {
        id: 'pm-monday',
        name: 'Monday.com',
        shortName: 'Monday',
        priceMonthly: 9,
        priceLabel: '$9 / user / mo',
        freePlan: 'Yes (up to 2 seats)',
        hasFreePlan: true,
        keyFeatures: 'Custom boards, dashboards, CRM templates',
        targetAudience: 'Cross-functional SMBs',
        featuresSupported: 9,
      },
      {
        id: 'pm-clickup',
        name: 'ClickUp',
        shortName: 'ClickUp',
        priceMonthly: 7,
        priceLabel: '$7 / user / mo',
        freePlan: 'Yes (100MB storage)',
        hasFreePlan: true,
        keyFeatures: 'Tasks, docs, time tracking, whiteboards',
        targetAudience: 'Startups & agencies',
        featuresSupported: 11,
      },
      {
        id: 'pm-notion',
        name: 'Notion',
        shortName: 'Notion',
        priceMonthly: 10,
        priceLabel: '$10 / user / mo',
        freePlan: 'Yes (10 guests)',
        hasFreePlan: true,
        keyFeatures: 'Wikis, relational databases, project sprints',
        targetAudience: 'Early-stage startups',
        featuresSupported: 8,
      },
    ],
    overviewHighlights: [
      {
        kicker: 'Most Features',
        tone: 'primary',
        title: 'ClickUp leads with 11 of 12 features',
        description:
          'Includes docs, time tracking, and whiteboards, though users report a steeper learning curve.',
      },
      {
        kicker: 'Lowest Pricing',
        tone: 'success',
        title: 'Trello starts at $5 / user / mo',
        description:
          'Most affordable entry tier, ideal for small teams needing simple Kanban boards.',
      },
      {
        kicker: 'Missing Features',
        tone: 'warning',
        title: 'Free client portals are widely absent',
        description:
          'Most competitors charge extra seats for external client reviews and simple budget tracking.',
      },
    ],
    featureGaps: {
      commonlyOffered: [
        'Kanban & list task views',
        'Basic Slack & Google Drive sync',
        'Team comments & mentions',
        'Mobile companion apps',
      ],
      missingFromMost: [
        'Free external client guest portals',
        'Built-in project profitability & invoicing',
        'Simple 1-click timeline sharing',
        'AI delay alerts on starter plans',
      ],
      differentiationOpportunities: [
        'Unlimited free client review links',
        '5-minute agency project templates',
        'Transparent flat-rate team pricing',
      ],
    },
    recommendations: [
      {
        id: 'pm-rec-1',
        title: 'Price at $8–$9/user with Free Client Guests',
        priority: 'High Priority',
        description:
          'Stay near the $8.40 market average while removing per-seat fees for external clients—a top pain point for agencies using Asana and Monday.com.',
      },
      {
        id: 'pm-rec-2',
        title: 'Focus on Simplicity Over Feature Bloat',
        priority: 'High Priority',
        description:
          'While ClickUp offers 11/12 features, small teams frequently churn due to setup complexity. Offer a clean 5-minute onboarding flow.',
      },
      {
        id: 'pm-rec-3',
        title: 'Add Lightweight Budget & Retainer Tracking',
        priority: 'Medium Priority',
        description:
          'Help small service businesses track hours against project budgets without needing a separate finance tool.',
      },
      {
        id: 'pm-rec-4',
        title: 'Offer 1-Click Trello & Notion Import',
        priority: 'Low Priority',
        description:
          "Make it effortless for teams outgrowing Trello's 10-board free limit to migrate their existing boards in seconds.",
      },
    ],
  },
  crm: {
    id: 'crm',
    name: 'CRM Software',
    benchmarkFeatures: 14,
    opportunitiesCount: 5,
    defaultSelectedIds: ['crm-hubspot', 'crm-pipedrive'],
    competitors: [
      {
        id: 'crm-freshsales',
        name: 'Freshsales',
        shortName: 'Freshsales',
        priceMonthly: 9,
        priceLabel: '$9 / user / mo',
        freePlan: 'Yes (up to 3 users)',
        hasFreePlan: true,
        keyFeatures: 'Contact management, built-in phone, deal stages',
        targetAudience: 'Budget-conscious SMBs',
        featuresSupported: 8,
      },
      {
        id: 'crm-zoho',
        name: 'Zoho CRM',
        shortName: 'Zoho',
        priceMonthly: 14,
        priceLabel: '$14 / user / mo',
        freePlan: 'Yes (up to 3 users)',
        hasFreePlan: true,
        keyFeatures: 'Workflow rules, scoring, multi-channel email',
        targetAudience: 'Growing global sales teams',
        featuresSupported: 12,
      },
      {
        id: 'crm-pipedrive',
        name: 'Pipedrive',
        shortName: 'Pipedrive',
        priceMonthly: 14,
        priceLabel: '$14 / user / mo',
        freePlan: 'No (14-day trial)',
        hasFreePlan: false,
        keyFeatures: 'Visual sales pipeline, activity reminders, web forms',
        targetAudience: 'Outbound B2B sales reps',
        featuresSupported: 10,
      },
      {
        id: 'crm-copper',
        name: 'Copper',
        shortName: 'Copper',
        priceMonthly: 17,
        priceLabel: '$17 / user / mo',
        freePlan: 'No (14-day trial)',
        hasFreePlan: false,
        keyFeatures: 'Gmail sidebar, Google Workspace sync, pipelines',
        targetAudience: 'Agencies on Google Workspace',
        featuresSupported: 9,
      },
      {
        id: 'crm-close',
        name: 'Close',
        shortName: 'Close',
        priceMonthly: 19,
        priceLabel: '$19 / user / mo',
        freePlan: 'No (14-day trial)',
        hasFreePlan: false,
        keyFeatures: 'Power dialer, SMS sequences, call coaching',
        targetAudience: 'Inside sales startups',
        featuresSupported: 11,
      },
      {
        id: 'crm-hubspot',
        name: 'HubSpot Starter',
        shortName: 'HubSpot',
        priceMonthly: 20,
        priceLabel: '$20 / user / mo',
        freePlan: 'Yes (core CRM tools)',
        hasFreePlan: true,
        keyFeatures: 'Email tracking, live chat, marketing hub sync',
        targetAudience: 'Scaling inbound teams',
        featuresSupported: 13,
      },
    ],
    overviewHighlights: [
      {
        kicker: 'Most Features',
        tone: 'primary',
        title: 'HubSpot Starter leads with 13 of 14 features',
        description:
          'Strong inbound ecosystem and free core CRM, though renewal tiers scale sharply past starter seats.',
      },
      {
        kicker: 'Lowest Pricing',
        tone: 'success',
        title: 'Freshsales starts at $9 / user / mo',
        description:
          'Entry-level pricing with built-in phone tools makes it accessible for small outbound teams.',
      },
      {
        kicker: 'Missing Features',
        tone: 'warning',
        title: 'Predictable pricing after 10+ seats is rare',
        description:
          'Half the vendors omit free tiers and lock automated email sequences behind mid-tier upgrades.',
      },
    ],
    featureGaps: {
      commonlyOffered: [
        'Visual drag-and-drop deal pipelines',
        'Two-way Gmail & Outlook sync',
        'Contact activity timelines',
        'Basic revenue forecasting',
      ],
      missingFromMost: [
        'Automatic LinkedIn & web enrichment on entry plans',
        'No-limit automated follow-up sequences',
        'Client quote-to-invoice handoff',
        'Native WhatsApp & Slack deal rooms',
      ],
      differentiationOpportunities: [
        'Built-in lead enrichment without add-on credits',
        'Transparent seat pricing past 25 users',
        'Zero-config email & calendar capture',
      ],
    },
    recommendations: [
      {
        id: 'crm-rec-1',
        title: 'Bundle Lead Enrichment at $14–$16/user',
        priority: 'High Priority',
        description:
          'Match Zoho and Pipedrive pricing while including contact enrichment that rivals sell as costly third-party add-ons.',
      },
      {
        id: 'crm-rec-2',
        title: 'Keep a Generous Free Plan for 5 Users',
        priority: 'High Priority',
        description:
          'Pipedrive, Copper, and Close require trials only; a 5-seat free tier captures founder-led teams early.',
      },
      {
        id: 'crm-rec-3',
        title: 'Publish Flat Upgrade Pricing',
        priority: 'Medium Priority',
        description:
          'Avoid steep jumps between starter and pro plans to win teams frustrated by HubSpot seat scaling.',
      },
      {
        id: 'crm-rec-4',
        title: 'Add 1-Click Spreadsheet & HubSpot Import',
        priority: 'Low Priority',
        description:
          'Reduce switching friction with automated field mapping for CSV lead lists and existing deal notes.',
      },
    ],
  },
  prod: {
    id: 'prod',
    name: 'Team Productivity Tools',
    benchmarkFeatures: 10,
    opportunitiesCount: 3,
    defaultSelectedIds: ['prod-slack', 'prod-miro'],
    competitors: [
      {
        id: 'prod-todoist',
        name: 'Todoist Business',
        shortName: 'Todoist',
        priceMonthly: 4,
        priceLabel: '$4 / user / mo',
        freePlan: 'Yes (5 personal projects)',
        hasFreePlan: true,
        keyFeatures: 'Quick-capture tasks, recurring rules, shared lists',
        targetAudience: 'Small remote & solo teams',
        featuresSupported: 5,
      },
      {
        id: 'prod-twist',
        name: 'Twist',
        shortName: 'Twist',
        priceMonthly: 6,
        priceLabel: '$6 / user / mo',
        freePlan: 'Yes (1 month history)',
        hasFreePlan: true,
        keyFeatures: 'Async threaded messaging, organized channels',
        targetAudience: 'Distributed async teams',
        featuresSupported: 6,
      },
      {
        id: 'prod-slack',
        name: 'Slack Pro',
        shortName: 'Slack',
        priceMonthly: 7.5,
        priceLabel: '$7.50 / user / mo',
        freePlan: 'Yes (90-day history)',
        hasFreePlan: true,
        keyFeatures: 'Real-time channels, huddles, app workflows',
        targetAudience: 'Fast-moving companies',
        featuresSupported: 9,
      },
      {
        id: 'prod-miro',
        name: 'Miro Starter',
        shortName: 'Miro',
        priceMonthly: 9.5,
        priceLabel: '$9.50 / user / mo',
        freePlan: 'Yes (3 editable boards)',
        hasFreePlan: true,
        keyFeatures: 'Collaborative whiteboards, workshops, diagrams',
        targetAudience: 'Product & design teams',
        featuresSupported: 8,
      },
      {
        id: 'prod-loom',
        name: 'Loom Business',
        shortName: 'Loom',
        priceMonthly: 12,
        priceLabel: '$12 / user / mo',
        freePlan: 'Yes (25 videos)',
        hasFreePlan: true,
        keyFeatures: 'Async video recording, transcripts, viewer insights',
        targetAudience: 'Remote engineering & sales',
        featuresSupported: 7,
      },
    ],
    overviewHighlights: [
      {
        kicker: 'Most Features',
        tone: 'primary',
        title: 'Slack Pro leads with 9 of 10 features',
        description:
          'Deepest third-party app ecosystem and instant huddles, though high notification noise remains a common complaint.',
      },
      {
        kicker: 'Lowest Pricing',
        tone: 'success',
        title: 'Todoist Business starts at $4 / user / mo',
        description:
          'Fast, lightweight task capture with minimal setup overhead for small collaborative groups.',
      },
      {
        kicker: 'Missing Features',
        tone: 'warning',
        title: 'Unified async docs + video are fragmented',
        description:
          'Most teams still stitch together three separate subscriptions for messaging, whiteboards, and screen clips.',
      },
    ],
    featureGaps: {
      commonlyOffered: [
        'Mobile & desktop companion apps',
        'Single sign-on (SSO) & workspace roles',
        'Google & Microsoft calendar sync',
        'Shareable external links',
      ],
      missingFromMost: [
        'Unified search across chat, docs & video clips',
        'Built-in meeting-free focus schedules',
        'Native decision logs tied to threads',
        'Unlimited searchable history on low tiers',
      ],
      differentiationOpportunities: [
        'Combine async video updates with structured notes',
        'Quiet-by-default notification digests',
        'Single predictable bundle replacing 3 tools',
      ],
    },
    recommendations: [
      {
        id: 'prod-rec-1',
        title: 'Position as an Async Hub at $7–$8/user',
        priority: 'High Priority',
        description:
          'Undercut standalone Loom and Miro seats by pairing lightweight threads with embedded clips and notes.',
      },
      {
        id: 'prod-rec-2',
        title: 'Include Unlimited Message & File History',
        priority: 'High Priority',
        description:
          'Directly address frustration with Slack 90-day and Twist 1-month caps on free and entry tiers.',
      },
      {
        id: 'prod-rec-3',
        title: 'Add Automatic Meeting Summary Digests',
        priority: 'Medium Priority',
        description:
          'Help distributed teams turn brief video updates into searchable written action items without manual note-taking.',
      },
    ],
  },
};

export const INDUSTRY_ORDER: IndustryId[] = ['pm', 'crm', 'prod'];

export const INITIAL_REPORTS: MarketReport[] = [
  {
    id: 'rep-pm-benchmark',
    title: 'Project Management Competitor Benchmark',
    industryId: 'pm',
    industryName: INITIAL_INDUSTRIES.pm.name,
    date: 'Dec 25, 2026',
    summary:
      'Side-by-side pricing, free plan availability, and capability benchmark across 5 leading project management platforms.',
    isPrimaryHighlight: true,
    competitorsSnapshot: INITIAL_INDUSTRIES.pm.competitors,
    benchmarkFeatures: INITIAL_INDUSTRIES.pm.benchmarkFeatures,
    featureGaps: INITIAL_INDUSTRIES.pm.featureGaps,
    recommendations: INITIAL_INDUSTRIES.pm.recommendations,
  },
  {
    id: 'rep-q4-gaps',
    title: 'Q4 SaaS Pricing & Feature Gaps',
    industryId: 'pm',
    industryName: INITIAL_INDUSTRIES.pm.name,
    date: 'Dec 10, 2026',
    summary:
      'Quarterly breakdown of entry-tier pricing shifts, guest portal limitations, and high-priority differentiation moves.',
    competitorsSnapshot: INITIAL_INDUSTRIES.pm.competitors,
    benchmarkFeatures: INITIAL_INDUSTRIES.pm.benchmarkFeatures,
    featureGaps: INITIAL_INDUSTRIES.pm.featureGaps,
    recommendations: INITIAL_INDUSTRIES.pm.recommendations,
  },
  {
    id: 'rep-crm-smb',
    title: 'SMB CRM Entry Opportunity Summary',
    industryId: 'crm',
    industryName: INITIAL_INDUSTRIES.crm.name,
    date: 'Nov 22, 2026',
    summary:
      'Competitive review of 6 CRM platforms serving small business teams, highlighting flat pricing and enrichment gaps.',
    competitorsSnapshot: INITIAL_INDUSTRIES.crm.competitors,
    benchmarkFeatures: INITIAL_INDUSTRIES.crm.benchmarkFeatures,
    featureGaps: INITIAL_INDUSTRIES.crm.featureGaps,
    recommendations: INITIAL_INDUSTRIES.crm.recommendations,
  },
];

export function formatCurrency(value: number): string {
  return `$${value.toFixed(2)}`;
}

export function formatShortPrice(value: number): string {
  if (Number.isInteger(value)) {
    return `$${value}`;
  }
  return `$${value.toFixed(2)}`;
}

export function parsePriceInput(raw: string): { priceMonthly: number; priceLabel: string } {
  const cleaned = raw.trim();
  const match = cleaned.match(/[\d]+(?:\.[\d]{1,2})?/);
  const numeric = match ? Math.max(0, parseFloat(match[0])) : 0;
  const label = cleaned
    ? cleaned.includes('/')
      ? cleaned.startsWith('$')
        ? cleaned
        : `$${cleaned}`
      : `$${numeric % 1 === 0 ? numeric : numeric.toFixed(2)} / user / mo`
    : '$15 / user / mo';

  return {
    priceMonthly: match ? numeric : 15,
    priceLabel: label,
  };
}
