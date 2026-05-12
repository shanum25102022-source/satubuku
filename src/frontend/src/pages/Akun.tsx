import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useAccounts,
  useCreateAccount,
  useDeleteAccount,
  useUpdateAccount,
} from "@/hooks/useAccounts";
import type { Account, AccountNormalBalance, AccountType } from "@/types";
import {
  ChevronDown,
  ChevronRight,
  Pencil,
  Plus,
  Power,
  Search,
  X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

// ─── Constants ────────────────────────────────────────────────────────────────

const ACCOUNT_TYPES: AccountType[] = [
  "Aset",
  "Kewajiban",
  "Ekuitas",
  "Pendapatan",
  "Beban",
];

const PSAK_SUBTYPES: Record<AccountType, string[]> = {
  Aset: ["Aset Lancar", "Aset Tidak Lancar"],
  Kewajiban: ["Kewajiban Jangka Pendek", "Kewajiban Jangka Panjang"],
  Ekuitas: ["Ekuitas"],
  Pendapatan: ["Pendapatan", "Pendapatan Lain"],
  Beban: ["Beban Pokok", "Beban Operasional", "Beban Lain"],
};

const TYPE_COLORS: Record<AccountType, string> = {
  Aset: "bg-chart-1/15 text-chart-1 border-chart-1/30",
  Kewajiban: "bg-chart-5/15 text-chart-5 border-chart-5/30",
  Ekuitas: "bg-chart-2/15 text-chart-2 border-chart-2/30",
  Pendapatan: "bg-chart-3/15 text-chart-3 border-chart-3/30",
  Beban: "bg-destructive/15 text-destructive border-destructive/30",
};

const TYPE_HEADER_COLORS: Record<AccountType, string> = {
  Aset: "border-l-2 border-l-chart-1",
  Kewajiban: "border-l-2 border-l-chart-5",
  Ekuitas: "border-l-2 border-l-chart-2",
  Pendapatan: "border-l-2 border-l-chart-3",
  Beban: "border-l-2 border-l-destructive",
};

// ─── Seed Data ────────────────────────────────────────────────────────────────

const SEED_ACCOUNTS: Account[] = [
  // Aset Lancar
  {
    id: "1",
    code: "1-0001",
    name: "Kas",
    accountType: "Aset",
    normalBalance: "Debet",
    description: "Kas tunai perusahaan",
    isActive: true,
    parentId: null,
    balance: 0n,
  },
  {
    id: "2",
    code: "1-0002",
    name: "Bank BCA",
    accountType: "Aset",
    normalBalance: "Debet",
    description: "Rekening bank BCA",
    isActive: true,
    parentId: null,
    balance: 0n,
  },
  {
    id: "3",
    code: "1-0003",
    name: "Bank Mandiri",
    accountType: "Aset",
    normalBalance: "Debet",
    description: "Rekening bank Mandiri",
    isActive: true,
    parentId: null,
    balance: 0n,
  },
  {
    id: "4",
    code: "1-0004",
    name: "Piutang Usaha",
    accountType: "Aset",
    normalBalance: "Debet",
    description: "Piutang dari pelanggan",
    isActive: true,
    parentId: null,
    balance: 0n,
  },
  {
    id: "5",
    code: "1-0005",
    name: "Piutang Lain-lain",
    accountType: "Aset",
    normalBalance: "Debet",
    description: "Piutang bukan usaha",
    isActive: true,
    parentId: null,
    balance: 0n,
  },
  {
    id: "6",
    code: "1-0006",
    name: "Persediaan Barang",
    accountType: "Aset",
    normalBalance: "Debet",
    description: "Stok barang dagangan",
    isActive: true,
    parentId: null,
    balance: 0n,
  },
  {
    id: "7",
    code: "1-0007",
    name: "Persediaan Bahan Baku",
    accountType: "Aset",
    normalBalance: "Debet",
    description: "Bahan baku produksi",
    isActive: true,
    parentId: null,
    balance: 0n,
  },
  {
    id: "8",
    code: "1-0008",
    name: "Pajak Dibayar Dimuka",
    accountType: "Aset",
    normalBalance: "Debet",
    description: "PPN masukan & PPh",
    isActive: true,
    parentId: null,
    balance: 0n,
  },
  {
    id: "9",
    code: "1-0009",
    name: "Biaya Dibayar Dimuka",
    accountType: "Aset",
    normalBalance: "Debet",
    description: "Beban prepaid",
    isActive: true,
    parentId: null,
    balance: 0n,
  },
  {
    id: "10",
    code: "1-0010",
    name: "Uang Muka Pembelian",
    accountType: "Aset",
    normalBalance: "Debet",
    description: "Advance payment pembelian",
    isActive: true,
    parentId: null,
    balance: 0n,
  },
  // Aset Tidak Lancar
  {
    id: "11",
    code: "1-1001",
    name: "Tanah",
    accountType: "Aset",
    normalBalance: "Debet",
    description: "Tanah milik perusahaan",
    isActive: true,
    parentId: null,
    balance: 0n,
  },
  {
    id: "12",
    code: "1-1002",
    name: "Bangunan",
    accountType: "Aset",
    normalBalance: "Debet",
    description: "Gedung & bangunan",
    isActive: true,
    parentId: null,
    balance: 0n,
  },
  {
    id: "13",
    code: "1-1003",
    name: "Akumulasi Penyusutan Bangunan",
    accountType: "Aset",
    normalBalance: "Kredit",
    description: "Akum. penyusutan gedung",
    isActive: true,
    parentId: null,
    balance: 0n,
  },
  {
    id: "14",
    code: "1-1004",
    name: "Peralatan Kantor",
    accountType: "Aset",
    normalBalance: "Debet",
    description: "Furniture & perlengkapan kantor",
    isActive: true,
    parentId: null,
    balance: 0n,
  },
  {
    id: "15",
    code: "1-1005",
    name: "Akumulasi Penyusutan Peralatan",
    accountType: "Aset",
    normalBalance: "Kredit",
    description: "Akum. penyusutan peralatan",
    isActive: true,
    parentId: null,
    balance: 0n,
  },
  {
    id: "16",
    code: "1-1006",
    name: "Kendaraan",
    accountType: "Aset",
    normalBalance: "Debet",
    description: "Kendaraan operasional",
    isActive: true,
    parentId: null,
    balance: 0n,
  },
  {
    id: "17",
    code: "1-1007",
    name: "Akumulasi Penyusutan Kendaraan",
    accountType: "Aset",
    normalBalance: "Kredit",
    description: "Akum. penyusutan kendaraan",
    isActive: true,
    parentId: null,
    balance: 0n,
  },
  {
    id: "18",
    code: "1-1008",
    name: "Komputer & Perangkat Lunak",
    accountType: "Aset",
    normalBalance: "Debet",
    description: "Hardware & software",
    isActive: true,
    parentId: null,
    balance: 0n,
  },
  {
    id: "19",
    code: "1-1009",
    name: "Akumulasi Amortisasi Software",
    accountType: "Aset",
    normalBalance: "Kredit",
    description: "Akum. amortisasi software",
    isActive: false,
    parentId: null,
    balance: 0n,
  },
  {
    id: "20",
    code: "1-1010",
    name: "Investasi Jangka Panjang",
    accountType: "Aset",
    normalBalance: "Debet",
    description: "Investasi saham & obligasi",
    isActive: true,
    parentId: null,
    balance: 0n,
  },
  // Kewajiban Jangka Pendek
  {
    id: "21",
    code: "2-0001",
    name: "Utang Usaha",
    accountType: "Kewajiban",
    normalBalance: "Kredit",
    description: "Utang kepada pemasok",
    isActive: true,
    parentId: null,
    balance: 0n,
  },
  {
    id: "22",
    code: "2-0002",
    name: "Utang Pajak PPN",
    accountType: "Kewajiban",
    normalBalance: "Kredit",
    description: "PPN keluaran terutang",
    isActive: true,
    parentId: null,
    balance: 0n,
  },
  {
    id: "23",
    code: "2-0003",
    name: "Utang PPh 21",
    accountType: "Kewajiban",
    normalBalance: "Kredit",
    description: "Pajak penghasilan karyawan",
    isActive: true,
    parentId: null,
    balance: 0n,
  },
  {
    id: "24",
    code: "2-0004",
    name: "Utang Gaji",
    accountType: "Kewajiban",
    normalBalance: "Kredit",
    description: "Gaji karyawan belum dibayar",
    isActive: true,
    parentId: null,
    balance: 0n,
  },
  {
    id: "25",
    code: "2-0005",
    name: "Utang BPJS",
    accountType: "Kewajiban",
    normalBalance: "Kredit",
    description: "Iuran BPJS terutang",
    isActive: true,
    parentId: null,
    balance: 0n,
  },
  {
    id: "26",
    code: "2-0006",
    name: "Uang Muka Pelanggan",
    accountType: "Kewajiban",
    normalBalance: "Kredit",
    description: "Deposit dari pelanggan",
    isActive: true,
    parentId: null,
    balance: 0n,
  },
  {
    id: "27",
    code: "2-0007",
    name: "Biaya Akrual",
    accountType: "Kewajiban",
    normalBalance: "Kredit",
    description: "Beban akrual belum dibayar",
    isActive: true,
    parentId: null,
    balance: 0n,
  },
  // Kewajiban Jangka Panjang
  {
    id: "28",
    code: "2-1001",
    name: "Utang Bank Jangka Panjang",
    accountType: "Kewajiban",
    normalBalance: "Kredit",
    description: "Pinjaman bank > 1 tahun",
    isActive: true,
    parentId: null,
    balance: 0n,
  },
  {
    id: "29",
    code: "2-1002",
    name: "Utang Leasing",
    accountType: "Kewajiban",
    normalBalance: "Kredit",
    description: "Sewa guna usaha",
    isActive: true,
    parentId: null,
    balance: 0n,
  },
  {
    id: "30",
    code: "2-1003",
    name: "Utang Obligasi",
    accountType: "Kewajiban",
    normalBalance: "Kredit",
    description: "Surat utang jangka panjang",
    isActive: false,
    parentId: null,
    balance: 0n,
  },
  // Ekuitas
  {
    id: "31",
    code: "3-0001",
    name: "Modal Disetor",
    accountType: "Ekuitas",
    normalBalance: "Kredit",
    description: "Modal saham yang disetor",
    isActive: true,
    parentId: null,
    balance: 0n,
  },
  {
    id: "32",
    code: "3-0002",
    name: "Laba Ditahan",
    accountType: "Ekuitas",
    normalBalance: "Kredit",
    description: "Akumulasi laba periode lalu",
    isActive: true,
    parentId: null,
    balance: 0n,
  },
  {
    id: "33",
    code: "3-0003",
    name: "Laba Periode Berjalan",
    accountType: "Ekuitas",
    normalBalance: "Kredit",
    description: "Laba/rugi tahun ini",
    isActive: true,
    parentId: null,
    balance: 0n,
  },
  {
    id: "34",
    code: "3-0004",
    name: "Prive Pemilik",
    accountType: "Ekuitas",
    normalBalance: "Debet",
    description: "Pengambilan pribadi pemilik",
    isActive: true,
    parentId: null,
    balance: 0n,
  },
  {
    id: "35",
    code: "3-0005",
    name: "Tambahan Modal Disetor",
    accountType: "Ekuitas",
    normalBalance: "Kredit",
    description: "Agio saham",
    isActive: true,
    parentId: null,
    balance: 0n,
  },
  // Pendapatan
  {
    id: "36",
    code: "4-0001",
    name: "Pendapatan Penjualan",
    accountType: "Pendapatan",
    normalBalance: "Kredit",
    description: "Hasil penjualan produk",
    isActive: true,
    parentId: null,
    balance: 0n,
  },
  {
    id: "37",
    code: "4-0002",
    name: "Pendapatan Jasa",
    accountType: "Pendapatan",
    normalBalance: "Kredit",
    description: "Hasil jasa layanan",
    isActive: true,
    parentId: null,
    balance: 0n,
  },
  {
    id: "38",
    code: "4-0003",
    name: "Retur & Potongan Penjualan",
    accountType: "Pendapatan",
    normalBalance: "Debet",
    description: "Pengurang pendapatan penjualan",
    isActive: true,
    parentId: null,
    balance: 0n,
  },
  {
    id: "39",
    code: "4-0004",
    name: "Diskon Penjualan",
    accountType: "Pendapatan",
    normalBalance: "Debet",
    description: "Potongan harga kepada pelanggan",
    isActive: true,
    parentId: null,
    balance: 0n,
  },
  // Pendapatan Lain
  {
    id: "40",
    code: "4-1001",
    name: "Pendapatan Bunga",
    accountType: "Pendapatan",
    normalBalance: "Kredit",
    description: "Bunga deposito & jasa giro",
    isActive: true,
    parentId: null,
    balance: 0n,
  },
  {
    id: "41",
    code: "4-1002",
    name: "Keuntungan Penjualan Aset",
    accountType: "Pendapatan",
    normalBalance: "Kredit",
    description: "Gain on disposal of assets",
    isActive: true,
    parentId: null,
    balance: 0n,
  },
  {
    id: "42",
    code: "4-1003",
    name: "Pendapatan Sewa",
    accountType: "Pendapatan",
    normalBalance: "Kredit",
    description: "Penerimaan sewa ruang/aset",
    isActive: false,
    parentId: null,
    balance: 0n,
  },
  // Beban Pokok
  {
    id: "43",
    code: "5-0001",
    name: "Harga Pokok Penjualan",
    accountType: "Beban",
    normalBalance: "Debet",
    description: "Cost of goods sold",
    isActive: true,
    parentId: null,
    balance: 0n,
  },
  {
    id: "44",
    code: "5-0002",
    name: "Biaya Bahan Baku",
    accountType: "Beban",
    normalBalance: "Debet",
    description: "Bahan langsung produksi",
    isActive: true,
    parentId: null,
    balance: 0n,
  },
  {
    id: "45",
    code: "5-0003",
    name: "Biaya Tenaga Kerja Langsung",
    accountType: "Beban",
    normalBalance: "Debet",
    description: "Upah langsung produksi",
    isActive: true,
    parentId: null,
    balance: 0n,
  },
  {
    id: "46",
    code: "5-0004",
    name: "Biaya Overhead Produksi",
    accountType: "Beban",
    normalBalance: "Debet",
    description: "Overhead pabrik",
    isActive: true,
    parentId: null,
    balance: 0n,
  },
  // Beban Operasional
  {
    id: "47",
    code: "5-1001",
    name: "Beban Gaji Karyawan",
    accountType: "Beban",
    normalBalance: "Debet",
    description: "Gaji & upah karyawan",
    isActive: true,
    parentId: null,
    balance: 0n,
  },
  {
    id: "48",
    code: "5-1002",
    name: "Beban BPJS Ketenagakerjaan",
    accountType: "Beban",
    normalBalance: "Debet",
    description: "Iuran BPJS tanggungan perusahaan",
    isActive: true,
    parentId: null,
    balance: 0n,
  },
  {
    id: "49",
    code: "5-1003",
    name: "Beban Sewa Kantor",
    accountType: "Beban",
    normalBalance: "Debet",
    description: "Biaya sewa tempat usaha",
    isActive: true,
    parentId: null,
    balance: 0n,
  },
  {
    id: "50",
    code: "5-1004",
    name: "Beban Listrik & Air",
    accountType: "Beban",
    normalBalance: "Debet",
    description: "Utilitas kantor",
    isActive: true,
    parentId: null,
    balance: 0n,
  },
  {
    id: "51",
    code: "5-1005",
    name: "Beban Telepon & Internet",
    accountType: "Beban",
    normalBalance: "Debet",
    description: "Komunikasi & internet",
    isActive: true,
    parentId: null,
    balance: 0n,
  },
  {
    id: "52",
    code: "5-1006",
    name: "Beban Penyusutan",
    accountType: "Beban",
    normalBalance: "Debet",
    description: "Depresiasi aset tetap",
    isActive: true,
    parentId: null,
    balance: 0n,
  },
  {
    id: "53",
    code: "5-1007",
    name: "Beban Pemasaran & Iklan",
    accountType: "Beban",
    normalBalance: "Debet",
    description: "Marketing dan promosi",
    isActive: true,
    parentId: null,
    balance: 0n,
  },
  {
    id: "54",
    code: "5-1008",
    name: "Beban Perjalanan Dinas",
    accountType: "Beban",
    normalBalance: "Debet",
    description: "Biaya perjalanan bisnis",
    isActive: true,
    parentId: null,
    balance: 0n,
  },
  {
    id: "55",
    code: "5-1009",
    name: "Beban Alat Tulis Kantor",
    accountType: "Beban",
    normalBalance: "Debet",
    description: "Perlengkapan ATK",
    isActive: true,
    parentId: null,
    balance: 0n,
  },
  {
    id: "56",
    code: "5-1010",
    name: "Beban Pemeliharaan Aset",
    accountType: "Beban",
    normalBalance: "Debet",
    description: "Perbaikan & perawatan",
    isActive: true,
    parentId: null,
    balance: 0n,
  },
  // Beban Lain
  {
    id: "57",
    code: "5-2001",
    name: "Beban Bunga Pinjaman",
    accountType: "Beban",
    normalBalance: "Debet",
    description: "Bunga utang bank",
    isActive: true,
    parentId: null,
    balance: 0n,
  },
  {
    id: "58",
    code: "5-2002",
    name: "Beban Pajak Penghasilan",
    accountType: "Beban",
    normalBalance: "Debet",
    description: "PPh badan terutang",
    isActive: true,
    parentId: null,
    balance: 0n,
  },
  {
    id: "59",
    code: "5-2003",
    name: "Kerugian Penjualan Aset",
    accountType: "Beban",
    normalBalance: "Debet",
    description: "Loss on disposal of assets",
    isActive: true,
    parentId: null,
    balance: 0n,
  },
  {
    id: "60",
    code: "5-2004",
    name: "Beban Lain-lain",
    accountType: "Beban",
    normalBalance: "Debet",
    description: "Pengeluaran di luar klasifikasi",
    isActive: true,
    parentId: null,
    balance: 0n,
  },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatBalance(amount: bigint): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(amount));
}

// ─── Form Modal ───────────────────────────────────────────────────────────────

interface AccountFormData {
  code: string;
  name: string;
  accountType: AccountType;
  normalBalance: AccountNormalBalance;
  description: string;
  parentId: string;
}

const defaultForm: AccountFormData = {
  code: "",
  name: "",
  accountType: "Aset",
  normalBalance: "Debet",
  description: "",
  parentId: "",
};

interface AccountFormModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: AccountFormData) => void;
  initial?: Account | null;
  accounts: Account[];
  isLoading?: boolean;
}

function AccountFormModal({
  open,
  onClose,
  onSubmit,
  initial,
  accounts,
  isLoading,
}: AccountFormModalProps) {
  const [form, setForm] = useState<AccountFormData>(
    initial
      ? {
          code: initial.code,
          name: initial.name,
          accountType: initial.accountType,
          normalBalance: initial.normalBalance,
          description: initial.description,
          parentId: initial.parentId ?? "__none__",
        }
      : defaultForm,
  );

  // Sync form when initial changes
  useEffect(() => {
    if (initial) {
      setForm({
        code: initial.code,
        name: initial.name,
        accountType: initial.accountType,
        normalBalance: initial.normalBalance,
        description: initial.description,
        parentId: initial.parentId ?? "__none__",
      });
    } else {
      setForm({ ...defaultForm, parentId: "__none__" });
    }
  }, [initial]);

  function handle(field: keyof AccountFormData, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  const isEdit = !!initial;
  const parentOptions = accounts.filter((a) => a.id !== initial?.id);

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent
        className="max-w-md bg-card border-border"
        data-ocid="akun.dialog"
      >
        <DialogHeader>
          <DialogTitle className="font-display text-base font-semibold">
            {isEdit ? "Edit Akun" : "Tambah Akun Baru"}
          </DialogTitle>
        </DialogHeader>
        <div className="grid gap-3 py-2">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground">
                Kode Akun *
              </Label>
              <Input
                data-ocid="akun.code.input"
                placeholder="Mis: 1-0001"
                value={form.code}
                onChange={(e) => handle("code", e.target.value)}
                className="font-mono text-sm h-8"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground">
                Tipe Akun *
              </Label>
              <Select
                value={form.accountType}
                onValueChange={(v) => handle("accountType", v)}
              >
                <SelectTrigger
                  className="h-8 text-sm"
                  data-ocid="akun.type.select"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ACCOUNT_TYPES.map((t) => (
                    <SelectItem key={t} value={t}>
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">Nama Akun *</Label>
            <Input
              data-ocid="akun.name.input"
              placeholder="Mis: Kas Tunai Kantor"
              value={form.name}
              onChange={(e) => handle("name", e.target.value)}
              className="text-sm h-8"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground">
                Saldo Normal *
              </Label>
              <Select
                value={form.normalBalance}
                onValueChange={(v) => handle("normalBalance", v)}
              >
                <SelectTrigger
                  className="h-8 text-sm"
                  data-ocid="akun.balance.select"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Debet">Debet</SelectItem>
                  <SelectItem value="Kredit">Kredit</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground">
                Akun Induk
              </Label>
              <Select
                value={form.parentId}
                onValueChange={(v) => handle("parentId", v)}
              >
                <SelectTrigger
                  className="h-8 text-sm"
                  data-ocid="akun.parent.select"
                >
                  <SelectValue placeholder="— Tidak ada —" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="__none__">— Tidak ada —</SelectItem>
                  {parentOptions.map((a) => (
                    <SelectItem key={a.id} value={a.id}>
                      <span className="font-mono text-xs">{a.code}</span>{" "}
                      {a.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">Keterangan</Label>
            <Input
              data-ocid="akun.desc.input"
              placeholder="Opsional"
              value={form.description}
              onChange={(e) => handle("description", e.target.value)}
              className="text-sm h-8"
            />
          </div>
        </div>
        <DialogFooter className="gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            data-ocid="akun.cancel_button"
          >
            <X className="size-3.5 mr-1" />
            Batal
          </Button>
          <Button
            type="button"
            size="sm"
            disabled={!form.code.trim() || !form.name.trim() || isLoading}
            onClick={() => onSubmit(form)}
            data-ocid="akun.submit_button"
          >
            {isLoading
              ? "Menyimpan..."
              : isEdit
                ? "Simpan Perubahan"
                : "Tambah Akun"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── Toggle Confirm Modal ─────────────────────────────────────────────────────

interface ToggleConfirmProps {
  account: Account | null;
  onClose: () => void;
  onConfirm: () => void;
  isLoading?: boolean;
}

function ToggleConfirmDialog({
  account,
  onClose,
  onConfirm,
  isLoading,
}: ToggleConfirmProps) {
  if (!account) return null;
  const isDeactivate = account.isActive;
  return (
    <AlertDialog open={!!account} onOpenChange={(v) => !v && onClose()}>
      <AlertDialogContent
        className="bg-card border-border"
        data-ocid="akun.toggle.dialog"
      >
        <AlertDialogHeader>
          <AlertDialogTitle className="font-display text-base">
            {isDeactivate ? "Nonaktifkan Akun?" : "Aktifkan Akun?"}
          </AlertDialogTitle>
          <AlertDialogDescription className="text-sm text-muted-foreground">
            Akun{" "}
            <span className="font-mono font-semibold text-foreground">
              {account.code}
            </span>{" "}
            <span className="font-semibold text-foreground">
              {account.name}
            </span>{" "}
            akan {isDeactivate ? "dinonaktifkan" : "diaktifkan kembali"}.
            Lanjutkan?
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel
            onClick={onClose}
            data-ocid="akun.toggle.cancel_button"
          >
            Batal
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={onConfirm}
            disabled={isLoading}
            className={
              isDeactivate
                ? "bg-destructive text-destructive-foreground hover:bg-destructive/90"
                : ""
            }
            data-ocid="akun.toggle.confirm_button"
          >
            {isLoading
              ? "Memproses..."
              : isDeactivate
                ? "Nonaktifkan"
                : "Aktifkan"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

// ─── Account Row ──────────────────────────────────────────────────────────────

interface AccountRowProps {
  account: Account;
  index: number;
  onEdit: (a: Account) => void;
  onToggle: (a: Account) => void;
}

function AccountRow({ account, index, onEdit, onToggle }: AccountRowProps) {
  return (
    <tr
      className={`group border-b border-border/50 transition-colors hover:bg-muted/30 ${!account.isActive ? "opacity-50" : ""}`}
      data-ocid={`akun.item.${index}`}
    >
      <td className="px-3 py-2">
        <span className="font-mono text-xs text-primary">{account.code}</span>
      </td>
      <td className="px-3 py-2">
        <div className="flex flex-col min-w-0">
          <span className="text-sm font-medium text-foreground truncate">
            {account.name}
          </span>
          {account.description && (
            <span className="text-[10px] text-muted-foreground truncate">
              {account.description}
            </span>
          )}
        </div>
      </td>
      <td className="px-3 py-2">
        <Badge
          variant="outline"
          className={`text-[10px] px-1.5 py-0 ${TYPE_COLORS[account.accountType]}`}
        >
          {account.accountType}
        </Badge>
      </td>
      <td className="px-3 py-2">
        <span
          className={`font-mono text-xs ${account.normalBalance === "Debet" ? "text-chart-1" : "text-chart-5"}`}
        >
          {account.normalBalance}
        </span>
      </td>
      <td className="px-3 py-2 text-right">
        <span className="font-mono text-xs text-muted-foreground">
          {formatBalance(account.balance)}
        </span>
      </td>
      <td className="px-3 py-2">
        <Badge
          variant="outline"
          className={`text-[10px] px-1.5 py-0 ${
            account.isActive
              ? "bg-chart-3/10 text-chart-3 border-chart-3/30"
              : "bg-muted text-muted-foreground border-border"
          }`}
        >
          {account.isActive ? "Aktif" : "Nonaktif"}
        </Badge>
      </td>
      <td className="px-3 py-2">
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            type="button"
            onClick={() => onEdit(account)}
            className="flex size-6 items-center justify-center rounded text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
            aria-label="Edit akun"
            data-ocid={`akun.edit_button.${index}`}
          >
            <Pencil className="size-3" />
          </button>
          <button
            type="button"
            onClick={() => onToggle(account)}
            className={`flex size-6 items-center justify-center rounded transition-colors ${
              account.isActive
                ? "text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                : "text-muted-foreground hover:bg-chart-3/10 hover:text-chart-3"
            }`}
            aria-label={account.isActive ? "Nonaktifkan" : "Aktifkan"}
            data-ocid={`akun.toggle.${index}`}
          >
            <Power className="size-3" />
          </button>
        </div>
      </td>
    </tr>
  );
}

// ─── Type Group ───────────────────────────────────────────────────────────────

interface TypeGroupProps {
  type: AccountType;
  accounts: Account[];
  defaultOpen?: boolean;
  onEdit: (a: Account) => void;
  onToggle: (a: Account) => void;
  globalIndex: { current: number };
}

function TypeGroup({
  type,
  accounts,
  defaultOpen = true,
  onEdit,
  onToggle,
  globalIndex,
}: TypeGroupProps) {
  const [open, setOpen] = useState(defaultOpen);
  const subtypes = PSAK_SUBTYPES[type];

  return (
    <div className="mb-1" data-ocid={`akun.group.${type.toLowerCase()}`}>
      {/* Group Header */}
      <button
        type="button"
        onClick={() => setOpen((p) => !p)}
        className={`flex w-full items-center gap-2 px-3 py-2 bg-card/80 hover:bg-muted/50 transition-colors ${TYPE_HEADER_COLORS[type]}`}
        data-ocid={`akun.group_toggle.${type.toLowerCase()}`}
      >
        {open ? (
          <ChevronDown className="size-3.5 text-muted-foreground flex-shrink-0" />
        ) : (
          <ChevronRight className="size-3.5 text-muted-foreground flex-shrink-0" />
        )}
        <span className="font-display text-xs font-bold uppercase tracking-wider text-foreground">
          {type}
        </span>
        <Badge
          variant="outline"
          className={`ml-1 text-[10px] px-1.5 py-0 ${TYPE_COLORS[type]}`}
        >
          {accounts.length}
        </Badge>
        <span className="ml-auto text-[10px] text-muted-foreground">
          {subtypes.join(" · ")}
        </span>
      </button>

      {/* Accounts Table */}
      {open && (
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <tbody>
              {accounts.map((account) => {
                const idx = ++globalIndex.current;
                return (
                  <AccountRow
                    key={account.id}
                    account={account}
                    index={idx}
                    onEdit={onEdit}
                    onToggle={onToggle}
                  />
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function AkunPage() {
  const { data: backendAccounts, isLoading } = useAccounts();
  const createAccount = useCreateAccount();
  const updateAccount = useUpdateAccount();
  const deleteAccount = useDeleteAccount();

  const accounts = useMemo(() => {
    if (backendAccounts && backendAccounts.length > 0) return backendAccounts;
    return SEED_ACCOUNTS;
  }, [backendAccounts]);

  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<AccountType | "Semua">("Semua");
  const [showInactive, setShowInactive] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [editAccount, setEditAccount] = useState<Account | null>(null);
  const [toggleAccount, setToggleAccount] = useState<Account | null>(null);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return accounts.filter((a) => {
      if (!showInactive && !a.isActive) return false;
      if (typeFilter !== "Semua" && a.accountType !== typeFilter) return false;
      if (
        q &&
        !a.code.toLowerCase().includes(q) &&
        !a.name.toLowerCase().includes(q)
      )
        return false;
      return true;
    });
  }, [accounts, search, typeFilter, showInactive]);

  const grouped = useMemo(() => {
    const map: Partial<Record<AccountType, Account[]>> = {};
    for (const a of filtered) {
      if (!map[a.accountType]) map[a.accountType] = [];
      map[a.accountType]!.push(a);
    }
    return map;
  }, [filtered]);

  const stats = useMemo(
    () => ({
      total: accounts.length,
      active: accounts.filter((a) => a.isActive).length,
      inactive: accounts.filter((a) => !a.isActive).length,
    }),
    [accounts],
  );

  const handleEdit = useCallback((a: Account) => {
    setEditAccount(a);
    setFormOpen(true);
  }, []);

  const handleFormSubmit = useCallback(
    async (data: AccountFormData) => {
      try {
        if (editAccount) {
          await updateAccount.mutateAsync({
            id: editAccount.id,
            data: {
              code: data.code,
              name: data.name,
              accountType: data.accountType,
              normalBalance: data.normalBalance,
              description: data.description,
              parentId:
                data.parentId && data.parentId !== "__none__"
                  ? data.parentId
                  : null,
            },
          });
          toast.success("Akun berhasil diperbarui");
        } else {
          await createAccount.mutateAsync({
            code: data.code,
            name: data.name,
            accountType: data.accountType,
            normalBalance: data.normalBalance,
            description: data.description,
            parentId:
              data.parentId && data.parentId !== "__none__"
                ? data.parentId
                : null,
            isActive: true,
          });
          toast.success("Akun baru berhasil ditambahkan");
        }
        setFormOpen(false);
        setEditAccount(null);
      } catch {
        toast.error("Gagal menyimpan akun. Coba lagi.");
      }
    },
    [editAccount, createAccount, updateAccount],
  );

  const handleToggle = useCallback(async () => {
    if (!toggleAccount) return;
    try {
      await deleteAccount.mutateAsync(toggleAccount.id);
      toast.success(
        `Akun ${toggleAccount.isActive ? "dinonaktifkan" : "diaktifkan"} berhasil`,
      );
      setToggleAccount(null);
    } catch {
      toast.error("Gagal mengubah status akun");
    }
  }, [toggleAccount, deleteAccount]);

  const globalIndex = { current: 0 };

  return (
    <div className="flex flex-col h-full" data-ocid="akun.page">
      {/* Page Header */}
      <div className="border-b border-border bg-card/60 px-6 py-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-lg font-bold text-foreground">
              Bagan Akun
            </h1>
            <p className="text-xs text-muted-foreground">
              Chart of Accounts · PSAK 201
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-3 rounded-lg border border-border bg-background px-3 py-1.5">
              <div className="text-center">
                <div className="font-mono text-sm font-bold text-foreground">
                  {stats.total}
                </div>
                <div className="text-[9px] text-muted-foreground">Total</div>
              </div>
              <div className="w-px h-6 bg-border" />
              <div className="text-center">
                <div className="font-mono text-sm font-bold text-chart-3">
                  {stats.active}
                </div>
                <div className="text-[9px] text-muted-foreground">Aktif</div>
              </div>
              <div className="w-px h-6 bg-border" />
              <div className="text-center">
                <div className="font-mono text-sm font-bold text-muted-foreground">
                  {stats.inactive}
                </div>
                <div className="text-[9px] text-muted-foreground">Nonaktif</div>
              </div>
            </div>
            <Button
              size="sm"
              onClick={() => {
                setEditAccount(null);
                setFormOpen(true);
              }}
              className="gap-1.5"
              data-ocid="akun.add_button"
            >
              <Plus className="size-3.5" />
              Tambah Akun
            </Button>
          </div>
        </div>

        {/* Filters */}
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-48">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
            <Input
              data-ocid="akun.search_input"
              placeholder="Cari kode atau nama akun…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-8 h-8 text-sm"
            />
          </div>
          <div className="flex items-center gap-1">
            {(["Semua", ...ACCOUNT_TYPES] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTypeFilter(t)}
                className={`px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                  typeFilter === t
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground hover:bg-muted/80"
                }`}
                data-ocid={`akun.filter.${t.toLowerCase()}`}
              >
                {t}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setShowInactive((p) => !p)}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium transition-colors ${
              showInactive
                ? "bg-muted text-foreground"
                : "bg-muted text-muted-foreground"
            }`}
            data-ocid="akun.show_inactive.toggle"
          >
            <div
              className={`size-3.5 rounded-sm border transition-colors ${
                showInactive ? "bg-primary border-primary" : "border-border"
              }`}
            />
            Tampilkan Nonaktif
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="flex-1 overflow-y-auto">
        {/* Sticky Column Headers */}
        <div className="sticky top-0 z-10 border-b border-border bg-muted/80 backdrop-blur-sm">
          <table className="w-full">
            <thead>
              <tr>
                <th className="px-3 py-2 text-left text-[10px] font-semibold uppercase tracking-wider text-muted-foreground w-24">
                  Kode Akun
                </th>
                <th className="px-3 py-2 text-left text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Nama Akun
                </th>
                <th className="px-3 py-2 text-left text-[10px] font-semibold uppercase tracking-wider text-muted-foreground w-28">
                  Tipe Akun
                </th>
                <th className="px-3 py-2 text-left text-[10px] font-semibold uppercase tracking-wider text-muted-foreground w-24">
                  Saldo Normal
                </th>
                <th className="px-3 py-2 text-right text-[10px] font-semibold uppercase tracking-wider text-muted-foreground w-36">
                  Saldo
                </th>
                <th className="px-3 py-2 text-left text-[10px] font-semibold uppercase tracking-wider text-muted-foreground w-20">
                  Status
                </th>
                <th className="px-3 py-2 w-16" />
              </tr>
            </thead>
          </table>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="p-4 space-y-2" data-ocid="akun.loading_state">
            {["a", "b", "c", "d", "e", "f", "g", "h"].map((k) => (
              <Skeleton key={k} className="h-9 w-full rounded" />
            ))}
          </div>
        )}

        {/* Empty State */}
        {!isLoading && filtered.length === 0 && (
          <div
            className="flex flex-col items-center justify-center gap-3 py-16 text-center"
            data-ocid="akun.empty_state"
          >
            <div className="flex size-12 items-center justify-center rounded-xl border border-border bg-card">
              <Search className="size-5 text-muted-foreground" />
            </div>
            <div>
              <p className="font-medium text-sm text-foreground">
                Tidak ada akun ditemukan
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Coba ubah filter atau kata kunci pencarian
              </p>
            </div>
          </div>
        )}

        {/* Grouped Accounts */}
        {!isLoading && filtered.length > 0 && (
          <div>
            {ACCOUNT_TYPES.map((type) => {
              const typeAccounts = grouped[type];
              if (!typeAccounts || typeAccounts.length === 0) return null;
              return (
                <TypeGroup
                  key={type}
                  type={type}
                  accounts={typeAccounts}
                  defaultOpen={true}
                  onEdit={handleEdit}
                  onToggle={setToggleAccount}
                  globalIndex={globalIndex}
                />
              );
            })}
          </div>
        )}
      </div>

      {/* Modals */}
      <AccountFormModal
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditAccount(null);
        }}
        onSubmit={handleFormSubmit}
        initial={editAccount}
        accounts={accounts}
        isLoading={createAccount.isPending || updateAccount.isPending}
      />
      <ToggleConfirmDialog
        account={toggleAccount}
        onClose={() => setToggleAccount(null)}
        onConfirm={handleToggle}
        isLoading={deleteAccount.isPending}
      />
    </div>
  );
}
