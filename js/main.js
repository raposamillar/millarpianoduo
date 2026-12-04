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

/* Compact disclosure: one toggle shows the current theme; the panel lists
   System / Light / Dark. Escape and outside click close it; the selected
   option uses aria-checked (not colour alone). Hidden without JS. */
const initThemeSwitch = () => {
  const root = document.querySelector("[data-theme-switch]");
  if (!root) return;

  const toggle = root.querySelector("[data-theme-toggle]");
  const labelEl = root.querySelector("[data-theme-label]");
  const iconEl = root.querySelector("[data-theme-icon]");
  if (!toggle) return;

  const french = document.documentElement.lang.startsWith("fr");
  const order = ["system", "light", "dark"];
  const names = french
    ? { system: "Système", light: "Clair", dark: "Sombre" }
    : { system: "System", light: "Light", dark: "Dark" };
  const menuLabel = french ? "Thème d’affichage" : "Color theme";
  const toggleLabel = (theme) =>
    french ? `Thème : ${names[theme]}` : `Theme: ${names[theme]}`;

  const icons = {
    light:
      '<circle class="theme-icon__sun-core" cx="12" cy="12" r="4"/><path class="theme-icon__sun-rays" d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/>',
    dark: '<path class="theme-icon__moon" d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>',
    system:
      '<rect class="theme-icon__display" x="2" y="3" width="20" height="14" rx="2"/><path class="theme-icon__display-stand" d="M8 21h8M12 17v4"/>',
  };

  const menuId = "theme-menu";
  const menu = document.createElement("ul");
  menu.id = menuId;
  menu.className = "site-disclosure__menu";
  menu.setAttribute("role", "menu");
  menu.setAttribute("aria-label", menuLabel);
  menu.hidden = true;

  const optionButtons = order.map((theme) => {
    const item = document.createElement("li");
    item.setAttribute("role", "none");

    const option = document.createElement("button");
    option.type = "button";
    option.className = "site-disclosure__option";
    option.setAttribute("role", "menuitemradio");
    option.setAttribute("aria-checked", "false");
    option.dataset.themeChoice = theme;
    option.innerHTML = `<svg class="site-toggle__icon site-toggle__icon--${theme}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${icons[theme]}</svg><span>${names[theme]}</span>`;

    item.append(option);
    menu.append(item);
    return option;
  });

  root.append(menu);
  toggle.setAttribute("aria-controls", menuId);
  toggle.setAttribute("aria-haspopup", "menu");
  toggle.setAttribute("aria-expanded", "false");

  const isOpen = () => toggle.getAttribute("aria-expanded") === "true";

  const setOpen = (open) => {
    toggle.setAttribute("aria-expanded", String(open));
    menu.hidden = !open;
    root.classList.toggle("is-open", open);
  };

  const showTheme = (theme) => {
    if (labelEl) labelEl.textContent = names[theme];
    if (iconEl) {
      iconEl.classList.remove(
        "site-toggle__icon--system",
        "site-toggle__icon--light",
        "site-toggle__icon--dark",
      );
      iconEl.classList.add(`site-toggle__icon--${theme}`);
      iconEl.innerHTML = icons[theme];
    }
    toggle.setAttribute("aria-label", toggleLabel(theme));
    for (const option of optionButtons) {
      const selected = option.dataset.themeChoice === theme;
      option.setAttribute("aria-checked", String(selected));
      option.classList.toggle("is-selected", selected);
    }
  };

  const chooseTheme = (theme) => {
    applyTheme(theme);
    saveTheme(theme);
    showTheme(theme);
    setOpen(false);
    toggle.focus();
  };

  toggle.addEventListener("click", () => {
    const open = !isOpen();
    setOpen(open);
    if (open) {
      const selected =
        optionButtons.find((option) => option.getAttribute("aria-checked") === "true") ??
        optionButtons[0];
      selected.focus();
    }
  });

  for (const option of optionButtons) {
    option.addEventListener("click", () => chooseTheme(option.dataset.themeChoice));
  }

  menu.addEventListener("keydown", (event) => {
    const currentIndex = optionButtons.indexOf(document.activeElement);
    if (event.key === "ArrowDown" || event.key === "ArrowRight") {
      event.preventDefault();
      const next = optionButtons[(Math.max(currentIndex, 0) + 1) % optionButtons.length];
      next.focus();
    } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
      event.preventDefault();
      const prev =
        optionButtons[
          (currentIndex <= 0 ? optionButtons.length : currentIndex) - 1
        ];
      prev.focus();
    } else if (event.key === "Home") {
      event.preventDefault();
      optionButtons[0].focus();
    } else if (event.key === "End") {
      event.preventDefault();
      optionButtons.at(-1).focus();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && isOpen()) {
      event.stopPropagation();
      setOpen(false);
      toggle.focus();
    }
  });

  document.addEventListener("click", (event) => {
    if (isOpen() && !root.contains(event.target)) setOpen(false);
  });

  window.addEventListener("storage", (event) => {
    if (event.key !== THEME_KEY) return;
    const theme = readTheme();
    applyTheme(theme);
    showTheme(theme);
  });

  showTheme(readTheme());
  root.hidden = false;
};

/* Compact language disclosure: toggle shows the current language; the panel
   lists English and Français as real links. Without JS the original other-
   language link remains available. */
const initLangSwitch = () => {
  const root = document.querySelector("[data-lang-switch]");
  const otherLink = root?.querySelector("[data-lang-other]");
  if (!root || !otherLink) return;

  const onFrenchPage = document.documentElement.lang.startsWith("fr");
  const currentPath = `${location.pathname}${location.search}${location.hash}`;
  const otherHref = otherLink.getAttribute("href");

  const languages = [
    {
      id: "en",
      name: "English",
      flag: "🇨🇦",
      href: onFrenchPage ? otherHref : currentPath,
      lang: "en",
      hreflang: "en",
      current: !onFrenchPage,
    },
    {
      id: "fr",
      name: "Français",
      flag: "🇫🇷",
      href: onFrenchPage ? currentPath : otherHref,
      lang: "fr-CA",
      hreflang: "fr-CA",
      current: onFrenchPage,
    },
  ];

  const current = languages.find((entry) => entry.current) ?? languages[0];
  const menuLabel = onFrenchPage ? "Langue" : "Language";
  const toggleLabel = onFrenchPage
    ? `Langue : ${current.name}`
    : `Language: ${current.name}`;

  const toggle = document.createElement("button");
  toggle.type = "button";
  toggle.className = "site-toggle site-toggle--lang";
  toggle.setAttribute("aria-expanded", "false");
  toggle.setAttribute("aria-haspopup", "menu");
  toggle.setAttribute("aria-controls", "lang-menu");
  toggle.setAttribute("aria-label", toggleLabel);
  toggle.innerHTML = `<span class="site-toggle__flag" aria-hidden="true">${current.flag}</span><span class="site-toggle__text" lang="${current.lang}">${current.name}</span>`;

  const menu = document.createElement("ul");
  menu.id = "lang-menu";
  menu.className = "site-disclosure__menu";
  menu.setAttribute("role", "menu");
  menu.setAttribute("aria-label", menuLabel);
  menu.hidden = true;

  const options = languages.map((entry) => {
    const item = document.createElement("li");
    item.setAttribute("role", "none");

    const option = document.createElement("a");
    option.className = "site-disclosure__option";
    option.href = entry.href;
    option.lang = entry.lang;
    option.hreflang = entry.hreflang;
    option.setAttribute("role", "menuitem");
    option.innerHTML = `<span class="site-toggle__flag" aria-hidden="true">${entry.flag}</span><span lang="${entry.lang}">${entry.name}</span>`;
    if (entry.current) {
      option.classList.add("is-selected");
      option.setAttribute("aria-current", "page");
    }

    item.append(option);
    menu.append(item);
    return option;
  });

  otherLink.hidden = true;
  root.append(toggle, menu);

  const isOpen = () => toggle.getAttribute("aria-expanded") === "true";

  const setOpen = (open) => {
    toggle.setAttribute("aria-expanded", String(open));
    menu.hidden = !open;
    root.classList.toggle("is-open", open);
  };

  toggle.addEventListener("click", () => {
    const open = !isOpen();
    setOpen(open);
    if (open) {
      const selected =
        options.find((option) => option.getAttribute("aria-current") === "page") ??
        options[0];
      selected.focus();
    }
  });

  menu.addEventListener("keydown", (event) => {
    const currentIndex = options.indexOf(document.activeElement);
    if (event.key === "ArrowDown" || event.key === "ArrowRight") {
      event.preventDefault();
      options[(Math.max(currentIndex, 0) + 1) % options.length].focus();
    } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
      event.preventDefault();
      options[(currentIndex <= 0 ? options.length : currentIndex) - 1].focus();
    } else if (event.key === "Home") {
      event.preventDefault();
      options[0].focus();
    } else if (event.key === "End") {
      event.preventDefault();
      options.at(-1).focus();
    } else if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      setOpen(false);
      toggle.focus();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && isOpen()) {
      event.stopPropagation();
      setOpen(false);
      toggle.focus();
    }
  });

  document.addEventListener("click", (event) => {
    if (isOpen() && !root.contains(event.target)) setOpen(false);
  });
};

/* ---------- Mobile navigation toggle ---------- */
const initNavigation = () => {
  const nav = document.getElementById("site-nav");
  if (!nav) return;

  const french = document.documentElement.lang.startsWith("fr");
  const labelClosed = "Menu";
  const labelOpen = french ? "Fermer le menu" : "Close menu";

  const toggle = document.createElement("button");
  toggle.type = "button";
  toggle.className = "nav-toggle";
  toggle.setAttribute("aria-expanded", "false");
  toggle.setAttribute("aria-controls", "site-nav");
  toggle.setAttribute("aria-label", labelClosed);

  const icon = document.createElement("span");
  icon.className = "nav-toggle__icon";
  icon.setAttribute("aria-hidden", "true");

  toggle.append(icon);
  nav.before(toggle);

  const isOpen = () => toggle.getAttribute("aria-expanded") === "true";

  const setNavOpen = (open) => {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? labelOpen : labelClosed);
    nav.classList.toggle("is-open", open);
    document.documentElement.classList.toggle("nav-open", open);
  };

  toggle.addEventListener("click", () => setNavOpen(!isOpen()));

  document.addEventListener("keydown", (event) => {
    const toggleVisible = toggle.offsetParent !== null;
    if (event.key === "Escape" && isOpen() && toggleVisible) {
      setNavOpen(false);
      toggle.focus();
    }
  });

  const desktopNav = window.matchMedia("(min-width: 64rem)");
  const syncDesktopNav = () => {
    if (desktopNav.matches && isOpen()) setNavOpen(false);
  };
  if (typeof desktopNav.addEventListener === "function") {
    desktopNav.addEventListener("change", syncDesktopNav);
  } else if (typeof desktopNav.addListener === "function") {
    desktopNav.addListener(syncDesktopNav);
  }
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

/* ---------- Back to top (mobile) ---------- */
const initBackToTop = () => {
  const french = document.documentElement.lang.startsWith("fr");
  const label = french ? "Retour en haut" : "Back to top";

  if (!document.getElementById("top")) {
    document.documentElement.id = "top";
  }

  const control = document.createElement("a");
  control.href = "#top";
  control.className = "back-to-top";
  control.setAttribute("aria-label", label);
  control.innerHTML =
    '<svg class="back-to-top__icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 14.5 12 8.5l6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  document.body.append(control);

  const mobileQuery = window.matchMedia("(max-width: 63.99rem)");
  const showAfter = 420;

  const syncVisibility = () => {
    const show =
      mobileQuery.matches &&
      window.scrollY > showAfter &&
      !document.documentElement.classList.contains("nav-open");
    control.classList.toggle("is-visible", show);
  };

  control.addEventListener("click", (event) => {
    event.preventDefault();
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    window.scrollTo({
      top: 0,
      behavior: reduceMotion ? "auto" : "smooth",
    });
    /* Move focus to main (skip-link target) so keyboard users aren't left on
       a control that has scrolled away; main suppresses the focus ring. */
    const focusTarget = document.getElementById("main");
    if (focusTarget && typeof focusTarget.focus === "function") {
      focusTarget.focus({ preventScroll: true });
    }
  });

  window.addEventListener("scroll", syncVisibility, { passive: true });
  if (typeof mobileQuery.addEventListener === "function") {
    mobileQuery.addEventListener("change", syncVisibility);
  } else if (typeof mobileQuery.addListener === "function") {
    mobileQuery.addListener(syncVisibility);
  }

  /* Re-check when the mobile menu opens/closes */
  const navObserver = new MutationObserver(syncVisibility);
  navObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["class"],
  });

  syncVisibility();
};

initThemeSwitch();
initLangSwitch();
initNavigation();
initTimeline();
initContactForm();
initLightbox();
initBackToTop();
