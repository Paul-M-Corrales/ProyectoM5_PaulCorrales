export type Role = "customer" | "admin";

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: Role;
}
