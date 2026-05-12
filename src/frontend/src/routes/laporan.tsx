// Laporan sub-navigation layout — wraps all /laporan/* routes
// with a secondary sidebar showing report links.
import { cn } from "@/lib/utils";
import { useAppStore } from "@/store/appStore";
import { Outlet, useRouter, useRouterState } from "@tanstack/react-router";
import {
  BarChart3,
  BookText,
  ClipboardList,
  Droplets,
  Scale,
  TrendingUp,
} from "lucide-react";

const reportLinks = [
  {
    label: "Neraca",
    to: "/laporan/neraca",
    icon: Scale,
    ocid: "laporan.nav.neraca_link",
  },
  {
    label: "Laba Rugi",
    to: "/laporan/laba-rugi",
    icon: TrendingUp,
    ocid: "laporan.nav.laba_rugi_link",
  },
  {
    label: "Arus Kas",
    to: "/laporan/arus-kas",
    icon: Droplets,
    ocid: "laporan.nav.arus_kas_link",
  },
  {
    label: "CaLK",
    to: "/laporan/calk",
    icon: BookText,
    ocid: "laporan.nav.calk_link",
  },
  {
    label: "Neraca Saldo",
    to: "/laporan/neraca-saldo",
    icon: ClipboardList,
    ocid: "laporan.nav.neraca_saldo_link",
  },
];

export function LaporanLayout() {
  const routerState = useRouterState();
  const router = useRouter();
  const { selectedPeriodId } = useAppStore();
  const pathname = routerState.location.pathname;

  return (
    <div className="flex h-full min-h-0" data-ocid="laporan.page">
      {/* Sub-sidebar */}
      <aside
        className="w-44 shrink-0 border-r border-border bg-muted/20 print:hidden"
        data-ocid="laporan.sub_sidebar"
      >
        <div className="border-b border-border px-3 py-3">
          <div className="flex items-center gap-2">
            <BarChart3 className="size-3.5 text-muted-foreground" />
            <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              Laporan
            </span>
          </div>
        </div>
        <nav className="p-2 space-y-0.5" aria-label="Navigasi laporan">
          {reportLinks.map((link) => {
            const Icon = link.icon;
            const isActive = pathname === link.to;
            return (
              <button
                key={link.to}
                type="button"
                onClick={() => router.navigate({ to: link.to })}
                className={cn(
                  "flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-xs transition-smooth",
                  isActive
                    ? "bg-primary/15 text-primary font-semibold"
                    : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
                )}
                data-ocid={link.ocid}
              >
                <Icon className="size-3.5 shrink-0" />
                {link.label}
              </button>
            );
          })}
        </nav>

        {!selectedPeriodId && (
          <div className="mx-2 mt-2 rounded-lg border border-amber-500/30 bg-amber-500/10 p-2">
            <p className="text-[10px] leading-relaxed text-amber-600 dark:text-amber-400">
              Pilih periode di atas untuk melihat laporan.
            </p>
          </div>
        )}
      </aside>

      {/* Report content */}
      <div className="flex-1 overflow-y-auto min-w-0">
        <Outlet />
      </div>
    </div>
  );
}
