(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  const form = $("#order-form");
  if (!form) return;

  const waLink = (message) =>
    `https://wa.me/${SITE.whatsappNumber}?text=${encodeURIComponent(message)}`;
  const genericMessage = `Hello ${SITE.name}, I'd like to book a bespoke piece. Style: ___ · Event date: ___`;

  $$("[data-wa-generic]").forEach((link) => {
    link.href = waLink(genericMessage);
    link.target = "_blank";
    link.rel = "noopener";
  });

  const styleSelect = $("#style");
  STYLES.forEach((style) => {
    const option = document.createElement("option");
    option.value = style.id;
    option.textContent = `${style.name} — ${style.category}`;
    styleSelect.appendChild(option);
  });

  const requestedStyle = new URLSearchParams(window.location.search).get("style");
  if (requestedStyle && STYLES.some((style) => style.id === requestedStyle)) {
    styleSelect.value = requestedStyle;
  }

  const dateInput = $("#event-date");
  const now = new Date();
  dateInput.min = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(
    now.getDate()
  ).padStart(2, "0")}`;

  const measurements = $("#measurements");
  const fitRadios = $$("input[name='fit']", form);
  const syncFit = () => {
    const fit = form.querySelector("input[name='fit']:checked").value;
    measurements.hidden = fit !== "measurements";
  };
  fitRadios.forEach((radio) => radio.addEventListener("change", syncFit));
  syncFit();

  const value = (name) => {
    const field = form.elements.namedItem(name);
    return field ? field.value.trim() : "";
  };

  const measurementFields = [
    ["chest", "Chest"],
    ["waist", "Waist"],
    ["shoulder", "Shoulder"],
    ["length", "Top length"],
    ["sleeve", "Sleeve"],
    ["trouser", "Trouser length"],
  ];

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const style = STYLES.find((item) => item.id === value("style"));
    if (!style) return;

    const usingOwnMeasurements = form.querySelector("input[name='fit']:checked").value === "measurements";
    let fitLine = "Measure me at the shop";
    if (usingOwnMeasurements) {
      const parts = measurementFields
        .map(([key, label]) => (value(key) ? `${label} ${value(key)}cm` : null))
        .filter(Boolean);
      fitLine = parts.length
        ? `My measurements — ${parts.join(" · ")}`
        : "My measurements — (will send shortly)";
    }

    const lines = [
      `NEW ORDER — ${SITE.name}`,
      `Name: ${value("name")}`,
      `WhatsApp: ${value("phone")}`,
      `Style: ${style.name} (${style.category})`,
      `Event date: ${value("eventDate")}`,
      `Fit: ${fitLine}`,
      `Fabric: ${value("fabric")}`,
      value("budget") ? `Budget: ${value("budget")}` : null,
      value("notes") ? `Notes: ${value("notes")}` : null,
    ].filter(Boolean);

    window.open(waLink(lines.join("\n")), "_blank", "noopener");
    $("#form-status").textContent =
      "WhatsApp opened in a new tab — press send there to complete your order.";
  });

  const year = $("#year");
  if (year) year.textContent = new Date().getFullYear();

  const header = $(".site-header");
  const navToggle = $(".nav-toggle");
  if (header && navToggle) {
    const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 24);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    navToggle.addEventListener("click", () => {
      const open = header.classList.toggle("nav-open");
      navToggle.setAttribute("aria-expanded", String(open));
      navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });

    $$(".site-nav a").forEach((link) => {
      link.addEventListener("click", () => {
        header.classList.remove("nav-open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }
})();