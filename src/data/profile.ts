export const PROFILE = {
  name: "Devansh Sharma",
  roleLine: "Computer Science Undergraduate · Backend & AI Systems",
  location: "Lucknow, Uttar Pradesh, India",
  email: "devansh28sharma@gmail.com",
  github: "https://github.com/Elvis280",
  linkedin: "https://www.linkedin.com/in/devansh-sharma28/",
  leetcode: "https://leetcode.com/u/Devansh28",
  resumeUrl: "/resume/Devansh_Resume.pdf",
  portraitSrc: "/images/profile_pic.webp",
  portraitAlt: "Devansh Sharma portrait",
  aboutBio:
    "I am a Computer Science undergraduate interested in backend engineering and AI application development. I build database-driven applications, backend APIs and intelligent systems using Python, C#, ASP.NET Core, PostgreSQL and modern AI techniques.",
  education: {
    degree: "B.Tech in Computer Science and Engineering",
    institution: "Shri Ramswaroop Memorial College of Engineering and Management (SRMCEM)",
    period: "September 2023 – May 2027",
    location: "Lucknow, Uttar Pradesh, India",
  },
};

export interface JourneyMilestone {
  year: string;
  entries: {
    title: string;
    organization: string;
    period?: string;
    detail: string;
  }[];
}

export const JOURNEY_MILESTONES: JourneyMilestone[] = [
  {
    year: "2023",
    entries: [
      {
        title: "B.Tech Computer Science and Engineering",
        organization: "SRMCEM, Lucknow",
        period: "September 2023 – May 2027",
        detail:
          "Started undergraduate studies in Computer Science and Engineering.",
      },
    ],
  },
  {
    year: "2024",
    entries: [
      {
        title: "Python Full-Stack Internship",
        organization: "SRDT Training Program",
        period: "2024",
        detail:
          "Built database-driven web applications using Python, Flask, and MySQL with CRUD workflows and relational schemas.",
      },
      {
        title: "AI/ML Internship",
        organization: "SRDT Training Program",
        period: "2024",
        detail:
          "Worked on retail analytics workflows including preprocessing, feature preparation, customer segmentation, churn prediction, and forecasting.",
      },
      {
        title: "GeeksforGeeks Student Chapter",
        organization: "GeeksforGeeks SRMCEM",
        period: "From October 2024",
        detail:
          "Started student chapter involvement as Technical Coordinator before moving into outreach leadership.",
      },
    ],
  },
  {
    year: "2025",
    entries: [
      {
        title: "Technical Lead",
        organization: "AlgoZenith SRMCEM",
        period: "From August 2025",
        detail:
          "Led technical sessions, coding events, and competitive programming mentorship within the campus chapter.",
      },
      {
        title: "Smart India Hackathon 2025 Qualifier",
        organization: "Ministry of Education & AICTE",
        period: "2025",
        detail:
          "Qualified for Smart India Hackathon 2025 alongside ongoing AI and backend development credentials.",
      },
    ],
  },
  {
    year: "2026",
    entries: [
      {
        title: "Leadership Tenures Concluded",
        organization: "AlgoZenith SRMCEM & GeeksforGeeks SRMCEM",
        period: "Ended August 2026",
        detail:
          "Completed campus leadership terms listed in the current resume.",
      },
    ],
  },
];

export interface LeadershipPhoto {
  src: string;
  alt: string;
  chapter: string;
  caption: string;
}

export const LEADERSHIP_PHOTOS: LeadershipPhoto[] = [
  {
    src: "/images/leadership/algozenith-01.webp",
    alt: "AlgoZenith SRMCEM technical session",
    chapter: "AlgoZenith SRMCEM",
    caption: "Technical Lead · Session & chapter activity",
  },
  {
    src: "/images/leadership/algozenith-02.webp",
    alt: "AlgoZenith SRMCEM coding event",
    chapter: "AlgoZenith SRMCEM",
    caption: "Technical Lead · Campus coding event",
  },
  {
    src: "/images/leadership/gfg-01.webp",
    alt: "GeeksforGeeks SRMCEM chapter event",
    chapter: "GeeksforGeeks SRMCEM",
    caption: "Chapter Involvement · Technical community event",
  },
  {
    src: "/images/leadership/gfg-02.webp",
    alt: "GeeksforGeeks SRMCEM workshop",
    chapter: "GeeksforGeeks SRMCEM",
    caption: "Chapter Involvement · Workshop & outreach",
  },
];

export interface AchievementItem {
  title: string;
  issuer: string;
  verificationUrl?: string;
}

export const VERIFIED_ACHIEVEMENTS: AchievementItem[] = [
  {
    title: "Smart India Hackathon 2025 — Qualifier",
    issuer: "Ministry of Education & AICTE",
    verificationUrl: "https://www.sih.gov.in/",
  },
  {
    title: "Agentic AI Day — Google Cloud Boost",
    issuer: "Google Cloud & Hack2skill",
    verificationUrl:
      "https://certificate.hack2skill.com/user/aidayideasubmission/2025H2S06AID-I14934",
  },
  {
    title: "Oracle Certified Foundations Associate – Agentic AI",
    issuer: "Oracle University",
    verificationUrl: "https://education.oracle.com/",
  },
  {
    title: "Neo4j Certified Professional",
    issuer: "Neo4j GraphAcademy",
    verificationUrl:
      "https://graphacademy.neo4j.com/c/3439211c-c06e-490e-bee2-66dbcd2016e7/",
  },
  {
    title: "Kaggle Python Track",
    issuer: "Kaggle Learn",
    verificationUrl:
      "https://www.kaggle.com/learn/certification/devanshsharma/python",
  },
];
