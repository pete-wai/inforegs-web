// The only system here is the standalone example. No evidence leaves the tab.
const root = document.querySelector(".rmf");
const { version, plan, phase } = root.dataset;
const rows = [...root.querySelectorAll(".control-row")];
const filters = root.querySelector(".filters");

function filterControls() {
  const query = filters.querySelector("input");
  const family = filters.querySelector("#family");
  const overlap = filters.querySelector("#overlap");
  const count = root.querySelector(".result-count");
  const index = rows.map((row) => ({
    row,
    text: (
      row.id +
      " " +
      row.querySelector("summary").textContent
    ).toLowerCase(),
    tags: row.dataset.tags.split(" "),
  }));
  function update() {
    const q = query.value.trim().toLowerCase();
    let controls = 0,
      tasks = 0;
    for (const { row, text, tags } of index) {
      row.hidden = !(
        text.includes(q) &&
        (!family.value || row.dataset.family === family.value) &&
        (!overlap.value || tags.includes(overlap.value))
      );
      if (!row.hidden) {
        controls++;
        tasks += Number(row.dataset.count);
      }
    }
    count.textContent =
      controls === 0
        ? "No matches. Try a shorter search or clear filters."
        : controls +
          " controls · " +
          tasks.toLocaleString("en-US") +
          " matching tasks";
  }
  filters.hidden = false;
  filters.addEventListener("input", update);
  const clear = () => {
    query.value = family.value = overlap.value = "";
    update();
  };
  filters.querySelector("button").onclick = () => {
    clear();
    query.focus();
  };
  update();
  function reveal() {
    const item = document.getElementById(location.hash.slice(1));
    const row = item?.closest(".control-row");
    if (!row) return;
    if (row.hidden) clear();
    row.open = true;
    item.scrollIntoView({ block: "start" });
  }
  addEventListener("hashchange", reveal);
  root.addEventListener("click", (event) => {
    const a = event.target.closest("a");
    if (a?.pathname === location.pathname && a.hash && a.hash === location.hash)
      reveal();
  });
  reveal();
}
function progress() {
  const line = root.querySelector(".progress-line");
  const output = line.querySelector("[data-progress]");
  const ticks = [...root.querySelectorAll("[data-work]")];
  const decisions = [...root.querySelectorAll("[data-decision]")];
  const storageKey = ["inforegs", "standalone", version, plan, phase].join(":");
  const key = (input) =>
    (input.closest(".control-row")?.id || "system") +
    "/" +
    (input.dataset.work || "scope");
  let record = {},
    temporary = false;
  try {
    record = JSON.parse(sessionStorage.getItem(storageKey)) || {};
  } catch {
    temporary = true;
  }
  function update() {
    const reviewed = ticks.filter((t) => t.checked).length;
    output.textContent =
      reviewed.toLocaleString("en-US") +
      " of " +
      ticks.length.toLocaleString("en-US") +
      " reviewed" +
      (temporary ? " · Progress lost on reload" : "");
  }
  function save() {
    try {
      sessionStorage.setItem(storageKey, JSON.stringify(record));
    } catch {
      temporary = true;
    }
    update();
  }
  function restore() {
    for (const input of ticks) input.checked = record[key(input)] === true;
    for (const input of decisions) input.value = record[key(input)] || "";
    update();
  }
  for (const input of [...ticks, ...decisions]) {
    input.closest("label").hidden = false;
    input.onchange = () => {
      const value = input.type === "checkbox" ? input.checked : input.value;
      if (value) record[key(input)] = value;
      else delete record[key(input)];
      save();
    };
  }
  line.hidden = false;
  line.querySelector("button").onclick = () => {
    if (
      !confirm(
        "Clear review marks and scope choices for this phase and profile in this tab?",
      )
    )
      return;
    record = {};
    restore();
    save();
  };
  restore();
}
if (phase) progress();
if (filters) filterControls();
