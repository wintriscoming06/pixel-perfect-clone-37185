import { createFileRoute, Link } from "@tanstack/react-router";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { PageHeader } from "@/components/AppShell";

export const Route = createFileRoute("/help")({
  head: () => ({
    meta: [
      { title: "Help — CreatorAI" },
      { name: "description", content: "Learn how to turn one video into many content pieces with CreatorAI." },
      { property: "og:title", content: "Help — CreatorAI" },
      { property: "og:description", content: "Getting started with CreatorAI." },
    ],
  }),
  component: HelpPage,
});

const FAQ = [
  ["How do I start?", "Open Content Studio, upload a video (or use the demo video) and click Analyze with AI."],
  ["How does CreatorAI pick clips?", "It scores each moment on hook strength, standalone context and information density, then ranks the top candidates."],
  ["Can I change what the AI suggests?", "Always. Every edit is a toggle and every output is editable. AI suggests — you decide."],
  ["Which platforms are supported?", "Instagram Reels, YouTube Shorts, LinkedIn, X and long-form YouTube descriptions."],
];

function HelpPage() {
  return (
    <>
      <PageHeader title="Help" subtitle="Everything you need to get the most out of CreatorAI." action={<Link to="/studio" className="rounded-xl bg-gradient-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-glow">Try the demo</Link>} />
      <div className="glass rounded-2xl p-6">
        <Accordion type="single" collapsible defaultValue="0">
          {FAQ.map(([q, a], i) => (
            <AccordionItem key={q} value={String(i)}><AccordionTrigger>{q}</AccordionTrigger><AccordionContent className="text-muted-foreground">{a}</AccordionContent></AccordionItem>
          ))}
        </Accordion>
      </div>
    </>
  );
}
