
import { Clock, MapPin, Star } from "lucide-react";
import { Restaurant } from "@/types";
import { formatCurrency } from "@/lib/utils";

export default function RestaurantCard({
  restaurant,
}: {
  restaurant: Restaurant;
}) {
  return (
    <article className="food-card group overflow-hidden rounded-2xl border border-gray-100 bg-white transition hover:-translate-y-1 hover:shadow-lg">
      <div className="relative h-44 overflow-hidden bg-gray-100">
        <img
          src={restaurant.image}
          alt={restaurant.name}
          className="food-image h-full w-full object-cover"
        />

        {restaurant.offer && (
          <span className="absolute bottom-3 left-3 rounded-lg bg-orange-500 px-3 py-1.5 text-xs font-bold text-white shadow">
            {restaurant.offer}
          </span>
        )}

        <span className="absolute right-3 top-3 rounded-lg bg-white/95 px-2 py-1 text-xs font-bold text-gray-700">
          {restaurant.distance}
        </span>
      </div>

      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-bold text-gray-900">
            {restaurant.name}
          </h3>
          <span className="flex shrink-0 items-center gap-1 rounded-md bg-green-600 px-2 py-1 text-xs font-bold text-white">
            <Star size={11} fill="white" />
            {restaurant.rating}
          </span>
        </div>

        <p className="mt-1 text-xs text-gray-500">
          {restaurant.cuisine}
        </p>

        <div className="my-3 border-t border-dashed border-gray-200" />

        <div className="flex items-center justify-between text-xs text-gray-500">
          <span className="flex items-center gap-1">
            <Clock size={14} />
            {restaurant.deliveryTime}
          </span>
          <span className="flex items-center gap-1">
            <MapPin size={14} />
            {restaurant.distance}
          </span>
        </div>

        <p className="mt-3 text-xs font-semibold text-gray-700">
          ₹{formatCurrency(restaurant.priceForTwo).replace("₹", "")} for two
        </p>
      </div>
    </article>
  );
}
