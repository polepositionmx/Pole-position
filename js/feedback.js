/* ===== Comentarios, sugerencias y bugs (v1.40) =====
   Botón "Opinar" en la barra superior. El jugador elige el tipo (bug, sugerencia o comentario),
   escribe su mensaje y se guarda en Firestore, colección "feedback", usando el mismo Firebase
   que inicia nube.js. No hace falta tener cuenta para enviar. */
(function () {
  const TX = {
    es: {
      btn: "Opinar",
      title: "Comentarios y sugerencias",
      intro: "Cuéntame qué te parece el juego, qué le falta o qué falla. Me llega directo.",
      q: "¿Qué tipo de mensaje es?",
      bug: "Bug", bugD: "Algo falla o no funciona bien",
      sug: "Sugerencia", sugD: "Una idea para mejorarlo",
      com: "Comentario", comD: "Una opinión o algo que quieras decirme",
      msgL: "Tu mensaje",
      phBug: "¿Qué pasó? ¿Qué estabas haciendo cuando falló? Si puedes, dime en qué categoría y temporada ibas.",
      phSug: "¿Qué le agregarías o qué cambiarías?",
      phCom: "Lo que quieras contarme.",
      phNone: "Primero elige el tipo de mensaje.",
      contactL: "Contacto (opcional)",
      contactPh: "Correo o usuario, por si quiero responderte",
      techL: "Adjuntar datos técnicos (versión, navegador y datos básicos de tu partida) para ayudarme a resolver bugs",
      note: "No pongas contraseñas ni datos sensibles. Tu mensaje se guarda en la nube (Google Firebase).",
      send: "Enviar", sending: "Enviando…",
      needType: "Elige el tipo de mensaje para poder enviar.",
      needMsg: "Escribe al menos 5 caracteres.",
      wait: "Espera unos segundos antes de mandar otro mensaje.",
      err: "No se pudo enviar. Revisa tu conexión e inténtalo de nuevo. Tu mensaje sigue aquí.",
      okT: "¡Gracias!", okP: "Tu mensaje llegó. Lo reviso en cuanto pueda.", again: "Enviar otro", close: "Cerrar",
    },
    en: {
      btn: "Feedback",
      title: "Feedback and suggestions",
      intro: "Tell me what you think of the game, what's missing or what's broken. It reaches me directly.",
      q: "What kind of message is it?",
      bug: "Bug", bugD: "Something is broken or not working right",
      sug: "Suggestion", sugD: "An idea to make it better",
      com: "Comment", comD: "An opinion or anything you want to tell me",
      msgL: "Your message",
      phBug: "What happened? What were you doing when it failed? If you can, tell me which series and season you were in.",
      phSug: "What would you add or change?",
      phCom: "Anything you want to tell me.",
      phNone: "Pick the message type first.",
      contactL: "Contact (optional)",
      contactPh: "Email or username, in case I want to reply",
      techL: "Attach technical data (version, browser and basic info about your career) to help me fix bugs",
      note: "Don't include passwords or sensitive data. Your message is stored in the cloud (Google Firebase).",
      send: "Send", sending: "Sending…",
      needType: "Pick the message type to be able to send.",
      needMsg: "Write at least 5 characters.",
      wait: "Wait a few seconds before sending another message.",
      err: "Couldn't send it. Check your connection and try again. Your message is still here.",
      okT: "Thank you!", okP: "Your message arrived. I'll read it as soon as I can.", again: "Send another", close: "Close",
    },
    pt: {
      btn: "Feedback",
      title: "Comentários e sugestões",
      intro: "Conte o que achou do jogo, o que falta ou o que está com defeito. Chega direto para mim.",
      q: "Que tipo de mensagem é?",
      bug: "Bug", bugD: "Algo está com defeito ou não funciona bem",
      sug: "Sugestão", sugD: "Uma ideia para melhorar",
      com: "Comentário", comD: "Uma opinião ou algo que queira me dizer",
      msgL: "Sua mensagem",
      phBug: "O que aconteceu? O que você estava fazendo quando falhou? Se puder, diga em que categoria e temporada estava.",
      phSug: "O que você adicionaria ou mudaria?",
      phCom: "O que quiser me contar.",
      phNone: "Escolha primeiro o tipo de mensagem.",
      contactL: "Contato (opcional)",
      contactPh: "E-mail ou usuário, caso eu queira responder",
      techL: "Anexar dados técnicos (versão, navegador e dados básicos da sua carreira) para ajudar a resolver bugs",
      note: "Não coloque senhas nem dados sensíveis. Sua mensagem é salva na nuvem (Google Firebase).",
      send: "Enviar", sending: "Enviando…",
      needType: "Escolha o tipo de mensagem para poder enviar.",
      needMsg: "Escreva pelo menos 5 caracteres.",
      wait: "Aguarde alguns segundos antes de enviar outra mensagem.",
      err: "Não foi possível enviar. Verifique sua conexão e tente de novo. Sua mensagem continua aqui.",
      okT: "Obrigado!", okP: "Sua mensagem chegou. Vou ler assim que puder.", again: "Enviar outra", close: "Fechar",
    },
  };
  const lg = () => (typeof LANG !== "undefined" && (LANG === "en" || LANG === "pt") ? LANG : "es");
  const t = (k) => TX[lg()][k];
  const MAX = 1000, MIN = 5, COOL = 45000, KEY = "pp_fb_t";
  let lastMem = 0;

  /* ---- estilos ---- */
  const css = document.createElement("style");
  css.textContent = `.bar button.fbb:before{content:"💬"}
#fbm{position:fixed;inset:0;background:rgba(0,0,0,.7);z-index:10000;display:flex;align-items:center;justify-content:center;padding:14px}
#fbm .fbc{background:#14161c;color:#eee;border:1px solid #333;border-radius:14px;max-width:460px;width:100%;max-height:92vh;overflow:auto;padding:18px;font:16px/1.45 Barlow,system-ui,sans-serif}
#fbm h2{margin:0 0 4px;font-size:22px}
#fbm p{margin:4px 0 12px;color:#aab}
#fbm fieldset{border:0;margin:0 0 12px;padding:0}
#fbm legend{font-weight:700;margin-bottom:6px;padding:0}
#fbm .fbo{display:block;position:relative;margin:6px 0;cursor:pointer}
#fbm .fbo input{position:absolute;opacity:0;pointer-events:none;width:auto;margin:0;padding:0}
#fbm .fbo span{display:block;padding:10px 12px;border:1px solid #3a3d48;border-radius:10px;background:#1b1e26}
#fbm .fbo b{display:block}
#fbm .fbo i{display:block;font-style:normal;font-size:13px;color:#9aa}
#fbm .fbo:hover span{border-color:#666}
#fbm .fbo input:checked+span{border-color:#e10600;background:#e1060022}
#fbm .fbo input:focus-visible+span{outline:2px solid #fff;outline-offset:2px}
#fbm label.fl{display:block;font-weight:700;margin:10px 0 4px}
#fbm textarea,#fbm input.fi{width:100%;padding:10px;border-radius:8px;border:1px solid #444;background:#0d0f13;color:#fff;box-sizing:border-box;font-family:inherit;font-size:16px;line-height:1.4;margin:0}
#fbm textarea{min-height:120px;resize:vertical}
#fbm textarea:disabled{opacity:.55}
#fbm .fbn{font-size:12px;color:#889;text-align:right}
#fbm .fbk{display:flex;gap:8px;align-items:flex-start;margin:10px 0;font-size:13px;color:#bbc}
#fbm .fbk input{width:auto;margin:3px 0 0;padding:0;flex:none}
#fbm .fbm{font-size:12px;color:#889;margin:8px 0}
#fbm .fbe{min-height:18px;font-size:13px;color:#ff7b7b;margin:6px 0}
#fbm .fbh{position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden}
#fbm button{padding:11px 14px;margin:4px 0;border-radius:8px;border:0;cursor:pointer;font-weight:700;width:100%;font-size:16px}
#fbm .fp{background:#e10600;color:#fff}
#fbm .fp:disabled{opacity:.45;cursor:not-allowed}
#fbm .fs{background:#2a2d36;color:#fff}`;
  document.head.appendChild(css);

  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const $ = (s) => document.querySelector(s);

  /* ---- Firebase: reutiliza el que inicia nube.js ---- */
  function getDb() {
    return new Promise((ok, ko) => {
      let n = 0;
      const tick = () => {
        if (window.firebase && firebase.apps && firebase.apps.length && firebase.firestore) return ok(firebase.firestore());
        if (++n > 40) return ko(new Error("firebase-not-ready"));
        setTimeout(tick, 250);
      };
      tick();
    });
  }
  const lastSent = () => {
    let v = 0;
    try { v = +localStorage.getItem(KEY) || 0; } catch (e) {}
    return Math.max(v, lastMem);
  };
  const markSent = () => {
    lastMem = Date.now();
    try { localStorage.setItem(KEY, String(lastMem)); } catch (e) {}
  };

  /* ---- datos técnicos (solo si el jugador deja marcada la casilla) ---- */
  function context() {
    const o = [];
    try { if (typeof S !== "undefined" && S && S.series) o.push("serie=" + S.series, "equipo=" + S.team, "temp=" + S.season, "edad=" + S.age); } catch (e) {}
    try { if (typeof MODE !== "undefined") o.push("modo=" + MODE); } catch (e) {}
    try { if (typeof DIF !== "undefined") o.push("dif=" + DIF); } catch (e) {}
    o.push("pant=" + innerWidth + "x" + innerHeight);
    return o.join(" ").slice(0, 300);
  }
  function version() {
    try { return String(CHANGELOG[0].v); } catch (e) { return "?"; }
  }

  /* ---- ventana ---- */
  function close() {
    const m = $("#fbm");
    if (m) m.remove();
    document.removeEventListener("keydown", onKey);
  }
  const onKey = (e) => { if (e.key === "Escape") close(); };

  function open() {
    if ($("#fbm")) return;
    const m = document.createElement("div");
    m.id = "fbm";
    m.setAttribute("role", "dialog");
    m.setAttribute("aria-modal", "true");
    m.addEventListener("click", (e) => { if (e.target === m) close(); });
    document.body.appendChild(m);
    document.addEventListener("keydown", onKey);
    form(m);
  }

  function form(m) {
    let type = "";
    m.innerHTML = `<div class="fbc">
<h2>${esc(t("title"))}</h2><p>${esc(t("intro"))}</p>
<fieldset><legend>${esc(t("q"))}</legend>
<label class="fbo"><input type="radio" name="fbty" value="bug"><span><b>${esc(t("bug"))}</b><i>${esc(t("bugD"))}</i></span></label>
<label class="fbo"><input type="radio" name="fbty" value="suggestion"><span><b>${esc(t("sug"))}</b><i>${esc(t("sugD"))}</i></span></label>
<label class="fbo"><input type="radio" name="fbty" value="comment"><span><b>${esc(t("com"))}</b><i>${esc(t("comD"))}</i></span></label>
</fieldset>
<label class="fl" for="fbtx">${esc(t("msgL"))}</label>
<textarea id="fbtx" maxlength="${MAX}" disabled placeholder="${esc(t("phNone"))}"></textarea>
<div class="fbn"><span id="fbc">0</span>/${MAX}</div>
<label class="fl" for="fbct">${esc(t("contactL"))}</label>
<input class="fi" id="fbct" maxlength="100" autocomplete="off" placeholder="${esc(t("contactPh"))}">
<label class="fbk"><input type="checkbox" id="fbtk" checked><span>${esc(t("techL"))}</span></label>
<div class="fbh" aria-hidden="true"><input id="fbhp" tabindex="-1" autocomplete="off"></div>
<div class="fbm">${esc(t("note"))}</div>
<div class="fbe" id="fber" role="alert"></div>
<button class="fp" id="fbgo">${esc(t("send"))}</button>
<button class="fs" id="fbcl">${esc(t("close"))}</button>
</div>`;
    const ta = $("#fbtx"), go = $("#fbgo"), er = $("#fber");
    const ph = { bug: "phBug", suggestion: "phSug", comment: "phCom" };

    const upd = () => {
      $("#fbc").textContent = ta.value.length;
      if (type && ta.value.trim().length >= MIN && er.dataset.v) { er.textContent = ""; er.dataset.v = ""; }
    };
    m.querySelectorAll('input[name="fbty"]').forEach((r) => {
      r.onchange = () => {
        type = r.value;
        ta.disabled = false;
        ta.placeholder = t(ph[type]);
        er.textContent = "";
        ta.focus();
        upd();
      };
    });
    ta.oninput = upd;
    $("#fbcl").onclick = close;

    go.onclick = async () => {
      const msg = ta.value.trim();
      if (!type) { er.textContent = t("needType"); er.dataset.v = "1"; return; }
      if (msg.length < MIN) { er.textContent = t("needMsg"); er.dataset.v = "1"; ta.focus(); return; }
      if ($("#fbhp").value) return done(m);
      if (Date.now() - lastSent() < COOL) { er.textContent = t("wait"); return; }
      go.disabled = true;
      go.textContent = t("sending");
      er.textContent = "";
      try {
        const db = await getDb();
        const d = { type, msg: msg.slice(0, MAX), ver: version(), lang: lg(), tech: $("#fbtk").checked, t: Date.now(), ts: firebase.firestore.FieldValue.serverTimestamp() };
        const c = $("#fbct").value.trim().slice(0, 100);
        if (c) d.contact = c;
        if (d.tech) {
          d.ua = (navigator.userAgent || "").slice(0, 200);
          d.ctx = context();
          try { const u = firebase.auth().currentUser; if (u) d.uid = u.uid; } catch (e) {}
        }
        await Promise.race([
          db.collection("feedback").add(d),
          new Promise((_, ko) => setTimeout(() => ko(new Error("timeout")), 12000)),
        ]);
        markSent();
        done(m);
      } catch (e) {
        console.warn("Feedback", e);
        er.textContent = t("err");
        go.textContent = t("send");
        go.disabled = false;
      }
    };
    upd();
  }

  function done(m) {
    m.innerHTML = `<div class="fbc"><h2>${esc(t("okT"))}</h2><p>${esc(t("okP"))}</p>
<button class="fp" id="fbag">${esc(t("again"))}</button><button class="fs" id="fbcl">${esc(t("close"))}</button></div>`;
    $("#fbag").onclick = () => form(m);
    $("#fbcl").onclick = close;
  }

  /* ---- botón en la barra superior ---- */
  const b = document.createElement("button");
  b.className = "nv fbb";
  b.onclick = open;
  const label = () => { b.textContent = t("btn"); b.setAttribute("aria-label", t("title")); };
  label();
  (document.querySelector("header nav") || document.body).appendChild(b);

  /* el texto del botón sigue el idioma elegido */
  if (typeof window.setLang === "function") {
    const f = window.setLang;
    window.setLang = function () { const r = f.apply(this, arguments); label(); return r; };
  }
})();
