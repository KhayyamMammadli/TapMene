import 'react-native-url-polyfill/auto';
import Constants from 'expo-constants';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import { createClient, type SupportedStorage, type SupabaseClient } from '@supabase/supabase-js';

type PublicRuntimeConfig = {
  supabaseUrl?: string;
  supabasePublishableKey?: string;
  apiUrl?: string;
  googleWebClientId?: string;
  googleIosClientId?: string;
};

export const runtimeConfig = (Constants.expoConfig?.extra ?? {}) as PublicRuntimeConfig;

const browserStorage: SupportedStorage = {
  getItem: async (key) => (typeof localStorage === 'undefined' ? null : localStorage.getItem(key)),
  setItem: async (key, value) => { if (typeof localStorage !== 'undefined') localStorage.setItem(key, value); },
  removeItem: async (key) => { if (typeof localStorage !== 'undefined') localStorage.removeItem(key); },
};

const secureStorage: SupportedStorage = {
  getItem: SecureStore.getItemAsync,
  setItem: (key, value) => SecureStore.setItemAsync(key, value),
  removeItem: SecureStore.deleteItemAsync,
};

let client: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient {
  const url = runtimeConfig.supabaseUrl;
  const key = runtimeConfig.supabasePublishableKey;
  if (!url || !key) throw new Error('Supabase bağlantısı sazlanmayıb. Tətbiq mühitində project URL və publishable key əlavə edilməlidir.');
  if (!client) {
    client = createClient(url, key, {
      auth: {
        storage: Platform.OS === 'web' ? browserStorage : secureStorage,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
      },
    });
  }
  return client;
}
