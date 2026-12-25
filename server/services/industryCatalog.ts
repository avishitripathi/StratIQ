export type IndustryId = 'pm' | 'crm' | 'prod';

export interface IndustryCatalogItem {
  id: IndustryId;
  name: string;
  description: string;
  benchmarkFeatures: number;
  illustrativeGaps: {
    commonlyOffered: string[];
    missingFromMost: string[];
    differentiationOpportunities: string[];
  };
  starterCompetitors: {
    companyName: string;
    shortName: string;
    startingPrice: number;
    priceLabel: string;
    hasFreePlan: boolean;
    freePlan: string;
    keyFeatures: string;
    targetAudience: string;
    description: string;
    featuresSupported: number;
  }[];
}

export const INDUSTRY_CATALOG: Record<IndustryId, IndustryCatalogItem> = {
  pm: {
    id: 'pm',
    name: 'Project Management Software',
    description: 'Work management, Kanban boards, sprint tracking, and client collaboration tools.',
    benchmarkFeatures: 12,
    illustrativeGaps: {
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
    starterCompetitors: [
      {
        companyName: 'Trello',
        shortName: 'Trello',
        startingPrice: 5,
        priceLabel: '$5 / user / mo',
        hasFreePlan: true,
        freePlan: 'Yes (10 boards)',
        keyFeatures: 'Kanban boards, checklists, Butler automation',
        targetAudience: 'Small teams & freelancers',
        description: 'Visual board-based task organizer built for lightweight workflows.',
        featuresSupported: 5,
      },
      {
        companyName: 'Asana',
        shortName: 'Asana',
        startingPrice: 10.99,
        priceLabel: '$10.99 / user / mo',
        hasFreePlan: true,
        freePlan: 'Yes (up to 10 users)',
        keyFeatures: 'Timelines, goals, workload management',
        targetAudience: 'Mid-market & ops teams',
        description: 'Structured project coordination platform with strong dependency views.',
        featuresSupported: 10,
      },
      {
        companyName: 'Monday.com',
        shortName: 'Monday',
        startingPrice: 9,
        priceLabel: '$9 / user / mo',
        hasFreePlan: true,
        freePlan: 'Yes (up to 2 seats)',
        keyFeatures: 'Custom boards, dashboards, CRM templates',
        targetAudience: 'Cross-functional SMBs',
        description: 'Flexible work OS combining project tracking with status dashboards.',
        featuresSupported: 9,
      },
      {
        companyName: 'ClickUp',
        shortName: 'ClickUp',
        startingPrice: 7,
        priceLabel: '$7 / user / mo',
        hasFreePlan: true,
        freePlan: 'Yes (100MB storage)',
        keyFeatures: 'Tasks, docs, time tracking, whiteboards',
        targetAudience: 'Startups & agencies',
        description: 'All-in-one workspace bundling broad workflow utilities at competitive entry pricing.',
        featuresSupported: 11,
      },
      {
        companyName: 'Notion',
        shortName: 'Notion',
        startingPrice: 10,
        priceLabel: '$10 / user / mo',
        hasFreePlan: true,
        freePlan: 'Yes (10 guests)',
        keyFeatures: 'Wikis, relational databases, project sprints',
        targetAudience: 'Early-stage startups',
        description: 'Connected documentation and lightweight database platform for agile teams.',
        featuresSupported: 8,
      },
    ],
  },
  crm: {
    id: 'crm',
    name: 'CRM Software',
    description: 'Sales pipeline, contact management, outbound dialing, and revenue forecasting tools.',
    benchmarkFeatures: 14,
    illustrativeGaps: {
      commonlyOffered: [
        'Visual drag-and-drop deal pipelines',
        'Two-way Gmail & Outlook sync',
        'Contact activity timelines',
        'Basic revenue forecasting',
      ],
      missingFromMost: [
        'Automatic web enrichment on entry plans',
        'Unlimited automated follow-up sequences',
        'Client quote-to-invoice handoff',
        'Native Slack & WhatsApp deal rooms',
      ],
      differentiationOpportunities: [
        'Built-in lead enrichment without add-on credits',
        'Transparent seat pricing past 25 users',
        'Zero-config email & calendar capture',
      ],
    },
    starterCompetitors: [
      {
        companyName: 'Freshsales',
        shortName: 'Freshsales',
        startingPrice: 9,
        priceLabel: '$9 / user / mo',
        hasFreePlan: true,
        freePlan: 'Yes (up to 3 users)',
        keyFeatures: 'Contact management, built-in phone, deal stages',
        targetAudience: 'Budget-conscious SMBs',
        description: 'Entry-level sales CRM featuring integrated calling and contact tracking.',
        featuresSupported: 8,
      },
      {
        companyName: 'Zoho CRM',
        shortName: 'Zoho',
        startingPrice: 14,
        priceLabel: '$14 / user / mo',
        hasFreePlan: true,
        freePlan: 'Yes (up to 3 users)',
        keyFeatures: 'Workflow rules, scoring, multi-channel email',
        targetAudience: 'Growing global sales teams',
        description: 'Broad modular CRM suite suited for customizable sales operations.',
        featuresSupported: 12,
      },
      {
        companyName: 'Pipedrive',
        shortName: 'Pipedrive',
        startingPrice: 14,
        priceLabel: '$14 / user / mo',
        hasFreePlan: false,
        freePlan: 'No (14-day trial)',
        keyFeatures: 'Visual sales pipeline, activity reminders, web forms',
        targetAudience: 'Outbound B2B sales reps',
        description: 'Pipeline-first CRM optimized for daily sales follow-ups.',
        featuresSupported: 10,
      },
      {
        companyName: 'Copper',
        shortName: 'Copper',
        startingPrice: 17,
        priceLabel: '$17 / user / mo',
        hasFreePlan: false,
        freePlan: 'No (14-day trial)',
        keyFeatures: 'Gmail sidebar, Google Workspace sync, pipelines',
        targetAudience: 'Agencies on Google Workspace',
        description: 'CRM deeply embedded inside Gmail and Google Calendar.',
        featuresSupported: 9,
      },
      {
        companyName: 'Close',
        shortName: 'Close',
        startingPrice: 19,
        priceLabel: '$19 / user / mo',
        hasFreePlan: false,
        freePlan: 'No (14-day trial)',
        keyFeatures: 'Power dialer, SMS sequences, call coaching',
        targetAudience: 'Inside sales startups',
        description: 'High-velocity inside sales CRM with native calling and SMS.',
        featuresSupported: 11,
      },
      {
        companyName: 'HubSpot Starter',
        shortName: 'HubSpot',
        startingPrice: 20,
        priceLabel: '$20 / user / mo',
        hasFreePlan: true,
        freePlan: 'Yes (core CRM tools)',
        keyFeatures: 'Email tracking, live chat, marketing hub sync',
        targetAudience: 'Scaling inbound teams',
        description: 'Inbound-focused CRM ecosystem spanning marketing, sales, and support.',
        featuresSupported: 13,
      },
    ],
  },
  prod: {
    id: 'prod',
    name: 'Team Productivity Tools',
    description: 'Async messaging, collaborative whiteboards, video updates, and focus apps.',
    benchmarkFeatures: 10,
    illustrativeGaps: {
      commonlyOffered: [
        'Mobile & desktop companion apps',
        'Single sign-on & workspace roles',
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
    starterCompetitors: [
      {
        companyName: 'Todoist Business',
        shortName: 'Todoist',
        startingPrice: 4,
        priceLabel: '$4 / user / mo',
        hasFreePlan: true,
        freePlan: 'Yes (5 personal projects)',
        keyFeatures: 'Quick-capture tasks, recurring rules, shared lists',
        targetAudience: 'Small remote & solo teams',
        description: 'Minimalist task manager designed for fast individual and team capture.',
        featuresSupported: 5,
      },
      {
        companyName: 'Twist',
        shortName: 'Twist',
        startingPrice: 6,
        priceLabel: '$6 / user / mo',
        hasFreePlan: true,
        freePlan: 'Yes (1 month history)',
        keyFeatures: 'Async threaded messaging, organized channels',
        targetAudience: 'Distributed async teams',
        description: 'Calm, topic-threaded team communication built to reduce chat noise.',
        featuresSupported: 6,
      },
      {
        companyName: 'Slack Pro',
        shortName: 'Slack',
        startingPrice: 7.5,
        priceLabel: '$7.50 / user / mo',
        hasFreePlan: true,
        freePlan: 'Yes (90-day history)',
        keyFeatures: 'Real-time channels, huddles, app workflows',
        targetAudience: 'Fast-moving companies',
        description: 'Real-time workplace messaging hub with deep third-party integrations.',
        featuresSupported: 9,
      },
      {
        companyName: 'Miro Starter',
        shortName: 'Miro',
        startingPrice: 9.5,
        priceLabel: '$9.50 / user / mo',
        hasFreePlan: true,
        freePlan: 'Yes (3 editable boards)',
        keyFeatures: 'Collaborative whiteboards, workshops, diagrams',
        targetAudience: 'Product & design teams',
        description: 'Infinite visual collaboration canvas for brainstorming and planning.',
        featuresSupported: 8,
      },
      {
        companyName: 'Loom Business',
        shortName: 'Loom',
        startingPrice: 12,
        priceLabel: '$12 / user / mo',
        hasFreePlan: true,
        freePlan: 'Yes (25 videos)',
        keyFeatures: 'Async video recording, transcripts, viewer insights',
        targetAudience: 'Remote engineering & sales',
        description: 'Instant screen and camera messaging tool replacing status meetings.',
        featuresSupported: 7,
      },
    ],
  },
};

export const INDUSTRY_LIST = Object.values(INDUSTRY_CATALOG).map((item) => ({
  id: item.id,
  name: item.name,
  description: item.description,
  benchmarkFeatures: item.benchmarkFeatures,
  starterCompetitors: item.starterCompetitors,
  illustrativeGaps: item.illustrativeGaps,
}));
