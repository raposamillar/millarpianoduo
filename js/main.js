/* Millar Piano Duo – minimal vanilla JavaScript (loaded with defer).
   Progressive enhancement: the site is fully readable without this file. */
(function () {
  "use strict";

  document.documentElement.classList.add("js");

  /* ---------- Mobile navigation toggle ---------- */
  var nav = document.getElementById("site-nav");

  if (nav) {
    var toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "nav-toggle";
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-controls", "site-nav");

    var icon = document.createElement("span");
    icon.className = "nav-toggle__icon";
    icon.setAttribute("aria-hidden", "true");

    var label = document.createElement("span");
    label.textContent = "Menu";

    toggle.append(icon, label);
    nav.before(toggle);

    var setNavOpen = function (open) {
      toggle.setAttribute("aria-expanded", String(open));
      nav.classList.toggle("is-open", open);
    };

    toggle.addEventListener("click", function () {
      setNavOpen(toggle.getAttribute("aria-expanded") !== "true");
    });

    document.addEventListener("keydown", function (event) {
      var isOpen = toggle.getAttribute("aria-expanded") === "true";
      var toggleVisible = toggle.offsetParent !== null;
      if (event.key === "Escape" && isOpen && toggleVisible) {
        setNavOpen(false);
        toggle.focus();
      }
    });
  }

  /* ---------- Timeline disclosure panels ---------- */
  var nodes = document.querySelectorAll("[data-timeline] .tl-node");

  nodes.forEach(function (node) {
    var content = node.querySelector(".tl-head-content");
    var panel = node.querySelector(".tl-panel");
    if (!content || !panel || !panel.id) {
      return;
    }

    var button = document.createElement("button");
    button.type = "button";
    button.className = "tl-toggle";
    button.setAttribute("aria-expanded", "false");
    button.setAttribute("aria-controls", panel.id);
    button.append.apply(button, Array.from(content.childNodes));

    var chevron = document.createElement("span");
    chevron.className = "tl-chevron";
    chevron.setAttribute("aria-hidden", "true");
    button.append(chevron);

    content.replaceWith(button);
    panel.hidden = true;

    var setOpen = function (open) {
      button.setAttribute("aria-expanded", String(open));
      panel.hidden = !open;
    };

    button.addEventListener("click", function () {
      setOpen(button.getAttribute("aria-expanded") !== "true");
    });

    /* Escape closes the open panel and returns focus to its button */
    node.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && !panel.hidden) {
        event.stopPropagation();
        setOpen(false);
        button.focus();
      }
    });
  });
  /* ---------- Contact form: conditional groups and inline validation ----------
     Without JavaScript both groups stay visible and the browser validates.
     All message text lives in the page HTML; this code only shows or hides it. */
  var contactForm = document.querySelector("form[data-contact-form]");

  if (contactForm) {
    var audienceRadios = contactForm.querySelectorAll("input[name='audience']");
    var audienceGroups = contactForm.querySelectorAll("[data-audience-group]");
    var orgName = contactForm.querySelector("#org-name");
    var summary = contactForm.querySelector(".error-summary");

    contactForm.noValidate = true;

    var syncAudience = function () {
      var chosen = contactForm.querySelector("input[name='audience']:checked");
      var key = chosen ? chosen.getAttribute("data-audience") : "";
      audienceGroups.forEach(function (group) {
        var show = group.getAttribute("data-audience-group") === key;
        group.hidden = !show;
        group.disabled = !show;
      });
      if (orgName) {
        orgName.required = key === "organization";
        if (key !== "organization") {
          clearError(orgName.closest("[data-field]"));
        }
      }
    };

    var controlsOf = function (field) {
      return field.querySelectorAll("input, select, textarea");
    };

    /* The error text only joins the control's description while it is showing */
    var toggleDescribedBy = function (control, id, add) {
      var ids = (control.getAttribute("aria-describedby") || "").split(/\s+/).filter(function (value) {
        return value && value !== id;
      });
      if (add) {
        ids.push(id);
      }
      if (ids.length) {
        control.setAttribute("aria-describedby", ids.join(" "));
      } else {
        control.removeAttribute("aria-describedby");
      }
    };

    var showError = function (field) {
      var error = field.querySelector(".field-error");
      if (error) {
        error.hidden = false;
      }
      controlsOf(field).forEach(function (control) {
        control.setAttribute("aria-invalid", "true");
        if (error) {
          toggleDescribedBy(control, error.id, true);
        }
      });
      var item = summary && summary.querySelector("[data-summary-for='" + field.getAttribute("data-field") + "']");
      if (item) {
        item.hidden = false;
      }
    };

    function clearError(field) {
      if (!field) {
        return;
      }
      var error = field.querySelector(".field-error");
      if (error) {
        error.hidden = true;
      }
      controlsOf(field).forEach(function (control) {
        control.removeAttribute("aria-invalid");
        if (error) {
          toggleDescribedBy(control, error.id, false);
        }
      });
      var item = summary && summary.querySelector("[data-summary-for='" + field.getAttribute("data-field") + "']");
      if (item) {
        item.hidden = true;
      }
      if (summary && !summary.querySelector("li:not([hidden])")) {
        summary.hidden = true;
      }
    }

    var fieldIsValid = function (field) {
      return Array.prototype.every.call(controlsOf(field), function (control) {
        return control.disabled || control.checkValidity();
      });
    };

    audienceRadios.forEach(function (radio) {
      radio.addEventListener("change", syncAudience);
    });

    contactForm.querySelectorAll("[data-field]").forEach(function (field) {
      var revalidate = function () {
        if (!field.querySelector(".field-error").hidden && fieldIsValid(field)) {
          clearError(field);
        }
      };
      field.addEventListener("input", revalidate);
      field.addEventListener("change", revalidate);
    });

    contactForm.addEventListener("submit", function (event) {
      var firstInvalid = null;
      contactForm.querySelectorAll("[data-field]").forEach(function (field) {
        if (field.closest("fieldset[disabled]") || fieldIsValid(field)) {
          clearError(field);
        } else {
          showError(field);
          firstInvalid = firstInvalid || field;
        }
      });
      if (firstInvalid) {
        event.preventDefault();
        summary.hidden = false;
        summary.focus();
      }
    });

    syncAudience();
  }

  /* ---------- Photo lightbox (native <dialog>) ----------
     Without JavaScript each "View larger" link simply opens the image file. */
  var openers = document.querySelectorAll("a[data-lightbox]");

  if (openers.length && typeof HTMLDialogElement === "function") {
    var isFrench = (document.documentElement.lang || "").toLowerCase().indexOf("fr") === 0;
    var dialog = document.createElement("dialog");
    dialog.className = "lightbox";

    var lbFigure = document.createElement("figure");
    var lbImage = document.createElement("img");
    var lbCaption = document.createElement("figcaption");
    lbFigure.append(lbImage, lbCaption);

    var lbClose = document.createElement("button");
    lbClose.type = "button";
    lbClose.className = "button lightbox__close";
    lbClose.textContent = isFrench ? "Fermer" : "Close";

    dialog.append(lbFigure, lbClose);
    document.body.append(dialog);

    var lastOpener = null;

    openers.forEach(function (link) {
      link.addEventListener("click", function (event) {
        event.preventDefault();
        var figure = link.closest("figure");
        var thumb = figure ? figure.querySelector("img") : null;
        var caption = figure ? figure.querySelector("figcaption") : null;

        lastOpener = link;
        lbImage.src = link.getAttribute("href");
        lbImage.alt = thumb ? thumb.alt : "";
        lbCaption.textContent = caption ? caption.textContent : "";
        lbCaption.hidden = !caption;
        dialog.setAttribute("aria-label", link.textContent.trim());
        dialog.showModal();
        lbClose.focus();
      });
    });

    var restoreFocus = function () {
      lbImage.removeAttribute("src");
      if (lastOpener) {
        lastOpener.focus();
      }
    };

    var closeLightbox = function () {
      dialog.close();
      restoreFocus();
    };

    lbClose.addEventListener("click", closeLightbox);

    dialog.addEventListener("click", function (event) {
      if (event.target === dialog) {
        closeLightbox();
      }
    });

    /* Escape (handled natively by <dialog>) also returns focus to the link */
    dialog.addEventListener("close", restoreFocus);
  }

})();
