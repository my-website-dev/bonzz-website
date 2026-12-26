(() => {
  const app = window.APPS[0];
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const tenang = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const tRilis = Date.parse(app.rilis);
  const tPindah = tRilis + app.hariPindah * 864e5;

  // Selisih jam server, supaya hitung mundur tidak ikut jam HP yang salah
  let selisih = 0;
  fetch(location.href, { method: "HEAD", cache: "no-store" }).then(r => {
    const d = Date.parse(r.headers.get("date"));
    if (d && Math.abs(d - Date.now()) > 30000) selisih = d - Date.now();
    tick();
  }).catch(() => {});

  // Isi data aplikasi
  $$("[data-nama]").forEach(e => e.textContent = app.nama);
  $$("[data-ringkas]").forEach(e => e.textContent = app.ringkas);
  $$("[data-versi]").forEach(e => e.textContent = app.versi);
  $$("[data-ukuran]").forEach(e => e.textContent = app.ukuran);
  $$("[data-logo]").forEach(e => e.src = app.logo);
  const fmt = t => new Intl.DateTimeFormat("id-ID", { dateStyle: "long", timeStyle: "short", timeZone: "Asia/Jakarta" }).format(t) + " WIB";
  $("#tglRilis").textContent = fmt(tRilis);
  $("#tglPindah").textContent = fmt(tPindah);

  // Pilihan tab
  const tabs = $$('[role="tab"]');
  function pilih(tab, gulir) {
    tabs.forEach(t => {
      const on = t === tab;
      t.setAttribute("aria-selected", on);
      t.tabIndex = on ? 0 : -1;
      $("#" + t.getAttribute("aria-controls")).hidden = !on;
    });
    if (gulir) $("#pilihan").scrollIntoView({ behavior: tenang ? "auto" : "smooth" });
  }
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => pilih(t, true));
    t.addEventListener("keydown", e => {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        const lain = tabs[(i + 1) % tabs.length]; lain.focus(); pilih(lain);
      }
    });
  });

  // Hitung mundur
  let status = "", timer;
  const angka = Object.fromEntries($$("[data-u]").map(e => [e.dataset.u, e]));
  function setAngka(u, v) {
    const el = angka[u], s = String(v).padStart(2, "0");
    if (el.textContent === s) return;
    el.textContent = s;
    if (!tenang && el.animate) el.animate(
      [{ transform: "scale(1.45) rotate(-7deg)" }, { transform: "none" }],
      { duration: 380, easing: "cubic-bezier(.2,1.8,.4,1)" });
  }
  function tick() {
    const now = Date.now() + selisih;
    const sisa = Math.max(0, Math.ceil((tRilis - now) / 1000));
    setAngka("h", Math.floor(sisa / 86400));
    setAngka("j", Math.floor(sisa / 3600) % 24);
    setAngka("m", Math.floor(sisa / 60) % 60);
    setAngka("d", sisa % 60);
    const baru = now >= tPindah ? "pindah" : now >= tRilis ? "buka" : "tunggu";
    if (baru !== status) ubah(baru);
  }
  function ubah(baru) {
    const langsung = status === "tunggu" && baru === "buka";
    status = baru;
    const terbuka = baru !== "tunggu";
    $("#mundur").hidden = terbuka;
    $("#terkunci").hidden = terbuka;
    $("#unduh").hidden = !terbuka;
    $("#statusTeks").textContent = terbuka ? "Sudah rilis" : "Segera rilis";
    if (terbuka) { // link APK baru dipasang setelah waktunya
      const a = $("#tombolUnduh"); a.href = app.apk; a.setAttribute("download", app.namaUnduhan);
    }
    if (baru === "pindah") {
      $("#slotRilis").appendChild($("#kartuApp"));
      $("#kosongRilis").hidden = true;
      $("#fitur").hidden = false;
      $("#kosongDatang").hidden = false;
      pilih($("#tab-rilis"));
    }
    if (langsung) ledakan();
  }

  function ledakan() {
    if (tenang) return;
    const warna = ["#ffd23f", "#2fd0ff", "#ff3b4e", "#fff", "#0a4fe0"];
    for (let i = 0; i < 90; i++) {
      const p = document.createElement("i");
      p.className = "konfeti"; p.style.background = warna[i % warna.length];
      document.body.appendChild(p);
      const x = (Math.random() - .5) * innerWidth, y = (Math.random() - .7) * innerHeight;
      p.animate([{ transform: "translate(0,0)", opacity: 1 },
        { transform: `translate(${x}px,${y}px) rotate(${Math.random() * 900}deg)`, opacity: 1, offset: .65 },
        { transform: `translate(${x}px,${y + 260}px) rotate(1000deg)`, opacity: 0 }],
        { duration: 1600 + Math.random() * 900, easing: "cubic-bezier(.15,.7,.3,1)" }).onfinish = () => p.remove();
    }
  }
  tick();
  timer = setInterval(tick, 250);
  document.addEventListener("visibilitychange", () => !document.hidden && tick());

  // Menu penjelasan
  const info = $("#info");
  $$("[data-buka]").forEach(b => b.addEventListener("click", () => info.showModal()));
  $("#tutup").addEventListener("click", () => info.close());
  info.addEventListener("click", e => e.target === info && info.close());

  if (tenang) return;

  // Kartu miring (tilt)
  $$(".tilt").forEach(k => {
    const gerak = e => {
      const r = k.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      const maks = Number(k.dataset.tilt || 8);
      k.style.setProperty("--rx", (-y * maks).toFixed(2) + "deg");
      k.style.setProperty("--ry", (x * maks).toFixed(2) + "deg");
      k.style.setProperty("--gx", (x + .5) * 100 + "%");
      k.style.setProperty("--gy", (y + .5) * 100 + "%");
    };
    const lepas = () => ["--rx", "--ry"].forEach(p => k.style.removeProperty(p));
    k.addEventListener("pointermove", gerak);
    k.addEventListener("pointerdown", gerak);
    ["pointerleave", "pointerup", "pointercancel"].forEach(n => k.addEventListener(n, lepas));
  });

  // Tombol magnet: mendekati kursor / jari
  const magnet = $$(".magnet");
  const tarik = e => magnet.forEach(b => {
    if (!b.offsetParent) return;
    const r = b.getBoundingClientRect();
    const tx = parseFloat(b.style.getPropertyValue("--mx")) || 0, ty = parseFloat(b.style.getPropertyValue("--my")) || 0;
    const dx = e.clientX - (r.left - tx + r.width / 2), dy = e.clientY - (r.top - ty + r.height / 2);
    const dekat = Math.abs(dx) < r.width / 2 + 60 && Math.abs(dy) < r.height / 2 + 60;
    b.style.setProperty("--mx", (dekat ? dx * .22 : 0) + "px");
    b.style.setProperty("--my", (dekat ? dy * .3 : 0) + "px");
  });
  const reset = () => magnet.forEach(b => { b.style.removeProperty("--mx"); b.style.removeProperty("--my"); });
  addEventListener("pointermove", tarik, { passive: true });
  addEventListener("pointerdown", tarik, { passive: true });
  ["pointerup", "pointercancel", "scroll"].forEach(n => addEventListener(n, reset, { passive: true }));

  // Gambar latar ikut bergerak halus
  const latar = $(".latar img");
  addEventListener("scroll", () => latar.style.setProperty("--geser", Math.min(scrollY * -.08, 0) + "px"), { passive: true });
})();
