import{readdirSync,readFileSync,writeFileSync,mkdirSync}from "node:fs";
import{join,isAbsolute}from "node:path";
const L1=Math.log1p,Lg=Math.log,Mx=Math.max,Mn=Math.min,Ms=Math.sqrt,Me=Math.exp,Mt=Math.trunc,Mi=Math.imul,Mf=Math.floor;
const BL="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";
const OF=[7.33978,6.95215,4.8087,6.45334,6.81204,0.0255852,0.208771,0.0570651,0.0564061,1.15991,0.736215,-0.00322859,-0.011546,1.20597,0.0887496,0.010015,0.00131284,-0.0591081,0.0132511,6,-0.356925,0.195831,0.0752795,0.758242,0,0.0725196,0.186678,0.303137,-2.74136,-1.61195,-1.55759,0.558697,5.27148,5.31417,1.25433,31,-23.0669,27.2,-1.5242,-2.99765,6,-0.0229491,-1.05724,5.35884,-2.4766,31,2.37635,-2.36782,-0.0121319,0.20603,0.534819,0.0523293,4.4341,18.55,2.70805,-1.92522,-3.72717,-2.60638,-1.52784,-0.854346,0.112336,-0.0881026,-0.662306,-1.11868,6.34903,0.703456,0.176868,0.738095,-0.0675891,0.305992,0.813809,0.735214,1.86618,2.01481,2.05878,0.0272765,2.01313,-1.6689,0.00759419];
const SC=[1e-12,1e-12,0.00271613,0.00701913,0.00111499,1e-12,1e-12,0.000422601,1e-12,1e-12,0.00569178,0.000112157,1.43005e-05,1e-12,1e-12,9.70482e-06,3.45093e-06,1.83828e-06,0.000169764,1e-12,0.000741294,0.00290308,0.00146701,0.000879121,1e-12,0.000743142,0.000378844,0.00586348,0.00363617,0.00365132,0.00109251,0.00279803,0.00107316,0.007614,1e-12,1e-12,0.0133309,0.0192,0.00917198,0.00147882,1e-12,1e-12,0.000767821,1e-12,1e-12,1e-12,0.0200968,1e-12,0.00083072,0.000717182,0.00504296,0.000196696,0.0115069,0.0132,0.0128755,0.00496095,0.0010879,1e-12,0.00908317,0.0130266,0.000136645,0.000971166,0.00036651,1e-12,1e-12,0.000526198,3.19403e-05,0.000571429,0.000540713,0.00157584,0.0056752,0.00495366,0.00726961,1e-12,0.00149929,1e-12,0.00731432,1e-12,0.000150578];
const BA=[-2.03992,-2.13516,-2.34128,-2.30772,-2.08258];
const LS=0.00851399;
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
if(Math.abs(s)<1e-9)return vis+30*lvl;
const e=Me(s),ec=Math.pow(e,cap);
return vis+lvl*(e*(ec-1)/(e-1)+(30-cap)*ec);
};
const BS=(f,lo,hi,it)=>{for(let i=0;i<it;i++){const m=(lo+hi)/2;if(f(m)<1e5)lo=m;else hi=m;}return(lo+hi)/2;};
const RS=(vis,lvl,cap)=>BS((m)=>PJ(vis,lvl,m,cap),-.5,1,28);
const RD=(vis,lvl,s)=>PJ(vis,lvl,s,30)<1e5?31:PJ(vis,lvl,s,0)>=1e5?0:BS((m)=>PJ(vis,lvl,s,m),0,30,24);
const CS=(s)=>Mx(-.35,Mn(.5,s));
const lp=(vis,lvl,s,cap)=>Lg(PJ(vis,lvl,s,cap)/1e5);
function GF(g,ds){
const d=g.daily_visits,n=d.length;
const lg=d.map(L1);
const{visits:vis,favorites:fav,avg_session_min:sess,days_since_release:age}=g;
const fs=vis>0?fav/vis:0;
const lvl=MN(d.slice(-3)),l7=MN(d.slice(-7)),l5=MN(d.slice(-5));
const w7=lg.slice(-7),f7=lg.slice(0,7),ln=lg[n-1];
const t0=TS(lg),t7=TS(w7),t5=TS(lg.slice(-5)),tf7=TS(f7);
const o7=OL(w7),o5=OL(lg.slice(-5));
let fz=d.findIndex((x)=>x>0);if(fz<0)fz=n;
const nz=d.filter((x)=>x>0).length;
const sg=lg.slice(fz),gD=d.slice(fz);
const S2=(a,f)=>a.length>=2?f(a):0;
const tnz=S2(sg,TS),onz=S2(sg,OL);
const g7=sg.slice(-7),g5=sg.slice(-5);
const t7s=S2(g7,TS),t5s=S2(g5,TS),o7s=S2(g7,OL);
const LP=(s,c)=>lp(vis,lvl,s,c);
const sr=CS(t7s-ds);
const sf=nz<14?CS(tnz-ds):CS(t0-ds);
const ne=Mx(1e5-vis,1),rq=ne/30;
const mx=Mx(...d);
const m3=MN(d.slice(-6,-3));
const pe=fs*10+sess/10;
const s30=RS(vis,lvl,30),s14r=RS(vis,lvl,14);
const mr=sr-s30,mf=sf-s30,m14=sr-s14r;
const Dr=RD(vis,lvl,sr),Df=RD(vis,lvl,sf);
const slv=nz?MN(gD):0;
const ce=Mt(Mn(30,Mx(2,2*nz)));
const am=d.indexOf(mx);
const spf=nz>=3?PF(sg):.5;
const pf7=PF(w7);
let mnw=1e9,mxw=-1e9;
for(let k=0;k<n-4;k++){const w=(-2*lg[k]-lg[k+1]+lg[k+3]+2*lg[k+4])/10;if(w<mnw)mnw=w;if(w>mxw)mxw=w;}
let re=.5;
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
if(L>=2&&(L*siy-si*sy)/(L*sii-si*si)>.04)rl=L;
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
ln-lg[am],
nz>=1?ln-lg[fz]:0,
nz>=3?(ln-lg[n-3])/2:0,
spf,
nz>=3?Mn(t7s,tnz):t7s,
t7s*spf,
re,
onz*Ms(Mx(nz,1))/(re+.05),
Lg((vis+30*l7)/1e5),
Lg((vis+30*lvl)/1e5),
LP(sr,ce),
LP(sf,ce),
sr>.01?Lg(Mx(1,Lg(Mx(ne,1)/Mx(lvl,1)+1)/sr)):4,
L1(slv),
slv>0?d[n-1]/slv:0,
Df,
pe*3-Dr,
Dr-.1*age,
lp(vis,slv,CS(tnz-ds),14),
Lg((vis+30*slv)/1e5),
rl,
sa,
LP(sa,14),
L1(la),
lp(vis,la,sr,14),
RD(vis,la,sa),
n>=7?L1(lvl)-L1(MN(d.slice(-7,-3))):0,
Lg((vis+30*la)/1e5),
L1(lvl)-L1(m3),
L1(lvl)-L1(MN(d.slice(0,3))),
L1(l7)-L1(MN(d.slice(0,7))),
fs,
L1(fav),
sess,
L1(age),
Lg((lvl+1)/(rq+1)),
Lg((l7+1)/(rq+1)),
LP(sf,7),
LP(sf,14),
LP(sf,30),
s30,
mf,
mr*(.5+pe),
m14*(.5+pe),
L1(mx)-L1(MD(d)),
mx>0?d[n-1]/mx:0,
Ms(MN(d.map((x)=>(x-dm)**2)))/(dm+1),
pf7,
mnw,
mxw,
t7*sess/10,
fs*sess,
pe,
Lg(25e3/Mx(vis,1)),
L1(lvl)-L1(age),
nz>=2?(ln-lg[fz])/Mx(n-1-fz,1):0,
y14*pe,
y14*LP(CS(tnz-ds),14),
ds,
];
}
function D(games){
let es=games.filter((g)=>g.days_since_release>=60&&g.visits>=25e3);
if(es.length<10)es=games.filter((g)=>g.days_since_release>=60);
if(!es.length)return {ds:0,dlr:0,dfu:.5};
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
const bn=Buffer.from(BL,"base64");
let ps=0,acc=0,nb=0;
const rd=(k)=>{while(nb<k){acc=acc*256+bn[ps++];nb+=8;}nb-=k;const v=Mf(acc/(1<<nb))%(1<<k);acc%=1<<nb;return v;};
const pa=()=>{if(rd(1))return{v:(rd(8)-128)*LS};const f=rd(7),t=OF[f]+(rd(8)-128)*SC[f],l=pa(),r=pa();return {f,t,l,r};};
return BA.map(()=>Array.from({length:16},pa));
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
return 1/(1+Me(-2.4*(1.494245*Lg(p/(1-p))-.0960763)));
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
if(po[3]>=.5)return 0;
const n=pr.length;
if(!n)return 0;
let ra=12345;
const rng=()=>{
ra=(ra+0x6d2b79f5)>>>0;
let t=ra;
t=Mi(t ^(t>>>15),t|1);
t ^=t+Mi(t ^(t>>>7),t|61);
return((t ^(t>>>14))>>>0)/4294967296;
};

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
for(let s=0;s<12000;s++){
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
for(let k=0;k<=10;k++)ev[k]/=12000;
const mx=Mx(...ev);
if(po[0]>=.5){
let k=0;
while(k<10&&ev[k]<mx-.4)k++;
const k2=Mx(k,2);return k2<=10&&ev[k2]>=mx-.4?k2:k;
}
let k=10;
while(k>0&&ev[k]<mx-.1)k--;
return k;
}
function S(sp){
const games=Array.isArray(sp?.games)?sp.games:[];
const sn=new Set();
const uq=games.filter((g)=>g&&typeof g.id==="string"&&!sn.has(g.id)&&sn.add(g.id));
const dt=D(uq);
const po=K(dt);
const sc=[];
for(const g of uq)if(typeof g.visits==="number"&&g.visits<25e3&&Array.isArray(g.daily_visits)&&g.daily_visits.length>=1)sc.push({id:g.id,p:Q(GF(g,dt.ds))});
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
const out=join(oD,f.slice(0,-3)+".out");
try{
const sp=JSON.parse(readFileSync(join(iD,f),"utf8").replace(/^﻿/,""));
writeFileSync(out,JSON.stringify({ranked:S(sp)}));
}catch{
try{writeFileSync(out,JSON.stringify({ranked:[]}));}catch{}
}
}
}
