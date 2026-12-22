// 20at archive: one player for every recording on the site (css/player.css; the markup is the "player" macro in
// templates/partials/player.html). Without this script the browser's own controls show; with it:
//  - a play button, the time, a seek bar and the length (known before it plays: data-duration), speed (1× to 2×,
//    for the many talks), and for video full screen; a still (poster) and a big play button before a video starts;
//  - one plays at a time: starting one pauses any other;
//  - in a list ([data-mp-list], the recordings page) the next one starts when one ends;
//  - the phone's lock screen and headphone keys show the title and work (Media Session);
//  - Space / K plays and pauses, ← and → seek 5 seconds, while the player has focus.
(() => {
  const AR = "٠١٢٣٤٥٦٧٨٩";
  const ar = (s) => String(s).replace(/\d/g, (d) => AR[d]);
  const clock = (t) => {
    if (!isFinite(t) || t < 0) t = 0;
    t = Math.floor(t);
    const h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), s = t % 60;
    return ar((h ? h + ":" + String(m).padStart(2, "0") : m) + ":" + String(s).padStart(2, "0"));
  };
  const SPEEDS = [1, 1.25, 1.5, 2];
  const ICON = {
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>',
    pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>',
    full: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5v2H6v3zm10-5h6v5h-2V6h-4zM4 15h2v3h3v2H4zm14 3v-3h2v5h-6v-2z"/></svg>',
  };
  const players = [];

  function setup(box) {
    const media = box.querySelector("audio, video");
    if (!media || box.dataset.mpReady) return;
    box.dataset.mpReady = "1";
    const video = media.tagName === "VIDEO";
    const known = parseFloat(box.dataset.duration || "0");
    media.controls = false;
    media.preload = "none";

    const bar = document.createElement("div");
    bar.className = "mp__bar";
    bar.innerHTML =
      `<button type="button" class="mp__btn mp__play" aria-label="تشغيل">${ICON.play}</button>` +
      `<span class="mp__time" aria-hidden="true">${clock(0)}</span>` +
      `<input class="mp__seek" type="range" min="0" max="${known || 0}" step="0.1" value="0" aria-label="موضع التشغيل">` +
      `<span class="mp__time mp__len">${known ? clock(known) : "–:––"}</span>` +
      `<button type="button" class="mp__btn mp__speed" aria-label="سرعة التشغيل">${ar("1")}×</button>` +
      (video ? `<button type="button" class="mp__btn mp__full" aria-label="ملء الشاشة">${ICON.full}</button>` : "");
    box.append(bar);
    const play = bar.querySelector(".mp__play"), seek = bar.querySelector(".mp__seek");
    const now = bar.querySelector(".mp__time"), len = bar.querySelector(".mp__len");
    const speed = bar.querySelector(".mp__speed"), full = bar.querySelector(".mp__full");
    let big;
    if (video) {
      big = document.createElement("button");
      big.type = "button";
      big.className = "mp__big";
      big.setAttribute("aria-label", "تشغيل الفيديو");
      big.innerHTML = ICON.play;
      box.querySelector(".mp__screen")?.append(big);
      big.addEventListener("click", () => toggle());
      media.addEventListener("click", () => toggle());
    }
    const err = document.createElement("p");
    err.className = "mp__error";
    err.hidden = true;
    err.textContent = "تعذّر تشغيل هذا التسجيل في المتصفح. يمكن تنزيله من الرابط.";
    box.append(err);

    const length = () => (isFinite(media.duration) && media.duration > 0 ? media.duration : known);
    const paint = () => {
      const p = !media.paused && !media.ended;
      play.innerHTML = p ? ICON.pause : ICON.play;
      play.setAttribute("aria-label", p ? "إيقاف مؤقت" : "تشغيل");
      box.classList.toggle("is-playing", p);
      if (big) big.hidden = p || media.currentTime > 0;
    };
    const tick = () => {
      if (!seek.matches(":active")) seek.value = media.currentTime;
      now.textContent = clock(media.currentTime);
      const pct = length() ? (100 * media.currentTime) / length() : 0;
      seek.style.setProperty("--mp-done", pct + "%");
    };
    function toggle() {
      if (media.paused || media.ended) media.play().catch(() => {});
      else media.pause();
    }

    play.addEventListener("click", toggle);
    seek.addEventListener("input", () => {
      media.currentTime = Number(seek.value);
      tick();
    });
    speed.addEventListener("click", () => {
      const next = SPEEDS[(SPEEDS.indexOf(media.playbackRate) + 1) % SPEEDS.length];
      media.playbackRate = next;
      speed.textContent = ar(String(next).replace(".", "٫")) + "×";
    });
    full?.addEventListener("click", () => {
      const screen = box.querySelector(".mp__screen") || media;
      if (document.fullscreenElement) document.exitFullscreen();
      else if (screen.requestFullscreen) screen.requestFullscreen();
      else if (media.webkitEnterFullscreen) media.webkitEnterFullscreen();   // iPhone
    });
    media.addEventListener("loadedmetadata", () => {
      if (isFinite(media.duration) && media.duration > 0) {
        seek.max = media.duration;
        len.textContent = clock(media.duration);
      }
    });
    media.addEventListener("timeupdate", tick);
    media.addEventListener("pause", paint);
    media.addEventListener("ended", () => {
      paint();
      const list = box.closest("[data-mp-list]");
      if (!list) return;
      const all = [...list.querySelectorAll("[data-mp]")];
      const next = all[all.indexOf(box) + 1];
      next?.querySelector("audio, video")?.play().catch(() => {});
      next?.scrollIntoView({ block: "nearest", behavior: "smooth" });
    });
    media.addEventListener("play", () => {
      for (const p of players) if (p !== media && !p.paused) p.pause();
      err.hidden = true;
      paint();
      session(box, media);
    });
    media.addEventListener("error", () => {
      err.hidden = false;
      box.classList.add("has-error");
    });
    box.addEventListener("keydown", (e) => {
      if (e.target.closest("a")) return;
      if (e.key === " " || e.key.toLowerCase() === "k") {
        if (e.target.tagName === "BUTTON" && e.key === " ") return;   // the button's own Space
        e.preventDefault();
        toggle();
      } else if ((e.key === "ArrowLeft" || e.key === "ArrowRight") && e.target !== seek) {
        // the page is right to left: ← goes forward
        e.preventDefault();
        media.currentTime = Math.max(0, media.currentTime + (e.key === "ArrowLeft" ? 5 : -5));
      }
    });
    players.push(media);
    paint();
  }

  function session(box, media) {
    if (!("mediaSession" in navigator)) return;
    const art = box.dataset.poster || document.querySelector('link[rel="apple-touch-icon"]')?.href;
    navigator.mediaSession.metadata = new MediaMetadata({
      title: box.dataset.title || document.title,
      artist: box.dataset.site || "عشرينات",
      album: "أرشيف عشرينات",
      artwork: art ? [{ src: art }] : [],
    });
    const on = (a, f) => { try { navigator.mediaSession.setActionHandler(a, f); } catch (_) {} };
    on("play", () => media.play());
    on("pause", () => media.pause());
    on("seekbackward", () => { media.currentTime = Math.max(0, media.currentTime - 10); });
    on("seekforward", () => { media.currentTime += 10; });
    on("seekto", (d) => { media.currentTime = d.seekTime; });
  }

  const all = () => document.querySelectorAll("[data-mp]").forEach(setup);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", all);
  else all();
  window.mpSetup = all;   // for players added later (the home page's "another recording")
})();
