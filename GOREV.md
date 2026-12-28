# Görev: "Çıkarken" (geçici ad)

Evden veya bir yerden çıkarken hep bir şey unutan insanlar için telefon uygulaması. Kullanıcı yerlerini ekler, her yer için yanına alacaklarını yazar, çıkarken tek bakışta kontrol eder.

## Kullanıcının isteği
"Dışarı çıkacakken hep bir şeyler unutanlar için olsun. Konumlara göre yanına ne alacaklarını yazsın, sonra çıkacakken bakabilsin."

## Temel akış
1. Yer ekle: Ev, Okul, Antrenman gibi. Konumu "buradayım" düğmesiyle veya haritadan/elle seç. Konum vermek istemeyen de uygulamayı tam kullanabilmeli.
2. Gidilecek yere göre liste: "Antrenmana gidiyorum" -> ayakkabı, su, havlu. Her çıkışta gerekenler (telefon, anahtar, cüzdan) ayrı bir "her zaman" listesinde dursun ve otomatik eklensin.
3. Çıkış ekranı: uygulama açılınca neredeyse oraya göre başlar, nereye gittiğini tek dokunuşla sorar, büyük maddeler gösterir. Kapıda, tek elle, 5 saniyede bitmeli.
4. Dönüş: gidilen yerden ayrılırken "geri almayı unutma" listesi (ayakkabı, şarj aleti).
5. Gün ve saat kuralı: örneğin salı günü beden eşyası.
6. İşaretler bir sonraki çıkışta kendiliğinden sıfırlanır.

## Teknik karar
- Telefona yüklenebilen, çevrimdışı çalışan web uygulaması (PWA). Kullanıcının telefonu iPhone. Sunucu, hesap, reklam ve takip yok; konum ve listeler sadece telefonda kalır. Dışa/içe aktarma ile yedek olsun.
- Dürüst sınır: web uygulaması arka planda konum izleyemez, evden çıkınca kendiliğinden bildirim atamaz. Bunu yapıyormuş gibi gösterme. Çözüm: iPhone Kestirmeler'de "Evden ayrılınca bu adresi aç" otomasyonu için uygulama içinde resimli/adımlı kısa anlatım ve doğrudan çıkış ekranını açan bağlantı (ör. ?cikis=ev). Kestirmeler'in güncel adımlarını belgelerden doğrula.
- Harita kullanırsan anahtarsız ve kullanım şartlarına uygun olsun, atfı göster. Haritasız da çalışsın.
- Türkçe ve İngilizce.

## Tasarım
- Profesyonel ve kendine özgü; hazır şablon gibi durmasın. Uygun tasarım yeteneklerinden (skill) yararlan.
- 320-430 px telefon öncelikli, açık ve koyu tema, büyük dokunma alanları, erişilebilir, az animasyon tercihine saygı.
- Metinler kısa ve sade Türkçe. Boş ekranlar ne yapılacağını söylesin, hazır liste önerileri olsun.

## Çalışma şekli
- Sorular için bekleme: kullanıcı antrenmanda. Makul kararı kendin ver, sonunda yaz.
- Önce kısa PLAN.md, sonra çalışan en küçük sürüm, sonra geliştirme. Her adımda DEVAM.md'yi güncelle (PC kararsız, çökebilir).
- Klasör: C:\Users\pc\Projects\cikarken. Yerel git deposu ve yerel commit serbest. GitHub deposu açma, push etme, yayınlama YOK; onları kullanıcı onaylar.
- Diğer projelere dokunma, sistem ayarı değiştirme. Arkada virüs taraması (clamscan) ve iki Claude oturumu çalışıyor: onları kapatma, PC'yi yeniden başlatma, aynı anda en fazla 2 ağır iş.
- Mantık için otomatik testler yaz (konum eşleme, gün kuralı, sıfırlama, yedek). Ekranları gerçek tarayıcıda telefon boyutunda aç, görüntülerine bak. Sahte konumla dene. Açtığın tarayıcıları kapat.
- Gerçek iPhone'da denenmeyeni açıkça "denenmedi" diye yaz.

## Bitince
Sohbete kısa Türkçe rapor: ne çalışıyor, ne denenmedi, nasıl açılır, ekran görüntülerinin yolu, 2-3 isim önerisi. Yayınlama sorusunu en sonda tek soru olarak sor.
