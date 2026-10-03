import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { PageHeader } from "@/components/AppShell";

export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Settings — CreatorAI" },
      { name: "description", content: "Manage your CreatorAI profile and AI preferences." },
      { property: "og:title", content: "Settings — CreatorAI" },
      { property: "og:description", content: "Profile and AI preferences." },
    ],
  }),
  component: SettingsPage,
});

const PREFS = ["Auto-generate captions on upload", "Suggest hooks for every clip", "Email me weekly insights", "Require approval before publishing"];

function SettingsPage() {
  const [name, setName] = useState("");
  const [handle, setHandle] = useState("");
  const [prefs, setPrefs] = useState<boolean[]>([true, true, false, true]);
  return (
    <>
      <PageHeader title="Settings" subtitle="Your profile and how CreatorAI works for you." />
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="glass space-y-4 rounded-2xl p-6">
          <h3 className="font-semibold">Profile</h3>
          <label className="block"><span className="mb-1.5 block text-xs text-muted-foreground">Name</span><Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" /></label>
          <label className="block"><span className="mb-1.5 block text-xs text-muted-foreground">Handle</span><Input value={handle} onChange={(e) => setHandle(e.target.value)} placeholder="@yourhandle" /></label>
          <button onClick={() => toast.success("Profile saved")} className="rounded-xl bg-gradient-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-glow">Save changes</button>
        </div>
        <div className="glass rounded-2xl p-6">
          <h3 className="mb-4 font-semibold">AI Preferences</h3>
          {PREFS.map((p, i) => (
            <label key={p} className="flex items-center justify-between rounded-xl px-2 py-3 hover:bg-muted/50">
              <span className="text-sm">{p}</span>
              <Switch checked={!!prefs[i]} onCheckedChange={(v) => { setPrefs((s) => s.map((x, j) => (j === i ? v : x))); toast(`${p}: ${v ? "on" : "off"}`); }} />
            </label>
          ))}
        </div>
      </div>
    </>
  );
}
