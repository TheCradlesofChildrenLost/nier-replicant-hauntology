/* ==========================================================================
   《〈尼尔：复制体〉：幽灵与哀悼的不可能》同构交互控制器
   1. 五重光色气候带 (IntersectionObserver)
   2. 原位墓穴注释 (悬停轻预览 + 点击段落下方原位开室，绝不跳转文末)
   3. 全局事后性回溯透镜 (Route A ↔ Route B 幽灵旁批)
   4. 踪迹显影开关 (Sous Rature)
   5. 双轨投递漂流邮笺 (Destinerrance)
   6. 三方面甲听觉滤网 (L'effet de visière)
   7. 白之书目录逐行涂抹器 (Sous Rature Erasure)
   8. 电子“神奇写字板”与 System Data 底层蜡基实验 (localStorage, 零联网)
   ========================================================================== */

(function () {
  "use strict";

  const body = document.body;
  const notesDataEl = document.getElementById("notes-data");
  const NOTES = notesDataEl ? JSON.parse(notesDataEl.textContent) : {};

  /* ---------- 1. Reading Progress & Five-Zone Climate Shift ---------- */
  const progressFill = document.getElementById("progress-fill");
  const zoneBadge = document.getElementById("zone-badge");
  const ZONE_LABELS = {
    "salt-2053": "2053 · 盛夏白盐",
    "crypt-3465": "3465 · 过曝墓穴",
    "visor-3470": "3470 · 面甲白光",
    "ash-terminal": "废墟 · 声字灰烬",
    "void-0000": "0000 · 黑幕涂抹",
    "sterile-2021": "2021 · 纯白剧场"
  };

  function updateProgress() {
    const doc = document.documentElement;
    const max = doc.scrollHeight - window.innerHeight;
    const pct = max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0;
    if (progressFill) progressFill.style.width = pct.toFixed(2) + "%";
  }

  window.addEventListener("scroll", updateProgress, { passive: true });
  updateProgress();

  const sections = Array.from(document.querySelectorAll(".hero, .chapter-section[data-zone]"));
  const tocLinks = Array.from(document.querySelectorAll(".toc-link[data-target]"));

  function setZone(zone, secId) {
    if (zone && body.getAttribute("data-zone") !== zone) {
      body.setAttribute("data-zone", zone);
      if (zoneBadge && ZONE_LABELS[zone]) {
        zoneBadge.textContent = ZONE_LABELS[zone];
      }
      syncToggleUI();
    }
    if (secId) {
      tocLinks.forEach((a) => {
        a.classList.toggle("active", a.getAttribute("data-target") === secId);
      });
    }
  }

  if ("IntersectionObserver" in window && sections.length) {
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length) {
          const el = visible[0].target;
          const z = el.getAttribute("data-zone") || "salt-2053";
          setZone(z, el.id || "sec-note");
        }
      },
      { rootMargin: "-18% 0px -62% 0px", threshold: 0.01 }
    );
    sections.forEach((s) => io.observe(s));
  }

  /* ---------- 2. Global Toggles (Grimoire Weiss/Noir / Route B / Focus) ---------- */
  const btnGrimoire = document.querySelectorAll("[data-action='toggle-grimoire']");
  const btnRoute = document.querySelectorAll("[data-action='toggle-route']");
  const btnFocus = document.querySelectorAll("[data-action='toggle-focus']");
  const sigilEl = document.getElementById("grimoire-sigil");
  const crestLabelEl = document.getElementById("hero-crest-label");

  const GRIMOIRE_CYCLE = ["auto", "weiss", "noir"];

  function syncToggleUI() {
    const grimoire = body.getAttribute("data-grimoire") || "auto";
    const zone = body.getAttribute("data-zone") || "salt-2053";
    const isB = body.getAttribute("data-route") === "B";
    const isFocus = body.getAttribute("data-focus") === "true";

    const isCurrentlyNoir = grimoire === "noir" || (grimoire === "auto" && zone === "void-0000");

    btnGrimoire.forEach((b) => {
      b.setAttribute("aria-pressed", String(grimoire !== "auto"));
      if (grimoire === "auto") b.textContent = "典籍 · 随章自动";
      else if (grimoire === "weiss") b.textContent = "白之书 · WEISS";
      else b.textContent = "黑之书 · NOIR";
    });

    if (sigilEl) sigilEl.textContent = isCurrentlyNoir ? "黒" : "白";
    if (crestLabelEl) {
      crestLabelEl.textContent = isCurrentlyNoir ? "GRIMOIRE NOIR · 黒の書" : "GRIMOIRE WEISS · 白の書";
    }

    btnRoute.forEach((b) => {
      b.setAttribute("aria-pressed", String(isB));
      b.textContent = isB ? "事后性 · Route B" : "初读 · Route A";
    });
    btnFocus.forEach((b) => {
      b.setAttribute("aria-pressed", String(isFocus));
      b.textContent = isFocus ? "退出专注" : "专注阅读";
    });
  }

  btnGrimoire.forEach((b) =>
    b.addEventListener("click", () => {
      const cur = body.getAttribute("data-grimoire") || "auto";
      const next = GRIMOIRE_CYCLE[(GRIMOIRE_CYCLE.indexOf(cur) + 1) % GRIMOIRE_CYCLE.length];
      body.setAttribute("data-grimoire", next);
      if (next !== "auto" && body.getAttribute("data-focus") === "true") {
        body.setAttribute("data-focus", "false");
      }
      syncToggleUI();
    })
  );

  btnRoute.forEach((b) =>
    b.addEventListener("click", () => {
      const next = body.getAttribute("data-route") === "B" ? "A" : "B";
      body.setAttribute("data-route", next);
      if (next === "B" && body.getAttribute("data-focus") === "true") {
        body.setAttribute("data-focus", "false");
      }
      syncToggleUI();
    })
  );

  btnFocus.forEach((b) =>
    b.addEventListener("click", () => {
      const next = body.getAttribute("data-focus") === "true" ? "false" : "true";
      body.setAttribute("data-focus", next);
      syncToggleUI();
    })
  );

  syncToggleUI();

  /* ---------- 2b. Collapsible Panels (English Abstract & Scope Note) ---------- */
  function setCollapseState(panelId, open) {
    const panel = document.getElementById(panelId);
    const btn = document.querySelector(`[data-collapse-target='${panelId}']`);
    if (!panel || !btn) return;
    panel.hidden = !open;
    btn.setAttribute("aria-expanded", String(open));
    const labelOpen = btn.getAttribute("data-label-open");
    const labelClosed = btn.getAttribute("data-label-closed");
    if (labelOpen && labelClosed) {
      btn.textContent = open ? labelOpen : labelClosed;
    }
  }

  document.querySelectorAll("[data-collapse-target]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = btn.getAttribute("data-collapse-target");
      const panel = document.getElementById(targetId);
      if (!panel) return;
      setCollapseState(targetId, panel.hidden);
    });
  });

  // Auto-expand Scope Note when clicking TOC links pointing inside #sec-note
  document.querySelectorAll('a[href^="#sec-note"]').forEach((a) => {
    a.addEventListener("click", () => {
      setCollapseState("scope-note-panel", true);
    });
  });

  /* ---------- 3. Mobile Drawer (Root Level, 100dvh, Scroll Lock) ---------- */
  const drawer = document.getElementById("mobile-drawer");
  const backdrop = document.getElementById("drawer-backdrop");
  const openDrawerBtn = document.getElementById("open-drawer");
  const closeDrawerBtn = document.getElementById("close-drawer");

  function setDrawer(open) {
    if (!drawer || !backdrop) return;
    drawer.classList.toggle("open", open);
    backdrop.classList.toggle("open", open);
    drawer.setAttribute("aria-hidden", String(!open));
    body.classList.toggle("drawer-open", open);
  }

  if (openDrawerBtn) openDrawerBtn.addEventListener("click", () => setDrawer(true));
  if (closeDrawerBtn) closeDrawerBtn.addEventListener("click", () => setDrawer(false));
  if (backdrop) backdrop.addEventListener("click", () => setDrawer(false));

  if (drawer) {
    drawer.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => setDrawer(false));
    });
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      setDrawer(false);
      hideTooltip();
    }
  });

  /* ---------- 4. In-Place Crypt Footnotes (Hover Preview + Click In-Place Drawer) ---------- */
  const tooltip = document.getElementById("fn-tooltip");
  let tooltipTimer = null;

  function showTooltip(btn) {
    if (!tooltip || window.matchMedia("(hover: none)").matches) return;
    const id = btn.getAttribute("data-note");
    const html = NOTES[id];
    if (!html) return;
    tooltip.innerHTML = `<div class="fn-tooltip-head">注 [${id}] · 点击原位展开墓穴注释</div><div>${html}</div>`;
    const r = btn.getBoundingClientRect();
    const tw = Math.min(390, window.innerWidth - 24);
    let left = r.left + r.width / 2 - tw / 2;
    left = Math.max(12, Math.min(left, window.innerWidth - tw - 12));
    tooltip.style.width = tw + "px";
    tooltip.style.left = left + "px";
    tooltip.style.top = "0px";
    tooltip.classList.add("visible");
    const th = tooltip.offsetHeight;
    let top = r.top - th - 10;
    if (top < 66) top = r.bottom + 10;
    tooltip.style.top = top + "px";
  }

  function hideTooltip() {
    if (tooltip) tooltip.classList.remove("visible");
  }

  document.querySelectorAll(".fn-ref").forEach((btn) => {
    btn.addEventListener("mouseenter", () => {
      clearTimeout(tooltipTimer);
      showTooltip(btn);
    });
    btn.addEventListener("mouseleave", () => {
      tooltipTimer = setTimeout(hideTooltip, 80);
    });
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      hideTooltip();
      const id = btn.getAttribute("data-note");
      const para = btn.closest("p, li");
      if (!para || !NOTES[id]) return;

      const existing = para.nextElementSibling;
      if (existing && existing.classList.contains("crypt-drawer") && existing.getAttribute("data-note") === id) {
        existing.remove();
        btn.setAttribute("aria-expanded", "false");
        return;
      }

      if (existing && existing.classList.contains("crypt-drawer")) {
        const oldId = existing.getAttribute("data-note");
        para.querySelectorAll(`.fn-ref[data-note='${oldId}']`).forEach((b) => b.setAttribute("aria-expanded", "false"));
        existing.remove();
      }

      const box = document.createElement("aside");
      box.className = "crypt-drawer";
      box.setAttribute("data-note", id);
      box.setAttribute("role", "note");
      box.innerHTML = `
        <div class="crypt-drawer-bar">
          <span>CRYPT NOTE · 注 [${id}]</span>
          <button type="button" class="crypt-close">合拢</button>
        </div>
        <div class="crypt-drawer-content">${NOTES[id]}</div>
      `;
      box.querySelector(".crypt-close").addEventListener("click", () => {
        box.remove();
        btn.setAttribute("aria-expanded", "false");
      });
      para.insertAdjacentElement("afterend", box);
      btn.setAttribute("aria-expanded", "true");
    });
  });

  /* ---------- 5. Destinerrance Dual Postal Track (Ch 1.3) ---------- */
  const POSTAL_DATA = {
    seafront: [
      { n: "01 · 寄出", t: "早逝恋人的缺席", d: "几十年前客死异乡的出海恋人，发信主体早已不复存在。" },
      { n: "02 · 截留篡改", t: "邮局暗室伪造笔迹", d: "历任邮差与镇民推开木箱在暗室里代笔回信，将死亡悬置为“在途”。" },
      { n: "03 · 失达收件", t: "灯塔顶端独居老妇", d: "无论选择告知真相（1,000 G）或继续欺骗（0 G），皆无法阻挡黑文病夺命。" },
      { n: "04 · 尾声", t: "空荡分拣台", d: "邮差对着空气低语：“但愿这最终让她感到了幸福。”——投递彻底悬空。" }
    ],
    gestalt: [
      { n: "01 · 寄出", t: "2053 年濒灭旧人类", d: "为躲避白盐化症候群，将原初灵魂“格式塔”与肉身剥离，寄出千年遗书。" },
      { n: "02 · 千年延宕", t: "1,412 年投递漂流", d: "黑之书与白之书延宕逾千年；白之书更在石之神殿受击失忆，邮路断裂。" },
      { n: "03 · 地址易主", t: "3465 年肉身复制体", d: "原本只作代管容器的副本在漫长延宕里生出痛觉与兄妹亲情，拒绝腾退。" },
      { n: "04 · 反噬结局", t: "原件退化为魔物", d: "信件抵达之日，收件人已反客为主；原件灵魂在苍白烈日下焚作黑雾与灰烬。" }
    ]
  };

  const postalWrap = document.getElementById("postal-steps");
  document.querySelectorAll("[data-postal]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-postal]").forEach((b) => b.classList.toggle("active", b === btn));
      renderPostal(btn.getAttribute("data-postal"));
    });
  });

  function renderPostal(key) {
    if (!postalWrap || !POSTAL_DATA[key]) return;
    postalWrap.innerHTML = POSTAL_DATA[key]
      .map(
        (s) => `
      <div class="postal-node">
        <div class="postal-step-num">${s.n}</div>
        <div class="postal-step-title">${s.t}</div>
        <div class="postal-step-desc">${s.d}</div>
      </div>`
      )
      .join("");
  }
  renderPostal("seafront");

  /* ---------- 6. Visor Effect 3-Way Epistemic Filter (Ch 2.2) ---------- */
  const VISOR_DATA = {
    nier: {
      speaker: "复制体尼尔（操作化身）· 一周目／二周目单向隔音面甲",
      quote: "「█▓░… ギィィ… ▓▒░ ッ…… ░▓█！」",
      garbled: true,
      meta: "程序为化身戴上单向隔音面甲：所有魔物的求饶在尼尔耳中皆为失真电子嘶吼，动态压抑在怀疑落定前便以复仇仇恨将其堵回。",
      gauge: false
    },
    kaine: {
      speaker: "凯妮（队伍同伴）· 借泰兰同源感应听见全部哭喊，却咬牙沉默",
      quote: "「いつか山を下りて一緒に世界を見て回ろうね！……小皮，对不起，我还是不够强。」—— 凯妮内心：「もう、手遅れなんだよ。私達は。今さら引き返す事なんて、出来ない。」（我们已经太迟了，根本不可能回头了。）",
      garbled: false,
      meta: "既受制于泰兰“一旦心软便吞噬意识”的威胁，又清楚血债早重得无法回头，只能替失聪的同伴咽下全部亡者证词。",
      gauge: false
    },
    player: {
      speaker: "屏幕外的玩家 · 白字字幕显影 + 处决计量环（Attack Gauge）强制推进",
      quote: "“Beepy... I'm sorry... I'm not strong enough. I...I wanted...to be with you...forever.”（“小皮……对不起……我还是不够强。我……原本想……一直和你在一起的……”）",
      garbled: false,
      meta: "放下手柄拒绝补刀不会弹出任何宽恕分支，系统反而替首领回血重来——知情的拇指必须在读完“汝不可杀”的同一秒按下处决键。",
      gauge: true
    }
  };

  const visorStage = document.getElementById("visor-stage");
  document.querySelectorAll("[data-visor]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-visor]").forEach((b) => b.classList.toggle("active", b === btn));
      renderVisor(btn.getAttribute("data-visor"));
    });
  });

  function renderVisor(mode) {
    if (!visorStage || !VISOR_DATA[mode]) return;
    const d = VISOR_DATA[mode];
    visorStage.innerHTML = `
      <div class="visor-speaker">${d.speaker}</div>
      <p class="visor-quote ${d.garbled ? "garbled" : ""}">${d.quote}</p>
      <div class="visor-meta">${d.meta}</div>
      ${d.gauge ? '<div class="attack-gauge-bar" title="处决计量环：不补刀即回血重来"><div class="attack-gauge-fill"></div></div>' : ""}
    `;
  }
  renderVisor("nier");

  /* ---------- 7. Sous Rature Weiss Menu Erasure Choreography (Ch 4.3) ---------- */
  const btnEraseRun = document.getElementById("run-erasure");
  const btnEraseReset = document.getElementById("reset-erasure");
  const weissRows = Array.from(document.querySelectorAll(".weiss-row"));
  const erasureNote = document.getElementById("erasure-note");
  let erasureTimers = [];

  function resetErasure() {
    erasureTimers.forEach((t) => clearTimeout(t));
    erasureTimers = [];
    weissRows.forEach((r) => {
      r.classList.remove("erased");
      const st = r.querySelector(".weiss-status");
      if (st) st.textContent = r.getAttribute("data-init");
    });
    if (erasureNote) erasureNote.textContent = "等待确认：按 2010 年原版固定页签次序逐项画上删除线（sous rature）。";
  }

  if (btnEraseRun) {
    btnEraseRun.addEventListener("click", () => {
      resetErasure();
      weissRows.forEach((r, idx) => {
        const t = setTimeout(() => {
          r.classList.add("erased");
          const st = r.querySelector(".weiss-status");
          if (st) st.textContent = "已划除 · ERASED";
          if (idx === weissRows.length - 1 && erasureNote) {
            erasureNote.textContent = "表层束缚目录已逐项划除。被划去的词身仍以删除线残影停留在纸面底层。";
          }
        }, 380 * (idx + 1));
        erasureTimers.push(t);
      });
    });
  }
  if (btnEraseReset) btnEraseReset.addEventListener("click", resetErasure);

  /* ---------- 8. Electronic Wunderblock (Save Data / System Data Lab, Ch 4.4) ---------- */
  const STORAGE_KEY_BANNED = "nier_criticism_wunderblock_banned_v1";
  const STORAGE_KEY_ACTIVE = "nier_criticism_wunderblock_active_v1";
  const wbInput = document.getElementById("wb-name-input");
  const wbCreateBtn = document.getElementById("wb-create-btn");
  const wbDeleteBtn = document.getElementById("wb-delete-btn");
  const wbWaxToggle = document.getElementById("wb-wax-toggle");
  const wbClearBtn = document.getElementById("wb-clear-btn");
  const wbMsg = document.getElementById("wb-msg");
  const wbSurfaceStatus = document.getElementById("wb-surface-status");
  const wbWaxLayer = document.getElementById("wb-wax-layer");

  function getBanned() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY_BANNED) || "[]");
    } catch (_) {
      return [];
    }
  }

  function setBanned(arr) {
    try {
      localStorage.setItem(STORAGE_KEY_BANNED, JSON.stringify(arr));
    } catch (_) {}
  }

  function getActive() {
    try {
      return localStorage.getItem(STORAGE_KEY_ACTIVE) || "";
    } catch (_) {
      return "";
    }
  }

  function setActive(name) {
    try {
      if (name) localStorage.setItem(STORAGE_KEY_ACTIVE, name);
      else localStorage.removeItem(STORAGE_KEY_ACTIVE);
    } catch (_) {}
  }

  function toHexBytes(str) {
    const enc = new TextEncoder().encode(str);
    return Array.from(enc)
      .map((b) => b.toString(16).toUpperCase().padStart(2, "0"))
      .join(" ");
  }

  function renderWunderblock() {
    if (!wbSurfaceStatus || !wbWaxLayer) return;
    const active = getActive();
    const banned = getBanned();

    if (active) {
      wbSurfaceStatus.textContent = `SAVE DATA 表层护膜：已写入存档 [${active}] · 武器 30/30 · 可执行 D 结局涂抹`;
      if (wbDeleteBtn) wbDeleteBtn.disabled = false;
    } else if (banned.length > 0) {
      wbSurfaceStatus.textContent = "SAVE DATA 表层护膜：空白（仅余黑幕孤花 · 仅可换新假名重开）";
      if (wbDeleteBtn) wbDeleteBtn.disabled = true;
    } else {
      wbSurfaceStatus.textContent = "SAVE DATA 表层护膜：空槽 · 请输入任意临时名称建档";
      if (wbDeleteBtn) wbDeleteBtn.disabled = true;
    }

    if (banned.length === 0) {
      wbWaxLayer.innerHTML = "SYSTEM DATA 底层蜡基（侧光检视）：尚无永久压痕。";
    } else {
      const rows = banned
        .map((n, i) => `<div>[INDENT #0${i + 1}] BANNED_NAME="${n}" | HEX: ${toHexBytes(n)} | FLAG: 0x01 (DENY_RETURN)</div>`)
        .join("");
      wbWaxLayer.innerHTML = `<div style="margin-bottom:6px;color:#c7b899;">SYSTEM DATA 底层蜡基（表层已掀空，但封禁机器不得不将“已被抹去的名字”永世刻于暗处）：</div>${rows}`;
    }
  }

  if (wbCreateBtn && wbInput) {
    wbCreateBtn.addEventListener("click", () => {
      const name = wbInput.value.trim();
      if (!name) {
        if (wbMsg) wbMsg.textContent = "请先输入一个临时名称。";
        return;
      }
      const banned = getBanned();
      if (banned.includes(name)) {
        if (wbMsg) {
          wbMsg.textContent = `【硬件级面甲拒斥】无法使用「${name}」创建新档——该名称已被永久封禁于底层 System Data。`;
        }
        return;
      }
      setActive(name);
      if (wbMsg) {
        wbMsg.textContent =
          banned.length > 0
            ? `已以新假名「${name}」覆盖空槽并重开白昼——此刻你成了上一轮已逝自我的次生“替补”。`
            : `已在表层 Save Data 写入「${name}」。现在可以执行 D 结局涂抹，再试着重新输入同一个名字。`;
      }
      renderWunderblock();
    });
  }

  if (wbDeleteBtn) {
    wbDeleteBtn.addEventListener("click", () => {
      const active = getActive();
      if (!active) return;
      const banned = getBanned();
      if (!banned.includes(active)) banned.push(active);
      setBanned(banned);
      setActive("");
      if (wbInput) wbInput.value = "";
      if (wbMsg) {
        wbMsg.textContent = `「${active}」的全部表层可见存档已清零。请试着再次输入「${active}」创建新档。`;
      }
      renderWunderblock();
    });
  }

  if (wbWaxToggle && wbWaxLayer) {
    wbWaxToggle.addEventListener("click", () => {
      const vis = wbWaxLayer.classList.toggle("visible");
      wbWaxToggle.textContent = vis ? "合上表层护膜" : "掀开表层·侧光检视底层蜡基";
    });
  }

  if (wbClearBtn) {
    wbClearBtn.addEventListener("click", () => {
      setBanned([]);
      setActive("");
      if (wbInput) wbInput.value = "";
      if (wbMsg) wbMsg.textContent = "已模拟 XMB 物理删除本地体验数据，底层蜡基归零。";
      renderWunderblock();
    });
  }

  renderWunderblock();
})();
