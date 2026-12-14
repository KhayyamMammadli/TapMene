import { useEffect, useMemo, useState } from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { AuthStackParamList } from '../navigation/types';
import { createRequest, loadCategories, loadCities, loadDistricts, type Category, type City, type District, type RequestCondition } from '../api/tapmene-api';
import { BackButton, ErrorText, PrimaryButton } from '../theme/components';
import { colors, textStyles } from '../theme/tokens';
import PhoneIcon from '../../assets/figma/category-phone.svg';
import HomeIcon from '../../assets/figma/category-home.svg';
import CarIcon from '../../assets/figma/category-car.svg';
import ServiceIcon from '../../assets/figma/category-service.svg';
import MoreIcon from '../../assets/figma/category-more.svg';

type Props = NativeStackScreenProps<AuthStackParamList, 'RequestCreate'>;
type Step = 'category' | 'details' | 'conditions' | 'review';
const CONDITIONS: { value: RequestCondition; label: string }[] = [
  { value: 'any', label: 'Fərqi yoxdur' },
  { value: 'new', label: 'Yeni' },
  { value: 'used', label: 'İşlənmiş' },
  { value: 'service', label: 'Xidmət' },
];

export function RequestCreateScreen({ navigation }: Props) {
  const [step, setStep] = useState<Step>('category');
  const [categories, setCategories] = useState<Category[]>([]);
  const [cities, setCities] = useState<City[]>([]);
  const [districts, setDistricts] = useState<District[]>([]);
  const [districtCityId, setDistrictCityId] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [cityId, setCityId] = useState('');
  const [districtId, setDistrictId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [condition, setCondition] = useState<RequestCondition>('any');
  const [deliveryRequired, setDeliveryRequired] = useState(false);
  const [expiry, setExpiry] = useState(7);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    void Promise.all([loadCategories(), loadCities()]).then(([nextCategories, nextCities]) => {
      if (!active) return;
      setCategories(nextCategories);
      setCities(nextCities);
      if (nextCities.length === 1) setCityId(nextCities[0].id);
    }).catch((reason: unknown) => {
      if (active) setError(reason instanceof Error ? reason.message : 'Məlumatları yükləmək mümkün olmadı.');
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!cityId) return;
    let active = true;
    void loadDistricts(cityId).then((items) => {
      if (active) {
        setDistricts(items);
        setDistrictCityId(cityId);
      }
    }).catch(() => {
      if (active) setError('Rayonları yükləmək mümkün olmadı.');
    });
    return () => { active = false; };
  }, [cityId]);

  const selectedCategory = categories.find((item) => item.id === categoryId);
  const filteredCategories = useMemo(() => categories.filter((item) => item.name_az.toLocaleLowerCase('az').includes(search.trim().toLocaleLowerCase('az'))), [categories, search]);
  const selectedCity = cities.find((item) => item.id === cityId);
  const visibleDistricts = districtCityId === cityId ? districts : [];

  function nextStep() {
    setError('');
    if (step === 'category') {
      if (!categoryId) { setError('Davam etmək üçün kateqoriya seçin.'); return; }
      setStep('details');
      return;
    }
    if (step === 'details') {
      if (title.trim().length < 5 || title.trim().length > 100) { setError('Başlıq 5–100 simvol olmalıdır.'); return; }
      if (description.trim().length < 20 || description.trim().length > 2000) { setError('Təsvir 20–2000 simvol olmalıdır.'); return; }
      if (minPrice && maxPrice && Number(minPrice) > Number(maxPrice)) { setError('Minimum qiymət maksimumdan çox ola bilməz.'); return; }
      setStep('conditions');
      return;
    }
    if (step === 'conditions') {
      if (!cityId) { setError('Şəhər seçin.'); return; }
      setStep('review');
    }
  }

  async function submit() {
    if (!categoryId || !cityId) { setError('Kateqoriya və şəhər seçimi tələb olunur.'); return; }
    setSaving(true);
    setError('');
    try {
      await createRequest({
        category_id: categoryId,
        title: title.trim(),
        description: description.trim(),
        min_price: minPrice ? Number(minPrice) : null,
        max_price: maxPrice ? Number(maxPrice) : null,
        condition,
        city_id: cityId,
        district_id: districtId,
        delivery_required: deliveryRequired,
        expires_in_days: expiry,
      });
      navigation.goBack();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Sorğunu yaratmaq mümkün olmadı.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <BackButton onPress={() => step === 'category' ? navigation.goBack() : setStep(step === 'review' ? 'conditions' : step === 'conditions' ? 'details' : 'category')} />
          {step === 'category' ? (
            <>
              <Text style={styles.title}>Nə axtarırsınız?</Text>
              <Text style={styles.subtitle}>Uyğun satıcılara çatmaq üçün kateqoriya seçin.</Text>
              <View style={styles.field}>
                <Text style={styles.fieldLabel}>Axtarış</Text>
                <TextInput accessibilityLabel="Kateqoriya axtarın" value={search} onChangeText={setSearch} placeholder="Kateqoriya axtarın" placeholderTextColor={colors.body} style={styles.input} />
              </View>
              {loading ? <Text style={styles.muted}>Kateqoriyalar yüklənir…</Text> : null}
              {!loading && filteredCategories.length === 0 ? (
                <View style={styles.emptyCard}>
                  <Text style={styles.bodyText}>{categories.length ? 'Axtarışa uyğun kateqoriya tapılmadı.' : 'Hazırda aktiv kateqoriya yoxdur.'}</Text>
                </View>
              ) : null}
              {filteredCategories.map((item, index) => (
                <Pressable key={item.id} accessibilityRole="radio" accessibilityState={{ selected: categoryId === item.id }} onPress={() => setCategoryId(item.id)} style={[styles.categoryCard, categoryId === item.id && styles.categorySelected]}>
                  <CategoryMark index={index} />
                  <Text style={styles.categoryName}>{item.name_az}</Text>
                  {categoryId === item.id ? <Text style={styles.selectedMark}>✓</Text> : null}
                </Pressable>
              ))}
            </>
          ) : null}

          {step === 'details' ? (
            <>
              <Text style={styles.title}>Yeni sorğu</Text>
              <Text style={styles.stepChip}>1 / 3  Məlumatlar</Text>
              <SelectionField label="Kateqoriya" value={selectedCategory?.name_az ?? ''} onPress={() => setStep('category')} />
              <InputField label="Sorğu başlığı" value={title} onChangeText={setTitle} placeholder="Nə axtarırsınız?" maxLength={100} />
              <InputField label="Ətraflı təsvir" value={description} onChangeText={setDescription} placeholder="Məhsulun xüsusiyyətlərini yazın" multiline maxLength={2000} />
              <View style={styles.row}>
                <InputField label="Minimum qiymət · AZN" value={minPrice} onChangeText={setMinPrice} placeholder="Min" keyboardType="decimal-pad" />
                <InputField label="Maksimum qiymət · AZN" value={maxPrice} onChangeText={setMaxPrice} placeholder="Maks" keyboardType="decimal-pad" />
              </View>
            </>
          ) : null}

          {step === 'conditions' ? (
            <>
              <Text style={styles.title}>Sorğu şərtləri</Text>
              <Text style={styles.stepChip}>2 / 3  Məkan və çatdırılma</Text>
              <Text style={styles.sectionTitle}>Məhsulun vəziyyəti</Text>
              <View style={styles.options}>
                {CONDITIONS.map((item) => <OptionChip key={item.value} label={item.label} selected={condition === item.value} onPress={() => setCondition(item.value)} />)}
              </View>
              <Text style={styles.sectionTitle}>Şəhər</Text>
              <View style={styles.options}>
                {cities.map((city) => <OptionChip key={city.id} label={city.name_az} selected={cityId === city.id} onPress={() => { setCityId(city.id); setDistrictId(null); }} />)}
              </View>
              {visibleDistricts.length ? <>
                <Text style={styles.sectionTitle}>Rayon · istəyə bağlı</Text>
                <View style={styles.options}>
                  <OptionChip label="Bütün şəhər" selected={districtId === null} onPress={() => setDistrictId(null)} />
                  {visibleDistricts.map((district) => <OptionChip key={district.id} label={district.name_az} selected={districtId === district.id} onPress={() => setDistrictId(district.id)} />)}
                </View>
              </> : null}
              <View style={styles.switchRow}>
                <Text style={styles.bodyText}>Çatdırılma tələb olunur</Text>
                <Switch value={deliveryRequired} onValueChange={setDeliveryRequired} trackColor={{ false: colors.border, true: colors.mint }} />
              </View>
              <Text style={styles.sectionTitle}>Sorğu müddəti</Text>
              <View style={styles.options}>{[1, 3, 7, 14, 30].map((days) => <OptionChip key={days} label={`${days} gün`} selected={expiry === days} onPress={() => setExpiry(days)} />)}</View>
            </>
          ) : null}

          {step === 'review' ? (
            <>
              <Text style={styles.title}>Sorğuya baxış</Text>
              <Text style={styles.stepChip}>3 / 3  Təsdiq</Text>
              <View style={styles.reviewCard}>
                <Text style={styles.reviewCategory}>{selectedCategory?.name_az}</Text>
                <Text style={styles.reviewTitle}>{title}</Text>
                <Text style={styles.bodyText}>{description}</Text>
                <Text style={styles.bodyText}>{selectedCity?.name_az}{districtId ? ` · ${visibleDistricts.find((item) => item.id === districtId)?.name_az ?? ''}` : ''}</Text>
                <Text style={styles.reviewPrice}>{minPrice || maxPrice ? `${minPrice || '—'}–${maxPrice || '—'} ₼` : 'Qiymət aralığı göstərilməyib'}</Text>
                <Text style={styles.bodyText}>{CONDITIONS.find((item) => item.value === condition)?.label} · {deliveryRequired ? 'Çatdırılma tələb olunur' : 'Çatdırılma vacib deyil'}</Text>
                <Text style={styles.bodyText}>{expiry} gün aktiv qalacaq</Text>
              </View>
            </>
          ) : null}
          <ErrorText>{error}</ErrorText>
          {step === 'review'
            ? <PrimaryButton title="Sorğunu yarat" onPress={() => void submit()} loading={saving} />
            : <PrimaryButton title={step === 'category' ? 'Davam et' : 'Növbəti'} onPress={nextStep} disabled={loading} />}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function CategoryMark({ index }: { index: number }) {
  const bg = [colors.mint, colors.coral, '#F2B300', colors.mint, '#69777D'][index % 5];
  const Icon = [PhoneIcon, HomeIcon, CarIcon, ServiceIcon, MoreIcon][index % 5];
  return <View style={[styles.categoryMark, { backgroundColor: bg }]}><Icon width={20} height={20} /></View>;
}

function InputField({ label, multiline = false, ...input }: { label: string; multiline?: boolean } & React.ComponentProps<typeof TextInput>) {
  return <View style={styles.field}><Text style={styles.fieldLabel}>{label}</Text><TextInput accessibilityLabel={label} placeholderTextColor={colors.body} style={[styles.input, multiline && styles.multiline]} textAlignVertical={multiline ? 'top' : 'center'} {...input} /></View>;
}

function SelectionField({ label, value, onPress }: { label: string; value: string; onPress: () => void }) {
  return <Pressable accessibilityRole="button" onPress={onPress} style={styles.field}><Text style={styles.fieldLabel}>{label}</Text><Text style={styles.selectionValue}>{value}</Text></Pressable>;
}

function OptionChip({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  return <Pressable accessibilityRole="radio" accessibilityState={{ selected }} onPress={onPress} style={[styles.option, selected && styles.optionSelected]}><Text style={[styles.optionText, selected && styles.optionTextSelected]}>{label}</Text></Pressable>;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  content: { flexGrow: 1, paddingHorizontal: 24, paddingTop: 16, paddingBottom: 24, gap: 14 },
  title: { color: colors.graphite, fontFamily: textStyles.bold, fontSize: 27, lineHeight: 34 },
  subtitle: { color: colors.body, fontFamily: textStyles.body, fontSize: 14, lineHeight: 20 },
  stepChip: { alignSelf: 'flex-start', color: '#14795B', fontFamily: textStyles.semibold, fontSize: 12, lineHeight: 18, backgroundColor: '#EAF8F3', paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999, overflow: 'hidden' },
  field: { height: 64, paddingHorizontal: 16, paddingVertical: 10, justifyContent: 'center', gap: 3, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.borderSoft, borderRadius: 14 },
  fieldLabel: { color: colors.body, fontFamily: textStyles.medium, fontSize: 12, lineHeight: 16 },
  input: { minHeight: 24, padding: 0, color: '#1F292E', fontFamily: textStyles.body, fontSize: 16, lineHeight: 21 },
  multiline: { minHeight: 78 },
  selectionValue: { color: '#1F292E', fontFamily: textStyles.body, fontSize: 16, lineHeight: 22 },
  categoryCard: { minHeight: 66, padding: 12, flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.borderSoft, borderRadius: 18 },
  categorySelected: { borderColor: colors.mint, backgroundColor: '#F4FCF9' },
  categoryMark: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  categoryName: { flex: 1, color: colors.graphite, fontFamily: textStyles.semibold, fontSize: 14, lineHeight: 19 },
  selectedMark: { color: '#14795B', fontFamily: textStyles.bold, fontSize: 17 },
  muted: { color: colors.body, fontFamily: textStyles.body, fontSize: 14 },
  emptyCard: { minHeight: 80, justifyContent: 'center', padding: 16, backgroundColor: colors.white, borderColor: colors.borderSoft, borderWidth: 1, borderRadius: 18 },
  bodyText: { color: colors.body, fontFamily: textStyles.body, fontSize: 14, lineHeight: 20 },
  row: { flexDirection: 'row', gap: 12 },
  sectionTitle: { color: colors.graphite, fontFamily: textStyles.semibold, fontSize: 15, lineHeight: 21 },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  option: { minHeight: 40, justifyContent: 'center', paddingHorizontal: 14, borderWidth: 1, borderColor: colors.borderSoft, borderRadius: 999, backgroundColor: colors.white },
  optionSelected: { backgroundColor: '#EAF8F3', borderColor: '#20A47C' },
  optionText: { color: colors.body, fontFamily: textStyles.medium, fontSize: 13 },
  optionTextSelected: { color: '#14795B', fontFamily: textStyles.semibold },
  switchRow: { minHeight: 52, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: colors.white, borderRadius: 14 },
  reviewCard: { padding: 18, gap: 12, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.borderSoft, borderRadius: 18 },
  reviewCategory: { alignSelf: 'flex-start', color: '#14795B', fontFamily: textStyles.semibold, fontSize: 12, backgroundColor: '#EAF8F3', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999, overflow: 'hidden' },
  reviewTitle: { color: colors.graphite, fontFamily: textStyles.bold, fontSize: 20, lineHeight: 26 },
  reviewPrice: { color: colors.graphite, fontFamily: textStyles.bold, fontSize: 18, lineHeight: 24 },
});
