
import Link from "next/link";
import {
  ArrowRight,
  Flame,
  Gift,
  Sparkles,
  TrendingUp,
  Wallet,
} from "lucide-react";

import AppShell from "@/components/layouts/AppShell";
import WelcomeBanner from "@/components/dashboard/WelcomeBanner";
import FoodCategories from "@/components/dashboard/FoodCategories";
import RestaurantCard from "@/components/dashboard/RestaurantCard";
import GroupOrderCard from "@/components/dashboard/GroupOrderCard";

import { restaurants } from "@/data/restaurants";
import { campusStats, groupOrders } from "@/data/campus";

export default function HomePage() {
  return (
    <AppShell>
      <div className="space-y-9">
        <WelcomeBanner />

        {/* Quick statistics */}
        <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[
            {
              label: "Campus Orders",
              value: campusStats.totalOrders.toLocaleString("en-IN"),
              icon: TrendingUp,
              color: "text-orange-500",
            },
            {
              label: "Active Students",
              value: campusStats.activeStudents.toLocaleString("en-IN"),
              icon: Flame,
              color: "text-blue-500",
            },
            {
              label: "Community Rating",
              value: `${campusStats.averageRating}/5`,
              icon: Sparkles,
              color: "text-green-500",
            },
            {
              label: "Campus Savings",
              value: `₹${campusStats.totalSavings.toLocaleString("en-IN")}`,
              icon: Wallet,
              color: "text-purple-500",
            },
          ].map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.label}
                className="rounded-2xl border border-gray-100 bg-white p-4"
              >
                <Icon size={21} className={stat.color} />
                <h3 className="mt-3 text-xl font-black">{stat.value}</h3>
                <p className="mt-1 text-xs text-gray-500">{stat.label}</p>
              </div>
            );
          })}
        </section>

        <FoodCategories />

        {/* Restaurants */}
        <section>
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold">Popular Near You</h2>
              <p className="mt-1 text-sm text-gray-500">
                Discover food loved by campus students
              </p>
            </div>

            <Link
              href="/discover"
              className="flex items-center gap-1 text-xs font-bold text-orange-600"
            >
              View All <ArrowRight size={15} />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {restaurants.slice(0, 3).map((restaurant) => (
              <RestaurantCard
                key={restaurant.id}
                restaurant={restaurant}
              />
            ))}
          </div>
        </section>

        {/* Group orders */}
        <section>
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold">Campus Group Orders</h2>
              <p className="mt-1 text-sm text-gray-500">
                Eat together. Save together.
              </p>
            </div>

            <Link
              href="/group-order"
              className="text-xs font-bold text-orange-600"
            >
              Explore all →
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {groupOrders.map((order) => (
              <GroupOrderCard key={order.id} order={order} />
            ))}
          </div>
        </section>

        {/* AI assistant */}
        <section className="flex flex-col items-start justify-between gap-5 rounded-3xl border border-purple-100 bg-gradient-to-r from-purple-50 to-orange-50 p-6 md:flex-row md:items-center md:p-8">
          <div className="flex items-start gap-4">
            <div className="rounded-2xl bg-purple-100 p-3 text-purple-600">
              <Sparkles size={27} />
            </div>
            <div>
              <h2 className="text-lg font-bold">Meet your AI Food Buddy</h2>
              <p className="mt-1 max-w-md text-sm text-gray-600">
                Tell us your budget, cravings and preferences.
                Get personalized food suggestions.
              </p>
            </div>
          </div>

          <Link
            href="/assistant"
            className="flex shrink-0 items-center gap-2 rounded-xl bg-purple-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-purple-700"
          >
            Ask AI Assistant <ArrowRight size={16} />
          </Link>
        </section>

        {/* Rewards */}
        <section className="flex items-center justify-between gap-4 rounded-2xl border border-orange-100 bg-white p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-orange-100 p-3 text-orange-600">
              <Gift size={23} />
            </div>
            <div>
              <h3 className="font-bold">Your Campus Rewards</h3>
              <p className="text-xs text-gray-500">
                Explore exclusive student benefits.
              </p>
            </div>
          </div>
          <Link
            href="/rewards"
            className="shrink-0 text-xs font-bold text-orange-600"
          >
            Explore →
          </Link>
        </section>

        <p className="text-center text-[10px] text-gray-400">
          Prototype demonstration · Campus metrics and sample listings are simulated.
        </p>
      </div>
    </AppShell>
  );
}
