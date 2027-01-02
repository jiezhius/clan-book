// 手势：拖动、双指缩放、松手滑一段、镜头动画。跑在显示那一侧，手指一动图就跟着动，不用等计算那边。
// 浏览器和微信共用这一份：微信里它就是 .wxs 文件，所以只能用很老的写法（var、function，没有箭头函数、没有 new），改的时候别用新语法。
// 图是提前画好的几张画布，这里只管挪和拉大拉小；快拖到没画的地方、或者停手以后，告诉核心补画（need）
function get(own) { var S = own.getState(); if (!S.b) { S.b = [null, null, null]; S.s = 1; S.tx = 0; S.ty = 0; S.on = 0; S.n = 0; S.pts = []; S.trail = []; S.run = false; S.rolled = 0; S.side = 0; S.key = '' } return S; }
function now() { return Date.now() }
function px(S, v) { return Math.round(v * S.dpr) / S.dpr }
// 藏一张画布，要连着挪到屏幕外面：光设成透明，有的环境里照样看得见
// 眼前这张盖住了整个屏幕（树外面的空白不算），垫底的小样就藏起来，免得透出重影
function covers(S) {
  var b = S.on ? S.b[S.on] : null, k = S.box, d = 1 / S.s; if (!b || !k) return false
  return Math.max(k.x0, -S.tx / S.s) >= b.x - d && Math.max(k.y0, -S.ty / S.s) >= b.y - d && Math.min(k.x1, (S.vw - S.tx) / S.s) <= b.x + b.w / b.s + d && Math.min(k.y1, (S.vh - S.ty) / S.s) <= b.y + b.h / b.s + d
}
function put(S, own) {
  for (var i = 0; i < 3; i++) { var b = S.b[i], el = own.selectComponent('#b' + i); if (!el) continue
    var o = S.old && S.old.i === i ? S.old : null, c = o ? o.at : S, f = o ? o.f : S.fade === undefined ? 1 : S.fade; if (o) b = o.b
    if (!b || f <= 0 || (!o && ((i > 0 && S.on !== i) || (i === 0 && covers(S))))) { if (S.vis && S.vis[i]) { S.vis[i] = 0; el.setStyle({ opacity: 0, transform: 'translate3d(-9999px,0,0)' }) } continue; }
    if (!S.vis) S.vis = [0, 0, 0]
    S.vis[i] = 1
    el.setStyle({ opacity: f, transform: 'translate3d(' + px(S, c.tx + b.x * c.s) + 'px,' + px(S, c.ty + b.y * c.s) + 'px,0) scale(' + c.s / b.s + ')' }) }
  // 左边那一栏一直贴在屏幕左侧，横过来时让开刘海（side）。吊线图的那栏本来在版框里面，往右看的时候才贴过来，这时候垫一层底色
  var off = S.stick ? Math.min(Math.max(0, (S.side - S.tx) / S.s - 17), S.stick) : 0, k = S.stick ? own.selectComponent('#stick') : null; if (k) k.setStyle({ opacity: off ? 1 : 0 })
  var g = own.selectComponent('#band'); if (g) g.setStyle({ opacity: S.fade === undefined ? 1 : S.fade, transition: S.glide > now() ? 'transform 0.5s cubic-bezier(0.3,0.7,0.2,1)' : 'none', transform: 'translate3d(' + (S.stick ? px(S, S.tx + off * S.s) : S.side) + 'px,' + px(S, S.ty) + 'px,0) scale(' + S.s + ')' })
}
// 换图的动画收尾：旧的那张不要了，新的全显出来。没开始走就打断的，直接到位
function settle(S) { if (S.wait) { S.s = S.wait.s; S.tx = S.wait.tx; S.ty = S.wait.ty; S.wait = null } if (S.old) S.busy = false; S.old = null; S.fade = 1; S.glide = 0 }
function clampS(S, s) { return Math.min(S.most, Math.max(S.least, s)) }
// 现在看得见的这一块，画好的那张够不够、清不清楚。差一个像素以内都算够：画的时候要对齐像素，缩得越小，取整差得越多
// 停手以后，同一个位置只要一次：画出来还是不够，再画也一样，不能没完没了地要
function need(S, own, rest) {
  if (S.busy || !S.box) return;
  var b = S.on ? S.b[S.on] : null, k = S.box, m = rest ? 0 : 24, d = 1 / S.s, x0 = Math.max(k.x0, -S.tx / S.s), y0 = Math.max(k.y0, -S.ty / S.s), x1 = Math.min(k.x1, (S.vw - S.tx) / S.s), y1 = Math.min(k.y1, (S.vh - S.ty) / S.s)
  var r = b ? S.s / b.s : 0, blur = rest ? Math.abs(r - 1) > 0.002 : r > 1.7 || r < 0.5
  if (x1 <= x0 || y1 <= y0) { if (!blur || !rest) return; } else if (b && !blur && x0 >= b.x + (b.x > k.x0 ? m / S.s : 0) - d && y0 >= b.y + (b.y > k.y0 ? m / S.s : 0) - d && x1 <= b.x + b.w / b.s - (b.x + b.w / b.s < k.x1 ? m / S.s : 0) + d && y1 <= b.y + b.h / b.s - (b.y + b.h / b.s < k.y1 ? m / S.s : 0) + d) return;
  var key = S.s + '|' + S.tx + '|' + S.ty; if (rest && b && S.key === key) return; S.key = rest ? key : ''
  S.busy = true; S.ask = now()
  own.callMethod('tree', { t: 'need', s: S.goal ? S.goal.s : S.s, tx: S.goal ? S.goal.tx : S.tx, ty: S.goal ? S.goal.ty : S.ty, vx: S.vx || 0, vy: S.vy || 0, rest: !!rest })
}
// 一帧一次：手指再快，一帧也只挪一次；顺便数每一帧隔了多久
function loop(S, own) {
  if (S.run) return;
  S.run = true; S.last = 0; S.fn = 0; S.fms = 0; S.fmax = 0; S.slow = 0
  var step = function () {
    var t = now(), live = S.pts.length > 0 || t - S.rolled < 160 // 滚轮是一格一格来的，停下来才算停手，不然每一格都重画一遍
    if (S.last) { var d = t - S.last; S.fn++; S.fms += d; if (d > S.fmax) S.fmax = d; if (d > 34) S.slow++ }
    S.last = t
    if (S.goal) { var g = S.goal, k = Math.min(1, (t - g.t0) / (g.ms || 450)), e = g.ms && !S.old ? (1 - Math.cos(k * Math.PI)) / 2 : 1 - Math.pow(1 - k, 3), o = S.old; S.s = g.a.s + (g.s - g.a.s) * e; S.tx = g.a.tx + (g.tx - g.a.tx) * e; S.ty = g.a.ty + (g.ty - g.a.ty) * e; S.dirty = true
      if (o) { o.at = { s: o.a.s + (o.z.s - o.a.s) * e, tx: o.a.tx + (o.z.tx - o.a.tx) * e, ty: o.a.ty + (o.z.ty - o.a.ty) * e }; o.f = Math.max(0, o.o * (1 - (t - g.t0) / 240)); S.fade = Math.min(1, Math.max(0, (t - g.t0 - 60) / 300)) }
      if (k >= 1) { S.goal = null; if (o) settle(S) } }
    else if (S.slide) { var q = S.slide, z = Math.exp(-(t - q.t0) / 325), far = Math.sqrt((q.gx - q.x0) * (q.gx - q.x0) + (q.gy - q.y0) * (q.gy - q.y0)) * z; S.tx = q.gx - (q.gx - q.x0) * z; S.ty = q.gy - (q.gy - q.y0) * z; S.dirty = true; if (far < 0.4) { S.tx = q.gx; S.ty = q.gy; S.slide = null } }
    if (S.dirty) { S.dirty = false; put(S, own); if (!S.goal) need(S, own, false) }
    if (live || S.goal || S.slide) { own.requestAnimationFrame(step); return; }
    S.run = false; S.vx = 0; S.vy = 0; S.rest = t; need(S, own, true); if (!S.busy) S.rest = 0
    own.callMethod('tree', { t: 'rest', s: S.s, tx: S.tx, ty: S.ty, n: S.fn, ms: S.fms, max: S.fmax, slow: S.slow, hand: S.hand }); S.hand = false
  }
  own.requestAnimationFrame(step)
}
function list(e) { var a = [], t = e.touches; for (var i = 0; i < t.length && i < 2; i++) a.push({ x: t[i].clientX, y: t[i].clientY }); return a }
function snap(S) { S.snap = { s: S.s, tx: S.tx, ty: S.ty, p: S.pts }; S.trail = [] }
function dist(a, b) { return Math.sqrt((a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y)) }
function start(e, own) {
  var S = get(own); if (!S.box) return;
  if (S.pts.length === 0) { S.moved = !!(S.slide || S.goal) } // 还在滑的时候点一下，只是让它停住，不算点中了谁
  S.slide = null; S.goal = null; settle(S); S.pts = list(e); snap(S); return false
}
function move(e, own) {
  var S = get(own); if (!S.box || !S.snap) return;
  var p = list(e), q = S.snap, o = q.p; if (p.length !== o.length) { S.pts = p; snap(S); return false }
  S.pts = p
  if (p.length === 1) { var dx = p[0].x - o[0].x, dy = p[0].y - o[0].y, l = Math.sqrt(dx * dx + dy * dy)
    if (!S.moved) { if (l <= 5) return false; S.moved = true; own.callMethod('tree', { t: 'move' }); o[0] = { x: o[0].x + dx / l * 5, y: o[0].y + dy / l * 5 }; dx = p[0].x - o[0].x; dy = p[0].y - o[0].y } // 动了 5 像素才算拖，从这里接着走，不往前跳
    S.tx = q.tx + dx; S.ty = q.ty + dy; var t = now(); S.trail.push({ t: t, x: p[0].x, y: p[0].y }); while (S.trail.length > 2 && t - S.trail[0].t > 100) S.trail.shift()
    var a = S.trail[0]; if (t > a.t) { S.vx = (p[0].x - a.x) / (t - a.t); S.vy = (p[0].y - a.y) / (t - a.t) } }
  else if (p.length === 2) { if (!S.moved) own.callMethod('tree', { t: 'move' }); S.moved = true; S.vx = 0; S.vy = 0
    var m0 = { x: (o[0].x + o[1].x) / 2, y: (o[0].y + o[1].y) / 2 }, m1 = { x: (p[0].x + p[1].x) / 2, y: (p[0].y + p[1].y) / 2 }, ns = clampS(S, q.s * dist(p[0], p[1]) / Math.max(1, dist(o[0], o[1])))
    S.tx = m1.x - (m0.x - q.tx) / q.s * ns; S.ty = m1.y - (m0.y - q.ty) / q.s * ns; S.s = ns }
  S.dirty = true; S.hand = true; loop(S, own); return false
}
function end(e, own) {
  var S = get(own); if (!S.box) return;
  var left = list(e), was = S.pts[0]; S.pts = left; if (left.length) { snap(S); return false }
  if (!S.moved) { if (was) own.callMethod('tree', { t: 'tap', x: was.x, y: was.y, s: S.s, tx: S.tx, ty: S.ty }); return false }
  // 松手以后顺着劲再滑一段，慢慢停下。图至少有一边留在屏幕中间，不会滑没了
  var a = S.trail[0], b = S.trail[S.trail.length - 1], t = now(), live = S.trail.length > 2 && b.t > a.t && t - b.t < 60, v = function (k) { return live ? Math.max(-3, Math.min(3, (b[k] - a[k]) / (b.t - a.t))) : 0 }, vx = v('x'), vy = v('y')
  if (vx * vx + vy * vy <= 0.0225) { vx = 0; vy = 0 }
  var keep = function (t, lo, hi, c) { return Math.min(Math.max(t, c - hi * S.s), c - lo * S.s) }, gx = keep(S.tx + vx * 325, S.box.x0, S.box.x1, S.vw / 2), gy = keep(S.ty + vy * 325, S.box.y0, S.box.y1, (S.top + S.vh) / 2)
  S.vx = vx; S.vy = vy; if (Math.abs(gx - S.tx) + Math.abs(gy - S.ty) >= 1) S.slide = { x0: S.tx, y0: S.ty, gx: gx, gy: gy, t0: t }
  S.trail = []; S.dirty = true; loop(S, own); return false
}
// 电脑上用滚轮缩放
function wheel(x, y, d, own) { var S = get(own); if (!S.box) return; S.slide = null; S.goal = null; settle(S); var n = clampS(S, S.s * Math.exp(-d * 0.0015)); S.tx = x - (x - S.tx) / S.s * n; S.ty = y - (y - S.ty) / S.s * n; S.s = n; S.dirty = true; S.rolled = now(); loop(S, own) }
// 核心发来的：box 图多大、屏幕多大；cam 镜头去哪；buf 哪张画布画好了；swap 换成另一种图，眼前这张先留着，镜头往 z 去，等新的画好了一起走
function msg(v, old, own) {
  if (!v || !v.l) return;
  var S = get(own)
  for (var i = 0; i < v.l.length; i++) { var m = v.l[i]
    if (m.n <= S.n) continue
    S.n = m.n
    if (m.t === 'box') { S.box = m.box; S.vw = m.vw; S.vh = m.vh; S.top = m.top; S.dpr = m.dpr; S.least = m.least; S.stick = m.stick; S.side = m.side; S.most = 2; S.key = ''; if (m.fresh) { if (!m.keep) settle(S); S.b = [null, null, null]; S.on = 0 } }
    else if (m.t === 'swap') { var was = S.on ? S.b[S.on] : null; if (was) S.old = { i: S.on, b: was, at: { s: S.s, tx: S.tx, ty: S.ty }, a: { s: S.s, tx: S.tx, ty: S.ty }, z: m.z, o: S.fade === undefined ? 1 : S.fade, f: S.fade === undefined ? 1 : S.fade }; S.slide = null; S.goal = null }
    else if (m.t === 'cam' && m.from) { S.pts = []; S.wait = { s: m.s, tx: m.tx, ty: m.ty, ms: m.ms }; S.s = m.from.s; S.tx = m.from.tx; S.ty = m.from.ty; S.fade = 0; S.busy = true }
    else if (m.t === 'cam') { settle(S); S.slide = null; S.pts = []; if (m.glide) S.glide = now() + m.glide; if (m.anim) { S.goal = { s: m.s, tx: m.tx, ty: m.ty, ms: m.ms || 0, t0: now(), a: { s: S.s, tx: S.tx, ty: S.ty } }; S.busy = false; need(S, own, false); loop(S, own) } else { S.goal = null; S.s = m.s; S.tx = m.tx; S.ty = m.ty } }
    else if (m.t === 'buf') { if (S.old && S.old.i === m.i) settle(S); S.b[m.i] = m.b; if (m.i > 0 && S.wait) { var w = S.wait; S.wait = null; S.on = m.i; S.goal = { s: w.s, tx: w.tx, ty: w.ty, ms: w.ms, t0: now(), a: { s: S.s, tx: S.tx, ty: S.ty } }; if (!S.old) S.fade = 1; loop(S, own) } else if (m.i > 0) { S.on = m.i; S.busy = !!S.old; if (S.rest && !S.run && Math.abs(S.s - m.b.s) < 0.002) { own.callMethod('tree', { t: 'sharp', ms: now() - S.rest, ask: now() - S.ask }); S.rest = 0 } if (!S.run) need(S, own, true) } }
  }
  put(S, own)
}
module.exports = { start: start, move: move, end: end, msg: msg, wheel: wheel }
