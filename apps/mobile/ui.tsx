import { Pressable, StyleSheet, Text, TextInput, View, type TextInputProps } from "react-native";
import { colors, radius, space, touchTarget, type } from "@fithub/design-tokens";

export function Action({
  label,
  onPress,
  secondary = false,
  disabled = false,
}: {
  label: string;
  onPress: () => void;
  secondary?: boolean;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        secondary && styles.secondary,
        (pressed || disabled) && { opacity: 0.65 },
      ]}
    >
      <Text style={[styles.buttonText, secondary && { color: colors.text }]}>{label}</Text>
    </Pressable>
  );
}

export function Field({ label, ...props }: TextInputProps & { label: string }) {
  return (
    <View style={{ gap: space[1] }}>
      <Text style={styles.body}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={colors.muted}
        style={[styles.input, props.multiline && { minHeight: 100, textAlignVertical: "top" }]}
        {...props}
      />
    </View>
  );
}

export const styles = StyleSheet.create({
  screen: { backgroundColor: colors.background, flex: 1 },
  content: {
    flexGrow: 1,
    justifyContent: "center",
    padding: space[3],
    gap: space[4],
    maxWidth: 560,
    width: "100%",
    alignSelf: "center",
  },
  brand: { ...type.section, fontWeight: "800", color: colors.accent },
  title: { ...type.title, color: colors.text, fontWeight: "700" },
  body: { ...type.body, color: colors.text },
  muted: { ...type.caption, color: colors.muted },
  input: {
    ...type.body,
    color: colors.text,
    backgroundColor: colors.surface,
    borderRadius: radius.control,
    padding: space[2],
    minHeight: touchTarget,
    borderWidth: 1,
    borderColor: colors.border,
  },
  button: {
    backgroundColor: colors.accent,
    borderRadius: radius.control,
    padding: space[2],
    minHeight: touchTarget,
    justifyContent: "center",
    alignItems: "center",
  },
  secondary: { backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1 },
  buttonText: { ...type.body, fontWeight: "700", color: colors.onAccent, textAlign: "center" },
});
