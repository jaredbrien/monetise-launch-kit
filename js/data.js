/* Monetise Launch Kit beta — templates and SAMPLE data.
   Templates come from the Monetise playbooks (Offer Launches, Pilot Launch,
   Webinar Launch, Launch Metrics) and the Notion Launch Board.
   Creators, launches and people are invented sample data. */
window.M = window.M || {};
(function (M) {

M.PHASES = [
  { id: 'setup', n: 0, name: 'Setup' },
  { id: 'build', n: 1, name: 'Build-Up' },
  { id: 'invite', n: 2, name: 'Invitation' },
  { id: 'antic', n: 3, name: 'Anticipation' },
  { id: 'reveal', n: 4, name: 'Reveal' },
  { id: 'convert', n: 5, name: 'Conversion' },
  { id: 'urgency', n: 6, name: 'Urgency' },
  { id: 'debrief', n: 7, name: 'Debrief' }
];

M.LAUNCH_TYPES = {
  pilot: {
    name: 'Pilot Launch',
    short: 'Pilot',
    summary: 'Instagram posts and stories → optional landing page with VSL → WhatsApp group → nurture → offer drop (Whop link) → DMs to non-buyers.',
    stages: ['Instagram content', 'Landing page (optional)', 'WhatsApp group', 'Offer drop', 'Whop checkout', 'DM follow-up']
  },
  webinar: {
    name: 'Webinar Launch',
    short: 'Webinar',
    summary: 'Instagram stories → WhatsApp group (directly or via a free-value landing page) → nurture → Zoom masterclass → pitch → Whop link → DMs to non-buyers.',
    stages: ['Instagram content', 'Landing page (optional)', 'WhatsApp group', 'Zoom masterclass', 'Pitch', 'Whop checkout', 'DM follow-up']
  }
};

/* Default task board — copied from the Notion Launch Board template.
   "(Pilot)" / "(Webinar)" tasks only load for that launch type. */
M.DEFAULT_TASKS = [
  ['setup', 'Both', 'Kickoff call done, this board filled in'],
  ['setup', 'Both', 'Offer confirmed and priced'],
  ['setup', 'Both', 'Cart open and cart close dates locked'],
  ['setup', 'You', 'Launch strategy chosen from the audience read'],
  ['setup', 'You', 'WhatsApp group created, invite link tested'],
  ['setup', 'You', 'Whop checkout live, tested with a real buy'],
  ['setup', 'You', 'Campaign DNA filled in on Ghostwriter'],
  ['build', 'You', "Build-up stories drafted, creator's voice"],
  ['build', 'Creator', 'Build-up stories approved'],
  ['build', 'Creator', 'Stories posted on schedule'],
  ['build', 'You', 'Replies and answers saved for the FAQ'],
  ['invite', 'You', 'Invitation stories written, link in every one'],
  ['invite', 'Creator', 'Invitation stories approved and posted daily'],
  ['invite', 'You', 'Group joins tracked against the target each day'],
  ['antic', 'Creator', 'Welcome message sent the day the group opens'],
  ['antic', 'You', 'Daily group messages written and approved'],
  ['antic', 'You', 'Questions in the group collected for the FAQ'],
  ['antic', 'You', 'Reveal message or joining link ready to send'],
  ['reveal', 'Creator', 'Reveal message or voice note recorded (Pilot)'],
  ['reveal', 'Both', 'Masterclass, slides and hosting ready (Webinar)'],
  ['reveal', 'Creator', 'Reveal delivered at the day and time promised'],
  ['reveal', 'Creator', 'Cart opened, link at the top and bottom'],
  ['reveal', 'You', 'Replay ready to send the next day (Webinar)'],
  ['convert', 'Creator', 'Replay sent to the group (Webinar)'],
  ['convert', 'You', 'One objection message per day, approved'],
  ['convert', 'Creator', 'DMs to everyone who engaged and did not buy'],
  ['convert', 'You', 'Sales logged daily against the target'],
  ['urgency', 'Creator', 'Filtering question posted in the group'],
  ['urgency', 'You', 'Countdown written: 24h, 12h, 2h, closed'],
  ['urgency', 'Creator', 'Countdown messages sent at the promised hours'],
  ['urgency', 'Both', 'Cart closed on time, links removed everywhere'],
  ['debrief', 'You', 'Scoreboard filled in'],
  ['debrief', 'Both', 'Debrief call with the creator'],
  ['debrief', 'Creator', 'Buyers welcomed and onboarded'],
  ['debrief', 'Both', 'Next launch date pencilled in']
];

M.CHECKPOINTS = ['Kickoff', 'Content sign-off', 'Pre-launch check', 'Cart open check-in', 'Debrief'];

/* Schedule templates. day = launch day number (Day 1 = Build-Up starts).
   Pilot: fixed 14-day structure from the Pilot Launch playbook (cart opens Day 10,
   closes midnight end of Day 13). Webinar: day counts from the Webinar Launch playbook
   (masterclass Day 15, cart closes end of Day 21); operators adjust dates with the creator. */
M.SCHEDULE = {
  pilot: {
    cartOpenDay: 10, cartCloseDay: 13, openTime: '12:00',
    phaseDays: { setup: -6, build: 1, invite: 5, antic: 7, reveal: 10, convert: 12, urgency: 13, debrief: 19 },
    phaseStart: { setup: -10, build: 1, invite: 5, antic: 7, reveal: 10, convert: 10, urgency: 13, debrief: 14 },
    milestones: [
      { key: 'warmup', day: -6, time: '09:00', title: 'WhatsApp SIM bought and registered, warm-up begins', type: 'Action', phase: 'setup' },
      { key: 'build', day: 1, time: '09:00', title: 'Build-Up starts', type: 'Milestone', phase: 'build' },
      { key: 'group', day: 5, time: '09:00', title: 'WhatsApp group opens', type: 'Milestone', phase: 'invite' },
      { key: 'antic', day: 7, time: '18:00', title: 'Anticipation starts', type: 'Milestone', phase: 'antic' },
      { key: 'open', day: 10, time: '12:00', title: 'Reveal and cart opens', type: 'Milestone', phase: 'reveal' },
      { key: 'dms', day: 12, time: '10:00', title: 'DM follow-up begins', type: 'Milestone', phase: 'convert' },
      { key: 'urgency', day: 13, time: '00:00', title: 'Urgency countdown starts', type: 'Milestone', phase: 'urgency' },
      { key: 'close', day: 13, time: '23:59', title: 'Cart closes', type: 'Milestone', phase: 'urgency' }
    ],
    content: [
      [1, '09:00', 'Story Sequence 1: The Demand Test', 'build'],
      [4, '09:00', 'Story Sequence 2: Screenshots and Q&A box', 'build'],
      [5, '09:00', 'Invitation story: The Announcement (group link)', 'invite'],
      [7, '09:00', 'Story Sequence 3: The Most Wanted Piece', 'build'],
      [7, '18:00', 'Group message 1: Welcome and offer name', 'antic'],
      [10, '11:00', 'Group message 2: The Full Reveal (video or voice note)', 'reveal'],
      [10, '12:00', "Group message 3: It's Open (link top and bottom)", 'convert'],
      [12, '10:00', 'Filtering question in the group', 'convert'],
      [13, '00:00', 'Countdown: 24 hours left', 'urgency'],
      [13, '12:00', 'Countdown: 12 hours left', 'urgency'],
      [13, '18:00', 'Countdown: 6 hours left', 'urgency'],
      [13, '22:00', 'Countdown: 2 hours left', 'urgency'],
      [13, '23:59', 'Countdown: Enrolment closed', 'urgency'],
      [14, '09:00', 'DM 5: Check-in to non-buyers', 'debrief'],
      [14, '16:00', 'DM 6: Last call (only if a real slot exists)', 'debrief']
    ],
    checkpoints: [-10, -3, -1, 10, 19]
  },
  webinar: {
    cartOpenDay: 15, cartCloseDay: 21, openTime: '19:00',
    phaseDays: { setup: -7, build: 1, invite: 8, antic: 12, reveal: 15, convert: 20, urgency: 21, debrief: 26 },
    phaseStart: { setup: -10, build: 1, invite: 8, antic: 12, reveal: 15, convert: 15, urgency: 21, debrief: 22 },
    milestones: [
      { key: 'build', day: 1, time: '09:00', title: 'Build-Up starts', type: 'Milestone', phase: 'build' },
      { key: 'invite', day: 8, time: '09:00', title: 'Invitation starts, WhatsApp group link live', type: 'Milestone', phase: 'invite' },
      { key: 'antic', day: 12, time: '18:00', title: 'Anticipation starts in the group', type: 'Milestone', phase: 'antic' },
      { key: 'open', day: 15, time: '19:00', title: 'Masterclass live on Zoom, cart opens', type: 'Milestone', phase: 'reveal' },
      { key: 'replay', day: 16, time: '12:00', title: 'Replay sent to the group', type: 'Milestone', phase: 'convert' },
      { key: 'urgency', day: 21, time: '00:00', title: 'Urgency countdown starts', type: 'Milestone', phase: 'urgency' },
      { key: 'close', day: 21, time: '23:59', title: 'Cart closes', type: 'Milestone', phase: 'urgency' }
    ],
    content: [
      [1, '09:00', 'Build-Up story: name the problem', 'build'], [2, '09:00', 'Build-Up story: creator moment', 'build'],
      [3, '09:00', 'Build-Up story: poll / question box', 'build'], [4, '09:00', 'Build-Up story: name the problem', 'build'],
      [5, '09:00', 'Build-Up story: creator moment', 'build'], [6, '09:00', 'Build-Up story: poll / question box', 'build'],
      [7, '09:00', 'Build-Up story: transformation', 'build'],
      [8, '09:00', 'Invitation story: masterclass announced (group link)', 'invite'], [9, '09:00', 'Invitation story (group link)', 'invite'],
      [10, '09:00', 'Invitation story (group link)', 'invite'], [11, '09:00', 'Invitation story (group link)', 'invite'],
      [12, '09:00', 'Invitation story (group link)', 'invite'], [13, '09:00', 'Invitation story (group link)', 'invite'],
      [14, '09:00', 'Invitation story (group link)', 'invite'],
      [12, '18:00', 'Group message: Welcome and masterclass intro', 'antic'],
      [13, '18:00', "Group message: It's tomorrow", 'antic'],
      [14, '17:00', 'Group message: The joining link', 'antic'],
      [16, '12:00', 'Group Message: Replay + Who Watched?', 'convert'],
      [17, '12:00', 'Objection message 1', 'convert'], [18, '12:00', 'Objection message 2', 'convert'],
      [19, '12:00', 'Objection message 3', 'convert'], [20, '12:00', 'Objection message 4', 'convert'],
      [21, '00:00', 'Countdown: 24 hours left', 'urgency'], [21, '12:00', 'Countdown: 12 hours left', 'urgency'],
      [21, '22:00', 'Countdown: 2 hours left', 'urgency'], [21, '23:59', 'Countdown: Closed', 'urgency']
    ],
    checkpoints: [-10, -3, -1, 15, 26]
  }
};

/* Where each phase lives in the playbooks (page numbers in the PDFs). */
M.PLAYBOOK_PAGES = {
  pilot: { doc: 'pilot', setup: 5, build: 8, invite: 10, antic: 11, reveal: 13, convert: 15, urgency: 17, debrief: 19 },
  webinar: { doc: 'webinar', setup: 16, build: 3, invite: 4, antic: 5, reveal: 6, convert: 7, urgency: 8, debrief: 16 }
};

/* Metric dictionary — definitions and reference ranges from "Launch Metrics: Webinar and Pilot".
   good(v) returns true/false; null = the playbook gives no range. */
M.METRICS = {
  registrants: { label: 'Registrants', def: 'Total people who signed up on the Zoom registration form. Every webinar rate is worked out from this.', src: 'Zoom' },
  deliverability: { label: 'Email deliverability', fmt: 'pct', def: 'Share of reminder emails that arrive in the inbox.', target: '100% or very high 90s', good: v => v >= 97, src: 'Email tool' },
  openRate: { label: 'Email open rate', fmt: 'pct', def: 'Share of delivered reminder emails that get opened.', target: '40–60% (best show rates sit above 50%)', good: v => v >= 40, src: 'Email tool' },
  showUp: { label: 'Show-up rate', fmt: 'pct', def: 'Attendees ÷ registrants. Attendees counted 10–15 minutes in, once late arrivals settle.', target: '≥55% warm audience · ≥30% cold traffic', good: v => v >= 55, warn: v => v >= 30, src: 'Zoom' },
  peak: { label: 'Peak live viewers', def: 'Highest number of people on the session at any one time.', src: 'Zoom' },
  atPitch: { label: 'Count at pitch start', def: 'People still on when the creator moves into the offer (pitch time entered by the operator).', src: 'Zoom + operator' },
  retention: { label: 'Retention to pitch', fmt: 'pct', def: 'Count at pitch start ÷ peak live viewers. Below 80%, the training is losing people; the pitch is not the thing to change.', target: '≥80%', good: v => v >= 80, src: 'Zoom' },
  checkoutRate: { label: 'Checkout rate', fmt: 'pct', def: 'Live buyers ÷ count at pitch start.', target: '≥10%', good: v => v >= 10, src: 'Whop + Zoom' },
  headline: { label: 'Conversion of registrants', fmt: 'pct', def: 'All buyers ÷ registrants. The headline number to report (calculated directly).', src: 'Whop + Zoom' },
  invites: { label: 'Invites sent', def: 'DMs ManyChat delivered after someone commented the keyword (plus any broadcast).', src: 'ManyChat' },
  lpToJoin: { label: 'Landing page to join rate', fmt: 'pct', def: 'Sign-ups ÷ landing page views. Is the page performing, or is the traffic wrong?', src: 'Landing page' },
  joinRate: { label: 'Join rate', fmt: 'pct', def: 'People who joined the group ÷ invites sent.', src: 'WhatsApp + ManyChat' },
  conversion: { label: 'Conversion rate', fmt: 'pct', def: 'Buyers ÷ group size at cart open (the audience the offer went to).', src: 'Whop + WhatsApp' },
  pollRate: { label: 'Poll response rate', fmt: 'pct', def: 'Average share of the group answering each poll. Under a fifth means the question or timing was wrong.', target: '≥20% of the group', good: v => v >= 20, src: 'WhatsApp (manual)' }
};

M.CHANNELS = {
  webinar: { label: 'Webinar (Live Pitch)', color: '#052EFD' },
  replay: { label: 'Replay', color: '#5B7CFF' },
  group: { label: 'WhatsApp Group', color: '#A8CAFD' },
  dm: { label: 'DMs', color: '#9C39FE' }
};

/* ---------------- SAMPLE creators and launches ---------------- */
M.CREATORS = [
  { id: 'ava', name: 'Ava Mensah', handle: '@ava.money', niche: 'Personal finance (UK)', followers: 84000, tz: 'Europe/London', tzShort: 'UK' },
  { id: 'jordan', name: 'Jordan Blake', handle: '@jordanlifts', niche: 'Strength coaching', followers: 152000, tz: 'America/New_York', tzShort: 'ET' },
  { id: 'lerato', name: 'Lerato Khumalo', handle: '@lerato.designs', niche: 'Freelance brand design', followers: 46000, tz: 'Africa/Johannesburg', tzShort: 'SAST' },
  { id: 'marco', name: 'Marco Ruiz', handle: '@marcobuilds', niche: 'Indie app development', followers: 210000, tz: 'America/Los_Angeles', tzShort: 'PT' }
];

/* m = metrics. For pilots: groupDayAfter / groupAtOpen / groupAfterClose are the
   three headcounts (entered manually from WhatsApp). sales = buyers per channel. */
M.LAUNCHES = [
  {
    id: 'L1', creator: 'ava', type: 'pilot', status: 'Completed',
    offer: 'Tax-Smart Investor Blueprint', price: 497, transformation: 'A deliberate, tax-efficient UK portfolio plan instead of investing by default.',
    closedChannel: 'WhatsApp group (dedicated number)', checkout: 'whop.com/ava-money/blueprint', cartOpen: '2026-10-14', cartClose: '2026-10-17',
    target: [40000, 60000], split: 30, landingPage: false, manychat: true,
    audienceRead: [10, 25, 40, 20, 5],
    m: { storyViews: 21400, invites: 1180, linkClicks: 812, joined: 712, groupDayAfter: 520, groupAtOpen: 690, groupAfterClose: 655, exitsBeforeOpen: 22, exitsDuringSale: 35,
         polls: [212, 168, 141], checkoutVisitors: 214, failed: 9, refunds: 2, sales: { group: 51, dm: 27 }, filterReplies: 96 },
    debrief: { responded: 'Screenshots of real replies and the portfolio-review bonus.', objection: 'Not sure it fits a SIPP-heavy portfolio.', dropoff: 'The offer: 690 in the group at open, 78 bought.', next: 'Open the cart at 7pm, not noon; more DMs on Day 12.', nextDate: '2027-01-19' }
  },
  {
    id: 'L2', creator: 'jordan', type: 'webinar', status: 'Completed',
    offer: '12-Week Strength Reset', masterclass: 'Train Smarter Masterclass', price: 997, transformation: 'A structured 12-week programme to get stronger without living in the gym.',
    closedChannel: 'WhatsApp group (dedicated number)', checkout: 'whop.com/jordanlifts/reset', cartOpen: '2026-11-10', cartClose: '2026-11-16',
    target: [90000, 120000], split: 20, landingPage: true, manychat: false,
    audienceRead: [15, 30, 35, 15, 5],
    m: { lpViews: 9640, lpBounced: 5880, lpSignups: 2410, joined: 2180, groupDayAfter: 1450, groupAtOpen: 2050, groupAfterClose: 1960, exitsBeforeOpen: 130, exitsDuringSale: 90,
         registrants: 1640, regSources: { 'Instagram stories': 820, 'WhatsApp group': 610, 'DM outreach': 140, 'Email': 70 }, regInGroup: 1380,
         deliverability: 98.6, openRate: 52, uniqueJoiners: 1010, membersAttended: 812, pitchMinute: 58,
         curve: [[0, 180], [5, 610], [10, 880], [13, 925], [15, 902], [30, 860], [45, 810], [58, 768], [62, 760], [75, 610], [90, 420]],
         replayViews: 410, polls: [], checkoutVisitors: 412, failed: 21, refunds: 4, sales: { webinar: 52, replay: 14, group: 19, dm: 13 } },
    debrief: { responded: 'The before/after client stories in the masterclass.', objection: 'Time: "I can only train 3 days a week."', dropoff: 'The pitch: retention was fine (83%) but only 6.8% bought live.', next: 'Show the 3-day plan in the offer; add a payment plan.', nextDate: '2027-02-09' }
  },
  {
    id: 'L3', creator: 'lerato', type: 'pilot', status: 'Completed',
    offer: 'Freelance Brand Studio Kit', price: 247, transformation: 'A repeatable brand-identity process to land and deliver higher-paying clients.',
    closedChannel: 'WhatsApp group (dedicated number)', checkout: 'whop.com/lerato/studio-kit', cartOpen: '2026-09-16', cartClose: '2026-09-19',
    target: [15000, 20000], split: 30, landingPage: false, manychat: true,
    audienceRead: [20, 35, 30, 10, 5],
    m: { storyViews: 9800, invites: 640, linkClicks: 455, joined: 402, groupDayAfter: 330, groupAtOpen: 388, groupAfterClose: 371, exitsBeforeOpen: 14, exitsDuringSale: 17,
         polls: [62, 41], checkoutVisitors: 230, failed: 4, refunds: 0, sales: { group: 29, dm: 12 }, filterReplies: 38 },
    debrief: { responded: 'The client case study with real invoices.', objection: 'Price in rand vs dollars.', dropoff: 'The invite: only 640 commented the keyword.', next: 'Run two more Build-Up sequences before inviting.', nextDate: '2027-03-02' }
  },
  {
    id: 'L4', creator: 'marco', type: 'webinar', status: 'Live',
    offer: 'Indie Dev Accelerator', masterclass: 'Ship Your First App Workshop', price: 697, transformation: 'From idea to a paid app in the App Store in eight weeks.',
    closedChannel: 'WhatsApp group (dedicated number)', checkout: 'whop.com/marcobuilds/accelerator', cartOpen: '2026-12-02', cartClose: '2026-12-08',
    target: [100000, 150000], split: 25, landingPage: true, manychat: false,
    audienceRead: [10, 25, 40, 20, 5],
    m: { lpViews: 12300, lpBounced: 7100, lpSignups: 3350, joined: 2960, groupDayAfter: 2100, groupAtOpen: 2840, groupAfterClose: null, exitsBeforeOpen: 120, exitsDuringSale: 64,
         registrants: 2240, regSources: { 'Instagram stories': 1180, 'WhatsApp group': 820, 'DM outreach': 160, 'Email': 80 }, regInGroup: 1900,
         deliverability: 99.1, openRate: 47, uniqueJoiners: 1240, membersAttended: 1020, pitchMinute: 64,
         curve: [[0, 220], [5, 760], [10, 1080], [12, 1130], [15, 1105], [30, 1060], [45, 1010], [64, 961], [70, 930], [85, 700], [100, 480]],
         replayViews: 380, polls: [], checkoutVisitors: 520, failed: 18, refunds: 1, sales: { webinar: 104, replay: 11, group: 17, dm: 9 } },
    debrief: null
  },
  {
    id: 'L5', creator: 'ava', type: 'webinar', status: 'Planning',
    offer: 'Tax-Smart Investor Blueprint (cohort 2)', masterclass: 'The Quiet Wealth Workshop', price: 597, transformation: 'A deliberate, tax-efficient UK portfolio plan.',
    closedChannel: 'WhatsApp group (dedicated number)', checkout: 'whop.com/ava-money/blueprint-2', cartOpen: '2027-01-19', cartClose: '2027-01-25',
    target: [60000, 90000], split: 30, landingPage: true, manychat: true,
    audienceRead: [10, 20, 40, 20, 10],
    m: null, debrief: null, doneSetup: 4
  },
  {
    id: 'L6', creator: 'jordan', type: 'pilot', status: 'Completed',
    offer: 'Strength Foundations', price: 297, transformation: 'Your first 8 weeks of structured strength training, done right.',
    closedChannel: 'WhatsApp group (dedicated number)', checkout: 'whop.com/jordanlifts/foundations', cartOpen: '2026-08-19', cartClose: '2026-08-22',
    target: [25000, 35000], split: 25, landingPage: true, manychat: false,
    audienceRead: [15, 35, 30, 15, 5],
    m: { storyViews: 38200, lpViews: 4820, lpBounced: 2950, lpSignups: 1240, joined: 1034, groupDayAfter: 860, groupAtOpen: 985, groupAfterClose: 930, exitsBeforeOpen: 49, exitsDuringSale: 55,
         polls: [250, 198], checkoutVisitors: 301, failed: 14, refunds: 3, sales: { group: 80, dm: 32 }, filterReplies: 120 },
    debrief: { responded: 'The VSL and the 8-week calendar visual.', objection: 'Equipment: "I only have dumbbells."', dropoff: 'The landing page: 61% bounced.', next: 'Shorter VSL; send stories straight to the group.', nextDate: '2026-11-10' }
  }
];

/* ---------------- Resources ---------------- */
M.RESOURCES = [
  { id: 'offer', cat: 'Playbooks', title: 'Offer Launches', desc: 'How the launch board works, who does what, and the two dates to lock first.', for: ['pilot', 'webinar'], kind: 'pdf', file: 'files/Offer-Launches.pdf', pages: 3, size: '714 KB' },
  { id: 'pilot', cat: 'Playbooks', title: 'Pilot Launch', desc: 'The 14-day pilot: calendar, all six phases with examples, DM follow-up and WhatsApp number setup.', for: ['pilot'], kind: 'pdf', file: 'files/Pilot-Launch.pdf', pages: 24, size: '1.5 MB' },
  { id: 'webinar', cat: 'Playbooks', title: 'Webinar Launch', desc: 'The webinar launch on one page, phase by phase, the 14-part masterclass, hosting and the launch board.', for: ['webinar'], kind: 'pdf', file: 'files/Webinar-Launch.pdf', pages: 17, size: '1.3 MB' },
  { id: 'metrics', cat: 'Playbooks', title: 'Launch Metrics: Webinar and Pilot', desc: 'What to track, what each number means, and the ranges to compare against.', for: ['pilot', 'webinar'], kind: 'pdf', file: 'files/Launch-Metrics-Webinar-and-Pilot.pdf', pages: 10, size: '235 KB' },
  { id: 'board', cat: 'Templates', title: 'Launch Board Template', desc: 'Duplicate this board for each creator you launch with.', for: ['pilot', 'webinar'], kind: 'notion', url: 'https://educateio.notion.site/theosofferlaunchtemplate' },
  { id: 'plan', cat: 'Templates', title: 'Pilot Launch Plan', desc: 'Every pilot story and message, by phase.', for: ['pilot'], kind: 'notion', url: 'https://app.notion.com/p/educateio/3facd6100a7b802bb29cf0c6c49c8263?v=873cd6100a7b83888a178852a40cc832' },
  { id: 'agreement', cat: 'Contracts', title: 'Creator–Growth Operator Agreement', desc: 'Main partnership contract: revenue share through Whop automated splits, 6-month tail, anti-circumvention, DIFC law.', for: ['pilot', 'webinar'], kind: 'docx', file: 'files/Creator-Growth-Operator-Agreement.docx', pages: 15, size: '34 KB' },
  { id: 'schedule', cat: 'Contracts', title: 'Schedule A: Product, Revenue Share and Timeline', desc: 'Attached per partnership: product details, agreed split, responsibilities and key dates.', for: ['pilot', 'webinar'], kind: 'docx', file: 'files/Schedule-A-Product-Revenue-Share-and-Timeline.docx', pages: 6, size: '28 KB' }
];

/* Native renditions of the two Notion resources (Notion pages cannot be embedded). */
M.NOTION = {
  board: {
    sections: [
      ['Launch', ['Creator', 'Platform and audience size', 'The offer', 'Price', 'The transformation', 'Strategy', 'Closed channel', 'Checkout', 'Cart opens', 'Cart closes', 'Revenue target', 'Split']],
      ['Checkpoints', ['Kickoff', 'Content sign-off', 'Pre-launch check', 'Cart open check-in', 'Debrief']],
      ['Schedule', ['Kickoff call', 'Setup complete', 'Build-Up starts', 'Invitation starts', 'Group opens', 'Anticipation starts', 'Reveal', 'Cart opens', 'Urgency starts', 'Cart closes', 'Debrief call']],
      ['The Audience Read', ['1. Unaware', '2. Problem-aware', '3. Solution-aware', '4. Product-aware', '5. Most-aware']],
      ['After The Cart Closes', ['Audience size at launch', 'Joined the closed channel', 'Attended the Reveal or replied in the group', 'Buyers', 'Revenue', 'Group to buyer conversion', 'Refunds']],
      ['Debrief', ['What did the audience respond to, and what did they ignore?', 'Which objection came up most?', 'Where did people drop off: the invite, the group, or the offer?', 'What do we do differently next time?', 'Next launch date']]
    ]
  },
  plan: {
    columns: [
      ['1. Build-Up', ['Sequence 1: Demand Test', 'Sequence 2: Q&A Box', 'Sequence 3: DM Screenshots & Q&A Box']],
      ['2. Invitation', ['Story 1: The Big Announcement']],
      ['3. Anticipation', ['Message 1: Welcome Video - Anticipating Offer', 'Message 2: Who is this for', 'Message 3: Deliverable Zoom In', 'Message 4: Testimonials', 'Message 5: It’s Tomorrow']],
      ['4. Reveal', ['Message 1: Offer Revealed']],
      ['5. Conversion', ['Message 1: Group Check In', 'Private 1:1 Messages', 'Message 2: More testimonials', 'Message 3: Deliverable 2 Zoom in', 'Message 4: Guarantee']],
      ['6. Urgency', ['Message 1: 24 Hours Left', 'Message 2: 12 Hours Left', 'Message 3: 6 Hours Left', 'Message 4: 2 Hours Left', 'Message 5: Doors Are Closed']]
    ]
  }
};

/* ---------------- Swipe files ----------------
   One Miro board per creator, researched Dec 2026. snap is a full image of the board for the
   in-app viewer; board is the live Miro link (embedded live when the kit runs on its own domain). */
M.SWIPES = [
  {"id": "sw-cam", "creator": "Cameron England", "title": "Three programs, one short application, and no price anywhere", "funnel": "Application / VSL", "traffic": "Paid", "niche": "Agency owners", "price": "", "claim": "~90 Meta ads", "label": "Estimated", "source": "Meta Ad Library", "date": "Dec 2026", "board": "https://miro.com/app/board/uXjVEF2BdBs=/?moveToWidget=3458764692774763448", "snap": "boards/cam.jpg", "thumb": "boards/cam-thumb.jpg"},
  {"id": "sw-ae", "creator": "Andy Elliott", "title": "One free masterclass, plus a couples event and a creatine brand on the same ad account", "funnel": "Webinar", "traffic": "Paid", "niche": "High-ticket sales", "price": "", "claim": "~250 Meta ads", "label": "Estimated", "source": "Meta Ad Library", "date": "Dec 2026", "board": "https://miro.com/app/board/uXjVEFJKZww=/?moveToWidget=3458764692778388172", "snap": "boards/ae.jpg", "thumb": "boards/ae-thumb.jpg"},
  {"id": "sw-wb", "creator": "WarriorBabe", "title": "Webinar, application and VSL funnels that all close on a call", "funnel": "Webinar", "traffic": "Paid", "niche": "Women's fitness", "price": "Up to $6,500 / year", "claim": "21,800+ women coached", "label": "Self-Reported", "source": "WarriorBabe website", "date": "Dec 2026", "board": "https://miro.com/app/board/uXjVEFJjkhc=/?moveToWidget=3458764692775879409", "snap": "boards/wb.jpg", "thumb": "boards/wb-thumb.jpg"},
  {"id": "sw-sw", "creator": "SooWei Goh", "title": "No ads running. YouTube carries people to a content audit call", "funnel": "Application / VSL", "traffic": "Organic", "niche": "Personal brand", "price": "", "claim": "~290 ads run this year", "label": "Estimated", "source": "Meta Ad Library", "date": "Dec 2026", "board": "https://miro.com/app/board/uXjVEFI7rBI=/?moveToWidget=3458764692781349026", "snap": "boards/sw.jpg", "thumb": "boards/sw-thumb.jpg"},
  {"id": "sw-fx", "creator": "FitXFearless", "title": "One form, four exits, and a $54 downsell for everyone else", "funnel": "Application / VSL", "traffic": "Organic", "niche": "Content agency", "price": "$54 / month downsell", "claim": "~780 ads run all-time", "label": "Estimated", "source": "Meta Ad Library", "date": "Dec 2026", "board": "https://miro.com/app/board/uXjVEFTB69o=/?moveToWidget=3458764692803617883", "snap": "boards/fx.jpg", "thumb": "boards/fx-thumb.jpg"},
  {"id": "sw-nk", "creator": "Nickolai Junussov", "title": "A free Discord feeding a high-ticket Inner Circle application", "funnel": "Application / VSL", "traffic": "Organic", "niche": "UGC creators", "price": "", "claim": "21.7K Discord members", "label": "Verified", "source": "Discord server", "date": "Dec 2026", "board": "https://miro.com/app/board/uXjVEFSyABw=/?moveToWidget=3458764692806805905", "snap": "boards/nk.jpg", "thumb": "boards/nk-thumb.jpg"},
  {"id": "sw-bb", "creator": "Bryson Bowman", "title": "28 ads, one page, and a retargeting ad for no-shows", "funnel": "Application / VSL", "traffic": "Paid", "niche": "Sales team recruiting", "price": "", "claim": "28 Meta ads", "label": "Verified", "source": "Meta Ad Library", "date": "Dec 2026", "board": "https://miro.com/app/board/uXjVEFQ0DNw=/?moveToWidget=3458764692814421953", "snap": "boards/bb.jpg", "thumb": "boards/bb-thumb.jpg"},
  {"id": "sw-kk", "creator": "King Keto", "title": "Four funnels, and every one ends on a sales call", "funnel": "Webinar", "traffic": "Paid", "niche": "Personal trainers", "price": "$47 front end", "claim": "15,000+ students", "label": "Self-Reported", "source": "His website", "date": "Dec 2026", "board": "https://miro.com/app/board/uXjVEFKQcHQ=/?moveToWidget=3458764692775054266", "snap": "boards/kk.jpg", "thumb": "boards/kk-thumb.jpg"},
  {"id": "sw-ed", "creator": "Eddie Maalouf", "title": "Six offers, from $1,497 courses to a $40,000 mastermind", "funnel": "Application / VSL", "traffic": "Paid", "niche": "Marketing agencies", "price": "$40,000 mastermind", "claim": "$1.3B client revenue", "label": "Self-Reported", "source": "BAD Marketing homepage", "date": "Dec 2026", "board": "https://miro.com/app/board/uXjVEEAPV_c=/?moveToWidget=3458764693017134524", "snap": "boards/ed.jpg", "thumb": "boards/ed-thumb.jpg"},
  {"id": "sw-sh", "creator": "School of Hard Knocks", "title": "The interviews are the ad", "funnel": "Application / VSL", "traffic": "Paid", "niche": "Content agency", "price": "$29 / month Skool", "claim": "~200 Meta ads", "label": "Estimated", "source": "Meta Ad Library", "date": "Dec 2026", "board": "https://miro.com/app/board/uXjVEEAQlYI=/?moveToWidget=3458764693017543610", "snap": "boards/sh.jpg", "thumb": "boards/sh-thumb.jpg"},
  {"id": "sw-cm", "creator": "Charlie Morgan", "title": "A free \"$3,000\" course, and a coach calls every sign-up", "funnel": "Free Course", "traffic": "Paid", "niche": "AI agencies", "price": "Free course", "claim": "$40M+ revenue", "label": "Self-Reported", "source": "His webinar page", "date": "Dec 2026", "board": "https://miro.com/app/board/uXjVEEAavaU=/?moveToWidget=3458764693017936095", "snap": "boards/cm.jpg", "thumb": "boards/cm-thumb.jpg"},
  {"id": "sw-di", "creator": "Daniel Iles", "title": "One form, and its code decides who gets a call", "funnel": "Application / VSL", "traffic": "Paid", "niche": "Social media agency", "price": "", "claim": "~140 Meta ads", "label": "Estimated", "source": "Meta Ad Library", "date": "Dec 2026", "board": "https://miro.com/app/board/uXjVEEHnBbY=/?moveToWidget=3458764693018476237", "snap": "boards/di.jpg", "thumb": "boards/di-thumb.jpg"},
  {"id": "sw-jh", "creator": "Jeremy Haynes", "title": "Zero ads. Two applications: $10K a month and $12K a year", "funnel": "Application / VSL", "traffic": "Organic", "niche": "High-ticket marketing", "price": "$10K / month", "claim": "$10K / month mastermind", "label": "Verified", "source": "Inner Circle application", "date": "Dec 2026", "board": "https://miro.com/app/board/uXjVEEHjm_o=/?moveToWidget=3458764693018986664", "snap": "boards/jh.jpg", "thumb": "boards/jh-thumb.jpg"},
  {"id": "sw-ml", "creator": "Mino Lee", "title": "A free class, then a $49 offer and a $97 app before it starts", "funnel": "Webinar", "traffic": "Paid", "niche": "Creator coaching", "price": "$49 / month", "claim": "$3.1M from his brand", "label": "Self-Reported", "source": "Masterclass page", "date": "Dec 2026", "board": "https://miro.com/app/board/uXjVEEK7wHc=/?moveToWidget=3458764693042483668", "snap": "boards/ml.jpg", "thumb": "boards/ml-thumb.jpg"},
  {"id": "sw-ew", "creator": "Elly Watson", "title": "Comment INFO, a quiz and a WhatsApp group: no ads", "funnel": "Pilot", "traffic": "Organic", "niche": "Amazon reviews for moms", "price": "$167 one-time", "claim": "11,000+ students", "label": "Self-Reported", "source": "Link page and quiz funnels", "date": "Dec 2026", "board": "https://miro.com/app/board/uXjVEDlXrlM=/?moveToWidget=3458764693165849440", "snap": "boards/ew.jpg", "thumb": "boards/ew-thumb.jpg"}
];
M.FUNNEL_TYPES = ['Pilot', 'Webinar', 'Application / VSL', 'Free Course', 'Low-Ticket to Call', 'DM-Led'];

/* ---------------- Benchmarks ----------------
   From "Info Funnel KPIs Benchmark - Financial Modeling.xlsx" (Bad / Standard / Great) and the
   Launch Metrics playbook (single targets). Only benchmarks that fit an organic launch are used:
   the Ads block (CPM, CTR, CPC), the Sales Team block and call-booking rows don't apply. */
M.BENCH = {
  lpCR: { bad: 10, std: 20, great: 50, src: 'Info Funnel KPIs · Lead Magnet / Webinar LP CR' },
  showRate: { bad: 15, std: 25, great: 30, src: 'Info Funnel KPIs · Webinar to Checkout, show rate' },
  showToClose: { bad: 2, std: 5, great: 10, src: 'Info Funnel KPIs · Webinar to Checkout, show to close' },
  emailOpen: { bad: 5, std: 20, great: 40, src: 'Info Funnel KPIs · Email Automations, opens' },
  checkoutDone: { bad: 10, std: 20, great: 40, src: 'Info Funnel KPIs · Sales Page 2-Step, step 2 checkout complete' },
  retention: { target: 80, src: 'Launch Metrics playbook · retention to pitch ≥80%' },
  checkoutRate: { target: 10, src: 'Launch Metrics playbook · checkout rate ≥10%' },
  pollRate: { target: 20, src: 'Launch Metrics playbook · poll response ≥20% of the group' },
  deliverability: { target: 97, src: 'Launch Metrics playbook · 100% or very high 90s' }
};
/* Which benchmark each metric card is scored against (card key -> BENCH key). Same verdict as the debrief scorecard. */
M.BENCH_FOR = { deliverability: 'deliverability', openRate: 'emailOpen', showUp: 'showRate', retention: 'retention', checkoutRate: 'checkoutRate',
  pollRate: 'pollRate', lpToJoin: 'lpCR', lpCR: 'lpCR', emailOpen: 'emailOpen', showRate: 'showRate', showToClose: 'showToClose', checkoutDone: 'checkoutDone' };

/* Numbers an operator can enter by hand or upload as CSV, per launch type.
   why = the question we ask them. */
M.UPLOAD_FIELDS = [
  { key: 'storyViews', label: 'Story views (invitation story)', src: 'Instagram', why: 'How many people saw the story with the invite?', types: ['pilot', 'webinar'] },
  { key: 'invites', label: 'Invites sent (keyword DMs)', src: 'ManyChat', why: 'How many keyword DMs did ManyChat deliver?', types: ['pilot', 'webinar'], when: 'manychat' },
  { key: 'lpViews', label: 'Landing page views', src: 'Landing page / Lovable', why: 'How many people landed on the page?', types: ['pilot', 'webinar'], when: 'landingPage' },
  { key: 'lpBounced', label: 'Landing page: clicked off', src: 'Landing page / Lovable', why: 'How many left without signing up?', types: ['pilot', 'webinar'], when: 'landingPage' },
  { key: 'lpSignups', label: 'Landing page sign-ups', src: 'Landing page / Lovable', why: 'How many signed up or clicked through to the group?', types: ['pilot', 'webinar'], when: 'landingPage' },
  { key: 'joined', label: 'Joined the WhatsApp group', src: 'WhatsApp', why: 'How many people joined the group in total?', types: ['pilot', 'webinar'] },
  { key: 'groupDayAfter', label: 'Group size: day after the invite', src: 'WhatsApp', why: 'Headcount once the first wave of joins settled.', types: ['pilot', 'webinar'] },
  { key: 'groupAtOpen', label: 'Group size: just before cart open', src: 'WhatsApp', why: 'Headcount the offer went out to.', types: ['pilot', 'webinar'] },
  { key: 'groupAfterClose', label: 'Group size: after cart close', src: 'WhatsApp', why: 'Headcount once selling ended.', types: ['pilot', 'webinar'] },
  { key: 'exitsBeforeOpen', label: 'Exits before cart open', src: 'WhatsApp', why: 'How many left before the offer?', types: ['pilot', 'webinar'] },
  { key: 'exitsDuringSale', label: 'Exits during the sale', src: 'WhatsApp', why: 'How many left while the cart was open?', types: ['pilot', 'webinar'] },
  { key: 'polls', label: 'Poll responses (separate with ;)', src: 'WhatsApp', why: 'How many answered each poll?', types: ['pilot'], list: true },
  { key: 'filterReplies', label: 'Replies to the filtering question', src: 'WhatsApp', why: 'How many told you what was stopping them?', types: ['pilot'] },
  { key: 'registrants', label: 'Masterclass registrants', src: 'Zoom', why: 'How many registered on the Zoom form?', types: ['webinar'] },
  { key: 'deliverability', label: 'Reminder email deliverability %', src: 'Email tool', why: 'What share of reminder emails reached the inbox?', types: ['webinar'] },
  { key: 'openRate', label: 'Reminder email open rate %', src: 'Email tool', why: 'What share of delivered reminders were opened?', types: ['webinar'] },
  { key: 'uniqueJoiners', label: 'Unique Zoom joiners', src: 'Zoom', why: 'Everyone who joined the call at any point.', types: ['webinar'] },
  { key: 'attendeesOverride', label: 'Attendees 15 minutes in', src: 'Zoom', why: 'How many were on the call 15 minutes in?', types: ['webinar'] },
  { key: 'peakOverride', label: 'Peak live viewers', src: 'Zoom', why: 'Highest number on the call at once.', types: ['webinar'] },
  { key: 'atPitchOverride', label: 'Count at pitch start', src: 'Zoom', why: 'How many were still on when the pitch started?', types: ['webinar'] },
  { key: 'membersAttended', label: 'WhatsApp members who attended', src: 'WhatsApp + Zoom', why: 'How many group members were on the call?', types: ['webinar'] },
  { key: 'replayViews', label: 'Replay views', src: 'Zoom / video host', why: 'How many watched the recording?', types: ['webinar'] },
  { key: 'checkoutVisitors', label: 'Visited Whop checkout', src: 'Whop', why: 'How many reached the checkout page?', types: ['pilot', 'webinar'] },
  { key: 'sales_webinar', label: 'Buyers: webinar pitch link', src: 'Whop', why: 'Sales through the live pitch link.', types: ['webinar'] },
  { key: 'sales_replay', label: 'Buyers: replay link', src: 'Whop', why: 'Sales through the replay link.', types: ['webinar'] },
  { key: 'sales_group', label: 'Buyers: WhatsApp group link', src: 'Whop', why: 'Sales through the link dropped in the group.', types: ['pilot', 'webinar'] },
  { key: 'sales_dm', label: 'Buyers: DMs', src: 'Whop', why: 'Sales closed in one-to-one DMs.', types: ['pilot', 'webinar'] },
  { key: 'failed', label: 'Failed payments', src: 'Whop', why: 'Payments that failed and were not recovered.', types: ['pilot', 'webinar'] },
  { key: 'refunds', label: 'Refunds', src: 'Whop', why: 'Purchases refunded.', types: ['pilot', 'webinar'] }
];

/* Integrations, fact-checked against each platform's developer docs (Dec 2026). */
M.INTEGRATIONS = [
  { id: 'whop', name: 'Whop', initials: 'W', verdict: 'Available', how: 'API key from the creator\'s Whop dashboard (Developer → Account API keys) plus webhooks',
    gets: ['Every payment, with buyer email and phone', 'Failed payments (payment.failed webhook)', 'Refunds', 'Checkout visits (Whop pixel)', 'Which tracking link each sale came through (webinar, replay, group, DMs)'],
    needs: 'Access to the creator\'s Whop business with a key limited to read permissions. Create one tracking link per sales channel before launch.', auth: 'key' },
  { id: 'zoom', name: 'Zoom', initials: 'Z', verdict: 'Available, With Plan Limits', how: 'Sign in with Zoom (account-level OAuth app)',
    gets: ['Registrants', 'Every attendee\'s join and leave times', 'Show-up, peak live viewers and the minute-by-minute retention curve', 'Count at pitch start (with the pitch time you log)'],
    needs: 'Pro plan or higher with the Webinar add-on for the webinar participant report. An admin on the creator\'s Zoom account approves the app.', auth: 'oauth' },
  { id: 'instagram', name: 'Instagram', initials: 'IG', verdict: 'Available, Connect Before Stories Go Out', how: 'Sign in with Facebook (Instagram API with Facebook Login)',
    gets: ['Story views and reach', 'Link-sticker taps on stories', 'Post and reel views'],
    needs: 'A business or creator account linked to a Facebook Page. Story numbers disappear after 24 hours, so the app has to be connected before the first story posts.', auth: 'oauth' },
  { id: 'lovable', name: 'Lovable', initials: 'L', verdict: 'Partly Available', how: 'Lovable API key, plus a small tracking snippet on the page',
    gets: ['Landing page visitors and pageviews', 'Bounce rate (clicked off)', 'Sign-ups and clicks to the WhatsApp group (from the snippet)'],
    needs: 'Lovable Business plan or higher for the analytics API, and a published project. Sign-ups aren\'t in Lovable\'s analytics, so the page sends them to Monetise with a snippet or form webhook.', auth: 'key' },
  { id: 'whatsapp', name: 'WhatsApp', initials: 'WA', verdict: 'No Official Connection', how: 'Manual entry or upload',
    gets: ['Group headcounts at three points', 'Exits', 'Poll responses', 'Replies to the filtering question'],
    needs: 'Meta\'s official Groups API caps groups at 8 people and only works with groups it created, so a launch group can\'t be connected. Unofficial tools risk the number getting banned. Enter these numbers by hand or upload them.', auth: 'none' }
];

})(window.M);
