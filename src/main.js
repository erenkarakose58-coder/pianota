// ── Pianota — uygulamanın kuruluşu ────────────────────────────────────────
// Burada yalnız parçalar oluşturulup birbirine bağlanır; iş mantığı modüllerdedir:
//   core/     müzik modeli ve çalma motoru (DOM yok)
//   content/  şarkılar, kurslar, ilerleme kaydı
//   scene/    three.js: piyano, karakter, şov ve 3D görünümleri
//   ui/       DOM bileşenleri: nota kâğıdı, porte, 2D klavye, ustalar
//   app/      ekranlar ve akış: oturum, yönlendirici, sahne, denetimler, kurs

import { audio } from './core/audio.js';
import { SONGS } from './content/songs.js';
import { CourseProgress } from './content/progress.js';
import { Mentor } from './ui/mentor.js';
import { byId } from './app/dom.js';
import { createSession } from './app/session.js';
import { createRouter } from './app/router.js';
import { createStage } from './app/stage.js';
import { createTransport } from './app/transport.js';
import { createShell } from './app/shell.js';
import { createLibrary } from './app/library.js';
import { createFreePlay } from './app/free-play.js';
import { createToast } from './app/toast.js';
import { createRunner } from './app/course/runner.js';
import { createCourseScreen } from './app/course/screen.js';

const DEFAULT_SONG = 'passacaglia';

const session = createSession();
const router = createRouter();
const stage = createStage({ session });
createTransport({ session, stage });

const progress = new CourseProgress();
const mentor = new Mentor(byId('stage-view'));
const runner = createRunner({ session, stage, progress, mentor, router, toast: createToast(byId('toast')) });
const course = createCourseScreen({ progress, runner, router });
const library = createLibrary({ session, router });
const free = createFreePlay();

createShell({ router, stage, session, screens: { course, lessons: library, free } });

// Piyano kayıtları hemen yüklenmeye başlar; ses ilk tıklamada açılır
const loading = byId('show-loading');
audio.onProgress = (n, total) => {
  loading.textContent = `Piyano sesleri yükleniyor %${Math.round((n / total) * 100)}`;
  if (n >= total) loading.classList.add('done');
};
audio.preload();

stage.restore();
session.setSpeed(1);
session.load(SONGS.find((s) => s.id === DEFAULT_SONG) || SONGS[0]);
router.start();
