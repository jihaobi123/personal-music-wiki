
async function loadIndex() {
  const response = await fetch('assets/search-index.json');
  return await response.json();
}

function snippet(text, query) {
  const lower = text.toLowerCase();
  const idx = lower.indexOf(query.toLowerCase());
  const start = idx < 0 ? 0 : Math.max(0, idx - 70);
  return text.slice(start, start + 220);
}

function renderResults(index, query) {
  const target = document.getElementById('searchResults');
  if (!target) return;
  const q = query.trim().toLowerCase();
  if (!q) {
    target.innerHTML = '<p>Type to search the public wiki.</p>';
    return;
  }
  const terms = q.split(/\s+/).filter(Boolean);
  const results = index
    .map(page => {
      const haystack = [page.title, page.kind, (page.tags || []).join(' '), page.text].join(' ').toLowerCase();
      const score = terms.reduce((sum, term) => sum + (haystack.includes(term) ? 1 : 0), 0);
      return { page, score };
    })
    .filter(item => item.score > 0)
    .sort((a, b) => b.score - a.score || a.page.title.localeCompare(b.page.title))
    .slice(0, 30);
  target.innerHTML = results.length
    ? results.map(({ page }) => `<div class="result"><a href="${page.url}">${page.title}</a><p>${page.kind} · ${(page.tags || []).join(', ')}</p><p>${snippet(page.text, q)}</p></div>`).join('')
    : '<p>No results.</p>';
}

loadIndex().then(index => {
  const box = document.getElementById('searchBox');
  if (!box) return;
  renderResults(index, '');
  box.addEventListener('input', event => renderResults(index, event.target.value));
});
