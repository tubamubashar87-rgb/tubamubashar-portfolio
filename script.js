/* ══════════════════════════════════════════════════════
   TUBA MUBASHAR — portfolio
   ──────────────────────────────────────────────────────
   1  gel canvas        watery shimmer + mouse ripples
   2  turbulence drift  the SVG warp, animated
   3  sound             8-bit blips, generated live
   4  the voice line    plays on the first click
   5  taskbar + menu    navigation across all six pages
   6  clock
   7  contact form
   8  playlist
   ══════════════════════════════════════════════════════ */

(function () {
  'use strict';

  const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const TOUCH   = matchMedia('(hover: none)').matches;


  /* ══ 1 · GEL CANVAS ══════════════════════════════════
     Soft blobs of light drifting over the whole page,
     plus a ring that spreads from wherever you click or
     move. Screen-blended, so it lifts colour without
     ever dimming the text underneath.                    */
  const canvas = document.getElementById('gelCanvas');

  if (canvas && !REDUCED) {
    const ctx = canvas.getContext('2d');
    let W = 0, H = 0, dpr = 1;

    function size() {
      dpr = Math.min(devicePixelRatio, 2);
      W = innerWidth;
      H = innerHeight;
      canvas.width  = W * dpr;
      canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    size();
    addEventListener('resize', size);

    const blobs = [];
    for (let i = 0; i < 7; i++) {
      blobs.push({
        x: Math.random(),
        y: Math.random(),
        r: 130 + Math.random() * 240,
        sx: (Math.random() - 0.5) * 0.00016,
        sy: (Math.random() - 0.5) * 0.00013,
        hue: [320, 285, 200, 45][i % 4],
        ph: Math.random() * 6.28
      });
    }

    const ripples = [];

    function ripple(x, y, power) {
      ripples.push({ x: x, y: y, born: performance.now(), power: power });
      if (ripples.length > 12) ripples.shift();
    }

    if (!TOUCH) {
      let last = 0;
      addEventListener('pointermove', function (e) {
        const now = performance.now();
        if (now - last < 140) return;     // don't spam
        last = now;
        ripple(e.clientX, e.clientY, 0.28);
      });
    }

    addEventListener('pointerdown', function (e) {
      ripple(e.clientX, e.clientY, 1);
    });

    (function paint(now) {
      const t = now / 1000;
      ctx.clearRect(0, 0, W, H);

      for (const b of blobs) {
        b.x += b.sx; b.y += b.sy;
        if (b.x < -0.2) b.x = 1.2; if (b.x > 1.2) b.x = -0.2;
        if (b.y < -0.2) b.y = 1.2; if (b.y > 1.2) b.y = -0.2;

        const px = b.x * W;
        const py = b.y * H + Math.sin(t * 0.4 + b.ph) * 26;
        const r  = b.r * (1 + Math.sin(t * 0.5 + b.ph) * 0.12);

        const g = ctx.createRadialGradient(px, py, 0, px, py, r);
        g.addColorStop(0.00, 'hsla(' + b.hue + ',100%,72%,0.16)');
        g.addColorStop(0.45, 'hsla(' + b.hue + ',100%,66%,0.06)');
        g.addColorStop(1.00, 'hsla(' + b.hue + ',100%,60%,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.fill();
      }

      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        const age = (now - rp.born) / 1000;
        if (age > 1.5) { ripples.splice(i, 1); continue; }

        const radius = age * 320;
        const fade = (1 - age / 1.5) * rp.power;

        ctx.strokeStyle = 'rgba(255,190,235,' + (fade * 0.5) + ')';
        ctx.lineWidth = 2 + fade * 5;
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, radius, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(190,225,255,' + (fade * 0.3) + ')';
        ctx.lineWidth = 1 + fade * 3;
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, radius * 0.66, 0, Math.PI * 2);
        ctx.stroke();
      }

      requestAnimationFrame(paint);
    })(performance.now());
  }


  /* ══ 2 · CHERRY BLOSSOM ══════════════════════════════
     Petals are built once and left to loop in CSS, so they
     cost nothing while you scroll.                         */
  function makePetals(id, count) {
    const field = document.getElementById(id);
    if (!field || REDUCED) return;

    for (let i = 0; i < count; i++) {
      const p = document.createElement('span');
      p.className = 'petal';
      const size = 7 + Math.random() * 9;

      p.style.left = (Math.random() * 100) + '%';
      p.style.width = size + 'px';
      p.style.height = size + 'px';
      p.style.opacity = 0.5 + Math.random() * 0.5;
      p.style.animationDuration =
        (7 + Math.random() * 9) + 's, ' + (2 + Math.random() * 2.5) + 's';
      p.style.animationDelay =
        (-Math.random() * 14) + 's, ' + (-Math.random() * 3) + 's';

      field.appendChild(p);
    }
  }

  makePetals('petals', TOUCH ? 14 : 26);
  makePetals('petals2', TOUCH ? 10 : 18);


  /* ══ 3 · SOUND ═══════════════════════════════════════
     Square waves from the Web Audio API. No files, so
     nothing to load and nothing to go missing.           */
  let audio = null;
  let soundOn = true;

  function ac() {
    if (!audio) {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return null;
      audio = new C();
    }
    if (audio.state === 'suspended') audio.resume();
    return audio;
  }

  function blip(freq, dur, type, vol) {
    if (!soundOn) return;
    const a = ac();
    if (!a) return;

    const osc = a.createOscillator();
    const gain = a.createGain();
    osc.type = type || 'square';
    osc.frequency.setValueAtTime(freq, a.currentTime);
    gain.gain.setValueAtTime(vol || 0.06, a.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + (dur || 0.08));
    osc.connect(gain).connect(a.destination);
    osc.start();
    osc.stop(a.currentTime + (dur || 0.08));
  }

  // the classic two-note coin
  function coin() {
    blip(988, 0.07);
    setTimeout(function () { blip(1319, 0.16); }, 70);
  }

  // a rising four-note run, for entering a section
  function warpSound() {
    [523, 659, 784, 1047].forEach(function (f, i) {
      setTimeout(function () { blip(f, 0.09); }, i * 55);
    });
  }

  const soundBtn = document.getElementById('soundToggle');
  if (soundBtn) {
    soundBtn.addEventListener('click', function () {
      soundOn = !soundOn;
      soundBtn.classList.toggle('off', !soundOn);
      soundBtn.textContent = soundOn ? '\u266A' : '\u2715';
      soundBtn.setAttribute('aria-label', soundOn ? 'Turn sound off' : 'Turn sound on');

      const song = document.getElementById('npAudio');
      if (song) song.muted = !soundOn;

      if (soundOn) coin();
    });
  }

  /* HOVER — a soft tick as the cursor passes over anything live.
     Kept quiet and short, or it turns into a headache fast.       */
  const HOVERABLE = [
    'button', 'a', 'input', 'textarea',
    '.icon', '.tool', '.win', '.svc-item', '.playlist li',
    '.console', '.badge', '.ticks li', '.lvl-no', '.lvl-name',
    '.mq-track span', '.card-lamp', '.side-girl', '.stage',
    '.girl-tall', '.girl-walk', '.cover', '.hp-bar'
  ].join(', ');

  let lastHover = null;

  if (!TOUCH) {
    document.addEventListener('pointerover', function (e) {
      const hit = e.target.closest(HOVERABLE);
      if (!hit || hit === lastHover) return;
      lastHover = hit;

      // big targets get a lower, gentler note than small ones
      const big = hit.classList.contains('win') ||
                  hit.classList.contains('console');
      blip(big ? 520 : 1180, 0.035, 'triangle', big ? 0.022 : 0.03);
    });

    document.addEventListener('pointerout', function (e) {
      if (lastHover && !lastHover.contains(e.relatedTarget)) lastHover = null;
    });
  }

  // every button, link and icon gets a blip
  document.addEventListener('click', function (e) {
    const hit = e.target.closest('button, a, .icon, .tool, .playlist li');
    if (!hit || hit.id === 'soundToggle') return;
    if (hit.classList.contains('tb') || hit.dataset.go) coin();
    else blip(660, 0.06);
  });


  /* ══ 4 · THE VOICE ═══════════════════════════════════
     Not a robot reading a sentence — a cartoon voice.

     Each letter fires a short pitched blip, the pitch
     wobbling with the vowels, while the words type
     themselves into the bubble. It's how handheld games
     did dialogue, and it lands far cuter than the browser
     reading the line out flat.

     Prefer your own voice? Drop an mp3 at assets/hello.mp3
     and the site plays that instead. Nothing else changes.
     ═══════════════════════════════════════════════════ */
  const meetBtn = document.getElementById('meetBtn');
  const girl    = document.getElementById('girlWalk');
  const bubble  = document.getElementById('speechBubble');
  const speech  = document.getElementById('speechText');

  const LINE = 'Heyy! Tuba Mubashar here \u2665';

  // higher and slower than before — this is what makes it read as girlish
  const VOICE_STEP = 74;

  // higher notes for vowels, softer ones between — this is the
  // whole trick behind a voice sounding sweet instead of flat
  const HIGH = [1047, 1175, 1319, 1397];
  const LOW  = [784, 880, 932, 988];

  function say(text, done) {
    if (!speech) return;
    speech.textContent = '';

    let i = 0;
    (function step() {
      if (i >= text.length) { if (done) done(); return; }

      const ch = text[i];
      speech.textContent += ch;

      if (/[a-z\u2665]/i.test(ch)) {
        const vowel = /[aeiou]/i.test(ch);
        const set = vowel ? HIGH : LOW;
        const note = set[(Math.random() * set.length) | 0];

        if (soundOn) {
          const a = ac();
          if (a) {
            const osc = a.createOscillator();
            const gain = a.createGain();
            const filter = a.createBiquadFilter();

            // triangle through a lowpass = round and soft,
            // not the harsh square the buttons use
            osc.type = 'triangle';
            filter.type = 'lowpass';
            filter.frequency.value = 1500;

            // a small upward bend on every syllable — the thing that makes
            // a voice sound bright and friendly rather than flat
            osc.frequency.setValueAtTime(note * 0.94, a.currentTime);
            osc.frequency.exponentialRampToValueAtTime(
              note * (vowel ? 1.10 : 1.02), a.currentTime + 0.07);
            osc.frequency.exponentialRampToValueAtTime(
              note * (vowel ? 1.02 : 0.96), a.currentTime + 0.14);

            gain.gain.setValueAtTime(0.0001, a.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.07, a.currentTime + 0.016);
            gain.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + 0.15);

            osc.connect(filter).connect(gain).connect(a.destination);
            osc.start();
            osc.stop(a.currentTime + 0.16);
          }
        }
      }

      i++;
      // punctuation gets a beat, like a real pause
      setTimeout(step, /[!,.]/.test(ch) ? 300 : VOICE_STEP);
    })();
  }

  function hello() {
    // a recording wins if you've made one
    const file = new Audio('assets/hello.mp3');
    file.volume = 0.95;

    file.play()
      .then(function () {
        if (speech) speech.textContent = LINE;
      })
      .catch(function () {
        say(LINE);
      });
  }

  if (meetBtn) {
    meetBtn.addEventListener('click', function () {
      ac();                       // this real click is what unlocks audio
      girl.classList.add('in');
      warpSound();

      setTimeout(function () {
        bubble.classList.add('in');
        hello();
      }, 900);

      meetBtn.textContent = 'say it again';
    });
  }


  /* ══ 5 · TASKBAR + START MENU ════════════════════════ */
  const startBtn  = document.getElementById('startBtn');
  const startMenu = document.getElementById('startMenu');
  const tbs       = [].slice.call(document.querySelectorAll('.tb'));

  let scrolling = null;

  function go(sel) {
    const target = document.querySelector(sel);
    if (!target) return;
    closeMenu();

    if (REDUCED) { target.scrollIntoView(); return; }

    const from = scrollY;
    const to   = target.getBoundingClientRect().top + scrollY;
    const dist = to - from;

    // ~0.55s whatever the distance, so long jumps don't drag
    const dur = Math.min(700, 260 + Math.abs(dist) * 0.18);
    const t0  = performance.now();

    if (scrolling) cancelAnimationFrame(scrolling);

    (function glide(now) {
      const k = Math.min(1, (now - t0) / dur);
      const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      scrollTo(0, from + dist * e);
      if (k < 1) scrolling = requestAnimationFrame(glide);
    })(performance.now());
  }

  document.addEventListener('click', function (e) {
    const btn = e.target.closest('[data-go]');
    if (btn) { go(btn.dataset.go); return; }

    if (startMenu && !startMenu.hidden &&
        !e.target.closest('#startMenu') && !e.target.closest('#startBtn')) {
      closeMenu();
    }
  });

  // desktop icons: double-click, like the real thing
  document.querySelectorAll('.icon').forEach(function (icon) {
    icon.addEventListener('dblclick', function () { go(icon.dataset.go); });
  });

  function closeMenu() {
    if (!startMenu) return;
    startMenu.hidden = true;
    startBtn.classList.remove('on');
  }

  if (startBtn) {
    startBtn.addEventListener('click', function () {
      startMenu.hidden = !startMenu.hidden;
      startBtn.classList.toggle('on', !startMenu.hidden);
    });
  }

  addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeMenu();
  });

  // highlight whichever section is on screen
  const pages = [].slice.call(document.querySelectorAll('.page'));

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        const id = '#' + en.target.id;
        tbs.forEach(function (b) {
          b.classList.toggle('active', b.dataset.go === id);
        });
      });
    }, { threshold: 0.4 });

    pages.forEach(function (p) { io.observe(p); });
  }


  /* ══ 6 · CLOCK ═══════════════════════════════════════ */
  const clock = document.getElementById('clock');
  const year  = document.getElementById('year');

  if (year) year.textContent = new Date().getFullYear();

  if (clock) {
    (function tick() {
      const d = new Date();
      let h = d.getHours();
      const m = String(d.getMinutes()).padStart(2, '0');
      const ap = h >= 12 ? 'PM' : 'AM';
      h = h % 12 || 12;
      clock.textContent = h + ':' + m + ' ' + ap;
      setTimeout(tick, 20000);
    })();
  }


  /* ══ 7 · CONTACT FORM ════════════════════════════════ */
  const form = document.getElementById('msgForm');
  const note = document.getElementById('msgNote');

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      note.className = 'note';

      const name    = form.elements.name.value.trim();
      const email   = form.elements.email.value.trim();
      const message = form.elements.message.value.trim();

      if (!name || !email || !message) {
        note.textContent = 'Fill in every box first!';
        note.classList.add('bad');
        blip(180, 0.18);
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        note.textContent = 'That email looks off — mind checking it?';
        note.classList.add('bad');
        blip(180, 0.18);
        return;
      }

      const endpoint = form.getAttribute('action');
      if (!endpoint) {
        note.textContent = 'Not connected yet — paste your Formspree URL into action="" in index.html.';
        return;
      }

      const btn = form.querySelector('button[type="submit"]');
      const label = btn.textContent;
      btn.disabled = true;
      btn.textContent = 'sending...';

      fetch(endpoint, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' }
      })
        .then(function (res) {
          if (!res.ok) throw new Error('rejected');
          form.reset();
          note.textContent = 'Sent! Talk soon \u2665';
          note.classList.add('good');
          coin();
        })
        .catch(function () {
          note.textContent = 'That didn\u2019t go through. Email me directly instead?';
          note.classList.add('bad');
          blip(180, 0.18);
        })
        .then(function () {
          btn.disabled = false;
          btn.textContent = label;
        });
    });
  }


  /* ══ 8 · MUSIC PLAYER ════════════════════════════════
     Plays assets/song.mp3 if it's there. If it isn't, the
     Spotify embed shows instead so there's always something
     to hear — and the artist still gets credited either way.
     ═══════════════════════════════════════════════════ */
  const mp3Btn   = document.getElementById('mp3Btn');
  const mp3Panel = document.getElementById('mp3Panel');
  const mp3Close = document.getElementById('mp3Close');

  const song     = document.getElementById('npAudio');
  const npPlay   = document.getElementById('npPlay');
  const npBack   = document.getElementById('npBack');
  const npFwd    = document.getElementById('npFwd');
  const npBar    = document.getElementById('npBar');
  const npFill   = document.getElementById('npFill');
  const npNow    = document.getElementById('npNow');
  const npEnd    = document.getElementById('npEnd');
  const npArt    = document.querySelector('.np-art');
  const npFall   = document.getElementById('npFallback');

  let haveFile = false;

  function fmtTime(sec) {
    if (!isFinite(sec)) return '0:00';
    const m = Math.floor(sec / 60);
    const s2 = Math.floor(sec % 60);
    return m + ':' + String(s2).padStart(2, '0');
  }

  if (song) {
    song.addEventListener('loadedmetadata', function () {
      haveFile = true;
      npEnd.textContent = fmtTime(song.duration);
    });

    // every source failed — say so plainly instead of failing silently
    function noSong() {
      if (haveFile) return;
      if (npFall) npFall.hidden = false;
      [npBar, npPlay, npBack, npFwd].forEach(function (el) {
        if (el) el.style.display = 'none';
      });
      const t = document.querySelector('.np-time');
      if (t) t.style.display = 'none';
    }

    song.addEventListener('error', noSong);
    // <source> tags report their own failures, and the last one deciding
    // it can't play is the real signal
    setTimeout(function () {
      if (!haveFile && song.networkState === HTMLMediaElement.NETWORK_NO_SOURCE) noSong();
    }, 2500);

    song.addEventListener('timeupdate', function () {
      if (!song.duration) return;
      npFill.style.width = (song.currentTime / song.duration * 100) + '%';
      npNow.textContent = fmtTime(song.currentTime);
    });

    song.addEventListener('ended', function () {
      npPlay.textContent = '\u25B6';
      if (npArt) npArt.classList.remove('on');
    });

    npPlay.addEventListener('click', function () {
      if (!haveFile) return;
      if (song.paused) {
        song.play();
        npPlay.textContent = '\u23F8';
        if (npArt) npArt.classList.add('on');
      } else {
        song.pause();
        npPlay.textContent = '\u25B6';
        if (npArt) npArt.classList.remove('on');
      }
    });

    npBack.addEventListener('click', function () {
      song.currentTime = Math.max(0, song.currentTime - 10);
    });
    npFwd.addEventListener('click', function () {
      song.currentTime = Math.min(song.duration || 0, song.currentTime + 10);
    });

    npBar.addEventListener('click', function (e) {
      if (!song.duration) return;
      const r = npBar.getBoundingClientRect();
      song.currentTime = ((e.clientX - r.left) / r.width) * song.duration;
    });
  }

  function closeMp3() {
    if (mp3Panel) mp3Panel.hidden = true;
  }

  if (mp3Btn && mp3Panel) {
    mp3Btn.addEventListener('click', function (e) {
      e.stopPropagation();
      mp3Panel.hidden = !mp3Panel.hidden;

      if (!mp3Panel.hidden) {
        coin();
        // opening it starts the song — that's what the button is for
        if (haveFile && song.paused) {
          song.play().then(function () {
            npPlay.textContent = '\u23F8';
            if (npArt) npArt.classList.add('on');
          }).catch(function () {});
        }
      }
    });

    if (mp3Close) {
      mp3Close.addEventListener('click', function (e) {
        e.stopPropagation();
        closeMp3();
      });
    }

    document.addEventListener('click', function (e) {
      if (mp3Panel.hidden) return;
      if (e.target.closest('#mp3Panel') || e.target.closest('#mp3Btn')) return;
      closeMp3();
    });

    addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeMp3();
    });
  }


  /* ══ 9 · PLAYLIST ════════════════════════════════════ */
  const songBtn  = document.getElementById('songToggle');
  const playlist = document.getElementById('playlist');

  if (songBtn && playlist) {
    songBtn.addEventListener('click', function () {
      playlist.hidden = !playlist.hidden;
      songBtn.textContent = playlist.hidden ? '\u25B6' : '\u23F8';
    });
  }

})();
