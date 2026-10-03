import { Link } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import { LayoutDashboard, Clapperboard, PenLine, FolderOpen, BarChart3, Settings, HelpCircle, Sparkles, Menu, X } from "lucide-react";

const NAV = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/studio", label: "Content Studio", icon: Clapperboard },
  { to: "/script", label: "AI Script Generator", icon: PenLine },
  { to: "/assets", label: "Assets", icon: FolderOpen },
  { to: "/analytics", label: "Analytics", icon: BarChart3 },
] as const;
const BOTTOM = [
  { to: "/settings", label: "Settings", icon: Settings },
  { to: "/help", label: "Help", icon: HelpCircle },
] as const;

function NavItem({ to, label, icon: Icon, onClick }: { to: string; label: string; icon: typeof Settings; onClick?: () => void }) {
  return (
    <Link
      to={to}
      onClick={onClick}
      activeOptions={{ exact: to === "/" }}
      className="group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-foreground"
      activeProps={{ className: "bg-sidebar-accent text-foreground glow-ring" }}
    >
      <Icon className="h-4 w-4 shrink-0" />
      {label}
    </Link>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const side = (
    <div className="flex h-full flex-col gap-6 p-4">
      <Link to="/" onClick={close} className="flex items-center gap-3 px-2 pt-2">
        <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-primary shadow-glow">
          <Sparkles className="h-5 w-5 text-primary-foreground" />
        </div>
        <div>
          <div className="font-display text-lg font-bold tracking-wider">CREATORAI</div>
          <div className="text-xs text-muted-foreground">Creator Intelligence</div>
        </div>
      </Link>
      <nav className="flex flex-col gap-1">{NAV.map((n) => <NavItem key={n.to} {...n} onClick={close} />)}</nav>
      <div className="mt-auto flex flex-col gap-1">
        {BOTTOM.map((n) => <NavItem key={n.to} {...n} onClick={close} />)}
        <div className="mt-3 flex items-center gap-3 rounded-xl border border-sidebar-border bg-muted/50 p-3">
          <div className="grid h-9 w-9 place-items-center rounded-full bg-gradient-primary text-sm font-semibold text-primary-foreground">JD</div>
          <div className="min-w-0">
            <div className="truncate text-sm font-medium">Jai Desai</div>
            <div className="text-xs text-muted-foreground">Pro Creator</div>
          </div>
        </div>
      </div>
    </div>
  );
  return (
    <div className="flex min-h-screen">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 border-r border-sidebar-border bg-sidebar backdrop-blur-xl lg:block">{side}</aside>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-background/70 backdrop-blur-sm" onClick={close} />
          <aside className="relative h-full w-72 border-r border-sidebar-border bg-popover">
            <button onClick={close} className="absolute right-3 top-3 rounded-lg p-2 text-muted-foreground hover:bg-muted" aria-label="Close menu"><X className="h-4 w-4" /></button>
            {side}
          </aside>
        </div>
      )}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-40 flex items-center gap-3 border-b border-border bg-background/70 px-4 py-3 backdrop-blur-xl lg:hidden">
          <button onClick={() => setOpen(true)} className="rounded-lg p-2 hover:bg-muted" aria-label="Open menu"><Menu className="h-5 w-5" /></button>
          <span className="font-display font-bold tracking-wider">CREATORAI</span>
        </header>
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-8">{children}</main>
      </div>
    </div>
  );
}

export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-3xl font-bold sm:text-4xl">{title}</h1>
        {subtitle && <p className="mt-2 text-muted-foreground">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function Tag({ children, tone = "primary" }: { children: ReactNode; tone?: "primary" | "success" | "info" | "warning" }) {
  const map = {
    primary: "bg-primary/15 text-primary border-primary/30",
    success: "bg-success/15 text-success border-success/30",
    info: "bg-info/15 text-info border-info/30",
    warning: "bg-warning/15 text-warning border-warning/30",
  };
  return <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${map[tone]}`}>{children}</span>;
}

export function copyText(text: string, toast: (m: string) => void) {
  navigator.clipboard?.writeText(text).then(() => toast("Copied to clipboard"), () => toast("Copied to clipboard"));
}
