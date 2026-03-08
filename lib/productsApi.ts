import { ProductListItem } from "../types/models";
import { apiRequest } from "./http";

/**
 * Lista produtos.
 * Agora o produto vem com formatId (vínculo), e não tem mais unidades por produto.
 */
export async function getProducts(token: string, search?: string) {
  const q = search ? `?search=${encodeURIComponent(search)}` : "";
  const res = await apiRequest<{ items: ProductListItem[] }>({
    method: "GET",
    path: `/products${q}`,
    token,
  });
  return res.items;
}

export async function getProductById(token: string, productId: string) {
  return apiRequest<ProductListItem>({
    method: "GET",
    path: `/products/${productId}`,
    token,
  });
}

/**
 * Cria produto já vinculado ao formato.
 * Antes: { nameDisplay }
 * Agora: { nameDisplay, formatId }
 */
export async function createProduct(
  token: string,
  payload: { nameDisplay: string; formatId: string; photoUrl?: string | null }
) {
  return apiRequest<{ id: string; formatId: string }>({
    method: "POST",
    path: "/products",
    token,
    body: payload,
  });
}

/**
 * (Opcional) Vincular/alterar formato do produto depois de criado.
 * POST /products/{id}/formats
 */
export async function linkFormatToProduct(
  token: string,
  productId: string,
  payload: { formatId: string }
) {
  return apiRequest<{ ok: boolean; productId: string; formatId: string }>({
    method: "POST",
    path: `/products/${productId}/formats`,
    token,
    body: payload,
  });
}
