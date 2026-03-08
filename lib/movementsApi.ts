import {
  MovementHistoryResponse,
  MovementRequestIn,
  MovementRequestOut,
  MovementResponse,
} from "../types/models";
import { apiRequest } from "./http";

export function movementIn(token: string, payload: MovementRequestIn) {
  return apiRequest<MovementResponse>({
    method: "POST",
    path: "/movements/in",
    token,
    body: payload,
  });
}

export function movementOut(token: string, payload: MovementRequestOut) {
  return apiRequest<MovementResponse>({
    method: "POST",
    path: "/movements/out",
    token,
    body: payload,
  });
}

export function getProductMovements(
  token: string,
  productId: string,
  take = 50,
  after?: string | null
) {
  const params = new URLSearchParams({ take: String(take) });
  if (after) params.set("after", after);

  return apiRequest<MovementHistoryResponse>({
    method: "GET",
    path: `/products/${productId}/movements?${params.toString()}`,
    token,
  });
}
