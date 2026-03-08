import { router, useLocalSearchParams } from "expo-router";
import React, { useContext, useEffect, useState } from "react";
import { FlatList, Image, Pressable, StyleSheet, Text, View } from "react-native";

import { Loading } from "../../../components/Loading";
import { AuthContext } from "../../../lib/auth";
import { FormatProductsResponse, getProductsByFormat } from "../../../lib/formatProductsApi";
import { ApiError } from "../../../lib/http";

export default function StockByFormat() {
  const { formatId } = useLocalSearchParams<{ formatId: string }>();
  const { token } = useContext(AuthContext);

  const [data, setData] = useState<FormatProductsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    if (!token || !formatId) return;
    setLoading(true);
    setError(null);
    try {
      const res = await getProductsByFormat(token, String(formatId));
      setData(res);
    } catch (e) {
      const msg = e instanceof ApiError ? e.message : "Falha ao carregar produtos do formato";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [token, formatId]);

  if (loading) return <Loading />;

  return (
    <View style={styles.container}>
      {error ? <Text style={styles.err}>{error}</Text> : null}

      <Text style={styles.title}>{data?.format.nomeFormato ?? "Formato"}</Text>

      <FlatList
        data={data?.products ?? []}
        keyExtractor={(x) => x.id}
        renderItem={({ item }) => (
          <Pressable
            style={styles.row}
            onPress={() =>
              router.push({
                pathname: "/(app)/product/[id]",
                params: { id: item.id },
              })
            }
          >
            {item.photoUrl ? (
              <Image source={{ uri: item.photoUrl }} style={styles.thumb} />
            ) : (
              <View style={styles.thumbPlaceholder} />
            )}

            <View style={styles.rowText}>
              <Text style={styles.name} numberOfLines={1}>
                {item.nameDisplay}
              </Text>

              <Text style={styles.sub}>
                Caixas: {item.stockBoxes} • Pallets: {item.stockPallets}
              </Text>

              {typeof item.m2Total === "number" ? (
                <Text style={styles.subMuted}>≈ m² total: {item.m2Total}</Text>
              ) : null}
            </View>
          </Pressable>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 10 },
  title: { fontSize: 18, fontWeight: "800" },
  row: {
    flexDirection: "row",
    gap: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  thumb: { width: 44, height: 44, borderRadius: 8 },
  thumbPlaceholder: { width: 44, height: 44, borderRadius: 8, backgroundColor: "#eee" },
  rowText: { flex: 1, gap: 3 },
  name: { fontSize: 16, fontWeight: "700" },
  sub: { color: "#333" },
  subMuted: { color: "#666" },
  err: { color: "#b00020", fontWeight: "700" },
});
