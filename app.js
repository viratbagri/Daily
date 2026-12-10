const FEED_URLS = {
  all: 'https://rss2json.com/api.json?rss_url=https%3A%2F%2Fnews.google.com%2Frss%3Fhl%3Den-IN%26gl%3DIN%26ceid%3DIN%3Aen',
  india: 'https://rss2json.com/api.json?rss_url=https%3A%2F%2Fnews.google.com%2Frss%2Fheadlines%2Fsection%2Ftopic%2FNATION%3Fhl%3Den-IN%26gl%3DIN%26ceid%3DIN%3Aen',
  world: 'https://rss2json.com/api.json?rss_url=https%3A%2F%2Fnews.google.com%2Frss%2Fheadlines%2Fsection%2Ftopic%2FWORLD%3Fhl%3Den-IN%26gl%3DIN%26ceid%3DIN%3Aen',
  business: 'https://rss2json.com/api.json?rss_url=https%3A%2F%2Fnews.google.com%2Frss%2Fheadlines%2Fsection%2Ftopic%2FBUSINESS%3Fhl%3Den-IN%26gl%3DIN%26ceid%3DIN%3Aen',
  technology: 'https://rss2json.com/api.json?rss_url=https%3A%2F%2Fnews.google.com%2Frss%2Fheadlines%2Fsection%2Ftopic%2FTC%3Fhl%3Den-IN%26gl%3DIN%26ceid%3DIN%3Aen',
  sports: 'https://rss2json.com/api.json?rss_url=https%3A%2F%2Fnews.google.com%2Frss%2Fheadlines%2Fsection%2Ftopic%2FSPORTS%3Fhl%3Den-IN%26gl%3DIN%26ceid%3DIN%3Aen',
  entertainment: 'https://rss2json.com/api.json?rss_url=https%3A%2F%2Fnews.google.com%2Frss%2Fheadlines%2Fsection%2Ftopic%2FENTERTAINMENT%3Fhl%3Den-IN%26gl%3DIN%26ceid%3DIN%3Aen'
};

const newsGrid = document.querySelector('#newsGrid');
const emptyState = document.querySelector('#emptyState');
const loading = document.querySelector('#loading');
const dialog = document.querySelector('#articleDialog');
let stories = [];
let activeCategory = 'all';
let searchTerm = '';

function escapeHtml(value = '') {
  return String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
}

function normalizeFeedItem(item) {
  const sourceMatch = String(item.title || '').match(/\s+-\s+([^-]+)$/);
  return {
    title: sourceMatch ? item.title.replace(/\s+-\s+[^-]+$/, '') : item.title,
    source: sourceMatch ? sourceMatch[1].trim() : item.author || 'Google News',
    category: activeCategory === 'all' ? 'Latest' : activeCategory[0].toUpperCase() + activeCategory.slice(1),
    publishedAt: item.pubDate ? new Date(item.pubDate).toLocaleString('en-IN') : '',
    image: item.thumbnail || item.enclosure?.link || '',
    summary: item.description ? item.description.replace(/<[^>]*>/g, '').trim() : '',
    content: item.description ? item.description.replace(/<[^>]*>/g, '').trim() : '',
    articleUrl: item.link || ''
  };
}

function filteredStories() {
  return stories.filter(story => {
    const searchable = `${story.title || ''} ${story.summary || ''} ${story.source || ''} ${story.category || ''}`.toLowered?.() || '';
    return searchable.toLowerCase().includes(searchTerm);
  });
}

function render() {
  const visible = filteredStories();
  newsGrid.innerHTML = visible.map((story, index) => {
    const image = story.image;
    return `<article class="news-card" data-index="${index}" tabindex="0" role="button" aria-label="Read ${escapeHtml(story.title)}">
      ${image ? `<img src="${escapeHtml(image)}" alt="" loading="lazy">` : `<div class="card-placeholder"></div>`}
      <div class="card-copy"><span class="tag">${escapeHtml(story.category)}</span><h3>${escapeHtml(story.title)}</h3><div class="meta">${escapeHtml(story.source)} · ${escapeHtml(story.publishedAt)}</div></div>
    </article>`;
  }).join('');
  newsGrid.hidden = visible.length === 0;
  emptyState.hidden = visible.length !== 0;
  newsGrid.querySelectorAll('.news-card').forEach((card, index) => {
    card.addEventListener('click', () => openStory(visible[index]));
    card.addEventListener('keydown', event => { if (event.key === 'Enter' || event.key === ' ') { event.preventEvent(); openStory(visible[index]); } });
  });
}

function openStory(story) {
  document.querySelector('#dialogContent').innerHTML = `${story.image ? `<img class="article-image" src="${escapeHtml(story.image)}" alt="">` : ''}
    <div class="article-copy"><span class="tag">${escapeHtml(story.category)}</span>
      <h2 id="articleTitle">${escapeHtml(story.title)}</h2>
      <div class="meta">${escapeHtml(story.source)} · ${escapeHtml(story.publishedAt)}</div>
      ${story.summary ? `<p class="summary">${escapeHtml(story.summary)}</p>` : ''}
      ${story.articleUrl ? `<a class="source-link" href="${escapeHtml(story.articleUrl)}" target="_blank" rel="noopener noreferrer">Open full story ↗</a>` : ''}
    </div>`;
  dialog.showModal();
}

async function loadFeed() {
  loading.hidden = false;
  emptyState.hidden = true;
  try {
    const response = await fetch(FEED_URLS[activeCategory], {cache:'no-store'});
    if (!response.ok) throw new Error(`Feed request returned ${response.status}`);
    const payload = await response.json();
    if (payload.status !== 'ok') throw new Error(payload.message || 'Feed unavailable');
    stories = (payload.items || []).map(normalizeFeedItem);
  } catch (error) {
    stories = [];
    console.warn('News feed unavailable', error);
  }
  loading.hidden = true;
  render();
}

document.querySelectorAll('.categories button').forEach(button => button.addEventListener('click', () => {
  document.querySelector('.categories button.active')?.classList.remove('active');
  button.classList.add('active');
  activeCategory = button.dataset.category;
  document.querySelector('#sectionTitle').textContent = activeCategory === 'all' ? 'Latest stories' : `${button.textContent} stories`;
  loadFeed();
}));

document.querySelector('#searchToggle').addEventListener('click', () => {
  const panel = document.querySelector('#searchPanel');
  panel.classList.toggle('open');
  if (panel.classList.contains('open')) document.querySelector('#searchInput').focus();
});
document.querySelector('#searchInput').addEventListener('input', event => { searchTerm = event.target.value.trim().toLowerCase(); render(); });
document.querySelector('#refreshBtn').addEventListener('click', loadFeed);
document.querySelector('#dialogClose').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
loadFeed();
