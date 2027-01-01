import html,os,re
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'')
RED,INK,SUB,PAPER,LINE,CARD,SOFT='#a33a2c','#2a2420','#5c5346','#fbf7ee','#b9ad98','#ffffff','#f7e9e2'
bad=[]
BO,DA,MS=' font-weight="600"',' stroke-dasharray="7 6"',' marker-start="url(#a)"'
def tw(s,z): return sum(z if ord(c)>0x2e80 or c in '，。：；、「」（）→' else z*.56 for c in s)
class D:
    def __init__(s,name,w,h,title,desc): s.n,s.w,s.h=name,w,h; s.o=[f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" role="img" font-family="PingFang SC,Microsoft YaHei,Noto Sans SC,sans-serif"><title>{title}</title><desc>{desc}</desc><defs><marker id="a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="9" markerHeight="9" orient="auto-start-reverse"><path d="M0 1 9 5 0 9z" fill="{SUB}"/></marker></defs><rect width="{w}" height="{h}" fill="{PAPER}"/>']
    def t(s,x,y,v,z=18,c=SUB,a='start',b=0,m=None):
        if m and tw(v,z)>m: bad.append((s.n,v,round(tw(v,z)),m))
        s.o.append(f'<text x="{x}" y="{y}" font-size="{z}" fill="{c}" text-anchor="{a}"{BO if b else ""}>{html.escape(v)}</text>')
    def r(s,x,y,w,h,k='them',rx=10):
        f,st,sw,da={'ours':(SOFT,RED,2,''),'them':(CARD,LINE,1.5,''),'later':('none',LINE,1.5,' stroke-dasharray="7 6"'),'zone':('#f3ecdd',LINE,1.5,''),'who':('#e9e4d8','none',0,'')}[k]
        s.o.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{f}" stroke="{st}" stroke-width="{sw}"{da}/>')
    def box(s,x,y,w,h,k,title,*subs,z=21,sz=17):
        s.r(x,y,w,h,k); n=len(subs); lh=sz+8; tot=z+n*lh; y0=y+(h-tot)/2+z*.86; cx=x+w/2
        s.t(cx,round(y0,1),title,z,RED if k=='ours' else INK if k!='later' else SUB,'middle',1,w-16)
        for i,q in enumerate(subs): s.t(cx,round(y0+(i+1)*lh+1,1),q,sz,SUB,'middle',0,w-16)
    def l(s,*p,da=0,two=0): s.o.append(f'<polyline points="{" ".join(f"{a},{b}" for a,b in p)}" fill="none" stroke="{SUB}" stroke-width="2"{DA if da else ""} marker-end="url(#a)"{MS if two else ""}/>')
    def man(s,x,y,later=0):   # 序列图里的标准小人：圆头、一横胳膊、两条腿；x 是中线，y 是头顶，高 58；later 画成虚线
        st=f'fill="none" stroke="{SUB if later else INK}" stroke-width="2.2" stroke-linecap="round"'+(' stroke-dasharray="4 4"' if later else '')
        s.o.append(f'<circle cx="{x}" cy="{y+10}" r="10" {st}/><path d="M{x} {y+20}v20M{x-17} {y+28}h34M{x} {y+40}l-14 18M{x} {y+40}l14 18" {st}/>')
    def key(s,y):
        x=40
        for k,v in (('ours','自研'),('them','托管服务 / 第三方'),('later','二期')): s.r(x,y-15,30,20,k,4); s.t(x+40,y+1,v,17); x+=60+tw(v,17)+24
    def save(s): open(OUT+s.n+'.svg','w').write('\n'.join(s.o)+'\n</svg>\n')

# ---------- 部署 ----------
d=D('deploy',1200,900,'大家族谱部署架构图','小程序经内网调用 cb-server，后台经公网访问 cb-admin，两个服务部署在微信云托管，共用 MySQL 和对象存储；官网二期再做。')
d.key(40)
d.box(40,75,350,90,'ours','微信小程序','九成用户使用')
d.box(420,75,180,90,'later','Android / iOS','二期')
d.box(640,75,240,90,'ours','后台网页','你和老板几个人用')
d.box(930,75,230,90,'later','官网','二期')
d.r(40,275,860,430,'zone'); d.t(835,688,'微信云托管（单环境）',18,INK,'end',1)
d.box(220,315,390,120,'ours','cb-server','API','min 1，自动扩缩容，公网关闭')
d.box(640,315,240,120,'ours','cb-admin','后台前端 + API','min 0，公网开启')
d.box(60,545,290,100,'them','对象存储','图片、照片','库里存完整网址，只存不删')
d.box(480,545,340,100,'them','MySQL 8.0','一个数据库，两个服务共用')
d.box(930,315,230,120,'later','静态托管','cb-website，二期')
d.box(930,545,230,100,'them','GitHub','master 有提交，自动部署')
d.box(40,785,840,85,'them','微信开放接口','手机号 · 违规检测；二期加订阅消息、虚拟支付、文字识别')
d.l((130,165),(130,543)); d.t(142,222,'文件直传',17)
d.l((340,165),(340,313)); d.t(352,222,'callContainer',17)
d.l((510,165),(510,313),da=1); d.t(520,222,'HTTPS',17)
d.l((760,165),(760,313)); d.t(772,222,'HTTPS',17)
d.l((1045,165),(1045,313),da=1); d.t(1057,222,'HTTPS',17)
d.l((560,435),(560,543)); d.t(572,496,'读写',17)
d.l((760,435),(760,543)); d.t(772,496,'读写',17);
d.l((450,435),(450,783)); d.l((420,783),(420,437)); d.t(462,752,'云调用',17); d.t(408,752,'异步回调',17,a='end')
d.l((1045,545),(1045,437),da=1); d.l((930,595),(902,595))
d.save()

# ---------- 技术 ----------
TOP=100   # 用户端上面站一排小人，下面整张图往下挪这么多
d=D('tech',1200,1060+TOP,'大家族谱技术架构图','最上面是用户：三个用微信小程序，一个用浏览器，两个用安卓、iOS（二期）。用户端分两层，上面是各平台的 adapter，下面是平台无关的 core；后端三个独立工程互不共用代码；数据层为 MySQL 和对象存储。')
d.key(40)
d.o.append(f'<g transform="translate(0,{TOP})">')
def row(y,h,a,b): d.r(40,y,1120,h,'zone'); d.t(58,y+34,a,20,INK,b=1); d.t(58,y+60,b,17)
row(75,335,'用户端','app/')
d.box(190,95,305,95,'ours','adapter / wechat','setData 补丁、WXS 手势、微信能力')
d.box(512,95,305,95,'ours','adapter / browser','DOM 渲染、能力模拟；日常验收')
d.box(835,95,305,95,'later','adapter / android、ios','二期，Capacitor')
d.l((665,192),(665,236),two=1); d.t(680,220,'Platform 接口',17)
d.r(190,238,950,155,'ours'); d.t(210,269,'core：平台无关，单一实现',19,RED,b=1)
for i,q in enumerate((('Pages','声明式节点树 + diff'),('Tree','布局、Canvas 渲染、命中'),('Rules','称呼、排行、农历、校验'),('API Client','重试、错误处理'))): d.box(210+i*229,286,221,90,'them',*q,sz=17,z=19)
d.l((340,410),(340,458)); d.t(355,441,'JSON over callContainer，请求由 adapter 发出',17)
d.r(40,460,1120,270,'zone'); d.t(58,494,'服务端',20,INK,b=1); d.t(58,520,'三个独立工程',17)
d.r(190,480,560,230,'ours'); d.t(210,511,'cb-server',19,RED,b=1); d.t(730,511,'Node + TypeScript + Fastify',17,a='end')
for i,(a,b) in enumerate((('Route','接口定义、参数校验、识别用户'),('Service','业务规则、权限、事务'),('Repository','唯一的 SQL 出口'))):
    y=525+i*60; d.r(210,y,520,50,'them',8); d.t(224,y+31,a,17,INK,b=1); d.t(330,y+31,b,16,m=390)
d.r(770,480,180,230,'ours'); d.t(860,511,'cb-admin',19,RED,'middle',1)
d.box(784,525,152,80,'them','cool-admin','权限、菜单、日志',z=18,sz=16); d.box(784,615,152,80,'ours','运营模块','自研',z=18,sz=16)
d.r(970,480,170,230,'later'); d.t(1055,511,'cb-website',19,RED,'middle',1)
d.box(984,525,142,170,'them','静态页面','二期',z=18,sz=16)
d.l((400,730),(400,778)); d.l((860,730),(860,778))
row(780,110,'数据','与外部接口')
d.box(190,795,305,80,'them','MySQL 8.0','一个数据库，两个服务共用'); d.box(512,795,305,80,'them','对象存储','图片、照片'); d.box(835,795,305,80,'them','微信开放接口','手机号、违规检测')
row(915,110,'工程','')
for i,(a,b) in enumerate((('TypeScript','前后端统一'),('esbuild','打包工具，TS 转 JS'),('单仓库','按目录独立发布'),('微信开发者工具','上传、提审'))): d.box(190+i*240,930,230,80,'them',a,b)
d.o.append('</g>')
for c,n,late in ((342,3,0),(664,1,0),(987,2,1)):   # c 是下面那个 adapter 框的中线；最后画，不然箭头被底板盖住
    for i in range(n): x=c+(i*2-n+1)*40; d.man(x,66,late); d.l((x,134),(x,93+TOP),da=late)
d.save()

# ---------- 业务 ----------
d=D('business',1200,1010,'大家族谱业务架构图','角色、核心流程、用户端业务域、运营后台、公共能力五层。虚线为二期。')
def lab(y,h,a,b=''): d.r(40,y,1120,h,'zone'); d.t(58,y+36,a,20,INK,b=1); d.t(58,y+62,b,17)
x=40
for k,v in (('ours','一期'),('later','二期')): d.r(x,25,30,20,k,4); d.t(x+40,41,v,17); x+=60+tw(v,17)+24
lab(75,105,'角色')
for i,(a,b) in enumerate((('管理员','删人、退回认错的'),('族人','谁都能加人、改资料'),('受邀人','填对名字才能加入'),('你和老板','后台运营'),('访客','官网，二期'))): d.box(190+i*192,90,182,75,'later' if a=='访客' else 'them',a,b,z=19)
lab(205,120,'核心流程')
st=('建谱','录入','邀请','认领','协作维护')
for i,a in enumerate(st):
    d.box(190+i*192,225,166 if i<4 else 182,50,'ours',a,z=20)
    if i<4: d.l((190+i*192+166,250),(190+(i+1)*192-2,250))
d.l((1049,275),(1049,303),(465,303),(465,277)); d.t(757,297,'增长回路',17,a='middle')
lab(350,345,'业务域','用户端')
g=(('族谱管理','人物、关系'),('世系展示','三种视图、称呼、高清图导出'),('邀请与认领','邀请、认领、申请、动态、推荐'),('家史','影像、生平、字辈、墓地'),('节日与提醒','动态里提醒、拜年、祝福'),('账本与祠堂','收礼账本、上香、义捐'))
for i,q in enumerate(g): d.box(190+(i%3)*320,368+(i//3)*85,308,75,'later' if i==5 else 'ours',*q,z=20)
d.box(190,538,468,60,'ours','个人中心','资料、隐私、反馈',z=19,sz=16); d.box(670,538,468,60,'later','打赏','虚拟支付',z=19,sz=16)
for i,a in enumerate(('拍照识别','打印与订单','族谱合并','白事登记')): d.box(190+i*240,613,228,60,'later',a,z=19)
lab(720,100,'运营后台')
for i,a in enumerate(('反馈处理','数据看板','应季入口配置')): d.box(190+i*320,740,308,60,'later' if a=='应季入口配置' else 'ours',a,z=19)
lab(845,120,'公共能力')
for i,q in enumerate((('账号','手机号、openid'),('权限','成员、管理员'),('违规检测','文字、图片'),('文字识别','老谱、礼簿'),('消息','站内动态'),('操作记录','只记录、显示'))): d.box(190+i*160,865,150,80,'later' if q[0]=='文字识别' else 'ours',*q,z=19,sz=16)
d.save()
# ---------- 表关系 ----------
d=D('er',1200,450,'大家族谱表关系图','人物属于族谱，用户认领人物，也就加入了族谱；其他表分别挂在用户、人物、族谱上。')
def ent(x,y,w,h,name,cn,k='them',z=17): d.box(x,y,w,h,k,name,cn,z=z,sz=15)
for x,n,c in ((60,'cb_user','用户'),(470,'cb_book_person','族谱里的人'),(880,'cb_book','族谱')): ent(x,70,260,84,n,c,'ours',21)
d.l((320,112),(468,112)); d.t(394,100,'认领 1 : N',16,a='middle')
d.l((880,112),(732,112)); d.t(806,100,'1 : N',16,a='middle')
for x,t,g in ((40,'挂在用户上',(('cb_feedback','意见反馈'),)),(420,'挂在人物上',(('cb_book_apply','申请认领，谁申请认领哪一位'),)),(800,'挂在族谱上',(('cb_book_log','动态'),('cb_image_check','图片检测')))):
    d.r(x,220,360,122,'zone'); d.t(x+18,250,t,17,INK,b=1); w=(332-12*(len(g)-1))/len(g)
    for i,(n,c) in enumerate(g): ent(x+14+i*(w+12),264,w,62,n,c)
d.l((190,154),(190,218)); d.l((600,154),(600,218)); d.l((1010,154),(1010,218))
d.box(40,366,1120,62,'later','base_*、dict_*','后台框架自带',z=17,sz=15)
d.save()
# ---------- 序列图 ----------
# 进来只有两条路：直接打开、点邀请卡片，从用户点第一下画到他看到结果；直接打开的太长，从「帮我找找」起另画一张「申请认领」，序号各自从 1 开始；进来以后只画图片检测，加人、改资料太简单，不画。
# 不画分支框、不写接口路径，只说一声「成功」的返回也不画。查出来有两种结果的，两种都画：一种用绿色画完（alt(…)，垫一块浅绿底），另一种用黑色接着往下走；
# 后端查哪张表，画在用得着它的那几种结果前面，用黑色：前面绿色那种已经走完了，不用查的人不会走到这里。绿色那段只从返回或者用户的动作开始，不从后端的框开始（画错了会打出来）。
# 换了人、隔了一段时间的，用一条横幅隔开（步骤里只写一个字符串）。特殊情况写在技术文档里图的下面
U,F,S,C,W,H='用户','前端','后端','对象存储','微信','家里人'
GREEN,MINT='#2c7350','#e6efe2'
def alt(*q): return [('alt',q)]   # 另一种结果：从头到尾几步，画成绿色
GO={}   # 每张图里带 @ 的是第几步，别的图用 {图名} 引用，被引用的先画
def seq(name,title,steps,lanes=(U,F,S),xs=None,h=62):   # xs：各列的中线，不写就平分；h：一步多高；(S,S,'…') 是自己做的事，画成一个框。除了横幅，每个箭头、每个框都编号；文字前面加 @ 的，是 {@} 要跳到的那一步
    rows=[]; blocks=[]
    for q in steps:
        if q[0]=='alt' and q[1][0][:2]==(S,S): bad.append((name,'绿色那段从后端的框开始',q[1][0][2]))
        if q[0]=='alt': blocks.append((len(rows),len(q[1]))); rows+=[(r,1) for r in q[1]]
        else: rows.append((q,0))
    no=[q for q,_ in rows if not isinstance(q,str)]; go=GO[name]=next((i+1 for i,q in enumerate(no) if q[2].lstrip('<')[0]=='@'),0)
    rows=[(q if isinstance(q,str) else (q[0],q[1],re.sub(r'^(<?)@',r'\1',re.sub(r'\{([\w-]+)\}',lambda m:str(GO[m[1]]),q[2].replace('{@}',str(go))))),g) for q,g in rows]
    top=38 if blocks else 0
    n=len(lanes); gap=(1000-2*90)/(n-1); X=dict(zip(lanes,xs or [round(90+i*gap) for i in range(n)])); HH=120+top+len(rows)*h
    d=D(name,1000,HH,title,'；'.join(q if isinstance(q,str) else f'{q[0]}到{q[1]}：'+q[2].lstrip('<') for q,_ in rows))
    if blocks:
        d.o.append(f'<defs><marker id="g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="9" markerHeight="9" orient="auto-start-reverse"><path d="M0 1 9 5 0 9z" fill="{GREEN}"/></marker></defs>')
        d.l((20,26),(62,26)); d.t(72,32,'接着往下走',17,INK)
        d.o.append(f'<rect x="190" y="10" width="166" height="32" rx="6" fill="{MINT}"/><polyline points="202,26 244,26" fill="none" stroke="{GREEN}" stroke-width="2" marker-end="url(#g)"/>'); d.t(254,32,'另一种结果',17,GREEN)
        for a,c in blocks: d.o.append(f'<rect x="8" y="{122+top+a*h-34}" width="984" height="{c*h-6}" rx="8" fill="{MINT}"/>')
    for a,x in X.items(): d.o.append(f'<line x1="{x}" y1="{62+top}" x2="{x}" y2="{HH-14}" stroke="{LINE}" stroke-width="1.5" stroke-dasharray="5 6"/>'); d.box(x-65,16+top,130,46,'ours' if a in (F,S) else 'them',a,z=20)
    k=0
    for i,(q,g2) in enumerate(rows):
        y=122+top+i*h; ink,bg=(GREEN,MINT) if g2 else (INK,PAPER)
        if isinstance(q,str): d.r(20,y-26,960,40,'zone',6); d.t(500,y,q,19,RED,'middle',1); continue
        a,b,v=q; k+=1
        def num(x,y): d.o.append(f'<circle cx="{x:.0f}" cy="{y}" r="13" fill="{ink}"/>'); d.t(round(x),y+5,str(k),15,'#fff','middle')
        if a==b: w=tw(v,17)+44; x0=X[a]-w/2; (x0<14 or x0+w>996) and bad.append((name,v,'框超出画布')); d.r(x0,y-30,w,40,'them',6); d.t(X[a]+8,y-4,v,17,ink,'middle'); num(x0,y-10); continue
        A,B=X[a],X[b]; g=1 if B>A else -1; ret=v[0]=='<'; v=v.lstrip('<'); m=(A+B)/2; w=tw(v,18)+10
        if w>abs(B-A)-30: bad.append((name,v,round(w),round(abs(B-A)-30)))
        d.o.append(f'<rect x="{m-w/2:.0f}" y="{y-29}" width="{w:.0f}" height="24" fill="{bg}"/>'); d.t(m,y-11,v,18,ink,'middle')
        d.l((A+14*g,y),(B-3*g,y),da=ret)
        if g2: d.o[-1]=d.o[-1].replace(f'stroke="{SUB}"',f'stroke="{GREEN}"').replace('url(#a)','url(#g)')
        num(A,y)
    d.save()
TREE=[(F,S,'4.2 取这本族谱'),(S,F,'<所有的人'),(F,U,'<看到族谱树')]
MINE=[(F,S,'4.2 取这本族谱'),(S,F,'<所有的人'),(F,U,'<看到族谱树，停在自己那张卡片')]
NAME=[(U,F,'填自己的名字'),(F,S,'6.3 核对名字'),(S,S,'在这本里，按名字查人物表')]
REG=(S,S,'用户表：加一行，存手机号')
BIND=(S,S,'人物表：绑到他的账号')
seq('seq-1-apply','申请认领',[(U,F,'点「不清楚，帮我找找」'),(U,F,'填自己和一位家人的名字'),(F,S,'6.4 按名字找族谱'),(S,S,'查人物表：两个名字在同一本里')]
    +alt((S,F,'<没找到'),(F,U,'<提示「换个名字再找，或自己建」'))
    +[(S,F,'<找到了，哪几本、老家在哪'),(F,U,'<看到「张氏族谱，临朐县五井镇」'),(U,F,'在自己家那本上，点「申请认领」'),(F,U,'<微信弹出选头像，必须选')]
    +alt((U,F,'不选，关掉'),(F,U,'<还停在这一页，没有申请'))
    +[(U,F,'选自己的微信头像'),(F,F,'头像传到对象存储'),(F,S,'3.3 改个人设置：头像'),(S,S,'用户表：更新头像'),(F,S,'6.5 申请认领'),(S,S,'申请表：加一条，申请中'),(F,U,'<提示「已申请，等家里人同意」'),
    '家里任何一位（本家或本家的配偶）打开小程序，取到了这条申请',(F,H,'<@弹框问「是张建军本人吗？」，带头像、手机号')]
    +alt((H,F,'点「不清楚」'),(F,H,'<关掉弹框，申请还在，等别的家人来认'))
    +alt((H,F,'点「不是」'),(F,S,'6.7 处理申请：不是本人'),(S,S,'申请表：改成没通过'))
    +[(H,F,'点「是他」'),(F,S,'6.7 处理申请：同意'),(S,S,'申请表：改成已同意'),(S,S,'人物表：张建军绑到他的账号'),
    '他再打开小程序，走「直接打开」：同意了的进族谱，没点的还是「已申请」，没通过的重新找'],lanes=(H,U,F,S),xs=(75,215,530,834),h=54)
seq('seq-1','直接打开',[(U,F,'打开小程序'),(F,S,'3.1 取我的账号和族谱'),(S,S,'按 openid 查用户表：注册了没有'),(S,S,'注册过的：按 userId 查人物表')]
    +alt((S,F,'<注册过，已认领：是哪本'),*TREE,(F,S,'本家、配偶的：6.6 取申请中的'),(S,S,'按 bookId 查申请表：申请中的'),(S,S,'按申请人的 userId 查用户表'),(S,F,'<申请人的头像、手机号'),(F,F,'有人申请：接着看「申请认领」第 {seq-1-apply} 步'))
    +[(S,S,'注册过、没认领的：按 userId 查申请表')]
    +alt((S,F,'<注册过，没认领，在申请中'),(F,U,'<新建页上写「已申请，等家里人同意」'),(F,F,'不想等的，从第 {@} 步往下走'))
    +[(S,F,'<没注册，或注册过没认领、没申请'),(U,F,'@点「查查家里有没有族谱」'),(U,F,'没注册的：授权手机号'),(F,S,'没注册的：3.2 注册'),REG,(F,S,'3.1 再取一次我的账号和族谱'),(S,S,'还没认领：按手机号查人物表')]
    +alt((S,F,'<手机号在人物表录过，是哪本'),*NAME,(S,F,'<对上了'),(F,S,'6.1 认领'),BIND,*MINE)
    +[(S,F,'<手机号在人物表没录过'),(F,U,'<问「家里有人建过族谱吗？」')]
    +alt((U,F,'点「没有」，填自己，点「添加」'),(F,S,'4.1 建谱'),(S,S,'族谱表加一本，人物表加他自己'),(F,S,'4.2 取这本族谱'),(S,F,'<只有他一个人'),(F,U,'<看到族谱树，树上是自己'))
    +alt((U,F,'点「有人建了」'),(F,U,'<提示「让家里人发张邀请卡片」'))
    +[(U,F,'点「不清楚，帮我找找」'),(F,F,'接着看「申请认领」那张图')],xs=(90,460,780),h=54)
seq('seq-2','点邀请卡片',[(U,F,'在微信里点邀请卡片'),(F,S,'3.1 取我的账号和族谱'),(S,S,'按 openid 查用户表：注册了没有'),(S,S,'注册过的：按 userId 查人物表')]
    +alt((S,F,'<注册过，已认领卡片上这本'),*TREE)
    +[(S,F,'<没注册，或注册过没认领这本'),(F,U,'<进到小程序，看到填名字的页面'),(U,F,'填自己的名字，点「加入族谱」'),(U,F,'没注册的：授权手机号'),(F,S,'没注册的：3.2 注册'),REG,(F,S,'6.3 核对名字'),(S,S,'在卡片上这本里，按名字查人物表')]
    +alt((S,F,'<没有这个名字'),(F,U,'<提示「跟发卡片的人说一声」'))
    +[(S,F,'<对上了'),(F,S,'6.1 认领'),BIND]+MINE,xs=(90,460,780),h=54)
seq('seq-3-image','图片检测',[(U,F,'选照片'),(F,C,'上传图片'),(C,F,'<图片网址'),(U,F,'点「保存」'),(F,S,'5.3 改人物资料'),
    (S,S,'图片检测表：按图片名查，没有的是新图'),(S,S,'人物表：存图片网址'),(S,S,'图片检测表：新图加一行，记下存在哪里'),(S,F,'<存好了'),(F,U,'<看到照片'),
    (S,W,'新图送去检测'),(W,S,'<检测编号'),(S,S,'图片检测表：记下检测编号'),'30 分钟内，微信把检测结果推过来']
    +alt((W,S,'9.5 推送：没违规'),(S,S,'图片检测表：记成通过，照片不动'))
    +[(W,S,'9.5 推送：违规'),(S,S,'图片检测表：按检测编号，查到这张图存在哪里'),(S,S,'存它的那张表：网址换成提示图的'),(S,S,'图片检测表：记成违规'),
    (U,F,'再打开这个人'),(F,S,'5.2 取人物详情'),(S,F,'<照片网址，这张是提示图'),(F,U,'<看到「图片违规，请换一张」')],lanes=(U,F,S,C,W),xs=(90,370,620,770,910),h=54)
print('放不下的字：',bad)
