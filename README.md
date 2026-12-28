# Çıkarken

**Aç: https://cankaragoz11.github.io/cikarken/**

Evden ya da başka bir yerden çıkarken hep bir şey unutanlar için telefon uygulaması. Nereye gittiğine dokunursun, yanına alacakların büyük levhalar halinde çıkar; aldıkça yeşile döner. Ekran tamamen yeşilse çıkabilirsin.

- Her yer için ayrı liste, her çıkışta gerekenler için "Her zaman" listesi
- Konum kayıtlıysa nerede olduğunu kendisi anlar; konum vermeden de tam çalışır
- "Aklıma geldi": bir sonraki çıkış için tek seferlik not, alınca silinir
- "Önceden hazırla": çantanı akşam işaretle, ertesi gün liste işaretli gelsin
- Üst üste 3 kez alınmayan maddeyi listeden çıkarmayı önerir
- Geçen sefer işaretsiz kalanı listede söyler
- Dönüşte geri alınacaklar, gün ve saat kuralı, aynı çıkışta birden çok durak
- Çevrimdışı çalışır. Hesap, sunucu, reklam, takip yok
- Türkçe ve İngilizce, açık ve koyu tema

## Bilgisayarda aç
`BASLAT.bat` dosyasına çift tıkla ya da `npm start` yaz, sonra http://localhost:4173 adresini aç. Node.js 20+ yeter, kurulum gerekmez.

iPhone'a kurmak için yukarıdaki adresi Safari'de aç, Paylaş > "Ana Ekrana Ekle". Konum ve çevrimdışı çalışma **https** ister. Klasör olduğu gibi herhangi bir statik barındırmaya konabilir.

## Sınırlar
Web uygulaması arka planda konum izleyemez ve çıkınca kendiliğinden bildirim atamaz. Ayarlar > "Çıkınca kendiliğinden hatırlat" bölümü bunu iPhone Kestirmeler ile kurmayı anlatır. Bağlantı biçimi: `?cikis=ev` (nereden) ve isteğe bağlı `&git=okul` (nereye). `#l=` kısmı listelerin kopyasıdır; koordinat içermez ve sunucuya gönderilmez.

## Geliştirme
| Komut | İş |
| --- | --- |
| `npm test` | Mantık, metin ve sürüm testleri |
| `npm run sw` | Dosya değişince çevrimdışı listesini yeniler (test bunu denetler) |
| `npm run e2e` | Chromium'da telefon boyutunda senaryolar, görüntüler `docs/ekran` içine. Parça parça: `node tests/e2e.mjs 1/3` |
| `node tests/webkit.mjs` | Safari motoruyla kısa deneme |

`js/core.js` bütün kuralları içerir ve DOM kullanmaz. `js/ui/` ekranlardır.

Üçüncü taraf: Leaflet (BSD-2), Phosphor Icons (MIT), Overpass (OFL). Harita © OpenStreetMap katkıcıları.
