/* ============================================================
   main.js — интерактив: анимации, консоль прошивки, счётчики,
   мобильная кнопка, форма. Точка подключения отправки формы
   помечена комментарием ниже.
   ============================================================ */
(function () {
  "use strict";
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- шапка ---------- */
  var header = document.getElementById("siteHeader");
  function onScrollHeader() {
    header.classList.toggle("scrolled", window.scrollY > 8);
  }
  window.addEventListener("scroll", onScrollHeader, { passive: true });
  onScrollHeader();

  /* ---------- активный пункт меню ---------- */
  var navLinks = document.querySelectorAll(".nav a");
  var secIO = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        navLinks.forEach(function (l) {
          l.classList.toggle(
            "active",
            l.getAttribute("href") === "#" + en.target.id,
          );
        });
      });
    },
    { rootMargin: "-45% 0px -50% 0px" },
  );
  ["program", "cases", "faq"].forEach(function (id) {
    var s = document.getElementById(id);
    if (s) secIO.observe(s);
  });

  /* ---------- появление блоков при скролле ---------- */
  var revealEls = document.querySelectorAll(".reveal");
  if (reduced) {
    revealEls.forEach(function (el) {
      el.classList.add("in");
    });
  } else {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            en.target.classList.add("in");
            io.unobserve(en.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
    );
    revealEls.forEach(function (el) {
      io.observe(el);
    });
  }

  /* ---------- эффект «декодирования» меток ---------- */
  var CH = "01<>/#%&$@ADF";
  function scramble(el) {
    var final = el.textContent;
    var total = Math.max(16, final.length * 2),
      f = 0;
    function step() {
      f++;
      var reveal = Math.floor((f / total) * final.length);
      var tail = "";
      for (var i = reveal; i < final.length; i++)
        tail += CH[(Math.random() * CH.length) | 0];
      el.textContent = final.slice(0, reveal) + tail;
      if (reveal < final.length) requestAnimationFrame(step);
      else el.textContent = final;
    }
    requestAnimationFrame(step);
  }
  if (!reduced) {
    var dio = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            scramble(en.target);
            dio.unobserve(en.target);
          }
        });
      },
      { threshold: 0.6 },
    );
    document.querySelectorAll(".decode").forEach(function (el) {
      dio.observe(el);
    });
  }

  /* ---------- счётчики цифр ---------- */
  function animateCount(el) {
    var target = parseFloat(el.getAttribute("data-count"));
    var suf = el.getAttribute("data-suffix") || "";
    var t0 = performance.now(),
      dur = 1400;
    function step(t) {
      var p = Math.min(1, (t - t0) / dur);
      var e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * e).toLocaleString("ru-RU") + suf;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if (!reduced) {
    var cio = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            animateCount(en.target);
            cio.unobserve(en.target);
          }
        });
      },
      { threshold: 0.5 },
    );
    document.querySelectorAll(".count").forEach(function (el) {
      cio.observe(el);
    });
  }

  /* ---------- консоль прошивки в герое (зацикленная симуляция) ---------- */
  (function initConsole() {
    var box = document.getElementById("huConsole");
    if (!box) return;
    var log = box.querySelector(".con-log"),
      fill = box.querySelector(".con-fill"),
      pct = box.querySelector(".con-pct"),
      status = box.querySelector(".con-status-txt"),
      statusWrap = box.querySelector(".con-status"),
      ru = box.querySelector(".lang-ru"),
      cn = box.querySelector(".lang-cn"),
      volt = box.querySelector(".volt");
    var LINES = [
      "питание на адаптер … ок",
      "handshake J2534 … OK",
      "backup → hu_dump.bin · 4.2 GB",
      "патч локали → ru-RU",
      "запись system.img …",
      "verify CRC32 … OK",
      "reboot ГУ … готово",
    ];
    var timers = [],
      raf = null;
    function clearAll() {
      timers.forEach(clearTimeout);
      timers = [];
      if (raf) cancelAnimationFrame(raf);
    }
    function voltTick() {
      volt.textContent = (12.2 + Math.random() * 0.5).toFixed(1) + " В";
    }
    function progress(dur) {
      var t0 = performance.now();
      function step(t) {
        var p = Math.min(1, (t - t0) / dur);
        fill.style.width = p * 100 + "%";
        pct.textContent = Math.round(p * 100) + "%";
        if (p < 1) raf = requestAnimationFrame(step);
      }
      raf = requestAnimationFrame(step);
    }
    function addLine(txt) {
      var d = document.createElement("div");
      d.className = "log-line";
      d.innerHTML = '<span class="p">&gt;</span>' + txt;
      log.appendChild(d);
    }
    function reset() {
      log.innerHTML = "";
      fill.style.width = "0%";
      pct.textContent = "0%";
      status.textContent = "подключение …";
      statusWrap.classList.remove("ok");
      ru.classList.remove("show");
      cn.classList.remove("done");
    }
    function cycle() {
      reset();
      var t = 400;
      LINES.forEach(function (ln, i) {
        timers.push(
          setTimeout(function () {
            addLine(ln);
            if (i === 0) {
              voltTick();
              status.textContent = "чтение блоков …";
            }
            if (i === 2) {
              status.textContent = "дамп сохранён …";
            }
            if (i === 4) {
              status.textContent = "запись прошивки …";
              progress(2600);
            }
            if (i === LINES.length - 1) {
              timers.push(
                setTimeout(function () {
                  status.textContent = "готово · язык: русский";
                  statusWrap.classList.add("ok");
                  ru.classList.add("show");
                  cn.classList.add("done");
                  voltTick();
                }, 700),
              );
              timers.push(setTimeout(cycle, 4800));
            }
          }, t),
        );
        t += i === 4 ? 2700 : 620;
      });
    }
    if (reduced) {
      LINES.forEach(addLine);
      fill.style.width = "100%";
      pct.textContent = "100%";
      status.textContent = "готово · язык: русский";
      statusWrap.classList.add("ok");
      ru.classList.add("show");
      cn.classList.add("done");
      volt.textContent = "12.4 В";
    } else {
      cycle();
      document.addEventListener("visibilitychange", function () {
        if (document.hidden) clearAll();
        else cycle();
      });
    }
  })();

  /* ---------- мобильная закреплённая кнопка ---------- */
  var bar = document.getElementById("mobileCta");
  var signup = document.getElementById("signup");
  if (bar && signup) {
    var signupVisible = false;
    new IntersectionObserver(
      function (en) {
        signupVisible = en[0].isIntersecting;
        updateBar();
      },
      { threshold: 0.15 },
    ).observe(signup);
    function updateBar() {
      bar.classList.toggle("show", window.scrollY > 460 && !signupVisible);
    }
    window.addEventListener("scroll", updateBar, { passive: true });
    updateBar();
  }

  /* ---------- форма заявки ---------- */
  var form = document.getElementById("leadForm");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var input = document.getElementById("email");
      var err = form.querySelector(".form-err");
      var v = input.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) {
        err.hidden = false;
        input.focus();
        return;
      }
      err.hidden = true;
      var btn = document.getElementById("leadBtn");
      btn.disabled = true;
      btn.textContent = "Бронируем…";

      /* ==========================================================
         ПОДКЛЮЧЕНИЕ ОТПРАВКИ ЗАЯВКИ (см. README, раздел 6).
         Пример для Formspree — раскомментировать и вставить свой ID:

         fetch('https://formspree.io/f/ВАШ_ID', {
           method: 'POST',
           body: new FormData(form),
           headers: { 'Accept': 'application/json' }
         });
      ========================================================== */

      window.setTimeout(function () {
        form.hidden = true;
        var ok = document.getElementById("formSuccess");
        ok.hidden = false;
      }, 900);
    });
  }
})();
