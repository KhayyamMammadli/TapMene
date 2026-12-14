import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Image, StyleSheet, Text, View } from 'react-native';
import { AppScreen, PrimaryButton, SecondaryButton } from '../theme/components';
import { colors, spacing, textStyles } from '../theme/tokens';
import type { AuthStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<AuthStackParamList, 'Onboarding'>;

export function OnboardingScreen({ navigation }: Props) {
  return (
    <AppScreen contentStyle={styles.screen}>
      <View style={styles.intro}>
        <Image source={require('../../assets/figma/logo.png')} style={styles.logo} resizeMode="contain" />
        <Text style={styles.title}>TapMənə</Text>
        <Text style={styles.description}>Axtardığınızı yazın, uyğun satıcıların təklifləri sizə gəlsin.</Text>
      </View>
      <View style={styles.actions}>
        <PrimaryButton title="Başlayaq" onPress={() => navigation.navigate('ModeSelect')} />
        <SecondaryButton title="Necə işləyir?" onPress={() => navigation.navigate('HowItWorks')} />
      </View>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  screen: { paddingTop: 60, paddingBottom: 150, justifyContent: 'space-between' },
  intro: { gap: 12, alignItems: 'flex-start' },
  logo: { width: 104, height: 104, borderRadius: 20, marginBottom: 8 },
  title: { color: colors.graphite, fontFamily: textStyles.bold, fontSize: 30, lineHeight: 38 },
  description: { maxWidth: 342, color: '#586B73', fontFamily: textStyles.body, fontSize: 18, lineHeight: 24 },
  actions: { gap: spacing.medium },
});
