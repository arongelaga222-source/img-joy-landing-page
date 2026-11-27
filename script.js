// Production Site Configuration (update before launch)
const SITE_CONFIG = {
  advisorEmail: "joy.advisor@example.com",
  // Optional: paste a Formspree or Web3Forms endpoint to submit forms via POST.
  // When empty, submissions open a pre-filled mailto: draft so no lead is lost.
  formEndpoint: ""
};

// 1. Conditional popover polyfill for older browsers
if (!Object.hasOwn(HTMLElement.prototype, "popover")) {
  import("https://unpkg.com/@oddbird/popover-polyfill@latest/dist/popover.min.js");
}

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

// 2. Adaptive Responsive Site Navigation (no hard-coded breakpoint)
const header = document.getElementById("site-header");
const inner = document.getElementById("header-inner");
const menu = document.getElementById("site-menu");

let lastCollapsedWidth = 0;

function syncNavLayout() {
  if (!header || !inner || !menu) return;

  const wasWide = header.classList.contains("is-wide");
  const currentWidth = header.clientWidth;

  if (!wasWide && currentWidth <= lastCollapsedWidth) {
    return;
  }

  const wasOpen = menu.matches(":popover-open, .\\:popover-open");

  header.classList.add("is-measuring");
  header.classList.add("is-wide");
  menu.removeAttribute("popover");

  const fits = inner.scrollWidth <= inner.clientWidth;

  if (fits) {
    lastCollapsedWidth = 0;
  } else {
    header.classList.remove("is-wide");
    menu.setAttribute("popover", "auto");
    lastCollapsedWidth = currentWidth;
    if (wasOpen && typeof menu.showPopover === "function") {
      menu.showPopover();
    }
  }

  requestAnimationFrame(() => {
    header.classList.remove("is-measuring");
  });
}

if (header && menu) {
  const navObserver = new ResizeObserver(syncNavLayout);
  navObserver.observe(header);
  navObserver.observe(menu);
  syncNavLayout();

  // Close mobile popover when clicking any in-page nav link
  menu.querySelectorAll("a[href^='#']").forEach((link) => {
    link.addEventListener("click", () => {
      if (menu.matches(":popover-open, .\\:popover-open") && typeof menu.hidePopover === "function") {
        menu.hidePopover();
      }
    });
  });
}

// 3. Scroll Progress Fallback + Header Elevation + Back-to-Top Affordance
const scrollProgress = document.getElementById("scroll-progress");
const backToTop = document.getElementById("back-to-top");
const supportsScrollTimeline = CSS.supports("animation-timeline", "scroll()");

let scrollTicking = false;
function handleScrollState() {
  const y = window.scrollY;
  if (backToTop) {
    backToTop.hidden = y < 900;
  }
  if (!supportsScrollTimeline && scrollProgress && !reducedMotion.matches) {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = scrollable > 0 ? Math.min(1, Math.max(0, y / scrollable)) : 0;
    scrollProgress.style.transform = `scaleX(${ratio})`;
  }
  scrollTicking = false;
}

window.addEventListener(
  "scroll",
  () => {
    if (!scrollTicking) {
      scrollTicking = true;
      requestAnimationFrame(handleScrollState);
    }
  },
  { passive: true }
);
handleScrollState();

// 4. Scroll Reveal Fallback (only when CSS view() scroll-driven animations are unsupported)
const supportsViewTimeline = CSS.supports("(animation-timeline: view()) and (animation-range: entry)");
if (!supportsViewTimeline && !reducedMotion.matches) {
  const revealItems = document.querySelectorAll(".reveal-item");
  revealItems.forEach((el) => el.classList.add("js-reveal-pending"));

  const revealObserver = new IntersectionObserver(
    (entries, obs) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.14, rootMargin: "0px 0px -40px 0px" }
  );

  revealItems.forEach((el) => revealObserver.observe(el));
}

// 5. Subtle Count-Up Micro-Effect for Impact Metrics
const countNodes = document.querySelectorAll("[data-count-to]");
if (countNodes.length && !reducedMotion.matches) {
  const countObserver = new IntersectionObserver(
    (entries, obs) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const el = entry.target;
        const target = Number(el.getAttribute("data-count-to")) || 0;
        const suffix = el.getAttribute("data-count-suffix") || "";
        const duration = 900;
        const startTime = performance.now();

        function tick(now) {
          const progress = Math.min(1, (now - startTime) / duration);
          const eased = 1 - Math.pow(1 - progress, 3);
          const current = Math.round(target * eased);
          el.textContent = `${current.toLocaleString()}${suffix}`;
          if (progress < 1) {
            requestAnimationFrame(tick);
          }
        }

        requestAnimationFrame(tick);
        obs.unobserve(el);
      }
    },
    { threshold: 0.5 }
  );

  countNodes.forEach((node) => countObserver.observe(node));
}

// 6. Active Navigation + Desktop Chapter Rail Scroll-Spy
const navLinks = Array.from(document.querySelectorAll("[data-nav-section]"));
const chapterLinks = Array.from(document.querySelectorAll("[data-chapter]"));
const trackedSections = Array.from(document.querySelectorAll("[data-section]"));

if (trackedSections.length) {
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((e) => e.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

      if (!visible) return;
      const activeId = visible.target.getAttribute("data-section");

      navLinks.forEach((link) => {
        const matches = link.getAttribute("data-nav-section") === activeId;
        if (matches) {
          link.setAttribute("aria-current", activeId === "top" ? "page" : "location");
        } else {
          link.removeAttribute("aria-current");
        }
      });

      chapterLinks.forEach((link) => {
        const matches = link.getAttribute("data-chapter") === activeId;
        if (matches) {
          link.setAttribute("aria-current", activeId === "top" ? "page" : "location");
        } else {
          link.removeAttribute("aria-current");
        }
      });
    },
    { rootMargin: "-32% 0px -48% 0px", threshold: [0.1, 0.35, 0.6] }
  );

  trackedSections.forEach((section) => sectionObserver.observe(section));
}

// 6b. Scroll-Driven Parallax & Roadmap Track JS Fallback (only when native CSS view() is unsupported)
if (!supportsViewTimeline && !reducedMotion.matches) {
  const heroBg = document.querySelector(".hero-bg-photo");
  const heroFig = document.querySelector(".hero-figure");
  const roadmapFill = document.getElementById("roadmap-track-fill");
  const processSection = document.getElementById("process");

  let parallaxTicking = false;
  function updateParallaxFallback() {
    const y = window.scrollY;
    const vh = window.innerHeight || 800;

    if (y < vh * 1.2) {
      const ratio = Math.min(1, y / vh);
      if (heroBg) heroBg.style.transform = `scale(${1.03 + ratio * 0.12}) translateY(${ratio * 70}px)`;
      if (heroFig) heroFig.style.transform = `translateY(${-ratio * 26}px) scale(${1 + ratio * 0.035})`;
    }

    if (roadmapFill && processSection) {
      const rect = processSection.getBoundingClientRect();
      const progress = Math.min(1, Math.max(0, (vh - rect.top) / (vh * 0.85)));
      roadmapFill.style.transform = `scaleX(${progress})`;
    }
    parallaxTicking = false;
  }

  window.addEventListener(
    "scroll",
    () => {
      if (!parallaxTicking) {
        parallaxTicking = true;
        requestAnimationFrame(updateParallaxFallback);
      }
    },
    { passive: true }
  );
  updateParallaxFallback();
}

// 6c. Magnetic Micro-Physics on Primary CTAs (hover-capable pointers only)
if (window.matchMedia("(hover: hover) and (pointer: fine)").matches && !reducedMotion.matches) {
  document.querySelectorAll(".btn-primary").forEach((btn) => {
    btn.addEventListener("pointermove", (event) => {
      const rect = btn.getBoundingClientRect();
      const relX = (event.clientX - rect.left) / rect.width - 0.5;
      const relY = (event.clientY - rect.top) / rect.height - 0.5;
      btn.style.transform = `translate(${(relX * 7).toFixed(1)}px, ${(relY * 5 - 2).toFixed(1)}px)`;
    });

    btn.addEventListener("pointerleave", () => {
      btn.style.transform = "";
    });
  });
}

// 7. Interactive Services Tabs (Selection Follows Focus + Find-in-Page Support)
const tabContainer = document.querySelector("[data-tabs]");
let activateTabById = null;

if (tabContainer) {
  const tabs = Array.from(tabContainer.querySelectorAll('[role="tab"]'));
  const panels = Array.from(tabContainer.querySelectorAll('[role="tabpanel"]'));

  function selectTab(selectedTab, shouldFocus = false) {
    tabs.forEach((tab) => {
      const isSelected = tab === selectedTab;
      tab.setAttribute("aria-selected", String(isSelected));
      tab.toggleAttribute("focusgroupstart", isSelected);
      tab.tabIndex = isSelected ? 0 : -1;
    });

    panels.forEach((panel) => {
      const ownsPanel = panel.getAttribute("aria-labelledby") === selectedTab.id;
      if (ownsPanel) {
        panel.hidden = false;
        panel.tabIndex = 0;
      } else {
        panel.hidden = "until-found";
        panel.removeAttribute("tabindex");
      }
    });

    selectedTab.scrollIntoView({ block: "nearest", inline: "nearest" });
    if (shouldFocus) selectedTab.focus();
  }

  activateTabById = (id) => {
    const match = tabs.find((t) => t.id === id);
    if (match) selectTab(match, false);
  };

  tabs.forEach((tab, index) => {
    tab.tabIndex = tab.getAttribute("aria-selected") === "true" ? 0 : -1;
    tab.addEventListener("click", () => selectTab(tab, false));
    tab.addEventListener("keydown", (event) => {
      let nextIndex = null;
      if (event.key === "ArrowRight") nextIndex = (index + 1) % tabs.length;
      else if (event.key === "ArrowLeft") nextIndex = (index - 1 + tabs.length) % tabs.length;
      else if (event.key === "Home") nextIndex = 0;
      else if (event.key === "End") nextIndex = tabs.length - 1;

      if (nextIndex !== null) {
        event.preventDefault();
        selectTab(tabs[nextIndex], true);
      }
    });
  });

  // Sync tab selection if browser find-in-page matches hidden panel text
  panels.forEach((panel) => {
    panel.addEventListener("beforematch", () => {
      const tabId = panel.getAttribute("aria-labelledby");
      if (tabId && activateTabById) activateTabById(tabId);
    });
  });
}

// Pillar & footer links auto-select the matching Services tab
document.querySelectorAll("[data-select-tab]").forEach((trigger) => {
  trigger.addEventListener("click", () => {
    const tabId = trigger.getAttribute("data-select-tab");
    if (tabId && activateTabById) {
      activateTabById(tabId);
    }
  });
});

// 8. Interactive Illustrative Wealth & Health Fund Estimator
const savingsInput = document.getElementById("monthly-savings");
const savingsOutput = document.getElementById("monthly-savings-output");
const estPrincipal = document.getElementById("est-principal");
const estProjected = document.getElementById("est-projected");
const horizonButtons = Array.from(document.querySelectorAll(".choice-pill[data-years]"));

let selectedYears = 20;
const pesoFormat = new Intl.NumberFormat("en-PH", {
  style: "currency",
  currency: "PHP",
  maximumFractionDigits: 0
});

function updateEstimator() {
  if (!savingsInput || !savingsOutput || !estPrincipal || !estProjected) return;
  const monthly = Number(savingsInput.value) || 5000;
  const months = selectedYears * 12;
  const annualRate = 0.08;
  const monthlyRate = annualRate / 12;

  const principal = monthly * months;
  const futureValue = monthly * ((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate);

  savingsOutput.textContent = pesoFormat.format(monthly);
  estPrincipal.textContent = pesoFormat.format(principal);
  estProjected.textContent = pesoFormat.format(Math.round(futureValue));
}

if (savingsInput) {
  savingsInput.addEventListener("input", updateEstimator);
  horizonButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      selectedYears = Number(btn.getAttribute("data-years")) || 20;
      horizonButtons.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      updateEstimator();
    });
  });
  updateEstimator();
}

// 9. FAQ Expand All / Collapse All Sync
const faqAccordion = document.getElementById("faq-accordion");
const faqToggleAll = document.getElementById("faq-toggle-all");

if (faqAccordion && faqToggleAll) {
  const detailsItems = Array.from(faqAccordion.querySelectorAll(":scope > details"));

  function syncToggleAllState() {
    const allOpen = detailsItems.length > 0 && detailsItems.every((d) => d.open);
    faqToggleAll.setAttribute("aria-expanded", String(allOpen));
  }

  faqToggleAll.addEventListener("click", () => {
    const shouldExpand = faqToggleAll.getAttribute("aria-expanded") !== "true";
    detailsItems.forEach((d) => {
      d.open = shouldExpand;
    });
    syncToggleAllState();
  });

  faqAccordion.addEventListener(
    "toggle",
    (event) => {
      if (event.target instanceof HTMLDetailsElement) {
        syncToggleAllState();
      }
    },
    { capture: true }
  );

  syncToggleAllState();
}

// 10. Consultation Dialog + Inline Contact Form
const dialog = document.getElementById("consult-dialog");
const consultForm = document.getElementById("consult-form");
const formStatus = document.getElementById("form-status");
const dialogIntro = document.getElementById("dialog-intro-text");
const dialogPillarSelect = document.getElementById("client-pillar");

document.querySelectorAll("[data-open-dialog]").forEach((trigger) => {
  trigger.addEventListener("click", () => {
    const targetId = trigger.getAttribute("data-open-dialog");
    const targetDialog = targetId ? document.getElementById(targetId) : null;
    if (!targetDialog || typeof targetDialog.showModal !== "function") return;

    if (menu && menu.matches(":popover-open, .\\:popover-open") && typeof menu.hidePopover === "function") {
      menu.hidePopover();
    }

    const prefillPillar = trigger.getAttribute("data-prefill-pillar");
    if (prefillPillar && dialogPillarSelect) {
      dialogPillarSelect.value = prefillPillar;
    }

    const resourceName = trigger.getAttribute("data-resource");
    if (dialogIntro) {
      dialogIntro.textContent = resourceName
        ? `Enter your email to receive "${resourceName}" directly from Joy.`
        : "Share your focus area and preferred schedule. No commitment required.";
    }

    if (formStatus) formStatus.textContent = "";
    targetDialog.showModal();
  });
});

document.querySelectorAll("[data-close-dialog]").forEach((btn) => {
  btn.addEventListener("click", () => {
    if (dialog && dialog.open) {
      dialog.close();
    }
  });
});

if (dialog) {
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) {
      dialog.close();
    }
  });
}

async function submitConsultationLead(payload, statusEl, formEl) {
  const name = String(payload.name || "").trim();
  const email = String(payload.email || "").trim();
  const phone = String(payload.phone || "").trim();
  const pillar = String(payload.pillar || "financial-education").trim();
  const message = String(payload.message || "").trim();

  if (SITE_CONFIG.formEndpoint) {
    statusEl.textContent = "Sending your request...";
    try {
      const response = await fetch(SITE_CONFIG.formEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ name, email, phone, pillar, message })
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      statusEl.textContent = `Thank you${name ? `, ${name}` : ""}! Joy has received your consultation request and will respond within 24 hours.`;
      formEl.reset();
      return;
    } catch {
      statusEl.textContent = "Could not reach the form server. Opening your email app instead...";
    }
  }

  const subject = encodeURIComponent(`Consultation Request: ${pillar}`);
  const bodyLines = [
    `Name: ${name}`,
    `Email: ${email}`,
    phone ? `Phone/Viber/WhatsApp: ${phone}` : "",
    `Focus Area: ${pillar}`,
    message ? `\nMessage:\n${message}` : ""
  ].filter(Boolean);
  const mailtoUrl = `mailto:${SITE_CONFIG.advisorEmail}?subject=${subject}&body=${encodeURIComponent(bodyLines.join("\n"))}`;

  statusEl.textContent = `Thank you${name ? `, ${name}` : ""}! Opening your email draft to ${SITE_CONFIG.advisorEmail}.`;
  window.location.href = mailtoUrl;
  formEl.reset();
}

if (consultForm && formStatus) {
  consultForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!consultForm.checkValidity()) {
      consultForm.reportValidity();
      return;
    }
    const formData = new FormData(consultForm);
    submitConsultationLead(Object.fromEntries(formData.entries()), formStatus, consultForm);
  });
}

const inlineForm = document.getElementById("inline-contact-form");
const inlineStatus = document.getElementById("inline-form-status");

if (inlineForm && inlineStatus) {
  inlineForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!inlineForm.checkValidity()) {
      inlineForm.reportValidity();
      return;
    }
    const formData = new FormData(inlineForm);
    submitConsultationLead(Object.fromEntries(formData.entries()), inlineStatus, inlineForm);
  });
}

const yearSpan = document.getElementById("current-year");
if (yearSpan) {
  yearSpan.textContent = String(new Date().getFullYear());
}
