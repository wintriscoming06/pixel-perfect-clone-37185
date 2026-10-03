import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { Search, Upload, Film, Image as ImageIcon, Music, FileText, SearchX } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PageHeader } from "@/components/AppShell";

export const Route = createFileRoute("/assets")({
  head: () => ({
    meta: [
      { title: "Assets — CreatorAI" },
      { name: "description", content: "All your videos, images, audio and scripts in one place." },
      { property: "og:title", content: "Assets — CreatorAI" },
      { property: "og:description", content: "Centralized creator asset manager." },
    ],
  }),
  component: AssetsPage,
});

type Kind = "Video" | "Image" | "Audio" | "Script";
type Asset = { name: string; kind: Kind; meta: string; date: number };
const INITIAL: Asset[] = [
  { name: "Podcast Episode #12", kind: "Video", meta: "20:14", date: 9 },
  { name: "React Tutorial", kind: "Video", meta: "12:08", date: 7 },
  { name: "The Future of Software Development", kind: "Video", meta: "20:14", date: 10 },
  { name: "Channel Logo", kind: "Image", meta: "PNG", date: 3 },
  { name: "Thumbnail — DSA Mistakes", kind: "Image", meta: "JPG", date: 6 },
  { name: "Intro Music", kind: "Audio", meta: "MP3", date: 2 },
  { name: "Podcast Outro Sting", kind: "Audio", meta: "WAV", date: 5 },
  { name: "DSA Script", kind: "Script", meta: "Script", date: 8 },
  { name: "React Career Guide Script", kind: "Script", meta: "Script", date: 4 },
];
const ICON = { Video: Film, Image: ImageIcon, Audio: Music, Script: FileText };
const TABS: ("All" | Kind)[] = ["All", "Video", "Image", "Audio", "Script"];

function AssetsPage() {
  const [assets, setAssets] = useState(INITIAL);
  const [tab, setTab] = useState<(typeof TABS)[number]>("All");
  const [q, setQ] = useState("");
  const [sort, setSort] = useState("recent");
  const ref = useRef<HTMLInputElement>(null);

  const list = useMemo(() => {
    const l = assets.filter((a) => (tab === "All" || a.kind === tab) && a.name.toLowerCase().includes(q.toLowerCase()));
    return [...l].sort((a, b) => (sort === "name" ? a.name.localeCompare(b.name) : sort === "oldest" ? a.date - b.date : b.date - a.date));
  }, [assets, tab, q, sort]);

  const upload = (f?: File) => {
    if (!f) return;
    const kind: Kind = f.type.startsWith("video") ? "Video" : f.type.startsWith("image") ? "Image" : f.type.startsWith("audio") ? "Audio" : "Script";
    setAssets((a) => [{ name: f.name.replace(/\.[^.]+$/, ""), kind, meta: f.name.split(".").pop()?.toUpperCase() ?? "FILE", date: 99 }, ...a]);
    toast.success(`${f.name} uploaded`);
  };

  return (
    <>
      <PageHeader
        title="Assets"
        subtitle="Everything you create, in one place."
        action={<button onClick={() => ref.current?.click()} className="inline-flex items-center gap-2 rounded-xl bg-gradient-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-glow hover:brightness-110"><Upload className="h-4 w-4" /> Upload</button>}
      />
      <input ref={ref} type="file" className="hidden" onChange={(e) => upload(e.target.files?.[0])} />
      <div className="glass mb-6 flex flex-col gap-3 rounded-2xl p-3 md:flex-row md:items-center">
        <div className="flex gap-1 overflow-x-auto">
          {TABS.map((t) => (
            <button key={t} onClick={() => setTab(t)} className={`rounded-lg px-3 py-1.5 text-sm transition ${tab === t ? "bg-gradient-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted"}`}>{t === "All" ? "All" : `${t}s`}</button>
          ))}
        </div>
        <div className="relative md:ml-auto md:w-64"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search assets..." className="pl-9" /></div>
        <div className="md:w-40"><Select value={sort} onValueChange={setSort}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="recent">Most recent</SelectItem><SelectItem value="oldest">Oldest</SelectItem><SelectItem value="name">Name A–Z</SelectItem></SelectContent></Select></div>
      </div>
      {list.length === 0 ? (
        <div className="glass grid place-items-center rounded-2xl p-16 text-center"><SearchX className="h-10 w-10 text-muted-foreground" /><p className="mt-3 text-sm text-muted-foreground">No assets match your search.</p></div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {list.map((a) => {
            const I = ICON[a.kind];
            return (
              <button key={a.name + a.date} onClick={() => toast(`Opening ${a.name}`)} className="glass lift overflow-hidden rounded-2xl text-left">
                <div className={`grid aspect-video place-items-center ${a.kind === "Video" ? "bg-gradient-primary" : "bg-muted"}`}><I className={`h-8 w-8 ${a.kind === "Video" ? "text-primary-foreground" : "text-primary"}`} /></div>
                <div className="p-4"><div className="truncate font-medium">{a.name}</div><div className="mt-1 flex justify-between text-xs text-muted-foreground"><span>{a.kind}</span><span>{a.meta}</span></div></div>
              </button>
            );
          })}
        </div>
      )}
    </>
  );
}
