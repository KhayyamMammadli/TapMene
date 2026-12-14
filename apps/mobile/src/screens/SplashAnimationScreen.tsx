import { useEffect, useState } from 'react';
import { Animated, Image, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { AuthStackParamList } from '../navigation/types';
import { colors, textStyles } from '../theme/tokens';
import { getSupabase } from '../lib/supabase';
import { getActiveMode, isProfileComplete } from '../auth/auth-api';

type Props = NativeStackScreenProps<AuthStackParamList, 'SplashAnimation'>;

export function SplashAnimationScreen({ navigation }: Props) {
  const [scale] = useState(() => new Animated.Value(0.72));
  const [opacity] = useState(() => new Animated.Value(0));

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scale, { toValue: 1, damping: 14, stiffness: 150, useNativeDriver: true }),
      Animated.timing(opacity, { toValue: 1, duration: 500, useNativeDriver: true }),
    ]).start();
    let active = true;
    const startup = (async () => {
      try {
        const { data } = await getSupabase().auth.getSession();
        if (!data.session) return 'Onboarding' as const;
        const mode = await getActiveMode();
        return { route: await isProfileComplete() ? 'AuthComplete' as const : 'ProfileComplete' as const, mode };
      } catch {
        return 'Onboarding' as const;
      }
    })();
    const timeout = setTimeout(() => {
      void startup.then((destination) => {
        if (!active) return;
        if (destination === 'Onboarding') navigation.replace('Onboarding');
        else navigation.replace(destination.route, { mode: destination.mode });
      });
    }, 1600);
    return () => { active = false; clearTimeout(timeout); };
  }, [navigation, opacity, scale]);

  return (
    <View style={styles.container}>
      <Animated.View style={{ alignItems: 'center', opacity, transform: [{ scale }] }}>
        <Image source={require('../../assets/figma/logo.png')} style={styles.logo} resizeMode="contain" />
        <Text style={styles.brand}>TapMənə</Text>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center' },
  logo: { width: 104, height: 104, borderRadius: 20 },
  brand: { marginTop: 18, color: colors.graphite, fontFamily: textStyles.bold, fontSize: 30, lineHeight: 38 },
});
