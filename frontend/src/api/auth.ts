import { apiRequest } from "./client";
import type { TokenResponse, User } from "../types";

export function registerUser(payload: {
  name: string;
  email: string;
  password: string;
}): Promise<User> {
  return apiRequest<User>("/api/auth/register", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function loginUser(payload: {
  email: string;
  password: string;
}): Promise<TokenResponse> {
  return apiRequest<TokenResponse>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function fetchCurrentUser(): Promise<User> {
  return apiRequest<User>("/api/auth/me");
}
