import{readdirSync,readFileSync,writeFileSync,mkdirSync}from "node:fs";
import{join,isAbsolute}from "node:path";
const L1=Math.log1p,Lg=Math.log,Mx=Math.max,Mn=Math.min,Ms=Math.sqrt,Me=Math.exp,Ma=Math.abs,Mt=Math.trunc,Mp=Math.pow,Mi=Math.imul,Mf=Math.floor;
const TP=16;
const BL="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";
const bn=Buffer.from(BL,"base64");
const OF=[],SC=[],BA=[];
for(let i=0;i<83;i++){OF.push(bn.readInt32LE(i*4)/16777216);SC.push(bn.readInt32LE(332+i*4)/1073741824);}
for(let i=0;i<6;i++)BA.push(bn.readInt32LE(664+i*4)/16777216);
const LS=bn.readInt32LE(688)/1073741824;
const MN=(a)=>a.reduce((s,x)=>s+x,0)/a.length;
const PF=(a)=>{let c=0,t=0;for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++){t++;if(a[j]>a[i])c++;}return t?c/t:0;};
function MD(a){
const s=Float64Array.from(a).sort(),n=s.length;
return n===0?0:n%2?s[(n-1)/2]:(s[n/2-1]+s[n/2])/2;
}
function TS(y){
const m=y.length,sl=new Float64Array(m*(m-1)/2);
let c=0;
for(let i=0;i<m;i++)for(let j=i+1;j<m;j++)sl[c++]=(y[j]-y[i])/(j-i);
if(!c)return 0;
sl.sort();
return c%2?sl[(c-1)/2]:(sl[c/2-1]+sl[c/2])/2;
}
function OL(y){
const n=y.length;if(n<2)return 0;
const xm=(n-1)/2,ym=MN(y);let num=0,den=0;
for(let i=0;i<n;i++){num+=(i-xm)*(y[i]-ym);den+=(i-xm)*(i-xm);}
return den>0?num/den:0;
}
const PJ=(vis,lvl,s,cap)=>{
if(Ma(s)<1e-9)return vis+30*lvl;
const e=Me(s),ec=Mp(e,cap);
return vis+lvl*(e*(ec-1)/(e-1)+(30-cap)*ec);
};
const BS=(f,lo,hi,it)=>{for(let i=0;i<it;i++){const m=(lo+hi)/2;if(f(m)<100000)lo=m;else hi=m;}return(lo+hi)/2;};
const RS=(vis,lvl,cap)=>BS((m)=>PJ(vis,lvl,m,cap),-0.5,1,28);
const RD=(vis,lvl,s)=>PJ(vis,lvl,s,30)<100000?31:PJ(vis,lvl,s,0)>=100000?0:BS((m)=>PJ(vis,lvl,s,m),0,30,24);
const CS=(s)=>Mx(-0.35,Mn(0.5,s));
const lp=(vis,lvl,s,cap)=>Lg(PJ(vis,lvl,s,cap)/100000);
function GF(g,ds){
const d=g.daily_visits,n=d.length;
const lg=d.map(L1);
const vis=g.visits,fav=g.favorites,sess=g.avg_session_min,age=g.days_since_release;
const fs=vis>0?fav/vis:0;
const lvl=MN(d.slice(-3)),l7=MN(d.slice(-7)),l5=MN(d.slice(-5));
const t0=TS(lg),t7=TS(lg.slice(-7)),t5=TS(lg.slice(-5)),tf7=TS(lg.slice(0,7));
const o7=OL(lg.slice(-7)),o5=OL(lg.slice(-5));
let fz=d.findIndex((x)=>x>0);if(fz<0)fz=n;
const nz=d.filter((x)=>x>0).length;
const sg=lg.slice(fz),gD=d.slice(fz);
const tnz=sg.length>=2?TS(sg):0;
const onz=sg.length>=2?OL(sg):0;
const g7=sg.slice(-7),g5=sg.slice(-5);
const t7s=g7.length>=2?TS(g7):0;
const t5s=g5.length>=2?TS(g5):0;
const o7s=g7.length>=2?OL(g7):0;
const sr=CS(t7s-ds);
const sf=nz<14?CS(tnz-ds):CS(t0-ds);
const ne=Mx(100000-vis,1),rq=ne/30;
const mx=Mx(...d);
const m3=MN(d.slice(-6,-3));
const pe=fs*10+sess/10;
const s30=RS(vis,lvl,30),s14r=RS(vis,lvl,14);
const mr=sr-s30,mf=sf-s30,m14=sr-s14r;
const Dr=RD(vis,lvl,sr),Df=RD(vis,lvl,sf);
const slv=nz?MN(gD):0;
const ce=Mt(Mn(30,Mx(2,2*nz)));
const am=d.indexOf(mx);
const spf=nz>=3?PF(sg):0.5;
const pf7=PF(lg.slice(-7));
const wsl=[];
for(let k=0;k<n-4;k++)wsl.push((-2*lg[k]-lg[k+1]+lg[k+3]+2*lg[k+4])/10);
let re=0.5;
if(nz>=3){
const xm=(sg.length-1)/2,ym=MN(sg);
re=Ms(MN(sg.map((v,i)=>(v-(ym+onz*(i-xm)))**2)));
}
let rl=0;
if(nz>=2){
let sy=0,siy=0,si=0,sii=0;
const m=sg.length;
for(let L=1;L<=m;L++){
const i=m-L,y=sg[i];
sy+=y;siy+=i*y;si+=i;sii+=i*i;
if(L>=2&&(L*siy-si*sy)/(L*sii-si*si)>0.04)rl=L;
}
}
let su=t7s;
if(nz>=6)su=Mn(OL(sg.slice(0,Mx(3,Mf(sg.length/2)))),OL(sg.slice(-7)));
const sa=CS(su-ds);
const la=Mn(lvl,l7*1.25+1);
const y14=age<14?1:0;
const dm=MN(d);
return[
L1(vis),
L1(lvl),
L1(l7),
L1(d[n-1]),
L1(d.reduce((s,x)=>s+x,0)),
t0,
t7,
t5,
tf7,
o7,
o5,
tnz,
onz,
t7-tf7,
t5-tf7,
sf,
CS(t5s-ds),
t5s,
o7s,
n-1-am,
lg[n-1]-lg[am],
nz>=1?lg[n-1]-lg[fz]:0,
nz>=3?(lg[n-1]-lg[n-3])/2:0,
spf,
nz>=3?Mn(t7s,tnz):t7s,
t7s*spf,
re,
onz*Ms(Mx(nz,1))/(re+0.05),
Lg((vis+30*l7)/100000),
Lg((vis+30*lvl)/100000),
lp(vis,lvl,sr,ce),
lp(vis,lvl,sf,ce),
sr>0.01?Lg(Mx(1,Lg(Mx(ne,1)/Mx(lvl,1)+1)/sr)):4,
L1(slv),
slv>0?d[n-1]/slv:0,
Df,
pe*3-Dr,
Dr-0.1*age,
lp(vis,slv,CS(tnz-ds),14),
Lg((vis+30*slv)/100000),
rl,
rl*t7s,
su,
sa,
lp(vis,lvl,sa,14),
L1(la),
lp(vis,la,sr,14),
RD(vis,la,sa),
n>=7?L1(lvl)-L1(MN(d.slice(-7,-3))):0,
Lg((vis+30*la)/100000),
L1(lvl)-L1(m3),
L1(lvl)-L1(MN(d.slice(0,3))),
L1(l7)-L1(MN(d.slice(0,7))),
fs,
L1(fav),
sess,
L1(age),
Lg((lvl+1)/(rq+1)),
Lg((l7+1)/(rq+1)),
lp(vis,lvl,sf,7),
lp(vis,lvl,sf,14),
lp(vis,lvl,sf,30),
s30,
mr,
mf,
mr*(0.5+pe),
m14*(0.5+pe),
L1(mx)-L1(MD(d)),
mx>0?d[n-1]/mx:0,
Ms(MN(d.map((x)=>(x-dm)**2)))/(dm+1),
pf7,
Mn(...wsl),
Mx(...wsl),
t7*fs*10,
t7*sess/10,
fs*sess,
pe,
Lg(25000/Mx(vis,1)),
L1(lvl)-L1(age),
nz>=2?(lg[n-1]-lg[fz])/Mx(n-1-fz,1):0,
y14*pe,
y14*lp(vis,lvl,CS(tnz-ds),14),
ds,
];
}
function D(games){
let es=games.filter((g)=>g.days_since_release>=60&&g.visits>=25000);
if(es.length<10)es=games.filter((g)=>g.days_since_release>=60);
if(!es.length)return {ds:0,dlr:0,dfu:0.5};
const slp=[],lgr=[];
for(const g of es){
const d=g.daily_visits;
slp.push(TS(d.map(L1)));
lgr.push(L1(MN(d.slice(-7)))-L1(MN(d.slice(0,7))));
}
return {
ds:MD(slp),
dlr:MD(lgr),
dfu:slp.filter((s)=>s>0).length/slp.length,
};
}
function K(dt){
const ct=[[-.058,.29,-.0071],[.007,.527,.0018],[.191,.908,.0256],[-.153,.132,-.0237]];
const x=[dt.dlr,dt.dfu,dt.ds],sd=[.03,.07,.008],po=[];
let m=-1e9,tt2=0;
for(let i=0;i<4;i++){
let v=0;
for(let j=0;j<3;j++)v+=((x[j]-ct[i][j])/sd[j])**2;
po.push(-.5*v);
if(po[i]>m)m=po[i];
}
for(let i=0;i<4;i++){po[i]=Me(po[i]-m);tt2+=po[i];}
for(let i=0;i<4;i++)po[i]/=tt2;
return po;
}
function P(){
let ps=692,acc=0,nb=0;
const rd=(k)=>{while(nb<k){acc=acc*256+bn[ps++];nb+=8;}nb-=k;const v=Mf(acc/2**nb)%(2**k);acc%=2**nb;return v;};
const pa=()=>{if(rd(1))return{v:(rd(8)-128)*LS};const f=rd(7),t=OF[f]+(rd(8)-128)*SC[f],l=pa(),r=pa();return {f,t,l,r};};
return BA.map(()=>{const tr=[];for(let j=0;j<TP;j++)tr.push(pa());return tr;});
}
const FL=P();
function Q(x){
let s=0;
for(let i=0;i<FL.length;i++){
let F=BA[i];
for(const t of FL[i]){let nd=t;while("f" in nd)nd=x[nd.f]<nd.t?nd.l:nd.r;F+=nd.v;}
s+=1/(1+Me(-F));
}
const p=Mn(Mx(s/FL.length,1e-6),1-1e-6);
return 1/(1+Me(-2.4*(1.494245*Lg(p/(1-p))-0.0960763)));
}
const W=[],CU=[0];
for(let i=0;i<10;i++)CU.push(CU[i]+(W[i]=1/Math.log2(i+2)));
const CT=[
[[2,3,4],[.5,1/3,1/6]],
[[4,5,6,7,8],[.25,.25,.125,.25,.125]],
[[11,12,13,14,15,16,17,18],[1/11,1/11,1/11,2/11,2/11,2/11,1/11,1/11]],
[[0],[1]],
];
function C(pr,po){
if(po[3]>=0.5)return 0;
const n=pr.length;
if(n===0)return 0;
let ra=12345;
const rng=()=>{
ra=(ra+0x6d2b79f5)>>>0;
let t=ra;
t=Mi(t ^(t>>>15),t|1);
t ^=t+Mi(t ^(t>>>7),t|61);
return((t ^(t>>>14))>>>0)/4294967296;
};
const NS=12000;
const ev=new Float64Array(11);
const bt=new Float64Array(n+1);
for(let i=0;i<n;i++)bt[i+1]+=pr[i];
for(let i=1;i<=n;i++){const j=i+(i&-i);if(j<=n)bt[j]+=bt[i];}
let mk=1;while((mk<<1)<=n)mk<<=1;
const draw=(ps)=>{
const u=rng();let acc=0;
for(let i=0;i<ps.length;i++){acc+=ps[i];if(u<acc)return i;}
return ps.length-1;
};
const tt=pr.reduce((a,b)=>a+b,0);
const pk=[];
const it=new Uint8Array(10);
for(let s=0;s<NS;s++){
const kind=draw(po);
if(kind===3){ev[0]+=5;continue;}
const[cs,cp]=CT[kind];
const c=Mn(cs[draw(cp)],n);
let rm=tt;
pk.length=0;it.fill(0);
for(let t=0;t<c;t++){
let u=rng()*rm,idx=0;
for(let d=mk;d>0;d>>=1){const nx=idx+d;if(nx<=n&&bt[nx]<=u){u-=bt[nx];idx=nx;}}
const i=Mn(idx,n-1);
pk.push(i);
if(i<10)it[i]=1;
for(let x=i+1;x<=n;x+=x&-x)bt[x]-=pr[i];
rm-=pr[i];
}
let dcg=0;
const den=Mn(c,10);
for(let k=1;k<=10;k++){
if(k<=n&&it[k-1])dcg+=W[k-1];
const q=dcg/CU[Mx(k,den)];
ev[k]+=2*((q>=.2)+(q>=.4)+(q>=.6));
}
for(const i of pk)for(let x=i+1;x<=n;x+=x&-x)bt[x]+=pr[i];
}
for(let k=0;k<=10;k++)ev[k]/=NS;
const mx=Mx(...ev);
if(po[0]>=0.5){
let k=0;
while(k<10&&ev[k]<mx-0.4)k++;
const k2=Mx(k,2);return k2<=10&&ev[k2]>=mx-.4?k2:k;
}
let k=10;
while(k>0&&ev[k]<mx-0.1)k--;
return k;
}
function S(sp){
const games=Array.isArray(sp?.games)?sp.games:[];
const sn=new Set();
const uq=games.filter((g)=>g&&typeof g.id==="string"&&!sn.has(g.id)&&sn.add(g.id));
const dt=D(uq);
const po=K(dt);
const el=uq.filter((g)=>typeof g.visits==="number"&&g.visits<25000&&Array.isArray(g.daily_visits)&&g.daily_visits.length>=1);
const sc=el.map((g)=>{
return {id:g.id,p:Q(GF(g,dt.ds))};
});
sc.sort((a,b)=>(b.p-a.p)||(a.id<b.id?-1:1));
const k=C(sc.map((s)=>s.p),po);
return sc.slice(0,k).map((s)=>s.id);
}
const pd=(a,b,fb)=>a&&isAbsolute(a)?a:b&&isAbsolute(b)?b:fb;
const iD=pd(process.env.MAKEFUN_INPUT_DIR,process.env.INPUT_DIR,"/input");
const oD=pd(process.env.MAKEFUN_OUTPUT_DIR,process.env.OUTPUT_DIR,"/output");
if(process.argv[1]&&process.argv[1].endsWith("main.ts")){
try{mkdirSync(oD,{recursive:true});}catch{}
let fl=[];
try{fl=readdirSync(iD).filter((f)=>f.endsWith(".in"));}catch{}
for(const f of fl){
const out=join(oD,f.replace(/\.in$/,".out"));
try{
const sp=JSON.parse(readFileSync(join(iD,f),"utf8").replace(/^﻿/,""));
writeFileSync(out,JSON.stringify({ranked:S(sp)}));
}catch{
try{writeFileSync(out,JSON.stringify({ranked:[]}));}catch{}
}
}
}
