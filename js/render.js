/* ============================================================
   render.js — подставляет данные из data/site-config.js в DOM.
   Этот файл редактировать не нужно.
   ============================================================ */
(function () {
  "use strict";
  var D = window.SITE_DATA;
  if (!D) {
    console.error(
      "[render] Не найден SITE_DATA — проверьте подключение data/site-config.js",
    );
    return;
  }

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function get(path) {
    return path.split(".").reduce(function (o, k) {
      return o == null ? o : o[k];
    }, D);
  }
  function money(v) {
    return Number(v).toLocaleString("ru-RU") + " ₽";
  }
  function num(v) {
    return Number(v).toLocaleString("ru-RU");
  }
  function plural(n, one, few, many) {
    n = Math.abs(n) % 100;
    var d = n % 10;
    if (n > 10 && n < 20) return many;
    if (d > 1 && d < 5) return few;
    if (d === 1) return one;
    return many;
  }

  /* 1. Простые поля: data-bind="путь.в.конфиге" */
  document.querySelectorAll("[data-bind]").forEach(function (el) {
    var v = get(el.getAttribute("data-bind"));
    if (v == null) return;
    var f = el.getAttribute("data-format");
    el.textContent = f === "money" ? money(v) : f === "number" ? num(v) : v;
  });
  document.querySelectorAll("[data-bind-href]").forEach(function (el) {
    var v = get(el.getAttribute("data-bind-href"));
    if (v) el.href = v;
  });
  document.querySelectorAll("[data-bind-href-mail]").forEach(function (el) {
    var v = get(el.getAttribute("data-bind-href-mail"));
    if (v) el.href = "mailto:" + v;
  });
  document.querySelectorAll("[data-bind-placeholder]").forEach(function (el) {
    var v = get(el.getAttribute("data-bind-placeholder"));
    if (v) el.placeholder = v;
  });

  /* 2. Мини-статистика в герое */
  var hs = document.getElementById("heroStats");
  if (hs)
    hs.innerHTML = D.hero.stats
      .map(function (s) {
        return (
          '<div class="hstat"><b>' +
          s.value +
          "</b><span>" +
          s.label +
          "</span></div>"
        );
      })
      .join("");

  /* 3. Бегущая строка марок */
  var tk = document.getElementById("tickerTrack");
  if (tk) {
    var seq = D.ticker
      .map(function (t) {
        return (
          '<span class="tick">' + t + '</span><span class="tick-dot"></span>'
        );
      })
      .join("");
    tk.innerHTML =
      '<div class="ticker-group">' +
      seq +
      '</div><div class="ticker-group" aria-hidden="true">' +
      seq +
      "</div>";
  }

  /* 4. Блок «боли» */
  var ICONS = {
    lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="10.5" width="16" height="10" rx="2"/><path d="M8 10.5V7a4 4 0 0 1 8 0v3.5"/><path d="M12 14.5v2.5"/></svg>',
    chip: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="7" width="10" height="10" rx="1.5"/><path d="M10 1.5V4M14 1.5V4M10 20v2.5M14 20v2.5M1.5 10H4M1.5 14H4M20 10h2.5M20 14h2.5"/><path d="M12.2 7.5l-1.7 2.7 2.7 1.5-1.9 3.1"/></svg>',
    clock:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/></svg>',
  };
  var pg = document.getElementById("painsGrid");
  if (pg)
    pg.innerHTML = D.pains.items
      .map(function (p, i) {
        return (
          '<article class="pain-card reveal" style="--d:' +
          i * 90 +
          'ms">' +
          '<div class="pain-top"><span class="pain-ico">' +
          (ICONS[p.icon] || "") +
          '</span><span class="pain-code mono">' +
          p.code +
          "</span></div>" +
          "<h3>" +
          p.title +
          "</h3><p>" +
          p.text +
          "</p>" +
          '<div class="pain-log mono">' +
          p.log +
          "</div></article>"
        );
      })
      .join("");

  /* 5. Программа: вкладки модулей */
  var listEl = document.getElementById("moduleList");
  var panelEl = document.getElementById("modulePanel");
  if (listEl && panelEl) {
    D.program.modules.forEach(function (m, i) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "mod-tab";
      b.setAttribute("role", "tab");
      b.setAttribute("aria-selected", "false");
      b.innerHTML =
        '<span class="mod-num mono">' +
        m.num +
        '</span><span class="mod-name">' +
        m.name +
        '</span><span class="mod-dur mono">' +
        m.duration +
        "</span>";
      b.addEventListener("click", function () {
        selectModule(i);
      });
      listEl.appendChild(b);
    });

    function selectModule(i) {
      var m = D.program.modules[i];
      Array.prototype.forEach.call(listEl.children, function (c, j) {
        c.classList.toggle("active", j === i);
        c.setAttribute("aria-selected", j === i ? "true" : "false");
      });
      panelEl.classList.remove("in");
      window.setTimeout(
        function () {
          var total = String(D.program.modules.length).padStart(2, "0");
          panelEl.innerHTML =
            '<div class="mod-info">' +
            '<div class="mod-head mono"><span>Модуль ' +
            m.num +
            " / " +
            total +
            "</span><span>" +
            m.lessons.length +
            " уроков · " +
            m.duration +
            " · " +
            m.format +
            "</span></div>" +
            '<h3 class="mod-title">' +
            m.title +
            "</h3>" +
            '<p class="mod-lead">' +
            m.lead +
            "</p>" +
            '<ul class="mod-lessons">' +
            m.lessons
              .map(function (l) {
                return "<li>" + l + "</li>";
              })
              .join("") +
            "</ul>" +
            "</div>" +
            '<figure class="mod-shot"><img src="' +
            m.shot +
            '" alt="Скриншот к модулю «' +
            m.name +
            '»" loading="lazy"><figcaption>' +
            m.shotCaption +
            "</figcaption></figure>";
          panelEl.classList.add("in");
        },
        reduced ? 0 : 170,
      );
    }
    selectModule(0);
  }

  /* 6. Сводка программы */
  var sm = document.getElementById("programSummary");
  if (sm)
    sm.innerHTML = D.program.summary
      .map(function (s) {
        return "<span><b>" + s.value + "</b>" + s.label + "</span>";
      })
      .join("");

  /* 7. Цифры-счётчики */
  var nr = document.getElementById("numbersRow");
  if (nr)
    nr.innerHTML = D.numbers.items
      .map(function (n, i) {
        return (
          '<div class="num reveal" style="--d:' +
          i * 80 +
          'ms">' +
          '<span class="num-val"><b class="count" data-count="' +
          n.value +
          '" data-suffix="' +
          (n.suffix || "") +
          '">' +
          num(n.value) +
          (n.suffix || "") +
          "</b></span>" +
          '<span class="num-label">' +
          n.label +
          "</span></div>"
        );
      })
      .join("");

  /* 8. Кейсы */
  var cl = document.getElementById("casesList");
  if (cl)
    cl.innerHTML = D.cases.items
      .map(function (c, i) {
        return (
          '<article class="case-card reveal" style="--d:' +
          i * 90 +
          'ms">' +
          '<figure class="case-photo"><img src="' +
          c.photo +
          '" alt="' +
          c.name +
          ", " +
          c.city +
          '" loading="lazy"></figure>' +
          '<div class="case-body">' +
          '<div class="case-meta"><h3>' +
          c.name +
          '</h3><span class="case-city mono">' +
          c.city +
          '</span><span class="case-tag mono">' +
          c.tag +
          "</span></div>" +
          '<p class="case-quote">' +
          c.quote +
          "</p>" +
          '<div class="case-metrics mono"><span class="m-before">' +
          c.before +
          '</span><span class="m-arrow">→</span><span class="m-after">' +
          c.after +
          '</span><span class="m-note">' +
          c.result +
          "</span></div>" +
          '<div class="case-chat"><span class="chat-head mono">' +
          c.chat.author +
          "</span><p>" +
          c.chat.text +
          "</p></div>" +
          "</div></article>"
        );
      })
      .join("");

  /* 9. FAQ (аккордеон) */
  var fl = document.getElementById("faqList");
  if (fl) {
    fl.innerHTML = D.faq.items
      .map(function (f, i) {
        return (
          '<div class="faq-item reveal" style="--d:' +
          i * 60 +
          'ms">' +
          '<button class="faq-q" aria-expanded="false"><span>' +
          f.q +
          '</span><span class="pl" aria-hidden="true"></span></button>' +
          '<div class="faq-a"><div><p>' +
          f.a +
          "</p></div></div></div>"
        );
      })
      .join("");
    fl.addEventListener("click", function (e) {
      var q = e.target.closest(".faq-q");
      if (!q) return;
      var item = q.parentElement;
      var wasOpen = item.classList.contains("open");
      fl.querySelectorAll(".faq-item.open").forEach(function (o) {
        o.classList.remove("open");
        o.querySelector(".faq-q").setAttribute("aria-expanded", "false");
      });
      if (!wasOpen) {
        item.classList.add("open");
        q.setAttribute("aria-expanded", "true");
      }
    });
  }

  /* 10. Места в потоке + гарантии */
  var st = D.finalCta.seatsTaken,
    tot = D.finalCta.seatsTotal,
    left = tot - st;
  var sL = document.getElementById("seatsLabel");
  if (sL) sL.textContent = "Занято " + st + " из " + tot;
  var sF = document.getElementById("seatsFill");
  if (sF)
    window.setTimeout(function () {
      sF.style.width = Math.round((st / tot) * 100) + "%";
    }, 400);
  var sX = document.getElementById("seatsLeft");
  if (sX)
    sX.textContent =
      "осталось " + left + " " + plural(left, "место", "места", "мест");
  var gr = document.getElementById("guarantees");
  if (gr)
    gr.innerHTML = D.finalCta.guarantees
      .map(function (g) {
        return "<li>" + g + "</li>";
      })
      .join("");

  /* 11. Подвал */
  var y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();
})();
