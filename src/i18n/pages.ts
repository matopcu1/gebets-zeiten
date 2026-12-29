/** Texte für die zusätzlichen Seitentypen (Qibla, Monat, Freitag, Länder/Bundesländer, Feiertage, Extras). */
import type { Lang } from './ui';
import { SITE_NAME } from '../config';

type F<A extends unknown[] = [string]> = (...a: A) => string;
export interface QA { q: string; a: string }

export interface PagesText {
  more: F; monthLink: F; jumuaLink: string; qiblaLink: string; ramadanLink: string; icsLink: string; widgetLink: string;
  saveFav: string; savedFav: string; favTitle: string; favOpen: string;
  nearbyTitle: F; nearbyCols: [string, string, string];
  qiblaTeaser: (c: string, deg: string, dir: string) => string; qiblaBtn: string;
  qibla: {
    title: (c: string, deg: string) => string; description: (c: string, deg: string, dir: string, km: string) => string;
    h1: F; breadcrumb: string; how: string; howText: (c: string, deg: string, dir: string) => string;
    faq: (c: string, deg: string, dir: string, km: string) => QA[]; nearbyTitle: string;
  };
  month: {
    title: (c: string, mon: string) => string; description: (c: string, mon: string, f1: string, m1: string, fL: string, mL: string) => string;
    h1: (c: string, mon: string) => string;
    lead: (c: string, mon: string, x: { earliestFajr: string; latestFajr: string; earliestMaghrib: string; latestMaghrib: string; first: string; last: string }) => string;
    prev: string; next: string; overview: string;
  };
  jumua: {
    title: F; description: (c: string, date: string, time: string) => string; h1: F; breadcrumb: string;
    lead: (c: string, date: string, time: string) => string; cols: [string, string, string, string]; info: string; faq: (c: string, time: string) => QA[];
  };
  country: { title: F; description: F; h1: F; lead: (cn: string, n: number) => string; statesTitle: F; topTitle: F; colCity: string };
  state: { title: F; description: (s: string, n: number) => string; h1: F; lead: (s: string, cn: string, n: number) => string; allTitle: F };
  holidays: {
    title: (y: number) => string; description: (y: number, ram: string, fitr: string, adha: string) => string; h1: (y: number) => string;
    lead: (y: number) => string; cols: [string, string, string, string]; names: Record<string, string>; note: string; days: (n: number) => string; past: string; today: string;
    faq: (y: number, ram: string, fitr: string, adha: string) => QA[]; otherYear: (y: number) => string;
  };
  nav: { cities: string; holidays: string; guides: string };
}

const de: PagesText = {
  more: (c) => `Mehr für ${c}`, monthLink: (m) => `Gebetszeiten ${m}`, jumuaLink: 'Freitagsgebet', qiblaLink: 'Qibla-Richtung', ramadanLink: 'Ramadan-Kalender',
  icsLink: 'Kalender abonnieren (.ics)', widgetLink: 'Widget für deine Webseite',
  saveFav: '☆ Als meine Stadt speichern', savedFav: '★ Meine Stadt', favTitle: 'Deine Stadt', favOpen: 'Zur Stadtseite',
  nearbyTitle: (c) => `Gebetszeiten in der Nähe von ${c}`, nearbyCols: ['Ort', 'Entfernung', 'Fajr / Maghrib heute'],
  qiblaTeaser: (c, d, dir) => `Die Qibla liegt von ${c} aus bei <strong>${d}°</strong> (${dir}).`, qiblaBtn: 'Kompass & 3D-Globus öffnen',
  qibla: {
    title: (c, d) => `Qibla-Richtung ${c}: ${d}° – Kompass & Karte`,
    description: (c, d, dir, km) => `Qibla in ${c}: Die Kaaba in Mekka liegt bei ${d}° (${dir}), ${km} km entfernt. Mit Online-Kompass, Handy-Kompass und 3D-Globus.`,
    h1: (c) => `Qibla-Richtung ${c}`, breadcrumb: 'Qibla',
    how: 'So findest du die Qibla',
    howText: (c, d, dir) => `Stelle dich so, dass du nach Norden schaust, und drehe dich dann im Uhrzeigersinn um ${d}° – also grob nach ${dir}. Am Handy kannst du oben den echten Kompass starten: Sobald der Pfeil mit der Kaaba nach oben zeigt, schaust du Richtung Mekka. Die Richtung ist der kürzeste Weg über die Erdkugel (Großkreis) – deshalb weicht sie von einer flachen Landkarte ab.`,
    faq: (c, d, dir, km) => [
      { q: `In welcher Richtung liegt Mekka von ${c}?`, a: `Von ${c} aus liegt die Kaaba bei ${d}° von Norden im Uhrzeigersinn, also Richtung ${dir}.` },
      { q: `Wie weit ist ${c} von Mekka entfernt?`, a: `Die Luftlinie von ${c} zur Kaaba in Mekka beträgt rund ${km} km.` },
      { q: 'Muss ich die Missweisung des Kompasses beachten?', a: 'In Deutschland, Österreich und der Schweiz weicht magnetisch Nord nur um wenige Grad (ca. 2–5° Ost) von geografisch Nord ab. Für das Gebet ist das unbedeutend; Handy-Kompasse gleichen es meist automatisch aus.' },
    ],
    nearbyTitle: 'Qibla in Orten in der Nähe',
  },
  month: {
    title: (c, mon) => `Gebetszeiten ${c} ${mon} – Monatskalender (MWL)`,
    description: (c, mon, f1, m1, fL, mL) => `Gebetszeiten ${c} im ${mon}: Am 1. Fajr ${f1}, Maghrib ${m1} Uhr; am Monatsende Fajr ${fL}, Maghrib ${mL} Uhr. Alle Tage als Tabelle zum Drucken.`,
    h1: (c, mon) => `Gebetszeiten ${c} ${mon}`,
    lead: (c, mon, x) => `Im ${mon} beginnt Fajr in ${c} zwischen <strong>${x.earliestFajr}</strong> und <strong>${x.latestFajr}</strong> Uhr, Maghrib liegt zwischen <strong>${x.earliestMaghrib}</strong> und <strong>${x.latestMaghrib}</strong> Uhr. Die Tabelle zeigt alle Gebetszeiten vom ${x.first} bis ${x.last} nach MWL.`,
    prev: '← Vorheriger Monat', next: 'Nächster Monat →', overview: 'Weitere Monate',
  },
  jumua: {
    title: (c) => `Freitagsgebet ${c} – Uhrzeit der nächsten Jumu'a`,
    description: (c, d, t) => `Freitagsgebet (Jumu'a) in ${c}: Am ${d} beginnt die Dhuhr-Zeit um ${t} Uhr. Uhrzeiten der nächsten 12 Freitage nach MWL.`,
    h1: (c) => `Freitagsgebet ${c}`, breadcrumb: 'Freitagsgebet',
    lead: (c, d, t) => `Das nächste Freitagsgebet (Jumu'a) in ${c} ist am <strong>${d}</strong>. Die Zeit für das Freitagsgebet beginnt mit Dhuhr um <strong>${t}</strong> Uhr.`,
    cols: ['Datum', 'Hidschri', 'Dhuhr / Jumu\u2019a', 'Asr'],
    info: 'Das Freitagsgebet ersetzt am Freitag das Dhuhr-Gebet und wird in der Gemeinschaft in der Moschee mit Predigt (Khutba) verrichtet. Die genaue Uhrzeit der Khutba legt jede Moschee selbst fest – meist kurz nach Beginn der Dhuhr-Zeit.',
    faq: (c, t) => [
      { q: `Wann ist das Freitagsgebet in ${c}?`, a: `Die Zeit für das Freitagsgebet beginnt in ${c} diesen Freitag um ${t} Uhr (Beginn der Dhuhr-Zeit nach MWL). Die Khutba-Uhrzeit legt die jeweilige Moschee fest.` },
      { q: 'Bis wann kann man das Freitagsgebet verrichten?', a: 'Die Zeit des Freitagsgebets entspricht der Dhuhr-Zeit und endet mit Beginn der Asr-Zeit.' },
    ],
  },
  country: {
    title: (cn) => `Gebetszeiten ${cn} – alle Städte & Bundesländer`,
    description: (cn) => `Gebetszeiten heute für alle Städte in ${cn}: Fajr, Dhuhr, Asr, Maghrib und Isha nach MWL – sortiert nach Bundesland, mit Ramadan-Kalender und Qibla.`,
    h1: (cn) => `Gebetszeiten ${cn}`,
    lead: (cn, n) => `Gebetszeiten heute für ${n} Städte in ${cn}, berechnet nach der Muslim World League (MWL). Wähle dein Bundesland oder eine der größten Städte.`,
    statesTitle: (cn) => `Bundesländer in ${cn}`, topTitle: (cn) => `Gebetszeiten heute in den größten Städten in ${cn}`, colCity: 'Stadt',
  },
  state: {
    title: (s) => `Gebetszeiten ${s} – alle Städte heute`,
    description: (s, n) => `Gebetszeiten heute für ${n} Städte in ${s}: Fajr und Maghrib auf einen Blick, mit Links zu Monatskalender, Ramadan und Qibla.`,
    h1: (s) => `Gebetszeiten ${s}`,
    lead: (s, cn, n) => `Gebetszeiten heute für alle ${n} Städte in ${s} (${cn}), berechnet nach MWL.`,
    allTitle: (s) => `Alle Städte in ${s}`,
  },
  holidays: {
    title: (y) => `Islamische Feiertage ${y} – Ramadan, Zuckerfest, Opferfest`,
    description: (y, r, f, a) => `Islamische Feiertage ${y}: Ramadan beginnt am ${r}, Zuckerfest am ${f}, Opferfest am ${a}. Alle Termine mit Hidschri-Datum.`,
    h1: (y) => `Islamische Feiertage ${y}`,
    lead: (y) => `Alle wichtigen islamischen Feiertage und besonderen Nächte im Jahr ${y} – berechnet nach dem Umm-al-Qura-Kalender.`,
    cols: ['Feiertag', 'Datum', 'Hidschri', 'Countdown'],
    names: { newyear: 'Islamisches Neujahr', ashura: 'Aschura', mawlid: 'Mawlid an-Nabi (Geburt des Propheten ﷺ)', isra: 'Isra und Mi\u2019radsch (Miraç Kandili)', barat: 'Laylat al-Bara\u2019a (Berat Kandili)', ramadan: 'Beginn des Ramadan', qadr: 'Laylat al-Qadr (Nacht der Bestimmung, Abend davor)', fitr: 'Eid al-Fitr (Zuckerfest / Ramazan Bayramı)', arafat: 'Tag von Arafat', adha: 'Eid al-Adha (Opferfest / Kurban Bayramı)' },
    note: 'Je nach Mondsichtung und Land können die Daten um einen Tag abweichen. Besondere Nächte beginnen jeweils am Abend vor dem angegebenen Datum.',
    days: (n) => `in ${n} Tagen`, past: 'vorbei', today: 'heute',
    faq: (y, r, f, a) => [
      { q: `Wann beginnt Ramadan ${y}?`, a: `Der Ramadan ${y} beginnt voraussichtlich am ${r}.` },
      { q: `Wann ist das Zuckerfest ${y}?`, a: `Das Zuckerfest (Eid al-Fitr) ${y} ist voraussichtlich am ${f}.` },
      { q: `Wann ist das Opferfest ${y}?`, a: `Das Opferfest (Eid al-Adha) ${y} beginnt voraussichtlich am ${a}.` },
    ],
    otherYear: (y) => `Feiertage ${y}`,
  },
  nav: { cities: 'Städte', holidays: 'Feiertage', guides: 'Ratgeber' },
};

const tr: PagesText = {
  more: (c) => `${c} için daha fazlası`, monthLink: (m) => `${m} namaz vakitleri`, jumuaLink: 'Cuma namazı', qiblaLink: 'Kıble yönü', ramadanLink: 'Ramazan imsakiyesi',
  icsLink: 'Takvime abone ol (.ics)', widgetLink: 'Web siteniz için widget',
  saveFav: '☆ Şehrim olarak kaydet', savedFav: '★ Şehrim', favTitle: 'Şehriniz', favOpen: 'Şehir sayfasına git',
  nearbyTitle: (c) => `${c} yakınındaki namaz vakitleri`, nearbyCols: ['Yer', 'Mesafe', 'Bugün İmsak / Akşam'],
  qiblaTeaser: (c, d, dir) => `${c} için kıble <strong>${d}°</strong> yönündedir (${dir}).`, qiblaBtn: 'Pusula ve 3D küreyi aç',
  qibla: {
    title: (c, d) => `${c} Kıble Yönü: ${d}° – Pusula ve Harita`,
    description: (c, d, dir, km) => `${c} kıble yönü: Kâbe ${d}° (${dir}) yönünde, ${km} km uzaklıkta. Çevrim içi pusula, telefon pusulası ve 3D küre ile.`,
    h1: (c) => `${c} Kıble Yönü`, breadcrumb: 'Kıble',
    how: 'Kıbleyi nasıl bulursunuz',
    howText: (c, d, dir) => `Kuzeye bakın ve saat yönünde ${d}° dönün – yaklaşık olarak ${dir}. Telefonda yukarıdaki gerçek pusulayı başlatabilirsiniz: Kâbe'li ok yukarıyı gösterdiğinde Mekke yönüne bakıyorsunuz. Yön, dünya üzerindeki en kısa yoldur (büyük daire); bu yüzden düz haritadan farklı görünür.`,
    faq: (c, d, dir, km) => [
      { q: `${c} için Mekke hangi yönde?`, a: `${c} için Kâbe kuzeyden saat yönünde ${d}°, yani ${dir} yönündedir.` },
      { q: `${c} Mekke'ye ne kadar uzak?`, a: `${c} ile Mekke'deki Kâbe arasındaki kuş uçuşu mesafe yaklaşık ${km} km'dir.` },
      { q: 'Pusula sapmasını dikkate almalı mıyım?', a: 'Almanya, Avusturya ve İsviçre\u2019de manyetik kuzey coğrafi kuzeyden yalnızca birkaç derece (yaklaşık 2–5° doğu) sapar. Namaz için önemsizdir; telefon pusulaları genellikle otomatik düzeltir.' },
    ],
    nearbyTitle: 'Yakındaki yerlerde kıble',
  },
  month: {
    title: (c, mon) => `${c} Namaz Vakitleri ${mon} – Aylık Takvim`,
    description: (c, mon, f1, m1, fL, mL) => `${c} ${mon} namaz vakitleri: Ayın 1'inde imsak ${f1}, akşam ${m1}; ay sonunda imsak ${fL}, akşam ${mL}. Tüm günler yazdırılabilir tablo olarak.`,
    h1: (c, mon) => `${c} Namaz Vakitleri ${mon}`,
    lead: (c, mon, x) => `${mon} ayında ${c} için imsak <strong>${x.earliestFajr}</strong> ile <strong>${x.latestFajr}</strong>, akşam <strong>${x.earliestMaghrib}</strong> ile <strong>${x.latestMaghrib}</strong> arasındadır. Tablo ${x.first} – ${x.last} arası tüm vakitleri MWL'ye göre gösterir.`,
    prev: '← Önceki ay', next: 'Sonraki ay →', overview: 'Diğer aylar',
  },
  jumua: {
    title: (c) => `${c} Cuma Namazı Vakti`,
    description: (c, d, t) => `${c} cuma namazı: ${d} günü öğle vakti ${t}'de başlar. Önümüzdeki 12 cumanın vakitleri (MWL).`,
    h1: (c) => `${c} Cuma Namazı`, breadcrumb: 'Cuma namazı',
    lead: (c, d, t) => `${c} için bir sonraki cuma namazı <strong>${d}</strong> günüdür. Cuma namazı vakti öğle ile birlikte saat <strong>${t}</strong>'de başlar.`,
    cols: ['Tarih', 'Hicri', 'Öğle / Cuma', 'İkindi'],
    info: 'Cuma namazı cuma günü öğle namazının yerine geçer ve camide hutbe ile cemaatle kılınır. Hutbe saatini her cami kendisi belirler – genellikle öğle vaktinin girmesinden kısa süre sonra.',
    faq: (c, t) => [
      { q: `${c} için cuma namazı ne zaman?`, a: `${c} için bu cuma, cuma namazı vakti saat ${t}'de başlar (MWL'ye göre öğle vakti). Hutbe saatini cami belirler.` },
      { q: 'Cuma namazı ne zamana kadar kılınabilir?', a: 'Cuma namazının vakti öğle vaktidir ve ikindi vaktinin girmesiyle sona erer.' },
    ],
  },
  country: {
    title: (cn) => `${cn} Namaz Vakitleri – Tüm Şehirler`,
    description: (cn) => `${cn}'daki tüm şehirler için bugünkü namaz vakitleri: imsak, öğle, ikindi, akşam ve yatsı (MWL) – eyaletlere göre, Ramazan imsakiyesi ve kıble ile.`,
    h1: (cn) => `${cn} Namaz Vakitleri`,
    lead: (cn, n) => `${cn}'daki ${n} şehir için bugünkü namaz vakitleri, Müslüman Dünya Birliği (MWL) yöntemiyle. Eyaletinizi veya büyük şehirlerden birini seçin.`,
    statesTitle: (cn) => `${cn} eyaletleri`, topTitle: (cn) => `${cn}'nın en büyük şehirlerinde bugünkü vakitler`, colCity: 'Şehir',
  },
  state: {
    title: (s) => `${s} Namaz Vakitleri – Tüm Şehirler`,
    description: (s, n) => `${s} eyaletindeki ${n} şehir için bugünkü namaz vakitleri: imsak ve akşam bir bakışta.`,
    h1: (s) => `${s} Namaz Vakitleri`,
    lead: (s, cn, n) => `${s} (${cn}) eyaletindeki ${n} şehrin bugünkü namaz vakitleri, MWL'ye göre.`,
    allTitle: (s) => `${s} eyaletindeki tüm şehirler`,
  },
  holidays: {
    title: (y) => `${y} Dini Günler ve Bayramlar – Ramazan, Kandiller`,
    description: (y, r, f, a) => `${y} dini günler: Ramazan ${r} günü başlar, Ramazan Bayramı ${f}, Kurban Bayramı ${a}. Tüm kandiller ve hicri tarihler.`,
    h1: (y) => `${y} Dini Günler ve Bayramlar`,
    lead: (y) => `${y} yılındaki tüm önemli dini günler, bayramlar ve kandil geceleri – Ümmü'l-Kurâ takvimine göre.`,
    cols: ['Dini gün', 'Tarih', 'Hicri', 'Kalan'],
    names: { newyear: 'Hicri Yılbaşı', ashura: 'Aşure Günü', mawlid: 'Mevlid Kandili', isra: 'Miraç Kandili', barat: 'Berat Kandili', ramadan: 'Ramazan Başlangıcı', qadr: 'Kadir Gecesi (önceki akşam)', fitr: 'Ramazan Bayramı', arafat: 'Arefe (Kurban)', adha: 'Kurban Bayramı' },
    note: 'Hilal gözlemine ve ülkeye göre tarihler bir gün farklı olabilir. Kandil geceleri belirtilen tarihten önceki akşam başlar.',
    days: (n) => `${n} gün sonra`, past: 'geçti', today: 'bugün',
    faq: (y, r, f, a) => [
      { q: `Ramazan ${y} ne zaman başlıyor?`, a: `Ramazan ${y} muhtemelen ${r} günü başlar.` },
      { q: `Ramazan Bayramı ${y} ne zaman?`, a: `Ramazan Bayramı ${y} muhtemelen ${f} günüdür.` },
      { q: `Kurban Bayramı ${y} ne zaman?`, a: `Kurban Bayramı ${y} muhtemelen ${a} günü başlar.` },
    ],
    otherYear: (y) => `${y} dini günler`,
  },
  nav: { cities: 'Şehirler', holidays: 'Dini günler', guides: 'Rehber' },
};

const ar: PagesText = {
  more: (c) => `المزيد عن ${c}`, monthLink: (m) => `مواقيت الصلاة ${m}`, jumuaLink: 'صلاة الجمعة', qiblaLink: 'اتجاه القبلة', ramadanLink: 'إمساكية رمضان',
  icsLink: 'الاشتراك في التقويم (.ics)', widgetLink: 'أداة لموقعك',
  saveFav: '☆ حفظ كمدينتي', savedFav: '★ مدينتي', favTitle: 'مدينتك', favOpen: 'إلى صفحة المدينة',
  nearbyTitle: (c) => `مواقيت الصلاة بالقرب من ${c}`, nearbyCols: ['المكان', 'المسافة', 'الفجر / المغرب اليوم'],
  qiblaTeaser: (c, d, dir) => `من ${c} تقع القبلة على زاوية <strong><bdi>${d}°</bdi></strong> (${dir}).`, qiblaBtn: 'فتح البوصلة والكرة الأرضية',
  qibla: {
    title: (c, d) => `اتجاه القبلة في ${c}: ${d}° – بوصلة وخريطة`,
    description: (c, d, dir, km) => `اتجاه القبلة في ${c}: الكعبة على زاوية ${d}° (${dir}) وعلى بعد ${km} كم. مع بوصلة على الإنترنت وبوصلة الهاتف وكرة أرضية ثلاثية الأبعاد.`,
    h1: (c) => `اتجاه القبلة في ${c}`, breadcrumb: 'القبلة',
    how: 'كيف تجد القبلة',
    howText: (c, d, dir) => `قف متجهاً نحو الشمال ثم استدر باتجاه عقارب الساعة بمقدار ${d}° – أي تقريباً نحو ${dir}. على الهاتف يمكنك تشغيل البوصلة الحقيقية في الأعلى: عندما يشير السهم مع الكعبة إلى الأعلى فأنت متجه نحو مكة. الاتجاه هو أقصر طريق على الكرة الأرضية، لذلك يختلف عن الخريطة المسطحة.`,
    faq: (c, d, dir, km) => [
      { q: `في أي اتجاه تقع مكة من ${c}؟`, a: `من ${c} تقع الكعبة على زاوية ${d}° من الشمال باتجاه عقارب الساعة، أي نحو ${dir}.` },
      { q: `كم تبعد ${c} عن مكة؟`, a: `المسافة الجوية بين ${c} والكعبة في مكة نحو ${km} كم.` },
      { q: 'هل يجب مراعاة الانحراف المغناطيسي للبوصلة؟', a: 'في ألمانيا والنمسا وسويسرا ينحرف الشمال المغناطيسي بضع درجات فقط (نحو 2–5° شرقاً) عن الشمال الجغرافي، وهذا لا يؤثر على الصلاة، وبوصلات الهواتف تصححه غالباً تلقائياً.' },
    ],
    nearbyTitle: 'القبلة في أماكن قريبة',
  },
  month: {
    title: (c, mon) => `مواقيت الصلاة في ${c} ${mon} – التقويم الشهري`,
    description: (c, mon, f1, m1, fL, mL) => `مواقيت الصلاة في ${c} لشهر ${mon}: في اليوم الأول الفجر ${f1} والمغرب ${m1}، وفي آخر الشهر الفجر ${fL} والمغرب ${mL}. جدول كامل قابل للطباعة.`,
    h1: (c, mon) => `مواقيت الصلاة في ${c} – ${mon}`,
    lead: (c, mon, x) => `في شهر ${mon} يكون الفجر في ${c} بين <strong>${x.earliestFajr}</strong> و<strong>${x.latestFajr}</strong>، والمغرب بين <strong>${x.earliestMaghrib}</strong> و<strong>${x.latestMaghrib}</strong>. يعرض الجدول جميع المواقيت من ${x.first} إلى ${x.last}.`,
    prev: 'الشهر السابق ←', next: '→ الشهر التالي', overview: 'أشهر أخرى',
  },
  jumua: {
    title: (c) => `صلاة الجمعة في ${c} – موعد الجمعة القادمة`,
    description: (c, d, t) => `صلاة الجمعة في ${c}: يوم ${d} يبدأ وقت الظهر الساعة ${t}. مواعيد الجمعات الاثنتي عشرة القادمة.`,
    h1: (c) => `صلاة الجمعة في ${c}`, breadcrumb: 'صلاة الجمعة',
    lead: (c, d, t) => `الجمعة القادمة في ${c} يوم <strong>${d}</strong>، ويبدأ وقت صلاة الجمعة مع الظهر الساعة <strong>${t}</strong>.`,
    cols: ['التاريخ', 'هجري', 'الظهر / الجمعة', 'العصر'],
    info: 'تحل صلاة الجمعة محل صلاة الظهر يوم الجمعة وتؤدى جماعة في المسجد مع الخطبة. يحدد كل مسجد موعد الخطبة بنفسه، وغالباً بعد دخول وقت الظهر بقليل.',
    faq: (c, t) => [
      { q: `متى صلاة الجمعة في ${c}؟`, a: `يبدأ وقت صلاة الجمعة في ${c} هذا الأسبوع الساعة ${t} (دخول وقت الظهر). ويحدد المسجد موعد الخطبة.` },
      { q: 'إلى متى يمتد وقت صلاة الجمعة؟', a: 'وقت صلاة الجمعة هو وقت الظهر، وينتهي بدخول وقت العصر.' },
    ],
  },
  country: {
    title: (cn) => `مواقيت الصلاة في ${cn} – جميع المدن`,
    description: (cn) => `مواقيت الصلاة اليوم لجميع مدن ${cn}: الفجر والظهر والعصر والمغرب والعشاء وفق رابطة العالم الإسلامي، مرتبة حسب الولايات.`,
    h1: (cn) => `مواقيت الصلاة في ${cn}`,
    lead: (cn, n) => `مواقيت الصلاة اليوم لـ ${n} مدينة في ${cn} وفق رابطة العالم الإسلامي. اختر ولايتك أو إحدى المدن الكبرى.`,
    statesTitle: (cn) => `ولايات ${cn}`, topTitle: (cn) => `مواقيت اليوم في أكبر مدن ${cn}`, colCity: 'المدينة',
  },
  state: {
    title: (s) => `مواقيت الصلاة في ${s} – جميع المدن`,
    description: (s, n) => `مواقيت الصلاة اليوم لـ ${n} مدينة في ${s}: الفجر والمغرب بنظرة واحدة.`,
    h1: (s) => `مواقيت الصلاة في ${s}`,
    lead: (s, cn, n) => `مواقيت الصلاة اليوم لجميع المدن (${n}) في ${s} (${cn}).`,
    allTitle: (s) => `جميع المدن في ${s}`,
  },
  holidays: {
    title: (y) => `المناسبات الإسلامية ${y} – رمضان والأعياد`,
    description: (y, r, f, a) => `المناسبات الإسلامية ${y}: يبدأ رمضان يوم ${r}، عيد الفطر ${f}، عيد الأضحى ${a}. جميع المواعيد مع التاريخ الهجري.`,
    h1: (y) => `المناسبات الإسلامية ${y}`,
    lead: (y) => `جميع المناسبات والليالي المباركة المهمة في عام ${y} وفق تقويم أم القرى.`,
    cols: ['المناسبة', 'التاريخ', 'هجري', 'العد التنازلي'],
    names: { newyear: 'رأس السنة الهجرية', ashura: 'يوم عاشوراء', mawlid: 'المولد النبوي', isra: 'الإسراء والمعراج', barat: 'ليلة النصف من شعبان', ramadan: 'بداية رمضان', qadr: 'ليلة القدر (مساء اليوم السابق)', fitr: 'عيد الفطر', arafat: 'يوم عرفة', adha: 'عيد الأضحى' },
    note: 'قد تختلف المواعيد بيوم واحد حسب رؤية الهلال والبلد. تبدأ الليالي المباركة مساء اليوم السابق للتاريخ المذكور.',
    days: (n) => `بعد ${n} يوماً`, past: 'مضى', today: 'اليوم',
    faq: (y, r, f, a) => [
      { q: `متى يبدأ رمضان ${y}؟`, a: `يبدأ رمضان ${y} على الأرجح يوم ${r}.` },
      { q: `متى عيد الفطر ${y}؟`, a: `عيد الفطر ${y} على الأرجح يوم ${f}.` },
      { q: `متى عيد الأضحى ${y}؟`, a: `يبدأ عيد الأضحى ${y} على الأرجح يوم ${a}.` },
    ],
    otherYear: (y) => `مناسبات ${y}`,
  },
  nav: { cities: 'المدن', holidays: 'المناسبات', guides: 'دليل' },
};

export const PAGES: Record<Lang, PagesText> = { de, tr, ar };
export { SITE_NAME };
