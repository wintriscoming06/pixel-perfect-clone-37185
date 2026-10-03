import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Sparkles, Loader2, Copy, Check, PenLine } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PageHeader, Tag, copyText } from "@/components/AppShell";
import { generateScript, type ScriptInput } from "@/lib/mock-ai";

export const Route = createFileRoute("/script")({
  head: () => ({
    meta: [
      { title: "AI Script Generator — CreatorAI" },
      { name: "description", content: "Turn an idea into a ready-to-record script with hooks, CTA and captions." },
      { property: "og:title", content: "AI Script Generator — CreatorAI" },
      { property: "og:description", content: "Turn an idea into a ready-to-record script." },
    ],
  }),
  component: ScriptPage,
});

const STAGES = ["Analyzing topic", "Generating hooks", "Structuring script", "Optimizing for platform"];
type Result = Awaited<ReturnType<typeof generateScript>>;

function ScriptPage() {
  const [form, setForm] = useState<ScriptInput>({ topic: "5 mistakes beginners make while learning DSA", audience: "College students", platform: "YouTube", tone: "Educational", duration: "60 seconds" });
  const [loading, setLoading] = useState(false);
  const [stage, setStage] = useState(0);
  const [res, setRes] = useState<Result | null>(null);
  const [hook, setHook] = useState(0);
  const set = (k: keyof ScriptInput) => (v: string) => setForm((f) => ({ ...f, [k]: v }));

  const run = async () => {
    if (!form.topic.trim()) { toast.error("Enter a topic to generate a script"); return; }
    setLoading(true); setRes(null);
    const r = await generateScript(form, setStage);
    setRes(r); setHook(0); setLoading(false);
    toast.success("Script ready to record");
  };

  return (
    <>
      <PageHeader title="AI Script Generator" subtitle="Turn an idea into a ready-to-record script." />
      <div className="grid gap-6 lg:grid-cols-5">
        <div className="glass h-fit rounded-2xl p-6 lg:col-span-2">
          <div className="space-y-4">
            <L label="Topic"><Input value={form.topic} onChange={(e) => set("topic")(e.target.value)} placeholder="What's your video about?" /></L>
            <L label="Target Audience"><Input value={form.audience} onChange={(e) => set("audience")(e.target.value)} /></L>
            <div className="grid grid-cols-3 gap-3">
              <L label="Platform"><Sel v={form.platform} on={set("platform")} opts={["YouTube", "Instagram", "TikTok", "LinkedIn"]} /></L>
              <L label="Tone"><Sel v={form.tone} on={set("tone")} opts={["Educational", "Funny", "Inspiring", "Bold"]} /></L>
              <L label="Duration"><Sel v={form.duration} on={set("duration")} opts={["30 seconds", "60 seconds", "90 seconds", "5 minutes"]} /></L>
            </div>
            <button onClick={run} disabled={loading} className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-primary py-3 text-sm font-semibold text-primary-foreground shadow-glow transition hover:brightness-110 disabled:opacity-60">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />} Generate Script
            </button>
          </div>
        </div>
        <div className="lg:col-span-3">
          {loading && (
            <div className="glass rounded-2xl p-8">
              <ul className="space-y-3">
                {STAGES.map((s, i) => (
                  <li key={s} className={`flex items-center gap-3 text-sm ${i > stage ? "text-muted-foreground/50" : ""}`}>
                    {i < stage ? <Check className="h-4 w-4 text-success" /> : i === stage ? <Loader2 className="h-4 w-4 animate-spin text-primary" /> : <span className="h-4 w-4 rounded-full border border-border" />}{s}...
                  </li>
                ))}
              </ul>
              <div className="mt-6 space-y-3">{[80, 95, 60].map((w) => <div key={w} className="h-4 rounded animate-shimmer bg-muted" style={{ width: `${w}%` }} />)}</div>
            </div>
          )}
          {!loading && !res && (
            <div className="glass grid place-items-center rounded-2xl p-16 text-center">
              <PenLine className="h-10 w-10 text-primary" />
              <h3 className="mt-4 text-lg font-semibold">Your script will appear here</h3>
              <p className="mt-1 text-sm text-muted-foreground">Fill in the details and hit Generate Script.</p>
            </div>
          )}
          {res && !loading && (
            <div className="space-y-4">
              <Card title="3 Hook Options" copy={res.hooks[hook] ?? ""}>
                <div className="space-y-2">
                  {res.hooks.map((h, i) => (
                    <button key={h} onClick={() => setHook(i)} className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left text-sm transition ${hook === i ? "border-primary bg-primary/10" : "border-border hover:bg-muted/50"}`}>
                      <span className="font-mono text-xs text-primary">Hook {i + 1}</span><span className="flex-1">"{h}"</span>{hook === i && <Tag tone="success">Creator Approved</Tag>}
                    </button>
                  ))}
                </div>
              </Card>
              <Card title="Recommended Title" copy={res.title}><p className="font-display text-lg font-semibold">{res.title}</p></Card>
              <Card title="Full Script" copy={res.script.replace(res.hooks[0] ?? "", res.hooks[hook] ?? "")}><pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-muted-foreground">{res.script.replace(res.hooks[0] ?? "", res.hooks[hook] ?? "")}</pre></Card>
              <div className="grid gap-4 md:grid-cols-2">
                <Card title="CTA" copy={res.cta}><p className="text-sm">{res.cta}</p></Card>
                <Card title="Caption" copy={res.caption}><p className="text-sm">{res.caption}</p></Card>
              </div>
              <Card title="Hashtags" copy={res.hashtags}><p className="text-sm text-primary">{res.hashtags}</p></Card>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

function L({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="block"><span className="mb-1.5 block text-xs text-muted-foreground">{label}</span>{children}</label>;
}
function Sel({ v, on, opts }: { v: string; on: (v: string) => void; opts: string[] }) {
  return <Select value={v} onValueChange={on}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{opts.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent></Select>;
}
function Card({ title, copy, children }: { title: string; copy: string; children: React.ReactNode }) {
  return (
    <div className="glass rounded-2xl p-5 animate-in fade-in slide-in-from-bottom-2">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2"><h3 className="font-semibold">{title}</h3><Tag>AI Generated</Tag></div>
        <button onClick={() => copyText(copy, toast.success)} className="inline-flex items-center gap-1.5 rounded-lg border border-border px-2.5 py-1.5 text-xs hover:bg-accent"><Copy className="h-3.5 w-3.5" /> Copy</button>
      </div>
      {children}
    </div>
  );
}
