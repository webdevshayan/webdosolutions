/**
 * Webdo Solutions — interactive behavior layer.
 *
 * Implements the Stitch redesign's interactions (tuition switcher, syllabus
 * tabs, policy tabs, catalog filters, course/article swaps, certificate
 * lookup, NTN copy) plus the admissions drawer, the mobile navigation, and
 * every form's fetch to the Laravel Rust JSON API.
 */
(function () {
  "use strict";

  var W = window.WEBDO || {};
  var COURSES = W.courses || [];
  var SYLLABUS = W.syllabus || [];
  var TRACKS = W.tracks || [];
  var POLICIES = W.policies || [];
  var ARTICLES = W.articles || [];

  function setClass(el, cls) {
    if (el) el.className = cls;
  }

  function setText(id, value) {
    var el = document.getElementById(id);
    if (el) el.textContent = value;
  }

  /* ---------- tuition switcher (homepage) ---------- */
  function switchTrack(track) {
    var d = null;
    for (var i = 0; i < TRACKS.length; i++) if (TRACKS[i].key === track) d = TRACKS[i];
    if (!d) return;
    var onlineBtn = document.getElementById("track-tab-online");
    var physBtn = document.getElementById("track-tab-physical");
    var active = "inline-flex items-center gap-gutter-xs rounded-sm bg-light-primary text-light-on-primary px-gutter-md py-2 font-label text-label-lg transition-colors duration-state-change";
    var idle = "inline-flex items-center gap-gutter-xs rounded-sm bg-transparent text-light-on-surface-variant px-gutter-md py-2 font-label text-label-lg transition-colors duration-state-change hover:text-light-on-surface";
    setClass(onlineBtn, track === "online" ? active : idle);
    setClass(physBtn, track === "physical" ? active : idle);
    if (onlineBtn) onlineBtn.setAttribute("aria-selected", String(track === "online"));
    if (physBtn) physBtn.setAttribute("aria-selected", String(track === "physical"));
    setText("track-badge", d.badge);
    setText("track-regular", d.regular);
    setText("track-price", d.price);
    setText("track-summary", d.summary);
    setText("track-cta", d.cta);
  }

  /* ---------- diploma syllabus tabs ---------- */
  function showMonth(month) {
    var d = null;
    for (var i = 0; i < SYLLABUS.length; i++) if (Number(SYLLABUS[i].month) === Number(month)) d = SYLLABUS[i];
    if (!d) return;
    var active = "rounded-sm bg-light-primary text-light-on-primary px-gutter-md py-2 font-label text-label-lg";
    var idle = "rounded-sm bg-transparent text-light-on-surface-variant px-gutter-md py-2 font-label text-label-lg";
    for (var m = 1; m <= 4; m++) {
      setClass(document.getElementById("syl-tab-" + m), m === Number(month) ? active : idle);
      var btn = document.getElementById("syl-tab-" + m);
      if (btn) btn.setAttribute("aria-selected", String(m === Number(month)));
    }
    setText("syl-eyebrow", d.eyebrow);
    setText("syl-title", d.title);
    setText("syl-desc", d.desc);
    var list = document.getElementById("syl-list");
    if (list) list.innerHTML = (d.items || []).map(function (x) { return "<li>" + x + "</li>"; }).join("");
  }

  /* ---------- policy tabs ---------- */
  function showPolicy(key) {
    var d = null;
    for (var i = 0; i < POLICIES.length; i++) if (POLICIES[i].key === key) d = POLICIES[i];
    if (!d) return;
    var active = "rounded-md bg-light-primary text-light-on-primary px-gutter-md py-2 font-label text-label-lg";
    var idle = "rounded-md bg-transparent text-light-on-surface-variant px-gutter-md py-2 font-label text-label-lg hover:text-light-on-surface";
    ["privacy", "terms", "refund"].forEach(function (k) {
      setClass(document.getElementById("p-btn-" + k), k === key ? active : idle);
    });
    setText("p-tag", d.tag);
    setText("p-title", d.title);
    var content = document.getElementById("p-content");
    if (content) content.innerHTML = d.html;
  }

  /* ---------- course catalog filter ---------- */
  function filterCourses(cat) {
    document.querySelectorAll("[data-cat]").forEach(function (card) {
      card.hidden = cat !== "all" && card.getAttribute("data-cat") !== cat;
    });
    var active = "rounded-sm bg-light-primary text-light-on-primary px-gutter-md py-2 font-label text-label-sm";
    var idle = "rounded-sm bg-transparent text-light-on-surface-variant px-gutter-md py-2 font-label text-label-sm";
    ["all", "diploma", "b2b"].forEach(function (id) {
      setClass(document.getElementById("cat-" + id), id === cat ? active : idle);
    });
  }

  /* ---------- blog filter ---------- */
  function filterBlog(cat) {
    document.querySelectorAll(".blog-card").forEach(function (card) {
      card.hidden = cat !== "all" && card.getAttribute("data-cat") !== cat;
    });
    var active = "rounded-md bg-light-primary text-light-on-primary px-gutter-md py-2 font-label text-label-lg";
    var idle = "rounded-md bg-light-surface-container-low text-light-on-surface-variant px-gutter-md py-2 font-label text-label-lg hover:text-light-on-surface";
    ["all", "seo", "ads", "freelance"].forEach(function (k) {
      setClass(document.getElementById("blog-tab-" + k), k === cat ? active : idle);
    });
  }

  /* ---------- course detail in-page switcher ---------- */
  function swapCourse(key) {
    var d = null;
    for (var i = 0; i < COURSES.length; i++) if (COURSES[i].key === key) d = COURSES[i];
    if (!d) return;
    var keys = ["smm", "wp", "seo", "video", "freelance", "diploma", "b2b"];
    var active = "rounded-md bg-light-primary text-light-on-primary px-3 py-1.5 font-label text-label-sm";
    var idle = "rounded-md bg-light-surface-container-lowest text-light-on-surface-variant px-3 py-1.5 font-label text-label-sm";
    keys.forEach(function (k) {
      setClass(document.getElementById("c-btn-" + k), k === key ? active : idle);
    });
    setText("c-title", d.title);
    setText("c-desc", d.desc);
    setText("c-lessons", d.lessons);
    setText("c-fee", d.fee);
    (d.modules || []).slice(0, 3).forEach(function (mod, i) {
      setText("m" + (i + 1) + "-title", mod.t);
      setText("m" + (i + 1) + "-desc", mod.d);
    });
    if (window.history && window.history.replaceState) {
      window.history.replaceState(null, "", "/courses/" + (d.slug || ""));
    }
  }

  /* ---------- blog article in-page switcher ---------- */
  function swapArticle(key) {
    var d = null;
    for (var i = 0; i < ARTICLES.length; i++) if (ARTICLES[i].key === key) d = ARTICLES[i];
    if (!d) return;
    var active = "rounded-md bg-light-primary text-light-on-primary px-gutter-md py-2 font-label text-label-sm";
    var idle = "rounded-md bg-light-surface-container-lowest text-light-on-surface-variant px-gutter-md py-2 font-label text-label-sm hover:text-light-on-surface";
    ["aeo", "meta", "skills"].forEach(function (k) {
      setClass(document.getElementById("art-btn-" + k), k === key ? active : idle);
    });
    setText("art-meta", d.meta);
    setText("art-title", d.title);
    setText("art-lead", d.lead);
    var content = document.getElementById("art-content");
    if (content) content.innerHTML = d.bodyHtml;
    var bullets = document.getElementById("art-bullets");
    if (bullets) bullets.innerHTML = d.bulletsHtml;
    if (window.history && window.history.replaceState) {
      window.history.replaceState(null, "", "/blog/" + (d.slug || ""));
    }
  }

  /* ---------- certificate verification ---------- */
  function runVerify(rawId) {
    var id = String(rawId || "").trim().toUpperCase();
    if (!id) return Promise.resolve();
    var resId = document.getElementById("res-id");
    var resDesc = document.getElementById("res-desc");
    var certResult = document.getElementById("cert-result");
    return fetch("/api/verify?id=" + encodeURIComponent(id))
      .then(function (res) { return res.json(); })
      .then(function (data) {
        var found = !!data.found;
        var desc = data.desc || "";
        var status = data.status || "active";
        if (resId) {
          resId.textContent = id + " — " + (found ? (status === "revoked" ? "RECORD REVOKED" : "VERIFIED ACTIVE") : "NOT FOUND IN REGISTRY");
          resId.className = found && status !== "revoked"
            ? "font-mono text-mono-md text-success"
            : "font-mono text-mono-md text-light-secondary";
        }
        if (resDesc) {
          resDesc.textContent = desc || "No matching certificate record. Double-check the ID or contact info@webdosolutions.pk.";
        }
        if (certResult) certResult.hidden = false;
      })
      .catch(function () {
        if (resDesc) resDesc.textContent = "Verification service unreachable. WhatsApp +92 305 5245594 to confirm.";
        if (certResult) certResult.hidden = false;
      });
  }

  /* ---------- drawer ---------- */
  var drawer = document.getElementById("admission-drawer");
  var drawerTitle = document.getElementById("drawer-title");
  var drawerSuccess = document.getElementById("drawer-success");
  var DRAWER_TITLES = { orientation: "Reserve Free Orientation Seat", diploma: "Reserve Diploma Seat (50% Off)", b2b: "Apply for B2B Marketing Cohort" };

  function openDrawer(mode) {
    if (!drawer) return;
    if (drawerTitle) drawerTitle.textContent = DRAWER_TITLES[mode] || DRAWER_TITLES.orientation;
    if (drawerSuccess) drawerSuccess.hidden = true;
    drawer.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeDrawer() {
    if (!drawer) return;
    drawer.hidden = true;
    document.body.style.overflow = "";
  }

  function modeFromSelectText(text) {
    var t = String(text || "").toLowerCase();
    if (t.indexOf("orientation") !== -1) return "campus";
    if (t.indexOf("lahore") !== -1 || t.indexOf("campus") !== -1 || t.indexOf("physical") !== -1) return "physical";
    return "online";
  }

  /* ---------- public form submission ---------- */
  function submitForm(form) {
    var type = form.getAttribute("data-form");
    var btn = form.querySelector('button[type="submit"]');
    var original = btn ? btn.textContent : "";
    if (btn) {
      btn.disabled = true;
      btn.textContent = "Sending…";
    }
    var fd = new FormData(form);
    var textVal = function (k) { return String(fd.get(k) || "").trim(); };
    var select = form.querySelector("select");
    var mode = select ? modeFromSelectText(select.selectedOptions[0] ? select.selectedOptions[0].textContent : "") : null;

    var job;
    if (type === "verify") {
      var input = form.querySelector("input");
      job = runVerify(textVal("cert") || textVal("cert_id") || (input ? input.value : ""));
    } else {
      var textInput = form.querySelector('input[type="text"]');
      var telInput = form.querySelector('input[type="tel"]');
      var area = form.querySelector("textarea");
      job = fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: textVal("name") || (textInput ? textInput.value.trim() : ""),
          phone: textVal("phone") || (telInput ? telInput.value.trim() : ""),
          type: type,
          mode: mode,
          message: area ? area.value : null
        })
      }).then(function (res) {
        if (!res.ok) throw new Error("failed");
        return res.json();
      });
    }

    return job
      .then(function () {
        var resultId = type === "inquiry" ? "inq-result" : type === "orientation" ? "pass-success" : null;
        var result = resultId ? document.getElementById(resultId) : null;
        if (result) result.hidden = false;
        form.reset();
      })
      .catch(function () {
        alert("Something went wrong. Please WhatsApp us at +92 305 5245594.");
      })
      .then(function () {
        if (btn) {
          btn.disabled = false;
          btn.textContent = original;
        }
      });
  }

  /* ---------- global listeners ---------- */
  document.addEventListener("click", function (e) {
    var el = e.target instanceof Element ? e.target.closest("[data-month], [data-policy], [data-track], [data-filter], [data-blogfilter], [data-select-course], [data-select-article], [data-fill-cert], [data-copy], [data-seat], [data-drawer-close], [data-menu]") : null;
    if (!el) return;

    if (el.hasAttribute("data-seat")) {
      e.preventDefault();
      openDrawer(el.getAttribute("data-seat"));
      return;
    }
    if (el.hasAttribute("data-drawer-close")) {
      e.preventDefault();
      closeDrawer();
      return;
    }
    if (el.hasAttribute("data-menu")) {
      e.preventDefault();
      var panel = document.getElementById("mobile-nav");
      if (panel) panel.hidden = !panel.hidden;
      var icon = el.querySelector(".material-symbols-outlined");
      if (icon) icon.textContent = panel && panel.hidden ? "menu" : "close";
      return;
    }
    var month = el.getAttribute("data-month");
    if (month) return showMonth(month);
    var policy = el.getAttribute("data-policy");
    if (policy) return showPolicy(policy);
    var track = el.getAttribute("data-track");
    if (track) return switchTrack(track);
    var filter = el.getAttribute("data-filter");
    if (filter) return filterCourses(filter);
    var blogfilter = el.getAttribute("data-blogfilter");
    if (blogfilter) return filterBlog(blogfilter);
    var course = el.getAttribute("data-select-course");
    if (course) return swapCourse(course);
    var article = el.getAttribute("data-select-article");
    if (article) return swapArticle(article);
    var fillCert = el.getAttribute("data-fill-cert");
    if (fillCert) {
      var input = document.getElementById("cert-input");
      if (input) input.value = fillCert;
      return runVerify(fillCert);
    }
    var copy = el.getAttribute("data-copy");
    if (copy) {
      if (navigator.clipboard) navigator.clipboard.writeText(copy);
      var original = el.textContent;
      el.textContent = "Copied NTN!";
      setTimeout(function () { el.textContent = original || "Copy NTN"; }, 1800);
    }
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeDrawer();
  });

  document.addEventListener("submit", function (e) {
    var form = e.target instanceof Element ? e.target.closest("form[data-form]") : null;
    if (!form) return;
    e.preventDefault();
    submitForm(form);
  }, true);

  /* ---------- drawer form (plain form, no data-form) ---------- */
  var drawerForm = drawer ? drawer.querySelector("form") : null;
  if (drawerForm) {
    drawerForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var btn = drawerForm.querySelector('button[type="submit"]');
      var original = btn ? btn.textContent : "";
      if (btn) {
        btn.disabled = true;
        btn.textContent = "Sending…";
      }
      var fd = new FormData(drawerForm);
      var select = drawerForm.querySelector("select");
      fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: String(fd.get("name") || "").trim(),
          phone: String(fd.get("phone") || "").trim(),
          type: "orientation",
          mode: select ? modeFromSelectText(select.selectedOptions[0] ? select.selectedOptions[0].textContent : "") : "online"
        })
      })
        .then(function (res) {
          if (!res.ok) throw new Error("failed");
          if (drawerSuccess) drawerSuccess.hidden = false;
          drawerForm.reset();
        })
        .catch(function () {
          alert("Could not submit right now — WhatsApp us at +92 305 5245594.");
        })
        .then(function () {
          if (btn) {
            btn.disabled = false;
            btn.textContent = original;
          }
        });
    });
  }

  /* ---------- portal & admin auth cards ---------- */
  var authForm = document.querySelector("[data-auth-form]");
  if (authForm) {
    authForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var mode = authForm.getAttribute("data-auth-form");
      var errorBox = document.querySelector("[data-auth-error]");
      if (errorBox) errorBox.hidden = true;
      var fd = new FormData(authForm);
      var payload = mode === "register"
        ? { name: fd.get("name"), email: fd.get("email"), phone: fd.get("phone"), password: fd.get("password") }
        : { email: fd.get("email"), password: fd.get("password") };
      var target = mode === "admin-login" ? "/api/auth/login" : "/api/auth/" + mode;
      fetch(target, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      })
        .then(function (res) { return res.json(); })
        .then(function (data) {
          if (!data.ok) throw new Error(data.error || "Something went wrong.");
          if (mode === "admin-login" && (!data.user || data.user.role !== "admin")) {
            throw new Error("This account is not an admin.");
          }
          window.location.href = mode === "admin-login" ? "/admin" : "/portal";
        })
        .catch(function (err) {
          if (errorBox) {
            errorBox.hidden = false;
            errorBox.textContent = err && err.message ? err.message : "Something went wrong.";
          }
        });
    });
  }

  /* ---------- admin dashboard behaviors ---------- */
  var adminRoot = document.querySelector("[data-admin]");
  if (adminRoot) {
    adminRoot.addEventListener("click", function (e) {
      var tabBtn = e.target instanceof Element ? e.target.closest("[data-tab]") : null;
      if (tabBtn) {
        var tab = tabBtn.getAttribute("data-tab");
        adminRoot.querySelectorAll("[data-panel]").forEach(function (panel) {
          panel.hidden = panel.getAttribute("data-panel") !== tab;
        });
        adminRoot.querySelectorAll("[data-tab]").forEach(function (b) {
          var on = b === tabBtn;
          b.className = on
            ? "rounded-sm bg-dark-primary text-dark-on-primary px-gutter-md py-2 font-label text-label-lg"
            : "rounded-sm bg-transparent text-dark-on-surface-variant px-gutter-md py-2 font-label text-label-lg hover:text-dark-on-surface";
        });
      }
      var act = e.target instanceof Element ? e.target.closest("[data-action]") : null;
      if (act) {
        var action = act.getAttribute("data-action");
        var id = act.getAttribute("data-id");
        var method = act.getAttribute("data-method") || "PATCH";
        var body = act.getAttribute("data-body") ? JSON.parse(act.getAttribute("data-body")) : undefined;
        fetch("/api/admin/" + action + (id ? "/" + id : ""), {
          method: method,
          headers: { "Content-Type": "application/json" },
          body: body ? JSON.stringify(body) : undefined
        })
          .then(function (res) { return res.json(); })
          .then(function (data) {
            if (!data.ok) throw new Error(data.error || "Request failed");
            window.location.reload();
          })
          .catch(function (err) {
            alert(err && err.message ? err.message : "Request failed");
          });
      }
    });
    var certForm = adminRoot.querySelector("[data-cert-form]");
    if (certForm) {
      certForm.addEventListener("submit", function (e) {
        e.preventDefault();
        var fd = new FormData(certForm);
        fetch("/api/admin/certificates", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ studentName: fd.get("studentName"), courseTitle: fd.get("courseTitle") })
        })
          .then(function (res) { return res.json(); })
          .then(function (data) {
            if (!data.ok) throw new Error(data.error || "Failed");
            var out = document.querySelector("[data-cert-out]");
            if (out) {
              out.hidden = false;
              out.textContent = "Issued: " + data.certId + " — share it for public verification at /verify-certificate";
            }
            certForm.reset();
          })
          .catch(function (err) {
            alert(err && err.message ? err.message : "Failed");
          });
      });
    }
  }
})();
