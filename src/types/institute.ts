export type InstituteType =
  | "INSTITUTE"
  | "SCHOOL"
  | "COLLEGE"
  | "COACHING"
  | "UNIVERSITY";

export type InstituteRow = {
  id: string;
  name: string;
  number: string;
  location: string;
  type: InstituteType;
  referralCode: string;
  individualCount: number;
  squadCount: number;
  createdAt: string;
};

export type InstituteStats = {
  referredRegistrations: number;
  topInstitute: {
    name: string;
    referralCode: string;
    count: number;
  } | null;
};

export type ReferralPartner = {
  kind: "zone" | "institute";
  name: string;
  label: string;
  referralCode: string;
};
