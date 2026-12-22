
import Link from "next/link";
import { ArrowRight, Users, Clock } from "lucide-react";
import { GroupOrder } from "@/types";

export default function GroupOrderCard({
  order,
}: {
  order: GroupOrder;
}) {
  const progress = (order.members / order.maxMembers) * 100;

  return (
    <div className="rounded-2xl border border-orange-100 bg-white p-5 transition hover:shadow-md">
      <div className="flex items-start justify-between gap-2">
        <div>
          <span className="rounded-md bg-green-50 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-green-700">
            Live group
          </span>
          <h3 className="mt-3 font-bold text-gray-900">{order.title}</h3>
          <p className="mt-1 text-xs text-gray-500">
            {order.restaurant}
          </p>
        </div>
        <div className="rounded-xl bg-orange-50 p-3 text-orange-500">
          <Users size={22} />
        </div>
      </div>

      <div className="mt-5 flex justify-between text-xs">
        <span className="font-semibold text-gray-600">
          {order.members}/{order.maxMembers} joined
        </span>
        <span className="font-semibold text-green-600">
          Save ₹{order.savings}
        </span>
      </div>

      <div className="mt-2 h-2 overflow-hidden rounded-full bg-gray-100">
        <div
          className="h-full rounded-full bg-orange-500"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="mt-4 flex items-center justify-between">
        <span className="flex items-center gap-1 text-xs text-gray-500">
          <Clock size={13} />
          {order.deadline}
        </span>

        <Link
          href="/group-order"
          className="flex items-center gap-1 text-xs font-bold text-orange-600 hover:text-orange-700"
        >
          Join Group <ArrowRight size={14} />
        </Link>
      </div>
    </div>
  );
}
