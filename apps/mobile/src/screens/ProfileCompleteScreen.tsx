import { useEffect, useState } from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { KeyboardAvoidingView, Platform, StyleSheet, Text, View } from 'react-native';
import type { AuthStackParamList } from '../navigation/types';
import { completeProfile } from '../auth/auth-api';
import { getSupabase } from '../lib/supabase';
import { AppScreen, ErrorText, Field, PrimaryButton } from '../theme/components';
import { colors, textStyles } from '../theme/tokens';

type Props = NativeStackScreenProps<AuthStackParamList, 'ProfileComplete'>;

export function ProfileCompleteScreen({ navigation, route }: Props) {
  const [fullName, setFullName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    void getSupabase().auth.getUser().then(({ data }) => {
      const providerName = data.user?.user_metadata?.full_name;
      if (active && typeof providerName === 'string') setFullName(providerName);
    }).catch(() => undefined);
    return () => { active = false; };
  }, []);

  async function save() {
    const name = fullName.trim().replace(/\s+/g, ' ');
    if (name.length < 2 || name.length > 120) {
      setError('Ad və soyadınızı 2–120 simvol aralığında daxil edin.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      await completeProfile(name);
      navigation.replace('AuthComplete', { mode: route.params.mode });
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : '';
      setError(message.includes('sazlanmayıb') ? message : 'Profil saxlanmadı. İnternet bağlantısını yoxlayıb yenidən cəhd edin.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <AppScreen scroll contentStyle={styles.screen}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <Text style={styles.eyebrow}>Yeni hesab</Text>
        <Text style={styles.title}>Sizi necə tanıyaq?</Text>
        <Text style={styles.subtitle}>Bu məlumat yalnız ilk giriş zamanı tələb olunur.</Text>
        <View style={styles.form}>
          <Field
            label="Ad və soyad"
            value={fullName}
            onChangeText={(value) => { setFullName(value); setError(''); }}
            autoCapitalize="words"
            autoComplete="name"
            autoCorrect={false}
            maxLength={120}
            placeholder="Məsələn, Xəyyam Məmmədli"
            returnKeyType="done"
            onSubmitEditing={() => void save()}
            textContentType="name"
          />
          <ErrorText>{error}</ErrorText>
          <View style={styles.submit}>
            <PrimaryButton title="Hesabı yarat və daxil ol" onPress={() => void save()} loading={busy} />
          </View>
          <Text style={styles.note}>Adınız və soyadınız profilinizdə göstəriləcək.</Text>
        </View>
      </KeyboardAvoidingView>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  screen: { paddingTop: 42, paddingBottom: 36 },
  eyebrow: { color: colors.mint, fontFamily: textStyles.semibold, fontSize: 13, lineHeight: 18 },
  title: { marginTop: 10, color: colors.graphite, fontFamily: textStyles.bold, fontSize: 27, lineHeight: 35 },
  subtitle: { marginTop: 8, color: '#667275', fontFamily: textStyles.body, fontSize: 15, lineHeight: 21 },
  form: { marginTop: 50 },
  submit: { marginTop: 125 },
  note: { marginTop: 2, color: colors.muted, fontFamily: textStyles.body, fontSize: 12, lineHeight: 18 },
});
