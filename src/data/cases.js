/*
 * Case studies. Facts come from each project's repository README.
 * Every text field is { en, ar }.
 */

export const CASES = [
  {
    id: "volingo",
    cover: "/project-shots/volingo.webp",
    github: "https://github.com/youssefmoharm/Volingo-live-voice-translation",
    role: { en: "Practical assignment · speech and LLM engineering", ar: "مهمة عملية · هندسة الصوت والنماذج اللغوية" },
    title: { en: "Live voice translation for Arabic calls", ar: "ترجمة صوتية فورية للمكالمات العربية" },
    summary: {
      en: "A two-phone video call where each person speaks their own language and hears the other in a natural voice about a second and a half later. Spoken Egyptian Arabic was the starting point, not an afterthought.",
      ar: "مكالمة فيديو بين هاتفين يتحدث فيها كل شخص بلغته ويسمع الآخر بصوت طبيعي بعد نحو ثانية ونصف. كانت العامية المصرية نقطة البداية، لا إضافة لاحقة.",
    },
    problem: {
      en: [
        "Spoken Egyptian Arabic is rarely supported by translation tools. Real speech is colloquial and mixes in English or French words.",
        "A live call adds two harder constraints. The translation has to arrive before the conversation stalls, and a wrong price or phone number is worse than no translation.",
      ],
      ar: [
        "نادرًا ما تدعم أدوات الترجمة العامية المصرية. الكلام الحقيقي عامي ويختلط بكلمات إنجليزية أو فرنسية.",
        "وتضيف المكالمة الحية قيدين أصعب: يجب أن تصل الترجمة قبل أن يتعثر الحوار، والسعر أو رقم الهاتف الخاطئ أسوأ من غياب الترجمة.",
      ],
    },
    steps: [
      { h: { en: "Recognise in the browser", ar: "التعرّف داخل المتصفح" }, p: { en: "Azure Speech turns each sentence into text on the phone itself, with a confidence score. Call audio goes phone to phone over WebRTC and never reaches my server.", ar: "يحوّل Azure Speech كل جملة إلى نص على الهاتف نفسه مع درجة ثقة. ينتقل صوت المكالمة من هاتف إلى هاتف عبر WebRTC ولا يصل إلى خادمي." } },
      { h: { en: "Translate with context", ar: "الترجمة مع السياق" }, p: { en: "A language model on Groq receives the sentence and the last six sentences, and returns structured JSON. If it is rate limited, the call falls back to a second model and then to Gemini.", ar: "يستقبل نموذج لغوي على Groq الجملة وآخر ست جمل ويعيد JSON منظمًا. وعند بلوغ حد الاستخدام ينتقل الطلب إلى نموذج ثانٍ ثم إلى Gemini." } },
      { h: { en: "Review in code", ar: "المراجعة بالكود" }, p: { en: "Plain code, not a second model, compares numbers, prices, dates and names between source and translation. A mismatch holds playback, and very low recognition confidence asks the speaker to repeat. It takes about 1 ms.", ar: "كود عادي، لا نموذج ثانٍ، يقارن الأرقام والأسعار والتواريخ والأسماء بين الأصل والترجمة. أي اختلاف يوقف التشغيل، والثقة المنخفضة جدًا تطلب من المتحدث الإعادة. يستغرق ذلك نحو 1 مللي ثانية." } },
      { h: { en: "Speak as it streams", ar: "النطق أثناء البث" }, p: { en: "Azure neural voices are streamed in chunks, so playback starts with the first chunk instead of waiting for the whole sentence.", ar: "تُبث أصوات Azure العصبية على أجزاء، فيبدأ التشغيل مع أول جزء بدل انتظار الجملة كاملة." } },
      { h: { en: "Cut the delay", ar: "تقليل التأخير" }, p: { en: "The first real call averaged about 3.4 seconds. Warm connections, a shorter end-of-speech pause, a faster model, instant fallback and streamed audio brought it down.", ar: "بلغ متوسط أول مكالمة حقيقية نحو 3.4 ثانية. خفّضته الاتصالات الدافئة، وتقصير مهلة نهاية الكلام، ونموذج أسرع، والانتقال الفوري للبديل، والصوت المتدفق." } },
    ],
    metrics: [
      { v: "1.47 s", l: { en: "median delay, Egyptian Arabic to English (22 samples)", ar: "وسيط التأخير من العامية المصرية إلى الإنجليزية (22 عينة)" } },
      { v: "1.18 s", l: { en: "median delay, English to Egyptian Arabic (15 samples)", ar: "وسيط التأخير من الإنجليزية إلى العامية المصرية (15 عينة)" } },
      { v: "1.98 s", l: { en: "90th percentile, Egyptian Arabic to English", ar: "المئين 90 من العامية المصرية إلى الإنجليزية" } },
      { v: "≈ 1 ms", l: { en: "cost of the safety review per sentence", ar: "تكلفة مراجعة الأمان لكل جملة" } },
    ],
    lessons: {
      en: [
        "Measure each stage separately. The biggest savings came from connections and pauses, not only from the model.",
        "Check facts with code. A number either matches or it does not, so it needs no second model.",
        "State the limits. Recognition time is under-measured, so a cautious estimate for Arabic to English is about 1.6 seconds, and the sample is small.",
      ],
      ar: [
        "قِس كل مرحلة على حدة. جاء أكبر توفير من الاتصالات والمهلات، لا من النموذج وحده.",
        "تحقق من الحقائق بالكود. الرقم إما مطابق أو لا، فلا حاجة إلى نموذج ثانٍ.",
        "اذكر الحدود. زمن التعرّف مقيس بأقل من حقيقته، لذا فالتقدير الحذر من العربية إلى الإنجليزية نحو 1.6 ثانية، والعينة صغيرة.",
      ],
    },
    stack: ["TypeScript", "React", "WebRTC", "Node.js", "Fastify", "Azure Speech", "Groq", "Gemini", "Railway"],
  },
  {
    id: "text-to-sql-platform",
    cover: "/project-covers/text-to-sql-platform.svg",
    github: "https://github.com/youssefmoharm/iti-text-to-sql-platform",
    role: { en: "Backend & LLM engineering", ar: "هندسة الخلفية والنماذج اللغوية" },
    title: { en: "Multi-tenant text-to-SQL platform", ar: "منصة متعددة المستأجرين لتحويل الأسئلة إلى SQL" },
    summary: {
      en: "A FastAPI backend that connects to each tenant’s own PostgreSQL database at runtime, lets people ask it questions in plain language, and refuses to run anything it cannot prove is a safe, permitted read. The public demo runs on an open language model, with a built-in rule-based generator as the last resort.",
      ar: "خلفية مبنية بـ FastAPI تتصل بقاعدة بيانات PostgreSQL الخاصة بكل مستأجر وقت التشغيل، وتتيح طرح الأسئلة بلغة طبيعية، وترفض تنفيذ أي شيء لا تستطيع إثبات أنه قراءة آمنة ومسموح بها. يعمل العرض العام بنموذج لغوي مفتوح، مع المولّد المدمج القائم على القواعد كحل أخير.",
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
      { v: "87%", l: { en: "accuracy on the project’s own 100 questions over two sample databases, checked by comparing query results", ar: "دقة على 100 سؤال خاصة بالمشروع عبر قاعدتي بيانات نموذجيتين، بمقارنة نتائج الاستعلامات" } },
      { v: "1", l: { en: "statement per query, SELECT only", ar: "أمر واحد لكل استعلام، SELECT فقط" } },
      { v: "4", l: { en: "answer routes: database, document, hybrid, clarify", ar: "مسارات إجابة: بيانات، مستندات، مختلطة، توضيح" } },
      { v: "0", l: { en: "paid API keys needed to run the full demo locally", ar: "مفاتيح API مدفوعة مطلوبة لتشغيل العرض الكامل محليًا" } },
    ],
    lessons: {
      en: [
        "Treat model output as untrusted input. Validating an AST is far more reliable than prompting the model to behave.",
        "Measure accuracy, not only safety. The first run got 82 of 100 questions right; replaying the same model-written SQL after three platform fixes got 87. It is the project’s own test, not a public benchmark, and it leaves out documents, follow-ups and relative dates.",
        "Keep permissions in the backend, not in the prompt. A row filter the model never sees cannot be talked around.",
        "Deterministic fallbacks for the LLM and the embeddings made the whole system testable offline, end to end.",
      ],
      ar: [
        "عامل مخرجات النموذج كمدخلات غير موثوقة. التحقق من الشجرة البنائية أكثر اعتمادية بكثير من مطالبة النموذج بحسن التصرف.",
        "قِس الدقة لا الأمان فقط. أجابت المحاولة الأولى عن 82 سؤالًا من 100 بشكل صحيح، وبعد ثلاثة إصلاحات في المنصة أعطى تشغيل استعلامات النموذج نفسها 87. هذا اختبار خاص بالمشروع لا معيار عام، ولا يشمل المستندات وأسئلة المتابعة والتواريخ النسبية.",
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
      en: "A supervised-learning pipeline that compares four classifiers fairly on a heavily imbalanced problem: 284,807 real card transactions, of which only 492 are fraud.",
      ar: "خط تعلّم خاضع للإشراف يقارن أربعة مصنّفات بإنصاف في مشكلة شديدة عدم التوازن: 284,807 معاملة حقيقية بالبطاقات، منها 492 فقط احتيالية.",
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
      { h: { en: "Hold out a test set", ar: "عزل بيانات الاختبار" }, p: { en: "Remove repeated transactions, then set aside 55,133 of them, 95 of which are fraud. They were scored once, after every choice had been made.", ar: "حذف المعاملات المكررة، ثم عزل 55,133 معاملة منها 95 احتيالية. اختُبرت مرة واحدة بعد حسم كل الاختيارات." } },
      { h: { en: "Compare four models", ar: "مقارنة أربعة نماذج" }, p: { en: "XGBoost, Random Forest, KNN and Logistic Regression in the same pipeline, each cross-validated with SMOTE, with undersampling and with no balancing.", ar: "XGBoost وRandom Forest وKNN وLogistic Regression داخل خط المعالجة نفسه، مع تقييم كل منها بالتحقق المتقاطع باستخدام SMOTE وتقليل العينات وبدون موازنة." } },
      { h: { en: "Choose the threshold", ar: "اختيار حد القرار" }, p: { en: "Set each model’s cut-off from cross-validation predictions instead of assuming 0.5.", ar: "تحديد حد القرار لكل نموذج من توقعات التحقق المتقاطع بدلًا من افتراض 0.5." } },
      { h: { en: "Judge on the right metrics", ar: "التقييم بالمقاييس الصحيحة" }, p: { en: "Precision, recall and PR AUC at the real fraud rate, because accuracy is misleading here. XGBoost led in cross-validation, with Random Forest close behind.", ar: "الدقة النوعية والاسترجاع وPR AUC عند نسبة الاحتيال الحقيقية، لأن الدقة العامة مضللة هنا. تصدّر XGBoost في التحقق المتقاطع، يليه Random Forest بفارق صغير." } },
    ],
    metrics: [
      { v: "77%", l: { en: "of fraud caught: 73 of 95 cases (95% interval: 68% to 84%)", ar: "من الاحتيال كُشف: 73 من 95 حالة (فترة ثقة 95%: من 68% إلى 84%)" } },
      { v: "90%", l: { en: "precision: 8 false alarms in 55,133 transactions (95% interval: 84% to 96%)", ar: "دقة نوعية: 8 إنذارات خاطئة في 55,133 معاملة (فترة ثقة 95%: من 84% إلى 96%)" } },
    ],
    lessons: {
      en: [
        "Test at the real fraud rate. The first version tested on data that was half fraud; repeated on this dataset, that method reports 97% precision, but the same model would reach only about 5% at the real rate.",
        "Balancing is not always the answer. Every model scored best in cross-validation without SMOTE or undersampling, and choosing the threshold did the job instead.",
        "The dataset covers two days in September 2013, so these results say nothing about today’s fraud.",
      ],
      ar: [
        "اختبر عند نسبة الاحتيال الحقيقية. اختُبرت النسخة الأولى على بيانات نصفها احتيال؛ وعند تكرار الطريقة نفسها على هذه البيانات تظهر دقة نوعية 97%، بينما لا يتجاوز النموذج نفسه نحو 5% عند النسبة الحقيقية.",
        "الموازنة ليست الحل دائمًا. حققت كل النماذج أفضل نتائجها في التحقق المتقاطع دون SMOTE أو تقليل العينات، وكان اختيار حد القرار هو ما أدى الغرض.",
        "تغطي البيانات يومين من سبتمبر 2013، لذا لا تقول هذه النتائج شيئًا عن احتيال اليوم.",
      ],
    },
    stack: ["Python", "Scikit-learn", "XGBoost", "imbalanced-learn", "Pandas", "NumPy"],
  },
  {
    id: "medical-diagnosis",
    cover: "/project-covers/medical-diagnosis.svg",
    github: "https://github.com/youssefmoharm/medical-diagnosis-knowledge-base-system-",
    role: { en: "Knowledge engineering", ar: "هندسة المعرفة" },
    title: { en: "Medical triage expert system", ar: "نظام خبير للفرز الطبي" },
    summary: {
      en: "A classical AI system that reasons over symptoms with production rules, ranks the results by urgency and can explain every conclusion it reaches.",
      ar: "نظام ذكاء اصطناعي تقليدي يستدل على الأعراض بقواعد إنتاج، ويرتّب النتائج حسب درجة الإلحاح، ويستطيع تفسير كل نتيجة يصل إليها.",
    },
    problem: {
      en: [
        "In clinical decision support, an answer without a reason is not useful. The system had to reach a triage conclusion and also show which rules fired and why.",
      ],
      ar: ["في دعم القرار السريري، الإجابة دون سبب غير مفيدة. كان على النظام أن يصل إلى قرار فرز ويُظهر أيضًا القواعد التي طُبّقت وسبب تطبيقها."],
    },
    steps: [
      { h: { en: "Knowledge base", ar: "قاعدة المعرفة" }, p: { en: "Production rules, each with a fixed confidence value, kept separate from the engine.", ar: "قواعد إنتاج لكل منها قيمة ثقة ثابتة، منفصلة عن المحرك." } },
      { h: { en: "Working memory", ar: "الذاكرة العاملة" }, p: { en: "A validated fact store for the patient’s answers and derived facts.", ar: "مخزن حقائق موثّق لإجابات المريض والحقائق المستنتجة." } },
      { h: { en: "Forward chaining", ar: "التسلسل الأمامي" }, p: { en: "The engine fires rules until no new facts appear. When several diagnoses match, the most urgent wins and confidence breaks ties.", ar: "يطبّق المحرك القواعد حتى لا تظهر حقائق جديدة، وعند تطابق أكثر من تشخيص يُقدَّم الأكثر إلحاحًا، ثم الأعلى ثقة عند التساوي." } },
      { h: { en: "Explanations", ar: "التفسيرات" }, p: { en: "WHY and HOW explanations trace each conclusion back to the rules and facts behind it, served through a Flask API and web UI.", ar: "تفسيرات «لماذا» و«كيف» تتبّع كل نتيجة إلى القواعد والحقائق التي أدت إليها، عبر واجهة Flask وواجهة ويب." } },
    ],
    metrics: [
      { v: "55", l: { en: "rules: 33 diagnostic, 22 for derived facts", ar: "قاعدة: 33 للتشخيص و22 لاستنتاج الحقائق" } },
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
