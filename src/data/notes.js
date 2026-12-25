/*
 * Notes. Each block is { t: "p" | "h" | "code", en, ar }. Code blocks use the
 * same text in both languages (set only `en`).
 * To add a note, append an object to NOTES; newest first.
 */

export const NOTES = [
  {
    slug: "let-the-model-be-wrong",
    date: "2026-12-09",
    minutes: 4,
    tags: ["LLM systems", "SQL", "Security"],
    title: { en: "Let the model be wrong", ar: "اسمح للنموذج بأن يخطئ" },
    excerpt: {
      en: "Why my text-to-SQL platform never asks the model to behave, and checks its output like any other untrusted input.",
      ar: "لماذا لا تطلب منصتي لتحويل الأسئلة إلى SQL من النموذج أن يحسن التصرف، بل تفحص مخرجاته كأي مدخلات غير موثوقة.",
    },
    body: [
      {
        t: "p",
        en: "The first version of any text-to-SQL demo puts the rules in the prompt: only write SELECT statements, never touch these tables, always filter by this tenant. It works in the demo. It stops working the first time someone asks a question the prompt did not anticipate.",
        ar: "النسخة الأولى من أي عرض لتحويل الأسئلة إلى SQL تضع القواعد في التعليمات: اكتب SELECT فقط، لا تلمس هذه الجداول، صفِّ دائمًا حسب هذا المستأجر. ينجح ذلك في العرض، ويتوقف عن النجاح في أول مرة يطرح فيها أحد سؤالًا لم تتوقعه التعليمات.",
      },
      { t: "h", en: "Move the rules out of the prompt", ar: "أخرج القواعد من التعليمات" },
      {
        t: "p",
        en: "In my platform the model’s SQL is treated as a proposal. It is parsed into an abstract syntax tree with SQLGlot, and the checks run on the tree, not on the text: exactly one statement, SELECT only, no comments, no system schemas, and only tables and columns this user has been granted.",
        ar: "في منصتي يُعامل SQL الذي يكتبه النموذج كاقتراح. يُحلَّل إلى شجرة بنائية مجردة باستخدام SQLGlot، وتُجرى الفحوصات على الشجرة لا على النص: أمر واحد بالضبط، SELECT فقط، بلا تعليقات، بلا مخططات نظام، وفقط الجداول والأعمدة الممنوحة لهذا المستخدم.",
      },
      {
        t: "code",
        en: "-- what the model proposed\nSELECT name, national_id FROM patients;\n\n-- what the guard says\nblocked: patients.national_id is not granted to this user",
      },
      {
        t: "p",
        en: "Row-level rules are never shown to the model at all. The backend injects them into the tree after validation, so there is nothing for a clever question to argue with. The query then runs in a read-only transaction with a timeout and a row limit, which is the last line of defence if everything above it fails.",
        ar: "قواعد مستوى الصفوف لا تُعرض على النموذج إطلاقًا. تحقنها الخلفية في الشجرة بعد التحقق، فلا يبقى شيء يمكن لسؤال ذكي أن يجادل فيه. ثم يُنفَّذ الاستعلام داخل معاملة للقراءة فقط مع مهلة زمنية وحد لعدد الصفوف، وهو خط الدفاع الأخير إذا فشل كل ما سبقه.",
      },
      { t: "h", en: "What this buys you", ar: "ما الذي تكسبه من ذلك" },
      {
        t: "p",
        en: "The model is now allowed to be wrong. A worse model gives worse answers, but never unsafe ones. That also means you can swap providers, or run a small local model through Ollama, without re-auditing the security story each time.",
        ar: "صار مسموحًا للنموذج أن يخطئ. النموذج الأضعف يعطي إجابات أسوأ، لكنها ليست غير آمنة أبدًا. وهذا يعني أيضًا أنك تستطيع تغيير المزوّد، أو تشغيل نموذج محلي صغير عبر Ollama، دون إعادة تدقيق الجانب الأمني في كل مرة.",
      },
    ],
  },
  {
    slug: "eight-numbers-and-a-transformer",
    date: "2026-12-09",
    minutes: 3,
    tags: ["NLP", "Research"],
    title: { en: "Eight numbers and a transformer", ar: "ثمانية أرقام ومحوّل" },
    excerpt: {
      en: "How far eight style features get you in fake-news detection, why a gate decides how much RoBERTa should trust them, and why I dropped a number I couldn’t reproduce.",
      ar: "إلى أي مدى تصل ثماني سمات أسلوبية في كشف الأخبار الزائفة، ولماذا تقرر بوابة مقدار ثقة RoBERTa بها، ولماذا حذفت رقمًا لم أستطع إعادة إنتاجه.",
    },
    body: [
      {
        t: "p",
        en: "Our NLP course report quoted 0.9733 F1 for a fine-tuned RoBERTa on WELFake. When I rebuilt the project I couldn’t reproduce it: that run used a 5,000-article sample with no de-duplication, and its test split was never saved. So I started again from a clean split and asked a plainer question: how much do explicit style signals actually carry?",
        ar: "ذكر تقرير مقرر معالجة اللغة رقم 0.9733 كـ F1 لنموذج RoBERTa مضبوط على WELFake. عندما أعدت بناء المشروع لم أستطع إعادة إنتاجه: تلك التجربة استخدمت عينة من 5,000 مقال دون حذف التكرارات، ولم تُحفظ بيانات اختبارها. فبدأت من تقسيم نظيف وسألت سؤالًا أبسط: ما الذي تحمله الإشارات الأسلوبية الصريحة فعلًا؟",
      },
      { t: "h", en: "Concatenation drowns them out", ar: "الدمج المباشر يُغرقها" },
      {
        t: "p",
        en: "Gluing eight numbers onto a 768-dimensional embedding gives them almost no voice. Instead both branches are projected to 256 dimensions and a learned gate mixes them per dimension:",
        ar: "إلصاق ثمانية أرقام بتمثيل من 768 بُعدًا لا يترك لها صوتًا تقريبًا. بدلًا من ذلك يُسقَط الفرعان إلى 256 بُعدًا وتمزجهما بوابة متعلَّمة لكل بُعد:",
      },
      { t: "code", en: "g = σ(W [s ; l])\nz = g ⊙ s + (1 − g) ⊙ l" },
      {
        t: "p",
        en: "On 7,965 held-out articles, the eight style numbers alone reach 0.810 accuracy. Add TF-IDF word pairs and a logistic regression reaches 0.959 accuracy and 0.955 macro F1, small enough to run in the browser. The gated RoBERTa hybrid is built and tested, but it has no number until its GPU run finishes.",
        ar: "على 7,965 مقالًا للاختبار، تصل السمات الأسلوبية الثماني وحدها إلى دقة 0.810. وبإضافة أزواج الكلمات عبر TF-IDF يصل انحدار لوجستي إلى دقة 0.959 و F1 كلي 0.955، وهو صغير بما يكفي ليعمل داخل المتصفح. النموذج الهجين مع RoBERTa مبني ومختبَر، لكن لن يكون له رقم حتى ينتهي تدريبه على GPU.",
      },
      {
        t: "p",
        en: "You can try the style half of the model yourself in the demo on the project's page.",
        ar: "يمكنك تجربة الجزء الأسلوبي من النموذج بنفسك في العرض التفاعلي على صفحة المشروع.",
      },
    ],
  },
];

export const noteBySlug = (s) => NOTES.find((n) => n.slug === s);
