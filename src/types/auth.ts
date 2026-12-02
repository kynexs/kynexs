export type Permission =
  | "registration:read"
  | "registration:update-status"
  | "registration:delete"
  | "contact:read"
  | "contact:delete"
  | "gaming-zone:read"
  | "gaming-zone:delete"
  | "institute:read"
  | "institute:delete"
  | "users:manage"
  | "overview:read"
  | "matches:read"
  | "zone:read";

export type AppRole = "admin" | "user" | "zone";
