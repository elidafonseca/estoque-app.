import { router } from "expo-router";
import React, { useContext, useEffect, useMemo, useState } from "react";
import { Alert, Pressable, ScrollView, Text, TextInput, View } from "react-native";

import { PrimaryButton } from "../../../components/PrimaryButton";
import { AuthContext } from "../../../lib/auth";
import { getFormats } from "../../../lib/formatsApi";
import { ApiError } from "../../../lib/http";
import { createProduct } from "../../../lib/productsApi";
import { Format } from "../../../types/models";

export default function NewProduct() {
  const { token } = useContext(AuthContext);

  const [name, setName] = useState("");
  const [formats, setFormats] = useState<Format[]>([]);
  const [selectedFormatId, setSelectedFormatId] = useState<string | null>(null);

  const [loadingFormats, setLoadingFormats] = useState(true);
  const [saving, setSaving] = useState(false);

  const selectedFormat = useMemo(
    () => formats.find((f) => f.formatId === selectedFormatId) || null,
    [formats, selectedFormatId]
  );

  useEffect(() => {
    (async () => {
      if (!token) return;
      setLoadingFormats(true);
      try {
        const items = await getFormats(token, undefined, true);
        setFormats(items);
      } catch (e) {
        const msg = e instanceof ApiError ? e.message : "Falha ao carregar formatos";
        Alert.alert("Erro", msg);
      } finally {
        setLoadingFormats(false);
      }
    })();
  }, [token]);

  async function submit() {
    if (!token) return;

    const nm = name.trim();
    if (!nm) {
      Alert.alert("Atenção", "Informe o nome do produto.");
      return;
    }

    if (!selectedFormatId) {
      Alert.alert("Atenção", "Selecione um formato.");
      return;
    }

    setSaving(true);
    try {
      const res = await createProduct(token, { nameDisplay: nm, formatId: selectedFormatId });
      router.replace({
        pathname: "/product/[id]",
        params: { id: res.id },
      });
    } catch (e) {
      const msg = e instanceof ApiError ? e.message : "Falha ao criar produto";
      Alert.alert("Erro", msg);
    } finally {
      setSaving(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 12 }}>
      <TextInput
        placeholder="Nome do produto"
        value={name}
        onChangeText={setName}
        style={{ borderWidth: 1, padding: 12, borderRadius: 8, borderColor: "#ddd" }}
      />

      <View style={{ borderWidth: 1, borderColor: "#eee", borderRadius: 12, padding: 12, gap: 10 }}>
        <Text style={{ fontWeight: "800", fontSize: 16 }}>Formato</Text>

        {loadingFormats ? (
          <Text style={{ color: "#666" }}>Carregando formatos...</Text>
        ) : formats.length ? (
          <View style={{ gap: 8 }}>
            {formats.map((f) => {
              const selected = f.formatId === selectedFormatId;
              return (
                <Pressable
                  key={f.formatId}
                  onPress={() => setSelectedFormatId(f.formatId)}
                  style={{
                    padding: 12,
                    borderRadius: 10,
                    borderWidth: 1,
                    borderColor: selected ? "#111" : "#eee",
                    backgroundColor: selected ? "#111" : "transparent",
                  }}
                >
                  <Text style={{ fontWeight: "800", color: selected ? "#fff" : "#111" }}>
                    {f.nomeFormato}
                  </Text>
                  <Text style={{ color: selected ? "#ddd" : "#666", marginTop: 4 }}>
                    {f.pecasPorCaixa} pç/caixa • {f.m2PorCaixa} m²/caixa • {f.caixasPorPalett} cx/palett
                  </Text>
                </Pressable>
              );
            })}
          </View>
        ) : (
          <Text style={{ color: "#666" }}>
            Nenhum formato cadastrado. Cadastre um formato primeiro.
          </Text>
        )}

        {selectedFormat ? (
          <Text style={{ color: "#666" }}>
            Selecionado: {selectedFormat.nomeFormato}
          </Text>
        ) : null}
      </View>

      <PrimaryButton title={saving ? "Salvando..." : "Salvar"} onPress={submit} disabled={saving} />
    </ScrollView>
  );
}
