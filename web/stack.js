const selector = document.querySelector("#register-source");
const register = document.querySelector("#requirement-register");
const rows = [...register.querySelectorAll("[data-stack-activity]")];
const clear = document.querySelector("#reset-register");
const tools = document.querySelector(".stack-tools");
const validSources = new Set([...selector.options].map(option => option.value));

function showSource(source) {
  selector.value = validSources.has(source) ? source : "";
  let count = 0;
  for (const row of rows) {
    row.hidden = Boolean(selector.value && !row.dataset.stackActivity.split(" ").includes(selector.value));
    if (!row.hidden) count++;
  }
  for (const item of document.querySelectorAll("[data-atlas-docs]")) {
    item.hidden = Boolean(selector.value && !item.dataset.atlasDocs.split(" ").includes(selector.value));
  }
  for (const link of document.querySelectorAll("[data-overview-activity]")) {
    link.classList.toggle("outside-filter", document.getElementById(link.hash.slice(1)).hidden);
  }
  clear.hidden = !selector.value;
  document.querySelector("#register-status").textContent = `${count} of ${rows.length} activities`;
}

function selectSource(source, scroll) {
  const url = new URL(location.href);
  if (source) url.searchParams.set("source", source);
  else url.searchParams.delete("source");
  url.hash = "activity-atlas";
  history.pushState(null, "", url);
  showSource(source);
  if (scroll) {
    tools.scrollIntoView();
    selector.focus({preventScroll: true});
  }
}

for (const link of document.querySelectorAll("[data-stack-source]")) {
  link.addEventListener("click", event => {
    if (event.ctrlKey || event.shiftKey || event.metaKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    selectSource(link.dataset.stackSource, true);
  });
}

function restore() {
  const url = new URL(location.href);
  const target = document.getElementById(url.hash.slice(1));
  const source = url.searchParams.get("source");
  const conflicts = target?.dataset.stackActivity && !target.dataset.stackActivity.split(" ").includes(source);
  showSource(conflicts ? "" : source);
}
for (const link of document.querySelectorAll("[data-show-all], .stack-counts a[href='#activity-atlas']")) {
  link.addEventListener("click", event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    selectSource("", true);
  });
}
selector.addEventListener("change", () => selectSource(selector.value, false));
clear.addEventListener("click", () => selectSource("", true));
window.addEventListener("popstate", restore);
window.addEventListener("hashchange", restore);
tools.hidden = false;
restore();

const overview = document.querySelector(".stack-overview");
const note = overview.querySelector("[data-overview-label]");
const hint = note.textContent;
for (const link of overview.querySelectorAll("[data-overview-activity]")) {
  const describe = () => { note.textContent = link.getAttribute("aria-label"); };
  link.addEventListener("focus", describe);
  link.addEventListener("pointerenter", describe);
  link.addEventListener("click", event => {
    if (event.ctrlKey || event.shiftKey || event.metaKey || event.altKey) return;
    const target = document.getElementById(link.hash.slice(1));
    if (!target.hidden) return;
    const url = new URL(location.href);
    if (url.searchParams.has("source")) {
      url.searchParams.delete("source");
      event.preventDefault();
      url.hash = link.hash;
      history.pushState(null, "", url);
      showSource("");
      target.scrollIntoView();
      target.querySelector("h3 a").focus({preventScroll: true});
    }
  });
}
overview.addEventListener("pointerleave", () => { if (!overview.contains(document.activeElement)) note.textContent = hint; });
overview.addEventListener("focusout", event => { if (!overview.contains(event.relatedTarget)) note.textContent = hint; });
