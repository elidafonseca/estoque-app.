import { SimulationRequest, SimulationResponse } from "../types/models";
import { apiRequest } from "./http";

export function simulate(token: string, payload: SimulationRequest) {
  return apiRequest<SimulationResponse>({
    method: "POST",
    path: "/simulation",
    token,
    body: payload,
  });
}
