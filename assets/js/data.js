/* ==========================================================================
   EDIT ME — everything the site shows comes from this one file.
   --------------------------------------------------------------------------
   • To add a page: copy one object in `platforms` and change the fields.
   • To launch Pinterest / Snapchat: set `status: "live"` and fill `url`.
   • `stat` is optional. Only add a follower number you have checked on the
     live page, and put the day you checked it in `statCheckedOn`
     (e.g. "18 Dec 2026"). Leave both as null to hide the number.
   ========================================================================== */

export const profile = {
  name: "Aayushi Karamchandani",
  shortName: "Aayu",
  // Big hero line. Each array item is its own animated line.
  headline: ["Memes,", "moments", "& masala."],
  intro:
    "I turn office chaos into memes, everyday life into reels, and every Indore food stop into a vlog. Pull up a chair, the coffee break is on me.",
  // Optional extras. Leave "" to hide them.
  email: "", // e.g. "collabs@yourmail.com" — shown on the collab section
  linkedin: "https://www.linkedin.com/in/aayushi-karamchandani",
  professionalPortfolio: "", // link to her AI engineer portfolio when it's live
};

/**
 * shape: which 3D object orbits for this page in the hero universe
 *   ring | play | orb | knot | gem
 */
export const platforms = [
  {
    id: "coffeebreak",
    platform: "instagram",
    label: "Instagram",
    name: "Coffee Break with Aayu",
    handle: "@coffeebreak_withaayu",
    url: "https://www.instagram.com/coffeebreak_withaayu/",
    blurb:
      "Corporate & IT memes for everyone who has survived a 9 AM stand-up, a 'quick call' and a Friday deploy.",
    tags: ["Reels", "Office humour", "IT life"],
    colors: ["#ff5fa2", "#ffb37a"],
    shape: "ring",
    status: "live",
    stat: null,
    statLabel: "followers",
    statCheckedOn: null,
  },
  {
    id: "aayuthings",
    platform: "instagram",
    label: "Instagram",
    name: "Just Aayu Things",
    handle: "@just.aayuthings",
    url: "https://www.instagram.com/just.aayuthings/",
    blurb:
      "Lifestyle reels: outfits, little rituals, weekend plans and the tiny moments that make a day feel like mine.",
    tags: ["Reels", "Lifestyle", "Everyday"],
    colors: ["#b18cff", "#ff7ac6"],
    shape: "gem",
    status: "live",
    stat: null,
    statLabel: "followers",
    statCheckedOn: null,
  },
  {
    id: "aayuworld",
    platform: "youtube",
    label: "YouTube",
    name: "aayu_world",
    handle: "@aayu_world2901",
    url: "https://www.youtube.com/@aayu_world2901",
    blurb:
      "Life vlogs, unfiltered. Day-in-the-life stories and a running tour of the best food Indore has to offer.",
    tags: ["Vlogs", "Indore food", "Life"],
    colors: ["#ff4d5e", "#ffb37a"],
    shape: "play",
    status: "live",
    stat: null,
    statLabel: "subscribers",
    statCheckedOn: null,
  },
  {
    id: "facebook",
    platform: "facebook",
    label: "Facebook",
    name: "Aayushi on Facebook",
    handle: "Facebook",
    url: "https://www.facebook.com/share/1CqytATgAF/",
    blurb:
      "The family-friendly feed: the best reels and vlogs, shared where everyone (yes, even the relatives) can find them.",
    tags: ["Reels", "Videos", "Community"],
    colors: ["#5b8cff", "#7ee8ff"],
    shape: "orb",
    status: "live",
    stat: null,
    statLabel: "followers",
    statCheckedOn: null,
  },
  {
    id: "pinterest",
    platform: "pinterest",
    label: "Pinterest",
    name: "Aayu's Boards",
    handle: "Coming soon",
    url: "",
    blurb: "Mood boards for outfits, desk setups, travel and food spots. Pinning soon.",
    tags: ["Boards", "Aesthetics"],
    colors: ["#ff3d6e", "#ffc1d6"],
    shape: "knot",
    status: "soon",
    stat: null,
    statLabel: "",
    statCheckedOn: null,
  },
  {
    id: "snapchat",
    platform: "snapchat",
    label: "Snapchat",
    name: "Aayu on Snap",
    handle: "Coming soon",
    url: "",
    blurb: "Behind-the-scenes snaps and stories, straight from the camera roll. Opening soon.",
    tags: ["Stories", "BTS"],
    colors: ["#ffe45c", "#fff6b0"],
    shape: "gem",
    status: "soon",
    stat: null,
    statLabel: "",
    statCheckedOn: null,
  },
];

// The "What I make" flip cards.
export const pillars = [
  {
    title: "Corporate & IT memes",
    front: "Stand-ups, sprints & sarcasm",
    back: "Relatable office humour for everyone who lives on Teams, Jira and coffee.",
    color: "#ff5fa2",
  },
  {
    title: "Lifestyle reels",
    front: "Little moments, big mood",
    back: "Outfits, routines and weekend plans, cut into short, feel-good reels.",
    color: "#b18cff",
  },
  {
    title: "Life vlogs",
    front: "A day in my world",
    back: "Long-form stories from everyday life, told the way it actually happens.",
    color: "#ffb37a",
  },
  {
    title: "Indore food diaries",
    front: "Poha, jalebi, repeat",
    back: "Street food stops and hidden gems from the food capital of the heart.",
    color: "#5ee6ff",
  },
];

// Words that scroll across the marquee strips.
export const marqueeWords = [
  "Office memes",
  "Lifestyle reels",
  "Life vlogs",
  "Indore food",
  "Coffee breaks",
  "Good vibes",
];
