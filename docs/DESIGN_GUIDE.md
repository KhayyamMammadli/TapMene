# Dizayn handoff
Figma: https://www.figma.com/design/JSEnTduTCb0voBjD9dZFzD
- Design System: 0-1; Core Flows: 2-54 (köhnə referans); **Alıcı 9-2, Satıcı 9-3 son variantlar**.
- Logo: 54-223 (1024×1024), telefon preview 54-205, açılış 54-213 → 54-216 → 10-4. Satıcı startup 54-85 → 54-93 → 54-96 → 11-4. Native platform icon mask istifadə et, store asset yazısız və platforma tələbinə uyğun export. Figma-dan orijinal logo export et; screenshot-u logo kimi kəsmə.
- Auth: 10-15, 10-25, 31-106, 31-119, 31-132; satıcı 11-15, 11-25, 31-236, 31-249, 31-262. OTP 6×47×56, 12px gap dizayn referansı; responsive width və klaviatura.
- Necə işləyir 18-106 / 18-256, həqiqi iki rejim yönləndirməsi.
- Buyer home 10-37, categories 10-63, create 10-101, detail 10-115, compare 10-149, offer 10-189, accepted 10-209.
- Seller feed 11-37, send 11-71, offers 11-86; seller categories multi-select ayrıca tamamlanmalıdır.
- Chat list 10-222 / 11-124; chat 10-249 / 11-151. Əlavə et 49-133 / 49-717, Emoji 49-186 / 49-771, image preview 49-241 / 49-827; kamera/qalereya mock-ları yalnız prototipdir **native OS picker, custom gallery YOX**. 
- Notifications 10-273 / 11-175; profile 10-302 / 11-204; settings 10-349 / 11-251, details buyer 51-461, 51-488, 51-519, 51-538, 51-574, 51-598, 51-622, 51-645, 51-669; seller 51-233, 51-260, 51-291, 51-310, 51-346, 51-370, 51-394, 51-417, 51-441. 
- Report 10-406 / 11-308; review 10-438 / 11-340; delete 10-457 / 11-359.
- Node link format: https://www.figma.com/design/JSEnTduTCb0voBjD9dZFzD?node-id=10-249

## Dizayn standartı
Mint #20C997, coral #FF6B6B, graphite #263238, light background #F5F8F7 / #F8FAFA, white cards, soft border #DCE4E2. Primary mint, coral destructive/status accent; contrast test və lazım olduqda tünd mint mətn. Inter. 390×844 reference, 24px horizontal padding, 342px content, 8/12/16/20/24 spacing system. Buttons 48–56px, radius 14–16; cards radius 16–22. 24px icon glyph, 36–48px icon container, 44px min touch target. Align symmetric left/right, use actual auto wrapping, no clipping or overlap. List scrolling, fixed safe-area bottom tab/composer, keyboard avoidance. 
- Bütün status/avatar dairələri funksional məna daşısın: category glyph, seller name initials/avatar, small status dot only. Google official multicolor G, Apple official allowed mark, email envelope. Avoid emoji as primary icons except emoji picker. 
- Native navigation, push permission prompt only context, accessible labels, Dynamic Type, contrast, focus, dark mode. Do not enforce 390px fixed width in implementation. 
- User prefers clean professional design, equal optical sizes, no oversized banners, no fake UI, no random gradients or colors. Real data empty/loading/error states.
- Figma includes sample data and clickable navigation, not functionality. Verify each real screen and update design gaps before shipping.

