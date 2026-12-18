/* 慢慢手记 · 我的作品：点开项目窗口（Win98「属性」对话框） */
(function () {
  "use strict";

  var dataEl = document.getElementById("works-data");
  var dialog = document.getElementById("work-dialog");
  if (!dataEl || !dialog) return;

  var works;
  try {
    works = JSON.parse(dataEl.textContent);
  } catch (e) {
    return;
  }

  var byId = {};
  works.forEach(function (w) {
    byId[w.id] = w;
  });

  var bodyEl = document.getElementById("work-dialog-body");
  var titleEl = document.getElementById("work-dialog-title");
  var iconEl = document.getElementById("work-dialog-icon");
  var lastTrigger = null;

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function avatar(base, icon) {
    return '<img class="px-icon" src="' + base + "assets/deco/" + esc(icon) + '.svg" width="16" height="16" alt="" aria-hidden="true">';
  }

  function render(w) {
    titleEl.textContent = w.file + " — 属性";
    if (iconEl) iconEl.innerHTML = avatar("", w.icon);

    var hero = w.shot
      ? '<div class="work-hero"><img src="' + esc(w.shot) + '" alt="' + esc(w.shotAlt || w.name) + '" width="1280" height="720"></div>'
      : '<div class="work-hero work-hero--empty tone-' +
        esc(w.tone) +
        '"><img src="assets/deco/' +
        esc(w.icon) +
        '.svg" width="96" height="96" alt="" aria-hidden="true"><span>' +
        esc(w.subtitle) +
        "</span></div>";

    var facts = (w.facts || [])
      .map(function (f) {
        return "<div><dt>" + esc(f[0]) + "</dt><dd>" + esc(f[1]) + "</dd></div>";
      })
      .join("");

    var details = (w.details || [])
      .map(function (p) {
        return "<p>" + esc(p) + "</p>";
      })
      .join("");

    var tags = (w.tags || [])
      .map(function (t) {
        return "<li>" + esc(t) + "</li>";
      })
      .join("");

    var shots =
      w.shots && w.shots.length
        ? '<p class="work-d-shots-head">// 画面</p><div class="work-shots">' +
          w.shots
            .map(function (s) {
              return (
                '<figure><img src="' +
                esc(s.src) +
                '" alt="' +
                esc(s.alt || "") +
                '" loading="lazy" decoding="async"><figcaption>' +
                esc(s.alt || "") +
                "</figcaption></figure>"
              );
            })
            .join("") +
          "</div>"
        : "";

    bodyEl.innerHTML =
      hero +
      '<div class="work-dialog-inner">' +
      '<p class="work-d-kind">' +
      esc(w.kind) +
      " · " +
      esc(w.year) +
      "</p>" +
      '<h3 class="work-d-name">' +
      esc(w.name) +
      "</h3>" +
      '<p class="work-d-sub">' +
      esc(w.subtitle) +
      "</p>" +
      '<dl class="work-facts">' +
      facts +
      "</dl>" +
      '<div class="work-detail">' +
      details +
      "</div>" +
      '<ul class="work-d-tags" aria-label="标签">' +
      tags +
      "</ul>" +
      shots +
      (w.note ? '<p class="work-d-note">' + esc(w.note) + "</p>" : "") +
      '<div class="work-d-actions"><button class="win-btn" type="button" data-work-close>关闭</button></div>' +
      "</div>";

    bodyEl.scrollTop = 0;
  }

  function openWork(id, trigger) {
    var w = byId[id];
    if (!w) return;
    lastTrigger = trigger || null;
    render(w);
    if (typeof dialog.showModal === "function") dialog.showModal();
    else dialog.setAttribute("open", "");
    document.body.classList.add("work-modal-open");
    var closeBtn = dialog.querySelector(".win-control--close");
    if (closeBtn) closeBtn.focus();
  }

  function closeWork() {
    if (typeof dialog.close === "function" && dialog.open) dialog.close();
    else dialog.removeAttribute("open");
    document.body.classList.remove("work-modal-open");
    if (lastTrigger && typeof lastTrigger.focus === "function") lastTrigger.focus();
  }

  document.addEventListener("click", function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var open = t.closest("[data-work-open]");
    if (open) {
      openWork(open.getAttribute("data-work-open"), open);
      return;
    }
    if (t.closest("[data-work-close]")) {
      closeWork();
      return;
    }
    if (t === dialog) closeWork();
  });

  dialog.addEventListener("close", function () {
    document.body.classList.remove("work-modal-open");
  });
  dialog.addEventListener("cancel", function () {
    document.body.classList.remove("work-modal-open");
  });
})();
