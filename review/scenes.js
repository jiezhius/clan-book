// 每条：标题、看什么、点一下做什么（A 是核心，T 是族谱图，me 是「我」）
const wait = ms => new Promise(r => setTimeout(r, ms)), $ = s => document.querySelector('#ph ' + s);
const tapA = (a, i = 0) => { const e = [...document.querySelectorAll(`#ph [data-a="${a}"]`)][i]; if (!e) throw Error('页面上没有这个键：' + a); e.click(); };
const type = (a, v) => { const e = $(a === 'tel' ? '#f-tel input' : '#f-name input'); e.focus(); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); };
const press = (dir, id) => { const T = A.T, q = T.L.plus.find(q => q.dir === dir && q.id === id); T.on1({ t: 'tap', x: q.x * T.cam.s + T.cam.tx, y: q.y * T.cam.s + T.cam.ty, ...T.cam }); };
const LIST = [
  ['族谱图', [
    ['250 人的全族，拖一拖', '拖快一点、松手让它滑一段。电脑上用滚轮放大缩小。', async () => {}],
    ['看全图，再定位到我', '右上角的圆键：先缩到整张，再点一下放大到父母、我、子女。', async () => { tapA('zoom'); await wait(1100); tapA('zoom'); }],
    ['只看直系', '通到我的祖辈、兄弟姐妹、子女。名字下面写怎么称呼。', async () => { tapA('mode:focus'); }]]],
  ['添加家人', [
    ['点我左边的小 ＋', '先冒出提示，再出表单。', async () => { press('left', A.b.me); }],
    ['加一个哥哥，填好姓名和生日', '出生年份会定长幼，右边写着比谁大。', async () => { press('left', A.b.me); await wait(900); tapA('rel:obro'); type('name', '李卫东'); $('#f-name input').blur(); tapA('day:b'); }],
    ['打字时键盘弹出来', '表单往上让，正在填的那一行看得见。', async () => { press('left', A.b.me); await wait(900); tapA('rel:ybro'); await wait(300); $('#f-tel input').focus(); }],
    ['选他排老几', '那个位置有人了，会写清楚谁往后让。', async () => { press('left', A.b.me); await wait(900); tapA('rel:ybro'); tapA('pos'); }],
    ['填错了：弟弟比我大', '不让存，直接说该改哪里。', async () => { press('left', A.b.me); await wait(900); tapA('rel:ybro'); type('name', '李卫东'); $('#f-name input').blur(); tapA('day:b'); await wait(400); A.wheel('day', [980 - 0, 0, 0]); tapA('dayOk'); await wait(300); tapA('save'); }],
    ['加完：画面不跳，新人圈出来', '其他人留在原来的位置。', async () => { press('left', A.b.me); await wait(900); tapA('rel:ybro'); type('name', '李卫东'); $('#f-name input').blur(); tapA('save'); }],
    ['点一个人，看他的家人', '从这里也能加，加完回到这一页接着加。', async () => { tapA('zoom'); await wait(900); A.tap('who:' + A.b.me); }]]],
  ['试验要看的数', [['试验结果', '手机上试完点开它，截图或者点「复制」发给我。电脑上的数不作准。', async () => { tapA('stat'); }]]],
];
let A, size = [390, 844, 47, 34];
function boot() { const [w, h, top, bottom] = size, ph = document.getElementById('ph'); ph.style.cssText = `width:${w}px;height:${h}px;zoom:${Math.min(1, (innerHeight - 64) / h)}`; A = ClanBook.mount(ph, { env: { w, h, top, nav: 44, bottom }, fakeKeyboard: Math.round(h * .38), dir: '../dist/web/assets/', trial: true }); const c = document.createElement('div'); c.className = 'cap'; c.style.top = top + 6 + 'px'; c.innerHTML = '<span>···</span><span>◎</span>'; ph.append(c); window.A = A; return wait(700); }
document.getElementById('list').innerHTML = LIST.map(([t, l], i) => `<h2>${t}</h2>` + l.map((x, j) => `<button class="it" data-i="${i},${j}"><b>${x[0]}</b><span>${x[1]}</span></button>`).join('')).join('');
document.getElementById('list').onclick = async e => { const b = e.target.closest('[data-i]'); if (!b) return; const [i, j] = b.dataset.i.split(','); await boot(); await LIST[i][1][j][2](); };
document.getElementById('size').onclick = e => { const b = e.target.closest('[data-s]'); if (!b) return; size = b.dataset.s.split(',').map(Number); document.querySelectorAll('#size button').forEach(q => q.classList.toggle('on', q === b)); boot(); };
boot();
