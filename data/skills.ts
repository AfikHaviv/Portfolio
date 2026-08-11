export interface SkillCategory {
  category: string;
  items: string[];
}

export const skills: SkillCategory[] = [
  {
    category: "Programming Languages",
    items: ["Python", "JavaScript (Node.js)", "TypeScript", "SQL"],
  },
  {
    category: "Frameworks & Tools",
    items: [
      "Docker",
      "Express.js",
      "Fastify",
      "FastAPI",
      "React",
      "Next.js",
      "AWS",
      "MongoDB (NoSQL)",
      "PostgreSQL",
      "MySQL",
      "REST APIs",
      "OpenAI API",
      "Git",
      "CI/CD",
      "Jenkins",
      "GitHub Actions",
      "Postman",
      "Jest",
      "Pytest",
    ],
  },
  {
    category: "Computer Science Concepts",
    items: [
      "Microservices",
      "Serverless Architecture",
      "Caching",
      "LLM Integration",
      "Server-Sent Events (SSE)",
      "Data Pipelines",
      "Unit Testing",
      "Async Programming",
      "OOP",
      "Data Structures",
      "Algorithms",
      "Machine Learning",
      "AI Driven Development",
    ],
  },
  {
    category: "Machine Learning & AI",
    items: [
      "PyTorch",
      "NumPy",
      "pandas",
      "Matplotlib",
      "OpenCV",
      "Scikit-learn",
      "CNNs",
      "Data Augmentation",
      "Data Generation",
      "Computer Vision",
      "Audio Classification",
    ],
  },
  {
    category: "Infrastructure",
    items: ["Linux", "AWS", "Git", "CI/CD", "Jenkins", "Docker"],
  },
  {
    category: "Languages",
    items: ["Hebrew — Native", "English — Highly Proficient"],
  },
];
