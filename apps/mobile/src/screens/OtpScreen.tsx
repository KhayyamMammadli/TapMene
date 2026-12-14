import { useEffect, useRef, useState } from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Keyboard, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import type { TextInputInstance } from 'react-native';
import type { AuthStackParamList } from '../navigation/types';
import { resendEmailCode, verifyEmailCode } from '../auth/auth-api';
import { AppScreen, BackButton, ErrorText, PrimaryButton } from '../theme/components';
import { colors, spacing, textStyles } from '../theme/tokens';

type Props = NativeStackScreenProps<AuthStackParamList, 'Otp'>;
const CODE_TTL_MS = 5 * 60 * 1000;
const RESEND_DELAY_MS = 60 * 1000;
const MAX_RESENDS = 3;

export function OtpScreen({ navigation, route }: Props) {
  const { mode, email, sentAt: initialSentAt } = route.params;
  const input = useRef<TextInputInstance>(null);
  const [code, setCode] = useState('');
  const [sentAt, setSentAt] = useState(initialSentAt);
  const [now, setNow] = useState(initialSentAt);
  const [resendCount, setResendCount] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const resendRemaining = Math.max(0, Math.ceil((sentAt + RESEND_DELAY_MS - now) / 1000));
  const codeExpired = now >= sentAt + CODE_TTL_MS;

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  function changeCode(value: string) {
    setCode(value.replace(/\D/g, '').slice(0, 6));
    setError('');
  }

  async function confirm() {
    if (codeExpired) {
      setError('Kodun vaxtı bitib. Yeni kod istəyin.');
      return;
    }
    if (code.length !== 6) {
      setError('6 rəqəmli kodu tam daxil edin.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const result = await verifyEmailCode(email, code, mode);
      Keyboard.dismiss();
      navigation.replace(result.profileCompleted ? 'AuthComplete' : 'ProfileComplete', { mode });
    } catch (cause) {
      setError(toAzerbaijaniError(cause));
    } finally {
      setBusy(false);
    }
  }

  async function resend() {
    if (resendRemaining > 0 || resendCount >= MAX_RESENDS || busy) return;
    setBusy(true);
    setError('');
    try {
      await resendEmailCode(email);
      const newSentAt = Date.now();
      setSentAt(newSentAt);
      setNow(newSentAt);
      setCode('');
      setResendCount((count) => count + 1);
      input.current?.focus();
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
        <Text style={styles.title}>Kodu təsdiqləyin</Text>
        <Text style={styles.subtitle}>Kod {maskEmail(email)} ünvanına göndərildi.</Text>
        <Text style={styles.fieldLabel}>6 rəqəmli kod</Text>
        <Pressable accessibilityRole="none" onPress={() => input.current?.focus()} style={styles.codeRow}>
          {Array.from({ length: 6 }, (_, index) => (
            <View key={index} style={[styles.digitBox, index === code.length && !codeExpired && styles.digitActive]}>
              <Text style={styles.digitText}>{code[index] ?? ''}</Text>
            </View>
          ))}
          <TextInput
            ref={input}
            accessibilityLabel="6 rəqəmli təsdiq kodu"
            autoComplete="one-time-code"
            keyboardType="number-pad"
            maxLength={6}
            onChangeText={changeCode}
            onSubmitEditing={() => void confirm()}
            returnKeyType="done"
            selectionColor="transparent"
            style={styles.hiddenInput}
            textContentType="oneTimeCode"
            value={code}
          />
        </Pressable>
        <ErrorText>{error}</ErrorText>
        <View style={styles.buttonWrap}>
          <PrimaryButton title="Təsdiqlə və davam et" onPress={() => void confirm()} loading={busy} disabled={code.length !== 6 || codeExpired} />
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: resendRemaining > 0 || resendCount >= MAX_RESENDS || busy }}
          disabled={resendRemaining > 0 || resendCount >= MAX_RESENDS || busy}
          onPress={() => void resend()}
          style={styles.resend}
        >
          <Text style={[styles.resendText, resendRemaining === 0 && resendCount < MAX_RESENDS && styles.resendReady]}>
            {resendCount >= MAX_RESENDS
              ? 'Yeni kod limiti bitdi. Sonra yenidən cəhd edin.'
              : resendRemaining > 0
                ? `Kod gəlmədi?  ${formatTime(resendRemaining)} sonra yenidən göndər`
                : 'Kod gəlmədi? Yenidən göndər'}
          </Text>
        </Pressable>
        <Text style={styles.info}>Mövcud hesabınız varsa birbaşa daxil olacaqsınız. Yeni hesab üçün profil tamamlanacaq.</Text>
      </KeyboardAvoidingView>
    </AppScreen>
  );
}

function maskEmail(email: string) {
  const [name, domain] = email.split('@');
  const visible = name?.slice(0, 1) ?? '';
  return `${visible}${'•'.repeat(Math.max(2, Math.min(4, (name?.length ?? 1) - 1)))}@${domain ?? ''}`;
}

function formatTime(seconds: number) {
  const minutes = Math.floor(seconds / 60).toString().padStart(2, '0');
  const remainder = (seconds % 60).toString().padStart(2, '0');
  return `${minutes}:${remainder}`;
}

function toAzerbaijaniError(error: unknown) {
  const message = error instanceof Error ? error.message.toLowerCase() : '';
  if (message.includes('sazlanmayıb')) return error instanceof Error ? error.message : '';
  if (message.includes('expired') || message.includes('invalid')) return 'Kod yanlışdır və ya vaxtı bitib. E-poçtu yoxlayıb yenidən cəhd edin.';
  if (message.includes('rate') || message.includes('too many')) return 'Çox tez-tez kod istədiniz. Bir az gözləyib yenidən cəhd edin.';
  if (message.includes('network') || message.includes('fetch')) return 'İnternet bağlantısını yoxlayıb yenidən cəhd edin.';
  return 'Giriş təsdiqlənmədi. Kodu yoxlayıb yenidən cəhd edin.';
}

const styles = StyleSheet.create({
  screen: { paddingTop: 8, paddingBottom: 32 },
  title: { color: colors.graphite, fontFamily: textStyles.bold, fontSize: 27, lineHeight: 34, marginTop: 20 },
  subtitle: { color: '#667275', fontFamily: textStyles.body, fontSize: 15, lineHeight: 20, marginTop: 6 },
  fieldLabel: { color: '#667275', fontFamily: textStyles.medium, fontSize: 13, lineHeight: 18, marginTop: 34, marginBottom: 10 },
  codeRow: { position: 'relative', flexDirection: 'row', gap: spacing.small, height: 56 },
  digitBox: {
    flex: 1,
    height: 56,
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#263338',
    shadowOpacity: 0.06,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  digitActive: { backgroundColor: colors.mintSoft, borderColor: colors.mint, borderWidth: 2 },
  digitText: { color: colors.graphite, fontFamily: textStyles.bold, fontSize: 20, lineHeight: 26 },
  hiddenInput: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, opacity: 0.01, color: 'transparent' },
  buttonWrap: { marginTop: 30 },
  resend: { marginTop: 18, minHeight: 32, justifyContent: 'center' },
  resendText: { color: colors.body, fontFamily: textStyles.medium, fontSize: 13, lineHeight: 18 },
  resendReady: { color: colors.mint },
  info: { marginTop: 12, color: colors.muted, fontFamily: textStyles.body, fontSize: 12, lineHeight: 17 },
});
