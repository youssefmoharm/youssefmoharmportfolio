/*
 * The phone scene after the hero: one step per project. The phone screen is a
 * real capture of the project, already turned to fit the phone in hand.webp
 * (public/hero/story). Every line on the cards comes from the project itself.
 *
 *   cards   [small label, main line, last line], placed top left, bottom left
 *           and right of the phone
 */
export const STORY_PHOTOS = {
  shoulder: "/hero/story/shoulder.webp",
  hand: "/hero/story/hand.webp",
  // seen only during the camera move from the portrait to the phone
  turned: "/hero/story/turned.webp",
  phone: "/hero/story/phone-back.webp",
};

export const STORY = [
  {
    id: "cyrkil",
    to: "/work/cyrkil-voice",
    screen: "/hero/story/screen-cyrkil.webp",
    title: { en: "Speak your own language.", ar: "تحدّث بلغتك." },
    text: {
      en: "CYRKIL is a video call where each person hears the other in their own language, built for Egyptian Arabic first.",
      ar: "CYRKIL مكالمة فيديو يسمع فيها كل شخص الآخر بلغته، مبنية للعامية المصرية أولًا.",
    },
    cards: [
      [{ en: "Example: they say", ar: "مثال: يقول" }, "Can we meet at five?", "ممكن نتقابل الساعة خمسة؟"],
      [{ en: "You answer", ar: "تجيب" }, "أيوه، خمسة تمام", "Yes, five works."],
      [{ en: "Median delay", ar: "وسيط التأخير" }, "1.2 to 1.5 s", { en: "on a real call", ar: "في مكالمة حقيقية" }],
    ],
  },
  {
    id: "sql",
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
    id: "second-read",
    to: "/work/misinformation",
    screen: "/hero/story/screen-second-read.webp",
    title: { en: "Check the story.", ar: "تحقّق من الخبر." },
    text: {
      en: "Second Read says how much an article reads like fake news, and shows the words that pushed it there.",
      ar: "يخبرك Second Read إلى أي مدى يشبه المقال الأخبار الزائفة، ويعرض الكلمات التي دفعته إلى ذلك.",
    },
    cards: [
      [{ en: "Verdict", ar: "الحكم" }, "Likely fake", "100%"],
      [{ en: "Pushed toward fake", ar: "كلمات دفعته للزائف" }, "anti, wire", "century wire"],
      [{ en: "Test accuracy", ar: "دقة الاختبار" }, "95.9%", { en: "7,965 articles", ar: "7,965 مقالًا" }],
    ],
  },
];
