import type { UserRole } from "@/types";
import { create } from "zustand";

interface AppState {
  selectedPeriodId: string | null;
  companyName: string;
  userRole: UserRole;
  sidebarCollapsed: boolean;
  setSelectedPeriodId: (id: string | null) => void;
  setCompanyName: (name: string) => void;
  setUserRole: (role: UserRole) => void;
  toggleSidebar: () => void;
}

export const useAppStore = create<AppState>((set) => ({
  selectedPeriodId: null,
  companyName: "PT Nusantara Mandiri",
  userRole: "Owner",
  sidebarCollapsed: false,
  setSelectedPeriodId: (id) => set({ selectedPeriodId: id }),
  setCompanyName: (name) => set({ companyName: name }),
  setUserRole: (role) => set({ userRole: role }),
  toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
}));
