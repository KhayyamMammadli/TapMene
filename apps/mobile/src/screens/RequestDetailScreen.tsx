import { useCallback, useEffect, useState } from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { AuthStackParamList } from '../navigation/types';
import { acceptOffer, changeOfferStatus, changeRequestStatus, getRequest, listOffersForRequest, type BuyerRequest, type SellerOffer } from '../api/tapmene-api';
import { BackButton, ErrorText, PrimaryButton } from '../theme/components';
import { colors, spacing, textStyles } from '../theme/tokens';

type Props = NativeStackScreenProps<AuthStackParamList, 'RequestDetail'>;

export function RequestDetailScreen({ navigation, route }: Props) {
  const { mode, requestId } = route.params;
  const [request, setRequest] = useState<BuyerRequest | null>(null);
  const [offers, setOffers] = useState<SellerOffer[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const refresh = useCallback(async () => {
    try {
      const detail = await getRequest(requestId);
      setRequest(detail);
      const currentOffers = await listOffersForRequest(requestId);
      setOffers(currentOffers);
      setError('');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Sorğunu yükləmək mümkün olmadı.');
    } finally {
      setLoading(false);
    }
  }, [requestId]);

  useEffect(() => {
    const timer = setTimeout(() => { void refresh(); }, 0);
    return () => clearTimeout(timer);
  }, [refresh]);

  async function handleOffer(action: 'accept' | 'reject', offerId: string) {
    setBusyId(offerId);
    setError('');
    setSuccess('');
    try {
      if (action === 'accept') {
        const conversation = await acceptOffer(offerId);
        setSuccess('Təklif qəbul edildi. Təhlükəsiz söhbət yaradıldı.');
        setOffers((current) => current.map((offer) => offer.id === offerId ? { ...offer, status: 'accepted' } : offer));
        navigation.navigate('Conversation', { conversationId: conversation.id, mode: 'buyer' });
      } else {
        await changeOfferStatus(offerId, 'reject');
        setOffers((current) => current.map((offer) => offer.id === offerId ? { ...offer, status: 'rejected' } : offer));
      }
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Təklifi dəyişmək mümkün olmadı.');
    } finally {
      setBusyId('');
    }
  }

  async function closeRequest() {
    setBusyId('request');
    try {
      const updated = await changeRequestStatus(requestId, 'close');
      setRequest(updated);
      setSuccess('Sorğu bağlandı.');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Sorğunu bağlamaq mümkün olmadı.');
    } finally {
      setBusyId('');
    }
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <BackButton onPress={() => navigation.goBack()} />
        <Text style={styles.title}>Sorğu detalı</Text>
        {loading ? <Text style={styles.bodyText}>Sorğu yüklənir…</Text> : null}
        {request ? <>
          <Text style={[styles.status, request.status === 'active' ? styles.activeStatus : styles.inactiveStatus]}>{statusLabel(request.status)}{request.status === 'active' ? ` · ${new Date(request.expires_at).toLocaleDateString('az-AZ')} tarixinədək` : ''}</Text>
          <View style={styles.requestCard}>
            <Text style={styles.requestTitle}>{request.title}</Text>
            <Text style={styles.bodyText}>{request.description}</Text>
            <View style={styles.pills}>
              <Text style={styles.pill}>{formatPriceRange(request)}</Text>
              <Text style={styles.pill}>{conditionLabel(request.condition)}</Text>
            </View>
          </View>
          {mode === 'seller' && request.buyer_id ? (
            <PrimaryButton title="Təklif göndər" onPress={() => navigation.navigate('OfferCreate', { requestId })} disabled={request.status !== 'active'} />
          ) : null}
          <Text style={styles.sectionTitle}>{mode === 'buyer' ? 'Gələn təkliflər' : 'Mənim təklifim'}</Text>
          {offers.length === 0 ? <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>{mode === 'buyer' ? 'Hələ təklif yoxdur' : 'Bu sorğuya təklif göndərməmisiniz'}</Text>
            <Text style={styles.bodyText}>{mode === 'buyer' ? 'Uyğun satıcılar təklif göndərəndə burada görünəcək.' : 'Təklif göndərdikdən sonra vəziyyətini burada görəcəksiniz.'}</Text>
          </View> : null}
          {offers.map((offer) => <OfferCard
            key={offer.id}
            mode={mode}
            offer={offer}
            busy={busyId === offer.id}
            acceptedExists={offers.some((item) => item.status === 'accepted')}
            onAccept={() => void handleOffer('accept', offer.id)}
            onReject={() => void handleOffer('reject', offer.id)}
          />)}
          {mode === 'buyer' && ['active', 'paused'].includes(request.status) ? <Pressable accessibilityRole="button" onPress={() => void closeRequest()} disabled={busyId === 'request'} style={styles.closeButton}><Text style={styles.closeText}>Sorğunu bağla</Text></Pressable> : null}
        </> : null}
        {success ? <Text style={styles.success}>{success}</Text> : null}
        <ErrorText>{error}</ErrorText>
      </ScrollView>
    </SafeAreaView>
  );
}

function OfferCard({ mode, offer, busy, acceptedExists, onAccept, onReject }: {
  mode: 'buyer' | 'seller'; offer: SellerOffer; busy: boolean; acceptedExists: boolean; onAccept: () => void; onReject: () => void;
}) {
  return <View style={styles.offerCard}>
    <View style={styles.offerHeader}>
      <View style={[styles.avatar, { backgroundColor: offer.status === 'accepted' ? colors.mint : colors.coral }]}><Text style={styles.avatarText}>•</Text></View>
      <View style={styles.offerSeller}><Text style={styles.offerName}>{mode === 'buyer' ? 'Satıcı təklifi' : 'Mənim təklifim'}</Text><Text style={styles.offerStatus}>{offerStatus(offer.status)}</Text></View>
    </View>
    <Text style={styles.offerPrice}>{formatMoney(offer.price)} ₼</Text>
    <Text style={styles.bodyText}>{offer.explanation}</Text>
    <Text style={styles.offerMeta}>{offer.delivery_available ? `Çatdırılma var${offer.delivery_fee === null ? '' : ` · ${formatMoney(offer.delivery_fee)} ₼`}` : 'Çatdırılma yoxdur'}</Text>
    {mode === 'buyer' && offer.status === 'pending' ? <View style={styles.actions}>
      <Pressable accessibilityRole="button" disabled={busy || acceptedExists} onPress={onAccept} style={[styles.acceptButton, (busy || acceptedExists) && styles.dim]}><Text style={styles.acceptText}>Qəbul et</Text></Pressable>
      <Pressable accessibilityRole="button" disabled={busy} onPress={onReject} style={[styles.rejectButton, busy && styles.dim]}><Text style={styles.rejectText}>Rədd et</Text></Pressable>
    </View> : null}
  </View>;
}

function formatMoney(value: number) { return new Intl.NumberFormat('az-AZ', { maximumFractionDigits: 2 }).format(value); }
function formatPriceRange(request: BuyerRequest) {
  if (request.min_price === null && request.max_price === null) return 'Qiymət razılaşma ilə';
  return `${request.min_price === null ? '—' : formatMoney(request.min_price)}–${request.max_price === null ? '—' : formatMoney(request.max_price)} ₼`;
}
function conditionLabel(condition: BuyerRequest['condition']) {
  return ({ any: 'Fərqi yoxdur', new: 'Yeni', used: 'İşlənmiş', service: 'Xidmət' })[condition];
}
function statusLabel(status: BuyerRequest['status']) {
  return ({ draft: 'Qaralama', moderation: 'Yoxlanılır', active: 'Aktiv', paused: 'Dayandırılıb', closed: 'Bağlanıb', expired: 'Vaxtı bitib', rejected: 'Rədd edilib' })[status];
}
function offerStatus(status: SellerOffer['status']) {
  return ({ pending: 'Cavab gözləyir', accepted: 'Qəbul edildi', rejected: 'Rədd edildi', withdrawn: 'Geri çəkildi', expired: 'Vaxtı bitib' })[status];
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { flexGrow: 1, paddingHorizontal: 24, paddingTop: 16, paddingBottom: 24, gap: spacing.medium },
  title: { color: colors.graphite, fontFamily: textStyles.bold, fontSize: 27, lineHeight: 34 },
  status: { alignSelf: 'flex-start', paddingHorizontal: 11, paddingVertical: 7, borderRadius: 999, overflow: 'hidden', fontFamily: textStyles.semibold, fontSize: 12 },
  activeStatus: { color: '#14795B', backgroundColor: '#EAF8F3' },
  inactiveStatus: { color: colors.body, backgroundColor: '#ECEFEE' },
  requestCard: { padding: 18, gap: 9, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.borderSoft, borderRadius: 18 },
  requestTitle: { color: colors.graphite, fontFamily: textStyles.bold, fontSize: 20, lineHeight: 26 },
  bodyText: { color: colors.body, fontFamily: textStyles.body, fontSize: 14, lineHeight: 20 },
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  pill: { color: '#14795B', backgroundColor: '#EAF8F3', paddingHorizontal: 11, paddingVertical: 7, overflow: 'hidden', borderRadius: 999, fontFamily: textStyles.semibold, fontSize: 12 },
  sectionTitle: { color: colors.graphite, fontFamily: textStyles.semibold, fontSize: 19, lineHeight: 25 },
  emptyCard: { minHeight: 118, padding: 16, justifyContent: 'center', gap: 8, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.borderSoft, borderRadius: 18 },
  emptyTitle: { color: colors.graphite, fontFamily: textStyles.semibold, fontSize: 16, lineHeight: 22 },
  offerCard: { padding: 16, gap: 8, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.borderSoft, borderRadius: 18 },
  offerHeader: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  avatar: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: colors.white, fontFamily: textStyles.bold, fontSize: 18 },
  offerSeller: { flex: 1, gap: 2 },
  offerName: { color: colors.graphite, fontFamily: textStyles.semibold, fontSize: 15 },
  offerStatus: { color: colors.body, fontFamily: textStyles.medium, fontSize: 11 },
  offerPrice: { color: colors.graphite, fontFamily: textStyles.bold, fontSize: 22, lineHeight: 28 },
  offerMeta: { color: colors.body, fontFamily: textStyles.body, fontSize: 13 },
  actions: { flexDirection: 'row', gap: 8, marginTop: 4 },
  acceptButton: { flex: 1, minHeight: 44, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.mint, borderRadius: 14 },
  acceptText: { color: colors.white, fontFamily: textStyles.semibold, fontSize: 14 },
  rejectButton: { flex: 1, minHeight: 44, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.white, borderWidth: 1, borderColor: colors.coral, borderRadius: 14 },
  rejectText: { color: '#B94747', fontFamily: textStyles.semibold, fontSize: 14 },
  dim: { opacity: 0.55 },
  closeButton: { minHeight: 48, justifyContent: 'center', alignItems: 'center' },
  closeText: { color: '#B94747', fontFamily: textStyles.semibold, fontSize: 15 },
  success: { color: '#14795B', fontFamily: textStyles.medium, fontSize: 14 },
});
