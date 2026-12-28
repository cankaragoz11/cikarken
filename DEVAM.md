# DEVAM (son: 2026-12-28)
Durum: v1.2.1 yayında: https://cankaragoz11.github.io/cikarken/ (public repo cankaragoz11/cikarken, Pages main /). main'e push = yayın.
- [x] Mantık + testler (`npm test`)
- [x] Arayüz, harita, yedek, Kestirmeler anlatımı, İngilizce, çevrimdışı
- [x] Chromium senaryoları (`npm run e2e`) ve WebKit kısa denemesi
- [x] v1.1: "Aklıma geldi" ve "Geçen sefer işaretsiz kaldı"
- [x] v1.2: önceden hazırlık (st.prep) ve üst üste 3 kez alınmayanı çıkarma önerisi
- [x] WebKit 27.2 denemesi, yeni özellikler dahil (`node tests/webkit.mjs`)
- [ ] Gerçek iPhone'da deneme
- [ ] Kestirmeler adımlarını gerçek iOS 27'de Türkçe düğme adlarıyla doğrula
- [ ] İsim kararı

Notlar: dosya değiştirince `npm run sw` çalıştır. iOS'ta Safari ile ana ekran uygulamasının deposu ayrı; `webapp://` güvenilir değil, bu yüzden bağlantı listeleri `#l=` içinde taşır.
