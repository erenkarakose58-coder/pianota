// ── Kurs akışı ────────────────────────────────────────────────────────────
// Bir kurs adımını sahnede açar ve yönetir: üstteki bant (başlık, ipucu, düğmeler),
// "Tamamladım" → yıldız → puan → sıradaki adım, çalışma süresi ve tekrar puanı,
// ustaların (Mozart, Beethoven) sözleri.
//
// Açık adım (`item`) şunlardan biridir:
//   { intro: i }                       Passacaglia hazırlığı (klavyeyi tanı)
//   { section, level } · { final }     Passacaglia seviyesi · finali
//   { bk: { book, level, group, no } } kitap alıştırması (Beyer, Parçalar)
// Kurs dışından bir şarkı yüklenirse (Dersler, şarkı seçici) bant kapanır.

import { SECTIONS, LEVELS, INTRO, levelSong, finalSong } from '../../content/passacaglia-course.js';
import { bookById } from '../../content/courses.js';
import { prefs } from '../../core/prefs.js';
import { courseHash } from '../router.js';
import { byId, fmtNum } from '../dom.js';

const ANECDOTE_FIRST = 30, ANECDOTE_EVERY = 90;   // saniye: kesintisiz çalışmada ustanın anısı
const PRACTICE_CHUNK = 10;                        // saniye: çalışma süresi bu aralıkla kaydedilir

export function createRunner({ session, stage, progress, mentor, router, toast }) {
  const banner = byId('course-banner');
  const hint = byId('cb-hint');
  const accompBtn = byId('cb-accomp');
  let item = null;
  let ownSong = null;         // bu akışın yüklediği şarkı (başkası yüklerse bant kapanır)
  let loops = 0;              // bu adımdaki tekrar sayısı
  let playSec = 0;            // kesintisiz çalışma süresi (anı zamanlaması)
  let practiceAcc = 0;        // kaydedilmemiş çalışma saniyesi

  const isIntro = () => !!item && item.intro !== undefined;

  // ── Bant ──
  function showBanner({ title, text, intro = false, hand = false }) {
    banner.classList.remove('hidden');
    byId('cb-title').textContent = title;
    hint.textContent = text;
    hint.setAttribute('aria-expanded', 'false');
    byId('cb-hand').classList.toggle('hidden', !hand);
    for (const id of ['cb-listen', 'cb-prev', 'cb-next']) byId(id).classList.toggle('hidden', !intro);
    byId('cb-done').classList.toggle('hidden', intro);
    byId('cb-rate').classList.add('hidden');
    accompBtn.classList.add('hidden');
  }
  // dar ekranda ipucu iki satıra kısalır; dokununca tamamı açılır
  hint.addEventListener('click', () => hint.setAttribute('aria-expanded', String(hint.getAttribute('aria-expanded') !== 'true')));
  new ResizeObserver(() => {
    if (hint.getAttribute('aria-expanded') !== 'true') hint.classList.toggle('clamped', hint.scrollHeight > hint.clientHeight + 1);
  }).observe(hint);

  /** Bandı kapat, açık adımı bırak (şarkı sahnede kalır) */
  function clear() {
    item = null;
    ownSong = null;
    banner.classList.add('hidden');
    stage.show.showKeys([]);
  }
  // Kurs dışından şarkı yüklendi: bant kapanır, kursun yavaş çalışma hızı da bırakılır
  session.on('song', (song) => {
    if (song === ownSong) return;
    if (item) session.setSpeed(1);
    clear();
  });

  function open(next, song, { loop }) {
    ownSong = song;
    session.load(song, { speed: song.course.speed, loop });
    item = next;
    loops = 0; playSec = 0;
    router.go('#sov');
  }

  // ── Adımları başlat ──
  function startIntro(i) {
    const step = INTRO[i];
    // hazırlık adımı da bir çalışma: çubuklar düşer, tuşlara basılır, döngüde tekrar eder
    open({ intro: i }, step.song, { loop: true });
    stage.show.showKeys(step.keys || []);
    showBanner({ title: `Hazırlık ${i + 1}/${INTRO.length} — ${step.title}`, text: step.text, intro: true, hand: !!step.hand });
    byId('cb-prev').disabled = i === 0;
    byId('cb-next').textContent = i === INTRO.length - 1 ? 'Bitir' : 'İleri ›';
    session.play();           // "İleri/Başla" tıklaması kullanıcı hareketi: ses açılabilir
  }

  /** Passacaglia seviyesi ({section, level}) ya da finali ({final}) */
  function startLevel(next) {
    const song = next.final ? finalSong(next.final) : levelSong(next.section, next.level);
    open(next, song, { loop: !next.final });
    stage.show.showKeys([]);
    const s = next.section ? SECTIONS[next.section - 1] : null;
    showBanner({ title: s ? `${s.title} · ${LEVELS[next.level - 1].name}` : song.title, text: song.course.hint });
    mentor.start();
  }

  /** Kitap alıştırması: her numara "öğretmen memnun kalana dek" döngüde tekrarlanır (Beyer) */
  function startBook(it) {
    const song = bookById(it.book).song(it.level, it.group, it.no);
    open({ bk: it }, song, { loop: true });
    stage.show.showKeys([]);
    showBanner({ title: song.title, text: song.course.hint });
    accompBtn.classList.toggle('hidden', !song.notes.some((s) => s.a));
    mentor.start();
  }

  /** Sıradaki adıma geç (yoksa kurs ekranına dön). `courseId`: açık adım yokken hangi kurs. */
  function continueCourse(courseId = null) {
    const bookId = item?.bk?.book || (!item && courseId && bookById(courseId) ? courseId : null);
    if (bookId) {
      const nb = bookById(bookId).next(progress, item?.bk || null);
      if (nb) startBook(nb); else exit(courseHash(bookId));
      return;
    }
    const n = progress.next();
    if (!n) exit(courseHash('passacaglia'));
    else if (n.intro) startIntro(0);
    else startLevel(n);
  }

  /** Kurs sayfasına dön: açık adımın bölümüne */
  function exit(hash = item?.bk ? courseHash(item.bk.book, item.bk.level) : item ? courseHash('passacaglia') : '#kurs') {
    session.stop();
    clear();
    router.go(hash);
  }

  // ── Bant düğmeleri ──
  byId('cb-listen').addEventListener('click', () => session.restart());
  byId('cb-prev').addEventListener('click', () => { if (isIntro() && item.intro > 0) startIntro(item.intro - 1); });
  byId('cb-next').addEventListener('click', () => {
    if (!isIntro()) return;
    if (item.intro < INTRO.length - 1) { startIntro(item.intro + 1); return; }
    const first = !progress.state.intro;
    progress.introDone();
    if (first) toast('Hazırlık tamam · <b>+20</b> puan');
    continueCourse();
  });
  // "Tamamladım" → önce "nasıl gitti?" sorusu, sonra puan
  byId('cb-done').addEventListener('click', () => {
    if (!item || isIntro()) return;
    session.pause();
    byId('cb-done').classList.add('hidden');
    byId('cb-rate').classList.remove('hidden');
  });
  byId('cb-rate').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-stars]');
    if (!btn || !item || isIntro()) return;
    const stars = Number(btn.dataset.stars);
    const bk = item.bk;
    const book = bk ? bookById(bk.book) : null;
    const lv = book ? book.level(bk.level) : null;
    const rankBefore = progress.rank().index;
    const countBefore = lv ? book.count(progress, lv) : null;
    const gained = bk
      ? progress.complete(book.key(bk.level, bk.group), bk.no, stars, book.points)
      : item.final ? progress.complete('F', item.final, stars) : progress.complete(item.section, item.level, stars);
    const rank = progress.rank();
    const promoted = rank.index > rankBefore;
    // Ustaların tebriği: bölüm bittiyse kutlama, değilse yıldıza göre
    const countAfter = lv ? book.count(progress, lv) : null;
    if (lv && countAfter[0] === countAfter[1] && countBefore[0] < countBefore[1]) mentor.levelDone(lv.title);
    else mentor.complete(stars, promoted ? rank.title : null);
    const tail = promoted ? ` · yeni unvan: <b>${rank.title}</b>` : (rank.next ? ` · ${rank.next.title} unvanına ${fmtNum(rank.toNext)}` : '');
    toast(`${'★'.repeat(stars)} &nbsp; <b>+${gained}</b> puan${tail}`);
    continueCourse();
  });
  byId('cb-course').addEventListener('click', () => exit());

  // ── Eşlik (kitapta öğretmenin partisi) aç/kapa — seçim hatırlanır ──
  function setAccomp(on) {
    session.player.accomp = on;
    accompBtn.setAttribute('aria-pressed', String(on));
    accompBtn.textContent = on ? 'Eşlik: açık' : 'Eşlik: kapalı';
    accompBtn.classList.toggle('active', on);
    prefs.setFlag('accomp', on);
  }
  setAccomp(prefs.flag('accomp', true));
  accompBtn.addEventListener('click', () => setAccomp(!session.player.accomp));

  // ── Çalışma puanı ve ustalar ──
  // Kurs adımında çalarken geçen süre ve tamamlanan tekrarlar puan kazandırır (hazırlık hariç)
  setInterval(() => {
    if (!session.playing) return;
    playSec++;
    if (playSec === ANECDOTE_FIRST || (playSec > ANECDOTE_FIRST && (playSec - ANECDOTE_FIRST) % ANECDOTE_EVERY === 0)) mentor.anecdote();
    if (!item || isIntro()) return;
    if (++practiceAcc >= PRACTICE_CHUNK) { progress.practice(practiceAcc); practiceAcc = 0; }
  }, 1000);
  session.on('looped', () => {
    mentor.loop(++loops);
    if (!item || isIntro()) return;
    progress.practice(practiceAcc, 1);
    practiceAcc = 0;
  });

  return { startIntro, startLevel, startBook, continueCourse, exit, get item() { return item; } };
}
