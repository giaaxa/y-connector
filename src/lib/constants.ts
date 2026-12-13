/** Skills used for directory filters and profile tagging. */
export const SKILL_OPTIONS = [
  "AI",
  "Software engineering",
  "Data science",
  "Business development",
  "Digital marketing",
  "Finance",
  "Product management",
  "Design",
  "Startup founders",
];

/** Interests offered on the application and profile forms. */
/** Areas members and mentors can join as prototyping / training teams. */
export const PROTOTYPE_TEAM_OPTIONS = [
  "Algo trading",
  "Agentic AI",
  "Vibe coding",
  "P2P marketplaces",
  "Digital marketing",
  "Digital twins",
  "Digital assets",
  "Blockchain & distributed ledger",
  "Personal robots",
] as const;

/** Most teammates an applicant can list when joining as a team. */
export const MAX_TEAMMATES = 5;

/** Character limit for the short "other", background and skills answers. */
export const SHORT_ANSWER_MAX = 100;

export const INTEREST_OPTIONS = [
  "AI & Automation",
  "Building Startups",
  "FinTech & Digital Payments",
  "Funding & Investment Education",
  "Marketing & Growth",
  "Software engineering",
  "Data science",
  "Design",
  "Product management",
  "Finding a co-founder",
  "Mentoring",
];

/** Minimum sponsorship, in pounds. */
export const SPONSOR_MIN_POUNDS = 500;

/**
 * Sliding scale of support (partners page). DRAFT descriptions — confirm with
 * the founding team. Nothing here offers investment returns or financial rewards.
 */
export const PARTNER_LEVELS = [
  { key: "champion", title: "Champion", body: "Spread the word, open doors and cheer the community on.", gives: "Time and voice", gets: "Updates, event invites and a thank-you on our site" },
  { key: "trustee", title: "Trustee", body: "Help guide Y Connector's direction, governance and long-term plans.", gives: "Experience and oversight", gets: "A seat at the table on how the community grows" },
  { key: "tech-mentor", title: "Tech Mentor", body: "Guide a prototyping or training team in your area of expertise.", gives: "A few hours a month", gets: "Early sight of emerging talent and ideas" },
  { key: "vc-seed-corn", title: "VC Seed Corn", body: "Back members' prototypes with early seed-corn funding, dealing directly with founders.", gives: "Early-stage capital, on your own terms", gets: "First look at the prototype listing and demo showcase" },
  { key: "private-donor", title: "Private Donor", body: "Give to fund places, prizes and events for young builders.", gives: "A donation", gets: "Recognition, event invites and an annual impact update" },
  { key: "industry-partner", title: "Industry Partner & Sponsor", body: "Sponsor programmes and events, recruit talent and set real-world briefs.", gives: `Sponsorship from £${SPONSOR_MIN_POUNDS}`, gets: "Brand presence, talent access and a tailored package", href: "/sponsors" },
  { key: "gov-ngo", title: "Local Government & NGO Partner", body: "Work with us on local skills, inclusion and enterprise programmes.", gives: "Programmes, venues or reach", gets: "A grassroots partner reaching young people directly" },
] as const;
