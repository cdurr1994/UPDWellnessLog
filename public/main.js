import { icons } from "./icons.js";
import { gear } from "./gear.js";
import {
  machines,
  movements,
  move,
  machine,
  weighted,
  timed,
  groups,
  volume,
  convert,
  factor,
  rules,
  build,
  findExercises,
  muscleRegions,
} from "./training.js";
const $ = (q) => document.querySelector(q),
  I = (k) => icons[k] || "",
  E = (s) =>
    String(s ?? "").replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );
const key = "upd-log-v1",
  id = () => crypto.randomUUID(),
  fresh = () => ({
    unit: "lb",
    goal: 3,
    logs: [],
    plans: [],
    draft: null,
    gymSetups: [],
    activeGym: "",
  });
const gymIdPattern = /^[a-f0-9-]{36}$/;
const shortName = (value) =>
  typeof value === "string" && value.trim().length > 0 && value.length <= 60;
function validGymSetups(data) {
  const { gymSetups = [], activeGym = "" } = data;
  return (
    Array.isArray(gymSetups) &&
    gymSetups.every(
      (setup) =>
        setup &&
        typeof setup.id === "string" &&
        gymIdPattern.test(setup.id) &&
        shortName(setup.name) &&
        Array.isArray(setup.equipment) &&
        setup.equipment.every(
          (type) => typeof type === "string" && machine(type),
        ) &&
        Array.isArray(setup.custom) &&
        setup.custom.every(
          (item) =>
            item &&
            shortName(item.name) &&
            typeof item.type === "string" &&
            item.type !== "body" &&
            machine(item.type),
        ),
    ) &&
    new Set(gymSetups.map((setup) => setup.id)).size === gymSetups.length &&
    (activeGym === "" || gymSetups.some((setup) => setup.id === activeGym))
  );
}
let state = fresh(),
  storage = true,
  damaged = false;
function valid(s) {
  const valSet = (k, v) =>
    v &&
    ["kg", "lb"].includes(v.u) &&
    Number.isInteger(v.n) &&
    v.n > 0 &&
    v.n < 1e7 &&
    Number.isFinite(v.w) &&
    v.w >= 0 &&
    v.w < 1e6 &&
    (!weighted(move(k)) || v.w > 0);
  const base = (t) =>
    t &&
    typeof t.id === "string" &&
    /^[a-f0-9-]{36}$/.test(t.id) &&
    typeof t.name === "string" &&
    Array.isArray(t.items) &&
    t.items.every(
      (x) =>
        x &&
        move(x.key) &&
        Array.isArray(x.sets) &&
        x.sets.every((v) => valSet(x.key, v)),
    );
  const log = (t) =>
    base(t) &&
    /^\d{4}-\d\d-\d\d$/.test(t.date) &&
    new Date(t.date + "T00:00Z").toISOString().slice(0, 10) === t.date;
  return (
    s &&
    ["kg", "lb"].includes(s.unit) &&
    Number.isInteger(s.goal) &&
    s.goal >= 1 &&
    s.goal <= 7 &&
    Array.isArray(s.logs) &&
    s.logs.every(
      (t) => log(t) && t.items.length && t.items.every((x) => x.sets.length),
    ) &&
    Array.isArray(s.plans) &&
    s.plans.every(base) &&
    (!s.draft || log(s.draft)) &&
    validGymSetups(s)
  );
}
try {
  const raw = localStorage.getItem(key);
  if (raw) {
    try {
      let v = JSON.parse(raw);
      if (!valid(v)) throw Error();
      state = { ...fresh(), ...v };
    } catch {
      damaged = true;
    }
  }
  localStorage.setItem(key + ".probe", "1");
  localStorage.removeItem(key + ".probe");
} catch {
  storage = false;
}
function save() {
  if (!damaged)
    try {
      localStorage.setItem(key, JSON.stringify(state));
      storage = true;
    } catch {
      storage = false;
    }
  warn();
}
function warn() {
  if ($("#warning"))
    $("#warning").textContent = damaged
      ? "Saved data unreadable. Changes are temporary. Restore a backup in settings."
      : storage
        ? ""
        : "Storage unavailable. Export a backup before closing.";
}
const day = (d = new Date()) =>
    new Date(d.getTime() - d.getTimezoneOffset() * 60000)
      .toISOString()
      .slice(0, 10),
  at = (d) => new Date(d + "T12:00:00"),
  fmtDate = (d, year = false) =>
    at(d).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      ...(year ? { year: "numeric" } : {}),
    }),
  num = (n) =>
    Number(n.toFixed(2)).toLocaleString("en-US", { maximumFractionDigits: 2 }),
  time = (n) => Math.floor(n / 60) + ":" + String(n % 60).padStart(2, "0"),
  showW = (v) => num(convert(v.w, v.u, state.unit)),
  unit = () => state.unit,
  qty = (n, s) => n + " " + s + (n === 1 ? "" : "s");
const B = (act, label, icon = "", cl = "btn", extra = "") =>
    `<button type="button" class="${cl}" data-a="${act}" ${extra}>${I(icon)}${label}</button>`,
  only = (act, ico, text, cl = "icon") =>
    B(act, "", ico, cl, 'aria-label="' + E(text) + '" title="' + E(text) + '"'),
  head = (name, action = "") =>
    '<div class="line section"><h2>' + name + "</h2>" + action + "</div>";
const tabs = [
  ["home", "House", "Home"],
  ["train", "Dumbbell", "Workout"],
  ["profile", "Profile", "Profile"],
];
const destinations = {
  home: "home",
  train: "train",
  builder: "train",
  library: "train",
  catalog: "train",
  workout: "train",
  preview: "train",
  profile: "profile",
  progress: "profile",
  usage: "profile",
};
const activeGym = () =>
  state.gymSetups.find((setup) => setup.id === state.activeGym);
const gymTypes = (setup) => [
  ...new Set([
    "body",
    ...setup.equipment,
    ...setup.custom.map((item) => item.type),
  ]),
];
const visibleEquipment = () => (activeGym() ? gymTypes(activeGym()) : null);
function equipmentLabel(type) {
  const names = activeGym()
    ?.custom.filter((item) => item.type === type)
    .map((item) => item.name);
  return names?.length
    ? machine(type).name + " · " + names.join(", ")
    : machine(type).name;
}
let page = "home",
  chosen = visibleEquipment() ?? [],
  filter = "All",
  term = "",
  focus = "Full body",
  amount = 4,
  variation = 0,
  preview = [],
  progressKey = "",
  metric = "best",
  update = null;
const browsing = { query: "", equipment: "", muscles: [], limit: 30 };
const pickerFilters = { query: "", equipment: "", muscles: [], limit: 30 };
function setTheme(value) {
  document.documentElement.dataset.theme = value;
  try {
    localStorage.setItem("upd-theme", value);
  } catch {}
}
try {
  setTheme(localStorage.getItem("upd-theme") || "system");
} catch {
  setTheme("system");
}
const logs = () =>
    state.logs.slice().sort((a, b) => b.date.localeCompare(a.date)),
  options = (list, value) =>
    list
      .map(
        ([v, n]) =>
          '<option value="' +
          E(v) +
          '" ' +
          (v == value ? "selected" : "") +
          ">" +
          E(n) +
          "</option>",
      )
      .join("");
$("#root").innerHTML =
  '<header><div class="wrap top"><button class="brand" data-a="home"><img src="./brand/shield.webp" width="58" height="58" alt=""><span>UPD Wellness Log</span></button><nav aria-label="Main"></nav><div class="flex"><button class="unit" data-a="units"></button>' +
  only("settings", "Settings", "Settings") +
  '</div></div></header><div id="warning" role="status"></div><main class="wrap"></main><dialog><div class="line"><h2 id="dt"></h2>' +
  only("close", "X", "Close") +
  '</div><div id="content"></div></dialog><div id="toast" role="status"></div><div id="upgrade"></div>';
function modal(t, html) {
  $("#dt").textContent = t;
  $("#content").innerHTML = html;
  const el = $("dialog");
  if (!el.open) el.showModal();
  el.scrollTop = 0;
}
const close = () => {
  $("dialog").close();
  $("#content").innerHTML = "";
};
let tid;
function toast(s) {
  $("#toast").textContent = s;
  clearTimeout(tid);
  tid = setTimeout(() => ($("#toast").textContent = ""), 3200);
}
function go(p) {
  close();
  page = p;
  filter = "All";
  term = "";
  render();
  window.scrollTo(0, 0);
}
function render() {
  warn();
  $("nav").innerHTML = tabs
    .map(([p, ic, label]) =>
      B(
        p,
        label,
        ic,
        destinations[page] === p ? "tab active" : "tab",
        destinations[page] === p ? 'aria-current="page"' : "",
      ),
    )
    .join("");
  $(".unit").innerHTML = unit() + " " + I("ChevronRight");
  $("main").innerHTML = {
    home,
    train,
    profile,
    catalog: catalogPage,
    builder: picker,
    library: picker,
    preview: planView,
    workout: workoutView,
    progress,
    usage,
  }[page]();
  if (page === "usage") report();
}
function title(a, b, c = "") {
  return (
    '<div class="line title"><div><h1>' +
    a +
    "</h1><p>" +
    b +
    "</p></div>" +
    c +
    "</div>"
  );
}
function home() {
  const now = new Date(),
    week = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(now);
      d.setDate(d.getDate() - ((d.getDay() + 6) % 7) + i);
      return day(d);
    }),
    dates = new Set(state.logs.map((l) => l.date)),
    total = week.filter((d) => dates.has(d)).length;
  return (
    '<div class="line title"><div><p class="date">' +
    now.toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
    }) +
    "</p><h1>Home</h1></div></div>" +
    `<section class="intro"><article class="hero"><div class="heroText"><p class="over">${state.draft ? "WORKOUT IN PROGRESS" : "YOUR NEXT SESSION"}</p><h2>${state.draft ? E(state.draft.name) : "Build a workout"}</h2><p>Choose the equipment you have on hand.</p>${B(state.draft ? "resume" : "builder", state.draft ? "Resume workout" : "Choose equipment", "", "cream")}</div></article>
 <article class="panel weekly"><div class="line"><h2>This week</h2>${only("goal", "Pencil", "Edit weekly goal")}</div><div class="big">${total} <span>/ ${state.goal} days</span></div><div class="week">${week.map((d, i) => '<div class="' + (dates.has(d) ? "done " : "") + (d === day() ? "today" : "") + '"><span>' + "MTWTFSS"[i] + "</span><b>" + (dates.has(d) ? I("Check") : at(d).getDate()) + "</b></div>").join("")}</div>${B(state.draft ? "resume" : "quick", state.draft ? "Continue logging" : "Log workout", state.draft ? "Play" : "Plus", "primary wide")}</article></section>` +
    head(
      "Explore equipment",
      B("library", "View equipment", "LayoutGrid", "link"),
    ) +
    '<div class="tiles featured">' +
    machines
      .slice(0, 5)
      .map((m) => tile(m, false))
      .join("") +
    "</div>" +
    head(
      "Recent workouts",
      B("progress", "View progress", "TrendingUp", "link"),
    ) +
    (state.logs.length
      ? logs().slice(0, 3).map(historyRow).join("")
      : '<div class="empty">' +
        I("ClipboardList") +
        "<div><b>Your log starts here</b><p>Log your first session to see how your lifts and times change.</p></div>" +
        B("quick", "Log a workout", "Plus") +
        "</div>") +
    '<div class="foot">' +
    B("progress", "My progress", "TrendingUp", "link") +
    B("guide", "Logging guide", "BookOpen", "link") +
    "</div>"
  );
}
function destination(action, icon, name, description) {
  return B(
    action,
    '<span class="grow"><b>' +
      name +
      "</b><small>" +
      description +
      "</small></span>" +
      I("ChevronRight"),
    icon,
    "entry destination",
  );
}
function train() {
  return (
    title(
      "Workout",
      "",
      B(
        state.draft ? "resume" : "quick",
        state.draft ? "Resume workout" : "Log workout",
        state.draft ? "Play" : "Plus",
        "primary",
      ),
    ) +
    '<section class="panel hub">' +
    destination(
      "builder",
      "Dumbbell",
      "Workout builder",
      "Choose equipment and a training focus",
    ) +
    destination(
      "catalog",
      "BookOpen",
      "Exercises",
      qty(movements.length, "exercise") + " · search and filter",
    ) +
    destination(
      "library",
      "LayoutGrid",
      "Equipment guide",
      "Identify machines by illustration and function",
    ) +
    destination(
      "gymSetups",
      "SlidersHorizontal",
      "My gym setups",
      activeGym()
        ? "Using " + E(activeGym().name)
        : "Save equipment for home or another gym",
    ) +
    "</section>" +
    head("Saved routines") +
    (state.plans.length
      ? '<section class="panel hub">' +
        state.plans
          .map(
            (p, i) =>
              '<div class="entry">' +
              B("plan:" + i, E(p.name), "Play", "link grow") +
              only("removePlan:" + i, "Trash2", "Remove saved routine") +
              "</div>",
          )
          .join("") +
        "</section>"
      : '<p class="caption">Save a workout from the builder to use it again.</p>')
  );
}
function profile() {
  const sets = state.logs.reduce(
    (sum, log) => sum + log.items.reduce((n, x) => n + x.sets.length, 0),
    0,
  );
  return (
    title("Profile", "Your workout history is stored on this device.") +
    '<div class="panel">' +
    stats([
      ["Workouts", state.logs.length],
      ["Training days", new Set(state.logs.map((x) => x.date)).size],
      ["Sets logged", sets],
      ["Weight unit", unit()],
    ]) +
    "</div>" +
    '<section class="panel hub">' +
    destination(
      "progress",
      "ChartNoAxesCombined",
      "My progress",
      "Results, trends and workout history",
    ) +
    '<a class="entry destination" href="./pt.html">' +
    I("Trophy") +
    '<span class="grow"><b>PT test log</b><small>Practice results and test-day history</small></span>' +
    I("ChevronRight") +
    "</a>" +
    destination(
      "usage",
      "Users",
      "Participation",
      "Opt in and view adoption totals",
    ) +
    destination(
      "settings",
      "Settings",
      "Settings",
      "Theme, units, installation and backups",
    ) +
    "</section>"
  );
}
const equipmentOptions = (types = null) =>
  machines
    .filter((m) => !types || types.includes(m.id))
    .slice()
    .sort((a, b) => a.name.localeCompare(b.name));

function gymControl(inPicker = false) {
  return (
    '<div class="gym-control"><label>Gym setup<select class="gym-select">' +
    options(
      [
        ["", "All equipment"],
        ...state.gymSetups.map((setup) => [setup.id, setup.name]),
      ],
      state.activeGym,
    ) +
    "</select></label>" +
    B(
      "gymSetups" + (inPicker ? ":pick" : ""),
      state.gymSetups.length ? "Manage setups" : "Create a setup",
      "SlidersHorizontal",
    ) +
    "</div>"
  );
}

function applyGymFilters() {
  const types = visibleEquipment();
  chosen = types ?? [];
  preview = [];
  for (const filters of [browsing, pickerFilters]) {
    if (types && !types.includes(filters.equipment)) filters.equipment = "";
    filters.limit = 30;
  }
}

function setActiveGym(gym) {
  state.activeGym = gym;
  applyGymFilters();
  save();
}

let returnToPicker = false;
function finishGymDialog() {
  close();
  render();
  if (returnToPicker && state.draft) openExercisePicker();
}

function gymManager() {
  modal(
    "My gym setups",
    "<p>Save an equipment list for each place you train. The active setup applies to the builder and exercise filters on this device.</p>" +
      B("gymEdit", "New gym setup", "Plus", "primary wide") +
      state.gymSetups
        .map(
          (setup) =>
            '<div class="entry gym-row"><div class="grow"><b>' +
            E(setup.name) +
            "</b><small>" +
            qty(gymTypes(setup).length, "equipment type") +
            "</small></div>" +
            B(
              "gymUse:" + setup.id,
              state.activeGym === setup.id ? "Active" : "Use setup",
              state.activeGym === setup.id ? "Check" : "",
              "btn",
              state.activeGym === setup.id ? "disabled" : "",
            ) +
            only("gymEdit:" + setup.id, "Pencil", "Edit " + setup.name) +
            "</div>",
        )
        .join("") +
      (state.activeGym
        ? B("gymUse", "Use all equipment", "LayoutGrid", "link wide")
        : "") +
      B("gymDone", "Done", "", "btn wide"),
  );
}

function customEquipmentRow(item = { name: "", type: "" }) {
  return (
    '<div class="gym-custom-row"><label>Equipment name<input class="custom-name" required maxlength="60" value="' +
    E(item.name) +
    '" placeholder="e.g. Garage cable tower"></label>' +
    '<label>Equipment type<select required class="custom-type">' +
    options(
      [
        ["", "Choose a type"],
        ...equipmentOptions()
          .filter((m) => m.id !== "body")
          .map((m) => [m.id, m.name]),
      ],
      item.type,
    ) +
    "</select></label>" +
    only("removeCustomGear", "X", "Remove named equipment") +
    "</div>"
  );
}

function gymEditor(setupId) {
  const setup = state.gymSetups.find((entry) => entry.id === setupId);
  modal(
    setup ? "Edit gym setup" : "New gym setup",
    '<form id="gym-form"><label>Setup name<input id="gym-name" required maxlength="60" value="' +
      E(setup?.name) +
      '" placeholder="e.g. Home gym"></label>' +
      '<fieldset class="gym-equipment"><legend>Equipment you have</legend><p>Bodyweight exercises are included in every setup.</p>' +
      '<div class="gym-checklist">' +
      equipmentOptions()
        .filter((m) => m.id !== "body")
        .map(
          (m) =>
            '<label><input class="gym-check" type="checkbox" value="' +
            m.id +
            '"' +
            (setup?.equipment.includes(m.id) ? " checked" : "") +
            "><span>" +
            E(m.name) +
            "</span></label>",
        )
        .join("") +
      "</div></fieldset>" +
      "<h3>Named equipment</h3><p>Give a machine a name and choose its closest equipment type. It will use that type’s exercises and existing exercise history.</p>" +
      '<div id="gym-custom">' +
      (setup?.custom ?? []).map(customEquipmentRow).join("") +
      "</div>" +
      B("addCustomGear", "Add named equipment", "Plus") +
      '<p id="gym-error" role="alert"></p><div class="tools">' +
      B("gymBack", "Cancel", "", "btn") +
      '<button type="submit" class="primary">' +
      I("Check") +
      "Save setup</button>" +
      "</div></form>" +
      (setup
        ? B("gymDelete:" + setup.id, "Delete setup", "Trash2", "link")
        : ""),
  );
  $("#gym-form").onsubmit = (event) => {
    event.preventDefault();
    const name = $("#gym-name").value.trim();
    const custom = [
      ...$("#gym-custom").querySelectorAll(".gym-custom-row"),
    ].map((row) => ({
      name: row.querySelector(".custom-name").value.trim(),
      type: row.querySelector(".custom-type").value,
    }));
    if (
      !shortName(name) ||
      custom.some((item) => !shortName(item.name) || !item.type)
    ) {
      $("#gym-error").textContent =
        "Enter a setup name and complete each named equipment row.";
      return;
    }
    if (
      state.gymSetups.some(
        (entry) =>
          entry.id !== setupId &&
          entry.name.toLowerCase() === name.toLowerCase(),
      )
    ) {
      $("#gym-error").textContent = "Choose a different name for this setup.";
      return;
    }
    const equipment = [
      ...$("#gym-form").querySelectorAll(".gym-check:checked"),
    ].map((input) => input.value);
    const entry = { id: setupId || id(), name, equipment, custom };
    if (setup) Object.assign(setup, entry);
    else state.gymSetups.push(entry);
    setActiveGym(entry.id);
    finishGymDialog();
    toast("Gym setup saved");
  };
}

function tile(m, select) {
  const on = chosen.includes(m.id);
  return (
    '<article class="tile ' +
    (select && on ? "selected" : "") +
    '"><button class="pick" data-a="' +
    (select ? "toggle:" : "machine:") +
    m.id +
    '" ' +
    (select ? 'aria-pressed="' + on + '"' : "") +
    ">" +
    gear(m.id) +
    "<strong>" +
    E(equipmentLabel(m.id)) +
    "</strong><small>" +
    E(m.action) +
    "</small>" +
    (select ? "<i>" + I(on ? "Check" : "Plus") + "</i>" : "") +
    "</button>" +
    (select ? B("machine:" + m.id, "See movements", "BookOpen", "sub") : "") +
    "</article>"
  );
}
function matches() {
  const t = term.toLowerCase().trim();
  const available = visibleEquipment();
  return machines.filter(
    (m) =>
      (!available || available.includes(m.id)) &&
      (filter === "All" || m.items.some((x) => x.group === filter)) &&
      [
        equipmentLabel(m.id),
        m.action,
        m.look,
        ...m.items.map((x) => x.name + " " + x.how),
      ]
        .join(" ")
        .toLowerCase()
        .includes(t),
  );
}
function results() {
  let list = matches();
  return list.length
    ? list.map((m) => tile(m, page === "builder")).join("")
    : '<p class="nothing">No match. Try “pull”, “seat” or “knees”.</p>';
}
function picker() {
  const b = page === "builder";
  return (
    title(
      b ? "Build a workout" : "Equipment guide",
      b
        ? "Choose what you have. We’ll suggest movements from your selection."
        : "Find a machine by its shape or what it does. Choose a card for movements and logging tips.",
      b
        ? B("clear", "Clear selection", "", "link")
        : B("guide", "How to log", "CircleHelp"),
    ) +
    (b
      ? '<div class="panel config"><label>Training focus<select id="focus">' +
        options(
          ["Full body", ...groups].map((x) => [x, x]),
          focus,
        ) +
        '</select></label><label>Up to<select id="amount">' +
        options(
          [1, 2, 3, 4, 5, 6, 7, 8].map((n) => [n, qty(n, "exercise")]),
          amount,
        ) +
        "</select></label></div>"
      : "") +
    gymControl() +
    '<div class="filter"><label class="search">' +
    I("Search") +
    '<input id="term" type="search" aria-label="Search equipment" placeholder="Try “pull down” or “bench”" value="' +
    E(term) +
    '"></label><div class="pills">' +
    ["All", ...groups]
      .map((x) => B("filter:" + x, x, "", filter === x ? "pill on" : "pill"))
      .join("") +
    '</div></div><div class="tiles" id="tiles">' +
    results() +
    "</div>" +
    (b
      ? '<div class="sticky line"><b id="selected">' +
        chosen.length +
        " selected</b>" +
        B("generate", "Build workout", "Dumbbell", "primary") +
        "</div>"
      : "")
  );
}
function hint(m) {
  return (
    '<div class="hint"><b>' +
    rules[m.mode][0] +
    "</b><p>" +
    rules[m.mode][1] +
    "</p></div>"
  );
}
function details(key) {
  const m = move(key);
  modal(
    m.name,
    '<div class="visual">' +
      gear(m.id) +
      "</div>" +
      exerciseSteps(m) +
      hint(m) +
      B(
        "add:" + key,
        state.draft ? "Add to workout" : "Start with this exercise",
        "Plus",
        "primary wide",
      ) +
      B("catalog", "Back to exercises", "BookOpen", "link wide"),
  );
}
function equip(k) {
  let m = machine(k);
  modal(
    m.name,
    '<div class="visual">' +
      gear(k) +
      "</div><p>" +
      E(m.look) +
      " · " +
      E(m.action) +
      "</p>" +
      m.items
        .slice(0, 8)
        .map(
          (x) =>
            '<div class="entry">' +
            B("detail:" + x.key, E(x.name), "ChevronRight", "link") +
            only("add:" + x.key, "Plus", "Log " + x.name) +
            "</div>",
        )
        .join("") +
      (m.items.length > 8
        ? B(
            "catalogGear:" + k,
            "See all " + m.items.length + " movements",
            "BookOpen",
            "btn wide",
          )
        : "") +
      B(
        "choose:" + k,
        chosen.includes(k) ? "Open builder" : "Use in builder",
        "Dumbbell",
        "primary wide",
      ) +
      '<details><summary>Machine link</summary><p>Save this link for a shortcut or an NFC tag. Opening it shows the machine without logging a set.</p><input readonly aria-label="Machine link" id="tagUrl" value="' +
      E(new URL("./#equipment/" + k, location.href).href) +
      '">' +
      B("copyTag", "Copy link", "ClipboardList", "btn wide") +
      "</details>",
  );
}
function targets(x) {
  return x.mode === "cardio"
    ? "10 min"
    : x.mode === "hold"
      ? "2 × 20 sec"
      : "2 × 8 reps" + (x.mode === "side" ? " per side" : "");
}
function planView() {
  return (
    title(
      "Your workout",
      focus +
        " · " +
        qty(preview.length, "exercise") +
        " · Suggested starting sets",
      B("builder", "Equipment", "ChevronLeft"),
    ) +
    '<div class="plan">' +
    preview
      .map((k, i) => {
        let x = move(k);
        return (
          '<div class="entry">' +
          gear(x.id) +
          '<div class="grow"><b>' +
          E(x.name) +
          "</b><p>" +
          targets(x) +
          " · " +
          x.group +
          "</p></div>" +
          only("help:" + k, "Info", "Instructions") +
          only("drop:" + i, "X", "Remove " + x.name) +
          "</div>"
        );
      })
      .join("") +
    '</div><div class="tools">' +
    B("shuffle", "Regenerate", "Shuffle") +
    B("savePlan", "Save routine", "Save") +
    B("start", "Start workout", "Play", "primary") +
    '</div><p class="caption">Generated on this device from the selected equipment. Adjust the suggested sets to fit your experience. Ask for an equipment orientation if you’re unsure about setup.</p>'
  );
}
function guide() {
  modal(
    "How to log a workout",
    "<p>Each set is a group of reps. A rep is one complete movement, including the return to your starting position.</p><h3>Pounds and kilograms</h3><p>Match the label on the equipment. 1 kg is about 2.205 lb. Changing the display unit converts saved weights.</p>" +
      B("units", "Convert weight", "Scale") +
      "<h3>Two dumbbells</h3><p>Two 20 lb dumbbells curled together for 10 reps means 20 lb per hand, 10 reps and 400 lb of volume. Keep the weight field at 20.</p><h3>Volume</h3><p>Load × repetitions, summed across sets. Both hands count on paired lifts. Machine settings may differ across gyms. Compare the same movement and setup.</p><h3>Time and body weight</h3><p>Use minutes and seconds for timed efforts. Repetition-only movements exclude body weight. Only weighted exercises contribute to volume.</p>",
  );
}
function units() {
  modal(
    "Weight units",
    '<p>Select the units printed on your equipment. Stored weights keep their original units.</p><div class="tools">' +
      ["lb", "kg"]
        .map((u) =>
          B(
            "unit:" + u,
            u === "lb" ? "Pounds (lb)" : "Kilograms (kg)",
            "",
            u === unit() ? "primary" : "btn",
          ),
        )
        .join("") +
      "<label>Convert from " +
      unit() +
      '<input id="convert" type="number" min="0" step="any" inputmode="decimal" value="20"></label><div class="hint" id="answer"></div>',
  );
  calc();
}
function calc() {
  const to = unit() === "lb" ? "kg" : "lb",
    n = +$("#convert").value;
  $("#answer").textContent =
    n >= 0 && Number.isFinite(n)
      ? num(n) + " " + unit() + " = " + num(convert(n, unit(), to)) + " " + to
      : "Enter a positive weight.";
}
function begin(keys = [], name = "My workout") {
  if (state.draft) {
    modal(
      "Workout in progress",
      "<p>Finish or discard your current session before starting a new one.</p>" +
        B("resume", "Resume workout", "Play", "primary wide"),
    );
    return;
  }
  state.draft = {
    name,
    id: id(),
    date: day(),
    items: keys.map((key) => ({ key, sets: [] })),
  };
  save();
  go("workout");
  if (!keys.length) chooser();
}
function add(k) {
  if (!state.draft) return begin([k], move(k).name);
  if (!state.draft.items.some((t) => t.key === k))
    state.draft.items.push({ key: k, sets: [] });
  save();
  go("workout");
  $("#m-" + k)?.scrollIntoView({ block: "center" });
}
function exerciseSteps(exercise) {
  return (
    '<p class="caption">' +
    E(exercise.muscle) +
    " · " +
    E(machine(exercise.id).name) +
    (exercise.level ? " · " + E(exercise.level) : "") +
    '</p><ol class="steps">' +
    exercise.steps.map((step) => "<li>" + E(step) + "</li>").join("") +
    "</ol>"
  );
}
function catalogPage() {
  return (
    title("Exercises", "", B("train", "Workout", "ChevronLeft")) +
    catalogControls(browsing, "browse")
  );
}
function catalogControls(filters, scope) {
  const availableEquipment = visibleEquipment();
  const list = findExercises({ ...filters, availableEquipment });
  const field = ' id="' + scope;
  return (
    '<section class="catalog" data-scope="' +
    scope +
    '"><div class="catalog-tools">' +
    gymControl(scope === "pick") +
    '<label class="search">' +
    I("Search") +
    "<input" +
    field +
    'Query" class="catalog-query" type="search" placeholder="Search exercises" aria-label="Search exercises" value="' +
    E(filters.query) +
    '"></label>' +
    '<div class="catalog-filter"><label>Equipment<select' +
    field +
    'Gear" class="catalog-gear">' +
    options(
      [
        ["", availableEquipment ? "All in this setup" : "All equipment"],
        ...equipmentOptions(availableEquipment).map((m) => [
          m.id,
          equipmentLabel(m.id),
        ]),
      ],
      filters.equipment,
    ) +
    '</select></label><details class="muscles"><summary>' +
    I("SlidersHorizontal") +
    '<span class="muscle-summary">' +
    muscleLabel(filters) +
    '</span></summary><div class="muscle-options">' +
    muscleRegions
      .map(
        ([region, names]) =>
          "<fieldset><legend>" +
          region +
          "</legend><div>" +
          names
            .map(
              (name) =>
                '<label><input type="checkbox" class="muscle-check" value="' +
                E(name) +
                '" ' +
                (filters.muscles.includes(name) ? "checked" : "") +
                "><span>" +
                E(name) +
                "</span></label>",
            )
            .join("") +
          "</div></fieldset>",
      )
      .join("") +
    B("clearMuscles", "Clear muscles", "X", "link") +
    "</div></details></div></div>" +
    '<div class="caption result-count" role="status">' +
    qty(list.length, "result") +
    "</div>" +
    '<div class="catalog-results">' +
    exerciseResults(list, filters.limit, scope) +
    "</div></section>"
  );
}
function muscleLabel(filters) {
  return filters.muscles.length === 0
    ? "All muscles"
    : filters.muscles.length === 1
      ? E(filters.muscles[0])
      : filters.muscles.length + " muscle groups";
}
function exerciseResults(list, limit, scope) {
  if (!list.length)
    return (
      '<div class="empty"><p>No exercises match these filters.</p>' +
      B("clearExercises", "Clear filters", "X") +
      "</div>"
    );
  return (
    list
      .slice(0, limit)
      .map(
        (x) =>
          '<div class="entry catalog-entry">' +
          gear(x.id) +
          B(
            (scope === "pick" ? "add:" : "detail:") + x.key,
            "<span><b>" +
              E(x.name) +
              "</b><small>" +
              E(x.muscle) +
              " · " +
              E(equipmentLabel(x.id)) +
              "</small></span>",
            "",
            "link grow",
          ) +
          only(
            (scope === "pick" ? "help:" : "detail:") + x.key,
            scope === "pick" ? "Info" : "ChevronRight",
            "About " + x.name,
          ) +
          "</div>",
      )
      .join("") +
    (list.length > limit
      ? B("moreExercises", "Show more exercises", "Plus", "btn wide")
      : "")
  );
}
function updateCatalog(el, reset = true) {
  const filters = el.dataset.scope === "pick" ? pickerFilters : browsing;
  if (reset) filters.limit = 30;
  el.querySelector(".muscle-summary").innerHTML = muscleLabel(filters);
  const list = findExercises({
    ...filters,
    availableEquipment: visibleEquipment(),
  });
  el.querySelector(".result-count").textContent = qty(list.length, "result");
  el.querySelector(".catalog-results").innerHTML = exerciseResults(
    list,
    filters.limit,
    el.dataset.scope,
  );
}
function chooser() {
  Object.assign(pickerFilters, {
    query: "",
    equipment: "",
    muscles: [],
    limit: 30,
  });
  openExercisePicker();
}
function openExercisePicker() {
  modal("Add exercise", catalogControls(pickerFilters, "pick"));
}
const desc = (m, v) =>
  timed(m)
    ? time(v.n)
    : weighted(m)
      ? showW(v) +
        " " +
        unit() +
        (m.mode === "pair" ? " each" : "") +
        " × " +
        v.n +
        (m.mode === "side" ? " per side" : "")
      : qty(v.n, "rep");
function setRows(x, j) {
  let m = move(x.key);
  return x.sets
    .map(
      (v, i) =>
        '<div class="line setrow"><span class="serial">' +
        (i + 1) +
        '</span><b class="grow">' +
        desc(m, v) +
        "</b>" +
        only("repeat:" + j + ":" + i, "Repeat2", "Duplicate set") +
        only("editSet:" + j + ":" + i, "Pencil", "Edit set") +
        only("delSet:" + j + ":" + i, "X", "Delete set") +
        "</div>",
    )
    .join("");
}
function workoutView() {
  let d = state.draft;
  return (
    title(
      "Log workout",
      "Only recorded sets are saved to your history.",
      B("units", "Using " + unit(), "Scale"),
    ) +
    '<div class="config panel"><label>Workout name<input id="workname" maxlength="60" value="' +
    E(d.name) +
    '"></label><label>Date<input id="workdate" type="date" min="1900-01-01" max="' +
    day() +
    '" value="' +
    d.date +
    '"></label></div><div class="workgrid">' +
    d.items
      .map((x, i) => {
        let m = move(x.key),
          prev = logs()
            .filter((l) => l.id !== d.id && l.date <= d.date)
            .flatMap((l) => l.items)
            .find((t) => t.key === x.key);
        return (
          '<article id="m-' +
          m.key +
          '" class="panel"><div class="entry">' +
          gear(m.id) +
          '<div class="grow"><h3>' +
          E(m.name) +
          "</h3><small>" +
          targets(m) +
          " suggested</small></div>" +
          only("help:" + m.key, "CircleHelp", "Instructions") +
          only("delMove:" + i, "X", "Remove exercise") +
          "</div><p>" +
          E(m.how) +
          "</p>" +
          (m.steps.length > 1
            ? B("help:" + m.key, "Read instructions", "BookOpen", "link")
            : "") +
          hint(m) +
          (prev
            ? '<p class="prev">Previous · ' +
              prev.sets.map((s) => desc(m, s)).join(" / ") +
              "</p>"
            : "") +
          setRows(x, i) +
          B("editSet:" + i, "Add set", "Plus", "btn wide") +
          "</article>"
        );
      })
      .join("") +
    "</div>" +
    '<div class="tools">' +
    B("chooser", "Add exercise", "Plus") +
    B("cancel", "Discard", "", "link") +
    '</div><div class="sticky line"><b>' +
    qty(
      d.items.reduce((s, x) => s + x.sets.length, 0),
      "set",
    ) +
    " logged</b>" +
    B("finish", "Save workout", "Check", "primary") +
    "</div>"
  );
}
function setDialog(i, j) {
  const x = state.draft.items[i],
    m = move(x.key),
    v = x.sets[j] || x.sets.at(-1);
  modal(
    m.name,
    '<form id="setform">' +
      hint(m) +
      '<div class="config">' +
      (weighted(m)
        ? "<label>" +
          rules[m.mode][0] +
          " (" +
          unit() +
          ')<input required id="weight" inputmode="decimal" type="number" step="any" min="0.001" max="99999" value="' +
          (v ? Number(convert(v.w, v.u, unit()).toFixed(4)) : "") +
          '" placeholder="' +
          (unit() === "lb" ? "20" : "10") +
          '"></label>'
        : "") +
      "<label>" +
      (timed(m)
        ? "Time (m:ss)"
        : m.mode === "side"
          ? "Reps per side"
          : "Reps") +
      '<input id="n" required ' +
      (timed(m)
        ? 'placeholder="0:45" maxlength="8"'
        : 'type="number" step="1" min="1" max="99999" inputmode="numeric" placeholder="8"') +
      ' value="' +
      (v ? (timed(m) ? time(v.n) : v.n) : "") +
      '"></label></div><p id="math" aria-live="polite"></p><button class="primary wide">' +
      I("Check") +
      "Save set</button></form>",
  );
  const math = () => {
    let w = +$("#weight")?.value,
      n = +$("#n").value;
    $("#math").textContent =
      weighted(m) && w > 0
        ? (factor(m) === 2
            ? num(w * 2) +
              " " +
              unit() +
              " across both " +
              (m.mode === "side" ? "sides" : "hands") +
              " · "
            : "") +
          num(convert(w, unit(), unit() === "lb" ? "kg" : "lb")) +
          " " +
          (unit() === "lb" ? "kg" : "lb") +
          (factor(m) === 2 ? " each" : "") +
          (n > 0
            ? " · " + num(n * w * factor(m)) + " " + unit() + " volume"
            : "")
        : "";
  };
  $("#setform").oninput = math;
  math();
  $("#setform").onsubmit = (ev) => {
    ev.preventDefault();
    let n = $("#n").value.trim();
    if (timed(m)) {
      if (!/^\d{1,5}:[0-5]\d$/.test(n) || !+n.replace(":", "")) {
        $("#math").textContent = "Enter a time above zero, such as 1:05.";
        return;
      }
      let [a, b] = n.split(":");
      n = +a * 60 + +b;
    }
    let record = { n: +n, w: weighted(m) ? +$("#weight").value : 0, u: unit() };
    if (
      v &&
      weighted(m) &&
      record.w === Number(convert(v.w, v.u, unit()).toFixed(4))
    ) {
      record.w = v.w;
      record.u = v.u;
    }
    if (j == null) x.sets.push(record);
    else x.sets[j] = record;
    close();
    save();
    render();
    $("#m-" + m.key)?.scrollIntoView({ block: "nearest" });
  };
  ($("#weight") || $("#n")).focus();
}
function finish() {
  const d = state.draft;
  if (!$("#workdate").value || !$("#workdate").checkValidity())
    return toast("Enter a valid date through today.");
  const l = {
    ...d,
    name: d.name.trim() || "My workout",
    items: d.items.filter((x) => x.sets.length),
  };
  if (!l.items.length) return toast("Add a set before saving.");
  state.logs = [l, ...state.logs.filter((t) => t.id !== l.id)];
  state.draft = null;
  progressKey = l.items[0].key;
  metric = "best";
  save();
  go("progress");
  toast("Workout saved");
  if (state.logs.length === 1 && !tracking) consent();
}
const historyRow = (l) =>
  '<button data-a="log:' +
  l.id +
  '" class="history entry">' +
  I("Dumbbell") +
  '<div class="grow"><b>' +
  E(l.name) +
  "</b><small>" +
  fmtDate(l.date, true) +
  " · " +
  qty(l.items.length, "exercise") +
  " · " +
  qty(
    l.items.reduce((n, x) => n + x.sets.length, 0),
    "set",
  ) +
  "</small></div>" +
  I("ChevronRight") +
  "</button>";
function logDetail(l) {
  modal(
    l.name,
    "<p>" +
      fmtDate(l.date, true) +
      "</p>" +
      l.items
        .map(
          (x) =>
            "<h3>" +
            move(x.key).name +
            "</h3><p>" +
            x.sets.map((s) => desc(move(x.key), s)).join(" · ") +
            "</p>",
        )
        .join("") +
      '<div class="tools">' +
      B("editLog:" + l.id, "Edit", "Pencil") +
      B("again:" + l.id, "Repeat routine", "Repeat2") +
      B("deleteLog:" + l.id, "Delete", "Trash2", "link") +
      "</div>",
  );
}
function chart(list, label) {
  const min = Math.min(...list),
    max = Math.max(...list),
    w = 620,
    H = 145,
    y = (n) =>
      max === min ? H / 2 : 12 + ((max - n) / (max - min)) * (H - 24),
    x = (i) =>
      list.length === 1 ? 310 : 18 + (i * (w - 36)) / (list.length - 1);
  const points = list.map((v, i) => x(i) + "," + y(v)).join(" ");
  return (
    '<svg class="trend" viewBox="0 0 620 153" role="img" aria-label="' +
    E(label) +
    '">' +
    [12, 51, 91, 133]
      .map(
        (h) =>
          '<path d="M0 ' +
          h +
          'h620" stroke="#e6e3e1" stroke-dasharray="5 4"/>',
      )
      .join("") +
    '<polygon fill="#7b23370c" points="' +
    x(0) +
    ",144 " +
    points +
    " " +
    x(list.length - 1) +
    ',144"/><polyline fill="none" stroke="#7b2337" stroke-width="4" stroke-linejoin="round" points="' +
    points +
    '"/>' +
    list
      .map(
        (v, i) =>
          '<circle cx="' +
          x(i) +
          '" cy="' +
          y(v) +
          '" r="5" stroke="#fff" stroke-width="2" fill="#7b2337"><title>' +
          E(label[i] || String(v)) +
          "</title></circle>",
      )
      .join("") +
    "</svg>"
  );
}
const stats = (items) =>
  '<div class="stats">' +
  items
    .map(
      ([label, n]) => "<div><small>" + label + "</small><b>" + n + "</b></div>",
    )
    .join("") +
  "</div>";
function progress() {
  const history = logs(),
    opts = [...new Set(history.flatMap((l) => l.items.map((x) => x.key)))];
  if (!opts.includes(progressKey)) progressKey = opts[0];
  let m = move(progressKey);
  const top = title(
    "My progress",
    "Compare the same movement across your workouts.",
    B("quick", "Log workout", "Plus", "primary"),
  );
  if (!m)
    return (
      top +
      '<div class="panel start">' +
      I("TrendingUp") +
      "<h2>Set your baseline</h2><p>Save one workout for a starting point. Repeat an exercise to compare with your first and previous sessions.</p>" +
      B("builder", "Build a workout", "Dumbbell", "primary") +
      "</div>" +
      pt()
    );
  const types = [
    [
      "best",
      timed(m)
        ? "Longest set"
        : weighted(m)
          ? rules[m.mode][0] + " · heaviest"
          : "Most reps in a set",
    ],
    [
      "total",
      timed(m) ? "Total duration" : weighted(m) ? "Total volume" : "Total reps",
    ],
  ];
  const records = history
    .slice()
    .reverse()
    .flatMap((l) => {
      const x = l.items.find((x) => x.key === m.key);
      if (!x) return [];
      const nums = x.sets.map((v) =>
        weighted(m)
          ? metric === "best"
            ? convert(v.w, v.u, unit())
            : volume(m, v, unit())
          : v.n,
      );
      return [
        {
          date: l.date,
          n:
            metric === "best"
              ? Math.max(...nums)
              : nums.reduce((a, b) => a + b, 0),
          id: l.id,
        },
      ];
    });
  const a = records.map((r) => r.n),
    last = a.at(-1),
    fmt = (n) =>
      timed(m) ? time(n) : num(n) + (weighted(m) ? " " + unit() : " reps");
  const diff = (n) =>
    n == null
      ? "—"
      : Math.abs(n - last) < 0.005
        ? "No change"
        : (last > n ? "+" : "−") + fmt(Math.abs(n - last));
  return (
    top +
    '<article class="panel"><div class="config"><label>Exercise<select id="metricMove">' +
    options(
      opts.map((k) => [k, move(k).name]),
      progressKey,
    ) +
    '</select></label><label>Measure<select id="metric">' +
    options(types, metric) +
    "</select></label></div>" +
    stats([
      ["Latest", fmt(last)],
      ["Best", fmt(Math.max(...a))],
      ["Since first", a.length > 1 ? diff(a[0]) : "Baseline"],
      ["Since previous", diff(a.at(-2))],
    ]) +
    chart(
      a,
      records.map((r) => fmtDate(r.date, true) + " · " + fmt(r.n)),
    ) +
    '<div class="line caption"><span>' +
    fmtDate(records[0].date, true) +
    "</span><span>By session</span><span>" +
    fmtDate(records.at(-1).date, true) +
    "</span></div>" +
    hint(m) +
    "<details><summary>All " +
    E(m.name) +
    " results</summary>" +
    records
      .slice()
      .reverse()
      .map(
        (r) =>
          '<button class="line history" data-a="log:' +
          r.id +
          '">' +
          fmtDate(r.date, true) +
          "<b>" +
          fmt(r.n) +
          "</b></button>",
      )
      .join("") +
    "</details></article>" +
    pt() +
    head("Workout history") +
    history.map(historyRow).join("")
  );
}
function pt() {
  return (
    '<a class="entry panel" href="./pt.html">' +
    I("Trophy") +
    '<span class="grow"><b>PT test log</b><small>Track practice and test-day results separately</small></span>' +
    I("ChevronRight") +
    "</a>"
  );
}
let tracking = null,
  seen = "",
  summary = null,
  busy = false;
try {
  tracking = localStorage.getItem("upd-count");
  seen = localStorage.getItem("upd-seen") || "";
} catch {}
const utc = () => new Date().toISOString().slice(0, 10);
async function send(method, token) {
  const r = await fetch("./api/usage", {
    method,
    credentials: "same-origin",
    cache: "no-store",
    headers: { "X-Wellness": "1" },
    body: token,
  });
  if (!r.ok || !(await r.json()).saved) throw Error();
}
async function countVisit() {
  if (!tracking || seen === utc() || busy || document.hidden) return;
  busy = true;
  try {
    await send("POST", tracking);
    seen = utc();
    localStorage.setItem("upd-seen", seen);
  } catch {
  } finally {
    busy = false;
  }
  if (page === "usage") render();
}
function usage() {
  return (
    title(
      "Participation",
      "Optional usage counts for this installation of the app.",
      B("refresh", "Refresh", "RefreshCw"),
    ) +
    '<div class="panel line"><div class="grow"><h3>Count my visits · ' +
    (tracking ? "On" : "Off") +
    "</h3><p>" +
    (tracking
      ? seen === utc()
        ? "Counted today."
        : "Waiting for a connection to the reporting service."
      : "Off by default. Workouts stay on your device.") +
    "</p></div>" +
    B("consent", tracking ? "Manage" : "Review & opt in", "ShieldCheck") +
    '</div><div id="report" aria-live="polite"><p class="caption">Loading totals…</p></div>' +
    head("What these numbers mean") +
    '<div class="panel prose"><p>A visit means opening or returning to the app on a UTC day. One browser counts once that day. A returning device was active on at least two days in the last 28 days.</p><p>These are estimates of opt-in browser installations. Multiple devices or clearing storage can increase counts. Offline visits may be missed. These counts do not verify employees, time spent or workouts completed.</p><p>People with access to this site can view the totals. No individual records appear here. The hosting service can process connection and account information when serving the site.</p></div>'
  );
}
async function report() {
  const el = $("#report");
  summary = null;
  try {
    const r = await fetch("./api/usage", { cache: "no-store" });
    if (!r.ok) throw Error();
    const data = await r.json();
    if (!Array.isArray(data.daily)) throw Error();
    if (el !== $("#report")) return;
    summary = data;
    const days = Array.from({ length: 28 }, (_, i) =>
        new Date(Date.parse(data.from) + i * 86400000)
          .toISOString()
          .slice(0, 10),
      ),
      nums = days.map((d) => data.daily.find((v) => v.day === d)?.n || 0);
    el.innerHTML =
      head("Last 28 days", B("csv", "Export CSV", "FileDown")) +
      '<div class="panel"><p>' +
      fmtDate(data.from, true) +
      " – " +
      fmtDate(data.to, true) +
      " · UTC</p>" +
      stats([
        ["Active devices", data.active],
        ["Active in 7 days", data.weekly],
        ["Returning devices", data.returning],
        ["Avg. days active", data.active ? num(data.days / data.active) : "—"],
      ]) +
      '<h3>Daily active devices</h3><div class="bars">' +
      nums
        .map(
          (n, i) =>
            '<span title="' +
            days[i] +
            " · " +
            n +
            '" style="height:' +
            Math.max(1, (n / Math.max(1, ...nums)) * 100) +
            '%"></span>',
        )
        .join("") +
      '</div><div class="line caption">' +
      fmtDate(data.from) +
      "<span>Peak · " +
      Math.max(...nums) +
      "</span>" +
      fmtDate(data.to) +
      "</div><details><summary>View daily totals</summary>" +
      days
        .map(
          (d, i) =>
            '<div class="line">' +
            fmtDate(d, true) +
            "<b>" +
            nums[i] +
            "</b></div>",
        )
        .join("") +
      "</details></div>";
  } catch {
    el.innerHTML =
      '<div class="panel"><h3>Report unavailable</h3><p>Connect to a deployment with the participation service enabled. You can keep logging offline.</p></div>';
  }
}
function consent() {
  modal(
    "Optional participation count",
    '<p>Participation is voluntary. Your log works either way.</p><p>If enabled, this app sends a random browser ID once per active day to the reporting service. It stores a hash of the ID with a UTC date. It removes days outside the last 28 on the next request.</p><p>The count includes no exercise details, names, steps or scores. The site host may process ordinary connection data. Aggregate counts and daily totals are visible to everyone with site access, including for small groups.</p><p>You can stop anytime. Remove counts before clearing your browser to keep the deletion option available.</p><div class="tools">' +
      (tracking
        ? B("optout", "Stop counting") +
          B("forget", "Stop & remove counts", "Trash2", "primary")
        : B("optin", "Count my active days", "Check", "primary") +
          B("close", "Keep off")) +
      '</div><p role="alert" id="status"></p>',
  );
}
async function toggleCount(action) {
  if (busy) {
    $("#status").textContent = "Please wait until the current check finishes.";
    return;
  }
  busy = true;
  try {
    if (action === "optin") {
      const token = id().replaceAll("-", "");
      localStorage.setItem("upd-count", token);
      try {
        await send("POST", token);
      } catch {
        localStorage.removeItem("upd-count");
        throw Error();
      }
      tracking = token;
      seen = utc();
      localStorage.setItem("upd-seen", seen);
    } else {
      if (action === "forget") await send("DELETE", tracking);
      localStorage.removeItem("upd-count");
      localStorage.removeItem("upd-seen");
      tracking = null;
      seen = "";
    }
    close();
    render();
    toast(
      tracking
        ? "Participation counting enabled"
        : "Participation counting off",
    );
  } catch {
    const msg =
      "No change confirmed. Check storage and your connection, then retry.";
    if ($("#status")) $("#status").textContent = msg;
    else toast(msg);
  } finally {
    busy = false;
  }
}
function download(name, s, type = "application/json") {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([s], { type }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
function exportCSV() {
  if (!summary) return;
  const a = summary,
    rows = [
      [
        "Period start UTC",
        "Through UTC",
        "28-day devices",
        "7-day devices",
        "Returning devices",
        "Device days",
        "Average active days",
      ],
      [
        a.from,
        a.to,
        a.active,
        a.weekly,
        a.returning,
        a.days,
        a.active ? (a.days / a.active).toFixed(2) : "",
      ],
      [],
      ["Day UTC", "Active opt-in browsers"],
    ];
  for (let i = 0; i < 28; i++) {
    const d = new Date(Date.parse(a.from) + i * 86400000)
      .toISOString()
      .slice(0, 10);
    rows.push([d, a.daily.find((x) => x.day === d)?.n || 0]);
  }
  download(
    "participation-" + a.to + ".csv",
    rows.map((r) => r.join(",")).join("\r\n"),
    "text/csv",
  );
}
function settings() {
  modal(
    "Settings",
    '<div class="tools">' +
      B("units", "Units · " + unit(), "Scale") +
      B("goal", "Goal · " + state.goal + " days", "Target") +
      B("guide", "Logging guide", "BookOpen") +
      '</div><label>Appearance<select id="theme">' +
      options(
        [
          ["system", "Use device setting"],
          ["light", "Light"],
          ["dark", "Dark"],
        ],
        document.documentElement.dataset.theme,
      ) +
      "</select></label><h3>Install on your phone</h3><p>On iPhone, open in Safari and choose Share → Add to Home Screen. On Android, open the browser menu and choose Install app or Add to Home screen. Open it online once before using it offline.</p><h3>Local workout data</h3><p>Logs, routines and gym setups stay in this browser. Clearing site data, using another browser or changing phones can lose them. Keep your backup private. PT tests have separate backups in the PT log.</p>" +
      B("backup", "Save workout backup", "Download", "btn wide") +
      '<label>Restore workout backup<input type="file" id="restore" accept=".json,application/json"></label><p id="issue" role="alert"></p>' +
      B("erase", "Clear workouts & routines", "Trash2", "link") +
      "<h3>About</h3><p>UPD Wellness Log 1.2 · Independent pilot. No automatic health imports. Participation reporting is optional. Use a personal device and protect it with a passcode.</p>" +
      B("usage", "Participation settings", "Users", "link") +
      '<p id="offline"></p>' +
      B("check", "Check for updates", "RefreshCw", "btn"),
  );
  offlineStatus();
}
async function offlineStatus() {
  let ok = false;
  try {
    ok = !!(await caches.match(new URL("./offline.html", location.href)));
  } catch {}
  if ($("#offline"))
    $("#offline").textContent = ok
      ? "Offline copy available on this device."
      : "Offline copy not ready. Stay online until setup completes.";
}
function confirmIt(title, text, label, fn) {
  modal(
    title,
    "<p>" +
      E(text) +
      '</p><div class="tools">' +
      B("close", "Cancel") +
      '<button id="sure" class="primary">' +
      label +
      "</button></div>",
  );
  $("#sure").onclick = () => {
    close();
    fn();
    save();
    render();
  };
}
function editLog(l) {
  if (state.draft) return toast("Finish the open workout before editing.");
  state.draft = structuredClone(l);
  save();
  go("workout");
}
document.addEventListener("input", (ev) => {
  const t = ev.target;
  if (t.id === "term") {
    term = t.value;
    $("#tiles").innerHTML = results();
  }
  if (t.classList.contains("catalog-query")) {
    const catalog = t.closest(".catalog");
    (catalog.dataset.scope === "pick" ? pickerFilters : browsing).query =
      t.value;
    updateCatalog(catalog);
  }
  if (t.id === "convert") calc();
  if (t.id === "workname") {
    state.draft.name = t.value;
    save();
  }
  if (t.id === "workdate" && t.value && t.checkValidity()) {
    state.draft.date = t.value;
    save();
  }
});
document.addEventListener("change", async (ev) => {
  const target = ev.target;
  const { id, value, files } = target;
  if (target.matches(".gym-select")) {
    setActiveGym(value);
    if (target.closest("dialog")) {
      openExercisePicker();
      $("dialog .gym-select").focus();
    } else {
      render();
      $("main .gym-select")?.focus();
    }
  }
  if (target.matches(".catalog-gear,.muscle-check")) {
    const catalog = target.closest(".catalog");
    const filters = catalog.dataset.scope === "pick" ? pickerFilters : browsing;
    if (target.matches(".catalog-gear")) filters.equipment = value;
    else
      filters.muscles = [
        ...catalog.querySelectorAll(".muscle-check:checked"),
      ].map((input) => input.value);
    updateCatalog(catalog);
  }
  if (id === "theme") setTheme(value);
  if (id === "focus") focus = value;
  if (id === "amount") amount = +value;
  if (id === "metricMove") {
    progressKey = value;
    metric = "best";
    render();
  }
  if (id === "metric") {
    metric = value;
    render();
  }
  if (id === "restore" && files[0]) {
    try {
      if (files[0].size > 12000000) throw Error();
      const s = JSON.parse(await files[0].text());
      if (
        !valid(s) ||
        [...s.logs, ...s.plans, ...(s.draft ? [s.draft] : [])].some(
          (v) => !/^[a-f0-9-]{36}$/.test(v.id),
        )
      )
        throw Error();
      confirmIt(
        "Restore workouts?",
        qty(s.logs.length, "workout") +
          " will replace the current workout log, plans, gym setups and preferences.",
        "Restore",
        () => {
          state = { ...fresh(), ...s };
          applyGymFilters();
          damaged = false;
          page = "home";
        },
      );
    } catch {
      $("#issue").textContent =
        "Choose a valid UPD workout backup under 12 MB.";
    }
  }
});
document.addEventListener("click", (ev) => {
  const el = ev.target.closest("[data-a]");
  if (!el) return;
  const [action, k, j] = el.dataset.a.split(":"),
    d = state.draft,
    l = state.logs.find((x) => x.id === k);
  if (tabs.some((t) => t[0] === action)) return go(action);
  switch (action) {
    case "gymSetups":
      returnToPicker = k === "pick";
      if (state.gymSetups.length) gymManager();
      else gymEditor();
      break;
    case "gymEdit":
      gymEditor(k);
      break;
    case "gymBack":
      if (state.gymSetups.length) gymManager();
      else finishGymDialog();
      break;
    case "gymDone":
      finishGymDialog();
      break;
    case "gymUse":
      setActiveGym(k || "");
      finishGymDialog();
      break;
    case "gymDelete": {
      const setup = state.gymSetups.find((entry) => entry.id === k);
      modal(
        "Delete gym setup?",
        "<p>Remove " +
          E(setup.name) +
          ' from your saved setups? Your workouts and progress are kept.</p><div class="tools">' +
          B("gymBack", "Cancel") +
          B("gymRemove:" + k, "Delete setup", "Trash2", "primary") +
          "</div>",
      );
      break;
    }
    case "gymRemove":
      state.gymSetups = state.gymSetups.filter((setup) => setup.id !== k);
      if (state.activeGym === k) setActiveGym("");
      else save();
      finishGymDialog();
      break;
    case "addCustomGear":
      $("#gym-custom").insertAdjacentHTML("beforeend", customEquipmentRow());
      $("#gym-custom").lastElementChild.querySelector("input").focus();
      break;
    case "removeCustomGear":
      el.closest(".gym-custom-row").remove();
      break;
    case "catalogGear":
      if (visibleEquipment() && !visibleEquipment().includes(k))
        setActiveGym("");
      Object.assign(browsing, {
        query: "",
        equipment: k,
        muscles: [],
        limit: 30,
      });
      go("catalog");
      break;
    case "catalog":
    case "library":
    case "builder":
    case "progress":
    case "usage":
      go(action);
      break;
    case "moreExercises":
    case "clearMuscles":
    case "clearExercises": {
      const catalog = el.closest(".catalog");
      const filters =
        catalog.dataset.scope === "pick" ? pickerFilters : browsing;
      if (action === "moreExercises") {
        const firstNew = filters.limit;
        filters.limit += 30;
        updateCatalog(catalog, false);
        catalog.querySelectorAll(".catalog-entry .link")[firstNew]?.focus();
      } else {
        filters.muscles = [];
        catalog
          .querySelectorAll(".muscle-check")
          .forEach((x) => (x.checked = false));
        if (action === "clearExercises") {
          filters.query = "";
          filters.equipment = "";
          catalog.querySelector(".catalog-query").value = "";
          catalog.querySelector(".catalog-gear").value = "";
        }
        updateCatalog(catalog);
      }
      break;
    }
    case "copyTag": {
      const text = $("#tagUrl");
      const manual = () => {
        text.select();
        el.textContent = "Link selected. Use Copy.";
      };
      if (navigator.clipboard)
        navigator.clipboard
          .writeText(text.value)
          .then(() => (el.textContent = "Copied"))
          .catch(manual);
      else manual();
      break;
    }
    case "close":
      close();
      break;
    case "settings":
      settings();
      break;
    case "units":
      units();
      break;
    case "unit":
      state.unit = k;
      save();
      render();
      units();
      break;
    case "goal":
      modal(
        "Weekly goal",
        '<p>Choose how many days per week you want to log a workout. Multiple workouts on one day count once.</p><label>Days per week<select id="days">' +
          options(
            Array.from({ length: 7 }, (_, i) => [i + 1, i + 1]),
            state.goal,
          ) +
          "</select></label>" +
          B("setgoal", "Save goal", "Check", "primary wide"),
      );
      break;
    case "setgoal":
      state.goal = +$("#days").value;
      save();
      close();
      render();
      break;
    case "guide":
      guide();
      break;
    case "filter":
      filter = k;
      render();
      break;
    case "clear":
      chosen = [];
      render();
      break;
    case "machine":
      equip(k);
      break;
    case "detail":
      details(k);
      break;
    case "help": {
      const m = move(k);
      modal(
        m.name,
        '<div class="visual">' +
          gear(m.id) +
          "</div>" +
          exerciseSteps(m) +
          hint(m) +
          (state.draft
            ? B("add:" + k, "Add exercise", "Plus", "primary wide") +
              B(
                "chooser",
                "Back to exercise picker",
                "ChevronLeft",
                "link wide",
              )
            : "") +
          B("guide", "Logging guide", "BookOpen", "link"),
      );
      break;
    }
    case "toggle":
      chosen = chosen.includes(k)
        ? chosen.filter((x) => x !== k)
        : [...chosen, k];
      el.setAttribute("aria-pressed", chosen.includes(k));
      el.closest(".tile").classList.toggle("selected", chosen.includes(k));
      el.querySelector("i").innerHTML = I(
        chosen.includes(k) ? "Check" : "Plus",
      );
      $("#selected").textContent = chosen.length + " selected";
      break;
    case "choose":
      if (visibleEquipment() && !visibleEquipment().includes(k))
        setActiveGym("");
      if (!chosen.includes(k)) chosen.push(k);
      go("builder");
      break;
    case "generate":
    case "shuffle": {
      if (!chosen.length)
        return toast("Select equipment or No equipment first.");
      variation = action === "shuffle" ? variation + 1 : 0;
      const list = build(chosen, focus, amount, variation).map((x) => x.key);
      if (!list.length)
        return toast(
          "No match for this focus. Add equipment or choose Full body.",
        );
      if (action === "shuffle" && list.join() === preview.join()) {
        if (list.length < 2)
          return toast("Choose more equipment for additional options.");
        list.push(list.shift());
      }
      preview = list;
      go("preview");
      break;
    }
    case "drop":
      preview.splice(+k, 1);
      if (!preview.length) go("builder");
      else render();
      break;
    case "savePlan":
      modal(
        "Save routine",
        '<label>Routine name<input maxlength="55" id="planname" value="' +
          E(focus) +
          ' workout"></label>' +
          B("saveRoutine", "Save routine", "Check", "primary wide"),
      );
      break;
    case "saveRoutine": {
      let name = $("#planname").value.trim();
      if (!name) return $("#planname").focus();
      state.plans.unshift({
        name,
        id: id(),
        items: preview.map((key) => ({ key, sets: [] })),
      });
      close();
      save();
      toast("Saved under Overview");
      break;
    }
    case "plan": {
      let p = state.plans[k];
      begin(
        p.items.map((x) => x.key),
        p.name,
      );
      break;
    }
    case "removePlan":
      confirmIt("Delete routine?", state.plans[k].name, "Remove", () =>
        state.plans.splice(+k, 1),
      );
      break;
    case "start":
      begin(preview, focus + " workout");
      break;
    case "quick":
      if (d) go("workout");
      else begin();
      break;
    case "resume":
      go("workout");
      break;
    case "chooser":
      chooser();
      break;
    case "add":
      add(k);
      break;
    case "delMove":
      if (d.items[k].sets.length)
        confirmIt(
          "Remove exercise?",
          "This also removes its sets.",
          "Remove",
          () => d.items.splice(+k, 1),
        );
      else {
        d.items.splice(+k, 1);
        save();
        render();
      }
      break;
    case "editSet":
      setDialog(+k, j == null ? null : +j);
      break;
    case "repeat":
      d.items[k].sets.push({ ...d.items[k].sets[j] });
      save();
      render();
      break;
    case "delSet":
      confirmIt(
        "Delete set?",
        "This removes one set from this attempt.",
        "Delete",
        () => d.items[k].sets.splice(+j, 1),
      );
      break;
    case "cancel":
      confirmIt(
        "Discard draft?",
        "Your previously saved workouts will stay unchanged.",
        "Discard",
        () => {
          state.draft = null;
          page = "home";
        },
      );
      break;
    case "finish":
      finish();
      break;
    case "log":
      logDetail(l);
      break;
    case "editLog":
      close();
      editLog(l);
      break;
    case "again":
      begin(
        l.items.map((x) => x.key),
        l.name,
      );
      break;
    case "deleteLog":
      confirmIt(
        "Delete saved workout?",
        l.name + " · " + fmtDate(l.date, true),
        "Delete",
        () => {
          state.logs = state.logs.filter((x) => x.id !== k);
          if (d?.id === k) state.draft = null;
        },
      );
      break;
    case "refresh":
      render();
      break;
    case "csv":
      exportCSV();
      break;
    case "consent":
      consent();
      break;
    case "optin":
    case "optout":
    case "forget":
      toggleCount(action);
      break;
    case "backup":
      download("UPD-workouts-" + day() + ".json", JSON.stringify(state));
      break;
    case "erase":
      confirmIt(
        "Clear this log?",
        "Removes workouts, drafts and routines on this browser. PT results and participation settings are separate.",
        "Clear log",
        () => {
          state = {
            ...fresh(),
            gymSetups: state.gymSetups,
            activeGym: state.activeGym,
          };
          applyGymFilters();
          page = "home";
          damaged = false;
        },
      );
      break;
    case "check": {
      const out = $("#offline");
      navigator.serviceWorker
        ?.getRegistration()
        .then(async (r) => {
          if (!r) throw Error();
          await r.update();
          out.textContent =
            r.waiting || r.installing
              ? "An update is available. Close settings to apply."
              : "Checked for updates. " + out.textContent;
        })
        .catch(() => (out.textContent = "Update check unavailable."));
      break;
    }
    case "upgrade":
      if (update) {
        save();
        navigator.serviceWorker.addEventListener(
          "controllerchange",
          () => location.reload(),
          { once: true },
        );
        update.postMessage("activate");
      }
      break;
  }
});
function checkMachineLink() {
  const key = location.hash.match(/^#equipment\/([a-z]+)$/)?.[1];
  if (key && machine(key)) {
    go("library");
    equip(key);
    history.replaceState(null, "", location.pathname + location.search);
  }
}
render();
checkMachineLink();
window.addEventListener("hashchange", checkMachineLink);
countVisit();
window.addEventListener("online", countVisit);
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) countVisit();
});
if ("serviceWorker" in navigator)
  navigator.serviceWorker
    .register("./sw.js", { updateViaCache: "none" })
    .then((r) => {
      const offer = () => {
        if (r.waiting && navigator.serviceWorker.controller) {
          update = r.waiting;
          $("#upgrade").innerHTML = B(
            "upgrade",
            "Update & reload",
            "RefreshCw",
            "primary",
          );
        }
      };
      offer();
      r.addEventListener("updatefound", () => {
        r.installing?.addEventListener("statechange", offer);
      });
    })
    .catch(() => {});
