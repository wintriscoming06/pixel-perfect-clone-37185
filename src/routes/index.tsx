import { createFileRoute, Link } from "@tanstack/react-router";
import { Plus, Film, Scissors, Send, TrendingUp, CheckCircle2, Lightbulb, Sparkles, ArrowRight } from "lucide-react";
import { PageHeader, Tag } from "@/components/AppShell";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Dashboard — CreatorAI" },
      { name: "description", content: "Your creator pipeline, AI activity and insights at a glance." },
      { property: "og:title", content: "Dashboard — CreatorAI" },
      { property: "og:description", content: "Your creator pipeline, AI activity and insights at a glance." },
    ],
  }),
  component: Dashboard,
});

const STATS = [
  { label: "Total Content", value: "24", icon: Film, delta: "+4 this week" },
  { label: "AI Clips Generated", value: "87", icon: Scissors, delta: "+21 this week" },
  { label: "Published", value: "18", icon: Send, delta: "+3 this week" },
  { label: "Avg. Engagement", value: "8.4%", icon: TrendingUp, delta: "+1.2% vs last month" },
];

const PIPELINE: { stage: string; items: { title: string; meta: string }[] }[] = [
  { stage: "Ideas", items: [{ title: "System Design in 60s", meta: "AI suggested" }, { title: "My dev setup 2026", meta: "Draft" }] },
  { stage: "Scripting", items: [{ title: "5 DSA Mistakes", meta: "3 hooks generated" }] },
  { stage: "Editing", items: [{ title: "Podcast Episode #12", meta: "4 AI clips generated" }] },
  { stage: "Ready", items: [{ title: "React Career Guide", meta: "3 platform versions" }] },
  { stage: "Published", items: [{ title: "DSA Mistakes Beginners Make", meta: "12.4K views" }, { title: "Git in 5 minutes", meta: "8.1K views" }] },
];

const ACTIVITY = ["Found 5 high-value moments", "Generated 3 hooks", "Created Instagram version", "Caption optimization completed"];

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}

function Dashboard() {
  return (
    <>
      <PageHeader
        title={`${greeting()}, Creator 👋`}
        subtitle="Turn your ideas into content that works everywhere."
        action={
          <Link to="/studio" className="inline-flex items-center gap-2 rounded-xl bg-gradient-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-glow transition hover:brightness-110">
            <Plus className="h-4 w-4" /> Create Content
          </Link>
        }
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {STATS.map((s) => (
          <div key={s.label} className="glass lift rounded-2xl p-5">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="text-sm">{s.label}</span>
              <s.icon className="h-4 w-4 text-primary" />
            </div>
            <div className="mt-3 font-display text-3xl font-bold">{s.value}</div>
            <div className="mt-1 text-xs text-success">{s.delta}</div>
          </div>
        ))}
      </div>

      <section className="mt-8">
        <h2 className="mb-4 text-xl font-semibold">Content Pipeline</h2>
        <div className="grid gap-3 overflow-x-auto md:grid-cols-5">
          {PIPELINE.map((col, i) => (
            <div key={col.stage} className="glass min-w-48 rounded-2xl p-3">
              <div className="mb-3 flex items-center justify-between px-1 text-sm font-medium">
                <span>{col.stage}</span>
                {i < PIPELINE.length - 1 ? <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" /> : <CheckCircle2 className="h-3.5 w-3.5 text-success" />}
              </div>
              <div className="flex flex-col gap-2">
                {col.items.map((it) => (
                  <Link key={it.title} to="/studio" className="lift rounded-xl border border-border bg-muted/60 p-3">
                    <div className="text-sm font-medium">{it.title}</div>
                    <div className="mt-1 text-xs text-muted-foreground">Status: {col.stage}</div>
                    <div className="mt-2"><Tag tone={col.stage === "Published" ? "success" : col.stage === "Ready" ? "info" : "primary"}>{it.meta}</Tag></div>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <div className="mt-8 grid gap-4 lg:grid-cols-3">
        <div className="glass rounded-2xl p-6 lg:col-span-2">
          <h2 className="mb-4 flex items-center gap-2 text-xl font-semibold"><Sparkles className="h-5 w-5 text-primary" /> Recent AI Activity</h2>
          <ul className="space-y-3">
            {ACTIVITY.map((a, i) => (
              <li key={a} className="flex items-center justify-between rounded-xl border border-border bg-muted/40 px-4 py-3 text-sm">
                <span className="flex items-center gap-3"><CheckCircle2 className="h-4 w-4 text-success" />{a}</span>
                <span className="text-xs text-muted-foreground">{(i + 1) * 7} min ago</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="relative overflow-hidden rounded-2xl bg-gradient-primary p-6 text-primary-foreground shadow-glow">
          <Lightbulb className="h-6 w-6" />
          <h3 className="mt-4 text-lg font-semibold">Creator Insight</h3>
          <p className="mt-2 text-sm leading-relaxed opacity-90">"Your educational clips are performing better when the hook appears within the first 3 seconds."</p>
          <Link to="/analytics" className="mt-6 inline-flex items-center gap-1 text-sm font-semibold underline-offset-4 hover:underline">View analytics <ArrowRight className="h-4 w-4" /></Link>
          <div className="absolute -bottom-10 -right-10 h-40 w-40 rounded-full bg-primary-foreground/10 blur-2xl" />
        </div>
      </div>
    </>
  );
}
