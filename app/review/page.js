// 验收页本身：左边的清单、换屏、换人、发出去的卡片
let PEOPLE = [], ONE, TWO, running = 0;
const $ = s => document.querySelector(s), nameOf = w => PEOPLE.find(p => p.openid === w).name;
const solo = () => { if (TWO.A) TWO.A.stop(); TWO.A = null; TWO.slot.style.display = 'none'; $('#two').classList.remove('on'); }, card = c => { const e = $('#card'); e.className = c ? 'on' : ''; if (c) e.innerHTML = `刚发出去的卡片：<b>${c.title}</b><div class="row">用谁的手机点开：${PEOPLE.map(p => `<button data-open="${p.openid}">${p.name}</button>`).join('')}</div>`; };
/** 走一条场景：数据恢复，手机从头开，一步步点过去 */
async function play(i, j) {
  const n = ++running, s = LIST[i][1][j]; document.querySelectorAll('.it.on').forEach(e => e.classList.remove('on')); const b = $(`[data-i="${i},${j}"]`); if (b) b.classList.add('on');
  offline = false; $('#net').classList.remove('on'); lastCard = null; card(null); solo(); await dev('/dev/reset', 'POST'); if (n !== running) return; await s[2](ONE, TWO); if (n === running) await wait(260); return s[3] ? s[3](ONE, TWO) : true;
}
/** MySQL 和 cb-server 开着没有，没开的给一个启动键。网页自己开不了程序，由 app/tools/serve.mjs 来开 */
let svc = null, doing = '';
function showSvc(bad = '') {
  const e = $('#svc'), all = svc && svc.mysql && svc.server, one = (n, ok) => `<i class="${ok ? 'ok' : ''}"></i>${n}${ok ? '开着' : '没开'}`; e.className = all ? 'up' : '';
  e.innerHTML = !svc ? '<span>这个网页服务是旧的，重启一下才有启动键</span>' : `<span>${one('MySQL ', svc.mysql)}　${one('cb-server ', svc.server)}</span><button data-svc="${all ? 'stop' : 'start'}" ${doing ? 'disabled' : ''}>${doing || (all ? '关掉' : '启动 MySQL 和 cb-server')}</button>${bad ? `<pre>${bad.replace(/</g, '&lt;')}</pre>` : ''}`;
}
async function askSvc() { if (doing) return; svc = await fetch('/dev/services').then(r => r.ok ? r.json() : null).catch(() => null); if (!doing) showSvc(); }
async function doSvc(k) {
  doing = k === 'start' ? '正在启动，等几秒……' : '正在关……'; showSvc(); const r = await fetch('/dev/services/' + k, { method: 'POST' }).then(r => r.json()).catch(() => ({ ...svc, error: '网页服务没有回应，刷新一下再试' }));
  doing = ''; svc = r; showSvc(r.error); if (r.server && r.mysql && !window.READY) await begin();
}
$('#svc').onclick = e => { const b = e.target.closest('[data-svc]'); if (b) doSvc(b.dataset.svc); };
setInterval(() => { if (!document.hidden && !$('#svc pre')) askSvc(); }, 4000); // 开着页面的时候停了，也看得到

async function begin() {
  try { if (svc && !(svc.mysql && svc.server)) throw 0; PEOPLE = (await dev('/dev/people')).people; } catch { $('#list').innerHTML = '<h2>MySQL 和 cb-server 没开</h2><div class="it"><span>点上面的红色按钮，开好以后这里会自己出来。</span></div>'; return; }
  [ONE, TWO] = [...document.querySelectorAll('.slot')].map(s => new Phone(s));
  for (const p of [ONE, TWO]) { const s = p.slot.querySelector('select'); s.innerHTML = PEOPLE.map(q => `<option value="${q.openid}">${q.name}的手机</option>`).join(''); s.onchange = () => p.open(s.value); }
  hooks.open = p => { p.slot.querySelector('select').value = p.who; p.slot.querySelector('.say').textContent = PEOPLE.find(q => q.openid === p.who).say; }; hooks.sent = card;
  $('#list').innerHTML = LIST.map(([t, l], i) => `<h2>${t}</h2>` + l.map((x, j) => `<button class="it" data-i="${i},${j}"><b>${x[0]}</b><span>${x[1]}</span></button>`).join('')).join('');
  $('#notes').innerHTML = NOTES.map(([t, l]) => `<h2>${t}</h2>` + l.map(([a, b]) => `<div class="it"><b>${a}</b><span>${b}</span></div>`).join('')).join('');
  $('#list').onclick = e => { const b = e.target.closest('[data-i]'); if (b) play(...b.dataset.i.split(',').map(Number)).catch(x => { console.error(x); askSvc(); alert(/fetch/i.test(x.message) ? '连不上后端，看看左上角 MySQL 和 cb-server 开着没有' : '这一条没走通：' + x.message); }); };
  $('#size').onclick = e => { const b = e.target.closest('[data-s]'); if (!b) return; size = b.dataset.s.split(',').map(Number); document.querySelectorAll('#size button').forEach(q => q.classList.toggle('on', q === b)); for (const p of [ONE, TWO]) if (p.A) p.open(p.who); };
  $('#two').onclick = () => { if (TWO.A) solo(); else { $('#two').classList.add('on'); TWO.open('o-jianjun'); } };
  $('#reset').onclick = async () => { await dev('/dev/reset', 'POST'); for (const p of [ONE, TWO]) if (p.A) p.open(p.who); };
  $('#net').onclick = e => { offline = !offline; e.target.classList.toggle('on', offline); };
  $('#card').onclick = e => { const w = e.target.dataset.open; if (w) { const q = lastCard.query; (TWO.A ? TWO : ONE).open(w, q); } };
  await dev('/dev/reset', 'POST'); await ONE.open('o-liming', undefined, { splash: true }); window.READY = true;
}
askSvc().then(begin);
