// Madde adından simge seçer. Kelime başı eşleşir; '=' ile başlayan kökler tam kelime ister. İlk uyan kazanır.
import { norm } from './core.js';

export const KIND_ICON = { ev: 'house', okul: 'graduation-cap', is: 'briefcase', antrenman: 'basketball', salon: 'barbell', market: 'shopping-cart', seyahat: 'suitcase-rolling', kutuphane: 'books', doktor: 'stethoscope', diger: 'map-pin' };

const RULES = [
  ['plug-charging', 'sarj', 'charger', 'kablo', 'cable', 'adaptor', 'adapter'],
  ['battery-charging', 'powerbank', 'power bank', 'batarya', 'battery'],
  ['oven', 'ocak', 'ocag', 'firin', 'stove', 'oven'],
  ['lightbulb', 'isik', 'isig', 'lamba', 'light'],
  ['plug', 'utu', 'iron', '=fis'],
  ['television', 'televizyon', '=tv'],
  ['squares-four', 'pencere', 'pencereler', 'window'],
  ['lock-key', 'kapi', 'kilit', 'lock', 'door'],
  ['trash', '=cop', 'trash', 'garbage', 'rubbish'],
  ['drop', '=su', 'water', 'matara', 'suluk'],
  ['identification-card', 'kimlik', 'ogrenci kart', 'personel kart', 'giris kart', 'uyelik', '=id', 'badge', 'membership', 'student card', 'ehliyet', 'driving'],
  ['bus', 'istanbulkart', 'ulasim', 'akbil', 'otobus', 'transit', '=bus'],
  ['ticket', 'bilet', 'ticket'],
  ['globe', 'pasaport', 'passport'],
  ['credit-card', 'kart', 'banka', 'card', 'kredi'],
  ['car', 'araba', 'ruhsat', '=car'],
  ['key', 'anahtar', 'key'],
  ['device-mobile', 'telefon', 'phone', 'mobile'],
  ['wallet', 'cuzdan', 'wallet'],
  ['money', 'para', 'nakit', 'cash', 'money'],
  ['headphones', 'kulaklik', 'airpods', 'headphone', 'earphone', 'earbud'],
  ['sneaker', 'ayakkabi', 'krampon', 'shoe', 'sneaker', 'trainers', 'boots'],
  ['towel', 'havlu', 'towel'],
  ['t-shirt', 'beden', 'esofman', 'forma', 'tisort', 'kiyafet', 'camasir', 'pe kit', 'clothes', 'shirt', 'jersey', 'underwear', '=kit'],
  ['sock', 'corap', 'sock'],
  ['hoodie', 'mont', 'ceket', 'hirka', 'jacket', 'coat', 'hoodie', 'kazak'],
  ['tote', 'poset', 'bez canta', 'tote', 'shopping bag', 'bags'],
  ['backpack', 'canta', 'bag', 'backpack'],
  ['laptop', 'bilgisayar', 'laptop', 'tablet', 'ipad'],
  ['note-pencil', 'odev', 'homework', 'alisveris listesi', 'liste', '=list'],
  ['notebook', 'defter', 'notebook', 'ajanda'],
  ['book', 'kitap', 'book'],
  ['pencil', 'kalem', 'pencil', '=pen', 'silgi'],
  ['umbrella', 'semsiye', 'umbrella', 'yagmurluk'],
  ['sunglasses', 'gunes gozlug', 'sunglass'],
  ['eyeglasses', 'gozluk', 'lens', 'glasses'],
  ['pill', 'ilac', 'vitamin', 'medicine', 'pill', 'meds', 'medication'],
  ['first-aid-kit', 'tahlil', 'rapor', 'recete', 'results', 'prescription', 'yara bandi'],
  ['fork-knife', 'yemek', 'beslenme', 'ogle', 'sandvic', 'lunch', 'food', 'atistirmalik', 'snack'],
  ['basketball', '=top', '=ball', 'basketbol'],
  ['tooth', '=dis', 'tooth'],
  ['sun', 'gunes krem', 'sunscreen'],
  ['watch', 'saat', 'watch'],
  ['dog', 'tasma', 'kopek', 'leash', 'dog'],
  ['gift', 'hediye', 'gift', 'present'],
  ['lock', 'dolap kilidi', 'padlock'],
];

export function iconFor(name) {
  const n = norm(name), words = n.split(' ');
  let best = null, len = 0;
  for (const [icon, ...stems] of RULES) {
    for (const s of stems) {
      const hit = s.includes(' ') ? n.includes(s) : words.some((w) => (s[0] === '=' ? w === s.slice(1) : w.startsWith(s)));
      if (hit && s.includes(' ') && s.length > len) { best = icon; len = s.length; } // çok kelimeli kural daha özgül
      else if (hit && !best) best = icon;
    }
  }
  return best || 'tag';
}
export const USED = [...new Set([...RULES.map((r) => r[0]), ...Object.values(KIND_ICON), 'tag',
  'person-simple-run', 'gear-six', 'list-checks', 'check-fat', 'plus', 'x', 'caret-right', 'caret-down', 'arrow-left', 'arrow-counter-clockwise', 'clock', 'calendar-dots', 'copy', 'share', 'export', 'download-simple', 'upload-simple', 'crosshair-simple', 'map-pin', 'bell-ringing', 'link', 'info', 'warning', 'arrow-up', 'arrow-down', 'repeat', 'magic-wand', 'arrow-u-down-left', 'pencil-simple'])];
