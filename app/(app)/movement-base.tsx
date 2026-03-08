import { router } from "expo-router";
import React, { useContext, useEffect, useMemo, useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { AuthContext } from "../../lib/auth";
import { getFormatById } from "../../lib/formatsApi";
import { ApiError } from "../../lib/http";
import { movementIn, movementOut } from "../../lib/movementsApi";

import { Loading } from "../../components/Loading";
import { Line, MovementLinesEditor } from "../../components/MovementLinesEditor";
import { PrimaryButton } from "../../components/PrimaryButton";
import { ProductPicker } from "../../components/ProductPicker";

import { Format, MovementUnit, ProductListItem } from "../../types/models";

export default function MovementBase({ mode }: { mode: "IN" | "OUT" }) {
  const { token } = useContext(AuthContext);

  const [selectedProduct, setSelectedProduct] = useState<ProductListItem | null>(null);
  const [format, setFormat] = useState<Format | null>(null);

  const [stockBoxes, setStockBoxes] = useState<number | null>(null);
  const [stockPallets, setStockPallets] = useState<number | null>(null);

  const [openPallets, setOpenPallets] = useState<number>(0);

  const [lines, setLines] = useState<Line[]>([{ id: "l1", unit: null, quantity: "" }]);

  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const hasProduct = !!selectedProduct?.id;

  const title = useMemo(() => (mode === "IN" ? "Entrada" : "Saída"), [mode]);

  // Carrega formato do produto selecionado (somente para exibir conversão equivalente m² opcional)
  useEffect(() => {
    (async () => {
      if (!token || !selectedProduct?.formatId) {
        setFormat(null);
        return;
      }
      try {
        const f = await getFormatById(token, selectedProduct.formatId);
        setFormat(f);
      } catch (e) {
        const msg = e instanceof ApiError ? e.message : "Falha ao carregar formato";
        Alert.alert("Erro", msg);
        setFormat(null);
      }
    })();
  }, [token, selectedProduct?.formatId]);

  // Reseta infos quando troca produto
  useEffect(() => {
    setStockBoxes(null);
    setStockPallets(null);
    setOpenPallets(0);
    setLines([{ id: "l1", unit: null, quantity: "" }]);
  }, [selectedProduct?.id]);

  async function submit() {
    if (!token) return;

    if (!selectedProduct?.id) {
      Alert.alert("Atenção", "Selecione um produto.");
      return;
    }

    if (!selectedProduct?.formatId) {
      Alert.alert("Atenção", "Este produto está sem formato vinculado.");
      return;
    }

    // ✅ Agora: só CAIXA/PALETT e inteiros
    const items = lines
      .map((l) => ({
        unit: l.unit,
        quantity: parseIntSafe(l.quantity),
      }))
      .filter((x) => x.unit && x.quantity > 0) as { unit: MovementUnit; quantity: number }[];

    if (!items.length) {
      Alert.alert("Atenção", "Informe pelo menos 1 linha com unidade e quantidade > 0.");
      return;
    }

    // valida se algum unit inválido passou (defensivo)
    if (items.some((i) => i.unit !== "CAIXA" && i.unit !== "PALETT")) {
      Alert.alert("Atenção", "Movimentação aceita apenas CAIXA ou PALETT.");
      return;
    }

    setSubmitting(true);
    try {
      if (mode === "IN") {
        const payload = { productId: selectedProduct.id, items };
        const res = await movementIn(token, payload);

        setStockBoxes(res.stockBoxes);
        setStockPallets(res.stockPallets);

        Alert.alert("Ok", `Novo saldo: ${res.stockPallets} paletts • ${res.stockBoxes} caixas`);
      } else {
        const payload = { productId: selectedProduct.id, openPallets, items };
        const res = await movementOut(token, payload);

        setStockBoxes(res.stockBoxes);
        setStockPallets(res.stockPallets);

        Alert.alert("Ok", `Novo saldo: ${res.stockPallets} paletts • ${res.stockBoxes} caixas`);
      }

      setLines([{ id: "l1", unit: null, quantity: "" }]);

      router.push({
        pathname: "/(app)/product/[id]",
        params: { id: selectedProduct.id },
      });
    } catch (e) {
      if (e instanceof ApiError) {
        const isInsufficient =
          e.status === 409 &&
          (e.payload?.error === "insufficient_stock" ||
            (typeof e.message === "string" && e.message.toLowerCase().includes("insufficient")));

        if (isInsufficient) {
          Alert.alert("Estoque insuficiente", "Não é possível retirar mais do que o saldo.");
        } else {
          Alert.alert("Erro", e.message);
        }
      } else {
        Alert.alert("Erro", "Falha ao registrar movimentação");
      }
    } finally {
      setSubmitting(false);
    }
  }

  if (!token) return null;
  if (loading) return <Loading />;

  // equivalentes opcionais (apenas info; fonte da verdade é box/pallet)
  const m2PerBox = format?.m2PorCaixa ?? 0;
  const m2Total =
    stockBoxes !== null && m2PerBox > 0 ? stockBoxes * m2PerBox : null;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.screenTitle}>{title}</Text>

      <ProductPicker token={token} value={selectedProduct} onChange={setSelectedProduct} />

      {mode === "IN" ? (
          <PrimaryButton
            title="Cadastrar novo produto"
            onPress={() => router.push("/(app)/product/new")}
          />
        ) : null}

      {hasProduct ? (
        <View style={styles.infoBox}>
          <Text style={styles.infoTitle}>{selectedProduct?.nameDisplay}</Text>

          <Text style={styles.infoSub}>
            Saldo atual:{" "}
            <Text style={styles.bold}>{stockPallets ?? "-"}</Text> paletts •{" "}
            <Text style={styles.bold}>{stockBoxes ?? "-"}</Text> caixas
          </Text>

          {m2Total !== null ? (
            <Text style={styles.infoSub}>≈ Equivalente: {m2Total.toFixed(2)} m²</Text>
          ) : null}

          {mode === "OUT" ? (
            <View style={styles.openPalletBox}>
              <Text style={styles.openPalletLabel}>Abrir paletts</Text>

              <View style={styles.stepper}>
                <Pressable
                  onPress={() => setOpenPallets((v) => Math.max(0, v - 1))}
                  style={[styles.stepBtn, openPallets === 0 && styles.stepBtnDisabled]}
                  disabled={openPallets === 0}
                >
                  <Text style={styles.stepBtnText}>-</Text>
                </Pressable>

                <Text style={styles.stepValue}>{openPallets}</Text>

                <Pressable
                  onPress={() => setOpenPallets((v) => v + 1)}
                  style={styles.stepBtn}
                >
                  <Text style={styles.stepBtnText}>+</Text>
                </Pressable>
              </View>

              <Text style={styles.openPalletHint}>
                Abrir pallet converte 1 pallet em {format?.caixasPorPalett ?? "N"} caixas (antes de retirar).
              </Text>
            </View>
          ) : null}
        </View>
      ) : null}

      <MovementLinesEditor lines={lines} onChange={setLines} />

      <PrimaryButton
        title={submitting ? "Enviando..." : "Confirmar"}
        onPress={submit}
        disabled={submitting}
      />
    </ScrollView>
  );
}

function parseIntSafe(v: string): number {
  const s = (v || "").trim().replace(",", ".");
  const n = Number(s);
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.floor(n));
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 12 },
  screenTitle: { fontSize: 18, fontWeight: "900" },

  infoBox: { padding: 12, borderWidth: 1, borderColor: "#eee", borderRadius: 12, gap: 8 },
  infoTitle: { fontSize: 16, fontWeight: "800" },
  infoSub: { marginTop: 2, color: "#666" },
  bold: { color: "#111", fontWeight: "900" },

  openPalletBox: { marginTop: 10, paddingTop: 10, borderTopWidth: 1, borderTopColor: "#f0f0f0", gap: 8 },
  openPalletLabel: { fontWeight: "800" },
  openPalletHint: { color: "#666", fontSize: 12, lineHeight: 16 },

  stepper: { flexDirection: "row", alignItems: "center", gap: 12 },
  stepBtn: { width: 44, height: 40, borderRadius: 10, backgroundColor: "#111", alignItems: "center", justifyContent: "center" },
  stepBtnDisabled: { opacity: 0.4 },
  stepBtnText: { color: "#fff", fontSize: 18, fontWeight: "900" },
  stepValue: { minWidth: 40, textAlign: "center", fontSize: 16, fontWeight: "900" },
});
