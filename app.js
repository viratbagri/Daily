const FEEDS = {
  all: 'https://news.google.com/rss?hl=en-IN&gl=IN&ceid=IN:en',
  india: 'https://news.google.com/rss/headlines/section/topic/NATION?hl=en-IN&gl=IN&ceid=IN:en',
  world: 'https://news.google.com/rss/headlines/section/topic/WORLD?hl=en-IN&gl=IN&ceid=IN:en',
  business: 'https://news.google.com/rss/headlines/section/topic/BUSINESS?hl=en-IN&gl=IN&ceid=IN:en',
  technology: 'https://news.google.com/rss/headlines/section/topic/TECHNOLOGY?hl=en-IN&gl=IN&ceid=IN:en',
  sports: 'https://news.google.com/rss/headlines/section/topic/SPORTS?hl=en-IN&gl=IN&ceid=IN:en',
  entertainment: 'https://news.google.com/rss/headlines/section/topic/ENTERTAINMENT?hl=en-IN&gl=IN&ceid=IN:en'
};
const RSS_BRIDGE = 'https://api.rss2json.com/v1/api.json?rss_url=';
const grid = document.querySelector('#newsGrid');
const loading = document.querySelector('#loading');
const emptyState = document.querySelector('#emptyState');
const articleDialog = document.querySelector('#articleDialog');
const accountDialog = document.querySelector('#accountDialog');
let stories = [];
let activeCategory = 'all';
let searchTerm = '';
let requestNumber = 0;

function escapeHtml(value = '') {
  return String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
}

function stripHtml(value = '') {
  const node = document.createElement('div');
  node.innerHTML = value;
  return (node.textContent || node.innerText || '').trim();
}

function normalize(item) {
  const rawTitle = item.title || 'Untitled story';
  const split = rawTitle.match(/\s+-\s+(.+)$/);
  return {
    title: split ? rawTitle.slice(0, split.index).trim() : rawTitle,
    source: split ? split[1].trim() : (item.author || 'News publisher'),
    category: activeCategory === 'all' ? 'Top Stories' : activeCategory[0].toUpperCase() + activeCategory.slice(1),
    publishedAt: item.pubDate ? new Date(item.pubDate).toLocaleString() : '',
    image: item.thumbnail || item.enclosure?.link || '',
    summary: stripHtml(item.description || ''),
    url: item.link || ''
  };
}

function getVisibleStories() {
  return stories.filter(story => `${story.title} ${story.summary} ${story.source} ${story.category}`.toLowerCase().includes(searchTerm));
}

function render() {
  const visible = getVisibleStories();
  grid.innerHTML = visible.map((story, index) => `<article class="news-card" data-index="${index}" tabindex="0" role="button" aria-label="Read ${escapeHtml(story.title)}">
    ${story.image ? `<img src="${escapeHtml(story.image)}" alt="" loading="lazy" onerror="this.hidden=true">` : '<div class="card-placeholder" aria-hidden="true"></div>'}
    <div class="card-copy"><span class="tag">${escapeHtml(story.category)}</span><h3>${escapeHtml(story.title)}</h3><div class="meta">${escapeHtml(story.source)}${story.publishedAt ? ` · ${escapeHtml(story.publishedAt)}` : ''}</div></div>
  </article>`).join('');
  grid.hidden = visible.length === 0;
  emptyState.hidden = visible.length !== 0;
  grid.querySelectorAll('.news-card').forEach((card, index) => {
    const open = () => openStory(visible[index]);
    card.addEventListener('click', open);
    card.addEventListener('keydown', event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); open(); } });
  });
}

function openStory(story) {
  document.querySelector('#dialogContent').innerHTML = `${story.image ? `<img class="article-image" src="${escapeHtml(story.image)}" alt="">` : ''}<div class="article-copy">
    <span class="tag">${escapeHtml(story.category)}</span><h2 id="articleTitle">${escapeHtml(story.title)}</h2>
    <div class="meta">${escapeHtml(story.source)}${story.publishedAt ? ` · ${escapeHtml(story.publishedAt)}` : ''}</div>
    ${story.summary ? `<p class="summary">${escapeHtml(story.summary)}</p>` : '<p class="body">The publisher provides the complete article. Follow the link below to read it.</p>'}
    ${story.url ? `<a class="source-link" href="${escapeHtml(story.url)}" target="_blank" rel="noopener noreferrer">Read the full story at ${escapeHtml(story.source)} ↗</a>` : ''}
  </div>`;
  articleDialog.showModal();
}

async function loadFeed() {
  const currentRequest = ++requestNumber;
  loading.hidden = false;
  emptyState.hidden = true;
  grid.hidden = true;
  try {
    const feedUrl = FEEDS[activeCategory] || FEEDS.all;
    const response = await fetch(RSS_BRIDGE + encodeURIComponent(feedUrl), {headers:{Accept:'application/json'}});
    if (!response.ok) throw new Error(`News feed returned ${response.status}`);
    const payload = await response.json();
    if (payload.status !== 'ok' || !Array.isArray(payload.items)) throw new Error(payload.message || 'The news feed response was invalid');
    if (currentRequest !== requestNumber) return;
    stories = payload.items.map(normalize);
  } catch (error) {
    if (currentRequest !== requestNumber) return;
    stories = [];
    document.querySelector('#emptyMessage').textContent = 'The public feed service may be unavailable or blocked by your network. Try again in a moment.';
    console.warn('Could not load public headlines:', error);
  }
  if (currentRequest !== requestNumber) return;
  loading.hidden = true;
  render();
}

function readProfile() {
  try { return JSON.parse(localStorage.getItem('daily-profile') || 'null'); }
  catch { return null; }
}

function updateAccountButton() {
  const profile = readProfile();
  const button = document.querySelector('#accountButton');
  button.textContent = profile?.name ? `Hi, ${profile.name} ▾` : 'Sign in';
  document.querySelector('#signOutButton').hidden = !profile;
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
document.querySelector('#retryButton').addEventListener('click', loadFeed);
document.querySelector('#dialogClose').addEventListener('click', () => articleDialog.close());
articleDialog.addEventListener('click', event => { if (event.target === articleDialog) articleDialog.close(); });
document.querySelector('#accountButton').addEventListener('click', () => {
  const profile = readProfile();
  document.querySelector('#displayName').value = profile?.name || '';
  document.querySelector('#emailAddress').value = profile?.email || '';
  document.querySelector('#accountStatus').textContent = profile ? 'Your profile is saved on this device.' : '';
  accountDialog.showModal();
});
document.querySelector('#accountClose').addEventListener('click', () => accountDialog.close());
document.querySelector('#accountForm').addEventListener('submit', event => {
  event.preventDefault();
  const name = document.querySelector('#displayName').value.trim();
  const email = document.querySelector('#emailAddress').value.trim();
  try {
    localStorage.setItem('daily-profile', JSON.stringify({name, email}));
    updateAccountButton();
    document.querySelector('#accountStatus').textContent = `You're signed in on this device as ${name}.`;
    window.setTimeout(() => accountDialog.close(), 700);
  } catch {
    document.querySelector('#accountStatus').textContent = 'Could not save your profile in this browser.';
  }
});
document.querySelector('#signOutButton').addEventListener('click', () => {
  localStorage.removeItem('daily-profile');
  updateAccountButton();
  accountDialog.close();
});
accountDialog.addEventListener('click', event => { if (event.target === accountDialog) accountDialog.close(); });
updateAccountButton();
loadFeed();
