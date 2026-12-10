const articles = [
  { category:'Top Stories', title:'A new chapter unfolds as cities embrace a cleaner, smarter tomorrow', source:'Daily News', time:'18 min ago', image:'https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?auto=format&fit=crop&w=1400&q=85', summary:'Across major cities, ambitious public projects are reshaping how people commute, work and spend time together.' },
  { category:'India', title:'Government unveils plan to strengthen digital public infrastructure', source:'Nation Desk', time:'32 min ago', image:'https://images.unsplash.com/photo-1524492412937-b28074a5d7da?auto=format&fit=crop&w=900&q=85', summary:'The initiative is designed to make essential services faster and more accessible for citizens across the country.' },
  { category:'Technology', title:'AI tools are changing the way small businesses grow', source:'Tech Desk', time:'45 min ago', image:'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=900&q=85', summary:'Entrepreneurs are using practical AI tools to automate routine tasks and reach customers in more personal ways.' },
  { category:'Sports', title:'Champions deliver a thrilling finish in a contest for the ages', source:'Sportsline', time:'1 hr ago', image:'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=900&q=85', summary:'A spectacular final session gave fans one of the most memorable finishes of the season.' },
  { category:'Business', title:'Markets rise as investors cheer stronger economic outlook', source:'Market Watch', time:'1 hr ago', image:'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=900&q=85', summary:'Optimism around earnings and domestic demand helped major indices begin the day on a positive note.' },
  { category:'World', title:'Global leaders meet to discuss the future of energy security', source:'World Report', time:'2 hrs ago', image:'https://images.unsplash.com/photo-1529107386315-e1a2ed48a620?auto=format&fit=crop&w=900&q=85', summary:'Delegates focused on practical partnerships to accelerate renewable capacity while protecting supply stability.' },
  { category:'Entertainment', title:'The new season that has audiences talking everywhere', source:'Culture', time:'2 hrs ago', image:'https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&w=900&q=85', summary:'The series blends intimate storytelling with a scale rarely seen on the small screen.' },
  { category:'Technology', title:'Next-generation devices promise a more personal digital world', source:'Future Lab', time:'3 hrs ago', image:'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=900&q=85', summary:'Manufacturers are adding smarter features while placing a stronger emphasis on privacy and battery life.' }
];

const hero = document.querySelector('#heroCard');
const headlineList = document.querySelector('#headlineList');
const newsGrid = document.querySelector('#newsGrid');
const briefGrid = document.querySelector('#briefGrid');
const dialog = document.querySelector('#articleDialog');

function articleMarkup(article) {
  return `<span class="tag">${article.category}</span><h1>${article.title}</h1><div class="meta">${article.source} · ${article.time}</div>`;
}

function openArticle(article) {
  document.querySelector('#dialogContent').innerHTML = `<img class="dialog-image" src="${article.image}" alt=""><div class="dialog-copy"><span class="tag">${article.category}</span><h2>${article.title}</h2><div class="meta" style="color:#777">${article.source} · ${article.time}</div><p>${article.summary}</p><p>Follow the full story and discover more in-depth coverage on Dailyhunt.</p><a class="official-link" href="https://www.dailyhunt.com" target="_blank" rel="noopener">Continue on Dailyhunt ↗</a></div>`;
  dialog.showModal();
}

function renderHero(article) {
  hero.style.backgroundImage = `url('${article.image}')`;
  hero.innerHTML = `<div class="hero-content">${articleMarkup(article)}</div>`;
  hero.onclick = () => openArticle(article);
}

function renderList(items) {
  headlineList.innerHTML = items.slice(1, 6).map((article, i) => `<article class="headline" data-index="${i + 1}"><span class="headline-no">${String(i + 1).padStart(2,'0')}</span><div><h3>${article.title}</h3><small>${article.time}</small></div><img src="${article.image}" alt=""></article>`).join('');
  headlineList.querySelectorAll('.headline').forEach((el, i) => el.onclick = () => openArticle(items[i + 1]));
}

function renderGrid(items) {
  newsGrid.innerHTML = items.slice(1).map((article, i) => `<article class="news-card" data-index="${i}"><img src="${article.image}" alt=""><span class="tag">${article.category}</span><h3>${article.title}</h3><div class="meta" style="color:#777">${article.source} · ${article.time}</div></article>`).join('');
  newsGrid.querySelectorAll('.news-card').forEach((el, i) => el.onclick = () => openArticle(items[i + 1]));
}

function renderBriefs(items) {
  briefGrid.innerHTML = items.slice(2, 5).map(article => `<article class="brief"><span class="tag">${article.category}</span><h3>${article.title}</h3><small class="meta" style="color:#777">${article.time}</small></article>`).join('');
  briefGrid.querySelectorAll('.brief').forEach((el, i) => el.onclick = () => openArticle(items[i + 2]));
}

function filterCategory(category, query='') {
  let items = category === 'Top Stories' ? articles : articles.filter(a => a.category === category);
  if (!items.length) items = articles;
  if (query) {
    const q = query.toLowerCase();
    items = articles.filter(a => `${a.title} ${a.category} ${a.source}`.toLowerCase().includes(q));
  }
  if (!items.length) {
    newsGrid.innerHTML = '<p>No stories found.</p>'; headlineList.innerHTML = ''; return;
  }
  renderHero(items[0]); renderList(items); renderGrid(items); renderBriefs(items);
}

renderHero(articles[0]); renderList(articles); renderGrid(articles); renderBriefs(articles);

document.querySelectorAll('.categories button').forEach(button => button.onclick = () => {
  document.querySelector('.categories button.active').classList.remove('active');
  button.classList.add('active'); filterCategory(button.dataset.category);
});

document.querySelector('#searchToggle').onclick = () => {
  const panel = document.querySelector('#searchPanel'); panel.classList.toggle('open');
  if (panel.classList.contains('open')) document.querySelector('#searchInput').focus();
};
document.querySelector('#searchInput').oninput = e => filterCategory('Top Stories', e.target.value);
document.querySelector('#dialogClose').onclick = () => dialog.close();
dialog.onclick = e => { if (e.target === dialog) dialog.close(); };
document.querySelector('#refreshBtn').onclick = () => { headlineList.animate([{opacity:.3},{opacity:1}], {duration:400}); };
document.querySelector('#viewAllBtn').onclick = () => document.querySelector('.news-grid').scrollIntoView({behavior:'smooth'});
document.querySelector('#menuBtn').onclick = () => {
  const panel = document.querySelector('#searchPanel'); panel.classList.toggle('open');
  document.querySelector('#searchInput').placeholder = 'Search Dailyhunt stories…';
};
