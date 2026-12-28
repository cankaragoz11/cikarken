# DEVAM (son: 2026-12-28)
Durum: v1.0.0 yerelde bitti ve denendi. Yayınlanmadı, push edilmedi (kullanıcı onayı gerek).
- [x] Mantık + testler (`npm test`)
- [x] Arayüz, harita, yedek, Kestirmeler anlatımı, İngilizce, çevrimdışı
- [x] Chromium senaryoları (`npm run e2e`) ve WebKit kısa denemesi
- [ ] Gerçek iPhone'da deneme: https adres gerekir (yayın sonrası)
- [ ] Kestirmeler adımlarını gerçek iOS 27'de Türkçe düğme adlarıyla doğrula
- [ ] İsim kararı

Notlar: dosya değiştirince `npm run sw` çalıştır. iOS'ta Safari ile ana ekran uygulamasının deposu ayrı; `webapp://` güvenilir değil, bu yüzden bağlantı listeleri `#l=` içinde taşır.
