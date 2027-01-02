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

// 第二块用的
const shoot = async (a, n = 1) => { await a.tap('用示例照片'); await until(() => !a.$('.wxm') && !a.A.at.busy, '照片没传上去', 9000); await wait(260); };
const drawn = a => until(() => a.$('.psti'), '图没画出来', 9000);
const mine = async (a, who, t) => { await a.open(who); await a.tap('tab:mine'); if (t) { await a.tap(t); await wait(300); } };
const ago = n => { const t = new Date(Date.now() - n * 864e5); return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`; };
const setDay = async (a, name, o) => { await a.A.H.api.savePerson(a.person(name).person_id, o); await a.A.H.pull(); };
const feedOn = async (a, m, d) => { await a.open('o-zhiyuan'); if (m) a.A.H.today = () => new Date(2027, m - 1, d, 12); await a.tap('tab:feed'); await a.see('生日'); };

const LIST = [
  ['在云上测出来、改好的', [
    ['横过来，左边的世代字让开刘海', '原来「三世、四世」会被刘海挡住，现在往右让开一个刘海的宽度。竖着看没变。', async a => { await a.open('o-zhiyuan'); await a.tap('turn'); await wait(700); }, a => a.A.H.P.env.w > a.A.H.P.env.h && [...a.$('.app').querySelectorAll('.bd')].every(e => (e.getBoundingClientRect().left - a.$('.app').getBoundingClientRect().left) / a.$('.app').getBoundingClientRect().width * a.A.H.P.env.w > a.A.H.P.env.side - 1)],
    ['加了家人，动态里记一条', '原来漏了记。这一条给张志远加了个弟弟张志刚，动态里「今天」第一行就是。', async a => { await a.open('o-zhiyuan'); await a.plus('left', '张志远'); await a.tap('兄弟'); await a.tap('点这里选'); await wait(260); await a.tap('老三'); await wait(260); await a.type('name', '张志刚'); await a.tap('添加'); await a.see('已添加：张志刚'); await wait(500); await a.tap('tab:feed'); await a.see('添加了'); }, a => has(a, '添加了', '张志刚')],
  ]],
  ['这一轮改的 · 你说的三条', [
    ['10 点开卡片的那一页', '印章和口号，大小、位置跟启动页一样；名字、按钮整体往上挪，紧跟在口号下面。「遇到问题？告诉我们」还在最底下。', async a => { const q = await cardOf(a, '张志明'); await a.open('o-zhiming', q); }, a => { const t = s => a.$(s).getBoundingClientRect(), g = (t('.jcard').top - t('.jbrand').bottom) / t('.app').height; return a.A.at.page === 'join' && has(a, '张氏族谱', '我同意') && g > .01 && g < .07 && t('.app').bottom - t('.help').bottom < t('.app').height * .07; }],
    ['10 从启动页过来，印章不动', '启动页停 3.5 秒再淡出去，盯着印章和口号看：停在原处，只有下面换了。', async a => { const q = await cardOf(a, '张志明'); await a.open('o-zhiming', q, { splash: true }); await until(() => a.$('.jbrand .sl1') && a.$('.splash .sl1'), '两页没同时在'); const r = s => { const e = a.$(s).getBoundingClientRect(); return [e.left, e.top, e.height]; }, off = ['.slogo', '.sl1'].map(s => Math.abs(r('.splash ' + s)[1] - r('.jbrand ' + s)[1]) + Math.abs(r('.splash ' + s)[2] - r('.jbrand ' + s)[2])); a.same = Math.max(...off) < .6 && a.$('.splash .sl1').textContent === a.$('.jbrand .sl1').textContent; await until(() => !a.A.at.splash, '启动页没收起来', 9000); }, a => a.same && a.A.at.page === 'join'],
    ['关于我们：电话去掉了', '右边有「拨号」，点了就能打。', async a => { await mine(a, 'o-zhiyuan', '关于我们'); await a.see('个家庭'); }, a => on(a, 'about') && !has(a, '隐私政策') && !has(a, '电话') && a.$('.sheet').getBoundingClientRect().height < a.$('.app').getBoundingClientRect().height * .93],
  ]],
  ['上一轮 · 你说的五条', [
    ['8 点 ＋ 出来的弹框，点「取消」', '张志红右边的 ＋。点取消，弹框直接往下收，不会再升上来一次。凡是点 ＋ 打开的都有这个毛病，一起修好了。', async a => { await a.open('o-zhiyuan'); await a.plus('right', '张志红'); await wait(900); }, a => on(a, 'add') && has(a, '取消')],
    ['8 点 ＋ 出来的弹框，点外面空白的地方', '张建军旁边的 ＋。一样，直接往下收。', async a => { await a.open('o-zhiyuan'); await a.plus('left', '张建军'); await wait(900); }, a => on(a, 'add')],
    ['8 从详情卡加家人：张志红', '四类一样高，整行都能点。点进去再「返回」「完成」，也都不闪。', async a => { await a.open('o-zhiyuan'); await a.card('张志红'); await a.tap('＋ 添加家人'); await wait(300); }, a => { const h = a.all('.sheet .kr').map(e => Math.round(e.getBoundingClientRect().height)); return on(a, 'fam') && h.length === 4 && new Set(h).size === 1; }],
    ['8 从详情卡加家人：爸爸', '四类都有人了。', async a => { await a.open('o-zhiyuan'); await a.card('张建军'); await a.tap('＋ 添加家人'); await wait(300); }, a => { const h = a.all('.sheet .kr').map(e => Math.round(e.getBoundingClientRect().height)); return on(a, 'fam') && h.length === 4 && new Set(h).size === 1; }],
    ['10 新建页，同样放到最底下', '「遇到问题？告诉我们」这一行，新建页、退出登录后那一页也有，一起放到了最底下。', async a => { await a.open('o-liming'); }, a => a.A.at.page === 'new' && a.$('.app').getBoundingClientRect().bottom - a.$('.help').getBoundingClientRect().bottom < a.$('.app').getBoundingClientRect().height * .07],
    ['编辑张永福：「删除」离照片远一点', '中间隔一道线，空出一截。「设为管理员」「退回」「删掉这一条（迁徙记录）」也都在线下面。', async a => { await edit(a, 'o-zhiyuan', '张永福'); await until(() => a.$('.sheet .pici'), '照片没取回来'); a.$('.sheet .body').scrollTop = 9999; await wait(200); }, a => a.$('.sheet .alts .alt').getBoundingClientRect().top - a.$('.sheet .pics').getBoundingClientRect().bottom > 30],
    ['关于我们，点开两份协议', '再点一下收起。', async a => { await mine(a, 'o-zhiyuan', '关于我们'); await a.see('个家庭'); await a.tap('协议和隐私'); await wait(200); }, a => has(a, '用户协议', '隐私政策', '收起')],
  ]],
  ['第二块 · 头像和照片', [
    ['换头像', '点详情卡上的头像，右下角有个小相机。选完自己裁成方的，树上跟着换。', async a => { await a.open('o-zhiyuan'); await a.card('张建军'); await a.tap('face'); await shoot(a); await a.see('头像'); }, a => !!a.person('张建军').avatar_small],
    ['个人照片', '爷爷的详情卡往下，照片排成一排。一个人最多 50 张，一次能选 9 张。', async a => { await a.open('o-zhiyuan'); await a.card('张永福'); await until(() => a.all('.pici').length === 2, '照片没出来'); a.$('.pics').scrollIntoView({ block: 'end' }); }, a => a.all('.pici').length === 2],
    ['再加几张', '传一张显示一张的进度，传完直接排在后面。', async a => { await a.open('o-zhiyuan'); await a.card('张永福'); await until(() => a.$('.pici'), '照片没出来'); await a.tap('shotAdd'); await shoot(a); await a.see('加了 2 张'); a.$('.pics').scrollIntoView({ block: 'end' }); }, a => a.all('.pici').length === 4],
    ['点开看大图', '下面能换一张、能去掉。', async a => { await a.open('o-zhiyuan'); await a.card('张永福'); await until(() => a.$('.pici'), '照片没出来'); await a.tap('shot:0'); await wait(300); }, a => !!a.$('.bigp') && has(a, '照片 1 / 2', '换一张', '去掉')],
    ['微信说这张图违规', '传的图微信会在后台查，查出来有问题的，自动换成这张提示图，别人也看不到原图。这一条就是先传两张，再假装微信说最后那张有问题。', async a => { await a.open('o-zhiyuan'); await a.card('张永福'); await until(() => a.$('.pici'), '照片没出来'); await a.tap('shotAdd'); await shoot(a); await a.see('加了 2 张'); await dev('/dev/risky', 'POST'); await a.shut(); await a.card('张永福'); await until(() => a.all('.pici').some(e => e.src.includes('notice')), '没换成提示图'); a.$('.pics').scrollIntoView({ block: 'end' }); }, a => a.all('.pici').filter(e => e.src.includes('notice')).length === 1],
    ['加人的时候就放头像', '姓名右边的虚线圆圈。', async a => { await a.open('o-zhiyuan'); await a.plus('left', '张志远'); await a.tap('兄弟'); await a.type('name', '张志刚'); await a.tap('addFace'); await shoot(a); }, a => on(a, 'add') && !!a.$('.upf.on')],
  ]],
  ['第二块 · 墓地', [
    ['看墓地', '过世的人详情卡上有「墓地」。在哪里、怎么走、坐向、现场照片，「导航去这里」手机上会打开微信的地图。', async a => { await a.open('o-zhiyuan'); await a.card('张德厚'); await a.see('生平简介'); await a.tap('grave'); await a.see('怎么走'); }, a => on(a, 'grave') && has(a, '张家庄村北的坡地', '坐北朝南', '导航去这里')],
    ['记墓地：跟爱人的一样', '奶奶辈常常葬在一起，爱人记过的，点一下就填好。', async a => { await a.open('o-zhiyuan'); await a.card('李淑贞'); await a.see('生平简介'); await a.tap('grave'); await a.see('和她丈夫的一样'); }, a => on(a, 'graveEdit')],
    ['填好，存下来', '', async a => { await a.open('o-zhiyuan'); await a.card('李淑贞'); await a.see('生平简介'); await a.tap('grave'); await a.tap('graveSame'); await a.tap('保存'); await a.see('墓地存好了'); await wait(260); }, a => on(a, 'grave') && has(a, '李淑贞的墓地', '老槐树')],
  ]],
  ['第二块 · 族谱的事', [
    ['建爱人家的那本', '张建军的手机。点谱名，再点「新建族谱」。姓名、生日、头像都用这本里的，只问老几和籍贯。', async a => { await a.open('o-jianjun'); await a.tap('books'); await a.tap('bookNew'); await wait(300); }, a => on(a, 'bookNew') && has(a, '建王氏族谱', '从王秀兰开始')],
    ['建好，直接打开', '王秀兰和张建军两个人，接着往四边加。', async a => { await a.open('o-jianjun'); await a.tap('books'); await a.tap('bookNew'); await wait(260); await a.tap('bkRank'); await wait(260); await a.tap('老大'); await wait(260); await a.tap('bkPlace'); await wait(260); await a.roll('山东省', '潍坊市', '临朐县'); await a.tap('确定'); await wait(260); await a.tap('新建'); await a.see('建好了'); }, a => has(a, '王氏族谱') && a.A.b.count === 2 && a.A.b.self.name === '张建军'],
    ['字辈和记录', '「我的」里点进去。堂号、字辈表、迁徙记录、族谱的姓和籍贯，都在这里改。', async a => { await mine(a, 'o-zhiyuan', '字辈和记录'); }, a => on(a, 'hist') && has(a, '清河堂', '德永建志宏', '迁徙记录')],
    ['字辈表', '红的是你那一代，深色的是用过的。新加的人，名字里会自动带上。', async a => { await mine(a, 'o-zhiyuan', '字辈和记录'); await a.tap('zi'); await wait(260); }, a => on(a, 'zi') && a.all('.zbc.me').length === 1],
    ['改字辈：哪一代不知道，写问号', '第一个字是哪一世，按家里人的名字自动对好，不对再改。', async a => { await mine(a, 'o-zhiyuan', '字辈和记录'); await a.tap('zi'); await wait(200); await a.tap('ziEdit'); await wait(200); await a.type('words', '永建？宏'); }, a => on(a, 'ziEdit') && has(a, '第一个字「永」是第几世', '二世')],
    ['迁徙记录', '写了年份的，自动按先后排。', async a => { await mine(a, 'o-zhiyuan', '字辈和记录'); await a.tap('moves'); await wait(260); }, a => on(a, 'moves') && has(a, '五井镇张家庄', '1956 年')],
    ['设管理员', '管理员打开一位认领过的家人，点「编辑」，往下有这一行。', async a => { await edit(a, 'o-zhiyuan', '张建军'); await a.tap('设为管理员'); await wait(260); }, a => on(a, 'adm') && has(a, '张建军')],
    ['取消自己：得先有另一位', '族谱里至少留一位管理员，不然以后谁也删不了人。', async a => { await edit(a, 'o-zhiyuan', '张志远'); await a.tap('取消自己的管理员'); await a.see('至少要留一位管理员'); }, a => on(a, 'edit')],
  ]],
  ['第二块 · 发给家里人的图和话', [
    ['生日祝福', '动态里点「发祝福」。话能自己改，「换一句」图和话一起换；发图的时候，那段话已经复制好了。', async a => { await feedOn(a); await a.tap('card:birth'); await drawn(a); }, a => on(a, 'card') && has(a, '换一句', '发送家人')],
    ['忌日', '灰白的，写着走了多少年。', async a => { await feedOn(a); await a.tap('card:death'); await drawn(a); }, a => on(a, 'card') && has(a, '忌日')],
    ['清明', '把今天当成 3 月 30 日。八个节日各有一张。', async a => { await feedOn(a, 3, 30); await a.tap('card:fest'); await drawn(a); }, a => on(a, 'card')],
    ['家里添了孩子', '孩子出生一百天内，详情卡第一行有「给家里人报喜」。这一条把张宏欣的生日改成 5 天前。', async a => { await a.open('o-zhiyuan'); await setDay(a, '张宏欣', { birth_cal: 1, birth_date: ago(5) }); await a.card('张宏欣'); await a.tap('给家里人报喜'); await drawn(a); }, a => on(a, 'card') && has(a, '报个喜')],
    ['告诉亲友', '家人过世一百天内，详情卡第一行有「告诉亲友」。告别仪式的时间地点可以填，写在图上，只存在这台手机里。这一条把张建国标成 2 天前过世。', async a => { await a.open('o-zhiyuan'); await setDay(a, '张建国', { is_dead: 1, death_cal: 1, death_date: ago(2) }); await a.card('张建国'); await a.tap('告诉亲友'); await drawn(a); }, a => on(a, 'card') && has(a, '告别仪式', '发送亲友')],
  ]],
  ['第二块 · 拜年、姓氏、反馈', [
    ['堂号右边的灯笼', '腊月初一到正月十五挂出来，带字亮 3 秒，再收成一个灯笼。这一条把今天当成腊月二十三。', async a => { await a.open('o-zhiyuan'); a.A.H.today = () => new Date(2027, 0, 30, 12); a.A.H.draw(); await wait(200); }, a => !!a.$('.lampi')],
    ['拜年称呼表', '点灯笼，或者「我的」里点。我在的几本族谱合在一起，按姓分段；右边是孩子该怎么叫。', async a => { await mine(a, 'o-zhiyuan', '拜年称呼表'); await a.see('许家'); }, a => has(a, '张家', '妻子的娘家', '伯伯')],
    ['拜年图', '这张表能存成图，发到群里。', async a => { await mine(a, 'o-zhiyuan', '拜年称呼表'); await a.see('许家'); await a.tap('card:nian'); await drawn(a); }, a => on(a, 'card')],
    ['张姓的来历', '从上古到现在，再接上自己家的迁徙记录。别的姓点「…」。', async a => { await mine(a, 'o-zhiyuan', '张姓的来历'); }, a => has(a, '黄帝', '张家庄')],
    ['意见反馈', '选类型、写几句、附三张截图、留手机号。还没有族谱的人，在新建页最下面也能点。', async a => { await mine(a, 'o-zhiyuan', '意见反馈'); await a.type('text', '字能不能再大一点'); await a.tap('sayAdd'); await shoot(a); }, a => on(a, 'say') && a.all('.pici').length === 2],
    ['关于我们', '公司名、电话、地址是示例，上线前换成营业执照上的。', async a => { await mine(a, 'o-zhiyuan', '关于我们'); await a.see('个家庭'); }, a => on(a, 'about') && has(a, '27.1.2')],
    ['退出登录', '只在这台手机上退出。再打开停在新建页，点「重新登录」就回来。', async a => { await mine(a, 'o-zhiyuan', '退出登录'); await a.tap('outGo'); await a.see('重新登录'); }, a => a.A.at.page === 'new'],
    ['启动页的家庭数', '左边全国，右边你家族谱所在的市，数字滚上去。没进族谱的人只看全国。', async a => { await a.open('o-zhiyuan'); await a.open('o-zhiyuan', undefined, { splash: true }); await a.see('潍坊'); }, a => has(a, '全国', '潍坊')],
  ]],
  ['第二块 · 三个标签的切换', [
    ['我家 ⇄ 全族', '卡片从原来的位置挪到新位置，新来的人慢慢显出来。自己点标签来回切一切。', async a => { await a.open('o-zhiyuan'); await wait(500); await a.tap('全族'); await wait(700); }, a => a.A.T.mode === 'all'],
    ['换到吊线图', '两张图叠着换，同一个人对着同一个人。切回来还停在刚才看的地方。', async a => { await a.open('o-zhiyuan'); await wait(500); await a.tap('吊线图'); await wait(700); }, a => a.A.T.mode === 'hang'],
    ['二百五十人的也一样', '最慢的一帧 17 毫秒，不卡。', async a => { await a.open('o-chen'); await wait(500); await a.tap('全族'); await wait(700); }, a => a.A.T.mode === 'all' && a.A.b.count === 250],
  ]],

  ['前两轮 · 你提的', [
    ['「你就能加入族谱了」', '同样的话有好几处（申请前、等同意时、邀请弹框里），一起改了。', async a => { await find(a, '张志明', '张建国'); await a.tap('申请认领'); }, a => on(a, 'avatar') && has(a, '你就能加入族谱了') && !has(a, '进来了')],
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
    ['9 邀请卡片带一句口号', 'logo 右边那句从启动页的词库里随机取，卡片图上也有，每次打开换一句。发给一个人、发到群里都一样。', async a => { await invite(a, '张志明'); }, a => on(a, 'invite') && a.$('.shs').textContent.length > 4],
    ['12 退回认错的人：只有管理员', '这是普通家人张建军看到的，没有「不是他本人认领的」这一行。后端也会再查一遍。', async a => { await edit(a, 'o-jianjun', '周晓东'); }, a => on(a, 'edit') && !has(a, '不是他本人认领的')],
    ['13 动态，跟 demo 一样了', '名字前面带称呼；生日、忌日两张卡片列「我家」快到的人（提前 3 天）。「发祝福」「发送家人」现在能用了。', async a => { await a.open('o-zhiyuan'); await a.tap('tab:feed'); await a.see('生日快到了'); }, a => has(a, '妈妈王秀兰', '忌日', '奶奶陈桂芳', '爸爸张建军添加了')],
    ['13 动态里的节日', '一个月内要过的才出现。这一条把今天当成 3 月 30 日，看得到清明节。', async a => { await a.open('o-zhiyuan'); a.A.H.today = () => new Date(2027, 2, 30, 12); await a.tap('tab:feed'); await a.see('清明节'); }, a => has(a, '节日', '4 月 5 日 · 还有 6 天')],
    ['14 我的，跟 demo 一样了', '四块都在。除了二期的私密账本、祠堂、三种微信提醒、支持我们，别的都能点了。我的订单说「暂时还不支持」。', async a => { await a.open('o-zhiyuan'); await a.tap('tab:mine'); }, a => has(a, '私密账本', '我的订单', '拜年称呼表', '推荐给朋友', '邀请家人', '祠堂', '张姓的来历', '字辈和记录', '隐私', '退出登录')],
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
    ['卡片过了 15 天', '请他再发一次。', async a => { const q = await cardOf(a, '张志明'); await a.open('o-zhiming', { ...q, t: String(Date.now() - 16 * 864e5) }); }, a => has(a, '卡片过期了') && !a.$('#f-name') && !has(a, '加入族谱')],
    ['点的是自己在的那本', '直接进去，不用填名字。', async a => { const q = await cardOf(a, '张志明'); await a.open('o-xujing', q); }, a => a.A.at.page === 'book' && a.A.b.self.name === '许静'],
  ]],
  ['图二 · 按名字找到自己家，申请认领', [
    ['帮我找找：找到了', '张志明没人录他的手机号。填自己和一位家人，两个名字在同一本里才算找到。', async a => { await find(a, '张志明', '张建国'); }, a => has(a, '张氏族谱', '临朐县五井镇', '申请认领')],
    ['没找到', '换个名字再找，或者自己建。', async a => { await find(a, '张志明', '王五'); }, a => has(a, '没有找到', '自己建')],
    ['申请前，说清楚给谁看', '头像只能他自己点了选。选完就提交。', async a => { await find(a, '张志明', '张建国'); await a.tap('申请认领'); }, a => on(a, 'avatar') && has(a, '家里人会看到你的头像和手机号')],
    ['已申请，等家里人同意', '新建页上写着，切回来会自己看有没有通过。', ask, a => has(a, '已申请，等家里人同意')],
    ['家里人打开，问是不是他', '左边是张志明，右边是张建军。家里任何一位都能点。', async (a, b) => { await ask(a); await b.open('o-jianjun'); await b.see('有人申请认领'); }, (a, b) => b.A.at.sheet.startsWith('apply') && has(b, '138****0002', '打电话')],
    ['点「是他」', '张志明切回小程序，直接就进来了。', async (a, b) => { await ask(a); await b.open('o-jianjun'); await b.see('有人申请认领'); await b.tap('是他'); await b.see('加入族谱了'); a.A.wake(); await until(() => a.A.at.page === 'book', '志明没进来'); }, (a, b) => a.A.b.self.name === '张志明' && b.person('张志明').status === 2],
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
    ['微信里，授权手机号的按钮只有左半边能点', '第一次打开的那一页、点邀请卡片进来的那一页都是，点右边没反应。现在整块都能点。只有微信里才有这个按钮，浏览器里看不到，在开发者工具的模拟器里试过'],
    ['为什么弹框的毛病之前没查出来', '我的检查把动画关掉了，只看弹框在不在，看不到它又升上来一次。加了一项：开着动画，把每条场景里的弹框真关一遍，三种屏幕两百多次，只许往下收'],
    ['点 ＋ 再取消，屏幕会暗一下', '跟弹框的毛病同一个地方，一起改了'],
    ['样式重名，这是第三次了', '你说的第 8 条就是这么来的：两处样式用了同一个名字，互相影响。这一轮又查出三处（拜年表第一行错位、数字变小、详情卡「未填写」多了浅红底），都改了。现在打包时自动查，重名就停下，不会再带到你面前'],
    ['跟 demo 并排比，还差四处', '弹框下面还有内容时，底边正中有个向下的小箭头，点它往下翻；弹框标题下面空的地方，原来有的挤、有的松，现在都一样；姓的来历上面那排姓，选中的是整块红；弹框里点进下一层再返回，停在原来的位置，不会跳回最上面。矮一点的手机上看得最清楚，比如「关于我们」'],
    ['墓地的位置选错了，去不掉', '原来只能换一个地方。加了「去掉这个位置」'],
    ['头像图太大', '小程序一个包最多 2 MB。头像图压到原来的三分之一，肉眼看不出差别，现在整个包 1.5 MB'],
    ['违规的图，又存回来', '他手里还是原来的网址，再加一张照片就会把违规那张带回来。后端会认出来，照样换成提示图'],
    ['退出登录以后，点邀请卡片', '照常走加入，不会卡在「重新登录」'],
  ]],
  ['文档里没写细，我自己定的', [
    ['大单页只用黑体', '选字体跟打印一起放到二期'],
    ['个人照片放在详情卡最下面', 'demo 里没画。一排小图，点开能换一张、能去掉；没有照片的只有一行「去添加」'],
    ['告别仪式只存在填的人手机上', '时间、地点只用在那张图上，过后就没用了，不进族谱'],
    ['张建国叫「伯伯」，不叫「大伯」', '需求里定过：同一种有好几个才分大小，只有一个的不加。树上、详情卡、拜年表都是这么写。有两个伯伯，就是大伯、二伯'],
    ['拜年称呼表，说不准的写「—」', '太远的亲戚叫法各地不一样，不乱猜'],
    ['孩子怎么叫，也分大小', '比如大舅，孩子叫「大舅爷爷」'],
    ['字辈表，不知道的那一代写问号', '记成空格容易数错是哪一代'],
    ['反馈不填类型也能提交', '算「其他」。老人不一定分得清是哪一类'],
    ['图上的小程序码是占位的', '小程序注册好才有真的，已经记进上线前必须做的那几条'],
  ]],
  ['这一块没有的', [
    ['放到二期的', '私密账本、祠堂、生日忌日节日的微信提醒、支持我们、拍老谱、拍照记账、选字体。点了说「功能正在开发中」'],
    ['内容最后补', '示例族谱定稿、100 个姓的来历（现在有 5 个）、用户协议和隐私政策的正文'],
    ['微信里的样子', '这次还是只在浏览器里跑，微信那一份能打包。切换动效、选照片、存相册、发图、选位置，上线前一起拿手机验一次'],
  ]],
];
