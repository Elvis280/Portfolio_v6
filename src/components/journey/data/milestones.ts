export interface JourneyImage {
  /** Empty string renders an editorial archive placeholder plate until real photos are added */
  src: string;
  alt: string;
  caption?: string;
  frameCode?: string;
  placeholderLabel?: string;
}

export interface JourneyMilestone {
  id: string;
  number: string;
  navLabel: string;
  category: string;
  title: string;
  date: string;
  institution: string;
  location: string;
  description: string;
  featuredImage: JourneyImage;
  supportingImages: JourneyImage[];
  filmstripImages: JourneyImage[];
}

/**
 * Data-driven Journey checkpoints.
 * Replace placeholder `src: ""` entries with verified photographs under `public/images/journey/`.
 */
export const JOURNEY_MILESTONES: JourneyMilestone[] = [
  {
    id: "checkpoint-education",
    number: "01",
    navLabel: "Education",
    category: "EDUCATION",
    title: "Education",
    date: "2022",
    institution: "Lucknow Public School, South City",
    location: "Lucknow, India",
    description:
      "Completed my Senior Secondary with PCM and Computer Science.",
    featuredImage: {
      src: "",
      alt: "Lucknow Public School campus placeholder frame",
      caption: "Campus Archive — Add Photo",
      frameCode: "01 / A",
      placeholderLabel: "FEATURED PLATE · 16:10",
    },
    supportingImages: [
      {
        src: "",
        alt: "Academic memory placeholder frame 1",
        caption: "Archive Frame 01B",
        frameCode: "01 / B",
        placeholderLabel: "SUPPORT · 4:5",
      },
      {
        src: "",
        alt: "Academic memory placeholder frame 2",
        caption: "Archive Frame 01C",
        frameCode: "01 / C",
        placeholderLabel: "SUPPORT · 4:3",
      },
    ],
    filmstripImages: [
      {
        src: "",
        alt: "Filmstrip placeholder frame 1",
        frameCode: "F01",
        placeholderLabel: "FRAME 01",
      },
      {
        src: "",
        alt: "Filmstrip placeholder frame 2",
        frameCode: "F02",
        placeholderLabel: "FRAME 02",
      },
      {
        src: "",
        alt: "Filmstrip placeholder frame 3",
        frameCode: "F03",
        placeholderLabel: "FRAME 03",
      },
    ],
  },
  {
    id: "checkpoint-community",
    number: "02",
    navLabel: "Community",
    category: "COMMUNITY",
    title: "Community",
    date: "2024–Present",
    institution: "GeeksforGeeks Student Chapter",
    location: "Lucknow, India",
    description:
      "Faculty Connect & PR Lead and Alumni Coordinator — building technical community events and peer initiatives.",
    featuredImage: {
      src: "/images/leadership/gfg-01.webp",
      alt: "GeeksforGeeks Student Chapter campus event",
      caption: "GeeksforGeeks SRMCEM",
      frameCode: "02 / A",
    },
    supportingImages: [
      {
        src: "/images/leadership/gfg-02.webp",
        alt: "GeeksforGeeks Student Chapter workshop session",
        caption: "Workshop & Outreach",
        frameCode: "02 / B",
      },
    ],
    filmstripImages: [
      {
        src: "/images/leadership/gfg-01.webp",
        alt: "GFG chapter moment 1",
        frameCode: "F01",
      },
      {
        src: "/images/leadership/gfg-02.webp",
        alt: "GFG chapter moment 2",
        frameCode: "F02",
      },
      {
        src: "",
        alt: "GFG additional photo placeholder",
        frameCode: "F03",
        placeholderLabel: "FRAME 03",
      },
    ],
  },
  {
    id: "checkpoint-leadership",
    number: "03",
    navLabel: "Leadership",
    category: "LEADERSHIP",
    title: "Leadership",
    date: "2025–Present",
    institution: "AlgoZenith Student Chapter",
    location: "Lucknow, India",
    description:
      "Technical Lead — guiding coding sessions, peer mentorship, and campus technical programming.",
    featuredImage: {
      src: "/images/leadership/algozenith-01.webp",
      alt: "AlgoZenith Student Chapter technical session",
      caption: "AlgoZenith SRMCEM",
      frameCode: "03 / A",
    },
    supportingImages: [
      {
        src: "/images/leadership/algozenith-02.webp",
        alt: "AlgoZenith Student Chapter coding event",
        caption: "Coding Event",
        frameCode: "03 / B",
      },
    ],
    filmstripImages: [
      {
        src: "/images/leadership/algozenith-01.webp",
        alt: "AlgoZenith moment 1",
        frameCode: "F01",
      },
      {
        src: "/images/leadership/algozenith-02.webp",
        alt: "AlgoZenith moment 2",
        frameCode: "F02",
      },
      {
        src: "",
        alt: "AlgoZenith additional photo placeholder",
        frameCode: "F03",
        placeholderLabel: "FRAME 03",
      },
    ],
  },
  {
    id: "checkpoint-present",
    number: "04",
    navLabel: "Present",
    category: "PRESENT",
    title: "Present",
    date: "2023–2027",
    institution: "SRMCEM",
    location: "Lucknow, India",
    description:
      "Pursuing B.Tech in Computer Science and Engineering — building backend APIs, database systems, and AI applications.",
    featuredImage: {
      src: "/images/profile_pic.webp",
      alt: "Devansh Sharma portrait",
      caption: "The Digital Archive",
      frameCode: "04 / A",
    },
    supportingImages: [
      {
        src: "/images/exhibit-querysmith.webp",
        alt: "QuerySmith visual artwork",
        caption: "QuerySmith",
        frameCode: "04 / B",
      },
    ],
    filmstripImages: [
      {
        src: "/images/exhibit-querysmith.webp",
        alt: "QuerySmith frame",
        frameCode: "F01",
      },
      {
        src: "/images/exhibit-nexa.webp",
        alt: "Nexa frame",
        frameCode: "F02",
      },
      {
        src: "/images/exhibit-retailiq.webp",
        alt: "RetailIQ frame",
        frameCode: "F03",
      },
    ],
  },
];
