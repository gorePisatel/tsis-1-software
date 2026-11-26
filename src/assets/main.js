// Site behaviour: language memory, mobile menu and the mailto contact form.
// The entrance animation is pure CSS and never hides content (D-01).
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

    // Mobile menu; closes on Escape and when a link is chosen so it never covers the page (R-04).
    var button = document.querySelector(".menu-button");
    var nav = document.getElementById("site-nav");
    if (button && nav) {
      var setOpen = function (open) {
        button.setAttribute("aria-expanded", String(open));
        nav.classList.toggle("is-open", open);
      };
      button.addEventListener("click", function () {
        setOpen(button.getAttribute("aria-expanded") !== "true");
      });
      nav.addEventListener("click", function (event) {
        if (event.target.closest("a")) setOpen(false);
      });
      document.addEventListener("keydown", function (event) {
        if (event.key === "Escape" && button.getAttribute("aria-expanded") === "true") {
          setOpen(false);
          button.focus();
        }
      });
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
        var fb = document.getElementById("cf-fallback");
        if (fb) fb.hidden = true;
        if (firstInvalid) {
          firstInvalid.focus();
          return;
        }
        // RFC 6068: line breaks in a mailto body are CRLF (R-10).
        var body = message.value.trim().replace(/\r?\n/g, "\r\n") + "\r\n\r\n— " + name.value.trim();
        var href = "mailto:" + d.to +
          "?subject=" + encodeURIComponent(d.subject) +
          "&body=" + encodeURIComponent(body);
        status.textContent = d.opened;
        // Fallback link with the same prepared message, for devices without a mail handler (R-05).
        var fallback = document.getElementById("cf-fallback");
        var link = document.getElementById("cf-mailto");
        if (fallback && link) {
          link.href = href;
          fallback.hidden = false;
        }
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
