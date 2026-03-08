import { apiRequest } from "./http";

export type FormatProductsResponse = {
  format: {
    formatId: string;
    nomeFormato: string;
    m2PorCaixa: number;
    m2PorPalett: number;
    caixasPorPalett: number;
  };
  products: {
    id: string;
    nameDisplay: string;
    photoUrl?: string | null;

    // ✅ novo modelo
    stockBoxes: number;
    stockPallets: number;

    // ✅ opcional (equivalente)
    m2Total?: number;
  }[];
};

export async function getProductsByFormat(token: string, formatId: string) {
  return apiRequest<FormatProductsResponse>({
    method: "GET",
    path: `/formats/${formatId}/products`,
    token,
  });
}
