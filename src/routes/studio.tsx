import { createFileRoute } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { Upload, PlayCircle, Check, Loader2, Sparkles, Wand2, Copy, Pencil, Download, ArrowRight, ArrowDown, Film, Instagram, Youtube, Linkedin, Twitter, FileText, Play } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { PageHeader, Tag, copyText } from "@/components/AppShell";
import { DEMO_VIDEO, analyzeVideo, generateClipSuggestions, applyEdits, repurposeContent, type Clip, type Output } from "@/lib/mock-ai";

export const Route = createFileRoute("/studio")({
  head: () => ({
    meta: [
      { title: "Content Studio — CreatorAI" },
      { name: "description", content: "Upload a long-form video and let AI find clips, edit and repurpose it for every platform." },
      { property: "og:title", content: "Content Studio — CreatorAI" },
      { property: "og:description", content: "One video in, platform-ready content out." },
    ],
  }),
  component: Studio,
});

const STEPS = ["Upload", "Analyze", "Clips", "Edit", "Repurpose"];
const STAGES = ["Uploading video", "Extracting audio", "Transcribing speech", "Understanding content", "Finding important moments", "Generating clip suggestions"];

function Btn({ children, onClick, variant = "primary", disabled }: { children: React.ReactNode; onClick?: () => void; variant?: "primary" | "ghost"; disabled?: boolean }) {
  const cls = variant === "primary"
    ? "bg-gradient-primary text-primary-foreground shadow-glow hover:brightness-110"
    : "border border-border bg-muted/50 text-foreground hover:bg-accent";
  return <button disabled={disabled} onClick={onClick} className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition disabled:opacity-50 ${cls}`}>{children}</button>;
}

function Studio() {
  const [step, setStep] = useState(0);
  const [video, setVideo] = useState<{ title: string; file: string; duration: string } | null>(null);
  const [progress, setProgress] = useState(0);
  const [stage, setStage] = useState(0);
  const [analysis, setAnalysis] = useState<Awaited<ReturnType<typeof analyzeVideo>> | null>(null);
  const [clips, setClips] = useState<Clip[]>([]);
  const [selected, setSelected] = useState<Clip | null>(null);
  const [generated, setGenerated] = useState<Set<number>>(new Set());
  const [outputs, setOutputs] = useState<Output[] | null>(null);
  const [maxStep, setMaxStep] = useState(0);
  const fileRef = useRef<HTMLInputElement>(null);

  const go = (s: number) => { setStep(s); setMaxStep((m) => Math.max(m, s)); window.scrollTo({ top: 0, behavior: "smooth" }); };

  const loadDemo = () => { setVideo(DEMO_VIDEO); toast.success("Demo video loaded"); };
  const onFile = (f?: File) => {
    if (!f) return;
    if (!f.type.startsWith("video/")) { toast.error("Please choose a video file (MP4, MOV or WebM)"); return; }
    setVideo({ title: f.name.replace(/\.[^.]+$/, ""), file: f.name, duration: DEMO_VIDEO.duration });
    toast.success("Video uploaded");
  };

  const runAnalysis = async () => {
    go(1); setAnalysis(null); setProgress(0);
    const res = await analyzeVideo((p, s) => { setProgress(p); setStage(s); });
    setAnalysis(res);
    const c = await generateClipSuggestions();
    setClips(c); setSelected(c[0] ?? null);
    toast.success("Analysis complete — 5 high-value moments found");
  };

  const startRepurpose = async () => {
    go(4); setOutputs(null);
    setOutputs(await repurposeContent((selected ?? clips[0])!));
  };

  return (
    <>
      <PageHeader title="Content Studio" subtitle="One long-form video in. Platform-ready content out." />
      <Stepper step={step} maxStep={maxStep} onJump={(i) => i <= maxStep && setStep(i)} />

      {step === 0 && (
        <div className="glass rounded-3xl p-6 sm:p-10">
          {!video ? (
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => { e.preventDefault(); onFile(e.dataTransfer.files[0]); }}
              className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-primary/40 bg-primary/5 px-6 py-20 text-center transition hover:border-primary"
            >
              <div className="animate-float grid h-16 w-16 place-items-center rounded-2xl bg-gradient-primary shadow-glow"><Upload className="h-7 w-7 text-primary-foreground" /></div>
              <h2 className="mt-6 text-2xl font-semibold">Drop your video here</h2>
              <p className="mt-2 text-sm text-muted-foreground">MP4, MOV or WebM up to 2GB</p>
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <Btn onClick={() => fileRef.current?.click()}><Upload className="h-4 w-4" /> Upload Video</Btn>
                <Btn variant="ghost" onClick={loadDemo}><PlayCircle className="h-4 w-4" /> Use Demo Video</Btn>
              </div>
              <input ref={fileRef} type="file" accept="video/*" className="hidden" onChange={(e) => onFile(e.target.files?.[0])} />
            </div>
          ) : (
            <div className="grid items-center gap-8 md:grid-cols-2">
              <Thumb title={video.title} duration={video.duration} />
              <div>
                <Tag tone="success"><Check className="h-3 w-3" /> Video uploaded</Tag>
                <h2 className="mt-4 text-2xl font-semibold">{video.title}</h2>
                <dl className="mt-4 space-y-2 text-sm">
                  <div className="flex justify-between border-b border-border pb-2"><dt className="text-muted-foreground">File</dt><dd className="font-mono text-xs">{video.file}</dd></div>
                  <div className="flex justify-between border-b border-border pb-2"><dt className="text-muted-foreground">Duration</dt><dd>{video.duration}</dd></div>
                  <div className="flex justify-between"><dt className="text-muted-foreground">Type</dt><dd>Podcast · 1080p</dd></div>
                </dl>
                <div className="mt-8 flex gap-3">
                  <Btn onClick={runAnalysis}><Sparkles className="h-4 w-4" /> Analyze with AI</Btn>
                  <Btn variant="ghost" onClick={() => setVideo(null)}>Replace</Btn>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {step === 1 && (
        !analysis ? (
          <div className="glass mx-auto max-w-2xl rounded-3xl p-8">
            <div className="flex items-center gap-3"><Loader2 className="h-5 w-5 animate-spin text-primary" /><h2 className="text-xl font-semibold">CreatorAI is analyzing your video</h2></div>
            <div className="mt-6 h-2 overflow-hidden rounded-full bg-muted"><div className="h-full bg-gradient-primary transition-all" style={{ width: `${progress}%` }} /></div>
            <div className="mt-2 text-right font-mono text-sm text-muted-foreground">{progress}%</div>
            <ul className="mt-4 space-y-3">
              {STAGES.map((s, i) => (
                <li key={s} className={`flex items-center gap-3 text-sm ${i > stage ? "text-muted-foreground/50" : ""}`}>
                  {i < stage || progress === 100 ? <Check className="h-4 w-4 text-success" /> : i === stage ? <Loader2 className="h-4 w-4 animate-spin text-primary" /> : <span className="h-4 w-4 rounded-full border border-border" />}
                  {s}{i === stage && progress < 100 ? "..." : ""}
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3"><div className="grid h-10 w-10 place-items-center rounded-full bg-success/15"><Check className="h-5 w-5 text-success" /></div><h2 className="text-2xl font-semibold">Analysis complete</h2></div>
              <Btn onClick={() => go(2)}>View clip suggestions <ArrowRight className="h-4 w-4" /></Btn>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[[analysis.duration, "video analyzed"], [analysis.words.toLocaleString(), "words detected"], [analysis.topics, "topics identified"], [analysis.moments, "high-value moments found"]].map(([v, l]) => (
                <div key={String(l)} className="glass rounded-2xl p-5"><div className="font-display text-3xl font-bold text-gradient">{v}</div><div className="mt-1 text-sm text-muted-foreground">{l}</div></div>
              ))}
            </div>
            <div className="grid gap-4 lg:grid-cols-3">
              <div className="glass rounded-2xl p-6 lg:col-span-2">
                <div className="mb-4 flex items-center justify-between"><h3 className="font-semibold">Transcript</h3><Tag>AI Generated</Tag></div>
                <ul className="space-y-3">
                  {analysis.transcript.map((l) => (
                    <li key={l.t} className="flex gap-4 rounded-xl p-2 hover:bg-muted/50"><span className="font-mono text-xs text-primary">{l.t}</span><span className="text-sm">{l.text}</span></li>
                  ))}
                </ul>
              </div>
              <div className="glass rounded-2xl p-6">
                <h3 className="mb-4 font-semibold">Detected Topics</h3>
                <div className="flex flex-wrap gap-2">{analysis.topicList.map((t) => <span key={t} className="rounded-full border border-primary/30 bg-primary/10 px-3 py-1.5 text-sm">{t}</span>)}</div>
              </div>
            </div>
          </div>
        )
      )}

      {step === 2 && (
        <div className="grid gap-6 lg:grid-cols-5">
          <div className="lg:col-span-3 lg:sticky lg:top-6 lg:self-start">
            <Preview clip={selected} />
            {selected && (
              <div className="glass mt-4 rounded-2xl p-5">
                <div className="flex flex-wrap items-center gap-2"><Tag>AI Suggested</Tag><Tag tone="info">{selected.topic}</Tag><span className="ml-auto font-mono text-sm text-muted-foreground">{selected.start} – {selected.end}</span></div>
                <h3 className="mt-3 text-lg font-semibold">{selected.title}</h3>
                <p className="mt-2 text-sm italic text-muted-foreground">"{selected.hook}"</p>
                <div className="mt-4 flex gap-3"><Btn onClick={() => go(3)}><Pencil className="h-4 w-4" /> Edit this clip</Btn></div>
              </div>
            )}
          </div>
          <div className="lg:col-span-2">
            <h2 className="text-xl font-semibold">AI Recommended Clips</h2>
            <p className="mb-4 mt-1 text-sm text-muted-foreground">CreatorAI identified these moments as strong candidates for short-form content.</p>
            <div className="space-y-3">
              {clips.map((c) => {
                const active = selected?.id === c.id;
                const done = generated.has(c.id);
                return (
                  <div key={c.id} onClick={() => setSelected(c)} className={`glass lift cursor-pointer rounded-2xl p-4 ${active ? "glow-ring" : ""}`}>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="font-mono text-xs text-muted-foreground">Clip {c.id} · {c.start} – {c.end}</div>
                        <h4 className="mt-1 font-semibold">{c.title}</h4>
                      </div>
                      <div className="rounded-xl bg-gradient-primary px-2.5 py-1 text-center text-primary-foreground"><div className="font-display text-lg font-bold leading-none">{c.score}</div><div className="text-[9px] opacity-80">/100</div></div>
                    </div>
                    {c.id === 1 && <p className="mt-2 text-sm italic text-muted-foreground">"{c.hook}"</p>}
                    <div className="mt-2 flex flex-wrap gap-2"><Tag tone="info">{c.topic}</Tag>{done && <Tag tone="success"><Check className="h-3 w-3" /> Clip generated</Tag>}</div>
                    <p className="mt-2 text-xs text-muted-foreground">{c.reason}</p>
                    <div className="mt-3 flex flex-wrap gap-2" onClick={(e) => e.stopPropagation()}>
                      <Btn variant="ghost" onClick={() => { setSelected(c); toast(`Previewing ${c.start} – ${c.end}`); }}><Play className="h-3.5 w-3.5" /> Preview</Btn>
                      <Btn variant="ghost" onClick={() => { setSelected(c); go(3); }}><Pencil className="h-3.5 w-3.5" /> Edit</Btn>
                      <Btn variant={done ? "ghost" : "primary"} disabled={done} onClick={() => { setGenerated((g) => new Set(g).add(c.id)); toast.success(`"${c.title}" clip generated`); }}>{done ? <><Check className="h-3.5 w-3.5" /> Generated</> : <><Wand2 className="h-3.5 w-3.5" /> Generate Clip</>}</Btn>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {step === 3 && selected && <Editor clip={selected} onNext={startRepurpose} />}

      {step === 4 && <Repurpose outputs={outputs} />}
    </>
  );
}

function Stepper({ step, maxStep, onJump }: { step: number; maxStep: number; onJump: (i: number) => void }) {
  return (
    <div className="glass mb-8 flex items-center gap-2 overflow-x-auto rounded-2xl p-3">
      {STEPS.map((s, i) => (
        <div key={s} className="flex flex-1 items-center gap-2">
          <button onClick={() => onJump(i)} disabled={i > maxStep} className={`flex shrink-0 items-center gap-2 rounded-xl px-3 py-2 text-sm transition ${i === step ? "bg-accent text-foreground" : "text-muted-foreground"} disabled:cursor-not-allowed`}>
            <span className={`grid h-6 w-6 place-items-center rounded-full text-xs font-bold ${i < step ? "bg-success text-background" : i === step ? "bg-gradient-primary text-primary-foreground" : "bg-muted"}`}>{i < step ? <Check className="h-3.5 w-3.5" /> : i + 1}</span>
            {s}
          </button>
          {i < STEPS.length - 1 && <div className={`h-px min-w-4 flex-1 ${i < step ? "bg-success" : "bg-border"}`} />}
        </div>
      ))}
    </div>
  );
}

function Thumb({ title, duration }: { title: string; duration: string }) {
  return (
    <div className="relative aspect-video overflow-hidden rounded-2xl bg-gradient-primary shadow-glow">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,transparent,var(--background))] opacity-70" />
      <div className="absolute inset-0 grid place-items-center"><PlayCircle className="h-16 w-16 text-primary-foreground/90" /></div>
      <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between">
        <span className="font-display text-lg font-bold text-primary-foreground">{title}</span>
        <span className="rounded-md bg-background/70 px-2 py-0.5 font-mono text-xs">{duration}</span>
      </div>
    </div>
  );
}

function Preview({ clip, vertical, captions }: { clip: Clip | null; vertical?: boolean; captions?: boolean }) {
  const total = DEMO_VIDEO.durationSec;
  return (
    <div className="glass rounded-2xl p-4">
      <div className={`relative mx-auto overflow-hidden rounded-xl bg-gradient-primary transition-all duration-500 ${vertical ? "aspect-[9/16] max-h-[520px]" : "aspect-video w-full"}`}>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_20%,transparent,var(--background))] opacity-80" />
        <div className="absolute inset-0 grid place-items-center"><div className="grid h-16 w-16 place-items-center rounded-full bg-background/40 backdrop-blur"><Play className="ml-1 h-7 w-7 text-primary-foreground" /></div></div>
        {clip && <div className="absolute left-3 top-3"><Tag>{clip.start} – {clip.end}</Tag></div>}
        {captions && clip && (
          <div className="absolute inset-x-4 bottom-8 text-center font-display text-lg font-bold leading-tight text-primary-foreground drop-shadow-lg">
            {clip.hook.split(" ").slice(0, 6).map((w, i) => <span key={i} className={i === 1 ? "text-warning" : ""}>{w} </span>)}
          </div>
        )}
      </div>
      <div className="mt-4">
        <div className="relative h-2 rounded-full bg-muted">
          {clip && <div className="absolute h-full rounded-full bg-gradient-primary shadow-glow transition-all duration-500" style={{ left: `${(clip.startSec / total) * 100}%`, width: `${Math.max(2, ((clip.endSec - clip.startSec) / total) * 100)}%` }} />}
        </div>
        <div className="mt-2 flex justify-between font-mono text-xs text-muted-foreground"><span>00:00</span><span>{DEMO_VIDEO.duration}</span></div>
      </div>
    </div>
  );
}

const EDIT_OPTS = [
  { k: "silence", label: "Remove silence", on: true, done: "Silence removed" },
  { k: "captions", label: "Generate captions", on: true, done: "Captions generated" },
  { k: "keywords", label: "Highlight keywords", on: true, done: "Keywords highlighted" },
  { k: "ratio", label: "Convert to 9:16", on: true, done: "Aspect ratio optimized" },
  { k: "dynamic", label: "Dynamic captions", on: true, done: "Dynamic captions animated" },
  { k: "music", label: "Add background music", on: false, done: "Background music added" },
  { k: "zoom", label: "Smart zoom", on: true, done: "Smart zoom applied" },
];

function Editor({ clip, onNext }: { clip: Clip; onNext: () => void }) {
  const [opts, setOpts] = useState<Record<string, boolean>>(Object.fromEntries(EDIT_OPTS.map((o) => [o.k, o.on])));
  const [style, setStyle] = useState("bold");
  const [ratio, setRatio] = useState("9:16");
  const [pos, setPos] = useState("bottom");
  const [running, setRunning] = useState(false);
  const [doneIdx, setDoneIdx] = useState(-1);
  const [applied, setApplied] = useState(false);
  const active = EDIT_OPTS.filter((o) => opts[o.k]);

  const apply = async () => {
    if (!active.length) { toast.error("Select at least one edit to apply"); return; }
    setRunning(true); setApplied(false); setDoneIdx(-1);
    await applyEdits(active.map((a) => a.k), setDoneIdx);
    setRunning(false); setApplied(true);
    toast.success("AI edit applied");
  };

  return (
    <div className="grid gap-6 lg:grid-cols-5">
      <div className="lg:col-span-3">
        <Preview clip={clip} vertical={applied && ratio === "9:16"} captions={applied && !!opts["captions"]} />
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-2"><Tag>AI Suggested</Tag><Tag tone="info">Editable</Tag>{applied && <Tag tone="success">Creator Approved</Tag>}</div>
          <Btn disabled={!applied} onClick={onNext}>Repurpose <ArrowRight className="h-4 w-4" /></Btn>
        </div>
      </div>
      <div className="glass rounded-2xl p-6 lg:col-span-2">
        <h3 className="flex items-center gap-2 text-lg font-semibold"><Wand2 className="h-5 w-5 text-primary" /> AI Edit Suggestions</h3>
        <p className="mt-1 text-sm text-muted-foreground">AI suggests. You remain in control.</p>
        <div className="mt-5 space-y-1">
          {EDIT_OPTS.map((o) => (
            <label key={o.k} className="flex cursor-pointer items-center justify-between rounded-xl px-3 py-2.5 hover:bg-muted/50">
              <span className="text-sm">{o.label}</span>
              <Switch checked={!!opts[o.k]} onCheckedChange={(v) => setOpts((s) => ({ ...s, [o.k]: v }))} />
            </label>
          ))}
        </div>
        <div className="mt-5 grid gap-3 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
          <Field label="Caption Style"><Select value={style} onValueChange={setStyle}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="bold">Bold Modern</SelectItem><SelectItem value="minimal">Minimal</SelectItem><SelectItem value="karaoke">Karaoke</SelectItem></SelectContent></Select></Field>
          <Field label="Aspect Ratio"><Select value={ratio} onValueChange={setRatio}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="9:16">9:16</SelectItem><SelectItem value="1:1">1:1</SelectItem><SelectItem value="16:9">16:9</SelectItem></SelectContent></Select></Field>
          <Field label="Caption Position"><Select value={pos} onValueChange={setPos}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="bottom">Bottom</SelectItem><SelectItem value="middle">Middle</SelectItem><SelectItem value="top">Top</SelectItem></SelectContent></Select></Field>
        </div>
        <div className="mt-6"><Btn onClick={apply} disabled={running}>{running ? <><Loader2 className="h-4 w-4 animate-spin" /> Applying AI edits...</> : <><Sparkles className="h-4 w-4" /> Apply AI Edits</>}</Btn></div>
        {(running || applied) && (
          <ul className="mt-5 space-y-2 rounded-xl border border-border bg-muted/40 p-4">
            {active.map((a, i) => (
              <li key={a.k} className={`flex items-center gap-2 text-sm ${i > doneIdx ? "text-muted-foreground" : ""}`}>
                {i <= doneIdx ? <Check className="h-4 w-4 text-success" /> : <Loader2 className="h-4 w-4 animate-spin" />}{a.done}
              </li>
            ))}
            {applied && <li className="pt-2 text-sm font-semibold text-success">AI edit applied</li>}
          </ul>
        )}
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <div><div className="mb-1.5 text-xs text-muted-foreground">{label}</div>{children}</div>;
}

const ICONS: Record<string, typeof Film> = { "Instagram Reel": Instagram, "YouTube Short": Youtube, "LinkedIn Post": Linkedin, "X Post": Twitter, "YouTube Description": FileText };

function Repurpose({ outputs }: { outputs: Output[] | null }) {
  const [items, setItems] = useState<Output[] | null>(null);
  const [editing, setEditing] = useState<number | null>(null);
  const list = items ?? outputs;
  const exportAll = () => {
    if (!list) return;
    const text = list.map((o) => `## ${o.platform} (${o.format})\n${o.title}\n\n${o.body}\n${o.tags ?? ""}`).join("\n\n---\n\n");
    const url = URL.createObjectURL(new Blob([text], { type: "text/markdown" }));
    const a = document.createElement("a"); a.href = url; a.download = "creatorai-content-pack.md"; a.click(); URL.revokeObjectURL(url);
    toast.success("Exported 5 content pieces");
  };
  return (
    <div>
      <div className="text-center">
        <h2 className="text-3xl font-bold sm:text-5xl"><span className="text-gradient">One video. Multiple content pieces.</span></h2>
        <div className="mx-auto mt-8 flex max-w-md flex-col items-center gap-2">
          <div className="glass rounded-xl px-5 py-3 text-sm font-semibold"><Film className="mr-2 inline h-4 w-4" />1 LONG-FORM VIDEO</div>
          <ArrowDown className="h-4 w-4 text-muted-foreground" />
          <div className="rounded-xl bg-gradient-primary px-6 py-3 font-display font-bold tracking-widest text-primary-foreground shadow-glow"><Sparkles className="mr-2 inline h-4 w-4" />CREATORAI</div>
          <ArrowDown className="h-4 w-4 text-muted-foreground" />
          <div className="glass rounded-xl px-5 py-3 text-sm font-semibold">5 PLATFORM-READY OUTPUTS</div>
        </div>
      </div>
      <div className="mt-10 flex justify-end"><Btn onClick={exportAll} disabled={!list}><Download className="h-4 w-4" /> Export All</Btn></div>
      <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {!list
          ? Array.from({ length: 5 }).map((_, i) => <div key={i} className="glass h-64 rounded-2xl animate-shimmer" />)
          : list.map((o, i) => {
              const Icon = ICONS[o.platform] ?? FileText;
              return (
                <div key={o.platform} className="glass lift flex flex-col rounded-2xl p-5 animate-in fade-in slide-in-from-bottom-4" style={{ animationDelay: `${i * 90}ms`, animationFillMode: "both" }}>
                  <div className="flex items-center gap-3">
                    <div className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-primary"><Icon className="h-4 w-4 text-primary-foreground" /></div>
                    <div className="flex-1"><div className="font-semibold">{o.platform}</div><div className="text-xs text-muted-foreground">Format: {o.format}</div></div>
                    <Tag>AI Generated</Tag>
                  </div>
                  <div className="mt-4 text-sm font-semibold">{o.title}</div>
                  {editing === i ? (
                    <Textarea className="mt-2 min-h-40 flex-1 text-sm" value={o.body} onChange={(e) => { const n = [...list]; n[i] = { ...o, body: e.target.value }; setItems(n); }} />
                  ) : (
                    <p className="mt-2 flex-1 whitespace-pre-line text-sm text-muted-foreground">{o.body}</p>
                  )}
                  {o.tags && <p className="mt-3 text-xs text-primary">{o.tags}</p>}
                  <div className="mt-4 flex gap-2">
                    <Btn variant="ghost" onClick={() => copyText(`${o.title}\n\n${o.body}\n${o.tags ?? ""}`, toast.success)}><Copy className="h-3.5 w-3.5" /> Copy</Btn>
                    <Btn variant="ghost" onClick={() => { if (editing === i) toast.success("Changes saved — Creator Approved"); setEditing(editing === i ? null : i); }}>{editing === i ? <><Check className="h-3.5 w-3.5" /> Save</> : <><Pencil className="h-3.5 w-3.5" /> Edit</>}</Btn>
                  </div>
                </div>
              );
            })}
      </div>
    </div>
  );
}
