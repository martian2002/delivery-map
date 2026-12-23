// Приводит русское и узбекское (латиница, кириллица) написание к одному ключу: «Бунёдкор» = «Bunyodkor» = «бунедкор».
// Общий код страницы карты (map.html), бота (server/geocode.js) и сборщика справочника (tools/build-map-data.mjs).
(g => {
  const C = { а: 'a', б: 'b', в: 'v', г: 'g', ғ: 'g', д: 'd', е: 'e', ё: 'yo', ж: 'j', з: 'z', и: 'i', й: 'y', к: 'k', қ: 'q', л: 'l', м: 'm', н: 'n', о: 'o', ў: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'x', ҳ: 'h', ц: 's', ч: 'ch', ш: 'sh', щ: 'sh', ъ: '', ы: 'i', ь: '', э: 'e', ю: 'yu', я: 'ya' };
  const SKIP = new Set(['улица', 'ул', 'проспект', 'просп', 'пр', 'дом', 'д', 'город', 'г', 'kochasi', 'kocha', 'kuchasi', 'shoh', 'shohkochasi', 'prospekti', 'uy', 'street', 'кучаси', 'кўчаси', 'шоҳ', 'шох']);
  const words = s => String(s || '').toLowerCase().normalize('NFC').replace(/[ʻʼ'‘’`´ʹ"«»“”]/g, '').split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  const fold = w => w.replace(/[а-яёўқғҳ]/g, c => C[c]).replace(/[^a-z0-9]/g, '')
    .replace(/yo/g, 'e').replace(/zh|dj/g, 'j').replace(/kh/g, 'x').replace(/gh/g, 'g').replace(/ts/g, 's').replace(/ye/g, 'e')
    .replace(/x/g, 'h').replace(/q/g, 'k').replace(/w/g, 'v').replace(/o/g, 'a').replace(/iy/g, 'i').replace(/(.)\1+/g, (m, c) => (/\d/.test(c) ? m : c));
  const tokens = s => { const w = words(s), k = w.filter(x => !SKIP.has(x)); return (k.length ? k : w).map(fold).filter(Boolean); };
  // ответ Nominatim /reverse → «Ташкент, Чиланзарский район, улица Бунёдкор, 12»
  const label = r => {
    const a = (r && r.address) || {};
    const place = a.city || a.town || a.village || a.municipality || a.county || a.state || '';
    const road = a.road || a.square || a.pedestrian || a.residential || a.locality || a.neighbourhood || a.quarter || '';
    const own = r && r.name && r.name !== road && r.name !== a.house_number && !/^(building|highway|place|boundary)$/.test(r.category) ? r.name : '';
    const parts = [place, a.district || a.city_district || a.suburb || a.borough || (a.city ? a.county : ''), road, a.house_number, own].map(x => String(x || '').trim());
    return !road && !own ? '' : parts.filter((x, i) => x && parts.indexOf(x) === i).join(', ').slice(0, 200);
  };
  g.WNFold = { label, tokens, house: s => String(s || '').toLowerCase().replace(/[\s"«»]/g, '').replace(/[а-я]/g, c => C[c]) };
})(globalThis);
