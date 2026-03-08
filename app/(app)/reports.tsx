import React, { useContext, useState } from "react";
import { Alert, ScrollView, StyleSheet, Text, View } from "react-native";
import { PrimaryButton } from "../../components/PrimaryButton";
import { ProductPicker } from "../../components/ProductPicker";
import { AuthContext } from "../../lib/auth";
import { ApiError } from "../../lib/http";
import { reportAll, reportIn, reportOut } from "../../lib/reportsApi";
import { ProductListItem } from "../../types/models";

export default function Reports() {
  const { token } = useContext(AuthContext);
  const [selectedProduct, setSelectedProduct] = useState<ProductListItem | null>(null);
  const [busy, setBusy] = useState(false);

  async function run(kind: "in" | "out" | "all") {
    if (!token) return;
    if (!selectedProduct?.id) {
      Alert.alert("Atenção", "Selecione um produto.");
      return;
    }

    setBusy(true);
    try {
      if (kind === "in") await reportIn(token, selectedProduct.id);
      else if (kind === "out") await reportOut(token, selectedProduct.id);
      else await reportAll(token, selectedProduct.id);
    } catch (e) {
      const msg = e instanceof ApiError ? e.message : "Falha ao gerar relatório";
      Alert.alert("Erro", msg);
    } finally {
      setBusy(false);
    }
  }

  if (!token) return null;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Relatórios</Text>

      <View style={styles.box}>
        <ProductPicker token={token} value={selectedProduct} onChange={setSelectedProduct} />

        <PrimaryButton title={busy ? "Gerando..." : "Entradas (CSV)"} onPress={() => run("in")} disabled={busy} />
        <PrimaryButton title={busy ? "Gerando..." : "Saídas (CSV)"} onPress={() => run("out")} disabled={busy} />
        <PrimaryButton title={busy ? "Gerando..." : "Completo (CSV)"} onPress={() => run("all")} disabled={busy} />
      </View>

      <Text style={styles.sub}>
        O arquivo será baixado e você poderá salvar/compartilhar no celular.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 12 },
  title: { fontSize: 18, fontWeight: "800" },
  sub: { color: "#666" },
  box: { borderWidth: 1, borderColor: "#eee", borderRadius: 12, padding: 12, gap: 10 },
});
