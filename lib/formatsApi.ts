import { Format } from "../types/models";
import { apiRequest } from "./http";

export type CreateFormatRequest = {
  nomeFormato: string;
  pecasPorCaixa: number;
  m2PorCaixa: number;
  caixasPorPalett: number;
  m2PorPalett: number;
  kgPorCaixa: number;
  kgPorPalett: number;
};

export async function getFormats(token: string, search?: string, active?: boolean) {
  const params = new URLSearchParams();
  if (search) params.set("search", search);
  if (active !== undefined) params.set("active", String(active));
  const q = params.toString() ? `?${params.toString()}` : "";

  const res = await apiRequest<{ items: Format[] }>({
    method: "GET",
    path: `/formats${q}`,
    token,
  });
  return res.items;
}

export async function getFormatById(token: string, formatId: string) {
  return apiRequest<Format>({
    method: "GET",
    path: `/formats/${formatId}`,
    token,
  });
}

export async function createFormat(token: string, payload: CreateFormatRequest) {
  return apiRequest<{ formatId: string }>({
    method: "POST",
    path: "/formats",
    token,
    body: payload,
  });
}
