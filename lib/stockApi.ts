import { apiRequest } from "./http";

export type StockFormatItem = {
  formatId: string;
  nomeFormato: string;
  m2PorCaixa: number;
  caixasPorPalett: number;
  m2PorPalett: number;
};

export async function getStock(token: string) {
  const res = await apiRequest<{ items: StockFormatItem[] }>({
    method: "GET",
    path: "/stock",
    token
  });

  return res.items;
}
