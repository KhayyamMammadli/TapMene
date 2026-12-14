const base = require('./app.json').expo;

const googleWebClientId = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID || '';
const googleIosClientId = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID || '';
const googleIosUrlScheme = process.env.EXPO_PUBLIC_GOOGLE_IOS_URL_SCHEME || '';
const splashPlugin = [
  'expo-splash-screen',
  {
    backgroundColor: '#F8FAF9',
    image: './assets/figma/logo.png',
    imageWidth: 104,
    resizeMode: 'contain',
  },
];
const imagePickerPlugin = [
  'expo-image-picker',
  {
    photosPermission: 'TapMənə söhbətində paylaşmaq istədiyiniz şəkli seçmək üçün qalereyaya giriş lazımdır.',
    cameraPermission: 'TapMənə söhbətində paylaşmaq istədiyiniz şəkli çəkmək üçün kameraya giriş lazımdır.',
    microphonePermission: false,
  },
];
// The native Google SDK requires the reversed iOS client ID at prebuild time.
// Keep ordinary Expo config/export usable until the owner supplies that public OAuth identifier.
const googlePlugin = googleIosUrlScheme
  ? [['react-native-nitro-google-signin', { iosUrlScheme: googleIosUrlScheme }]]
  : [];

module.exports = {
  ...base,
  scheme: 'tapmene',
  ios: {
    ...base.ios,
    bundleIdentifier: process.env.TAPMENE_IOS_BUNDLE_ID || 'com.tapmene.app',
    usesAppleSignIn: true,
  },
  android: {
    ...base.android,
    package: process.env.TAPMENE_ANDROID_PACKAGE || 'com.tapmene.app',
    permissions: ['android.permission.INTERNET', 'android.permission.CAMERA'],
    blockedPermissions: ['android.permission.READ_EXTERNAL_STORAGE', 'android.permission.WRITE_EXTERNAL_STORAGE'],
  },
  plugins: [splashPlugin, imagePickerPlugin, ['expo-secure-store', { configureAndroidBackup: true }], 'expo-apple-authentication', ...googlePlugin],
  extra: {
    ...base.extra,
    eas: { projectId: '4add19ef-0f8d-449d-94b6-d19430c17edc' },
    supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL || '',
    supabasePublishableKey: process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY || '',
    apiUrl: process.env.EXPO_PUBLIC_API_URL || '',
    googleWebClientId,
    googleIosClientId,
  },
};
