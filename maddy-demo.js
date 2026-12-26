/* Meet Maddy: a small demo copy of the Pa Naturals shopping assistant, for this portfolio.
   Product names, sizes and prices are a snapshot of panaturalsonline.com on 25 December 2026. */
(function () {
  'use strict';
  var A = '50 g,100 g,250 g,500 g,1 kg', B = '100 ml,250 ml,500 ml,1 L,2 L';
  // key, title, sizes, prices, made from, words she knows for it
  var P = [
    ['moringa', 'Moringa Powder', A, '79,139,319,599,1099', '100% Moringa (Drumstick) Leaf Powder', 'moringa munagaku munugaku munaga drumstick మునగ మునగాకు मोरिंगा सहजन'],
    ['ghee', 'Homemade Buffalo Ghee', B, '169,369,679,1299,2499', 'Cream (migada / malai) from buffalo milk', 'ghee ghi neyyi nei నెయ్యి घी'],
    ['mirchi', 'Mirchi Powder', A, '49,89,179,329,619', '100% Red Chilli (Dried and Ground)', 'mirchi chilli chili chillies karam mirapakaram మిర్చి కారం मिर्च मिर्ची'],
    ['turmeric', 'Turmeric Powder', A, '45,69,139,249,469', '', 'turmeric haldi pasupu పసుపు हल्दी'],
    ['beetroot', 'Beetroot Powder', '20 g', '39', 'beetroot', 'beetroot beet chukandar బీట్రూట్ बीटरूट चुकंदर'],
    ['neem', 'Neem Leaf Powder', A, '69,119,249,449,799', '', 'neem vepa vepaku వేప नीम'],
    ['coconut', 'Coconut Oil', B, '49,109,199,379,729', '', 'coconut kobbari nariyal కొబ్బరి नारियल'],
    ['garam', 'Homemade Garam Masala', A, '79,139,319,599,1149', '', 'garam masala గరం मसाला'],
    ['carrot', 'Carrot Halwa', A, '45,79,179,329,599', '', 'carrot gajar halwa halva హల్వా गाजर हलवा'],
    ['laddoo', 'Dry Fruit Laddoo', A, '79,149,339,649,1249', '', 'laddoo laddu ladoo లడ్డు लड्डू']
  ].map(function (p) { return { k: p[0], t: p[1], s: p[2].split(','), c: p[3].split(',').map(Number), m: p[4], w: p[5].split(' ') }; });
  var EX = [['A price', 'moringa 250 g price'], ['In Telugu', 'మునగాకు ధర ఎంత'], ['In Hindi', 'घी की कीमत'], ['A spelling mistake', 'turmric price'], ['Ingredients', 'What is ghee made from?'], ['Delivery', 'When will it be delivered?'], ['A health question', 'Is moringa good for diabetes?'], ['A problem', 'I want a refund'], ['Something she can’t know', 'Will it rain tomorrow?']];

  function norm(s) { return String(s).toLowerCase().normalize('NFC').replace(/['’]/g, '').replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim(); }
  function near(a, b) {
    if (a.length < 5 || b.length < 5 || a[0] !== b[0] || Math.abs(a.length - b.length) > 1) return false;
    var p = [], i, j, c; for (j = 0; j <= b.length; j++) p[j] = j;
    for (i = 1; i <= a.length; i++) { c = [i]; for (j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1] ? 1 : 0)); p = c; }
    return p[b.length] <= 1;
  }
  function find(q) {
    var ws = norm(q).split(' '), i, j, hit = null;
    for (i = 0; i < ws.length && !hit; i++) for (j = 0; j < P.length; j++) if (P[j].w.indexOf(ws[i]) >= 0) { hit = { p: P[j], w: ws[i], how: 'exact' }; break; }
    for (i = 0; i < ws.length && !hit; i++) if (/^[a-z]{5,}$/.test(ws[i])) for (j = 0; j < P.length && !hit; j++) for (var k = 0; k < P[j].w.length; k++) if (/^[a-z]/.test(P[j].w[k]) && near(ws[i], P[j].w[k])) { hit = { p: P[j], w: ws[i], how: 'typo', to: P[j].w[k] }; break; }
    return hit;
  }
  function size(q) {
    var m = norm(q).match(/(\d+)\s*(kgs?|kilos?|grams?|gms?|g|ml|litres?|liters?|l)\b/); if (!m) return '';
    var n = +m[1], u = m[2]; if (/^k/.test(u)) return n + ' kg'; if (/^l/.test(u)) return n + ' L';
    if (u === 'ml') return n >= 1000 ? n / 1000 + ' L' : n + ' ml'; return n >= 1000 ? n / 1000 + ' kg' : n + ' g';
  }
  function rs(n) { return 'Rs. ' + n.toFixed(2); }
  function lang(s) { return /[\u0C00-\u0C7F]/.test(s) ? 'Telugu' : /[\u0900-\u097F]/.test(s) ? 'Hindi' : 'English'; }
  var misses = 0;
  function answer(raw) {
    var q = ' ' + norm(raw) + ' ', h = find(raw), sz = size(raw), L = lang(raw), x = [], has = function (re) { return re.test(q); };
    if (has(/ (refund|return|replace|damaged|broken|wrong|missing|agent|human|person|complaint|cancel) /)) { misses = 0; return { pose: 'curious', t: 'I’m sorry about that. I will connect you to an agent.', x: ['Spotted a problem word, so she stops selling.', 'On the store she opens a short form that emails the team, or a WhatsApp chat.', 'She hides anything that looks like a card number before sending it.'] }; }
    if (h) { misses = 0; x.push(h.how === 'typo' ? 'Read “' + h.w + '” as “' + h.to + '”: one letter wrong is fine.' : (L !== 'English' ? L + ' word “' + h.w + '” matched to ' + h.p.t + '.' : 'Matched “' + h.w + '” to ' + h.p.t + '.')); }
    if (has(/ (diabet\w*|sugar patient|bp|blood pressure|cholesterol|pregnan\w*|baby|thyroid|cancer|cure|weight loss|disease) /)) { misses = 0; x.push('Spotted a health word. That rule comes before everything about products.', 'She lists only what the food is made from, and makes no health claim.'); return { pose: 'curious', t: 'I can’t give medical advice. Please ask your doctor before using a food for a health condition, in pregnancy, or for a baby.' + (h && h.p.m ? '\n\n' + h.p.t + ' is made from: ' + h.p.m + '.' : ''), p: h && h.p, x: x }; }
    if (h && has(/ (ingredients?|made|contains?|pure|natural|homemade) /)) {
      if (h.p.m) { x.push('Took the ingredients from the product’s own page.', 'She adds nothing that isn’t written there.'); return { pose: 'point', t: h.p.t + ' is made from: ' + h.p.m + '.', p: h.p, x: x }; }
      return { pose: 'curious', t: 'This small demo doesn’t carry the ingredients for ' + h.p.t + '. Maddy on the store does.', p: h.p, x: x };
    }
    if (h) {
      var i = sz ? h.p.s.indexOf(sz) : -1;
      if (sz) x.push('Read the size as ' + sz + '.');
      x.push('Looked up the price in the store’s product list. She never makes one up.');
      if (sz && i < 0) return { pose: 'curious', t: 'We don’t have ' + h.p.t + ' in ' + sz + '. The sizes are ' + h.p.s.join(', ') + '.', p: h.p, x: x };
      if (sz) return { pose: 'point', t: h.p.t + ', ' + sz + ', is ' + rs(h.p.c[i]) + '.', p: h.p, i: i, x: x };
      return { pose: 'point', t: has(/ (price|cost|how much|rate|ధర|ఎంత|कीमत|कितने|दाम) /) ? h.p.t + ' starts at ' + rs(h.p.c[0]) + ' for ' + h.p.s[0] + '. Choose a size to see its price:' : 'Yes, we have ' + h.p.t + '!', p: h.p, x: x };
    }
    if (has(/ (ship\w*|deliver\w*|courier|డెలివరీ|डिलीवरी) /)) { misses = 0; return { pose: 'idle', t: '• We deliver across India.\n• Delivery time depends on where you live, so I can’t promise a date here.\n• Any delivery charge is shown at checkout before you pay.', x: ['Spotted a delivery word and used the store’s delivery rules.', 'No date is stored, so she says so and links the shipping policy.'] }; }
    if (has(/ (hi|hello|hey|namaste|namaskaram|నమస్తే|नमस्ते|who are you|your name|maddy) /)) { misses = 0; return { pose: 'thumbs', t: 'Hi! I’m Maddy. Ask me about any product, its price or ingredients, delivery, or an order.', x: ['Recognised a greeting.'] }; }
    misses++;
    if (misses > 1) { misses = 0; return { pose: 'curious', t: 'I don’t want to guess and give you a wrong answer. Shall I connect you to an agent?', x: ['Second question in a row with no match.', 'She offers a person instead of inventing an answer.'] }; }
    return { pose: 'curious', t: 'Sorry, I didn’t understand that. Could you say it another way, or choose one of these?', x: ['No product, delivery or order words found.', 'She admits it. Ask one more thing she can’t know and she offers a person.'] };
  }

  var CSS = '.md{--g:#1f5c30;--c:#fffaf0;--k:#3b2415;--m:#8c1243;--y:#f5b72a;color:var(--k);text-align:left;font-size:16px;line-height:1.5}.md *{box-sizing:border-box}.md h4{all:unset;display:block;font-weight:800;font-size:20px;line-height:1.25;color:var(--k)}.md p{margin:0;color:inherit}.md p.md-u{color:#fff}' +
    '.md-box{background:var(--c);border-radius:24px;overflow:hidden;border:1px solid #efe0c4}.md-top{display:grid;grid-template-columns:minmax(0,250px) minmax(0,1fr)}' +
    '.md-st{padding:22px 16px 0;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:6px;text-align:center}.md-st img{display:block;width:100%;max-width:250px;height:auto;border:0;border-radius:0}.md-st b{font-size:22px}.md-st span{font-size:14px;color:#6d5140}' +
    '.md-ch{display:flex;flex-direction:column;border-left:1px solid #efe0c4;min-width:0}.md-h{background:var(--g);color:#fff;padding:12px 18px;font-weight:700}.md-log{height:330px;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:10px}' +
    '.md-u,.md-a{max-width:88%;padding:10px 14px;border-radius:16px;white-space:pre-line;overflow-wrap:anywhere}.md-u{align-self:flex-end;background:var(--m);color:#fff;border-bottom-right-radius:5px}.md-a{align-self:flex-start;background:#fff;border:1px solid #efe0c4;border-bottom-left-radius:5px}' +
    '.md-pc{align-self:stretch;background:#fff;border:1px solid #efe0c4;border-radius:16px;padding:12px 14px;display:flex;flex-wrap:wrap;gap:8px 14px;align-items:center}.md-pc b{color:var(--m);flex:1 1 150px}.md-pc select{font:inherit;color:var(--k);min-height:44px;border-radius:99px;border:1.5px solid #cdb58d;background:#fff;padding:0 12px}.md-pc strong{min-width:92px}' +
    '.md-in{display:flex;gap:8px;padding:12px;border-top:1px solid #efe0c4;margin:0}.md-in input{flex:1;min-width:0;min-height:46px;border-radius:99px;border:1.5px solid #cdb58d;background:#fff;color:var(--k);padding:0 16px;font:inherit;font-size:16px}.md-in button{min-height:46px;border:0;border-radius:99px;background:var(--m);color:#fff;font:inherit;font-weight:700;padding:0 20px;cursor:pointer}' +
    '.md-ex{padding:16px 18px;border-top:1px solid #efe0c4}.md-ex>p{font-weight:700;margin-bottom:10px}.md-cs{display:flex;flex-wrap:wrap;gap:8px}.md-cs button,.md-sw button{font:inherit;font-size:15px;font-weight:600;min-height:44px;padding:8px 16px;border-radius:99px;border:1.5px solid var(--g);background:#fff;color:var(--g);cursor:pointer}.md-cs button:hover{background:var(--g);color:#fff}' +
    '.md-x{background:var(--g);color:#fff;padding:18px}.md-x h4{color:#fff;font-size:17px;margin-bottom:8px}.md-x ol{margin:0;padding-left:22px;color:#fff}.md-x li{margin:5px 0;color:#fff}.md-n{font-size:14px;margin-top:12px!important;color:inherit;opacity:.85}' +
    '.md-sw{display:inline-flex;gap:8px;flex-wrap:wrap;margin-bottom:16px}.md-sw button[aria-pressed=true]{background:var(--g);color:#fff}.md-df{background:var(--c);border:1px solid #efe0c4;border-radius:24px;padding:20px}.md-gr{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(270px,100%),1fr));gap:12px}.md-gr>div{border-radius:18px;padding:16px 18px;background:#ece7dd;color:#5b534b;transition:background .4s,color .4s}.md-gr b{display:block;margin-bottom:4px}.md-df.on .md-gr>div{color:#fff}.md-df.on .md-gr>div:nth-child(1){background:#8E1145}.md-df.on .md-gr>div:nth-child(2){background:#A84408}.md-df.on .md-gr>div:nth-child(3){background:#2C4A12}.md-df.on .md-gr>div:nth-child(4){background:#1f5c30}.md-df.on .md-gr>div:nth-child(5){background:#4A2310}.md-df.on .md-gr>div:nth-child(6){background:#5E0A2C}' +
    '.md :focus-visible{outline:3px solid var(--y);outline-offset:2px}@media (max-width:720px){.md-top{grid-template-columns:1fr}.md-st{flex-direction:row;padding:14px 16px 0;text-align:left}.md-st img{width:120px}.md-ch{border-left:0;border-top:1px solid #efe0c4}.md-log{height:310px}}@media (prefers-reduced-motion:no-preference){.md-u,.md-a,.md-pc{animation:mdIn .3s ease}@keyframes mdIn{from{transform:translateY(8px)}}}@media (prefers-reduced-motion:reduce){.md-gr>div{transition:none}}';
  function e(t, c, s) { var n = document.createElement(t); if (c) n.className = c; if (s != null) n.textContent = s; return n; }
  function css() { if (document.getElementById('md-css')) return; var s = e('style'); s.id = 'md-css'; s.textContent = CSS; document.head.append(s); }

  function chat(host) {
    css(); host.dataset.on = 1; host.classList.add('md'); var base = host.dataset.base || ''; misses = 0;
    var box = e('div', 'md-box'), top = e('div', 'md-top'), st = e('div', 'md-st'), who = e('div'), im = e('img'), ch = e('div', 'md-ch'), log = e('div', 'md-log'), f = e('form', 'md-in'), inp = e('input'), go = e('button', '', 'Ask'), ex = e('div', 'md-ex'), cs = e('div', 'md-cs'), x = e('div', 'md-x'), ol = e('ol');
    im.width = 300; im.height = 340; im.alt = 'Maddy, a cartoon shop assistant with long dark hair and a green jacket';
    function pose(p) { im.src = base + 'maddy-' + p + '.webp'; }
    pose('basket'); who.append(e('b', '', 'Maddy'), document.createElement('br'), e('span', '', 'Shop assistant at Pa Naturals')); st.append(who, im);
    log.tabIndex = 0; log.setAttribute('role', 'log'); log.setAttribute('aria-label', 'Chat with Maddy');
    inp.type = 'text'; inp.maxLength = 120; inp.placeholder = 'Type your own question'; inp.setAttribute('aria-label', 'Type a question for Maddy'); inp.autocomplete = 'off'; go.type = 'submit'; f.append(inp, go);
    ch.append(e('div', 'md-h', 'Try her here'), log, f); top.append(st, ch);
    ex.append(e('p', '', 'Tap a question to see what she does with it')); EX.forEach(function (q) { var b = e('button', '', q[0]); b.type = 'button'; b.onclick = function () { ask(q[1]); }; cs.append(b); }); ex.append(cs);
    x.setAttribute('aria-live', 'polite'); x.append(e('h4', '', 'How Maddy worked that out'), ol); 
    x.append(e('p', 'md-n', 'This is a small demo copy with ten products and prices from 25 December 2026. The full Maddy on the store reads the live product list.'));
    function steps(l) { ol.textContent = ''; l.forEach(function (s) { ol.append(e('li', '', s)); }); }
    function card(p, i) { var c = e('div', 'md-pc'), s = e('select'), pr = e('strong'); s.setAttribute('aria-label', 'Size of ' + p.t); p.s.forEach(function (z, k) { var o = e('option', '', z); o.value = k; s.append(o); }); s.value = i || 0; function sh() { pr.textContent = rs(p.c[+s.value]); } s.onchange = sh; sh(); c.append(e('b', '', p.t), s, pr); log.append(c); }
    function ask(t) { t = String(t).trim(); if (!t) return; var r = answer(t); log.append(e('p', 'md-u', t), e('p', 'md-a', r.t)); if (r.p) card(r.p, r.i); pose(r.pose); steps(r.x); log.scrollTop = log.scrollHeight; }
    f.onsubmit = function (v) { v.preventDefault(); ask(inp.value); inp.value = ''; };
    log.append(e('p', 'md-a', 'Hi! I’m Maddy. How can I help you today?\nAsk me about our products, prices, delivery or your order.')); steps(['She listens for product names, sizes and words such as price, delivery or refund.', 'She looks the answer up in the store’s own product list and rules.', 'If she can’t find it, she says so and offers a person.']);
    box.append(top, ex, x); host.append(box);
  }
  var D = [['The product', 'A flat photo in a grid.', 'A 3D pack that turns as you scroll, with its ingredients floating around it.'], ['The look', 'One colour scheme on every page.', 'Each hero product has its own colour world, and the page flows from one to the next.'], ['The culture', 'Product names in English only.', 'Large Telugu lettering behind each hero product, and Telugu on the packs.'], ['Getting help', 'A contact form or a long FAQ page.', 'Maddy answers in the chat, with a price, a size picker and an Add to cart button.'], ['Language', 'You need the exact English word.', 'Maddy knows Telugu, Hindi and English product names, and forgives small spelling mistakes.'], ['When it doesn’t know', 'A dead end, with no one to ask.', 'She says she won’t guess, then connects the customer to a person.']];
  function diff(host) {
    css(); host.dataset.on = 1; host.classList.add('md'); var b = e('div', 'md-df on'), sw = e('div', 'md-sw'), g = e('div', 'md-gr'), cells = [];
    sw.setAttribute('role', 'group'); sw.setAttribute('aria-label', 'Compare');
    D.forEach(function (d) { var c = e('div'), p = e('p'); c.append(e('b', '', d[0]), p); cells.push(p); g.append(c); });
    function show(i) { b.classList.toggle('on', i === 2); cells.forEach(function (p, k) { p.textContent = D[k][i]; }); [].forEach.call(sw.children, function (n, k) { n.setAttribute('aria-pressed', k === i - 1 ? 'true' : 'false'); }); }
    ['A basic shop page', 'Pa Naturals'].forEach(function (t, i) { var n = e('button', '', t); n.type = 'button'; n.onclick = function () { show(i + 1); }; sw.append(n); });
    show(2); b.append(sw, g); host.append(b);
  }
  function mount() { [].forEach.call(document.querySelectorAll('[data-maddy]:not([data-on])'), function (h) { (h.dataset.maddy === 'diff' ? diff : chat)(h); }); }
  mount(); var d = document.getElementById('dbody'); if (d) new MutationObserver(mount).observe(d, { childList: true, subtree: true });
  window.__maddyAnswer = answer;
})();
