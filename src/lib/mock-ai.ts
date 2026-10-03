// CreatorAI engine. Each function is async so it can be swapped for a real API call later.
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export type Clip = {
  id: number;
  title: string;
  start: string;
  end: string;
  startSec: number;
  endSec: number;
  score: number;
  hook: string;
  topic: string;
  reason: string;
};

export const DEMO_VIDEO = {
  title: "The Future of Software Development",
  file: "future-of-software-development.mp4",
  duration: "20:14",
  durationSec: 1214,
};

export const TRANSCRIPT = [
  { t: "00:00", text: "Introduction to the future of software development and why this decade matters." },
  { t: "02:14", text: "AI is changing how developers work — from autocomplete to entire features." },
  { t: "04:32", text: "The biggest mistake developers make is thinking AI will do the thinking for them." },
  { t: "08:17", text: "Why learning fundamentals still matters more than ever." },
  { t: "12:41", text: "What I would tell someone starting their career today." },
  { t: "18:05", text: "The future of programming: fewer keystrokes, more judgment." },
];

export const TOPICS = ["AI", "Programming", "Career", "Software Development", "Future of Work"];

const toSec = (s: string) => { const [m = 0, x = 0] = s.split(":").map(Number); return m * 60 + x; };
const mk = (id: number, title: string, start: string, end: string, score: number, hook: string, topic: string, reason: string): Clip =>
  ({ id, title, start, end, startSec: toSec(start), endSec: toSec(end), score, hook, topic, reason });

const CLIPS: Clip[] = [
  mk(1, "AI won't replace programmers.", "04:32", "05:18", 94, "AI won't replace programmers — but programmers using AI will replace those who don't.", "AI + Career", "Strong opening statement, standalone context and high information density."),
  mk(2, "The biggest mistake beginners make", "07:12", "08:03", 91, "Most beginners quit for the same reason — and it isn't difficulty.", "Career", "Relatable pain point with a clear payoff in under 50 seconds."),
  mk(3, "Why fundamentals still matter", "08:17", "09:05", 88, "Frameworks change every year. Fundamentals don't.", "Programming", "Evergreen advice with a quotable one-liner."),
  mk(4, "How programming will change", "18:05", "18:56", 86, "In five years, writing code will be the easy part.", "Future of Work", "Bold prediction that invites comments and debate."),
  mk(5, "The future of developers", "19:02", "19:49", 83, "The best developers of 2030 will think like product owners.", "Software Development", "Strong closing insight, works as a series finale."),
];

export async function analyzeVideo(onProgress: (pct: number, stage: number) => void) {
  for (let p = 0; p <= 100; p += 2) {
    onProgress(p, Math.min(5, Math.floor(p / 17)));
    await wait(55);
  }
  return { duration: DEMO_VIDEO.duration, words: 2846, topics: 7, moments: 5, transcript: TRANSCRIPT, topicList: TOPICS };
}

export async function generateClipSuggestions() { await wait(600); return CLIPS; }

export async function applyEdits(steps: string[], onStep: (i: number) => void) {
  for (let i = 0; i < steps.length; i++) { await wait(650); onStep(i); }
}

export type Output = { platform: string; format: string; title: string; body: string; tags?: string };

export async function repurposeContent(clip: Clip): Promise<Output[]> {
  await wait(1400);
  return [
    { platform: "Instagram Reel", format: "9:16", title: `${clip.title.replace(/\.$/, "")}...`, body: "AI is changing software development faster than most people realize. But does that mean programmers are becoming obsolete? Not even close. Here's what actually changes 👇", tags: "#AI #Programming #SoftwareDevelopment #Tech" },
    { platform: "YouTube Short", format: "9:16", title: "AI Won't Replace Programmers — Here's Why", body: `${clip.hook} In this short, I break down why the developers who learn to work with AI will be the most valuable people in tech.`, tags: "#shorts #coding #ai" },
    { platform: "LinkedIn Post", format: "1:1", title: "The real AI shift in engineering", body: `I keep hearing "AI will replace developers."\n\nHere's what I've actually seen: ${clip.hook}\n\nThe skill that matters now isn't typing code — it's judgment. Knowing what to build, how to verify it, and when the AI is wrong.\n\nWhat's one way AI has changed your workflow this year?`, tags: "#SoftwareEngineering #AI #Careers" },
    { platform: "X Post", format: "Text", title: "Thread opener", body: `${clip.hook}\n\nThe gap is widening every month. 🧵`, tags: "#AI #DevTwitter" },
    { platform: "YouTube Description", format: "Long-form", title: "The Future of Software Development | AI, Careers & What Actually Matters", body: "Will AI replace programmers? In this episode we cover how AI is changing day-to-day engineering, the biggest mistake beginners make, and why fundamentals matter more than ever.\n\n00:00 Intro\n02:14 How AI changes dev work\n04:32 AI won't replace programmers\n08:17 Fundamentals still matter\n12:41 Advice for beginners\n18:05 The future of programming", tags: "ai, programming, software development, coding career, future of work" },
  ];
}

export type ScriptInput = { topic: string; audience: string; platform: string; tone: string; duration: string };

export async function generateScript(i: ScriptInput, onStage: (s: number) => void) {
  for (let s = 0; s < 4; s++) { onStage(s); await wait(700); }
  const t = i.topic.trim() || "your topic";
  const isDsa = /dsa/i.test(t);
  const hooks = isDsa
    ? ["You're probably learning DSA wrong.", "These 5 mistakes are slowing down your DSA progress.", "If you're preparing for coding interviews, stop doing this."]
    : [`You're probably getting ${t.toLowerCase()} wrong.`, `Nobody tells ${i.audience.toLowerCase() || "beginners"} this about ${t.toLowerCase()}.`, `Stop scrolling if you care about ${t.toLowerCase()}.`];
  const words = t.split(" ").filter((w) => w.length > 3).map((w) => "#" + w.replace(/[^a-z0-9]/gi, "")).slice(0, 4);
  return {
    hooks,
    title: isDsa ? "5 DSA Mistakes Every Beginner Makes (And How to Fix Them)" : `${t.replace(/^\w/, (c) => c.toUpperCase())} — What Nobody Tells You`,
    script: `[HOOK — 0:00]\n${hooks[0]}\n\n[CONTEXT — 0:05]\nIf you're one of the ${i.audience || "people"} trying to master ${t.toLowerCase()}, you've probably felt stuck. Here's why.\n\n[POINT 1 — 0:12]\nYou're consuming more than you're practicing. Watch less, build more.\n\n[POINT 2 — 0:22]\nYou skip the fundamentals because they feel slow. They're the shortcut.\n\n[POINT 3 — 0:32]\nYou don't review your mistakes. Keep a log — it compounds.\n\n[PAYOFF — 0:44]\nFix just these and you'll progress faster in a month than most do in six.\n\n[CTA — 0:54]\nFollow for part two.`,
    cta: `Follow for more ${i.tone.toLowerCase()} ${i.platform} content — part two drops this week.`,
    caption: `${hooks[1]} Save this before your next study session 📌`,
    hashtags: [...words, "#learning", `#${i.platform.replace(/\s/g, "")}`, "#creator"].join(" "),
  };
}
