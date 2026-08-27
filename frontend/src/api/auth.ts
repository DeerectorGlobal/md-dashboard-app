import { apiFetch } from "./client";
import { User } from "../types";

interface LoginResponse {
  token: string;
  user: User;
}

interface MeResponse {
  user: User;
}

export function login(email: string, password: string): Promise<LoginResponse> {
  return apiFetch<LoginResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export function fetchMe(): Promise<MeResponse> {
  return apiFetch<MeResponse>("/auth/me");
}
