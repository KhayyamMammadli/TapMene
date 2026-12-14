import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, View } from 'react-native';
import { Inter_400Regular } from '@expo-google-fonts/inter/400Regular';
import { Inter_500Medium } from '@expo-google-fonts/inter/500Medium';
import { Inter_600SemiBold } from '@expo-google-fonts/inter/600SemiBold';
import { Inter_700Bold } from '@expo-google-fonts/inter/700Bold';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { OnboardingScreen } from './src/screens/OnboardingScreen';
import { HowItWorksScreen } from './src/screens/HowItWorksScreen';
import { ModeSelectScreen } from './src/screens/ModeSelectScreen';
import { SignInScreen } from './src/screens/SignInScreen';
import { EmailEntryScreen } from './src/screens/EmailEntryScreen';
import { OtpScreen } from './src/screens/OtpScreen';
import { SplashAnimationScreen } from './src/screens/SplashAnimationScreen';
import { AuthCompleteScreen } from './src/screens/AuthCompleteScreen';
import { ProfileCompleteScreen } from './src/screens/ProfileCompleteScreen';
import { RequestCreateScreen } from './src/screens/RequestCreateScreen';
import { RequestDetailScreen } from './src/screens/RequestDetailScreen';
import { OfferCreateScreen } from './src/screens/OfferCreateScreen';
import { ConversationScreen } from './src/screens/ConversationScreen';
import { colors } from './src/theme/tokens';
import type { AuthStackParamList } from './src/navigation/types';

void SplashScreen.preventAutoHideAsync();

const Stack = createNativeStackNavigator<AuthStackParamList>();

const navigationTheme = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, background: colors.background },
};

export default function App() {
  const [fontsLoaded, fontError] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });

  useEffect(() => {
    if (fontsLoaded || fontError) void SplashScreen.hideAsync();
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator color={colors.mint} />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <NavigationContainer theme={navigationTheme}>
        <StatusBar style="dark" />
        <Stack.Navigator
          initialRouteName="SplashAnimation"
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: colors.background },
            animation: 'fade',
          }}
        >
          <Stack.Screen name="SplashAnimation" component={SplashAnimationScreen} />
          <Stack.Screen name="Onboarding" component={OnboardingScreen} />
          <Stack.Screen name="HowItWorks" component={HowItWorksScreen} />
          <Stack.Screen name="ModeSelect" component={ModeSelectScreen} />
          <Stack.Screen name="SignIn" component={SignInScreen} />
          <Stack.Screen name="EmailEntry" component={EmailEntryScreen} />
          <Stack.Screen name="Otp" component={OtpScreen} />
          <Stack.Screen name="AuthComplete" component={AuthCompleteScreen} />
          <Stack.Screen name="RequestCreate" component={RequestCreateScreen} />
          <Stack.Screen name="RequestDetail" component={RequestDetailScreen} />
          <Stack.Screen name="OfferCreate" component={OfferCreateScreen} />
          <Stack.Screen name="Conversation" component={ConversationScreen} />
          <Stack.Screen name="ProfileComplete" component={ProfileCompleteScreen} />
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
