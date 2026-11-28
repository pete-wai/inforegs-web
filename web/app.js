const form = document.querySelector("form.search");
if (form) {
  const input = form.querySelector("input");
  const rows = [...document.querySelectorAll(".result")];
  const normalize = (s) =>
    s
      .toLocaleLowerCase()
      .normalize("NFKC")
      .replace(/[^\p{L}\p{N}]+/gu, " ")
      .trim();
  const texts = rows.map((row) =>
    normalize(row.textContent + " " + row.dataset.terms),
  );
  function filter(updateAddress) {
    const query = normalize(input.value);
    const terms = query.split(/\s+/).filter(Boolean);
    let count = 0;
    rows.forEach((row, i) => {
      row.hidden = !terms.every((t) => texts[i].includes(t));
      if (!row.hidden) count++;
      for (const passage of row.querySelectorAll(".passage-hit")) {
        const passageText = normalize(passage.textContent);
        passage.hidden =
          !query || !terms.every((term) => passageText.includes(term));
      }
    });
    document.querySelector("#count").textContent = count
      ? count + " result" + (count === 1 ? "" : "s")
      : "No matching results. Try a shorter citation or a different term.";
    if (updateAddress) {
      const url = new URL(location.href);
      if (input.value.trim()) url.searchParams.set("q", input.value.trim());
      else url.searchParams.delete("q");
      history.replaceState(null, "", url);
    }
  }
  input.value = new URL(location.href).searchParams.get("q") || "";
  filter(false);
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    filter(true);
  });
  input.addEventListener("input", () => filter(true));
}
const pathSelector = document.querySelector("#map-path");
if (pathSelector) {
  const displayPath = () => {
    for (const panel of document.querySelectorAll(".map-panel"))
      panel.hidden = panel.id !== pathSelector.value;
  };
  pathSelector.addEventListener("change", displayPath);
  displayPath();
}

// The lines are decorative: the source names, relations and destinations remain
// ordinary text and links. The CSS connectors remain available without script.
if (pathSelector && window.ResizeObserver) {
  const ns = 'http://www.w3.org/2000/svg';
  let scheduled = false;
  function drawRelationships() {
    scheduled = false;
    const panel = document.querySelector('.map-panel:not([hidden])');
    if (!panel) return;
    const diagram = panel.querySelector('.diagram');
    const svg = diagram.querySelector('.relationship-lines');
    const nodes = [...diagram.querySelectorAll('.node')];
    const bounds = diagram.getBoundingClientRect();
    if (!svg || nodes.length < 3 || !bounds.width || !bounds.height) return;
    const boxes = nodes.map(node => node.getBoundingClientRect());
    const vertical = getComputedStyle(diagram).flexDirection === 'column' && getComputedStyle(diagram).display === 'flex';
    const edges = [[0, 1], ...nodes.slice(2).map((_, i) => [1, i + 2])];
    const point = (box, end) => vertical
      ? { x: box.left - bounds.left + box.width / 2, y: (end ? box.top : box.bottom) - bounds.top }
      : { x: (end ? box.left : box.right) - bounds.left, y: box.top - bounds.top + box.height / 2 };
    svg.setAttribute('viewBox', `0 0 ${bounds.width} ${bounds.height}`);
    svg.replaceChildren();
    for (const [from, to] of edges) {
      const a = point(boxes[from], false), b = point(boxes[to], true);
      const path = document.createElementNS(ns, 'path');
      const middle = vertical ? (a.y + b.y) / 2 : (a.x + b.x) / 2;
      path.setAttribute('d', vertical
        ? `M ${a.x} ${a.y} V ${middle} H ${b.x} V ${b.y}`
        : `M ${a.x} ${a.y} H ${middle} V ${b.y} H ${b.x}`);
      svg.append(path);
    }
    diagram.classList.add('has-relationship-lines');
  }
  const schedule = () => {
    if (!scheduled) { scheduled = true; requestAnimationFrame(drawRelationships); }
  };
  const observer = new ResizeObserver(schedule);
  for (const diagram of document.querySelectorAll('.map-panel .diagram')) observer.observe(diagram);
  pathSelector.addEventListener('change', schedule);
  window.addEventListener('resize', schedule);
  if (document.fonts) document.fonts.ready.then(schedule);
  schedule();
}
