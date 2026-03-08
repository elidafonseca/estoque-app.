import React, { useMemo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { MeasureUnit } from "../types/models";

const UNITS: MeasureUnit[] = ["M2", "CAIXA", "PALETT", "KG"];

export function UnitPicker({
  selectedUnit,
  onSelect,
  allowedUnits,
}: {
  selectedUnit: MeasureUnit | null;
  onSelect: (unit: MeasureUnit) => void;

  /** Se informado, limita as unidades exibidas (ex: ["CAIXA","PALETT"]) */
  allowedUnits?: MeasureUnit[];
}) {
  const units = useMemo(() => {
    if (!allowedUnits || allowedUnits.length === 0) return UNITS;
    // filtra e mantém ordem do UNITS
    return UNITS.filter((u) => allowedUnits.includes(u));
  }, [allowedUnits]);

  return (
    <View style={{ gap: 8 }}>
      <Text style={styles.label}>Unidade</Text>
      <View style={styles.wrap}>
        {units.map((u) => {
          const sel = u === selectedUnit;
          return (
            <Pressable
              key={u}
              onPress={() => onSelect(u)}
              style={[styles.chip, sel && styles.chipSel]}
            >
              <Text style={[styles.chipText, sel && styles.chipTextSel]}>{u}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  label: { fontSize: 14, fontWeight: "700" },
  wrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: "#ddd",
  },
  chipSel: { backgroundColor: "#111", borderColor: "#111" },
  chipText: { fontWeight: "600" },
  chipTextSel: { color: "#fff" },
});
