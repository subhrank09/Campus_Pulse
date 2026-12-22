
import { CampusStats, GroupOrder } from "@/types";

export const campusInfo = {
  name: "BIT Mesra - Deoghar Campus",
  location: "Deoghar, Jharkhand",
  studentName: "Subhrank",
};

export const campusStats: CampusStats = {
  totalOrders: 2840,
  activeStudents: 1240,
  averageRating: 4.6,
  totalSavings: 48600,
};

export const groupOrders: GroupOrder[] = [
  {
    id: "GRP101",
    title: "Late Night Cravings",
    restaurant: "The Hungry Hub",
    members: 4,
    maxMembers: 6,
    deadline: "10 minutes left",
    savings: 35,
    status: "active",
  },
  {
    id: "GRP102",
    title: "Friday Pizza Party",
    restaurant: "Pizza Corner",
    members: 3,
    maxMembers: 5,
    deadline: "18 minutes left",
    savings: 50,
    status: "active",
  },
  {
    id: "GRP103",
    title: "Hostel Dinner Squad",
    restaurant: "The Biryani House",
    members: 5,
    maxMembers: 6,
    deadline: "5 minutes left",
    savings: 45,
    status: "active",
  },
];
