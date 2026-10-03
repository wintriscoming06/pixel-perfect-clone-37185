import { createFileRoute } from "@tanstack/react-router";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis, Cell } from "recharts";
import { Eye, Heart, Clock, Send, Lightbulb } from "lucide-react";
import { PageHeader } from "@/components/AppShell";

export const Route = createFileRoute("/analytics")({
  head: () => ({
    meta: [
      { title: "Analytics — CreatorAI" },
      { name: "description", content: "Views, engagement and top topics across every platform." },
      { property: "og:title", content: "Analytics — CreatorAI" },
      { property: "og:description", content: "Cross-platform creator analytics with AI insights." },
    ],
  }),
  component: Analytics,
});

const METRICS = [
  { l: "Total Views", v: "1.24M", i: Eye },
  { l: "Engagement", v: "8.4%", i: Heart },
  { l: "Avg Watch Time", v: "42 sec", i: Clock },
  { l: "Content Published", v: "18", i: Send },
];
const VIEWS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep"].map((m, i) => ({ m, views: Math.round(40 + i * 18 + Math.sin(i) * 20) * 1000 }));
const PLATFORMS = [{ p: "YouTube", e: 9.2 }, { p: "Instagram", e: 11.4 }, { p: "LinkedIn", e: 6.1 }, { p: "X", e: 4.8 }];
const TOPICS = [{ t: "Programming", v: 412 }, { t: "AI", v: 365 }, { t: "Career", v: 244 }, { t: "Tutorials", v: 198 }];
const COLORS = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)"];
const tip = { contentStyle: { background: "var(--popover)", border: "1px solid var(--border)", borderRadius: 12, color: "var(--foreground)" } };

function Analytics() {
  return (
    <>
      <PageHeader title="Analytics" subtitle="How your content performs, everywhere." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {METRICS.map((m) => (
          <div key={m.l} className="glass lift rounded-2xl p-5">
            <div className="flex justify-between text-sm text-muted-foreground">{m.l}<m.i className="h-4 w-4 text-primary" /></div>
            <div className="mt-3 font-display text-3xl font-bold">{m.v}</div>
          </div>
        ))}
      </div>
      <div className="glass mt-6 rounded-2xl p-6">
        <h3 className="mb-4 font-semibold">Views over time</h3>
        <div className="h-72">
          <ResponsiveContainer>
            <AreaChart data={VIEWS}>
              <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.6} /><stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0} /></linearGradient></defs>
              <CartesianGrid stroke="var(--border)" vertical={false} />
              <XAxis dataKey="m" stroke="var(--muted-foreground)" tickLine={false} axisLine={false} />
              <YAxis stroke="var(--muted-foreground)" tickLine={false} axisLine={false} tickFormatter={(v) => `${v / 1000}K`} />
              <Tooltip {...tip} />
              <Area type="monotone" dataKey="views" stroke="var(--chart-1)" strokeWidth={2.5} fill="url(#g)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Chart title="Engagement by platform (%)" data={PLATFORMS} x="p" y="e" />
        <Chart title="Top performing topics (K views)" data={TOPICS} x="t" y="v" />
      </div>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {["Your highest-performing content combines technical education with strong opinion-based hooks.", "Short-form videos under 60 seconds are generating the highest completion rate."].map((t) => (
          <div key={t} className="glass flex gap-4 rounded-2xl p-5"><div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gradient-primary"><Lightbulb className="h-5 w-5 text-primary-foreground" /></div><div><div className="text-xs font-semibold uppercase tracking-wider text-primary">AI Insight</div><p className="mt-1 text-sm">{t}</p></div></div>
        ))}
      </div>
    </>
  );
}

function Chart({ title, data, x, y }: { title: string; data: object[]; x: string; y: string }) {
  return (
    <div className="glass rounded-2xl p-6">
      <h3 className="mb-4 font-semibold">{title}</h3>
      <div className="h-64">
        <ResponsiveContainer>
          <BarChart data={data}>
            <CartesianGrid stroke="var(--border)" vertical={false} />
            <XAxis dataKey={x} stroke="var(--muted-foreground)" tickLine={false} axisLine={false} />
            <YAxis stroke="var(--muted-foreground)" tickLine={false} axisLine={false} />
            <Tooltip {...tip} cursor={{ fill: "var(--muted)" }} />
            <Bar dataKey={y} radius={[8, 8, 0, 0]}>{data.map((_, i) => <Cell key={i} fill={COLORS[i % 4]} />)}</Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
