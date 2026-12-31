/*
 * The project cards that circle the portrait. A project appears once here, with
 * its name and where its cards lead; HERO_RING says which screen hangs where.
 *
 *   to   a page on this site, or `href` for a live site or repository
 */
export const HERO_PROJECTS = {
  volingo: {
    name: { en: "VoLingo", ar: "VoLingo" },
    kind: { en: "Live voice translation", ar: "ترجمة صوتية فورية" },
    to: "/work/volingo",
  },
  sql: {
    name: { en: "Text-to-SQL", ar: "تحويل الأسئلة إلى SQL" },
    kind: { en: "LLM systems", ar: "أنظمة النماذج اللغوية" },
    to: "/work/text-to-sql-platform",
  },
  "second-read": {
    name: { en: "Second Read", ar: "Second Read" },
    kind: { en: "Misinformation detection", ar: "كشف الأخبار المضللة" },
    to: "/work/misinformation",
  },
  fraud: {
    name: { en: "Fraud Detection", ar: "كشف الاحتيال" },
    kind: { en: "Machine learning", ar: "تعلّم الآلة" },
    to: "/work/fraud-detection",
  },
  examly: {
    name: { en: "Examly", ar: "Examly" },
    kind: { en: "AI oral exams", ar: "امتحانات شفهية بالذكاء الاصطناعي" },
    href: "https://examly.site/",
  },
  nerve: {
    name: { en: "NERVE", ar: "NERVE" },
    kind: { en: "Online fashion store", ar: "متجر أزياء إلكتروني" },
    href: "https://www.nerveey.shop/",
  },
};

/*
 * The two rows of the ring, each spaced evenly around the circle; the lower row
 * sits half a step round from the upper one. An entry is [project, picture], the
 * picture being a .webp file in public/hero/screens.
 *
 * Every picture is a real capture of the project. Their dark backgrounds are
 * see-through, and the two light sites (Second Read, Fraud Detection) are shown
 * in dark colours, so the face stays visible behind the glass.
 */
export const HERO_RING = [
  [
    ["volingo", "volingo-home"],
    ["examly", "examly-home"],
    ["fraud", "fraud-threshold"],
    ["volingo", "volingo-video"],
    ["nerve", "nerve-collections"],
    ["second-read", "second-read-home"],
    ["sql", "sql-customers"],
  ],
  [
    ["fraud", "fraud-score"],
    ["nerve", "nerve-archive"],
    ["sql", "sql-overdue"],
    ["fraud", "fraud-features"],
    ["volingo", "volingo-call"],
    ["examly", "examly-features"],
    ["second-read", "second-read-verdict"],
  ],
];

/*
 * The two faces in the middle, one over the other on the same canvas size
 * (1432 x 1790), so that the eyes, mouth and collar of both are in the same place.
 *
 * ROBOT is what the page shows. shape.webp says which way each part of it faces
 * and how near it is, for the light that moves over it (src/lib/androidLight.js).
 * PHOTO is under it. Each folder in public/hero holds one version of the photo;
 * to switch, change VERSION. Files ending in -sm are 760 px wide.
 */
const pair = (path) => ({
  src: `${path}.webp`,
  small: `${path}-sm.webp`,
  srcSet: `${path}-sm.webp 760w, ${path}.webp 1432w`,
  sizes: "(max-width: 1023px) 58svh, 90svh",
});
const VERSION = "smile";
export const ROBOT = { ...pair("/hero/android/robot"), shape: "/hero/android/shape.webp" };
export const PHOTO = pair(`/hero/${VERSION}/portrait`);

const suited = (picture) => (typeof window !== "undefined" && window.matchMedia("(max-width: 1023px)").matches ? picture.small : picture.src);
/** The file of each that suits this screen, for the canvases. */
export const robotFile = () => suited(ROBOT);
export const photoFile = () => suited(PHOTO);

/* What the loader waits for, besides robotFile(): the android's shape and the cards
   nearest the front. */
export const HERO_CRITICAL = [
  ROBOT.shape,
  ...HERO_RING.flatMap((row) => row.slice(0, 2)).map(([, image]) => `/hero/screens/${image}.webp`),
].map((src) => ({ src }));
