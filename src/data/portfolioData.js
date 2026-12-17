
export const NAV_LINKS = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "Skills", href: "#skills" },
  { label: "Projects", href: "#projects" },
  { label: "Experience", href: "#experience" },
  { label: "Certificates", href: "#certificates" },
  { label: "Contact", href: "#contact" },
];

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

// Proficiency levels: Expert | Proficient | Familiar
export const SKILLS = [
  {
    category: "Languages & Core",
    items: [
      { name: "Python", level: "Expert" },
      { name: "Algorithms & DSA", level: "Expert" },
      { name: "Java", level: "Proficient" },
      { name: "C++", level: "Proficient" },
      { name: "JavaScript", level: "Familiar" },
    ],
  },
  {
    category: "Machine Learning",
    items: [
      { name: "Machine Learning", level: "Expert" },
      { name: "Deep Learning", level: "Proficient" },
      { name: "Scikit-learn", level: "Expert" },
      { name: "TensorFlow", level: "Proficient" },
      { name: "Keras", level: "Proficient" },
      { name: "PyTorch", level: "Proficient" },
    ],
  },
  {
    category: "Data Science & NLP",
    items: [
      { name: "Pandas", level: "Expert" },
      { name: "NumPy", level: "Expert" },
      { name: "NLP", level: "Proficient" },
      { name: "Jupyter", level: "Expert" },
      { name: "OpenCV", level: "Proficient" },
    ],
  },
  {
    category: "Backend & Databases",
    items: [
      { name: "Flask", level: "Proficient" },
      { name: "MySQL", level: "Proficient" },
      { name: "SQL", level: "Proficient" },
      { name: "RESTful APIs", level: "Proficient" },
    ],
  },
  {
    category: "Tools & Frontend",
    items: [
      { name: "Streamlit", level: "Expert" },
      { name: "React", level: "Familiar" },
      { name: "Tailwind CSS", level: "Familiar" },
      { name: "Git & GitHub", level: "Proficient" },
    ],
  },
];

export const PROJECTS = [
  // ── AI / ML ───────────────────────────────────────────────
  {
    id: "misinformation",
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
    result: "Judged at the real 0.17% fraud rate by PR AUC, not accuracy",
    shot: "/project-shots/fraud-detection.webp",
    discipline: "Machine Learning",
    title: "Credit Card Fraud Detection",
    description:
      "ML pipeline for fraud detection using anonymized European cardholder transactions. Covers preprocessing, SMOTE balancing, feature scaling, hyperparameter tuning, and multi-model benchmarking.",
    highlights: [
      "Incorporated SMOTE for class imbalance and hyperparameter tuning",
      "Trained and evaluated SVM, KNN, Naive Bayes, and Random Forest",
      "Evaluated with Precision, Recall, F1-score, and ROC-AUC metrics",
    ],
    tech: ["Python", "Scikit-learn", "Pandas", "NumPy", "SMOTE"],
    impact:
      "Provides a structured comparison of supervised classifiers for an imbalanced fraud-detection task.",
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
      "Built for healthcare professionals to improve diagnostic image clarity",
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
    result: "Up to 91% success on held-out seeds, vs 0% for a random driver",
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
      "On held-out seeds, Value Iteration reaches a 91% success rate, REINFORCE 78.8% and Q-learning 75.6% after 20,000 episodes, against 0% for a random driver.",
    github: "https://github.com/youssefmoharm/Refuel-Reach",
    demo: null,
    accent: "accent",
  },
  // ── Algorithms ────────────────────────────────────────────
  {
    id: "smart-city",
    result: "Road design, emergency routing, signals and transit in one tool",
    shot: "/project-shots/smart-city.webp",
    discipline: "Algorithms",
    title: "Smart City Transportation Network Optimization",
    description:
      "Comprehensive transportation management system for Greater Cairo using graph algorithms, dynamic programming, and greedy approaches to solve real-world urban mobility challenges.",
    highlights: [
      "Engineered Kruskal's/Prim's MST for cost-efficient road network design",
      "Implemented Dijkstra's & A* for emergency vehicle routing",
      "Dynamic programming for optimal public transit scheduling",
    ],
    tech: ["Python", "Graph Algorithms", "Dynamic Programming", "A*", "Dijkstra"],
    impact:
      "Full transportation optimizer covering road design, emergency routing, traffic signal control, and transit scheduling.",
    github: "https://github.com/youssefmoharm/Smart-City-Transportation-Network-Optimization-",
    demo: null,
    accent: "accent",
  },
  // ── Knowledge-Based / Expert Systems ──────────────────────
  {
    id: "medical-diagnosis",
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
      "A working classical AI knowledge engineering system validated through rigorous testing with a usable web interface.",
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
      "A multi-tenant platform that connects PostgreSQL databases and uploaded documents to natural-language chat. It generates validated, read-only SQL and returns grounded database, document, and hybrid answers with citations.",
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
    tech: ["React", "Node.js", "MongoDB", "Tailwind", "Authentication", "E-Commerce"],
    impact:
      "Provides a conversion-focused storefront experience with reliable product browsing and end-to-end shopping flows.",
    github: "https://github.com/youssefmoharm/Nervee.shop",
    demo: "https://www.nerveey.shop/",
    cover: "/project-covers/nerve-cover.svg",
    coverAlt: "NERVE brand logo",
    accent: "accent",
  },
  {
    id: "examly",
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
    tech: ["AI", "EdTech", "Web Platform", "Automation", "Assessment", "Modern UX"],
    impact:
      "A production-oriented platform for AI-powered education, delivery automation, and modern online assessment experiences.",
    github: "https://github.com/KerolosNader69/examly",
    demo: "https://examly.site/",
    cover: "/project-covers/examly-cover.svg",
    coverAlt: "Examly brand logo",
    accent: "primary",
  },
  // ── Web ───────────────────────────────────────────────────
  {
    id: "image-enhancement-web",
    result: "Real-time filters in the browser, zero dependencies",
    shot: "/project-shots/image-enhancement-web.webp",
    discipline: "Web · Imaging",
    title: "Image Enhancement Website",
    description:
      "Interactive image enhancement web app enabling users to apply filters (blur, sharpen, edge detection), adjust brightness/contrast with real-time preview and image download.",
    highlights: [
      "Blur, sharpen, and edge detection directly in the browser",
      "Real-time brightness/contrast adjustment with live preview",
      "Responsive HTML/CSS/JS frontend",
    ],
    tech: ["HTML", "CSS", "JavaScript", "Canvas API"],
    impact:
      "Brings common image processing operations to the browser with zero dependencies.",
    github: "https://github.com/youssefmoharm/image-enhancement",
    demo: null,
    accent: "primary",
  },
  {
    id: "computer-network",
    result: "VLANs, routing and security policies in one design",
    shot: "/project-shots/computer-network.webp",
    discipline: "Networking",
    title: "Enterprise Computer Network Design",
    description:
      "Real-world enterprise networking project emphasising reliability, security, performance, and scalability. Covers network topology, VLAN configuration, and routing protocols.",
    highlights: [
      "Designed enterprise topology with reliability and scalability in mind",
      "Implemented VLANs, routing protocols, and security policies",
      "Documented with focus on real-world deployment principles",
    ],
    tech: ["Networking", "Cisco", "VLANs", "Routing Protocols"],
    impact:
      "Practical enterprise network design applying real-world principles of security, redundancy, and performance optimisation.",
    github: "https://github.com/youssefmoharm/computer-network",
    demo: null,
    accent: "accent",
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
      "Built multilingual NLP chatbot handling 5+ languages with 92% accuracy",
      "Designed secure Java/Python backend systems with SOLID principles and design patterns",
      "Optimized MySQL database queries reducing latency by 40%",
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
      "Built production-grade projects in every major course, from expert systems to optimization algorithms",
    ],
  },
];

export const CERTIFICATIONS = [
   {
     id: "ml",
     title: "Machine Learning",
     issuer: "ITI — Information Technology Institute",
     date: "2025",
     category: "AI / ML",
     file: "/certs/Machine Learning.pdf",
   },
  {
    id: "neural",
    title: "Neural Networks",
    issuer: "ITI — Information Technology Institute",
    date: "2025",
    category: "AI / ML",
    file: "/certs/Neural netwrok.pdf",
  },
  {
    id: "ibm-ai",
    title: "IBM Intro to AI",
    issuer: "IBM",
    date: "2025",
    category: "AI / ML",
    file: "/certs/IBM intro to AI.pdf",
  },
  {
    id: "kbs",
    title: "Building Multi-Agent Knowledge-Based Systems",
    issuer: "Microsoft",
    date: "2025",
    category: "AI / ML",
    file: "/certs/Microsoft Building Multi agents KBS.pdf",
  },
  {
    id: "image-processing",
    title: "Image Processing",
    issuer: "ITI — Information Technology Institute",
    date: "2025",
    category: "AI / ML",
    file: "/certs/Image processing.pdf",
  },
  {
    id: "stats",
    title: "Statistics",
    issuer: "ITI — Information Technology Institute",
    date: "2025",
    category: "Data Science",
    file: "/certs/Statics.pdf",
  },
  {
    id: "ordered-ds",
    title: "Ordered Data Structures",
    issuer: "Coursera",
    date: "2025",
    category: "Programming",
    file: "/certs/Ordered Data Structures.pdf",
  },
  {
    id: "cpp",
    title: "C++ Programming",
    issuer: "ITI — Information Technology Institute",
    date: "2025",
    category: "Programming",
    file: "/certs/Course_Certificate_En C++.pdf",
  },
  {
    id: "java",
    title: "Java Programming",
    issuer: "ITI — Information Technology Institute",
    date: "2025",
    category: "Programming",
    file: "/certs/Course_Certificate_En JAVA FX.pdf",
  },
  {
    id: "java-coursera",
    title: "Guided Project: Java",
    issuer: "Coursera",
    date: "2025",
    category: "Programming",
    file: "/certs/Coursera.guided project JAVA proj.pdf",
  },
  {
    id: "selenium",
    title: "Automation with Selenium & Java",
    issuer: "Coursera",
    date: "2025",
    category: "Programming",
    file: "/certs/Create Your First Automation Script Using Selenium and Java.pdf",
  },
  {
    id: "db",
    title: "Database Management",
    issuer: "ITI — Information Technology Institute",
    date: "2025",
    category: "Data Science",
    file: "/certs/database_Course_Certificate_En.pdf",
  },
  {
    id: "db-ibm",
    title: "Databases (IBM)",
    issuer: "IBM",
    date: "2025",
    category: "Data Science",
    file: "/certs/DB IBM.pdf",
  },
  {
    id: "intro-db",
    title: "Introduction to Databases",
    issuer: "Coursera",
    date: "2025",
    category: "Data Science",
    file: "/certs/Introduction to Databases.pdf",
  },
  {
    id: "relational-db",
    title: "Relational Database Systems",
    issuer: "Coursera",
    date: "2025",
    category: "Data Science",
    file: "/certs/Relational DB Systems.pdf",
  },
  {
    id: "digital",
    title: "Digital Systems: Logic Gates to Processors",
    issuer: "Coursera",
    date: "2025",
    category: "Engineering",
    file: "/certs/Digital Systems From Logic Gates to Processors.pdf",
  },
  {
    id: "fpga",
    title: "Hardware Description Language for FPGA",
    issuer: "Coursera",
    date: "2025",
    category: "Engineering",
    file: "/certs/Hardware Description Language for FPGA.pdf",
  },
  {
    id: "network",
    title: "Computer Networks",
    issuer: "ITI — Information Technology Institute",
    date: "2025",
    category: "Engineering",
    file: "/certs/Course_Certificate_En network.pdf",
  },
  {
    id: "web",
    title: "Web Programming",
    issuer: "ITI — Information Technology Institute",
    date: "2025",
    category: "Programming",
    file: "/certs/web programming.pdf",
  },
  {
    id: "agile",
    title: "Introduction to Agile & Scrum",
    issuer: "Coursera",
    date: "2025",
    category: "Engineering",
    file: "/certs/Introduction to Agile Development and Scrum.pdf",
  },
  {
    id: "quality",
    title: "Engineering Practices for Building Quality Software",
    issuer: "Coursera",
    date: "2025",
    category: "Engineering",
    file: "/certs/Engineering Practices for Building Quality Software.pdf",
  },
];

export const NAV_LOGO = "Moharm";

export const HERO_ROLES = [
  "AI Engineer",
  "ML Practitioner",
  "Python Developer",
  "Data Scientist",
  "Software Engineer",
];
