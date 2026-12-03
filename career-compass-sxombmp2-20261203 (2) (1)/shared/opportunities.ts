// ── Curated opportunity catalog ──────────────────────────────────────────────
// Real, well-known programmes with real links. Deadlines are INDICATIVE — the
// app says so on screen. Nothing here scrapes or syncs from an external site.

export type OpportunityKind = "course" | "hackathon" | "internship" | "scholarship" | "project";

export const KIND_LABEL: Record<OpportunityKind, string> = {
  course: "Course",
  hackathon: "Hackathon",
  internship: "Internship",
  scholarship: "Scholarship",
  project: "Project",
};

export interface SeedOpportunity {
  slug: string;
  kind: OpportunityKind;
  title: string;
  org: string;
  description: string;
  /** Days from "now" used to derive an indicative deadline at seed time. */
  deadlineInDays: number | null;
  eligibility: string;
  url: string;
  tags: string[];
  careerKeys: string[];
}

export const OPPORTUNITY_SEED: SeedOpportunity[] = [
  // ── Courses ────────────────────────────────────────────────────────────────
  {
    slug: "fcc-responsive-web-design",
    kind: "course",
    title: "Responsive Web Design Certification",
    org: "freeCodeCamp",
    description:
      "About 300 hours of hands-on HTML and CSS, ending in five projects you can put straight on a portfolio. Free, self-paced, and the certificate is genuinely respected for entry-level front-end work.",
    deadlineInDays: null,
    eligibility: "Anyone. No prerequisites, no fee.",
    url: "https://www.freecodecamp.org/learn/2022/responsive-web-design/",
    tags: ["HTML", "CSS", "Beginner", "Free"],
    careerKeys: ["software-engineer", "product-designer", "founder"],
  },
  {
    slug: "fcc-scientific-computing-python",
    kind: "course",
    title: "Scientific Computing with Python",
    org: "freeCodeCamp",
    description:
      "Python fundamentals through five build-it-yourself projects. The fastest honest route from 'I have never coded' to 'I can write a working program'.",
    deadlineInDays: null,
    eligibility: "Anyone. No prerequisites, no fee.",
    url: "https://www.freecodecamp.org/learn/scientific-computing-with-python/",
    tags: ["Python", "Beginner", "Free"],
    careerKeys: ["software-engineer", "data-analyst", "cybersecurity", "founder"],
  },
  {
    slug: "nptel-python",
    kind: "course",
    title: "Programming, Data Structures and Algorithms using Python",
    org: "NPTEL / IIT Madras",
    description:
      "A 12-week certified course from IIT faculty, with a proctored exam. The certificate carries real weight with Indian recruiters and is cheap compared to any private course.",
    deadlineInDays: 24,
    eligibility: "Open to all. Exam fee applies for the certificate.",
    url: "https://nptel.ac.in/courses/106106145",
    tags: ["Python", "DSA", "Certified", "IIT"],
    careerKeys: ["software-engineer", "data-analyst"],
  },
  {
    slug: "nptel-dbms",
    kind: "course",
    title: "Data Base Management System",
    org: "NPTEL / IIT Kharagpur",
    description:
      "Relational model, SQL, normalisation, transactions and indexing, taught properly. The database knowledge that separates people who can write a query from people who can design a schema.",
    deadlineInDays: 24,
    eligibility: "Open to all. Exam fee applies for the certificate.",
    url: "https://nptel.ac.in/courses/106105175",
    tags: ["SQL", "Databases", "Certified"],
    careerKeys: ["software-engineer", "data-analyst"],
  },
  {
    slug: "google-data-analytics",
    kind: "course",
    title: "Google Data Analytics Professional Certificate",
    org: "Google (Coursera)",
    description:
      "Eight courses covering spreadsheets, SQL, R and Tableau, built around a full case-study project. Financial aid is available and commonly granted for students in India.",
    deadlineInDays: null,
    eligibility: "Open to all. Paid, with financial aid available.",
    url: "https://www.coursera.org/professional-certificates/google-data-analytics",
    tags: ["SQL", "Tableau", "R", "Certificate"],
    careerKeys: ["data-analyst", "product-manager"],
  },
  {
    slug: "kaggle-learn",
    kind: "course",
    title: "Kaggle Learn: Python, Pandas and Intro to ML",
    org: "Kaggle",
    description:
      "Short, free, exercise-driven micro-courses that run in the browser. The fastest way to get from zero to submitting a real competition notebook.",
    deadlineInDays: null,
    eligibility: "Anyone with a free Kaggle account.",
    url: "https://www.kaggle.com/learn",
    tags: ["Python", "Machine Learning", "Free"],
    careerKeys: ["data-analyst", "software-engineer"],
  },
  {
    slug: "figma-learn",
    kind: "course",
    title: "Figma Learn: Design Basics",
    org: "Figma",
    description:
      "Official, free, hands-on lessons on frames, auto-layout, components and prototyping — the exact tool most Indian product teams use day to day.",
    deadlineInDays: null,
    eligibility: "Anyone with a free Figma account.",
    url: "https://help.figma.com/hc/en-us/categories/360002051613-Getting-started",
    tags: ["Figma", "UI", "Free"],
    careerKeys: ["product-designer", "product-manager", "founder"],
  },
  {
    slug: "tryhackme-beginner",
    kind: "course",
    title: "TryHackMe: Complete Beginner Path",
    org: "TryHackMe",
    description:
      "Guided, browser-based security labs from networking basics to your first exploitation exercise. Free rooms cover most of the path, and your public profile shows real completed work.",
    deadlineInDays: null,
    eligibility: "Anyone. Free tier covers most rooms.",
    url: "https://tryhackme.com/path/outline/beginner",
    tags: ["Security", "Linux", "Labs", "Free"],
    careerKeys: ["cybersecurity"],
  },
  {
    slug: "cs50x",
    kind: "course",
    title: "CS50x: Introduction to Computer Science",
    org: "Harvard (edX)",
    description:
      "The most famous introductory CS course in the world, free to audit. Hard, well-produced, and it will make every later course feel easier.",
    deadlineInDays: null,
    eligibility: "Open to all. Free to audit; paid certificate optional.",
    url: "https://cs50.harvard.edu/x/",
    tags: ["Computer Science", "C", "Python", "Free"],
    careerKeys: ["software-engineer", "cybersecurity"],
  },

  // ── Hackathons ─────────────────────────────────────────────────────────────
  {
    slug: "smart-india-hackathon",
    kind: "hackathon",
    title: "Smart India Hackathon",
    org: "Ministry of Education, Govt. of India",
    description:
      "The largest open innovation hackathon in the world. Teams of six solve real problem statements submitted by ministries and companies. Winning is a genuine credential in India.",
    deadlineInDays: 38,
    eligibility: "Teams of 6 from a recognised institution; at least one female member required.",
    url: "https://www.sih.gov.in/",
    tags: ["Team", "Government", "National"],
    careerKeys: ["software-engineer", "data-analyst", "founder", "product-manager"],
  },
  {
    slug: "gsoc",
    kind: "hackathon",
    title: "Google Summer of Code",
    org: "Google",
    description:
      "A paid, 12-week open-source contribution programme with a stipend. You propose a project to an open-source organisation, get a mentor, and ship real code used by real people.",
    deadlineInDays: 96,
    eligibility: "18+, new to open source. Students and beginners strongly preferred.",
    url: "https://summerofcode.withgoogle.com/",
    tags: ["Open Source", "Paid", "Global"],
    careerKeys: ["software-engineer", "cybersecurity", "data-analyst"],
  },
  {
    slug: "hacktoberfest",
    kind: "hackathon",
    title: "Hacktoberfest",
    org: "DigitalOcean",
    description:
      "A month-long open-source event every October: four merged pull requests earns you swag and, more usefully, a public contribution history on GitHub.",
    deadlineInDays: 12,
    eligibility: "Anyone with a GitHub account. Beginners explicitly welcome.",
    url: "https://hacktoberfest.com/",
    tags: ["Open Source", "Beginner", "Free"],
    careerKeys: ["software-engineer", "cybersecurity"],
  },
  {
    slug: "flipkart-grid",
    kind: "hackathon",
    title: "Flipkart GRiD",
    org: "Flipkart",
    description:
      "A multi-round engineering challenge with a robotics track and a software track. Finalists get internship and pre-placement interview opportunities.",
    deadlineInDays: 52,
    eligibility: "Students in engineering programmes, typically 2nd and 3rd year.",
    url: "https://unstop.com/competitions",
    tags: ["Product Company", "Internship Pipeline"],
    careerKeys: ["software-engineer", "data-analyst"],
  },
  {
    slug: "kaggle-competitions",
    kind: "hackathon",
    title: "Kaggle Playground Competitions",
    org: "Kaggle",
    description:
      "Monthly, beginner-friendly machine-learning competitions with public leaderboards. Low stakes, real feedback, and a public profile that shows how you rank.",
    deadlineInDays: null,
    eligibility: "Anyone with a free account.",
    url: "https://www.kaggle.com/competitions",
    tags: ["Machine Learning", "Leaderboard", "Free"],
    careerKeys: ["data-analyst", "software-engineer"],
  },
  {
    slug: "picoctf",
    kind: "hackathon",
    title: "picoCTF",
    org: "Carnegie Mellon University",
    description:
      "A free, beginner-focused capture-the-flag competition. Every challenge has a write-up culture, which is exactly how security people actually learn.",
    deadlineInDays: 70,
    eligibility: "Open to all; designed for school and college students.",
    url: "https://picoctf.org/",
    tags: ["Security", "CTF", "Beginner", "Free"],
    careerKeys: ["cybersecurity"],
  },

  // ── Internships ────────────────────────────────────────────────────────────
  {
    slug: "aicte-internship",
    kind: "internship",
    title: "AICTE Internship Portal",
    org: "AICTE, Govt. of India",
    description:
      "A government-run portal listing verified internships across companies and research labs, many with a stipend. Underused by students, which is exactly why it is worth checking.",
    deadlineInDays: null,
    eligibility: "Students enrolled in an AICTE-approved institution.",
    url: "https://internship.aicte-india.org/",
    tags: ["Government", "Stipend", "Verified"],
    careerKeys: ["software-engineer", "data-analyst", "product-designer", "cybersecurity"],
  },
  {
    slug: "internshala",
    kind: "internship",
    title: "Internshala: Internships and Live Projects",
    org: "Internshala",
    description:
      "The largest volume of Indian internships, including work-from-home and 'live project' listings that are easier to get without experience. Filter by stipend and duration.",
    deadlineInDays: null,
    eligibility: "Students and fresh graduates.",
    url: "https://internshala.com/internships",
    tags: ["Volume", "Work From Home", "Live Projects"],
    careerKeys: ["software-engineer", "data-analyst", "product-designer", "product-manager", "founder"],
  },
  {
    slug: "google-step",
    kind: "internship",
    title: "Google STEP Internship",
    org: "Google",
    description:
      "A paid summer internship aimed specifically at first- and second-year undergraduates, with mentorship built in. One of the few big-tech programmes designed for people with no experience yet.",
    deadlineInDays: 60,
    eligibility: "1st/2nd year undergraduates in CS or related fields.",
    url: "https://www.google.com/about/careers/applications/students/",
    tags: ["Big Tech", "Paid", "Mentored"],
    careerKeys: ["software-engineer"],
  },
  {
    slug: "microsoft-explore",
    kind: "internship",
    title: "Microsoft Explore Internship",
    org: "Microsoft",
    description:
      "A 12-week programme for first- and second-year students that rotates through program management, design and engineering — useful if you are unsure which of the three you want.",
    deadlineInDays: 60,
    eligibility: "1st/2nd year undergraduates.",
    url: "https://careers.microsoft.com/v2/global/en/students",
    tags: ["Big Tech", "Paid", "Rotational"],
    careerKeys: ["software-engineer", "product-manager", "product-designer"],
  },
  {
    slug: "zomato-swiggy-intern",
    kind: "internship",
    title: "Product & Analytics Internships (Indian startups)",
    org: "Unstop listings",
    description:
      "Indian product startups hire interns year-round for analytics, product and growth roles. Smaller names, faster process, and far more real responsibility than a big-tech internship.",
    deadlineInDays: null,
    eligibility: "Varies by listing; most accept 2nd year onwards.",
    url: "https://unstop.com/internships",
    tags: ["Startups", "Analytics", "Product"],
    careerKeys: ["product-manager", "data-analyst", "founder"],
  },

  // ── Scholarships ───────────────────────────────────────────────────────────
  {
    slug: "nsp-scholarships",
    kind: "scholarship",
    title: "National Scholarship Portal",
    org: "Ministry of Electronics & IT, Govt. of India",
    description:
      "The single portal for most central and state scholarships — merit-cum-means, SC/ST/OBC, minority and girl-child schemes. One application, many schemes.",
    deadlineInDays: 30,
    eligibility: "Varies by scheme; family income limits usually apply.",
    url: "https://scholarships.gov.in/",
    tags: ["Government", "Merit", "Means-based"],
    careerKeys: ["software-engineer", "data-analyst", "product-designer", "cybersecurity", "civil-services", "healthcare", "product-manager", "founder"],
  },
  {
    slug: "reliance-foundation",
    kind: "scholarship",
    title: "Reliance Foundation Undergraduate Scholarship",
    org: "Reliance Foundation",
    description:
      "Up to ₹2 lakh of undergraduate support for students with strong academics and limited family income, plus mentoring and a network. One of the largest private scholarship programmes in India.",
    deadlineInDays: 45,
    eligibility: "First-year undergraduates; income and merit criteria apply.",
    url: "https://www.reliancefoundation.org/scholarships",
    tags: ["Private", "Merit", "Mentoring"],
    careerKeys: ["software-engineer", "data-analyst", "product-designer", "healthcare", "civil-services"],
  },
  {
    slug: "inspire-scholarship",
    kind: "scholarship",
    title: "INSPIRE Scholarship (SHE)",
    org: "Department of Science & Technology",
    description:
      "₹80,000 a year for students pursuing B.Sc/M.Sc in the natural sciences, aimed at keeping strong students in science research rather than engineering alone.",
    deadlineInDays: 40,
    eligibility: "Top-ranked students entering B.Sc/M.Sc in natural or basic sciences.",
    url: "https://online-inspire.gov.in/",
    tags: ["Science", "Research", "Government"],
    careerKeys: ["data-analyst", "healthcare"],
  },

  // ── Projects ───────────────────────────────────────────────────────────────
  {
    slug: "project-personal-tracker",
    kind: "project",
    title: "Build a tool you would actually use",
    org: "Self-directed",
    description:
      "A study tracker, a split-the-bill app, a bus-timing scraper. The best first project is one you would open even if nobody graded it — because you will finish it.",
    deadlineInDays: null,
    eligibility: "You, this week.",
    url: "https://github.com/topics/beginner-project",
    tags: ["Portfolio", "Beginner", "Solo"],
    careerKeys: ["software-engineer", "founder", "product-designer"],
  },
  {
    slug: "project-public-dataset",
    kind: "project",
    title: "Analyse a public dataset nobody has written about",
    org: "data.gov.in / Kaggle",
    description:
      "Pick a dataset from data.gov.in or Kaggle, ask one real question, and publish the notebook with your reasoning and its limitations. The limitation section is what makes it credible.",
    deadlineInDays: null,
    eligibility: "Anyone.",
    url: "https://data.gov.in/",
    tags: ["Data", "Portfolio", "Solo"],
    careerKeys: ["data-analyst", "product-manager"],
  },
  {
    slug: "project-redesign",
    kind: "project",
    title: "Redesign an app you use every day",
    org: "Self-directed",
    description:
      "Pick an app, document what is broken, and rebuild three screens in Figma with your reasoning written down. Screens without reasoning are decoration; with reasoning they are a case study.",
    deadlineInDays: null,
    eligibility: "Anyone with a free Figma account.",
    url: "https://www.figma.com/community",
    tags: ["Design", "Portfolio", "Case Study"],
    careerKeys: ["product-designer", "product-manager"],
  },
  {
    slug: "project-ctf-writeups",
    kind: "project",
    title: "Publish five CTF write-ups",
    org: "Self-directed",
    description:
      "Solve five picoCTF challenges and write up each one with screenshots and reasoning. This is the single most effective security portfolio, and almost nobody does it.",
    deadlineInDays: null,
    eligibility: "Anyone.",
    url: "https://picoctf.org/",
    tags: ["Security", "Writing", "Portfolio"],
    careerKeys: ["cybersecurity"],
  },
];
