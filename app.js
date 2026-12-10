const FEED_URL = '/api/dailyhunt/feed';
const newsGrid = document.querySelector('#newsGrid');
const emptyState = document.querySelector('#emptyState');
const loading = document.querySelector('#loading');
const notice = document.querySelector('#feedNotice');
const dialog = document.querySelector('#articleDialog');
let stories = [];
let activeCategory = 'all';
let searchTerm = '';

function escapeHtml(value = '') {
  return String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
}

function storyImage(story) {
  return story.image || story.imageUrl || '';
}

function filteredStories() {
  return stories.filter(story => {
    const category = String(story.category || '').toLowerCase();
    const categoryMatch = activeCategory === 'all' || category === activeCategory;
    const searchable = `${story.title || ''} ${story.summary || ''} ${story.source || ''} ${category}`.toLowerCase();
    return categoryMatch && searchable.includes(searchTerm);
  });
}

function render() {
  const visible = filteredStories();
  newsGrid.innerHTML = visible.map((story, index) => {
    const image = storyImage(story);
    return `<article class="news-card" data-index="${index}" tabindex="0" role="button" aria-label="Read ${escapeHtml(story.title || 'story')}">
      ${image ? `<img src="${escapeHtml(image)}" alt="${escapeHtml(story.imageAlt || story.title || 'News image')}" loading="lazy">` : '<div class="image-placeholder"></div>'}
      <div class="card-copy"><span class="tag">${escapeHtml(story.category || 'News')}</span><h3>${escapeHtml(story.title || 'Untitled story')}</h3><div class="meta">${escapeHtml(story.source || 'Dailyhunt')} · ${escapeHtml(story.publishedAt || story.time || '')}</div></div>
    </article>`;
  }).join('');
  newsGrid.hidden = visible.length === 0;
  emptyState.hidden = visible.length !== 0;
  newsGrid.querySelectorAll('.news-card').forEach((card, index) => {
    card.addEventListener('click', () => openStory(visible[index]));
    card.addEventListener('keydown', event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); openStory(visible[index]); } });
  });
}

function openStory(story) {
  const image = storyImage(story);
  const body = story.content || story.fullText || story.body || story.summary || 'Full article details are not included in the feed response.';
  const link = story.articleUrl || story.url || '';
  document.querySelector('#dialogContent').innerHTML = `
    ${image ? `<img class="article-image" src="${escapeHtml(image)}" alt="${escapeHtml(story.imageAlt || story.title || 'News image')}">` : ''}
    <div class="article-copy"><span class="tag">${escapeHtml(story.category || 'News')}</span>
      <h2 id="articleTitle">${escapeHtml(story.title || 'Untitled story')}</h2>
      <div class="meta">${escapeHtml(story.source || 'Dailyhunt')} · ${escapeHtml(story.publishedAt || story.time || '')}</div>
      ${story.summary ? `<p class="summary">${escapeHtml(story.summary)}</p>` : ''}
      <div class="body">${escapeHtml(body)}</div>
      ${link ? `<a class="source-link" href="${escapeHtml(link)}" target="_blank" rel="noopener noreferrer">Read the original story ↗</a>` : ''}
    </div>`;
  dialog.showModal();
}

async function loadFeed() {
  loading.hidden = false;
  emptyState.hidden = true;
  notice.hidden = true;
  try {
    const response = await fetch(FEED_URL, {headers:{Accept:'application/json'}});
    if (!response.ok) throw new Error(`Feed request returned ${response.status}`);
    const payload = await response.json();
    stories = Array.isArray(payload) ? payload : (payload.articles || payload.stories || []);
    if (!Array.isArray(stories)) throw new Error('Feed response must contain an articles or stories array');
    document.querySelector('#sectionTitle').textContent = 'Latest stories';
    loading.hidden = true;
    notice.hidden = stories.length > 0;
    render();
  } catch (error) {
    stories = [];
    loading.hidden = true;
    notice.hidden = false;
    render();
    console.info('Dailyhunt feed is not configured. See README.md for the expected API response.', error);
  }
}

document.querySelectorAll('.categories button').forEach(button => button.addEventListener('click', () => {
  document.querySelector('.categories button.active')?.classList.remove('active');
  button.classList.add('active');
  activeCategory = button.dataset.category;
  document.querySelector('#sectionTitle').textContent = activeCategory === 'all' ? 'Latest stories' : `${button.textContent} stories`;
  render();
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
