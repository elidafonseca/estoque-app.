import React from "react";
import { Pressable, StyleSheet, Text, ViewStyle } from "react-native";

type ButtonVariant = "primary" | "danger";

type Props = {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  variant?: ButtonVariant;
  style?: ViewStyle;
};

export function PrimaryButton({
  title,
  onPress,
  disabled,
  variant = "primary",
  style,
}: Props) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={[
        styles.btn,
        variant === "danger" && styles.btnDanger,
        disabled && styles.btnDisabled,
        style,
      ]}
    >
      <Text style={styles.txt}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    padding: 14,
    borderRadius: 10,
    backgroundColor: "#111",
    alignItems: "center",
  },

  btnDanger: {
    backgroundColor: "#c62828",
  },

  btnDisabled: {
    opacity: 0.5,
  },

  txt: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});
