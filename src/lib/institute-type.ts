import type { InstituteType } from "@/types/institute";

export const INSTITUTE_TYPES: InstituteType[] = [
  "INSTITUTE",
  "SCHOOL",
  "COLLEGE",
  "COACHING",
  "UNIVERSITY",
];

export function instituteTypeLabel(type: InstituteType): string {
  switch (type) {
    case "INSTITUTE":
      return "Institute";
    case "SCHOOL":
      return "School";
    case "COLLEGE":
      return "College";
    case "COACHING":
      return "Coaching";
    case "UNIVERSITY":
      return "University";
    default: {
      const _exhaustive: never = type;
      return _exhaustive;
    }
  }
}

export function isInstituteType(value: string): value is InstituteType {
  return (INSTITUTE_TYPES as string[]).includes(value);
}
