/*
 * The phone scene after the hero: one step per project. The phone screen is a
 * real capture of the project, already turned to fit the phone in hand.webp
 * (public/hero/story); the store's is put together from captures of its header and
 * collections. Every line on the cards comes from the project itself.
 *
 *   id      the project's id in portfolioData, whose demo the phone opens
 *   to      its case study; without one, the button opens the live site
 *   cards   [small label, main line, last line], placed top left, bottom left
 *           and right of the phone
 */
export const STORY_PHOTOS = {
  shoulder: "/hero/story/shoulder.webp",
  hand: "/hero/story/hand.webp",
};

export const STORY = [
  {
    id: "volingo",
    to: "/work/volingo",
    screen: "/hero/story/screen-volingo.webp",
    title: { en: "Speak your own language.", ar: "تحدّث بلغتك." },
    text: {
      en: "VoLingo is a video call where each person hears the other in their own language, built for Egyptian Arabic first.",
      ar: "VoLingo مكالمة فيديو يسمع فيها كل شخص الآخر بلغته، مبنية للعامية المصرية أولًا.",
    },
    cards: [
      [{ en: "Example: they say", ar: "مثال: يقول" }, "Can we meet at five?", "ممكن نتقابل الساعة خمسة؟"],
      [{ en: "You answer", ar: "تجيب" }, "أيوه، خمسة تمام", "Yes, five works."],
      [{ en: "Median delay", ar: "وسيط التأخير" }, "1.2 to 1.5 s", { en: "on a real call", ar: "في مكالمة حقيقية" }],
    ],
  },
  {
    id: "text-to-sql-platform",
    to: "/work/text-to-sql-platform",
    screen: "/hero/story/screen-sql.webp",
    title: { en: "Ask your data.", ar: "اسأل بياناتك." },
    text: {
      en: "Text-to-SQL turns a plain question into a query. Nothing runs until code has checked who is asking and what they may see.",
      ar: "تحوّل المنصة السؤال العادي إلى استعلام SQL، ولا يعمل شيء قبل أن يتحقق الكود ممن يسأل وما يحق له أن يراه.",
    },
    cards: [
      [{ en: "Question", ar: "السؤال" }, "total invoice value", "by country"],
      [{ en: "Answer", ar: "الإجابة" }, "Egypt", "9,470,000"],
      [{ en: "Access", ar: "الصلاحية" }, { en: "Read only", ar: "قراءة فقط" }, { en: "one tenant's rows", ar: "صفوف مستأجر واحد" }],
    ],
  },
  {
    id: "nerve",
    screen: "/hero/story/screen-nerve.webp",
    title: { en: "Open the store.", ar: "افتح المتجر." },
    text: {
      en: "NERVE is a live fashion store in Alexandria: browse the collections, fill the cart, pay on delivery and track the order.",
      ar: "NERVE متجر أزياء حي في الإسكندرية: تصفّح المجموعات، واملأ السلة، وادفع عند الاستلام، ثم تتبّع طلبك.",
    },
    cards: [
      [{ en: "Collection", ar: "المجموعة" }, "Core Essentials", { en: "everyday pieces", ar: "قطع لكل يوم" }],
      [{ en: "Checkout", ar: "الدفع" }, { en: "Cash on delivery", ar: "عند الاستلام" }, { en: "across Egypt", ar: "في كل مصر" }],
      [{ en: "Built with", ar: "بُني بـ" }, "React", "Supabase"],
    ],
  },
];
