
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Bell,
  MapPin,
  Menu,
  Search,
  User,
  Gift,
  Bot,
  ChartNoAxesCombined,
  LogOut,
  CheckCheck,
  X,
} from "lucide-react";

import { campusInfo } from "@/data/campus";

interface HeaderProps {
  onMenuClick?: () => void;
}

const initialNotifications = [
  {
    id: 1,
    title: "Group ordering is live!",
    description: "Join your campus friends for shared orders.",
    time: "Just now",
    read: false,
  },
  {
    id: 2,
    title: "New student offers",
    description: "Check out the latest campus deals.",
    time: "1 hour ago",
    read: false,
  },
  {
    id: 3,
    title: "Welcome to CampusPulse",
    description: "Explore your campus food ecosystem.",
    time: "Yesterday",
    read: true,
  },
];

export default function Header({ onMenuClick }: HeaderProps) {
  const router = useRouter();

  const [search, setSearch] = useState("");
  const [notifications, setNotifications] = useState(initialNotifications);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;

  function handleSearch(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const query = search.trim();

    if (!query) {
      router.push("/discover");
      return;
    }

    router.push(`/discover?search=${encodeURIComponent(query)}`);

    setShowNotifications(false);
    setShowProfile(false);
  }

  function markAllRead() {
    setNotifications((previous) =>
      previous.map((notification) => ({
        ...notification,
        read: true,
      }))
    );
  }

  function openPage(path: string) {
    router.push(path);
    setShowNotifications(false);
    setShowProfile(false);
  }

  return (
    <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-orange-100 bg-white/95 px-4 backdrop-blur md:px-8">

      {/* Campus information */}
      <div className="flex shrink-0 items-center gap-3">
        <button
          onClick={onMenuClick}
          aria-label="Open navigation"
          className="rounded-lg p-2 hover:bg-gray-100 lg:hidden"
        >
          <Menu size={22} />
        </button>

        <div>
          <div className="flex items-center gap-1 text-xs text-gray-500">
            <MapPin size={13} className="text-orange-500" />
            Your campus
          </div>

          <p className="text-sm font-bold text-gray-800">
            {campusInfo.name}
          </p>
        </div>
      </div>

      {/* Functional global search */}
      <form
        onSubmit={handleSearch}
        className="mx-4 hidden w-full max-w-sm items-center gap-2 rounded-xl border border-gray-200 bg-gray-50 px-3 py-2 transition focus-within:border-orange-400 focus-within:bg-white md:flex"
      >
        <button type="submit" aria-label="Search">
          <Search size={18} className="text-gray-400" />
        </button>

        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search food, restaurants..."
          className="w-full bg-transparent text-sm outline-none"
        />

        {search && (
          <button
            type="button"
            onClick={() => setSearch("")}
            aria-label="Clear search"
          >
            <X size={15} className="text-gray-400" />
          </button>
        )}
      </form>

      {/* Right actions */}
      <div className="flex shrink-0 items-center gap-3">

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => {
              setShowNotifications(!showNotifications);
              setShowProfile(false);
            }}
            aria-label="Notifications"
            aria-expanded={showNotifications}
            className="relative rounded-full bg-gray-50 p-2.5 text-gray-600 transition hover:bg-orange-50"
          >
            <Bell size={19} />

            {unreadCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-orange-500 px-1 text-[9px] font-bold text-white">
                {unreadCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 top-14 z-50 w-[320px] overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-xl sm:w-[360px]">

              <div className="flex items-center justify-between border-b border-gray-100 p-4">
                <div>
                  <h3 className="font-bold text-gray-900">
                    Notifications
                  </h3>
                  <p className="text-xs text-gray-400">
                    {unreadCount} unread notifications
                  </p>
                </div>

                <button
                  onClick={markAllRead}
                  className="flex items-center gap-1 text-xs font-semibold text-orange-600 hover:text-orange-700"
                >
                  <CheckCheck size={14} />
                  Mark all read
                </button>
              </div>

              <div className="max-h-[350px] overflow-y-auto">
                {notifications.map((notification) => (
                  <button
                    key={notification.id}
                    onClick={() =>
                      setNotifications((previous) =>
                        previous.map((item) =>
                          item.id === notification.id
                            ? { ...item, read: true }
                            : item
                        )
                      )
                    }
                    className="flex w-full items-start gap-3 border-b border-gray-50 p-4 text-left transition hover:bg-orange-50/50"
                  >
                    <span
                      className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${
                        notification.read
                          ? "bg-gray-200"
                          : "bg-orange-500"
                      }`}
                    />

                    <div className="flex-1">
                      <p className="text-sm font-bold text-gray-800">
                        {notification.title}
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        {notification.description}
                      </p>
                      <p className="mt-2 text-[10px] text-gray-400">
                        {notification.time}
                      </p>
                    </div>
                  </button>
                ))}
              </div>

              <button
                onClick={() => setShowNotifications(false)}
                className="w-full p-3 text-center text-xs font-bold text-orange-600 hover:bg-orange-50"
              >
                Close notifications
              </button>
            </div>
          )}
        </div>

        {/* Profile */}
        <div className="relative">
          <button
            onClick={() => {
              setShowProfile(!showProfile);
              setShowNotifications(false);
            }}
            aria-label="Open profile menu"
            aria-expanded={showProfile}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-100 font-bold text-orange-600 transition hover:bg-orange-200"
          >
            S
          </button>

          {showProfile && (
            <div className="absolute right-0 top-14 z-50 w-64 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-xl">

              <div className="border-b border-gray-100 bg-orange-50 p-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-orange-500 font-bold text-white">
                    S
                  </div>

                  <div>
                    <h3 className="font-bold text-gray-900">
                      Subhrank
                    </h3>
                    <p className="text-xs text-gray-500">
                      Campus Student
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-2">
                <button
                  onClick={() => openPage("/rewards")}
                  className="flex w-full items-center gap-3 rounded-xl p-3 text-sm text-gray-600 hover:bg-orange-50 hover:text-orange-600"
                >
                  <Gift size={18} />
                  My Rewards
                </button>

                <button
                  onClick={() => openPage("/assistant")}
                  className="flex w-full items-center gap-3 rounded-xl p-3 text-sm text-gray-600 hover:bg-orange-50 hover:text-orange-600"
                >
                  <Bot size={18} />
                  AI Assistant
                </button>

                <button
                  onClick={() => openPage("/admin")}
                  className="flex w-full items-center gap-3 rounded-xl p-3 text-sm text-gray-600 hover:bg-orange-50 hover:text-orange-600"
                >
                  <ChartNoAxesCombined size={18} />
                  Campus Insights
                </button>
              </div>

              <div className="border-t border-gray-100 p-2">
                <button
                  onClick={() => setShowProfile(false)}
                  className="flex w-full items-center gap-3 rounded-xl p-3 text-sm text-gray-500 hover:bg-gray-50"
                >
                  <User size={18} />
                  Close profile menu
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
