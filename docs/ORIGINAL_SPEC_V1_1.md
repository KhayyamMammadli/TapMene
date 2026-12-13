# Original specification v1.1 — historical source

Tam mətn əvvəlki NəAxtarıram sənədindən çıxarılıb. Yeni ad/texnologiya və son UI qərarları üçün TECHNICAL_SPEC.md üstün tutulur. Store qaydaları release zamanı yoxlanılmalıdır.


## Mənbə səhifə 1

                                             NəAxtarıram
                           Mobil tətbiq və idarəetmə paneli üçün tam texniki tapşırıq


                  Məhsul konsepsiyası: alıcı sorğu yaradır, uyğun satıcılar təklif göndərir


 Sənəd məlumatı                                          Dəyər

 Layihənin adı                                           NəAxtarıram

 Sənəd növü                                              Məhsul tələbləri və texniki spesifikasiya

 Versiya                                                 1.1

 Tarix                                                   13 dekabr 2026

 Əsas platformalar                                       iOS, Android, Web Admin

 İlkin bazar                                             Azərbaycan


Bu sənəd məhsul sahibi, UI/UX dizayner, mobil proqramçı, backend proqramçı, QA mütəxəssisi və layihə
meneceri üçün vahid icra sənədidir.






## Mənbə səhifə 2

1. Layihənin məqsədi və əsas dəyər təklifi
NəAxtarıram insanların məhsul və xidmət axtarışını tərsinə çevirən bazar platformasıdır. İstifadəçi yüzlərlə
elanı özü gəzmək əvəzinə nə istədiyini, büdcəsini və şərtlərini bir sorğuda yazır. Uyğun kateqoriyada fəaliyyət
göstərən satıcılar həmin sorğunu görür və konkret təklif göndərirlər.
Əsas mesaj: “Axtardığını elanlarda axtarma. Nə istədiyini yaz, təkliflər sənə gəlsin.”

1.1. Məhsul məqsədləri
    Alıcı üçün uyğun məhsul və ya xidmət tapmağa sərf olunan vaxtı azaltmaq.
    Satıcıya real alış niyyəti olan müştəriləri göstərmək.
    Qiymət, vəziyyət, çatdırılma və satıcı etibarlılığını müqayisə etməyə imkan vermək.
    Təklif qəbulundan sonra təhlükəsiz daxili mesajlaşma yaratmaq.
    Gələcəkdə satıcı abunəliyi, VIP təklif və biznes profili üzərindən gəlir əldə etmək.

1.2. Məhsul prinsipləri
 Prinsip                                                   Qərar

 Bir hesab, iki rejim                                      Alıcı və satıcı üçün ayrıca hesab yaradılmır. İstifadəçi eyni
                                                           hesabda rejimi dəyişir.

 Sorğu mərkəzli sistem                                     Əsas obyekt satış elanı deyil, alıcının yaratdığı axtarış
                                                           sorğusudur.

 Kateqoriya uyğunluğu                                      Kateqoriyalı sorğu yalnız həmin kateqoriyanı seçmiş satıcılara
                                                           çatdırılır.

 Məxfilik                                                  Əlaqə məlumatları açıq göstərilmir; ilkin ünsiyyət tətbiq
                                                           daxilində aparılır.

 Etibar                                                    Reytinq, şikayət, bloklama, moderasiya və biznes təsdiqi nəzərdə
                                                           tutulur.




2. Əhatə dairəsi
2.1. MVP-yə daxil olan hissələr
    iOS və Android üçün vahid mobil tətbiq.
    Google, Apple və e-poçt/birdəfəlik kod ilə giriş; təhlükəsiz hesab və sessiya idarəsi.
    Alıcı və satıcı rejimi.
    Kateqoriya və alt kateqoriyalar.
    Alış sorğusunun yaradılması və idarəsi.
    Satıcı təkliflərinin yaradılması, qəbulu və rəddi.
    Push və tətbiqdaxili bildirişlər.
    Təklif qəbulundan sonra mesajlaşma.
    Profil, şikayət, bloklama və sadə reytinq.
    Web əsaslı admin paneli.

2.2. MVP-dən sonrakı mərhələ
    Telefon nömrəsi ilə giriş.
    Tətbiqdaxili ödəniş, escrow və satış komissiyası.



## Mənbə səhifə 3

    Biznes abunəliyi, VIP təklif, reklam və analitika.
    Xəritə, yaxınlığa görə təklif və kuryer inteqrasiyası.
    Süni intellektlə kateqoriya, mətn və qiymət tövsiyəsi.
    Web istifadəçi versiyası və çoxdilli interfeys.

3. İstifadəçi rolları və icazələr
 Rol                                   Əsas imkanlar                               Məhdudiyyət

 Qonaq                                 Onboarding, kateqoriyalar, nümunə           Sorğu və təklif yarada bilməz
                                       sorğular və tətbiq haqqında məlumat

 Alıcı rejimi                          Sorğu yaratmaq, təklifləri müqayisə         Öz sorğusuna təklif verə bilməz
                                       etmək, qəbul/rədd etmək, mesajlaşmaq

 Satıcı rejimi                         Uyğun sorğuları görmək, təklif              Seçmədiyi kateqoriyanın hədəf bildirişini
                                       göndərmək, mesajlaşmaq                      almır

 Biznes satıcı                         Mağaza profili, komanda, məhsul kataloqu    MVP-dən sonrakı mərhələ
                                       və geniş analitika

 Moderator                             Sorğu, təklif, şikayət və media yoxlaması   Sistem parametrlərini dəyişə bilməz

 Super admin                           Tam idarəetmə, rol və kateqoriya            Bütün əməliyyatlar audit jurnalına yazılır
                                       konfiqurasiyası




4. Qeydiyyat, giriş və ilkin qurulum
4.1. İlk ekran
AUTH-01 — Tətbiq açıldıqda loqo, qısa dəyər təklifi və “Almaq istəyirəm”, “Satmaq istəyirəm” düymələri
  göstərilməlidir.
AUTH-02 — Seçilən variant yalnız ilkin rejimi müəyyən etməlidir; istifadəçi sonradan rejimi dəyişə bilməlidir.
AUTH-03 — İstifadəçiyə Google, Apple və e-poçt/birdəfəlik kod ilə giriş seçimləri göstərilməlidir. iOS
  versiyasında Google ilə giriş təqdim edilirsə, Apple ilə giriş də eyni səviyyədə əlçatan olmalıdır.
AUTH-04 — İlk girişdə yalnız zəruri məlumatlar: ad, soyad, e-poçt, avatar və autentifikasiya provayderinin
  identifikatoru saxlanmalıdır. Apple istifadəçisinin e-poçtu gizlətməsi dəstəklənməlidir.
AUTH-05 — İstifadəçi Məxfilik siyasəti və İstifadə şərtlərini təsdiq etmədən hesabı tam aktivləşdirə bilməməlidir.
AUTH-06 — Sessiya təhlükəsiz tokenlə saxlanmalı, token yenilənməsi avtomatik aparılmalıdır.

4.2. Alıcı üçün onboarding
1.   Google, Apple və ya e-poçt/birdəfəlik kod ilə giriş.
2.   Ad və şəhər məlumatının təsdiqi.
3.   Maraqlandığı kateqoriyaları istəyə bağlı seçmək.
4.   Bildiriş icazəsi istəmək; səbəbini əvvəlcədən izah etmək.
5.   “İlk sorğunu yarat” ekranına keçmək.

4.3. Satıcı üçün onboarding
6. Google, Apple və ya e-poçt/birdəfəlik kod ilə giriş.
7. Fərdi satıcı və ya biznes seçimi.


## Mənbə səhifə 4

8. Satdığı kateqoriya və alt kateqoriyaları multi-select ilə seçmək.
9. Xidmət göstərdiyi şəhər və əraziləri seçmək.
10. Bildiriş parametrlərini qurmaq.
11. Satıcı kabinetinə daxil olmaq.

5. Naviqasiya və informasiya arxitekturası
Mobil tətbiqdə əsas naviqasiya alt menyu ilə qurulmalıdır. Geniş ekran və tablet görünüşündə eyni bölmələr
yan menyuya çevrilə bilər.
 Alıcı rejimi                                             Satıcı rejimi

 Ana səhifə                                               Mənə uyğun sorğular

 Sorğu yarat                                              Ümumi axtarılanlar

 Sorğularım                                               Göndərdiyim təkliflər

 Mesajlar                                                 Mesajlar

 Profil                                                   Profil


NAV-01 — Header və ya profil menyusunda “Alıcı / Satıcı” rejim dəyişdiricisi olmalıdır.
NAV-02 — Rejim dəyişdikdə hesab dəyişməməli, yalnız menyu və ana ekran konteksti dəyişməlidir.
NAV-03 — Oxunmamış bildiriş və mesaj sayı ikon üzərində badge kimi göstərilməlidir.

6. Alıcı funksiyaları
6.1. Sorğu yaratma forması
 Sahə                            Tip                      Məcburi                     Qayda

 Kateqoriya                      Select                   Bəli                        “Digər / Bilmirəm” seçimi
                                                                                      mövcuddur

 Alt kateqoriya                  Select                   Şərti                       Kateqoriyaya bağlı dinamik
                                                                                      siyahı

 Sorğu başlığı                   Text                     Bəli                        5–100 simvol

 Təsvir                          Textarea                 Bəli                        20–2 000 simvol

 Şəkillər                        Upload                   Xeyr                        Maksimum 5 şəkil,
                                                                                      JPG/PNG/WEBP, hər biri
                                                                                      maksimum 10 MB

 Minimum büdcə                   Currency                 Xeyr                        0-dan böyük; AZN

 Maksimum büdcə                  Currency                 Xeyr                        Minimumdan kiçik ola bilməz

 Vəziyyət                        Multi-select             Xeyr                        Yeni, işlənmiş, fərqi yoxdur

 Şəhər / ərazi                   Select                   Bəli                        İlkin dəyər profildən götürülür

 Çatdırılma                      Select                   Xeyr                        Lazımdır, götürəcəyəm, fərqi




## Mənbə səhifə 5

 Sahə                            Tip                              Məcburi                    Qayda

                                                                                             yoxdur

 Bitmə müddəti                   Select                           Bəli                       1, 3, 7, 14 və ya 30 gün


REQ-01 — Sorğu paylaşılmadan əvvəl önbaxış göstərilməlidir.
REQ-02 — “Digər / Bilmirəm” seçilən sorğu ümumi lentə düşməli və moderasiya/avtomatik təsnifat növbəsinə
  əlavə olunmalıdır.
REQ-03 — Sorğu yaradıldıqdan sonra status “Aktiv” olmalı və uyğun satıcılara bildiriş göndərilməlidir.
REQ-04 — Alıcı aktiv sorğunu redaktə, dayandırma, yenidən aktivləşdirmə və bağlama imkanına malik olmalıdır.
REQ-05 — Əsas sahələr dəyişdikdə əvvəlki satıcılara “Sorğu yeniləndi” bildirişi göndərilə bilər; bu parametr admin
  tərəfindən idarə olunmalıdır.
REQ-06 — Sorğuya ilk təklif gəldikdən sonra kateqoriyanın dəyişdirilməsi bloklanmalıdır; alıcı yeni sorğu
  yaratmalıdır.

6.2. Sorğunun statusları
 Status                                   Məna                                    Keçid

 Qaralama                                 Hələ paylaşılmayıb                      Aktiv və ya silinmiş

 Moderasiya                               Avtomatik və ya manual yoxlamadadır     Aktiv və ya rədd edilmiş

 Aktiv                                    Təklif qəbul edir                       Dayandırılmış, bağlanmış, vaxtı bitmiş

 Dayandırılmış                            Müvəqqəti görünmür                      Aktiv və ya bağlanmış

 Bağlanmış                                Alıcı axtarışı tamamlayıb               Yalnız yenidən dərc ilə yeni sorğu

 Vaxtı bitmiş                             Müddət tamamlanıb                       Uzatmaq və ya yeni sorğu yaratmaq

 Rədd edilmiş                             Qayda pozuntusuna görə dərc edilməyib   Düzəliş və təkrar yoxlama



6.3. Təkliflərin müqayisəsi
BUY-01 — Alıcı sorğu daxilində bütün təklifləri qiymət, reytinq, tarix və çatdırılmaya görə sıralaya bilməlidir.
BUY-02 — Hər təklif kartında satıcı adı, avatarı, təsdiq statusu, reytinqi, qiymət, vəziyyət, şəkil və qısa izah
  görünməlidir.
BUY-03 — Alıcı təklifi “Qəbul et”, “Rədd et”, “Sual ver” və “Şikayət et” əməliyyatları ilə idarə etməlidir.
BUY-04 — MVP-də “Qəbul et” digər təklifləri avtomatik rədd etməməlidir. Alıcı sorğunu ayrıca bağlamalıdır.
BUY-05 — Rədd edilən təklif alıcının əsas siyahısından gizlənməli, lakin tarixçədə saxlanmalıdır.
BUY-06 — Qəbul edilən təklif üçün avtomatik mesaj otağı yaradılmalıdır.

7. Satıcı funksiyaları
7.1. Uyğun sorğular
SELL-01 — Satıcıya yalnız seçdiyi kateqoriya və xidmət ərazisinə uyğun aktiv sorğular prioritet göstərilməlidir.



## Mənbə səhifə 6

SELL-02 — Satıcı “Ümumi axtarılanlar” bölməsində digər açıq sorğuları axtara və filtrləyə bilməlidir.
SELL-03 — Filtrlər: kateqoriya, alt kateqoriya, şəhər, büdcə, tarix, vəziyyət, çatdırılma və yalnız cavab
  vermədiklərim.
SELL-04 — Sorğu kartında başlıq, büdcə, məkan, qalan müddət, təklif sayı və dərc vaxtı göstərilməlidir.
SELL-05 — Alıcının e-poçtu və telefonu satıcıya açıq göstərilməməlidir.

7.2. Təklif göndərmə forması
 Sahə                                   Məcburi                                      Qayda

 Qiymət                                 Bəli                                         AZN, 0-dan böyük

 Məhsul / xidmət açıqlaması             Bəli                                         10–1 500 simvol

 Şəkillər                               Şərti                                        Məhsul təklifində minimum 1 şəkil tövsiyə
                                                                                     edilir; maksimum 8

 Vəziyyət                               Şərti                                        Yeni, işlənmiş; xidmətlər üçün göstərilmir

 Çatdırılma                             Xeyr                                         Mümkündür, mümkün deyil, razılaşma ilə

 Çatdırılma qiyməti                     Şərti                                        Çatdırılma mümkündürsə

 Təklif müddəti                         Bəli                                         1–14 gün və sorğunun bitmə tarixindən
                                                                                     gec deyil


OFF-01 — Bir satıcı eyni sorğuya yalnız bir aktiv təklif verə bilməlidir.
OFF-02 — Satıcı təklif qəbul və ya rədd edilməmişdən əvvəl onu redaktə və geri çəkə bilməlidir.
OFF-03 — Təklif dəyişdirildikdə alıcıya yenilənmə bildirişi göndərilməlidir.
OFF-04 — Satıcı sorğunun büdcəsindən fərqli qiymət yaza bilər, lakin sistem xəbərdarlıq göstərməlidir.
OFF-05 — Spamın qarşısı üçün gündəlik pulsuz təklif limiti admin tərəfindən konfiqurasiya edilməlidir.

7.3. Təklif statusları
 Status                                                     İzah

 Göndərildi                                                 Alıcıya çatdırılıb, qərar gözlənilir

 Baxıldı                                                    Alıcı təklif detalını açıb

 Qəbul edildi                                               Alıcı mesajlaşmanı aktivləşdirib

 Rədd edildi                                                Alıcı təklifi qəbul etməyib

 Geri çəkildi                                               Satıcı özü təklifi ləğv edib

 Vaxtı bitdi                                                Təklif müddəti tamamlanıb






## Mənbə səhifə 7

8. Təklif qərarı və mesajlaşma
8.1. Təklif qəbul axını
12. Alıcı təklif detalını açır və “Qəbul et” seçir.
13. Sistem təsdiq pəncərəsi göstərir: qəbul mesajlaşmanı açacaq, ödəniş və satış zəmanəti yaratmayacaq.
14. Təklif “Qəbul edildi” statusuna keçir.
15. Satıcıya push və tətbiqdaxili bildiriş gedir.
16. Unikal söhbət otağı yaradılır və hər iki tərəf mesajlaşa bilir.
17. Alıcı sonradan sorğunu “Tapdım / bağla” əməliyyatı ilə tamamlayır.

8.2. Təklif rəddi
DEC-01 — İnterfeysdə “Sil” əvəzinə “Rədd et” istifadə olunmalıdır.
DEC-02 — Rədd səbəbi istəyə bağlı seçilə bilər: qiymət uyğun deyil, məhsul uyğun deyil, başqa təklif seçildi, digər.
DEC-03 — Satıcıya səbəb yalnız alıcı paylaşmağa razı olduqda göstərilməlidir; əks halda standart bildiriş
  getməlidir.

8.3. Mesajlaşma
CHAT-01 — Mesaj otağı yalnız qəbul edilmiş təklif və ya alıcının “Sual ver” əməliyyatı ilə yaradılmalıdır.
CHAT-02 — Mətn, şəkil və lokasiya göndərilməsi dəstəklənməlidir; fayl göndərilməsi MVP-dən sonradır.
CHAT-03 — Göndərildi, çatdırıldı və oxundu statusları göstərilməlidir.
CHAT-04 — İstifadəçi söhbəti bloklaya, qarşı tərəfi şikayət edə və söhbəti öz siyahısından arxivləyə bilməlidir.
CHAT-05 — Mesajlar serverdə saxlanmalı, real vaxt rejimində yenilənməlidir.
CHAT-06 — Telefon və e-poçt paylaşılmasına tam qadağa qoyulmur, lakin sistem təhlükəsizlik xəbərdarlığı göstərə
  bilər.

9. Bildiriş sistemi
 Hadisə                          Alıcı                     Satıcı                       Kanal

 Yeni sorğu yaradıldı            Təsdiq                    Uyğun satıcılara xəbər       In-app, push

 Yeni təklif gəldi               Xəbər                     Təsdiq                       In-app, push

 Təklif yeniləndi                Xəbər                     Təsdiq                       In-app

 Təklif qəbul edildi             Təsdiq                    Xəbər                        In-app, push

 Təklif rədd edildi              Yox                       Xəbər                        In-app

 Yeni mesaj                      Xəbər                     Xəbər                        In-app, push

 Sorğunun vaxtı bitir            24 saat əvvəl             Yox                          In-app, push

 Şikayət nəticəsi                Lazım olduqda             Lazım olduqda                In-app, e-poçt


NOT-01 — Bildirişlər oxunmuş/oxunmamış statusu, tarix və hədəf ekran keçidi saxlamalıdır.
NOT-02 — İstifadəçi kateqoriya, marketinq və mesaj bildirişlərini ayrıca idarə edə bilməlidir.
NOT-03 — Push tokenləri cihaz üzrə saxlanmalı və etibarsız tokenlər avtomatik deaktiv edilməlidir.



## Mənbə səhifə 8

NOT-04 — Eyni hadisə üçün dublikat bildirişin qarşısı idempotency açarı ilə alınmalıdır.

10. Axtarış, filtr və kateqoriyalar
CAT-01 — Kateqoriyalar admin paneldən yaradılmalı, sıralanmalı, aktiv/deaktiv edilməlidir.
CAT-02 — Kateqoriya ən azı iki səviyyə dəstəkləməlidir: əsas və alt kateqoriya.
CAT-03 — “Digər / Bilmirəm” bütün istifadəçilər üçün əlçatan olmalıdır.
CAT-04 — Axtarış başlıq, təsvir və kateqoriya üzrə işləməlidir.
CAT-05 — Məkan filtri şəhər və rayon səviyyəsində qurulmalıdır.
CAT-06 — İlkin MVP üçün tövsiyə olunan fokus: telefon/elektronika, avtomobil ehtiyat hissələri, tikinti/təmir
  məhsulları.

11. Profil, etibar və reytinq
PRO-01 — Profil: ad, soyad, avatar, şəhər, bio, qoşulma tarixi, reytinq və təsdiq statusunu saxlamalıdır.
PRO-02 — Satıcı profilində seçilmiş kateqoriyalar, xidmət ərazisi, cavab faizi və tamamlanan razılaşmalar görünə
  bilər.
PRO-03 — Biznes profilində VÖEN, biznes adı, loqo, ünvan və əlaqə məlumatları manual yoxlamaya
  göndərilməlidir.
PRO-04 — Reytinq yalnız qəbul edilmiş təklif üzrə ünsiyyət yaranmış istifadəçilər arasında verilməlidir.
PRO-05 — Reytinq 1–5 ulduz, qısa rəy və etiketlərdən ibarət olmalıdır.
PRO-06 — İstifadəçi hesabını deaktiv və məlumatlarının silinməsini tələb edə bilməlidir.

12. Şikayət, bloklama və moderasiya
 Obyekt                                                     Şikayət səbəbləri

 Sorğu                                                      Qadağan məhsul, saxta məlumat, spam, uyğun olmayan məzmun,
                                                            digər

 Təklif                                                     Saxta məhsul, yanlış qiymət, spam, təhqir, digər

 İstifadəçi                                                 Dələduzluq şübhəsi, təhqir, təkrar spam, saxta profil, digər

 Mesaj                                                      Təhqir, təhlükəli link, dələduzluq, şəxsi məlumatın yayılması


MOD-01 — Bloklanan istifadəçilər bir-birinə mesaj və yeni təklif göndərə bilməməlidir.
MOD-02 — Şikayət açıldıqda məzmunun snapshot-u saxlanmalıdır ki, sonradan silinsə də araşdırılsın.
MOD-03 — Riskli sözlər, telefon spamı və qadağan kateqoriyalar üzrə avtomatik yoxlama növbəsi olmalıdır.
MOD-04 — Admin xəbərdarlıq, məzmunu gizlətmə, müvəqqəti blok və daimi ban tətbiq edə bilməlidir.
MOD-05 — Bütün moderasiya qərarları səbəb, admin və tarixlə audit jurnalında saxlanmalıdır.

13. Admin paneli
 Modul                                                      Funksiyalar

 Dashboard                                                  Aktiv istifadəçi, yeni sorğu, təklif, qəbul faizi, şikayət və əsas



## Mənbə səhifə 9

 Modul                                                       Funksiyalar

                                                             göstəricilər

 İstifadəçilər                                               Axtarış, filtr, profil, status, xəbərdarlıq, blok və tarixçə

 Sorğular                                                    Baxış, redaktə qeydi, gizlətmə, təsdiq/rədd və kateqoriya dəyişmə

 Təkliflər                                                   Baxış, şikayət konteksti, gizlətmə və silmə

 Kateqoriyalar                                               CRUD, sıra, ikon, alt kateqoriya və aktivlik

 Şikayətlər                                                  Növbə, prioritet, sübut, qərar və status

 Bildirişlər                                                 Segment seçimi, şablon, planlama və göndəriş statistikası

 Paketlər                                                    Limit, VIP təklif, qiymət və abunə parametrləri

 Audit                                                       Admin və kritik istifadəçi əməliyyatlarının dəyişməz jurnalı


ADM-01 — Admin rolları ən azı Super Admin, Moderator və Dəstək kimi ayrılmalıdır.
ADM-02 — Admin panelində bütün siyahılar paginasiya, axtarış, filtr və CSV ixracı dəstəkləməlidir.
ADM-03 — Kritik əməliyyatlarda təsdiq pəncərəsi və səbəb sahəsi olmalıdır.
ADM-04 — Admin istifadəçinin parolunu və OAuth məlumatlarını görə bilməməlidir.

14. Ekran siyahısı
 Kod                                  Ekran                                           Əsas elementlər

 M-01                                 Splash                                          Loqo, yüklənmə vəziyyəti

 M-02                                 Onboarding                                      Dəyər təklifi, 2 rejim seçimi

 M-03                                 Giriş                                           Google, şərtlər və məxfilik

 M-04                                 Kateqoriya seçimi                               Axtarış, multi-select, digər

 M-05                                 Alıcı ana səhifəsi                              Aktiv sorğular, yeni təkliflər, sorğu CTA

 M-06                                 Sorğu yarat/redaktə                             Addımlı forma, media, büdcə, önbaxış

 M-07                                 Sorğu detalı                                    Məlumat, status, təkliflər, idarəetmə

 M-08                                 Təklif müqayisəsi                               Sıralama, filtr, qəbul/rədd

 M-09                                 Satıcı ana səhifəsi                             Uyğun sorğular, filtrlər, statistika

 M-10                                 Ümumi axtarılanlar                              Axtarış, kateqoriya və məkan filtri

 M-11                                 Təklif yarat/redaktə                            Qiymət, media, çatdırılma, müddət

 M-12                                 Təkliflərim                                     Status tabları və tarixçə

 M-13                                 Mesaj siyahısı                                  Son mesaj, badge, axtarış

 M-14                                 Söhbət                                          Mətn, şəkil, lokasiya, blok/şikayət




## Mənbə səhifə 10

 Kod                                 Ekran                                         Əsas elementlər

 M-15                                Bildirişlər                                   Filtr, oxunma, hədəf keçid

 M-16                                Profil                                        Şəxsi məlumat, reytinq, parametrlər

 M-17                                Rejim və kateqoriya ayarları                  Alıcı/satıcı, kateqoriya, ərazi

 M-18                                Şikayət                                       Səbəb, izah, sübut




15. Məlumat modeli
 Cədvəl                                                    Əsas sahələr

 users                                                     id, email, full_name, avatar_url, city_id, status, active_mode,
                                                           created_at

 user_devices                                              id, user_id, push_token, platform, app_version, active

 seller_profiles                                           user_id, seller_type, bio, verification_status, response_rate

 seller_categories                                         seller_id, category_id, subcategory_id, city_id

 categories                                                id, parent_id, name_az, slug, icon, sort_order, active

 requests                                                  id, buyer_id, category_id, title, description, budget_min,
                                                           budget_max, condition, city_id, delivery_type, status, expires_at

 request_media                                             id, request_id, url, type, sort_order

 offers                                                    id, request_id, seller_id, price, description, condition,
                                                           delivery_type, delivery_price, status, expires_at

 offer_media                                               id, offer_id, url, type, sort_order

 conversations                                             id, request_id, offer_id, buyer_id, seller_id, status

 messages                                                  id, conversation_id, sender_id, type, body, media_url, read_at,
                                                           created_at

 notifications                                             id, user_id, type, title, body, entity_type, entity_id, read_at

 reviews                                                   id, request_id, offer_id, author_id, target_id, rating, comment,
                                                           status

 reports                                                   id, reporter_id, target_type, target_id, reason, details, status,
                                                           snapshot

 blocks                                                    blocker_id, blocked_id, created_at

 admin_audit_logs                                          id, admin_id, action, entity_type, entity_id, before_data,
                                                           after_data, created_at


Qeyd: bütün əsas cədvəllərdə created_at və updated_at saxlanmalı; silinməsi hüquqi və audit baxımından tələb
olunan obyektlərdə soft delete tətbiq edilməlidir.




## Mənbə səhifə 11

16. API tələbləri
 Metod və endpoint                                        Məqsəd

 POST /auth/google                                        Google tokenini yoxlamaq və sessiya yaratmaq

 GET/PATCH /me                                            Profil məlumatını oxumaq və yeniləmək

 GET /categories                                          Aktiv kateqoriya ağacını qaytarmaq

 POST /requests                                           Yeni sorğu yaratmaq

 GET /requests                                            İcazə və filtrlərə uyğun sorğuları siyahılamaq

 GET/PATCH /requests/{id}                                 Sorğu detalı və redaktəsi

 POST /requests/{id}/close                                Sorğunu bağlamaq

 POST /requests/{id}/offers                               Təklif yaratmaq

 GET /requests/{id}/offers                                Alıcı üçün təklifləri siyahılamaq

 PATCH /offers/{id}                                       Təklifi yeniləmək və ya geri çəkmək

 POST /offers/{id}/accept                                 Təklifi qəbul etmək və söhbət yaratmaq

 POST /offers/{id}/reject                                 Təklifi rədd etmək

 GET /conversations                                       Söhbət siyahısı

 GET/POST /conversations/{id}/messages                    Mesaj tarixçəsi və yeni mesaj

 GET/PATCH /notifications                                 Bildirişlər və oxunma statusu

 POST /reports                                            Şikayət yaratmaq

 POST/DELETE /blocks/{userId}                             İstifadəçini bloklamaq və blokdan çıxarmaq


API-01 — API versiyalanmalıdır: /api/v1.
API-02 — Siyahı endpoint-ləri cursor və ya page əsaslı paginasiya dəstəkləməlidir.
API-03 — Yaradıcı əməliyyatlarda idempotency açarı dəstəklənməlidir.
API-04 — Standart xəta formatı code, message, field_errors və request_id saxlamalıdır.
API-05 — OpenAPI/Swagger sənədləşməsi hazırlanmalıdır.

17. Tövsiyə olunan texniki arxitektura
 Lay                                                      Tövsiyə

 Mobil tətbiq                                             React Native və Expo, TypeScript

 Admin panel                                              Next.js, TypeScript, responsiv web

 Backend                                                  Node.js, NestJS və ya strukturlaşdırılmış Express/Fastify

 Məlumat bazası                                           PostgreSQL; Supabase idarə olunan xidmət kimi istifadə oluna




## Mənbə səhifə 12

 Lay                                                        Tövsiyə

                                                            bilər

 Autentifikasiya                                            Supabase Auth; Google OAuth, Sign in with Apple və e-poçt
                                                            OTP; server tərəfdə token yoxlaması

 Realtime                                                   Supabase Realtime və ya WebSocket

 Media                                                      Supabase Storage və ya S3-uyğun storage; signed URL

 Push                                                       Expo Notifications və ya birbaşa FCM/APNs

 Backend hostinq                                            Render; worker tələb edən işlər üçün ayrıca background worker

 Monitorinq                                                 Sentry, strukturlaşdırılmış loglar, health endpoint


Arxitektura modul monolit kimi başlamalıdır. İstifadəçi, sorğu, təklif, mesaj, bildiriş və moderasiya ayrıca
modullar olmalı, lakin erkən mərhələdə mikroservisə bölünməməlidir.

18. Təhlükəsizlik və məxfilik
SEC-01 — Bütün trafik HTTPS üzərindən aparılmalıdır.
SEC-02 — Server hər əməliyyatda obyekt sahibliyini və rol icazəsini yoxlamalıdır; mobil tətbiqdə gizlətmək kifayət
  deyil.
SEC-03 — Rate limit giriş, sorğu, təklif, mesaj və şikayət endpoint-lərinə tətbiq edilməlidir.
SEC-04 — Media yükləmədə MIME, ölçü və zərərli fayl yoxlanmalıdır.
SEC-05 — Şəxsi məlumatlar minimum həcmdə saxlanmalı; token və sirrlər loglara yazılmamalıdır.
SEC-06 — Database səviyyəsində Row Level Security istifadə olunarsa, siyasətlər avtomatlaşdırılmış testlərlə
  yoxlanmalıdır.
SEC-07 — Admin üçün iki mərhələli giriş tövsiyə edilir.
SEC-08 — Backup, bərpa və məlumat silmə proseduru sənədləşdirilməlidir.
SEC-09 — Məxfilik siyasəti, istifadə şərtləri və qadağan məhsullar siyahısı tətbiqdən əlçatan olmalıdır.

19. Qeyri-funksional tələblər
 Sahə                                                       Hədəf

 Performans                                                 API sorğularının 95%-i normal yükdə 500 ms-dən sürətli; media
                                                            istisna

 Mobil açılış                                               Normal cihazda əsas ekranın istifadəyə hazır olması 3 saniyədən
                                                            az

 Əlçatanlıq                                                 Mətn kontrastı, dinamik font və ekran oxuyucu üçün əsas WCAG
                                                            2.1 AA prinsipləri

 Uyğunluq                                                   Son iki əsas iOS versiyası və Android 10+

 Miqyas                                                     İlkin olaraq 100 min istifadəçi və pik 1 000 paralel sessiya üçün
                                                            üfüqi genişlənə bilən quruluş




## Mənbə səhifə 13

 Sahə                                                           Hədəf

 Etibarlılıq                                                    Aylıq 99.5% xidmət əlçatanlığı hədəfi

 Lokalizasiya                                                   MVP Azərbaycan dili; mətnlər koddan ayrılmalı, RU/EN üçün
                                                                hazır olmalıdır

 Müşahidə                                                       Xəta, gecikmə, queue və push uğursuzluğu üçün xəbərdarlıq




20. Analitika və əsas göstəricilər
 Göstərici                                                      Tərif

 Sorğu aktivləşmə faizi                                         Qeydiyyatdan sonra ilk sorğunu yaradan alıcıların faizi

 İlk təklifə qədər vaxt                                         Sorğu dərcindən ilk uyğun təklifə qədər median vaxt

 Cavab alan sorğu faizi                                         Ən azı bir təklif alan aktiv sorğular

 Qəbul faizi                                                    Ən azı bir təklifi qəbul edilən sorğular

 Satıcı cavab faizi                                             Baxdığı uyğun sorğular içində təklif göndərdiklərinin faizi

 Mesajdan razılaşmaya keçid                                     Qəbul edilmiş təkliflər içində tamamlandı kimi işarələnənlər

 Retention                                                      D1, D7 və D30 geri qayıdan istifadəçi faizi

 Şikayət faizi                                                  1 000 sorğu/təklif/mesaja düşən şikayət sayı


    request_started, request_published, offer_sent, offer_viewed, offer_accepted, offer_rejected,
     conversation_started, message_sent, request_closed və report_created hadisələri analitikaya
     göndərilməlidir.
    Analitikada e-poçt və mesaj mətni kimi şəxsi məlumat saxlanmamalıdır.

21. Gəlir modeli
İlk mərhələdə alıcı üçün əsas istifadə pulsuz qalmalıdır. Platforma kifayət qədər satıcı və uğurlu sorğu
toplamadan satış komissiyasına keçmək tövsiyə edilmir.
 Model                                 Tətbiq üsulu                                     Mərhələ

 Pulsuz satıcı                         Məhdud gündəlik təklif sayı                      MVP

 VIP təklif                            Təklif siyahısında vurğulanma; alıcı             MVP sonrası
                                       seçiminə təsir edən süni üstünlük
                                       verilməməlidir

 Satıcı paketi                         Yüksək limit, prioritet bildiriş, statistika     MVP sonrası

 Biznes profili                        Təsdiq nişanı, komanda, mağaza və                MVP sonrası
                                       kataloq

 Reklam                                Kateqoriyaya uyğun, aydın reklam nişanlı         Böyümə mərhələsi
                                       yerləşdirmə




## Mənbə səhifə 14

 Model                                   Tətbiq üsulu                              Mərhələ

 Komissiya                               Yalnız platformadaxili ödəniş və ölçülə   Gələcək
                                         bilən satış olduqda




22. MVP mərhələləri və prioritet
 Mərhələ                                 Nəticə                                    Əsas işlər

 0. Məhsul dizaynı                       Təsdiqlənmiş prototip                     User flow, wireframe, UI kit, kliklənən
                                                                                   prototip, istifadəçi testi

 1. Baza                                 İşlək hesab və kateqoriya                 Auth, profil, rejim, kateqoriya, admin
                                                                                   bazası

 2. Marketplace                          Sorğu və təklif dövrü                     Sorğu CRUD, uyğunluq, təklif, statuslar,
                                                                                   media

 3. Ünsiyyət                             Qəbuldan sonrakı əlaqə                    Bildiriş, realtime chat, bloklama, şikayət

 4. Pilot                                Məhdud real istifadə                      Analitika, moderasiya, səhv düzəlişi,
                                                                                   performans, store hazırlığı


Pilot bir anda bütün kateqoriyalarla deyil, 2–3 yüksək tələbatlı kateqoriya və məhdud şəhərlə başlanmalıdır.
Məqsəd “sorğuya cavab gəlmir” problemini azaltmaqdır.

23. Qəbul meyarları
AC-01 — Yeni istifadəçi Google ilə daxil olub 3 dəqiqədən az vaxtda ilk sorğunu yarada bilir.
AC-02 — Kateqoriyalı sorğu həmin kateqoriyanı seçmiş aktiv satıcının uyğun sorğular siyahısında görünür.
AC-03 — Satıcı təklif göndərdikdə alıcı ən gec 30 saniyə ərzində tətbiqdaxili bildiriş alır; push infrastrukturu
  işləkdirsə push da gəlir.
AC-04 — Alıcı təklifi qəbul etdikdə hər iki tərəf eyni söhbət otağına daxil olur.
AC-05 — Təklif rədd edildikdə satıcı standart bildiriş alır və təklif statusu bütün ekranlarda uyğun yenilənir.
AC-06 — Bloklanan istifadəçi yeni mesaj və təklif göndərə bilmir.
AC-07 — İstifadəçi yalnız öz sorğusunu və təklifini redaktə edə bilir.
AC-08 — Admin şikayəti araşdırıb qərar verə və qərarın audit qeydini görə bilir.
AC-09 — Tətbiq offline olduqda məlumat itkisi yaratmır; istifadəçiyə əlaqə vəziyyətini aydın göstərir.
AC-10 — Kritik axınlar iOS və Android-də avtomatlaşdırılmış və manual testdən keçir.

24. Test planı
    Unit test: qiymət, status keçidi, uyğunluq və icazə qaydaları.
    Integration test: auth, database, storage, push və realtime.
    E2E test: qeydiyyat → sorğu → təklif → qəbul → mesaj → bağlama.
    Security test: IDOR, rate limit, icazəsiz media, token və admin rolları.
    Load test: sorğu lentinin oxunması, toplu bildiriş və mesajlaşma.
    Store test: permission mətnləri, hesab silmə, privacy linkləri və crash-free başlanğıc.



## Mənbə səhifə 15

25. Açıq qərarlar
 Mövzu                                                  Məhsul sahibinin qərarı

 İlkin kateqoriyalar                                    Pilotda hansı 2–3 kateqoriya açılacaq?

 İlkin coğrafiya                                        Yalnız Bakı, bütün Azərbaycan, yoxsa seçilmiş şəhərlər?

 Sorğu görünürlüğü                                      Qonaqlar sorğuları məhdud şəkildə görə biləcəkmi?

 Təklif limiti                                          Pulsuz satıcı gündə neçə təklif göndərə bilər?

 Sual ver funksiyası                                    Təklif qəbulundan əvvəl məhdud chat açılacaqmı?

 Telefon paylaşımı                                      Avtomatik maskalama tətbiq ediləcəkmi?

 Reytinq                                                Yalnız alıcı satıcını, yoxsa hər iki tərəf bir-birini
                                                        qiymətləndirəcək?

 Biznes yoxlaması                                       VÖEN manual, avtomatik və ya üçüncü tərəflə yoxlanacaq?

 Ödəniş                                                 İlk kommersiya funksiyası VIP təklif, paket, yoxsa reklam
                                                        olacaq?




26. Yekun məhsul qərarı
NəAxtarıram üçün ən doğru başlanğıc modeli vahid hesab, iki rejim, alıcı sorğusu və kateqoriyaya uyğun satıcı
təklifidir. MVP-nin uğuru funksiyaların çoxluğundan deyil, alıcının sorğusuna qısa müddətdə keyfiyyətli cavab
gəlməsindən asılıdır. Buna görə pilot kateqoriyaların seçilməsi, aktiv satıcıların əvvəlcədən cəlb edilməsi və
bildirişlərin düzgün işləməsi layihənin əsas prioritetləri olmalıdır.






## Mənbə səhifə 16

27. App Store və Google Play uyğunluğu
Bu bölmədəki tələblər əlavə tövsiyə deyil, mobil tətbiqin mağazalara təqdim edilməsindən əvvəl tamamlanmalı
məcburi buraxılış şərtləridir. Qaydalar dəyişə bildiyi üçün hər release-dən əvvəl Apple App Review Guidelines
və Google Play Developer Policies yenidən yoxlanmalıdır.

27.1. Giriş və hesab sistemi
STORE-AUTH-01 — iOS versiyasında Google və ya başqa sosial giriş varsa, Sign in with Apple ekvivalent seçim
  kimi təqdim edilməlidir.
STORE-AUTH-02 — Apple ilə giriş istifadəçinin real e-poçtunu gizlətməsi və relay e-poçt ünvanı ilə işləməyi
  dəstəkləməlidir.
STORE-AUTH-03 — Google, Apple və e-poçtla yaradılan eyni istifadəçiyə aid hesabların təhlükəsiz birləşdirilməsi
  üçün ayrıca axın olmalıdır; avtomatik e-poçt uyğunlaşdırması hesab ələ keçirməyə səbəb olmamalıdır.
STORE-AUTH-04 — Giriş düymələri platforma brend qaydalarına uyğun olmalı və Apple düyməsi
  gizlədilməməlidir.
STORE-AUTH-05 — Reviewer üçün müddəti bitməyən alıcı və satıcı test hesabları və ya tam funksional demo
  rejim hazırlanmalıdır.

27.2. Hesab və məlumatların silinməsi
STORE-DEL-01 — Profil → Parametrlər → Hesabı sil yolu asan tapılmalı və hesabın yalnız deaktiv edilməsini
  deyil, tam silinmə tələbini başlatmalıdır.
STORE-DEL-02 — Google Play üçün giriş tələb etməyən, açıq HTTPS web səhifəsində hesab və məlumatların
  silinməsi tələb forması olmalıdır.
STORE-DEL-03 — Silinmə zamanı profil, sorğu, təklif, media, mesaj, push tokeni və digər şəxsi məlumatlar
  silinməli və ya hüquqi/antifraud səbəblə saxlanırsa anonimləşdirilməli və istifadəçiyə açıqlanmalıdır.
STORE-DEL-04 — Apple hesabı silinirsə, Sign in with Apple tokeninin ləğvi backend tərəfindən icra edilməlidir.
STORE-DEL-05 — Sistem silinmənin gözlənilən müddətini göstərməli və tamamlandıqda istifadəçiyə e-poçtla
  təsdiq göndərməlidir.

27.3. İstifadəçi məzmunu və moderasiya
 Obyekt                               Məcburi əməliyyatlar                       Admin nəticəsi

 Sorğu                                Şikayət et, gizlət, istifadəçini blokla    Yoxla, gizlət/sil, xəbərdarlıq və ya ban

 Təklif                               Şikayət et, rədd et, istifadəçini blokla   Təklifi gizlət/sil, limit və ya ban

 Mesaj                                Mesajı şikayət et, söhbəti blokla          Snapshot-u yoxla, istifadəçini
                                                                                 məhdudlaşdır

 Profil/rəy                           Şikayət et, blokla                         Profil/rəyi gizlət, təsdiqi ləğv et



STORE-UGC-01 — İstifadəçi ilk məzmununu yaratmazdan əvvəl İstifadə şərtləri və İcma qaydalarını aktiv razılıqla
  qəbul etməlidir.
STORE-UGC-02 — Mətn, şəkil və profil məlumatları avtomatik risk filtri və zəruri olduqda manual moderasiyadan
  keçməlidir.
STORE-UGC-03 — Şikayət edilən məzmunun dəyişməz snapshot-u, şikayət səbəbi, vaxtı və qərar tarixçəsi
  saxlanmalıdır.


## Mənbə səhifə 17

STORE-UGC-04 — Təcili və yüksək riskli şikayətlər üçün növbə və operativ cavab SLA-sı olmalıdır; App Store
  təqdimatı üçün komandanın 24 saatlıq reaksiya prosesi hazırlanmalıdır.
STORE-UGC-05 — Bloklanan istifadəçilər qarşılıqlı profil, təklif və mesaj əlaqəsi yarada bilməməlidir.

27.4. Qadağan məhsul və davranışlar
Aşağıdakı kateqoriyalar İstifadə şərtlərində qadağan edilməli, avtomatik filtrdə saxlanmalı və admin paneldə
idarə olunan risk lüğəti ilə yoxlanmalıdır:
 Qrup                                                     Nümunələr

 Silah və təhlükəli vasitələr                             Silah, sursat, partlayıcı, qanunsuz müdafiə vasitələri

 Narkotik və nəzarətli maddələr                           Narkotik, psixotrop maddə, qanunsuz reseptli dərman

 Saxta və oğurlanmış mallar                               Saxta sənəd, kontrafakt, oğurlanmış məhsul, oğurlanmış hesab

 Cinsi və istismar məzmunu                                Pornoqrafiya, yetkinlik yaşına çatmayanlarla bağlı istismar
                                                          materialı

 Qumar və maliyyə sui-istifadəsi                          Qanunsuz mərc, piramida, dələduzluq və pul yuma xidmətləri

 Şəxsi və təhlükəli məlumat                               Başqasının şəxsi məlumatı, hesab məlumatı, zərərli proqram və
                                                          izləmə aləti

 Digər qanunsuz mallar                                    Qanunla və mağaza siyasəti ilə qadağan olunan bütün digər
                                                          məhsullar



STORE-BAN-01 — “Digər / Bilmirəm” kateqoriyası risk yoxlamasından keçmədən avtomatik dərc edilməməlidir.
STORE-BAN-02 — Risk balı yüksək məzmun “Moderasiya” statusuna keçirilməli və istifadəçiyə yoxlanıldığı
  bildirilməlidir.
STORE-BAN-03 — Qadağan məzmun filtri tək söz siyahısı ilə məhdudlaşmamalı; yazılış variantları, şəkil
  yoxlaması, istifadəçi tarixçəsi və şikayət siqnalları nəzərə alınmalıdır.

27.5. Məxfilik və mağaza açıqlamaları
STORE-PRIV-01 — Privacy Policy tətbiq daxilində və hər iki mağaza səhifəsində açıq HTTPS URL ilə təqdim
  edilməli, PDF və ya giriş tələb edən səhifə olmamalıdır.
STORE-PRIV-02 — Privacy Policy ad, e-poçt, avatar, məkan, media, sorğu, təklif, mesaj, cihaz identifikatoru, push
  tokeni, analitika və crash məlumatlarının istifadəsini açıqlamalıdır.
STORE-PRIV-03 — App Store Privacy Labels və Google Play Data Safety cavabları kodun və bütün üçüncü tərəf
  SDK-ların real məlumat davranışı ilə eyni olmalıdır.
STORE-PRIV-04 — Məlumat saxlanma müddəti, silinmə üsulu, paylaşma tərəfləri və məxfilik əlaqə ünvanı
  sənəddə göstərilməlidir.
STORE-PRIV-05 — Supabase, Sentry, Firebase/FCM, Expo və əlavə olunan digər SDK-lar release-dən əvvəl
  məlumat toplama auditi keçməlidir.
STORE-PRIV-06 — İstifadəçi Terms, Privacy Policy, Community Rules, Prohibited Items və Delete Account
  səhifələrinə profil və giriş ekranından çata bilməlidir.






## Mənbə səhifə 18

27.6. Cihaz icazələri
 İcazə                                Tətbiq qaydası                               Alternativ

 Şəkillər                             iOS/Android sistem Photo Picker; yalnız      Kamera ilə yeni şəkil
                                      seçilən fayllar

 Kamera                               Yalnız “Kamera ilə çək” əməliyyatında        Qalereyadan seçim
                                      soruşulur

 Bildiriş                             Fayda izah edildikdən sonra sistem icazəsi   Tətbiqdaxili bildiriş mərkəzi

 Lokasiya                             Yalnız istifadəçi “Cari yerim” seçəndə       Şəhər/rayonu əl ilə seçmək

 Mikrofon/kontakt                     MVP-də tələb edilmir                         İcazə manifestə əlavə olunmur



STORE-PERM-01 — İcazə istifadəçinin həmin funksiyanı çağırdığı anda istənməli; tətbiq açılan kimi toplu icazə
  sorğusu göstərilməməlidir.
STORE-PERM-02 — İcazə rədd ediləndə əsas tətbiq işləməli və uyğun manual alternativ təqdim olunmalıdır.
STORE-PERM-03 — Android-də Photo Picker kifayət etdiyi müddətdə READ_MEDIA_IMAGES/VIDEO kimi
  geniş qalereya icazələri tələb edilməməlidir.
STORE-PERM-04 — Background location, kontaktlar, zəng jurnalı, SMS və bütün fayllara giriş MVP
  manifestində olmamalıdır.

27.7. Ödəniş və monetizasiya uyğunluğu
 Ödəniş                               Kateqoriya                                   Tələb

 Fiziki məhsul və fiziki xidmət       Tətbiqdən kənarda istifadə olunur            Uyğun kart/ödəmə üsulu; Store IAP deyil

 VIP təklif və boost                  Rəqəmsal tətbiqdaxili üstünlük               iOS In-App Purchase, Android Play
                                                                                   Billing

 Premium satıcı paketi                Rəqəmsal funksiya/abunə                      iOS In-App Purchase, Android Play
                                                                                   Billing

 Reklamsız versiya                    Rəqəmsal funksiya                            iOS In-App Purchase, Android Play
                                                                                   Billing

 Biznes analitikası                   Tətbiqdaxili rəqəmsal xidmət                 Store billing və abunə qaydaları



STORE-PAY-01 — MVP-də mağaza billing inteqrasiyası hazır deyilsə, bütün rəqəmsal premium funksiyalar
  gizlədilməli və xarici ödənişə yönləndirən düymə/link göstərilməməlidir.
STORE-PAY-02 — Abunə ekranında qiymət, müddət, avtomatik yenilənmə, alınan imkanlar, ləğv üsulu və restore
  purchases göstərilməlidir.
STORE-PAY-03 — Fiziki məhsul üçün platformanın escrow və ya ödəniş vasitəçiliyi gələcəkdə əlavə edilərsə,
  hüquqi, vergi, refund və dələduzluq tələbləri ayrıca analiz edilməlidir.

27.8. Mobil keyfiyyət və reviewer hazırlığı
STORE-REV-01 — Tətbiq sadəcə WebView qabığı olmamalı; native naviqasiya, push, Photo Picker, realtime
  mesajlaşma, deep link və düzgün offline/xəta vəziyyətləri olmalıdır.



## Mənbə səhifə 19

STORE-REV-02 — Mağazaya göndərilən build-də placeholder, test linki, natamam ekran, işləməyən düymə və boş
  məcburi məzmun olmamalıdır.
STORE-REV-03 — Backend, storage, push və test hesabları bütün review müddətində fasiləsiz işləməlidir.
STORE-REV-04 — Review Notes bölməsində alıcı və satıcı axını, rejim dəyişməsi, sorğu, təklif, qəbul, mesaj,
  şikayət və hesab silmə addımları yazılmalıdır.
STORE-REV-05 — Reviewer üçün əvvəlcədən sorğu, təklif və mesaj nümunələri olan alıcı və satıcı hesabları
  təqdim edilməlidir.
STORE-REV-06 — Store təsviri, screenshot, yaş reytinqi, kateqoriya və Data Safety/Privacy cavabları tətbiqin real
  funksiyalarına uyğun olmalıdır.

27.9. Google Play test tələbi
STORE-GP-01 — Şəxsi Play Console hesabı 13 noyabr 2023-dən sonra yaradılıbsa, production girişindən əvvəl ən
  azı 12 opt-in testçi ilə 14 gün fasiləsiz closed test planlaşdırılmalıdır.
STORE-GP-02 — Closed test-dən əvvəl internal test aparılmalı; crash, ANR, login, sorğu, təklif, push, chat və
  hesab silmə real cihazlarda yoxlanmalıdır.
STORE-GP-03 — Production access müraciətində testçilərin rəyi, görülən düzəlişlər və tətbiqin hazır olma
  əsaslandırması faktiki məlumatlarla yazılmalıdır.

27.10. Mağazaya təqdimetmədən əvvəl buraxılış qapısı
Aşağıdakı bütün bəndlər “Keçdi” olmadan production submission edilməməlidir:
 Yoxlama                                                  Qəbul şərti

 Login                                                    Google, Apple və e-poçt girişləri real cihazda işləyir

 Hesab silmə                                              Tətbiqdaxili və web silmə axını işləyir; məlumat nəticəsi
                                                          yoxlanıb

 UGC təhlükəsizliyi                                       Şikayət, blok, filtr, snapshot və admin qərarı end-to-end işləyir

 Sənədlər                                                 Privacy, Terms, Community Rules, Prohibited Items və Delete
                                                          Account URL-ləri açılır

 Məlumat açıqlaması                                       Privacy Labels və Data Safety SDK auditinə uyğundur

 İcazələr                                                 Manifestdə yalnız zəruri icazələr var; rədd ssenarilərində tətbiq
                                                          işləyir

 Ödəniş                                                   Rəqəmsal funksiyalar Store billing ilədir və ya build-də yoxdur

 Demo/reviewer                                            Test hesabları, məzmun və Review Notes tamdır

 Stabillik                                                Kritik crash yoxdur; əsas E2E ssenarilər iOS və Android-də keçib

 Metadata                                                 Ad, ikon, screenshot, təsvir, yaş reytinqi və support URL-ləri
                                                          tamdır



27.11. Əlavə qəbul meyarları
AC-STORE-01 — iOS-da yeni istifadəçi Apple ilə daxil olub e-poçtunu gizlədərək hesab yarada bilir.
AC-STORE-02 — İstifadəçi hesab silməni tətbiqdən başladır və açıq web səhifəsindən də tələb göndərə bilir.



## Mənbə səhifə 20

AC-STORE-03 — Şikayət edilən sorğu admin növbəsində snapshot və reporter məlumatı ilə görünür.
AC-STORE-04 — Bloklanan istifadəçidən yeni mesaj və təklif qəbul edilmir.
AC-STORE-05 — Qadağan söz və yüksək riskli “Digər” sorğusu avtomatik aktivləşmir, moderasiyaya düşür.
AC-STORE-06 — Şəkil seçimi geniş qalereya icazəsi olmadan sistem Photo Picker ilə işləyir.
AC-STORE-07 — Lokasiya icazəsi rədd ediləndə şəhər və rayon əl ilə seçilə bilir.
AC-STORE-08 — Store billing olmayan build-də VIP, boost və premium ödəniş çağırışı görünmür.
AC-STORE-09 — Reviewer hesabları ilə sorğu → təklif → qəbul → mesaj → şikayət → hesab silmə ssenarisi tam
  yerinə yetirilir.





