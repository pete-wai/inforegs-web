// A compact source index, grouped by the source's own type. The order is for
// scanning only; it does not assert that one source authorizes another.
export function sourceStack(docs, { escape, short, statutoryNames = {} }) {
  const groups = [
    ['Law', 'Laws'], ['Policy', 'Policies'], ['Rule', 'Rules'],
    ['Directive', 'Directives'], ['Standard', 'Standards'], ['Guidance', 'Guidance'],
  ];
  function label(doc) {
    const id = doc.doc;
    let m;
    if ((m = /^(\d+)usc(\d+[a-z]?)$/i.exec(id))) {
      const citation = `${m[1]} U.S.C. § ${m[2]}`;
      return statutoryNames[id] ? `${statutoryNames[id]} · ${citation}` : citation;
    }
    if ((m = /^m(\d{2})(\d{2})$/.exec(id))) return `OMB M-${m[1]}-${m[2]}`;
    if ((m = /^bod(\d{2})(\d{2})$/.exec(id))) return `BOD ${m[1]}-${m[2]}`;
    if ((m = /^ed(\d{2})(\d{2})(v\d+)?$/.exec(id))) return `ED ${m[1]}-${m[2]}${m[3] ? ` ${m[3].toUpperCase()}` : ''}`;
    const named = {
      'a130':'OMB Circular A-130', 'privacy-act':'Privacy Act', 'egov208':'E-Gov Act § 208',
      'section508':'Section 508', 'idea':'21st Century IDEA', 'section508standards':'Section 508 Standards',
      '36cfr1236':'36 CFR Part 1236', '32cfr2002':'32 CFR Part 2002',
      'far39203':'FAR 39.203', 'far39106':'FAR 39.106', 'far52224-2':'FAR 52.224-2',
      'far52239-1':'FAR 52.239-1', 'hspd12':'HSPD-12', 'eo14028':'Executive Order 14028',
      'eo14306':'Executive Order 14306', 'fips199':'FIPS 199', 'fips200':'FIPS 200',
      'fips201-3':'FIPS 201-3', 'fips140-3':'FIPS 140-3', 'sp800-60v1':'NIST SP 800-60 Vol. 1',
      'sp80037r2':'NIST SP 800-37 Rev. 2', 'sp80053b':'NIST SP 800-53B',
      'sp80053r5':'NIST SP 800-53 Rev. 5', 'sp80053ar5':'NIST SP 800-53A Rev. 5',
      'sp80018r2':'NIST SP 800-18 Rev. 2', 'nist800144':'NIST SP 800-144',
      'cisa-playbook':'CISA response playbooks',
    };
    return statutoryNames[id] && id === "section508" ? statutoryNames[id] : named[id] || short(doc);
  }
  const sources = [...docs.values()];
  const kinds = new Set(groups.map(([kind]) => kind));
  const unknown = sources.filter(d => !kinds.has(d.kind));
  if (unknown.length) throw new Error(`Unknown source types: ${[...new Set(unknown.map(d => d.kind))].join(', ')}`);
  const rows = groups.map(([kind, heading]) => {
    const entries = sources.filter(d => d.kind === kind).sort((a, b) => label(a).localeCompare(label(b), 'en', { numeric: true }));
    if (!entries.length) return '';
    return `<section id="layer-${kind.toLowerCase()}" class="source-stack__group source-stack__group--${kind.toLowerCase()}" aria-label="${escape(heading)}"><div class="source-stack__heading"><span>${escape(heading)}</span><span class="source-stack__count">${entries.length}</span></div><ul class="source-stack__items">${entries.map(doc => {
      const name = label(doc), dates = [...(doc.dates || [doc.date])].filter(Boolean).map(x => String(x).slice(0, 4));
      const years = [...new Set(dates)].filter(y => /^\d{4}$/.test(y));
      const date = years.length === 1 ? years[0] : '';
      const title = doc.title || name;
      return `<li><a href="#stack-source-${escape(doc.doc)}" data-stack-source="${escape(doc.doc)}" aria-label="${escape(name === title ? title : `${name}: ${title}`)}${date ? `, ${escape(date)}` : ''}" title="${escape(title)}"><span>${escape(name)}</span>${date ? `<time>${escape(date)}</time>` : ''}</a></li>`;
    }).join('')}</ul></section>`;
  }).join('');
  return `<div class="source-stack" aria-label="Sources by document type">${rows}</div>`;
}
