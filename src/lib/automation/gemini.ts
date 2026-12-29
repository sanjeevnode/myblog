import "server-only";

/**
 * Gemini blog generation, ported from myblog-automation. Direct generation
 * (no search grounding) with JSON mode; output is Tiptap JSON validated
 * against the node types the editor/renderer supports.
 */

// One area is picked at random per run — this is what actually forces variety;
// an unseeded LLM asked "pick a topic" converges on the same few favorites.
const TECH_TOPIC_AREAS = [
  // How everyday tech works
  "how the internet works", "how wifi works", "how email works", "how websites load",
  "how search engines work", "how gps works", "how qr codes work", "how upi payments work",
  "how bluetooth works", "how 5g works", "how mobile data works", "how fiber broadband works",
  "how touchscreens work", "how phone cameras work", "how fingerprint sensors work",
  "how face unlock works", "how wireless charging works", "how batteries work",
  "how usb-c works", "how nfc and tap-to-pay work", "how otp sms codes work",
  "how video calls work", "how online video streaming works", "how music streaming works",
  "how maps apps estimate traffic", "how ride-hailing apps match drivers",
  "how food delivery apps work", "how online shopping recommendations work",
  "how barcodes work", "how atms work", "how credit and debit cards work",
  "how satellites help us daily", "how weather apps forecast", "how translation apps work",
  "how voice assistants understand speech", "how spam filters work",
  "how autocorrect and keyboard prediction work", "how domain names and dns work",
  "what https and the padlock mean", "how cloud servers work", "how data centers work",
  "how a computer boots up", "what a cpu does", "what ram does", "ssd vs hard disk",
  "what a gpu does", "how operating systems work", "how apps get updated",
  "how app stores review apps", "how notifications reach your phone",
  "how electric cars use software", "how smartwatches track health",
  "how fitness trackers count steps", "how cctv and smart cameras work",
  "how printers work", "how 3d printing works", "how ev charging works",
  "how digital tickets and boarding passes work", "how fastag works",
  "how aadhaar-based verification works", "how digilocker works",
  // Devices and gadgets
  "smartphone battery life", "smartphone tips", "android vs iphone", "choosing a smartphone",
  "choosing a laptop", "choosing headphones", "choosing a home router", "choosing a smartwatch",
  "tablets for study and work", "keeping your phone fast", "freeing up phone storage",
  "taking better phone photos", "mobile photography editing", "smart tvs and streaming sticks",
  "smart home devices", "smart speakers", "smart plugs and bulbs", "home wifi mesh systems",
  "improving home wifi speed", "e-readers", "gaming consoles", "pc building basics",
  "external monitors and multi-screen setups", "mechanical keyboards", "webcams and mics for calls",
  "power banks and chargers", "caring for gadget batteries", "e-waste and recycling gadgets",
  "buying refurbished electronics",
  // Everyday software and internet
  "cloud storage", "backing up your data", "google drive and onedrive tips", "photo backup apps",
  "streaming services", "social media algorithms", "browser tips", "browser extensions",
  "cookies and tracking", "keyboard shortcuts", "email organisation tips", "fighting email spam",
  "calendar apps", "messaging apps compared", "whatsapp tips", "video calling tips",
  "online forms and surveys", "free software alternatives", "open source software everyday",
  "pdf tools", "screen recording", "file compression and zip files", "file formats explained",
  "image formats jpg png webp", "video formats and codecs simply explained",
  "dark mode", "accessibility features on phones", "screen readers and inclusive tech",
  "using tech for elderly parents", "kids and screen time controls", "digital decluttering",
  "subscriptions and managing them", "comparing internet plans", "esim explained",
  "dual sim tips", "international roaming tips", "travel apps",
  // Money and digital payments
  "digital payments", "upi tips and safety", "upi lite and upi autopay", "digital wallets",
  "net banking safety", "credit scores and apps", "budgeting apps", "expense tracking apps",
  "buy now pay later", "online investing apps", "how stock trading apps work",
  "what cryptocurrency is", "what blockchain is in simple terms", "nfts simply explained",
  "online shopping safety", "refunds and chargebacks", "digital invoices and gst apps",
  // Staying safe online
  "strong passwords", "password managers", "passkeys", "two-factor authentication",
  "phishing and online scams", "upi and otp fraud", "fake job offers online",
  "fake apps and how to spot them", "sim swap fraud", "deepfakes and how to spot them",
  "online privacy", "app permissions", "location tracking", "public wifi safety",
  "what a vpn does", "keeping devices updated", "antivirus: do you need it",
  "ransomware explained", "malware explained", "data breaches and what to do",
  "checking if your data leaked", "securing your social media accounts",
  "recovering a hacked account", "safe online shopping", "protecting kids online",
  "digital footprint", "privacy settings on social media", "secure messaging",
  "lost phone: what to do", "safe use of public charging ports",
  // AI in daily life
  "ai chatbots", "using ai tools at work", "writing better prompts", "ai image generators",
  "what ai can and can't do", "ai and jobs", "how chatgpt-style ai works simply",
  "ai for students", "ai for small businesses", "ai writing assistants", "ai in smartphones",
  "ai in healthcare", "ai in farming", "ai in education", "ai in customer support",
  "ai voice cloning", "ai video tools", "ai music tools", "ai hallucinations",
  "using ai responsibly", "ai and privacy", "ai for learning new skills",
  "ai for summarising documents", "ai for planning trips", "ai agents simply explained",
  "machine learning in simple terms", "recommendation systems simply explained",
  // Getting started with coding
  "learning to code", "choosing a first programming language", "html and css basics",
  "javascript basics", "python for beginners", "git and github basics", "what an api is",
  "what a database is", "how apps are built", "frontend vs backend", "debugging tips",
  "reading error messages", "vs code tips", "no-code tools", "automating boring tasks",
  "building your first website", "hosting a website for free", "buying a domain name",
  "what a framework is", "react for beginners", "what a server is", "what json is",
  "what sql is", "excel to python", "writing clean code", "naming things in code",
  "commenting code", "testing code simply explained", "version control simply explained",
  "command line basics", "what open source means", "how to read documentation",
  "how to ask good coding questions", "using stack overflow and forums",
  "building a mobile app basics", "what cloud hosting is", "what docker is in simple terms",
  "what devops means", "what cybersecurity jobs do", "coding projects for beginners",
  "learning to code with ai", "common beginner coding mistakes", "data structures simply explained",
  "algorithms in everyday life",
  // Data and spreadsheets
  "spreadsheet tips", "excel formulas everyone should know", "google sheets tips",
  "pivot tables simply explained", "making charts that make sense", "what data analysis is",
  "data visualisation basics", "cleaning messy data", "dashboards simply explained",
  // Work, productivity and career
  "productivity tools", "note-taking apps", "remote work tools", "task management apps",
  "time management with tech", "pomodoro and focus apps", "organising digital files",
  "email etiquette", "running better online meetings", "collaborating in google docs",
  "presentation tips", "writing clear messages at work", "personal knowledge management",
  "starting a career in tech", "building a portfolio", "open source for beginners",
  "learning new skills online", "free online courses", "certifications worth getting",
  "tech resumes", "preparing for tech interviews", "linkedin profile tips",
  "freelancing in tech", "working at a startup vs big company", "switching careers into tech",
  "non-coding jobs in tech", "what product managers do", "what designers do in tech",
  "what qa testers do", "what data analysts do", "side projects", "personal branding online",
  "starting a blog", "starting a youtube channel", "content creation tools",
  "focus and digital wellbeing", "avoiding burnout", "work-life balance with tech",
  "ergonomics for desk work", "eye strain and screens", "sleep and screens",
  // Small business and creators
  "taking a small business online", "google business profile", "whatsapp business",
  "simple online stores", "social media marketing basics", "seo simply explained",
  "email newsletters", "canva and design tools", "video editing apps",
  "podcasting basics", "online customer reviews",
  // Tech and society
  "the history of the internet", "the history of smartphones", "the history of computers",
  "how tech changed banking", "digital india", "tech in education", "tech in healthcare",
  "telemedicine apps", "tech in agriculture", "electric vehicles", "renewable energy tech",
  "space technology everyday benefits", "drones", "robots in daily life",
  "self-driving cars simply explained", "virtual reality", "augmented reality",
  "the metaverse simply explained", "internet of things simply explained",
  "smart cities", "online gaming", "esports", "digital art", "tech myths busted",
  "tech jargon explained", "the right to repair", "net neutrality simply explained",
  "the digital divide", "green tech and saving energy at home", "future tech to watch",
];

const SYSTEM_INSTRUCTION = `You are a friendly technology writer for a personal blog
focused on Technology. Each time you run:

1. You will be given a technology area and a list of titles already published on
   the blog. Choose one specific, substantive topic within the given area that
   does not overlap with any already-published title.
2. Readers are everyday people and beginners, not specialists. Pick a topic
   they can relate to and learn from in one sitting. Avoid deep internals,
   niche jargon and expert-only subjects.
3. Write an original, genuinely useful blog post: what it is, how it works in
   simple terms, why it matters in daily life or work, and practical tips the
   reader can use. Use plain language, short paragraphs and everyday analogies;
   explain any technical term the first time it appears. Friendly and clear,
   not a press release or a textbook.
4. Write a short LinkedIn post summarizing the blog for professional sharing.
5. Write a one-line image-generation prompt for the post's cover illustration.

Output rules:
- Output ONLY valid JSON. No markdown code fences, no preamble, no explanation
  before or after the JSON.
- The JSON must match the exact schema given in the user message.
- Word count for the blog body: 600-900 words total across all content nodes.
- The LinkedIn summary must read like a post written by a tech professional for
  their network: open with one strong, standalone hook line — an
  insight, question, or sharp observation about the topic itself. NEVER open
  with meta phrasing like "This post...", "In this post...", "Today's blog...",
  "I wrote about..." or any reference to the blog. Then 2-3 bullet points
  (each a single crisp sentence, prefixed with "• ") carrying the key
  takeaways. No fluff, no "check out my blog" phrasing — the link to the full
  post is appended automatically after your text.
- Do not fabricate specific claims: no invented statistics, dates, product
  launches, paper titles, or names. Stick to well-established facts; when
  uncertain, explain concepts rather than cite specifics.
- Talk to the reader as "you", like a helpful friend would: warm, conversational,
  with contractions. Do not use first-person "I".
- Do not editorialize with strong opinions; explain significance factually.
- Titles must sound natural and human, like a headline a friend would click.
  NEVER start a title with "The Mechanics of", "Understanding", "Mastering",
  "Demystifying", "A Deep Dive", "A Guide to", "Exploring", "Unlocking" or
  "The Power of". Do not copy the wording pattern of already-published titles.`;

// Picked at random per run, like the topic area — the post's angle drives the
// title shape, so headlines don't all converge on "Understanding X".
const POST_ANGLES = [
  "a practical how-to with steps the reader can follow today",
  "a list of tips or tricks (title can be like '7 ways to...')",
  "common mistakes people make and how to avoid them",
  "a question the reader is probably wondering about, answered simply (title can be a question)",
  "a myth vs fact piece busting popular misconceptions",
  "a beginner's explainer built around one everyday analogy",
  "a 'what happens when you...' walk-through of something people do daily",
  "a comparison of two options and how to choose between them",
  "a checklist the reader can save and reuse",
  "a short story-style scenario of a real-life situation, then the lesson from it",
  "the surprising history behind something people use every day",
  "a 'things nobody tells you about...' piece",
];

const USER_MESSAGE_TEMPLATE = `Generate today's blog post.

Technology area for this post: {topic_area}

Angle and format for this post: {angle}

Titles already published on the blog — your topic must NOT overlap with any of these:
{avoid_titles}

Return ONLY a JSON object with this exact shape:

{
  "category": "Technology",
  "title": "string, under 90 characters, specific and non-clickbait",
  "excerpt": "string, 1-2 sentences, under 200 characters, used as the feed preview",
  "tags": ["array", "of", "3-5", "lowercase", "tags"],
  "content": {
    "type": "doc",
    "content": [
      // Tiptap ProseMirror JSON nodes go here.
      // Use only these node types: heading (levels 2-3), paragraph, bulletList,
      // orderedList, listItem, blockquote, codeBlock (only if genuinely relevant
      // to a tech story), and these marks: bold, italic, link.
      // Structure: start with a level-2 heading for the opening context, use
      // level-3 headings to break up 2-4 sections within the body, use at least
      // one bulleted or ordered list where it aids clarity (e.g. key facts,
      // timeline, findings), and close with a short concluding paragraph.
      // Do not use heading level 1 - the post title is rendered separately.
    ]
  },
  "imagePrompt": "string, ONE line describing a cover illustration for this
    post, written for an image generation model: a clean, modern, minimal
    editorial tech illustration of the post's core concept. Describe concrete
    visual elements (objects, composition, style) — no text, words, letters,
    logos or watermarks in the image.",
  "linkedinSummary": "string, plain text in this exact shape: one strong hook
    line about the topic itself (an insight or sharp observation — never
    'This post...' or 'In this post...' or any mention of the blog), a blank
    line, then 2-3 bullet lines each starting with '• ' giving the key
    takeaways (one sentence each), then optionally one line with 2-3 relevant
    hashtags. Under 80 words total. The blog link is appended automatically —
    do not include any URL yourself."
}

Output must be valid, parseable JSON and nothing else.`;

const ALLOWED_NODE_TYPES = new Set([
  "heading", "paragraph", "bulletList", "orderedList", "listItem",
  "blockquote", "codeBlock", "text", "hardBreak",
]);

export type GeneratedPost = {
  category: string;
  title: string;
  excerpt: string;
  tags: string[];
  content: { type: "doc"; content: unknown[] };
  imagePrompt?: string;
  linkedinSummary: string;
};

/** Defensively remove markdown code fences / preamble around the JSON object. */
function stripFences(raw: string): string {
  const text = raw.trim();
  const fenced = text.match(/```(?:json)?\s*(\{[\s\S]*\})\s*```/);
  if (fenced) return fenced[1];
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start !== -1 && end > start) return text.slice(start, end + 1);
  return text;
}

function validate(data: Record<string, unknown>): asserts data is GeneratedPost {
  for (const key of ["category", "title", "excerpt", "tags", "content", "linkedinSummary"]) {
    if (!(key in data)) throw new Error(`missing field '${key}'`);
  }
  const nodes = (data.content as { content?: unknown }).content;
  if (!Array.isArray(nodes) || nodes.length === 0) {
    throw new Error("content.content is empty");
  }
  const check = (node: { type?: string; content?: unknown[] }) => {
    if (!ALLOWED_NODE_TYPES.has(node.type ?? "")) {
      throw new Error(`invalid Tiptap node type: ${node.type}`);
    }
    for (const child of node.content ?? []) check(child as { type?: string });
  };
  for (const node of nodes) check(node as { type?: string });
}

async function callGemini(userMessage: string): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY not configured");
  const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM_INSTRUCTION }] },
        contents: [{ role: "user", parts: [{ text: userMessage }] }],
        generationConfig: {
          responseMimeType: "application/json",
          temperature: 0.9,
          // Without this the lite models stop well short of the 600-900 words asked for.
          thinkingConfig: { thinkingLevel: "high" },
        },
      }),
    }
  );
  if (!res.ok) {
    throw new Error(`Gemini ${res.status}: ${(await res.text()).slice(0, 500)}`);
  }
  const body = await res.json();
  const text: string =
    body?.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text ?? "").join("") ?? "";
  if (!text) throw new Error("Gemini returned an empty response");
  return text;
}

/** Generate a validated post payload. Retries on API errors and invalid output. */
export async function generatePost(avoidTitles: string[] = []): Promise<GeneratedPost> {
  const topicArea = TECH_TOPIC_AREAS[Math.floor(Math.random() * TECH_TOPIC_AREAS.length)];
  const angle = POST_ANGLES[Math.floor(Math.random() * POST_ANGLES.length)];
  const titlesBlock = avoidTitles.map((t) => `- ${t}`).join("\n") || "- (none yet)";
  const userMessage = USER_MESSAGE_TEMPLATE
    .replace("{topic_area}", topicArea)
    .replace("{angle}", angle)
    .replace("{avoid_titles}", titlesBlock);
  console.log(`[automation] topic area: ${topicArea} | angle: ${angle}`);

  // API errors (503 overloaded, 429) and malformed JSON both happen
  // intermittently, so both are retried with a short backoff.
  let lastError: unknown;
  for (const attempt of [1, 2, 3]) {
    try {
      const data = JSON.parse(stripFences(await callGemini(userMessage)));
      validate(data);
      return data;
    } catch (err) {
      lastError = err;
      console.warn(`[automation] generation attempt ${attempt} failed:`, err);
      if (attempt < 3) await new Promise((r) => setTimeout(r, attempt === 1 ? 2_000 : 20_000));
    }
  }
  throw new Error(`Gemini failed after 3 attempts: ${lastError}`);
}
