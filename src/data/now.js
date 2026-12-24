/* The /now and /uses pages. Everything here comes from the rest of the site;
   edit freely — `updated` is shown on the page. */

export const NOW = {
  updated: "December 2026",
  items: [
    {
      en: "Studying for my B.Sc. in Computer Science at Alamein International University (expected 2027).",
      ar: "أدرس بكالوريوس علوم الحاسب في جامعة العلمين الدولية (التخرج المتوقع 2027).",
    },
    {
      en: "Organising AI workshops and mentoring junior members with the IEEE AI committee in Alexandria.",
      ar: "أنظّم ورش ذكاء اصطناعي وأوجّه الأعضاء الجدد مع لجنة الذكاء الاصطناعي في IEEE بالإسكندرية.",
    },
    {
      en: "Getting genuinely good at the unglamorous parts of ML engineering: data quality, evaluation, and shipping something reliable.",
      ar: "أحاول أن أصبح جيدًا فعلًا في الأجزاء غير البرّاقة من هندسة تعلّم الآلة: جودة البيانات، والتقييم، وتسليم شيء يمكن الاعتماد عليه.",
    },
    {
      en: "Writing short notes about what holds up when models meet real data.",
      ar: "أكتب ملاحظات قصيرة عما يصمد حين تقابل النماذج بيانات حقيقية.",
    },
    {
      en: "Looking for an AI / ML engineering role or internship.",
      ar: "أبحث عن وظيفة أو تدريب في هندسة الذكاء الاصطناعي وتعلّم الآلة.",
    },
  ],
};

export const USES = [
  { group: { en: "Languages", ar: "اللغات" }, items: ["Python", "SQL", "Java", "C++", "TypeScript"] },
  { group: { en: "Machine learning", ar: "تعلّم الآلة" }, items: ["PyTorch", "TensorFlow / Keras", "scikit-learn", "Imbalanced-learn"] },
  { group: { en: "Data", ar: "البيانات" }, items: ["pandas", "NumPy", "Jupyter", "OpenCV"] },
  { group: { en: "Backend & databases", ar: "الخلفية وقواعد البيانات" }, items: ["FastAPI", "Fastify", "Flask", "PostgreSQL", "pgvector", "MySQL", "REST APIs"] },
  { group: { en: "Tools", ar: "الأدوات" }, items: ["Git & GitHub", "Streamlit", "Docker"] },
  { group: { en: "This site", ar: "هذا الموقع" }, items: ["React", "Vite", "Tailwind CSS", "three.js", "Framer Motion", "Lenis", "Claude API", "Vercel"] },
];
