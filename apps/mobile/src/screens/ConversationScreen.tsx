import { useCallback, useEffect, useRef, useState, type ElementRef } from 'react';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useFocusEffect } from '@react-navigation/native';
import { ActivityIndicator, Image, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Crypto from 'expo-crypto';
import * as ImagePicker from 'expo-image-picker';
import CameraIcon from '../../assets/figma/chat-camera.svg';
import GalleryIcon from '../../assets/figma/chat-attachment-gallery.svg';
import EmojiIcon from '../../assets/figma/chat-emoji.svg';
import type { AuthStackParamList } from '../navigation/types';
import { acknowledgeMessages, listConversations, listMessages, recordImageMessage, sendMessage, type ChatMessage, type ConversationSummary } from '../api/tapmene-api';
import { getSupabase } from '../lib/supabase';
import { BackButton, ErrorText } from '../theme/components';
import { colors, textStyles } from '../theme/tokens';

type Props = NativeStackScreenProps<AuthStackParamList, 'Conversation'>;

export function ConversationScreen({ navigation, route }: Props) {
  const { conversationId, mode } = route.params;
  const [conversation, setConversation] = useState<ConversationSummary | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const scrollRef = useRef<ElementRef<typeof ScrollView>>(null);
  const [sessionUserId, setSessionUserId] = useState('');
  const [attachmentMenu, setAttachmentMenu] = useState(false);
  const [selectedImage, setSelectedImage] = useState<ImagePicker.ImagePickerAsset | null>(null);
  const [selectedImageId, setSelectedImageId] = useState('');
  const [caption, setCaption] = useState('');
  const [imageUrls, setImageUrls] = useState<Record<string, string>>({});
  const inputRef = useRef<ElementRef<typeof TextInput>>(null);

  const refresh = useCallback(async () => {
    try {
      const [summaryList, newestFirst, session] = await Promise.all([
        listConversations(), listMessages(conversationId), getSupabase().auth.getSession(),
      ]);
      setConversation(summaryList.find((item) => item.id === conversationId) ?? null);
      setMessages(newestFirst.reverse());
      setSessionUserId(session.data.session?.user.id ?? '');
      setError('');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Söhbəti yükləmək mümkün olmadı.');
    } finally {
      setLoading(false);
    }
  }, [conversationId]);

  useFocusEffect(useCallback(() => {
    void refresh();
  }, [refresh]));

  useEffect(() => {
    const client = getSupabase();
    const channel = client.channel(`conversation:${conversationId}`)
      .on('postgres_changes', {
        event: '*', schema: 'public', table: 'conversation_messages', filter: `conversation_id=eq.${conversationId}`,
      }, (payload: { new: unknown }) => {
        const row = payload.new as ChatMessage;
        if (!row.id) return;
        setMessages((current) => {
          const index = current.findIndex((item) => item.id === row.id);
          if (index >= 0) return current.map((item) => item.id === row.id ? row : item);
          return [...current, row].sort((a, b) => a.created_at.localeCompare(b.created_at));
        });
      })
      .subscribe();
    return () => { void client.removeChannel(channel); };
  }, [conversationId]);

  useEffect(() => {
    const incoming = messages.filter((message) => message.sender_id !== sessionUserId && !message.read_at);
    const latest = incoming[incoming.length - 1];
    if (!latest) return;
    void acknowledgeMessages(conversationId, latest.id, 'read').then((updated) => {
      if (updated.length) {
        setMessages((current) => current.map((message) => updated.find((item) => item.id === message.id) ?? message));
      }
    }).catch(() => undefined);
  }, [conversationId, messages, sessionUserId]);

  useEffect(() => {
    if (messages.length) scrollRef.current?.scrollToEnd({ animated: true });
  }, [messages.length]);

  useEffect(() => {
    let active = true;
    const paths = [...new Set(messages.flatMap((message) => message.attachment_path ? [message.attachment_path] : []))];
    void Promise.all(paths.map(async (path) => {
      const { data, error: signedUrlError } = await getSupabase().storage.from('conversation-media').createSignedUrl(path, 3600);
      if (signedUrlError) return null;
      return [path, data.signedUrl] as const;
    })).then((items) => {
      if (active) setImageUrls(Object.fromEntries(items.filter((item): item is readonly [string, string] => item !== null)));
    }).catch(() => undefined);
    return () => { active = false; };
  }, [messages]);

  async function submit() {
    const body = draft.trim();
    if (!body || sending) return;
    setSending(true);
    setError('');
    try {
      const sent = await sendMessage(conversationId, Crypto.randomUUID(), body);
      setMessages((current) => current.some((item) => item.id === sent.id) ? current : [...current, sent]);
      setDraft('');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Mesaj göndərilmədi. Yenidən cəhd edin.');
    } finally {
      setSending(false);
    }
  }

  async function chooseImage(source: 'camera' | 'library') {
    setAttachmentMenu(false);
    let result: ImagePicker.ImagePickerResult;
    if (source === 'camera') {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) { setError('Şəkil çəkmək üçün kamera icazəsi verin.'); return; }
      result = await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 0.9 });
    } else {
      result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.9 });
    }
    if (result.canceled || !result.assets[0]) return;
    const asset = result.assets[0];
    const mime = asset.mimeType ?? '';
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(mime)) { setError('Yalnız JPG, PNG və WebP şəkilləri paylaşmaq olar.'); return; }
    if (asset.fileSize !== undefined && asset.fileSize > 10 * 1024 * 1024) { setError('Şəklin ölçüsü 10 MB-dan çox ola bilməz.'); return; }
    setError('');
    setSelectedImage(asset);
    setSelectedImageId(Crypto.randomUUID());
  }

  async function submitImage() {
    if (!selectedImage || sending) return;
    setSending(true);
    setError('');
    const clientMessageId = selectedImageId || Crypto.randomUUID();
    const extension = selectedImage.mimeType === 'image/png' ? 'png' : selectedImage.mimeType === 'image/webp' ? 'webp' : 'jpg';
    const path = `${conversationId}/${sessionUserId}/${clientMessageId}.${extension}`;
    try {
      const response = await fetch(selectedImage.uri);
      const blob = await response.blob();
      const { error: uploadError } = await getSupabase().storage.from('conversation-media').upload(path, blob, {
        contentType: selectedImage.mimeType ?? 'image/jpeg', upsert: false,
      });
      if (uploadError) {
        const { error: existingObjectError } = await getSupabase().storage.from('conversation-media').createSignedUrl(path, 60);
        if (existingObjectError) throw uploadError;
      }
      const sent = await recordImageMessage(conversationId, clientMessageId, path, caption.trim() || null);
      setMessages((current) => current.some((item) => item.id === sent.id) ? current : [...current, sent]);
      setSelectedImage(null);
      setSelectedImageId('');
      setCaption('');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Şəkil göndərilmədi. Yenidən cəhd edin.');
    } finally {
      setSending(false);
    }
  }

  const isBuyer = mode === 'buyer';
  const partnerRole = isBuyer ? 'Satıcı' : 'Alıcı';
  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.header}>
          <BackButton onPress={() => navigation.goBack()} />
          <View style={styles.avatar}><Text style={styles.avatarText}>{conversation?.partner_name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toLocaleUpperCase('az')).join('') || '•'}</Text></View>
          <View style={styles.headerText}>
            <Text style={styles.partnerName} numberOfLines={1}>{conversation?.partner_name ?? 'Söhbət'}</Text>
            <Text style={styles.partnerRole}>{partnerRole}</Text>
          </View>
        </View>
        {conversation ? <Text style={styles.requestChip} numberOfLines={1}>{conversation.request_title} · {formatMoney(conversation.offer_price)} ₼</Text> : null}
        {loading ? <Text style={styles.stateText}>Mesajlar yüklənir…</Text> : null}
        {!loading && !conversation ? <View style={styles.emptyCard}><Text style={styles.emptyTitle}>Söhbət tapılmadı</Text><Text style={styles.stateText}>Söhbət yalnız qəbul edilmiş təklifin iştirakçılarına açıqdır.</Text></View> : null}
        {conversation ? <ScrollView ref={scrollRef} contentContainerStyle={styles.messageList} keyboardShouldPersistTaps="handled">
          {messages.length === 0 && !loading ? <View style={styles.emptyCard}><Text style={styles.emptyTitle}>Söhbətə başlayın</Text><Text style={styles.stateText}>Qəbul edilmiş təkliflə bağlı detalları burada danışa bilərsiniz.</Text></View> : null}
          {messages.map((message) => <MessageBubble key={message.id} message={message} outgoing={message.sender_id === sessionUserId} imageUrl={message.attachment_path ? imageUrls[message.attachment_path] : undefined} />)}
        </ScrollView> : null}
        <ErrorText>{error}</ErrorText>
        {conversation ? <View style={styles.composer}>
          <Pressable accessibilityRole="button" accessibilityLabel="Şəkil əlavə et" onPress={() => setAttachmentMenu(true)} style={styles.attachButton}><Text style={styles.attachText}>＋</Text></Pressable>
          <TextInput ref={inputRef} accessibilityLabel="Mesaj yazın" value={draft} onChangeText={setDraft} placeholder="Mesaj yazın…" placeholderTextColor={colors.muted} multiline maxLength={4000} style={styles.input} />
          <Pressable accessibilityRole="button" accessibilityLabel="Emoji klaviaturasını aç" onPress={() => inputRef.current?.focus()} style={styles.emojiButton}><EmojiIcon width={20} height={20} /></Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="Mesajı göndər" accessibilityState={{ disabled: sending || !draft.trim(), busy: sending }} disabled={sending || !draft.trim()} onPress={() => void submit()} style={[styles.sendButton, (sending || !draft.trim()) && styles.disabled]}>
            <Text style={styles.sendText}>{sending ? '…' : 'Göndər'}</Text>
          </Pressable>
        </View> : null}
      </KeyboardAvoidingView>
      <Modal visible={attachmentMenu} transparent animationType="slide" onRequestClose={() => setAttachmentMenu(false)}>
        <Pressable style={styles.modalBackdrop} onPress={() => setAttachmentMenu(false)}>
          <View style={styles.attachmentSheet}>
            <Text style={styles.sheetTitle}>Şəkil əlavə et</Text>
            <View style={styles.sheetActions}>
              <Pressable style={styles.sheetAction} onPress={() => void chooseImage('camera')}><CameraIcon width={28} height={23} /><Text style={styles.sheetActionText}>Kamera</Text></Pressable>
              <Pressable style={styles.sheetAction} onPress={() => void chooseImage('library')}><GalleryIcon width={26} height={26} /><Text style={styles.sheetActionText}>Qalereya</Text></Pressable>
            </View>
            <Text style={styles.privacyNote}>Yalnız seçdiyiniz şəkil paylaşılır.</Text>
          </View>
        </Pressable>
      </Modal>
      <Modal visible={!!selectedImage} transparent animationType="fade" onRequestClose={() => setSelectedImage(null)}>
        <View style={styles.previewBackdrop}>
          <View style={styles.previewCard}>
            {selectedImage ? <Image source={{ uri: selectedImage.uri }} style={styles.previewImage} resizeMode="contain" /> : null}
            <TextInput value={caption} onChangeText={setCaption} placeholder="Şəkil haqqında qeyd (istəyə görə)" placeholderTextColor={colors.muted} maxLength={500} style={styles.captionInput} />
            <View style={styles.previewActions}>
              <Pressable onPress={() => { setSelectedImage(null); setSelectedImageId(''); setCaption(''); }} style={styles.cancelButton}><Text style={styles.cancelText}>Ləğv et</Text></Pressable>
              <Pressable disabled={sending} onPress={() => void submitImage()} style={[styles.sendButton, sending && styles.disabled]}>{sending ? <ActivityIndicator color="#14795B" /> : <Text style={styles.sendText}>Göndər</Text>}</Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

function MessageBubble({ message, outgoing, imageUrl }: { message: ChatMessage; outgoing: boolean; imageUrl?: string }) {
  const status = message.read_at ? 'Oxundu' : message.delivered_at ? 'Çatdı' : 'Göndərildi';
  const time = new Date(message.created_at).toLocaleTimeString('az-AZ', { hour: '2-digit', minute: '2-digit' });
  return <View style={[styles.bubble, outgoing ? styles.sentBubble : styles.receivedBubble]}>
    {message.message_type === 'image' ? (imageUrl ? <Image source={{ uri: imageUrl }} style={styles.messageImage} resizeMode="cover" /> : <View style={styles.imageLoading}><ActivityIndicator color="#14795B" /></View>) : null}
    {message.body ? <Text style={styles.messageText}>{message.body}</Text> : null}
    <View style={styles.messageMeta}><Text style={styles.time}>{time}</Text>{outgoing ? <Text style={styles.receipt}>{status}</Text> : null}</View>
  </View>;
}

function formatMoney(value: number) { return new Intl.NumberFormat('az-AZ', { maximumFractionDigits: 2 }).format(value); }

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  header: { minHeight: 64, paddingHorizontal: 24, flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.white },
  avatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.mint, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: colors.white, fontFamily: textStyles.semibold, fontSize: 13 },
  headerText: { flex: 1, gap: 2 },
  partnerName: { color: colors.graphite, fontFamily: textStyles.semibold, fontSize: 16, lineHeight: 21 },
  partnerRole: { color: '#16A36A', fontFamily: textStyles.medium, fontSize: 11 },
  requestChip: { alignSelf: 'flex-start', marginHorizontal: 24, marginTop: 12, paddingHorizontal: 11, paddingVertical: 7, overflow: 'hidden', borderRadius: 999, backgroundColor: '#EAF8F3', color: '#14795B', fontFamily: textStyles.semibold, fontSize: 12 },
  messageList: { flexGrow: 1, paddingHorizontal: 24, paddingTop: 12, paddingBottom: 16, gap: 10 },
  bubble: { maxWidth: '78%', minWidth: 100, paddingHorizontal: 12, paddingTop: 10, paddingBottom: 8, borderRadius: 16, gap: 5 },
  sentBubble: { alignSelf: 'flex-end', backgroundColor: '#DDF8EF' },
  receivedBubble: { alignSelf: 'flex-start', backgroundColor: colors.white, borderWidth: 1, borderColor: colors.borderSoft },
  messageText: { color: colors.graphite, fontFamily: textStyles.body, fontSize: 15, lineHeight: 20 },
  messageMeta: { flexDirection: 'row', justifyContent: 'flex-end', gap: 5 },
  time: { color: '#728084', fontFamily: textStyles.body, fontSize: 10 },
  receipt: { color: '#147AAA', fontFamily: textStyles.medium, fontSize: 10 },
  stateText: { paddingHorizontal: 24, color: colors.body, fontFamily: textStyles.body, fontSize: 14, lineHeight: 20 },
  emptyCard: { minHeight: 112, padding: 16, justifyContent: 'center', gap: 8, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.borderSoft, borderRadius: 18 },
  emptyTitle: { color: colors.graphite, fontFamily: textStyles.semibold, fontSize: 16, lineHeight: 22 },
  composer: { minHeight: 56, marginHorizontal: 24, marginBottom: 8, paddingHorizontal: 12, paddingVertical: 7, flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.borderSoft, borderRadius: 18 },
  input: { flex: 1, minHeight: 36, maxHeight: 104, padding: 0, color: colors.graphite, fontFamily: textStyles.body, fontSize: 14, lineHeight: 20 },
  sendButton: { minHeight: 38, paddingHorizontal: 14, justifyContent: 'center', alignItems: 'center', backgroundColor: '#EAF8F3', borderRadius: 999 },
  sendText: { color: '#14795B', fontFamily: textStyles.semibold, fontSize: 12 },
  disabled: { opacity: 0.5 },
  attachButton: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center', borderRadius: 18, backgroundColor: '#EAF8F3' },
  attachText: { color: '#14795B', fontFamily: textStyles.semibold, fontSize: 24, lineHeight: 28 },
  emojiButton: { width: 30, height: 34, alignItems: 'center', justifyContent: 'center' },
  modalBackdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(25, 35, 38, 0.38)' },
  attachmentSheet: { paddingHorizontal: 24, paddingTop: 20, paddingBottom: 32, backgroundColor: colors.white, borderTopLeftRadius: 24, borderTopRightRadius: 24 },
  sheetTitle: { color: colors.graphite, fontFamily: textStyles.semibold, fontSize: 18, textAlign: 'center' },
  sheetActions: { flexDirection: 'row', justifyContent: 'center', gap: 18, marginTop: 22 },
  sheetAction: { width: 120, minHeight: 96, alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: '#F4F8F7', borderRadius: 18 },
  sheetActionText: { color: colors.graphite, fontFamily: textStyles.medium, fontSize: 14 },
  privacyNote: { marginTop: 18, color: colors.body, fontFamily: textStyles.body, fontSize: 12, textAlign: 'center' },
  previewBackdrop: { flex: 1, justifyContent: 'center', paddingHorizontal: 24, backgroundColor: 'rgba(25, 35, 38, 0.48)' },
  previewCard: { padding: 16, gap: 14, backgroundColor: colors.white, borderRadius: 20 },
  previewImage: { width: '100%', height: 320, borderRadius: 12, backgroundColor: '#F3F6F5' },
  captionInput: { minHeight: 44, paddingHorizontal: 12, color: colors.graphite, fontFamily: textStyles.body, fontSize: 14, borderWidth: 1, borderColor: colors.borderSoft, borderRadius: 12 },
  previewActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10 },
  cancelButton: { minHeight: 38, paddingHorizontal: 14, justifyContent: 'center' },
  cancelText: { color: colors.body, fontFamily: textStyles.medium, fontSize: 13 },
  messageImage: { width: 216, height: 180, borderRadius: 12, backgroundColor: '#EAF1EF' },
  imageLoading: { width: 216, height: 150, alignItems: 'center', justifyContent: 'center', borderRadius: 12, backgroundColor: '#EAF1EF' },
});
