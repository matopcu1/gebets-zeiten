# Gebets-Zeiten.de

Statische Website (Astro) mit Gebetszeiten für über 1.000 Orte in Deutschland, Österreich und der Schweiz – auf Deutsch, Türkisch und Arabisch.
Methoden: **MWL** (Standard), MWL 2009, Diyanet – eigene astronomische Berechnung (`src/lib/solar.ts`, `src/lib/engine.ts`).

## Befehle
```bash
npm install
npm run dev        # http://localhost:4321
npm run build      # ~13.000 Seiten nach dist/ (~1,5 Min.)
npm run preview
```

## Hilfsskripte
| Skript | Zweck |
|---|---|
| `node scripts/make-places.mjs <geonames-ordner>` | Ortsdaten aus GeoNames (`cities15000.txt`, `admin1CodesASCII.txt`) → `src/data/places.json` |
| `node scripts/make-routes.mjs` | erzeugt die Seiten-Routen für DE/TR/AR |
| `node scripts/make-globe-dots.mjs` | Landpunkte für den 3D-Globus → `public/globe-dots.json` |
| `node scripts/make-icons.mjs` | App-Icons aus `public/favicon.svg` |
| `npx tsx scripts/validate.mjs` | Abgleich der Berechnung mit Referenzdaten (Waqti 2026) |
| `node scripts/check-links.mjs` | prüft alle internen Links in `dist/` |
| `node scripts/indexnow.mjs` | nach dem Livegang: URLs an IndexNow melden |

## URL-Struktur (zentral in `src/lib/routes.ts`)
| | DE | TR | AR |
|---|---|---|---|
| Stadt | `/gebetszeiten/deutschland/berlin/` | `/tr/namaz-vakitleri/almanya/berlin/` | `/ar/mawaqit-al-salat/almania/berlin/` |
| Ramadan | `…/ramadan/` | `…/ramazan-imsakiyesi/` | `…/imsakiyat-ramadan/` |
| Qibla | `…/qibla/` | `…/kible/` | `…/qibla/` |
| Freitagsgebet* | `…/freitagsgebet/` | `…/cuma-namazi/` | `…/salat-al-jumua/` |
| Monat* | `…/januar-2027/` | `…/ocak-2027/` | `…/2027-01/` |
| Land | `/gebetszeiten/deutschland/` | `/tr/namaz-vakitleri/almanya/` | `/ar/mawaqit-al-salat/almania/` |
| Bundesland | `…/bundesland/bayern/` (CH: `…/kanton/zuerich/`) | `…/eyalet/bayern/` | `…/wilaya/bayern/` |
| Feiertage | `/islamische-feiertage/2027/` | `/tr/dini-gunler/2027/` | `/ar/al-munasabat/2027/` |

\* nur Städte ab 100.000 Einwohnern (Tier A).
Außerdem: `/ratgeber/…`, `/methodik/`, `/ueber-uns/`, `/kontakt/`, `/widget/`, `/embed/` (noindex), `…/kalender.ics`, `/daten/{land}/{ort}.json`, `/llms.txt`, `/llms-full.txt`, `/sitemap-index.xml`.

## Schutz vor dünnen Seiten
`City.indexable` (in `src/data/cities.ts`): Orte darunter erhalten `noindex` und fehlen in der Sitemap. Derzeit ab 10.000 Einwohnern – beim Ausbau auf alle Dörfer anpassen.

## Vorschau-Design
Effekte (Tag-Simulator, 3D-Karten …) hängen an `<html class="fx">` – Umschalter unten links bzw. `?fx=0` / `?fx=1`.

## TODO vor Livegang
- Impressum, Datenschutz, Über uns (Team), Kontakt-E-Mail (`src/config.ts`)
- Social-Profile/Wikidata in `SAME_AS` (`src/config.ts`)
- Hosting + nächtlicher Neubau (GitHub Actions + Pages)
- Diyanet-Sommerregel verfeinern
- Search Console / Bing Webmaster
