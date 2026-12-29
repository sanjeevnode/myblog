export type Topic = {
  slug: string;
  name: string;
  color: string; // always readable with black text
  blurb: string;
  words: RegExp;
};

const words = (list: string) => new RegExp(`\\b(?:${list})\\b`, "g");

/** Order is the order in the menus. */
export const TOPICS: Topic[] = [
  {
    slug: "safety",
    name: "Safety and privacy",
    color: "#FF7A52",
    blurb: "Keep your accounts, your phone and your data yours.",
    words: words(
      "security|privacy|private|safety|safely|safe|secure|passwords?|passkeys?|two factor|phishing|scams?|fraud|malware|ransomware|antivirus|vpn|encryption|data protection|breach(?:es)?|hack(?:ed|ers?)?|deepfakes?"
    ),
  },
  {
    slug: "gadgets",
    name: "Phones and gadgets",
    color: "#6DB3FF",
    blurb: "Pick the right device, and get more out of the one you have.",
    words: words(
      "smartphones?|phones?|mobile|android|iphone|laptops?|computers?|tablets?|hardware|batter(?:y|ies)|chargers?|charging|smart ?home|voice assistants?|smart speakers?|wearables?|smartwatch(?:es)?|headphones|earbuds|monitors?|keyboards?|webcams?|routers?|home wifi|cameras?|photography|gadgets?|consoles?|smart tvs?|e readers?"
    ),
  },
  {
    slug: "money",
    name: "Money and payments",
    color: "#43CF8B",
    blurb: "What happens when you tap, pay, save or shop online.",
    words: words(
      "money|payments?|finance|fintech|banking|banks?|upi|nfc|credit|credit card|debit|wallets|shopping|refunds?|budget(?:ing|s)?|expenses?|invest(?:ing|ment|ments)|crypto(?:currency)?|blockchain|gst|invoices?|subscriptions?|atms?"
    ),
  },
  {
    slug: "ai",
    name: "AI",
    color: "#B79CFF",
    blurb: "What it can do, what it gets wrong, and how to use it well.",
    words: words(
      "ai|artificial intelligence|machine learning|chatbots?|chatgpt|gemini|llms?|prompts?|prompting|neural networks?|automated"
    ),
  },
  {
    slug: "work",
    name: "Work and study",
    color: "#FFCE33",
    blurb: "Spreadsheets, email, code and calmer working days.",
    words: words(
      "productivity|careers?|jobs?|resumes?|interviews?|linkedin|freelanc(?:e|ing)|remote work|video calls?|meetings?|email|inbox|calendars?|time management|organi[sz]ation|notes?|note taking|spreadsheets?|excel|google sheets|dashboards?|presentations?|coding|programming|code|css|html|javascript|python|git|web development|webdesign|prototyp(?:e|es|ing)|business|smallbusiness|small business|whatsapp|students?|study|focus|workflow"
    ),
  },
  {
    slug: "how",
    name: "How it works",
    color: "#FF9BC8",
    blurb: "The machinery and the history behind everyday things.",
    words: words(
      "history|origins?|roots|invention|internet|networking|networks?|web performance|websites?|browsing|browsers?|computing|cpu|barcodes?|science|innovation|satellites?|gps|bluetooth|5g|servers?|data cent(?:er|re)s?|dns|data analysis"
    ),
  },
];

const FALLBACK = TOPICS.find((t) => t.slug === "how")!;

// When two topics match equally often, the earlier one here wins.
const TIE_ORDER = ["ai", "money", "how", "safety", "gadgets", "work"];

export function topicBySlug(slug: string): Topic | undefined {
  return TOPICS.find((t) => t.slug === slug);
}

/** Works a post's topic out from its tags and title. A tag that names a topic always wins. */
export function topicOf({ title, tags }: { title: string; tags: string[] }): Topic {
  const lowerTags = tags.map((t) => t.trim().toLowerCase());
  const named = TOPICS.find((t) => lowerTags.includes(t.slug) || lowerTags.includes(t.name.toLowerCase()));
  if (named) return named;

  const text = [...lowerTags, title.toLowerCase()].join(" | ").replaceAll("-", " ");
  let best = FALLBACK;
  let bestScore = 0;
  for (const slug of TIE_ORDER) {
    const topic = topicBySlug(slug)!;
    const score = text.match(topic.words)?.length ?? 0;
    if (score > bestScore) [best, bestScore] = [topic, score];
  }
  return best;
}

/** Colours everything inside an element: `bg-topic` and the covers read this variable. */
export function topicStyle(topic: Topic) {
  return { "--topic": topic.color } as React.CSSProperties;
}
