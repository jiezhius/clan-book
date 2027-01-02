// 验收页本身：左边的清单、换屏、换人、发出去的卡片
let PEOPLE = [], ONE, TWO, running = 0;
const $ = s => document.querySelector(s), nameOf = w => PEOPLE.find(p => p.openid === w).name;
const solo = () => { if (TWO.A) TWO.A.stop(); TWO.A = null; TWO.slot.style.display = 'none'; $('#two').classList.remove('on'); }, card = c => { const e = $('#card'); e.className = c ? 'on' : ''; if (c) e.innerHTML = `刚发出去的卡片：<b>${c.title}</b><div class="row">用谁的手机点开：${PEOPLE.map(p => `<button data-open="${p.openid}">${p.name}</button>`).join('')}</div>`; };
/** 走一条场景：数据恢复，手机从头开，一步步点过去 */
async function play(i, j) {
  const n = ++running, s = LIST[i][1][j]; document.querySelectorAll('.it.on').forEach(e => e.classList.remove('on')); const b = $(`[data-i="${i},${j}"]`); if (b) b.classList.add('on');
  offline = false; $('#net').classList.remove('on'); lastCard = null; card(null); solo(); await dev('/dev/reset', 'POST'); if (n !== running) return; await s[2](ONE, TWO); if (n === running) await wait(260); return s[3] ? s[3](ONE, TWO) : true;
}
(async () => {
  try { PEOPLE = (await dev('/dev/people')).people; } catch { $('#list').innerHTML = '<h2>后端没开</h2><div class="it"><span>先把 MySQL 和 cb-server 开起来，再刷新这一页。</span></div>'; return; }
  [ONE, TWO] = [...document.querySelectorAll('.slot')].map(s => new Phone(s));
  for (const p of [ONE, TWO]) { const s = p.slot.querySelector('select'); s.innerHTML = PEOPLE.map(q => `<option value="${q.openid}">${q.name}的手机</option>`).join(''); s.onchange = () => p.open(s.value); }
  hooks.open = p => { p.slot.querySelector('select').value = p.who; p.slot.querySelector('.say').textContent = PEOPLE.find(q => q.openid === p.who).say; }; hooks.sent = card;
  $('#list').innerHTML = LIST.map(([t, l], i) => `<h2>${t}</h2>` + l.map((x, j) => `<button class="it" data-i="${i},${j}"><b>${x[0]}</b><span>${x[1]}</span></button>`).join('')).join('');
  $('#notes').innerHTML = NOTES.map(([t, l]) => `<h2>${t}</h2>` + l.map(([a, b]) => `<div class="it"><b>${a}</b><span>${b}</span></div>`).join('')).join('');
  $('#list').onclick = e => { const b = e.target.closest('[data-i]'); if (b) play(...b.dataset.i.split(',').map(Number)).catch(x => { console.error(x); alert('这一条没走通：' + x.message); }); };
  $('#size').onclick = e => { const b = e.target.closest('[data-s]'); if (!b) return; size = b.dataset.s.split(',').map(Number); document.querySelectorAll('#size button').forEach(q => q.classList.toggle('on', q === b)); for (const p of [ONE, TWO]) if (p.A) p.open(p.who); };
  $('#two').onclick = () => { if (TWO.A) solo(); else { $('#two').classList.add('on'); TWO.open('o-jianjun'); } };
  $('#reset').onclick = async () => { await dev('/dev/reset', 'POST'); for (const p of [ONE, TWO]) if (p.A) p.open(p.who); };
  $('#net').onclick = e => { offline = !offline; e.target.classList.toggle('on', offline); };
  $('#card').onclick = e => { const w = e.target.dataset.open; if (w) { const q = lastCard.query; (TWO.A ? TWO : ONE).open(w, q); } };
  await dev('/dev/reset', 'POST'); await ONE.open('o-liming', undefined, { splash: true }); window.READY = true;
})();
