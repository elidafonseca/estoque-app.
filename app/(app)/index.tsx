import { router } from "expo-router";
import React, { useContext } from "react";
import { StyleSheet, View } from "react-native";
import { PrimaryButton } from "../../components/PrimaryButton";
import { AuthContext } from "../../lib/auth";

export default function Home() {
  const { setToken } = useContext(AuthContext);

  return (
    <View style={styles.container}>
      <View style={styles.buttons}>
        <PrimaryButton title="Entrada" onPress={() => router.push("/movement-in")} />
        <PrimaryButton title="Saída" onPress={() => router.push("/movement-out")} />
        <PrimaryButton title="Estoque" onPress={() => router.push("/stock")} />
        <PrimaryButton title="Simulação" onPress={() => router.push("/simulation")} />
        <PrimaryButton title="Relatórios" onPress={() => router.push("/reports")} />

        <PrimaryButton
          title="Sair"
          variant="danger"
          onPress={() => setToken(null)}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 16,
  },

  buttons: {
    gap: 12,
  },
});
