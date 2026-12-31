/* ==========================================================================
   Universal Blog Bilingual & Auto-Translation Engine (blog-translate.js)
   - Syncs with site-wide localStorage['physicalma-lang'], ?lang=en|zh, and
     browser language (auto-translates to English for non-Chinese browsers).
   - Tier 1: Instant zero-latency curated English sidecar JSON (data-i18n-en)
             matched by normalized Chinese text (never breaks if paragraphs move).
   - Tier 2: Automatic client-side live translation for ANY Chinese blog post
             (present or future) with localStorage caching, viewport-first
             ordering, inline-tag preservation, and multi-provider fallback
             (Google GTX -> MyMemory -> Lingva, works in & outside China).
   ========================================================================== */
(function () {
  'use strict';

  if (window.__BLOG_TRANSLATE_INIT__) return;
  window.__BLOG_TRANSLATE_INIT__ = true;

  var LANG_STORAGE_KEY = 'physicalma-lang';
  var CACHE_KEY = 'blog-tr-cache-v1';
  var MAX_CACHE_ENTRIES = 900;
  var CJK_RE = /[\u4e00-\u9fff]/;

  var htmlEl = document.documentElement;
  var postRoot = document.querySelector('.post');
  var mdRoot = document.getElementById('markdown-content');
  var isDeck = document.body.getAttribute('data-blog-translate') === 'deck';
  var isBlogIndex = document.body.getAttribute('data-blog-translate') === 'index' ||
    Boolean(document.querySelector('.post-list') && !mdRoot);

  var sidecarUrl =
    (postRoot && postRoot.getAttribute('data-i18n-en')) ||
    (document.querySelector('meta[name="blog-i18n-en"]') &&
      document.querySelector('meta[name="blog-i18n-en"]').getAttribute('content')) ||
    '';

  var currentLang = 'zh';
  var activeRunId = 0;
  var preferredProvider = null; // 'gtx' | 'mymemory' | 'lingva'
  var sidecarData = null;
  var sidecarLoaded = false;

  // Original snapshots so switching back to Chinese is 100% lossless & instant
  var origDocTitle = document.title;
  var origHtmlMap = new WeakMap();
  var origUiMap = new WeakMap();
  var translatableNodes = [];

  // ------------------------------------------------------------------------
  // 1. Utility & Persistent Cache Helpers
  // ------------------------------------------------------------------------
  function normalizeKey(str) {
    return String(str || '')
      .replace(/\u00a0/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function hashText(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h += (h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24);
    }
    return (h >>> 0).toString(36) + '_' + str.length;
  }

  var trCache = {};
  try {
    var rawCache = localStorage.getItem(CACHE_KEY);
    if (rawCache) {
      var parsed = JSON.parse(rawCache);
      if (parsed && typeof parsed === 'object') trCache = parsed;
    }
  } catch (_) {}

  function saveCache() {
    try {
      var keys = Object.keys(trCache);
      if (keys.length > MAX_CACHE_ENTRIES) {
        var drop = keys.length - MAX_CACHE_ENTRIES;
        for (var i = 0; i < drop; i++) delete trCache[keys[i]];
      }
      localStorage.setItem(CACHE_KEY, JSON.stringify(trCache));
    } catch (_) {}
  }

  function getCached(key) {
    var v = trCache[hashText(key)];
    return typeof v === 'string' && v.length ? v : null;
  }

  function setCached(key, val) {
    if (!val || typeof val !== 'string') return;
    trCache[hashText(key)] = val;
  }

  function getUrlLangParam() {
    try {
      var p = new URLSearchParams(window.location.search).get('lang');
      if (!p) return null;
      var low = p.toLowerCase();
      if (low === 'en' || low.indexOf('en-') === 0) return 'en';
      if (low === 'zh' || low.indexOf('zh-') === 0) return 'zh';
    } catch (_) {}
    return null;
  }

  function detectInitialLang() {
    var qp = getUrlLangParam();
    if (qp) return qp;
    try {
      var saved = localStorage.getItem(LANG_STORAGE_KEY);
      if (saved === 'en' || saved === 'zh') return saved;
    } catch (_) {}
    // Auto-translate to English for international (non-Chinese) browsers!
    var navLang = (navigator.language || navigator.userLanguage || '').toLowerCase();
    if (navLang && navLang.indexOf('zh') !== 0) {
      return 'en';
    }
    return 'zh';
  }

  function updateUrlLangParam(lang, push) {
    try {
      var u = new URL(window.location.href);
      if (lang === 'en') u.searchParams.set('lang', 'en');
      else u.searchParams.delete('lang');
      if (push && window.history && window.history.replaceState) {
        window.history.replaceState(null, '', u.pathname + u.search + u.hash);
      }
    } catch (_) {}
  }

  // ------------------------------------------------------------------------
  // 2. UI Chrome Updates (Navbar Button, Post Lang Bar, Status, Breadcrumbs)
  // ------------------------------------------------------------------------
  function setStatus(text, state) {
    var el = document.getElementById('blog-tr-status');
    if (!el) return;
    el.textContent = text || '';
    el.setAttribute('data-state', state || 'idle');
  }

  function syncButtons(lang) {
    htmlEl.lang = lang === 'en' ? 'en' : 'zh-CN';
    htmlEl.setAttribute('data-blog-lang', lang);

    // Header navbar toggle
    var navBtn = document.getElementById('blog-nav-lang-toggle');
    if (navBtn) {
      navBtn.textContent = lang === 'en' ? '中文' : 'EN';
      navBtn.title = lang === 'en' ? 'Switch to Original Chinese (中文原文)' : 'Auto-translate to English';
    }

    // Post header segmented pill buttons
    var segBtns = document.querySelectorAll('[data-blog-set-lang]');
    for (var i = 0; i < segBtns.length; i++) {
      var b = segBtns[i];
      var active = b.getAttribute('data-blog-set-lang') === lang;
      b.classList.toggle('active', active);
      b.setAttribute('aria-pressed', active ? 'true' : 'false');
    }

    // Deck floating toggle button
    var deckBtn = document.getElementById('deck-lang-btn');
    if (deckBtn) {
      deckBtn.textContent = lang === 'en' ? '中文' : 'EN';
    }

    if (mdRoot) {
      mdRoot.querySelectorAll('[data-alt-en], [data-aria-en]').forEach(function (el) {
        var isImage = el.hasAttribute('data-alt-en');
        var attr = isImage ? 'alt' : 'aria-label';
        var key = isImage ? 'data-alt-' : 'data-aria-';
        if (!el.hasAttribute(key + 'zh')) el.setAttribute(key + 'zh', el.getAttribute(attr) || '');
        el.setAttribute(attr, el.getAttribute(key + lang));
      });
      var team = mdRoot.querySelector('.paper-team[lang]');
      if (team) team.lang = htmlEl.lang;
    }

    // Swap any explicit [data-en] / [data-zh] UI elements
    var uiEls = document.querySelectorAll('[data-en], [data-zh]');
    for (var j = 0; j < uiEls.length; j++) {
      var el = uiEls[j];
      if (el.closest('.be-ui')) continue;
      if (!origUiMap.has(el)) {
        origUiMap.set(el, el.innerHTML);
      }
      if (lang === 'en') {
        var enVal = el.getAttribute('data-en');
        if (enVal !== null && enVal !== '') el.innerHTML = enVal;
      } else {
        var zhVal = el.getAttribute('data-zh');
        el.innerHTML = zhVal !== null && zhVal !== '' ? zhVal : origUiMap.get(el);
      }
    }
  }

  // ------------------------------------------------------------------------
  // 3. Collect Translatable Elements (Prose Posts vs Slide Decks vs Index)
  // ------------------------------------------------------------------------
  function shouldSkipNode(el) {
    if (!el || el.nodeType !== 1) return true;
    if (el.closest('pre, code, script, style, svg, math, .MathJax, .mjx-container, .katex, .be-ui, [data-no-translate], #editToggle, #blog-lang-float')) {
      return true;
    }
    return false;
  }

  function collectTranslatableNodes() {
    var list = [];
    var seen = new Set();

    function add(el) {
      if (!el || seen.has(el) || shouldSkipNode(el)) return;
      var txt = normalizeKey(el.textContent);
      if (!txt || !CJK_RE.test(txt)) return;
      seen.add(el);
      if (!origHtmlMap.has(el)) {
        origHtmlMap.set(el, { html: el.innerHTML, key: txt });
      }
      list.push(el);
    }

    if (isDeck) {
      // For standalone HTML slide decks (e.g. /blog/eai-sdl/), target leaf / inline-only
      // elements inside slides so 1920x1080 absolute layout containers stay untouched.
      var blockTags = {
        DIV: 1, SECTION: 1, ARTICLE: 1, UL: 1, OL: 1, TABLE: 1, THEAD: 1,
        TBODY: 1, TR: 1, FIGURE: 1, HEADER: 1, FOOTER: 1, NAV: 1, ASIDE: 1,
        H1: 1, H2: 1, H3: 1, H4: 1, H5: 1, H6: 1, P: 1, LI: 1, BLOCKQUOTE: 1
      };
      var candidates = document.querySelectorAll('.slide h1, .slide h2, .slide h3, .slide h4, .slide p, .slide li, .slide td, .slide th, .slide div, .slide span, .slide figcaption');
      for (var i = 0; i < candidates.length; i++) {
        var el = candidates[i];
        if (shouldSkipNode(el)) continue;
        // Skip if it has any block-level child element that itself holds CJK text
        var hasBlockChild = false;
        for (var c = 0; c < el.children.length; c++) {
          var ch = el.children[c];
          if (blockTags[ch.tagName] && CJK_RE.test(ch.textContent || '')) {
            hasBlockChild = true;
            break;
          }
        }
        if (hasBlockChild) continue;
        // Skip spans whose parent was already collected
        if (el.tagName === 'SPAN' && el.parentElement && seen.has(el.parentElement)) continue;
        add(el);
      }
      return list;
    }

    // Standard Jekyll Post Title
    var postTitle = document.querySelector('.post-header h1.post-title');
    if (postTitle && !postTitle.getAttribute('data-en')) {
      add(postTitle);
    }

    if (mdRoot) {
      // Collect semantic text blocks inside #markdown-content
      var sel = [
        '.paper-team .paper-heading strong',
        '.paper-team .paper-heading small',
        '.paper-team .paper-roles span',
        '.paper-team .paper-institutions span',
        '.paper-team .paper-links a',
        '.semd-outline > strong',
        '.semd-outline .section-label',
        'h2', 'h3', 'h4', 'h5',
        'p', 'li', 'blockquote', 'figcaption', 'td', 'th', 'summary'
      ].join(', ');
      var nodes = mdRoot.querySelectorAll(sel);
      for (var k = 0; k < nodes.length; k++) {
        var node = nodes[k];
        if (shouldSkipNode(node)) continue;
        if (node.closest('.paper-team') && (node.tagName === 'P')) continue;
        if (node.closest('.semd-outline') && (node.tagName === 'LI')) continue;
        // Avoid double-translating nested <p> inside <li> or <blockquote>
        if ((node.tagName === 'LI' || node.tagName === 'BLOCKQUOTE') && node.querySelector('p')) continue;
        if (node.parentElement && node.parentElement.closest('li, blockquote') && seen.has(node.parentElement.closest('li, blockquote'))) continue;
        add(node);
      }
    } else if (isBlogIndex) {
      var idxNodes = document.querySelectorAll('.post-list h3 a, .post-list > li > p:not(.post-meta):not(.post-tags)');
      for (var m = 0; m < idxNodes.length; m++) {
        if (!idxNodes[m].getAttribute('data-en')) add(idxNodes[m]);
      }
    }

    return list;
  }

  // ------------------------------------------------------------------------
  // 4. Inline Tag-Safe Markup Packaging (Preserves <a>, <strong>, <code>, <sup>)
  // ------------------------------------------------------------------------
  function prepareForLiveTranslation(origHtml) {
    var box = document.createElement('div');
    box.innerHTML = origHtml;

    // If the entire block is wrapped in a single <strong>...</strong>, unwrap & rewrap cleanly
    var wrapStrong = false;
    if (
      box.childNodes.length === 1 &&
      box.firstChild.nodeType === 1 &&
      (box.firstChild.tagName === 'STRONG' || box.firstChild.tagName === 'B')
    ) {
      wrapStrong = true;
      box.innerHTML = box.firstChild.innerHTML;
    }

    var codeTokens = [];
    var linkHrefs = [];

    // Protect <code>, <sup>, <sub> (e.g. chemical formulas, identifiers)
    var protectedEls = box.querySelectorAll('code, sup, sub');
    for (var i = 0; i < protectedEls.length; i++) {
      var pel = protectedEls[i];
      var tok = 'XTAG' + codeTokens.length + 'X';
      codeTokens.push(pel.outerHTML);
      pel.replaceWith(document.createTextNode(tok));
    }

    // Protect <a> links while translating their visible text
    var links = box.querySelectorAll('a');
    for (var j = 0; j < links.length; j++) {
      var a = links[j];
      var idx = linkHrefs.length;
      linkHrefs.push({
        href: a.getAttribute('href') || '',
        target: a.getAttribute('target') || '',
        rel: a.getAttribute('rel') || '',
        cls: a.getAttribute('class') || ''
      });
      var label = a.textContent || '';
      a.replaceWith(document.createTextNode('[[L' + idx + ']]' + label + '[[/L' + idx + ']]'));
    }

    // Protect inline <strong> spans
    var strongs = box.querySelectorAll('strong, b');
    for (var s = 0; s < strongs.length; s++) {
      var st = strongs[s];
      st.replaceWith(document.createTextNode('[[B]]' + (st.textContent || '') + '[[/B]]'));
    }

    return {
      text: normalizeKey(box.textContent),
      wrapStrong: wrapStrong,
      codeTokens: codeTokens,
      linkHrefs: linkHrefs
    };
  }

  function escapeHtml(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function restoreAfterLiveTranslation(translatedText, pkg) {
    var out = escapeHtml(translatedText || '');

    // Restore inline <strong> pairs cleanly; strip stray markers if broken
    out = out.replace(/\[\[\s*B\s*\]\]([\s\S]*?)\[\[\s*\/\s*B\s*\]\]/gi, '<strong>$1</strong>');
    out = out.replace(/\[\[\s*\/?\s*B\s*\]\]/gi, '');

    // Restore <a> links cleanly
    out = out.replace(/\[\[\s*L(\d+)\s*\]\]([\s\S]*?)\[\[\s*\/\s*L\1\s*\]\]/gi, function (_, numStr, inner) {
      var meta = pkg.linkHrefs[parseInt(numStr, 10)];
      if (!meta || !meta.href) return inner;
      var attrs = ' href="' + escapeHtml(meta.href) + '"';
      if (meta.target) attrs += ' target="' + escapeHtml(meta.target) + '"';
      if (meta.rel) attrs += ' rel="' + escapeHtml(meta.rel) + '"';
      if (meta.cls) attrs += ' class="' + escapeHtml(meta.cls) + '"';
      return '<a' + attrs + '>' + inner + '</a>';
    });
    out = out.replace(/\[\[\s*\/?\s*L\d+\s*\]\]/gi, '');

    // Restore protected <code>, <sup>, <sub>
    for (var i = 0; i < pkg.codeTokens.length; i++) {
      var re = new RegExp('XTAG' + i + 'X', 'gi');
      out = out.replace(re, pkg.codeTokens[i]);
    }

    if (pkg.wrapStrong) {
      out = '<strong>' + out + '</strong>';
    }
    return out;
  }

  // ------------------------------------------------------------------------
  // 5. Multi-Provider Live Translation Fetchers (Global + China Fallback)
  // ------------------------------------------------------------------------
  function fetchWithTimeout(url, ms) {
    var ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, ms) : null;
    return fetch(url, ctrl ? { signal: ctrl.signal } : {})
      .finally(function () { if (timer) clearTimeout(timer); });
  }

  function translateViaGtxSingle(text) {
    var url =
      'https://translate.googleapis.com/translate_a/single?client=gtx&sl=zh-CN&tl=en&dt=t&q=' +
      encodeURIComponent(text);
    return fetchWithTimeout(url, 4500)
      .then(function (r) {
        if (!r.ok) throw new Error('GTX HTTP ' + r.status);
        return r.json();
      })
      .then(function (data) {
        if (!Array.isArray(data) || !Array.isArray(data[0])) throw new Error('Bad GTX payload');
        var res = '';
        for (var i = 0; i < data[0].length; i++) {
          if (data[0][i] && data[0][i][0]) res += data[0][i][0];
        }
        return res.trim();
      });
  }

  function translateViaMyMemorySingle(text) {
    // MyMemory caps requests around 500 chars; split long paragraphs by sentence cleanly
    if (text.length > 440) {
      var parts = text.match(/[^。！？.!?\n]+[。！？.!?\n]?/g) || [text];
      var chunks = [];
      var cur = '';
      for (var i = 0; i < parts.length; i++) {
        if (cur && (cur.length + parts[i].length) > 420) {
          chunks.push(cur);
          cur = parts[i];
        } else {
          cur += parts[i];
        }
      }
      if (cur) chunks.push(cur);
      return chunks.reduce(function (p, ch) {
        return p.then(function (acc) {
          return translateViaMyMemorySingle(ch).then(function (tr) { return acc ? acc + ' ' + tr : tr; });
        });
      }, Promise.resolve(''));
    }

    var url =
      'https://api.mymemory.translated.net/get?q=' +
      encodeURIComponent(text) +
      '&langpair=zh-CN|en';
    return fetchWithTimeout(url, 5500)
      .then(function (r) {
        if (!r.ok) throw new Error('MyMemory HTTP ' + r.status);
        return r.json();
      })
      .then(function (data) {
        var out = data && data.responseData && data.responseData.translatedText;
        if (!out || /MYMEMORY WARNING/i.test(out)) throw new Error('MyMemory unavailable');
        return out.trim();
      });
  }

  function translateViaLingvaSingle(text) {
    var url = 'https://lingva.ml/api/v1/zh/en/' + encodeURIComponent(text);
    return fetchWithTimeout(url, 4500)
      .then(function (r) {
        if (!r.ok) throw new Error('Lingva HTTP ' + r.status);
        return r.json();
      })
      .then(function (data) {
        if (!data || !data.translation) throw new Error('Bad Lingva payload');
        return String(data.translation).trim();
      });
  }

  function translateBatchGtx(texts) {
    if (texts.length === 1) {
      return translateViaGtxSingle(texts[0]).then(function (t) { return [t]; });
    }
    var sep = '\nZXQSEPQXZ\n';
    var joined = texts.join(sep);
    return translateViaGtxSingle(joined).then(function (res) {
      var parts = res.split(/\s*ZXQSEPQXZ\s*/i);
      if (parts.length === texts.length) {
        return parts.map(function (p) { return p.trim(); });
      }
      // Fallback to individual calls if delimiter got merged
      return Promise.all(texts.map(translateViaGtxSingle));
    });
  }

  function translateBatchWithFallback(texts) {
    var order = preferredProvider === 'mymemory'
      ? ['mymemory', 'lingva', 'gtx']
      : preferredProvider === 'lingva'
        ? ['lingva', 'mymemory', 'gtx']
        : ['gtx', 'mymemory', 'lingva'];

    function tryAt(idx) {
      if (idx >= order.length) return Promise.reject(new Error('All translation endpoints unavailable'));
      var prov = order[idx];
      var prom;
      if (prov === 'gtx') {
        prom = translateBatchGtx(texts);
      } else if (prov === 'mymemory') {
        prom = texts.reduce(function (p, t) {
          return p.then(function (arr) {
            return translateViaMyMemorySingle(t).then(function (tr) { arr.push(tr); return arr; });
          });
        }, Promise.resolve([]));
      } else {
        prom = Promise.all(texts.map(translateViaLingvaSingle));
      }

      return prom.then(function (out) {
        preferredProvider = prov;
        return out;
      }).catch(function () {
        return tryAt(idx + 1);
      });
    }

    return tryAt(0);
  }

  // ------------------------------------------------------------------------
  // 6. Sidecar Loader & Full Page Translation Orchestrator
  // ------------------------------------------------------------------------
  function loadSidecarOnce() {
    if (sidecarLoaded || !sidecarUrl) return Promise.resolve(sidecarData);
    sidecarLoaded = true;
    return fetch(sidecarUrl, { cache: 'no-cache' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) {
        if (data && typeof data === 'object') sidecarData = data;
        return sidecarData;
      })
      .catch(function () { return null; });
  }

  function restoreChinese() {
    activeRunId += 1;
    currentLang = 'zh';
    document.title = origDocTitle;
    for (var i = 0; i < translatableNodes.length; i++) {
      var el = translatableNodes[i];
      var snap = origHtmlMap.get(el);
      if (snap) el.innerHTML = snap.html;
    }
    syncButtons('zh');
    setStatus('', 'idle');
  }

  function translateToEnglish() {
    var runId = ++activeRunId;
    currentLang = 'en';
    syncButtons('en');
    setStatus('Loading English…', 'busy');

    if (!translatableNodes.length) {
      translatableNodes = collectTranslatableNodes();
    }

    loadSidecarOnce().then(function (sidecar) {
      if (runId !== activeRunId) return;

      // Update page title if provided via frontmatter data-title-en or sidecar
      var enTitle =
        (sidecar && sidecar.title) ||
        (postRoot && postRoot.getAttribute('data-title-en')) ||
        '';
      if (enTitle) {
        var h1 = document.querySelector('.post-header h1.post-title');
        if (h1) {
          if (!origHtmlMap.has(h1)) {
            origHtmlMap.set(h1, { html: h1.innerHTML, key: normalizeKey(h1.textContent) });
          }
          h1.textContent = enTitle;
        }
        document.title = enTitle + ' | Yang Li';
      }

      var sidecarSegs = (sidecar && sidecar.segments) || {};
      var pending = [];
      var sidecarHits = 0;
      var cacheHits = 0;

      for (var i = 0; i < translatableNodes.length; i++) {
        var el = translatableNodes[i];
        var snap = origHtmlMap.get(el);
        if (!snap) continue;
        // Skip title if already translated above
        if (enTitle && el.matches && el.matches('.post-header h1.post-title')) continue;

        if (Object.prototype.hasOwnProperty.call(sidecarSegs, snap.key)) {
          el.innerHTML = sidecarSegs[snap.key];
          sidecarHits += 1;
          continue;
        }

        var cachedHtml = getCached(snap.html);
        if (cachedHtml) {
          el.innerHTML = cachedHtml;
          cacheHits += 1;
          continue;
        }

        var rect = el.getBoundingClientRect();
        var priority = rect.top >= -120 && rect.top <= window.innerHeight * 1.4 ? 0 : 1;
        pending.push({
          el: el,
          snap: snap,
          priority: priority,
          top: rect.top
        });
      }

      if (!pending.length) {
        if (sidecarHits > 0 && cacheHits === 0) {
          setStatus('Curated English edition', 'done');
        } else if (isBlogIndex) {
          setStatus('English', 'done');
        } else {
          setStatus('Auto-translated to English', 'done');
        }
        return;
      }

      // Sort viewport-visible elements first, then document order
      pending.sort(function (a, b) {
        if (a.priority !== b.priority) return a.priority - b.priority;
        return a.top - b.top;
      });

      // Group into batches (~1200 chars each, max 10 items)
      var batches = [];
      var curBatch = [];
      var curLen = 0;
      for (var j = 0; j < pending.length; j++) {
        var item = pending[j];
        var pkg = prepareForLiveTranslation(item.snap.html);
        item.pkg = pkg;
        var len = pkg.text.length;
        if (curBatch.length >= 10 || (curBatch.length > 0 && curLen + len > 1200)) {
          batches.push(curBatch);
          curBatch = [];
          curLen = 0;
        }
        curBatch.push(item);
        curLen += len;
      }
      if (curBatch.length) batches.push(curBatch);

      var totalItems = pending.length;
      var doneItems = 0;
      var failedItems = 0;
      setStatus('Auto-translating… 0/' + totalItems, 'busy');

      var batchCursor = 0;
      var CONCURRENCY = 2;

      function nextWorker() {
        if (runId !== activeRunId) return Promise.resolve();
        var bIdx = batchCursor++;
        if (bIdx >= batches.length) return Promise.resolve();
        var batch = batches[bIdx];
        var texts = batch.map(function (it) { return it.pkg.text; });

        return translateBatchWithFallback(texts)
          .then(function (results) {
            if (runId !== activeRunId) return;
            for (var r = 0; r < batch.length; r++) {
              var trHtml = restoreAfterLiveTranslation(results[r], batch[r].pkg);
              batch[r].el.innerHTML = trHtml;
              setCached(batch[r].snap.html, trHtml);
            }
            doneItems += batch.length;
            saveCache();
            setStatus('Auto-translating… ' + doneItems + '/' + totalItems, 'busy');
          })
          .catch(function () {
            failedItems += batch.length;
          })
          .then(nextWorker);
      }

      var workers = [];
      for (var w = 0; w < Math.min(CONCURRENCY, batches.length); w++) {
        workers.push(nextWorker());
      }

      Promise.all(workers).then(function () {
        if (runId !== activeRunId) return;
        if (failedItems === totalItems) {
          setStatus('Translation service unreachable — showing Chinese', 'warn');
        } else if (failedItems > 0) {
          setStatus('Partially translated (' + doneItems + '/' + totalItems + ')', 'warn');
        } else {
          setStatus('Auto-translated to English', 'done');
        }
      });
    });
  }

  function setBlogLang(lang, persistChoice) {
    var target = lang === 'en' ? 'en' : 'zh';
    if (persistChoice) {
      try { localStorage.setItem(LANG_STORAGE_KEY, target); } catch (_) {}
      updateUrlLangParam(target, true);
    }
    if (target === 'en') translateToEnglish();
    else restoreChinese();
  }

  // ------------------------------------------------------------------------
  // 7. Wire Controls & Boot
  // ------------------------------------------------------------------------
  function bindControls() {
    var navBtn = document.getElementById('blog-nav-lang-toggle');
    if (navBtn) {
      navBtn.addEventListener('click', function () {
        setBlogLang(currentLang === 'en' ? 'zh' : 'en', true);
      });
    }

    var segBtns = document.querySelectorAll('[data-blog-set-lang]');
    for (var i = 0; i < segBtns.length; i++) {
      segBtns[i].addEventListener('click', function () {
        setBlogLang(this.getAttribute('data-blog-set-lang'), true);
      });
    }

    var deckBtn = document.getElementById('deck-lang-btn');
    if (deckBtn) {
      deckBtn.addEventListener('click', function () {
        setBlogLang(currentLang === 'en' ? 'zh' : 'en', true);
      });
    }

    var shareBtn = document.getElementById('blog-copy-en-link');
    if (shareBtn) {
      shareBtn.addEventListener('click', function () {
        try {
          var u = new URL(window.location.href);
          var sharePage = mdRoot && mdRoot.querySelector('[data-share-en]');
          if (currentLang === 'en' && sharePage && u.protocol === 'https:') {
            u.pathname = sharePage.getAttribute('data-share-en');
            u.searchParams.delete('lang');
          } else {
            u.searchParams.set('lang', currentLang === 'en' ? 'en' : 'zh');
          }
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(u.toString()).then(function () {
              var old = shareBtn.textContent;
              shareBtn.textContent = currentLang === 'en' ? 'Copied!' : '已复制链接';
              setTimeout(function () { shareBtn.textContent = old; }, 1600);
            });
          }
        } catch (_) {}
      });
    }
  }

  function boot() {
    translatableNodes = collectTranslatableNodes();
    bindControls();
    var initLang = detectInitialLang();
    if (initLang === 'en') {
      translateToEnglish();
    } else {
      syncButtons('zh');
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

  window.BlogTranslate = {
    setLang: function (lang) { setBlogLang(lang, true); },
    getLang: function () { return currentLang; }
  };
})();
