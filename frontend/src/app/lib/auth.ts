import { createContext, useContext } from "react";
import { TOKEN_KEY } from "./api";

// ── Auth
export type Role = "student" | "faculty" | "admin";
export interface AuthUser { 
  name: string; role: Role; uid: string; email: string; subject?: string; batch?: string;
  qualification?: string; experience?: string; assignedBatches?: string[]; mustChangePassword?: boolean;
  blockType?: "None" | "Dashboard" | "Attendance"; blockReason?: string; blockUntil?: string;
}

export const AuthCtx = createContext<{ user: AuthUser | null; login: (u: AuthUser) => void; logout: () => void }>({
  user: null, login: () => {}, logout: () => {},
});
export const useAuth = () => useContext(AuthCtx);

// Shape returned by POST /api/auth/login and /api/auth/register
export interface BackendUser {
  id: string;
  displayId: string; // human-friendly 5-digit ID, e.g. "48213" — NOT the Mongo _id
  name: string;
  email: string;
  role: Role;
  subject?: string;
  qualification?: string;
  experience?: string;
  assignedBatches?: string[];
  mustChangePassword?: boolean;
  blockType?: "None" | "Dashboard" | "Attendance";
  blockReason?: string;
  blockUntil?: string;
}

// Maps the backend's user object to the frontend's AuthUser shape.
// `batch` isn't returned by the backend today (it's only collected on the
// register form) — pass it through explicitly when you have it (e.g. right
// after registration) so it isn't lost.
export function toAuthUser(u: BackendUser, extra?: { batch?: string; subject?: string }): AuthUser {
  const prefix = u.role === "student" ? "STU" : u.role === "faculty" ? "FAC" : "ADM";
  return {
    name: u.name,
    role: u.role,
    uid: `${prefix}${u.displayId}`,
    email: u.email,
    batch: extra?.batch,
    subject: extra?.subject ?? u.subject,
    qualification: u.qualification,
    experience: u.experience,
    assignedBatches: u.assignedBatches,
    mustChangePassword: u.mustChangePassword,
    blockType: u.blockType,
    blockReason: u.blockReason,
    blockUntil: u.blockUntil,
  };
}

export function saveToken(token: string, remember = true) {
  clearToken();
  if (remember) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    sessionStorage.setItem(TOKEN_KEY, token);
  }
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(TOKEN_KEY);
}

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY);
}

// Kept for local/demo use only (e.g. Storybook, offline dev). No longer
// wired into LoginPage/RegisterPage — those now hit the real API.
export const DEMO_USERS: Record<string, AuthUser> = {
  student: { name: "Arjun Sharma", role: "student", uid: "22GCW7841", email: "arjun@student.gcw.in", batch: "JEE 2025–27 Batch A" },
  faculty: { name: "Dr. Rajesh Verma", role: "faculty", uid: "FAC0041", email: "rverma@faculty.gcw.in", subject: "Physics" },
  admin:   { name: "Priya Kapoor", role: "admin", uid: "ADM001", email: "admin@gcw.in" },
};