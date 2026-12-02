/* Millar Piano Duo: minimal vanilla JavaScript, written as an ES module (ES2026 syntax).
   Module scripts are deferred and run in strict mode with their own scope.
   Progressive enhancement: the site is fully readable without this file. */

document.documentElement.classList.add("js");

/* ---------- Theme: light, dark, or system ----------
   "system" means no data-theme attribute, so the CSS follows the operating
   system through prefers-color-scheme. The saved choice is applied first,
   before any other setup, to keep a flash of the wrong theme as short as a
   deferred script allows. */
const THEME_KEY = "millar-piano-duo-theme";

const readTheme = () => {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    return saved === "light" || saved === "dark" ? saved : "system";
  } catch {
    return "system"; /* storage blocked: the choice just lasts for this page */
  }
};

const applyTheme = (theme) => {
  if (theme === "system") {
    document.documentElement.removeAttribute("data-theme");
  } else {
    document.documentElement.dataset.theme = theme;
  }
};

const saveTheme = (theme) => {
  try {
    if (theme === "system") localStorage.removeItem(THEME_KEY);
    else localStorage.setItem(THEME_KEY, theme);
  } catch {
    /* ignore: the theme still changes on this page */
  }
};

applyTheme(readTheme());

const initThemeSwitch = () => {
  const group = document.querySelector("[data-theme-switch]");
  if (!group) return;

  const buttons = [...group.querySelectorAll("[data-theme-choice]")];

  const showSelected = (theme) => {
    for (const button of buttons) {
      button.setAttribute(
        "aria-pressed",
        String(button.dataset.themeChoice === theme),
      );
    }
  };

  for (const button of buttons) {
    button.addEventListener("click", () => {
      const theme = button.dataset.themeChoice;
      applyTheme(theme);
      saveTheme(theme);
      showSelected(theme);
    });
  }

  /* Keep other open tabs in step with a change made in this one */
  window.addEventListener("storage", (event) => {
    if (event.key !== THEME_KEY) return;
    const theme = readTheme();
    applyTheme(theme);
    showSelected(theme);
  });

  showSelected(readTheme());
  group.hidden = false;
};

/* ---------- Mobile navigation toggle ---------- */
const initNavigation = () => {
  const nav = document.getElementById("site-nav");
  if (!nav) return;

  const toggle = document.createElement("button");
  toggle.type = "button";
  toggle.className = "nav-toggle";
  toggle.setAttribute("aria-expanded", "false");
  toggle.setAttribute("aria-controls", "site-nav");

  const icon = document.createElement("span");
  icon.className = "nav-toggle__icon";
  icon.setAttribute("aria-hidden", "true");

  const label = document.createElement("span");
  label.textContent = "Menu";

  toggle.append(icon, label);
  nav.before(toggle);

  const isOpen = () => toggle.getAttribute("aria-expanded") === "true";

  const setNavOpen = (open) => {
    toggle.setAttribute("aria-expanded", String(open));
    nav.classList.toggle("is-open", open);
  };

  toggle.addEventListener("click", () => setNavOpen(!isOpen()));

  document.addEventListener("keydown", (event) => {
    const toggleVisible = toggle.offsetParent !== null;
    if (event.key === "Escape" && isOpen() && toggleVisible) {
      setNavOpen(false);
      toggle.focus();
    }
  });
};

/* ---------- Timeline disclosure panels ---------- */
const initTimeline = () => {
  for (const node of document.querySelectorAll("[data-timeline] .tl-node")) {
    const content = node.querySelector(".tl-head-content");
    const panel = node.querySelector(".tl-panel");
    if (!content || !panel?.id) continue;

    const button = document.createElement("button");
    button.type = "button";
    button.className = "tl-toggle";
    button.setAttribute("aria-expanded", "false");
    button.setAttribute("aria-controls", panel.id);
    button.append(...content.childNodes);

    const chevron = document.createElement("span");
    chevron.className = "tl-chevron";
    chevron.setAttribute("aria-hidden", "true");
    button.append(chevron);

    content.replaceWith(button);
    panel.hidden = true;

    const setOpen = (open) => {
      button.setAttribute("aria-expanded", String(open));
      panel.hidden = !open;
    };

    button.addEventListener("click", () => {
      setOpen(button.getAttribute("aria-expanded") !== "true");
    });

    /* Escape closes the open panel and returns focus to its button */
    node.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !panel.hidden) {
        event.stopPropagation();
        setOpen(false);
        button.focus();
      }
    });
  }
};

/* ---------- Contact form: conditional groups and inline validation ----------
   Without JavaScript both groups stay visible and the browser validates.
   All message text lives in the page HTML; this code only shows or hides it. */
const initContactForm = () => {
  const form = document.querySelector("form[data-contact-form]");
  if (!form) return;

  const audienceRadios = form.querySelectorAll("input[name='audience']");
  const audienceGroups = form.querySelectorAll("[data-audience-group]");
  const orgName = form.querySelector("#org-name");
  const summary = form.querySelector(".error-summary");

  form.noValidate = true;

  const controlsOf = (field) => field.querySelectorAll("input, select, textarea");

  const summaryItemFor = (field) =>
    summary?.querySelector(`[data-summary-for='${field.dataset.field}']`);

  /* The error text only joins the control's description while it is showing */
  const toggleDescribedBy = (control, id, add) => {
    const ids = (control.getAttribute("aria-describedby") ?? "")
      .split(/\s+/)
      .filter((value) => value && value !== id);
    if (add) ids.push(id);

    if (ids.length) {
      control.setAttribute("aria-describedby", ids.join(" "));
    } else {
      control.removeAttribute("aria-describedby");
    }
  };

  const showError = (field) => {
    const error = field.querySelector(".field-error");
    if (error) error.hidden = false;

    for (const control of controlsOf(field)) {
      control.setAttribute("aria-invalid", "true");
      if (error) toggleDescribedBy(control, error.id, true);
    }

    const item = summaryItemFor(field);
    if (item) item.hidden = false;
  };

  const clearError = (field) => {
    if (!field) return;

    const error = field.querySelector(".field-error");
    if (error) error.hidden = true;

    for (const control of controlsOf(field)) {
      control.removeAttribute("aria-invalid");
      if (error) toggleDescribedBy(control, error.id, false);
    }

    const item = summaryItemFor(field);
    if (item) item.hidden = true;

    if (summary && !summary.querySelector("li:not([hidden])")) {
      summary.hidden = true;
    }
  };

  const fieldIsValid = (field) =>
    [...controlsOf(field)].every((control) => control.disabled || control.checkValidity());

  const syncAudience = () => {
    const chosen = form.querySelector("input[name='audience']:checked");
    const key = chosen?.dataset.audience ?? "";

    for (const group of audienceGroups) {
      const show = group.dataset.audienceGroup === key;
      group.hidden = !show;
      group.disabled = !show;
    }

    if (orgName) {
      orgName.required = key === "organization";
      if (key !== "organization") clearError(orgName.closest("[data-field]"));
    }
  };

  for (const radio of audienceRadios) {
    radio.addEventListener("change", syncAudience);
  }

  for (const field of form.querySelectorAll("[data-field]")) {
    const revalidate = () => {
      if (!field.querySelector(".field-error")?.hidden && fieldIsValid(field)) {
        clearError(field);
      }
    };
    field.addEventListener("input", revalidate);
    field.addEventListener("change", revalidate);
  }

  form.addEventListener("submit", (event) => {
    let firstInvalid = null;

    for (const field of form.querySelectorAll("[data-field]")) {
      if (field.closest("fieldset[disabled]") || fieldIsValid(field)) {
        clearError(field);
      } else {
        showError(field);
        firstInvalid ??= field;
      }
    }

    if (firstInvalid) {
      event.preventDefault();
      summary.hidden = false;
      summary.focus();
    }
  });

  syncAudience();
};

/* ---------- Photo lightbox (native <dialog>) ----------
   Without JavaScript each "View larger" link simply opens the image file. */
const initLightbox = () => {
  const openers = document.querySelectorAll("a[data-lightbox]");
  if (!openers.length || typeof HTMLDialogElement !== "function") return;

  const isFrench = document.documentElement.lang.toLowerCase().startsWith("fr");

  const dialog = document.createElement("dialog");
  dialog.className = "lightbox";

  const figure = document.createElement("figure");
  const image = document.createElement("img");
  const caption = document.createElement("figcaption");
  figure.append(image, caption);

  const closeButton = document.createElement("button");
  closeButton.type = "button";
  closeButton.className = "button lightbox__close";
  closeButton.textContent = isFrench ? "Fermer" : "Close";

  dialog.append(figure, closeButton);
  document.body.append(dialog);

  let lastOpener = null;

  for (const link of openers) {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      const sourceFigure = link.closest("figure");
      const thumb = sourceFigure?.querySelector("img");
      const sourceCaption = sourceFigure?.querySelector("figcaption");

      lastOpener = link;
      image.src = link.getAttribute("href");
      image.alt = thumb?.alt ?? "";
      caption.textContent = sourceCaption?.textContent ?? "";
      caption.hidden = !sourceCaption;
      dialog.setAttribute("aria-label", link.textContent.trim());
      dialog.showModal();
      closeButton.focus();
    });
  }

  const restoreFocus = () => {
    image.removeAttribute("src");
    lastOpener?.focus();
  };

  const closeLightbox = () => {
    dialog.close();
    restoreFocus();
  };

  closeButton.addEventListener("click", closeLightbox);

  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) closeLightbox();
  });

  /* Escape (handled natively by <dialog>) also returns focus to the link */
  dialog.addEventListener("close", restoreFocus);
};

initThemeSwitch();
initNavigation();
initTimeline();
initContactForm();
initLightbox();
