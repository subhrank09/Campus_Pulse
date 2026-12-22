
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  SlidersHorizontal,
  MapPin,
  X,
  Star,
  Clock3,
  Loader2,
  RefreshCw,
  ChevronDown,
  Utensils,
} from "lucide-react";

import AppShell from "@/components/layouts/AppShell";
import {
  getSwiggyAddresses,
  searchSwiggyRestaurants,
  type SwiggyAddress,
  type SwiggyRestaurant,
} from "@/lib/swiggy";

const categories = [
  "All",
  "Biryani",
  "Pizza",
  "Burgers",
  "Rolls",
  "Chinese",
  "Desserts",
  "Beverages",
];

function getPrice(costForTwo: string): number {
  const match = costForTwo?.match(/[\d,]+/);
  return match ? Number(match[0].replace(/,/g, "")) : 0;
}

function RestaurantTile({
  restaurant,
  onSelect,
}: {
  restaurant: SwiggyRestaurant;
  onSelect: (restaurant: SwiggyRestaurant) => void;
}) {
  const isOpen = restaurant.availabilityStatus === "OPEN";

  return (
    <article className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
      <div className="relative h-48 overflow-hidden bg-gray-100">
        {restaurant.imageUrl ? (
          <img
            src={restaurant.imageUrl}
            alt={restaurant.name}
            className="h-full w-full object-cover transition duration-500 hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <Utensils size={40} className="text-gray-300" />
          </div>
        )}

        <div className="absolute left-3 top-3">
          <span
            className={`rounded-full px-3 py-1 text-xs font-bold ${
              isOpen
                ? "bg-green-100 text-green-700"
                : "bg-red-100 text-red-700"
            }`}
          >
            {restaurant.availabilityStatus}
          </span>
        </div>

        {restaurant.veg && (
          <div className="absolute right-3 top-3 rounded-full bg-white px-3 py-1 text-xs font-bold text-green-700 shadow">
            Pure Veg
          </div>
        )}
      </div>

      <div className="space-y-3 p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="truncate text-base font-extrabold text-gray-900">
              {restaurant.name}
            </h3>

            <p className="mt-1 line-clamp-2 text-xs text-gray-500">
              {restaurant.cuisines?.join(" • ")}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-1 rounded-lg bg-green-600 px-2 py-1 text-xs font-bold text-white">
            <Star size={12} fill="currentColor" />
            {typeof restaurant.avgRating === "number"
              ? restaurant.avgRating.toFixed(1)
              : "N/A"}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-gray-500">
          <span className="flex items-center gap-1">
            <MapPin size={13} />
            {typeof restaurant.distanceKm === "number"
              ? `${restaurant.distanceKm.toFixed(1)} km away`
              : "Distance unavailable"}
          </span>

          <span className="flex items-center gap-1">
            <Clock3 size={13} />
            {restaurant.deliveryTimeRange ||
              `${restaurant.deliveryTimeMinutes} min`}
          </span>
        </div>

        <div className="flex items-center justify-between border-t border-gray-100 pt-3">
          <div>
            <p className="text-xs text-gray-400">Cost for two</p>
            <p className="text-sm font-bold text-gray-900">
              {restaurant.costForTwo || "Price unavailable"}
            </p>
          </div>

          <button
            disabled={!isOpen}
            onClick={() => onSelect(restaurant)}
            className="rounded-xl bg-orange-500 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:bg-gray-300"
          >
            {isOpen ? "View menu" : "Unavailable"}
          </button>
        </div>

        <p className="truncate text-xs text-gray-400">
          {restaurant.areaName}
          {restaurant.totalRatings
            ? ` • ${restaurant.totalRatings} ratings`
            : ""}
        </p>
      </div>
    </article>
  );
}

export default function DiscoverPage() {
  const router = useRouter();

  // Search and filters
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [budget, setBudget] = useState("all");

  // Saved delivery addresses
  const [addresses, setAddresses] = useState<SwiggyAddress[]>([]);
  const [address, setAddress] = useState<SwiggyAddress | null>(null);
  const [addressLoading, setAddressLoading] = useState(true);

  // Restaurant results
  const [restaurants, setRestaurants] = useState<SwiggyRestaurant[]>([]);
  const [totalRestaurants, setTotalRestaurants] = useState(0);
  const [nextOffset, setNextOffset] = useState(0);
  const [hasMore, setHasMore] = useState(false);

  // Loading and errors
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");

  // Read URL search and category parameters.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);

    setSearch(params.get("search") || "");

    const selectedCategory = params.get("category");

    if (selectedCategory) {
      const match = categories.find(
        (item) =>
          item.toLowerCase() === selectedCategory.toLowerCase()
      );

      if (match) {
        setCategory(match);
      }
    }
  }, []);

  // Fetch saved Swiggy addresses.
  useEffect(() => {
    let cancelled = false;

    async function loadAddresses() {
      try {
        setAddressLoading(true);
        setError("");

        const savedAddresses = await getSwiggyAddresses();

        if (cancelled) return;

        setAddresses(savedAddresses);

        // Do not silently select an address:
        // Swiggy response indicates user clarification is needed.
        setAddress(null);

        if (!savedAddresses.length) {
          setError("No saved Swiggy delivery addresses were found.");
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to retrieve Swiggy addresses."
          );
        }
      } finally {
        if (!cancelled) {
          setAddressLoading(false);
        }
      }
    }

    loadAddresses();

    return () => {
      cancelled = true;
    };
  }, []);

  // Determine the search query.
  const activeQuery = useMemo(() => {
    if (search.trim()) return search.trim();
    if (category !== "All") return category;
    return "popular restaurants";
  }, [search, category]);

  // Fetch live restaurants whenever search or address changes.
  useEffect(() => {
    if (!address?.id) {
      setRestaurants([]);
      setTotalRestaurants(0);
      setNextOffset(0);
      setHasMore(false);
      setLoading(false);
      return;
    }

    let cancelled = false;

    const timer = setTimeout(async () => {
      try {
        setLoading(true);
        setError("");
        setRestaurants([]);
        setTotalRestaurants(0);
        setNextOffset(0);
        setHasMore(false);

        const result = await searchSwiggyRestaurants(
          activeQuery,
          address.id,
          0
        );

        if (cancelled) return;

        setRestaurants(result.restaurants || []);
        setTotalRestaurants(
          result.totalRestaurants ?? result.total ?? 0
        );
        setNextOffset(result.nextOffset ?? 0);
        setHasMore(Boolean(result.hasMore));
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Restaurant search failed."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }, 450);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [activeQuery, address?.id]);

  // Filter the live results.
  const filteredRestaurants = useMemo(() => {
    return restaurants.filter((restaurant) => {
      const matchesCategory =
        category === "All" ||
        restaurant.cuisines?.some((cuisine) =>
          cuisine.toLowerCase().includes(category.toLowerCase())
        );

      const price = getPrice(restaurant.costForTwo || "");

      const matchesBudget =
        budget === "all" ||
        (budget === "150" && price > 0 && price <= 150) ||
        (budget === "250" && price > 0 && price <= 250) ||
        (budget === "500" && price > 0 && price <= 500);

      return matchesCategory && matchesBudget;
    });
  }, [restaurants, category, budget]);

  const openRestaurants = filteredRestaurants.filter(
    (restaurant) => restaurant.availabilityStatus === "OPEN"
  );

  const closedRestaurants = filteredRestaurants.filter(
    (restaurant) => restaurant.availabilityStatus !== "OPEN"
  );

  // Load the next page of restaurant results.
  const loadMore = useCallback(async () => {
    if (!address?.id || loadingMore || !hasMore) return;

    try {
      setLoadingMore(true);
      setError("");

      const result = await searchSwiggyRestaurants(
        activeQuery,
        address.id,
        nextOffset
      );

      setRestaurants((previous) => {
        const existingIds = new Set(
          previous.map((item) => item.id)
        );

        const newItems = (result.restaurants || []).filter(
          (item) => !existingIds.has(item.id)
        );

        return [...previous, ...newItems];
      });

      setNextOffset(result.nextOffset ?? nextOffset);
      setHasMore(Boolean(result.hasMore));

      setTotalRestaurants(
        result.totalRestaurants ?? result.total ?? totalRestaurants
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load more restaurants."
      );
    } finally {
      setLoadingMore(false);
    }
  }, [
    address?.id,
    loadingMore,
    hasMore,
    activeQuery,
    nextOffset,
    totalRestaurants,
  ]);

  function clearFilters() {
    setSearch("");
    setCategory("All");
    setBudget("all");
    router.replace("/discover");
  }

  function selectRestaurant(restaurant: SwiggyRestaurant) {
    if (restaurant.availabilityStatus !== "OPEN") return;

    router.push(`/discover/${encodeURIComponent(restaurant.id)}`);
  }

  function handleAddressChange(addressId: string) {
    const selectedAddress =
      addresses.find((item) => item.id === addressId) || null;

    setAddress(selectedAddress);
    setError("");
  }

  return (
    <AppShell>
      <div className="space-y-7">

        {/* Page Heading */}
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-orange-500">
            Explore campus food
          </span>

          <h1 className="mt-2 text-3xl font-black">
            Discover Food
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Find your next favourite meal with live Swiggy restaurants.
          </p>
        </div>

        {/* Delivery Location */}
        <div className="rounded-2xl border border-orange-100 bg-orange-50 p-4">
          <div className="flex items-center gap-3">
            <MapPin className="shrink-0 text-orange-500" size={20} />

            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-bold uppercase tracking-wider text-orange-600">
                Delivery location
              </p>

              <p className="text-sm font-bold text-gray-800">
                {addressLoading
                  ? "Loading saved addresses..."
                  : address
                    ? address.label
                    : "Choose your delivery address"}
              </p>

              {address && (
                <p className="mt-1 text-xs text-gray-500">
                  {address.details}
                </p>
              )}
            </div>

            {addressLoading && (
              <Loader2
                className="animate-spin text-orange-500"
                size={18}
              />
            )}
          </div>

          {!addressLoading && addresses.length > 0 && (
            <div className="mt-3">
              <select
                value={address?.id || ""}
                onChange={(event) =>
                  handleAddressChange(event.target.value)
                }
                className="w-full rounded-xl border border-orange-200 bg-white px-3 py-3 text-sm font-medium text-gray-800 outline-none focus:border-orange-500"
              >
                <option value="">
                  Select a saved Swiggy address
                </option>

                {addresses.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label} — {item.category}
                  </option>
                ))}
              </select>

              {address && (
                <p className="mt-2 text-xs text-gray-500">
                  {address.details}
                </p>
              )}
            </div>
          )}
        </div>

        {/* Search */}
        <div className="flex items-center gap-3 rounded-2xl border border-gray-200 bg-white px-4 py-4 transition focus-within:border-orange-400">
          <Search size={20} className="text-gray-400" />

          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search restaurants or cuisines..."
            className="w-full text-sm outline-none"
          />

          {search && (
            <button
              onClick={() => setSearch("")}
              aria-label="Clear search"
            >
              <X size={17} className="text-gray-400" />
            </button>
          )}
        </div>

        {/* Categories */}
        <div className="flex flex-wrap gap-2">
          {categories.map((item) => (
            <button
              key={item}
              onClick={() => setCategory(item)}
              className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                category === item
                  ? "bg-orange-500 text-white"
                  : "border border-gray-200 bg-white text-gray-600 hover:border-orange-300"
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        {/* Results Header */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold">
              Restaurants for you
            </h2>

            <p className="text-xs text-gray-500">
              {addressLoading
                ? "Loading addresses..."
                : !address
                  ? "Select a delivery address to begin"
                  : loading
                    ? "Finding restaurants..."
                    : `${filteredRestaurants.length} shown • ${totalRestaurants} available in search`}
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-3 py-2">
            <SlidersHorizontal size={16} />

            <select
              value={budget}
              onChange={(event) => setBudget(event.target.value)}
              className="bg-transparent text-xs font-semibold outline-none"
            >
              <option value="all">All budgets</option>
              <option value="150">Under ₹150 for two</option>
              <option value="250">Under ₹250 for two</option>
              <option value="500">Under ₹500 for two</option>
            </select>
          </div>
        </div>

        {/* Loading State */}
        {(loading || addressLoading) && (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((item) => (
              <div
                key={item}
                className="animate-pulse overflow-hidden rounded-2xl border border-gray-200 bg-white"
              >
                <div className="h-48 bg-gray-200" />

                <div className="space-y-3 p-4">
                  <div className="h-4 w-3/4 rounded bg-gray-200" />
                  <div className="h-3 w-1/2 rounded bg-gray-100" />
                  <div className="h-8 rounded bg-gray-100" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error State */}
        {!loading && !addressLoading && error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
            <X className="mx-auto text-red-500" size={32} />

            <h3 className="mt-3 font-bold text-red-800">
              Unable to load restaurants
            </h3>

            <p className="mt-2 text-sm text-red-700">
              {error}
            </p>

            <button
              onClick={() => window.location.reload()}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-bold text-white"
            >
              <RefreshCw size={15} />
              Retry
            </button>
          </div>
        )}

        {/* Address Selection Prompt */}
        {!loading &&
          !addressLoading &&
          !error &&
          !address &&
          addresses.length > 0 && (
            <div className="rounded-2xl border border-dashed border-orange-300 bg-white p-10 text-center">
              <MapPin
                className="mx-auto text-orange-500"
                size={36}
              />

              <h3 className="mt-4 font-bold text-gray-900">
                Choose your delivery location
              </h3>

              <p className="mt-2 text-sm text-gray-500">
                Select a saved Swiggy address above to discover nearby restaurants.
              </p>
            </div>
          )}

        {/* Live Restaurant Results */}
        {!loading &&
          !addressLoading &&
          !error &&
          address &&
          filteredRestaurants.length > 0 && (
            <div className="space-y-7">

              {/* Available Restaurants */}
              {openRestaurants.length > 0 && (
                <section className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-gray-900">
                      Available now
                    </h3>

                    <span className="text-xs font-semibold text-green-600">
                      {openRestaurants.length} open
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                    {openRestaurants.map((restaurant) => (
                      <RestaurantTile
                        key={restaurant.id}
                        restaurant={restaurant}
                        onSelect={selectRestaurant}
                      />
                    ))}
                  </div>
                </section>
              )}

              {/* Unavailable Restaurants */}
              {closedRestaurants.length > 0 && (
                <section className="space-y-4">
                  <h3 className="font-bold text-gray-700">
                    Currently unavailable
                  </h3>

                  <div className="grid grid-cols-1 gap-5 opacity-80 sm:grid-cols-2 xl:grid-cols-3">
                    {closedRestaurants.map((restaurant) => (
                      <RestaurantTile
                        key={restaurant.id}
                        restaurant={restaurant}
                        onSelect={selectRestaurant}
                      />
                    ))}
                  </div>
                </section>
              )}

              {/* Pagination */}
              {hasMore && (
                <div className="flex justify-center">
                  <button
                    onClick={loadMore}
                    disabled={loadingMore}
                    className="inline-flex items-center gap-2 rounded-xl border border-orange-200 bg-white px-6 py-3 text-sm font-bold text-orange-600 transition hover:bg-orange-50 disabled:opacity-60"
                  >
                    {loadingMore ? (
                      <>
                        <Loader2
                          size={16}
                          className="animate-spin"
                        />
                        Loading more...
                      </>
                    ) : (
                      <>
                        Load more restaurants
                        <ChevronDown size={16} />
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          )}

        {/* Empty State */}
        {!loading &&
          !addressLoading &&
          !error &&
          address &&
          filteredRestaurants.length === 0 && (
            <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-12 text-center">
              <MapPin
                className="mx-auto text-orange-400"
                size={32}
              />

              <h3 className="mt-4 font-bold">
                No matching restaurants
              </h3>

              <p className="mt-1 text-sm text-gray-500">
                Try another restaurant, cuisine or budget.
              </p>

              <button
                onClick={clearFilters}
                className="mt-4 rounded-xl bg-orange-500 px-5 py-2.5 text-sm font-bold text-white"
              >
                Clear all filters
              </button>
            </div>
          )}

        <p className="text-center text-xs text-gray-400">
          Live restaurant availability and listings powered by Swiggy MCP.
        </p>
      </div>
    </AppShell>
  );
}
