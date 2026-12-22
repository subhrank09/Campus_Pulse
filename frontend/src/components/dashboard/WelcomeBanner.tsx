
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { campusInfo } from "@/data/campus";

export default function WelcomeBanner() {
  return (
    <section className="brand-gradient relative overflow-hidden rounded-3xl p-6 text-white md:p-9">
      <div className="absolute -right-12 -top-16 h-64 w-64 rounded-full border-[35px] border-white/10" />
      <div className="absolute bottom-[-100px] right-40 h-48 w-48 rounded-full bg-white/10 blur-2xl" />

      <div className="relative z-10 max-w-2xl">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/20 px-3 py-1.5 text-xs font-semibold">
          <Sparkles size={14} />
          Your campus food revolution starts here
        </div>

        <h1 className="text-3xl font-black leading-tight md:text-4xl">
          Good food.
          <br />
          Great friends.
          <br />
          Smarter savings.
        </h1>

        <p className="mt-4 max-w-md text-sm leading-relaxed text-white/90">
          Discover amazing food around {campusInfo.name}, join your
          friends&apos; orders and unlock exclusive campus experiences.
        </p>

        <div className="mt-7 flex flex-wrap gap-3">
          <Link
            href="/discover"
            className="flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-orange-600 transition hover:bg-orange-50"
          >
            Explore Food <ArrowRight size={17} />
          </Link>

          <Link
            href="/group-order"
            className="rounded-xl border border-white/40 px-5 py-3 text-sm font-bold text-white transition hover:bg-white/10"
          >
            Start Group Order
          </Link>
        </div>
      </div>
    </section>
  );
}
