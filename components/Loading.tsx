import React from "react";
import { ActivityIndicator, View } from "react-native";

export function Loading() {
  return (
    <View style={{ padding: 16 }}>
      <ActivityIndicator />
    </View>
  );
}
