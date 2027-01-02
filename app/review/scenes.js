// 每条：标题、看什么、怎么走到那一步（a、b 是两台手机）、走到了没有
const fillMe = async (a, name) => { await a.tap('没有'); await a.type('name', name); await a.tap('男'); await a.tap('你在兄弟姐妹'); await wait(260); await a.tap('老大'); await wait(260); await a.tap('至少选到县'); await wait(260); await a.roll('山东省', '潍坊市', '临朐县', '五井镇'); await a.tap('确定'); await wait(260); await a.tap('点这里选'); await wait(260); await a.roll('1988', '6', '3'); await a.tap('确定'); await wait(260); };
const reg = async (a, who) => { await a.open(who); await a.tap('agree'); await a.tap('查查'); await wait(160); await a.tap('允许'); };
const build = async a => { await reg(a, 'o-liming'); await a.see('家里有人建过'); await fillMe(a, '李明'); await a.tap('添加'); await a.see('建好了'); };
const invite = async (a, name) => { await a.open('o-zhiyuan'); await a.card(name); await a.tap('邀请'); await until(() => a.$('.share img'), '卡片的图没画出来'); await wait(200); };
const send = async a => { await a.tap('发给'); await wait(160); await a.tap('发送'); await wait(260); };
const cardOf = async (a, name) => { await invite(a, name); await send(a); return lastCard.query; };
const join = async (a, who, q, name) => { await a.open(who, q); await a.type('name', name); if (a.$('[data-a=agree]')) await a.tap('agree'); await a.tap('加入族谱'); if (a.$('.wxm')) { await wait(160); await a.tap('允许'); } };
const find = async (a, me, kin) => { await reg(a, 'o-zhiming'); await a.tap('不清楚，帮我找找'); await a.type('name', me); await a.type('kin', kin); await a.tap('找一找'); await until(() => a.$('.fnd,.none'), '找了没结果'); };
const ask = async a => { await find(a, '张志明', '张建国'); await a.tap('申请认领'); await wait(200); await a.tap('选微信头像'); await wait(160); await a.tap('用微信头像'); await a.see('已申请'); };
const edit = async (a, who, name) => { await a.open(who); await a.card(name); await a.tap('编辑'); await until(() => a.$('#f-bio textarea'), '生平没取回来'); };
const on = (a, s) => a.A.at.sheet === s, has = (a, ...t) => t.every(s => (a.$('.app').textContent).includes(s)), added = (a, n) => !!a.person(n);

/** 像手指那样拖和缩放：滚轮放大缩小，按住拖一段 */
const roam = async (a, n = 10, rnd = Math.random) => { const e = a.$('.touch'), r = e.getBoundingClientRect(), at = () => ({ clientX: r.left + r.width * (.15 + .7 * rnd()), clientY: r.top + r.height * (.3 + .5 * rnd()), bubbles: true, cancelable: true, pointerId: 7, pointerType: 'touch' });
  for (let i = 0; i < n; i++) { if (i % 2) { const q = at(), d = rnd() < .6 ? 400 : -300; for (let k = 0; k < 4; k++) { e.dispatchEvent(new WheelEvent('wheel', { ...q, deltaY: d })); await wait(16); } } else { const q = at(), z = at(); e.dispatchEvent(new PointerEvent('pointerdown', q)); for (let k = 1; k <= 6; k++) { e.dispatchEvent(new PointerEvent('pointermove', { ...q, clientX: q.clientX + (z.clientX - q.clientX) * k / 6 * 1.5, clientY: q.clientY + (z.clientY - q.clientY) * k / 6 })); await wait(16); } e.dispatchEvent(new PointerEvent('pointerup', z)); } await wait(rnd() < .5 ? 60 : 420); } await wait(700); };

const LIST = [
  ['这一轮改的 · 你提的 17 条', [
    ['1 先打勾，才能往下点', '没打勾的时候主按钮是淡的，点了提示「请先打勾」，不弹授权。点一下圆框打上勾，再点就能授权。', async a => { await a.open('o-liming'); await a.tap('查查'); await a.see('请先打勾'); }, a => !!a.$('.first.dim') && !a.$('.wxm')],
    ['2 三个选项的先后', '不清楚，帮我找找 → 有人建了 → 没有。', async a => { await reg(a, 'o-liming'); await a.see('家里有人建过'); }, a => a.all('.sheet .bw').map(e => e.textContent).join() === '不清楚，帮我找找,有人建了,没有'],
    ['3 族谱籍贯', '「籍贯」改成「族谱籍贯」，选地址那一页的标题、没填时的提示也一起改了。', async a => { await reg(a, 'o-liming'); await a.see('家里有人建过'); await fillMe(a, '李明'); }, a => has(a, '族谱籍贯', '山东潍坊临朐县五井镇')],
    ['4 谱名下面写上是哪里的', '「张氏族谱」下面写「山东潍坊临朐县」，不写到镇和村。左边的键是「取消」。', async a => { await reg(a, 'o-jianguo'); await a.see('可能有你'); }, a => on(a, 'maybe') && has(a, '这本族谱里可能有你', '山东潍坊临朐县', '取消', '都不是我家的')],
    ['5 第一次进族谱的引导', '一共六步，一处一处亮出来；「三种看法」和「用两根手指」那两步，后面的树真的跟着变。随时能跳过，每人只看一次。', async a => { await reg(a, 'o-jianguo'); await a.see('可能有你'); await a.type('name', '张建国'); await a.tap('确定'); await until(() => a.A.at.guide, '引导没出来', 9000); }, a => a.$('.guide').textContent.includes('1 / 6')],
    ['6 吊线图', '三个标签齐了。竖排、繁体、只写名字，往右看的时候「几世」那一栏贴着左边。', async a => { await a.open('o-zhiyuan'); await a.tap('吊线图'); await wait(300); }, a => a.A.T.mode === 'hang' && has(a, '吊线图', '一世')],
    ['6 显示设置', '右上角第三个键。背景五套，头像、小字写什么、先后、配偶、女儿这边、几世、认领标记、繁体简体都能改，改了马上看到。', async a => { await a.open('o-zhiyuan'); await a.tap('look'); await wait(300); }, a => on(a, 'look')],
    ['6 全屏看整张', '右上角第一个键。再点右下角的圆键，放大到自己这几代。', async a => { await a.open('o-zhiyuan'); await a.tap('全族'); await a.tap('zoom'); await wait(700); }, a => a.A.T.whole && has(a, '退出全屏')],
    ['6 横过来看', '右下角上面那个键。手机竖着放也能横过来。', async a => { await a.open('o-zhiyuan'); await a.tap('turn'); await wait(700); }, a => a.A.H.P.env.w > a.A.H.P.env.h],
    ['6 导出和打印', '右下角下面那个键。「大单页」能存高清图片；装订成书、布挂图、打印点了说「暂时还不支持」。', async a => { await a.open('o-zhiyuan'); await a.tap('print'); await wait(400); await a.tap('print:map'); await wait(400); }, a => has(a, '大单页', '保存高清图片')],
    ['7 老几先露两行', '老大到老五、老六到老十。下面「老十一到老十五」点了才展开。', async a => { await a.open('o-zhiyuan'); await a.plus('left', '张志远'); await a.tap('兄弟'); await a.tap('点这里选'); await wait(260); }, a => a.A.at.two === 'rank' && a.all('.rk').length === 10 && has(a, '老十一到老十五')],
    ['8 从详情卡加家人，样式修好了', '原因是两处样式重名。四类各占一行，「＋ 添加」靠右。', async a => { await a.open('o-zhiyuan'); await a.card('张志红'); await a.tap('＋ 添加家人'); await wait(300); }, a => on(a, 'fam') && has(a, '丈夫', '兄弟姐妹')],
    ['9 邀请卡片带一句口号', 'logo 右边那句从启动页的词库里随机取，卡片图上也有，每次打开换一句。发给一个人、发到群里都一样。', async a => { await invite(a, '张志明'); }, a => on(a, 'invite') && a.$('.shs').textContent.length > 4],
    ['10 点开卡片的那一页', '上面是 logo 和口号，接着是谁邀请、哪本族谱。没注册过的，也要先打勾。', async a => { const q = await cardOf(a, '张志明'); await a.open('o-zhiming', q); }, a => a.A.at.page === 'join' && !!a.$('.jlogo') && has(a, '张志远邀请你加入', '我同意')],
    ['11 申请前那两句话', '改成对申请的人说：「家里人会看到你的头像和手机号，好认出是你」「只要有一位家人认出你，你就能进来了」。', async a => { await find(a, '张志明', '张建国'); await a.tap('申请认领'); }, a => on(a, 'avatar') && has(a, '只要有一位家人认出你')],
    ['12 退回认错的人：只有管理员', '这是普通家人张建军看到的，没有「不是他本人认领的」这一行。后端也会再查一遍。', async a => { await edit(a, 'o-jianjun', '周晓东'); }, a => on(a, 'edit') && !has(a, '不是他本人认领的')],
    ['13 动态，跟 demo 一样了', '名字前面带称呼；生日、忌日两张卡片列「我家」快到的人（提前 3 天）。「发祝福」「发送家人」要用的图和话还没做，点了说一声。', async a => { await a.open('o-zhiyuan'); await a.tap('tab:feed'); await a.see('生日快到了'); }, a => has(a, '妈妈王秀兰', '忌日', '奶奶陈桂芳', '爸爸张建军添加了')],
    ['13 动态里的节日', '一个月内要过的才出现。这一条把今天当成 3 月 30 日，看得到清明节。', async a => { await a.open('o-zhiyuan'); a.A.H.today = () => new Date(2027, 2, 30, 12); await a.tap('tab:feed'); await a.see('清明节'); }, a => has(a, '节日', '4 月 5 日 · 还有 6 天')],
    ['14 我的，跟 demo 一样了', '四块都在。能点的：编辑、推荐给朋友、切换族谱、邀请家人、隐私。别的点了说「功能正在开发中」，我的订单说「暂时还不支持」。', async a => { await a.open('o-zhiyuan'); await a.tap('tab:mine'); }, a => has(a, '私密账本', '我的订单', '拜年称呼表', '推荐给朋友', '邀请家人', '祠堂', '张姓的来历', '字辈和记录', '隐私', '退出登录')],
    ['14 切换族谱', '点最上面的谱名，或者「我的」里的谱名。切完还停在原来那一页。', async a => { await a.open('o-zhiyuan'); await a.tap('books'); await wait(300); }, a => on(a, 'books') && has(a, '许氏族谱', '自己家、爱人家都有了')],
    ['15 女儿的孩子，跟别人一样画', '周晓东、周晓雯他们不再画浅，线也不用虚线。', async a => { await a.open('o-zhiyuan'); await a.card('张建芳'); await a.tap('看'); await wait(300); }, a => a.A.T.focus === a.person('张建芳').person_id],
    ['16 陈家二百五十人，来回拖、来回缩放', '点开会自己先拖一阵、缩一阵。原来缩到最小、拖到最右边时，补画停不下来，整个页面就死了。', async a => { await a.open('o-chen'); await a.tap('全族'); await wait(300); await roam(a, 14); }, async a => { const n = a.A.T.stat.draw.length; await wait(500); return a.A.T.stat.draw.length === n; }],
    ['17 打开时断网，提示挪到中间', '红字、浅底，紧跟在口号下面。', async a => { offline = true; $('#net').classList.add('on'); await a.open('o-zhiyuan', undefined, { splash: true }); await a.see('点一下重试', 15000); }, a => has(a, '网络不好，点一下重试')],
  ]],
  ['图一 · 第一次打开，家里没人录过他', [
    ['启动页', '每次打开换一句，3.5 秒自己进去，点一下马上进。这段时间在后台查他是谁。', async a => { await a.open('o-liming', undefined, { splash: true }); }, a => !!a.$('.splash')],
    ['新建页', '中间只有一个「查查家里有没有族谱」。没注册的，先打勾，点了授权手机号。', async a => { await a.open('o-liming'); }, a => a.A.at.page === 'new' && has(a, '查查家里有没有族谱', '用户协议')],
    ['授权完，没查到，问一句', '「有人建了」让家里人发卡片；「不清楚」按名字找；「没有」就自己建。', async a => { await reg(a, 'o-liming'); await a.see('家里有人建过'); }, a => on(a, 'ask')],
    ['填他自己', '族谱籍贯至少选到县，老几必填，出生日期可以不填。点「添加」就建好。', async a => { await reg(a, 'o-liming'); await a.see('家里有人建过'); await fillMe(a, '李明'); }, a => on(a, 'add') && has(a, '山东潍坊临朐县五井镇', '老大', '1988 年 6 月 3 日')],
    ['选籍贯：省、市、县、乡镇、村', '一列列滚，每一级都能停；村自己打字。', async a => { await reg(a, 'o-liming'); await a.see('家里有人建过'); await a.tap('没有'); await wait(200); await a.tap('至少选到县'); await wait(260); await a.roll('内蒙古', '锡林郭勒盟', '东乌珠穆沁旗'); }, a => a.A.at.two === 'place'],
    ['建好，看到树', '只有他一个人，四边都有 ＋。', build, a => a.A.at.page === 'book' && a.A.b.count === 1 && a.A.T.L.plus.length === 4],
  ]],
  ['图一 · 家里人录过他的手机号', [
    ['授权完就认出来了', '张建国没注册，家里录了他的手机号。谱名下面写着是哪里的；填名字是为了防止手机号录错人。', async a => { await reg(a, 'o-jianguo'); await a.see('可能有你'); }, a => on(a, 'maybe') && has(a, '张氏族谱', '山东潍坊临朐县')],
    ['名字对上了，直接进', '进来就是以他为「我」的树，提示还缺谁就补上。', async a => { await reg(a, 'o-jianguo'); await a.see('可能有你'); await a.type('name', '张建国'); await a.tap('确定'); await a.see('认领好了'); }, a => a.A.b.self.name === '张建国' && a.A.b.self.status === 2],
    ['名字没对上', '留在这里可以再填；点「都不是我家的」，走没查到那条路。', async a => { await reg(a, 'o-jianguo'); await a.see('可能有你'); await a.type('name', '王大力'); await a.tap('确定'); await a.see('名字没对上'); }, a => on(a, 'maybe')],
  ]],
  ['录入 · 把家里人一个个加上', [
    ['点我左边的 ＋', '先冒出提示，再出表单。', async a => { await a.open('o-zhiyuan'); await a.plus('left', '张志远'); }, a => on(a, 'add') && has(a, '添加我的兄弟姐妹')],
    ['选老几', '灰的已经有人，写着是谁，点了会告诉你；中间空着的可以选，以后再补。', async a => { await a.open('o-zhiyuan'); await a.plus('left', '张志远'); await a.tap('兄弟'); await a.tap('点这里选'); }, a => a.A.at.two === 'rank' && a.all('.rk.no').length === 2],
    ['年份跟老几对不上', '不让存，直接说该改哪里。', async a => { await a.open('o-zhiyuan'); await a.plus('left', '张志远'); await a.tap('兄弟'); await a.tap('点这里选'); await wait(260); await a.tap('老三'); await wait(260); await a.type('name', '张志刚'); await a.tap('点这里选，公历'); await wait(260); await a.roll('1980'); await a.tap('确定'); await wait(260); await a.tap('添加'); await a.see('1980 年生的比你大'); }, a => on(a, 'add') && !added(a, '张志刚')],
    ['同名的，先问一句', '几个人一起录，最容易把同一个人录两遍。', async a => { await a.open('o-zhiyuan'); await a.plus('left', '张志远'); await a.tap('兄弟'); await a.tap('点这里选'); await wait(260); await a.tap('老三'); await wait(260); await a.type('name', '张志强'); await a.tap('添加'); }, a => on(a, 'twin') && has(a, '已经有一位张志强')],
    ['加好一个弟弟', '画面不跳，新人圈出来，提示里写着你怎么叫他。', async a => { await a.open('o-zhiyuan'); await a.plus('left', '张志远'); await a.tap('兄弟'); await a.tap('点这里选'); await wait(260); await a.tap('老三'); await wait(260); await a.type('name', '张志刚'); await a.tap('添加'); await a.see('已添加：张志刚'); }, a => added(a, '张志刚') && has(a, '30 人') && a.toast.includes('弟弟')],
    ['往上加一代', '给最上面的张德厚加父亲，全族都往下挪一世。', async a => { await a.open('o-zhiyuan'); await a.tap('全族'); await a.plus('up', '张德厚'); await a.tap('父亲'); await a.tap('他在兄弟姐妹'); await wait(260); await a.tap('老大'); await wait(260); await a.type('name', '张守义'); await a.tap('添加'); await a.see('已添加：张守义'); }, a => has(a, '六世', '30 人') && a.A.b.world(a.person('张志远').gen) === 5],
    ['父母还没录，先加哥哥', '会先放一位「李某」把兄弟俩连起来，以后再改名字。', async a => { await build(a); await a.plus('left', '李明'); await a.tap('兄弟'); await a.tap('点这里选'); await wait(260); await a.tap('老二'); await wait(260); await a.type('name', '李亮'); await a.tap('添加'); await a.see('李某'); }, a => a.A.b.count === 3 && added(a, '李某') && a.person('李亮').father_id === a.person('李某').person_id],
    ['从详情卡加家人', '四类写着已经有谁，还能加的那类有「＋ 添加」。加完回到这一页接着加。', async a => { await a.open('o-zhiyuan'); await a.card('张志红'); await a.tap('＋ 添加家人'); }, a => on(a, 'fam') && has(a, '丈夫', '兄弟姐妹')],
    ['打字时键盘弹出来', '表单往上让，正在填的那一行看得见。', async a => { await a.open('o-zhiyuan'); await a.plus('left', '张志远'); await a.tap('兄弟'); a.focus('tel'); await until(() => a.kb, '键盘没出来'); await until(() => { const f = a.$('#f-tel input').getBoundingClientRect(), b = a.$('.sheet .body').getBoundingClientRect(); return f.bottom <= b.bottom + 1 && f.top >= b.top - 1; }, '正在填的那一行没滚到看得见的地方'); }, a => !!a.kb],
    ['全族', '所有人都在，正中间还是自己。', async a => { await a.open('o-zhiyuan'); await a.tap('全族'); }, a => a.A.T.mode === 'all'],
  ]],
  ['图三 · 发邀请卡片，家里人点开认领', [
    ['邀请张志明', '从他的详情卡点「邀请他认领」。卡片上写着第几世，预览跟发出去的是同一张。', async a => { await invite(a, '张志明'); }, a => on(a, 'invite') && has(a, '张志远邀请你加入张氏族谱，你在第四世')],
    ['发到家族群', '「我的」里点「邀请家人」，卡片上不写第几世，每个人点开填自己的名字。', async a => { await a.open('o-zhiyuan'); await a.tap('tab:mine'); await a.tap('邀请家人'); await until(() => a.$('.share img'), '卡片的图没画出来'); }, a => on(a, 'inviteAll') && !a.$('.sht').textContent.includes('世')],
    ['张志明点开卡片', '右边换成他的手机。填名字和加入在同一页。', async a => { const q = await cardOf(a, '张志明'); await a.open('o-zhiming', q); }, a => a.A.at.page === 'join' && has(a, '张志远邀请你加入', '张氏族谱')],
    ['填好名字，点「加入族谱」', '没注册的先授权手机号，授权完接着认领，直接看到树。', async a => { await join(a, 'o-zhiming', await cardOf(a, '张志明'), '张志明'); await a.see('认领好了'); }, a => a.A.b.self.name === '张志明' && a.A.b.self.phone === '13800000002'],
    ['名字没找到', '家里人可能录错了字，告诉他跟谁说。', async a => { await join(a, 'o-zhiming', await cardOf(a, '张志明'), '张志民'); await a.see('没有找到「张志民」'); }, a => a.A.at.page === 'join' && !!a.$('.jsay')],
    ['那个人已经被认领了', '不是他本人认领的，家里人在详情卡里能退回。', async a => { await join(a, 'o-zhiming', await cardOf(a, '张志明'), '张建军'); await a.see('已经有人认领了'); }, a => a.A.at.page === 'join'],
    ['有两位同名的', '写着是谁的孩子、谁的爱人，点自己。', async a => { const q = await cardOf(a, '张志明'); await a.plus('left', '张志远'); await a.tap('兄弟'); await a.tap('点这里选'); await wait(260); await a.tap('老三'); await wait(260); await a.type('name', '张志明'); await a.tap('添加'); await a.tap('只是同名'); await a.see('已添加'); await join(a, 'o-zhiming', q, '张志明'); await a.see('有 2 位张志明'); }, a => on(a, 'which') && has(a, '张建华的儿子', '张建军的儿子')],
    ['卡片过了 15 天', '请他再发一次。', async a => { const q = await cardOf(a, '张志明'); await a.open('o-zhiming', { ...q, t: String(Date.now() - 16 * 864e5) }); }, a => has(a, '卡片过期了') && !a.$('.jcard')],
    ['点的是自己在的那本', '直接进去，不用填名字。', async a => { const q = await cardOf(a, '张志明'); await a.open('o-xujing', q); }, a => a.A.at.page === 'book' && a.A.b.self.name === '许静'],
  ]],
  ['图二 · 按名字找到自己家，申请认领', [
    ['帮我找找：找到了', '张志明没人录他的手机号。填自己和一位家人，两个名字在同一本里才算找到。', async a => { await find(a, '张志明', '张建国'); }, a => has(a, '张氏族谱', '临朐县五井镇', '申请认领')],
    ['没找到', '换个名字再找，或者自己建。', async a => { await find(a, '张志明', '王五'); }, a => has(a, '没有找到', '自己建')],
    ['申请前，说清楚给谁看', '头像只能他自己点了选。选完就提交。', async a => { await find(a, '张志明', '张建国'); await a.tap('申请认领'); }, a => on(a, 'avatar') && has(a, '家里人会看到你的头像和手机号')],
    ['已申请，等家里人同意', '新建页上写着，切回来会自己看有没有通过。', ask, a => has(a, '已申请，等家里人同意')],
    ['家里人打开，问是不是他', '左边是张志明，右边是张建军。家里任何一位都能点。', async (a, b) => { await ask(a); await b.open('o-jianjun'); await b.see('有人申请认领'); }, (a, b) => b.A.at.sheet.startsWith('apply') && has(b, '138****0002', '打电话')],
    ['点「是他」', '张志明切回小程序，直接就进来了。', async (a, b) => { await ask(a); await b.open('o-jianjun'); await b.see('有人申请认领'); await b.tap('是他'); await b.see('能进来了'); a.A.wake(); await until(() => a.A.at.page === 'book', '志明没进来'); }, (a, b) => a.A.b.self.name === '张志明' && b.person('张志明').status === 2],
    ['点「不是」', '张志明那边写「上次的申请没通过」，可以再找一次。', async (a, b) => { await ask(a); await b.open('o-jianjun'); await b.see('有人申请认领'); await b.tap('不是'); await b.see('没通过'); a.A.wake(); await a.see('上次的申请没通过'); }, (a, b) => b.person('张志明').status === 1],
  ]],
  ['一起维护', [
    ['详情卡', '点树上的人。手机号只露前三后四，右上角能打电话。', async a => { await a.open('o-zhiyuan'); await a.card('张建军'); }, a => has(a, '我叫他「爸爸」', '139****4471', '打电话', '看他家')],
    ['过世的人', '写生卒，不写手机号和现住址；生平长的先收着。', async a => { await a.open('o-zhiyuan'); await a.card('张德厚'); await a.see('生平简介'); }, a => has(a, '已故', '生卒', '1902') && !has(a, '现住址')],
    ['看姑姑家', '从详情卡点「看她家」，标签换成「姑姑家」；点「全族」再点「我家」回来。', async a => { await a.open('o-zhiyuan'); await a.card('张建芳'); await a.tap('看'); }, a => a.A.T.focus === a.person('张建芳').person_id && has(a, '姑姑家')],
    ['改资料', '一页改完，只存改过的那几项。认领过的人，手机号只有本人注册的那个。', async a => { await edit(a, 'o-zhiyuan', '张建国'); }, a => on(a, 'edit') && has(a, '编辑张建国', '删除张建国')],
    ['换现住址', '家里人最近填过的排在上面，点一下就好。', async a => { await edit(a, 'o-zhiyuan', '张建军'); await a.tap('edPlace:live'); await wait(260); await a.tap('near:0'); await a.tap('确定'); await wait(260); await a.tap('保存'); await a.see('已保存'); }, a => !!a.person('张建军').live_place],
    ['标已故，先问一句', '他还认领着，怕点错。标错了也能改回来。', async a => { await edit(a, 'o-zhiyuan', '张建军'); await a.tap('已故'); await a.tap('保存'); }, a => on(a, 'sure') && has(a, '张建军真的过世了吗')],
    ['删一个人', '只有管理员能删。他的爱人会一起删，先说清楚。', async a => { await edit(a, 'o-zhiyuan', '张秀英'); await a.tap('删除张秀英'); }, a => on(a, 'del') && has(a, '赵国栋也会一起删')],
    ['下面还有子女的，不能删', '直接说原因。', async a => { await edit(a, 'o-zhiyuan', '张建国'); await a.tap('删除张建国'); await wait(200); await a.tap('删除'); await a.see('还有子女'); }, a => added(a, '张建国') && on(a, 'edit')],
    ['普通家人没有删除', '写着找哪位管理员。', async a => { await edit(a, 'o-jianjun', '张志红'); }, a => has(a, '请找管理员张志远') && !has(a, '删除张志红')],
    ['退回认错的人', '资料都留着，那个人看不到这本族谱了，再邀请本人来。', async a => { await edit(a, 'o-zhiyuan', '周晓东'); await a.tap('不是他本人认领的'); }, a => on(a, 'back') && has(a, '退回周晓东的认领')],
    ['动态', '谁加了谁、把什么改成了什么。最近认领的那条后面，管理员能点「不是本人？」。', async a => { await edit(a, 'o-zhiyuan', '张志红'); await a.type('name', '张志虹'); await a.tap('保存'); await a.see('已保存'); await a.shut(); await a.tap('tab:feed'); await a.see('张志虹'); }, a => has(a, '今天', '改名为张志虹', '不是本人？')],
    ['我的', '自己的名片，往下是自己的几样、这本族谱、其他。', async a => { await a.open('o-zhiyuan'); await a.tap('tab:mine'); }, a => has(a, '13853672716', '邀请家人')],
  ]],
  ['两个人同时改', [
    ['同时给一个人加丈夫', '右边先加好了，左边再点「添加」：说已经有了，树也换成最新的。', async (a, b) => { const fill = async (p, n) => { await p.card('张志红'); await p.tap('＋ 添加家人'); await wait(200); await p.tap('addTo:' + p.person('张志红').person_id + ':mate'); await p.type('name', n); }; await a.open('o-zhiyuan'); await b.open('o-jianjun'); await fill(a, '高远'); await fill(b, '高大勇'); await b.tap('添加'); await b.see('已添加'); await a.tap('添加'); await a.see('已经有丈夫了'); await until(() => added(a, '高大勇'), '左边没换成最新的'); }, a => added(a, '高大勇') && !added(a, '高远')],
    ['一个正在改，一个把他删了', '右边是管理员，把张志红删了；左边点「保存」，说这个人已经不在了。', async (a, b) => { await edit(a, 'o-jianjun', '张志红'); await a.type('name', '张志虹'); await edit(b, 'o-zhiyuan', '张志红'); await b.tap('删除张志红'); await wait(200); await b.tap('删除'); await b.see('已删除'); await a.tap('保存'); await until(() => !added(a, '张志红'), '左边没换成最新的'); }, a => !added(a, '张志红') && !on(a, 'edit')],
    ['两个人改同一个人的不同项', '左边改名字，右边改生平，两样都留下，不会后存的盖掉先存的。', async (a, b) => { await edit(a, 'o-jianjun', '张志红'); await edit(b, 'o-zhiyuan', '张志红'); await a.type('name', '张志虹'); await a.tap('保存'); await a.see('已保存'); await b.type('bio', '在青岛教书'); await b.tap('保存'); await b.see('已保存'); await b.A.H.pull(); await wait(200); }, (a, b) => added(b, '张志虹') && has(b, '在青岛教书')],
  ]],
  ['换个人看', [
    ['许静：嫁进来的', '标签写「丈夫家」，称呼按她的叫。', async a => { await a.open('o-xujing'); await a.card('张建军'); }, a => has(a, '我叫他「公公」', '丈夫家')],
    ['周晓东：女儿的孩子', '不算世代；外公外婆、舅舅都认得。', async a => { await a.open('o-xiaodong'); await a.card('张建军'); }, a => has(a, '舅')],
    ['陈守业：二百五十人', '拖一拖，滚轮放大缩小，右上角进全屏。', async a => { await a.open('o-chen'); await a.tap('全族'); }, a => a.A.b.count === 250 && a.A.T.mode === 'all'],
  ]],
  ['网络不好', [
    ['打开时断网', '点一下重试。上面「断网」那个键点回来，再点重试就进去。', async a => { offline = true; $('#net').classList.add('on'); await a.open('o-zhiyuan', undefined, { splash: true }); await a.see('点一下重试', 15000); }, a => has(a, '网络不好，点一下重试')],
    ['保存时断网', '填的都还在，网好了再点一次。', async a => { await edit(a, 'o-zhiyuan', '张志红'); await a.type('name', '张志虹'); offline = true; $('#net').classList.add('on'); await a.tap('保存'); await a.see('网络不好'); }, a => on(a, 'edit') && a.$('#f-name input').value === '张志虹'],
  ]],
];
const NOTES = [
  ['我自己查出来、已经改好的', [
    ['右上角「···」转发', '打开过一次邀请弹框以后，再从「···」转发，发出去的是自己家的邀请卡片。现在照需求，「···」永远只发固定的介绍，不带谁家的姓、不带名字'],
    ['树上的小祠堂', '上一轮过世的人卡片上画了小祠堂，需求写的是二期才有，去掉了'],
    ['显示设置里关掉了自己这一边', '比如女婿关掉「配偶」，图上就没有他了。现在镜头停在他爱人那里，不会找不到人'],
    ['最小的手机，加入页放不下', '协议那行折成了两行，「隐私政策」掉到屏幕外面。字改短成「我同意…」，最小的手机上再收紧一点，一屏放得下'],
    ['动态里的「你」', '只有一个字，能点的地方偏小，加宽了'],
    ['同一格换内容时，旧字没清掉', '做引导时发现的，浏览器这一份改好了'],
    ['一边删人、一边给他加孩子', '两个人同时点，孩子会接不上父母。现在加人、删人在后端排队，一个做完再做下一个。技术文档 5.1、5.5 改了'],
    ['正在改的人，被别人删了', '原来表单一直开着、怎么点都存不上。现在关掉表单，说一声「被家里人删了」，再取最新的树'],
    ['已经在这本里的人，又去认另一位', '原来没写怎么办。现在提示「你已经在这本族谱里了」。技术文档 6.1 补了'],
    ['不能删的原因', '前端本来多查了一遍，文档写的是只由后端查。照文档改了，点「删除」以后，直接显示后端给的原因'],
    ['动态里的「今天」', '原来按手机的时区算，人在国外会差一天。现在一律按北京时间'],
    ['键盘弹起来', '矮屏手机上，正在填的那一行会被键盘盖住。现在弹框先让开，再滚到那一行'],
  ]],
  ['文档里没写细，我自己定的', [
    ['老几用格子选', '不用滚轮：格子能把占了的变灰，写上是谁占的'],
    ['女儿的子女', '加他们的时候，姓跟着爸爸，不带字辈'],
    ['「取消」下面留了一行「都不是我家的」', '家里人把号码录成了陌生人的，那个陌生人要是只有「取消」，就没法往下找、也没法自己建'],
    ['不到六个人的谱，先不教双指缩放', '一屏就看全了。等人多了，再单独放那一步'],
    ['忌日、生日提前几天出现', '照需求，都是提前 3 天；节日是一个月以内'],
    ['删人时一起删掉的配偶', '也各记一条动态，不然家里人看到少了一个，不知道是谁删的'],
    ['四边的 ＋', '照需求保持又小又淡，没有加重'],
  ]],
  ['这一块还没做，点不到', [
    ['传头像、照片', '第二块做。现在用的都是默认头像，图片的违规检测也放在那时一起做'],
    ['三个标签切换时的动效、堂号右边的灯笼', '第二块做。灯笼是过年前后才挂的'],
    ['给爱人家建谱、字辈和记录、设管理员、墓地', '第二块做'],
    ['发祝福、发送家人用的图和话，拜年称呼表，姓的来历', '第二块做，现在点了说「功能正在开发中」'],
    ['意见反馈、关于我们、退出登录', '第二块做'],
    ['拍照录老谱、大单页换字体', '拍照录入是二期；大单页先只用黑体，宋体、楷体用哪套字还没定'],
    ['示例族谱、协议正文', '内容放在最后补。协议点开，先提示正文还在写'],
    ['微信里的样子', '这次只在浏览器里跑。微信那一份能打包；手势、横屏、存到相册这三样，上线前要拿手机验一次'],
  ]],
];
