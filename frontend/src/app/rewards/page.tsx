
"use client";

import { useState } from "react";
import { Gift, Star, Trophy, Copy, Check } from "lucide-react";

import AppShell from "@/components/layouts/AppShell";
import { offers } from "@/data/offers";

export default function RewardsPage() {
  const [points, setPoints] = useState(850);
  const [claimed, setClaimed] = useState<string[]>([]);
  const [copied, setCopied] = useState("");

  async function copyCode(code: string) {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(code);
      setTimeout(() => setCopied(""), 2000);
    } catch {
      setCopied("");
    }
  }

  function claimReward(id: string) {
    if (claimed.includes(id) || points < 100) return;

    setPoints((previous) => previous - 100);
    setClaimed((previous) => [...previous, id]);
  }

  return (
    <AppShell>
      <div className="space-y-7">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-orange-500">
            Student loyalty programme
          </span>
          <h1 className="mt-2 text-3xl font-black">Campus Rewards</h1>
          <p className="mt-2 text-sm text-gray-500">
            Every order brings you closer to better rewards.
          </p>
        </div>

        <section className="brand-gradient relative overflow-hidden rounded-3xl p-7 text-white md:p-10">
          <div className="absolute -right-10 -top-10 h-48 w-48 rounded-full bg-white/10" />

          <div className="relative z-10">
            <div className="flex items-center gap-2 text-sm font-semibold text-white/90">
              <Star size={19} /> Your Campus Wallet
            </div>

            <h2 className="mt-4 text-5xl font-black">
              {points.toLocaleString("en-IN")}
            </h2>
            <p className="mt-2 text-sm text-white/90">Pulse Points</p>

            <div className="mt-7 max-w-sm">
              <div className="flex justify-between text-xs">
                <span>Next milestone</span>
                <span>{points % 1000}/1000 points</span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/30">
                <div
                  className="h-full rounded-full bg-white"
                  style={{ width: `${Math.min((points % 1000) / 10, 100)}%` }}
                />
              </div>
            </div>
          </div>
        </section>

        <section className="grid grid-cols-2 gap-4">
          <div className="surface p-5">
            <Gift className="text-orange-500" />
            <h3 className="mt-3 text-2xl font-black">
              {claimed.length}
            </h3>
            <p className="text-xs text-gray-500">Rewards Claimed</p>
          </div>

          <div className="surface p-5">
            <Trophy className="text-yellow-500" />
            <h3 className="mt-3 text-2xl font-black">Campus Explorer</h3>
            <p className="text-xs text-gray-500">Your current badge</p>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-bold">Exclusive Student Offers</h2>
          <p className="mt-1 text-sm text-gray-500">
            Special deals designed for campus life.
          </p>

          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {offers.map((offer) => (
              <div
                key={offer.id}
                className="surface overflow-hidden"
              >
                <div className="bg-orange-50 p-5">
                  <span className="text-xs font-bold uppercase text-orange-600">
                    Campus exclusive
                  </span>
                  <h3 className="mt-3 text-3xl font-black text-orange-600">
                    {offer.discount}
                  </h3>
                  <p className="mt-1 font-bold">{offer.title}</p>
                  <p className="mt-1 text-xs text-gray-500">
                    {offer.description}
                  </p>
                </div>

                <div className="p-5">
                  <div className="flex items-center justify-between rounded-xl border border-dashed border-orange-200 bg-orange-50/50 p-3">
                    <span className="font-mono text-sm font-bold">
                      {offer.code}
                    </span>
                    <button
                      onClick={() => copyCode(offer.code)}
                      className="text-orange-600"
                    >
                      {copied === offer.code ? (
                        <Check size={18} />
                      ) : (
                        <Copy size={18} />
                      )}
                    </button>
                  </div>

                  <button
                    onClick={() => claimReward(offer.id)}
                    disabled={claimed.includes(offer.id) || points < 100}
                    className="mt-4 w-full rounded-xl bg-orange-500 py-3 text-sm font-bold text-white disabled:bg-gray-200 disabled:text-gray-500"
                  >
                    {claimed.includes(offer.id)
                      ? "Claimed ✓"
                      : "Redeem for 100 Points"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        <p className="text-center text-xs text-gray-400">
          Sample rewards and points for prototype demonstration.
        </p>
      </div>
    </AppShell>
  );
}
