import fs from "node:fs";
let LEARNED = { global: { sources: {}, prefixes: {}, exts: {} }, byIso: {} };
try { LEARNED = JSON.parse(fs.readFileSync("data/learned_weights.json", "utf8")); } catch {}
const HEADERS = { "User-Agent": "CoatsAtlasBot/1.0 (https://wikidata.org; coats-atlas@proton.me)" };
const FILE_PREFIX = /^(?:File|Файл|Датотека|Slika|Soubor|Súbor|Plik|Податотека|Fichier|Archivo|Ficheiro|Arquivo|Datei|Bestand|Fil|Tiedosto|Mynd|Fájl|Fișier|Dosya|Αρχείο|Fail|Attēls|Vaizdas|Skeda|Fayl|קובץ|ملف|پرونده|ファイル|文件|檔案|파일|Tập_tin|ไฟล์):/i;

export function normalizeCommonsFilename(raw) {
  if (!raw) return null;
  let s = decodeURIComponent(String(raw).trim());
  if (/^https?:\/\/ives\.minv\.sk\//i.test(s)) return s;
  const m = s.match(/#\/media\/(.+)$/);
  if (m) s = m[1];
  s = s.replace(/^https?:\/\/commons\.wikimedia\.org\/wiki\//i, "").replace(FILE_PREFIX, "").replace(/\s+/g, "_");
  return s || null;
}

export function scoreCandidate(filename, sources = [], iso3 = "", placeName = "", iso2 = "") {
  const lower = filename.toLowerCase();
  let score = 0;

  const bad = [
    "flag", "flaga", "flagge", "fahne", "bayrak",
    "map", "location", "locator", "karte", "mapa", "harita", "districts",
    "blank", "disambig", "commons-logo", "wikimedia", "wikidata", "wikivoyage", "wikisource",
    "question_book", "red_pog", "oojs_ui", "nuvola_", "ambox", "edit-ltr", "cc_by", "arrow",
    "monument", "church", "ratusz", "rathaus", "station", "panorama", "coat_of_arms_of_none",
    "zastupitelstvo", "linka_", "city_parts", "banner", "imperial_coat", "transsylvanian",
    "uni_", "university", "univerzita", "divadlo", "theatre", "kunsthalle", "pancierovy",
    "jazierko", "centrum_z_neba", "city_center", "main_street", "cropped", "zamok", "zámok",
    "hrad", "rivero", "tree_of_partnership", "slavia", "slávia", "braun_hogenberg", "(landkreis_"
  ];
  if (bad.some(t => lower.includes(t))) return -200;

  if (lower.endsWith(".svg")) score += 30;
  else if (lower.endsWith(".png")) score += 20;

  const upper = filename.toUpperCase();
  if (iso3 && upper.startsWith(`${iso3.toUpperCase()}_`) && upper.includes("_COA.")) score += 80;
  else if (/^[A-Z]{3}_.+_COA\.SVG$/i.test(filename)) score += 65;

  const heraldic = ["_coa", "coa_", "wappen", "vapen", "herb", "erb", "crest", "coat_of_arms", "escudo", "blason", "stemma", "arma", "znak", "gerb"];
  if (heraldic.some(t => lower.includes(t))) score += 45;

  const logos = ["_logosu", "_logo", "belediyesi", "_emblem", "_seal", "armasi", "arması", "amblem"];
  if (logos.some(t => lower.includes(t))) score += 15;

  if (placeName) {
    const cleanPlace = placeName.toLowerCase().replace(/İ/g, "i").replace(/ı/g, "i").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, "_");
    const cleanFile = lower.replace(/İ/g, "i").replace(/ı/g, "i").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    if (cleanPlace.length >= 3 && cleanFile.includes(cleanPlace)) {
      score += 45;
      if (new RegExp(`(?:bei|am|an_der|im|ob|pod|nad)_${cleanPlace}`).test(cleanFile)) score -= 120;
    }
  }

  const uniq = new Set(sources);
  if (uniq.has("wikidata-P94")) score += 85;
  if (uniq.has("wikidata-P154")) score += 15;
  if (uniq.has("muni-wiki")) score += 30;
  if (uniq.has("commons-prefix")) score += 35;
  if (uniq.has("commons-search")) score += 20;
  if (uniq.has("sk-heraldreg")) score += 55;
  if (uniq.size >= 2) score += 15;

  const buckets = [LEARNED.global, LEARNED.byIso?.[iso2.toLowerCase()]].filter(Boolean);
  const ext = lower.split(".").pop() || "";
  const pref = (lower.match(/^([a-z]{2,12}_(?:[a-z]{2,6}_)?)/) || [])[1] || "";
  for (const b of buckets) {
    for (const s of uniq) score += b.sources?.[s] || 0;
    score += b.exts?.[ext] || 0;
    if (pref) score += b.prefixes?.[pref] || 0;
  }
  return score;
}

export async function discoverAllCoatCandidates({ placeName, localLang, iso3, wikidataId, iso2 = "", countryCfg = null }) {
  const map = new Map();
  const add = (raw, src) => {
    const norm = normalizeCommonsFilename(raw);
    if (!norm || !/\.(svg|png|jpe?g|webp)$/i.test(norm)) return;
    if (!map.has(norm)) map.set(norm, new Set());
    map.get(norm).add(src);
  };

  let localTitle = placeName, enTitle = placeName;
  if (wikidataId) {
    try {
      const u = `https://wikidata.org{encodeURIComponent(wikidataId)}&props=claims|sitelinks&format=json&origin=*`;
      const ent = (await fetch(u, { headers: HEADERS }).then(r => r.json()))?.entities?.[wikidataId];
      for (const c of ent?.claims?.P94 || []) add(c?.mainsnak?.datavalue?.value, "wikidata-P94");
      for (const c of ent?.claims?.P154 || []) add(c?.mainsnak?.datavalue?.value, "wikidata-P154");
      if (ent?.sitelinks?.[`${localLang}wiki`]?.title) localTitle = ent.sitelinks[`${localLang}wiki`].title;
      if (ent?.sitelinks?.enwiki?.title) enTitle = ent.sitelinks.enwiki.title;
    } catch {}
  }

  const wikis = [];
  if (localLang && localLang !== "en") {
    wikis.push({ lang: localLang, title: localTitle, tag: `${localLang}wiki` });
    for (const suffix of countryCfg?.muniWikiSuffixes || (localLang === "tr" ? ["Büyükşehir Belediyesi", "Belediyesi"] : [])) {
      if (!localTitle.toLowerCase().includes(suffix.toLowerCase())) {
        wikis.push({ lang: localLang, title: `${localTitle} ${suffix}`, tag: "muni-wiki" });
      }
    }
  }
  wikis.push({ lang: "en", title: enTitle, tag: "enwiki" });

  await Promise.all(wikis.map(async ({ lang, title, tag }) => {
    try {
      const htmlUrl = `https://${lang}.wikipedia.org/api/rest_v1/page/html/${encodeURIComponent(title.replace(/\s+/g, "_"))}`;
      const html = await fetch(htmlUrl, { headers: HEADERS }).then(r => r.ok ? r.text() : "");
      for (const m of html.matchAll(/href="[^"]*#\/media\/([^"]+)"/g)) add(m[1], tag);
      for (const m of html.matchAll(/\/wikipedia\/[a-z]+\/thumb\/[^/]+\/[^/]+\/([^/"]+\.(?:svg|png|jpe?g))/gi)) add(m[1], tag);
    } catch {}
    try {
      const api = `https://${lang}.wikipedia.org/w/api.php?action=query&titles=${encodeURIComponent(title)}&prop=images&imlimit=500&redirects=1&format=json&origin=*`;
      const d = await fetch(api, { headers: HEADERS }).then(r => r.json());
      for (const p of Object.values(d?.query?.pages || {})) {
        for (const im of p?.images || []) add(im.title, tag);
      }
    } catch {}
  }));

  if (placeName) {
    try {
      const ascii = placeName.replace(/İ/g, "I").replace(/ı/g, "i").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
      const slugUnder = ascii.replace(/\s+/g, "_");
      const learnedPrefs = Object.entries(LEARNED.byIso?.[iso2.toLowerCase()]?.prefixes || {})
        .filter(([, w]) => w > 0)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([p]) => `${p}${slugUnder}`);

      const prefixes = Array.from(new Set([
        ...(iso3 ? [`${iso3.toUpperCase()}_${slugUnder}`] : []),
        ...(countryCfg?.coatPrefixes || []).map(tpl => tpl.replace("{place}", slugUnder).replace("{place_lower}", slugUnder.toLowerCase())),
        ...learnedPrefs,
        `Coat_of_Arms_of_${slugUnder}`,
        `Wappen_${slugUnder}`,
        `Blason_${slugUnder}`,
        `Stemma_${slugUnder}`,
        `Herb_${slugUnder}`,
        `Escudo_${slugUnder}`
      ]));

      for (const prefix of prefixes.slice(0, 6)) {
        const cm = `https://wikimedia.org{encodeURIComponent(prefix)}&ailimit=5&format=json&origin=*`;
        const d = await fetch(cm, { headers: HEADERS }).then(r => r.json());
        for (const it of d?.query?.allimages || []) add(it.name, "commons-prefix");
        if (map.size >= 6) break;
      }

      if (map.size < 3) {
        const term = countryCfg?.coatSearchTerm || "coat of arms wappen blason herb stemma escudo";
        const sq = `https://wikimedia.org{encodeURIComponent(`${term} ${placeName}`)}&format=json&origin=*`;
        const sd = await fetch(sq, { headers: HEADERS }).then(r => r.json());
        for (const it of sd?.query?.search || []) add(it.title, "commons-search");
      }
    } catch {}
  }

  if (iso3?.toUpperCase() === "SVK") {
    for (const u of await fetchSlovakHeraldry(placeName)) add(u, "sk-heraldreg");
  }

  return Array.from(map.entries())
    .map(([commons, srcs]) => {
      const sources = Array.from(srcs);
      return { commons, sources, score: scoreCandidate(commons, sources, iso3, placeName, iso2) };
    })
    .filter(x => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 9);
}

export async function fetchSlovakHeraldry(placeName) {
  try {
    const base = "https://minv.sk";
    const page1 = await fetch(base, { headers: HEADERS });
    if (!page1.ok) return [];
    const cookie = (page1.headers.get("set-cookie") || "").split(";")[0];
    const html1 = await page1.text();
    const form = new URLSearchParams();
    for (const m of html1.matchAll(/<input[^>]+type=["']hidden["'][^>]*>/gi)) {
      const n = m[0].match(/name=["']([^"']+)["']/i)?.[1];
      const v = m[0].match(/value=["']([^"']*)["']/i)?.[1] ?? "";
      if (n) form.append(n, v);
    }
    const textInput = html1.match(/<input[^>]+type=["']text["'][^>]*name=["']([^"']+)["']/i)?.[1];
    const submitBtn = html1.match(/<input[^>]+type=["']submit["'][^>]*name=["']([^"']+)["']/i)?.[1];
    if (!textInput || !submitBtn) return [];
    form.set(textInput, placeName);
    form.set(submitBtn, "Vyhľadať");

    const res2 = await fetch(base, {
      method: "POST",
      headers: { ...HEADERS, "Content-Type": "application/x-www-form-urlencoded", ...(cookie ? { Cookie: cookie } : {}) },
      body: form.toString()
    });
    if (!res2.ok) return [];
    const html2 = await res2.text();
    const detailRel = html2.match(/href=["']([^"']*(?:wp_detail\.aspx\?ID=\d+|detail\?id_nositel=\d+)[^"']*)["']/i)?.[1];
    const targetHtml = detailRel
      ? await fetch(new URL(detailRel, base).href, { headers: { ...HEADERS, ...(cookie ? { Cookie: cookie } : {}) } }).then(r => r.ok ? r.text() : "")
      : html2;

    return [...targetHtml.matchAll(/<img[^>]+src=["']([^"']+\.(?:png|jpg|jpeg|gif|svg))["']/gi)]
      .map(m => new URL(m[1], base).href)
      .filter(u => !/logominv|pecathrsrm|banner|icon|VLAJKY/i.test(u));
  } catch { return []; }
}
