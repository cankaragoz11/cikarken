# Çıkarken: plan

**Ne:** Evden veya bir yerden çıkarken eşya unutanlar için telefon uygulaması (kurulabilir, çevrimdışı PWA). Sunucu, hesap, takip yok.

## Ürün kararları
- Her yerin iki listesi var: **Buraya gelirken** (yanına al) ve **Buradan çıkarken** (ocağı kapat gibi). "Dönüşte geri al" işaretli madde, o yerden çıkarken kendiliğinden listelenir.
- Bir çıkış = bulunduğun yerin çıkış listesi + geri alınacaklar + gidilen yer(ler)in listesi + Her zaman listesi. Aynı adlı madde bir kez görünür.
- Birden çok durak: okul + antrenman aynı çıkışta. Taşınan eşya eve dönene kadar hatırlanır.
- Konum şart değil. Konum yoksa son gidilen yer, o da yoksa ev varsayılır; tek dokunuşla değişir.
- İşaretler yalnızca o çıkışa aittir: çıkınca, 3 saat geçince veya başka yerdeysen sıfırlanır.
- iPhone'da ana ekrandaki uygulama ile Safari ayrı depolama kullanır; Kestirmeler bağlantısı Safari'de açılır. Bu yüzden bağlantı listelerin kopyasını `#` kısmında taşır (sunucuya gitmez, konum içermez). Ana öneri ise bağlantı değil, listeyi doğrudan "Bildirimi Göster" ile göstermek.

## Tasarım
- Fikir: alet panosu + acil çıkış levhası. Alınacaklar koyu levha; alınca levha kalkar, altından çıkış yeşili görünür. Ekran tamamen yeşilse çıkabilirsin.
- Tek hareket: parmağı sağdaki işaret sütunundan aşağı kaydırınca maddeler sırayla işaretlenir.
- Yazı: Overpass (yol levhası soyundan). Simgeler: Phosphor fill (MIT).

## Teknik
- Derleme yok: düz HTML/CSS/ES modülleri. Mantık `js/core.js` içinde saf fonksiyonlar, `node --test` ile sınanır.
- Harita: Leaflet (dosyası projede) + OpenStreetMap, yalnızca kullanıcı haritayı açınca. Kutucuklar önceden indirilmez.

## Adımlar
1. Varlıklar + mantık + testler
2. Çalışan en küçük sürüm (yer, liste, çıkış)
3. Harita, yedek, Kestirmeler anlatımı, İngilizce
4. Tarayıcı testi ve ekran görüntüleri, düzeltmeler
