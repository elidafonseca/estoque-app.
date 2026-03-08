import React from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { MovementUnit } from "../types/models";
import { UnitPicker } from "./UnitPicker";

export type Line = {
  id: string;
  unit: MovementUnit | null;
  quantity: string;
};

export function MovementLinesEditor({
  lines,
  onChange,
}: {
  lines: Line[];
  onChange: (lines: Line[]) => void;
}) {
  function updateLine(id: string, patch: Partial<Line>) {
    onChange(lines.map((l) => (l.id === id ? { ...l, ...patch } : l)));
  }

  function addLine() {
    const nextId = `l${lines.length + 1}`;
    onChange([...lines, { id: nextId, unit: null, quantity: "" }]);
  }

  function removeLine(id: string) {
    if (lines.length <= 1) return;
    onChange(lines.filter((l) => l.id !== id));
  }

  return (
    <View style={styles.box}>
      <Text style={styles.title}>Itens</Text>

      {lines.map((l, idx) => (
        <View key={l.id} style={styles.lineBox}>
          <View style={styles.lineHeader}>
            <Text style={styles.lineTitle}>Tipo de unidade {idx + 1}</Text>
            {lines.length > 1 ? (
              <Pressable onPress={() => removeLine(l.id)}>
                <Text style={styles.remove}>Remover</Text>
              </Pressable>
            ) : null}
          </View>

          <UnitPicker
            selectedUnit={l.unit}
            onSelect={(u) => updateLine(l.id, { unit: u as MovementUnit })}
            allowedUnits={["CAIXA", "PALETT"]}
          />

          <View style={{ gap: 6 }}>
            <Text style={styles.label}>Quantidade (inteiro)</Text>
            <TextInput
              placeholder="0"
              value={l.quantity}
              onChangeText={(t) => updateLine(l.id, { quantity: t })}
              keyboardType="numeric"
              style={styles.input}
            />
          </View>
        </View>
      ))}

      <Pressable onPress={addLine} style={styles.addBtn}>
        <Text style={styles.addBtnText}>+ Adicionar item</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { borderWidth: 1, borderColor: "#eee", borderRadius: 12, padding: 12, gap: 10 },
  title: { fontSize: 16, fontWeight: "800" },
  lineBox: { borderWidth: 1, borderColor: "#f0f0f0", borderRadius: 12, padding: 12, gap: 10 },
  lineHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  lineTitle: { fontWeight: "800" },
  remove: { color: "#b00020", fontWeight: "700" },
  label: { fontSize: 14, fontWeight: "700" },
  input: { borderWidth: 1, borderColor: "#ddd", borderRadius: 10, padding: 12 },
  addBtn: { paddingVertical: 10, alignItems: "center" },
  addBtnText: { fontWeight: "800" },
});
