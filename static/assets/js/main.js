/*
	揽月界博客 — 站点脚本（原生 JS，零依赖）
	替代旧版 jQuery + breakpoints + browser + util（约 115KB）：
	生成的页面没有 #sidebar / #menu，原先那部分逻辑是死代码。
	保留并扩展：is-preload 解除、is-resizing 防抖、阅读进度条、返回顶部、/ 聚焦搜索。
*/
(function () {
	'use strict';

	// ---- 主题切换：跟随系统 + 手动覆盖（localStorage 记忆）----
	var themeBtn = document.getElementById('theme-toggle');
	if (themeBtn) {
		var root = document.documentElement;
		function currentTheme() {
			var t = root.getAttribute('data-theme');
			if (t === 'dark' || t === 'light') return t;
			return (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light';
		}
		function applyTheme(t, persist) {
			root.setAttribute('data-theme', t);
			themeBtn.setAttribute('aria-label', t === 'dark' ? '切换到亮色主题' : '切换到暗色主题');
			if (persist) { try { localStorage.setItem('lanyuejie-theme', t); } catch (e) {} }
		}
		themeBtn.addEventListener('click', function () {
			applyTheme(currentTheme() === 'dark' ? 'light' : 'dark', true);
		});
		// 系统主题变化时，若用户未手动覆盖则跟随
		if (window.matchMedia) {
			var mq = window.matchMedia('(prefers-color-scheme: dark)');
			var onChange = function (e) {
				var saved;
				try { saved = localStorage.getItem('lanyuejie-theme'); } catch (err) {}
				if (saved !== 'dark' && saved !== 'light') applyTheme(e.matches ? 'dark' : 'light', false);
			};
			if (mq.addEventListener) mq.addEventListener('change', onChange);
			else if (mq.addListener) mq.addListener(onChange);
		}
		// 初始 aria-label
		themeBtn.setAttribute('aria-label', currentTheme() === 'dark' ? '切换到亮色主题' : '切换到暗色主题');
	}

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

	// ---- 移动端目录折叠开关（仅小屏显示，桌面端 CSS 隐藏）----
	var tocNav = document.getElementById('post-toc');
	var tocToggle = tocNav && tocNav.querySelector('.toc-toggle');
	if (tocToggle) {
		// 桌面端不初始化（CSS 已隐藏）；窗口 <900px 时生效
		var mobileMQ = window.matchMedia('(max-width: 900px)');
		function applyToc(forceCollapse) {
			var collapsed = tocNav.classList.toggle('collapsed', forceCollapse);
			tocToggle.setAttribute('aria-expanded', String(!collapsed));
			var label = tocToggle.querySelector('.toc-toggle-label');
			if (label) label.textContent = collapsed ? '展开目录' : '收起目录';
		}
		tocToggle.addEventListener('click', function () {
			applyToc(!tocNav.classList.contains('collapsed'));
		});
		if (mobileMQ.matches) applyToc(true); // 移动端默认收起
		mobileMQ.addEventListener('change', function (e) {
			if (e.matches) applyToc(true);
			else applyToc(false);
		});
	}

	// ---- 文章页：正文字号调节（记忆偏好，localStorage）----
	var content = document.querySelector('.post-content');
	if (content && window.localStorage) {
		var fontBtns = [].slice.call(document.querySelectorAll('.font-btn'));
		var fontKey = 'lanyuejie-reading-font';
		var fontSteps = [0.92, 1, 1.08, 1.16]; // 相对默认倍数
		var fontIdx = 1;
		try { var saved = parseInt(localStorage.getItem(fontKey), 10); if (saved >= 0 && saved < fontSteps.length) fontIdx = saved; } catch (e) {}
		function applyFont(persist) {
			// 缩放因子挂在根元素上，移动端媒体查询可替换基线字号
			document.documentElement.style.setProperty('--reading-scale', fontSteps[fontIdx]);
			fontBtns.forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-font') === (fontIdx === 1 ? 'reset' : '')); });
			if (persist) { try { localStorage.setItem(fontKey, String(fontIdx)); } catch (e) {} }
		}
		fontBtns.forEach(function (b) {
			b.addEventListener('click', function () {
				var d = b.getAttribute('data-font');
				if (d === 'down') fontIdx = Math.max(0, fontIdx - 1);
				else if (d === 'up') fontIdx = Math.min(fontSteps.length - 1, fontIdx + 1);
				else fontIdx = 1;
				applyFont(true);
			});
		});
		applyFont(false);
	}

	// ---- 文章页：代码块增强（语言标签、行号、复制反馈）----
	if (content) {
		[].slice.call(content.querySelectorAll('pre')).forEach(function (pre) {
			var code = pre.querySelector('code');
			if (!code) return;

			// 1) 语言标签：从 pre 的 class="lang-xxx" 提取（构建脚本生成）
			var langClass = Array.from(pre.classList).find(function (c) { return c.indexOf('lang-') === 0 && c.length > 5; });
			if (langClass) {
				var lang = langClass.slice(5);
				if (lang) {
					var langTag = document.createElement('span');
					langTag.className = 'code-lang';
					langTag.textContent = lang;
					pre.appendChild(langTag);
				}
			}

			// 2) 行号：将代码按行拆分为 span，启用 CSS counter（mermaid 图表除外）
			var isMermaid = pre.classList.contains('lang-mermaid');
			var text = code.textContent || '';
			var lines = text.split('\n');
			// 只有多行且非空才加行号，避免单行内联代码块被影响
			if (!isMermaid && (lines.length > 1 || text.length > 80)) {
				pre.classList.add('code-lines');
				code.innerHTML = lines.map(function (line) {
					return '<span>' + (line ? line.replace(/</g, '&lt;').replace(/>/g, '&gt;') : ' ') + '</span>';
				}).join('\n');
			}

			// 3) 复制按钮
			var btn = document.createElement('button');
			btn.type = 'button';
			btn.className = 'copy-code';
			btn.textContent = '复制';
			btn.setAttribute('aria-label', '复制代码');
			btn.addEventListener('click', function () {
				var raw = code.textContent || '';
				var done = function () { btn.textContent = '已复制'; btn.classList.add('ok'); setTimeout(function () { btn.textContent = '复制'; btn.classList.remove('ok'); }, 1800); };
				if (navigator.clipboard && navigator.clipboard.writeText) {
					navigator.clipboard.writeText(raw).then(done, function () { btn.textContent = '请手动复制'; });
				} else {
					var ta = document.createElement('textarea');
					ta.value = raw; ta.style.position = 'fixed'; ta.style.opacity = '0';
					document.body.appendChild(ta); ta.select();
					try { document.execCommand('copy'); done(); } catch (e) { btn.textContent = '请手动复制'; }
					document.body.removeChild(ta);
				}
			});
			pre.appendChild(btn);
		});
	}

	// ---- 图片懒加载 + 渐进式显示 ----
	if (content && 'IntersectionObserver' in window) {
		var imgObserver = new IntersectionObserver(function (entries) {
			entries.forEach(function (entry) {
				if (!entry.isIntersecting) return;
				var el = entry.target;
				if (el.tagName === 'IMG' && el.dataset.src) {
					el.src = el.dataset.src;
					el.removeAttribute('data-src');
					el.onload = function () { el.classList.add('loaded'); };
					if (el.complete) el.classList.add('loaded');
				} else if (el.classList.contains('img-placeholder')) {
					el.classList.add('loaded');
				}
				imgObserver.unobserve(el);
			});
		}, { rootMargin: '120px 0px', threshold: 0.01 });

		[].slice.call(content.querySelectorAll('img[data-src], .img-placeholder')).forEach(function (el) {
			imgObserver.observe(el);
		});

		// 已在视口内的直接触发（防止首屏图片无 data-src 时不显示）
		[].slice.call(content.querySelectorAll('img:not([data-src])')).forEach(function (img) {
			img.classList.add('loaded');
		});
	} else if (content) {
		// 降级：无 IntersectionObserver 时直接显示
		[].slice.call(content.querySelectorAll('img, .img-placeholder')).forEach(function (el) {
			el.classList.add('loaded');
		});
	}

	// ---- 文章页：阅读进度条 + 返回顶部 ----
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

// 滚动入场动画：给带 .reveal 的区块在进入视口时添加 .is-in
(function () {
	var body = document.body;
	if (!body || !window.IntersectionObserver) return;
	if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
	var els = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
	if (!els.length) return;
	body.className += (body.className ? ' ' : '') + 'reveal-js';
	els.forEach(function (el, i) { el.style.setProperty('--reveal-i', String(i % 6)); });
	var io = new IntersectionObserver(function (entries) {
		entries.forEach(function (en) {
			if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
		});
	}, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
	els.forEach(function (el) { io.observe(el); });
})();
