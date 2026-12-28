// Hazır listeler. "*" ile biten madde dönüşte geri alınır.
import { makeItem, makePlace } from './core.js';

export const KIND_NAME = {
  ev: ['Ev', 'Home'], okul: ['Okul', 'School'], is: ['İş', 'Work'], antrenman: ['Antrenman', 'Practice'], salon: ['Spor salonu', 'Gym'], market: ['Market', 'Shop'], seyahat: ['Seyahat', 'Trip'], kutuphane: ['Kütüphane', 'Library'], doktor: ['Doktor', 'Doctor'], diger: ['Başka', 'Other'],
};
export const ALWAYS = [['Telefon', 'Phone'], ['Anahtar', 'Keys'], ['Cüzdan', 'Wallet'], ['Kulaklık', 'Headphones'], ['Kimlik', 'ID'], ['Ulaşım kartı', 'Transit card'], ['Gözlük', 'Glasses'], ['İlaç', 'Medicine']];
export const ALWAYS_ON = 3; // ilk üçü seçili gelir

const B = {
  ev: { bring: [['Ekmek', 'Bread']], leave: [['Ocağı kapat', 'Turn off the stove'], ['Işıkları kapat', 'Turn off the lights'], ['Pencereleri kapat', 'Close the windows'], ['Çöpü al', 'Take out the trash'], ['Ütüyü fişten çek', 'Unplug the iron'], ['Kapıyı kilitle', 'Lock the door']] },
  okul: { bring: [['Çanta*', 'Backpack*'], ['Kitap ve defter', 'Books and notebooks'], ['Kalem', 'Pen'], ['Su', 'Water'], ['Öğrenci kartı', 'Student card'], ['Ödev', 'Homework'], ['Beslenme', 'Lunch'], ['Beden eşyası*', 'PE kit*'], ['Şarj aleti*', 'Charger*']], leave: [] },
  is: { bring: [['Laptop*', 'Laptop*'], ['Şarj aleti*', 'Charger*'], ['Giriş kartı*', 'Work badge*'], ['Su', 'Water'], ['Öğle yemeği', 'Lunch'], ['Defter*', 'Notebook*']], leave: [] },
  antrenman: { bring: [['Spor ayakkabısı*', 'Trainers*'], ['Su*', 'Water*'], ['Havlu*', 'Towel*'], ['Forma*', 'Jersey*'], ['Yedek tişört*', 'Spare T-shirt*'], ['Çorap*', 'Socks*'], ['Top*', 'Ball*']], leave: [] },
  salon: { bring: [['Spor ayakkabısı*', 'Trainers*'], ['Havlu*', 'Towel*'], ['Su*', 'Water*'], ['Üyelik kartı*', 'Membership card*'], ['Dolap kilidi*', 'Padlock*'], ['Yedek tişört*', 'Spare T-shirt*']], leave: [] },
  market: { bring: [['Alışveriş listesi', 'Shopping list'], ['Bez çanta*', 'Shopping bags*'], ['Banka kartı*', 'Bank card*']], leave: [] },
  seyahat: { bring: [['Kimlik*', 'ID*'], ['Bilet', 'Ticket'], ['Şarj aleti*', 'Charger*'], ['Powerbank*', 'Power bank*'], ['Diş fırçası*', 'Toothbrush*'], ['İlaç*', 'Medicine*'], ['Yedek kıyafet*', 'Spare clothes*'], ['Pasaport*', 'Passport*']], leave: [] },
  kutuphane: { bring: [['Kitap*', 'Books*'], ['Kalem*', 'Pen*'], ['Kulaklık*', 'Headphones*'], ['Üyelik kartı*', 'Library card*'], ['Su*', 'Water*']], leave: [] },
  doktor: { bring: [['Kimlik*', 'ID*'], ['Tahlil sonuçları*', 'Test results*'], ['İlaç listesi*', 'Medication list*']], leave: [] },
  diger: { bring: [['Su', 'Water'], ['Şarj aleti*', 'Charger*'], ['Şemsiye*', 'Umbrella*'], ['Hediye', 'Gift']], leave: [] },
};
const START = { ev: 1, okul: 4, is: 4, antrenman: 3, salon: 4, market: 2, seyahat: 5, kutuphane: 3, doktor: 2, diger: 0 };
const idx = (lang) => (lang === 'en' ? 1 : 0);
const parse = (s) => ({ name: s.replace('*', ''), back: s.endsWith('*') });

export const kindName = (kind, lang) => KIND_NAME[kind][idx(lang)];
export const alwaysNames = (lang) => ALWAYS.map((x) => x[idx(lang)]);
export const suggestions = (kind, list, lang) => (list === 'always' ? ALWAYS : B[kind][list]).map((x) => parse(x[idx(lang)]));

/** Hazır listeyle yeni yer. Evde "gelirken" boş başlar, bir çıkış kontrolü gelir. */
export function presetPlace(kind, lang, name) {
  const p = makePlace(name || kindName(kind, lang), kind);
  const which = kind === 'ev' ? 'leave' : 'bring';
  p[which] = suggestions(kind, which, lang).slice(0, START[kind]).map((s) => makeItem(s.name, { back: s.back }));
  return p;
}
