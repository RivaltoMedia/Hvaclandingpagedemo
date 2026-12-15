/* Page behavior. Business details live in settings.js, not here. */
(function () {
  "use strict";
  var S = window.SITE;
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var DEFAULT_NAME = "Penrow Furnace Co.";

  /* ---------- Fill in business details ---------- */
  var digits = S.phone.replace(/\D/g, "");
  var tel = "tel:+" + (digits.length === 10 ? "1" + digits : digits);
  $$("[data-site]").forEach(function (el) { if (S[el.dataset.site]) el.textContent = S[el.dataset.site]; });
  $$("[data-tel]").forEach(function (el) { el.href = tel; });
  $$("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });
  $$("[data-owner]").forEach(function (el) { el.textContent = S.demo ? S.agency : S.name; });
  $$("[data-demo]").forEach(function (el) { el.hidden = !S.demo; });
  if (S.name !== DEFAULT_NAME) {
    document.title = document.title.split(DEFAULT_NAME).join(S.name);
    $$("meta[content]").forEach(function (m) { m.content = m.content.split(DEFAULT_NAME).join(S.name); });
  }
  if (!S.demo) {
    var robots = $('meta[name="robots"]');
    if (robots) robots.remove();
    $$("meta[content]").forEach(function (m) { m.content = m.content.replace(/ A fictional portfolio concept for .*$/, ""); });
  }

  /* ---------- Open or closed ---------- */
  var DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  function mins(t) { var p = t.split(":"); return +p[0] * 60 + +p[1]; }
  function clock(t) { var p = t.split(":"), h = +p[0]; return (h % 12 || 12) + (p[1] === "00" ? "" : ":" + p[1]) + (h < 12 ? " am" : " pm"); }
  function statusText() {
    var parts = {};
    new Intl.DateTimeFormat("en-US", { timeZone: S.timezone, weekday: "long", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
      .formatToParts(new Date()).forEach(function (p) { parts[p.type] = p.value; });
    var min = +parts.hour * 60 + +parts.minute, today = S.hours[parts.weekday];
    if (today && min >= mins(today[0]) && min < mins(today[1])) return "Office open now, until " + clock(today[1]);
    if (today && min < mins(today[0])) return "Office opens today at " + clock(today[0]);
    var i = DAYS.indexOf(parts.weekday);
    for (var k = 1; k <= 7; k++) {
      var d = DAYS[(i + k) % 7];
      if (S.hours[d]) return "Office closed. Opens " + (k === 1 ? "tomorrow" : d) + " at " + clock(S.hours[d][0]);
    }
    return "Call for hours";
  }
  $$("[data-status]").forEach(function (el) { el.textContent = statusText(); });

  /* ---------- Quote request: one row open at a time ---------- */
  var form = $("#form"), rows = $$(".row"), result = $("#result"), say = $("#say"), tip = $("#age-tip");
  var finished = false;
  var TIPS = {
    "Under 10 years": "At under 10 years, a repair is often the better buy. We'll price both.",
    "Over 20 years": "At over 20 years, parts can be hard to find. We'll tell you if a repair is still possible."
  };

  function rowNamed(n) { return $('.row[data-row="' + n + '"]'); }
  function answer(row) {
    var n = row.dataset.row;
    if (n === "contact") return [form.elements.name.value, form.elements.phone.value, form.elements.zip.value].map(function (v) { return v.trim(); }).filter(Boolean).join(", ");
    var c = $("input:checked", row);
    return c ? c.value : "";
  }
  function setState(row, s) {
    row.dataset.state = s;
    $(".row-answer", row).textContent = s === "done" ? answer(row) : "";
  }
  function open(row, focus) {
    rows.forEach(function (r) { setState(r, r === row ? "open" : (complete(r) ? "done" : "todo")); });
    tip.textContent = TIPS[answer(rowNamed("age"))] || "";
    tip.hidden = !tip.textContent;
    if (focus) {
      $("legend, .q", row).focus({ preventScroll: true });
      var top = row.getBoundingClientRect().top;
      if (top < 0 || top > window.innerHeight * 0.6) $("#quote").scrollIntoView({ block: "start" });
    }
  }
  var confirmed = {};
  function complete(row) { return !!confirmed[row.dataset.row] && !!answer(row); }

  function advance(row) {
    var err = $(".error", row);
    if (!answer(row)) {
      if (!err) {
        err = document.createElement("span");
        err.className = "error"; err.setAttribute("role", "alert");
        err.textContent = "Choose one to continue.";
        $(".opts", row).insertAdjacentElement("afterend", err);
      }
      $("input", row).focus();
      return;
    }
    if (err) err.remove();
    confirmed[row.dataset.row] = true;
    var nextRow = rows.filter(function (r) { return !complete(r); })[0] || rows[rows.length - 1];
    open(nextRow, true);
  }

  rows.forEach(function (row) {
    var next = $(".next", row);
    if (next) next.addEventListener("click", function () { advance(row); });
    $(".change", row).addEventListener("click", function () {
      if (finished) return;
      open(row, true);
    });
    /* A tap or click on a choice moves straight on. With a keyboard, arrow keys change
       the choice without jumping ahead, and Next moves on. */
    $$(".opts label", row).forEach(function (label) {
      label.addEventListener("pointerup", function () { label.dataset.tapped = "1"; });
      $("input", label).addEventListener("click", function () {
        if (!label.dataset.tapped) return;
        delete label.dataset.tapped;
        setTimeout(function () { advance(row); }, 180);
      });
    });
  });

  var rules = {
    name: function (v) { return v ? "" : "Enter your name."; },
    phone: function (v) { return v.replace(/\D/g, "").replace(/^1(?=\d{10}$)/, "").length === 10 ? "" : "Enter a 10-digit phone number."; },
    zip: function (v) { return /^\d{5}$/.test(v) ? "" : "Enter a 5-digit ZIP code."; }
  };
  function check(n) {
    var el = form.elements[n], msg = rules[n](el.value.trim()), id = el.id + "-error", err = document.getElementById(id);
    if (msg) {
      if (!err) { err = document.createElement("span"); err.id = id; err.className = "error"; el.parentNode.appendChild(err); }
      err.textContent = msg;
      el.setAttribute("aria-invalid", "true"); el.setAttribute("aria-describedby", id);
    } else {
      if (err) err.remove();
      el.removeAttribute("aria-invalid"); el.removeAttribute("aria-describedby");
    }
    return !msg;
  }
  Object.keys(rules).forEach(function (n) {
    var el = form.elements[n];
    el.addEventListener("blur", function () { if (el.value.trim()) check(n); });
    el.addEventListener("input", function () { if (el.getAttribute("aria-invalid")) check(n); });
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (finished) return;
    var current = $('.row[data-state="open"]');
    if (current && current.dataset.row !== "contact") { advance(current); return; }
    var missing = rows.filter(function (r) { return r.dataset.row !== "contact" && !complete(r); })[0];
    if (missing) { open(missing, true); return; }
    var bad = Object.keys(rules).filter(function (n) { return !check(n); });
    if (bad.length) {
      say.textContent = bad.length + (bad.length === 1 ? " field needs" : " fields need") + " attention.";
      form.elements[bad[0]].focus();
      return;
    }
    confirmed.contact = true; finished = true;
    rows.forEach(function (r) { setState(r, "done"); $(".change", r).hidden = true; });
    result.hidden = false;
    $(".stamp", result).focus({ preventScroll: true });
    $("#quote").scrollIntoView({ block: "start" });
  });

  $("#again").addEventListener("click", function () {
    form.reset(); finished = false; confirmed = {};
    Object.keys(rules).forEach(function (n) {
      var err = document.getElementById("f-" + n + "-error");
      if (err) err.remove();
      form.elements[n].removeAttribute("aria-invalid");
    });
    rows.forEach(function (r) { $(".change", r).hidden = false; });
    result.hidden = true;
    open(rows[0], true);
  });

  $$("[data-start]").forEach(function (a) {
    a.addEventListener("click", function () {
      var row = $('.row[data-state="open"]');
      setTimeout(function () { if (row) $("legend, .q", row).focus({ preventScroll: true }); }, 50);
    });
  });

  open(rows[0], false);

  /* ---------- Phone action bar ---------- */
  var dock = $("#dock");
  if ("IntersectionObserver" in window) {
    var seen = { quote: true, close: false };
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { seen[e.target.id === "quote" ? "quote" : "close"] = e.isIntersecting; });
      dock.classList.toggle("on", !seen.quote && !seen.close);
    });
    io.observe($("#quote"));
    io.observe($(".close"));
  }
})();
