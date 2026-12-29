/** Seitentexte je Sprache (nur im Build genutzt). */
import type { PrayerKey } from '../lib/prayer';
import type { Lang } from './ui';
import { SITE_NAME } from '../config';

type Times = Record<PrayerKey, string>;
type T = (k: PrayerKey) => string;
export interface QA { q: string; a: string }
export interface RamadanInfo {
  year: number; hijriYear: number; start: string; end: string;
  startShort: string; endShort: string; endYear: number;
  first: Times; last: Times; days: number; url: string;
  minDur: string; maxDur: string;
}

export interface Content {
  tagline: string;
  navRamadan: string;
  footer: string;
  breadcrumbHome: string;
  faqTitle: string;
  updated: string;
  timeSuffix: string;
  method: {
    title: string; intro: string; highLat: string;
    items: Record<PrayerKey, string>;
  };
  city: {
    title: (c: string, t: Times) => string;
    description: (c: string, dm: string, t: Times) => string;
    h1: (c: string) => string;
    lead: (c: string, dateHtml: string, hijriHtml: string, T: T) => string;
    breadcrumb: (c: string) => string;
    tomorrowTitle: (c: string) => string;
    monthTitle: (c: string) => string;
    colDate: string; colHijri: string; prev: string; next: string; current: string; print: string;
    ctaTitle: (c: string, year: number) => string;
    ctaText: (r: RamadanInfo) => string;
    ctaBtn: string;
    factsTitle: (c: string) => string;
    fState: string; fCoords: string; fTz: string; fMethod: string;
    coords: (lat: string, lng: string) => string;
    tz: (tz: string) => string;
    methodShort: string;
    faq: (c: string, date: string, T: T, r: RamadanInfo) => QA[];
  };
  ramadan: {
    title: (c: string, r: RamadanInfo) => string;
    description: (c: string, r: RamadanInfo) => string;
    h1: (c: string, r: RamadanInfo) => string;
    lead: (c: string, r: RamadanInfo) => string;
    breadcrumb: (r: RamadanInfo) => string;
    tableTitle: (c: string) => string;
    cols: string[];
    dur: (h: number, m: number) => string;
    qadr: (a: string, b: string) => string;
    back: (c: string) => string;
    faq: (c: string, r: RamadanInfo) => QA[];
  };
  home: {
    title: string; description: string; h1: string;
    lead: (date: string, hijri: string) => string;
    geoBtn: string; geoNote: string; citiesTitle: string; colCity: string;
    cityLink: (c: string) => string; more: string; caption: (date: string) => string;
    faq: QA[];
  };
}

const de: Content = {
  tagline: 'Genaue Gebetszeiten nach MWL für jede Stadt in Deutschland, Österreich und der Schweiz',
  navRamadan: 'Ramadan',
  footer: `${SITE_NAME} – Berechnung nach der Muslim World League (Fajr 18°, Isha 17°). Alle Angaben ohne Gewähr; örtliche Moscheekalender können abweichen.`,
  breadcrumbHome: 'Startseite',
  faqTitle: 'Häufige Fragen',
  updated: 'Zuletzt aktualisiert',
  timeSuffix: ' Uhr',
  method: {
    title: 'Berechnungsmethode: Muslim World League (MWL)',
    intro: 'Alle Gebetszeiten auf dieser Seite werden astronomisch nach der Methode der <strong>Muslim World League (MWL)</strong> berechnet – der in Europa am weitesten verbreiteten Standardmethode.',
    items: {
      fajr: 'Sonne 18° unter dem Horizont', sunrise: 'Oberer Sonnenrand am Horizont (inkl. Refraktion)',
      dhuhr: 'Kurz nach dem Sonnenhöchststand (Zenit)', asr: 'Standard (Schafiʿi, Maliki, Hanbali – Schattenlänge 1×)',
      maghrib: 'Sonnenuntergang', isha: 'Sonne 17° unter dem Horizont',
    },
    highLat: 'Hohe Breitengrade: Nördlich von 48° sinkt die Sonne im Sommer nicht tief genug für 17–18°. Dann gilt die anerkannte Regel <em>„Siebtel der Nacht“</em>: Fajr liegt höchstens ein Siebtel der Nacht vor Sonnenaufgang, Isha höchstens ein Siebtel nach Sonnenuntergang.',
  },
  city: {
    title: (c, t) => `Gebetszeiten ${c} heute: Fajr ${t.fajr}, Maghrib ${t.maghrib}`,
    description: (c, dm, t) => `${c} heute, ${dm}: Fajr ${t.fajr}, Dhuhr ${t.dhuhr}, Asr ${t.asr}, Maghrib ${t.maghrib}, Isha ${t.isha} Uhr (MWL). Mit Countdown, Monatskalender und Ramadan-Imsakiye.`,
    h1: (c) => `Gebetszeiten ${c} heute`,
    lead: (c, d, h, T) => `Heute, am <strong>${d}</strong> (${h}), gelten in ${c} folgende Gebetszeiten nach MWL: Fajr <strong>${T('fajr')}</strong>, Sonnenaufgang ${T('sunrise')}, Dhuhr <strong>${T('dhuhr')}</strong>, Asr <strong>${T('asr')}</strong>, Maghrib <strong>${T('maghrib')}</strong> und Isha <strong>${T('isha')}</strong> Uhr.`,
    breadcrumb: (c) => `Gebetszeiten ${c}`,
    tomorrowTitle: (c) => `Gebetszeiten ${c} morgen`,
    monthTitle: (c) => `Gebetszeiten ${c}`,
    colDate: 'Datum', colHijri: 'Hidschri', prev: 'Vorheriger Monat', next: 'Nächster Monat', current: 'Aktueller Monat', print: 'Drucken / PDF',
    ctaTitle: (c, y) => `Ramadan ${y} in ${c}`,
    ctaText: (r) => `Imsak- und Iftar-Zeiten für alle Fastentage (${r.startShort} – ${r.endShort} ${r.endYear}).`,
    ctaBtn: 'Ramadan-Kalender öffnen',
    factsTitle: (c) => `Standortdaten ${c}`,
    fState: 'Bundesland', fCoords: 'Koordinaten', fTz: 'Zeitzone', fMethod: 'Methode',
    coords: (a, b) => `${a}° N, ${b}° O`,
    tz: (tz) => `${tz} (MEZ/MESZ)`,
    methodShort: 'MWL · Fajr 18° · Isha 17°',
    faq: (c, date, T, r) => [
      { q: `Wann ist heute Fajr in ${c}?`, a: `Am ${date} beginnt das Fajr-Gebet in ${c} um ${T('fajr')} Uhr (MWL, Sonne 18° unter dem Horizont). Sonnenaufgang ist um ${T('sunrise')} Uhr.` },
      { q: `Wann ist heute Maghrib in ${c}?`, a: `Maghrib (Sonnenuntergang) ist heute in ${c} um ${T('maghrib')} Uhr. Im Ramadan ist dies die Zeit für das Iftar.` },
      { q: `Wann ist heute Isha in ${c}?`, a: `Das Isha-Gebet beginnt heute in ${c} um ${T('isha')} Uhr (MWL, Sonne 17° unter dem Horizont).` },
      { q: `Wann beginnt Ramadan ${r.year} in ${c}?`, a: `Nach dem Umm-al-Qura-Kalender beginnt der Ramadan ${r.hijriYear} AH voraussichtlich am ${r.start} und endet am ${r.end}. Am ersten Fastentag ist Fajr (Imsak) in ${c} um ${r.first.fajr} Uhr und Iftar um ${r.first.maghrib} Uhr. <a href="${r.url}">Zum Ramadan-Kalender ${c}</a>.` },
      { q: 'Nach welcher Methode werden die Gebetszeiten berechnet?', a: 'Nach der Methode der Muslim World League (MWL): Fajr bei 18° und Isha bei 17° Sonnenstand unter dem Horizont, Asr nach der Standard-Schattenlänge. Für hohe Breitengrade im Sommer gilt die Regel „Siebtel der Nacht“.' },
      { q: `Warum weichen die Zeiten von meiner Moschee in ${c} ab?`, a: 'Moscheen verwenden teils andere Methoden (z. B. Diyanet, eigene Winkel) oder addieren Sicherheitsminuten (Temkin). Die Zeiten hier sind die reinen astronomischen MWL-Zeiten. Für das Gemeinschaftsgebet gilt der Kalender deiner Moschee.' },
    ],
  },
  ramadan: {
    title: (c, r) => `Ramadan ${r.year} ${c}: Imsakiye, Iftar & Sahur Zeiten`,
    description: (c, r) => `Ramadan ${r.year} in ${c}: Imsak ${r.first.fajr} und Iftar ${r.first.maghrib} Uhr am ersten Tag. Alle ${r.days} Fastentage (${r.startShort} – ${r.endShort}) als Tabelle, MWL.`,
    h1: (c, r) => `Ramadan ${r.year} ${c} – Imsakiye`,
    lead: (c, r) => `Der Ramadan ${r.hijriYear} beginnt in ${c} voraussichtlich am <strong>${r.start}</strong> und endet am <strong>${r.end}</strong>. Am ersten Fastentag ist Imsak um <strong>${r.first.fajr}</strong> Uhr und Iftar um <strong>${r.first.maghrib}</strong> Uhr; am letzten Tag Imsak ${r.last.fajr} und Iftar ${r.last.maghrib} Uhr.`,
    breadcrumb: (r) => `Ramadan ${r.year}`,
    tableTitle: (c) => `Imsak- und Iftar-Zeiten ${c}`,
    cols: ['Tag', 'Datum', 'Imsak', 'Sonnenaufg.', 'Dhuhr', 'Asr', 'Iftar', 'Isha', 'Fastendauer'],
    dur: (h, m) => `${h} Std. ${m} Min.`,
    qadr: (a, b) => `Lailat al-Qadr (27. Nacht): Nacht vom ${a} auf den ${b}.`,
    back: (c) => `← Zurück zu den Gebetszeiten ${c} heute`,
    faq: (c, r) => [
      { q: `Wann beginnt Ramadan ${r.year} in ${c}?`, a: `Der Ramadan ${r.hijriYear} AH beginnt nach dem Umm-al-Qura-Kalender voraussichtlich am ${r.start}. Der genaue Beginn kann je nach Mondsichtung um einen Tag abweichen.` },
      { q: `Wann ist Iftar am ersten Ramadan-Tag in ${c}?`, a: `Am ${r.start} ist Iftar (Maghrib) in ${c} um ${r.first.maghrib} Uhr. Imsak (Fajr) ist um ${r.first.fajr} Uhr.` },
      { q: `Wie lange fastet man im Ramadan ${r.year} in ${c}?`, a: `Der Fastentag dauert in ${c} zwischen ${r.minDur} und ${r.maxDur} (von Fajr bis Maghrib).` },
      { q: 'Wann ist Imsak?', a: 'Imsak bezeichnet den Beginn des Fastens. In diesem Kalender entspricht Imsak dem Beginn von Fajr nach MWL (18°). Viele Muslime beenden das Sahur aus Vorsicht einige Minuten früher.' },
    ],
  },
  home: {
    title: `Gebetszeiten heute – Deutschland, Österreich, Schweiz`,
    description: 'Gebetszeiten heute für deine Stadt: Fajr, Dhuhr, Asr, Maghrib, Isha nach MWL. Mit Standort, Countdown, Monatskalender und Ramadan-Imsakiye.',
    h1: 'Gebetszeiten heute',
    lead: (d, h) => `Genaue islamische Gebetszeiten nach der <strong>Muslim World League (MWL)</strong> für Deutschland, Österreich und die Schweiz – heute ist ${d} (${h}).`,
    geoBtn: 'Meinen Standort verwenden',
    geoNote: 'Deine Position wird nur lokal im Browser verwendet.',
    citiesTitle: 'Gebetszeiten heute in deiner Stadt',
    colCity: 'Stadt',
    cityLink: (c) => `Gebetszeiten ${c}`,
    more: 'Alle über 1.000 Städte findest du über die Suche oder die Länderübersicht.',
    caption: (d) => `Gebetszeiten heute, ${d}, nach MWL`,
    faq: [
      { q: 'Wie finde ich die Gebetszeiten für meinen Standort?', a: 'Klicke auf „Meinen Standort verwenden“. Die Gebetszeiten werden direkt in deinem Browser für deine genauen Koordinaten nach MWL berechnet – deine Position wird nicht gespeichert oder übertragen.' },
      { q: 'Was bedeutet MWL bei den Gebetszeiten?', a: 'MWL steht für Muslim World League (Islamische Weltliga, Mekka). Die Methode legt Fajr auf 18° und Isha auf 17° Sonnenstand unter dem Horizont fest und ist in Europa die gebräuchlichste Berechnungsgrundlage.' },
      { q: 'Wie genau sind die Gebetszeiten?', a: 'Die Zeiten werden astronomisch auf die Minute genau für die Koordinaten jeder Stadt berechnet. Abweichungen zu Moscheekalendern entstehen meist durch andere Methoden oder zusätzliche Sicherheitsminuten.' },
    ],
  },
};

const tr: Content = {
  tagline: 'Almanya, Avusturya ve İsviçre’deki her şehir için MWL’ye göre doğru namaz vakitleri',
  navRamadan: 'Ramazan',
  footer: `${SITE_NAME} – Müslüman Dünya Birliği (MWL) yöntemiyle hesaplanır (İmsak 18°, Yatsı 17°). Bilgiler garanti edilmez; yerel cami takvimleri farklı olabilir.`,
  breadcrumbHome: 'Ana sayfa',
  faqTitle: 'Sık sorulan sorular',
  updated: 'Son güncelleme',
  timeSuffix: '',
  method: {
    title: 'Hesaplama yöntemi: Müslüman Dünya Birliği (MWL)',
    intro: 'Bu sayfadaki tüm namaz vakitleri, Avrupa’da en yaygın standart yöntem olan <strong>Müslüman Dünya Birliği (MWL)</strong> yöntemine göre astronomik olarak hesaplanır.',
    items: {
      fajr: 'Güneş ufkun 18° altında', sunrise: 'Güneşin üst kenarı ufukta (kırılma dahil)',
      dhuhr: 'Güneşin en yüksek noktasından hemen sonra', asr: 'Standart (Şafii, Maliki, Hanbeli – gölge boyu 1×)',
      maghrib: 'Güneşin batışı', isha: 'Güneş ufkun 17° altında',
    },
    highLat: 'Yüksek enlemler: 48°’nin kuzeyinde güneş yazın 17–18° kadar alçalmaz. Bu durumda kabul gören <em>„gecenin yedide biri“</em> kuralı uygulanır: imsak en fazla gecenin yedide biri kadar güneş doğuşundan önce, yatsı en fazla yedide biri kadar güneş batışından sonradır.',
  },
  city: {
    title: (c, t) => `${c} Namaz Vakitleri Bugün: İmsak ${t.fajr}, Akşam ${t.maghrib}`,
    description: (c, dm, t) => `${c} bugün, ${dm}: İmsak ${t.fajr}, Öğle ${t.dhuhr}, İkindi ${t.asr}, Akşam ${t.maghrib}, Yatsı ${t.isha} (MWL). Geri sayım, aylık takvim ve Ramazan imsakiyesi.`,
    h1: (c) => `${c} Namaz Vakitleri Bugün`,
    lead: (c, d, h, T) => `Bugün, <strong>${d}</strong> (${h}), ${c} için MWL’ye göre namaz vakitleri: İmsak <strong>${T('fajr')}</strong>, Güneş ${T('sunrise')}, Öğle <strong>${T('dhuhr')}</strong>, İkindi <strong>${T('asr')}</strong>, Akşam <strong>${T('maghrib')}</strong> ve Yatsı <strong>${T('isha')}</strong>.`,
    breadcrumb: (c) => `${c} namaz vakitleri`,
    tomorrowTitle: (c) => `${c} yarınki namaz vakitleri`,
    monthTitle: (c) => `${c} namaz vakitleri`,
    colDate: 'Tarih', colHijri: 'Hicri', prev: 'Önceki ay', next: 'Sonraki ay', current: 'Bu ay', print: 'Yazdır / PDF',
    ctaTitle: (c, y) => `${c} Ramazan ${y}`,
    ctaText: (r) => `Tüm oruç günleri için imsak ve iftar vakitleri (${r.startShort} – ${r.endShort} ${r.endYear}).`,
    ctaBtn: 'İmsakiyeyi aç',
    factsTitle: (c) => `${c} konum bilgileri`,
    fState: 'Eyalet', fCoords: 'Koordinatlar', fTz: 'Saat dilimi', fMethod: 'Yöntem',
    coords: (a, b) => `${a}° K, ${b}° D`,
    tz: (tz) => `${tz} (CET/CEST)`,
    methodShort: 'MWL · İmsak 18° · Yatsı 17°',
    faq: (c, date, T, r) => [
      { q: `${c} için bugün imsak vakti ne zaman?`, a: `${date} günü ${c} için imsak (sabah namazı) vakti: saat ${T('fajr')} (MWL, güneş ufkun 18° altında). Güneş doğuşu: saat ${T('sunrise')}.` },
      { q: `${c} için bugün akşam ezanı ne zaman?`, a: `Akşam namazı (güneşin batışı) bugün ${c} için saat ${T('maghrib')}. Ramazan’da bu, iftar vaktidir.` },
      { q: `${c} için bugün yatsı vakti ne zaman?`, a: `Yatsı namazı bugün ${c} için saat ${T('isha')} (MWL, güneş ufkun 17° altında).` },
      { q: `Ramazan ${r.year} ${c} için ne zaman başlıyor?`, a: `Ümmü’l-Kurâ takvimine göre Ramazan ${r.hijriYear} muhtemelen ${r.start} günü başlar ve ${r.end} günü sona erer. İlk oruç günü ${c} için imsak saat ${r.first.fajr}, iftar saat ${r.first.maghrib}. <a href="${r.url}">${c} Ramazan imsakiyesi</a>.` },
      { q: 'Namaz vakitleri hangi yöntemle hesaplanıyor?', a: 'Müslüman Dünya Birliği (MWL) yöntemiyle: imsak güneşin ufkun 18°, yatsı 17° altında olduğu an; ikindi standart gölge boyuna göre. Yazın yüksek enlemlerde „gecenin yedide biri“ kuralı uygulanır.' },
      { q: 'Vakitler neden camimin takviminden farklı?', a: 'Camiler kısmen farklı yöntemler (ör. Diyanet takvimi) kullanır veya temkin dakikaları ekler. Buradaki vakitler saf astronomik MWL vakitleridir. Cemaatle namaz için caminizin takvimi geçerlidir.' },
    ],
  },
  ramadan: {
    title: (c, r) => `${c} Ramazan İmsakiyesi ${r.year}: İmsak ve İftar`,
    description: (c, r) => `${c} Ramazan ${r.year}: ilk gün imsak ${r.first.fajr}, iftar ${r.first.maghrib}. ${r.days} oruç günü (${r.startShort} – ${r.endShort}) tablo olarak, MWL.`,
    h1: (c, r) => `${c} Ramazan İmsakiyesi ${r.year}`,
    lead: (c, r) => `Ramazan ${r.hijriYear}, ${c} için muhtemelen <strong>${r.start}</strong> günü başlar ve <strong>${r.end}</strong> günü sona erer. İlk oruç günü imsak saat <strong>${r.first.fajr}</strong>, iftar saat <strong>${r.first.maghrib}</strong>; son gün imsak ${r.last.fajr}, iftar ${r.last.maghrib}.`,
    breadcrumb: (r) => `Ramazan ${r.year}`,
    tableTitle: (c) => `${c} imsak ve iftar vakitleri`,
    cols: ['Gün', 'Tarih', 'İmsak', 'Güneş', 'Öğle', 'İkindi', 'İftar', 'Yatsı', 'Oruç süresi'],
    dur: (h, m) => `${h} sa ${m} dk`,
    qadr: (a, b) => `Kadir Gecesi (27. gece): ${a} – ${b} arası gece.`,
    back: (c) => `← ${c} bugünkü namaz vakitleri`,
    faq: (c, r) => [
      { q: `Ramazan ${r.year} ${c} için ne zaman başlıyor?`, a: `Ramazan ${r.hijriYear}, Ümmü’l-Kurâ takvimine göre muhtemelen ${r.start} günü başlar. Kesin başlangıç hilal gözlemine göre bir gün farklı olabilir.` },
      { q: `İlk Ramazan günü ${c} için iftar saat kaçta?`, a: `${r.start} günü ${c} için iftar (akşam) saat ${r.first.maghrib}, imsak saat ${r.first.fajr}.` },
      { q: `Ramazan ${r.year} boyunca ${c} için oruç ne kadar sürer?`, a: `Oruç günü ${c} için ${r.minDur} ile ${r.maxDur} arasında sürer (imsaktan akşama kadar).` },
      { q: 'İmsak nedir?', a: 'İmsak, orucun başladığı vakittir. Bu takvimde imsak, MWL’ye göre (18°) sabah vaktinin başlangıcına eşittir. Birçok Müslüman sahuru ihtiyaten birkaç dakika önce bitirir.' },
    ],
  },
  home: {
    title: `Namaz Vakitleri Bugün – Almanya, Avusturya, İsviçre`,
    description: 'Şehriniz için bugünkü namaz vakitleri: imsak, öğle, ikindi, akşam, yatsı (MWL). Konum belirleme, geri sayım, aylık takvim ve Ramazan imsakiyesi.',
    h1: 'Bugünkü Namaz Vakitleri',
    lead: (d, h) => `Almanya, Avusturya ve İsviçre için <strong>Müslüman Dünya Birliği (MWL)</strong> yöntemine göre doğru namaz vakitleri – bugün ${d} (${h}).`,
    geoBtn: 'Konumumu kullan',
    geoNote: 'Konumunuz yalnızca tarayıcınızda kullanılır.',
    citiesTitle: 'Şehrinizde bugünkü namaz vakitleri',
    colCity: 'Şehir',
    cityLink: (c) => `${c} namaz vakitleri`,
    more: '1.000’den fazla şehrin tamamını arama veya ülke sayfası üzerinden bulabilirsiniz.',
    caption: (d) => `Bugünkü namaz vakitleri, ${d}, MWL`,
    faq: [
      { q: 'Konumum için namaz vakitlerini nasıl bulurum?', a: '„Konumumu kullan“ düğmesine tıklayın. Vakitler doğrudan tarayıcınızda koordinatlarınız için MWL’ye göre hesaplanır – konumunuz kaydedilmez veya iletilmez.' },
      { q: 'MWL ne demektir?', a: 'MWL, Müslüman Dünya Birliği (Rabıtatü’l-Âlemi’l-İslâmî, Mekke) anlamına gelir. Bu yöntemde imsak 18°, yatsı 17° güneş açısıyla hesaplanır; Avrupa’da en yaygın hesaplama yöntemidir.' },
      { q: 'Namaz vakitleri ne kadar doğru?', a: 'Vakitler her şehrin koordinatlarına göre dakikası dakikasına astronomik olarak hesaplanır. Cami takvimlerinden farklar genellikle farklı yöntemlerden veya temkin dakikalarından kaynaklanır.' },
    ],
  },
};

const ar: Content = {
  tagline: 'مواقيت صلاة دقيقة وفق رابطة العالم الإسلامي لكل مدينة في ألمانيا والنمسا وسويسرا',
  navRamadan: 'رمضان',
  footer: `${SITE_NAME} – محسوبة وفق رابطة العالم الإسلامي (الفجر ⁦18°⁩، العشاء ⁦17°⁩). المعلومات دون ضمان، وقد تختلف تقاويم المساجد المحلية.`,
  breadcrumbHome: 'الرئيسية',
  faqTitle: 'الأسئلة الشائعة',
  updated: 'آخر تحديث',
  timeSuffix: '',
  method: {
    title: 'طريقة الحساب: رابطة العالم الإسلامي (MWL)',
    intro: 'تُحسب جميع مواقيت الصلاة في هذه الصفحة فلكياً وفق طريقة <strong>رابطة العالم الإسلامي (MWL)</strong>، وهي الطريقة القياسية الأكثر انتشاراً في أوروبا.',
    items: {
      fajr: 'الشمس ⁦18°⁩ تحت الأفق', sunrise: 'ظهور الحافة العليا للشمس على الأفق',
      dhuhr: 'بعد الزوال مباشرة', asr: 'الطريقة القياسية (الشافعي والمالكي والحنبلي – ظل المثل)',
      maghrib: 'غروب الشمس', isha: 'الشمس ⁦17°⁩ تحت الأفق',
    },
    highLat: 'خطوط العرض العليا: شمال خط ⁦48°⁩ لا تنخفض الشمس صيفاً إلى ⁦17–18°⁩، فتُطبَّق قاعدة <em>«سُبع الليل»</em> المعتمدة: لا يسبق الفجرُ الشروقَ بأكثر من سُبع الليل، ولا يتأخر العشاء عن الغروب بأكثر من سُبعه.',
  },
  city: {
    title: (c, t) => `مواقيت الصلاة في ${c} اليوم: الفجر ${t.fajr}، المغرب ${t.maghrib}`,
    description: (c, dm, t) => `${c} اليوم ${dm}: الفجر ${t.fajr}، الظهر ${t.dhuhr}، العصر ${t.asr}، المغرب ${t.maghrib}، العشاء ${t.isha} (MWL). مع العد التنازلي والتقويم الشهري وإمساكية رمضان.`,
    h1: (c) => `مواقيت الصلاة في ${c} اليوم`,
    lead: (c, d, h, T) => `اليوم، <strong>${d}</strong> (${h})، مواقيت الصلاة في ${c} وفق رابطة العالم الإسلامي: الفجر <strong>${T('fajr')}</strong>، الشروق ${T('sunrise')}، الظهر <strong>${T('dhuhr')}</strong>، العصر <strong>${T('asr')}</strong>، المغرب <strong>${T('maghrib')}</strong> والعشاء <strong>${T('isha')}</strong>.`,
    breadcrumb: (c) => `مواقيت الصلاة في ${c}`,
    tomorrowTitle: (c) => `مواقيت الصلاة في ${c} غداً`,
    monthTitle: (c) => `مواقيت الصلاة في ${c}`,
    colDate: 'التاريخ', colHijri: 'هجري', prev: 'الشهر السابق', next: 'الشهر التالي', current: 'الشهر الحالي', print: 'طباعة / PDF',
    ctaTitle: (c, y) => `رمضان ${y} في ${c}`,
    ctaText: (r) => `مواعيد الإمساك والإفطار لجميع أيام الصيام (${r.startShort} – ${r.endShort} ${r.endYear}).`,
    ctaBtn: 'فتح الإمساكية',
    factsTitle: (c) => `بيانات موقع ${c}`,
    fState: 'الولاية', fCoords: 'الإحداثيات', fTz: 'المنطقة الزمنية', fMethod: 'طريقة الحساب',
    coords: (a, b) => `<bdi>${a}°</bdi> شمالاً، <bdi>${b}°</bdi> شرقاً`,
    tz: (tz) => `توقيت وسط أوروبا (<bdi>${tz}</bdi>)`,
    methodShort: 'MWL · الفجر ⁦18°⁩ · العشاء ⁦17°⁩',
    faq: (c, date, T, r) => [
      { q: `متى موعد صلاة الفجر اليوم في ${c}؟`, a: `في ${date} يبدأ وقت صلاة الفجر في ${c} الساعة ${T('fajr')} (رابطة العالم الإسلامي، الشمس ⁦18°⁩ تحت الأفق). ويكون الشروق الساعة ${T('sunrise')}.` },
      { q: `متى موعد صلاة المغرب اليوم في ${c}؟`, a: `صلاة المغرب (غروب الشمس) اليوم في ${c} الساعة ${T('maghrib')}. وفي رمضان هو موعد الإفطار.` },
      { q: `متى موعد صلاة العشاء اليوم في ${c}؟`, a: `يبدأ وقت صلاة العشاء اليوم في ${c} الساعة ${T('isha')} (الشمس ⁦17°⁩ تحت الأفق).` },
      { q: `متى يبدأ رمضان ${r.year} في ${c}؟`, a: `وفق تقويم أم القرى يبدأ رمضان ${r.hijriYear} هـ على الأرجح يوم ${r.start} وينتهي يوم ${r.end}. في أول أيام الصيام يكون الإمساك في ${c} الساعة ${r.first.fajr} والإفطار الساعة ${r.first.maghrib}. <a href="${r.url}">إمساكية رمضان ${c}</a>.` },
      { q: 'ما طريقة حساب مواقيت الصلاة؟', a: 'طريقة رابطة العالم الإسلامي (MWL): الفجر عند ⁦18°⁩ والعشاء عند ⁦17°⁩ تحت الأفق، والعصر وفق ظل المثل. وفي الصيف تُطبَّق في خطوط العرض العليا قاعدة «سُبع الليل».' },
      { q: `لماذا تختلف المواقيت عن تقويم مسجدي في ${c}؟`, a: 'تستخدم بعض المساجد طرقاً أخرى أو تضيف دقائق احتياط (تمكين). المواقيت هنا هي المواقيت الفلكية وفق رابطة العالم الإسلامي، أما لصلاة الجماعة فيُعتمد تقويم مسجدك.' },
    ],
  },
  ramadan: {
    title: (c, r) => `إمساكية رمضان ${r.year} ${c}: الإمساك والإفطار`,
    description: (c, r) => `رمضان ${r.year} في ${c}: الإمساك ${r.first.fajr} والإفطار ${r.first.maghrib} في اليوم الأول. جدول أيام الصيام (${r.days} يوماً) من ${r.startShort} حتى ${r.endShort}.`,
    h1: (c, r) => `إمساكية رمضان ${r.year} – ${c}`,
    lead: (c, r) => `يبدأ رمضان ${r.hijriYear} هـ في ${c} على الأرجح يوم <strong>${r.start}</strong> وينتهي يوم <strong>${r.end}</strong>. في أول أيام الصيام يكون الإمساك الساعة <strong>${r.first.fajr}</strong> والإفطار الساعة <strong>${r.first.maghrib}</strong>، وفي آخر يوم الإمساك ${r.last.fajr} والإفطار ${r.last.maghrib}.`,
    breadcrumb: (r) => `رمضان ${r.year}`,
    tableTitle: (c) => `مواعيد الإمساك والإفطار في ${c}`,
    cols: ['اليوم', 'التاريخ', 'الإمساك', 'الشروق', 'الظهر', 'العصر', 'الإفطار', 'العشاء', 'مدة الصيام'],
    dur: (h, m) => `${h} س ${m} د`,
    qadr: (a, b) => `ليلة القدر (الليلة 27): ليلة ${a} على ${b}.`,
    back: (c) => `→ العودة إلى مواقيت الصلاة في ${c} اليوم`,
    faq: (c, r) => [
      { q: `متى يبدأ رمضان ${r.year} في ${c}؟`, a: `يبدأ رمضان ${r.hijriYear} هـ وفق تقويم أم القرى على الأرجح يوم ${r.start}، وقد يختلف البدء بيوم واحد حسب رؤية الهلال.` },
      { q: `متى موعد الإفطار في أول يوم من رمضان في ${c}؟`, a: `يوم ${r.start} يكون الإفطار (المغرب) في ${c} الساعة ${r.first.maghrib} والإمساك الساعة ${r.first.fajr}.` },
      { q: `كم مدة الصيام في رمضان ${r.year} في ${c}؟`, a: `تتراوح مدة الصيام في ${c} بين ${r.minDur} و${r.maxDur} (من الفجر حتى المغرب).` },
      { q: 'ما هو الإمساك؟', a: 'الإمساك هو بداية الصيام، وهو في هذه الإمساكية وقت الفجر وفق رابطة العالم الإسلامي (⁦18°⁩). ويُنهي كثير من المسلمين السحور قبله ببضع دقائق احتياطاً.' },
    ],
  },
  home: {
    title: `مواقيت الصلاة اليوم – ألمانيا والنمسا وسويسرا`,
    description: 'مواقيت الصلاة اليوم في مدينتك: الفجر والظهر والعصر والمغرب والعشاء (MWL). مع تحديد الموقع والعد التنازلي والتقويم الشهري وإمساكية رمضان.',
    h1: 'مواقيت الصلاة اليوم',
    lead: (d, h) => `مواقيت صلاة دقيقة وفق <strong>رابطة العالم الإسلامي (MWL)</strong> لألمانيا والنمسا وسويسرا – اليوم ${d} (${h}).`,
    geoBtn: 'استخدم موقعي',
    geoNote: 'يُستخدم موقعك محلياً في متصفحك فقط.',
    citiesTitle: 'مواقيت الصلاة اليوم في مدينتك',
    colCity: 'المدينة',
    cityLink: (c) => `مواقيت الصلاة في ${c}`,
    more: 'تجد جميع المدن (أكثر من 1000) عبر البحث أو صفحة البلد.',
    caption: (d) => `مواقيت الصلاة اليوم، ${d}`,
    faq: [
      { q: 'كيف أجد مواقيت الصلاة لموقعي؟', a: 'اضغط على «استخدم موقعي». تُحسب المواقيت مباشرة في متصفحك لإحداثياتك وفق رابطة العالم الإسلامي، ولا يتم حفظ موقعك أو إرساله.' },
      { q: 'ماذا تعني MWL في مواقيت الصلاة؟', a: 'MWL اختصار لرابطة العالم الإسلامي (مكة المكرمة). تحدد هذه الطريقة الفجر عند ⁦18°⁩ والعشاء عند ⁦17°⁩ تحت الأفق، وهي الطريقة الأكثر استخداماً في أوروبا.' },
      { q: 'ما مدى دقة مواقيت الصلاة؟', a: 'تُحسب المواقيت فلكياً بدقة الدقيقة لإحداثيات كل مدينة، وتنتج الفروق عن تقاويم المساجد غالباً من اختلاف طرق الحساب أو دقائق الاحتياط.' },
    ],
  },
};

export const CONTENT: Record<Lang, Content> = { de, tr, ar };
