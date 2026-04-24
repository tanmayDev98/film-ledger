/**
 * Import/export of the film library.
 *
 * Supports three file formats:
 *   - Full JSON export  : { exportedAt, source, count, films: [...] }
 *   - Favorites-only    : { exportedAt, count, favorites: [...] }
 *   - CSV               : header row + rows (same 10 columns as the web export)
 *
 * Import behavior has two modes (see applyFullImport):
 *   - merge   : add new films, turn ON hearts that the file marks favorite,
 *               NEVER turn off hearts the user already set.
 *   - replace : exact match — favorites in the file become the full set.
 */

import { regionSlug } from './films';

// ────────────────────────────────────────────────────────────────
// Parsing

export function parseImportText(filename, text) {
  const lower = (filename || '').toLowerCase();
  if (lower.endsWith('.csv')) return parseCsv(text);
  const data = JSON.parse(text);
  const list = Array.isArray(data) ? data : data.films || data.favorites || [];
  if (!Array.isArray(list)) throw new Error('File does not contain a films or favorites array');
  return list;
}

/**
 * Minimal RFC-ish CSV parser. Handles:
 *   - quoted fields with commas and newlines inside
 *   - "" escaped quote inside a quoted field
 *   - UTF-8 BOM at the start
 *   - CRLF or LF line endings
 */
export function parseCsv(text) {
  if (text.charCodeAt(0) === 0xfeff) text = text.slice(1);
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += c;
      }
    } else {
      if (c === '"') {
        inQuotes = true;
      } else if (c === ',') {
        row.push(field);
        field = '';
      } else if (c === '\n' || c === '\r') {
        if (c === '\r' && text[i + 1] === '\n') i++;
        row.push(field);
        field = '';
        if (row.length > 1 || row[0] !== '') rows.push(row);
        row = [];
      } else {
        field += c;
      }
    }
  }
  if (field.length || row.length) {
    row.push(field);
    rows.push(row);
  }

  if (rows.length < 2) return [];
  const headers = rows[0].map(h => h.trim());
  const toBool = v => /^(true|yes|1)$/i.test(String(v).trim());

  return rows
    .slice(1)
    .filter(r => r.some(v => v !== ''))
    .map(r => {
      const obj = {};
      headers.forEach((h, idx) => {
        obj[h] = r[idx] !== undefined ? r[idx] : '';
      });
      if ('year' in obj) obj.year = parseInt(obj.year, 10) || obj.year;
      if ('isFavorite' in obj) obj.isFavorite = toBool(obj.isFavorite);
      if ('isWatched' in obj) obj.isWatched = toBool(obj.isWatched);
      if ('region' in obj) obj.region = regionSlug(obj.region);
      return obj;
    });
}

// ────────────────────────────────────────────────────────────────
// Coercion from export shape to internal shape

/** External schema fields are camelCase (isFavorite, imdbId);
    internal MOVIES use short names (fav, imdb, bucket). */
export function coerceImportedFilm(src) {
  if (!src || !src.uuid || !src.title) return null;
  return {
    uuid: src.uuid,
    title: String(src.title),
    year: parseInt(src.year, 10) || 0,
    bucket: regionSlug(src.region || src.bucket || 'usa'),
    country: src.country || null,
    genre: src.genre || null,
    franchise: src.franchise || null,
    fav: !!(src.isFavorite ?? src.fav),
    watched: src.isWatched === undefined ? src.watched !== false : !!src.isWatched,
    imdb: src.imdbId || src.imdb || null,
  };
}

// ────────────────────────────────────────────────────────────────
// Classification

/** Does this list look like a full-data export (vs favorites-only)? */
export function isFullExport(list) {
  if (!list.length) return false;
  const keys = Object.keys(list[0] || {});
  return (
    keys.includes('isFavorite') ||
    keys.includes('isWatched') ||
    keys.includes('region') ||
    keys.includes('genre')
  );
}

// ────────────────────────────────────────────────────────────────
// Applying an import to the in-memory movies array

export function applyFullImport({ movies, list, mode, favOverrides, userAdded }) {
  const byUuid = new Map();
  for (const f of list) if (f && f.uuid) byUuid.set(f.uuid, f);

  let added = 0;
  let favOn = 0;
  let favOff = 0;
  let unchanged = 0;

  for (const m of movies) {
    const src = byUuid.get(m.uuid);
    if (!src) {
      if (mode === 'replace' && m.fav) {
        m.fav = false;
        favOverrides[m.uuid] = false;
        favOff++;
      }
      continue;
    }
    const wantFav = !!src.isFavorite;
    if (mode === 'merge') {
      if (wantFav && !m.fav) {
        m.fav = true;
        favOverrides[m.uuid] = true;
        favOn++;
      } else {
        unchanged++;
      }
    } else {
      if (wantFav !== m.fav) {
        m.fav = wantFav;
        favOverrides[m.uuid] = wantFav;
        if (wantFav) favOn++;
        else favOff++;
      } else {
        unchanged++;
      }
    }
  }

  const existing = new Set(movies.map(m => m.uuid));
  for (const [uuid, src] of byUuid) {
    if (existing.has(uuid)) continue;
    const coerced = coerceImportedFilm(src);
    if (!coerced) continue;
    movies.push(coerced);
    userAdded.push(coerced);
    if (coerced.fav) favOverrides[uuid] = true;
    added++;
  }

  return { added, favOn, favOff, unchanged };
}

export function applyFavoritesOnlyImport({ movies, list, favOverrides }) {
  const favSet = new Set();
  for (const e of list) {
    const u = typeof e === 'string' ? e : e && e.uuid;
    if (u) favSet.add(u);
  }
  let favOn = 0;
  let favOff = 0;
  for (const m of movies) {
    const want = favSet.has(m.uuid);
    if (want !== m.fav) {
      m.fav = want;
      favOverrides[m.uuid] = want;
      if (want) favOn++;
      else favOff++;
    }
  }
  return { favOn, favOff, size: favSet.size };
}

// ────────────────────────────────────────────────────────────────
// Export

export function buildFullExportJson(movies) {
  return {
    exportedAt: new Date().toISOString(),
    source: 'Film Ledger \u2014 Tanmay Kulkarni',
    count: movies.length,
    films: movies.map(m => ({
      uuid: m.uuid,
      title: m.title,
      year: m.year,
      region: m.bucket,
      country: m.country || null,
      genre: m.genre || null,
      franchise: m.franchise || null,
      isFavorite: !!m.fav,
      isWatched: !!m.watched,
      imdbId: m.imdb || null,
    })),
  };
}

export function buildFavoritesExportJson(movies) {
  const favs = movies
    .filter(m => m.fav)
    .map(m => ({ uuid: m.uuid, title: m.title, year: m.year }));
  return {
    exportedAt: new Date().toISOString(),
    count: favs.length,
    favorites: favs,
  };
}

/** Produce CSV with UTF-8 BOM for Excel. */
export function buildFullExportCsv(movies) {
  const headers = [
    'uuid',
    'title',
    'year',
    'region',
    'country',
    'genre',
    'franchise',
    'isFavorite',
    'isWatched',
    'imdbId',
  ];
  const esc = v => {
    if (v === null || v === undefined) return '';
    const s = String(v);
    return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const regionName = {
    usa: 'Hollywood (USA)',
    uk: 'British Cinema (UK)',
    bollywood: 'Bollywood',
    intl: 'International',
  };
  const rows = movies.map(m =>
    [
      m.uuid,
      m.title,
      m.year,
      regionName[m.bucket] || m.bucket,
      m.country || '',
      m.genre || '',
      m.franchise || '',
      m.fav ? 'true' : 'false',
      m.watched ? 'true' : 'false',
      m.imdb || '',
    ]
      .map(esc)
      .join(',')
  );
  return '\ufeff' + headers.join(',') + '\r\n' + rows.join('\r\n') + '\r\n';
}

export function isoStamp() {
  return new Date().toISOString().slice(0, 10);
}
