
const API_BASE = (
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8000"
).replace(/\/+$/, "");

// -------------------- TYPES --------------------

export interface SwiggyRestaurant {
  id: string;
  name: string;
  cuisines: string[];
  avgRating: number;
  totalRatings: string;
  costForTwo: string;
  areaName: string;
  distanceKm: number;
  deliveryTimeMinutes: number;
  deliveryTimeRange: string;
  veg?: boolean;
  imageUrl: string;
  availabilityStatus: "OPEN" | "CLOSED" | "UNAVAILABLE";
}

export interface SwiggyRestaurantSearchData {
  restaurants: SwiggyRestaurant[];
  dishes: unknown[];
  total: number;
  totalRestaurants: number;
  totalDishes: number;
  query: string;
  hasMore: boolean;
  nextOffset: number;
}

export interface SwiggyAddress {
  id: string;
  label: string;
  details: string;
  category: string;
}

export interface SwiggyMenuItem {
  id: string;
  name: string;
  price: number;
  inStock: number;
  isVeg?: boolean;
  isBestseller?: boolean;
  rating?: string;
  hasVariants?: boolean;
  hasAddons?: boolean;
  description?: string;
  imageUrl?: string;
}

export interface SwiggyMenuCategory {
  title: string;
  categoryId?: string;
  items?: SwiggyMenuItem[];
  subcategories?: SwiggyMenuCategory[];
  totalItems?: number;
  hasMoreItems?: boolean;
}

export interface SwiggyMenuRestaurant {
  id: string;
  name: string;
  city?: string;
  areaName?: string;
  cuisines?: string[];
  avgRating?: number;
  avgRatingString?: string;
  totalRatingsString?: string;
  costForTwoMessage?: string;
  isOpen?: boolean;
  deliveryTime?: number;
  slaString?: string;
  address?: string;
  imageUrl?: string;
}

export interface SwiggyRestaurantMenuData {
  restaurant: SwiggyMenuRestaurant;
  categories: SwiggyMenuCategory[];
  totalCategories: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}

export interface SwiggyMenuSearchData {
  [key: string]: unknown;
}

export interface SwiggyCartItem {
  menu_item_id: string;
  quantity: number;
  variants?: unknown[];
  variantsV2?: unknown;
  addons?: Array<{
    choice_id: string;
    group_id: string;
  }>;
}

export interface SwiggyCartApiResponse {
  success: boolean;
  data: unknown;
  detail?: string;
}

interface ApiResponse<T> {
  success: boolean;
  data: T;
  detail?: string;
}

// -------------------- SAFE INPUT HELPERS --------------------

function safeString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return (
    value !== null &&
    typeof value === "object" &&
    !Array.isArray(value)
  );
}

// -------------------- API HELPER --------------------

async function apiGet<T>(path: string): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    method: "GET",
    cache: "no-store",
    headers: {
      Accept: "application/json",
    },
  });

  let body: unknown;

  try {
    body = await response.json();
  } catch {
    throw new Error(
      `Backend returned an invalid response (${response.status}).`
    );
  }

  if (!response.ok) {
    let detail = `API request failed (${response.status})`;

    if (isRecord(body) && typeof body.detail === "string") {
      detail = body.detail;
    }

    throw new Error(detail);
  }

  return body as T;
}

// -------------------- ADDRESS PARSER --------------------

function findAddressRecords(
  value: unknown,
  depth = 0
): Record<string, unknown>[] {
  if (!value || typeof value !== "object" || depth > 10) {
    return [];
  }

  if (Array.isArray(value)) {
    const records = value.filter(isRecord);

    const hasAddressIds = records.some(
      (item) =>
        typeof item.id === "string" ||
        typeof item.addressId === "string" ||
        typeof item.address_id === "string"
    );

    if (hasAddressIds) {
      return records;
    }

    return value.flatMap((item) =>
      findAddressRecords(item, depth + 1)
    );
  }

  const object = value as Record<string, unknown>;

  const preferredKeys = [
    "addresses",
    "savedAddresses",
    "saved_addresses",
    "data",
    "result",
    "results",
    "response",
    "content",
  ];

  for (const key of preferredKeys) {
    if (object[key] !== undefined) {
      const records = findAddressRecords(
        object[key],
        depth + 1
      );

      if (records.length > 0) {
        return records;
      }
    }
  }

  return [];
}

// -------------------- GET SAVED ADDRESSES --------------------

export async function getSwiggyAddresses(): Promise<SwiggyAddress[]> {
  const response = await apiGet<ApiResponse<unknown>>(
    "/api/swiggy/addresses"
  );

  if (!response?.success) {
    throw new Error("Unable to retrieve Swiggy saved addresses.");
  }

  const records = findAddressRecords(response.data);

  return records
    .map((record): SwiggyAddress | null => {
      const rawId =
        record.id ??
        record.addressId ??
        record.address_id;

      const id = safeString(rawId);

      if (!id) return null;

      const label =
        record.addressTag ??
        record.name ??
        record.label ??
        record.addressCategory ??
        "Saved address";

      const details =
        record.addressLine ??
        record.completeAddress ??
        record.formattedAddress ??
        record.address ??
        record.locality ??
        "";

      const category =
        record.addressCategory ??
        record.addressType ??
        "Other";

      return {
        id,
        label: safeString(label) || "Saved address",
        details: safeString(details),
        category: safeString(category) || "Other",
      };
    })
    .filter(
      (item): item is SwiggyAddress => item !== null
    );
}

// -------------------- SEARCH RESTAURANTS --------------------

export async function searchSwiggyRestaurants(
  query: string,
  addressId: string,
  offset = 0
): Promise<SwiggyRestaurantSearchData> {
  const safeQuery = safeString(query);
  const safeAddressId = safeString(addressId);

  if (!safeQuery) {
    throw new Error("Enter a restaurant name or cuisine.");
  }

  if (!safeAddressId) {
    throw new Error("Please select a Swiggy delivery address.");
  }

  if (!Number.isInteger(offset) || offset < 0 || offset > 10000) {
    throw new Error("Invalid restaurant pagination offset.");
  }

  const params = new URLSearchParams({
    query: safeQuery,
    address_id: safeAddressId,
    offset: String(offset),
  });

  const response = await apiGet<
    ApiResponse<SwiggyRestaurantSearchData>
  >(`/api/swiggy/restaurants?${params.toString()}`);

  if (!response?.success || !response.data) {
    throw new Error(
      "Invalid restaurant response received from Swiggy."
    );
  }

  return response.data;
}

// -------------------- GET RESTAURANT MENU --------------------

export async function getSwiggyRestaurantMenu(
  restaurantId: string,
  addressId: string,
  page = 1,
  pageSize = 5
): Promise<SwiggyRestaurantMenuData> {
  const safeRestaurantId = safeString(restaurantId);
  const safeAddressId = safeString(addressId);

  if (!safeRestaurantId || !safeAddressId) {
    throw new Error(
      "Restaurant ID or delivery address is missing. Please return to Discover and select the restaurant again."
    );
  }

  if (!Number.isInteger(page) || page < 1) {
    throw new Error("Invalid menu page.");
  }

  if (!Number.isInteger(pageSize) || pageSize < 1) {
    throw new Error("Invalid menu page size.");
  }

  const params = new URLSearchParams({
    address_id: safeAddressId,
    page: String(page),
    page_size: String(Math.min(Math.max(pageSize, 1), 8)),
  });

  const response = await apiGet<
    ApiResponse<SwiggyRestaurantMenuData>
  >(
    `/api/swiggy/restaurants/${encodeURIComponent(
      safeRestaurantId
    )}/menu?${params.toString()}`
  );

  if (!response?.success || !response.data) {
    throw new Error("Unable to load this restaurant's menu.");
  }

  if (!Array.isArray(response.data.categories)) {
    throw new Error(
      "The restaurant response did not contain valid menu categories."
    );
  }

  return response.data;
}

// -------------------- SEARCH MENU ITEMS --------------------

export async function searchSwiggyMenu(
  query: string,
  addressId: string,
  restaurantId?: string,
  vegFilter?: 0 | 1,
  offset = 0
): Promise<SwiggyMenuSearchData> {
  const safeQuery = safeString(query);
  const safeAddressId = safeString(addressId);
  const safeRestaurantId = safeString(restaurantId);

  if (!safeQuery) {
    throw new Error("Enter a dish name to search.");
  }

  if (!safeAddressId) {
    throw new Error("Please select a delivery address.");
  }

  if (!Number.isInteger(offset) || offset < 0) {
    throw new Error("Invalid dish search offset.");
  }

  const params = new URLSearchParams({
    query: safeQuery,
    address_id: safeAddressId,
    offset: String(offset),
  });

  if (safeRestaurantId) {
    params.set("restaurant_id", safeRestaurantId);
  }

  if (vegFilter !== undefined) {
    params.set("veg_filter", String(vegFilter));
  }

  const response = await apiGet<
    ApiResponse<SwiggyMenuSearchData>
  >(`/api/swiggy/menu/search?${params.toString()}`);

  if (!response?.success || !response.data) {
    throw new Error("Dish search failed.");
  }

  return response.data;
}

// -------------------- GET SWIGGY CART --------------------

export async function getSwiggyCart(
  addressId: string,
  restaurantName?: string
): Promise<unknown> {
  const safeAddressId = safeString(addressId);

  if (!safeAddressId) {
    throw new Error("Select a delivery address first.");
  }

  const params = new URLSearchParams({
    address_id: safeAddressId,
  });

  const safeRestaurantName = safeString(restaurantName);

  if (safeRestaurantName) {
    params.set("restaurant_name", safeRestaurantName);
  }

  const response = await apiGet<SwiggyCartApiResponse>(
    `/api/swiggy/cart?${params.toString()}`
  );

  if (!response?.success) {
    throw new Error("Unable to retrieve the Swiggy cart.");
  }

  return response.data;
}

// -------------------- UPDATE SWIGGY CART --------------------

export async function updateSwiggyCart(
  restaurantId: string,
  addressId: string,
  cartItems: SwiggyCartItem[]
): Promise<unknown> {
  const safeRestaurantId = safeString(restaurantId);
  const safeAddressId = safeString(addressId);

  if (!safeRestaurantId || !safeAddressId) {
    throw new Error("Restaurant and delivery address are required.");
  }

  if (!Array.isArray(cartItems) || cartItems.length === 0) {
    throw new Error("Add at least one item to the cart.");
  }

  const response = await fetch(`${API_BASE}/api/swiggy/cart`, {
    method: "POST",
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      restaurant_id: safeRestaurantId,
      address_id: safeAddressId,
      cart_items: cartItems,
    }),
  });

  let body: unknown;

  try {
    body = await response.json();
  } catch {
    throw new Error("Invalid cart response from backend.");
  }

  if (!response.ok) {
    const detail =
      isRecord(body) && typeof body.detail === "string"
        ? body.detail
        : `Cart update failed (${response.status}).`;

    throw new Error(detail);
  }

  if (!isRecord(body) || body.success !== true) {
    const detail =
      isRecord(body) && typeof body.detail === "string"
        ? body.detail
        : "Unable to update the Swiggy cart.";

    throw new Error(detail);
  }

  return body.data;
}
