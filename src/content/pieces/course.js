// ── Parçalar: türküler ve sevilen ezgiler, adım adım ──────────────────────
// Yalnız kamu malı ezgiler (geleneksel türküler, telifi bitmiş eserler) — uygulama
// ticari olacağı için telifli eserler eklenmez. Her parça bir bölüm: önce sağ el
// (bölüm bölüm), sonra sol el, sonra iki el yavaş ve tempoda.

import { makeBook } from '../book.js';
import { SARI_GELIN } from './sari-gelin.js';

const nm = (ex) => ex.name;

export const PIECE_LEVELS = [
  {
    id: 1, stage: 1, title: 'Sarı Gelin', range: 'Geleneksel türkü · Re şur · 6/8', bpm: 84, meterLabel: '6/8',
    blurb: 'Anadolu ve Kafkasya’nın ortak, hüzünlü türküsü.',
    goal: 'Re şur dizisinde, 6/8’lik akışkan bir ezgi. Önce sağ elle ezgiyi iki bölümde öğren, sonra sol elin beşli eşliğini, en son iki eli birleştir.',
    learn: [
      'Re şur dizisi: Re Mi Fa Sol La Si♭ Do (bir yerde La♭)',
      'Noktalı ritim: uzun nota, ardından kısa nota',
      'El kaydırma: başparmak Re’den Mi’ye ve Fa’ya geçer',
      'Sol elde beşli eşlik: bas ve beşlisi birlikte',
    ],
    groups: [
      { key: 'R', title: 'Sağ el — ezgi', list: SARI_GELIN.right, name: nm,
        hint: 'Başparmak Re4’te başlar; bazı ölçü başlarında el bir tuş kayar (çubuktaki numaraya bak). Noktalı ritim: uzun-kısa. Önce A, sonra B bölümü.' },
      { key: 'L', title: 'Sol el — eşlik', list: SARI_GELIN.left, name: nm,
        hint: 'Sol el her ölçünün başında iki tuşa birlikte basar: serçe (5) alttaki, başparmak (1) üstteki. Ölçü boyunca tut; son ölçülerde La’dan Re’ye iner.' },
      { key: 'B', title: 'İki el', list: SARI_GELIN.both, name: nm,
        hint: 'Sol el ölçü başında basar ve tutar, sağ el ezgiyi çalar. Önce bölüm bölüm yavaş; rahatlayınca tamamını, en son tempoda çal.' },
    ],
  },
];

export const PIECE_STAGES = { 1: 'Türküler' };

export const PIECES = makeBook({
  id: 'parca', prefix: 'S', levels: PIECE_LEVELS, stages: PIECE_STAGES,
  titlePrefix: (lv) => `${lv.title} · `, bpm: 84, points: 20,
});
