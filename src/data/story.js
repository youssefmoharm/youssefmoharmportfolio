/*
 * The phone scene after the hero: one step per project. The phone screen is a
 * real capture of the project, already turned to fit the phone in hand.webp
 * (public/hero/story); the store's is a product page with a few parts left out, so
 * the photo, color and sizes fit on it. Every line on the cards comes from the project itself.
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
      en: "NERVE is a live fashion store in Alexandria: pick a color and size, fill the cart, pay on delivery and track the order.",
      ar: "NERVE متجر أزياء حي في الإسكندرية: اختر اللون والمقاس، واملأ السلة، وادفع عند الاستلام، ثم تتبّع طلبك.",
    },
    cards: [
      [{ en: "Color", ar: "اللون" }, "Dark Wash", { en: "100% cotton", ar: "قطن 100%" }],
      [{ en: "Price", ar: "السعر" }, "EGP 1,300", { en: "cash on delivery", ar: "الدفع عند الاستلام" }],
      [{ en: "Sizes", ar: "المقاسات" }, { en: "30 to 38", ar: "من 30 إلى 38" }, { en: "size guide included", ar: "مع دليل المقاسات" }],
    ],
  },
];
