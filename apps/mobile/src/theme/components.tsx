import type { ComponentProps, PropsWithChildren, ReactNode } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, radius, spacing, textStyles } from './tokens';

export function AppScreen({ children, scroll = false, contentStyle }: PropsWithChildren<{
  scroll?: boolean;
  contentStyle?: object;
}>) {
  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      {scroll ? (
        <ScrollView contentContainerStyle={[styles.content, contentStyle]} keyboardShouldPersistTaps="handled">
          {children}
        </ScrollView>
      ) : (
        <View style={[styles.content, contentStyle]}>{children}</View>
      )}
    </SafeAreaView>
  );
}

export function PrimaryButton({
  title,
  onPress,
  disabled = false,
  loading = false,
  accessibilityLabel,
}: {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  accessibilityLabel?: string;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => [styles.primaryButton, (pressed || disabled || loading) && styles.primaryButtonDim]}
    >
      {loading ? <ActivityIndicator color={colors.white} /> : <Text style={styles.primaryText}>{title}</Text>}
    </Pressable>
  );
}

export function SecondaryButton({
  title,
  icon,
  onPress,
  disabled = false,
}: {
  title: string;
  icon?: ReactNode;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.secondaryButton, pressed && styles.secondaryPressed]}
    >
      {icon ? <View style={styles.buttonIcon}>{icon}</View> : null}
      <Text style={styles.secondaryText}>{title}</Text>
    </Pressable>
  );
}

export function Field({ label, ...inputProps }: {
  label: string;
} & ComponentProps<typeof TextInput>) {
  return (
    <View style={styles.fieldWrap}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor="#8A9597"
        style={styles.input}
        {...inputProps}
      />
    </View>
  );
}

export function ErrorText({ children }: PropsWithChildren) {
  if (!children) return null;
  return <Text accessibilityRole="alert" style={styles.error}>{children}</Text>;
}

export function PageTitle({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <View style={styles.titleWrap}>
      <Text style={styles.title}>{title}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
}

export function BackButton({ onPress }: { onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel="Geri" hitSlop={12} onPress={onPress} style={styles.backButton}>
      <Text style={styles.backText}>‹</Text>
    </Pressable>
  );
}

export const sharedStyles = StyleSheet.create({
  grow: { flexGrow: 1 },
  buttonGap: { gap: spacing.medium },
});

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { flexGrow: 1, paddingHorizontal: spacing.page, paddingVertical: 16 },
  primaryButton: {
    minHeight: 56,
    paddingHorizontal: 24,
    paddingVertical: 16,
    backgroundColor: colors.mint,
    borderRadius: radius.button,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonDim: { opacity: 0.7 },
  primaryText: { color: colors.white, fontFamily: textStyles.semibold, fontSize: 16, lineHeight: 24, textAlign: 'center' },
  secondaryButton: {
    minHeight: 56,
    paddingHorizontal: 20,
    backgroundColor: colors.white,
    borderColor: colors.borderSoft,
    borderWidth: 1,
    borderRadius: radius.button,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryPressed: { opacity: 0.78 },
  buttonIcon: { width: 24, height: 24, position: 'absolute', left: 54, alignItems: 'center', justifyContent: 'center' },
  secondaryText: { color: colors.graphite, fontFamily: textStyles.semibold, fontSize: 16, lineHeight: 24 },
  fieldWrap: { gap: 8 },
  label: { color: '#3C484B', fontFamily: textStyles.semibold, fontSize: 13, lineHeight: 18 },
  input: {
    height: 56,
    paddingHorizontal: 15,
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radius.field,
    color: colors.graphite,
    fontFamily: textStyles.body,
    fontSize: 15,
  },
  error: { color: colors.error, fontFamily: textStyles.medium, fontSize: 13, lineHeight: 18 },
  titleWrap: { gap: 10 },
  title: { color: colors.graphite, fontFamily: textStyles.bold, fontSize: 27, lineHeight: 34 },
  subtitle: { color: colors.body, fontFamily: textStyles.body, fontSize: 15, lineHeight: 20 },
  backButton: { minHeight: 36, width: 40, justifyContent: 'center', marginLeft: -8 },
  backText: { color: colors.graphite, fontFamily: textStyles.body, fontSize: 38, lineHeight: 40 },
});
