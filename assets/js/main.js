/* 慢慢手记 · Windows 98 桌面交互
   窗口最小化/最大化/关闭、开始菜单、回收站、关机画面、
   照片查看器、访客计数器、八音盒播放器、留言表单 */
(() => {
  const body = document.body;
  const winEl = document.getElementById("main-window");
  const desktop = document.getElementById("desktop");
  const taskbarBtn = document.getElementById("taskbar-window");
  const startBtn = document.getElementById("start-btn");
  const startMenu = document.getElementById("start-menu");
  const programsBtn = document.getElementById("programs-btn");
  const programMenu = document.getElementById("program-menu");
  const recycleWin = document.getElementById("recycle-window");
  const shutdownScreen = document.getElementById("shutdown-screen");
  let minesWon = false;
  let closeShakeTimer = 0;

  /* ------------------------------ 主窗口控制 ------------------------------ */
  const showWindow = () => {
    if (!winEl) return;
    window.clearTimeout(closeShakeTimer);
    winEl.classList.remove("is-shaking");
    winEl.classList.remove("is-hidden");
  };

  if (winEl && desktop && taskbarBtn) {
    const hideWindow = () => {
      winEl.classList.add("is-hidden");
      taskbarBtn.focus();
    };

    winEl.querySelectorAll("[data-win]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const action = btn.dataset.win;
        if (action === "min") {
          window.clearTimeout(closeShakeTimer);
          winEl.classList.remove("is-shaking");
          hideWindow();
        } else if (action === "close") {
          if (winEl.classList.contains("is-shaking")) return;
          winEl.classList.add("is-shaking");
          closeShakeTimer = window.setTimeout(() => {
            winEl.classList.remove("is-shaking");
            hideWindow();
          }, 520);
        } else if (action === "max") {
          window.clearTimeout(closeShakeTimer);
          winEl.classList.remove("is-shaking");
          winEl.style.left = "";
          winEl.style.top = "";
          const maximized = desktop.classList.toggle("is-maximized");
          btn.setAttribute("aria-label", maximized ? "还原窗口" : "最大化窗口");
        }
      });
    });

    const titleBar = winEl.querySelector(".title-bar");
    titleBar?.addEventListener("dblclick", (event) => {
      if (event.target.closest(".win-control")) return;
      winEl.style.left = "";
      winEl.style.top = "";
      const maximized = desktop.classList.toggle("is-maximized");
      winEl.querySelector('[data-win="max"]')?.setAttribute("aria-label", maximized ? "还原窗口" : "最大化窗口");
    });

    let winDrag = null;
    titleBar?.addEventListener("pointerdown", (event) => {
      if (event.button !== 0 || event.pointerType === "touch" || window.innerWidth <= 900) return;
      if (event.target.closest("button, a, input, .win-control")) return;
      if (desktop.classList.contains("is-maximized")) return;
      const rect = winEl.getBoundingClientRect();
      winDrag = {
        id: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        baseLeft: parseFloat(winEl.style.left) || 0,
        baseTop: parseFloat(winEl.style.top) || 0,
        rect: { left: rect.left, top: rect.top, width: rect.width, height: rect.height },
      };
      winEl.style.position = "relative";
      winEl.classList.add("is-dragging-window");
      titleBar.setPointerCapture?.(event.pointerId);
    });
    titleBar?.addEventListener("pointermove", (event) => {
      if (!winDrag || event.pointerId !== winDrag.id) return;
      const dx = event.clientX - winDrag.startX;
      const dy = event.clientY - winDrag.startY;
      if (!winDrag.moved && Math.hypot(dx, dy) < 3) return;
      winDrag.moved = true;
      if (event.cancelable) event.preventDefault();
      const r = winDrag.rect;
      const minLeft = 80 - r.width;
      const maxLeft = window.innerWidth - 80;
      const minTop = 34 - r.height;
      const maxTop = window.innerHeight - 34;
      const nextLeft = Math.max(minLeft, Math.min(maxLeft, r.left + dx));
      const nextTop = Math.max(minTop, Math.min(maxTop, r.top + dy));
      winEl.style.left = `${winDrag.baseLeft + nextLeft - r.left}px`;
      winEl.style.top = `${winDrag.baseTop + nextTop - r.top}px`;
    });
    const endWinDrag = (event) => {
      if (!winDrag || event.pointerId !== winDrag.id) return;
      if (titleBar.hasPointerCapture?.(event.pointerId)) titleBar.releasePointerCapture(event.pointerId);
      winEl.classList.remove("is-dragging-window");
      winDrag = null;
    };
    titleBar?.addEventListener("pointerup", endWinDrag);
    titleBar?.addEventListener("pointercancel", endWinDrag);

    taskbarBtn.addEventListener("click", () => {
      if (winEl.classList.contains("is-hidden")) {
        showWindow();
      } else {
        window.scrollTo({ top: 0, behavior: "auto" });
      }
    });
  }

  /* ------------------------------- 开始菜单 ------------------------------- */
  const closeStartMenu = () => {
    if (!startMenu) return;
    startMenu.hidden = true;
    startBtn?.setAttribute("aria-expanded", "false");
    if (programMenu) programMenu.hidden = true;
    programsBtn?.setAttribute("aria-expanded", "false");
  };

  if (startBtn && startMenu) {
    startBtn.addEventListener("click", (event) => {
      event.stopPropagation();
      const willOpen = startMenu.hidden;
      startMenu.hidden = !willOpen;
      startBtn.setAttribute("aria-expanded", String(willOpen));
    });

    document.addEventListener("click", (event) => {
      if (startMenu.hidden) return;
      if (!startMenu.contains(event.target) && event.target !== startBtn) closeStartMenu();
    });

    startMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeStartMenu);
    });

    programsBtn?.addEventListener("click", (event) => {
      event.stopPropagation();
      if (!programMenu) return;
      const willOpen = programMenu.hidden;
      programMenu.hidden = !willOpen;
      programsBtn.setAttribute("aria-expanded", String(willOpen));
    });
  }

  // 同页锚点跳转前，如果窗口被最小化/关闭，先恢复窗口
  document.addEventListener("click", (event) => {
    const link = event.target.closest("a[href]");
    if (!link) return;
    const href = link.getAttribute("href") || "";
    if (href.startsWith("#") && href.length > 1) showWindow();
    closeStartMenu();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    if (startMenu && !startMenu.hidden) {
      closeStartMenu();
      startBtn?.focus();
    }
    if (recycleWin && !recycleWin.hidden) closeRecycle();
  });

  /* ------------------------------- 回收站窗口 ------------------------------ */
  const closeRecycle = () => {
    if (!recycleWin) return;
    recycleWin.hidden = true;
    document.querySelector("[data-open-recycle]")?.focus();
  };

  document.querySelectorAll("[data-open-recycle]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (!recycleWin) return;
      closeStartMenu();
      recycleWin.hidden = false;
      recycleWin.querySelector("[data-close-recycle]")?.focus();
    });
  });

  document.querySelectorAll("[data-close-recycle]").forEach((btn) => {
    btn.addEventListener("click", closeRecycle);
  });

  /* ------------------------------- 关机画面 ------------------------------- */
  const shutdownBtn = document.getElementById("shutdown-btn");
  const restartBtn = document.getElementById("restart-btn");
  const shutdownCancel = document.getElementById("shutdown-cancel");

  shutdownBtn?.addEventListener("click", () => {
    closeStartMenu();
    if (shutdownScreen) {
      shutdownScreen.hidden = false;
      restartBtn?.focus();
    }
  });

  restartBtn?.addEventListener("click", () => window.location.reload());
  shutdownCancel?.addEventListener("click", () => {
    if (shutdownScreen) shutdownScreen.hidden = true;
    startBtn?.focus();
  });

  /* ------------------------------- 蓝屏彩蛋 ------------------------------- */
  const bsod = document.getElementById("bsod");
  const bsodBtn = document.getElementById("bsod-btn");

  const closeBsod = () => {
    if (!bsod || bsod.hidden) return;
    bsod.hidden = true;
    startBtn?.focus();
  };

  bsodBtn?.addEventListener("click", () => {
    closeStartMenu();
    if (!bsod) return;
    bsod.hidden = false;
    bsod.focus();
    unlockAchievement("bsod");
  });

  if (bsod) {
    bsod.addEventListener("click", closeBsod);
    document.addEventListener(
      "keydown",
      (event) => {
        if (bsod.hidden) return;
        event.preventDefault();
        closeBsod();
      },
      true
    );
  }

  /* ------------------------------- 照片查看器 ------------------------------ */
  const lightbox = document.getElementById("lightbox");
  const shots = [...document.querySelectorAll(".shot-btn")];

  if (lightbox && shots.length) {
    const img = document.getElementById("lightbox-img");
    const caption = document.getElementById("lightbox-caption");
    const count = document.getElementById("lightbox-count");
    const closeBtn = lightbox.querySelector("[data-lightbox-close]");
    let current = 0;

    const show = (index) => {
      current = (index + shots.length) % shots.length;
      const btn = shots[current];
      img.src = btn.dataset.full || "";
      img.alt = btn.querySelector("img")?.alt || "";
      caption.textContent = btn.dataset.caption || "";
      count.textContent = `${String(current + 1).padStart(2, "0")} / ${String(shots.length).padStart(2, "0")}`;
    };

    const close = () => {
      if (typeof lightbox.close === "function") lightbox.close();
      else lightbox.removeAttribute("open");
      body.classList.remove("lightbox-open");
    };

    const open = (index) => {
      show(index);
      if (typeof lightbox.showModal === "function") {
        if (!lightbox.open) lightbox.showModal();
      } else {
        lightbox.setAttribute("open", "");
      }
      body.classList.add("lightbox-open");
      closeBtn?.focus();
    };

    shots.forEach((btn, index) => {
      btn.addEventListener("click", () => open(index));
    });

    closeBtn?.addEventListener("click", close);
    lightbox.addEventListener("close", () => body.classList.remove("lightbox-open"));
    lightbox.addEventListener("click", (event) => {
      if (event.target === lightbox) close();
    });
    lightbox.addEventListener("keydown", (event) => {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        show(current + 1);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        show(current - 1);
      }
    });
  }

  /* ------------------------------- 留言表单 ------------------------------- */
  const form = document.querySelector(".contact-form");

  if (form) {
    const status = form.querySelector("[data-status]");
    const submitBtn = form.querySelector(".form-submit");
    const emailTo =
      form.dataset.email ||
      document.querySelector(".contact-mail")?.textContent.trim() ||
      "";
    const endpoint =
      form.dataset.ajaxEndpoint || (emailTo ? `https://formsubmit.co/ajax/${encodeURIComponent(emailTo)}` : "");
    const rules = {
      name: (value) => (value.trim() ? "" : "请写一下怎么称呼你"),
      email: (value) => {
        if (!value.trim()) return "请填写你的邮箱";
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) ? "" : "邮箱格式好像不太对，再检查一下";
      },
      message: (value) => (value.trim() ? "" : "想说的话还没有写"),
    };

    function clearFieldErrors() {
      Object.keys(rules).forEach((id) => {
        const field = form.querySelector(`#${id}`);
        const error = form.querySelector(`#${id}-error`);
        field?.removeAttribute("aria-invalid");
        if (error) {
          error.textContent = "";
          error.hidden = true;
        }
      });
    }

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      let firstInvalid = null;
      let invalidCount = 0;

      Object.keys(rules).forEach((id) => {
        const field = form.querySelector(`#${id}`);
        const error = form.querySelector(`#${id}-error`);
        const message = rules[id](field.value);

        if (message) {
          invalidCount += 1;
          field.setAttribute("aria-invalid", "true");
          error.textContent = message;
          error.hidden = false;
          if (!firstInvalid) firstInvalid = field;
        } else {
          field.removeAttribute("aria-invalid");
          error.textContent = "";
          error.hidden = true;
        }
      });

      if (invalidCount > 0) {
        status.textContent = `还有 ${invalidCount} 处没有填好，请看看标出来的地方。`;
        showErrorWindow(`此程序执行了非法操作：还有 ${invalidCount} 处没有填好，请检查标出来的地方。`);
        firstInvalid?.focus();
        return;
      }

      if (!endpoint) {
        status.textContent = `发送服务还没配置好，可以直接写信到 ${emailTo}。`;
        return;
      }

      if (window.location.protocol === "file:") {
        status.textContent = `现在是直接打开本地 HTML 文件，FormSubmit 不能从 file:// 发送。请部署站点或通过本地 HTTP 服务访问，也可以直接写信到 ${emailTo}。`;
        showErrorWindow(
          `FormSubmit 需要从网站服务器打开。请把站点部署到线上，或通过本地 HTTP 服务访问后再试。也可以直接写信到 ${emailTo}。`
        );
        return;
      }

      const name = form.querySelector("#name").value.trim();
      const email = form.querySelector("#email").value.trim();
      const message = form.querySelector("#message").value.trim();
      const siteName = document.body.dataset.site || document.title;
      const subject = `来自${siteName}的留言 — ${name}`;
      const honey = form.querySelector('[name="_honey"]')?.value || "";
      const payload = {
        name,
        email,
        message,
        _subject: subject,
        _replyto: email,
        _captcha: "false",
        _template: "table",
        _honey: honey,
      };

      const originalText = submitBtn?.textContent || "";
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "正在发送…";
      }
      status.textContent = "正在发送留言…";

      try {
        const response = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify(payload),
        });
        const result = await response.json().catch(() => ({}));
        if (!response.ok || String(result.success) === "false") {
          const remoteMessage = String(result.message || `HTTP ${response.status}`);
          if (/activat/i.test(remoteMessage)) {
            status.textContent = `FormSubmit 需要先激活：请到 ${emailTo} 查收激活邮件，点击里面的 Activate Form 链接，然后再发送一次。`;
            showErrorWindow(
              `这是第一次使用 FormSubmit，需要先激活表单：激活邮件已经发到 ${emailTo}。请打开邮件并点击「Activate Form」链接，激活后再发送一次。`
            );
            return;
          }
          if (/web server|HTML files/i.test(remoteMessage)) {
            status.textContent = `FormSubmit 需要在网站服务器下工作，请部署后再试，或直接写信到 ${emailTo}。`;
            showErrorWindow(
              `FormSubmit 需要从网站服务器访问。请部署站点或通过本地 HTTP 服务打开后再试；也可以直接写信到 ${emailTo}。`
            );
            return;
          }
          throw new Error(remoteMessage);
        }
        status.textContent = "留言已送出，谢谢你！我看到后会尽快回信。";
        form.reset();
        clearFieldErrors();
      } catch (error) {
        status.textContent = `发送没有成功，可以稍后再试，或者直接写信到 ${emailTo}。`;
        showErrorWindow(
          `发送没有成功：${error.message || "网络好像开小差了"}。也可以直接写信到 ${emailTo}。`
        );
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = originalText;
        }
      }
    });
  }

  /* ------------------------------- 访客计数器 ------------------------------ */
  let visits = 1;
  try {
    const key = "manman-visits";
    visits = (Number(window.localStorage.getItem(key)) || 0) + 1;
    window.localStorage.setItem(key, String(visits));
  } catch {
    visits = 1;
  }
  document.querySelectorAll("[data-visit-count]").forEach((el) => {
    el.textContent = String(visits).padStart(6, "0");
  });

  /* --------------------------------- 时钟 --------------------------------- */
  const clock = document.querySelector("[data-clock]");
  const updateClock = () => {
    if (!clock) return;
    const now = new Date();
    clock.textContent = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
  };
  updateClock();
  window.setInterval(updateClock, 15000);

  /* ------------------------------- 状态栏提示 ------------------------------ */
  const statusUrl = document.querySelector("[data-status-url]");
  if (statusUrl) {
    const reset = () => {
      statusUrl.textContent = "完成";
    };
    document.addEventListener("pointerover", (event) => {
      const link = event.target.closest("a[href]");
      if (link) statusUrl.textContent = link.href;
    });
    document.addEventListener("pointerout", (event) => {
      if (event.target.closest("a[href]")) reset();
    });
    document.addEventListener("focusin", (event) => {
      const link = event.target.closest("a[href]");
      if (link) statusUrl.textContent = link.href;
    });
    document.addEventListener("focusout", (event) => {
      if (event.target.closest("a[href]")) reset();
    });
  }

  /* --------------------------- 八音盒播放器（Web Audio） -------------------------- */
  const player = document.querySelector("[data-player]");

  if (player) {
    const playBtn = player.querySelector("[data-play]");
    const progress = player.querySelector("[data-progress]");
    const timeEl = player.querySelector("[data-time]");
    const hint = player.querySelector(".player-hint");

    const NOTE_MS = 420;
    const melody = [523.25, 659.25, 783.99, 659.25, 440.0, 523.25, 659.25, 523.25, 349.23, 440.0, 523.25, 440.0, 392.0, 493.88, 587.33, 493.88];
    const total = (melody.length * NOTE_MS) / 1000;

    let ctx = null;
    let master = null;
    let playing = false;
    let noteIndex = 0;
    let noteTimer = null;
    let uiTimer = null;
    let elapsed = 0;
    let startedAt = 0;

    const ensureAudio = () => {
      if (ctx) return true;
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtor) return false;
      ctx = new AudioCtor();
      master = ctx.createGain();
      master.gain.value = 0.7;
      master.connect(ctx.destination);
      return true;
    };

    const playNote = (freq) => {
      if (!ctx) return;
      const t = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.16, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.85);
      osc.connect(gain).connect(master);
      osc.start(t);
      osc.stop(t + 0.9);
    };

    const tickNote = () => {
      playNote(melody[noteIndex % melody.length]);
      noteIndex = (noteIndex + 1) % melody.length;
    };

    const formatTime = (seconds) => `0:${String(Math.floor(seconds)).padStart(2, "0")}`;

    const updatePlayerUI = () => {
      if (!progress || !timeEl) return;
      let current = elapsed;
      if (playing) {
        current = (elapsed + (performance.now() - startedAt) / 1000) % total;
      }
      progress.style.width = `${Math.min(100, (current / total) * 100)}%`;
      timeEl.textContent = formatTime(current);
    };

    const setPlayingUI = (state) => {
      player.classList.toggle("is-playing", state);
      if (!playBtn) return;
      playBtn.textContent = state ? "Ⅱ" : "▶";
      playBtn.setAttribute("aria-label", state ? "暂停八音盒" : "播放八音盒");
      playBtn.setAttribute("aria-pressed", String(state));
    };

    const stopPlayback = () => {
      playing = false;
      if (noteTimer) clearInterval(noteTimer);
      if (uiTimer) clearInterval(uiTimer);
      noteTimer = null;
      uiTimer = null;
      setPlayingUI(false);
      updatePlayerUI();
    };

    const startPlayback = () => {
      if (!ensureAudio()) {
        if (hint) hint.textContent = "这个浏览器不支持八音盒 :(";
        if (playBtn) playBtn.disabled = true;
        return;
      }
      if (elapsed >= total - 0.05) {
        elapsed = 0;
        noteIndex = 0;
      }
      playing = true;
      unlockAchievement("music");
      startedAt = performance.now() - elapsed * 1000;
      setPlayingUI(true);
      tickNote();
      noteTimer = window.setInterval(tickNote, NOTE_MS);
      uiTimer = window.setInterval(updatePlayerUI, 120);
      updatePlayerUI();
    };

    playBtn?.addEventListener("click", () => {
      if (playing) {
        elapsed = (elapsed + (performance.now() - startedAt) / 1000) % total;
        stopPlayback();
      } else {
        startPlayback();
      }
    });
  }

  /* ------------------------------- 开机动画 ------------------------------- */
  const boot = document.getElementById("boot-screen");

  if (boot) {
    let booted = false;
    try {
      booted = window.sessionStorage.getItem("manman-booted") === "1";
    } catch {
      booted = false;
    }
    const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const skip = new URLSearchParams(window.location.search).has("noboot");

    const finishBoot = () => {
      if (boot.hidden) return;
      boot.hidden = true;
      document.documentElement.classList.remove("is-booting");
      try {
        window.sessionStorage.setItem("manman-booted", "1");
      } catch {
        /* 无痕模式等场景下忽略 */
      }
    };

    if (!booted && !reduced && !skip) {
      boot.hidden = false;
      document.documentElement.classList.add("is-booting");
      const splashTimer = window.setTimeout(() => boot.classList.add("is-splash"), 900);
      const finishTimer = window.setTimeout(finishBoot, 2300);
      const skipBoot = () => {
        window.clearTimeout(splashTimer);
        window.clearTimeout(finishTimer);
        finishBoot();
      };
      boot.addEventListener("click", skipBoot);
      window.addEventListener("keydown", skipBoot, { once: true });
    } else {
      try {
        window.sessionStorage.setItem("manman-booted", "1");
      } catch {
        /* ignore */
      }
    }
  }

  /* =========================================================
     扩展彩蛋：音效、小游戏、ASCII 记事本、拨号网络、右键菜单
     ========================================================= */
  let topWindowZ = 160;
  let soundEnabled = false;
  try {
    soundEnabled = window.localStorage.getItem("manman-sound") === "1";
  } catch {
    soundEnabled = false;
  }

  let soundCtx = null;

  function tone(freq, start, dur, type = "square", vol = 0.04) {
    if (!soundCtx) return;
    const t = soundCtx.currentTime + start;
    const osc = soundCtx.createOscillator();
    const gain = soundCtx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(vol, t + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain).connect(soundCtx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  function playSound(name) {
    if (!soundEnabled) return;
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return;
    if (!soundCtx) soundCtx = new AudioCtor();
    if (soundCtx.state === "suspended") soundCtx.resume();
    switch (name) {
      case "start":
        [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, i * 0.09, 0.24, "triangle", 0.05));
        break;
      case "open":
        tone(660, 0, 0.08, "triangle", 0.05);
        tone(990, 0.07, 0.12, "triangle", 0.05);
        break;
      case "close":
        tone(660, 0, 0.07, "triangle", 0.04);
        tone(440, 0.06, 0.12, "triangle", 0.04);
        break;
      case "bsod":
        tone(110, 0, 0.5, "sawtooth", 0.06);
        tone(104, 0.1, 0.5, "sawtooth", 0.04);
        break;
      case "modem":
        [440, 880, 660, 1200, 520, 760, 980, 600].forEach((f, i) => tone(f, i * 0.09, 0.09, "square", 0.03));
        tone(120, 0.7, 0.4, "sawtooth", 0.02);
        break;
      case "hack":
        [165, 330, 495, 660, 990, 1320].forEach((f, i) => tone(f, i * 0.055, 0.1, "square", 0.03));
        tone(82, 0, 0.55, "sawtooth", 0.035);
        break;
      case "connect":
        tone(784, 0, 0.1, "triangle", 0.05);
        tone(1046.5, 0.1, 0.18, "triangle", 0.05);
        break;
      case "ach":
        [659.25, 880, 1174.66].forEach((f, i) => tone(f, i * 0.09, 0.22, "triangle", 0.05));
        break;
      case "error":
        tone(330, 0, 0.18, "square", 0.04);
        tone(220, 0.15, 0.25, "square", 0.04);
        break;
      default:
        tone(880, 0, 0.05, "square", 0.025);
    }
  }

  const soundToggle = document.getElementById("sound-toggle");
  const soundIcon = document.getElementById("sound-icon");

  const updateSoundUI = () => {
    if (!soundToggle) return;
    soundToggle.setAttribute("aria-pressed", String(soundEnabled));
    soundToggle.setAttribute("aria-label", soundEnabled ? "关闭系统音效" : "开启系统音效");
    soundToggle.title = soundEnabled ? "系统音效：开" : "系统音效：关";
    if (soundIcon) soundIcon.src = soundEnabled ? soundToggle.dataset.on : soundToggle.dataset.off;
  };
  updateSoundUI();

  soundToggle?.addEventListener("click", () => {
    soundEnabled = !soundEnabled;
    try {
      window.localStorage.setItem("manman-sound", soundEnabled ? "1" : "0");
    } catch {
      /* ignore */
    }
    updateSoundUI();
    if (soundEnabled) playSound("click");
  });

  /* 打开 / 关闭 / 拖动浮动小程序窗口 */
  function openMiniWindow(id, soundName = "open") {
    const w = document.getElementById(id);
    if (!w) return;
    w.hidden = false;
    w.style.zIndex = String(++topWindowZ);
    if (id === "dialup-window") startDialup();
    if (id === "display-window") syncDisplayDialog();
    if (id === "datetime-window") renderDateTimeWindow();
    if (id === "run-window") {
      window.setTimeout(() => w.querySelector("#run-input")?.focus(), 30);
    } else if (id === "password-window") {
      window.setTimeout(() => w.querySelector("#draft-password")?.focus(), 30);
    } else if (id === "find-window") {
      window.setTimeout(() => w.querySelector("[data-find-input]")?.focus(), 30);
    } else if (id !== "mines-window") {
      w.querySelector(".win-btn, .win-control")?.focus();
    }
    playSound(soundName);
  }

  function closeMiniWindow(id) {
    const w = document.getElementById(id);
    if (!w) return;
    w.hidden = true;
    if (id === "dialup-window") {
      window.clearTimeout(dialupTimer);
      dialupTimer = null;
      dialupConnected = false;
    }
    playSound("close");
  }

  function showErrorWindow(message) {
    const w = document.getElementById("error-window");
    if (!w) return;
    const text = w.querySelector("[data-error-text]");
    if (text) text.textContent = message;
    w.hidden = false;
    w.style.zIndex = String(++topWindowZ);
    playSound("error");
    w.querySelector(".win-btn")?.focus();
  }

  document.querySelectorAll("[data-open-window]").forEach((btn) => {
    btn.addEventListener("click", (event) => {
      event.preventDefault();
      closeStartMenu();
      openMiniWindow(btn.dataset.openWindow);
    });
  });

  document.querySelectorAll("[data-close-window]").forEach((btn) => {
    btn.addEventListener("click", () => closeMiniWindow(btn.dataset.closeWindow));
  });

  document.querySelectorAll("[data-open-recycle]").forEach((btn) => {
    btn.addEventListener("click", () => playSound("open"));
  });
  document.querySelectorAll("[data-close-recycle]").forEach((btn) => {
    btn.addEventListener("click", () => playSound("close"));
  });

  function makeDraggable(el) {
    const handle = el.querySelector(".title-bar");
    if (!handle) return;
    handle.addEventListener("pointerdown", (event) => {
      if (event.button !== 0 || event.target.closest("button, a, input, .win-control")) return;
      const rect = el.getBoundingClientRect();
      const baseLeft = rect.left;
      const baseTop = rect.top;
      const startX = event.clientX;
      const startY = event.clientY;
      el.style.position = "fixed";
      el.style.margin = "0";
      el.style.left = `${baseLeft}px`;
      el.style.top = `${baseTop}px`;
      el.style.transform = "none";
      el.style.zIndex = String(++topWindowZ);
      handle.setPointerCapture?.(event.pointerId);
      const onMove = (ev) => {
        const nx = Math.max(0, Math.min(window.innerWidth - 48, baseLeft + ev.clientX - startX));
        const ny = Math.max(0, Math.min(window.innerHeight - 48, baseTop + ev.clientY - startY));
        el.style.left = `${nx}px`;
        el.style.top = `${ny}px`;
      };
      const onUp = () => {
        handle.releasePointerCapture?.(event.pointerId);
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
      };
      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
      event.preventDefault();
    });
  }

  document.querySelectorAll(".mini-window").forEach(makeDraggable);

  /* 运行窗口 */
  const runBtn = document.getElementById("run-btn");
  const runWindow = document.getElementById("run-window");
  runBtn?.addEventListener("click", () => {
    closeStartMenu();
    openMiniWindow("run-window");
  });

  function runCommand() {
    const input = document.getElementById("run-input");
    if (!input) return;
    const command = input.value.trim().toLowerCase();
    if (!command) return;
    switch (command) {
      case "minesweeper":
      case "扫雷":
        closeMiniWindow("run-window");
        openMiniWindow("mines-window");
        break;
      case "notepad":
      case "记事本":
        closeMiniWindow("run-window");
        openMiniWindow("notepad-window");
        break;
      case "dialup":
      case "拨号":
        closeMiniWindow("run-window");
        openMiniWindow("dialup-window");
        break;
      case "favorites":
      case "收藏夹":
        closeMiniWindow("run-window");
        openMiniWindow("favorites-window");
        break;
      case "about":
      case "关于":
        closeMiniWindow("run-window");
        openMiniWindow("about-window");
        break;
      case "bsod":
      case "蓝屏":
        closeMiniWindow("run-window");
        bsodBtn?.click();
        break;
      case "shutdown":
      case "关机":
        closeMiniWindow("run-window");
        shutdownBtn?.click();
        break;
      case "root":
        if (!minesWon) {
          showErrorWindow("访问被拒绝：ROOT 权限尚未获得。\n提示：先赢一局扫雷。");
          break;
        }
        if (!dialupConnected) {
          showErrorWindow("访问被拒绝：内核端口未开放。\n提示：先在「拨号网络」里拨通 56K。");
          break;
        }
        closeMiniWindow("run-window");
        startHackerMode();
        break;
      case "calc":
        showErrorWindow("计算器正在施工中……\n目前只有等待和 0 两个按钮。");
        break;
      case "explorer":
      case "我的电脑":
        closeMiniWindow("run-window");
        openMiniWindow("explorer-window");
        break;
      case "taskmgr":
      case "任务管理器":
        closeMiniWindow("run-window");
        openMiniWindow("taskmgr-window");
        break;
      case "display":
      case "属性":
        closeMiniWindow("run-window");
        openMiniWindow("display-window");
        break;
      case "help":
      case "帮助":
        closeMiniWindow("run-window");
        openMiniWindow("help-window");
        break;
      case "find":
      case "查找":
        closeMiniWindow("run-window");
        openMiniWindow("find-window");
        break;
      case "datetime":
      case "time":
      case "日期/时间":
        closeMiniWindow("run-window");
        openMiniWindow("datetime-window");
        break;
      case "achievements":
      case "成就":
        closeMiniWindow("run-window");
        openMiniWindow("achievements-window");
        break;
      case "installed":
      case "已安装程序":
        closeMiniWindow("run-window");
        openMiniWindow("installed-window");
        break;
      case "skywars":
      case "游戏厅":
        closeMiniWindow("run-window");
        window.location.href = `${body.dataset.base || ""}skywars.html`;
        break;
      case "forum":
      case "留言簿":
        closeMiniWindow("run-window");
        window.location.href = `${body.dataset.base || ""}forum.html`;
        break;
      case "ie":
      case "internet":
        closeMiniWindow("run-window");
        window.location.href = `${body.dataset.base || ""}ie.html`;
        break;
      case "timeline":
      case "时间线":
        closeMiniWindow("run-window");
        window.location.href = `${body.dataset.base || ""}timeline.html`;
        break;
      case "equals":
      case "等号":
        closeMiniWindow("run-window");
        window.location.href = `${body.dataset.base || ""}equals.html`;
        break;
      case "paint":
      case "画图":
        showErrorWindow("画图.exe 还没装好：\n它需要站主自己的画作照片，暂时不找替补。\n先去「我的电脑」看看别的页面吧。");
        break;
      case "aurora":
        closeMiniWindow("run-window");
        applyWallpaperShortcut("aurora");
        break;
      case "star":
        closeMiniWindow("run-window");
        applyWallpaperShortcut("stars");
        break;
      case "ciallo":
        closeMiniWindow("run-window");
        showErrorWindow("Ciallo～(∠・ω< )⌒★\n今天也请多关照。");
        break;
      default:
        showErrorWindow(`Windows 找不到文件 “${command}”。\n请确定文件名是否正确后，再试一次。`);
    }
    input.value = "";
  }

  runWindow?.querySelector("[data-run-ok]")?.addEventListener("click", runCommand);
  runWindow?.querySelector("#run-input")?.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      runCommand();
    }
  });

  /* 拨号网络 */
  const dialupWindow = document.getElementById("dialup-window");
  let dialupTimer = null;
  let dialupConnected = false;

  function startDialup() {
    if (!dialupWindow || dialupConnected) return;
    const status = dialupWindow.querySelector("[data-dialup-status]");
    const progress = dialupWindow.querySelector("[data-dialup-progress]");
    const connectBtn = dialupWindow.querySelector("[data-dialup-connect]");
    if (!status || !progress) return;
    window.clearTimeout(dialupTimer);
    status.textContent = "正在拨号... 正在检测电话线...";
    progress.classList.remove("is-connected");
    progress.classList.add("is-connecting");
    if (connectBtn) connectBtn.disabled = true;
    playSound("modem");
    dialupTimer = window.setTimeout(() => {
      dialupConnected = true;
      unlockAchievement("dialup");
      status.textContent = `已连接：${document.body.dataset.site || "小站"} · 56 Kbps${minesWon ? " · 内核端口就绪" : ""}`;
      progress.classList.remove("is-connecting");
      progress.classList.add("is-connected");
      if (connectBtn) connectBtn.disabled = false;
      playSound("connect");
    }, 2300);
  }

  function disconnectDialup() {
    if (!dialupWindow) return;
    window.clearTimeout(dialupTimer);
    dialupTimer = null;
    dialupConnected = false;
    const status = dialupWindow.querySelector("[data-dialup-status]");
    const progress = dialupWindow.querySelector("[data-dialup-progress]");
    const connectBtn = dialupWindow.querySelector("[data-dialup-connect]");
    if (status) status.textContent = "已断开连接";
    progress?.classList.remove("is-connecting", "is-connected");
    if (connectBtn) connectBtn.disabled = false;
    playSound("close");
  }

  dialupWindow?.querySelector("[data-dialup-connect]")?.addEventListener("click", () => {
    dialupConnected = false;
    startDialup();
  });
  dialupWindow?.querySelector("[data-dialup-disconnect]")?.addEventListener("click", disconnectDialup);

  /* 扫雷 */
  const minesWindow = document.getElementById("mines-window");
  if (minesWindow) {
    const grid = minesWindow.querySelector("[data-mines-grid]");
    const face = minesWindow.querySelector(".mines-face");
    const leftEl = minesWindow.querySelector("[data-mines-left]");
    const timeEl = minesWindow.querySelector("[data-mines-time]");
    const statusEl = minesWindow.querySelector("[data-mines-status]");
    const flagMode = minesWindow.querySelector("[data-mines-flagmode]");
    const mineIcon = grid?.dataset.mineIcon || "";
    const flagIcon = grid?.dataset.flagIcon || "";
    const SIZE = 8;
    const MINES = 10;
    let cells = [];
    let started = false;
    let over = false;
    let flags = 0;
    let seconds = 0;
    let timer = null;

    const neighbors = (i) => {
      const x = i % SIZE;
      const y = Math.floor(i / SIZE);
      const out = [];
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (!dx && !dy) continue;
          const nx = x + dx;
          const ny = y + dy;
          if (nx >= 0 && nx < SIZE && ny >= 0 && ny < SIZE) out.push(ny * SIZE + nx);
        }
      }
      return out;
    };

    const pad3 = (n) => String(Math.max(0, Math.min(999, n))).padStart(3, "0");

    const updateCounters = () => {
      if (leftEl) leftEl.textContent = pad3(MINES - flags);
      if (timeEl) timeEl.textContent = pad3(seconds);
    };

    const stopTimer = () => {
      if (timer) clearInterval(timer);
      timer = null;
    };

    const paintCell = (i) => {
      const cell = grid?.children[i];
      const data = cells[i];
      if (!cell || !data) return;
      cell.className = "mine-cell";
      cell.innerHTML = "";
      cell.setAttribute("aria-label", `第 ${i + 1} 格`);
      if (data.revealed) {
        cell.classList.add("is-revealed");
        if (data.mine) {
          cell.classList.add("is-mine");
          if (mineIcon) cell.innerHTML = `<img class="px-icon" src="${mineIcon}" alt="" aria-hidden="true">`;
          cell.setAttribute("aria-label", "地雷");
        } else if (data.n > 0) {
          cell.classList.add(`is-n${data.n}`);
          cell.textContent = String(data.n);
          cell.setAttribute("aria-label", `周围有 ${data.n} 颗雷`);
        } else {
          cell.setAttribute("aria-label", "空白");
        }
      } else if (data.flagged) {
        cell.classList.add("is-flag");
        if (flagIcon) cell.innerHTML = `<img class="px-icon" src="${flagIcon}" alt="" aria-hidden="true">`;
        cell.setAttribute("aria-label", "已插旗");
      }
      if (data.exploded) cell.classList.add("is-exploded");
    };

    const setFace = (text) => {
      if (face) face.textContent = text;
    };

    const placeMines = (safe) => {
      const bad = new Set([safe, ...neighbors(safe)]);
      const pool = [];
      for (let i = 0; i < SIZE * SIZE; i++) if (!bad.has(i)) pool.push(i);
      for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pool[i], pool[j]] = [pool[j], pool[i]];
      }
      pool.slice(0, MINES).forEach((i) => {
        cells[i].mine = true;
      });
      cells.forEach((cell, i) => {
        cell.n = neighbors(i).filter((j) => cells[j].mine).length;
      });
    };

    const lose = () => {
      over = true;
      stopTimer();
      setFace("X(");
      if (statusEl) statusEl.textContent = "踩到雷了！点笑脸再来一局。";
      cells.forEach((cell, i) => {
        if (cell.mine || (cell.flagged && !cell.mine)) {
          cell.revealed = true;
          paintCell(i);
        }
      });
      playSound("error");
    };

    const checkWin = () => {
      if (over) return;
      const open = cells.filter((c) => c.revealed && !c.mine).length;
      if (open === SIZE * SIZE - MINES) {
        over = true;
        stopTimer();
        minesWon = true;
        unlockAchievement("mines");
        setFace("B)");
        if (statusEl) statusEl.textContent = `你赢了！用时 ${seconds} 秒。// 内核端口就绪：拨通 56K 后运行 root`;
        cells.forEach((cell, i) => {
          if (cell.mine && !cell.flagged) {
            cell.flagged = true;
            paintCell(i);
          }
        });
        flags = MINES;
        updateCounters();
        playSound("connect");
      }
    };

    const reveal = (startIndex) => {
      const stack = [startIndex];
      while (stack.length) {
        const idx = stack.pop();
        const data = cells[idx];
        if (!data || data.revealed || data.flagged) continue;
        data.revealed = true;
        if (data.mine) {
          data.exploded = true;
          paintCell(idx);
          lose();
          return;
        }
        paintCell(idx);
        if (data.n === 0) {
          for (const n of neighbors(idx)) {
            if (!cells[n].revealed && !cells[n].flagged) stack.push(n);
          }
        }
      }
      checkWin();
    };

    const toggleFlag = (i) => {
      const data = cells[i];
      if (!data || over || data.revealed) return;
      const next = !data.flagged;
      if (next && flags >= MINES) return;
      data.flagged = next;
      flags += next ? 1 : -1;
      paintCell(i);
      updateCounters();
      playSound("click");
    };

    const clickCell = (i) => {
      if (over) return;
      if (flagMode?.checked) {
        toggleFlag(i);
        return;
      }
      const data = cells[i];
      if (!data || data.revealed || data.flagged) return;
      if (!started) {
        started = true;
        placeMines(i);
        timer = window.setInterval(() => {
          seconds += 1;
          updateCounters();
        }, 1000);
      }
      reveal(i);
    };

    function resetMines() {
      stopTimer();
      cells = Array.from({ length: SIZE * SIZE }, () => ({ mine: false, revealed: false, flagged: false, n: 0, exploded: false }));
      started = false;
      over = false;
      flags = 0;
      seconds = 0;
      setFace(":)");
      if (statusEl) statusEl.textContent = "左键翻开，右键插旗。";
      if (grid) {
        grid.innerHTML = "";
        for (let i = 0; i < SIZE * SIZE; i++) {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "mine-cell";
          btn.dataset.index = String(i);
          btn.setAttribute("aria-label", `第 ${i + 1} 格`);
          grid.appendChild(btn);
        }
      }
      updateCounters();
    }

    grid?.addEventListener("click", (event) => {
      const btn = event.target.closest(".mine-cell");
      if (btn) clickCell(Number(btn.dataset.index));
    });
    grid?.addEventListener("contextmenu", (event) => {
      event.preventDefault();
      const btn = event.target.closest(".mine-cell");
      if (btn) toggleFlag(Number(btn.dataset.index));
    });
    minesWindow.querySelectorAll("[data-mines-reset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        playSound("click");
        resetMines();
      });
    });
    resetMines();
  }

  /* 标题栏图标连点 5 次：打开 ASCII 记事本 */
  const titleIcon = winEl?.querySelector(".title-icon");
  let iconClicks = 0;
  let iconTimer = null;
  titleIcon?.addEventListener("click", () => {
    iconClicks += 1;
    window.clearTimeout(iconTimer);
    iconTimer = window.setTimeout(() => {
      iconClicks = 0;
    }, 1800);
    if (iconClicks >= 5) {
      iconClicks = 0;
      openMiniWindow("notepad-window");
    }
  });

  /* 桌面右键菜单 */
  const contextMenu = document.createElement("div");
  contextMenu.className = "context-menu";
  contextMenu.id = "desktop-context-menu";
  contextMenu.hidden = true;
  contextMenu.innerHTML =
    '<button type="button" data-menu-action="refresh">刷新(R)</button>' +
    '<button type="button" data-menu-action="notepad">新建文本文档(T)</button>' +
    '<button type="button" data-menu-action="display">属性(P)</button>';
  document.body.appendChild(contextMenu);

  const hideContextMenu = () => {
    contextMenu.hidden = true;
  };

  document.addEventListener("contextmenu", (event) => {
    if (event.target.closest(".main-window, .mini-window, .taskbar, .start-menu, .shutdown-screen, .win-dialog, .bsod, .boot-screen, input, textarea, select, a, button")) return;
    event.preventDefault();
    contextMenu.hidden = false;
    contextMenu.style.left = `${Math.max(0, Math.min(event.clientX, window.innerWidth - 180))}px`;
    contextMenu.style.top = `${Math.max(0, Math.min(event.clientY, window.innerHeight - 110))}px`;
  });
  contextMenu.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-menu-action]");
    if (!btn) return;
    hideContextMenu();
    const action = btn.dataset.menuAction;
    if (action === "refresh") window.location.reload();
    else if (action === "notepad") openMiniWindow("notepad-window");
    else if (action === "display") openMiniWindow("display-window");
  });
  document.addEventListener("click", hideContextMenu);
  document.addEventListener("scroll", hideContextMenu, true);
  window.addEventListener("resize", hideContextMenu);

  /* Konami code：雪花屏 */
  const konami = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
  let konamiIndex = 0;
  let snowCanvas = null;
  let snowTimer = null;
  let snowInterval = null;

  const closeSnow = () => {
    if (!snowCanvas) return;
    window.clearInterval(snowInterval);
    window.clearTimeout(snowTimer);
    snowCanvas.remove();
    snowCanvas = null;
    document.removeEventListener("keydown", snowKeyHandler, true);
  };

  function snowKeyHandler(event) {
    event.preventDefault();
    closeSnow();
  }

  function startSnow() {
    if (snowCanvas) return;
    const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    snowCanvas = document.createElement("canvas");
    snowCanvas.className = "snow-overlay";
    snowCanvas.width = Math.max(1, Math.floor(window.innerWidth / 2));
    snowCanvas.height = Math.max(1, Math.floor(window.innerHeight / 2));
    snowCanvas.setAttribute("aria-hidden", "true");
    document.body.appendChild(snowCanvas);
    const ctx = snowCanvas.getContext("2d");
    const draw = () => {
      if (!ctx || !snowCanvas) return;
      const { width, height } = snowCanvas;
      const img = ctx.createImageData(width, height);
      for (let i = 0; i < img.data.length; i += 4) {
        const v = Math.random() * 255;
        img.data[i] = v;
        img.data[i + 1] = v;
        img.data[i + 2] = v;
        img.data[i + 3] = 255;
      }
      ctx.putImageData(img, 0, 0);
    };
    draw();
    if (!reduced) snowInterval = window.setInterval(draw, 90);
    snowCanvas.addEventListener("click", closeSnow);
    document.addEventListener("keydown", snowKeyHandler, true);
    snowTimer = window.setTimeout(closeSnow, reduced ? 2000 : 5000);
    playSound("bsod");
    unlockAchievement("konami");
  }

  document.addEventListener("keydown", (event) => {
    if (event.target.closest?.("input, textarea, select, [contenteditable='true']")) return;
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    if (key === konami[konamiIndex]) {
      konamiIndex += 1;
      if (konamiIndex === konami.length) {
        konamiIndex = 0;
        startSnow();
      }
    } else {
      konamiIndex = key === konami[0] ? 1 : 0;
    }
  });

  /* ------------------------------ 内核调试 / 黑客彩蛋 ------------------------------ */
  let hackerOverlay = null;
  let hackerRaf = 0;
  let hackerRainHandler = null;

  function hackEscape(value) {
    return String(value).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  }

  function closeHackerMode() {
    if (!hackerOverlay) return;
    window.cancelAnimationFrame(hackerRaf);
    if (hackerRainHandler) window.removeEventListener("resize", hackerRainHandler);
    hackerRainHandler = null;
    document.removeEventListener("keydown", hackerKeyHandler, true);
    hackerOverlay.remove();
    hackerOverlay = null;
    document.body.classList.remove("hacker-on");
    startBtn?.focus();
    playSound("close");
  }

  function hackerKeyHandler(event) {
    event.stopPropagation();
    if (event.key === "Escape") {
      event.preventDefault();
      closeHackerMode();
    }
  }

  function startHackerMode() {
    if (hackerOverlay) return;
    const pageTitle = document.title;
    const siteName = document.body.dataset.site || "YUKIMIII";
    const author = document.body.dataset.owner || "";
    const source = document.querySelector(".desktop") || document.body;
    const rawText = (source.innerText || "").replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();
    const bytes = new TextEncoder().encode(`${pageTitle} // ${rawText}`);
    const hexLines = [];
    for (let offset = 0; offset < bytes.length; offset += 16) {
      const chunk = Array.from(bytes.slice(offset, offset + 16));
      const hex = chunk.map((b) => b.toString(16).padStart(2, "0")).join(" ");
      const ascii = chunk.map((b) => (b >= 32 && b < 127 ? String.fromCharCode(b) : ".")).join("");
      hexLines.push(`${offset.toString(16).padStart(8, "0")}  ${hex.padEnd(47, " ")}  |${ascii}|`);
    }

    const overlay = document.createElement("div");
    overlay.id = "hz-overlay";
    overlay.className = "hz-overlay";
    overlay.tabIndex = -1;
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-label", "ROOT 内核调试模式");
    overlay.innerHTML = `
      <canvas class="hz-rain" id="hz-rain" aria-hidden="true"></canvas>
      <div class="hz-scan" aria-hidden="true"></div>
      <div class="hz-shell hz-flicker">
        <header class="hz-top">
          <span class="hz-brand">ROOT@YUKIMIII://KERNEL_DEBUG</span>
          <span class="hz-meta">LINK <b>56K</b> · ACCESS <b>ROOT</b> · NODE <b>yuk1miii.github.io</b></span>
          <button class="hz-exit" type="button" id="hz-exit">[ 断开 ESC ]</button>
        </header>
        <div class="hz-body">
          <section class="hz-main">
            <pre class="hz-banner" aria-hidden="true"> ██████╗  ██████╗  ██████╗ ████████╗
 ██╔══██╗██╔═══██╗██╔═══██╗╚══██╔══╝
 ██████╔╝██║   ██║██║   ██║   ██║
 ██╔══██╗██║   ██║██║   ██║   ██║
 ██║  ██║╚██████╔╝╚██████╔╝   ██║
 ╚═╝  ╚═╝ ╚═════╝  ╚═════╝    ╚═╝</pre>
            <p class="hz-sub">// ${hackEscape(siteName)} · ${hackEscape(author)}的生活手记 · 全站已数据化</p>
            <div class="hz-log" aria-live="polite">
              <p><span class="hz-dim">root@yukimiii:~#</span> ./decode --entire-site</p>
              <p><span class="hz-ok">[ OK ]</span> 8×8 扫雷试炼通过 · minesweeper.exe</p>
              <p><span class="hz-ok">[ OK ]</span> 56K 链路建立 · modem.sys</p>
              <p><span class="hz-ok">[ OK ]</span> ROOT 权限确认 · ring0</p>
              <p><span class="hz-warn">[ &gt;&gt; ]</span> UTF-8 → HEX · ${bytes.length} bytes / ${rawText.length} chars</p>
            </div>
            <pre class="hz-dump" id="hz-dump" tabindex="0" aria-label="经过十六进制编码的网站文本"></pre>
            <p class="hz-prompt">root@yukimiii:~# <span class="hz-cursor" aria-hidden="true"></span></p>
          </section>
          <aside class="hz-side">
            <div class="hz-panel">
              <h2>SYS.INFO</h2>
              <dl>
                <dt>SITE</dt><dd>${hackEscape(siteName)}</dd>
                <dt>PAGE</dt><dd>${hackEscape(pageTitle)}</dd>
                <dt>SOURCE</dt><dd>${rawText.length} chars</dd>
                <dt>BYTES</dt><dd>${bytes.length}</dd>
                <dt>ENCODING</dt><dd>UTF-8 → HEX</dd>
                <dt>MODE</dt><dd>编码化 / 已破解</dd>
              </dl>
            </div>
            <div class="hz-panel">
              <h2>ROOT_SHELL</h2>
              <pre class="hz-ascii" aria-hidden="true"> ╭─────────╮
 │ &gt;_ root │
 │  ┌───┐  │
 ╰──┤ ▓▓▓ ├──╯
    └───┘</pre>
            </div>
            <p class="hz-note">你赢了扫雷，拨通了 56K，<br>还真在「运行」里敲了 root。<br>恭喜你！你是一个真正的黑客！</p>
          </aside>
        </div>
        <footer class="hz-foot">
          <span>YUKIMIII.SYS · 65536K OK · <b>UPLINK 56K</b> · ACCESS LEVEL <b>ROOT</b></span>
          <span>try <b>ESC</b> / [断开] to return</span>
        </footer>
      </div>`;
    document.body.appendChild(overlay);
    document.body.classList.add("hacker-on");
    hackerOverlay = overlay;
    const dump = overlay.querySelector("#hz-dump");
    if (dump) dump.textContent = hexLines.join("\n");
    const exitBtn = overlay.querySelector("#hz-exit");
    exitBtn?.addEventListener("click", closeHackerMode);
    document.addEventListener("keydown", hackerKeyHandler, true);
    overlay.focus({ preventScroll: true });
    playSound("hack");
    unlockAchievement("hacker");

    const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduceMotion) {
      const canvas = overlay.querySelector("#hz-rain");
      const ctx = canvas?.getContext("2d");
      if (canvas && ctx) {
        const glyphs = "01ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜﾝ因果論不念雪YUKIMIII#$%&@*+".split("");
        const fontSize = 16;
        let columns = 0;
        let drops = [];
        const resizeRain = () => {
          canvas.width = window.innerWidth;
          canvas.height = window.innerHeight;
          columns = Math.max(1, Math.ceil(canvas.width / fontSize));
          drops = Array.from({ length: columns }, () => Math.random() * (canvas.height / fontSize));
          ctx.font = `${fontSize}px "Cascadia Mono", Consolas, monospace`;
        };
        const drawRain = () => {
          if (!hackerOverlay) return;
          ctx.fillStyle = "rgba(1, 8, 4, 0.16)";
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.fillStyle = "#48dd7e";
          for (let i = 0; i < columns; i += 1) {
            const glyph = glyphs[Math.floor(Math.random() * glyphs.length)];
            const x = i * fontSize;
            const y = drops[i] * fontSize;
            if (Math.random() > 0.08) ctx.fillText(glyph, x, y);
            if (y > canvas.height && Math.random() > 0.975) drops[i] = 0;
            drops[i] += 1;
          }
          hackerRaf = window.requestAnimationFrame(drawRain);
        };
        hackerRainHandler = resizeRain;
        window.addEventListener("resize", resizeRain);
        resizeRain();
        drawRain();
      }
    }
  }

  /* --------------------------- 未寄出的草稿密码 --------------------------- */
  const DRAFT_PASSWORD_HASH = "b78161ba";
  function hashDraftPassword(value) {
    let hash = 2166136261;
    for (let i = 0; i < value.length; i += 1) {
      hash ^= value.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return (hash >>> 0).toString(16).padStart(8, "0");
  }
  const passwordWindow = document.getElementById("password-window");
  const deletedWindow = document.getElementById("deleted-window");
  const draftPasswordInput = passwordWindow?.querySelector("#draft-password");
  const draftPasswordError = passwordWindow?.querySelector("[data-password-error]");

  function draftUnlocked() {
    try {
      return window.sessionStorage.getItem("yukimi-draft-unlocked") === "1";
    } catch {
      return false;
    }
  }
  function unlockDraft() {
    try {
      window.sessionStorage.setItem("yukimi-draft-unlocked", "1");
    } catch {
      /* ignore */
    }
    unlockAchievement("draft");
    closeMiniWindow("password-window");
    openMiniWindow("deleted-window", "open");
  }
  document.querySelectorAll("[data-open-password]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (draftUnlocked() && deletedWindow) {
        closeStartMenu();
        openMiniWindow("deleted-window");
        return;
      }
      if (passwordWindow && draftPasswordError) {
        draftPasswordError.hidden = true;
        draftPasswordError.textContent = "";
        if (draftPasswordInput) draftPasswordInput.value = "";
      }
      closeStartMenu();
      openMiniWindow("password-window");
    });
  });
  passwordWindow?.querySelector("[data-password-form]")?.addEventListener("submit", (event) => {
    event.preventDefault();
    const value = (draftPasswordInput?.value || "").trim();
    if (hashDraftPassword(value) === DRAFT_PASSWORD_HASH) {
      unlockDraft();
      return;
    }
    if (draftPasswordError) {
      draftPasswordError.textContent = value ? "密码不对，再想想。" : "还没有输入密码。";
      draftPasswordError.hidden = false;
    }
    playSound("error");
    draftPasswordInput?.focus();
    draftPasswordInput?.select();
  });

  /* 音效联动 */
  startBtn?.addEventListener("click", () => playSound("start"));
  bsodBtn?.addEventListener("click", () => playSound("bsod"));
  const bsodFaces = ["(╯°□°)╯︵ ┻━┻", "( ˘ω˘ ) zZ", "(・_・;)", "(｡•́︿•̀｡)", "◉_◉", "(っ˘̩╭╮˘̩)っ"];
  bsodBtn?.addEventListener("click", () => {
    const face = document.querySelector(".bsod-face");
    if (face) face.textContent = bsodFaces[Math.floor(Math.random() * bsodFaces.length)];
  });
  shutdownBtn?.addEventListener("click", () => playSound("bsod"));
  winEl?.querySelectorAll("[data-win]").forEach((btn) => {
    btn.addEventListener("click", () => playSound(btn.dataset.win === "close" ? "close" : "click"));
  });

  document.addEventListener(
    "click",
    (event) => {
      if (!soundEnabled) return;
      const target = event.target.closest("button, a[href]");
      if (!target) return;
      if (
        target.closest(
          "[data-open-window], [data-open-password], [data-password-submit], [data-open-recycle], [data-close-window], [data-close-recycle], #start-btn, #bsod-btn, #sound-toggle, #run-btn, #shutdown-btn, [data-win], [data-dialup-connect], [data-dialup-disconnect], [data-run-ok], [data-mines-reset], .mines-face"
        )
      ) {
        return;
      }
      playSound("click");
    },
    true
  );

  /* 站内跳转时，让状态栏假装拨号一下 */
  let dialStatusTimer = null;
  document.addEventListener(
    "click",
    (event) => {
      const link = event.target.closest("a[href]");
      if (!link || !statusUrl) return;
      const href = link.getAttribute("href") || "";
      if (/^(https?:|mailto:)/.test(href)) return;
      statusUrl.textContent = "正在拨号… 连接速度 56 Kbps";
      statusUrl.classList.add("is-dialing");
      window.clearTimeout(dialStatusTimer);
      dialStatusTimer = window.setTimeout(() => {
        statusUrl.classList.remove("is-dialing");
        statusUrl.textContent = "完成";
      }, 900);
    },
    true
  );

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    document.querySelectorAll(".mini-window:not([hidden])").forEach((w) => {
      w.hidden = true;
    });
  });

  /* --------------------------- 图片加载时的沙漏光标 --------------------------- */
  const pendingImages = new Set();
  let lazyWaitTimer = 0;
  document.querySelectorAll("img").forEach((img) => {
    if (img.complete || img.getAttribute("loading") === "lazy") return;
    pendingImages.add(img);
    const finishImage = () => {
      pendingImages.delete(img);
      if (!pendingImages.size) body.classList.remove("is-waiting");
    };
    img.addEventListener("load", finishImage, { once: true });
    img.addEventListener("error", finishImage, { once: true });
  });
  if (pendingImages.size) body.classList.add("is-waiting");
  window.setTimeout(() => {
    pendingImages.clear();
    body.classList.remove("is-waiting");
  }, 12000);
  document.addEventListener(
    "load",
    (event) => {
      const img = event.target;
      if (!(img instanceof HTMLImageElement)) return;
      if (img.getAttribute("loading") !== "lazy" || pendingImages.size) return;
      body.classList.add("is-waiting");
      window.clearTimeout(lazyWaitTimer);
      lazyWaitTimer = window.setTimeout(() => {
        if (!pendingImages.size) body.classList.remove("is-waiting");
      }, 350);
    },
    true
  );

  /* ------------------------- 标题栏关闭按钮：先抖一下再关 ------------------------- */
  // 关闭动画在 data-win 的 click 处理里触发，这里只负责交互音效（已由通用音效联动处理）。

  /* ------------------------------ B / S / P 蓝屏 ------------------------------ */
  const bspSequence = ["b", "s", "p"];
  let bspIndex = 0;
  let bspResetTimer = 0;
  document.addEventListener("keydown", (event) => {
    if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
    if (hackerOverlay) return;
    if (event.target.closest?.("input, textarea, select, [contenteditable='true']")) return;
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    if (key === bspSequence[bspIndex]) {
      bspIndex += 1;
      if (bspIndex === bspSequence.length) {
        bspIndex = 0;
        if (bsod && bsod.hidden) bsodBtn?.click();
      }
    } else {
      bspIndex = key === bspSequence[0] ? 1 : 0;
    }
    window.clearTimeout(bspResetTimer);
    bspResetTimer = window.setTimeout(() => {
      bspIndex = 0;
    }, 2500);
  });

  /* ------------------------------ 桌面图标拖动 ------------------------------ */
  document.querySelectorAll(".desk-icon").forEach((icon) => {
    let drag = null;
    icon.addEventListener("dragstart", (event) => event.preventDefault());
    icon.addEventListener("pointerdown", (event) => {
      if (event.button !== 0 || event.pointerType === "touch" || window.innerWidth <= 900) return;
      const rect = icon.getBoundingClientRect();
      drag = {
        id: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        left: rect.left,
        top: rect.top,
        width: rect.width,
        height: rect.height,
        moved: false,
        placeholder: null,
      };
      icon.setPointerCapture?.(event.pointerId);
    });
    icon.addEventListener("pointermove", (event) => {
      if (!drag || event.pointerId !== drag.id) return;
      const dx = event.clientX - drag.startX;
      const dy = event.clientY - drag.startY;
      if (!drag.moved && Math.hypot(dx, dy) < 6) return;
      if (!drag.moved) {
        drag.moved = true;
        const placeholder = document.createElement("span");
        placeholder.className = "desk-icon-placeholder";
        placeholder.style.width = `${drag.width}px`;
        placeholder.style.height = `${drag.height}px`;
        placeholder.setAttribute("aria-hidden", "true");
        icon.parentNode?.insertBefore(placeholder, icon);
        drag.placeholder = placeholder;
        icon.classList.add("is-dragging");
        icon.style.position = "fixed";
        icon.style.left = `${drag.left}px`;
        icon.style.top = `${drag.top}px`;
        icon.style.width = `${drag.width}px`;
        icon.style.margin = "0";
        icon.style.zIndex = "40";
      }
      if (event.cancelable) event.preventDefault();
      icon.style.left = `${Math.max(4, Math.min(window.innerWidth - drag.width - 4, drag.left + dx))}px`;
      icon.style.top = `${Math.max(4, Math.min(window.innerHeight - drag.height - 4, drag.top + dy))}px`;
    });
    const finishIconDrag = (event) => {
      if (!drag || event.pointerId !== drag.id) return;
      const moved = drag.moved;
      drag = null;
      icon.classList.remove("is-dragging");
      if (icon.hasPointerCapture?.(event.pointerId)) icon.releasePointerCapture(event.pointerId);
      if (moved) {
        const suppressClick = (clickEvent) => {
          clickEvent.preventDefault();
          clickEvent.stopPropagation();
        };
        icon.addEventListener("click", suppressClick, { capture: true, once: true });
        window.setTimeout(() => icon.removeEventListener("click", suppressClick, true), 300);
      }
    };
    icon.addEventListener("pointerup", finishIconDrag);
    icon.addEventListener("pointercancel", finishIconDrag);
  });

  /* ------------------------------- 成就系统 ------------------------------- */
  const ACH_STORAGE_KEY = "yukimi-achievements-v1";
  const achUnlocked = new Set();
  const achToastQueue = [];
  let achToastBusy = false;
  try {
    const stored = JSON.parse(window.localStorage.getItem(ACH_STORAGE_KEY) || "[]");
    if (Array.isArray(stored)) stored.forEach((id) => { if (typeof id === "string") achUnlocked.add(id); });
  } catch {
    /* ignore */
  }

  function writeAchievements() {
    try {
      window.localStorage.setItem(ACH_STORAGE_KEY, JSON.stringify([...achUnlocked]));
    } catch {
      /* ignore */
    }
  }

  function updateAchievementUI() {
    const items = [...document.querySelectorAll("[data-achievement]")];
    let count = 0;
    items.forEach((item) => {
      const unlocked = achUnlocked.has(item.dataset.achievement);
      item.classList.toggle("is-unlocked", unlocked);
      if (unlocked) count += 1;
      const state = item.querySelector("[data-ach-state]");
      if (state) state.textContent = unlocked ? "已解锁" : "未解锁";
    });
    const countEl = document.querySelector("[data-ach-count]");
    if (countEl) countEl.textContent = String(count);
    const bar = document.querySelector("[data-ach-bar]");
    if (bar) bar.style.width = `${items.length ? Math.round((count / items.length) * 100) : 0}%`;
  }

  function showNextAchievementToast() {
    if (achToastBusy || !achToastQueue.length) return;
    achToastBusy = true;
    const title = achToastQueue.shift();
    const toast = document.createElement("div");
    toast.className = "ach-toast";
    toast.setAttribute("role", "status");
    const tag = document.createElement("span");
    tag.className = "ach-toast-tag";
    tag.textContent = "★ 成就解锁";
    const name = document.createElement("strong");
    name.textContent = title;
    toast.append(tag, name);
    document.body.appendChild(toast);
    window.requestAnimationFrame(() => toast.classList.add("is-show"));
    window.setTimeout(() => {
      toast.classList.remove("is-show");
      window.setTimeout(() => {
        toast.remove();
        achToastBusy = false;
        showNextAchievementToast();
      }, 260);
    }, 3200);
  }

  function unlockAchievement(id) {
    if (achUnlocked.has(id)) return;
    const item = document.querySelector(`[data-achievement="${id}"]`);
    const title = item?.querySelector(".ach-title")?.textContent || id;
    achUnlocked.add(id);
    writeAchievements();
    updateAchievementUI();
    achToastQueue.push(title);
    showNextAchievementToast();
    playSound("ach");
  }
  updateAchievementUI();

  /* ------------------------------- 显示 属性 ------------------------------- */
  const DISPLAY_STORAGE_KEY = "yukimi-display-v1";
  const DISPLAY_DEFAULTS = Object.freeze({ wallpaper: "teal", accent: "navy", screensaver: "none", cat: true });
  const DISPLAY_WALLPAPERS = ["teal", "aurora", "stars", "black"];
  const DISPLAY_ACCENTS = ["navy", "teal", "plum", "wine"];
  let displaySettings = { ...DISPLAY_DEFAULTS };
  let displayDraft = null;
  try {
    const saved = JSON.parse(window.localStorage.getItem(DISPLAY_STORAGE_KEY) || "null");
    if (saved && typeof saved === "object") {
      if (DISPLAY_WALLPAPERS.includes(saved.wallpaper)) displaySettings.wallpaper = saved.wallpaper;
      if (DISPLAY_ACCENTS.includes(saved.accent)) displaySettings.accent = saved.accent;
      if (["none", "snow", "aurora", "stars"].includes(saved.screensaver)) displaySettings.screensaver = saved.screensaver;
      if (typeof saved.cat === "boolean") displaySettings.cat = saved.cat;
    }
  } catch {
    /* ignore */
  }

  const displayWindow = document.getElementById("display-window");
  const displayPreview = displayWindow?.querySelector("[data-display-preview]");

  function applyDisplaySettings() {
    DISPLAY_WALLPAPERS.forEach((w) => body.classList.toggle(`wall-${w}`, w === displaySettings.wallpaper));
    DISPLAY_ACCENTS.forEach((a) => body.classList.toggle(`accent-${a}`, a === displaySettings.accent));
    body.classList.toggle("cat-off", !displaySettings.cat);
    scheduleScreensaver();
  }

  function saveDisplaySettings() {
    try {
      window.localStorage.setItem(DISPLAY_STORAGE_KEY, JSON.stringify(displaySettings));
    } catch {
      /* ignore */
    }
  }

  function updateDisplayDialog() {
    if (!displayWindow || !displayDraft) return;
    displayWindow.querySelectorAll("[data-display-wallpaper]").forEach((btn) => {
      const active = btn.dataset.displayWallpaper === displayDraft.wallpaper;
      btn.classList.toggle("is-selected", active);
      btn.setAttribute("aria-pressed", String(active));
    });
    displayWindow.querySelectorAll("[data-display-accent]").forEach((btn) => {
      const active = btn.dataset.displayAccent === displayDraft.accent;
      btn.classList.toggle("is-selected", active);
      btn.setAttribute("aria-pressed", String(active));
    });
    const select = displayWindow.querySelector("[data-display-screensaver]");
    if (select) select.value = displayDraft.screensaver;
    const catInput = displayWindow.querySelector("[data-display-cat]");
    if (catInput) catInput.checked = displayDraft.cat;
    if (displayPreview) {
      displayPreview.className = `display-screen preview-wall-${displayDraft.wallpaper} preview-accent-${displayDraft.accent}`;
    }
  }

  function syncDisplayDialog() {
    displayDraft = { ...displaySettings };
    updateDisplayDialog();
  }

  displayWindow?.addEventListener("click", (event) => {
    if (!displayDraft) displayDraft = { ...displaySettings };
    const wall = event.target.closest("[data-display-wallpaper]");
    if (wall) {
      displayDraft.wallpaper = wall.dataset.displayWallpaper;
      updateDisplayDialog();
      return;
    }
    const accent = event.target.closest("[data-display-accent]");
    if (accent) {
      displayDraft.accent = accent.dataset.displayAccent;
      updateDisplayDialog();
      return;
    }
    if (event.target.closest("[data-display-ok]")) {
      displaySettings = { ...displayDraft };
      applyDisplaySettings();
      saveDisplaySettings();
      closeMiniWindow("display-window");
      return;
    }
    if (event.target.closest("[data-display-reset]")) {
      displayDraft = { ...DISPLAY_DEFAULTS };
      updateDisplayDialog();
      return;
    }
    if (event.target.closest("[data-display-preview-btn]")) {
      startScreensaver(displayDraft.screensaver);
    }
  });
  displayWindow?.querySelector("[data-display-screensaver]")?.addEventListener("change", (event) => {
    if (displayDraft) displayDraft.screensaver = event.target.value;
  });
  displayWindow?.querySelector("[data-display-cat]")?.addEventListener("change", (event) => {
    if (displayDraft) displayDraft.cat = event.target.checked;
  });

  /* ------------------------------- 屏幕保护程序 ------------------------------- */
  let screensaverOverlay = null;
  let screensaverCleanup = null;
  let idleTimer = 0;
  const SCREENSAVER_IDLE_MS = 90000;

  function stopScreensaver() {
    if (!screensaverOverlay) return;
    if (screensaverCleanup) {
      try {
        screensaverCleanup();
      } catch {
        /* ignore */
      }
      screensaverCleanup = null;
    }
    screensaverOverlay.remove();
    screensaverOverlay = null;
    body.classList.remove("screensaver-on");
    document.removeEventListener("keydown", screensaverKey, true);
    resetIdleTimer();
  }

  function screensaverKey(event) {
    if (!screensaverOverlay) return;
    event.preventDefault();
    event.stopPropagation();
    stopScreensaver();
  }

  function startScreensaver(type) {
    if (!type || type === "none") return;
    stopScreensaver();
    const overlay = document.createElement("div");
    overlay.className = `screensaver screen-${type}`;
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-label", "屏幕保护程序，移动鼠标或按任意键退出");
    overlay.tabIndex = -1;
    let cleanup = null;
    if (type === "snow") {
      const canvas = document.createElement("canvas");
      canvas.className = "screensaver-snow";
      overlay.appendChild(canvas);
      const ctx = canvas.getContext("2d");
      let raf = 0;
      let flakes = [];
      const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const resize = () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        flakes = Array.from({ length: Math.min(160, Math.max(40, Math.floor(canvas.width / 10))) }, () => ({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          r: 0.6 + Math.random() * 2.4,
          s: 0.4 + Math.random() * 1.4,
        }));
      };
      const draw = () => {
        if (!ctx) return;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = "rgba(255,255,255,.85)";
        for (const f of flakes) {
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          ctx.fill();
          f.y += f.s;
          f.x += Math.sin(f.y / 45) * 0.25;
          if (f.y > canvas.height + 4) {
            f.y = -4;
            f.x = Math.random() * canvas.width;
          }
        }
        if (!reduced) raf = window.requestAnimationFrame(draw);
      };
      resize();
      draw();
      window.addEventListener("resize", resize);
      cleanup = () => {
        window.cancelAnimationFrame(raf);
        window.removeEventListener("resize", resize);
      };
    }
    if (type === "aurora") {
      overlay.insertAdjacentHTML("afterbegin", '<div class="screensaver-brand"><span>因果论</span><small>极光飘动</small></div>');
    }
    if (type === "stars") {
      overlay.insertAdjacentHTML("afterbegin", '<div class="screensaver-brand"><span>等号等于等号</span><small>星空</small></div>');
    }
    const hint = document.createElement("p");
    hint.className = "screensaver-hint";
    hint.textContent = type === "aurora" ? "极光飘动 · 移动鼠标或按任意键返回" : type === "stars" ? "星空 · 移动鼠标或按任意键返回" : "雪花 · 移动鼠标或按任意键返回";
    overlay.appendChild(hint);
    document.body.appendChild(overlay);
    screensaverOverlay = overlay;
    screensaverCleanup = cleanup;
    body.classList.add("screensaver-on");
    window.setTimeout(() => overlay.focus({ preventScroll: true }), 30);
    document.addEventListener("keydown", screensaverKey, true);
    overlay.addEventListener("click", stopScreensaver);
    window.setTimeout(() => {
      if (screensaverOverlay === overlay) overlay.addEventListener("pointermove", stopScreensaver, { once: true });
    }, 500);
  }

  function resetIdleTimer() {
    window.clearTimeout(idleTimer);
    if (screensaverOverlay || !displaySettings || displaySettings.screensaver === "none") return;
    idleTimer = window.setTimeout(() => {
      if (!screensaverOverlay && !hackerOverlay) startScreensaver(displaySettings.screensaver);
    }, SCREENSAVER_IDLE_MS);
  }

  function scheduleScreensaver() {
    resetIdleTimer();
  }

  ["pointerdown", "keydown", "scroll", "pointermove"].forEach((evt) => {
    document.addEventListener(evt, () => { if (!screensaverOverlay) resetIdleTimer(); }, { passive: true });
  });

  /* ------------------------------- 桌面小皇后 ------------------------------- */
  const deskCat = document.getElementById("desk-cat");
  const catSpeech = deskCat?.querySelector("[data-cat-speech]");
  const catLines = ["=W=", "Ciallo～", "今天就到这里吧。", "记得休息一下。", "将死。", "喂喂喂？"];
  let catLineIndex = 0;
  let catSpeechTimer = 0;
  deskCat?.addEventListener("click", () => {
    if (!catSpeech) return;
    catSpeech.textContent = catLines[catLineIndex % catLines.length];
    catLineIndex += 1;
    catSpeech.hidden = false;
    deskCat.classList.add("is-talking");
    window.clearTimeout(catSpeechTimer);
    catSpeechTimer = window.setTimeout(() => {
      catSpeech.hidden = true;
      deskCat.classList.remove("is-talking");
    }, 2600);
    unlockAchievement("cat");
  });

  /* “我的电脑”里的链接点击后收起目录窗口 */
  document.querySelectorAll(".explorer-window a").forEach((link) => {
    link.addEventListener("click", () => closeMiniWindow("explorer-window"));
  });

  /* ------------------------------- 任务管理器 ------------------------------- */
  const taskmgrWindow = document.getElementById("taskmgr-window");
  if (taskmgrWindow) {
    let selectedTask = "";
    const rows = [...taskmgrWindow.querySelectorAll("[data-task-name]")];
    const note = taskmgrWindow.querySelector("[data-taskmgr-note]");
    rows.forEach((row) => {
      row.addEventListener("click", () => {
        rows.forEach((r) => r.classList.remove("is-selected"));
        row.classList.add("is-selected");
        selectedTask = row.dataset.taskName;
        if (note) note.textContent = `已选中：${selectedTask}（${row.dataset.taskState}）`;
      });
    });
    taskmgrWindow.querySelector("[data-taskmgr-end]")?.addEventListener("click", () => {
      if (!selectedTask) {
        if (note) note.textContent = "先在列表里选中一个进程吧。";
        return;
      }
      const messages = {
        "DSH.exe": "无法结束进程「DSH.exe」：她还在帮你做网页呢。",
        "极光加载中.exe": "极光加载中.exe 已结束。……不，它又自己启动了。",
        "高三.exe": "无法结束进程「高三.exe」：它已经深深扎根在内存里。",
        "扫雷.exe": "扫雷.exe 已结束。可是它还想再玩一局。",
        "因果论.exe": "因果论.exe 是系统关键进程，结束它会让桌面消失。",
      };
      showErrorWindow(messages[selectedTask] || `无法结束进程「${selectedTask}」。`);
    });
  }

  /* ------------------------------- 日期 / 时间 ------------------------------- */
  const clockEl = document.querySelector("[data-clock]");
  const datetimeWindow = document.getElementById("datetime-window");

  function openDateTimeWindow() {
    closeStartMenu();
    openMiniWindow("datetime-window");
    renderDateTimeWindow();
  }

  function renderDateTimeWindow() {
    if (!datetimeWindow) return;
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    const calHead = datetimeWindow.querySelector("[data-datetime-cal-head]");
    const cal = datetimeWindow.querySelector("[data-datetime-calendar]");
    if (calHead) calHead.textContent = `${year} 年 ${month + 1} 月`;
    if (cal) {
      const firstDay = new Date(year, month, 1).getDay();
      const days = new Date(year, month + 1, 0).getDate();
      let html = '<span class="datetime-weekday">日</span><span class="datetime-weekday">一</span><span class="datetime-weekday">二</span><span class="datetime-weekday">三</span><span class="datetime-weekday">四</span><span class="datetime-weekday">五</span><span class="datetime-weekday">六</span>';
      for (let i = 0; i < firstDay; i += 1) html += '<span class="datetime-day is-empty"></span>';
      for (let d = 1; d <= days; d += 1) {
        const classes = ["datetime-day"];
        if (d === now.getDate()) classes.push("is-today");
        if (month === 11 && (d === 25 || d === 14)) classes.push("is-marked");
        html += `<span class="${classes.join(" ")}">${d}</span>`;
      }
      cal.innerHTML = html;
    }
    updateDateTimeWindow();
  }

  function updateDateTimeWindow() {
    if (!datetimeWindow || datetimeWindow.hidden) return;
    const now = new Date();
    const hours = now.getHours() % 12;
    const minutes = now.getMinutes();
    const seconds = now.getSeconds();
    const clock = datetimeWindow.querySelector("[data-datetime-clock]");
    if (clock) {
      const h = clock.querySelector(".datetime-hour");
      const m = clock.querySelector(".datetime-minute");
      const s = clock.querySelector(".datetime-second");
      if (h) h.style.transform = `translateX(-50%) rotate(${hours * 30 + minutes * 0.5}deg)`;
      if (m) m.style.transform = `translateX(-50%) rotate(${minutes * 6}deg)`;
      if (s) s.style.transform = `translateX(-50%) rotate(${seconds * 6}deg)`;
    }
    const digital = datetimeWindow.querySelector("[data-datetime-digital]");
    if (digital) digital.textContent = now.toLocaleTimeString("zh-CN", { hour12: false });
    const dateEl = datetimeWindow.querySelector("[data-datetime-date]");
    if (dateEl) dateEl.textContent = now.toLocaleDateString("zh-CN", { weekday: "long", year: "numeric", month: "long", day: "numeric" });
  }

  clockEl?.addEventListener("click", openDateTimeWindow);
  clockEl?.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openDateTimeWindow();
    }
  });
  if (clockEl) {
    clockEl.setAttribute("role", "button");
    clockEl.setAttribute("tabindex", "0");
    clockEl.setAttribute("aria-label", "打开日期和时间");
    clockEl.title = "日期/时间";
  }
  window.setInterval(updateDateTimeWindow, 1000);

  /* --------------------------------- 查找 --------------------------------- */
  const findWindow = document.getElementById("find-window");
  const findInput = findWindow?.querySelector("[data-find-input]");
  const findResults = findWindow?.querySelector("[data-find-results]");
  const findStatus = findWindow?.querySelector("[data-find-status]");
  let findIndex = [];
  try {
    findIndex = JSON.parse(document.getElementById("search-index")?.textContent || "[]");
  } catch {
    findIndex = [];
  }

  function runFind() {
    if (!findWindow || !findResults || !findStatus) return;
    const query = (findInput?.value || "").trim().toLowerCase();
    findResults.innerHTML = "";
    if (!query) {
      findStatus.textContent = "输入关键词，然后按 Enter 或点「开始查找」。";
      return;
    }
    const terms = query.split(/\s+/).filter(Boolean);
    const matches = findIndex.filter((item) => {
      const hay = `${item.type} ${item.title} ${item.text || ""}`.toLowerCase();
      return terms.every((t) => hay.includes(t));
    });
    if (!matches.length) {
      findStatus.textContent = `没有找到包含「${query}」的文件。`;
      return;
    }
    findStatus.textContent = `找到 ${matches.length} 个结果：`;
    matches.slice(0, 20).forEach((item) => {
      const li = document.createElement("li");
      const a = document.createElement("a");
      a.href = item.href;
      const badge = document.createElement("span");
      badge.className = "find-type";
      badge.textContent = item.type;
      const title = document.createElement("strong");
      title.textContent = item.title;
      a.append(badge, title);
      li.appendChild(a);
      findResults.appendChild(li);
    });
  }

  findInput?.addEventListener("input", runFind);
  findInput?.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      runFind();
    }
  });
  findWindow?.querySelector("[data-find-submit]")?.addEventListener("click", runFind);

  /* --------------------------------- 帮助 --------------------------------- */
  const helpWindow = document.getElementById("help-window");
  helpWindow?.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-help-topic]");
    if (!btn) return;
    const topic = btn.dataset.helpTopic;
    helpWindow.querySelectorAll("[data-help-topic]").forEach((b) => b.classList.toggle("is-active", b === btn));
    helpWindow.querySelectorAll("[data-help-panel]").forEach((p) => {
      p.hidden = p.dataset.helpPanel !== topic;
    });
  });

  /* ------------------------------- 随机便签 ------------------------------- */
  const noteWindow = document.querySelector(".note-window");
  const noteQuote = noteWindow?.querySelector("[data-note-quote]");
  const noteLines = [
    "喂喂喂？<br>我觉得你知道密码！",
    "如果生鱼片是死鱼片，<br>那么熟鱼片是生鱼片还是死鱼片？",
    "=W=",
    "Ciallo～",
    "今天就到这里吧。",
    "本站正在缓慢而认真地更新中……",
  ];
  let noteIndex = 0;
  function flipNote() {
    if (!noteQuote) return;
    noteIndex = (noteIndex + 1) % noteLines.length;
    noteQuote.innerHTML = noteLines[noteIndex];
    noteQuote.classList.remove("is-flipping");
    void noteQuote.offsetWidth;
    noteQuote.classList.add("is-flipping");
  }
  noteWindow?.addEventListener("dblclick", (event) => {
    if (event.target.closest("button, a")) return;
    flipNote();
  });
  noteWindow?.querySelector("[data-note-flip]")?.addEventListener("click", flipNote);

  /* ------------------------------- 深夜模式 ------------------------------- */
  const lateNightNote = document.querySelector("[data-late-night]");
  function applyLateNight() {
    const hour = new Date().getHours();
    const isLate = hour >= 0 && hour < 5;
    body.classList.toggle("late-night", isLate);
    if (lateNightNote) lateNightNote.hidden = !isLate;
  }
  applyLateNight();
  window.setInterval(applyLateNight, 60000);

  /* ------------------------- 拼贴墙贴纸：可拖动/可归位 ------------------------- */
  const stickerBoard = document.querySelector(".sticker-board");
  const stickerImgs = stickerBoard ? [...stickerBoard.querySelectorAll(".collage-px")] : [];
  const STICKER_STORAGE_KEY = "yukimi-sticker-positions-v1";
  let stickerDefaults = {};
  let stickerSaved = {};
  try {
    stickerSaved = JSON.parse(window.localStorage.getItem(STICKER_STORAGE_KEY) || "{}") || {};
  } catch {
    stickerSaved = {};
  }
  const stickerId = (img) => [...img.classList].find((cls) => cls.startsWith("cp-")) || img.alt;
  function placeSticker(img, left, top) {
    if (!stickerBoard) return { left, top };
    const maxLeft = Math.max(0, stickerBoard.clientWidth - img.offsetWidth);
    const maxTop = Math.max(0, stickerBoard.clientHeight - img.offsetHeight);
    const x = Math.min(maxLeft, Math.max(0, left));
    const y = Math.min(maxTop, Math.max(0, top));
    img.style.left = `${x}px`;
    img.style.top = `${y}px`;
    img.style.right = "auto";
    img.style.bottom = "auto";
    return { left: x, top: y };
  }
  function persistStickers() {
    const data = {};
    stickerImgs.forEach((img) => {
      data[stickerId(img)] = { x: parseFloat(img.style.left) || 0, y: parseFloat(img.style.top) || 0 };
    });
    try {
      window.localStorage.setItem(STICKER_STORAGE_KEY, JSON.stringify(data));
    } catch {
      /* ignore */
    }
  }
  if (stickerBoard && stickerImgs.length) {
    stickerImgs.forEach((img) => {
      const imgRect = img.getBoundingClientRect();
      const boardRect = stickerBoard.getBoundingClientRect();
      stickerDefaults[stickerId(img)] = { x: imgRect.left - boardRect.left, y: imgRect.top - boardRect.top };
    });
    stickerImgs.forEach((img) => {
      const id = stickerId(img);
      const pos = stickerSaved[id] || stickerDefaults[id];
      placeSticker(img, pos.x, pos.y);
    });

    stickerImgs.forEach((img) => {
      let drag = null;
      img.addEventListener("pointerdown", (event) => {
        if (event.button !== undefined && event.button !== 0) return;
        drag = {
          id: event.pointerId,
          startX: event.clientX,
          startY: event.clientY,
          left: parseFloat(img.style.left) || 0,
          top: parseFloat(img.style.top) || 0,
          moved: false,
        };
        img.setPointerCapture?.(event.pointerId);
        img.classList.add("is-dragging");
      });
      img.addEventListener("pointermove", (event) => {
        if (!drag || event.pointerId !== drag.id) return;
        const dx = event.clientX - drag.startX;
        const dy = event.clientY - drag.startY;
        if (!drag.moved && Math.hypot(dx, dy) < 3) return;
        drag.moved = true;
        if (event.cancelable) event.preventDefault();
        placeSticker(img, drag.left + dx, drag.top + dy);
      });
      const endStickerDrag = (event) => {
        if (!drag || event.pointerId !== drag.id) return;
        const moved = drag.moved;
        drag = null;
        img.classList.remove("is-dragging");
        if (img.hasPointerCapture?.(event.pointerId)) img.releasePointerCapture(event.pointerId);
        if (moved) persistStickers();
      };
      img.addEventListener("pointerup", endStickerDrag);
      img.addEventListener("pointercancel", endStickerDrag);
      const resetOne = () => {
        const id = stickerId(img);
        const pos = stickerDefaults[id];
        if (!pos) return;
        placeSticker(img, pos.x, pos.y);
        delete stickerSaved[id];
        stickerSaved = { ...stickerSaved };
        persistStickers();
      };
      img.addEventListener("dblclick", resetOne);
      img.addEventListener("keydown", (event) => {
        const step = event.shiftKey ? 24 : 8;
        let dx = 0;
        let dy = 0;
        if (event.key === "ArrowLeft") dx = -step;
        else if (event.key === "ArrowRight") dx = step;
        else if (event.key === "ArrowUp") dy = -step;
        else if (event.key === "ArrowDown") dy = step;
        else if (event.key === "Enter") {
          event.preventDefault();
          resetOne();
          return;
        }
        if (!dx && !dy) return;
        event.preventDefault();
        const pos = placeSticker(img, (parseFloat(img.style.left) || 0) + dx, (parseFloat(img.style.top) || 0) + dy);
        stickerSaved[stickerId(img)] = { x: pos.left, y: pos.top };
        persistStickers();
      });
    });

    document.querySelector("[data-sticker-reset]")?.addEventListener("click", () => {
      stickerSaved = {};
      try {
        window.localStorage.removeItem(STICKER_STORAGE_KEY);
      } catch {
        /* ignore */
      }
      stickerImgs.forEach((img) => {
        const pos = stickerDefaults[stickerId(img)];
        if (pos) placeSticker(img, pos.x, pos.y);
      });
    });
    window.addEventListener("resize", () => {
      stickerImgs.forEach((img) => {
        const pos = placeSticker(img, parseFloat(img.style.left) || 0, parseFloat(img.style.top) || 0);
        stickerSaved[stickerId(img)] = { x: pos.left, y: pos.top };
      });
    });
  }

  /* ---------------------------- 快捷键与运行命令助手 ---------------------------- */
  document.addEventListener("keydown", (event) => {
    if (event.key === "F1") {
      if (event.target.closest?.("input, textarea, select, [contenteditable='true']")) return;
      event.preventDefault();
      closeStartMenu();
      openMiniWindow("help-window");
      return;
    }
    if (event.ctrlKey && event.shiftKey && (event.key === "Escape" || event.code === "Escape")) {
      event.preventDefault();
      closeStartMenu();
      openMiniWindow("taskmgr-window");
      return;
    }
    if (event.ctrlKey && event.altKey && (event.key === "Delete" || event.code === "Delete")) {
      event.preventDefault();
      closeStartMenu();
      openMiniWindow("taskmgr-window");
    }
  });

  function applyWallpaperShortcut(wallpaper) {
    if (!DISPLAY_WALLPAPERS.includes(wallpaper)) return;
    displaySettings.wallpaper = wallpaper;
    applyDisplaySettings();
    saveDisplaySettings();
  }

  applyDisplaySettings();
})();
