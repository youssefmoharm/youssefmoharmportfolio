/*
 * Where the showreel is loaded from. Vercel's bot check sometimes answers a
 * request for the video with a puzzle page (403), which a video player can't
 * solve. So the video comes from jsDelivr, which serves this public repository,
 * and the site's own copy is the second choice.
 *
 * To change the videos: commit the new files, put that commit's id in COMMIT and
 * update the checksums. A test compares them with the files in public/reel.
 */
const COMMIT = "05d26ec855a11d89fd8ff0ddd85a3a9092c3bf8e";

export const REEL_SHA256 = {
  720: "ddaa7624897f5d9b88076e2566b5d7e0c68d26ce66bdb019c90a2b96ac06c540",
  1080: "95b7cd81629bd43935307aa252fa10927ed140a780df31315bb858f891ca7e45",
};

/** Addresses of one size, best first. */
export const reelSources = (size) => [
  `https://cdn.jsdelivr.net/gh/youssefmoharm/youssefmoharmportfolio@${COMMIT}/public/reel/reel-${size}.mp4`,
  `/reel/reel-${size}.mp4?v=${COMMIT.slice(0, 7)}`,
];
