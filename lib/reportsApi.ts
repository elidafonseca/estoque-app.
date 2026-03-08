import * as FileSystem from "expo-file-system";
import * as Sharing from "expo-sharing";
import { API_BASE_URL } from "../constants/api";
import { ApiError } from "./http";

async function downloadAndShare(token: string, path: string) {
  const url = `${API_BASE_URL}${path}`;

  const fileUri = `${FileSystem.documentDirectory}relatorio_${Date.now()}.csv`;

  const res = await FileSystem.downloadAsync(url, fileUri, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (res.status !== 200) {
    // tenta ler mensagem (nem sempre vem)
    throw new ApiError(res.status, `Falha ao baixar relatório (HTTP ${res.status})`);
  }

  // abre o compartilhamento: salvar em arquivos / enviar / etc.
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(res.uri, {
      mimeType: "text/csv",
      dialogTitle: "Salvar/Compartilhar relatório",
      UTI: "public.comma-separated-values-text",
    });
  } else {
    // fallback: pelo menos avisa onde ficou
    // (no Android geralmente Sharing funciona)
    alert(`Arquivo salvo em: ${res.uri}`);
  }
}

export function reportIn(token: string, productId: string) {
  return downloadAndShare(token, `/reports/products/${productId}/in`);
}

export function reportOut(token: string, productId: string) {
  return downloadAndShare(token, `/reports/products/${productId}/out`);
}

export function reportAll(token: string, productId: string) {
  return downloadAndShare(token, `/reports/products/${productId}/all`);
}
