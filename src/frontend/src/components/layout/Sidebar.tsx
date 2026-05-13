import { Link, useLocation } from "@tanstack/react-router";
import {
  LayoutDashboard,
  Upload,
  FolderOpen,
  BarChart3,
  Info,
  Database,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useInternetIdentity } from "@/hooks/useInternetIdentity";
import { useGetCallerUserProfile } from "@/hooks/useQueries";

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

const NAV_ITEMS = [
  { to: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { to: "/upload", icon: Upload, label: "Upload" },
  { to: "/files", icon: FolderOpen, label: "File Manager" },
  { to: "/analytics", icon: BarChart3, label: "Analytics" },
  { to: "/about", icon: Info, label: "About System" },
];

export default function Sidebar({ open, onClose }: SidebarProps) {
  const location = useLocation();
  const { identity } = useInternetIdentity();
  const { data: profile } = useGetCallerUserProfile();

  const principal = identity?.getPrincipal().toString() ?? "";
  const shortPrincipal = principal
    ? `${principal.slice(0, 5)}...${principal.slice(-4)}`
    : "";
  const displayName = profile?.name ?? shortPrincipal ?? "User";
  const initials = displayName.slice(0, 2).toUpperCase();

  return (
    <>
      {/* Mobile overlay */}
      {open && (
        <button
          type="button"
          aria-label="Close sidebar"
          className="fixed inset-0 bg-black/50 z-40 lg:hidden w-full cursor-default"
          onClick={onClose}
          onKeyDown={(e) => e.key === "Escape" && onClose()}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed top-0 left-0 z-50 h-full w-64 flex flex-col",
          "bg-sidebar border-r border-sidebar-border",
          "transition-transform duration-300 ease-in-out",
          "lg:translate-x-0 lg:static lg:z-auto",
          open ? "translate-x-0" : "-translate-x-full"
        )}
      >
        {/* Logo */}
        <div className="flex items-center justify-between px-5 h-16 border-b border-sidebar-border shrink-0">
          <Link to="/" className="flex items-center gap-2.5" onClick={onClose}>
            <div className="w-7 h-7 rounded-lg bg-primary/20 flex items-center justify-center border border-primary/25">
              <Database className="w-3.5 h-3.5 text-primary" />
            </div>
            <span className="font-bold text-sidebar-foreground text-sm tracking-wider">
              DistFS
            </span>
          </Link>
          <button
            type="button"
            className="lg:hidden text-sidebar-foreground/50 hover:text-sidebar-foreground transition-colors"
            onClick={onClose}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-3 pt-4 space-y-0.5 overflow-y-auto">
          <p className="section-label px-3 mb-3 text-sidebar-foreground/35">
            Navigation
          </p>
          {NAV_ITEMS.map(({ to, icon: Icon, label }) => {
            const active = location.pathname === to;
            return (
              <Link
                key={to}
                to={to}
                onClick={onClose}
                className={cn(
                  "flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all duration-150",
                  active
                    ? "bg-sidebar-primary/15 text-sidebar-primary font-semibold"
                    : "text-sidebar-foreground/60 font-medium hover:bg-sidebar-accent hover:text-sidebar-foreground/90"
                )}
              >
                <Icon
                  className={cn(
                    "w-4 h-4 shrink-0 transition-colors",
                    active ? "text-sidebar-primary" : "text-sidebar-foreground/40"
                  )}
                />
                {label}
                {active && (
                  <div className="ml-auto w-1 h-1 rounded-full bg-sidebar-primary pulse-dot" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* User profile at bottom */}
        <div className="p-3 border-t border-sidebar-border shrink-0">
          <div className="flex items-center gap-3 px-3 py-2.5 rounded-lg bg-sidebar-accent/60">
            <div className="w-7 h-7 rounded-full bg-primary/20 border border-primary/25 flex items-center justify-center shrink-0">
              <span className="text-[10px] font-bold text-primary">
                {initials}
              </span>
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-sidebar-foreground truncate leading-tight">
                {displayName}
              </p>
              {shortPrincipal && (
                <p className="text-[10px] text-sidebar-foreground/40 font-mono truncate mt-0.5">
                  {shortPrincipal}
                </p>
              )}
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
