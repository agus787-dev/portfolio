(function () {
  "use strict";
  var LANG = "en";
  try { var qs = new URLSearchParams(location.search).get("lang"); LANG = qs || localStorage.getItem("lang") || "en"; } catch (e) {}
  if (LANG !== "ko") LANG = "en";
  var TXT = {
    en: { phrases: ["post-train language models", "pre-train GPTs from scratch", "write the eval set before training", "ship models as tested APIs", "build React front ends for them"], prefix: "I ",
          outs: ["AI/LLM Engineer", "Full-Stack Developer"], caps: ["Skill areas", "Hidden layer 1", "Hidden layer 2", "Roles"], neuron: "Input neuron", btn: "한국어" },
    ko: { phrases: ["언어 모델을 사후 학습합니다", "GPT를 처음부터 사전 학습합니다", "학습 전에 평가셋부터 만듭니다", "모델을 테스트된 API로 배포합니다", "React 프런트엔드까지 직접 만듭니다"], prefix: "저는 ",
          outs: ["AI/LLM 엔지니어", "풀스택 개발자"], caps: ["기술 영역", "은닉층 1", "은닉층 2", "직무"], neuron: "입력 뉴런", btn: "English" }
  };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Hero: drifting neural network ---------- */
  var canvas = document.getElementById("net");
  if (canvas && canvas.getContext) {
    var ctx = canvas.getContext("2d");
    var W = 0, H = 0, DPR = Math.min(window.devicePixelRatio || 1, 2);
    var pts = [], mouse = { x: -9999, y: -9999 };
    var colors = ["31,95,139", "20,150,160", "110,90,200"];

    function resize() {
      var r = canvas.parentElement.getBoundingClientRect();
      W = r.width; H = r.height;
      canvas.width = W * DPR; canvas.height = H * DPR;
      canvas.style.width = W + "px"; canvas.style.height = H + "px";
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      var n = Math.round(Math.min(90, (W * H) / 14000));
      pts = [];
      for (var i = 0; i < n; i++) {
        pts.push({
          x: Math.random() * W, y: Math.random() * H,
          vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35,
          r: 1.5 + Math.random() * 2.2, c: colors[i % 3]
        });
      }
    }

    function frame() {
      ctx.clearRect(0, 0, W, H);
      var maxD = 130;
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i];
        if (!reduce) {
          p.x += p.vx; p.y += p.vy;
          if (p.x < 0 || p.x > W) p.vx *= -1;
          if (p.y < 0 || p.y > H) p.vy *= -1;
          var mdx = mouse.x - p.x, mdy = mouse.y - p.y, md = Math.sqrt(mdx * mdx + mdy * mdy);
          if (md < 160) { p.x += mdx * 0.004; p.y += mdy * 0.004; }
        }
        for (var j = i + 1; j < pts.length; j++) {
          var q = pts[j], dx = p.x - q.x, dy = p.y - q.y, d = Math.sqrt(dx * dx + dy * dy);
          if (d < maxD) {
            ctx.strokeStyle = "rgba(" + p.c + "," + (0.18 * (1 - d / maxD)).toFixed(3) + ")";
            ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
          }
        }
        ctx.fillStyle = "rgba(" + p.c + ",0.55)";
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      }
      if (!reduce) requestAnimationFrame(frame);
    }

    window.addEventListener("resize", resize);
    canvas.parentElement.addEventListener("mousemove", function (e) {
      var r = canvas.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
    });
    canvas.parentElement.addEventListener("mouseleave", function () { mouse.x = mouse.y = -9999; });
    resize(); frame();
  }

  /* ---------- Language (EN / KO) ---------- */
  var EN = null;
  function applyLang(l) {
    var K = window.I18N_KO; if (!K) return;
    var qa = function (sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); };
    var term = document.querySelector(".term pre");
    if (!EN) {
      EN = { map: {}, title: document.title, term: term ? term.innerHTML : "" };
      Object.keys(K.map).forEach(function (sel) { EN.map[sel] = qa(sel).map(function (e) { return e.innerHTML; }); });
    }
    Object.keys(K.map).forEach(function (sel) {
      qa(sel).forEach(function (e, i) {
        var v = l === "ko" ? K.map[sel][i] : EN.map[sel][i];
        if (v != null) e.innerHTML = v;
      });
    });
    document.title = l === "ko" ? K.html_title : EN.title;
    if (term) term.innerHTML = l === "ko" ? K.term : EN.term;
    document.documentElement.lang = l;
    var pre = document.getElementById("typedPrefix"); if (pre) pre.textContent = TXT[l].prefix;
    var ty = document.getElementById("typed"); if (ty) ty.textContent = TXT[l].phrases[0];
    var b = document.getElementById("langBtn"); if (b) b.textContent = TXT[l].btn;
    try { localStorage.setItem("lang", l); } catch (e) {}
    if (window.__nnRelabel) window.__nnRelabel();
  }
  var langBtn = document.getElementById("langBtn");
  if (langBtn) langBtn.addEventListener("click", function () { LANG = LANG === "ko" ? "en" : "ko"; applyLang(LANG); });
  if (LANG === "ko") applyLang("ko");

  /* ---------- Hero: typing line ---------- */
  var typed = document.getElementById("typed");
  if (typed && !reduce) {
    var pi = 0, ci = typed.textContent.length, del = true;
    setTimeout(function tick() {
      var phrases = TXT[LANG].phrases;
      if (pi >= phrases.length) pi = 0;
      if (ci > phrases[pi].length) ci = phrases[pi].length;
      if (del) { ci--; if (ci === 0) { del = false; pi = (pi + 1) % phrases.length; } }
      else { ci++; if (ci === phrases[pi].length) { del = true; typed.textContent = phrases[pi]; return setTimeout(tick, 1800); } }
      typed.textContent = phrases[pi].slice(0, ci);
      setTimeout(tick, del ? 28 : 55);
    }, 2200);
  }

  /* ---------- Project filters ---------- */
  var buttons = document.querySelectorAll(".filters button");
  var cards = document.querySelectorAll("#projects .project");
  Array.prototype.forEach.call(buttons, function (b) {
    b.addEventListener("click", function () {
      Array.prototype.forEach.call(buttons, function (x) { x.classList.remove("on"); });
      b.classList.add("on");
      var f = b.getAttribute("data-f");
      Array.prototype.forEach.call(cards, function (c) {
        c.classList.toggle("hidden", f !== "all" && c.getAttribute("data-cat") !== f);
      });
    });
  });

  /* ---------- Reveal on scroll ---------- */
  var rev = document.querySelectorAll(".reveal, .project, .timeline .row");
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { threshold: 0.08 });
    Array.prototype.forEach.call(rev, function (el) { el.classList.add("pre"); io.observe(el); });
  }

  /* ---------- Skills network ---------- */
  var svg = document.getElementById("nn"), panel = document.getElementById("nnPanel");
  if (!svg || !panel) return;
  var NS = "http://www.w3.org/2000/svg";
  var cats = [
    { name: "LLMs", out: [0], color: "#1f5f8b", skills: ["Transformer architecture", "Pre-training from scratch", "BPE tokenizer training", "SFT", "LoRA / QLoRA", "PEFT", "bitsandbytes", "RLHF", "DPO", "RAG", "Evaluation design", "Hugging Face Transformers", "Qwen2.5", "Prompt engineering"] },
    { name: "Deep Learning", out: [0], color: "#2b7a9e", skills: ["PyTorch", "CNNs", "Image classification", "Video action recognition", "Mixed precision (AMP)", "OpenCV"] },
    { name: "Reinforcement", out: [0], color: "#6e5ac8", skills: ["PPO", "Gymnasium environments", "Stable-Baselines3", "Reward design", "Baseline-policy evaluation"] },
    { name: "ML & Data", out: [0], color: "#14969f", skills: ["Scikit-learn", "imbalanced-learn (SMOTE)", "Hyperparameter search", "Cross-validation", "Pandas", "NumPy", "DuckDB", "Data cleaning", "Deduplication", "PII masking"] },
    { name: "MLOps", out: [0, 1], color: "#0f7a6c", skills: ["FastAPI", "Docker", "GitHub Actions", "pytest", "Hugging Face Spaces", "AWS EC2", "Railway", "Vercel", "Gradio", "Kaggle / Colab GPUs"] },
    { name: "Frontend", out: [1], color: "#c0632b", skills: ["React 19", "Next.js", "TypeScript", "Vite", "Tailwind CSS", "shadcn/ui", "Material UI", "React Bootstrap", "TanStack Query", "Redux Toolkit", "Zustand", "React Hook Form", "Zod", "react-i18next"] },
    { name: "Backend", out: [1], color: "#a8456b", skills: ["Node.js", "Express", "MongoDB", "MySQL", "Firebase", "REST", "WebSocket", "Socket.IO", "JWT", "OAuth 2.0", "NextAuth", "Stripe", "Payme / Click / Uzum", "Nodemailer", "Git", "Linux"] }
  ];
  var outs = TXT[LANG].outs;
  var X = [150, 335, 515, 690], H1 = 8, H2 = 5;
  function ys(n, top, bot) { var a = []; for (var i = 0; i < n; i++) a.push(top + (bot - top) * (n === 1 ? 0.5 : i / (n - 1))); return a; }
  var L0 = ys(cats.length, 50, 470), L1 = ys(H1, 40, 480), L2 = ys(H2, 90, 430), L3 = ys(2, 150, 330);

  function el(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    (parent || svg).appendChild(e); return e;
  }
  var gEdges = el("g", { "class": "edges" }), gNodes = el("g", { "class": "nodes" });
  var edges = [];
  function edge(x1, y1, x2, y2, key) {
    var e = el("line", { x1: x1, y1: y1, x2: x2, y2: y2, "class": "edge" }, gEdges);
    e._key = key; edges.push(e); return e;
  }
  var i, j;
  for (i = 0; i < L0.length; i++) for (j = 0; j < H1; j++) edge(X[0], L0[i], X[1], L1[j], "a" + i + "-" + j);
  for (i = 0; i < H1; i++) for (j = 0; j < H2; j++) edge(X[1], L1[i], X[2], L2[j], "b" + i + "-" + j);
  for (i = 0; i < H2; i++) for (j = 0; j < 2; j++) edge(X[2], L2[i], X[3], L3[j], "c" + i + "-" + j);

  // hidden + output nodes
  var hid1 = L1.map(function (y) { return el("circle", { cx: X[1], cy: y, r: 9, "class": "hnode" }, gNodes); });
  var hid2 = L2.map(function (y) { return el("circle", { cx: X[2], cy: y, r: 10, "class": "hnode" }, gNodes); });
  var outLabels = [];
  var outN = L3.map(function (y, k) {
    var c = el("circle", { cx: X[3], cy: y, r: 15, "class": "onode" }, gNodes);
    var t = el("text", { x: X[3], y: y + 40, "class": "olabel", "text-anchor": "middle" }, gNodes); t.textContent = outs[k];
    outLabels.push(t);
    return c;
  });
  // layer captions
  var capEls = [X[0], X[1], X[2], X[3]].map(function (x, k) {
    var t = el("text", { x: x, y: 512, "class": "cap", "text-anchor": "middle" }, gNodes); t.textContent = TXT[LANG].caps[k]; return t;
  });
  // input nodes
  var inN = cats.map(function (c, k) {
    var g = el("g", { "class": "inode", tabindex: 0, role: "button", "aria-label": c.name }, gNodes);
    el("circle", { cx: X[0], cy: L0[k], r: 13, fill: c.color }, g);
    var t = el("text", { x: X[0] - 22, y: L0[k] + 5, "text-anchor": "end", "class": "ilabel" }, g); t.textContent = c.name;
    g.addEventListener("mouseenter", function () { stop(); select(k); });
    g.addEventListener("focus", function () { stop(); select(k); });
    g.addEventListener("click", function () { stop(); select(k); });
    return g;
  });

  function pick(k, n, m, salt) { var s = []; for (var t = 0; t < m; t++) s.push((k * 3 + t * 2 + salt) % n); return s.filter(function (v, idx, a) { return a.indexOf(v) === idx; }); }

  function select(k) {
    var c = cats[k];
    var a = pick(k, H1, 3, 0), b = pick(k, H2, 2, 1), o = c.out;
    var on = {};
    a.forEach(function (h) { on["a" + k + "-" + h] = 1; b.forEach(function (h2) { on["b" + h + "-" + h2] = 1; }); });
    b.forEach(function (h2) { o.forEach(function (q) { on["c" + h2 + "-" + q] = 1; }); });
    edges.forEach(function (e) {
      var act = !!on[e._key];
      e.classList.toggle("act", act);
      e.style.stroke = act ? c.color : "";
    });
    hid1.forEach(function (n, idx) { var act = a.indexOf(idx) > -1; n.classList.toggle("act", act); n.style.fill = act ? c.color : ""; });
    hid2.forEach(function (n, idx) { var act = b.indexOf(idx) > -1; n.classList.toggle("act", act); n.style.fill = act ? c.color : ""; });
    outN.forEach(function (n, idx) { var act = o.indexOf(idx) > -1; n.classList.toggle("act", act); n.style.fill = act ? c.color : ""; });
    inN.forEach(function (g, idx) { g.classList.toggle("act", idx === k); g.classList.toggle("dim", idx !== k); });
    panel.style.setProperty("--c", c.color);
    outs = TXT[LANG].outs;
    panel.innerHTML = '<p class="nn-k">' + TXT[LANG].neuron + " " + (k + 1) + " / " + cats.length + "</p><h3>" + c.name + "</h3>" +
      '<p class="nn-o">→ ' + o.map(function (q) { return outs[q]; }).join(" &amp; ") + "</p>" +
      '<ul class="chips">' + c.skills.map(function (s) { return "<li>" + s + "</li>"; }).join("") + "</ul>";
  }

  var cur = 0, timer = null;
  function stop() { if (timer) { clearInterval(timer); timer = null; } }
  var origSelect = select;
  select = function (k) { cur = k; origSelect(k); };
  window.__nnRelabel = function () {
    outs = TXT[LANG].outs;
    outLabels.forEach(function (t, k) { t.textContent = outs[k]; });
    capEls.forEach(function (t, k) { t.textContent = TXT[LANG].caps[k]; });
    origSelect(cur);
  };
  select(0);
  if (!reduce) timer = setInterval(function () { cur = (cur + 1) % cats.length; select(cur); }, 3200);
})();
