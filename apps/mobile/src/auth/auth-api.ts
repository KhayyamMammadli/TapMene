import * as AppleAuthentication from 'expo-apple-authentication';
import * as Crypto from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';
import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import { Platform } from 'react-native';
import type { AppMode } from '../navigation/types';
import { getSupabase, runtimeConfig } from '../lib/supabase';

WebBrowser.maybeCompleteAuthSession();
const ACTIVE_MODE_KEY = 'tapmene_active_mode';
const PROFILE_COMPLETE_KEY = 'tapmene_profile_completed';

export async function sendEmailCode(email: string) {
  const { error } = await getSupabase().auth.signInWithOtp({ email, options: { shouldCreateUser: true } });
  if (error) throw error;
}

export async function resendEmailCode(email: string) {
  return sendEmailCode(email);
}

export async function verifyEmailCode(email: string, token: string, mode: AppMode) {
  const { data, error } = await getSupabase().auth.verifyOtp({ email, token, type: 'email' });
  if (error) throw error;
  const profileCompleted = await setActiveMode(mode);
  return { ...data, profileCompleted };
}

export async function signInWithGoogle(mode: AppMode) {
  if (Platform.OS === 'web') return browserOAuth('google', mode);
  const webClientId = runtimeConfig.googleWebClientId;
  const iosClientId = Platform.OS === 'ios' ? runtimeConfig.googleIosClientId : undefined;
  if (!webClientId || (Platform.OS === 'ios' && !iosClientId)) {
    throw new Error('Google girişi üçün platforma OAuth client ID-ləri sazlanmayıb.');
  }

  const { GoogleOneTapSignIn, isSuccessResponse } =
    await import('react-native-nitro-google-signin');
  const nonce = Crypto.randomUUID();
  const hashedNonce = await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, nonce);
  await GoogleOneTapSignIn.configure({ webClientId, iosClientId, scopes: ['email'], nonce: hashedNonce });
  await GoogleOneTapSignIn.checkPlayServices();

  // Always show Google's account chooser when the user taps the button, even
  // when a saved credential could otherwise sign them in without interaction.
  const result = await GoogleOneTapSignIn.presentExplicitSignIn();
  if (!isSuccessResponse(result)) throw new Error('Google girişi tamamlanmadı. Yenidən cəhd edin.');
  if (!result.data.idToken) throw new Error('Google ID token qaytarmadı. Google OAuth ayarlarını yoxlayın.');

  const { error } = await getSupabase().auth.signInWithIdToken({ provider: 'google', token: result.data.idToken, nonce });
  if (error) throw error;
  return setActiveMode(mode);
}

export async function signInWithApple(mode: AppMode) {
  if (Platform.OS !== 'ios' || !(await AppleAuthentication.isAvailableAsync())) {
    return browserOAuth('apple', mode);
  }

  const nonce = Crypto.randomUUID();
  const hashedNonce = await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, nonce);
  const credential = await AppleAuthentication.signInAsync({
    requestedScopes: [AppleAuthentication.AppleAuthenticationScope.EMAIL, AppleAuthentication.AppleAuthenticationScope.FULL_NAME],
    nonce: hashedNonce,
  });
  if (!credential.identityToken) throw new Error('Apple giriş tokeni qaytarmadı. Yenidən cəhd edin.');

  const { error } = await getSupabase().auth.signInWithIdToken({
    provider: 'apple',
    token: credential.identityToken,
    nonce,
  });
  if (error) throw error;

  const fullName = [credential.fullName?.givenName, credential.fullName?.familyName].filter(Boolean).join(' ').trim();
  if (fullName) {
    const { error: updateError } = await getSupabase().auth.updateUser({ data: { full_name: fullName } });
    if (updateError) throw updateError;
  }
  return setActiveMode(mode);
}

export async function signOut() {
  const { error } = await getSupabase().auth.signOut();
  if (error) throw error;
  await SecureStore.deleteItemAsync(ACTIVE_MODE_KEY);
  await SecureStore.deleteItemAsync(PROFILE_COMPLETE_KEY);
}

export async function getActiveMode(): Promise<AppMode> {
  const { data, error } = await getSupabase().auth.getSession();
  if (error || !data.session) throw error ?? new Error('No active session');
  const apiUrl = runtimeConfig.apiUrl?.replace(/\/$/, '');
  if (apiUrl) {
    try {
      const response = await fetch(`${apiUrl}/api/v1/me`, {
        headers: { authorization: `Bearer ${data.session.access_token}` },
      });
      if (response.ok) {
        const profile = await response.json() as { active_mode?: unknown; profile_completed?: unknown };
        if (profile.active_mode === 'buyer' || profile.active_mode === 'seller') {
          await SecureStore.setItemAsync(ACTIVE_MODE_KEY, profile.active_mode);
          await SecureStore.setItemAsync(PROFILE_COMPLETE_KEY, String(profile.profile_completed !== false));
          return profile.active_mode;
        }
      }
    } catch {
      // Keep the last mode locally if the API is temporarily unavailable.
    }
  }
  const saved = await SecureStore.getItemAsync(ACTIVE_MODE_KEY);
  return saved === 'seller' ? 'seller' : 'buyer';
}

export async function isProfileComplete() {
  return (await SecureStore.getItemAsync(PROFILE_COMPLETE_KEY)) !== 'false';
}

export async function completeProfile(fullName: string) {
  const { data, error } = await getSupabase().auth.getSession();
  if (error || !data.session) throw error ?? new Error('Giriş sessiyası tapılmadı. Yenidən daxil olun.');
  const apiUrl = runtimeConfig.apiUrl?.replace(/\/$/, '');
  if (!apiUrl) throw new Error('API ünvanı sazlanmayıb. Tətbiq mühitində API URL əlavə edilməlidir.');
  const response = await fetch(`${apiUrl}/api/v1/me`, {
    method: 'PATCH',
    headers: {
      authorization: `Bearer ${data.session.access_token}`,
      'content-type': 'application/json',
    },
    body: JSON.stringify({ full_name: fullName.trim(), profile_completed: true }),
  });
  if (!response.ok) throw new Error('Profil məlumatlarını saxlamaq mümkün olmadı. Yenidən cəhd edin.');
  await SecureStore.setItemAsync(PROFILE_COMPLETE_KEY, 'true');
}

async function browserOAuth(provider: 'google' | 'apple', mode: AppMode) {
  const supabase = getSupabase();
  const redirectTo = Linking.createURL('auth/callback');
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider,
    options: { redirectTo, skipBrowserRedirect: true, scopes: provider === 'apple' ? 'name email' : 'email' },
  });
  if (error || !data.url) throw error ?? new Error('Giriş pəncərəsi açıla bilmədi.');
  const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
  if (result.type !== 'success') throw new Error('Giriş pəncərəsi bağlandı. İstəsəniz yenidən cəhd edin.');
  const callback = new URL(result.url);
  const code = callback.searchParams.get('code');
  if (!code) throw new Error('Giriş təsdiqi tamamlanmadı. Yenidən cəhd edin.');
  const { error: sessionError } = await supabase.auth.exchangeCodeForSession(code);
  if (sessionError) throw sessionError;
  return setActiveMode(mode);
}

export async function setActiveMode(mode: AppMode): Promise<boolean> {
  const apiUrl = runtimeConfig.apiUrl?.replace(/\/$/, '');
  if (!apiUrl) throw new Error('API ünvanı sazlanmayıb. Tətbiq mühitində API URL əlavə edilməlidir.');
  const { data, error } = await getSupabase().auth.getSession();
  if (error || !data.session) throw error ?? new Error('Giriş sessiyası tapılmadı. Yenidən daxil olun.');

  const response = await fetch(`${apiUrl}/api/v1/me`, {
    method: 'PATCH',
    headers: {
      authorization: `Bearer ${data.session.access_token}`,
      'content-type': 'application/json',
    },
    body: JSON.stringify({ active_mode: mode }),
  });
  if (!response.ok) {
    if (response.status === 401) throw new Error('Sessiyanın vaxtı bitib. Yenidən daxil olun.');
    throw new Error('Profil rejimini saxlamaq mümkün olmadı. İnternet bağlantısını yoxlayın.');
  }
  const profile = await response.json() as { profile_completed?: unknown };
  const profileCompleted = profile.profile_completed !== false;
  await SecureStore.setItemAsync(ACTIVE_MODE_KEY, mode);
  await SecureStore.setItemAsync(PROFILE_COMPLETE_KEY, String(profileCompleted));
  return profileCompleted;
}
