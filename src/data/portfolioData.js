
export const SOCIAL_LINKS = [
  {
    label: "GitHub",
    href: "https://github.com/youssefmoharm",
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/youssefmoharm",
  },
  {
    label: "Email",
    href: "mailto:youssefmoharm74@gmail.com",
  },
];

// `project` links a skill to the project that shows it in use.
export const SKILLS = [
  {
    category: "LLM & Speech",
    items: [
      { name: "LLM translation pipelines", project: "cyrkil-voice" },
      { name: "Text-to-SQL", project: "text-to-sql-platform" },
      { name: "Retrieval with pgvector", project: "text-to-sql-platform" },
      { name: "Azure Speech", project: "cyrkil-voice" },
      { name: "Output guardrails", project: "text-to-sql-platform" },
    ],
  },
  {
    category: "Machine Learning",
    items: [
      { name: "Scikit-learn", project: "misinformation" },
      { name: "PyTorch", project: "misinformation" },
      { name: "Reinforcement learning", project: "refuel-reach" },
      { name: "Imbalanced data", project: "fraud-detection" },
      { name: "TensorFlow / Keras" },
    ],
  },
  {
    category: "Languages & Data",
    items: [
      { name: "Python", project: "text-to-sql-platform" },
      { name: "TypeScript", project: "cyrkil-voice" },
      { name: "SQL", project: "text-to-sql-platform" },
      { name: "Pandas & NumPy", project: "misinformation" },
      { name: "OpenCV", project: "image-enhancer" },
      { name: "Java" },
      { name: "C++" },
    ],
  },
  {
    category: "Backend & Databases",
    items: [
      { name: "FastAPI", project: "text-to-sql-platform" },
      { name: "PostgreSQL", project: "text-to-sql-platform" },
      { name: "Docker", project: "text-to-sql-platform" },
      { name: "Flask", project: "medical-diagnosis" },
      { name: "Fastify", project: "cyrkil-voice" },
      { name: "Supabase", project: "nerve" },
    ],
  },
  {
    category: "Tools & Frontend",
    items: [
      { name: "React", project: "cyrkil-voice" },
      { name: "WebRTC", project: "cyrkil-voice" },
      { name: "Tailwind CSS", project: "nerve" },
      { name: "Git & GitHub" },
    ],
  },
];

export const PROJECTS = [
  {
    id: "misinformation",
    credit: "Course project, team of 3",
    result: "95.9% accuracy on 7,965 held-out articles",
    shot: "/project-shots/misinformation.webp",
    discipline: "NLP · Research",
    title: "Detecting Misinformation in News Articles",
    description:
      "Fake-news classifier on the WELFake dataset with a live demo, Second Read: paste an article and it shows which way it leans and which words and writing habits pushed it there. A TF-IDF + style-feature model runs entirely in the browser; a RoBERTa + style gated-fusion hybrid is built and ready to train on GPU.",
    highlights: [
      "Cleaned WELFake from 72,134 to 53,097 articles, removing duplicates and source giveaways before splitting",
      "Eight interpretable style features (loaded words, all-caps, punctuation, sentence length…) next to TF-IDF word pairs",
      "Model exported to JavaScript and checked against Python to 1e-9, so the demo needs no server",
    ],
    tech: ["Python", "Scikit-learn", "TF-IDF", "PyTorch", "RoBERTa", "JavaScript"],
    impact:
      "95.9% accuracy and 0.955 macro F1 on 7,965 held-out articles, running in the browser in about a millisecond.",
    github: "https://github.com/youssefmoharm/Detecting-Misinformation-in-News-Articles",
    demo: "https://second-read-youssef-moharm.vercel.app",
    accent: "primary",
  },
  {
    id: "fraud-detection",
    result: "Shows a 0.86 precision falling to 0.014 at a realistic fraud rate",
    shot: "/project-shots/fraud-detection.webp",
    discipline: "Machine Learning",
    title: "Credit Card Fraud Detection",
    description:
      "Fraud-detection pipeline and live demo on synthetic transactions, shaped like the public European cardholder dataset. It shows why a model that looks good on balanced data can fail at a realistic fraud rate.",
    highlights: [
      "Scaling and resampling fitted on training rows only, inside one pipeline",
      "Original Random Forest re-tested on 20,000 rows at a realistic fraud rate",
      "Compared by PR AUC, with a threshold slider for false alarms against missed fraud",
    ],
    tech: ["Python", "Scikit-learn", "Pandas", "NumPy", "SMOTE"],
    impact:
      "An honest look at imbalanced classification. All reported results are on synthetic data; none are claimed for real transactions.",
    github: "https://github.com/youssefmoharm/Credit-card-fraud-detector-",
    demo: "https://credit-card-fraud-detector-zeta.vercel.app",
    accent: "accent",
  },
  {
    id: "image-enhancer",
    result: "Live web app, backed by 35 automated tests",
    shot: "/project-shots/image-enhancer.webp",
    discipline: "Computer Vision",
    title: "Medical Image Enhancer",
    description:
      "Streamlit-based web app for enhancing medical images. Supports denoising, sharpening, histogram equalization, and contrast adjustment with real-time before/after preview.",
    highlights: [
      "Classic OpenCV enhancement for X-rays, scans and slides; educational, not for diagnosis",
      "Denoising, sharpening, and histogram equalization pipelines",
      "Real-time preview with download functionality via Streamlit",
    ],
    tech: ["Python", "Streamlit", "OpenCV", "NumPy", "Pillow"],
    impact:
      "A no-code medical image processing tool accessible directly in the browser without any installation.",
    github: "https://github.com/youssefmoharm/image-enhancer",
    demo: "https://image-enhancer-ten-kappa.vercel.app",
    accent: "primary",
  },
  {
    id: "cyrkil-voice",
    credit: "Working prototype, built as a practical assignment for CYRKIL",
    result: "Median 1.2–1.5 s translation delay on a real call",
    shot: "/project-shots/cyrkil-voice.webp",
    discipline: "Speech AI · Real-time",
    title: "CYRKIL Live Voice Translation",
    description:
      "Real-time translated video calls between two phones. Each person speaks Arabic (Egyptian, Gulf, Levantine or Moroccan), English or French, and the other hears them translated in a natural voice about 1.5 seconds later, with live captions on both sides.",
    highlights: [
      "Speech recognition, LLM translation, an internal reviewer and streamed neural voice run in both directions at once",
      "Translates into spoken Arabic dialects rather than MSA, and protects numbers, prices, names and addresses before speaking",
      "Cut median end-to-end latency from about 3.4 s to 1.2–1.5 s with warm connections, model fallbacks and streamed audio",
    ],
    tech: ["TypeScript", "React", "WebRTC", "Fastify", "Azure Speech", "Groq", "Gemini"],
    impact:
      "Median latency of 1.47 s for Egyptian Arabic to English and 1.18 s for English to Egyptian Arabic, measured on a real two-phone call.",
    github: "https://github.com/youssefmoharm/cyrkil-live-voice-translation",
    demo: "https://cyrkil-live-voice-translation-production-0bc335ed.up.railway.app/",
    accent: "primary",
  },
  {
    id: "refuel-reach",
    credit: "Team of 3. I built the Q-learning and REINFORCE agents and the training logs",
    result: "My REINFORCE agent: 78.8% success on held-out seeds, vs 0% for a random driver",
    shot: "/project-shots/refuel-reach.webp",
    discipline: "Reinforcement Learning",
    title: "FuelQuest: RL with Limited Fuel",
    description:
      "A team project comparing Value Iteration, Q-learning and REINFORCE in a stochastic 8×8 grid world, where the agent must reach the goal, avoid hazards and decide when a detour to refuel is worth it.",
    highlights: [
      "Implemented the Q-learning and REINFORCE (policy gradient with baseline) agents and their training logs",
      "All methods share one environment, reward scheme, seeds and held-out evaluation protocol",
      "Tuned hyperparameters on validation seeds and reported mean and spread across 5 training seeds",
    ],
    tech: ["Python", "NumPy", "Reinforcement Learning", "Q-learning", "REINFORCE", "Pygame"],
    impact:
      "On held-out seeds my REINFORCE agent reaches 78.8% success. My Q-learning agent reaches 40.0% at the specified 5,000 episodes and 75.6% at 20,000. A teammate's Value Iteration, which knows the environment's rules, sets the ceiling at 91%.",
    github: "https://github.com/youssefmoharm/Refuel-Reach",
    demo: null,
    accent: "accent",
  },
  {
    id: "medical-diagnosis",
    credit: "Academic team project",
    result: "Explains every decision, rule by rule, live in the browser",
    shot: "/project-shots/medical-diagnosis.webp",
    discipline: "Expert Systems",
    title: "Medical Diagnosis Knowledge Base System",
    description:
      "Clinical decision support system with forward-chaining inference engine, MYCIN-style confidence factors, and professional web UI covering disease symptoms and diagnostic procedures.",
    highlights: [
      "Forward chaining inference engine with MYCIN certainty factors",
      "Conflict resolution strategies: LEX, MEA, and Complexity",
      "Professional web UI for interactive diagnosis sessions",
    ],
    tech: ["Python", "HTML/CSS", "Expert Systems", "MYCIN", "Forward Chaining"],
    impact:
      "A working classical AI system that shows which rules fired and why.",
    github: "https://github.com/youssefmoharm/medical-diagnosis-knowledge-base-system-",
    demo: "https://medtriage-eta.vercel.app",
    accent: "primary",
  },
  {
    id: "text-to-sql-platform",
    result: "Tenant isolation and SQL safety covered by 42 tests",
    shot: "/project-shots/text-to-sql-platform.webp",
    discipline: "LLM Systems · Backend",
    title: "Multi-Tenant Text-to-SQL Platform",
    description:
      "A multi-tenant platform that connects PostgreSQL databases and uploaded documents to natural-language chat. It generates validated, read-only SQL and returns grounded database, document, and hybrid answers with citations. The public demo runs the rule-based SQL generator; the platform also accepts a language model.",
    highlights: [
      "Enforces tenant-scoped authentication, encrypted database credentials, and table, column, and row permissions",
      "Validates read-only SQL with SQLGlot and applies row filters, statement timeouts, and result limits",
      "Supports document retrieval and hybrid answers with citations and auditable query executions",
    ],
    tech: ["Python", "FastAPI", "PostgreSQL", "SQLGlot", "pgvector", "SQLAlchemy", "Docker"],
    impact:
      "Combines permission-aware database querying and document retrieval with traceable answers in one API.",
    github: "https://github.com/youssefmoharm/iti-text-to-sql-platform",
    demo: "https://iti-text-to-sql-platform.vercel.app",
    accent: "accent",
  },
  {
    id: "nerve",
    result: "Live store: catalog, cart and checkout",
    shot: "/project-shots/nerve.webp",
    discipline: "Full-stack · E-commerce",
    title: "NERVE",
    description:
      "NERVE is a modern fashion e-commerce platform focused on delivering a smooth, responsive, and professional online shopping experience, including product discovery, product details, cart functionality, checkout, and order management.",
    highlights: [
      "Built a full-stack shopping experience with product catalog, discovery, and filtering",
      "Integrated cart, checkout flow, and order management for a retail workflow",
      "Designed a polished, responsive storefront with modern UI/UX patterns",
    ],
    tech: ["React", "TypeScript", "Supabase", "PostgreSQL", "Tailwind CSS"],
    impact:
      "A working store with product browsing, cart, checkout and order management.",
    github: "https://github.com/youssefmoharm/Nervee.shop",
    demo: "https://www.nerveey.shop/",
    cover: "/project-covers/nerve-cover.svg",
    coverAlt: "NERVE brand logo",
    accent: "accent",
  },
  {
    id: "examly",
    credit: "Collaboration, code in Kerolos Nader's repository",
    result: "Live platform at examly.site",
    shot: "/project-shots/examly.webp",
    discipline: "EdTech · Product",
    title: "Examly",
    description:
      "Examly is an AI-powered online examination platform designed to simplify exam creation, management, and delivery. It provides educators and organizations with a modern platform for building and managing online exams efficiently.",
    highlights: [
      "Designed online assessment workflows for exam creation, question management, and delivery",
      "Focused on AI-assisted education tooling and modern web-based exam UX",
      "Built to support production-oriented educational technology workflows",
    ],
    tech: ["Next.js", "TypeScript", "LLM APIs"],
    impact:
      "A production-oriented platform for AI-powered education, delivery automation, and modern online assessment experiences.",
    github: "https://github.com/KerolosNader69/examly",
    demo: "https://examly.site/",
    cover: "/project-covers/examly-cover.svg",
    coverAlt: "Examly brand logo",
    accent: "primary",
  },
];

export const EXPERIENCE = [
  {
    type: "work",
    title: "Freelance AI Consultant",
    org: "Outlier AI",
    period: "2024 — 2025",
    location: "Remote",
    description:
      "Analyzed and refined training datasets for ML model improvement, evaluated model outputs, and contributed to AI projects across computer vision, NLP, and reasoning domains.",
    points: [
      "Analyzed and refined 500+ training datasets focusing on data quality validation and edge case identification",
      "Evaluated model outputs and provided feedback across computer vision, NLP, and reasoning domains",
      "Collaborated on data annotation, model testing, and performance evaluation projects",
    ],
  },
  {
    type: "training",
    title: "AI and Machine Learning Trainee",
    org: "Information Technology Institute (ITI)",
    period: "Jan 2025 — Oct 2025",
    location: "Remote",
    description:
      "Intensive 6-month AI/ML bootcamp with 500+ hours of hands-on training in Python, machine learning, and backend development.",
    points: [
      "Built a multilingual NLP chatbot in Python",
      "Designed secure Java/Python backend systems with SOLID principles and design patterns",
      "Practised MySQL query optimization",
    ],
  },
  {
    type: "community",
    title: "AI Member & Organizing Committee Member",
    org: "IEEE Community",
    period: "2025 — Present",
    location: "Alexandria, Egypt",
    description:
      "Active member of the IEEE AI department, organizing technical workshops and mentoring junior members in machine learning and software engineering.",
    points: [
      "Organized 8+ technical AI workshops and seminars reaching 150+ students and professionals",
      "Contributed to curriculum development and mentored 20+ junior members in ML and software engineering",
    ],
  },
  {
    type: "education",
    title: "B.Sc. in Computer Science",
    org: "Alamein International University (AIU)",
    period: "2023 — Expected 2027",
    location: "Alexandria, Egypt",
    description:
      "Focused coursework spanning AI, algorithms, and software engineering with a consistent emphasis on building deployable, tested systems.",
    points: [
      "Relevant coursework: Design & Analysis of Algorithms, Database Management, AI, Machine Learning, Data Structures, OOP",
      "Built working projects alongside coursework, from expert systems to reinforcement learning",
    ],
  },
];

// Title, issuer and year exactly as printed on each PDF.
export const CERTIFICATIONS = [
  {
    id: "neural",
    title: "Neural Networks and Deep Learning",
    issuer: "DeepLearning.AI · Coursera",
    date: "2025",
    category: "AI / ML",
    file: "/certs/Neural netwrok.pdf",
  },
  {
    id: "kbs",
    title: "Building multi-agent systems",
    issuer: "Microsoft · Coursera",
    date: "2026",
    category: "AI / ML",
    file: "/certs/Microsoft Building Multi agents KBS.pdf",
  },
  {
    id: "stats",
    title: "Inferential Statistics",
    issuer: "Duke University · Coursera",
    date: "2024",
    category: "Data Science",
    file: "/certs/Statics.pdf",
  },
  {
    id: "image-processing",
    title: "Fundamentals of Digital Image and Video Processing",
    issuer: "Northwestern University · Coursera",
    date: "2025",
    category: "AI / ML",
    file: "/certs/Image processing.pdf",
  },
  {
    id: "ibm-ai",
    title: "Introduction to Artificial Intelligence (AI)",
    issuer: "IBM · Coursera",
    date: "2025",
    category: "AI / ML",
    file: "/certs/IBM intro to AI.pdf",
  },
  {
    id: "ordered-ds",
    title: "Ordered Data Structures",
    issuer: "University of Illinois · Coursera",
    date: "2024",
    category: "Programming",
    file: "/certs/Ordered Data Structures.pdf",
  },
  {
    id: "quality",
    title: "Engineering Practices for Building Quality Software",
    issuer: "University of Minnesota · Coursera",
    date: "2025",
    category: "Engineering",
    file: "/certs/Engineering Practices for Building Quality Software.pdf",
  },
  {
    id: "intro-db",
    title: "Introduction to Databases",
    issuer: "Meta · Coursera",
    date: "2025",
    category: "Data Science",
    file: "/certs/Introduction to Databases.pdf",
  },
  {
    id: "ml",
    title: "Basics of Machine Learning Algorithms",
    issuer: "UniAthena",
    date: "2025",
    category: "AI / ML",
    file: "/certs/Machine Learning.pdf",
  },
  {
    id: "cpp",
    title: "Mastering OOP using C++",
    issuer: "ITI (Mahara-Tech)",
    date: "2025",
    category: "Programming",
    file: "/certs/Course_Certificate_En C++.pdf",
  },
  {
    id: "java",
    title: "Comprehensive Guide to JavaFX Essentials",
    issuer: "ITI (Mahara-Tech)",
    date: "2025",
    category: "Programming",
    file: "/certs/Course_Certificate_En JAVA FX.pdf",
  },
  {
    id: "java-coursera",
    title: "Learn Java with no prior programming experience",
    issuer: "Coursera Project Network",
    date: "2023",
    category: "Programming",
    file: "/certs/Coursera.guided project JAVA proj.pdf",
  },
  {
    id: "selenium",
    title: "Create Your First Automation Script Using Selenium and Java",
    issuer: "Coursera Project Network",
    date: "2025",
    category: "Programming",
    file: "/certs/Create Your First Automation Script Using Selenium and Java.pdf",
  },
  {
    id: "db",
    title: "Java Database Connectivity (JDBC)",
    issuer: "ITI (Mahara-Tech)",
    date: "2025",
    category: "Data Science",
    file: "/certs/database_Course_Certificate_En.pdf",
  },
  {
    id: "db-ibm",
    title: "Introduction to Relational Databases (RDBMS)",
    issuer: "IBM · Coursera",
    date: "2025",
    category: "Data Science",
    file: "/certs/DB IBM.pdf",
  },
  {
    id: "relational-db",
    title: "Relational database systems",
    issuer: "UNAM · Coursera",
    date: "2025",
    category: "Data Science",
    file: "/certs/Relational DB Systems.pdf",
  },
  {
    id: "digital",
    title: "Digital Systems: From Logic Gates to Processors",
    issuer: "Universitat Autònoma de Barcelona · Coursera",
    date: "2025",
    category: "Engineering",
    file: "/certs/Digital Systems From Logic Gates to Processors.pdf",
  },
  {
    id: "fpga",
    title: "Hardware Description Languages for FPGA Design",
    issuer: "University of Colorado Boulder · Coursera",
    date: "2025",
    category: "Engineering",
    file: "/certs/Hardware Description Language for FPGA.pdf",
  },
  {
    id: "network",
    title: "Java IO and Network Programming",
    issuer: "ITI (Mahara-Tech)",
    date: "2025",
    category: "Engineering",
    file: "/certs/Course_Certificate_En network.pdf",
  },
  {
    id: "web",
    title: "Introduction to Web Development",
    issuer: "UC Davis · Coursera",
    date: "2026",
    category: "Programming",
    file: "/certs/web programming.pdf",
  },
  {
    id: "agile",
    title: "Introduction to Agile Development and Scrum",
    issuer: "IBM · Coursera",
    date: "2025",
    category: "Engineering",
    file: "/certs/Introduction to Agile Development and Scrum.pdf",
  },
];
