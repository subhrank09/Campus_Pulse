
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Compass,
  Users,
  Gift,
  Bot,
  ChartNoAxesCombined,
  UtensilsCrossed,
  GraduationCap,
  X,
} from "lucide-react";

const navigation = [
  { label: "Overview", href: "/", icon: LayoutDashboard },
  { label: "Discover Food", href: "/discover", icon: Compass },
  { label: "Group Orders", href: "/group-order", icon: Users },
  { label: "Campus Rewards", href: "/rewards", icon: Gift },
  { label: "AI Food Assistant", href: "/assistant", icon: Bot },
  { label: "Business Insights", href: "/admin", icon: ChartNoAxesCombined },
];

interface SidebarProps {
  open?: boolean;
  onClose?: () => void;
}

export default function Sidebar({
  open = false,
  onClose,
}: SidebarProps) {
  const pathname = usePathname();

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed left-0 top-0 z-50 flex h-screen w-[260px] flex-col border-r border-orange-100 bg-white p-5 transition-transform duration-300 lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="mb-10 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="brand-gradient flex h-10 w-10 items-center justify-center rounded-xl text-white">
              <UtensilsCrossed size={22} />
            </div>
            <div>
              <h1 className="text-xl font-black tracking-tight">
                Campus<span className="text-orange-500">Pulse</span>
              </h1>
              <p className="text-[10px] font-semibold uppercase tracking-[2px] text-gray-400">
                Food ecosystem
              </p>
            </div>
          </Link>

          <button className="lg:hidden" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[2px] text-gray-400">
          Workspace
        </div>

        <nav className="flex-1 space-y-2">
          {navigation.map((item) => {
            const active =
              pathname === item.href ||
              (item.href !== "/" && pathname.startsWith(item.href));

            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                  active
                    ? "bg-orange-50 text-orange-600"
                    : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
                }`}
              >
                <Icon size={19} />
                {item.label}
                {active && (
                  <span className="ml-auto h-2 w-2 rounded-full bg-orange-500" />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="rounded-2xl bg-orange-50 p-4">
          <div className="mb-2 flex items-center gap-2 text-orange-600">
            <GraduationCap size={20} />
            <span className="text-xs font-bold">Campus Exclusive</span>
          </div>
          <p className="text-xs leading-relaxed text-gray-600">
            Better food, smarter savings and stronger campus communities.
          </p>
        </div>

        <p className="mt-5 text-center text-[10px] text-gray-400">
          CampusPulse · Prototype v1.0
        </p>
      </aside>
    </>
  );
}
