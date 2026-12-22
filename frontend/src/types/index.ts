
export interface Restaurant {
  id: string;
  name: string;
  cuisine: string;
  rating: number;
  deliveryTime: string;
  priceForTwo: number;
  image: string;
  offer?: string;
  isVeg?: boolean;
  distance: string;
  tags: string[];
}

export interface Offer {
  id: string;
  title: string;
  description: string;
  code: string;
  discount: string;
}

export interface GroupOrder {
  id: string;
  title: string;
  restaurant: string;
  members: number;
  maxMembers: number;
  deadline: string;
  savings: number;
  status: "active" | "completed";
}

export interface CampusStats {
  totalOrders: number;
  activeStudents: number;
  averageRating: number;
  totalSavings: number;
}
