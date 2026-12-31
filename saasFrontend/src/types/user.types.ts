import type { Pagination } from "./api.types";

// ---------- Roles ----------
// One list is the source of truth: the array gives you the values at runtime
// (for dropdowns), and the type is built from it, so the two can never disagree.
export const ROLES = ["Owner", "Admin", "Manager", "Employee"] as const;
export type Role = (typeof ROLES)[number];

// ---------- User ----------
export interface User {
  _id: string;
  username: string;
  name: string;
  email: string;
  phone: string;
  role: Role;
  organisationId: string;
  isActive: boolean;
  avatar: string;          // required, because the backend rejects a signup without one
  coverImage?: string;  
  createdAt: string;
  updatedAt: string;
}

// Short form used when the backend populates a person inside another document
// (a team's manager or members, a task's assignee).
export type UserSummary = Pick<User, "_id" | "name" | "username"> & {
  role?: Role;
};

// ---------- Responses (what the backend sends back) ----------
export interface LoginData {
  user: User;
  accessToken: string;
}

export interface MembersListData {
  users: User[];
  pagination: Pagination;
}

// ---------- Payloads (what the frontend sends) ----------
export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterOrganisationPayload {
  organisationName: string;
  name: string;
  username: string;
  email: string;
  password: string;
  phone: string;
 avatar: File;                 // was string
  coverImage?: File | null;     // was string
}


export interface InviteMemberPayload {
  name: string;
  email: string;
  phone: string;
}
export interface CreateUserResponse {
  user: User;
  emailSent: boolean;
}

export interface ChangeRolePayload {
  role: Role;
}


export interface ResetPasswordPayload {
  password: string;
  confirmPassword?: string;
}
export interface ForgotPasswordPayload {
  email:string;
}

// Query string for GET /users/members
export interface MembersQuery {
  page?: number;
  limit?: number;
  search?: string;
  role?: Role;
}
export interface Message {
  message?: String;
}