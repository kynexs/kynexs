export type DashboardUserRow = {
  id: string;
  name: string;
  email: string;
  role: string;
  gamingZoneId: string | null;
  gamingZoneName: string | null;
  createdAt: string;
};

export type DashboardUserRole = "admin" | "user" | "zone";
