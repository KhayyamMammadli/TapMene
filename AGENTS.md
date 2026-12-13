# TapMənə — Codex layihə təlimatı

## Mənbə və prioritet
- Məhsul sahibi Xəyyamın son qərarları: docs/TECHNICAL_SPEC.md və docs/DESIGN_GUIDE.md. ORIGINAL_SPEC_V1_1.md tarixi tam tələblərdir; son qərarlarla konflikt olduqda son sənədlər üstündür.
- Figma: https://www.figma.com/design/JSEnTduTCb0voBjD9dZFzD ; Alıcı 9-2, Satıcı 9-3. Əsas vizual mənbə budur. Figma mümkün deyilsə istifadəçidən giriş istə, dizayn uydurma.
- ROADMAP.md ardıcıllığı ilə get; başlamazdan əvvəl repo vəziyyətini, mövcud faylları və lockfile yoxla. Hər mərhələdən sonra docs/PROGRESS.md-də nəticə, test, qalan iş, qərar və commit qeyd et.
- Dizayn dəyişiklikləri özbaşına etmə; simmetriya, eyni padding, hündürlük, ikon ölçü, mətnin tam görünməsi, real telefon safe area. Native kamera/Photo Picker; süni qalereya ekranı yoxdur.
- Tətbiq dili Azərbaycan; EN/RU lokalizasiya hazırla, placeholder sözləri, qarışıq dillər və işləməyən düymələr buraxma.
- Bir hesab iki rejim; auth role deyil, mode ayrıca. Yetkini server yoxlayır. Sorğu əsas obyekt, satış elan platforması deyil.
- Qəbul edilmiş təklif üçün atomik söhbət yaradılır. Qəbul ödəniş və satış zəmanəti deyil; rədd statusu silmə deyil.
- Təklif qəbulundan əvvəl birbaşa chat açma; "Sual ver" funksiyasının necə işləyəcəyi açıq qərardır (default: chat yalnız qəbuldan sonra). 
- İstifadəçi sirrləri, Supabase service_role, Render token, OAuth secret, test real hesabı, .env heç vaxt Git-ə daxil etmə. Public repo olduğundan şəxsi data və private key də əlavə etmə.
- Dev/staging ayrı mühit; DB dəyişiklikləri migration, RLS və integration testlə. Production deploy, real data silmə, ödənişli resurs, store submission yalnız ayrıca təsdiqlə.
- Tətbiqdə mövcud auth session-i təhlükəsiz storage; backend JWT yoxlayır, RLS hər cədvəldə. Server tərəfdə status keçidləri, idempotency, rate limit, audit. 
- Hər feature üçün lint, typecheck, unit/integration test və uyğun E2E; test keçməyibsə açıq bildir. Figma klik prototipi real backend funksiyası deyil.
- İlk iş: yalnız foundation/plan mərhələsi. Runtime versiyalarını rəsmi sənədlərdən yoxla, uyğun Expo SDK/Node LTS seç, pin et. Komandalara aid README-ni real scaffold-dan sonra yenilə. İşlək kodu mövcud sayma.

