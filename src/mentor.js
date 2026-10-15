// ── Ustalar: Mozart ve Beethoven konuşuyor ────────────────────────────────
// Şov ekranının sağ üst köşesinde (en tiz tuşların üstü; kursta neredeyse hiç
// kullanılmaz) iki ustadan biri belirir ve konuşma balonunda öğrenciye seslenir:
//   • alıştırma başlarken  → hazırlık ipucu
//   • döngü tekrarlarında → cesaret ("dördüncü tekrar!")
//   • "Tamamladım"da        → tebrik (yıldıza göre)
//   • uzun çalışmada        → kendi hayatlarından bir anı ve tavsiye
// Anılar tarihî gerçeklere dayanır (yalnız bilinen olaylar; "anlatılır" denenler
// öyle belirtilir); sözler onların ağzından yazılmış tavsiyelerdir, alıntı değildir.
// Silüetler: Mozart — H. Löschenkohl, ~1786 (Wien Museum, CC0); Beethoven — 16 yaşında,
// ~1786 (kamu malı). Bkz. public/art/KAYNAKLAR.md.

const WHO = {
  mozart: { name: 'Mozart', years: '1756–1791', img: 'art/mozart-silhouette.png' },
  beethoven: { name: 'Beethoven', years: '1770–1827', img: 'art/beethoven-silhouette.png' },
};

// Hayatlarından anılar ve tavsiyeler
const LIFE = {
  mozart: [
    'Ben de senin gibi başladım: üç yaşımdayken ablam Nannerl\'in derslerini izleyip klavyenin başına oturdum.',
    'İlk küçük parçalarımı beş yaşımda yazdım, babam onları kâğıda geçirirdi. Küçük adımlar büyük müziğe dönüşür.',
    'Altı yaşımda ailemle Avrupa\'yı dolaştım: Münih, Viyana, Paris, Londra. Her yeni salonda çalmak beni cesur yaptı. Sen de çalmaktan korkma!',
    'Sekiz yaşımda Londra\'da ilk senfonimi yazdım. Ama önce, inan bana, basit ezgileri defalarca çaldım.',
    'On dört yaşımda Roma\'da bir eseri bir kez dinleyip kulaktan yazdığım anlatılır. Kulağını eğit: çalmadan önce iyice dinle.',
    'Babam Leopold bana sabırla öğretti. Sen de kendine sabırlı bir öğretmen ol; acele etme.',
    'Mektuplarımı şakalarla doldururdum. Çalışırken gülümse: neşeli bir el tuşa daha yumuşak basar.',
    'Bilardo oynamayı çok severdim. Yorulduğunda ara ver, biraz oyna, sonra piyanoya taze dön.',
    'Kısa bir ömürde altı yüzden fazla eser yazdım; çünkü her gün yazdım. Her gün biraz çalmak, haftada bir çok çalmaktan iyidir.',
  ],
  beethoven: [
    'Babam beni küçük yaşta saatlerce çalıştırırdı. Sana sertliği değil, her gün biraz çalışmayı öneririm.',
    'İlk basılan eserim, on bir yaşımda yazdığım bir marş üzerine çeşitlemelerdi. Tıpkı Beyer\'in tema ve çeşitlemeleri gibi!',
    'Gençken Bonn\'da saray orkestrasında viyola, kilisede org çaldım. Her parça, ne kadar küçük olursa olsun, sana bir şey öğretir.',
    'On altı yaşımda Viyana\'ya gittim; annem hastalanınca geri dönmek zorunda kaldım. Yolun kesilse bile vazgeçme; ben sonra yine gittim.',
    'Yirmili yaşlarımın sonunda kulaklarım duymamaya başladı. Yine de bestelemeyi bırakmadım. Sen her notayı duyabiliyorsun: bunun tadını çıkar!',
    'Dokuzuncu Senfoni\'mi neredeyse hiç duymadan yazdım. İlk çalındığında alkışları duyamadım; bir şarkıcı beni salona çevirdi. İmkânsız görünen yapılır.',
    'Fikirlerimi defterlere yazar, karalar, yeniden yazardım. Hata yapmak çalışmanın parçasıdır; düzeltmek de.',
    'Her gün Viyana\'nın çevresinde uzun yürüyüşler yapardım; ezgiler aklıma orada gelirdi. Takıldığında kalk, biraz yürü.',
    'Bir ezgiyi bitmiş saymadan önce defalarca değiştirirdim. Sen de bir alıştırmayı yavaş yavaş, defalarca çal; acele etme.',
  ],
};

// Cesaret ve ipuçları (ikisi de söyleyebilir)
const START = [
  'Hazır mısın? Önce bir kez dinle, sonra parmaklarını tuşların üstüne yerleştir.',
  'Omuzların rahat, bileğin gevşek, parmakların hafif kıvrık. Hadi başlayalım!',
  'Yavaş çalmak ayıp değil; ustalar da yavaş çalışır. Hızı sonra artırırsın.',
  'Çubuk ışık çizgisine değdiği an bas. Gözün çubukta, kulağın seste olsun.',
  'Yapabileceğine inan. Her ustanın ilk notası da tek bir tuştu.',
  'Sesi hisset: notalar yalnızca yol gösterir, müzik senin içinde.',
];
const LOOP = {
  2: ['İkinci tur! Bu sefer bütün parmaklar eşit güçte bassın.', 'Güzel! Bir kez daha, bu sefer biraz daha bağlı.'],
  4: ['Dördüncü tekrar! Parmakların artık yolu biliyor.', 'Harika gidiyor! Ritmi saymayı unutma: bir, iki, üç, dört…'],
  8: ['Sekiz tekrar! Hazır hissediyorsan hızı biraz artır ya da "Tamamladım" de.', 'Bu kadar tekrar, işte ustalık böyle gelir. Bravo!'],
  12: ['On iki tekrar! Sabrın bir müzisyen sabrı. Kendine bir yıldız vermenin zamanı geldi mi?'],
};
const DONE = {
  3: ['Bravo! Kusursuz! Bir sonraki adıma hazırsın.', 'Muhteşem! Salzburg\'da olsak seni sahneye çıkarırdım.', 'İşte bu! Parmakların şarkı söylüyor.'],
  2: ['Çok iyi! Bir iki tekrar daha ve kusursuz olacak.', 'Güzel çaldın! Yarın bir kez daha dene, daha da oturacak.'],
  1: ['Zorlandın ama bitirdin; asıl önemli olan bu. Yarın daha kolay gelecek.', 'Ben de çok zorlandım, ama hiç bırakmadım. Sen de bırakma!'],
};

const pick = (arr, avoid) => {
  const pool = arr.filter((x) => x !== avoid);
  return (pool.length ? pool : arr)[Math.floor(Math.random() * (pool.length || arr.length))];
};

export class Mentor {
  /** @param {HTMLElement} host şov kabı (#show-container) */
  constructor(host) {
    this.host = host;
    this.muted = false;
    try { this.muted = localStorage.getItem('mentorMuted') === '1'; } catch { /* depolama kapalı */ }
    this.lastWho = 'beethoven';
    this.lastText = '';
    this.deck = { mozart: [], beethoven: [] };   // anılar karıştırılmış sırayla, tekrar etmesin
    this.priorityUntil = 0;
    this.timer = null;
    this.queued = null;
    this._build();
  }

  _build() {
    const el = document.createElement('div');
    el.className = 'mentor hidden';
    el.setAttribute('role', 'status');
    el.setAttribute('aria-live', 'polite');
    el.innerHTML = `
      <div class="mentor-bubble">
        <p class="mentor-text"></p>
        <div class="mentor-foot">
          <span class="mentor-name"></span>
          <button type="button" class="mentor-more">Başka bir anı ›</button>
          <button type="button" class="mentor-mute" title="Ustaları sustur">Sustur</button>
        </div>
      </div>
      <button type="button" class="mentor-cameo" aria-label="Ustadan bir anı dinle"><img alt="" /></button>`;
    this.host.appendChild(el);
    this.el = el;
    this.textEl = el.querySelector('.mentor-text');
    this.nameEl = el.querySelector('.mentor-name');
    this.imgEl = el.querySelector('.mentor-cameo img');
    el.querySelector('.mentor-cameo').addEventListener('click', () => this.anecdote(true));
    el.querySelector('.mentor-more').addEventListener('click', () => this.anecdote(true));
    el.querySelector('.mentor-mute').addEventListener('click', () => this.setMuted(true));
    // susturulmuşken köşede küçük bir madalyon kalır: tıklayınca yeniden konuşur
    this.badge = document.createElement('button');
    this.badge.type = 'button';
    this.badge.className = 'mentor-badge hidden';
    this.badge.title = 'Ustalar susturuldu — yeniden konuşsunlar';
    this.badge.innerHTML = '<img alt="" src="art/mozart-silhouette.png" />';
    this.badge.setAttribute('aria-label', 'Ustaları yeniden konuştur');
    this.badge.addEventListener('click', () => { this.setMuted(false); this.anecdote(true); });
    this.host.appendChild(this.badge);
    this.badge.classList.toggle('hidden', !this.muted);
  }

  setMuted(m) {
    this.muted = m;
    try { localStorage.setItem('mentorMuted', m ? '1' : '0'); } catch { /* depolama kapalı */ }
    this.badge.classList.toggle('hidden', !m);
    if (m) this.hide();
  }

  /**
   * Bir usta konuşsun.
   * @param {{who?:'mozart'|'beethoven', text:string, sec?:number, priority?:number, more?:boolean}} o
   */
  say({ who, text, sec = 8, priority = 1, more = false, force = false }) {
    if (this.muted && !force) return;
    const now = performance.now();
    if (now < this.priorityUntil && priority < this.curPriority) { this.queued = { who, text, sec, priority, more }; return; }
    who ||= this.lastWho === 'mozart' ? 'beethoven' : 'mozart';
    this.lastWho = who;
    this.lastText = text;
    const w = WHO[who];
    this.el.dataset.who = who;
    this.imgEl.src = w.img;
    this.textEl.textContent = text;
    this.nameEl.textContent = `— ${w.name}`;
    this.el.querySelector('.mentor-more').classList.toggle('hidden', !more);
    this.el.classList.remove('hidden', 'leaving');
    // yeniden giriş animasyonu
    this.el.classList.remove('enter'); void this.el.offsetWidth; this.el.classList.add('enter');
    this.curPriority = priority;
    this.priorityUntil = now + sec * 1000;
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.hide(), sec * 1000);
  }

  hide() {
    clearTimeout(this.timer);
    if (this.el.classList.contains('hidden')) return;
    this.el.classList.add('leaving');
    this.timer = setTimeout(() => {
      this.el.classList.add('hidden');
      this.el.classList.remove('leaving');
      if (this.queued) { const q = this.queued; this.queued = null; this.say(q); }
    }, 350);
  }

  /** Hayatından bir anı (karıştırılmış desteden, tekrarsız) */
  anecdote(force = false) {
    const who = this.lastWho === 'mozart' ? 'beethoven' : 'mozart';
    if (!this.deck[who].length) this.deck[who] = [...LIFE[who]].sort(() => Math.random() - 0.5);
    this.say({ who, text: this.deck[who].pop(), sec: 14, priority: force ? 3 : 1, more: true, force });
  }

  // ── Olaylar ──
  start() { this.say({ text: pick(START, this.lastText), sec: 7, priority: 1 }); }
  loop(n) { if (LOOP[n]) this.say({ text: pick(LOOP[n], this.lastText), sec: 7, priority: 1 }); }
  complete(stars, promo) {
    const who = stars >= 3 ? 'mozart' : stars === 1 ? 'beethoven' : undefined;
    const text = promo ? `${pick(DONE[stars] || DONE[2])} Yeni unvanın: ${promo}!` : pick(DONE[stars] || DONE[2], this.lastText);
    this.say({ who, text, sec: 9, priority: 4 });
  }
  levelDone(title) {
    this.say({ who: 'mozart', text: `Bir bölümü bitirdin: “${title}”. Bunu kutlamak için sana bir menüet yazmak isterdim. Tebrikler!`, sec: 11, priority: 5 });
  }
}
