export interface ExperienceEntry {
  id: string;
  type: "work" | "education" | "military";
  role: string;
  organization: string;
  startDate: string;
  endDate?: string;
  highlights: string[];
}

export const experience: ExperienceEntry[] = [
  {
    id: "payoneer",
    type: "work",
    role: "Payments Specialist (Fraud & Chargeback)",
    organization: "Payoneer",
    startDate: "2021",
    highlights: [
      "Investigated chargeback disputes by analysing transaction evidence, communicating directly with banks and card networks, and making final dispute decisions within SLA timeframes.",
      "Detected and actioned fraud patterns through rule-based analysis of high-volume transaction data, flagging risk signals across accounts and card networks.",
      "Collaborated with Risk, Operations, and Compliance teams to resolve complex escalations across cross-functional stakeholders.",
    ],
  },
  {
    id: "hit",
    type: "education",
    role: "B.Sc. Computer Science",
    organization: "HIT — Holon Institute of Technology",
    startDate: "2023",
    endDate: "2026",
    highlights: [
      "GPA 96",
      "2 Times Dean's List, top 5% of class.",
      "Key courses: Algorithms 100, Operating Systems 100, Data Structures 97, Machine Learning 100, Database Systems 100.",
    ],
  },
  {
    id: "idf",
    type: "military",
    role: "Computer Network Administrator",
    organization: "Israel Defense Forces",
    startDate: "2018",
    endDate: "2021",
    highlights: [
      "Managed and maintained critical IT infrastructure, ensuring high availability and system stability.",
      "Diagnosed and resolved network, hardware, and software faults across the unit's IT infrastructure.",
    ],
  },
];
