import { cn } from "@/lib/utils";
import { useAppStore } from "@/store/appStore";
import { useRouter, useRouterState } from "@tanstack/react-router";
import {
  BarChart3,
  BookOpen,
  ChevronDown,
  ChevronRight,
  ClipboardList,
  Droplets,
  FileText,
  LayoutDashboard,
  Scale,
  ScrollText,
  Settings,
  TrendingUp,
} from "lucide-react";
import { useState } from "react";

interface NavItem {
  label: string;
  icon: React.ElementType;
  to: string;
  ocid: string;
  children?: NavItem[];
}

const navItems: NavItem[] = [
  {
    label: "Dashboard",
    icon: LayoutDashboard,
    to: "/",
    ocid: "nav.dashboard_link",
  },
  { label: "Bagan Akun", icon: BookOpen, to: "/akun", ocid: "nav.akun_link" },
  {
    label: "Jurnal Umum",
    icon: FileText,
    to: "/jurnal",
    ocid: "nav.jurnal_link",
  },
  {
    label: "Laporan",
    icon: BarChart3,
    to: "/laporan",
    ocid: "nav.laporan_link",
    children: [
      {
        label: "Neraca",
        icon: Scale,
        to: "/laporan/neraca",
        ocid: "nav.laporan.neraca_link",
      },
      {
        label: "Laba Rugi",
        icon: TrendingUp,
        to: "/laporan/laba-rugi",
        ocid: "nav.laporan.laba_rugi_link",
      },
      {
        label: "Arus Kas",
        icon: Droplets,
        to: "/laporan/arus-kas",
        ocid: "nav.laporan.arus_kas_link",
      },
      {
        label: "CaLK",
        icon: ScrollText,
        to: "/laporan/calk",
        ocid: "nav.laporan.calk_link",
      },
      {
        label: "Neraca Saldo",
        icon: ClipboardList,
        to: "/laporan/neraca-saldo",
        ocid: "nav.laporan.neraca_saldo_link",
      },
    ],
  },
  {
    label: "Pengaturan",
    icon: Settings,
    to: "/pengaturan",
    ocid: "nav.pengaturan_link",
  },
];

function SidebarItem({
  item,
  collapsed,
}: { item: NavItem; collapsed: boolean }) {
  const routerState = useRouterState();
  const router = useRouter();
  const pathname = routerState.location.pathname;
  const isActive =
    item.to === "/" ? pathname === "/" : pathname.startsWith(item.to);
  const [open, setOpen] = useState(isActive);
  const hasChildren = Boolean(item.children?.length);
  const Icon = item.icon;

  if (hasChildren) {
    return (
      <div>
        <button
          type="button"
          className={cn(
            "flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-sm transition-smooth",
            isActive
              ? "bg-primary/15 text-primary font-medium"
              : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
          )}
          onClick={() => setOpen((o) => !o)}
          data-ocid={item.ocid}
          aria-expanded={open}
        >
          <Icon className="size-4 shrink-0" />
          {!collapsed && (
            <>
              <span className="flex-1 text-left">{item.label}</span>
              {open ? (
                <ChevronDown className="size-3.5 text-muted-foreground" />
              ) : (
                <ChevronRight className="size-3.5 text-muted-foreground" />
              )}
            </>
          )}
        </button>
        {open && !collapsed && (
          <div className="ml-3 mt-0.5 space-y-0.5 border-l border-border pl-3">
            {item.children!.map((child) => (
              <SidebarItem key={child.to} item={child} collapsed={false} />
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <button
      type="button"
      className={cn(
        "flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-sm transition-smooth",
        isActive
          ? "bg-primary/15 text-primary font-medium"
          : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
      )}
      onClick={() => router.navigate({ to: item.to })}
      data-ocid={item.ocid}
    >
      <Icon className="size-4 shrink-0" />
      {!collapsed && <span>{item.label}</span>}
    </button>
  );
}

export function Sidebar() {
  const { sidebarCollapsed, companyName } = useAppStore();

  return (
    <aside
      data-ocid="app.sidebar"
      className={cn(
        "flex h-full flex-col border-r border-sidebar-border bg-sidebar transition-smooth",
        sidebarCollapsed ? "w-14" : "w-56",
      )}
    >
      <div className="flex h-14 items-center gap-2.5 border-b border-sidebar-border px-3">
        <div className="flex size-7 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground">
          <span className="text-xs font-bold">N</span>
        </div>
        {!sidebarCollapsed && (
          <div className="min-w-0">
            <p className="truncate font-display text-sm font-bold text-sidebar-foreground">
              NusaERP
            </p>
            <p className="truncate text-[10px] text-muted-foreground">
              {companyName}
            </p>
          </div>
        )}
      </div>

      <nav
        className="flex-1 overflow-y-auto p-2 space-y-0.5"
        aria-label="Navigasi utama"
      >
        {navItems.map((item) => (
          <SidebarItem key={item.to} item={item} collapsed={sidebarCollapsed} />
        ))}
      </nav>

      <div className="border-t border-sidebar-border px-3 py-2">
        {!sidebarCollapsed && (
          <p className="text-[10px] text-muted-foreground">
            PSAK 201 Compliant
          </p>
        )}
      </div>
    </aside>
  );
}
