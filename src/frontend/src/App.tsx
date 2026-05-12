import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import {
  RouterProvider,
  createRootRoute,
  createRoute,
  createRouter,
  redirect,
} from "@tanstack/react-router";
import { Layout } from "./components/Layout";
import { LoadingSpinner } from "./components/ui/LoadingSpinner";
import AkunPage from "./pages/Akun";
import DashboardPage from "./pages/Dashboard";
import JurnalPage from "./pages/Jurnal";
import JurnalFormPage from "./pages/JurnalForm";
import ArusKasPage from "./pages/laporan/ArusKas";
import CaLKPage from "./pages/laporan/CaLK";
import LabaRugiPage from "./pages/laporan/LabaRugi";
import NeracaPage from "./pages/laporan/Neraca";
import NeracaSaldoPage from "./pages/laporan/NeracaSaldo";
import { LaporanLayout } from "./routes/laporan";

function LoginPage({ onLogin }: { onLogin: () => void }) {
  return (
    <div
      className="relative flex h-screen flex-col items-center justify-center gap-8 bg-background"
      data-ocid="login.page"
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage:
            "linear-gradient(oklch(0.65 0.18 180) 1px, transparent 1px), linear-gradient(90deg, oklch(0.65 0.18 180) 1px, transparent 1px)",
          backgroundSize: "60px 60px",
        }}
      />
      <div className="relative flex flex-col items-center gap-6 text-center">
        <div className="flex items-center gap-3">
          <div className="flex size-12 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-elevated">
            <span className="font-display text-xl font-bold">N</span>
          </div>
          <div className="text-left">
            <h1 className="font-display text-2xl font-bold text-foreground">
              NusaERP
            </h1>
            <p className="text-xs text-muted-foreground">
              Sistem Akuntansi Indonesia
            </p>
          </div>
        </div>
        <div className="w-80 rounded-xl border border-border bg-card p-6 shadow-elevated">
          <h2 className="mb-1 font-display text-lg font-semibold text-foreground">
            Masuk ke Akun Anda
          </h2>
          <p className="mb-6 text-xs text-muted-foreground">
            Gunakan Internet Identity untuk login yang aman dan
            terdesentralisasi.
          </p>
          <button
            type="button"
            onClick={onLogin}
            className="flex w-full items-center justify-center gap-2.5 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition-smooth hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            data-ocid="login.submit_button"
          >
            <svg
              className="size-4"
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z" />
            </svg>
            Masuk dengan Internet Identity
          </button>
          <p className="mt-4 text-center text-[10px] text-muted-foreground">
            Sesuai standar PSAK 201 &bull; Data terenkripsi di ICP
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span className="size-1.5 rounded-full bg-primary" />
          <span>Compliant dengan regulasi akuntansi Indonesia</span>
        </div>
      </div>
    </div>
  );
}

function AppShell() {
  const { isInitializing, isLoginSuccess, login } = useInternetIdentity();

  if (isInitializing) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <LoadingSpinner size="lg" label="Memuat NusaERP..." />
      </div>
    );
  }

  if (!isLoginSuccess) {
    return <LoginPage onLogin={login} />;
  }

  return <Layout />;
}

const rootRoute = createRootRoute({ component: AppShell });

function placeholder(title: string) {
  return function PlaceholderPage() {
    return (
      <div className="flex flex-col items-center justify-center gap-3 p-12 text-center">
        <div className="flex size-12 items-center justify-center rounded-xl border border-border bg-card">
          <span className="font-display text-xl">📋</span>
        </div>
        <h2 className="font-display text-lg font-semibold">{title}</h2>
        <p className="text-sm text-muted-foreground">
          Halaman ini sedang dalam pengembangan.
        </p>
      </div>
    );
  };
}

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: DashboardPage,
});
const akunRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/akun",
  component: AkunPage,
});
const jurnalRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/jurnal",
  component: JurnalPage,
});
const jurnalBaruRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/jurnal/baru",
  component: () => <JurnalFormPage mode="create" />,
});
const jurnalDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/jurnal/$id",
  component: function JurnalDetailRoute() {
    const { id } = jurnalDetailRoute.useParams();
    return <JurnalFormPage mode="view" id={id} />;
  },
});
// Laporan parent route with sub-navigation layout
const laporanParentRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/laporan",
  component: LaporanLayout,
});
const laporanIndexRoute = createRoute({
  getParentRoute: () => laporanParentRoute,
  path: "/",
  beforeLoad: () => {
    throw redirect({ to: "/laporan/neraca" });
  },
});
const neracaRoute = createRoute({
  getParentRoute: () => laporanParentRoute,
  path: "/neraca",
  component: NeracaPage,
});
const labaRugiRoute = createRoute({
  getParentRoute: () => laporanParentRoute,
  path: "/laba-rugi",
  component: LabaRugiPage,
});
const arusKasRoute = createRoute({
  getParentRoute: () => laporanParentRoute,
  path: "/arus-kas",
  component: ArusKasPage,
});
const calkRoute = createRoute({
  getParentRoute: () => laporanParentRoute,
  path: "/calk",
  component: CaLKPage,
});
const neracaSaldoRoute = createRoute({
  getParentRoute: () => laporanParentRoute,
  path: "/neraca-saldo",
  component: NeracaSaldoPage,
});
const pengaturanRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/pengaturan",
  component: placeholder("Pengaturan"),
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  akunRoute,
  jurnalRoute,
  jurnalBaruRoute,
  jurnalDetailRoute,
  laporanParentRoute.addChildren([
    laporanIndexRoute,
    neracaRoute,
    labaRugiRoute,
    arusKasRoute,
    calkRoute,
    neracaSaldoRoute,
  ]),
  pengaturanRoute,
]);

const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return <RouterProvider router={router} />;
}
