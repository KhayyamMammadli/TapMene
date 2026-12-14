import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { AuthStackParamList } from '../navigation/types';
import { AppScreen, BackButton } from '../theme/components';
import { colors, radius, textStyles } from '../theme/tokens';
import GuideCart from '../../assets/figma/guide-cart.svg';
import GuideSearch from '../../assets/figma/guide-search.svg';
import GuideStorefront from '../../assets/figma/guide-storefront.svg';
import GuideOfferArrow from '../../assets/figma/guide-offer-arrow.svg';

type Props = NativeStackScreenProps<AuthStackParamList, 'HowItWorks'>;

export function HowItWorksScreen({ navigation }: Props) {
  return (
    <AppScreen scroll contentStyle={styles.screen}>
      <View style={styles.header}>
        <BackButton onPress={() => navigation.goBack()} />
        <Text style={styles.title}>Necə işləyir?</Text>
      </View>
      <Text style={styles.subtitle}>Sizə uyğun yolu seçin</Text>
      <View style={styles.cards}>
        <GuideCard
          mode="buyer"
          title="Almaq istəyirəm"
          description="Nə axtardığınızı yazın, satıcılar sizə təklif göndərsin."
          steps={['Kateqoriya və ehtiyacı qeyd et', 'Təklifləri müqayisə et', 'Satıcı ilə mesajlaş']}
          onPress={() => navigation.navigate('ModeSelect')}
        />
        <GuideCard
          mode="seller"
          title="Satmaq istəyirəm"
          description="Uyğun alıcı sorğularını görün və qiymət təklifi göndərin."
          steps={['Satdığınız kateqoriyaları seç', 'Uyğun sorğulara təklif ver', 'Alıcı ilə razılaş']}
          onPress={() => navigation.navigate('ModeSelect')}
        />
      </View>
      <Text style={styles.note}>Seçiminizi sonradan profildən dəyişə bilərsiniz.</Text>
    </AppScreen>
  );
}

function GuideCard({ mode, title, description, steps, onPress }: {
  mode: 'buyer' | 'seller';
  title: string;
  description: string;
  steps: string[];
  onPress: () => void;
}) {
  const buyer = mode === 'buyer';
  const accent = buyer ? colors.mint : colors.coral;
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.card}>
      <View style={styles.summary}>
        <View style={styles.guideIcon}>
          {buyer ? (
            <>
              <View style={styles.cart}><GuideCart width={34} height={24} /></View>
              <View style={styles.magnifier}><GuideSearch width={21.75} height={21.75} /></View>
            </>
          ) : (
            <>
              <View style={styles.storefront}><GuideStorefront width={34} height={35.75} /></View>
              <View style={styles.arrow}><GuideOfferArrow width={19.13} height={13} /></View>
            </>
          )}
        </View>
        <View style={styles.summaryText}>
          <Text style={styles.cardTitle}>{title}</Text>
          <Text style={styles.cardDescription}>{description}</Text>
        </View>
        <Text style={[styles.chevron, { color: accent }]}>›</Text>
      </View>
      <View style={styles.divider} />
      <View style={styles.steps}>
        {steps.map((step, index) => (
          <View key={step} style={styles.step}>
            <View style={[styles.number, { backgroundColor: accent }]}>
              <Text style={styles.numberText}>{index + 1}</Text>
            </View>
            <Text style={styles.stepText}>{step}</Text>
          </View>
        ))}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { paddingTop: 10, paddingBottom: 28 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 0 },
  title: { color: colors.graphite, fontFamily: textStyles.bold, fontSize: 27, lineHeight: 34 },
  subtitle: { marginTop: 4, marginBottom: 20, color: colors.body, fontFamily: textStyles.body, fontSize: 15, lineHeight: 20 },
  cards: { gap: 16 },
  card: { minHeight: 232, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.borderSoft, borderRadius: radius.card, padding: 18 },
  summary: { minHeight: 78, flexDirection: 'row', alignItems: 'flex-start', gap: 14 },
  guideIcon: { width: 75, height: 66, position: 'relative' },
  cart: { position: 'absolute', left: 6, top: 18 },
  magnifier: { position: 'absolute', left: 28, top: 3 },
  storefront: { position: 'absolute', left: 6, top: 0 },
  arrow: { position: 'absolute', left: 29, top: 24 },
  summaryText: { flex: 1, gap: 3, paddingTop: 0 },
  cardTitle: { color: colors.graphite, fontFamily: textStyles.semibold, fontSize: 18, lineHeight: 24 },
  cardDescription: { color: colors.body, fontFamily: textStyles.body, fontSize: 13, lineHeight: 17 },
  chevron: { paddingHorizontal: 2, fontFamily: textStyles.body, fontSize: 28, lineHeight: 30 },
  divider: { height: 1, backgroundColor: '#E7EEEB', marginTop: 16, marginBottom: 10 },
  steps: { gap: 6 },
  step: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  number: { width: 20, height: 20, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  numberText: { color: colors.white, fontFamily: textStyles.semibold, fontSize: 11, lineHeight: 15 },
  stepText: { flex: 1, color: '#3C484B', fontFamily: textStyles.body, fontSize: 13, lineHeight: 18 },
  note: { marginTop: 16, textAlign: 'center', color: colors.muted, fontFamily: textStyles.body, fontSize: 12, lineHeight: 17 },
});
