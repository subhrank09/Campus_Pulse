
"use client";

import { useState } from "react";
import {
  Users,
  Plus,
  Clock,
  CheckCircle2,
  X,
  ShoppingBag,
  LogOut,
  UserPlus,
  PartyPopper,
} from "lucide-react";

import AppShell from "@/components/layouts/AppShell";
import { groupOrders as initialOrders } from "@/data/campus";
import { GroupOrder } from "@/types";

export default function GroupOrderPage() {
  const [orders, setOrders] = useState<GroupOrder[]>(initialOrders);
  const [joined, setJoined] = useState<string[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newRestaurant, setNewRestaurant] = useState("");
  const [message, setMessage] = useState("");

  function showMessage(text: string) {
    setMessage(text);
    window.setTimeout(() => setMessage(""), 3000);
  }

  // Join an existing group
  function joinGroup(id: string) {
    const group = orders.find((order) => order.id === id);

    if (!group || joined.includes(id)) return;

    if (group.members >= group.maxMembers) {
      showMessage("Sorry! This group is already full.");
      return;
    }

    setOrders((previous) =>
      previous.map((order) =>
        order.id === id
          ? { ...order, members: order.members + 1 }
          : order
      )
    );

    setJoined((previous) => [...previous, id]);

    showMessage(`Successfully joined ${group.title}!`);
  }

  // Leave an existing group
  function leaveGroup(id: string) {
    const group = orders.find((order) => order.id === id);

    if (!group || !joined.includes(id)) return;

    setOrders((previous) =>
      previous.map((order) =>
        order.id === id
          ? {
              ...order,
              members: Math.max(0, order.members - 1),
            }
          : order
      )
    );

    setJoined((previous) =>
      previous.filter((groupId) => groupId !== id)
    );

    showMessage(`You left ${group.title}.`);
  }

  // Create a new group
  function createGroup() {
    if (!newTitle.trim() || !newRestaurant.trim()) {
      showMessage("Please fill in all fields.");
      return;
    }

    const newOrder: GroupOrder = {
      id: `GRP${Date.now()}`,
      title: newTitle.trim(),
      restaurant: newRestaurant.trim(),
      members: 1,
      maxMembers: 6,
      deadline: "30 minutes left",
      savings: 40,
      status: "active",
    };

    setOrders((previous) => [newOrder, ...previous]);

    // Creator is automatically a member
    setJoined((previous) => [...previous, newOrder.id]);

    setNewTitle("");
    setNewRestaurant("");
    setShowModal(false);

    showMessage("Your group order has been created!");
  }

  const totalMembers = orders.reduce(
    (sum, item) => sum + item.members,
    0
  );

  const totalSavings = orders.reduce(
    (sum, item) => sum + item.savings,
    0
  );

  return (
    <AppShell>
      <div className="space-y-7">

        {/* Notification */}
        {message && (
          <div className="fixed right-5 top-24 z-[110] flex items-center gap-3 rounded-xl border border-green-100 bg-white p-4 shadow-xl animate-fade">
            <CheckCircle2
              size={21}
              className="text-green-600"
            />
            <p className="text-sm font-semibold text-gray-700">
              {message}
            </p>
          </div>
        )}

        {/* Hero */}
        <section className="brand-gradient overflow-hidden rounded-3xl p-7 text-white md:p-9">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div>
              <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-bold">
                CAMPUS COMMUNITY
              </span>

              <h1 className="mt-4 text-3xl font-black">
                Food tastes better together.
              </h1>

              <p className="mt-3 max-w-lg text-sm text-white/90">
                Join your friends, combine your orders and unlock
                better savings through campus group ordering.
              </p>

              <button
                onClick={() => setShowModal(true)}
                className="mt-6 flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-orange-600 transition hover:bg-orange-50"
              >
                <Plus size={18} />
                Create Group Order
              </button>
            </div>

            <div className="flex h-28 w-28 items-center justify-center self-center rounded-full bg-white/20 md:h-36 md:w-36">
              <Users size={65} />
            </div>
          </div>
        </section>

        {/* Statistics */}
        <section className="grid grid-cols-2 gap-4 md:grid-cols-3">
          <div className="surface p-5">
            <Users className="text-orange-500" />
            <h2 className="mt-3 text-2xl font-black">
              {orders.length}
            </h2>
            <p className="text-xs text-gray-500">
              Active Groups
            </p>
          </div>

          <div className="surface p-5">
            <ShoppingBag className="text-green-500" />
            <h2 className="mt-3 text-2xl font-black">
              {totalMembers}
            </h2>
            <p className="text-xs text-gray-500">
              Group Participants
            </p>
          </div>

          <div className="surface col-span-2 p-5 md:col-span-1">
            <CheckCircle2 className="text-purple-500" />
            <h2 className="mt-3 text-2xl font-black">
              ₹{totalSavings}
            </h2>
            <p className="text-xs text-gray-500">
              Potential Savings Across Groups
            </p>
          </div>
        </section>

        {/* Group listing */}
        <section>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold">
                Campus Group Orders
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Join a group or start your own.
              </p>
            </div>

            <div className="flex items-center gap-2 rounded-full bg-orange-50 px-3 py-2 text-xs font-bold text-orange-600">
              <PartyPopper size={15} />
              {joined.length} Joined
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {orders.map((order) => {
              const isJoined = joined.includes(order.id);
              const isFull = order.members >= order.maxMembers;

              const progress =
                (order.members / order.maxMembers) * 100;

              return (
                <div
                  key={order.id}
                  className="surface p-5 transition hover:shadow-md"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <span
                        className={`rounded-md px-2 py-1 text-[10px] font-bold uppercase ${
                          isFull
                            ? "bg-gray-100 text-gray-500"
                            : "bg-green-50 text-green-700"
                        }`}
                      >
                        {isFull ? "Group Full" : "Active Group"}
                      </span>

                      <h3 className="mt-3 text-lg font-bold">
                        {order.title}
                      </h3>

                      <p className="mt-1 text-sm text-gray-500">
                        {order.restaurant}
                      </p>
                    </div>

                    <div className="rounded-xl bg-orange-50 p-3 text-orange-500">
                      <Users size={24} />
                    </div>
                  </div>

                  {/* Membership */}
                  <div className="mt-5 flex justify-between text-xs text-gray-500">
                    <span className="font-semibold">
                      {order.members}/{order.maxMembers} members
                    </span>

                    <span className="font-bold text-green-600">
                      Save ₹{order.savings}
                    </span>
                  </div>

                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-gray-100">
                    <div
                      className="h-full rounded-full bg-orange-500 transition-all duration-300"
                      style={{ width: `${progress}%` }}
                    />
                  </div>

                  {/* Actions */}
                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                    <span className="flex items-center gap-1 text-xs text-gray-500">
                      <Clock size={14} />
                      {order.deadline}
                    </span>

                    {isJoined ? (
                      <button
                        onClick={() => leaveGroup(order.id)}
                        className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-bold text-red-600 transition hover:bg-red-100"
                      >
                        <LogOut size={15} />
                        Leave Group
                      </button>
                    ) : (
                      <button
                        disabled={isFull}
                        onClick={() => joinGroup(order.id)}
                        className="flex items-center gap-2 rounded-xl bg-orange-500 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-400"
                      >
                        <UserPlus size={15} />
                        {isFull ? "Group Full" : "Join Group"}
                      </button>
                    )}
                  </div>

                  {isJoined && (
                    <p className="mt-3 flex items-center gap-1 text-[11px] font-semibold text-green-600">
                      <CheckCircle2 size={13} />
                      You are a member of this group
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Create group modal */}
      {showModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">

            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold">
                Create Group Order
              </h2>

              <button
                onClick={() => setShowModal(false)}
                aria-label="Close modal"
              >
                <X size={22} />
              </button>
            </div>

            <p className="mt-2 text-sm text-gray-500">
              Start a food group and invite your campus friends.
            </p>

            <label className="mt-5 block text-xs font-bold text-gray-700">
              Group Name
            </label>

            <input
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="e.g. Hostel Dinner Squad"
              className="mt-2 w-full rounded-xl border border-gray-200 p-3 text-sm outline-none focus:border-orange-400"
            />

            <label className="mt-4 block text-xs font-bold text-gray-700">
              Restaurant
            </label>

            <input
              value={newRestaurant}
              onChange={(e) => setNewRestaurant(e.target.value)}
              placeholder="e.g. Pizza Corner"
              className="mt-2 w-full rounded-xl border border-gray-200 p-3 text-sm outline-none focus:border-orange-400"
            />

            <button
              onClick={createGroup}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 py-3 text-sm font-bold text-white transition hover:bg-orange-600"
            >
              <Plus size={18} />
              Create Group
            </button>

            <button
              onClick={() => setShowModal(false)}
              className="mt-3 w-full rounded-xl py-2 text-sm font-semibold text-gray-500 hover:bg-gray-50"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </AppShell>
  );
}
