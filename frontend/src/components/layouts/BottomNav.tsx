
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Compass, Users, Gift, Bot } from "lucide-react";

const items = [
  { href: "/", label: "Home", icon: Home },
  { href: "/discover", label: "Discover", icon: Compass },
  { href: "/group-order", label: "Groups", icon: Users },
  { href: "/rewards", label: "Rewards", icon: Gift },
  { href: "/assistant", label: "AI", icon: Bot },
];

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 flex justify-around border-t border-gray-100 bg-white px-2 py-3 lg:hidden">
      {items.map((item) => {
        const Icon = item.icon;
        const active = pathname === item.href;

        return (
          <Link
            key={item.href}
            href={item.href}
            className={`flex flex-col items-center gap-1 text-[10px] font-semibold ${
              active ? "text-orange-500" : "text-gray-400"
            }`}
          >
            <Icon size={21} />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
