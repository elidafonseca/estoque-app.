import { useLocalSearchParams } from "expo-router";
import React, { useContext, useEffect, useMemo, useState } from "react";
import { Alert, ScrollView, StyleSheet, Text, View } from "react-native";

import * as WebBrowser from "expo-web-browser";
import { Loading } from "../../../components/Loading";
import { PrimaryButton } from "../../../components/PrimaryButton";
import { AuthContext } from "../../../lib/auth";
import { getFormatById } from "../../../lib/formatsApi";
import { ApiError } from "../../../lib/http";
import { getProductMovements } from "../../../lib/movementsApi";
import { getProductById } from "../../../lib/productsApi";
import { reportAll, reportIn, reportOut } from "../../../lib/reportsApi";
import { Format, MovementHistoryItem, ProductListItem } from "../../../types/models";

export default function ProductDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { token } = useContext(AuthContext);

  const [product, setProduct] = useState<ProductListItem | null>(null);
  const [format, setFormat] = useState<Format | null>(null);
  const [history, setHistory] = useState<MovementHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    if (!token || !id) return;
    setLoading(true);
    try {
      const pid = String(id);

      const p = await getProductById(token, pid);
      setProduct(p);

      if (p.formatId) {
        const f = await getFormatById(token, p.formatId);
        setFormat(f);
      } else {
        setFormat(null);
      }

      const h = await getProductMovements(token, pid, 50);

      const sorted = [...(h.items || [])].sort((a, b) => {
        const ta = new Date(a.createdAt).getTime();
        const tb = new Date(b.createdAt).getTime();
        return tb - ta;
      });

      setHistory(sorted)

    } catch (e) {
      const msg = e instanceof ApiError ? e.message : "Falha ao carregar produto";
      Alert.alert("Erro", msg);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [token, id]);

  async function openReport(kind: "in" | "out" | "all") {
    if (!token || !id) return;
    try {
      const pid = String(id);
      const res =
        kind === "in" ? await reportIn(token, pid) :
        kind === "out" ? await reportOut(token, pid) :
        await reportAll(token, pid);

      await WebBrowser.openBrowserAsync(res.downloadUrl);
    } catch (e) {
      const msg = e instanceof ApiError ? e.message : "Falha ao gerar relatório";
      Alert.alert("Erro", msg);
    }
  }

  const stockBoxes = product?.stockBoxes ?? null;
  const stockPallets = product?.stockPallets ?? null;


  const m2Total = useMemo(() => {
    if (!format) return null;

    const boxes = Number((product as any)?.stockBoxes ?? 0);
    const pallets = Number((product as any)?.stockPallets ?? 0);

    const m2Box = Number(format.m2PorCaixa ?? 0);
    const m2Pallet = Number(format.m2PorPalett ?? 0);

    // Se não tiver conversão válida, não mostra equivalente
    if (m2Box <= 0 && m2Pallet <= 0) return null;

    const total =
      (m2Box > 0 ? boxes * m2Box : 0) +
      (m2Pallet > 0 ? pallets * m2Pallet : 0);

    return Number.isFinite(total) ? total : null;
  }, [product, format]);

  if (loading) return <Loading />;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>{product?.nameDisplay ?? `Produto ${id}`}</Text>

      {format ? (
        <>
          {/* CARD: FORMATO */}
          <View style={styles.box}>
            <Text style={styles.boxTitle}>Formato</Text>

            <Text style={styles.formatName}>{format.nomeFormato}</Text>

            <Text style={styles.sub}>
              m²/caixa: {format.m2PorCaixa} • caixas/palett: {format.caixasPorPalett}
              {format.m2PorPalett ? ` • m²/palett: ${format.m2PorPalett}` : ""}
            </Text>
          </View>

          {/* CARD: SALDO */}
          <View style={styles.box}>
            <Text style={styles.boxTitle}>Saldo</Text>

            <Text style={styles.saldoLine}>
              <Text style={styles.bold}>{stockPallets ?? "-"}</Text> paletts •{" "}
              <Text style={styles.bold}>{stockBoxes ?? "-"}</Text> caixas
            </Text>

            {m2Total !== null ? (
              <Text style={styles.sub}>≈ Equivalente: {m2Total.toFixed(2)} m²</Text>
            ) : null}
          </View>
        </>
      ) : (
        <Text style={styles.sub}>Produto sem formato vinculado.</Text>
      )}
      <View style={styles.box}>
        <Text style={styles.boxTitle}>Relatórios</Text>
        <PrimaryButton title="Entradas" onPress={() => openReport("in")} />
        <PrimaryButton title="Saídas" onPress={() => openReport("out")} />
        <PrimaryButton title="Completo" onPress={() => openReport("all")} />
      </View>

      <View style={styles.box}>
        <Text style={styles.boxTitle}>Histórico (últimos 50)</Text>

        {history.map((m) => (
        <View key={m.id} style={styles.row}>
          <Text style={styles.rowTitle}>{renderMovementTitle(m)}</Text>
          <Text style={styles.rowSub}>
            {m.userNameSnapshot} • {new Date(m.createdAt).toLocaleString()}
          </Text>
        </View>
        ))}
      </View>
    </ScrollView>
  );
}

function ptType(t: string | undefined) {
  if (t === "IN") return "Entrada";
  if (t === "OUT") return "Saída";
  return t ?? "";
}

function renderMovementTitle(m: MovementHistoryItem): string {
  const op = (m as any).operation as string | undefined;

  // Evento novo: abrir pallet
  if (op === "OPEN_PALLET") {
    const qtyP = (m as any).quantityPallets ?? (m as any).quantityUnit ?? 1;
    const qtyB = (m as any).quantityBoxes ?? 0;
    return `Abertura de pallet • ${qtyP} pallet(s) (+${qtyB} caixas)`;
  }

  const unit = (m as any).unit as string | undefined;
  const qb = (m as any).quantityBoxes;
  const qp = (m as any).quantityPallets;
  const qu = (m as any).quantityUnit;

  // Preferir quantityBoxes/quantityPallets (novo), senão cair no quantityUnit (antigo)
  if (unit === "CAIXA") {
    const q = qb ?? qu ?? 0;
    return `${ptType(m.type)} • ${q} caixa(s)`;
  }

  if (unit === "PALETT") {
    const q = qp ?? qu ?? 0;
    return `${ptType(m.type)} • ${q} pallet(s)`;
  }

  // fallback (caso venha sem unit)
  return `${ptType(m.type)}`;
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 12 },
  title: { fontSize: 18, fontWeight: "800" },
  sub: { color: "#666" },
  bold: { color: "#111", fontWeight: "900" },

  formatName: { fontSize: 15, fontWeight: "900", color: "#111" },
  saldoLine: { color: "#666" },

  box: { borderWidth: 1, borderColor: "#eee", borderRadius: 12, padding: 12, gap: 10 },
  boxTitle: { fontSize: 16, fontWeight: "800" },

  row: { paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: "#f2f2f2" },
  rowTitle: { fontWeight: "800" },
  rowSub: { color: "#666", marginTop: 2 },
});
