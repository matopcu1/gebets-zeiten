/** Kleine, auch im Browser genutzte Sprachdaten (bewusst ohne lange Texte). */
import type { PrayerKey } from '../lib/prayer';

export type Lang = 'de' | 'tr' | 'ar';
export const LANGS: Lang[] = ['de', 'tr', 'ar'];
export const LOCALE: Record<Lang, string> = { de: 'de-DE', tr: 'tr-TR', ar: 'ar' };
export const DIR: Record<Lang, 'ltr' | 'rtl'> = { de: 'ltr', tr: 'ltr', ar: 'ltr' };
export const OG_LOCALE: Record<Lang, string> = { de: 'de_DE', tr: 'tr_TR', ar: 'ar_AR' };
export const LANG_LABEL: Record<Lang, string> = { de: 'Deutsch', tr: 'Türkçe', ar: 'العربية' };

export const PRAYER_NAMES: Record<Lang, Record<PrayerKey, [string, string]>> = {
  de: {
    fajr: ['Fajr', 'Morgengebet'], sunrise: ['Sonnenaufgang', 'Schuruq'], dhuhr: ['Dhuhr', 'Mittagsgebet'],
    asr: ['Asr', 'Nachmittagsgebet'], maghrib: ['Maghrib', 'Abendgebet'], isha: ['Isha', 'Nachtgebet'],
  },
  tr: {
    fajr: ['İmsak', 'Sabah namazı'], sunrise: ['Güneş', 'Güneşin doğuşu'], dhuhr: ['Öğle', 'Öğle namazı'],
    asr: ['İkindi', 'İkindi namazı'], maghrib: ['Akşam', 'Akşam namazı'], isha: ['Yatsı', 'Yatsı namazı'],
  },
  ar: {
    fajr: ['الفجر', 'صلاة الفجر'], sunrise: ['الشروق', 'شروق الشمس'], dhuhr: ['الظهر', 'صلاة الظهر'],
    asr: ['العصر', 'صلاة العصر'], maghrib: ['المغرب', 'صلاة المغرب'], isha: ['العشاء', 'صلاة العشاء'],
  },
};

export const UI = {
  de: {
    next: 'Nächstes Gebet', countdown: '{name} um {time} · in {cd}',
    showMonth: 'Ganzen Monat anzeigen', hideMonth: 'Weniger anzeigen',
    searchLabel: 'Stadt oder Ort eingeben', searchPlaceholder: 'Stadt eingeben, z. B. Berlin', searchNone: 'Kein Ort gefunden – weitere Orte folgen.', or: 'oder',
    geoLocating: 'Standort wird ermittelt …', geoUnsupported: 'Dein Browser unterstützt keine Standortbestimmung.',
    geoError: 'Standort konnte nicht ermittelt werden. Bitte wähle deine Stadt aus der Liste.',
    nearest: 'Nächste Stadt: {link} ({km} km) – mit Monatskalender & Ramadan-Zeiten.', cityLink: 'Gebetszeiten {city}',
  },
  tr: {
    next: 'Sıradaki vakit', countdown: '{name} {time} · kalan {cd}',
    showMonth: 'Tüm ayı göster', hideMonth: 'Daha az göster',
    searchLabel: 'Şehir veya yer adı girin', searchPlaceholder: 'Şehir yazın, örn. Berlin', searchNone: 'Yer bulunamadı – yakında daha fazlası eklenecek.', or: 'veya',
    geoLocating: 'Konum belirleniyor …', geoUnsupported: 'Tarayıcınız konum belirlemeyi desteklemiyor.',
    geoError: 'Konum belirlenemedi. Lütfen listeden şehrinizi seçin.',
    nearest: 'En yakın şehir: {link} ({km} km) – aylık takvim ve Ramazan vakitleriyle.', cityLink: '{city} namaz vakitleri',
  },
  ar: {
    next: 'الصلاة القادمة', countdown: '{name} الساعة {time} · بعد {cd}',
    showMonth: 'عرض الشهر كاملاً', hideMonth: 'عرض أقل',
    searchLabel: 'أدخل اسم المدينة', searchPlaceholder: 'اكتب اسم المدينة، مثل برلين', searchNone: 'لم يتم العثور على المكان – ستُضاف أماكن أخرى قريباً.', or: 'أو',
    geoLocating: 'جارٍ تحديد الموقع …', geoUnsupported: 'متصفحك لا يدعم تحديد الموقع.',
    geoError: 'تعذّر تحديد الموقع. يرجى اختيار مدينتك من القائمة.',
    nearest: 'أقرب مدينة: {link} ({km} كم) – مع التقويم الشهري وأوقات رمضان.', cityLink: 'مواقيت الصلاة في {city}',
  },
} satisfies Record<Lang, Record<string, string>>;

export const fill = (tpl: string, vars: Record<string, string | number>) =>
  tpl.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ''));

export const paths = {
  home: (l: Lang) => (l === 'de' ? '/' : `/${l}/`),
  city: (l: Lang, slug: string) =>
    ({ de: `/gebetszeiten/${slug}/`, tr: `/tr/namaz-vakitleri/${slug}/`, ar: `/ar/mawaqit-al-salat/${slug}/` })[l],
  ramadan: (l: Lang, slug: string) =>
    paths.city(l, slug) + ({ de: 'ramadan/', tr: 'ramazan-imsakiyesi/', ar: 'imsakiyat-ramadan/' })[l],
};

import type { MethodId } from '../lib/engine';

export const METHOD_TEXT: Record<Lang, { label: string; desc: Record<MethodId, string>; diyanetNote: string }> = {
  de: {
    label: 'Berechnungsmethode',
    desc: {
      mwl: 'Muslim World League: Fajr 18°, Isha 17°, ±2 Min. Sicherheit. Im Sommer (hohe Breiten) gilt die Proportion-45-Regel.',
      mwl2009: 'MWL mit der Empfehlung von 2009: gleiche Winkel, im Sommer jedoch Jahresmittel der Nachtanteile statt Proportion 45.',
      diyanet: 'Türkische Religionsbehörde (DİTİB): Fajr 18°, Isha 16°, Temkin (Sicherheitsminuten). Standard der meisten türkischen Moscheen.',
    },
    diyanetNote: 'Abgeglichen mit den offiziellen Diyanet-Tabellen (max. 1 Min., Fajr/Isha im Sommer max. 3 Min. Abweichung).',
  },
  tr: {
    label: 'Hesaplama yöntemi',
    desc: {
      mwl: 'Müslüman Dünya Birliği: İmsak 18°, Yatsı 17°, ±2 dk. ihtiyat. Yazın yüksek enlemlerde Proportion-45 kuralı uygulanır.',
      mwl2009: '2009 tavsiyesiyle MWL: aynı açılar; yazın Proportion-45 yerine gece oranlarının yıllık ortalaması kullanılır.',
      diyanet: 'Diyanet İşleri Başkanlığı (DİTİB): İmsak 18°, Yatsı 16°, temkin dakikaları. Çoğu Türk camisinin standardı.',
    },
    diyanetNote: 'Resmî Diyanet takvimleriyle karşılaştırıldı (en fazla 1 dk; yazın imsak/yatsı en fazla 3 dk fark).',
  },
  ar: {
    label: 'طريقة الحساب',
    desc: {
      mwl: 'رابطة العالم الإسلامي: الفجر 18°، العشاء 17°، ±2 دقيقة احتياطاً. في الصيف تُطبَّق قاعدة النسبة 45 في العروض العليا.',
      mwl2009: 'رابطة العالم الإسلامي بتوصية 2009: الزوايا نفسها، وفي الصيف يُستخدم متوسط نسب الليل السنوي بدل النسبة 45.',
      diyanet: 'رئاسة الشؤون الدينية التركية (ديانت): الفجر 18°، العشاء 16°، دقائق التمكين. المعتمد في أغلب المساجد التركية.',
    },
    diyanetNote: 'تمت مطابقتها مع جداول ديانت الرسمية (فرق دقيقة واحدة كحد أقصى، والفجر والعشاء صيفاً 3 دقائق كحد أقصى).',
  },
};
export const QIBLA_TEXT: Record<Lang, {
  title: (c: string) => string; lead: (c: string, deg: string, dir: string, km: string) => string;
  dirs: string[]; mecca: string; globeHint: string; compassHint: string; start: string;
  aligned: string; turn: string; nosensor: string; cardinals: [string, string, string, string];
}> = {
  de: {
    title: (c) => `Qibla-Richtung ${c}`,
    lead: (c, d, dir, km) => `Von ${c} aus liegt die Kaaba in Mekka bei <strong>${d}°</strong> (${dir}), Luftlinie rund <strong>${km} km</strong>.`,
    dirs: ['Norden', 'Nordosten', 'Osten', 'Südosten', 'Süden', 'Südwesten', 'Westen', 'Nordwesten'],
    mecca: 'Mekka', globeHint: 'Globus ziehen zum Drehen · Mausrad zum Zoomen',
    compassHint: 'Scheibe drehen, bis der Pfeil nach oben zeigt – oder am Handy den echten Kompass starten.',
    start: 'Handy-Kompass starten', aligned: 'Ausgerichtet ✓ Richtung Kaaba', turn: 'Weiter drehen', nosensor: 'Kein Kompass-Sensor verfügbar.',
    cardinals: ['N', 'O', 'S', 'W'],
  },
  tr: {
    title: (c) => `${c} Kıble Yönü`,
    lead: (c, d, dir, km) => `${c} için Kâbe <strong>${d}°</strong> yönünde (${dir}), kuş uçuşu yaklaşık <strong>${km} km</strong>.`,
    dirs: ['Kuzey', 'Kuzeydoğu', 'Doğu', 'Güneydoğu', 'Güney', 'Güneybatı', 'Batı', 'Kuzeybatı'],
    mecca: 'Mekke', globeHint: 'Döndürmek için küreyi sürükleyin · Yakınlaştırmak için tekerlek',
    compassHint: 'Ok yukarıyı gösterene kadar kadranı çevirin – veya telefonda gerçek pusulayı başlatın.',
    start: 'Telefon pusulasını başlat', aligned: 'Hizalandı ✓ Kâbe yönü', turn: 'Çevirmeye devam', nosensor: 'Pusula sensörü bulunamadı.',
    cardinals: ['K', 'D', 'G', 'B'],
  },
  ar: {
    title: (c) => `اتجاه القبلة في ${c}`,
    lead: (c, d, dir, km) => `من ${c} تقع الكعبة المشرفة على زاوية <strong><bdi>${d}°</bdi></strong> (${dir})، والمسافة نحو <strong><bdi>${km}</bdi> كم</strong>.`,
    dirs: ['الشمال', 'الشمال الشرقي', 'الشرق', 'الجنوب الشرقي', 'الجنوب', 'الجنوب الغربي', 'الغرب', 'الشمال الغربي'],
    mecca: 'مكة', globeHint: 'اسحب الكرة لتدويرها · عجلة الفأرة للتكبير',
    compassHint: 'أدر القرص حتى يشير السهم إلى الأعلى – أو شغّل البوصلة الحقيقية على الهاتف.',
    start: 'تشغيل بوصلة الهاتف', aligned: 'تمت المحاذاة ✓ نحو الكعبة', turn: 'تابع التدوير', nosensor: 'لا يتوفر مستشعر بوصلة.',
    cardinals: ['ش', 'ق', 'ج', 'غ'],
  },
};