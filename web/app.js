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
