import { Stack, router, useSegments } from "expo-router";
import React, { useContext, useEffect } from "react";
import { AuthContext, AuthProvider } from "../lib/auth";

function Guard() {
  const { token, loading } = useContext(AuthContext);
  const segments = useSegments();

  useEffect(() => {
    if (loading) return;

    const isAuth = segments[0] === "(auth)";
    const isApp = segments[0] === "(app)";

    if (!token && !isAuth) {
      router.replace("/(auth)/login");
      return;
    }

    if (token && !isApp) {
      router.replace("/(app)");
      return;
    }
  }, [token, loading, segments]);

  if (loading) return null;

  return (
    <Stack screenOptions={{ headerShown: true }}>
      {/* Auth */}
      <Stack.Screen name="(auth)/login" options={{ title: "Login" }} />

      {/* App */}
      <Stack.Screen name="(app)/index" options={{ title: "Início" }} />

      {/* Estoque */}
      <Stack.Screen name="(app)/stock" options={{ title: "Estoque" }} />
      <Stack.Screen name="(app)/stock/[formatId]" options={{ title: "Produtos" }} />

      {/* Movimentações */}
      <Stack.Screen name="(app)/movement-in" options={{ title: "Entrada" }} />
      <Stack.Screen name="(app)/movement-out" options={{ title: "Saída" }} />

      {/* Produto */}
      <Stack.Screen name="(app)/product/[id]" options={{ title: "Produto" }} />

      {/* Se existir tela de novo produto */}
      <Stack.Screen name="(app)/product/new" options={{ title: "Novo produto" }} />

      {/* Se existir tela de simulação e relatórios (ajuste se seus arquivos tiverem outro nome) */}
      <Stack.Screen name="(app)/simulation" options={{ title: "Simulação" }} />
      <Stack.Screen name="(app)/reports" options={{ title: "Relatórios" }} />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <Guard />
    </AuthProvider>
  );
}
