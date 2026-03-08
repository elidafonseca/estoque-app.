import { router } from "expo-router";
import React, { useContext, useEffect, useState } from "react";
import { FlatList, Pressable, StyleSheet, Text, View } from "react-native";
import { Loading } from "../../components/Loading";
import { AuthContext } from "../../lib/auth";
import { ApiError } from "../../lib/http";
import { getStock, StockFormatItem } from "../../lib/stockApi";

export default function Stock() {
  const { token } = useContext(AuthContext);

  const [items, setItems] = useState<StockFormatItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const data = await getStock(token);
      setItems(data);
    } catch (e) {
      const msg = e instanceof ApiError ? e.message : "Falha ao carregar formatos";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [token]);

  if (loading) return <Loading />;

  return (
    <View style={styles.container}>
      {error ? <Text style={styles.err}>{error}</Text> : null}

      <FlatList
        data={items}
        keyExtractor={(x) => x.formatId}
        renderItem={({ item }) => (
          <Pressable
            style={styles.row}
            onPress={() =>
            router.push({
              pathname: "/(app)/stock/[formatId]",
              params: { formatId: item.formatId },
            })
          }
          >
            <View style={styles.rowText}>
              <Text style={styles.name} numberOfLines={1}>
                {item.nomeFormato}
              </Text>
              <Text style={styles.sub}>
                m²/caixa: {item.m2PorCaixa} • caixas/palett: {item.caixasPorPalett} • m²/palett:{" "}
                {item.m2PorPalett}
              </Text>
            </View>
          </Pressable>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 10 },
  row: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  rowText: { gap: 4 },
  name: { fontSize: 16, fontWeight: "700" },
  sub: { color: "#666" },
  err: { color: "#b00020", fontWeight: "700" },
});
