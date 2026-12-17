/*
 * Case studies. Facts come from each project's repository README.
 * Every text field is { en, ar }.
 */

export const CASES = [
  {
    id: "text-to-sql-platform",
    cover: "/project-covers/text-to-sql-platform.svg",
    github: "https://github.com/youssefmoharm/iti-text-to-sql-platform",
    role: { en: "Backend & LLM engineering", ar: "هندسة الخلفية والنماذج اللغوية" },
    title: { en: "Multi-tenant text-to-SQL platform", ar: "منصة متعددة المستأجرين لتحويل الأسئلة إلى SQL" },
    summary: {
      en: "A FastAPI backend that connects to each tenant’s own PostgreSQL database at runtime, lets people ask it questions in plain language, and refuses to run anything it cannot prove is a safe, permitted read.",
      ar: "خلفية مبنية بـ FastAPI تتصل بقاعدة بيانات PostgreSQL الخاصة بكل مستأجر وقت التشغيل، وتتيح طرح الأسئلة بلغة طبيعية، وترفض تنفيذ أي شيء لا تستطيع إثبات أنه قراءة آمنة ومسموح بها.",
    },
    problem: {
      en: [
        "Letting a language model write SQL against a company’s live database is useful and dangerous in equal measure. A model can misread a question, reach into another customer’s data, select a column the user should never see, or produce a statement that changes data.",
        "The goal was a platform where the model is allowed to be wrong, because nothing it writes runs until code has checked it against the user’s identity, tenant and permissions.",
      ],
      ar: [
        "السماح لنموذج لغوي بكتابة SQL على قاعدة بيانات حية لشركة ما مفيد وخطير بالقدر نفسه. قد يسيء النموذج فهم السؤال، أو يصل إلى بيانات عميل آخر، أو يختار عمودًا لا يحق للمستخدم رؤيته، أو يكتب أمرًا يغيّر البيانات.",
        "كان الهدف منصة يُسمح فيها للنموذج بأن يخطئ، لأن لا شيء مما يكتبه يُنفَّذ قبل أن يتحقق الكود منه مقابل هوية المستخدم والمستأجر والصلاحيات.",
      ],
    },
    steps: [
      {
        h: { en: "Identity and tenant first", ar: "الهوية والمستأجر أولًا" },
        p: {
          en: "Tenant-scoped JWT authentication with rotating refresh tokens and Argon2 password hashes. Each customer database connection is stored with Fernet-encrypted credentials, and its schema is discovered and cached.",
          ar: "مصادقة JWT مقيّدة بالمستأجر مع رموز تحديث متجددة وتجزئة كلمات المرور بـ Argon2. تُخزَّن بيانات الاتصال بكل قاعدة بيانات مشفّرة بـ Fernet، ويُكتشف مخططها ويُخزَّن مؤقتًا.",
        },
      },
      {
        h: { en: "Permissions the model cannot see past", ar: "صلاحيات لا يتجاوزها النموذج" },
        p: {
          en: "Table and column permissions per user and role, sensitive-column exclusion, masking metadata and backend-owned row filters. The model only ever sees the slice of schema the user is allowed to query.",
          ar: "صلاحيات للجداول والأعمدة لكل مستخدم ودور، واستبعاد الأعمدة الحساسة، وبيانات إخفاء، ومرشحات صفوف تتحكم بها الخلفية. لا يرى النموذج إلا الجزء من المخطط المسموح للمستخدم بالاستعلام عنه.",
        },
      },
      {
        h: { en: "The model drafts, strictly", ar: "النموذج يكتب مسودة بصرامة" },
        p: {
          en: "SQL generation goes through any OpenAI-compatible endpoint, or a local model through Ollama. Output must be strict JSON; malformed output is rejected rather than repaired.",
          ar: "يمر توليد SQL عبر أي واجهة متوافقة مع OpenAI أو نموذج محلي عبر Ollama. يجب أن تكون المخرجات JSON صارمًا، والمخرجات المشوّهة تُرفض ولا تُصلَح.",
        },
      },
      {
        h: { en: "SQLGlot has the final say", ar: "الكلمة الأخيرة لـ SQLGlot" },
        p: {
          en: "The draft is parsed into an AST: one statement, SELECT only, no comments, no system schemas, permitted tables and columns only. Row filters and limits are injected, and the query runs in a read-only transaction with a statement timeout.",
          ar: "تُحلَّل المسودة إلى شجرة بنائية: أمر واحد، SELECT فقط، بلا تعليقات، بلا مخططات نظام، وجداول وأعمدة مسموح بها فقط. تُحقن مرشحات الصفوف والحدود، ويُنفَّذ الاستعلام داخل معاملة للقراءة فقط مع مهلة زمنية.",
        },
      },
      {
        h: { en: "Documents and hybrid answers", ar: "المستندات والإجابات المختلطة" },
        p: {
          en: "PDF, DOCX, XLSX, CSV and TXT uploads are checked, chunked and embedded into pgvector. A router decides between database, document, hybrid or clarification answers, and every answer cites its SQL execution or document chunks.",
          ar: "تُفحص ملفات PDF وDOCX وXLSX وCSV وTXT المرفوعة وتُقسَّم وتُحوَّل إلى متجهات في pgvector. يقرر موجّه بين إجابة من قاعدة البيانات أو المستندات أو كليهما أو طلب توضيح، وكل إجابة تذكر تنفيذ SQL أو مقاطع المستندات التي استندت إليها.",
        },
      },
    ],
    metrics: [
      { v: "1", l: { en: "statement per query, SELECT only", ar: "أمر واحد لكل استعلام، SELECT فقط" } },
      { v: "5", l: { en: "document formats ingested", ar: "صيغ مستندات مدعومة" } },
      { v: "4", l: { en: "answer routes: database, document, hybrid, clarify", ar: "مسارات إجابة: بيانات، مستندات، مختلطة، توضيح" } },
      { v: "0", l: { en: "paid API keys needed to run the full demo locally", ar: "مفاتيح API مدفوعة مطلوبة لتشغيل العرض الكامل محليًا" } },
    ],
    lessons: {
      en: [
        "Treat model output as untrusted input. Validating an AST is far more reliable than prompting the model to behave.",
        "Keep permissions in the backend, not in the prompt. A row filter the model never sees cannot be talked around.",
        "Deterministic fallbacks for the LLM and the embeddings made the whole system testable offline, end to end.",
      ],
      ar: [
        "عامل مخرجات النموذج كمدخلات غير موثوقة. التحقق من الشجرة البنائية أكثر اعتمادية بكثير من مطالبة النموذج بحسن التصرف.",
        "اجعل الصلاحيات في الخلفية لا في التعليمات. مرشح الصفوف الذي لا يراه النموذج لا يمكن إقناعه بتجاوزه.",
        "البدائل الحتمية للنموذج اللغوي وللمتجهات جعلت النظام كله قابلًا للاختبار دون إنترنت من البداية إلى النهاية.",
      ],
    },
    stack: ["Python", "FastAPI", "PostgreSQL", "SQLGlot", "pgvector", "SQLAlchemy", "Alembic", "Celery", "Redis", "Docker", "Prometheus"],
  },
  {
    id: "misinformation",
    cover: "/project-covers/misinformation.svg",
    github: "https://github.com/youssefmoharm/Detecting-Misinformation-in-News-Articles",
    role: { en: "NLP final project, team of students", ar: "مشروع نهائي لمقرر معالجة اللغة، ضمن فريق" },
    title: { en: "Detecting misinformation in news", ar: "كشف التضليل في الأخبار" },
    summary: {
      en: "A fake-news classifier that shows its working: a clean WELFake split, eight explicit style signals next to TF-IDF wording, a live in-browser demo, and a RoBERTa gated-fusion hybrid ready to train.",
      ar: "مصنّف للأخبار الزائفة يُظهر طريقة تفكيره: تقسيم نظيف لبيانات WELFake، وثماني إشارات أسلوبية صريحة بجانب كلمات النص عبر TF-IDF، وعرض حي يعمل داخل المتصفح، ونموذج هجين يجمع RoBERTa عبر بوابة جاهز للتدريب.",
    },
    problem: {
      en: [
        "Fine-tuned transformers are strong fake-news classifiers, but they hide why they decide, and they can flag legitimate articles that merely sound unusual.",
        "We wanted to keep RoBERTa’s accuracy while giving the model access to interpretable stylistic evidence, and see whether that reduces false alarms on real news.",
      ],
      ar: [
        "المحوّلات المضبوطة مصنّفات قوية للأخبار الزائفة، لكنها تخفي سبب قراراتها، وقد تصنّف مقالات حقيقية كزائفة لمجرد أن أسلوبها غير معتاد.",
        "أردنا الحفاظ على دقة RoBERTa مع منح النموذج أدلة أسلوبية قابلة للتفسير، ومعرفة ما إذا كان ذلك يقلل الإنذارات الخاطئة على الأخبار الحقيقية.",
      ],
    },
    steps: [
      {
        h: { en: "Clean WELFake", ar: "تنظيف WELFake" },
        p: {
          en: "WELFake merges Kaggle, McIntire, Reuters and BuzzFeed Political. Wire datelines, scraping leftovers and thousands of duplicates let a model score well for the wrong reasons, so they are stripped and de-duplicated before splitting: 72,134 rows become 53,097, split 70/15/15.",
          ar: "تجمع WELFake بيانات Kaggle وMcIntire وReuters وBuzzFeed Political. سطور وكالات الأنباء وبقايا الجمع الآلي وآلاف المقالات المكررة تجعل النموذج يحقق درجات عالية لأسباب خاطئة، لذا أُزيلت وحُذفت التكرارات قبل التقسيم: من 72,134 صفًا إلى 53,097، مقسمة 70/15/15.",
        },
      },
      {
        h: { en: "TF-IDF + style model", ar: "نموذج TF-IDF مع السمات الأسلوبية" },
        p: {
          en: "30,000 one- and two-word phrases weighted by TF-IDF, plus the style features, into a logistic regression. Being linear, every word’s push on the score can be shown, and the weights are exported to JavaScript so the demo runs in the browser.",
          ar: "30,000 عبارة من كلمة أو كلمتين موزونة بـ TF-IDF، مع السمات الأسلوبية، في انحدار لوجستي. ولأنه خطي يمكن عرض أثر كل كلمة على النتيجة، وتُصدَّر أوزانه إلى JavaScript ليعمل العرض داخل المتصفح.",
        },
      },
      {
        h: { en: "Eight linguistic features", ar: "ثماني سمات لغوية" },
        p: {
          en: "Question and exclamation ratios, a sensationalism score from a 100+ word lexicon, type-token ratio, capitalisation, sentence length, text length and word length. Average word length correlated most strongly with real news (−0.19), question ratio with fake (+0.19).",
          ar: "نسبة علامات الاستفهام والتعجب، ودرجة إثارة من معجم يضم أكثر من 100 كلمة، وتنوّع المفردات، والأحرف الكبيرة، وطول الجملة، وطول النص، وطول الكلمة. كان متوسط طول الكلمة الأكثر ارتباطًا بالأخبار الحقيقية (−0.19) ونسبة الاستفهام الأكثر ارتباطًا بالزائفة (+0.19).",
        },
      },
      {
        h: { en: "Gated fusion", ar: "الدمج بالبوابة" },
        p: {
          en: "Both branches are projected to 256 dimensions. A sigmoid gate g = σ(W[s;l]) mixes them as z = g·s + (1−g)·l, then two dense layers classify. The gate learns when context matters more than style.",
          ar: "يُسقَط الفرعان إلى 256 بُعدًا. تمزجهما بوابة g = σ(W[s;l]) على صورة z = g·s + (1−g)·l، ثم تصنّف طبقتان كثيفتان. تتعلم البوابة متى يكون السياق أهم من الأسلوب.",
        },
      },
      {
        h: { en: "Error analysis", ar: "تحليل الأخطاء" },
        p: {
          en: "Every number comes from result files written by the training scripts. The course report’s 0.9733 RoBERTa figure came from an unsaved run on a 5,000-article sample without de-duplication, so it was dropped rather than repeated.",
          ar: "كل رقم يأتي من ملفات نتائج تكتبها سكربتات التدريب. رقم 0.9733 لنموذج RoBERTa في تقرير المقرر جاء من تجربة لم تُحفظ على عينة من 5,000 مقال دون حذف التكرارات، لذا حُذف بدل تكراره.",
        },
      },
    ],
    metrics: [
      { v: "95.9%", l: { en: "accuracy on 7,965 held-out articles", ar: "دقة على 7,965 مقالًا للاختبار" } },
      { v: "0.955", l: { en: "macro F1, same test set", ar: "F1 الكلي على نفس بيانات الاختبار" } },
      { v: "53,097", l: { en: "articles after cleaning (from 72,134)", ar: "مقالًا بعد التنظيف (من 72,134)" } },
      { v: "8", l: { en: "interpretable style features", ar: "سمات أسلوبية قابلة للتفسير" } },
    ],
    lessons: {
      en: [
        "Cleaning matters more than the model: without de-duplication and removing source giveaways, scores look high for the wrong reasons.",
        "A number you can’t reproduce is better left out. Every figure here is written by the training scripts, not typed by hand.",
        "Simple, explainable features still earn their place next to a transformer when you need to say why.",
      ],
      ar: [
        "التنظيف أهم من النموذج: بدون حذف التكرارات وإزالة ما يكشف المصدر، تبدو الدرجات عالية لأسباب خاطئة.",
        "الرقم الذي لا يمكن إعادة إنتاجه من الأفضل حذفه. كل رقم هنا تكتبه سكربتات التدريب، لا يُكتب يدويًا.",
        "السمات البسيطة القابلة للتفسير ما زالت تستحق مكانها بجانب المحوّل عندما تحتاج إلى تفسير القرار.",
      ],
    },
    stack: ["Python", "Scikit-learn", "Pandas", "PyTorch", "Transformers", "RoBERTa", "JavaScript"],
  },
  {
    id: "fraud-detection",
    cover: "/project-covers/fraud-detection.svg",
    github: "https://github.com/youssefmoharm/Credit-card-fraud-detector-",
    role: { en: "Machine learning", ar: "تعلّم الآلة" },
    title: { en: "Credit card fraud detection", ar: "كشف احتيال بطاقات الائتمان" },
    summary: {
      en: "A full supervised-learning pipeline on anonymised European cardholder transactions, built to compare classifiers fairly on a heavily imbalanced problem.",
      ar: "خط تعلّم خاضع للإشراف كامل على معاملات مجهولة الهوية لحاملي بطاقات أوروبيين، مبني لمقارنة المصنّفات بإنصاف في مشكلة شديدة عدم التوازن.",
    },
    problem: {
      en: [
        "Fraud is rare, so a model that predicts “not fraud” for everything scores high accuracy and catches nothing.",
        "The work was about choosing preprocessing and metrics that reward catching fraud, then comparing models under the same protocol.",
      ],
      ar: [
        "الاحتيال نادر، لذا فإن نموذجًا يتوقع «ليس احتيالًا» دائمًا يحقق دقة عالية ولا يكشف شيئًا.",
        "تمحور العمل حول اختيار معالجة مسبقة ومقاييس تكافئ كشف الاحتيال، ثم مقارنة النماذج وفق البروتوكول نفسه.",
      ],
    },
    steps: [
      { h: { en: "Scale", ar: "توحيد المقاييس" }, p: { en: "Standardise amount and time alongside the anonymised PCA features.", ar: "توحيد قيم المبلغ والوقت إلى جانب سمات PCA المجهولة." } },
      { h: { en: "Rebalance with SMOTE", ar: "إعادة التوازن بـ SMOTE" }, p: { en: "Synthesise minority-class examples on the training split only, so evaluation stays honest.", ar: "توليد أمثلة للفئة الأقل في جزء التدريب فقط حتى يبقى التقييم نزيهًا." } },
      { h: { en: "Train four models", ar: "تدريب أربعة نماذج" }, p: { en: "SVM, KNN, Naive Bayes and Random Forest, each with hyperparameter tuning.", ar: "SVM وKNN وNaive Bayes وRandom Forest، مع ضبط المعاملات لكل منها." } },
      { h: { en: "Judge on the right metrics", ar: "التقييم بالمقاييس الصحيحة" }, p: { en: "Precision, recall, F1 and ROC-AUC rather than accuracy, which is misleading here.", ar: "الدقة النوعية والاسترجاع وF1 وROC-AUC بدلًا من الدقة العامة المضللة هنا." } },
    ],
    metrics: [
      { v: "4", l: { en: "classifiers under one protocol", ar: "مصنّفات وفق بروتوكول واحد" } },
      { v: "4", l: { en: "imbalance-aware metrics", ar: "مقاييس تراعي عدم التوازن" } },
    ],
    lessons: {
      en: [
        "On imbalanced data the choice of metric is the most important modelling decision.",
        "Resample after splitting. Oversampling before the split leaks synthetic copies into the test set.",
      ],
      ar: [
        "في البيانات غير المتوازنة يكون اختيار المقياس أهم قرار في بناء النموذج.",
        "أعد أخذ العينات بعد التقسيم. زيادة العينات قبل التقسيم تسرّب نسخًا مصطنعة إلى بيانات الاختبار.",
      ],
    },
    stack: ["Python", "Scikit-learn", "imbalanced-learn", "Pandas", "NumPy"],
  },
  {
    id: "medical-diagnosis",
    cover: "/project-covers/medical-diagnosis.svg",
    github: "https://github.com/youssefmoharm/medical-diagnosis-knowledge-base-system-",
    role: { en: "Knowledge engineering", ar: "هندسة المعرفة" },
    title: { en: "Medical triage expert system", ar: "نظام خبير للفرز الطبي" },
    summary: {
      en: "A classical AI system that reasons over symptoms with production rules, combines uncertain evidence MYCIN-style and can explain every conclusion it reaches.",
      ar: "نظام ذكاء اصطناعي تقليدي يستدل على الأعراض بقواعد إنتاج، ويجمع الأدلة غير المؤكدة على طريقة MYCIN، ويستطيع تفسير كل نتيجة يصل إليها.",
    },
    problem: {
      en: [
        "In clinical decision support, an answer without a reason is not useful. The system had to reach a triage conclusion and also show which rules fired and why.",
      ],
      ar: ["في دعم القرار السريري، الإجابة دون سبب غير مفيدة. كان على النظام أن يصل إلى قرار فرز ويُظهر أيضًا القواعد التي طُبّقت وسبب تطبيقها."],
    },
    steps: [
      { h: { en: "Knowledge base", ar: "قاعدة المعرفة" }, p: { en: "Production rules with certainty factors, kept separate from the engine.", ar: "قواعد إنتاج مع معاملات يقين، منفصلة عن المحرك." } },
      { h: { en: "Working memory", ar: "الذاكرة العاملة" }, p: { en: "A validated fact store for the patient’s answers and derived facts.", ar: "مخزن حقائق موثّق لإجابات المريض والحقائق المستنتجة." } },
      { h: { en: "Forward chaining", ar: "التسلسل الأمامي" }, p: { en: "The engine fires rules until no new facts appear, resolving conflicts with LEX, MEA and complexity strategies.", ar: "يطبّق المحرك القواعد حتى لا تظهر حقائق جديدة، ويحل التعارضات باستراتيجيات LEX وMEA والتعقيد." } },
      { h: { en: "Explanations", ar: "التفسيرات" }, p: { en: "WHY and HOW explanations trace each conclusion back to the rules and facts behind it, served through a Flask API and web UI.", ar: "تفسيرات «لماذا» و«كيف» تتبّع كل نتيجة إلى القواعد والحقائق التي أدت إليها، عبر واجهة Flask وواجهة ويب." } },
    ],
    metrics: [
      { v: "3", l: { en: "conflict-resolution strategies", ar: "استراتيجيات لحل التعارض" } },
      { v: "2", l: { en: "explanation modes: WHY and HOW", ar: "نمطا تفسير: لماذا وكيف" } },
    ],
    lessons: {
      en: [
        "Separating knowledge, inference and memory makes rules easy to add and the engine easy to test.",
        "Explainability is cheap when it is designed in from the start and painful to bolt on later.",
      ],
      ar: [
        "فصل المعرفة عن الاستدلال والذاكرة يجعل إضافة القواعد سهلة واختبار المحرك سهلًا.",
        "التفسير رخيص عندما يُصمَّم من البداية، ومؤلم عندما يُضاف لاحقًا.",
      ],
    },
    stack: ["Python", "Flask", "Expert systems", "HTML / CSS / JS"],
  },
];

export const caseById = (id) => CASES.find((c) => c.id === id);
