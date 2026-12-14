import { useState } from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { StyleSheet, Text, View } from 'react-native';
import type { AuthStackParamList } from '../navigation/types';
import { signInWithApple, signInWithGoogle } from '../auth/auth-api';
import { AppScreen, ErrorText, SecondaryButton } from '../theme/components';
import { colors, textStyles } from '../theme/tokens';
import GoogleIcon from '../../assets/figma/auth-google.svg';
import AppleIcon from '../../assets/figma/auth-apple.svg';
import EnvelopeIcon from '../../assets/figma/auth-envelope.svg';
import NotificationAccent from '../../assets/figma/auth-notification.svg';

type Props = NativeStackScreenProps<AuthStackParamList, 'SignIn'>;

export function SignInScreen({ navigation, route }: Props) {
  const { mode } = route.params;
  const [busy, setBusy] = useState<'google' | 'apple' | null>(null);
  const [error, setError] = useState('');

  async function socialSignIn(provider: 'google' | 'apple') {
    setError('');
    setBusy(provider);
    try {
      const profileCompleted = provider === 'google'
        ? await signInWithGoogle(mode)
        : await signInWithApple(mode);
      navigation.replace(profileCompleted ? 'AuthComplete' : 'ProfileComplete', { mode });
    } catch (cause) {
      setError(toAzerbaijaniError(cause));
    } finally {
      setBusy(null);
    }
  }

  return (
    <AppScreen contentStyle={styles.screen}>
      <View style={styles.topSpace} />
      <Text style={styles.title}>Xoş gəldiniz</Text>
      <Text style={styles.subtitle}>Hesabınıza daxil olun və axtarışa başlayın.</Text>
      <View style={styles.buttons}>
        <SecondaryButton
          title={busy === 'google' ? 'Google açılır…' : 'Google ilə davam et'}
          disabled={busy !== null}
          icon={<GoogleIcon width={24} height={24} />}
          onPress={() => void socialSignIn('google')}
        />
        <SecondaryButton
          title={busy === 'apple' ? 'Apple açılır…' : 'Apple ilə davam et'}
          disabled={busy !== null}
          icon={<AppleIcon width={17} height={21} />}
          onPress={() => void socialSignIn('apple')}
        />
        <SecondaryButton
          title="E-poçtla davam et"
          disabled={busy !== null}
          icon={<View style={styles.emailIcon}><EnvelopeIcon width={20} height={15.5} /><NotificationAccent style={styles.notification} width={4.5} height={4.5} /></View>}
          onPress={() => navigation.navigate('EmailEntry', { mode })}
        />
      </View>
      <ErrorText>{error}</ErrorText>
      <View style={styles.footer}>
        <Text style={styles.terms}>
          Davam etməklə İstifadə şərtləri və Məxfilik siyasətini qəbul edirsiniz.
        </Text>
      </View>
    </AppScreen>
  );
}

function toAzerbaijaniError(error: unknown) {
  const message = error instanceof Error ? error.message : '';
  if (message.includes('sazlanmayıb')) return message;
  if (message.includes('network') || message.includes('fetch')) return 'İnternet bağlantısını yoxlayıb yenidən cəhd edin.';
  return 'Giriş alınmadı. Məlumatları və bağlantını yoxlayıb yenidən cəhd edin.';
}

const styles = StyleSheet.create({
  screen: { paddingTop: 10, paddingBottom: 140 },
  topSpace: { height: 40 },
  title: { color: colors.graphite, fontFamily: textStyles.bold, fontSize: 30, lineHeight: 38 },
  subtitle: { marginTop: 8, marginBottom: 18, color: colors.body, fontFamily: textStyles.body, fontSize: 15, lineHeight: 21 },
  buttons: { gap: 16 },
  emailIcon: { width: 24, height: 24, alignItems: 'center', justifyContent: 'center' },
  notification: { position: 'absolute', right: 2, top: 2 },
  footer: { marginTop: 'auto', paddingTop: 32 },
  terms: { color: colors.muted, fontFamily: textStyles.body, fontSize: 12, lineHeight: 17 },
});
