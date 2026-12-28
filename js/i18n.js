// Her satır [Türkçe, English]. {x} yer tutucudur.
export const STR = {
  appName: ['Çıkarken', 'Çıkarken'],
  // Gezinme
  navExit: ['Çıkış', 'Leave'], navLists: ['Listeler', 'Lists'], navSettings: ['Ayarlar', 'Settings'],
  back: ['Geri', 'Back'], close: ['Kapat', 'Close'], done: ['Tamam', 'Done'], undo: ['Geri al', 'Undo'], cancel: ['Vazgeç', 'Cancel'], add: ['Ekle', 'Add'], remove: ['Sil', 'Delete'], skip: ['Şimdi değil', 'Not now'], copy: ['Kopyala', 'Copy'], copied: ['Kopyalandı', 'Copied'],
  // İlk açılış
  obTitle: ['Kapıda bir bak, öyle çık.', 'One look at the door, then go.'],
  obLead: ['Nerelere gidiyorsun? Seç, hazır listeyle başla. Sonra değiştirirsin.', 'Where do you go? Pick some and start with ready-made lists. You can change them later.'],
  obAlways: ['Hangileri her çıkışta yanında olmalı?', 'What should be with you every time?'],
  obAlwaysLead: ['Bunlar her listeye kendiliğinden eklenir.', 'These are added to every list for you.'],
  obNext: ['Devam', 'Continue'], obStart: ['Başla', 'Start'],
  obPrivacy: ['Hesap yok. Listelerin yalnız bu telefonda durur.', 'No account. Your lists stay on this phone only.'],
  obInstall: ['Önce ana ekrana ekle', 'Add it to your Home Screen first'],
  obInstallWhy: ['iPhone, Safari ile ana ekrandaki uygulamanın listelerini ayrı saklar. Burada hazırladığın liste oraya geçmez.', 'iPhone keeps Safari and Home Screen apps apart. Lists you make here will not move over.'],
  obRestore: ['Yedeğim var', 'I have a backup'],
  // Çıkış ekranı
  whereTo: ['Nereye?', 'Where to?'],
  here_ev: ['Evdesin', 'You’re at home'], here_okul: ['Okuldasın', 'You’re at school'], here_is: ['İştesin', 'You’re at work'], here_antrenman: ['Antrenmandasın', 'You’re at practice'], here_salon: ['Spor salonundasın', 'You’re at the gym'], here_market: ['Markettesin', 'You’re at the shop'], here_kutuphane: ['Kütüphanedesin', 'You’re at the library'],
  hereX: ['Buradasın: {x}', 'You’re at {x}'], hereOut: ['Kayıtlı bir yerde değilsin', 'You’re not at a saved place'], hereNone: ['Neredesin?', 'Where are you?'],
  whyGps: ['Konumundan bulundu', 'Found from your location'], whyTrip: ['Son gittiğin yer', 'The last place you went'], whyHome: ['Konum kapalı, ev varsayıldı', 'Location is off, assuming home'], whyManual: ['Sen seçtin', 'You picked this'], whyOutside: ['Dokunup yer seçebilirsin', 'Tap to pick a place'], whyFinding: ['Konumuna bakılıyor', 'Checking your location'], whyLink: ['Bağlantıdan açıldı', 'Opened from a link'], whyBad: ['Konum alınamadı, tahmin edildi', 'No location, this is a guess'],
  pickHere: ['Şu an neredesin?', 'Where are you now?'], somewhereElse: ['Başka bir yer', 'Somewhere else'],
  useLoc: ['Konumumu kullan', 'Use my location'],
  elsewhere: ['Başka bir yer', 'Somewhere else'], elsewhereSub: ['Yalnız her zaman gerekenler', 'Just the everyday things'],
  nItems: ['{n} madde', '{n} items'], nItems1: ['1 madde', '1 item'], noItems: ['Liste boş', 'Empty list'],
  carrying: ['Yanındakiler: {x}. Çıkarken listede olacak.', 'You brought: {x}. They’ll be on the list when you leave.'],
  resume: ['Yarım kalan listeye dön: {x}', 'Back to your open list: {x}'],
  quick: ['Aklıma geldi', 'Quick note'], quickWhat: ['Ne alacaksın?', 'What do you need to take?'], quickWhere: ['Nereye giderken?', 'When going where?'], quickAny: ['Fark etmez', 'Anywhere'],
  quickHint: ['Bir sonraki çıkışında listede çıkar, alınca silinir.', 'It shows on the list next time you leave, and goes away once you take it.'], quickDone: ['Eklendi: {x}', 'Added: {x}'],
  alreadyRule: ['Bu zaten listede, ama yalnız şu zaman çıkıyor: {x}', 'That’s already on the list, but it only shows: {x}'],
  missedLast: ['Geçen sefer işaretsiz kaldı', 'Not ticked last time'],
  prep: ['Önceden hazırla', 'Pack ahead'], prepDay: ['Hangi gün için?', 'For which day?'], prepStart: ['Listeyi aç', 'Open the list'], prepOpen: ['Hazırlık: {x}, {d}', 'Packing: {x}, {d}'],
  prepHint: ['{d} için hazırlık. Çantaya koyduklarını işaretle; o gün {x} listesinde işaretli gelirler.', '{d}: tick what’s in your bag; it will already be ticked on the {x} list that day.'],
  prepRest: ['{n} tanesi sonraya kalsın', 'Leave {n} for later'], prepDone: ['Çanta hazır', 'Bag is packed'], prepSaved: ['Kaydedildi: {x}, {d}', 'Saved: {x}, {d}'], prepDrop: ['Hazırlığı sil', 'Discard packing'], prepGone: ['Hazırlık silindi', 'Packing discarded'],
  prepLeft: ['Önceden hazırlandı, {n} kaldı', 'Packed ahead, {n} left'], prepAll: ['Çanta hazır', 'Bag is packed'], hiddenThatDay: ['O gün gerekmiyor: {x}', 'Not needed that day: {x}'],
  today: ['bugün', 'today'], tomorrow: ['yarın', 'tomorrow'],
  unusedTitle: ['Bunlar gerekiyor mu?', 'Do you still need these?'], unusedText: ['Son çıkışlarda hep işaretsiz kaldı.', 'Left unticked on your last few trips.'], unusedDrop: ['Listeden çıkar: {x}', 'Remove from the list: {x}'],
  homeEmpty: ['Önce gittiğin yerleri ekle.', 'First, add the places you go.'],
  saveHomeTitle: ['Konumunu kaydet: {x}', 'Save the location: {x}'],
  saveHomeText: ['Şu an oradaysan bir kez kaydet. Uygulama orada olduğunu sonra kendisi anlar.', 'If you’re there now, save it once. The app will know when you’re there.'],
  saveHere: ['Buradayım, kaydet', 'I’m here, save it'],
  linkMode: ['Bu, listenin bağlantıdaki kopyası. Değişiklik için ana ekrandaki uygulamayı aç.', 'This is the copy inside the link. To make changes, open the app on your Home Screen.'],
  // Liste ekranı
  secBack: ['Geri al', 'Take back with you'], secLeave: ['Çıkmadan', 'Before you go'], secAlways: ['Her zaman', 'Always'], secExtra: ['Bu seferlik', 'Just this time'],
  left: ['{n} kaldı', '{n} left'], allSet: ['Hepsi tamam', 'All set'],
  go: ['Çık', 'Go'], goMissing: ['{n} eksikle çık', 'Go without {n}'],
  addStop: ['Sonra {x}', 'Then {x}'], addExtra: ['Bir şey ekle', 'Add something'],
  addTitle: ['Listeye ekle', 'Add to the list'], addPlaceholder: ['Ör. kütüphane kitabı', 'e.g. library book'],
  addOnce: ['Bu seferlik', 'Just this time'], addKeep: ['Hep kalsın: {x}', 'Keep in {x}'],
  hiddenToday: ['Şu an gerekmiyor: {x}', 'Not needed now: {x}'],
  runEmpty: ['Bu çıkış için bir şey yazılmamış.', 'Nothing on the list for this trip.'],
  runEmptyHint: ['Aşağıdan ekleyebilir ya da böyle çıkabilirsin.', 'Add something below, or just go.'],
  slideTip: ['Parmağını sağdaki halkalardan aşağı kaydır, hepsini tek seferde işaretle.', 'Slide your thumb down the rings on the right to tick them all in one go.'],
  goodToGo: ['Çıkabilirsin.', 'Good to go.'], leftBehind: ['Bunlar kaldı', 'Left behind'],
  takeBack: ['{x} çıkışında geri al', 'Bring back from {x}'], takeBackHint: ['Oradan ayrılırken uygulamayı aç, listede olacaklar.', 'Open the app as you leave there; these will be on the list.'],
  backToList: ['Listeye dön', 'Back to the list'],
  // Listeler
  listsTitle: ['Listeler', 'Lists'], alwaysTitle: ['Her zaman', 'Always'], alwaysSub: ['Her çıkışta eklenir', 'Added every time'],
  addPlace: ['Yer ekle', 'Add a place'], noLoc: ['Konumu yok', 'No location'], hasLoc: ['Konumu kayıtlı', 'Location saved'],
  bringTitle: ['Buraya gelirken al', 'Take when coming here'], bringHome: ['Eve gelirken al', 'Take when coming home'], leaveTitle: ['Buradan çıkmadan bak', 'Check before leaving here'],
  bringEmpty: ['Buraya gelirken ne gerekir? Yaz ya da aşağıdakilere dokun.', 'What do you need here? Type it or tap one below.'], leaveEmpty: ['Çıkmadan bakılacak bir şey var mı? Ocak, pencere gibi.', 'Anything to check before you leave? Stove, windows…'], alwaysEmpty: ['Telefon, anahtar, cüzdan gibi hep gerekenleri yaz.', 'Add the things you always need: phone, keys, wallet.'],
  addItem: ['Madde ekle', 'Add an item'], already: ['Bu zaten listede', 'That’s already on the list'], full: ['Liste dolu', 'The list is full'],
  placeName: ['Yerin adı', 'Name of the place'], placeKind: ['Türü', 'Type'], placeLoc: ['Konumu', 'Location'],
  locOptional: ['İstersen ekle. Eklersen uygulama burada olduğunu kendisi anlar.', 'Optional. With it, the app knows when you’re here.'],
  imHere: ['Buradayım', 'I’m here'], fromMap: ['Haritadan seç', 'Pick on a map'], clearLoc: ['Konumu sil', 'Remove location'], radius: ['Alan: {n} m', 'Area: {n} m'],
  locSaved: ['Konum kaydedildi (±{n} m)', 'Location saved (±{n} m)'], locRough: ['Konum çok kaba (±{n} m). Pencere kenarında dene ya da haritadan seç.', 'Location is too rough (±{n} m). Try near a window or pick on the map.'],
  locDenied: ['Konum izni kapalı. Telefonun Ayarlar bölümünden aç ya da haritadan seç.', 'Location is blocked. Turn it on in your phone’s settings or pick on the map.'], locFail: ['Konum alınamadı. Haritadan seçebilirsin.', 'Couldn’t get your location. You can pick on the map.'], locNeedsHttps: ['Konum yalnız güvenli (https) adreste çalışır. Haritadan seçebilirsin.', 'Location only works on a secure (https) address. You can pick on the map.'],
  deletePlace: ['Bu yeri sil', 'Delete this place'], placeDeleted: ['{x} silindi', '{x} deleted'], itemDeleted: ['{x} silindi', '{x} deleted'], nameNeeded: ['Bir ad yaz', 'Enter a name'],
  // Madde ayarı
  itemTitle: ['Maddeyi düzenle', 'Edit item'], itemName: ['Adı', 'Name'], itemDays: ['Hangi günler?', 'Which days?'], everyDay: ['Seçmezsen her gün', 'None selected means every day'], itemTime: ['Yalnız şu saatlerde çıkarken', 'Only when leaving between'], timeFrom: ['Başlangıç', 'From'], timeTo: ['Bitiş', 'To'],
  itemBack: ['Dönüşte geri al', 'Bring it back'], itemBackSub: ['Bu yerden çıkarken listede çıkar', 'Shows on the list when you leave this place'], itemOnce: ['Bir seferlik', 'One time only'], itemOnceSub: ['Alınca listeden silinir', 'Removed once you take it'],
  moveUp: ['Yukarı taşı', 'Move up'], moveDown: ['Aşağı taşı', 'Move down'], tagBack: ['geri al', 'bring back'], tagOnce: ['bir seferlik', 'one time'],
  // Harita
  mapTitle: ['Haritadan seç', 'Pick on a map'], mapHint: ['Haritayı kaydır, iğne yerin üstüne gelsin.', 'Move the map until the pin is on the place.'], mapPick: ['Burayı seç', 'Use this spot'],
  mapPaste: ['Ya da koordinat yapıştır', 'Or paste coordinates'], mapPastePh: ['41.0082, 28.9784', '41.0082, 28.9784'], mapPasteBad: ['Bunun içinde koordinat bulunamadı', 'No coordinates found in that'],
  mapPrivacy: ['Harita OpenStreetMap’ten gelir; baktığın bölgeyi o sunucu görür.', 'The map comes from OpenStreetMap; that server sees the area you view.'], mapOff: ['Harita için internet gerekiyor. Koordinat yapıştırabilirsin.', 'The map needs internet. You can paste coordinates instead.'],
  zoomIn: ['Yakınlaş', 'Zoom in'], zoomOut: ['Uzaklaş', 'Zoom out'],
  // Ayarlar
  setTitle: ['Ayarlar', 'Settings'], setLang: ['Dil', 'Language'], setTheme: ['Görünüm', 'Appearance'], thAuto: ['Telefona uy', 'Match phone'], thLight: ['Açık', 'Light'], thDark: ['Koyu', 'Dark'],
  setLoc: ['Açılışta konumuma bak', 'Check my location on open'], setLocSub: ['Yalnız uygulama açıkken. Konum telefondan çıkmaz.', 'Only while the app is open. It never leaves the phone.'],
  setAuto: ['Çıkınca kendiliğinden hatırlat', 'Remind me when I leave'], setAutoSub: ['iPhone Kestirmeler ile, 2 dakika', 'With iPhone Shortcuts, 2 minutes'],
  setInstall: ['Ana ekrana ekle', 'Add to Home Screen'], setInstallSub: ['Uygulama gibi açılır, internetsiz çalışır', 'Opens like an app, works offline'],
  setBackup: ['Yedek', 'Backup'], backupText: ['Listelerin yalnız bu telefonda. Ara sıra yedek al. Dosyada kayıtlı yerlerin konumu da bulunur.', 'Your lists live only on this phone. Save a backup now and then. The file includes your saved locations.'], backupSave: ['Yedek al', 'Save backup'], backupLoad: ['Yedekten yükle', 'Load backup'], backupShared: ['Yedek hazır', 'Backup ready'],
  restoreTitle: ['Bu yedek yüklensin mi?', 'Load this backup?'], restoreText: ['{p} yer ve {n} madde var. Şimdiki listelerinin yerine geçer.', 'It has {p} places and {n} items. It replaces your current lists.'], restoreDo: ['Yükle', 'Load'], restored: ['Yedek yüklendi', 'Backup loaded'],
  errJson: ['Bu dosya okunamadı. Uygulamadan aldığın .json yedeğini seç.', 'Couldn’t read that file. Choose the .json backup from this app.'], errFormat: ['Bu dosya bu uygulamanın yedeği değil.', 'That file isn’t a backup from this app.'], errNewer: ['Yedek daha yeni bir sürümden. Önce uygulamayı güncelle.', 'This backup is from a newer version. Update the app first.'], errSave: ['Kaydedilemedi. Telefonun depolaması dolu olabilir.', 'Couldn’t save. Your phone’s storage may be full.'],
  wipe: ['Her şeyi sil', 'Delete everything'], wipeTitle: ['Bütün listeler silinsin mi?', 'Delete all lists?'], wipeText: ['Yedeğin yoksa geri getirilemez.', 'Without a backup, this can’t be undone.'],
  about: ['Reklam, hesap ve takip yok. Harita verisi © OpenStreetMap katkıcıları. Yazı: Overpass. Simgeler: Phosphor.', 'No ads, accounts or tracking. Map data © OpenStreetMap contributors. Typeface: Overpass. Icons: Phosphor.'], version: ['Sürüm {x}', 'Version {x}'],
  updateReady: ['Yeni sürüm hazır', 'A new version is ready'], reload: ['Yenile', 'Reload'],
  // Ana ekrana ekleme
  insTitle: ['Ana ekrana ekle', 'Add to Home Screen'], ins1: ['Safari’de Paylaş düğmesine dokun.', 'In Safari, tap the Share button.'], ins2: ['“Ana Ekrana Ekle”yi seç.', 'Choose “Add to Home Screen”.'], ins3: ['“Web Uygulaması Olarak Aç” açık kalsın, “Ekle”ye dokun.', 'Leave “Open as Web App” on and tap “Add”.'], ins4: ['Bundan sonra uygulamayı ana ekrandaki simgeden aç.', 'From now on, open the app from its icon.'], insAndroid: ['Tarayıcı menüsünden “Ana ekrana ekle” ya da “Uygulamayı yükle”yi seç.', 'In the browser menu, choose “Add to Home screen” or “Install app”.'], insBtn: ['Yükle', 'Install'], insDone: ['Zaten ana ekrandan açtın.', 'You’re already using the installed app.'],
  // Kestirmeler
  auTitle: ['Çıkınca hatırlat', 'Remind me when I leave'],
  auLead: ['Bu uygulama arka planda konumunu izleyemez ve kendi başına bildirim atamaz. Ama iPhone’daki Kestirmeler, bir yerden ayrıldığında listeni gösterebilir. Bir kez kurarsın.', 'This app can’t follow your location in the background or send alerts by itself. But Shortcuts on your iPhone can show your list when you leave a place. You set it up once.'],
  auPlace: ['Nereden ayrılınca?', 'Leaving where?'], auHow: ['Ne olsun?', 'What should happen?'], auNotify: ['Bildirim göster', 'Show a notification'], auNotifySub: ['Önerilen. Liste kilit ekranında görünür, internet gerekmez.', 'Recommended. The list shows on the lock screen, no internet needed.'], auOpen: ['Listeyi aç', 'Open the list'], auOpenSub: ['Safari’de açılır. Listenin kopyası bağlantının içinde taşınır.', 'Opens in Safari. The link carries a copy of your list.'],
  auTo: ['Nereye gittiğini sorsun mu?', 'Ask where you’re going?'], auAsk: ['Sorsun', 'Yes, ask'], auWhich: ['Nereye gidişin yazılsın?', 'Lists for which places?'], auAll: ['Hepsi', 'All'],
  auIos: ['iPhone sürümün', 'Your iPhone version'], ios27: ['iOS 27', 'iOS 27'], ios26: ['iOS 26 ve öncesi', 'iOS 26 or earlier'],
  auText: ['Bildirim metni', 'Notification text'], auLink: ['Bağlantı', 'Link'], auCopyText: ['Metni kopyala', 'Copy text'], auCopyLink: ['Bağlantıyı kopyala', 'Copy link'], auTry: ['Bağlantıyı dene', 'Try the link'],
  auSteps: ['Adımlar', 'Steps'],
  s27a: ['Kestirmeler’i aç, sağ üstteki + ile yeni kestirme başlat.', 'Open Shortcuts and tap + to start a new shortcut.'], s27b: ['Otomasyon’a dokun, “Ayrıldığımda”yı seç.', 'Tap Automation, then choose “Leave”.'],
  s26a: ['Kestirmeler’i aç, Otomasyon sekmesine geç, + işaretine dokun.', 'Open Shortcuts, go to the Automation tab and tap +.'], s26b: ['“Ayrıldığımda”yı seç.', 'Choose “Leave”.'],
  sLoc: ['Konum için “Seç”e dokun, {x} adresini bul. Mavi daireyi küçük tut. Zaman: Herhangi Biri.', 'Tap “Choose” for the location and find {x}. Keep the blue circle small. Time: Any.'],
  sNotify: ['“Bildirimi Göster” işlemini ekle, kopyaladığın metni içine yapıştır.', 'Add the “Show Notification” action and paste the text you copied.'], sOpen: ['“URL’yi Aç” işlemini ekle, kopyaladığın bağlantıyı içine yapıştır.', 'Add the “Open URLs” action and paste the link you copied.'],
  s27z: ['Bilgi (i) düğmesinden Gizlilik’i aç, kilitliyken çalışmasına izin ver.', 'Tap the info (i) button, open Privacy and turn on “Allow Running When Locked”.'], s26z: ['“Çalıştırmadan Önce Sor”u kapat. Bazı sürümlerde bunun yerine “Hemen Çalıştır” yazar.', 'Turn off “Ask Before Running”. Some versions show “Run Immediately” instead.'],
  s26done: ['Bitti’ye dokun.', 'Tap Done.'],
  auNotes: ['Bilmen gerekenler', 'Good to know'],
  auN1: ['Hatırlatma, sen biraz uzaklaşınca gelir; kapıdayken değil. Kapıya bir NFC etiketi yapıştırıp aynı işlemi “NFC” başlatıcısıyla kurarsan daha çıkmadan görürsün.', 'The reminder comes once you’re a little way off, not at the door. Stick an NFC tag by the door and use the “NFC” trigger to see it before you go.'],
  auN2: ['Listeni değiştirince metni ya da bağlantıyı yeniden kopyala; Kestirmeler’deki kopya kendiliğinden güncellenmez.', 'When you change your list, copy the text or link again. The one in Shortcuts doesn’t update by itself.'],
  auN3: ['Çizimler temsilidir. Adımlar Apple’ın kılavuzundan; düğme adları sürüme göre biraz değişebilir.', 'Drawings are simplified. Steps follow Apple’s guide; button names can differ a little by version.'],
  auNoPlace: ['Önce bir yer ekle.', 'Add a place first.'],
  mNew: ['Yeni Kestirme', 'New Shortcut'], mAuto: ['Otomasyon', 'Automation'], mLeave: ['Ayrıldığımda', 'Leave'], mArrive: ['Vardığımda', 'Arrive'], mTime: ['Günün Belirli Bir Saati', 'Time of Day'], mNotify: ['Bildirimi Göster', 'Show Notification'], mOpen: ['URL’yi Aç', 'Open URLs'], mLocked: ['Kilitliyken çalışsın', 'Allow Running When Locked'], mAsk: ['Çalıştırmadan Önce Sor', 'Ask Before Running'], mPrivacy: ['Gizlilik', 'Privacy'], mAny: ['Herhangi Biri', 'Any Time'],
};
export const DAYS = { tr: ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'], en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] };
export const DAYS_LONG = { tr: ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'], en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] };

let cur = 'tr';
export const setLang = (l) => { cur = l === 'en' ? 'en' : 'tr'; };
export const lang = () => cur;
export function t(key, vars) {
  const s = STR[key]?.[cur === 'en' ? 1 : 0];
  if (s === undefined) throw new Error('i18n: ' + key);
  return vars ? s.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m)) : s;
}
export const count = (n) => (n === 0 ? t('noItems') : n === 1 ? t('nItems1') : t('nItems', { n }));
/** "2026-12-29" -> "yarın" ya da "Çarşamba"; cap: cümle başı için "Yarın" */
export function dayText(key, now, cap = false) {
  const gap = Math.round((new Date(`${key}T12:00`) - new Date(now).setHours(12, 0, 0, 0)) / 864e5);
  const s = gap === 0 ? t('today') : gap === 1 ? t('tomorrow') : DAYS_LONG[cur][new Date(`${key}T12:00`).getDay()];
  return cap ? s[0].toLocaleUpperCase(cur) + s.slice(1) : s;
}
/** "Sal, Per 07:00-09:00" */
export function ruleText(it) {
  const days = [...it.days].sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7)).map((d) => DAYS[cur][d]).join(', ');
  return [days, it.from && it.to ? `${it.from}-${it.to}` : ''].filter(Boolean).join(' ');
}
