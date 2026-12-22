
"use client";

import { useRouter } from "next/navigation";

const categories = [
  { name: "Biryani", emoji: "🍛", color: "bg-orange-50" },
  { name: "Pizza", emoji: "🍕", color: "bg-red-50" },
  { name: "Burgers", emoji: "🍔", color: "bg-yellow-50" },
  { name: "Rolls", emoji: "🌯", color: "bg-green-50" },
  { name: "Chinese", emoji: "🍜", color: "bg-blue-50" },
  { name: "Desserts", emoji: "🍰", color: "bg-pink-50" },
  { name: "Beverages", emoji: "🥤", color: "bg-purple-50" },
];

export default function FoodCategories() {
  const router = useRouter();

  return (
    <section>
      <div className="mb-5">
        <h2 className="text-xl font-bold">What are you craving?</h2>
        <p className="mt-1 text-sm text-gray-500">
          Explore your favourites
        </p>
      </div>

      <div className="grid grid-cols-4 gap-3 sm:grid-cols-5 md:grid-cols-7">
        {categories.map((category) => (
          <button
            key={category.name}
            onClick={() =>
              router.push(
                `/discover?category=${encodeURIComponent(category.name)}`
              )
            }
            className="group flex flex-col items-center gap-2"
          >
            <div
              className={`flex h-16 w-16 items-center justify-center rounded-2xl text-3xl transition group-hover:-translate-y-1 group-hover:shadow-md ${category.color}`}
            >
              {category.emoji}
            </div>
            <span className="text-xs font-semibold text-gray-600">
              {category.name}
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
