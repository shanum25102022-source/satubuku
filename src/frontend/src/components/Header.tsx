import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAppStore } from "@/store/appStore";
import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import { Bell, ChevronDown, Menu, User } from "lucide-react";
import { PeriodSelector } from "./PeriodSelector";

export function Header() {
  const { toggleSidebar, companyName, userRole } = useAppStore();
  const { isLoginSuccess, clear } = useInternetIdentity();

  return (
    <header
      data-ocid="app.header"
      className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-border bg-card/95 px-4 backdrop-blur-sm"
    >
      <Button
        variant="ghost"
        size="icon"
        className="shrink-0"
        onClick={toggleSidebar}
        aria-label="Toggle sidebar"
        data-ocid="sidebar.toggle"
        type="button"
      >
        <Menu className="size-4" />
      </Button>

      <PeriodSelector />

      <div className="flex-1" />

      <Button
        variant="ghost"
        size="icon"
        className="relative shrink-0"
        aria-label="Notifikasi"
        data-ocid="header.notifications_button"
        type="button"
      >
        <Bell className="size-4" />
        <span className="absolute right-1.5 top-1.5 size-1.5 rounded-full bg-accent" />
      </Button>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            type="button"
            className="flex h-8 items-center gap-2 rounded-md px-2 text-xs"
            data-ocid="header.user_menu"
          >
            <span className="flex size-6 items-center justify-center rounded-full bg-primary/20 text-xs font-semibold text-primary">
              <User className="size-3.5" />
            </span>
            <span className="hidden flex-col items-start sm:flex">
              <span className="font-medium leading-tight">{companyName}</span>
              <span className="text-[10px] leading-tight text-muted-foreground">
                {userRole}
              </span>
            </span>
            <ChevronDown className="size-3 text-muted-foreground" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="end"
          className="w-52"
          data-ocid="header.user_menu.dropdown_menu"
        >
          <DropdownMenuLabel className="text-xs">
            <div className="font-semibold">{companyName}</div>
            <div className="font-normal text-muted-foreground">{userRole}</div>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            className="text-xs"
            data-ocid="header.user_menu.profile_link"
          >
            Profil Saya
          </DropdownMenuItem>
          <DropdownMenuItem
            className="text-xs"
            data-ocid="header.user_menu.settings_link"
          >
            Pengaturan
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          {isLoginSuccess && (
            <DropdownMenuItem
              className="text-xs text-destructive focus:text-destructive"
              onClick={clear}
              data-ocid="header.logout_button"
            >
              Keluar
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  );
}
