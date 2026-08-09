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

// Project details for the /projects grid + case-study panel.
// `notes`/`facts` are sourced from each repo's README;
export const projects: Project[] = [
  {
    id: "stock-intelligence",
    year: 2026,
    name: "Stock Intelligence",
    blurb:
      "Full-stack stock analysis platform: a Fastify REST API, a Next.js frontend with interactive charts, and a Python indicators microservice.",
    tags: ["Fastify", "Next.js", "Python"],
    stack: [
      "TypeScript",
      "Fastify",
      "Next.js",
      "PostgreSQL",
      "Python",
      "FastAPI",
      "OpenAI API",
      "SSE",
    ],
    repo: "https://github.com/AfikHaviv/Stock_Intelligence",
    summary:
      "Full-stack stock analysis platform: a Fastify API backed by PostgreSQL caches price history from Twelve Data, while a Next.js frontend renders interactive charts, analyst consensus, and OpenAI-scored news sentiment. A separate Python FastAPI microservice computes technical indicators over the same database, and an SSE-streamed AI chatbot answers questions grounded on live price and news data.",
    notes: [
      "AI chatbot streams answers over SSE, grounded on live price, analyst-consensus, and news-sentiment data — 20-message context window per request, 100-message session cap.",
      "Cache-on-demand: the first lookup for a ticker pulls up to 5,000 daily bars per batch from Twelve Data into PostgreSQL; every repeat lookup is served straight from the cache.",
      "Technical indicators (SMA 20/50/200, EMA 12/26, RSI, MACD) are computed by a separate Python FastAPI microservice reading the same PostgreSQL instance, proxied through the Node API.",
    ],
    facts: [
      { k: "AI sentiment model", v: "OpenAI gpt-4o-mini" },
      { k: "Indicators service", v: "Python FastAPI + pandas-ta" },
      { k: "Chat context", v: "20-msg window, 100-msg session cap" },
      { k: "API surface", v: "11 REST/SSE endpoints" },
    ],
  },
  {
    id: "aws-order-management",
    year: 2026,
    name: "AWS Order Management",
    blurb:
      "Serverless order management: ten Python Lambdas behind API Gateway, DynamoDB storage, and an event-driven deletion pipeline.",
    tags: ["AWS", "Serverless", "Python"],
    stack: [
      "AWS Lambda",
      "API Gateway",
      "DynamoDB",
      "Python",
      "SNS",
      "SQS",
      "S3",
      "React",
      "AWS Amplify",
    ],
    repo: "https://github.com/AfikHaviv/AWS_Order_Managment",
    summary:
      "Serverless order management system on AWS: 10 Python Lambda functions behind API Gateway handle order CRUD, email notification subscriptions, and reporting. Deleting an order triggers an SNS fan-out that emails subscribers and, via a decoupled SQS queue, backs the order up to S3 with automatic retries and a dead-letter queue. A single-file React SPA (no build step) provides the frontend, hosted on AWS Amplify.",
    notes: [
      "10 Python 3.12 Lambda functions handle CRUD, notifications, backups, and reporting behind a single API Gateway REST API.",
      "Order deletion fans out through SNS: email subscribers are notified while a decoupled SQS queue feeds a backup Lambda that archives the order to S3 (3 retries, then a dead-letter queue).",
      "On-demand reporting: PDF summaries of deleted orders and full CSV exports are generated server-side and served via pre-signed S3 URLs.",
    ],
    facts: [
      { k: "Lambda functions", v: "10, Python 3.12" },
      { k: "Storage", v: "DynamoDB (GSI-indexed) + S3" },
      { k: "Deletion pipeline", v: "SNS → SQS → backup Lambda, 3 retries + DLQ" },
      { k: "Frontend", v: "Single-file React SPA, no build step" },
    ],
  },
  {
    id: "respinet",
    year: 2026,
    name: "RespiNet",
    blurb:
      "Dilated CNN that classifies lung-sound breath cycles as healthy or pathological at 95% validation accuracy.",
    tags: ["Python", "Deep Learning"],
    stack: ["Python", "Dilated CNN", "Mel-Spectrograms"],
    repo: "https://github.com/AfikHaviv/RespiNet",
    summary:
      "Dilated CNN pipeline classifying respiratory breath cycles as healthy or pathological from lung-sound recordings. An ambiguity-filtering step and a weighted sampler correct for the ICBHI dataset's severe class imbalance (90% sick vs. 10% healthy), and the dilated convolutions widen the receptive field enough to catch multi-second wheezes without extra compute.",
    notes: [
      "Dilated convolutions widen the model's receptive field to catch wheezes lasting over a second, without the compute cost of a deeper standard CNN.",
      "An ambiguity-filtering preprocessing step discards 'clean' breath cycles mislabeled as sick, and a WeightedRandomSampler corrects the ICBHI dataset's 90%-sick/10%-healthy imbalance.",
      "Trained on the ICBHI 2017 database — 920 recordings across 126 patients, segmented into roughly 6,900 individual breath cycles as Mel-spectrograms.",
    ],
    facts: [
      { k: "Held-out sensitivity", v: "98%" },
      { k: "Held-out F1-score", v: "0.97" },
      { k: "Best val. accuracy", v: "95.55% (epoch 9)" },
      { k: "Dataset", v: "ICBHI 2017 — 920 recordings, 126 patients" },
    ],
  },
  {
    id: "dermasense",
    year: 2026,
    name: "DermaSense",
    blurb:
      "Skin-lesion classifier plus a synthetic pipeline that mitigates racial bias in dermatology datasets.",
    tags: ["Python", "Machine Learning"],
    stack: [
      "Python",
      "ResNet50",
      "U²-Net",
      "Stable Diffusion XL",
      "Poisson Blending",
    ],
    repo: "https://github.com/AfikHaviv/DermaSense",
    summary:
      "Skin-lesion classifier tackling racial bias in dermatology AI: ISIC's training data skews heavily toward light skin tones, so a synthetic-data pipeline (U²-Net segmentation, Stable Diffusion XL texture generation, Poisson blending) generates medically accurate dark-skin (Fitzpatrick V/VI) lesion images to fill the gap. A ResNet50 trained on the mixed dataset is evaluated head-to-head against an ISIC-only baseline on a held-out dark-skin test set.",
    notes: [
      "Synthetic dark-skin lesion images are built by segmenting real lesions (U²-Net), generating Fitzpatrick V/VI textures with Stable Diffusion XL, then fusing the two via Poisson blending and histogram matching.",
      "Two identical ResNet50 models are compared head-to-head: one trained only on ISIC 2016 (light-skin), one trained on ISIC plus the synthetic dark-skin data, with class weighting to prevent the loss function collapsing onto the majority class.",
      "Evaluated on a held-out dark-skin test set, the diverse model beats the light-skin-only baseline by +11 points recall and +12 points F1-score.",
    ],
    facts: [
      { k: "Recall (dark skin)", v: "~79% → ~90% (+11%)" },
      { k: "F1-score (dark skin)", v: "~77% → ~89% (+12%)" },
      { k: "Synthetic pipeline", v: "U²-Net segmentation + SDXL + Poisson blending" },
      { k: "Model", v: "ResNet50, baseline vs. diverse-trained" },
    ],
  },
  {
    id: "steam-game-rag-search",
    year: 2025,
    name: "Steam Game RAG Search",
    blurb:
      "Retrieval pipeline that finds games from natural-language descriptions using OpenAI embeddings and ChromaDB.",
    tags: ["RAG", "OpenAI", "ChromaDB"],
    stack: ["Python", "FastAPI", "OpenAI Embeddings", "ChromaDB", "HTML/CSS/JS"],
    repo: "https://github.com/AfikHaviv/Steam_Game_RAG_Search",
    summary:
      "Retrieval-only RAG pipeline for semantic game search: 150 games from Kaggle's Steam Games dataset are embedded with OpenAI's text-embedding-3-small (one chunk per game — name, genres, tags, and description concatenated) and indexed in a local ChromaDB store using cosine similarity. A FastAPI backend serves natural-language queries against the index; a vanilla HTML/CSS/JS frontend returns the top 5 matches with similarity scores.",
    notes: [
      "Deliberately implements only the retrieval half of RAG (no LLM generation step) — each game is embedded as a single chunk (name + genres + tags + description) rather than split by length, since splitting a game's description would sever its context.",
      "ChromaDB runs as a local persistent client with no Docker/server setup, configured for cosine similarity (`hnsw:space: cosine`) over OpenAI's `text-embedding-3-small` embeddings.",
      "Returns the top 5 semantic matches with similarity scores for free-text queries like 'atmospheric survival game with zombies' — no keyword matching involved.",
    ],
    facts: [
      { k: "Embedding model", v: "OpenAI text-embedding-3-small" },
      { k: "Indexed games", v: "150 (top-relevance subset of Kaggle Steam dataset)" },
      { k: "Similarity metric", v: "Cosine (ChromaDB hnsw:space)" },
      { k: "Results returned", v: "Top 5 matches per query" },
    ],
  },
  {
    id: "asyncserverside",
    year: 2025,
    name: "AsyncServerSide",
    blurb:
      "Four independent Express services — users, costs, logs, admin — each with its own Mongo layer, structured logging and Jest suite.",
    tags: ["Express", "MongoDB", "Microservices"],
    stack: [
      "Express",
      "MongoDB",
      "Mongoose",
      "pino",
      "Jest",
      "Supertest",
      "Axios",
      "Render",
    ],
    repo: "https://github.com/AfikHaviv/AsyncServerSide",
    summary:
      "Distributed cost-tracking system: four independent Express 5 microservices (users, costs, admin, logs) share a single MongoDB Atlas cluster, each deployed separately on Render. The costs service validates a user's existence via a synchronous HTTP call to the users service before recording an expense, and every service writes structured request logs to a shared MongoDB collection that the logs service exposes through its own API.",
    notes: [
      "Costs Service validates a user exists via a synchronous `GET /api/users/:id` call to the Users Service before persisting a new cost — cross-service business rules enforced over HTTP, not a shared database table.",
      "Monthly cost reports are cached in a `reports` collection for past months (unique index on userid/year/month); the current month is always recomputed on demand since new costs can still be added.",
      "Every service shares the same `logger.js`, writing structured pino-http logs (method, URL, status, response time) to a shared MongoDB `logs` collection — swapped to stdout under `NODE_ENV=test` so unit tests don't need a live database.",
    ],
    facts: [
      { k: "Services", v: "4 independent Express 5 apps, deployed separately on Render" },
      { k: "Testing", v: "Jest + Supertest — Mongoose & Axios mocked, no live DB" },
      { k: "Error codes", v: "9 standardized codes (e.g. USER_NOT_FOUND, PAST_DATE_NOT_ALLOWED)" },
      { k: "Team", v: "3 contributors" },
    ],
  },
  {
    id: "algorithms-visualizer",
    year: 2025,
    name: "Algorithms Visualizer",
    blurb:
      "Interactive maze tool that animates five pathfinding algorithms and reports cells visited, path length and time.",
    tags: ["Python", "tkinter"],
    stack: ["Python", "tkinter", "ttkbootstrap"],
    repo: "https://github.com/AfikHaviv/Algorithms_Visualization",
    summary:
      "Interactive Python/tkinter maze visualizer for pathfinding algorithms: draw walls and set start/end points by hand or generate a random maze via recursive backtracking, then watch BFS, DFS, A*, Bidirectional BFS, or Jump Point Search solve it step by step at an adjustable speed. A stats panel tracks cells visited, path length, solve time, and best time per maze.",
    notes: [
      "Five algorithms are selectable side-by-side: BFS, DFS, A* (heuristic-guided), Bidirectional BFS (searches from both ends), and Jump Point Search (an A* variant optimized for uniform grids).",
      "Mazes are either drawn by hand (click-drag walls, right-click to place start/end) or generated automatically with the Recursive Backtracker algorithm.",
      "A stats panel reports cells visited, final path length, solve time, and the best recorded time for the current maze, alongside a per-algorithm info button with a short description.",
    ],
    facts: [
      { k: "Algorithms", v: "BFS, DFS, A*, Bidirectional BFS, Jump Point Search" },
      { k: "Maze generation", v: "Recursive Backtracker" },
      { k: "UI", v: "Python + tkinter/ttkbootstrap, canvas-based" },
    ],
  },
  {
    id: "connect-four",
    year: 2025,
    name: "Connect Four",
    blurb:
      "Multiplayer online Connect Four on a framework-free Node server with board state held in MySQL.",
    tags: ["Node.js", "MySQL"],
    stack: ["Node.js", "MySQL", "HTML Canvas"],
    repo: "https://github.com/AfikHaviv/Connect-Four",
    summary:
      "Two-player online Connect Four with a framework-free Node.js backend (built on the built-in http module) and a MySQL-backed game board. The client polls a `/api/checkWin` endpoint to sync board state and detect the winner, drawing the board on an HTML canvas; a third player joining opens a fresh board rather than queueing.",
    notes: [
      "No web framework — `server.js` uses Node's built-in `http` module directly, routing `/api/*` requests to `api.js` for game logic and MySQL queries.",
      "Real-time sync is polling-based, not WebSockets: the client repeatedly calls `/api/checkWin` to pick up opponent moves and detect a win or draw.",
      "Board state (players, current turn, winner, board JSON) lives entirely in a single MySQL `boards` row per game; a third player joining opens a new board rather than spectating or queueing.",
    ],
    facts: [
      { k: "Backend", v: "Node.js http module, no framework" },
      { k: "Sync strategy", v: "Polling (/api/checkWin), not WebSockets" },
      { k: "Storage", v: "MySQL — one row per board (JSON board state)" },
    ],
  },
];
