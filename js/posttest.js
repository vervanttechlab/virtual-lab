// DAL3 Virtual Lab: the proctored post-test (student page) and the trainer's Post-test page.
// The questions come from the class server only after the test starts (camera on); the answer key never leaves the server.
// What a web page can do: BLOCK copy, paste, selecting, right-click and printing; DETECT leaving the page or the app, leaving
// full screen, Print Screen, a second screen (Chrome/Edge on a PC) and the camera going off. Each detected rule break is
// recorded on the server; after 2 warnings the 3rd submits the test. A phone camera pointed at the screen can't be stopped:
// the name watermark and the camera photos are the deterrent.

const PHOTO_EVERY_MS = 120000;
const BLOCK_KEYS = new Set(["c", "v", "x", "a", "p", "s", "u", "f"]);
const KINDS = {
  away: "You left the test page (another tab, window or app).",
  fullscreen: "You left full screen.",
  printscreen: "You pressed Print Screen.",
  screen: "A second screen was connected.",
  camera: "Your camera was turned off.",
  reopen: "The test page was closed or reloaded.",
};

const TRAINER_KINDS = {
  away: "Left the test page (another tab, window or app)", fullscreen: "Left full screen", printscreen: "Pressed Print Screen",
  screen: "Connected a second screen", camera: "Camera turned off", reopen: "Closed or reloaded the test page, then came back",
};

const isPhone = () => /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) || (matchMedia("(pointer: coarse)").matches && Math.max(screen.width, screen.height) < 1100);
const extendedScreen = () => (typeof screen.isExtended === "boolean" ? screen.isExtended : null);   // Chrome/Edge on a PC; null = can't tell
const inFullscreen = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
async function enterFullscreen() {
  const d = document.documentElement, fn = d.requestFullscreen || d.webkitRequestFullscreen;
  if (!fn || inFullscreen()) return inFullscreen();
  try { await fn.call(d, { navigationUI: "hide" }); } catch { /* refused */ }
  return inFullscreen();
}
function exitFullscreen() {
  const fn = document.exitFullscreen || document.webkitExitFullscreen;
  if (fn && inFullscreen()) fn.call(document).catch(() => {});
}

// ------------------------------------------------------------------ student
export async function viewPostTest(d) {
  const { app, el, call, toast, session, onLeave } = d;
  const me = session.get();
  const phone = isPhone();
  let stream = null;
  const stopCamera = () => { if (stream) stream.getTracks().forEach((t) => t.stop()); stream = null; };
  onLeave(stopCamera);

  const page = (...kids) => {
    document.body.classList.remove("has-snav", "has-bnav");
    app.replaceChildren(el("main", { class: "page narrow ptpage" }, ...kids));
  };
  const back = el("a", { class: "btn", href: "#/" }, "Back to Home");
  let st;
  try { st = await call("postStatus", {}); }
  catch (e) {
    return page(el("div", { class: "pagehead" }, el("div", { class: "kicker" }, "Post-test"), el("h2", {}, "The post-test can't load")),
      el("p", {}, /unknown action/i.test(e.message) ? "The class server is not ready for the post-test yet. Tell your trainer." : e.message), back);
  }
  if (st.done) return page(doneBox(st.score, st.max, st.reason), back);
  if (!st.open && !st.started) return page(el("div", { class: "pagehead" }, el("div", { class: "kicker" }, "Post-test"), el("h2", {}, "The post-test is not open yet")),
    el("p", {}, "Your trainer opens it on the day of the test. Come back to this page then."), back);

  function doneBox(score, max, reason) {
    return el("div", { class: "ptdone" }, el("div", { class: "kicker" }, "Post-test"), el("h2", {}, "Your post-test is submitted"),
      el("div", { class: "ptscore" }, `${score} / ${max}`),
      reason && /rule/.test(reason) ? el("p", { class: "note" }, "The lab submitted your test because the rules were broken 3 times. Your trainer can see every rule break.") : "",
      el("p", { class: "muted" }, "Thank you. You can close this page."));
  }

  // ---- 1. rules, checks, consent
  const video = el("video", { class: "ptcam", autoplay: true, muted: true, playsinline: true });
  const checks = el("ul", { class: "ptchecks" });
  const row = (ok, text) => el("li", { class: ok === true ? "ok" : ok === false ? "bad" : "na" }, el("b", {}, ok === true ? "✓" : ok === false ? "✗" : "–"), " ", text);
  const consent = el("input", { type: "checkbox", name: "consent" });
  const startBtn = el("button", { class: "btn primary", type: "button", disabled: true }, "Start the post-test");
  const camBtn = el("button", { class: "btn", type: "button" }, "Turn on my camera");
  let camOk = false;
  async function runChecks() {
    const ext = extendedScreen();
    const fsOk = !!(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen);
    checks.replaceChildren(
      row(camOk, camOk ? "Camera is on" : "Camera: tap 'Turn on my camera' and allow it"),
      phone ? row(null, "Phone: one screen") : row(ext === true ? false : ext === false ? true : null, ext === true ? "A second screen is connected: unplug it (or set Display to 'Show only on 1')" : "One screen"),
      phone ? row(null, fsOk ? "Full screen will be used" : "This phone can't use full screen: stay on this page") : row(fsOk, fsOk ? "Full screen is available" : "This browser can't use full screen: use Chrome or Edge"));
    startBtn.disabled = !(camOk && consent.checked && (phone || (ext !== true && fsOk)));
  }
  camBtn.addEventListener("click", async () => {
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } }, audio: false });
      video.srcObject = stream;
      camOk = true;
      camBtn.hidden = true;
    } catch { toast("The camera is needed for the post-test. Allow the camera in the browser, then try again.", "bad"); }
    runChecks();
  });
  consent.addEventListener("change", runChecks);
  if (screen.addEventListener) screen.addEventListener("change", runChecks);
  onLeave(() => screen.removeEventListener && screen.removeEventListener("change", runChecks));
  page(
    el("div", { class: "pagehead" }, el("div", { class: "kicker" }, "Post-test · Days 1–11"), el("h2", {}, "Before you start"),
      el("div", { class: "meta" }, "50 questions · 60 minutes · one attempt")),
    el("div", { class: "panel panel-pad ptrules" },
      el("h3", {}, "The rules"),
      el("ol", {},
        el("li", {}, "Your camera stays on for the whole test. A photo is taken every 2 minutes and at every rule break."),
        el("li", {}, phone ? "Stay on this page. Do not switch apps, open notifications or take screenshots." : "The test runs in full screen. Do not leave full screen, open another tab or window, or press Print Screen."),
        el("li", {}, "Copy, paste, selecting text and right-click are turned off."),
        phone ? "" : el("li", {}, "Use one screen only: no extended monitor."),
        el("li", {}, el("b", {}, "Each rule break is recorded. After 2 warnings, the 3rd rule break submits your test as it is.")),
        el("li", {}, "Your answers are saved as you go. When the 60 minutes end, the test is submitted by itself."))),
    el("div", { class: "ptcamwrap" }, video, camBtn),
    checks,
    el("label", { class: "chk ptconsent" }, consent, " I agree: my camera is on during the test, and the photos are saved for my trainer only, to check the test was fair (Data Privacy Act of 2012). They are not shared with anyone else."),
    el("div", { class: "btnrow" }, startBtn, back));
  runChecks();

  startBtn.addEventListener("click", async () => {
    startBtn.disabled = true;
    startBtn.textContent = "Starting…";
    if (!phone && !(await enterFullscreen())) { toast("Allow full screen to start the test.", "bad"); startBtn.disabled = false; startBtn.textContent = "Start the post-test"; return; }
    if (phone) await enterFullscreen();
    try {
      const r = await call("postStart", { consent: true, device: `${phone ? "phone" : "pc"} · ${navigator.userAgent}`.slice(0, 200) });
      if (r.done) { exitFullscreen(); stopCamera(); return page(doneBox(r.score, r.max, r.reason), back); }
      runTest(r);
    } catch (e) { exitFullscreen(); toast(e.message, "bad"); startBtn.disabled = false; startBtn.textContent = "Start the post-test"; }
  });

  // ---- 2. the test
  function runTest(t) {
    window.__dal3Exam = true;
    const answers = { ...(t.answers || {}) };
    const items = t.items, skew = t.now - Date.now();
    let cur = 0, finished = false, breaks = t.violations || 0, away = false, lastBreak = 0;
    const off = [];
    const on = (target, ev, fn, opt) => { target.addEventListener(ev, fn, opt); off.push(() => target.removeEventListener(ev, fn, opt)); };
    const timers = [];

    // watermark: the student's name and ID across the questions (a photo of the screen shows who it was)
    const mark = `${me.name || ""} · ${me.id} · `.repeat(6);
    const water = el("div", { class: "ptwater", "aria-hidden": "true" }, ...Array.from({ length: 14 }, () => el("div", {}, mark)));
    const timer = el("span", { class: "pttime" }, "60:00");
    const count = el("span", { class: "ptcount" });
    const warn = el("span", { class: "ptwarn" });
    const cam = el("video", { class: "ptcam small", autoplay: true, muted: true, playsinline: true });
    cam.srcObject = stream;
    const qbox = el("div", { class: "ptq" });
    const grid = el("div", { class: "ptgrid" });
    const prev = el("button", { class: "btn", type: "button" }, "‹ Previous");
    const next = el("button", { class: "btn primary", type: "button" }, "Next ›");
    const submit = el("button", { class: "btn", type: "button" }, "Submit the test");
    const veil = el("div", { class: "ptveil", hidden: true });
    const shellEl = el("div", { class: "ptexam" + (phone ? " phone" : "") },
      el("header", { class: "ptbar" }, el("b", {}, t.title), count, warn, el("span", { class: "grow" }), timer, cam),
      el("div", { class: "ptbody" }, water, qbox, el("div", { class: "ptnav" }, prev, next, el("span", { class: "grow" }), submit), grid),
      veil);
    document.body.classList.remove("has-snav", "has-bnav");
    document.body.classList.add("ptlock");
    app.replaceChildren(shellEl);

    const saveSoon = (() => { let h = 0; return () => { clearTimeout(h); h = setTimeout(() => call("postSave", { answers }, { quiet: true }).then(handleDone).catch(() => {}), 800); }; })();
    function drawGrid() {
      grid.replaceChildren(...items.map((it, i) => {
        const b = el("button", { class: "ptdot" + (answers[it.n] != null ? " done" : "") + (i === cur ? " cur" : ""), type: "button" }, String(i + 1));
        b.addEventListener("click", () => { cur = i; draw(); });
        return b;
      }));
      const n = Object.keys(answers).length;
      count.textContent = `${n} of ${items.length} answered`;
      warn.textContent = breaks ? `Rule breaks: ${breaks} of ${t.warnings} warnings` : "";
      warn.classList.toggle("on", !!breaks);
    }
    function draw() {
      const it = items[cur];
      qbox.replaceChildren(el("div", { class: "ptqn" }, `Question ${cur + 1} of ${items.length}`), el("div", { class: "ptqt" }, it.q),
        el("div", { class: "ptopts" }, ...it.options.map((o, k) => {
          const b = el("button", { class: "ptopt" + (answers[it.n] === o ? " sel" : ""), type: "button" }, el("span", { class: "k" }, "ABCDE"[k]), el("span", {}, o));
          b.addEventListener("click", () => { answers[it.n] = o; saveSoon(); draw(); });
          return b;
        })));
      prev.disabled = cur === 0;
      next.disabled = cur === items.length - 1;
      drawGrid();
    }
    prev.addEventListener("click", () => { if (cur > 0) { cur--; draw(); } });
    next.addEventListener("click", () => { if (cur < items.length - 1) { cur++; draw(); } });
    submit.addEventListener("click", () => {
      const left = items.length - Object.keys(answers).length;
      showVeil(el("div", { class: "ptmsg" }, el("h3", {}, "Submit the test?"),
        el("p", {}, left ? `${left} question${left === 1 ? " is" : "s are"} still blank. You can't change your answers after submitting.` : "All questions are answered. You can't change your answers after submitting."),
        el("div", { class: "btnrow" }, btn("Submit now", "primary", () => finish("submitted")), btn("Go back", "", hideVeil))));
    });
    const btn = (label, cls, fn) => { const b = el("button", { class: "btn " + cls, type: "button" }, label); b.addEventListener("click", fn); return b; };
    function showVeil(content) { veil.replaceChildren(content); veil.hidden = false; }
    function hideVeil() { veil.hidden = true; veil.replaceChildren(); }

    // ---- camera photos
    function photo(kind) {
      if (!stream || !cam.videoWidth) return;
      const c = document.createElement("canvas"), w = 320;
      c.width = w; c.height = Math.round(w * cam.videoHeight / cam.videoWidth);
      c.getContext("2d").drawImage(cam, 0, 0, c.width, c.height);
      call("postPhoto", { img: c.toDataURL("image/jpeg", 0.6), kind }, { quiet: true }).catch(() => {});
    }
    timers.push(setInterval(() => photo("check"), PHOTO_EVERY_MS));
    setTimeout(() => photo(t.answers && Object.keys(t.answers).length ? "resume" : "start"), 1500);

    // ---- rule breaks
    async function ruleBreak(kind) {
      if (finished || Date.now() - lastBreak < 2500) return;            // one action fires several events: count it once
      lastBreak = Date.now();
      photo(kind);
      try {
        const r = await call("postViolation", { kind, answers }, { quiet: true });
        if (handleDone(r)) return;
        breaks = r.count || breaks + 1;
      } catch { breaks++; }
      drawGrid();
      const left = t.warnings - breaks;
      showVeil(el("div", { class: "ptmsg bad" }, el("h3", {}, `Warning ${breaks} of ${t.warnings}`), el("p", {}, KINDS[kind] || "A test rule was broken."),
        el("p", {}, el("b", {}, left > 0 ? `${left} more warning${left === 1 ? "" : "s"}, then the next rule break submits your test.` : "The next rule break submits your test.")),
        el("p", { class: "small" }, "This was recorded, with a camera photo."),
        btn("Go back to the test", "primary", async () => { if (!phone) await enterFullscreen(); if (camAlive()) hideVeil(); })));
    }
    const camAlive = () => !!stream && stream.getVideoTracks().some((tr) => tr.readyState === "live" && tr.enabled);
    on(document, "visibilitychange", () => {
      if (document.hidden) { away = true; veil.hidden = false; ruleBreak("away"); }
    });
    on(window, "blur", () => { away = true; shellEl.classList.add("blurred"); setTimeout(() => { if (away && !document.hasFocus()) ruleBreak("away"); }, 400); });
    on(window, "focus", () => { away = false; shellEl.classList.remove("blurred"); });
    on(document, "fullscreenchange", () => { if (!phone && !inFullscreen() && !finished) ruleBreak("fullscreen"); });
    on(document, "webkitfullscreenchange", () => { if (!phone && !inFullscreen() && !finished) ruleBreak("fullscreen"); });
    const onKey = (e) => {
      const k = (e.key || "").toLowerCase();
      if (e.key === "PrintScreen" || e.code === "PrintScreen") {
        e.preventDefault();
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(" ").catch(() => {});
        ruleBreak("printscreen");
        return;
      }
      if ((e.ctrlKey || e.metaKey) && (BLOCK_KEYS.has(k) || (e.shiftKey && ["i", "j", "c", "s"].includes(k)))) { e.preventDefault(); e.stopPropagation(); toast("Copy, paste and shortcuts are turned off during the test.", "bad"); }
      if (k === "f12" || k === "contextmenu") e.preventDefault();
    };
    on(window, "keydown", onKey, true);
    on(window, "keyup", (e) => { if (e.key === "PrintScreen" || e.code === "PrintScreen") onKey(e); }, true);
    for (const ev of ["copy", "cut", "paste", "contextmenu", "selectstart", "dragstart", "drop"]) on(document, ev, (e) => e.preventDefault(), true);
    on(window, "beforeprint", () => ruleBreak("printscreen"));
    on(window, "beforeunload", (e) => { if (!finished) { e.preventDefault(); e.returnValue = ""; } });
    if (screen.addEventListener) on(screen, "change", () => { if (extendedScreen() === true) ruleBreak("screen"); });
    if (stream) stream.getVideoTracks().forEach((tr) => { tr.addEventListener("ended", () => camOff()); tr.addEventListener("mute", () => camOff()); });
    function camOff() {
      if (finished) return;
      ruleBreak("camera");
      setTimeout(() => showVeil(el("div", { class: "ptmsg bad" }, el("h3", {}, "Turn your camera back on"), el("p", {}, "The test continues only with the camera on."),
        btn("Turn on my camera", "primary", async () => {
          try {
            stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" }, audio: false });
            cam.srcObject = stream;
            stream.getVideoTracks().forEach((tr) => { tr.addEventListener("ended", () => camOff()); tr.addEventListener("mute", () => camOff()); });
            if (!phone) await enterFullscreen();
            hideVeil();
          } catch { toast("Allow the camera in the browser.", "bad"); }
        }))), 300);
    }
    // came back to a test already started (reload, crash, closed tab): it counts as leaving the page
    if (t.answers && (Object.keys(t.answers).length || t.violations)) setTimeout(() => ruleBreak("reopen"), 600);

    // ---- time
    function tick() {
      const ms = t.deadline - (Date.now() + skew);
      if (ms <= 0) { timer.textContent = "0:00"; finish("time"); return; }
      const m = Math.floor(ms / 60000), s = Math.floor(ms / 1000) % 60;
      timer.textContent = `${m}:${String(s).padStart(2, "0")}`;
      timer.classList.toggle("low", ms < 5 * 60000);
    }
    timers.push(setInterval(tick, 1000));
    tick();

    function teardown() {
      finished = true;
      window.__dal3Exam = false;
      off.forEach((f) => f());
      timers.forEach((h) => clearInterval(h));
      document.body.classList.remove("ptlock");
      exitFullscreen();
      stopCamera();
    }
    onLeave(teardown);
    function handleDone(r) {
      if (!r || !r.done || finished) return false;
      teardown();
      page(doneBox(r.score, r.max, r.reason), back);
      return true;
    }
    async function finish(reason) {
      if (finished) return;
      showVeil(el("div", { class: "ptmsg" }, el("h3", {}, reason === "time" ? "Time is up" : "Submitting…"), el("p", {}, "Sending your answers.")));
      for (let i = 0; i < 4; i++) {
        try {
          const r = await call("postSubmit", { answers, reason }, { quiet: true });
          if (handleDone({ ...r, done: true })) return;
          return;
        } catch (e) { if (i === 3) { showVeil(el("div", { class: "ptmsg bad" }, el("h3", {}, "Not sent yet"), el("p", {}, `${e.message}. Check the connection.`), btn("Try again", "primary", () => finish(reason)))); } }
        await new Promise((res) => setTimeout(res, 1500));
      }
    }
    draw();
  }
}

// ------------------------------------------------------------------ trainer
export async function viewPostBoard(d) {
  const { shell, el, trainerCall, toast, modal, onLeave } = d;
  const body = el("div", {}, el("p", { class: "muted" }, "Loading…"));
  const openBtn = el("button", { class: "btn primary small", type: "button" }, "Open the post-test");
  const csvBtn = el("button", { class: "btn small", type: "button" }, "Download results (CSV)");
  const folderA = el("a", { class: "btn small", target: "_blank", rel: "noopener noreferrer", hidden: true }, "Photos folder (Drive)");
  const meta = el("div", { class: "meta" }, "");
  shell("Trainer board › Post-test", "#/trainer",
    el("div", { class: "pagehead" }, el("div", { class: "kicker" }, "Trainer"), el("h2", {}, "Post-test"), meta),
    el("div", { class: "toolrow" }, openBtn, csvBtn, folderA), body, { __cls: "page narrow wide" });
  let data = null;
  const hm = (v) => (v ? new Date(v).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "");
  const statusOf = (s) => !s.session ? "Not started" : s.session.status === "submitted" ? "Submitted" : "In progress";
  async function load() {
    try { data = await trainerCall("postBoard", {}, { quiet: true }); }
    catch (e) {
      body.replaceChildren(el("p", { class: "note" }, /unknown action/i.test(e.message) ?
        "The class server needs the post-test files first: paste Code.gs, PostTest.gs and PostTestServer.gs in Apps Script, then Deploy › Manage deployments › New version." : e.message));
      return;
    }
    draw();
  }
  function draw() {
    const st = data.students, n = (x) => st.filter((s) => statusOf(s) === x).length;
    meta.textContent = `${data.title} · ${data.items} questions · ${data.minutes} minutes · ${data.open ? "OPEN" : "closed"} · ` +
      `${n("Submitted")} submitted, ${n("In progress")} in progress, ${n("Not started")} not started`;
    openBtn.textContent = data.open ? "Close the post-test" : "Open the post-test";
    openBtn.classList.toggle("primary", !data.open);
    if (data.folder) { folderA.href = data.folder; folderA.hidden = false; }
    const tb = el("tbody", {}, ...st.map((s) => {
      const ss = s.session, v = ss ? ss.violations.length : 0, status = statusOf(s);
      const left = ss && status === "In progress" ? Math.max(0, Math.round((new Date(ss.deadline) - Date.now()) / 60000)) : null;
      const tr = el("tr", { class: "pt-" + status.replace(/\s/g, "").toLowerCase() },
        el("td", {}, el("b", {}, s.name), el("div", { class: "small mono" }, s.id)),
        el("td", {}, status, left != null ? el("div", { class: "small muted" }, `${ss.answered}/${data.items} answered · ${left} min left`) :
          ss && status === "Submitted" ? el("div", { class: "small muted" }, ss.reason) : ""),
        el("td", { class: "num" }, ss && ss.score !== "" && ss.score != null ? `${ss.score} / ${data.items}` : "—"),
        el("td", { class: v ? (v > 2 ? "ptv bad" : "ptv warn") : "ptv" }, v ? `${v}` : "0"),
        el("td", { class: "small" }, ss ? (/^phone/.test(ss.device) ? "Phone" : "PC") : ""),
        el("td", {}, s.photos.length ? `${s.photos.length}` : "0"),
        el("td", {}, ss ? btn("Details", () => details(s)) : "", ss ? btn("Allow retake", () => retake(s)) : ""));
      return tr;
    }));
    body.replaceChildren(el("table", { class: "pttable" },
      el("thead", {}, el("tr", {}, ...["Student", "Status", "Score", "Rule breaks", "Device", "Photos", ""].map((h) => el("th", {}, h)))), tb),
      el("p", { class: "small muted" }, "Rule breaks: leaving the page or app, leaving full screen, Print Screen, a second screen, camera off, reopening the test. " +
        "After 2 warnings the 3rd submits the test. Refreshes every 15 seconds."));
  }
  const btn = (label, fn) => { const b = el("button", { class: "btn small", type: "button" }, label); b.addEventListener("click", fn); return b; };
  function details(s) {
    const ss = s.session;
    modal(`${s.name} · Post-test`, el("div", {},
      el("p", {}, `Started ${hm(ss.started)} · ${statusOf(s)}${ss.reason ? " (" + ss.reason + ")" : ""} · ${ss.device}`),
      el("h3", {}, `Rule breaks (${ss.violations.length})`),
      ss.violations.length ? el("ol", {}, ...ss.violations.map((v) => el("li", {}, `${hm(v.at)} · ${TRAINER_KINDS[v.kind] || v.kind}`))) : el("p", { class: "muted" }, "None."),
      el("h3", {}, `Camera photos (${s.photos.length})`),
      s.photos.length ? el("ul", { class: "small" }, ...s.photos.map((p) => el("li", {}, `${hm(p.at)} · ${p.kind} · `,
        el("a", { href: p.url, target: "_blank", rel: "noopener noreferrer" }, "open")))) : el("p", { class: "muted" }, "None yet.")), { wide: true });
  }
  async function retake(s) {
    const m = modal("Allow a retake", el("div", { class: "form" },
      el("p", {}, `${s.name} can start the post-test again with new question order. The first attempt, its rule breaks and photos stay on record.`),
      el("div", { class: "actions" }, btn("Allow retake", async () => {
        try { await trainerCall("postReset", { sid: s.id }); m.close(); toast(`${s.name} can take the post-test again.`, "good"); load(); }
        catch (e) { toast(e.message, "bad"); }
      }), btn("Cancel", () => m.close()))));
  }
  openBtn.addEventListener("click", async () => {
    if (!data) return;
    openBtn.disabled = true;
    try { await trainerCall("setConfig", { day: "post", item: "test", enabled: !data.open }); toast(data.open ? "Post-test closed." : "Post-test open: students see it on Home.", "good"); await load(); }
    catch (e) { toast(e.message, "bad"); }
    openBtn.disabled = false;
  });
  csvBtn.addEventListener("click", () => {
    if (!data) return;
    const q = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const lines = [["StudentID", "Name", "Status", "Score", "Max", "RuleBreaks", "Reason", "Device", "Photos"].join(",")].concat(data.students.map((s) => {
      const ss = s.session || {};
      return [s.id, s.name, statusOf(s), ss.score ?? "", data.items, (ss.violations || []).length, ss.reason || "", /^phone/.test(ss.device || "") ? "Phone" : ss.device ? "PC" : "", s.photos.length].map(q).join(",");
    }));
    const a = el("a", { href: URL.createObjectURL(new Blob(["﻿" + lines.join("\r\n")], { type: "text/csv" })), download: "DAL3_PostTest_Results.csv" });
    document.body.append(a); a.click(); a.remove();
  });
  const h = setInterval(load, 15000);
  onLeave(() => clearInterval(h));
  load();
}
