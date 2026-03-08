import { AuthResponse } from "../types/models";
import { apiRequest } from "./http";

export function login(username: string, pin: string) {
  return apiRequest<AuthResponse>({
    method: "POST",
    path: "/auth/login",
    body: { username, pin },
  });
}

