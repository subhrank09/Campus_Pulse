
"use client";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

import {
  TrendingUp,
  Users,
  ShoppingBag,
  IndianRupee,
  Activity,
} from "lucide-react";

import AppShell from "@/components/layouts/AppShell";
import { campusStats } from "@/data/campus";

const orderData = [
  { day: "Mon", orders: 120 },
  { day: "Tue", orders: 160 },
  { day: "Wed", orders: 145 },
  { day: "Thu", orders: 210 },
  { day: "Fri", orders: 245 },
  { day: "Sat", orders: 290 },
  { day: "Sun", orders: 185 },
];

const categoryData = [
  { name: "Biryani", value: 35 },
  { name: "Fast Food", value: 28 },
  { name: "Pizza", value: 20 },
  { name: "Others", value: 17 },
];

const hourlyData = [
  { time: "8 AM", orders: 30 },
  { time: "10 AM", orders: 65 },
  { time: "12 PM", orders: 180 },
  { time: "2 PM", orders: 145 },
  { time: "4 PM", orders: 95 },
  { time: "6 PM", orders: 155 },
  { time: "8 PM", orders: 250 },
  { time: "10 PM", orders: 210 },
];

const COLORS = ["#FC8019", "#FDBA74", "#A855F7", "#CBD5E1"];

export default function AdminPage() {
  const metrics = [
    {
      title: "Total Orders",
      value: campusStats.totalOrders.toLocaleString("en-IN"),
      change: "Sample metric",
      icon: ShoppingBag,
    },
    {
      title: "Active Students",
      value: campusStats.activeStudents.toLocaleString("en-IN"),
      change: "Sample metric",
      icon: Users,
    },
    {
      title: "Average Rating",
      value: `${campusStats.averageRating}/5`,
      change: "Sample metric",
      icon: Activity,
    },
    {
      title: "Student Savings",
      value: `₹${campusStats.totalSavings.toLocaleString("en-IN")}`,
      change: "Sample metric",
      icon: IndianRupee,
    },
  ];

  return (
    <AppShell>
      <div className="space-y-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-orange-500">
              Campus intelligence
            </span>
            <h1 className="mt-2 text-3xl font-black">
              Business Insights
            </h1>
            <p className="mt-2 text-sm text-gray-500">
              Understand campus demand and engagement patterns.
            </p>
          </div>

          <span className="rounded-full bg-yellow-50 px-4 py-2 text-xs font-bold text-yellow-700">
            DEMO DATA
          </span>
        </div>

        <section className="grid grid-cols-2 gap-4 xl:grid-cols-4">
          {metrics.map((metric) => {
            const Icon = metric.icon;

            return (
              <div key={metric.title} className="surface p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-500">
                    {metric.title}
                  </span>
                  <Icon size={20} className="text-orange-500" />
                </div>
                <h2 className="mt-4 text-2xl font-black">
                  {metric.value}
                </h2>
                <p className="mt-2 flex items-center gap-1 text-[10px] text-gray-400">
                  <TrendingUp size={12} />
                  {metric.change}
                </p>
              </div>
            );
          })}
        </section>

        <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          <div className="surface p-5">
            <h2 className="font-bold">Weekly Ordering Trends</h2>
            <p className="mt-1 text-xs text-gray-500">
              Illustrative orders by day
            </p>

            <div className="mt-6 h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={orderData}>
                  <defs>
                    <linearGradient id="orderFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#FC8019" stopOpacity={0.3} />
                      <stop offset="100%" stopColor="#FC8019" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="day" tickLine={false} />
                  <YAxis tickLine={false} />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="orders"
                    stroke="#FC8019"
                    fill="url(#orderFill)"
                    strokeWidth={3}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="surface p-5">
            <h2 className="font-bold">Food Category Demand</h2>
            <p className="mt-1 text-xs text-gray-500">
              Illustrative category distribution
            </p>

            <div className="mt-4 h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={90}
                    innerRadius={55}
                    paddingAngle={4}
                  >
                    {categoryData.map((entry, index) => (
                      <Cell
                        key={entry.name}
                        fill={COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => `${value}%`} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>

        <section className="surface p-5">
          <h2 className="font-bold">Ordering Time Analysis</h2>
          <p className="mt-1 text-xs text-gray-500">
            Illustrative ordering activity by time of day
          </p>

          <div className="mt-6 h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={hourlyData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="time" tickLine={false} />
                <YAxis tickLine={false} />
                <Tooltip />
                <Bar
                  dataKey="orders"
                  fill="#FC8019"
                  radius={[7, 7, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <div className="rounded-2xl border border-orange-100 bg-orange-50 p-5">
          <div className="flex items-center gap-2 font-bold text-orange-700">
            <TrendingUp size={20} />
            Business Opportunity
          </div>
          <p className="mt-2 text-sm leading-relaxed text-gray-700">
            CampusPulse can help Swiggy understand student food demand,
            encourage group ordering, improve student retention and
            identify high-demand ordering windows. These dashboards
            illustrate the intended insights; they are not live Swiggy
            business metrics.
          </p>
        </div>
      </div>
    </AppShell>
  );
}
