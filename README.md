# TapMənə

Azərbaycan bazarı üçün sorğu əsaslı alıcı–satıcı mobil platforması. Alıcı nə istədiyini yazır, uyğun satıcılar qiymət təklifi verir. Qəbuldan sonra danışıq açılır. MVP ödəniş vasitəçisi deyil.

**Status:** mərhələ 1-in local backend/DB qəbulu tamamlanıb; mərhələ 2 login axını hazırlanır. E-poçt OTP-si yerli Supabase + Mailpit + API ilə uçdan-uca sınaqdan keçib. Google/Apple provider konfiqurasiyası və native development build gözləyir. Hosted Supabase migration/deployment və Render servisi dəyişdirilməyib.

## Texnologiyalar
React Native + Expo + TypeScript (iOS/Android); Node.js + NestJS (REST API); Supabase PostgreSQL/Auth/Realtime/Storage; npm workspaces. Render, admin paneli və bildirişlər sonrakı mərhələlərdədir.

## Başla
1. [AGENTS.md](AGENTS.md) oxu.
2. [Texniki tapşırıq](docs/TECHNICAL_SPEC.md), [dizayn](docs/DESIGN_GUIDE.md), [DB](docs/DATABASE.md), [API](docs/API.md), [təhlükəsizlik](docs/SECURITY.md), [store](docs/STORE_COMPLIANCE.md), [roadmap](docs/ROADMAP.md) oxu.
3. [İlkin v1.1 mənbə](docs/ORIGINAL_SPEC_V1_1.md) əvvəlki tam tələbləri qoruyur. Son qərarlar TECHNICAL_SPEC-də üstün tutulur.
4. ROADMAP mərhələ 0-dan başla. [Figma](https://www.figma.com/design/JSEnTduTCb0voBjD9dZFzD) dizayna əsasdır.
5. [Ətraf mühit](docs/ENVIRONMENT.md) qaydaları ilə dev/test mühiti yarat; production dəyişiklikləri ayrıca təsdiqlə.

## Workspace strukturu
```
apps/mobile       # Expo React Native
apps/backend      # NestJS
apps/admin        # Next.js
packages/shared   # DTO/contracts/types
supabase/migrations
supabase/tests
docs/
```
## Yerli login sınağı

Node 24.24.0 və npm 11.16.0 istifadə edin. Yerli Supabase üçün `npx supabase start --exclude postgres-meta,edge-runtime,studio` icra edin. `apps/backend/.env` və `apps/mobile/.env` faylları yalnız lokal dəyərlər saxlayır və Git-ə daxil olmur. Backend-i `npm run start --workspace @tapmene/backend`, tətbiqi `npm run start --workspace @tapmene/mobile -- --go --lan` ilə başladın. Telefon və kompüter eyni Wi‑Fi şəbəkəsində olsun. OTP məktubları Mailpit-də görünür: `http://<kompüterin-lan-ip>:54324`.

Expo Go yalnız OTP axınının və ekranların yerli yoxlanması üçündür. Google girişində istifadə olunan native SDK Expo Go-da yoxdur; Google/Apple cihaz sınağı üçün development build lazımdır. Android JavaScript bundle: `cd apps/mobile` və `npx expo export --platform android`. Backend health: `/api/v1/health`; OpenAPI: `/api/v1/docs`. Health endpoint-i verilənlər bazasının hazır olduğunu yoxlamır.

Yerli DB testləri: `npx supabase test db`. Bu maşında postgres-meta və edge-runtime health check-dən keçmədiyi üçün onlar istisna edilib. Yeni profile-completion migration-ı yalnız local Supabase-ə tətbiq edilib; production-a ayrıca təsdiqsiz tətbiq etməyin. Hazırkı nəticələr [PROGRESS.md](docs/PROGRESS.md)-dədir.

