/*
	揽月界博客 — 站点脚本（原生 JS，零依赖）
	替代旧版 jQuery + breakpoints + browser + util（约 115KB）：
	生成的页面没有 #sidebar / #menu，原先那部分逻辑是死代码。
	保留并扩展：is-preload 解除、is-resizing 防抖、阅读进度条、返回顶部、/ 聚焦搜索。
*/
(function () {
	'use strict';

	var body = document.body;

	// ---- 解除 is-preload：DOM 就绪即恢复过渡，不再等待外部字体/图标字体加载完成 ----
	function unlock() {
		if (body.classList) body.classList.remove('is-preload');
	}
	if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', unlock);
	else unlock();
	setTimeout(unlock, 1500); // 兜底：任何情况下不超过 1.5s

	// ---- is-resizing（防抖）----
	var resizeTimer;
	window.addEventListener('resize', function () {
		body.classList.add('is-resizing');
		clearTimeout(resizeTimer);
		resizeTimer = setTimeout(function () {
			body.classList.remove('is-resizing');
		}, 100);
	});

	// ---- "/" 聚焦页面内的搜索输入框 ----
	var searchInput = document.getElementById('site-search') || document.getElementById('q');
	if (searchInput) {
		document.addEventListener('keydown', function (e) {
			var tag = (e.target && e.target.tagName || '').toLowerCase();
			if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey) return;
			if (tag === 'input' || tag === 'textarea' || tag === 'select' || e.target.isContentEditable) return;
			e.preventDefault();
			searchInput.focus();
			if (searchInput.select) searchInput.select();
		});
	}

	// 尊重「减少动态效果」：返回顶部/锚点跳转用瞬时滚动
	var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	var scrollBehavior = reduceMotion ? 'auto' : 'smooth';

	// ---- 键盘快捷键（逻辑去重：仅文章页输出 #kbd-help/#kbd-toggle，slug 经 body data 属性传入）----
	var kbdBase = body.getAttribute('data-kbd-base') || '';
	var kbdNewer = body.getAttribute('data-kbd-newer') || '';
	var kbdOlder = body.getAttribute('data-kbd-older') || '';
	var help = document.getElementById('kbd-help');
	var toggle = document.getElementById('kbd-toggle');
	if (help && toggle) {
		toggle.addEventListener('click', function () { help.hidden = !help.hidden; });
		function scrollToSel(sel) { var el = document.querySelector(sel); if (el) el.scrollIntoView({ behavior: scrollBehavior, block: 'start' }); }
		function navTo(url) { if (url) location.href = url; }
		document.addEventListener('keydown', function (e) {
			var tag = (e.target && e.target.tagName || '').toLowerCase();
			if (tag === 'input' || tag === 'textarea' || e.metaKey || e.ctrlKey || e.altKey) return;
			var k = e.key.toLowerCase();
			if (k === '?') { help.hidden = !help.hidden; e.preventDefault(); return; }
			if (k === 'escape') { help.hidden = true; return; }
			if (k === 'b') { window.scrollTo({ top: 0, behavior: scrollBehavior }); return; }
			if (k === 't') { scrollToSel('.post-toc'); return; }
			if (k === 'e') { scrollToSel('.post-keywords'); return; }
			if (k === 's') { navTo(kbdBase + 'search.html'); return; }
			if (k === 'a') { navTo(kbdBase + 'archive.html'); return; }
			if (k === 'h') { navTo(kbdBase + 'index.html'); return; }
			if (k === 'j' && kbdNewer) { navTo(kbdBase + 'posts/' + kbdNewer + '.html'); return; }
			if (k === 'k' && kbdOlder) { navTo(kbdBase + 'posts/' + kbdOlder + '.html'); return; }
		});
	}

	// ---- 文章目录滚动高亮（scroll spy）----
	var tocLinks = [].slice.call(document.querySelectorAll('.post-toc a[href^="#"]'));
	if (tocLinks.length && window.IntersectionObserver) {
		var byId = {};
		tocLinks.forEach(function (a) {
			var id = decodeURIComponent(a.getAttribute('href').slice(1));
			(byId[id] = byId[id] || []).push(a);
		});
		var targets = Object.keys(byId).map(function (id) { return document.getElementById(id); }).filter(Boolean);
		if (targets.length) {
			var io = new IntersectionObserver(function (entries) {
				entries.forEach(function (entry) {
					if (!entry.isIntersecting) return;
					var links = byId[entry.target.id] || [];
					tocLinks.forEach(function (a) { a.classList.remove('active'); });
					links.forEach(function (a) { a.classList.add('active'); });
				});
			}, { rootMargin: '-80px 0px -70% 0px', threshold: 0 });
			targets.forEach(function (t) { io.observe(t); });
		}
	}

	// ---- 文章页：阅读进度条 + 返回顶部 ----
	var content = document.querySelector('.post-content');
	if (!content) return;

	var bar = document.createElement('div');
	bar.className = 'reading-bar';
	bar.setAttribute('aria-hidden', 'true');
	body.appendChild(bar);

	var topBtn = document.createElement('a');
	topBtn.href = '#top';
	topBtn.className = 'back-top';
	topBtn.setAttribute('aria-label', '返回顶部');
	topBtn.innerHTML =
		'<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" ' +
		'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' +
		'<path d="M12 19V6M6 12l6-6 6 6"/></svg>';
	body.appendChild(topBtn);

	var ticking = false;
	function update() {
		var doc = document.documentElement;
		var scrolled = doc.scrollTop || body.scrollTop;
		var height = doc.scrollHeight - doc.clientHeight;
		var pct = height > 0 ? scrolled / height : 0;
		if (pct < 0) pct = 0;
		if (pct > 1) pct = 1;
		bar.style.transform = 'scaleX(' + pct + ')';
		topBtn.classList.toggle('visible', scrolled > 600);
		ticking = false;
	}
	window.addEventListener('scroll', function () {
		if (!ticking) { ticking = true; requestAnimationFrame(update); }
	}, { passive: true });
	window.addEventListener('resize', update, { passive: true });
	update();

	topBtn.addEventListener('click', function (e) {
		e.preventDefault();
		window.scrollTo({ top: 0, behavior: scrollBehavior });
	});
})();
