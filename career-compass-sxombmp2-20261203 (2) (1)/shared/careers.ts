// ── Career Compass: the guidance engine ──────────────────────────────────────
// Deterministic and explainable on purpose. Every number a student sees can be
// traced back to an answer they gave. No model call, no black box.

export type TraitKey =
  | "logic"
  | "creativity"
  | "people"
  | "build"
  | "structure"
  | "curiosity"
  | "impact"
  | "risk";

export const TRAIT_KEYS: TraitKey[] = [
  "logic",
  "creativity",
  "people",
  "build",
  "structure",
  "curiosity",
  "impact",
  "risk",
];

export const TRAIT_LABEL: Record<TraitKey, string> = {
  logic: "Analytical thinking",
  creativity: "Creative instinct",
  people: "Working with people",
  build: "Hands-on building",
  structure: "Discipline & follow-through",
  curiosity: "Curiosity",
  impact: "Wanting visible impact",
  risk: "Appetite for risk",
};

export const TRAIT_PHRASE: Record<TraitKey, string> = {
  logic:
    "You scored {n}/100 on analytical thinking — when a problem looks messy, your instinct is to break it into pieces.",
  creativity:
    "You scored {n}/100 on creative instinct — you notice when something could be better and immediately want to remake it.",
  people:
    "You scored {n}/100 on working with people — explaining, persuading and helping is energy for you, not a chore.",
  build:
    "You scored {n}/100 on hands-on building — you would rather have a working version than a perfect plan.",
  structure:
    "You scored {n}/100 on discipline and follow-through — you finish what you start and you keep track of it.",
  curiosity:
    "You scored {n}/100 on curiosity — you go looking for how things work without anyone telling you to.",
  impact:
    "You scored {n}/100 on wanting visible impact — the work has to change something for real people.",
  risk:
    "You scored {n}/100 on appetite for risk — you would rather build your own thing than wait for a seat to open.",
};

// ── Assessment ───────────────────────────────────────────────────────────────

export interface AssessmentOption {
  label: string;
  traits: Partial<Record<TraitKey, number>>;
}

export interface AssessmentQuestion {
  id: string;
  prompt: string;
  hint?: string;
  options: AssessmentOption[];
}

export const QUESTIONS: AssessmentQuestion[] = [
  {
    id: "q1",
    prompt: "It's a free Sunday afternoon. What actually sounds fun?",
    options: [
      { label: "Taking apart an old gadget, or fixing something that broke", traits: { build: 0.6, logic: 0.4 } },
      { label: "Drawing, editing a video, or redesigning something you use", traits: { creativity: 0.7, build: 0.3 } },
      { label: "Falling into a rabbit hole about a topic nobody around you knows", traits: { curiosity: 0.7, logic: 0.3 } },
      { label: "Getting a group together and actually making a plan happen", traits: { people: 0.6, structure: 0.4 } },
    ],
  },
  {
    id: "q2",
    prompt: "A subject feels impossible. What's your first move?",
    options: [
      { label: "Find the pattern — break it into smaller pieces", traits: { logic: 0.7, structure: 0.3 } },
      { label: "Find a video or a person who explains it a different way", traits: { curiosity: 0.5, people: 0.5 } },
      { label: "Just start doing problems until it clicks", traits: { build: 0.7, logic: 0.3 } },
      { label: "Make a timetable and grind it out daily", traits: { structure: 0.8, impact: 0.2 } },
    ],
  },
  {
    id: "q3",
    prompt: "Which compliment would mean the most to you?",
    options: [
      { label: "\"You think so clearly.\"", traits: { logic: 0.8 } },
      { label: "\"You made that look beautiful.\"", traits: { creativity: 0.8 } },
      { label: "\"You made everyone feel included.\"", traits: { people: 0.8 } },
      { label: "\"You actually got it done.\"", traits: { structure: 0.6, build: 0.4 } },
    ],
  },
  {
    id: "q4",
    prompt: "Group project. Which role do you drift into without being asked?",
    options: [
      { label: "Splitting the work and tracking who's doing what", traits: { structure: 0.7, people: 0.3 } },
      { label: "Building the actual thing", traits: { build: 0.7, logic: 0.3 } },
      { label: "Deciding what it should be in the first place", traits: { creativity: 0.6, impact: 0.4 } },
      { label: "Researching everything before we commit", traits: { curiosity: 0.8 } },
    ],
  },
  {
    id: "q5",
    prompt: "What kind of problem would you happily lose three hours to?",
    options: [
      { label: "A bug that makes absolutely no sense", traits: { logic: 0.8, build: 0.2 } },
      { label: "A design that feels slightly off and you can't say why", traits: { creativity: 0.8 } },
      { label: "A friend who needs help thinking through a decision", traits: { people: 0.8 } },
      { label: "A messy spreadsheet of numbers that must add up", traits: { structure: 0.6, logic: 0.4 } },
    ],
  },
  {
    id: "q6",
    prompt: "Which headline do you click first?",
    options: [
      { label: "\"How a 19-year-old built an app used by a lakh people\"", traits: { risk: 0.6, build: 0.4 } },
      { label: "\"The model that predicts a disease five years early\"", traits: { logic: 0.5, impact: 0.5 } },
      { label: "\"Why this city redesigned its public spaces\"", traits: { creativity: 0.5, impact: 0.5 } },
      { label: "\"The exam 12 lakh students take — and how to crack it\"", traits: { structure: 0.6, impact: 0.4 } },
    ],
  },
  {
    id: "q7",
    prompt: "Money, meaning, security — be honest about the order.",
    options: [
      { label: "I want to build something of my own, even if it's risky", traits: { risk: 0.9 } },
      { label: "I want a stable, respected job", traits: { structure: 0.6, impact: 0.4 } },
      { label: "I want to be genuinely excellent at one craft", traits: { build: 0.5, creativity: 0.5 } },
      { label: "I want to help people directly, every day", traits: { people: 0.6, impact: 0.4 } },
    ],
  },
  {
    id: "q8",
    prompt: "Explaining something to a room full of people — how does that feel?",
    options: [
      { label: "I love it, I'm good at it", traits: { people: 0.8 } },
      { label: "Fine, if I know the topic cold", traits: { logic: 0.5, structure: 0.5 } },
      { label: "I'd much rather write than speak", traits: { creativity: 0.5, curiosity: 0.5 } },
      { label: "I'd rather just show a working demo", traits: { build: 0.8 } },
    ],
  },
  {
    id: "q9",
    prompt: "Which of these would you actually finish, not just start?",
    options: [
      { label: "A 30-day coding challenge", traits: { logic: 0.5, structure: 0.5 } },
      { label: "A portfolio of ten designs", traits: { creativity: 0.7, build: 0.3 } },
      { label: "A channel teaching something you know", traits: { people: 0.6, creativity: 0.4 } },
      { label: "A tiny business that earns its first ₹5,000", traits: { risk: 0.7, impact: 0.3 } },
    ],
  },
  {
    id: "q10",
    prompt: "What frustrates you most about the world around you?",
    options: [
      { label: "Things that are badly built and break constantly", traits: { build: 0.6, logic: 0.4 } },
      { label: "Things that are ugly and confusing to use", traits: { creativity: 0.7, people: 0.3 } },
      { label: "People who never get a fair chance", traits: { impact: 0.7, people: 0.3 } },
      { label: "Systems that are slow and inefficient", traits: { structure: 0.6, logic: 0.4 } },
    ],
  },
  {
    id: "q11",
    prompt: "Your ideal workday looks like…",
    options: [
      { label: "Deep focus, alone, on one hard problem", traits: { logic: 0.7, build: 0.3 } },
      { label: "A mix of making things and getting feedback on them", traits: { creativity: 0.6, people: 0.4 } },
      { label: "Meetings, decisions, lots of moving pieces", traits: { people: 0.6, structure: 0.4 } },
      { label: "Fieldwork, real people, visible change by evening", traits: { impact: 0.8 } },
    ],
  },
  {
    id: "q12",
    prompt: "Five years from now, what would make you feel you chose right?",
    options: [
      { label: "I'm technically excellent at something specific", traits: { logic: 0.5, build: 0.5 } },
      { label: "I built a product that people actually use", traits: { risk: 0.5, creativity: 0.5 } },
      { label: "I'm secure, respected and stable", traits: { structure: 0.7, impact: 0.3 } },
      { label: "I changed outcomes for people who needed it", traits: { impact: 0.7, people: 0.3 } },
    ],
  },
];

// ── Careers ──────────────────────────────────────────────────────────────────

export interface Milestone {
  title: string;
  detail: string;
}

export interface RoadmapPhase {
  phase: string;
  title: string;
  milestones: Milestone[];
}

export interface Career {
  key: string;
  title: string;
  tagline: string;
  summary: string;
  traits: Record<TraitKey, number>;
  skills: string[];
  streams: string[];
  degrees: string[];
  demand: string;
  salary: string;
  pathways: { title: string; detail: string }[];
  roadmap: RoadmapPhase[];
}

const P = ["Foundation", "Skills", "Projects", "Proof", "Applications"] as const;

export const CAREERS: Career[] = [
  {
    key: "software-engineer",
    title: "Software Engineer",
    tagline: "Build the software other people depend on.",
    summary:
      "You write, test and ship code that solves a real problem. It is the most portable career on this list: the same skills work at a 5-person startup, a bank, or your own product. The entry bar is a portfolio, not a degree name.",
    traits: { logic: 0.9, build: 0.85, curiosity: 0.7, structure: 0.5, creativity: 0.45, people: 0.25, impact: 0.3, risk: 0.3 },
    skills: ["One language deeply (Python or JavaScript)", "Git & GitHub", "Data structures & algorithms", "SQL", "Debugging", "Reading other people's code"],
    streams: ["MPC (Maths, Physics, Chemistry)", "MEC with Computer Science", "Any stream — a BCA or diploma is a valid door"],
    degrees: ["B.Tech CSE / IT / ECE", "BCA", "B.Sc Computer Science", "Diploma in Computer Engineering"],
    demand: "Consistently the largest volume of entry-level tech hiring in India, and the easiest to demonstrate without a referral.",
    salary: "₹4–8 LPA typical start; ₹12–25 LPA at product companies for strong portfolios",
    pathways: [
      { title: "Degree + self-taught", detail: "Any B.Tech/BCA, with the real learning done through projects and open source. This is the most common path and the one that works." },
      { title: "Diploma → lateral entry", detail: "A 3-year polytechnic diploma, then lateral entry into the second year of B.Tech. Cheaper, one year earlier, same destination." },
      { title: "No degree: open source + freelance", detail: "Harder and slower, but real. A public GitHub history with merged contributions substitutes for a degree at some companies — not most." },
    ],
    roadmap: [
      { phase: P[0], title: "Get one language working", milestones: [
        { title: "Pick Python or JavaScript — and stop shopping", detail: "Both are fine. Python is faster to learn; JavaScript lets you see your work in a browser on day one. Commit to one for six months." },
        { title: "Finish a structured beginner course end to end", detail: "freeCodeCamp's Responsive Web Design or Scientific Computing with Python. Finish it — do not collect three half-done courses." },
        { title: "Write 100 small programs", detail: "One a day: a calculator, a to-do list, a dice game. Volume beats depth at this stage; you are building muscle memory." },
      ]},
      { phase: P[1], title: "Learn the things jobs actually test", milestones: [
        { title: "Git and GitHub, properly", detail: "Branches, commits, pull requests, merge conflicts. Every project from here on lives in a public repo." },
        { title: "Data structures and algorithms, 3 problems a week", detail: "Arrays, strings, hashmaps, then trees and graphs. Use NeetCode's roadmap. Three a week for a year beats 200 in one month." },
        { title: "SQL and one database", detail: "SELECT, JOIN, GROUP BY, indexes. Build something that stores data in Postgres or SQLite — not just in memory." },
      ]},
      { phase: P[2], title: "Build three projects that are yours", milestones: [
        { title: "One tool you personally use", detail: "A study tracker, a split-the-bill app, a bus-timing scraper. The best project is one you would open even if nobody graded it." },
        { title: "One full-stack app with login and a database", detail: "This is the project that proves you can ship. Deploy it — a link that works beats a screenshot." },
        { title: "One contribution to someone else's repo", detail: "Start with documentation fixes and good-first-issue labels. A merged PR in a real project is worth more than a fourth personal project." },
      ]},
      { phase: P[3], title: "Make the work visible", milestones: [
        { title: "A GitHub profile that reads like a portfolio", detail: "Pinned repos, a README on each explaining the problem and the stack, and a profile README that says what you are looking for." },
        { title: "Write up one project properly", detail: "A short post: the problem, what you tried, what broke, what you would do differently. This is what interviewers ask about." },
        { title: "A one-page resume with links, not adjectives", detail: "Projects with live links and repo links. Delete 'hardworking' and 'passionate' — replace them with what you built." },
      ]},
      { phase: P[4], title: "Apply like it's a job", milestones: [
        { title: "Apply to 10 internships a week, tracked in a sheet", detail: "Company, role, date, status. Volume plus tracking beats waiting for the perfect opening." },
        { title: "Do 20 mock interviews out loud", detail: "Two a week with a friend, on a call, timed. Explaining code out loud is a separate skill from writing it." },
        { title: "Target the off-campus window", detail: "Most product companies hire interns 6–9 months before the start date. Apply early, and reapply next cycle — rejection is usually timing." },
      ]},
    ],
  },
  {
    key: "data-analyst",
    title: "Data Analyst / Data Scientist",
    tagline: "Turn messy numbers into decisions someone can act on.",
    summary:
      "You take raw data — sales, surveys, sensor logs, exam results — and find the story in it. Less building than software engineering, more asking the right question. Every industry needs this now, which makes it unusually recession-resistant.",
    traits: { logic: 0.9, curiosity: 0.8, structure: 0.7, build: 0.4, creativity: 0.35, people: 0.4, impact: 0.45, risk: 0.2 },
    skills: ["Excel / Google Sheets to a real level", "SQL", "Python (pandas, matplotlib)", "Statistics you can explain", "Data visualisation", "Writing a finding in three sentences"],
    streams: ["MPC", "Any stream with Maths — Economics and Commerce work well"],
    degrees: ["B.Sc Statistics / Maths / Economics", "B.Tech any branch", "BBA with analytics specialisation", "BCA"],
    demand: "Hiring is broad rather than deep: banks, e-commerce, edtech, healthcare and government all run on dashboards now.",
    salary: "₹4–7 LPA as an analyst; ₹8–15 LPA for data science roles with a strong portfolio",
    pathways: [
      { title: "Analyst first, scientist later", detail: "Start as a business or data analyst using SQL and Excel, then move into modelling after two years. The most reliable route and the least competitive at entry." },
      { title: "Statistics degree → data science", detail: "B.Sc Statistics or Maths, then an MSc or a strong Kaggle record. Deeper maths, better long-term ceiling." },
      { title: "Domain first", detail: "Get good at a domain (finance, health, logistics) and learn the data tools inside it. Domain knowledge is the moat most analysts lack." },
    ],
    roadmap: [
      { phase: P[0], title: "Get comfortable with numbers", milestones: [
        { title: "Excel or Sheets, past the basics", detail: "Pivot tables, VLOOKUP/XLOOKUP, conditional formatting, charts. Most analyst jobs still start here." },
        { title: "School-level statistics, properly", detail: "Mean vs median, standard deviation, correlation vs causation, sampling bias. If you can explain why a survey lied, you are ahead." },
        { title: "Learn to ask a question before touching data", detail: "Write down what decision the analysis will change. Analysis with no decision attached is decoration." },
      ]},
      { phase: P[1], title: "SQL and Python", milestones: [
        { title: "SQL until JOINs are boring", detail: "SELECT, WHERE, GROUP BY, HAVING, JOIN, subqueries, window functions. Practise on a real dataset, not a tutorial table." },
        { title: "pandas for cleaning, not for showing off", detail: "Loading, filtering, groupby, merge, handling nulls and dates. That is 80% of the job." },
        { title: "One visualisation tool well", detail: "matplotlib or Plotly in Python, or Power BI / Tableau. One, used confidently, beats four used badly." },
      ]},
      { phase: P[2], title: "Three analyses with a real question", milestones: [
        { title: "Analyse a public dataset nobody has written about", detail: "data.gov.in, Kaggle, or your own college's attendance data. The question matters more than the technique." },
        { title: "Build a dashboard someone else could use", detail: "Filters, clear labels, one headline number. If your grandmother can read it, it is done." },
        { title: "Enter one Kaggle competition, however badly", detail: "You will not win. You will learn what a real pipeline looks like and how to read other people's notebooks." },
      ]},
      { phase: P[3], title: "Show the reasoning, not the chart", milestones: [
        { title: "Write three short analysis posts", detail: "Question, data, method, finding, limitation. The limitation section is what separates an analyst from a chart-maker." },
        { title: "Publish a portfolio notebook per project", detail: "Clean, commented, runnable. A recruiter should be able to open it and follow your thinking." },
        { title: "Learn to present one slide in 60 seconds", detail: "The headline, the number, the recommendation. Practice until you can do it without notes." },
      ]},
      { phase: P[4], title: "Get the first role", milestones: [
        { title: "Apply to analyst roles, not just 'data scientist'", detail: "Business analyst, MIS executive, research analyst, BI analyst — all are doors into the same building." },
        { title: "Prepare for the take-home test", detail: "Most analyst interviews are a dataset and 48 hours. Practise on a messy CSV with missing values and duplicates." },
        { title: "Build one domain story", detail: "Pick an industry you can talk about for ten minutes with real numbers. Domain plus data is the combination that gets hired." },
      ]},
    ],
  },
  {
    key: "product-designer",
    title: "Product / UX Designer",
    tagline: "Decide how something should feel before anyone builds it.",
    summary:
      "You work out what a product should do and how it should look, then hand a developer something they can build. It rewards taste and empathy more than marks, which makes it one of the few tech careers you can enter on portfolio alone.",
    traits: { creativity: 0.9, people: 0.7, build: 0.6, curiosity: 0.6, logic: 0.5, structure: 0.4, impact: 0.5, risk: 0.35 },
    skills: ["Figma", "Typography & layout", "User research interviews", "Wireframing & prototyping", "Design systems", "Basic HTML/CSS so you can talk to developers"],
    streams: ["Any stream", "Arts / Humanities with a design aptitude test", "Science also fine — design cares about portfolio"],
    degrees: ["B.Des (NID, NIFT, IIT-IDC via UCEED)", "BFA / Visual Communication", "Any degree + a strong self-taught portfolio"],
    demand: "Every funded startup and every bank's digital team hires designers; the bottleneck is portfolios, not degrees.",
    salary: "₹4–8 LPA to start; ₹10–18 LPA with a strong product portfolio",
    pathways: [
      { title: "B.Des via UCEED / NID", detail: "The formal route: a 4-year design degree with studio training and internships built in. Needs a portfolio and an entrance exam in Class 12." },
      { title: "Any degree + self-taught portfolio", detail: "Learn Figma, do three redesign case studies, get freelance work. Slower to be taken seriously, but entirely possible and common." },
      { title: "Front-end → design", detail: "Start as a developer who can design, then move across. Companies love people who can do both, and it is a paid way to learn." },
    ],
    roadmap: [
      { phase: P[0], title: "Train your eye", milestones: [
        { title: "Learn Figma to fluency in 3 weeks", detail: "Frames, auto-layout, components, variants, prototyping. Free, in the browser, and the industry standard." },
        { title: "Copy 10 screens you admire, exactly", detail: "Rebuilding something good teaches spacing, type scale and alignment faster than any tutorial." },
        { title: "Learn the four basics of visual design", detail: "Contrast, hierarchy, spacing, alignment. Almost every 'ugly' screen is failing one of these four." },
      ]},
      { phase: P[1], title: "Learn to think like a designer", milestones: [
        { title: "Read one book on usability, cover to cover", detail: "Don't Make Me Think or The Design of Everyday Things. Then look at an app you use daily and list five things it gets wrong." },
        { title: "Run five user interviews", detail: "Ask classmates to use an app while you watch silently. Do not help them. The silence is where the learning is." },
        { title: "Learn basic HTML and CSS", detail: "You do not need to be a developer, but you need to know what is cheap and what is expensive to build." },
      ]},
      { phase: P[2], title: "Three case studies, not three pretty screens", milestones: [
        { title: "Redesign one app you actually use", detail: "Show the before, the problem, your reasoning, the after. Screens without reasoning are decoration." },
        { title: "Design something for a real person", detail: "A local shop's ordering flow, your college's timetable page. Real constraints produce real portfolio pieces." },
        { title: "Build a small design system", detail: "Colours, type scale, buttons, spacing tokens. It shows you can think in systems, which is what product teams hire for." },
      ]},
      { phase: P[3], title: "Make the portfolio the product", milestones: [
        { title: "Publish a portfolio site with three case studies", detail: "Problem, research, decisions, outcome. One page each. No dribbble shots without context." },
        { title: "Write one teardown of a product you use", detail: "What it does well, what it gets wrong, what you would change and why. This is the single best cold-outreach artefact." },
        { title: "Get feedback from three working designers", detail: "Cold DM on LinkedIn or Twitter with one specific question. Most people answer a specific question and ignore a vague one." },
      ]},
      { phase: P[4], title: "Break in", milestones: [
        { title: "Take one small freelance project, even unpaid", detail: "A logo, a landing page, a poster. Real clients teach scope, feedback and deadlines." },
        { title: "Apply to design internships with a link, not a resume", detail: "The portfolio is the application. The resume is a formality." },
        { title: "Prepare for the whiteboard challenge", detail: "Most design interviews give you a prompt and 45 minutes. Practise three times out loud with a friend." },
      ]},
    ],
  },
  {
    key: "cybersecurity",
    title: "Cybersecurity Analyst",
    tagline: "Find the hole before someone else does.",
    summary:
      "You defend systems: testing them, watching for attacks, and fixing what is exposed. It suits people who like puzzles, rules and a bit of adversarial thinking. Demand is growing faster than the supply of people who can do it.",
    traits: { logic: 0.85, structure: 0.8, curiosity: 0.75, build: 0.6, people: 0.3, creativity: 0.4, impact: 0.5, risk: 0.3 },
    skills: ["Networking (TCP/IP, DNS, HTTP)", "Linux command line", "One scripting language", "OWASP Top 10", "Burp Suite / Wireshark", "Report writing"],
    streams: ["MPC", "Any stream with strong logical reasoning"],
    degrees: ["B.Tech CSE / IT", "BCA", "B.Sc Cyber Security", "Any degree + certifications (CEH, CompTIA Security+)"],
    demand: "Banks, hospitals, government and every large company now have a security team; the shortage is real and global.",
    salary: "₹4–7 LPA in a SOC role; ₹10–20 LPA for pentesting with certifications",
    pathways: [
      { title: "Degree + certifications", detail: "B.Tech/BCA, then CompTIA Security+ and CEH. The certification is what gets you past HR; the lab work is what gets you the job." },
      { title: "SOC analyst entry", detail: "Start in a security operations centre monitoring alerts, then specialise into pentesting or incident response. The most common real entry point." },
      { title: "Bug bounty first", detail: "HackerOne and Bugcrowd let you prove skill publicly with no degree. Slow to earn, but a valid portfolio that some employers respect more than a certificate." },
    ],
    roadmap: [
      { phase: P[0], title: "Understand how networks actually work", milestones: [
        { title: "Learn TCP/IP, DNS and HTTP properly", detail: "What happens between typing a URL and seeing a page. Almost every attack exploits a misunderstanding of this." },
        { title: "Live in the Linux terminal for a month", detail: "Files, permissions, processes, pipes, ssh. Use it as your daily driver, not as a tutorial." },
        { title: "Set up a home lab with virtual machines", detail: "Kali plus a deliberately vulnerable target like Metasploitable. Break things you own, legally." },
      ]},
      { phase: P[1], title: "Learn the attacker's playbook", milestones: [
        { title: "Work through the OWASP Top 10 hands on", detail: "Injection, broken auth, XSS, misconfiguration. Do each one in a lab, not just read about it." },
        { title: "Finish TryHackMe's beginner path", detail: "Guided, cheap, and it gives you a public profile that shows real completed rooms." },
        { title: "Learn Python for scripting", detail: "Automate a repetitive task: log parsing, port scanning, hash checking. Security work is 40% scripting." },
      ]},
      { phase: P[2], title: "Prove you can find things", milestones: [
        { title: "Complete 20 CTF challenges", detail: "picoCTF is free and beginner-friendly. Write up each solution — the write-up is the portfolio." },
        { title: "Do one responsible disclosure", detail: "Find a real vulnerability in a site with a bug bounty programme, report it properly, and keep the acknowledgement." },
        { title: "Build a small security tool", detail: "A password strength checker, a log analyser, a phishing-URL detector. Something that runs." },
      ]},
      { phase: P[3], title: "Show the work", milestones: [
        { title: "Publish a write-up blog", detail: "Five CTF or lab write-ups, with screenshots and the reasoning. This is what hiring managers actually read." },
        { title: "Get one entry certification", detail: "CompTIA Security+ or eJPT. Not the expensive ones yet — prove the basics first." },
        { title: "Build a GitHub with your tools and notes", detail: "Scripts, lab configs, notes. A public trail of curiosity is the strongest signal in this field." },
      ]},
      { phase: P[4], title: "Get into the industry", milestones: [
        { title: "Apply to SOC analyst and security intern roles", detail: "The SOC is the front door. It is unglamorous and it teaches you what attacks actually look like." },
        { title: "Practise explaining an attack to a non-technical person", detail: "Half the job is writing a report a manager can act on. Practise the plain-English version." },
        { title: "Join the community", detail: "Local OWASP chapters, Discord servers, CTF teams. Most first jobs in security come through people, not portals." },
      ]},
    ],
  },
  {
    key: "product-manager",
    title: "Product Manager",
    tagline: "Decide what gets built, and why, with incomplete information.",
    summary:
      "You sit between users, designers and engineers, and you own the answer to 'what should we build next?'. It is a decision job, not a coding job — but the best PMs can read code and data well enough to argue with both.",
    traits: { people: 0.8, logic: 0.75, structure: 0.7, creativity: 0.6, impact: 0.7, curiosity: 0.6, build: 0.3, risk: 0.5 },
    skills: ["Writing a clear problem statement", "Basic SQL and analytics", "User interviews", "Prioritisation frameworks", "Wireframing", "Stakeholder communication"],
    streams: ["Any stream", "Commerce or Science both common"],
    degrees: ["B.Tech / BBA / B.Com / Economics", "Any degree — PM is rarely an entry-level title straight out of college"],
    demand: "Real, but almost never as a first job. Most PMs spend 2–3 years in engineering, design, analytics or consulting first.",
    salary: "₹8–15 LPA as an APM; ₹18–35 LPA with 3+ years",
    pathways: [
      { title: "Engineer → PM", detail: "Two years writing code, then move internally. The most common and most credible route into product." },
      { title: "Analyst → PM", detail: "Start in data or business analysis, become the person who understands the user, then move into product." },
      { title: "APM programmes", detail: "A handful of companies run structured associate PM programmes for fresh graduates. Highly competitive, worth applying to." },
    ],
    roadmap: [
      { phase: P[0], title: "Learn what a product actually is", milestones: [
        { title: "Read one book on product, not five", detail: "Inspired by Marty Cagan, or Continuous Discovery Habits. One, properly, beats a shelf of summaries." },
        { title: "Pick an app and write its one-page strategy", detail: "Who is it for, what job does it do, how does it make money, what would you cut. One page, no jargon." },
        { title: "Learn basic SQL and a dashboard tool", detail: "You cannot prioritise what you cannot measure. Being able to pull your own numbers is a superpower." },
      ]},
      { phase: P[1], title: "Build the three PM muscles", milestones: [
        { title: "Talk to ten real users", detail: "Not a survey — a conversation. Ask what they did last time, not what they would like." },
        { title: "Write five problem statements", detail: "One paragraph each: who, what they are trying to do, what blocks them, why it matters. No solutions allowed." },
        { title: "Learn to say no with a reason", detail: "Practise writing a short 'we are not doing this, because…' note. It is the core PM skill nobody teaches." },
      ]},
      { phase: P[2], title: "Ship something, even small", milestones: [
        { title: "Build a tiny product with a friend", detail: "A landing page, a form, a spreadsheet tool. You need to have shipped once to understand what you are asking engineers to do." },
        { title: "Run one experiment end to end", detail: "Hypothesis, change, measure, decision. Even on a college club's signup page." },
        { title: "Write a PRD for something real", detail: "Problem, users, success metric, scope, out of scope. Get a developer to critique it — they will find the holes." },
      ]},
      { phase: P[3], title: "Build a product portfolio", milestones: [
        { title: "Publish three product teardowns", detail: "What the product does, who it serves, where it leaks value, what you would do next. This is the PM equivalent of a portfolio." },
        { title: "Get one internship in any adjacent role", detail: "Engineering, design, analytics, growth, consulting — all are valid on-ramps. The title matters less than being near product decisions." },
        { title: "Learn to present a decision in five slides", detail: "Context, options, recommendation, trade-off, ask. Practise until it takes four minutes." },
      ]},
      { phase: P[4], title: "Move into product", milestones: [
        { title: "Apply to APM programmes and internal transfers", detail: "Both. Internal moves are far more likely than external APM offers for a fresh graduate." },
        { title: "Prepare for the product-sense interview", detail: "Most interviews are 'design a product for X' or 'improve Y'. Practise out loud, timed, with a friend." },
        { title: "Build one relationship inside a product team", detail: "A PM who will refer you is worth more than fifty applications. Ask them one specific question about their work." },
      ]},
    ],
  },
  {
    key: "founder",
    title: "Startup Founder",
    tagline: "Find a problem worth solving and build the thing that solves it.",
    summary:
      "You start something. It is the highest-variance path on this list: most attempts fail, the ones that work change your life. What you can control is how cheaply you learn — and starting small while you still have no dependents is the cheapest learning available.",
    traits: { risk: 0.9, impact: 0.8, people: 0.7, creativity: 0.7, build: 0.6, logic: 0.5, curiosity: 0.6, structure: 0.3 },
    skills: ["Talking to customers", "Selling before building", "Basic finance and unit economics", "No-code / basic development", "Hiring and delegating", "Resilience"],
    streams: ["Any stream", "Commerce helps with the money side, but is not required"],
    degrees: ["Any degree — or none", "BBA / B.Com / B.Tech are common but not causal"],
    demand: "Not a job market — you create the role. The relevant question is whether you can find a real problem and a first paying customer.",
    salary: "₹0 for a while, then whatever the business earns. Plan for 12 months of runway or a side income.",
    pathways: [
      { title: "Side project → business", detail: "Keep studying or working, build on evenings and weekends, and only jump when revenue is real. The lowest-risk version." },
      { title: "Incubator / accelerator", detail: "College incubators, Y Combinator's Startup School (free), and state startup schemes give mentorship and a small grant." },
      { title: "Service first, product later", detail: "Freelance or agency work in your domain, then productise what you keep doing by hand. Cash from day one." },
    ],
    roadmap: [
      { phase: P[0], title: "Find a problem you can actually see", milestones: [
        { title: "List 20 problems you personally hit in a month", detail: "Not 'AI for education'. Specific: the hostel mess queue, the lab booking sheet, the second-hand textbook market." },
        { title: "Pick one and talk to 15 people about it", detail: "Ask how they solve it today and what it costs them. If nobody is already hacking a workaround, the problem is not painful enough." },
        { title: "Write the one-sentence version", detail: "We help [who] do [what] without [the pain]. If you cannot say it in one sentence, you do not understand it yet." },
      ]},
      { phase: P[1], title: "Learn to sell before you build", milestones: [
        { title: "Get one person to say yes before the product exists", detail: "A pre-order, a waitlist signup, a WhatsApp 'I'll pay ₹200 for that'. Interest is not a yes; money or a commitment is." },
        { title: "Learn basic unit economics", detail: "What it costs to get a customer, what they pay, how many times. If you cannot do this on one page, you cannot run a business." },
        { title: "Build the ugliest possible version", detail: "A form, a spreadsheet, a WhatsApp group, a no-code app. Manual is fine. The goal is to learn, not to impress." },
      ]},
      { phase: P[2], title: "Get to ten real users", milestones: [
        { title: "Deliver the service by hand for ten people", detail: "Do manually what the software will eventually do. You will learn the real workflow, which no survey reveals." },
        { title: "Charge something, however small", detail: "Free users give you polite feedback. Paying users tell you the truth." },
        { title: "Fix the one thing that makes people leave", detail: "Watch where they drop off. Do not add features until the leak is closed." },
      ]},
      { phase: P[3], title: "Make it a thing other people can see", milestones: [
        { title: "Build a one-page site with a clear promise", detail: "What it does, who it is for, one call to action. No stock photos of handshakes." },
        { title: "Tell the story publicly, once a week", detail: "LinkedIn, X, a college group. Building in public compounds — it brings users, feedback and eventually hires." },
        { title: "Find one mentor who has done it", detail: "Not a celebrity. Someone two steps ahead who will take a 20-minute call monthly." },
      ]},
      { phase: P[4], title: "Decide whether to scale or stop", milestones: [
        { title: "Set a kill criterion in advance", detail: "e.g. 'if I do not have 50 paying users by June, I stop.' Deciding this while calm is the only way to decide it honestly." },
        { title: "Learn what funding actually requires", detail: "Traction, a team, and a market. Read one term sheet explanation before you talk to any investor." },
        { title: "Keep the skills either way", detail: "Selling, building, shipping and talking to customers are employable. A failed startup with a clear story is a strong job candidate." },
      ]},
    ],
  },
  {
    key: "civil-services",
    title: "Civil Services / Public Policy",
    tagline: "Change how the system works from inside it.",
    summary:
      "You work on problems at the scale of districts and states: education, health, infrastructure, law and order. It is slow, hierarchical and enormously consequential. The preparation is long and the selection rate is brutal, so it needs a genuine reason, not a fallback.",
    traits: { impact: 0.9, structure: 0.8, people: 0.7, logic: 0.7, curiosity: 0.6, creativity: 0.3, build: 0.2, risk: 0.2 },
    skills: ["Reading and summarising dense material", "Essay and answer writing", "Current affairs, sustained over years", "Debate and public speaking", "Basic economics and polity", "Stamina"],
    streams: ["Any stream — Humanities is common but not required", "MPC and BiPC candidates do equally well"],
    degrees: ["Any bachelor's degree (required for UPSC)", "BA Political Science / Economics / History is common", "B.Tech / B.Com / MBBS all appear in the toppers' lists"],
    demand: "A fixed number of seats per year against lakhs of applicants. Plan a parallel path — the preparation itself builds skills employers want.",
    salary: "₹9–12 LPA as an IAS/IPS officer, plus housing and security; state services somewhat lower",
    pathways: [
      { title: "UPSC CSE after graduation", detail: "The main route. Needs 12–18 months of serious preparation and usually more than one attempt." },
      { title: "State PSC", detail: "State public service commissions are less competitive than UPSC and the work is closer to the ground. A genuinely good option, not a consolation prize." },
      { title: "Policy and think tanks", detail: "Public policy masters (NLSIU, TISS, IIT Madras) lead into research, consulting and government advisory roles without the exam lottery." },
    ],
    roadmap: [
      { phase: P[0], title: "Test whether you actually want this", milestones: [
        { title: "Read the syllabus once, properly", detail: "Not a summary — the actual UPSC syllabus. If it bores you, that is useful information now rather than in year three." },
        { title: "Follow one news story for a month", detail: "A policy, a bill, a scheme. Read the original document, not just the headlines. This is the daily habit the job requires." },
        { title: "Talk to two people who have attempted it", detail: "Ask what they underestimated. Almost everyone says the same thing: consistency, not intelligence." },
      ]},
      { phase: P[1], title: "Build the reading habit", milestones: [
        { title: "One newspaper daily, with notes", detail: "The Hindu or Indian Express. Note the issue, the arguments, and your own view. Twenty minutes, every day, no exceptions." },
        { title: "NCERTs for the basics", detail: "Polity, geography, history, economics — Class 6 to 12. Unglamorous and the single highest-return reading there is." },
        { title: "Practise answer writing weekly", detail: "150 words, structured, with an introduction and a conclusion. Writing is the exam; reading is only the input." },
      ]},
      { phase: P[2], title: "Choose your optional and your degree", milestones: [
        { title: "Pick a degree you would enjoy anyway", detail: "The degree is a four-year commitment and a fallback. Choose something with its own value, not just exam utility." },
        { title: "Choose an optional subject with overlap", detail: "Pick one that overlaps with the general studies syllabus and that you can read for two years without resentment." },
        { title: "Build one real-world experience", detail: "An NGO, a student union, a village survey, an internship in a district office. Interviewers can tell the difference between theory and having been there." },
      ]},
      { phase: P[3], title: "Prepare like an athlete", milestones: [
        { title: "A fixed daily schedule, six days a week", detail: "Same hours, same place. The people who clear it are rarely the most talented — they are the ones who did not stop." },
        { title: "Take three full mock tests before the real one", detail: "Timed, in one sitting, with negative marking. The first mock will be a shock; better now than in the exam hall." },
        { title: "Keep one non-exam interest alive", detail: "Sport, music, a language. Burnout is the most common reason people quit in year two, not difficulty." },
      ]},
      { phase: P[4], title: "Attempt, and have a plan B", milestones: [
        { title: "Write the prelims, then the mains, then the interview", detail: "Each stage is a separate skill. Do not prepare for all three at once." },
        { title: "Keep a parallel employable skill", detail: "Writing, analysis, a language, a certification. It removes the desperation that makes the exam harder." },
        { title: "Decide your attempt limit in advance", detail: "A number, written down. It protects you from an open-ended decade and lets you commit fully while you are in it." },
      ]},
    ],
  },
  {
    key: "healthcare",
    title: "Healthcare Professional",
    tagline: "Work directly on people's bodies and lives.",
    summary:
      "Medicine, nursing, physiotherapy, pharmacy, public health. The longest training on this list and the most direct impact. It suits people who want to be needed, can handle pressure, and are willing to study for a decade without shortcuts.",
    traits: { people: 0.9, impact: 0.85, structure: 0.7, curiosity: 0.7, logic: 0.6, build: 0.3, creativity: 0.3, risk: 0.2 },
    skills: ["Biology and chemistry, deeply", "Memory under pressure", "Communication with patients and families", "Ethics and judgement", "Physical and emotional stamina"],
    streams: ["BiPC (Biology, Physics, Chemistry)", "MPC can lead to biomedical engineering or pharmacy instead"],
    degrees: ["MBBS (via NEET)", "BDS", "B.Sc Nursing", "B.Pharm", "BPT (Physiotherapy)", "B.Sc Allied Health Sciences"],
    demand: "Structural shortage of doctors, nurses and allied health staff across India, especially outside metros.",
    salary: "₹4–8 LPA for nursing and allied health; ₹8–15 LPA for doctors post-internship, rising steeply with specialisation",
    pathways: [
      { title: "MBBS → specialisation", detail: "The longest route: 5.5 years plus NEET-PG and residency. Highest ceiling, highest cost in time." },
      { title: "Allied health", detail: "Nursing, physiotherapy, pharmacy, radiology, lab technology. Shorter, in demand, and a real career — not a fallback." },
      { title: "Public health and research", detail: "B.Sc + MPH leads into epidemiology, health policy and NGO work. Less clinical, still high impact." },
    ],
    roadmap: [
      { phase: P[0], title: "Confirm the stream and the commitment", milestones: [
        { title: "Be honest about BiPC and NEET", detail: "NEET is the gate for MBBS, BDS and most allied courses. If you are in MPC, look at pharmacy or biomedical engineering instead." },
        { title: "Shadow a doctor or nurse for a day", detail: "One day in a real ward tells you more about the career than any brochure. Ask about the hours, not the prestige." },
        { title: "Build biology fundamentals properly", detail: "NCERT Biology, line by line. NEET rewards precision on the textbook, not extra reading." },
      ]},
      { phase: P[1], title: "Prepare for the entrance exam", milestones: [
        { title: "Finish NCERT Biology, Chemistry and Physics once", detail: "Before any coaching material. The exam is built on the textbook." },
        { title: "Take one full mock every two weeks", detail: "Timed, with the real marking scheme. Track accuracy per chapter, not just the total score." },
        { title: "Fix your weakest three chapters first", detail: "Most students revise what they already know. The marks are in the chapters you avoid." },
      ]},
      { phase: P[2], title: "Get real exposure", milestones: [
        { title: "Volunteer at a health camp or hospital", detail: "Any role. It tests whether you can be around illness and discomfort, which is the part nobody mentions." },
        { title: "Learn basic first aid and CPR", detail: "A short certified course. Useful regardless of which branch you end up in." },
        { title: "Read one book by a doctor about the job", detail: "When Breath Becomes Air, or Complications. The emotional reality, not the entrance-exam version." },
      ]},
      { phase: P[3], title: "Choose the branch deliberately", milestones: [
        { title: "Compare three branches on hours, cost and outcome", detail: "MBBS, nursing and physiotherapy have very different daily lives. Choose the life, not the label." },
        { title: "Check the fees and the bond conditions", detail: "Many state medical colleges have service bonds. Read the actual terms before you accept a seat." },
        { title: "Talk to someone in year three of that course", detail: "Not a graduate — a current student. They will tell you what the brochures leave out." },
      ]},
      { phase: P[4], title: "Enter and specialise", milestones: [
        { title: "Survive the first year, then find your subject", detail: "The first year is the same for everyone and it is a grind. The specialisation decision comes later, with real information." },
        { title: "Build a study group, not a solo grind", detail: "Medicine is too much material for one person. Four people who explain things to each other beat one person reading alone." },
        { title: "Keep a record of what you have seen", detail: "Cases, procedures, questions. It becomes your revision material and, later, your interview confidence." },
      ]},
    ],
  },
];

export const CAREER_BY_KEY: Record<string, Career> = Object.fromEntries(
  CAREERS.map((c) => [c.key, c]),
);

// ── Scoring ──────────────────────────────────────────────────────────────────

export interface TraitScore {
  trait: TraitKey;
  score: number;
}

export interface CareerMatch {
  careerKey: string;
  title: string;
  tagline: string;
  score: number;
  reasons: { trait: TraitKey; label: string; text: string }[];
}

export interface AssessmentResult {
  traitScores: Record<TraitKey, number>;
  topTraits: TraitScore[];
  matches: CareerMatch[];
}

/** Max points each trait could earn across the whole question set. */
function traitCeilings(): Record<TraitKey, number> {
  const ceil = Object.fromEntries(TRAIT_KEYS.map((k) => [k, 0])) as Record<TraitKey, number>;
  for (const q of QUESTIONS) {
    for (const k of TRAIT_KEYS) {
      const best = Math.max(...q.options.map((o) => o.traits[k] ?? 0));
      ceil[k] += best;
    }
  }
  return ceil;
}

const CEILINGS = traitCeilings();

export function scoreAssessment(answers: number[]): AssessmentResult {
  const raw = Object.fromEntries(TRAIT_KEYS.map((k) => [k, 0])) as Record<TraitKey, number>;

  QUESTIONS.forEach((q, i) => {
    const choice = answers[i];
    const opt = q.options[choice];
    if (!opt) return;
    for (const k of TRAIT_KEYS) raw[k] += opt.traits[k] ?? 0;
  });

  const traitScores = Object.fromEntries(
    TRAIT_KEYS.map((k) => [k, CEILINGS[k] > 0 ? Math.round((raw[k] / CEILINGS[k]) * 100) : 0]),
  ) as Record<TraitKey, number>;

  const topTraits = TRAIT_KEYS.map((trait) => ({ trait, score: traitScores[trait] })).sort(
    (a, b) => b.score - a.score,
  );

  const matches: CareerMatch[] = CAREERS.map((career) => {
    let weighted = 0;
    let weightSum = 0;
    for (const k of TRAIT_KEYS) {
      weighted += career.traits[k] * traitScores[k];
      weightSum += career.traits[k];
    }
    const score = Math.round(weighted / weightSum);

    const reasons = TRAIT_KEYS.map((trait) => ({
      trait,
      contribution: career.traits[trait] * traitScores[trait],
    }))
      .sort((a, b) => b.contribution - a.contribution)
      .slice(0, 3)
      .map(({ trait }) => ({
        trait,
        label: TRAIT_LABEL[trait],
        text: TRAIT_PHRASE[trait].replace("{n}", String(traitScores[trait])),
      }));

    return { careerKey: career.key, title: career.title, tagline: career.tagline, score, reasons };
  }).sort((a, b) => b.score - a.score);

  return { traitScores, topTraits, matches };
}

/** The three careers we actually show. */
export function topMatches(answers: number[]): CareerMatch[] {
  return scoreAssessment(answers).matches.slice(0, 3);
}
