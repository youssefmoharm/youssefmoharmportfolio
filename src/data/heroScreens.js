/*
 * The floating project screens around the portrait. Everything about a screen
 * lives here: to add, move or remove one, edit this list only.
 *
 *   image   file in public/hero/screens
 *   to      a page on this site, or `href` for a live site or repository
 *   desk    where it hangs on wide screens, tab / phone on smaller ones
 *           (a screen without tab or phone is left out there)
 *
 * `glass` makes a screen see-through, for one that hangs in front of the person.
 *
 * A place is { x, y, z, w, rx, ry, rz }: x and y are the distance from the
 * portrait's centre in % of the scene, z is depth in px (above 0 is in front of
 * the portrait), w is the width in scene units, and the rest are degrees.
 *
 * Every image is a real capture, a figure from the project's repository, or,
 * for the two projects without an interface yet, a panel built from what the
 * repository documents and labelled with its status.
 */
const CAIRO = "https://github.com/veronica4111/cairo-transport";
const REFUEL = "https://github.com/youssefmoharm/Refuel-Reach";

export const HERO_SCREENS = [
  {
    id: "examly",
    name: { en: "Examly", ar: "Examly" },
    kind: { en: "AI oral exams", ar: "امتحانات شفهية بالذكاء الاصطناعي" },
    image: "examly.webp",
    ratio: 1.78,
    href: "https://examly.site/",
    key: true,
    desk: { x: 31, y: -28, z: 110, w: 24, rx: 3, ry: -24, rz: 2 },
    tab: { x: 33, y: -30, z: 60, w: 34, rx: 3, ry: -22, rz: 2 },
    phone: { x: 42, y: -27, z: 40, w: 44, rx: 3, ry: -24, rz: 3 },
  },
  {
    id: "llm-judge",
    name: { en: "Egyptian Arabic LLM Judge", ar: "تقييم النماذج للعامية المصرية" },
    kind: { en: "AI evaluation · in progress", ar: "تقييم الذكاء الاصطناعي · قيد العمل" },
    image: "llm-judge.webp",
    ratio: 1.571,
    href: "https://github.com/JanaHazem148-2/Egyptian-Arabic-LLm-judge",
    key: true,
    desk: { x: -31, y: -28, z: 110, w: 23, rx: 3, ry: 24, rz: -2 },
    tab: { x: -33, y: -29, z: 60, w: 34, rx: 3, ry: 22, rz: -2 },
    phone: { x: -47, y: -27, z: 40, w: 44, rx: 3, ry: 24, rz: -3 },
  },
  {
    id: "nerve",
    name: { en: "NERVE", ar: "NERVE" },
    kind: { en: "Online fashion store", ar: "متجر أزياء إلكتروني" },
    image: "nerve.webp",
    ratio: 1.924,
    href: "https://www.nerveey.shop/",
    key: true,
    desk: { x: 35, y: -8, z: 190, w: 22, rx: 0, ry: -28, rz: -1 },
    tab: { x: 37, y: -7, z: 120, w: 33, rx: 0, ry: -26, rz: -1 },
    phone: { x: 47, y: -3, z: 90, w: 42, rx: 0, ry: -28, rz: -2 },
  },
  {
    id: "fraud-detection",
    name: { en: "Credit Card Fraud Detection", ar: "كشف احتيال بطاقات الائتمان" },
    kind: { en: "Machine learning", ar: "تعلّم الآلة" },
    image: "fraud-threshold.webp",
    ratio: 2.242,
    to: "/work/fraud-detection",
    key: true,
    desk: { x: -36, y: -8, z: 190, w: 22, rx: 0, ry: 28, rz: 1 },
    tab: { x: -37, y: -7, z: 120, w: 34, rx: 0, ry: 26, rz: 1 },
    phone: { x: -52, y: -3, z: 90, w: 44, rx: 0, ry: 28, rz: 2 },
  },
  {
    id: "defoloop",
    name: { en: "DefoLoop", ar: "DefoLoop" },
    kind: { en: "Visual inspection · in development", ar: "فحص بصري · قيد التطوير" },
    image: "defoloop.webp",
    ratio: 1.571,
    href: "https://github.com/Muhammed-Farrag/DefoLoop",
    desk: { x: 29, y: 7, z: 260, w: 16.5, rx: -7, ry: -18, rz: 2 },
    tab: { x: 30, y: 16, z: 170, w: 28, rx: -6, ry: -18, rz: 2 },
    phone: { x: 34, y: 16, z: 120, w: 34, rx: -6, ry: -18, rz: 3 },
  },
  {
    id: "code",
    name: { en: "Refuel Reach, value iteration", ar: "Refuel Reach، تكرار القيمة" },
    kind: { en: "Reinforcement learning · code", ar: "تعلّم معزّز · الكود" },
    image: "code.webp",
    ratio: 1.571,
    href: `${REFUEL}/blob/main/scripts/check_design.py`,
    desk: { x: -26, y: 9, z: 260, w: 17, rx: -7, ry: 18, rz: -2 },
    tab: { x: -30, y: 17, z: 170, w: 28, rx: -6, ry: 18, rz: -2 },
    phone: { x: -40, y: 18, z: 120, w: 34, rx: -6, ry: 18, rz: -3 },
  },
  {
    id: "cyrkil-voice",
    name: { en: "CYRKIL Live Voice Translation", ar: "CYRKIL للترجمة الصوتية الفورية" },
    kind: { en: "Speech AI", ar: "ذكاء اصطناعي صوتي" },
    image: "cyrkil.webp",
    ratio: 1.58,
    to: "/work/cyrkil-voice",
    desk: { x: -19, y: -17, z: -190, w: 23, rx: 2, ry: 16, rz: 1 },
    tab: { x: -20, y: -14, z: -200, w: 36, rx: 2, ry: 16, rz: 1 },
    phone: { x: -26, y: -5, z: -220, w: 50, rx: 2, ry: 16, rz: 2 },
  },
  {
    id: "text-to-sql",
    name: { en: "Text-to-SQL Platform", ar: "منصة تحويل الأسئلة إلى SQL" },
    kind: { en: "LLM systems", ar: "أنظمة النماذج اللغوية" },
    image: "text-to-sql.webp",
    ratio: 1.614,
    to: "/work/text-to-sql-platform",
    desk: { x: 19, y: -21, z: -210, w: 22, rx: 2, ry: -16, rz: -1 },
    tab: { x: 20, y: -16, z: -210, w: 36, rx: 2, ry: -16, rz: -1 },
    phone: { x: 26, y: -10, z: -240, w: 50, rx: 2, ry: -16, rz: -2 },
  },
  {
    id: "misinformation",
    name: { en: "Second Read", ar: "Second Read لكشف التضليل" },
    kind: { en: "Misinformation detection", ar: "كشف الأخبار المضللة" },
    image: "second-read.webp",
    ratio: 1.605,
    to: "/work/misinformation",
    desk: { x: -20, y: 5, z: -270, w: 22, rx: -2, ry: 14, rz: -2 },
    tab: { x: -22, y: 8, z: -260, w: 34, rx: -2, ry: 14, rz: -2 },
  },
  {
    id: "captions",
    name: { en: "CYRKIL, live captions", ar: "CYRKIL، تعليقات فورية" },
    kind: { en: "Speech AI", ar: "ذكاء اصطناعي صوتي" },
    image: "captions.webp",
    ratio: 0.646,
    to: "/work/cyrkil-voice",
    echo: true,
    desk: { x: 21, y: 6, z: -150, w: 10, rx: 0, ry: -14, rz: 2 },
  },
  {
    id: "medical",
    name: { en: "MedTriage", ar: "MedTriage" },
    kind: { en: "Expert system", ar: "نظام خبير" },
    image: "medical.webp",
    ratio: 1.628,
    to: "/work/medical-diagnosis",
    desk: { x: 51, y: -31, z: -330, w: 24, rx: 4, ry: -30, rz: 3 },
    tab: { x: 46, y: -38, z: -380, w: 34, rx: 4, ry: -28, rz: 3 },
  },
  {
    id: "image-enhancer",
    name: { en: "Medical Image Enhancer", ar: "محسّن الصور الطبية" },
    kind: { en: "Computer vision", ar: "رؤية حاسوبية" },
    image: "image-enhancer.webp",
    ratio: 1.714,
    href: "https://image-enhancer-ten-kappa.vercel.app",
    desk: { x: -52, y: -31, z: -330, w: 24, rx: 4, ry: 30, rz: -3 },
    tab: { x: -46, y: -40, z: -380, w: 34, rx: 4, ry: 28, rz: -3 },
  },
  {
    id: "refuel-reach",
    name: { en: "Refuel Reach", ar: "Refuel Reach" },
    kind: { en: "Reinforcement learning", ar: "تعلّم معزّز" },
    image: "refuel-policy.webp",
    ratio: 1.122,
    href: REFUEL,
    desk: { x: 51, y: 13, z: -60, w: 14, rx: -4, ry: -32, rz: -3 },
  },
  {
    id: "cairo-transport",
    name: { en: "Smart City Transport Optimiser", ar: "محسّن النقل للمدينة الذكية" },
    kind: { en: "Graph algorithms", ar: "خوارزميات الرسوم البيانية" },
    image: "cairo.webp",
    ratio: 1.65,
    href: CAIRO,
    desk: { x: -52, y: 13, z: -60, w: 18, rx: -4, ry: 32, rz: 3 },
  },
  {
    id: "refuel-training",
    name: { en: "Refuel Reach, training", ar: "Refuel Reach، التدريب" },
    kind: { en: "Reinforcement learning", ar: "تعلّم معزّز" },
    image: "refuel-training.webp",
    ratio: 1.778,
    href: REFUEL,
    echo: true,
    glass: true,
    desk: { x: 11.5, y: -4, z: 230, w: 13, rx: 2, ry: -14, rz: 3 },
  },
  {
    id: "fraud-features",
    name: { en: "Fraud model, feature weights", ar: "نموذج الاحتيال، أهمية السمات" },
    kind: { en: "Machine learning", ar: "تعلّم الآلة" },
    image: "fraud-features.webp",
    ratio: 3.6,
    to: "/work/fraud-detection",
    echo: true,
    desk: { x: -14, y: -40, z: -620, w: 26, rx: 8, ry: 8, rz: -1 },
  },
];

/*
 * The portrait. Each folder in public/hero holds one version: portrait.webp,
 * portrait-sm.webp (760 px wide), light-left.webp and light-right.webp (the edge
 * light that follows the mouse), and, if there is a second pose for the entrance
 * to start from, portrait-front.webp. To switch, change VERSION.
 */
const VERSIONS = { smile: { front: false }, turtleneck: { front: true } };
const VERSION = "smile";

const file = (name) => `/hero/${VERSION}/${name}.webp`;
export const PORTRAIT = {
  src: file("portrait"),
  small: file("portrait-sm"),
  front: file(VERSIONS[VERSION].front ? "portrait-front" : "portrait-sm"),
  lightLeft: file("light-left"),
  lightRight: file("light-right"),
  srcSet: `${file("portrait-sm")} 760w, ${file("portrait")} 1432w`,
  sizes: "(max-width: 1023px) 58svh, 90svh",
};

/* What the loader waits for: the portrait and the largest screens. */
export const HERO_CRITICAL = [
  PORTRAIT,
  ...new Set([PORTRAIT.small, PORTRAIT.front, ...HERO_SCREENS.filter((s) => s.key).map((s) => `/hero/screens/${s.image}`)]),
].map((x) => (x.src ? x : { src: x }));
