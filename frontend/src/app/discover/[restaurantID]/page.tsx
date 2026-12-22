
"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type FormEvent,
} from "react";
import Image from "next/image";
import {
  ArrowLeft,
  Search,
  MapPin,
  Clock,
  Star,
  Leaf,
  Utensils,
  RefreshCw,  
  ChevronDown,
  AlertCircle,
  ShoppingCart,
  Plus,
  Minus,
} from "lucide-react";
import { useParams, usePathname, useRouter } from "next/navigation";
import {
  getSwiggyAddresses,
  getSwiggyRestaurantMenu,
  searchSwiggyMenu,
  updateSwiggyCart,
  type SwiggyCartItem,
  type SwiggyAddress,
  type SwiggyMenuCategory,
  type SwiggyMenuItem,
  type SwiggyRestaurantMenuData,
} from "@/lib/swiggy";

// -------------------- HELPERS --------------------

function safeText(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function collectItems(
  categories: SwiggyMenuCategory[]
): SwiggyMenuItem[] {
  const result: SwiggyMenuItem[] = [];

  for (const category of categories) {
    if (Array.isArray(category.items)) {
      result.push(...category.items);
    }

    if (Array.isArray(category.subcategories)) {
      result.push(...collectItems(category.subcategories));
    }
  }

  return result;
}

interface FlatCategory {
  category: SwiggyMenuCategory;
  key: string;
}

function flattenCategories(
  categories: SwiggyMenuCategory[],
  parentKey = ""
): FlatCategory[] {
  const result: FlatCategory[] = [];

  categories.forEach((category, index) => {
    const key = `${parentKey}${category.categoryId || category.title}-${index}`;

    result.push({
      category,
      key,
    });

    if (Array.isArray(category.subcategories)) {
      result.push(
        ...flattenCategories(category.subcategories, `${key}-`)
      );
    }
  });

  return result;
}

function findDishRecords(
  value: unknown,
  depth = 0
): Record<string, unknown>[] {
  if (!value || typeof value !== "object" || depth > 12) {
    return [];
  }

  if (Array.isArray(value)) {
    return value.flatMap((item) =>
      findDishRecords(item, depth + 1)
    );
  }

  const object = value as Record<string, unknown>;

  const looksLikeDish =
    (typeof object.id === "string" ||
      typeof object.id === "number") &&
    typeof object.name === "string" &&
    (typeof object.price === "number" ||
      typeof object.price === "string");

  const current = looksLikeDish ? [object] : [];

  const children = Object.entries(object)
    .filter(([key]) => key !== "restaurant")
    .flatMap(([, child]) =>
      findDishRecords(child, depth + 1)
    );

  return [...current, ...children];
}

// -------------------- PAGE --------------------

export default function RestaurantMenuPage() {
  const params = useParams();
const pathname = usePathname();
const router = useRouter();

const rawRestaurantId = params?.restaurantId;

const restaurantId =
  (typeof rawRestaurantId === "string"
    ? rawRestaurantId
    : Array.isArray(rawRestaurantId)
      ? rawRestaurantId[0]
      : "") ||
  pathname.split("/").filter(Boolean).pop() ||
  "";

const safeRestaurantId = safeText(restaurantId);

  const [addresses, setAddresses] = useState<SwiggyAddress[]>([]);
  const [addressId, setAddressId] = useState("");

  const [menu, setMenu] =
    useState<SwiggyRestaurantMenuData | null>(null);

  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");

  const [query, setQuery] = useState("");
  const [submittedQuery, setSubmittedQuery] = useState("");
  const [vegOnly, setVegOnly] = useState(false);

  const [searchResults, setSearchResults] = useState<
    Record<string, unknown>[]
  >([]);

  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState("");

  const [activeCategory, setActiveCategory] = useState("");

  // Live Swiggy cart state
  const [cartItems, setCartItems] = useState<SwiggyCartItem[]>([]);
  const [cartBusy, setCartBusy] = useState(false);
  const [cartMessage, setCartMessage] = useState("");


  // -------------------- LIVE CART --------------------

  async function changeCartItem(item: SwiggyMenuItem, delta: number) {
    if (!addressId || !safeRestaurantId || cartBusy) return;

    if (item.inStock === 0) {
      setCartMessage("This dish is currently unavailable.");
      return;
    }

    const existing = cartItems.find(
      (entry) => entry.menu_item_id === item.id
    );
    const currentQuantity = existing?.quantity ?? 0;
    const nextQuantity = currentQuantity + delta;

    if (nextQuantity < 0) return;

    // The current MCP integration does not expose a confirmed clear-cart
    // operation. Avoid sending an empty cart payload when removing the last item.
    if (nextQuantity === 0 && cartItems.length === 1) {
      setCartMessage(
        "To remove the last item, use the Swiggy cart clear operation. This prototype keeps the last item until that operation is connected."
      );
      return;
    }

    const nextItems =
      nextQuantity === 0
        ? cartItems.filter((entry) => entry.menu_item_id !== item.id)
        : existing
          ? cartItems.map((entry) =>
              entry.menu_item_id === item.id
                ? { ...entry, quantity: nextQuantity }
                : entry
            )
          : [
              ...cartItems,
              { menu_item_id: item.id, quantity: nextQuantity },
            ];

    setCartBusy(true);
    setCartMessage("");

    try {
      await updateSwiggyCart(
        safeRestaurantId,
        addressId,
        nextItems
      );
      setCartItems(nextItems);
      setCartMessage("Live Swiggy cart updated.");
    } catch (err) {
      console.error("Swiggy cart update failed:", err);
      setCartMessage(
        err instanceof Error ? err.message : "Unable to update the live cart."
      );
    } finally {
      setCartBusy(false);
    }
  }

  // -------------------- LOAD MENU --------------------

  const loadMenu = useCallback(
    async (selectedAddress: string) => {
      const safeRestaurantId = safeText(restaurantId);
      const safeAddressId = safeText(selectedAddress);

      if (!safeRestaurantId) {
        setError(
          "Restaurant ID is missing. Please reopen the restaurant from Discover."
        );
        setLoading(false);
        return;
      }

      if (!safeAddressId) {
        setError(
          "Delivery address is missing. Please select a saved address."
        );
        setLoading(false);
        return;
      }

      setLoading(true);
      setError("");
      setMenu(null);

      try {
        console.log("Loading live restaurant menu:", {
          restaurantId: safeRestaurantId,
          addressId: safeAddressId,
        });

        const result = await getSwiggyRestaurantMenu(
          safeRestaurantId,
          safeAddressId,
          1,
          5
        );

        if (!result || !result.restaurant) {
          throw new Error(
            "Swiggy returned an invalid restaurant menu."
          );
        }

        setMenu(result);

        setActiveCategory(
          result.categories?.[0]?.title || ""
        );

        console.log("Live restaurant menu loaded:", result);
      } catch (err) {
        console.error("Restaurant menu loading failed:", err);

        setError(
          err instanceof Error
            ? err.message
            : "Unable to load the live restaurant menu."
        );
      } finally {
        setLoading(false);
      }
    },
    [restaurantId]
  );

  // -------------------- INITIALIZE ADDRESSES --------------------

  useEffect(() => {
    let active = true;

    async function initialize() {
      setLoading(true);
      setError("");

      try {
        if (!restaurantId) {
          throw new Error(
            "Restaurant ID is missing. Return to Discover and select a restaurant."
          );
        }

        console.log("Fetching saved Swiggy addresses...");

        const savedAddresses = await getSwiggyAddresses();

        if (!active) return;

        const validAddresses = savedAddresses.filter(
          (address) =>
            safeText(address.id).length > 0
        );

        setAddresses(validAddresses);

        if (validAddresses.length === 0) {
          throw new Error(
            "No valid saved Swiggy addresses found. Please reconnect your Swiggy account."
          );
        }

        // Automatically use the first valid saved address.
        // Users can change it later using the address dropdown.
        const selectedAddress = validAddresses[0].id;

        setAddressId(selectedAddress);

        console.log("Selected delivery address:", selectedAddress);

        await loadMenu(selectedAddress);
      } catch (err) {
        if (!active) return;

        console.error("Restaurant initialization failed:", err);

        setError(
          err instanceof Error
            ? err.message
            : "Unable to initialize restaurant."
        );

        setLoading(false);
      }
    }

    initialize();

    return () => {
      active = false;
    };
  }, [restaurantId, loadMenu]);

  // -------------------- DERIVED DATA --------------------

  const allItems = useMemo(
    () => collectItems(menu?.categories || []),
    [menu]
  );

  const flatCategories = useMemo(
    () => flattenCategories(menu?.categories || []),
    [menu]
  );

  const visibleCategories = useMemo(
    () =>
      flatCategories.map(({ category, key }) => ({
        category: {
          ...category,
          items: (category.items || []).filter(
            (item) => !vegOnly || item.isVeg === true
          ),
        },
        key,
      })),
    [flatCategories, vegOnly]
  );

  const restaurant = menu?.restaurant;

  const isSearching = submittedQuery.length > 0;

  // -------------------- ADDRESS CHANGE --------------------

  async function handleAddressChange(value: string) {
    const selectedAddress = safeText(value);

    if (!selectedAddress) return;

    setAddressId(selectedAddress);
    setQuery("");
    setSubmittedQuery("");
    setSearchResults([]);
    setSearchError("");

    await loadMenu(selectedAddress);
  }

  // -------------------- LOAD MORE CATEGORIES --------------------

  async function loadMoreCategories() {
    if (!menu?.hasMore || loadingMore || !addressId) return;

    setLoadingMore(true);
    setError("");

    try {
      const nextPage = menu.page + 1;

      const result = await getSwiggyRestaurantMenu(
        restaurantId,
        addressId,
        nextPage,
        menu.pageSize
      );

      setMenu((current) => {
        if (!current) return result;

        const existing = new Set(
          current.categories.map(
            (category) =>
              category.categoryId || category.title
          )
        );

        const additional = result.categories.filter(
          (category) =>
            !existing.has(
              category.categoryId || category.title
            )
        );

        return {
          ...result,
          categories: [
            ...current.categories,
            ...additional,
          ],
        };
      });
    } catch (err) {
      console.error("Load more categories failed:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to load more categories."
      );
    } finally {
      setLoadingMore(false);
    }
  }

  // -------------------- DISH SEARCH --------------------

  async function handleDishSearch(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    const safeQuery = safeText(query);

    if (!safeQuery || !addressId || !restaurantId) return;

    setSearching(true);
    setSearchError("");
    setSearchResults([]);
    setSubmittedQuery(safeQuery);

    try {
      const result = await searchSwiggyMenu(
        safeQuery,
        addressId,
        restaurantId,
        vegOnly ? 1 : undefined
      );

      const records = findDishRecords(result);

      // Avoid duplicate dish records.
      const uniqueRecords = Array.from(
        new Map(
          records.map((item) => [
            String(item.id),
            item,
          ])
        ).values()
      );

      setSearchResults(uniqueRecords);
    } catch (err) {
      console.error("Dish search failed:", err);

      setSearchError(
        err instanceof Error
          ? err.message
          : "Dish search failed."
      );
    } finally {
      setSearching(false);
    }
  }

  function clearSearch() {
    setQuery("");
    setSubmittedQuery("");
    setSearchResults([]);
    setSearchError("");
  }

  // -------------------- RETRY --------------------

  async function handleRetry() {
    setError("");

    if (addressId) {
      await loadMenu(addressId);
      return;
    }

    try {
      setLoading(true);

      const savedAddresses = await getSwiggyAddresses();

      const firstAddress = savedAddresses.find(
        (address) => safeText(address.id)
      );

      if (!firstAddress) {
        throw new Error("No saved delivery address found.");
      }

      setAddresses(savedAddresses);
      setAddressId(firstAddress.id);

      await loadMenu(firstAddress.id);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to retry menu loading."
      );
      setLoading(false);
    }
  }

  // -------------------- RENDER --------------------

  return (
    <main className="min-h-screen bg-[#f7f8fa] pb-12 text-slate-900">
      {/* HEADER */}

      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <button
            onClick={() => router.push("/discover")}
            className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold hover:bg-slate-50"
          >
            <ArrowLeft size={17} />
            <span className="hidden sm:inline">
              Back to Discover
            </span>
            <span className="sm:hidden">Back</span>
          </button>

          <div className="flex items-center gap-2 text-sm font-bold text-orange-600">
            <Utensils size={18} />
            CampusPulse
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-7 sm:px-6">
        {/* ERROR */}

        {error && (
          <div className="mb-5 flex flex-wrap items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={18} />
            <span className="flex-1">{error}</span>

            <button
              onClick={handleRetry}
              disabled={loading}
              className="font-bold underline disabled:opacity-50"
            >
              Retry
            </button>
          </div>
        )}

        {/* LOADING */}

        {loading && (
          <div className="flex min-h-[45vh] flex-col items-center justify-center gap-3">
            <RefreshCw
              className="animate-spin text-orange-500"
              size={30}
            />

            <p className="text-sm font-medium text-slate-500">
              Fetching live restaurant menu from Swiggy...
            </p>

            <p className="text-xs text-slate-400">
              Please wait while we load the restaurant details.
            </p>
          </div>
        )}

        {/* ADDRESS SELECTOR WHEN MENU IS NOT YET AVAILABLE */}

        {!loading && !restaurant && addresses.length > 0 && (
          <section className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-4 flex items-center gap-2">
              <MapPin className="text-orange-500" />
              <h1 className="text-xl font-bold">
                Choose delivery location
              </h1>
            </div>

            <p className="mb-4 text-sm text-slate-500">
              Select the saved address where you want this
              restaurant to deliver.
            </p>

            <select
              value={addressId}
              onChange={(event) =>
                handleAddressChange(event.target.value)
              }
              className="w-full rounded-xl border border-slate-300 bg-white p-3 text-sm outline-none focus:border-orange-500"
            >
              <option value="">Select saved address</option>

              {addresses.map((address) => (
                <option key={address.id} value={address.id}>
                  {address.label} — {address.details}
                </option>
              ))}
            </select>
          </section>
        )}

        {/* RESTAURANT DETAILS */}

        {!loading && restaurant && (
          <>
            <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
              <div className="grid md:grid-cols-[240px_1fr]">
                <div className="relative min-h-[190px] bg-slate-100">
                  {restaurant.imageUrl &&
                    safeText(restaurant.imageUrl) && (
                      <Image
                        src={restaurant.imageUrl}
                        alt={restaurant.name || "Restaurant"}
                        fill
                        unoptimized
                        className="object-cover"
                        sizes="(max-width: 768px) 100vw, 240px"
                      />
                    )}
                </div>

                <div className="p-5 sm:p-7">
                  <div className="mb-2 flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-bold ${
                        restaurant.isOpen
                          ? "bg-green-50 text-green-700"
                          : "bg-red-50 text-red-700"
                      }`}
                    >
                      {restaurant.isOpen
                        ? "OPEN NOW"
                        : "CURRENTLY CLOSED"}
                    </span>

                    <span className="text-xs text-slate-500">
                      {[restaurant.areaName, restaurant.city]
                        .filter(Boolean)
                        .join(", ")}
                    </span>
                  </div>

                  <h1 className="text-2xl font-extrabold sm:text-3xl">
                    {restaurant.name}
                  </h1>

                  <p className="mt-2 text-sm text-slate-500">
                    {restaurant.cuisines?.join(" · ") ||
                      "Restaurant"}
                  </p>

                  <div className="mt-5 flex flex-wrap gap-5 text-sm">
                    <span className="flex items-center gap-1 font-semibold">
                      <Star
                        size={16}
                        className="fill-amber-400 text-amber-400"
                      />

                      {restaurant.avgRatingString ||
                        restaurant.avgRating ||
                        "N/A"}

                      <span className="font-normal text-slate-400">
                        ({restaurant.totalRatingsString || "Ratings"})
                      </span>
                    </span>

                    <span className="flex items-center gap-1 text-slate-600">
                      <Clock size={16} />

                      {restaurant.slaString ||
                        `${restaurant.deliveryTime || "—"} min`}
                    </span>

                    <span className="font-medium text-slate-600">
                      {restaurant.costForTwoMessage || ""}
                    </span>
                  </div>
                </div>
              </div>
            </section>

            {/* MENU */}

            <section className="mt-7">
              <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-xl font-extrabold">
                    Explore the menu
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    {allItems.length} items currently loaded
                  </p>
                </div>

                {/* CHANGE ADDRESS */}

                <select
                  value={addressId}
                  onChange={(event) =>
                    handleAddressChange(event.target.value)
                  }
                  className="max-w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-orange-500 sm:max-w-sm"
                >
                  {addresses.map((address) => (
                    <option key={address.id} value={address.id}>
                      Deliver to: {address.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* SEARCH */}

              <form
                onSubmit={handleDishSearch}
                className="mb-4 flex flex-col gap-3 sm:flex-row"
              >
                <div className="flex flex-1 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4">
                  <Search size={18} className="text-slate-400" />

                  <input
                    value={query}
                    onChange={(event) => {
                      setQuery(event.target.value);
                      setSearchError("");
                    }}
                    placeholder="Search dishes in this restaurant..."
                    className="w-full bg-transparent py-3 text-sm outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={searching || !safeText(query)}
                  className="rounded-xl bg-orange-500 px-6 py-3 text-sm font-bold text-white transition hover:bg-orange-600 disabled:opacity-50"
                >
                  {searching
                    ? "Searching..."
                    : "Search dishes"}
                </button>
              </form>

              {/* FILTERS */}

              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <label className="flex cursor-pointer items-center gap-2 text-sm font-medium">
                  <input
                    type="checkbox"
                    checked={vegOnly}
                    onChange={(event) => {
                      setVegOnly(event.target.checked);
                      setSearchResults([]);
                      setSubmittedQuery("");
                      setSearchError("");
                    }}
                    className="h-4 w-4 accent-green-600"
                  />

                  <Leaf
                    size={15}
                    className="text-green-600"
                  />

                  Vegetarian only
                </label>

                {query && (
                  <button
                    onClick={clearSearch}
                    className="text-sm font-semibold text-orange-600"
                  >
                    Clear search
                  </button>
                )}
              </div>

              {/* SEARCH ERROR */}

              {searchError && (
                <p className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">
                  {searchError}
                </p>
              )}

              {/* SEARCH LOADING */}

              {searching && (
                <div className="mb-4 flex items-center gap-2 rounded-xl bg-white p-4 text-sm text-slate-500">
                  <RefreshCw
                    size={16}
                    className="animate-spin text-orange-500"
                  />
                  Searching live Swiggy dishes...
                </div>
              )}

              {/* SEARCH RESULTS */}

              {isSearching &&
                !searching &&
                !searchError &&
                searchResults.length === 0 && (
                  <p className="mb-4 rounded-xl bg-amber-50 p-4 text-sm text-amber-800">
                    No matching dishes found in this restaurant.
                  </p>
                )}

              {isSearching && searchResults.length > 0 ? (
                <div className="grid gap-4 sm:grid-cols-2">
                  {searchResults.map((item, index) => (
                    <article
                      key={`${String(item.id)}-${index}`}
                      className="rounded-2xl border border-slate-200 bg-white p-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h3 className="font-bold">
                            {String(item.name || "Dish")}
                          </h3>

                          <p className="mt-2 font-semibold">
                            ₹{String(item.price ?? "—")}
                          </p>

                          {typeof item.description === "string" &&
  item.description.trim().length > 0 && (
    <p className="mt-2 text-xs text-slate-500">
      {String(item.description)}
    </p>
  )}
                        </div>

                        <span className="rounded-lg border border-green-600 px-2 py-1 text-xs text-green-700">
                          Dish
                        </span>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <>
                  {/* CATEGORY NAVIGATION */}

                  <div className="mb-5 flex gap-2 overflow-x-auto pb-2">
                    {visibleCategories.map(
                      ({ category, key }) => (
                        <button
                          key={key}
                          onClick={() => {
                            setActiveCategory(category.title);

                            document
                              .getElementById(`category-${key}`)
                              ?.scrollIntoView({
                                behavior: "smooth",
                                block: "start",
                              });
                          }}
                          className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition ${
                            activeCategory === category.title
                              ? "bg-orange-500 text-white"
                              : "border border-slate-200 bg-white text-slate-600 hover:border-orange-300"
                          }`}
                        >
                          {category.title}
                        </button>
                      )
                    )}
                  </div>

                  {/* CATEGORY SECTIONS */}

                  <div className="space-y-8">
                    {visibleCategories.map(
                      ({ category, key }) => (
                        <section
                          key={key}
                          id={`category-${key}`}
                          className="scroll-mt-28"
                        >
                          <div className="mb-4 flex items-center justify-between">
                            <h3 className="text-lg font-extrabold">
                              {category.title}
                            </h3>

                            <span className="text-xs text-slate-400">
                              {category.items?.length || 0} items
                            </span>
                          </div>

                          <div className="grid gap-4 md:grid-cols-2">
                            {(category.items || []).map(
                              (item) => (
                                <article
                                  key={item.id}
                                  className="flex gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-orange-200 hover:shadow-md"
                                >
                                  {/* DISH IMAGE */}

                                  <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                                    {item.imageUrl &&
                                      safeText(item.imageUrl) && (
                                        <Image
                                          src={item.imageUrl}
                                          alt={item.name}
                                          fill
                                          unoptimized
                                          className="object-cover"
                                          sizes="112px"
                                        />
                                      )}
                                  </div>

                                  {/* DISH DETAILS */}

                                  <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap items-center gap-2">
                                      <span
                                        className={`h-3 w-3 rounded-sm border-2 ${
                                          item.isVeg
                                            ? "border-green-600"
                                            : "border-red-500"
                                        }`}
                                      />

                                      {item.isBestseller && (
                                        <span className="text-[10px] font-bold uppercase tracking-wide text-orange-600">
                                          Bestseller
                                        </span>
                                      )}
                                    </div>

                                    <h4 className="mt-2 font-bold leading-snug">
                                      {item.name}
                                    </h4>

                                    <p className="mt-1 text-sm font-semibold">
                                      ₹{item.price}
                                    </p>

                                    {item.rating && (
                                      <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                                        <Star
                                          size={12}
                                          className="fill-amber-400 text-amber-400"
                                        />
                                        {item.rating}
                                      </p>
                                    )}

                                    {item.description && (
                                      <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-500">
                                        {item.description}
                                      </p>
                                    )}

                                    <div className="mt-3 flex flex-wrap gap-2">
                                      {item.hasVariants && (
                                        <span className="rounded-md bg-blue-50 px-2 py-1 text-[10px] text-blue-700">
                                          Customizable
                                        </span>
                                      )}

                                      {item.hasAddons && (
                                        <span className="rounded-md bg-purple-50 px-2 py-1 text-[10px] text-purple-700">
                                          Add-ons available
                                        </span>
                                      )}

                                      {item.inStock === 0 && (
                                        <span className="rounded-md bg-red-50 px-2 py-1 text-[10px] text-red-700">
                                          Out of stock
                                        </span>
                                      )}
                                    </div>

                                    <p className="mt-2 text-[11px] text-slate-400">
                                      {item.hasVariants ||
                                      item.hasAddons
                                        ? "Customization details available"
                                        : "No customization"}
                                    </p>

                                    <div className="mt-3 flex items-center justify-between gap-2">
                                      <span className="text-xs text-slate-500">
                                        {cartItems.find(
                                          (entry) => entry.menu_item_id === item.id
                                        )?.quantity ?? 0} in cart
                                      </span>
                                      <div className="flex items-center gap-2">
                                        <button
                                          type="button"
                                          disabled={
                                            cartBusy ||
                                            (cartItems.find(
                                              (entry) => entry.menu_item_id === item.id
                                            )?.quantity ?? 0) === 0
                                          }
                                          onClick={() => changeCartItem(item, -1)}
                                          className="rounded-lg border border-slate-200 p-2 disabled:opacity-40"
                                          aria-label={`Decrease ${item.name}`}
                                        >
                                          <Minus size={14} />
                                        </button>
                                        <button
                                          type="button"
                                          disabled={cartBusy || item.inStock === 0}
                                          onClick={() => changeCartItem(item, 1)}
                                          className="flex items-center gap-1 rounded-lg bg-orange-500 px-3 py-2 text-xs font-bold text-white disabled:opacity-40"
                                        >
                                          <Plus size={14} />
                                          Add
                                        </button>
                                      </div>
                                    </div>
                                  </div>
                                </article>
                              )
                            )}
                          </div>

                          {category.hasMoreItems && (
                            <p className="mt-3 text-xs text-slate-400">
                              More items are available in this category.
                            </p>
                          )}
                        </section>
                      )
                    )}
                  </div>

                  {/* LOAD MORE */}

                  {menu?.hasMore && (
                    <button
                      onClick={loadMoreCategories}
                      disabled={loadingMore}
                      className="mt-8 flex w-full items-center justify-center gap-2 rounded-xl border border-orange-200 bg-white py-3 text-sm font-bold text-orange-600 hover:bg-orange-50 disabled:opacity-50"
                    >
                      {loadingMore ? (
                        <RefreshCw
                          size={16}
                          className="animate-spin"
                        />
                      ) : (
                        <ChevronDown size={17} />
                      )}

                      {loadingMore
                        ? "Loading categories..."
                        : "Load more categories"}
                    </button>
                  )}
                </>
              )}
            </section>
          </>
        )}
      </div>

      {cartItems.length > 0 && (
        <div className="fixed bottom-5 left-4 right-4 z-40 mx-auto flex max-w-md items-center justify-between rounded-2xl bg-slate-900 px-5 py-4 text-white shadow-2xl">
          <div className="flex items-center gap-3">
            <ShoppingCart size={22} />
            <div>
              <p className="text-sm font-bold">
                {cartItems.reduce(
                  (total, item) => total + item.quantity,
                  0
                )} items in cart
              </p>
              <p className="text-xs text-slate-300">Live Swiggy cart</p>
            </div>
          </div>
          <span className="text-xs font-semibold text-green-300">
            {cartBusy ? "Updating..." : "Updated"}
          </span>
        </div>
      )}

      {cartMessage && (
        <div
          role="status"
          className="fixed bottom-24 right-4 z-50 max-w-sm rounded-xl border border-orange-200 bg-white p-4 text-sm font-medium text-slate-700 shadow-xl"
        >
          {cartMessage}
        </div>
      )}
    </main>
  );
}

