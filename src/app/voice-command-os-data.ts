/* ------------------------------------------------------------------ */
/*  Voice Command OS static data aligned to Community Wealth Builders.    */
/* ------------------------------------------------------------------ */

export type CommandAgent = {
  id: string;
  name: string;
  focus: string;
  persona: string;
  mission: string;
  supportedChannels: string[];
  successIndicators: string[];
  serviceLevel: 'core' | 'extended' | 'rapid-response';
  availability: 'business-hours' | 'extended' | '24/7';
  communityImpact: string;
};

export type RoutingLane = {
  id: string;
  name: string;
  priority: 'critical' | 'standard' | 'emerging';
  description: string;
  lead: string;
  triggers: string[];
  handoffs: string[];
  indicators: string[];
  valuesAlignment: string;
};

export type CommandExample = {
  id: string;
  intent: string;
  command: string;
  agentId: string;
  laneId: string;
  outcome: string;
  tone: string;
  communityElement: string;
};

export type VoiceMetric = {
  id: string;
  name: string;
  description: string;
  currentValue: number;
  targetValue: number;
  units: string;
  cadence: 'daily' | 'weekly' | 'monthly';
  stewardship: string;
};

export type ImplementationPhase = {
  id: string;
  name: string;
  focus: string;
  durationWeeks: number;
  deliverables: string[];
  dependencies: string[];
  communityOutcomes: string[];
};

export const COMMAND_AGENTS: CommandAgent[] = [
  {
    id: 'neighborhood-guide',
    name: 'Neighborhood Guide',
    focus: 'Fielding inbound needs from community members and allies',
    persona: 'Warm, curious, patient',
    mission: 'Translate lived-experience priorities into coordinated actions.',
    supportedChannels: ['voice', 'sms', 'web-chat'],
    successIndicators: [
      'First-contact resolution within 12 minutes',
      'Resource referrals matched to resident requests',
      'Continuous empathy score ≥ 4.7/5',
    ],
    serviceLevel: 'extended',
    availability: 'extended',
    communityImpact: 'Amplifies Community Wealth Builders’ block-by-block presence.',
  },
  {
    id: 'chain-office-operator',
    name: 'Chain Office Operator',
    focus: 'Supporting internal teams in grant reporting, scheduling, and follow-ups',
    persona: 'Precise, proactive, equity-oriented',
    mission: 'Keep the operations backbone humming so people stay in service.',
    supportedChannels: ['voice', 'teams', 'email'],
    successIndicators: [
      'Routing accuracy above 98%',
      'Document automation reductions ≥ 25%',
      'SLA compliance across lanes',
    ],
    serviceLevel: 'core',
    availability: 'business-hours',
    communityImpact: 'Reinvests efficiency gains in job-creating community programs.',
  },
  {
    id: 'investment-sensei',
    name: 'Investment Sensei',
    focus: 'Querying capital planning, impact metrics, and partnership data',
    persona: 'Analytical, optimistic, veteran community strategist',
    mission: 'Surface capital sources that honor community ownership.',
    supportedChannels: ['voice', 'api', 'dashboard'],
    successIndicators: [
      'Insight generation under 3 minutes',
      'Scenario coverage for 3+ impact dimensions',
      'Decision confidence score ≥ 90%',
    ],
    serviceLevel: 'rapid-response',
    availability: '24/7',
    communityImpact: 'Connects decision-makers to inclusive wealth-building levers.',
  },
];

export const ROUTING_LANES: RoutingLane[] = [
  {
    id: 'community-intake',
    name: 'Community Intake & Triage',
    priority: 'critical',
    description:
      'Surface urgent needs (employment, finance, care) and ensure neighbors reach the right squad.',
    lead: 'Community Wealth Builders intake team',
    triggers: ['voice:help me', 'sms:need assistance', 'web:request navigator'],
    handoffs: ['case-management', 'neighbor-to-neighbor', 'funding-advisory'],
    indicators: ['Average wait ≤ 2 minutes', 'Closed referrals ≥ 3 per day'],
    valuesAlignment: 'Advances mutual aid and worker-led priority setting.',
  },
  {
    id: 'operations-bureau',
    name: 'Operations Bureau',
    priority: 'standard',
    description:
      'Coordinate scheduling, compliance, and reporting for cohousing, co-ops, and service teams.',
    lead: 'Ops leadership team',
    triggers: ['voice:log report', 'email:approve schedule', 'dashboard:sync'],
    handoffs: ['finance', 'legal', 'hiring'],
    indicators: ['Reports filed on time', 'Schedules confirmed ≥ 95%'],
    valuesAlignment: 'Demonstrates accountable stewardship across shared infrastructure.',
  },
  {
    id: 'strategic-investments',
    name: 'Strategic Investments & Learning',
    priority: 'emerging',
    description:
      'Answer impact projections, grant readiness questions, and co-investment scenarios.',
    lead: 'Strategy & impact team',
    triggers: ['voice:what if', 'dashboard:simulate'],
    handoffs: ['board-briefing', 'community-council', 'financial-partnerships'],
    indicators: ['Impact model refresh each quarter', 'New partner briefings > 2/month'],
    valuesAlignment: 'Elevates community knowledge as capital intelligence.',
  },
];

export const COMMAND_EXAMPLES: CommandExample[] = [
  {
    id: 'cafe-onboarding',
    intent: 'New member orientation',
    command: 'Hey Operator, walk me through how to join the co-op cafe program.',
    agentId: 'neighborhood-guide',
    laneId: 'community-intake',
    outcome: 'Provides spoken checklist, contact info, and next steps within 30 seconds.',
    tone: 'Friendly and affirming',
    communityElement: 'Neighborhood navigator & co-op orientation',
  },
  {
    id: 'grant-report',
    intent: 'Reporting support',
    command: 'Operator, summarize last quarter’s job creation metrics for the grant review.',
    agentId: 'chain-office-operator',
    laneId: 'operations-bureau',
    outcome: 'Generates annotated summary highlighting jobs, wages, and local procurement.',
    tone: 'Confident and precise',
    communityElement: 'Accountability to funders and workers',
  },
  {
    id: 'capital-scan',
    intent: 'Investment readiness',
    command: 'Sensei, compare two co-living pilots and explain the equity impact.',
    agentId: 'investment-sensei',
    laneId: 'strategic-investments',
    outcome: 'Returns weighted impact estimate, community voice inclusion notes, and action items.',
    tone: 'Reflective and strategic',
    communityElement: 'Community Wealth Builders’ capital strategy',
  },
];

export const VOICE_METRICS: VoiceMetric[] = [
  {
    id: 'response-speed',
    name: 'Response Speed',
    description: 'Average time from command reception to delivery of actionable guidance.',
    currentValue: 8,
    targetValue: 5,
    units: 'seconds',
    cadence: 'daily',
    stewardship: 'Engineering + Experience team',
  },
  {
    id: 'trust-score',
    name: 'Trust Score',
    description: 'Resident-rated trust in the AI operator’s guidance during interactions.',
    currentValue: 4.6,
    targetValue: 4.8,
    units: 'scale 1-5',
    cadence: 'weekly',
    stewardship: 'Community Feedback Council',
  },
  {
    id: 'handoff-rate',
    name: 'Successful Handoff Rate',
    description: 'Percentage of commands that reach the right human team or lane before escalation.',
    currentValue: 92,
    targetValue: 97,
    units: 'percent',
    cadence: 'monthly',
    stewardship: 'Operations Bureau',
  },
];

export const IMPLEMENTATION_PHASES: ImplementationPhase[] = [
  {
    id: 'phase-1',
    name: 'Voice Foundations',
    focus: 'Define personas, intents, and infrastructure for reliable voice capture.',
    durationWeeks: 4,
    deliverables: [
      'Voice command glossary aligned to CWBs mission',
      'Media integration + transcription pipeline baseline',
      'Pilot routing lanes with fallback policies',
    ],
    dependencies: ['Voice UX research', 'Systems integration readiness'],
    communityOutcomes: ['Residents hear themselves reflected in onboarding narrative'],
  },
  {
    id: 'phase-2',
    name: 'Operational Intelligence',
    focus: 'Surface metrics, lane instrumentation, and agent response training.',
    durationWeeks: 6,
    deliverables: [
      'Metric dashboard with real-time trust + speed tracking',
      'Routing lane automation for intake, ops, and investments',
      'Agent personas tuned with community language samples',
    ],
    dependencies: ['Phase-1 completion', 'Metrics data sources'],
    communityOutcomes: ['Operations teams can tell residents what changed and why'],
  },
  {
    id: 'phase-3',
    name: 'Community Expansion',
    focus: 'Scale lanes, integrate storytelling, and build stewarded ownership.',
    durationWeeks: 5,
    deliverables: [
      'Training for community council on using dashboards + voice lanes',
      'Tooling for participatory update requests',
      'Story-backed readiness handoff from builders to stewards',
    ],
    dependencies: ['Phase-2 sign-off', 'Community council availability'],
    communityOutcomes: [
      'Community Wealth Builders teams can lead future enhancements',
      'Success stories documented and shared across squads',
    ],
  },
];
