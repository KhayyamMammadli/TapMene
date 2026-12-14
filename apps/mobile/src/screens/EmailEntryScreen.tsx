import { useState } from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { KeyboardAvoidingView, Platform, StyleSheet, Text, View } from 'react-native';
import type { AuthStackParamList } from '../navigation/types';
import { sendEmailCode } from '../auth/auth-api';
import { AppScreen, BackButton, ErrorText, Field, PageTitle, PrimaryButton } from '../theme/components';
import { colors, spacing } from '../theme/tokens';

type Props = NativeStackScreenProps<AuthStackParamList, 'EmailEntry'>;

export function EmailEntryScreen({ navigation, route }: Props) {
  const { mode } = route.params;
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function requestCode() {
    const normalized = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) {
      setError('Düzgün e-poçt ünvanı daxil edin.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      await sendEmailCode(normalized);
      navigation.navigate('Otp', { mode, email: normalized, sentAt: Date.now() });
    } catch (cause) {
      setError(toAzerbaijaniError(cause));
    } finally {
      setBusy(false);
    }
  }

  return (
    <AppScreen scroll contentStyle={styles.screen}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <BackButton onPress={() => navigation.goBack()} />
        <PageTitle title="E-poçtla daxil olun" subtitle="E-poçt ünvanınıza 6 rəqəmli təhlükəsizlik kodu göndərəcəyik." />
        <View style={styles.form}>
          <Field
            label="E-poçt ünvanı"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            autoComplete="email"
            autoCorrect={false}
            keyboardType="email-address"
            returnKeyType="send"
            onSubmitEditing={() => void requestCode()}
            placeholder="adiniz@email.com"
            textContentType="emailAddress"
          />
          <ErrorText>{error}</ErrorText>
          <PrimaryButton title="Kodu göndər" onPress={() => void requestCode()} loading={busy} />
          <View style={styles.hintWrap}>
            <Text style={styles.hint}>Kod 5 dəqiqə etibarlı olacaq.</Text>
          </View>
        </View>
      </KeyboardAvoidingView>
    </AppScreen>
  );
}

function toAzerbaijaniError(error: unknown) {
  const message = error instanceof Error ? error.message.toLowerCase() : '';
  if (message.includes('sazlanmayıb')) return error instanceof Error ? error.message : '';
  if (message.includes('rate') || message.includes('too many')) return 'Çox tez-tez kod istədiniz. Bir az gözləyib yenidən cəhd edin.';
  if (message.includes('network') || message.includes('fetch')) return 'İnternet bağlantısını yoxlayıb yenidən cəhd edin.';
  return 'Kod göndərilmədi. E-poçt ünvanını yoxlayıb yenidən cəhd edin.';
}

const styles = StyleSheet.create({
  screen: { paddingTop: 8, paddingBottom: 24 },
  form: { marginTop: 40, gap: spacing.medium },
  hintWrap: { marginTop: -4 },
  hint: { color: colors.muted, fontFamily: 'Inter_400Regular', fontSize: 12, lineHeight: 17 },
});
