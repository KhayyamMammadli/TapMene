import { useState } from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { AppMode, AuthStackParamList } from '../navigation/types';
import { AppScreen, PrimaryButton } from '../theme/components';
import { colors, radius, spacing, textStyles } from '../theme/tokens';
import RoleEllipse from '../../assets/figma/role-ellipse.svg';
import RoleCart from '../../assets/figma/role-cart.svg';
import RoleSearch from '../../assets/figma/role-search.svg';
import RoleStorefront from '../../assets/figma/role-storefront.svg';
import RoleOfferArrow from '../../assets/figma/role-offer-arrow.svg';

type Props = NativeStackScreenProps<AuthStackParamList, 'ModeSelect'>;

export function ModeSelectScreen({ navigation }: Props) {
  const [mode, setMode] = useState<AppMode>('buyer');

  return (
    <AppScreen contentStyle={styles.screen}>
      <View style={styles.heading}>
        <Text style={styles.title}>Necə davam etmək istəyirsiniz?</Text>
        <Text style={styles.subtitle}>İstənilən vaxt profilinizdən rejimi dəyişə bilərsiniz.</Text>
      </View>
      <View style={styles.cards}>
        <RoleCard mode="buyer" selected={mode === 'buyer'} onSelect={setMode} />
        <RoleCard mode="seller" selected={mode === 'seller'} onSelect={setMode} />
      </View>
      <View style={styles.bottom}>
        <PrimaryButton title="Davam et" onPress={() => navigation.navigate('SignIn', { mode })} />
      </View>
    </AppScreen>
  );
}

function RoleCard({ mode, selected, onSelect }: { mode: AppMode; selected: boolean; onSelect: (mode: AppMode) => void }) {
  const buyer = mode === 'buyer';
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      accessibilityLabel={buyer ? 'Almaq istəyirəm' : 'Satmaq istəyirəm'}
      onPress={() => onSelect(mode)}
      style={[styles.card, selected && styles.cardSelected]}
    >
      <View style={styles.iconBase}>
        <RoleEllipse width={44} height={44} />
        {buyer ? (
          <View style={styles.buyerIcon}>
            <RoleCart width={18.25} height={13.22} />
            <View style={styles.searchIcon}><RoleSearch width={12.13} height={12.13} /></View>
          </View>
        ) : (
          <View style={styles.sellerIcon}>
            <RoleStorefront width={18.25} height={19.13} />
            <View style={styles.offerArrow}><RoleOfferArrow width={10.81} height={7.75} /></View>
          </View>
        )}
      </View>
      <Text style={styles.cardTitle}>{buyer ? 'Almaq istəyirəm' : 'Satmaq istəyirəm'}</Text>
      <Text style={styles.cardCopy}>{buyer ? 'Sorğu yaradın, təkliflər sizə gəlsin' : 'Uyğun sorğuları görün və təklif verin'}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { paddingTop: 12 },
  heading: { gap: 10, marginBottom: 16 },
  title: { color: colors.graphite, fontFamily: textStyles.bold, fontSize: 27, lineHeight: 34 },
  subtitle: { color: colors.body, fontFamily: textStyles.body, fontSize: 14, lineHeight: 20 },
  cards: { gap: 16 },
  card: {
    minHeight: 150,
    padding: 20,
    gap: 10,
    backgroundColor: colors.white,
    borderColor: colors.borderSoft,
    borderWidth: 1,
    borderRadius: radius.card,
  },
  cardSelected: { borderColor: colors.mint, borderWidth: 2, padding: 19 },
  iconBase: { width: 44, height: 44, position: 'relative' },
  buyerIcon: { position: 'absolute', left: 8, top: 8, width: 28, height: 28 },
  sellerIcon: { position: 'absolute', left: 8, top: 4, width: 28, height: 28 },
  searchIcon: { position: 'absolute', left: 11, top: -1 },
  offerArrow: { position: 'absolute', right: -2, top: 12 },
  cardTitle: { color: colors.graphite, fontFamily: textStyles.semibold, fontSize: 18, lineHeight: 24 },
  cardCopy: { color: colors.body, fontFamily: textStyles.body, fontSize: 13, lineHeight: 18 },
  bottom: { flex: 1, justifyContent: 'flex-end', paddingBottom: spacing.medium },
});
