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
      en: "What a handful of style features added to RoBERTa in our misinformation project, and why we let a gate decide how much to trust them.",
      ar: "ما الذي أضافته بضع سمات أسلوبية إلى RoBERTa في مشروعنا لكشف التضليل، ولماذا تركنا لبوابة أن تقرر مقدار الثقة بها.",
    },
    body: [
      {
        t: "p",
        en: "A fine-tuned RoBERTa already scores 0.9733 F1 on WELFake. There is not much accuracy left to win, so the question for our NLP final project became narrower: can explicit style signals fix the specific mistakes the transformer makes?",
        ar: "يحقق RoBERTa المضبوط بالفعل F1 بقيمة 0.9733 على WELFake. لم يتبقَّ الكثير لتحسينه في الدقة، فصار سؤال مشروعنا النهائي في معالجة اللغة أضيق: هل تستطيع الإشارات الأسلوبية الصريحة إصلاح الأخطاء المحددة التي يرتكبها المحوّل؟",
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
        en: "The result was not a higher headline number but a better error profile: recall on real news went from 0.97 to 0.99, so fewer legitimate articles were flagged as fake. For a tool people might rely on, that is the error that matters.",
        ar: "لم تكن النتيجة رقمًا أعلى في العنوان، بل نمط أخطاء أفضل: ارتفع الاسترجاع على الأخبار الحقيقية من 0.97 إلى 0.99، فقلّ عدد المقالات الحقيقية المصنّفة كزائفة. وفي أداة قد يعتمد عليها الناس، هذا هو الخطأ الذي يهم.",
      },
      {
        t: "p",
        en: "You can try the style half of the model yourself in the demo on the homepage.",
        ar: "يمكنك تجربة الجزء الأسلوبي من النموذج بنفسك في العرض التفاعلي على الصفحة الرئيسية.",
      },
    ],
  },
];

export const noteBySlug = (s) => NOTES.find((n) => n.slug === s);
