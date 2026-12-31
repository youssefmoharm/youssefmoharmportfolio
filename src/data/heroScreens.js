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
 * in dark colours. Second Read is shown before it has judged an article, because a
 * "likely fake" stamp beside the portrait reads as a label on the person.
 */
export const HERO_RING = [
  [
    ["volingo", "volingo-home"],
    ["examly", "examly-home"],
    ["fraud", "fraud-threshold"],
    ["volingo", "volingo-video"],
    ["nerve", "nerve-collections"],
    ["second-read", "second-read-top"],
    ["sql", "sql-customers"],
  ],
  [
    ["fraud", "fraud-score"],
    ["nerve", "nerve-archive"],
    ["sql", "sql-overdue"],
    ["fraud", "fraud-features"],
    ["volingo", "volingo-call"],
    ["examly", "examly-features"],
    ["second-read", "second-read-how"],
  ],
];

/*
 * The portrait. Each folder in public/hero holds one version: portrait.webp,
 * portrait-sm.webp (760 px wide), light-left.webp and light-right.webp (the edge
 * light that follows the mouse), and, if there is a second pose for the entrance
 * to start from, portrait-front.webp. To switch, change VERSION. robot.webp is
 * what the entrance opens on and the mouse uncovers: the same person as an
 * android, in the same place and pose, on the same canvas size (1432 x 1790).
 * Phones and tablets get robot-sm.webp (760 px wide).
 */
const VERSIONS = { curls: { front: true }, smile: { front: true }, turtleneck: { front: true } };
const VERSION = "curls";

const file = (name) => `/hero/${VERSION}/${name}.webp`;
export const PORTRAIT = {
  src: file("portrait"),
  small: file("portrait-sm"),
  front: file(VERSIONS[VERSION].front ? "portrait-front" : "portrait-sm"),
  robot: "/hero/robot.webp",
  robotSmall: "/hero/robot-sm.webp",
  lightLeft: file("light-left"),
  lightRight: file("light-right"),
  srcSet: `${file("portrait-sm")} 760w, ${file("portrait")} 1432w`,
  sizes: "(max-width: 1023px) 58svh, 90svh",
};

/** The robot picture that suits this screen. */
export const robotFile = () =>
  typeof window !== "undefined" && window.matchMedia("(max-width: 1023px)").matches ? PORTRAIT.robotSmall : PORTRAIT.robot;

/* What the loader waits for: the portrait and the cards nearest the front. */
export const HERO_CRITICAL = [
  PORTRAIT,
  ...new Set([PORTRAIT.small, PORTRAIT.front, ...HERO_RING.flatMap((row) => row.slice(0, 2)).map(([, image]) => `/hero/screens/${image}.webp`)]),
].map((x) => (x.src ? x : { src: x }));
