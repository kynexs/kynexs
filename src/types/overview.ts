export type OverviewStats = {
  allUsers: number;
  totalRegistrations: number;
  todayRegistrations: number;
  todayUnrepliedMessages: number;
};

export type OverviewRegistrationItem = {
  id: string;
  teamName: string;
  contactName: string;
  type: "INDIVIDUAL" | "SQUAD";
  status: "PENDING" | "APPROVED" | "REJECTED";
  createdAt: string;
  partnerName: string | null;
};

export type OverviewContactItem = {
  id: string;
  name: string;
  email: string;
  message: string;
  createdAt: string;
};

export type OverviewUserItem = {
  id: string;
  name: string;
  email: string;
  role: string;
  createdAt: string;
};

export type OverviewData = {
  stats: OverviewStats;
  latestRegistrations: OverviewRegistrationItem[];
  unrepliedContacts: OverviewContactItem[];
  zoneRegistrations: OverviewRegistrationItem[];
  recentUsers: OverviewUserItem[];
  instituteRegistrations: OverviewRegistrationItem[];
};
