import React, { useContext, useState } from "react";
import { Alert, StyleSheet, Text, TextInput, View } from "react-native";
import { PrimaryButton } from "../../components/PrimaryButton";
import { AuthContext } from "../../lib/auth";
import { login } from "../../lib/authApi";
import { ApiError } from "../../lib/http";

export default function Login() {
  const { setToken } = useContext(AuthContext);
  const [userId, setUserId] = useState("");
  const [pin, setPin] = useState("");
  const [loading, setLoading] = useState(false);

  async function onLogin() {
    const u = userId.trim();
    const p = pin.trim();
    if (!u || !p) {
      Alert.alert("Atenção", "Informe userId e PIN.");
      return;
    }

    setLoading(true);
    try {
      const res = await login(u, p);
      await setToken(res.token);
    } catch (e) {
      const msg = e instanceof ApiError ? e.message : "Falha no login";
      Alert.alert("Erro", msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Entrar</Text>

      <Text style={styles.label}>UserId</Text>
      <TextInput value={userId} onChangeText={setUserId} autoCapitalize="none" style={styles.input} />

      <Text style={styles.label}>PIN</Text>
      <TextInput value={pin} onChangeText={setPin} secureTextEntry keyboardType="number-pad" style={styles.input} />

      <PrimaryButton title={loading ? "Entrando..." : "Entrar"} onPress={onLogin} disabled={loading} />

      <Text style={styles.hint}>
        Dica: o userId vem do seed (__seed/admin) ou do admin criando usuários.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 10 },
  title: { fontSize: 22, fontWeight: "800", marginBottom: 6 },
  label: { fontSize: 14, fontWeight: "700" },
  input: { borderWidth: 1, borderColor: "#ddd", borderRadius: 10, padding: 12 },
  hint: { marginTop: 10, color: "#666" },
});
