export interface ProjectFact {
  k: string;
  v: string;
}

export interface Project {
  id: string;
  year: number;
  name: string;
  blurb: string;
  tags: string[];
  stack: string[];
  repo: string;
  summary: string;
  notes: string[];
  facts: ProjectFact[];
}

// Mechanical fields only (id/year/name/blurb/tags/stack/repo), sourced from DESIGN.md §6.
// `summary` placeholders equal `blurb` for now; `notes`/`facts` are filled in per-project by
// SDLC/Projects/tasks/todo.md Tasks 2-5, sourced from each repo's README.
export const projects: Project[] = [
  {
    id: "stock-intelligence",
    year: 2026,
    name: "Stock Intelligence",
    blurb:
      "Full-stack stock analysis platform: Fastify API + Next.js frontend + Python indicators microservice",
    tags: ["Fastify", "Next.js", "Python"],
    stack: ["Fastify", "Next.js", "Python"],
    repo: "https://github.com/AfikHaviv/Stock_Intelligence",
    summary:
      "Full-stack stock analysis platform: Fastify API + Next.js frontend + Python indicators microservice",
    notes: [],
    facts: [],
  },
  {
    id: "aws-order-management",
    year: 2026,
    name: "AWS Order Management",
    blurb:
      "Serverless order management: 10 Python Lambdas, API Gateway, DynamoDB, event-driven deletion pipeline",
    tags: ["AWS", "Serverless", "Python"],
    stack: ["AWS Lambda", "API Gateway", "DynamoDB", "Python"],
    repo: "https://github.com/AfikHaviv/AWS_Order_Managment",
    summary:
      "Serverless order management: 10 Python Lambdas, API Gateway, DynamoDB, event-driven deletion pipeline",
    notes: [],
    facts: [],
  },
  {
    id: "respinet",
    year: 2026,
    name: "RespiNet",
    blurb: "Dilated CNN classifying lung-sound breath cycles, 95% val. accuracy",
    tags: ["Python", "Deep Learning"],
    stack: ["Python", "Dilated CNN"],
    repo: "https://github.com/AfikHaviv/RespiNet",
    summary: "Dilated CNN classifying lung-sound breath cycles, 95% val. accuracy",
    notes: [],
    facts: [],
  },
  {
    id: "dermasense",
    year: 2026,
    name: "DermaSense",
    blurb:
      "Skin-lesion classifier + synthetic pipeline mitigating racial bias in dermatology datasets",
    tags: ["Python", "Machine Learning"],
    stack: ["Python", "Synthetic Data Pipeline"],
    repo: "https://github.com/AfikHaviv/DermaSense",
    summary:
      "Skin-lesion classifier + synthetic pipeline mitigating racial bias in dermatology datasets",
    notes: [],
    facts: [],
  },
  {
    id: "steam-game-rag-search",
    year: 2026,
    name: "Steam Game RAG Search",
    blurb: "Retrieval pipeline over Steam games via OpenAI embeddings + ChromaDB",
    tags: ["RAG", "OpenAI", "ChromaDB"],
    stack: ["Python", "OpenAI Embeddings", "ChromaDB"],
    repo: "https://github.com/AfikHaviv/Steam_Game_RAG_Search",
    summary: "Retrieval pipeline over Steam games via OpenAI embeddings + ChromaDB",
    notes: [],
    facts: [],
  },
  {
    id: "asyncserverside",
    year: 2025,
    name: "AsyncServerSide",
    blurb:
      "Four independent Express microservices (users/costs/logs/admin), Mongo, pino logging, Jest",
    tags: ["Express", "MongoDB", "Microservices"],
    stack: ["Express", "MongoDB", "pino", "Jest"],
    repo: "https://github.com/AfikHaviv/AsyncServerSide",
    summary:
      "Four independent Express microservices (users/costs/logs/admin), Mongo, pino logging, Jest",
    notes: [],
    facts: [],
  },
  {
    id: "algorithms-visualizer",
    year: 2025,
    name: "Algorithms Visualizer",
    blurb: "tkinter maze tool animating 5 pathfinding algorithms",
    tags: ["Python", "tkinter"],
    stack: ["Python", "tkinter"],
    repo: "https://github.com/AfikHaviv/Algorithms_Visualization",
    summary: "tkinter maze tool animating 5 pathfinding algorithms",
    notes: [],
    facts: [],
  },
  {
    id: "connect-four",
    year: 2025,
    name: "Connect Four",
    blurb: "Two-player online Connect Four, framework-free Node server, MySQL board state",
    tags: ["Node.js", "MySQL"],
    stack: ["Node.js", "MySQL"],
    repo: "https://github.com/AfikHaviv/Connect-Four",
    summary: "Two-player online Connect Four, framework-free Node server, MySQL board state",
    notes: [],
    facts: [],
  },
];
