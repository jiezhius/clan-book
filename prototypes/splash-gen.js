// 进入页（splash.jpg）和背景（bg-xxx.jpg，四套）的山和云，都是这个脚本算出来的。demo 运行时用不到
// 先算一张立体地形和一张云海，再打光、投影、加雾，逐像素画。每张约半分钟，出来的是 1290×2796 的 PPM，再用 splash-tone.py 存成 JPG
//   进入页：node splash-gen.js splash.ppm
//   背景：  node splash-gen.js bg-dawn.ppm dawn        名字见下面的 TH
//   先看小样（几秒）：node splash-gen.js x.ppm '{...一套参数, w:430, n:2048}'，参数写成 JSON；n 只能用 2048 或 4096
// 参数：hor 地平线在画面多高，cy 镜头高度，cl 云海高度，seed 换一片山，sun 太阳方向；
//   颜色都是 0~1 的红绿蓝：s0 天顶、sm 半空、s1 天边、sw 薄云、hz 远处的雾、sc 阳光、ac 背光处、gr 草木、ga 草木多少、c0 云的暗处、c1 云的受光、mc 山脚的雾、gl 天边的光 [左右位置, 多亮, 多大, 颜色]
// 要什么色调就改这里的光和物体的颜色，别在出图后整张罩一层色：罩了色山、天、云就混成一片，发灰发死
const TH={ // 晨光不改颜色，和进入页是同一片山、同一束光，只是地平线抬高一点
  dawn:{hor:0.40,cy:1.55},
  qing:{hor:0.40,cy:1.6,cl:0.36,seed:7,ga:0.85,gr:[0.165,0.255,0.115],sc:[1.85,1.66,1.15],ac:[0.42,0.50,0.46],s0:[0.75,0.86,0.89],s1:[0.98,0.96,0.88],hz:[0.88,0.93,0.90]},
  yun:{hor:0.40,cy:1.5,cl:0.52,seed:41,s0:[0.70,0.82,0.91],s1:[0.98,0.96,0.91],hz:[0.93,0.945,0.94],c0:[0.77,0.82,0.87],c1:[0.25,0.19,0.11],sc:[1.8,1.55,1.2],ac:[0.38,0.45,0.52],mc:[0.96,0.96,0.95]},
  xia:{hor:0.40,cy:1.5,cl:0.44,seed:52,sun:[-0.75,0.30,0.12],s0:[0.76,0.83,0.89],sm:[0.97,0.92,0.83],s1:[1.0,0.86,0.60],sw:[1.0,0.93,0.80],hz:[0.98,0.87,0.69],c0:[0.77,0.77,0.80],c1:[0.33,0.24,0.08],sc:[2.1,1.5,0.86],ac:[0.40,0.42,0.48],mc:[0.97,0.92,0.83],gl:[0.3,0.7,0.42,[1.0,0.94,0.75]]},
};
const fs=require('fs'),t0=Date.now(),OUT=process.argv[2]||'splash.ppm',O=TH[process.argv[3]]||JSON.parse(process.argv[3]||'{}'),W=O.w??1290,H=Math.round(W*2796/1290);
const SEED=O.seed??63,N=O.n??4096,SC=N/2048,S=9,px=S/N,TB={};
const rnd=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const tab=s=>TB[s]||(TB[s]=Float32Array.from({length:65536},rnd(s*7919+13)));
let DU=0,DV=0;
function noise(u,v,s){const T=tab(s),iu=Math.floor(u),iv=Math.floor(v),fu=u-iu,fv=v-iv,r=(iv&255)<<8,q=((iv+1)&255)<<8,i=iu&255,j=(iu+1)&255,a=T[r|i],b=T[r|j],c=T[q|i],d=T[q|j],su=fu*fu*fu*(fu*(fu*6-15)+10),sv=fv*fv*fv*(fv*(fv*6-15)+10),k1=b-a,k2=c-a,k4=a-b-c+d;
  DU=30*fu*fu*(fu*(fu-2)+1)*(k1+k4*sv);DV=30*fv*fv*(fv*(fv-2)+1)*(k2+k4*su);return a+k1*su+k2*sv+k4*su*sv}
function fbm(u,v,o,s,g=.5){let r=0,a=1,t=0;for(let i=0;i<o;i++){r+=a*noise(u,v,s+i);t+=a;a*=g;const w=1.6*u+1.2*v+3.1;v=-1.2*u+1.6*v+7.7;u=w}return r/t}
const cl01=x=>x<0?0:x>1?1:x,F=()=>new Float32Array(N*N);
// 坡越陡、细节越少：山脊尖，沟壑顺坡往下，像被水冲出来的
function terrain(x,y){const q0=O.fr??.75;let u=x*q0+11.3,v=y*q0+4.2,a=0,b=1,dx=0,dy=0;const wu=noise(u*.9,v*.9,900+SEED)-.5,wv=noise(u*.9+5,v*.9+9,901+SEED)-.5;u+=.7*wu;v+=.7*wv;
  for(let i=0;i<12;i++){const n=noise(u,v,100+SEED*20+i);dx+=DU;dy+=DV;a+=b*(i<4?1-Math.abs(2*n-1):n)/(1+.55*(dx*dx+dy*dy));b*=.5;const w=1.6*u+1.2*v;v=-1.2*u+1.6*v;u=w}return a}
const h=F();let lo=9,hi=-9;for(let j=0;j<N;j++)for(let i=0;i<N;i++){const v=h[j*N+i]=terrain(i*px,j*px);if(v<lo)lo=v;if(v>hi)hi=v}
const PK=O.pk??1.7,HT=O.ht??1.7,NEAR=O.near??.35,NZ0=O.nz??2.6,ss=(a,b,x)=>{x=cl01((x-a)/(b-a));return x*x*(3-2*x)};for(let k=0;k<h.length;k++)h[k]=cl01((h[k]-lo)/(hi-lo))**PK*HT*(NEAR+(1-NEAR)*ss(.5,NZ0,(k/N|0)*px)); // 镜头跟前压低，不挡视线
const grad=a=>{const gx=F(),gy=F();for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=j*N+i;gx[k]=(a[j*N+Math.min(i+1,N-1)]-a[j*N+Math.max(i-1,0)])/(2*px);gy[k]=(a[Math.min(j+1,N-1)*N+i]-a[Math.max(j-1,0)*N+i])/(2*px)}return[gx,gy]};
function blur1(a,r){const b=F();for(let j=0;j<N;j++){let s=0;for(let i=-r;i<=r;i++)s+=a[j*N+Math.min(Math.max(i,0),N-1)];for(let i=0;i<N;i++){b[i*N+j]=s/(2*r+1);s+=a[j*N+Math.min(i+r+1,N-1)]-a[j*N+Math.max(i-r,0)]}}return b}
const blur=(a,r)=>blur1(blur1(a,r),r);
const L=O.sun||[-.62,.42,-.38];{const m=Math.hypot(...L);for(let i=0;i<3;i++)L[i]/=m}
const [gx,gy]=grad(h),hb=blur(h,22*SC),R=F(),G=F(),B=F(),SUN=O.sc||[1.55,1.44,1.24],AMB=O.ac||[.385,.434,.471],GR=O.gr||[.165,.195,.165],GA=O.ga??0;
for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=j*N+i;let sh=1;for(let q=1;q<60&&sh>0;q++){const d=q*1.6*SC,o=Math.min(Math.max(j+Math.round(L[2]*d),0),N-1)*N+Math.min(Math.max(i+Math.round(L[0]*d),0),N-1),e=1-(h[o]-h[k]-L[1]*d*px)/(.012+.0011*q);if(e<sh)sh=e<0?0:e}
  const g=Math.hypot(1,gx[k],gy[k]),nl=cl01((-gx[k]*L[0]+L[1]-gy[k]*L[2])/g),st=Math.hypot(gx[k],gy[k]),ao=Math.min(1.25,Math.max(.35,1+(h[k]-hb[k])*2.6)),t=fbm(i*px*26,j*px*26,5,300),vg=cl01((1.9-st)*.9+(t-.5)*2.6+GA)*.92,rk=(t-.5)*.3;
  const w=fbm(i*px*70,j*px*70,3,340)-.5,c=[(.40+rk)*(1-vg)+(GR[0]+.16*w)*vg,(.395+rk)*(1-vg)+(GR[1]+.18*w)*vg,(.375+rk)*(1-vg)+(GR[2]+.14*w)*vg];[R,G,B].forEach((A,q)=>A[k]=c[q]*(nl*sh*SUN[q]+ao*AMB[q]))}
// 云海：另一张起伏的面，山从里面冒出来
const CL=O.cl??.42,cl=F();for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=i*px,y=j*px;cl[j*N+i]=CL+.5*(fbm(x*.55+2,y*.55+6,3,560)-.5)+.20*((1-Math.abs(2*fbm(x*1.35+3,y*1.35+8,5,500,.42)-1))-.75)}
const [ax,ay]=grad(blur(cl,9*SC)),CB=F();for(let k=0;k<CB.length;k++)CB[k]=cl01((-ax[k]*L[0]+L[1]-ay[k]*L[2])/Math.hypot(1,ax[k],ay[k]));
function sm(a,X,Z){let fx=X/px,fz=Z/px;fx=fx<0?0:fx>N-1.001?N-1.001:fx;fz=fz<0?0:fz>N-1.001?N-1.001:fz;const i=fx|0,j=fz|0,k=j*N+i;fx-=i;fz-=j;return(a[k]*(1-fx)+a[k+1]*fx)*(1-fz)+(a[k+N]*(1-fx)+a[k+N+1]*fx)*fz}
const CX=S*(O.cx??.5),CY=O.cy??1.35,CZ=O.cz??.15,FOV=O.fov??.44,hor=O.hor??.57,foc=W/2/FOV,NZ=O.zn??6000,Z=Float32Array.from({length:NZ},(_,i)=>.35*Math.pow((S-.4)/.35,i/(NZ-1)));
const S0=O.s0||[.800,.835,.845],S1=O.s1||[.965,.935,.875],SW=O.sw||[.985,.970,.945],C0=O.c0||[.735,.748,.752],C1=O.c1||[.235,.21,.165],SM=O.sm,MS=O.mc||[.93,.925,.905],GL=O.gl,HZ=O.hz||[.930,.918,.885],K=O.k??.24,img=Buffer.alloc(W*H*3),jit=rnd(5),mix=(a,b,t)=>a*(1-t)+b*t;
const march=(f,c,D)=>{const s=((c+.5)/W*2-1)*FOV;let y=H;for(let q=0;q<NZ&&y>0;q++){const X=CX+s*Z[q],zz=CZ+Z[q];if(X<px||X>S-2*px||zz>S-2*px)continue;const p=hor*H-(sm(f,X,zz)-CY)/Z[q]*foc;while(y>0&&y-.5>=p){y--;D[y]=Z[q]}}while(y>0)D[--y]=99};
const td=new Float32Array(H),cd=new Float32Array(H);
for(let c=0;c<W;c++){march(h,c,td);march(cl,c,cd);const s=((c+.5)/W*2-1)*FOV;
  for(let r=0;r<H;r++){const yy=(r+.5)/H,k=cl01(yy/hor)**1.3;let p=[0,1,2].map(q=>SM?(k<.5?mix(S0[q],SM[q],k*2):mix(SM[q],S1[q],k*2-1)):mix(S0[q],S1[q],k));const gw=GL?GL[1]*Math.exp(-(((c/W-GL[0])/GL[2])**2+((yy-hor)*H/W/(GL[2]*.8))**2)):0;
    if(yy<hor){const q=1/(Math.max(hor-yy,.02)*2),u=c/W*2.2,v=yy*H/W*2.2;const a=.55*cl01((fbm(u*q**.4+1.3,v*1.9*q**.6+4,6,700)-.45)*3)*cl01((hor-yy-.10)*4);p=[mix(p[0],SW[0],a),mix(p[1],SW[1],a),mix(p[2],SW[2],a)]}if(GL)p=p.map((v,q)=>mix(v,GL[3][q],gw));
    const d=td[r],e=cd[r];
    if(d<90){const X=CX+s*d,zz=CZ+d,f=Math.exp(-Math.pow(d*K,1.35)),low=CY-(r+.5-hor*H)/foc*d-sm(cl,X,zz),mn=fbm(X*3.2+4,zz*3.2+low*6,4,640),m=cl01(Math.exp(-Math.max(low,0)*(O.ms??6))*(.35+1.1*mn));p=[R,G,B].map((A,q)=>mix(mix(HZ[q],Math.pow(sm(A,X,zz),O.g??1.25)*[.93,.97,.95][q],f),MS[q],m))}
    if(e<90){const wx=CX+s*e,wz=CZ+e,wn=fbm(wx*5+1,wz*5+3,5,620),a=1-Math.exp(-Math.max(Math.min(d,99)-e,0)*(1.6+7*wn*wn*2)),f=Math.exp(-Math.pow(e*K*.83,1.35)),n=sm(CB,CX+s*e,CZ+e);p=p.map((v,q)=>mix(v,mix(HZ[q],C0[q]*(.93+.14*wn)+n*C1[q],f),a))}
    for(let q=0;q<3;q++)img[(r*W+c)*3+q]=Math.max(0,Math.min(255,p[q]*255+jit()*.9))}}
fs.writeFileSync(OUT,Buffer.concat([Buffer.from(`P6 ${W} ${H} 255\n`),img]));console.log((Date.now()-t0)/1000,'s');
