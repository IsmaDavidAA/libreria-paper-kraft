const schedule = {
  0: [],
  1: [[10 * 60, 19 * 60]],
  2: [[10 * 60, 19 * 60]],
  3: [[10 * 60, 19 * 60]],
  4: [[10 * 60, 19 * 60]],
  5: [[10 * 60, 19 * 60]],
  6: [[9 * 60, 14 * 60 + 30]],
};

const dayName = ["el domingo", "el lunes", "el martes", "el miércoles", "el jueves", "el viernes", "el sábado"];

function clock(mins) {
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return String(h).padStart(2, "0") + ":" + String(m).padStart(2, "0");
}

function nextOpen(day) {
  for (let i = 1; i <= 7; i++) {
    const next = (day + i) % 7;
    if (schedule[next].length) return "Abre " + dayName[next] + " a las " + clock(schedule[next][0][0]);
  }
  return "cerrado";
}

function statusFor(day, mins) {
  const spans = schedule[day];
  if (!spans.length) return "Cerrado ahora. " + nextOpen(day);
  for (const [open, close] of spans) {
    if (mins >= open && mins < close) return "Abierto ahora, hasta las " + clock(close);
  }
  const upcoming = spans.find(([open]) => mins < open);
  if (upcoming) return "Cerrado ahora. Abre a las " + clock(upcoming[0]);
  return "Cerrado ahora. " + nextOpen(day);
}

function renderStatus() {
  const el = document.querySelector("[data-status]");
  if (!el) return;
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/La_Paz",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());
  const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  const days = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  const day = days[map.weekday];
  const mins = Number(map.hour) * 60 + Number(map.minute);
  el.textContent = statusFor(day, mins);
  document.querySelectorAll("[data-days]").forEach((row) => {
    const list = row.dataset.days.split(",").map(Number);
    row.classList.toggle("is-today", list.includes(day));
  });
}

const PHONE = "59163926454";

function setupFolder() {
  const tabs = [...document.querySelectorAll("[role=tab]")];
  function open(tab) {
    tabs.forEach((other) => {
      const on = other === tab;
      other.setAttribute("aria-selected", String(on));
      other.tabIndex = on ? 0 : -1;
      document.getElementById(other.getAttribute("aria-controls")).hidden = !on;
    });
  }
  tabs.forEach((tab, i) => {
    tab.addEventListener("click", () => open(tab));
    tab.addEventListener("keydown", (event) => {
      const to = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[event.key];
      if (to === undefined) return;
      event.preventDefault();
      const next = tabs[(to + tabs.length) % tabs.length];
      open(next);
      next.focus();
    });
  });
}

function setupSheet() {
  const form = document.querySelector("#lista");
  const sheet = document.querySelector("#utiles");
  const live = document.querySelector("[data-live]");
  const flags = [...document.querySelectorAll("[data-add]")];
  const lines = () => sheet.value.split("\n").map((line) => line.trim()).filter(Boolean);

  function sync() {
    const now = lines();
    flags.forEach((flag) => flag.setAttribute("aria-pressed", String(now.includes(flag.dataset.add))));
  }

  flags.forEach((flag) => flag.addEventListener("click", () => {
    const name = flag.dataset.add;
    const now = lines();
    const had = now.includes(name);
    sheet.value = (had ? now.filter((line) => line !== name) : [...now, name]).join("\n");
    sheet.scrollTop = sheet.scrollHeight;
    live.textContent = name + (had ? " salió de tu lista" : " está en tu lista");
    sync();
  }));
  sheet.addEventListener("input", sync);
  document.querySelector("[data-clear]").addEventListener("click", () => {
    sheet.value = "";
    sync();
    sheet.focus();
  });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const now = lines();
    const text = now.length
      ? "Hola, quiero consultar precio y disponibilidad de:\n" + now.map((line) => "- " + line).join("\n")
      : "Hola, quiero hacer una consulta.";
    window.open("https://wa.me/" + PHONE + "?text=" + encodeURIComponent(text), "_blank", "noopener");
  });
  sync();
}

renderStatus();
setupFolder();
setupSheet();
setInterval(renderStatus, 60000);
