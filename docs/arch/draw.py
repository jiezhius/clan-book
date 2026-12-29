import html,os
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
d.box(220,315,390,120,'ours','cb-server','API + 提醒 job（每天一次）','min 1，自动扩缩容，公网关闭')
d.box(640,315,240,120,'ours','cb-admin','后台前端 + API','min 0，公网开启')
d.box(60,545,290,100,'them','对象存储','图片、照片','库里存完整网址，只存不删')
d.box(480,545,340,100,'them','MySQL 8.0','一个数据库，两个服务共用')
d.box(930,315,230,120,'later','静态托管','cb-website，二期')
d.box(930,545,230,100,'them','GitHub','master 有提交，自动部署')
d.box(40,785,840,85,'them','微信开放接口','手机号 · 违规检测 · 订阅消息 · 虚拟支付 · 文字识别（二期）')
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
d=D('tech',1200,1060,'大家族谱技术架构图','用户端分两层，上面是各平台的 adapter，下面是平台无关的 core；后端三个独立工程互不共用代码；数据层为 MySQL 和对象存储。')
d.key(40)
def row(y,h,a,b): d.r(40,y,1120,h,'zone'); d.t(58,y+34,a,20,INK,b=1); d.t(58,y+60,b,17)
row(75,335,'用户端','app/')
d.box(190,95,305,95,'ours','adapter / wechat','setData 补丁、WXS 手势、微信能力')
d.box(512,95,305,95,'ours','adapter / browser','DOM 渲染、能力模拟；日常验收')
d.box(835,95,305,95,'later','adapter / android、ios','二期，Capacitor')
d.l((665,192),(665,236),two=1); d.t(680,220,'Platform 接口',17)
d.r(190,238,950,155,'ours'); d.t(210,269,'core：平台无关，单一实现',19,RED,b=1)
for i,q in enumerate((('Pages','声明式节点树 + diff'),('Tree','布局、Canvas 渲染、命中'),('Rules','称呼、排行、农历、校验'),('API Client','版本号、重试、冲突处理'))): d.box(210+i*229,286,221,90,'them',*q,sz=17,z=19)
d.l((340,410),(340,458)); d.t(355,441,'JSON over callContainer，请求由 adapter 发出',17)
d.r(40,460,1120,270,'zone'); d.t(58,494,'服务端',20,INK,b=1); d.t(58,520,'三个独立工程',17)
d.r(190,480,560,230,'ours'); d.t(210,511,'cb-server',19,RED,b=1); d.t(730,511,'Node + TypeScript + Fastify',17,a='end')
for i,(a,b) in enumerate((('Route','接口定义、参数校验、识别用户'),('Service','业务规则、谁能改谁、事务'),('Repository','唯一的 SQL 出口'))):
    y=525+i*60; d.r(210,y,390,50,'them',8); d.t(224,y+31,a,17,INK,b=1); d.t(330,y+31,b,16,m=265)
d.box(615,525,120,170,'them','提醒 job','每天一次',z=18,sz=16)
d.r(770,480,180,230,'ours'); d.t(860,511,'cb-admin',19,RED,'middle',1)
d.box(784,525,152,80,'them','cool-admin','权限、菜单、日志',z=18,sz=16); d.box(784,615,152,80,'ours','运营模块','自研',z=18,sz=16)
d.r(970,480,170,230,'later'); d.t(1055,511,'cb-website',19,RED,'middle',1)
d.box(984,525,142,170,'them','静态页面','二期',z=18,sz=16)
d.l((400,730),(400,778)); d.l((860,730),(860,778))
row(780,110,'数据','与外部接口')
d.box(190,795,305,80,'them','MySQL 8.0','一个数据库，两个服务共用'); d.box(512,795,305,80,'them','对象存储','图片、照片'); d.box(835,795,305,80,'them','微信开放接口','手机号、违规检测、订阅消息')
row(915,110,'工程','')
for i,(a,b) in enumerate((('TypeScript','前后端统一'),('esbuild','打包工具，TS 转 JS'),('单仓库','按目录独立发布'),('微信开发者工具','上传、提审'))): d.box(190+i*240,930,230,80,'them',a,b)
d.save()

# ---------- 业务 ----------
d=D('business',1200,1010,'大家族谱业务架构图','角色、核心流程、用户端业务域、运营后台、公共能力五层。虚线为二期。')
def lab(y,h,a,b=''): d.r(40,y,1120,h,'zone'); d.t(58,y+36,a,20,INK,b=1); d.t(58,y+62,b,17)
x=40
for k,v in (('ours','一期'),('later','二期')): d.r(x,25,30,20,k,4); d.t(x+40,41,v,17); x+=60+tw(v,17)+24
lab(75,105,'角色')
for i,(a,b) in enumerate((('管理员','能改所有人，可多位'),('族人','直系互改，其他只看'),('受邀人','填对名字才能加入'),('你和老板','后台运营'),('访客','官网，二期'))): d.box(190+i*192,90,182,75,'later' if a=='访客' else 'them',a,b,z=19)
lab(205,120,'核心流程')
st=('建谱','录入','邀请','认领','协作维护')
for i,a in enumerate(st):
    d.box(190+i*192,225,166 if i<4 else 182,50,'ours',a,z=20)
    if i<4: d.l((190+i*192+166,250),(190+(i+1)*192-2,250))
d.l((1049,275),(1049,303),(465,303),(465,277)); d.t(757,297,'增长回路',17,a='middle')
lab(350,345,'业务域','用户端')
g=(('族谱管理','人物、关系、修改记录'),('世系展示','三种视图、称呼、高清图导出'),('邀请与认领','邀请、认领、动态、推荐'),('家史','影像、生平、字辈、墓地'),('节日与提醒','提醒、祠堂、拜年、祝福'),('私密账本','出生、结婚、白事'))
for i,q in enumerate(g): d.box(190+(i%3)*320,368+(i//3)*85,308,75,'ours',*q,z=20)
d.box(190,538,468,60,'ours','个人中心','资料、隐私、反馈、举报',z=19,sz=16); d.box(670,538,468,60,'ours','打赏','虚拟支付',z=19,sz=16)
for i,a in enumerate(('拍照识别','打印与订单','族谱合并','白事登记')): d.box(190+i*240,613,228,60,'later',a,z=19)
lab(720,100,'运营后台')
for i,a in enumerate(('图片审核','举报处理','反馈处理','数据看板','应季入口配置')): d.box(190+i*192,740,182,60,'later' if a=='应季入口配置' else 'ours',a,z=19)
lab(845,120,'公共能力')
for i,q in enumerate((('账号','手机号、openid'),('权限','管理员、直系'),('违规检测','文字、图片'),('文字识别','老谱、礼簿'),('消息','订阅消息 + 站内'),('操作记录','只记录、显示'))): d.box(190+i*160,865,150,80,'later' if q[0]=='文字识别' else 'ours',*q,z=19,sz=16)
d.save()
# ---------- 表关系 ----------
d=D('er',1200,650,'大家族谱表关系图','人物属于族谱，用户认领人物，也就加入了族谱；其他表分别挂在用户、人物、族谱上。')
def ent(x,y,w,h,name,cn,k='them',z=17): d.box(x,y,w,h,k,name,cn,z=z,sz=15)
for x,n,c in ((60,'cb_user','用户'),(470,'cb_book_person','族谱里的人'),(880,'cb_book','族谱')): ent(x,70,260,84,n,c,'ours',21)
d.l((320,112),(468,112)); d.t(394,100,'认领 1 : N',16,a='middle')
d.l((880,112),(732,112)); d.t(806,100,'1 : N',16,a='middle')
def grp(x,title,items):
    d.r(x,220,360,266,'zone'); d.t(x+18,250,title,17,INK,b=1)
    for i,(n,c) in enumerate(items): ent(x+14,264+i*72,332,62,n,c)
grp(40,'挂在用户上',(('cb_remind','提醒开关，一种提醒一行'),('cb_feedback','意见反馈、举报'),('cb_tip_order','打赏')))
grp(420,'挂在人物上',(('cb_ledger','账本，含礼簿照片；义捐也是一本'),('cb_ledger_entry','账本里的一笔'),('cb_offering','祠堂：上香、献花、开启')))
grp(800,'挂在族谱上',(('cb_book_log','修改记录、动态'),))
d.l((190,154),(190,218)); d.l((600,154),(600,218)); d.l((1010,154),(1010,218))
d.r(40,510,1120,120,'zone'); d.t(58,540,'运营',17,INK,b=1)
for i,(n,c) in enumerate((('cb_image_check','图片审核，等结果的、违规的才有'),('cb_city_stat','各地计数，一个县一行'))): ent(54+i*367,554,358,62,n,c)
d.box(54+2*367,554,358,62,'later','base_*、dict_*','后台框架自带',z=17,sz=15)
d.save()
# ---------- 序列图 ----------
P,F,W,S=120,330,640,1040   # 四列的中线：建谱的人、家人、前端、后端
LANE=((P,'建谱的人'),(F,'家人'),(W,'小程序前端'),(S,'cb-server'))
def seq(d,h):
    for x,_ in LANE: d.o.append(f'<line x1="{x}" y1="150" x2="{x}" y2="{h-24}" stroke="{LINE}" stroke-width="1.5" stroke-dasharray="4 6"/>')
    for x,n in LANE[:2]:
        d.o.append(f'<g fill="none" stroke="{INK}" stroke-width="2.5" stroke-linecap="round"><circle cx="{x}" cy="42" r="13"/><path d="M{x} 55V88M{x-20} 67H{x+20}M{x} 88L{x-17} 112M{x} 88L{x+17} 112"/></g>'); d.t(x,140,n,19,INK,'middle',1)
    d.box(W-110,60,220,76,'ours','小程序前端','页面、族谱树'); d.box(S-110,60,220,76,'ours','cb-server','后端')
    y=[165]
    def part(t,sub=''):
        d.r(40,y[0],1120,42,'zone'); d.t(58,y[0]+28,t,20,RED,b=1); d.t(74+tw(t,20),y[0]+28,sub,17); y[0]+=42
        if y[0]>260:
            for x,n in LANE: d.o.append(f'<rect x="{x-52}" y="{y[0]+8}" width="104" height="24" fill="{PAPER}"/>'); d.t(x,y[0]+26,n,16,SUB,'middle')
            y[0]+=32
        y[0]+=8
    def man(a,v,back=0):   # 人和前端之间；back 是前端显示给他看
        y[0]+=46; p=((W-2,y[0]),(a+2,y[0])) if back else ((a+2,y[0]),(W-2,y[0]))
        d.l(*p,da=back); d.t(485,y[0]-9,v,17,INK,'middle',m=300)
    def api(n,path): y[0]+=52; d.l((W+2,y[0]),(S-2,y[0])); d.t(840,y[0]-9,n,18,INK,'middle',1,m=380); d.t(840,y[0]+21,path,16,a='middle',m=380); y[0]+=22
    def ret(v): y[0]+=40; d.l((S-2,y[0]),(W+2,y[0]),da=1); d.t(840,y[0]-9,v,17,a='middle',m=380)
    def note(x,v): y[0]+=16; d.r(x-118,y[0],236,36,'them',6); d.t(x,y[0]+24,v,16,INK,'middle',m=224); y[0]+=36
    def end(): y[0]+=30
    part('1. 建谱')
    man(P,'点「添加我自己」，授权手机号'); api('3.2 注册','POST /api/user/register')
    api('3.1 取我的账号和族谱','GET /api/user/me'); ret('一本都没有')
    man(P,'打开填自己的页面，问能否定位',1); man(P,'允许')
    api('9.6 查所在地区','POST /api/region/locate，带经纬度'); note(S,'算出在哪个省、市、县'); ret('省、市、县')
    man(P,'籍贯先填好，不对就改',1); man(P,'填好自己，点「添加」')
    api('4.1 建谱','POST /api/book/create'); ret('族谱和我的编号、发卡片的签名')
    note(W,'树上只有自己，直接画'); man(P,'显示族谱树',1); end()
    part('2. 录入家人','每加一位走一遍')
    man(P,'点 ＋，填家人；手机号可以不填'); api('5.1 加人','POST /api/person/add'); ret('新人的编号')
    note(W,'直接加到树上，不再取'); man(P,'树上多了这位',1); end()
    part('3. 邀请和认领','家人点开卡片进来，只查名字，不查手机号')
    man(P,'点「邀请家人」'); y[0]+=46; d.l((P+2,y[0]),(F-2,y[0])); d.t(225,y[0]-9,'发卡片到家族群',17,INK,'middle',m=196)
    man(F,'点开卡片'); man(F,'请他填名字，还看不到树',1); man(F,'填自己的名字')
    api('6.3 核对名字','GET /api/book/check-name'); note(S,'名字在不在这本族谱里'); ret('在：是哪一位；有同名的，都列出来')
    ret('不在：没找到，到此为止')
    man(F,'显示「加入族谱」',1); man(F,'点「加入族谱」，授权手机号')
    api('3.2 注册','POST /api/user/register'); api('6.1 认领','POST /api/person/claim，带卡片签名和名字')
    note(S,'再核对一次，绑定账号'); note(S,'手机号存到这一位上'); ret('认领成功')
    api('3.1、4.2 同时取','GET /api/user/me、/api/book/tree'); ret('我的族谱、整棵树、能改谁')
    man(F,'进树，停在自己的卡片上',1); end()
    part('4. 一起维护')
    man(F,'补家人，改直系的资料'); api('5.1 加人、5.3 改人物资料','POST /api/person/add、/api/person/update'); note(S,'查他能不能改这一位'); ret('成功')
    note(W,'直接改本地的树，不再取'); man(F,'马上看到改好的',1)
    man(P,'切回小程序，或在树上点了东西'); api('4.2 取一本族谱','GET /api/book/tree'); ret('整棵树，有家人新补的')
    man(P,'显示最新的树',1); man(P,'点「动态」'); api('4.4 取动态','GET /api/book/logs'); ret('谁加了人、谁改了什么')
    man(P,'显示动态',1); end()
    part('另一种进来的方式','没点卡片，自己搜到小程序的，才按手机号找')
    man(F,'点「添加我自己」，授权手机号'); api('3.2 注册','POST /api/user/register')
    api('3.1 取我的账号和族谱','GET /api/user/me'); note(S,'按手机号找录过他没有'); ret('录过：是哪本、哪一位')
    man(F,'「张氏族谱里的张建军，是你吗？」',1); man(F,'点「是我」')
    api('6.1 认领','POST /api/person/claim'); note(S,'核对手机号，绑定账号'); ret('认领成功')
    api('3.1、4.2 同时取','GET /api/user/me、/api/book/tree'); ret('我的族谱、整棵树')
    man(F,'进族谱',1); end()
    part('以后每次打开','启动页显示的那 3.5 秒里，把树取好、画好')
    man(P,'打开小程序'); man(P,'显示启动页',1)
    api('3.1 取我的账号和族谱','GET /api/user/me'); ret('有族谱，上次看的是哪本')
    api('4.2 取一本族谱','GET /api/book/tree'); ret('族谱信息、整棵树'); note(W,'先把树画好')
    man(P,'启动页收起，直接看到树',1); end()
    return y[0]
h=seq(D('sequence',1200,0,'',''),0)+10; bad[:]=[b for b in bad if b[0]!='sequence']
d=D('sequence',1200,h,'大家族谱核心业务序列图','建谱的人、家人、小程序前端、cb-server 四方，从建谱、录入、邀请认领到一起维护，每一步调哪个接口。')
seq(d,h); d.save()
print('放不下的字：',bad)
