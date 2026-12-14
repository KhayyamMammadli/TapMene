import { useEffect, useState } from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { AuthStackParamList } from '../navigation/types';
import { createOffer, getRequest, type BuyerRequest, type RequestCondition } from '../api/tapmene-api';
import { BackButton, ErrorText, PrimaryButton } from '../theme/components';
import { colors, textStyles } from '../theme/tokens';

type Props = NativeStackScreenProps<AuthStackParamList, 'OfferCreate'>;
const CONDITIONS: { value: RequestCondition; label: string }[] = [
  { value: 'new', label: 'Yeni' },
  { value: 'used', label: 'İşlənmiş' },
];

export function OfferCreateScreen({ navigation, route }: Props) {
  const { requestId } = route.params;
  const [request, setRequest] = useState<BuyerRequest | null>(null);
  const [price, setPrice] = useState('');
  const [explanation, setExplanation] = useState('');
  const [condition, setCondition] = useState<RequestCondition>('used');
  const [deliveryAvailable, setDeliveryAvailable] = useState(false);
  const [deliveryFee, setDeliveryFee] = useState('');
  const [expiry, setExpiry] = useState(2);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    void getRequest(requestId).then((item) => {
      if (!active) return;
      setRequest(item);
      if (item.condition === 'new' || item.condition === 'used') setCondition(item.condition);
    }).catch((reason: unknown) => {
      if (active) setError(reason instanceof Error ? reason.message : 'Sorğunu yükləmək mümkün olmadı.');
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [requestId]);

  async function submit() {
    const numericPrice = Number(price.replace(',', '.'));
    const numericDelivery = deliveryFee ? Number(deliveryFee.replace(',', '.')) : null;
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) { setError('Qiymət sıfırdan çox olmalıdır.'); return; }
    if (explanation.trim().length < 10 || explanation.trim().length > 1500) { setError('Açıqlama 10–1500 simvol olmalıdır.'); return; }
    if (deliveryAvailable && numericDelivery !== null && (!Number.isFinite(numericDelivery) || numericDelivery < 0)) { setError('Çatdırılma qiyməti düzgün deyil.'); return; }
    setSaving(true);
    setError('');
    try {
      await createOffer(requestId, {
        price: numericPrice,
        explanation: explanation.trim(),
        condition: request?.condition === 'service' ? null : condition,
        delivery_available: deliveryAvailable,
        delivery_fee: deliveryAvailable ? numericDelivery : null,
        expires_in_days: expiry,
      });
      navigation.goBack();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Təklifi göndərmək mümkün olmadı.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <BackButton onPress={() => navigation.goBack()} />
          <Text style={styles.title}>Təklif göndər</Text>
          {request ? <Text style={styles.requestChip} numberOfLines={2}>{request.title}</Text> : null}
          {loading ? <Text style={styles.bodyText}>Sorğu yüklənir…</Text> : null}
          <InputField label="Qiymət · AZN" value={price} onChangeText={setPrice} placeholder="Məbləği AZN ilə yazın" keyboardType="decimal-pad" />
          {request?.condition !== 'service' ? <>
            <Text style={styles.sectionTitle}>Məhsulun vəziyyəti</Text>
            <View style={styles.options}>{CONDITIONS.map((item) => <OptionChip key={item.value} label={item.label} selected={condition === item.value} onPress={() => setCondition(item.value)} />)}</View>
          </> : null}
          <InputField label="Açıqlama" value={explanation} onChangeText={setExplanation} placeholder="Məhsul haqqında məlumat verin" multiline maxLength={1500} />
          <View style={styles.switchRow}>
            <Text style={styles.bodyText}>Çatdırılma mümkündür</Text>
            <Switch value={deliveryAvailable} onValueChange={(value) => { setDeliveryAvailable(value); if (!value) setDeliveryFee(''); }} trackColor={{ false: colors.border, true: colors.mint }} />
          </View>
          {deliveryAvailable ? <InputField label="Çatdırılma qiyməti · AZN · istəyə bağlı" value={deliveryFee} onChangeText={setDeliveryFee} placeholder="0" keyboardType="decimal-pad" /> : null}
          <Text style={styles.sectionTitle}>Təklif müddəti</Text>
          <View style={styles.options}>{[1, 2, 3, 7, 14].map((days) => <OptionChip key={days} label={`${days} gün`} selected={expiry === days} onPress={() => setExpiry(days)} />)}</View>
          <ErrorText>{error}</ErrorText>
          <PrimaryButton title="Təklifi göndər" onPress={() => void submit()} loading={saving} disabled={loading || !request || request.status !== 'active'} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function InputField({ label, multiline = false, ...input }: { label: string; multiline?: boolean } & React.ComponentProps<typeof TextInput>) {
  return <View style={[styles.field, multiline && styles.multiField]}><Text style={styles.fieldLabel}>{label}</Text><TextInput accessibilityLabel={label} placeholderTextColor={colors.body} style={[styles.input, multiline && styles.multiline]} textAlignVertical={multiline ? 'top' : 'center'} {...input} /></View>;
}

function OptionChip({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  return <Pressable accessibilityRole="radio" accessibilityState={{ selected }} onPress={onPress} style={[styles.option, selected && styles.optionSelected]}><Text style={[styles.optionText, selected && styles.optionTextSelected]}>{label}</Text></Pressable>;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  content: { flexGrow: 1, paddingHorizontal: 24, paddingTop: 16, paddingBottom: 24, gap: 14 },
  title: { color: colors.graphite, fontFamily: textStyles.bold, fontSize: 27, lineHeight: 34 },
  requestChip: { alignSelf: 'flex-start', color: '#14795B', fontFamily: textStyles.semibold, fontSize: 12, lineHeight: 18, backgroundColor: '#EAF8F3', paddingHorizontal: 11, paddingVertical: 7, borderRadius: 999, overflow: 'hidden' },
  field: { minHeight: 64, paddingHorizontal: 16, paddingVertical: 11, justifyContent: 'center', gap: 4, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.borderSoft, borderRadius: 14 },
  multiField: { minHeight: 100, justifyContent: 'flex-start' },
  fieldLabel: { color: colors.body, fontFamily: textStyles.medium, fontSize: 12, lineHeight: 16 },
  input: { minHeight: 24, padding: 0, color: '#1F292E', fontFamily: textStyles.body, fontSize: 16, lineHeight: 21 },
  multiline: { minHeight: 64 },
  sectionTitle: { color: colors.graphite, fontFamily: textStyles.semibold, fontSize: 15, lineHeight: 21 },
  bodyText: { color: colors.body, fontFamily: textStyles.body, fontSize: 14, lineHeight: 20 },
  switchRow: { minHeight: 52, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: colors.white, borderRadius: 14 },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  option: { minHeight: 40, justifyContent: 'center', paddingHorizontal: 14, borderWidth: 1, borderColor: colors.borderSoft, borderRadius: 999, backgroundColor: colors.white },
  optionSelected: { backgroundColor: '#EAF8F3', borderColor: '#20A47C' },
  optionText: { color: colors.body, fontFamily: textStyles.medium, fontSize: 13 },
  optionTextSelected: { color: '#14795B', fontFamily: textStyles.semibold },
});
