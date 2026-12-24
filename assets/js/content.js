// =====================================================================
//  Editable content: update values and links here, not in index.html.
// =====================================================================

// Thesis metrics. R2, parameters and designs: CSTIC 2027 paper (model 07D).
//   status: "final"   -> shown as is
//   status: "pending" -> shown with a "prelim." tag (value may still change)
const METRICS = {
  dataset_designs:        { value: "619,601", status: "final" },
  surrogate_params:       { value: "1.7M",    status: "final" },
  surrogate_targets:      { value: "6",       status: "final" },
  surrogate_r2:           { value: "0.907",   status: "final" },
  agent_grounding:        { value: "100%",    status: "pending" },
  constraint_conv:        { value: "100%",    status: "pending" },
  constraint_dense:       { value: "50%",     status: "pending" },
};

// Links. Leave a value empty ("") to hide the button that uses it.
const LINKS = {
  email:       "mailto:ortizg.carlosa@gmail.com",
  linkedin:    "https://www.linkedin.com/in/carlos-ortiz-094381302",
  github:      "https://github.com/Carlos09Or",
  cv:          "",   // e.g. "assets/docs/Carlos_Ortiz_CV.pdf" (version without phone number)
  thesis_repo: "",   // public repository of the thesis, once it can be shared
  poster:      "assets/docs/poster-purdue-surs-2026.pdf",

  // Project cards ("View project →").
  project_thesis:     "thesis.html",
  project_aaai:       "https://aaai.org/conference/aaai/aaai-27/undergraduate-consortium-call-for-participation/",
  project_cstic:      "thesis.html",
  project_mandarin:   "",   // public URL of Mandarin Journey; the button appears once it is set
  cstic_event:        "https://www.semiconchina.org/en/6",
};

// ---------------------------------------------------------------------

document.querySelectorAll("[data-metric]").forEach((el) => {
  const metric = METRICS[el.dataset.metric];
  if (!metric) return;
  el.textContent = metric.value;
  if (metric.status !== "final") {
    el.classList.add("is-pending");
    el.title = "Preliminary value from ongoing thesis work";
  }
});

document.querySelectorAll("[data-link]").forEach((el) => {
  const href = LINKS[el.dataset.link];
  if (href) {
    el.href = href;
  } else if (el.closest("h3")) {
    el.removeAttribute("href"); // keep project titles visible, just not clickable
  } else {
    el.hidden = true;
  }
});

// Project photos: swiping works without this; it only adds the thumbnails.
document.querySelectorAll("[data-shots]").forEach((viewer) => {
  const track = viewer.querySelector(".shots__track");
  const row = viewer.querySelector(".shots__thumbs");
  if (!row) return; // single image
  const thumbs = [...row.children];
  const step = () => track.children[1].offsetLeft - track.children[0].offsetLeft;
  const update = () => {
    const current = Math.round(track.scrollLeft / step());
    thumbs.forEach((thumb, i) => thumb.setAttribute("aria-current", String(i === current)));
  };
  thumbs.forEach((thumb, i) => thumb.addEventListener("click", () => track.scrollTo({ left: i * step() })));
  track.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update);
  row.hidden = false;
  update();
});

// Certifications: pick one like in a character-select screen (arrows, swipe, keyboard or click).
document.querySelectorAll("[data-certs]").forEach((viewer) => {
  const stage = viewer.querySelector(".certs__stage");
  const items = [...stage.children];
  const nav = viewer.querySelector(".certs__nav");
  const count = viewer.querySelector(".certs__count");
  const total = items.length;
  let current = 0;

  const show = (index) => {
    current = (index + total) % total;
    items.forEach((item, i) => {
      let d = (i - current + total) % total;
      if (d > total / 2) d -= total; // shortest way around the circle
      item.style.setProperty("--d", d);
      item.style.setProperty("--a", Math.abs(d));
      item.style.zIndex = total - Math.abs(d);
      item.classList.toggle("is-current", d === 0);
      item.classList.toggle("is-far", Math.abs(d) > 2);
      item.setAttribute("aria-hidden", String(d !== 0));
      item.querySelector(".certs__card").tabIndex = d === 0 ? 0 : -1;
    });
    count.textContent = `${current + 1} / ${total}`;
  };

  let startX = null;
  let swiped = false;
  stage.addEventListener("pointerdown", (event) => { startX = event.clientX; swiped = false; });
  window.addEventListener("pointerup", (event) => {
    if (startX === null) return;
    const moved = event.clientX - startX;
    startX = null;
    if (Math.abs(moved) > 40) { swiped = true; show(current + (moved < 0 ? 1 : -1)); }
  });
  window.addEventListener("pointercancel", () => { startX = null; });
  stage.addEventListener("dragstart", (event) => event.preventDefault());

  // A side certificate is selected on click; the selected one opens in full size.
  stage.addEventListener("click", (event) => {
    const card = event.target.closest(".certs__card");
    if (!card) return;
    const index = items.indexOf(card.parentElement);
    if (swiped || index !== current) event.preventDefault();
    if (!swiped && index !== current) show(index);
    swiped = false;
  });
  nav.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (button) show(current + Number(button.dataset.dir));
  });
  viewer.addEventListener("keydown", (event) => {
    const dir = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (dir) { event.preventDefault(); show(current + dir); }
  });

  viewer.classList.add("is-ready");
  nav.hidden = false;
  show(0);
});

document.getElementById("year").textContent = new Date().getFullYear();
