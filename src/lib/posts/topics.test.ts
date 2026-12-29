import assert from "node:assert/strict";
import { test } from "node:test";
import { topicOf } from "./topics.ts";
import { firstParagraph, pageOf, postSections, readMinutes } from "./types.ts";

// The 40 newest published posts on 29 Dec 2026, with the topic a reader would expect.
const REAL_POSTS: [topic: string, title: string, tags: string[]][] = [
  ["ai", "Why AI Sometimes Makes Things Up", ["artificial intelligence", "tech literacy", "data", "learning"]],
  ["safety", "A Home Security Camera Setup Checklist", ["smarthome", "security", "privacy", "technology"]],
  ["work", "8 Small Adjustments to Make Your Calendar Actually Work for You", ["productivity", "time-management", "software", "daily-habits"]],
  ["work", "Finding Your First Tech Role Without a Traditional Computer Science Degree", ["career", "tech-jobs", "skills", "productivity"]],
  ["gadgets", "Getting Better Results from Voice Assistants", ["voice assistants", "smart home", "technology tips", "artificial intelligence"]],
  ["safety", "Keeping Your Location Private: Common Habits That Give You Away", ["privacy", "smartphones", "security", "location"]],
  ["how", "The Unexpected Origins of Drag-and-Drop Design", ["design", "history", "ux", "technology"]],
  ["gadgets", "Choosing Between Core Count and Clock Speed", ["hardware", "computers", "cpus", "techbasics"]],
  ["money", "When the Register Doesn't Know Your Card is Coming", ["digital payments", "nfc", "technology basics", "finance"]],
  ["gadgets", "Finding a Laptop That Actually Fits Your Daily Life", ["laptops", "hardware", "productivity", "techbuying"]],
  ["work", "Do You Actually Need a Dashboard for Your Personal Projects?", ["productivity", "software", "data", "organization"]],
  ["ai", "Why Automated Support Chats Often Feel Like Talking to a Wall", ["artificial intelligence", "customer service", "tech etiquette", "automation"]],
  ["safety", "Shopping Online Safely: What Really Keeps Your Data Secure", ["security", "shopping", "privacy", "internet"]],
  ["work", "Sorting Through the Myths of Personal Knowledge Management", ["productivity", "organization", "learning", "tools"]],
  ["how", "Why Can Your Favorite Apps Talk to Each Other?", ["software", "internet", "basics", "apps"]],
  ["how", "Barcodes: Separating Fact from Common Fiction", ["technology", "retail", "barcodes", "data"]],
  ["how", "The Forgotten Roots of the Modern Professional Resume", ["career", "history", "professionalism", "biography"]],
  ["safety", "What Happens When You Remotely Wipe a Lost Phone", ["privacy", "security", "smartphones", "data-protection"]],
  ["how", "What Happens When You Click Play on a Video", ["computing", "hardware", "cpu", "technology"]],
  ["how", "When Cholera Maps Became the Blueprint for Modern Data Analysis", ["data", "history", "analysis", "science", "innovation"]],
  ["money", "Should You Save Your Credit Card Details on Websites?", ["security", "online shopping", "privacy", "payments"]],
  ["how", "The Accidental Invention That Powers Your Phone Alerts", ["history", "notifications", "mobile", "connectivity"]],
  ["gadgets", "Your Smartphone Battery Life and the Silent Energy Drain", ["smartphone", "battery", "productivity", "tips"]],
  ["how", "6 Lessons from Early Computing That Still Shape Your Daily Work", ["history", "productivity", "computing", "tech-tips"]],
  ["how", "Speed Up Your Browsing: A Quick Checklist for Sluggish Websites", ["browsing", "web performance", "internet", "productivity"]],
  ["work", "Finding Missing Data with VLOOKUP", ["productivity", "excel", "spreadsheets", "software"]],
  ["work", "Email Clutter Isn't Your Fault: Busting Inbox Myths", ["productivity", "email", "technology", "wellness"]],
  ["gadgets", "Digital Tickets: Mobile Wallets vs. Dedicated Apps", ["travel", "mobile", "convenience", "digital"]],
  ["work", "Flexbox vs. Grid: Picking the Right Tool for Web Layouts", ["webdesign", "css", "html", "programming"]],
  ["work", "Why Does Your Code Need a Version Control System?", ["coding", "workflow", "productivity", "software"]],
  ["safety", "Spotting Deceptive Apps: The Official Store vs. Sideloading", ["security", "privacy", "mobile", "safety"]],
  ["safety", "Simplify Your Digital Life with a Password Manager", ["security", "privacy", "passwords", "productivity"]],
  ["work", "Why Your Spreadsheet Rows Start at Number One", ["productivity", "spreadsheet", "history", "google sheets"]],
  ["ai", "Artificial Intelligence in the Field: Sorting Fact from Fiction", ["ai", "agriculture", "farming", "technology"]],
  ["safety", "Is Traditional Antivirus Software Still Necessary Today?", ["security", "software", "privacy", "computing"]],
  ["work", "Turn Your App Idea Into a Working Prototype", ["apps", "design", "prototyping", "productivity"]],
  ["how", "A Second in the Life of a Sent Email", ["email", "internet", "networking", "communication"]],
  ["work", "Look Better on Your Next Video Call", ["video calls", "productivity", "remote work", "tips"]],
  ["how", "Why Your Local Coffee Shop Knows Your Order Before You Walk In", ["data analysis", "technology basics", "everyday tech"]],
  ["work", "Choosing Between WhatsApp Business App and Business Platform", ["whatsapp", "business", "communication", "smallbusiness"]],
];

for (const [topic, title, tags] of REAL_POSTS) {
  test(`${topic}: ${title}`, () => assert.equal(topicOf({ title, tags }).slug, topic));
}

test("a post nothing matches goes to How it works", () => {
  assert.equal(topicOf({ title: "Untitled", tags: [] }).slug, "how");
});

test("a tag that names a topic wins over everything else", () => {
  const tags = ["security", "privacy", "passwords", "money"];
  assert.equal(topicOf({ title: "Lock your phone", tags }).slug, "money");
  assert.equal(topicOf({ title: "Lock your phone", tags: ["security", "Work and study"] }).slug, "work");
});

test("words are matched whole, so 'ai' is not found inside 'email'", () => {
  assert.equal(topicOf({ title: "Fair rain, plain email", tags: ["email"] }).slug, "work");
});

test("hyphenated tags count like the same words with spaces", () => {
  assert.equal(topicOf({ title: "Two towers", tags: ["machine-learning", "neural-networks"] }).slug, "ai");
});

const doc = (...content: object[]) => ({ type: "doc", content });
const p = (text: string) => ({ type: "paragraph", content: [{ type: "text", text }] });

test("reading time rounds, and is never below one minute", () => {
  assert.equal(readMinutes(doc()), 1);
  assert.equal(readMinutes(doc(p("word ".repeat(660)))), 3);
});

test("the first paragraph skips headings and empty paragraphs", () => {
  const h = { type: "heading", content: [{ type: "text", text: "A heading" }] };
  assert.equal(firstParagraph(doc(h, { type: "paragraph" }, p("Hello  there."), p("Second"))), "Hello there.");
  assert.equal(firstParagraph(doc(h)), "");
  assert.equal(firstParagraph(null), "");
});

test("sections follow the headings in order and count the words below each", () => {
  const h = (text: string) => ({ type: "heading", content: text ? [{ type: "text", text }] : [] });
  const nested = { type: "blockquote", content: [h("Inside"), p("four")] };
  assert.deepEqual(postSections(doc(p("one two"), h("First"), p("three"), h(""), nested, p("five six"))), [
    { text: "First", words: 3 }, // the opening before the first heading belongs to it
    { text: "", words: 0 }, // kept, so the numbers match the headings on the page
    { text: "Inside", words: 3 },
  ]);
  assert.deepEqual(postSections(doc(p("No headings"))), []);
  assert.deepEqual(postSections(null), []);
});

test("bad page numbers fall back to the first page", () => {
  const items = Array.from({ length: 30 }, (_, i) => i);
  for (const bad of [undefined, "", "abc", "0", "-2", "1.5", "Infinity"]) {
    assert.deepEqual(pageOf(items, bad), { page: 1, items: items.slice(0, 12), hasOlder: true });
  }
  assert.deepEqual(pageOf(items, "3"), { page: 3, items: items.slice(24), hasOlder: false });
  assert.deepEqual(pageOf(items, "999"), { page: 999, items: [], hasOlder: false });
});
