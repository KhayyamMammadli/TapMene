import { useCallback, useEffect, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle, Path } from 'react-native-svg';
import type { AuthStackParamList, AppMode } from '../navigation/types';
import { setActiveMode, signOut } from '../auth/auth-api';
import { getSupabase } from '../lib/supabase';
import { ErrorText, PrimaryButton } from '../theme/components';
import { colors, spacing, textStyles } from '../theme/tokens';
import { listConversations, listMyOffers, listRequests, type BuyerRequest, type ConversationSummary, type SellerOffer } from '../api/tapmene-api';
import MintStatusDot from '../../assets/figma/home-status-mint.svg';
import CoralStatusDot from '../../assets/figma/home-status-coral.svg';

type Props = NativeStackScreenProps<AuthStackParamList, 'AuthComplete'>;
type MainTab = 'home' | 'requests' | 'messages' | 'profile';

export function AuthCompleteScreen({ navigation, route }: Props) {
  const mode = route.params.mode;
  const [tab, setTab] = useState<MainTab>('home');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [query, setQuery] = useState('');
  const [modeBusy, setModeBusy] = useState(false);
  const [logoutBusy, setLogoutBusy] = useState(false);
  const [error, setError] = useState('');
  const [requests, setRequests] = useState<BuyerRequest[]>([]);
  const [offers, setOffers] = useState<SellerOffer[]>([]);
  const [conversations, setConversations] = useState<ConversationSummary[]>([]);
  const [dataLoading, setDataLoading] = useState(true);

  const refreshMarketplace = useCallback(async () => {
    setDataLoading(true);
    setError('');
    try {
      if (mode === 'buyer') {
        const [mine, chats] = await Promise.all([listRequests('mine'), listConversations()]);
        setRequests(mine);
        setOffers([]);
        setConversations(chats);
      } else {
        const [matching, mine, chats] = await Promise.all([listRequests('matching'), listMyOffers(), listConversations()]);
        setRequests(matching);
        setOffers(mine);
        setConversations(chats);
      }
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Məlumatları yükləmək mümkün olmadı.');
    } finally {
      setDataLoading(false);
    }
  }, [mode]);

  useFocusEffect(useCallback(() => {
    void refreshMarketplace();
  }, [refreshMarketplace]));

  useEffect(() => {
    let active = true;
    void getSupabase().auth.getUser().then(({ data }) => {
      const metadata = data.user?.user_metadata;
      const fullName = metadata?.full_name ?? metadata?.name;
      if (!active) return;
      if (typeof fullName === 'string') setName(fullName.trim());
      setEmail(data.user?.email ?? '');
    }).catch(() => undefined);
    return () => { active = false; };
  }, []);

  async function switchMode() {
    if (modeBusy) return;
    const nextMode = mode === 'buyer' ? 'seller' : 'buyer';
    setModeBusy(true);
    setError('');
    try {
      await setActiveMode(nextMode);
      navigation.setParams({ mode: nextMode });
      setTab('home');
    } catch {
      setError('Rejimi dəyişmək mümkün olmadı. Yenidən cəhd edin.');
    } finally {
      setModeBusy(false);
    }
  }

  async function leaveAccount() {
    setLogoutBusy(true);
    setError('');
    try {
      await signOut();
      navigation.replace('Onboarding');
    } catch {
      setError('Hesabdan çıxmaq mümkün olmadı. Yenidən cəhd edin.');
    } finally {
      setLogoutBusy(false);
    }
  }

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <ScrollView
        key={tab}
        style={styles.body}
        contentContainerStyle={styles.screen}
        keyboardShouldPersistTaps="handled"
      >
        {tab === 'home' && mode === 'buyer' ? (
          <BuyerHome
            dataLoading={dataLoading}
            error={error}
            firstName={name.split(/\s+/)[0] ?? ''}
            modeBusy={modeBusy}
            onCreateRequest={() => navigation.navigate('RequestCreate', { mode: 'buyer' })}
            onModePress={() => void switchMode()}
            onOpenRequest={(requestId) => navigation.navigate('RequestDetail', { mode: 'buyer', requestId })}
            requests={requests.filter((request) => !query.trim() || request.title.toLocaleLowerCase('az').includes(query.trim().toLocaleLowerCase('az')))}
            query={query}
            setQuery={setQuery}
          />
        ) : null}
        {tab === 'home' && mode === 'seller' ? (
          <SellerHome dataLoading={dataLoading} error={error} modeBusy={modeBusy} onModePress={() => void switchMode()} onOpenRequest={(requestId) => navigation.navigate('RequestDetail', { mode: 'seller', requestId })} requests={requests} />
        ) : null}
        {tab === 'requests' ? <RequestsTab dataLoading={dataLoading} mode={mode} onOpenRequest={(requestId) => navigation.navigate('RequestDetail', { mode, requestId })} offers={offers} requests={mode === 'buyer' ? requests : []} /> : null}
        {tab === 'messages' ? <MessagesTab conversations={conversations} dataLoading={dataLoading} onOpen={(conversationId) => navigation.navigate('Conversation', { conversationId, mode })} /> : null}
        {tab === 'profile' ? (
          <ProfileTab
            email={email}
            error={error}
            mode={mode}
            modeBusy={modeBusy}
            name={name}
            onModePress={() => void switchMode()}
            onSignOut={() => void leaveAccount()}
            signOutBusy={logoutBusy}
          />
        ) : null}
      </ScrollView>
      <SafeAreaView edges={['bottom']} style={styles.navSafeArea}>
        <BottomNavigation active={tab} onChange={setTab} />
      </SafeAreaView>
    </SafeAreaView>
  );
}

function BuyerHome({
  dataLoading,
  error,
  firstName,
  modeBusy,
  onCreateRequest,
  onModePress,
  onOpenRequest,
  requests,
  query,
  setQuery,
}: {
  error: string;
  dataLoading: boolean;
  firstName: string;
  modeBusy: boolean;
  onCreateRequest: () => void;
  onModePress: () => void;
  onOpenRequest: (requestId: string) => void;
  requests: BuyerRequest[];
  query: string;
  setQuery: (value: string) => void;
}) {
  return (
    <>
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text style={styles.greeting}>{firstName ? `Salam, ${firstName} 👋` : 'Salam 👋'}</Text>
          <Text style={styles.pageTitle}>Nə axtarırsınız?</Text>
        </View>
        <ModeChip label="Alıcı rejimi" mode="buyer" busy={modeBusy} onPress={onModePress} />
      </View>

      <View style={styles.searchField}>
        <Text style={styles.searchLabel}>Axtarış</Text>
        <TextInput
          accessibilityLabel="Məhsul və ya xidmət axtarışı"
          autoCapitalize="sentences"
          onChangeText={setQuery}
          placeholder="Məhsul və ya xidmət yazın"
          placeholderTextColor={colors.graphite}
          returnKeyType="search"
          style={styles.searchInput}
          value={query}
        />
      </View>

      <View style={styles.requestBanner}>
        <Text style={styles.bannerTitle}>Axtardığınızı bir dəfə yazın</Text>
        <Text style={styles.bannerDescription}>Uyğun satıcılar sizə qiymət və məhsul təklifi göndərsin.</Text>
        <PrimaryButton title="Sorğu yarat" onPress={onCreateRequest} />
      </View>

      <Text style={styles.sectionTitle}>Aktiv sorğularım</Text>
      {dataLoading ? <Text style={styles.emptyDescription}>Sorğular yüklənir…</Text> : requests.length === 0 ? <View style={styles.emptyCard}>
        <Text style={styles.emptyTitle}>{query.trim() ? 'Axtarışa uyğun sorğu yoxdur' : 'Hələ aktiv sorğunuz yoxdur'}</Text>
        <Text style={styles.emptyDescription}>{query.trim() ? 'Başqa sözlə axtarmağı yoxlayın.' : 'Sorğu yaradın, uyğun satıcılar sizə təklif göndərsin.'}</Text>
      </View> : requests.slice(0, 5).map((request) => <RequestSummaryCard key={request.id} title={request.title} detail={`${requestStatusLabel(request.status)} · ${request.description}`} status={request.status === 'active' ? 'mint' : 'coral'} onPress={() => onOpenRequest(request.id)} />)}
      <ErrorText>{error}</ErrorText>
    </>
  );
}

function SellerHome({
  dataLoading,
  error,
  modeBusy,
  onModePress,
  onOpenRequest,
  requests,
}: {
  error: string;
  dataLoading: boolean;
  modeBusy: boolean;
  onModePress: () => void;
  onOpenRequest: (requestId: string) => void;
  requests: BuyerRequest[];
}) {
  return (
    <>
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text style={styles.pageTitle}>Uyğun sorğular</Text>
          <Text style={styles.sellerSubtitle}>Seçdiyiniz kateqoriyalara görə</Text>
        </View>
        <ModeChip label="Satıcı rejimi" mode="seller" busy={modeBusy} onPress={onModePress} />
      </View>

      <ScrollView
        horizontal
        style={styles.filterScroller}
        contentContainerStyle={styles.filters}
        showsHorizontalScrollIndicator={false}
      >
        <View style={styles.filterChip}><Text style={styles.filterText}>Hamısı</Text></View>
      </ScrollView>

      {dataLoading ? <Text style={styles.emptyDescription}>Sorğular yüklənir…</Text> : requests.length === 0 ? <View style={styles.emptyCard}>
        <Text style={styles.emptyTitle}>Hazırda uyğun sorğu yoxdur</Text>
        <Text style={styles.emptyDescription}>Yeni sorğular seçdiyiniz kateqoriyalara uyğun olduqda burada görünəcək.</Text>
      </View> : requests.map((request) => <RequestSummaryCard key={request.id} title={request.title} detail={`${formatRequestBudget(request)} · ${request.description}`} onPress={() => onOpenRequest(request.id)} />)}
      <ErrorText>{error}</ErrorText>
    </>
  );
}

function RequestsTab({ mode, dataLoading, requests, offers, onOpenRequest }: { mode: AppMode; dataLoading: boolean; requests: BuyerRequest[]; offers: SellerOffer[]; onOpenRequest: (requestId: string) => void }) {
  const title = mode === 'buyer' ? 'Sorğularım' : 'Təkliflərim';
  return (
    <>
      <Text style={styles.pageTitle}>{title}</Text>
      {dataLoading ? <Text style={styles.emptyDescription}>Məlumatlar yüklənir…</Text> : mode === 'buyer' && requests.length > 0 ? requests.map((request) => <RequestSummaryCard key={request.id} title={request.title} detail={`${requestStatusLabel(request.status)} · ${request.description}`} onPress={() => onOpenRequest(request.id)} />) : mode === 'seller' && offers.length > 0 ? offers.map((offer) => <Pressable key={offer.id} accessibilityRole="button" onPress={() => onOpenRequest(offer.request_id)} style={styles.requestCard}><Text style={styles.requestTitle}>{formatMoney(offer.price)} ₼ · {offerStatusLabel(offer.status)}</Text><Text style={styles.requestDetail}>Sorğuya bax</Text></Pressable>) : <View style={styles.emptyCard}>
        <Text style={styles.emptyTitle}>{mode === 'buyer' ? 'Sorğu tarixçəniz boşdur' : 'Hələ təklif göndərməmisiniz'}</Text>
        <Text style={styles.emptyDescription}>
          {mode === 'buyer'
            ? 'Yaratdığınız sorğular və onların vəziyyəti burada görünəcək.'
            : 'Göndərdiyiniz təkliflərin vəziyyəti burada görünəcək.'}
        </Text>
      </View>}
    </>
  );
}

function MessagesTab({ conversations, dataLoading, onOpen }: { conversations: ConversationSummary[]; dataLoading: boolean; onOpen: (conversationId: string) => void }) {
  return (
    <>
      <Text style={styles.pageTitle}>Mesajlar</Text>
      <View style={styles.messageSearch}>
        <Text style={styles.messageSearchGlyph}>⌕</Text>
        <TextInput
          accessibilityLabel="Söhbətlərdə axtar"
          placeholder="Söhbətlərdə axtar"
          placeholderTextColor={colors.muted}
          style={styles.messageSearchInput}
        />
      </View>
      {dataLoading ? <Text style={styles.emptyDescription}>Söhbətlər yüklənir…</Text> : conversations.length ? conversations.map((conversation) => <Pressable key={conversation.id} accessibilityRole="button" onPress={() => onOpen(conversation.id)} style={styles.requestCard}>
        <View style={styles.requestTitleRow}><View style={styles.profileAvatar}><Text style={styles.profileInitials}>{conversation.partner_name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toLocaleUpperCase('az')).join('') || '•'}</Text></View><View style={styles.menuText}><Text style={styles.requestTitle} numberOfLines={1}>{conversation.partner_name}</Text><Text style={styles.requestDetail} numberOfLines={2}>{conversation.request_title} · {formatMoney(conversation.offer_price)} ₼</Text></View></View>
      </Pressable>) : <View style={styles.emptyCard}>
        <Text style={styles.emptyTitle}>Hələ söhbət yoxdur</Text>
        <Text style={styles.emptyDescription}>Qəbul edilmiş təklifdən sonra söhbətiniz burada görünəcək.</Text>
      </View>}
    </>
  );
}

function ProfileTab({
  email,
  error,
  mode,
  modeBusy,
  name,
  onModePress,
  onSignOut,
  signOutBusy,
}: {
  email: string;
  error: string;
  mode: AppMode;
  modeBusy: boolean;
  name: string;
  onModePress: () => void;
  onSignOut: () => void;
  signOutBusy: boolean;
}) {
  const initials = name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toLocaleUpperCase('az')).join('') || '•';
  return (
    <>
      <View style={styles.profileHeader}>
        <View style={styles.profileAvatar}><Text style={styles.profileInitials}>{initials}</Text></View>
        <View style={styles.profileDetails}>
          <Text style={styles.profileName}>{name || 'Ad əlavə edilməyib'}</Text>
          <Text style={styles.profileEmail}>{email}</Text>
          <ModeChip
            label={mode === 'buyer' ? 'Alıcı rejimi' : 'Satıcı rejimi'}
            mode={mode}
            busy={modeBusy}
            onPress={onModePress}
          />
        </View>
      </View>
      <View style={styles.profileMenuRow}>
        <View style={styles.menuIcon} />
        <View style={styles.menuText}>
          <Text style={styles.menuTitle}>Şəxsi məlumatlar</Text>
          <Text style={styles.menuSubtitle}>Ad və e-poçt ünvanı</Text>
        </View>
      </View>
      <View style={styles.profileMenuRow}>
        <View style={styles.menuIcon} />
        <View style={styles.menuText}>
          <Text style={styles.menuTitle}>Məxfilik və təhlükəsizlik</Text>
          <Text style={styles.menuSubtitle}>Sessiya bu cihazda qorunur</Text>
        </View>
      </View>
      <ErrorText>{error}</ErrorText>
      <PrimaryButton title="Hesabdan çıx" onPress={onSignOut} loading={signOutBusy} />
    </>
  );
}

function ModeChip({
  label,
  mode,
  busy,
  onPress,
}: {
  label: string;
  mode: AppMode;
  busy: boolean;
  onPress: () => void;
}) {
  const isBuyer = mode === 'buyer';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${isBuyer ? 'Satıcı' : 'Alıcı'} rejiminə keç`}
      accessibilityState={{ busy, disabled: busy }}
      disabled={busy}
      onPress={onPress}
      style={[styles.modeChip, isBuyer ? styles.buyerChip : styles.sellerChip]}
    >
      <Text style={[styles.modeText, isBuyer ? styles.buyerText : styles.sellerText]}>{label}</Text>
    </Pressable>
  );
}

export function RequestSummaryCard({
  title,
  detail,
  status = 'mint',
  onPress,
}: {
  title: string;
  detail: string;
  status?: 'mint' | 'coral';
  onPress: () => void;
}) {
  const Dot = status === 'mint' ? MintStatusDot : CoralStatusDot;
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={styles.requestCard}>
      <View style={styles.requestTitleRow}>
        <Dot width={10} height={10} />
        <Text style={styles.requestTitle} numberOfLines={2}>{title}</Text>
      </View>
      <Text style={styles.requestDetail} numberOfLines={2}>{detail}</Text>
    </Pressable>
  );
}

function BottomNavigation({ active, onChange }: { active: MainTab; onChange: (tab: MainTab) => void }) {
  const items: { key: MainTab; label: string }[] = [
    { key: 'home', label: 'Ana' },
    { key: 'requests', label: 'Sorğular' },
    { key: 'messages', label: 'Mesajlar' },
    { key: 'profile', label: 'Profil' },
  ];
  return (
    <View style={styles.bottomNav}>
      {items.map((item) => {
        const selected = active === item.key;
        return (
          <Pressable
            key={item.key}
            accessibilityRole="tab"
            accessibilityLabel={item.label}
            accessibilityState={{ selected }}
            onPress={() => onChange(item.key)}
            style={styles.navItem}
          >
            <TabIcon tab={item.key} active={selected} />
            <Text style={[styles.navLabel, selected ? styles.navSelected : styles.navUnselected]}>{item.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function TabIcon({ tab, active }: { tab: MainTab; active: boolean }) {
  const color = active ? '#14795B' : colors.muted;
  const common = { fill: 'none' as const, stroke: color, strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  return (
    <Svg width={22} height={22} viewBox="0 0 24 24" accessibilityElementsHidden>
      {tab === 'home' ? <Path {...common} d="m3.5 10 8.5-7 8.5 7v10a1 1 0 0 1-1 1h-5v-7h-5v7h-5a1 1 0 0 1-1-1z" /> : null}
      {tab === 'requests' ? <><Circle {...common} cx="10.8" cy="10.8" r="6.8" /><Path {...common} d="m16 16 4.5 4.5" /></> : null}
      {tab === 'messages' ? <Path {...common} d="M4 5.5h16v12H9l-5 3v-15Z" /> : null}
      {tab === 'profile' ? <><Circle {...common} cx="12" cy="8" r="3.3" /><Path {...common} d="M5.5 20c.6-3.5 2.8-5.3 6.5-5.3s5.9 1.8 6.5 5.3" /></> : null}
    </Svg>
  );
}

function requestStatusLabel(status: BuyerRequest['status']) {
  return ({ draft: 'Qaralama', moderation: 'Yoxlanılır', active: 'Aktiv', paused: 'Dayandırılıb', closed: 'Bağlanıb', expired: 'Vaxtı bitib', rejected: 'Rədd edilib' })[status];
}

function offerStatusLabel(status: SellerOffer['status']) {
  return ({ pending: 'Cavab gözləyir', accepted: 'Qəbul edildi', rejected: 'Rədd edildi', withdrawn: 'Geri çəkildi', expired: 'Vaxtı bitib' })[status];
}

function formatMoney(value: number) {
  return new Intl.NumberFormat('az-AZ', { maximumFractionDigits: 2 }).format(value);
}

function formatRequestBudget(request: BuyerRequest) {
  if (request.min_price === null && request.max_price === null) return 'Qiymət razılaşma ilə';
  return `${request.min_price === null ? '—' : formatMoney(request.min_price)}–${request.max_price === null ? '—' : formatMoney(request.max_price)} ₼`;
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  body: { flex: 1 },
  screen: { flexGrow: 1, paddingHorizontal: 24, paddingTop: 28, paddingBottom: 24, gap: spacing.medium },
  header: { minHeight: 55, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 },
  headerText: { flex: 1, gap: 2 },
  greeting: { color: colors.body, fontFamily: textStyles.medium, fontSize: 14, lineHeight: 19 },
  pageTitle: { color: colors.graphite, fontFamily: textStyles.bold, fontSize: 25, lineHeight: 31 },
  sellerSubtitle: { color: colors.body, fontFamily: textStyles.body, fontSize: 13, lineHeight: 18 },
  modeChip: { minHeight: 34, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
  buyerChip: { backgroundColor: '#EAF8F3' },
  sellerChip: { backgroundColor: '#FFF0EF' },
  modeText: { fontFamily: textStyles.semibold, fontSize: 12, lineHeight: 16 },
  buyerText: { color: '#14795B' },
  sellerText: { color: '#B94747' },
  searchField: {
    height: 64,
    paddingHorizontal: 16,
    paddingVertical: 10,
    justifyContent: 'center',
    gap: 2,
    backgroundColor: colors.white,
    borderColor: colors.borderSoft,
    borderWidth: 1,
    borderRadius: 14,
  },
  searchLabel: { color: colors.body, fontFamily: textStyles.medium, fontSize: 12, lineHeight: 16 },
  searchInput: { height: 24, padding: 0, color: '#1F292E', fontFamily: textStyles.body, fontSize: 16, lineHeight: 21 },
  requestBanner: { minHeight: 178, padding: 20, gap: 10, backgroundColor: '#DDF8EE', borderRadius: 22 },
  bannerTitle: { color: '#145E48', fontFamily: textStyles.bold, fontSize: 18, lineHeight: 23 },
  bannerDescription: { color: '#28715D', fontFamily: textStyles.body, fontSize: 13, lineHeight: 17 },
  sectionTitle: { color: colors.graphite, fontFamily: textStyles.semibold, fontSize: 19, lineHeight: 25, marginTop: 2 },
  emptyCard: {
    minHeight: 120,
    padding: 16,
    justifyContent: 'center',
    gap: 8,
    backgroundColor: colors.white,
    borderColor: colors.borderSoft,
    borderWidth: 1,
    borderRadius: 18,
  },
  emptyTitle: { color: colors.graphite, fontFamily: textStyles.semibold, fontSize: 16, lineHeight: 22 },
  emptyDescription: { color: colors.body, fontFamily: textStyles.body, fontSize: 13, lineHeight: 19 },
  filterScroller: { height: 32, flexGrow: 0, flexShrink: 0 },
  filters: { gap: 8, alignItems: 'center' },
  filterChip: { height: 32, alignSelf: 'center', paddingHorizontal: 12, borderRadius: 999, backgroundColor: '#EAF8F3', justifyContent: 'center' },
  filterText: { color: '#14795B', fontFamily: textStyles.semibold, fontSize: 12, lineHeight: 16 },
  requestCard: {
    height: 120,
    padding: 16,
    gap: 8,
    backgroundColor: colors.white,
    borderColor: colors.borderSoft,
    borderWidth: 1,
    borderRadius: 18,
  },
  requestTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  requestTitle: { flex: 1, color: colors.graphite, fontFamily: textStyles.semibold, fontSize: 16, lineHeight: 21 },
  requestDetail: { color: colors.body, fontFamily: textStyles.body, fontSize: 13, lineHeight: 18 },
  navSafeArea: { backgroundColor: colors.background },
  bottomNav: {
    height: 64,
    marginHorizontal: 24,
    marginBottom: 8,
    paddingHorizontal: 8,
    paddingTop: 8,
    paddingBottom: 6,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.borderSoft,
  },
  navItem: { flex: 1, minHeight: 44, alignItems: 'center', justifyContent: 'center', gap: 2 },
  navLabel: { fontFamily: textStyles.medium, fontSize: 10, lineHeight: 13 },
  navSelected: { color: '#14795B' },
  navUnselected: { color: colors.muted },
  messageSearch: {
    minHeight: 44,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.borderSoft,
    borderRadius: 18,
  },
  messageSearchGlyph: { color: colors.muted, fontFamily: textStyles.body, fontSize: 18, marginRight: 8 },
  messageSearchInput: { flex: 1, padding: 0, color: colors.graphite, fontFamily: textStyles.body, fontSize: 14, lineHeight: 20 },
  profileHeader: { minHeight: 86, flexDirection: 'row', alignItems: 'flex-start', gap: 14 },
  profileAvatar: { width: 72, height: 72, borderRadius: 36, backgroundColor: colors.mint, alignItems: 'center', justifyContent: 'center' },
  profileInitials: { color: colors.white, fontFamily: textStyles.bold, fontSize: 18, lineHeight: 24 },
  profileDetails: { flex: 1, gap: 5, alignItems: 'flex-start' },
  profileName: { color: colors.graphite, fontFamily: textStyles.bold, fontSize: 20, lineHeight: 25 },
  profileEmail: { color: colors.body, fontFamily: textStyles.body, fontSize: 12, lineHeight: 17 },
  profileMenuRow: { minHeight: 64, paddingVertical: 12, flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: colors.white },
  menuIcon: { width: 40, height: 40, borderRadius: 12, backgroundColor: '#EAF8F3' },
  menuText: { flex: 1, gap: 3 },
  menuTitle: { color: colors.graphite, fontFamily: textStyles.semibold, fontSize: 15, lineHeight: 20 },
  menuSubtitle: { color: colors.body, fontFamily: textStyles.body, fontSize: 11, lineHeight: 15 },
});
