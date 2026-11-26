// Site behaviour: language memory, mobile menu, reveal animation and the mailto contact form.
// Loaded in <head> without defer so the "js" class is set before the first paint.
(function () {
  "use strict";
  var LANGS = ["kk", "ru", "en"];
  var KEY = "lang";
  document.documentElement.classList.add("js");

  function readLang() {
    try { return window.localStorage.getItem(KEY); } catch (e) { return null; }
  }
  function saveLang(lang) {
    try { window.localStorage.setItem(KEY, lang); } catch (e) { /* storage blocked: ignore */ }
  }

  // Root page: go straight to the remembered language (FR-10).
  var current = document.currentScript;
  if (current && current.getAttribute("data-root") === "true") {
    var saved = readLang();
    if (LANGS.indexOf(saved) !== -1) {
      window.location.replace(saved + "/");
      return;
    }
  }

  function init() {
    // Remember the language whenever a language link is used (FR-02, FR-10).
    var pageLang = document.documentElement.getAttribute("lang");
    if (LANGS.indexOf(pageLang) !== -1 && !document.body.classList.contains("page-root")) {
      saveLang(pageLang);
    }
    document.querySelectorAll("a[data-lang]").forEach(function (a) {
      a.addEventListener("click", function () { saveLang(a.getAttribute("data-lang")); });
    });

    // Mobile menu.
    var button = document.querySelector(".menu-button");
    var nav = document.getElementById("site-nav");
    if (button && nav) {
      button.addEventListener("click", function () {
        var open = button.getAttribute("aria-expanded") === "true";
        button.setAttribute("aria-expanded", String(!open));
        nav.classList.toggle("is-open", !open);
      });
    }

    // Reveal animation (CSS skips it when the visitor prefers reduced motion).
    var items = document.querySelectorAll(".reveal");
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      }, { rootMargin: "0px 0px -5% 0px" });
      items.forEach(function (el) { io.observe(el); });
    } else {
      items.forEach(function (el) { el.classList.add("is-visible"); });
    }

    // Contact form (FR-09): validate, then open the visitor's e-mail app. No data leaves the browser.
    var form = document.getElementById("contact-form");
    if (form) {
      form.addEventListener("submit", function (event) {
        event.preventDefault();
        var d = form.dataset;
        var name = form.elements.name;
        var message = form.elements.message;
        var status = document.getElementById("cf-status");
        var checks = [
          { field: name, min: 2, max: 60, required: d.nameRequired, length: d.nameLength },
          { field: message, min: 10, max: 1000, required: d.messageRequired, length: d.messageLength }
        ];
        var firstInvalid = null;
        checks.forEach(function (c) {
          var value = c.field.value.trim();
          var error = document.getElementById(c.field.id + "-error");
          var text = "";
          if (!value) text = c.required;
          else if (value.length < c.min || value.length > c.max) text = c.length;
          error.textContent = text;
          if (text) {
            c.field.setAttribute("aria-invalid", "true");
            if (!firstInvalid) firstInvalid = c.field;
          } else {
            c.field.removeAttribute("aria-invalid");
          }
        });
        status.textContent = "";
        if (firstInvalid) {
          firstInvalid.focus();
          return;
        }
        var body = message.value.trim() + "\n\n— " + name.value.trim();
        var href = "mailto:" + d.to +
          "?subject=" + encodeURIComponent(d.subject) +
          "&body=" + encodeURIComponent(body);
        status.textContent = d.opened;
        window.location.href = href;
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
