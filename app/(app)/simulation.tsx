import { router } from "expo-router";
import React, { useContext, useEffect, useMemo, useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";

import { AuthContext } from "../../lib/auth";
import { ApiError } from "../../lib/http";
import { movementOut } from "../../lib/movementsApi";
import { simulate } from "../../lib/simulationApi";

import { PrimaryButton } from "../../components/PrimaryButton";
import { ProductPicker } from "../../components/ProductPicker";

import { ProductListItem, SimulationResponse, SimulationUnit } from "../../types/models";

type UnitOption = { key: SimulationUnit; label: string };

const UNIT_OPTIONS: UnitOption[] = [
  { key: "M2", label: "m²" },
  { key: "CAIXA", label: "caixa" },
  { key: "PALETT", label: "pallet" },
];

export default function Simulation() {
  const { token } = useContext(AuthContext);

  const [selectedProduct, setSelectedProduct] = useState<ProductListItem | null>(null);

  const [unit, setUnit] = useState<SimulationUnit>("M2");
  const [qtyText, setQtyText] = useState("");

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<SimulationResponse | null>(null);

  const qty = useMemo(() => parsePositiveNumber(qtyText), [qtyText]);
  const canWithoutOpen = !!result && result.available.boxes >= result.needed.boxes;

  const canWithOpen = !!result && !canWithoutOpen && result.hasStock.withOpeningPallet;

  const withoutOpenLabel = canWithoutOpen ? "SIM" : "NÃO";
  const withOpenLabel = (result?.hasStock.withOpeningPallet ? "SIM" : "NÃO");

  useEffect(() => {
    // se trocar produto/unidade/quantidade, limpa resultado
    setResult(null);
  }, [selectedProduct?.id, unit, qtyText]);

  async function run() {
    if (!token) return;

    if (!selectedProduct?.id) {
      Alert.alert("Atenção", "Selecione um produto.");
      return;
    }

    if (!qty || qty <= 0) {
      Alert.alert("Atenção", "Informe uma quantidade válida (> 0).");
      return;
    }

    setLoading(true);
    try {
      const res = await simulate(token, {
        productId: selectedProduct.id,
        unit,
        quantity: qty,
      });

      setResult(res);
    } catch (e) {
      const msg = e instanceof ApiError ? e.message : "Falha ao simular";
      Alert.alert("Erro", msg);
      setResult(null);
    } finally {
      setLoading(false);
    }
  }

  async function registerOut(usingOpenPallet: boolean) {
    if (!token || !selectedProduct?.id || !result) return;

    // regra: registrar saída sempre em CAIXA (modelo novo)
    const boxes = result.needed.boxes;
    const openPallets = usingOpenPallet ? result.needed.palletsSuggested : 0;

    try {
      await movementOut(token, {
        productId: selectedProduct.id,
        openPallets,
        items: [{ unit: "CAIXA", quantity: boxes }],
      });

      Alert.alert("Ok", "Saída registrada com sucesso.");
      router.push({
        pathname: "/(app)/product/[id]",
        params: { id: selectedProduct.id },
      });
    } catch (e) {
      if (e instanceof ApiError && e.status === 409 && e.payload?.error === "insufficient_stock") {
        Alert.alert("Estoque insuficiente", "Não é possível registrar: estoque insuficiente.");
      } else {
        const msg = e instanceof ApiError ? e.message : "Falha ao registrar saída";
        Alert.alert("Erro", msg);
      }
    }
  }

  if (!token) return null;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Simulação</Text>
      <Text style={styles.sub}>
        Informe o pedido em m²/kg/caixas/pallets. A simulação calcula quantas caixas são necessárias e se há estoque.
      </Text>

      <View style={styles.box}>
        <ProductPicker token={token} value={selectedProduct} onChange={setSelectedProduct} />

        <Text style={styles.label}>Unidade do pedido</Text>
        <View style={styles.unitRow}>
          {UNIT_OPTIONS.map((o) => {
            const active = o.key === unit;
            return (
              <Pressable
                key={o.key}
                onPress={() => setUnit(o.key)}
                style={[styles.unitChip, active && styles.unitChipActive]}
              >
                <Text style={[styles.unitChipTxt, active && styles.unitChipTxtActive]}>{o.label}</Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={styles.label}>Quantidade</Text>
        <TextInput
          value={qtyText}
          onChangeText={setQtyText}
          placeholder="0"
          keyboardType="numeric"
          style={styles.input}
        />

        <PrimaryButton title={loading ? "Simulando..." : "Simular"} onPress={run} disabled={loading} />
      </View>

      {result ? (
        <View style={styles.box}>
          <Text style={styles.boxTitle}>Resultado</Text>

          <Text style={styles.kv}>
            Necessário: <Text style={styles.kvStrong}>{result.needed.boxes} caixas</Text>
          </Text>

          {typeof result.needed.m2Consumed === "number" ? (
            <Text style={styles.kv}>
              Consumo real: <Text style={styles.kvStrong}>{formatNumber(result.needed.m2Consumed)} m²</Text>
            </Text>
          ) : null}

          <Text style={styles.kv}>
            Disponível:{" "}
            <Text style={styles.kvStrong}>
              {result.available.boxes} caixas • {result.available.pallets} pallets
            </Text>
          </Text>

          <View style={{ height: 8 }} />

                    <Text style={styles.kv}>
            Atende sem abrir pallet?{" "}
            <Text style={[styles.kvStrong, canWithoutOpen ? styles.ok : styles.bad]}>
              {withoutOpenLabel}
            </Text>
          </Text>

          <Text style={styles.kv}>
            Atende abrindo pallet?{" "}
            <Text
              style={[
                styles.kvStrong,
                result.hasStock.withOpeningPallet ? styles.ok : styles.bad,
              ]}
            >
              {withOpenLabel}
            </Text>
          </Text>

          <View style={{ height: 10 }} />

          {canWithoutOpen ? (
            <PrimaryButton
              title="Registrar saída (sem abrir pallet)"
              onPress={() => registerOut(false)}
            />
          ) : null}

          {canWithOpen ? (
            <PrimaryButton
              title={`Registrar saída (abrindo ${result.needed.palletsSuggested} pallet${
                result.needed.palletsSuggested === 1 ? "" : "s"
              })`}
              onPress={() => registerOut(true)}
            />
          ) : null}

        </View>
      ) : null}
    </ScrollView>
  );
}

function parsePositiveNumber(v: string): number {
  const s = (v || "").trim().replace(",", ".");
  const n = Number(s);
  if (!Number.isFinite(n)) return 0;
  return n;
}

function formatNumber(n: number): string {
  // simples (evita Intl que às vezes dá diferença no RN/Android)
  return String(Math.round(n * 100) / 100).replace(".", ",");
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 12 },
  title: { fontSize: 18, fontWeight: "800" },
  sub: { color: "#666" },

  box: { borderWidth: 1, borderColor: "#eee", borderRadius: 12, padding: 12, gap: 10 },
  boxTitle: { fontSize: 16, fontWeight: "800" },

  label: { fontSize: 14, fontWeight: "800" },

  input: { borderWidth: 1, borderColor: "#ddd", borderRadius: 10, padding: 12 },

  unitRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  unitChip: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#ddd",
  },
  unitChipActive: { backgroundColor: "#111", borderColor: "#111" },
  unitChipTxt: { fontWeight: "700" },
  unitChipTxtActive: { color: "#fff" },

  kv: { color: "#333" },
  kvStrong: { fontWeight: "900" },

  ok: { color: "#0a7a00" },
  bad: { color: "#b00020" },
});
