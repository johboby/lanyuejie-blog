---
title: 揽月界科技
layout: page
---

<main class="home">
  <!-- Simple clean Hero -->
  <section class="hero hero-magazine reveal" data-part="hero" aria-label="品牌介绍">
    <div class="hero-inner">
      <header>
        <p class="hero-tagline">精准识别 · 精细管理 · 减损增效 · 减灾防灾</p>
        <h1 class="hero-title">把卫星、遥感与机器学习落到农田与牧场上</h1>
        <p class="hero-desc">
          已落地三个产品：生猪养殖风险监测、牦牛监测与智能保险、农业标准化基础数据库。
        </p>
        <div class="hero-actions">
          <a class="btn btn-primary" href="#contact" data-part="hero-cta">联系合作</a>
          <a class="btn btn-plain" href="/lanyuejie-blog/posts/" data-part="hero-nav">浏览研究</a>
        </div>
      </header>
    </div>
  </section>

  <!-- Simple stats -->
  <section class="section metrics reveal reveal-delay-1" data-part="metrics" aria-label="研究数据">
    <div class="metrics-inner">
      <div class="metric">
        <dt class="metric-num" id="hero-post-count">—</dt>
        <dd class="metric-label">研究文章</dd>
      </ Div>
      <div class="metric">
        <dt class="metric-num" id="hero-word-count">—</dt>
        <dd class="metric-label">总字数</dd>
      </div>
      <div class="metric">
        <dt class="metric-num" id="hero-tag-count">—</dt>
        <dd class="metric-label">研究标签</dd>
      </div>
    </div>
  </section>

  <!-- Category Quick Nav -->
  <nav class="section cat-nav reveal reveal-delay-1" data-part="cat-nav" aria-label="分类导航">
    <div class="section-inner">
      <div class="cat-nav-grid">
        <a href="/lanyuejie-blog/posts/" class="cat-nav-card" data-part="cat-card">
          <span class="cat-nav-name">智能科技</span>
          <span class="cat-nav-count" id="cat-ai-count">0 篇</span>
        </a>
        <a href="/lanyuejie-blog/posts/" class="cat-nav-card" data-part="cat-card">
          <span class="cat-nav-name">风险研究</span>
          <span class="cat-nav-count" id="cat-风险-count">0 篇</span>
        </a>
        <a href="/lanyuejie-blog/posts/" class="cat-nav-card" data-part="cat-card">
          <span class="cat-nav-name">农业监测</span>
          <span class="cat-nav-count" id="cat-农业-count">0 篇</span>
        </a>
        <a href="/lanyuejie-blog/posts/" class="cat-nav-card" data-part="cat-card">
          <span class="cat-nav-name">智能保险</span>
          <span class="cat-nav-count" id="cat-保险-count">0 篇</span>
        </a>
      </div>
    </div>
  </nav>

  <!-- Featured post -->
  <article class="section featured-section reveal reveal-delay-2" data-part="featured" aria-label="精选研究">
    <div class="section-inner">
      <h2 class="section-title">精选研究</h2>
      <a href="/lanyuejie-blog/posts/" class="featured-card" data-part="featured-card">
        <div class="featured-body">
          <h3 class="featured-title" id="featured-title">加载中…</h3>
          <p class="featured-excerpt" id="featured-excerpt"></p>
          <time class="featured-date" id="featured-date" datetime=""></time>
        </div>
      </a>
    </div>
  </article>

  <!-- Latest articles grid -->
  <section class="section articles-section reveal reveal-delay-3" data-part="articles" aria-label="最新研究">
    <div class="section-inner">
      <h2 class="section-title">最新文章</h2>
      <div class="post-grid" id="post-grid">
        <!-- 动态填充 -->
      </div>
      <div class="posts-more">
        <a href="/lanyuejie-blog/posts/" class="btn btn-plain" data-part="articles-more">查看全部 0 篇研究 →</a>
      </div>
    </div>
  </section>
</main>

<script>
import { POSTS as allPosts } from './posts-list.generated.js'

if (typeof window !== 'undefined') {
  // 文章数据：从构建内嵌数据读取（不再依赖 Layout.vue 的异步 fetch）
  var posts = (allPosts || [])
  var sorted = posts.slice().sort(function(a, b) {
    return new Date(b.date || 0) - new Date(a.date || 0);
  });

  // withBase 兜底
  var base = (typeof withBase === 'function') ? withBase : function(p) { return '/lanyuejie-blog' + p; };

  // 文章序号、总字数、标签数量
  var countEl = function(id, value) {
    var el = document.getElementById(id);
    if (el) el.textContent = value;
  };
  countEl('hero-post-count', posts.length);
  var totalWords = 0;
  posts.forEach(function(p) { totalWords += (p.wordCount || 0); });
  countEl('hero-word-count', totalWords.toLocaleString());
  var allTags = new Set();
  posts.forEach(function(p) { (p.tags || []).forEach(function(t) { allTags.add(t); }); });
  countEl('hero-tag-count', allTags.size);

  // 分类计数
  var catCounts = { 'AI': 0, '风险': 0, '农业': 0, '保险': 0 };
  posts.forEach(function(p) {
    var cats = p.categories || [];
    var tags = p.tags || [];
    var all = cats.concat(tags);
    all.forEach(function(t) {
      if (catCounts.hasOwnProperty(t)) catCounts[t]++;
    });
    // 关键词匹配兜底
    var title = (p.title || '').toLowerCase();
    if (title.indexOf('ai') !== -1 || title.indexOf('智能') !== -1) catCounts['AI']++;
    if (title.indexOf('风险') !== -1 || title.indexOf('防灾') !== -1) catCounts['风险']++;
    if (title.indexOf('农业') !== -1 || title.indexOf('养殖') !== -1) catCounts['农业']++;
    if (title.indexOf('保险') !== -1) catCounts['保险']++;
  });
  Object.keys(catCounts).forEach(function(k) {
    var el = document.getElementById('cat-' + k.toLowerCase() + '-count');
    if (el) el.textContent = catCounts[k] + ' 篇';
  });

  // 1. 精选文章：取第一篇
  if (sorted.length > 0) {
    var fp = sorted[0];
    var featTitle = document.getElementById('featured-title');
    var featCard = document.querySelector('.featured-card');
    var featExcerpt = document.getElementById('featured-excerpt');
    var featDate = document.getElementById('featured-date');
    if (featTitle) featTitle.textContent = fp.title || '暂无文章';
    if (featCard && fp.url) featCard.href = base(fp.url);
    if (featExcerpt) featExcerpt.textContent = fp.excerpt || '';
    if (featDate && fp.date) {
      var isoDate = new Date(fp.date).toISOString();
      featDate.textContent = isoDate.slice(0, 10);
      featDate.setAttribute('datetime', isoDate);
      featDate.style.display = 'block';
      featDate.style.fontSize = '0.82rem';
      featDate.style.color = 'var(--vp-c-text-3)';
      featDate.style.marginTop = '8px';
    }
  }

  // 2. 文章网格：取第 2-9 篇
  var grid = document.getElementById('post-grid');
  if (grid) {
    grid.innerHTML = '';
    for (var i = 1; i < 9 && sorted[i]; i++) {
      var p = sorted[i];
      var card = document.createElement('article');
      card.className = 'post-card';
      card.setAttribute('data-part', 'post-card');
      var link = document.createElement('a');
      link.href = base(p.url);
      link.setAttribute('aria-label', p.title || '暂无文章');
      var h3 = document.createElement('h3');
      h3.textContent = p.title || '暂无文章';
      card.appendChild(link);
      if (p.date) {
        var time = document.createElement('time');
        time.className = 'post-card-date';
        time.setAttribute('datetime', new Date(p.date).toISOString());
        time.textContent = new Date(p.date).toISOString().slice(0, 10);
        card.appendChild(time);
      }
      grid.appendChild(card);
    }
  }

  // 3. "查看全部"链接
  var moreLink = document.querySelector('[data-part="articles-more"]');
  if (moreLink) moreLink.textContent = '查看全部 ' + posts.length + ' 篇研究 →';
}
</script>
