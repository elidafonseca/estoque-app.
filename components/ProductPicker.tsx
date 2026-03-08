import React, { useEffect, useMemo, useRef, useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { ApiError } from "../lib/http";
import { getProducts } from "../lib/productsApi";
import { ProductListItem } from "../types/models";

type Props = {
  token: string;
  value: ProductListItem | null;
  onChange: (product: ProductListItem | null) => void;
};

export function ProductPicker({ token, value, onChange }: Props) {
  const [query, setQuery] = useState<string>(value?.nameDisplay ?? "");
  const [items, setItems] = useState<ProductListItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setQuery(value?.nameDisplay ?? "");
  }, [value?.id]);

  const trimmed = useMemo(() => query.trim(), [query]);

  useEffect(() => {
    if (!token) return;

    if (!trimmed) {
      setItems([]);
      setError(null);
      return;
    }

    if (timerRef.current) clearTimeout(timerRef.current);

    timerRef.current = setTimeout(async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await getProducts(token, trimmed);

        const list: ProductListItem[] =
          Array.isArray(res)
            ? res
            : (res && typeof res === "object" && "items" in res && Array.isArray((res as any).items))
              ? (res as any).items
              : [];

        setItems(list.slice(0, 8));

      } catch (e) {
        const msg = e instanceof ApiError ? e.message : "Falha ao buscar produtos";
        setError(msg);
        setItems([]);
      } finally {
        setLoading(false);
      }
    }, 250);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [token, trimmed]);

  function select(p: ProductListItem) {
    onChange(p);
    setQuery(p.nameDisplay ?? "");
    setItems([]);
    setError(null);
  }

  function clear() {
    onChange(null);
    setQuery("");
    setItems([]);
    setError(null);
  }

  const showDropdown = !!trimmed && (loading || error || items.length > 0);

  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>Produto</Text>

      <View style={styles.inputRow}>
        <TextInput
          value={query}
          onChangeText={(t) => {
            setQuery(t);
            // se o usuário começar a digitar novamente, "desseleciona"
            if (value) onChange(null);
          }}
          placeholder="Buscar..."
          autoCorrect={false}
          autoCapitalize="none"
          style={styles.input}
        />

        {query.length > 0 ? (
          <Pressable onPress={clear} style={styles.clearBtn}>
            <Text style={styles.clearTxt}>Limpar</Text>
          </Pressable>
        ) : null}
      </View>

      {showDropdown ? (
        <View style={styles.dropdown}>
          {loading ? <Text style={styles.hint}>Buscando…</Text> : null}
          {error ? <Text style={styles.err}>{error}</Text> : null}

          {!loading && !error && items.length === 0 ? (
            <Text style={styles.hint}>Nenhum produto encontrado.</Text>
          ) : null}

          {!loading && !error
            ? items.map((p) => (
                <Pressable key={p.id} onPress={() => select(p)} style={styles.option}>
                  <Text style={styles.optionTitle} numberOfLines={1}>
                    {p.nameDisplay}
                  </Text>
                  <Text style={styles.optionSub} numberOfLines={1}>
                    Toque para selecionar
                  </Text>
                </Pressable>
              ))
            : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: 8 },
  label: { fontSize: 14, fontWeight: "800" },

  inputRow: { flexDirection: "row", gap: 10, alignItems: "center" },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#e6e6e6",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: "#fff",
  },

  clearBtn: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: "#eee",
  },
  clearTxt: { fontWeight: "700", color: "#333" },

  dropdown: {
    borderWidth: 1,
    borderColor: "#e6e6e6",
    borderRadius: 12,
    overflow: "hidden",
    backgroundColor: "#fff",
  },

  hint: { padding: 12, color: "#666" },
  err: { padding: 12, color: "#b00020", fontWeight: "700" },

  option: { padding: 12, borderTopWidth: 1, borderTopColor: "#f1f1f1" },
  optionTitle: { fontWeight: "800" },
  optionSub: { color: "#666", marginTop: 2, fontSize: 12 },
});
