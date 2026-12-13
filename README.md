# TapMənə

Azərbaycan bazarı üçün sorğu əsaslı alıcı–satıcı mobil platforması. Alıcı nə istədiyini yazır, uyğun satıcılar qiymət təklifi verir. Qəbuldan sonra danışıq açılır. MVP ödəniş vasitəçisi deyil.

**Status:** məhsul dizaynı və handoff hazırlanıb; tətbiq kodu, DB və deployment hələ qurulmayıb.

## Texnologiyalar
React Native + Expo + TypeScript (iOS/Android); Node.js + NestJS (REST API); Supabase PostgreSQL/Auth/Realtime/Storage; Render (API); Next.js admin; Expo Notifications. Modul monolit, monorepo, npm və ya pnpm workspace (ilk mərhələdə birini seç, lockfile saxla).

## Başla
1. [AGENTS.md](AGENTS.md) oxu.
2. [Texniki tapşırıq](docs/TECHNICAL_SPEC.md), [dizayn](docs/DESIGN_GUIDE.md), [DB](docs/DATABASE.md), [API](docs/API.md), [təhlükəsizlik](docs/SECURITY.md), [store](docs/STORE_COMPLIANCE.md), [roadmap](docs/ROADMAP.md) oxu.
3. [İlkin v1.1 mənbə](docs/ORIGINAL_SPEC_V1_1.md) əvvəlki tam tələbləri qoruyur. Son qərarlar TECHNICAL_SPEC-də üstün tutulur.
4. ROADMAP mərhələ 0-dan başla. [Figma](https://www.figma.com/design/JSEnTduTCb0voBjD9dZFzD) dizayna əsasdır.
5. [Ətraf mühit](docs/ENVIRONMENT.md) qaydaları ilə dev/test mühiti yarat; production dəyişiklikləri ayrıca təsdiqlə.

## Planlaşdırılan struktur
```
apps/mobile       # Expo React Native
apps/backend      # NestJS
apps/admin        # Next.js
packages/shared   # DTO/contracts/types
supabase/migrations
supabase/tests
docs/
```
Real kod yaradılmadan bu qovluqların mövcud olduğu güman edilməməlidir.

