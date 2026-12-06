import{readdirSync,readFileSync,writeFileSync,mkdirSync}from "node:fs";
import{join,isAbsolute}from "node:path";
const L1=Math.log1p,Lg=Math.log,Mx=Math.max,Mn=Math.min,Ms=Math.sqrt,Me=Math.exp,Mt=Math.trunc,Mi=Math.imul,Mf=Math.floor;
const BL="L/0f/csbYGk8KhHXZSXbsAQG+uhHAJZvghvuvpbAYTYnAGbAd01l2PP1QjrupLtzMYDSXRH/bybRuJ0Z5jnAHkVL2uaZ93jLol/clIDueXJqVL/boNEdyUvO8koHdNYiX9yyQGEXYUc7karOBUgO5kzfdDAO2eUJqVLrbmped1JQO5ioHc8yiX9zxqdH3ZSXB8PumODPi7hQHpyfpuWNTo81/blgkQFuZmB6gkCLsped/x5123REBbmpLg+HmgHk7ljzcDwuUBAm5ogLdBojGf28Y4W/VLzwmWvAIE3REBbqarJkDZcm/bniAP8xd1H/03AyHuumAUlS7E4Hcxyfy2FxgIE3QM+LqeAYLAae7nHYarN9xFzOP0M+LqHgaO95pQA7ljzzHuWFuY/+m4HeFJUuxOB3Mc/cekMuIu2KL8E2jMUP+Ok6qhI3ZHqrmpeeG2qB0HAHmFL2umASzjCi/6Xgehue0I4ADBbkVQFzSzjEaJQkbsekGVuZHAZJLrboped3JQq5jRDfT+Axu+LBIw/bsast0zopuXJSSLyB/uXvQGCqH7dckKN9yUlS/EzZcwoF2OQPP1Lrbqped4IQO5jRDfBQDuugxidO3YUUbkCBN2LgPSqS4UwFyxuNAwVQ/btjBRvuZqsE35dcWpCFzx517XQUUbmhfo6B6s+9spdCa0u+KBAm6CijdEygGim7YYWNc2pJFyxQIE3QUUbopLg+FXXGC32NEOAyV9Tp01+7mHAeSuakuXoMwrsJJWaww/4m4Gh/t1wikqXYnErmOT+VwmLOP1SVEmAuuLRQ0aFbrqSQJu+GuYIE3QUUbqagd5UhC5gf6O/uGyV1QP1Qj7sped81Yv4m9Vc9abUmJ7pHAIn7cz79G7y6JZtjdpc1CPu2KLPJLrbmped1JQ25jRFfdgiftzzRZ5Jdbc1LzuxCCXMUQ7noBvkv+XLPIDj7uMj1zKIDY3VE/bmB/mUvBHAY0lDbki/o0RXQP/dxdkutueDA49Ms7oped3IQS5mQ5c8uB/mQuw/tqS5djr9uo5Riv7o7qbmN4xeRTpC7IgjclJcNuC64kHDc8Sft3xyII3M6/boaq1+UgO5Cxnniahv+QRBG6HX7dEwDu40GKEfdsYpKl/yJx2BiWlftyx4f+k5DdMsRwGHuVzOOxSVDn9umGDEu6k5DczuA0OIuaII3Q6/bqmAd3UgO5DRFgRb7x97H9s1Y7scdhkOXMQ/ceEQGEutzxZx2KSoQ/tzwQ0GXsnrrmIgdzxlzH9ZQkbupeYbAXjZ7kX5bsbYO3/6BzAcfdR4D3JAB3Pcmqzh0b9xW7LP1Qkbqejqku4HXXMUx7mpAd0z5YBqEjdcUNfqWB3MaCzdtvOc0F6Toi5qS4Pgd3x4YC3NPgNkRwGYuadEXNEOrkpLgG63PFGAXrCT2veVToi6Ih1czVZSAPN3tSA7oCCF8yqdEXREOrmpLmACwO5g4HoTaXveQToi6Ih1czUDvCR+jQ/gcshgd+xqdEXREOrmarKknXPCKQHdAQQvmOH9ZOiLob/qLjZJB/cbeBiAumOxycB3REOrmarJmnZK9D+sLfGIuOSTgO6Ih1c1JOIf254UaH7+LfGRvY/rJ0RdVJcvQP+icBjrmEwFxxGLTgO6oh1c0dDyw/rIP7jzdtvGFxhNZJdZdRYDQQO7Zo0/bkNFNyxeFL/0fusyljuc+oHI3Y1Y7mAwG6vZf+jrJeUoGuuxA5G7pcHdxkeumlLPow/FL2uYJ+3MUd7no8gN/t+z5Z9KXtdEutu4uBoAHdNtdBv9v2YLPow/FL2uZl34q5Y4UubmpAdzyhZ9JdbdFL2vCIEXQigNLdBv9v2QAzNS9roBAdzxoo73NSA7mlm+AyJNZpdbdBADMhK5oQHdM5ckS9ueMOQO7ogRc1JUS4O5Jf5j7kNAeAyJx2qSoO/t0wyKB6UkA7wKgtzxtzOO1SVL0OAdzHKRGA9FdAv9uWLuZx2qSoO/t0wwZ+3gSA9KT/tzxNzRAi6HX1cy79GQO65kmxEz9ueGxBx2m2spe13whLAY0g/U2AuWQylzOgO5ogRdUcDzqXWnwHhLoLGGTwhx2jgHczADuZd+5El/TbWv2IuVzPf1QjSwNumFUvO/ao2jMKKft16Bf+gX7c0oDumrUI27I9VciuA1eDI4Ab8b4lm2C0RwBmwHdNUa/d1wBYGqEbdVJdvWVRLm5pHmNAd60OJI4ADA7mpeeGzBwB5JS9rqmft4y5YGqEbdsOiXNzA/02/VJIuONzl3AwNQ+rrj0Q6uRqr4AO/cuDQF1yAHIJlpdVLzux12XkyA7mPfuxxeMPvxEA7kaq5N+XbFqQHcRL9zWMu6dHmv3clL9vWgRAO5p37oh/8wOQOO5SVLyGAd1M/0y/dbdSEsueKuZx3KSoO/lzw42B3InCbmTAekxFzOO4MA7uHgiO955RgMfcyOAw90uYIB3REA7oagd5PQPKk1jfAr9x18OO5SVL0NEN9Fv0nqroI/tzyN3uYIB3REA7qaq5gC5Um/LphRYsyeF";
const OF=[7.33978,6.95215,4.8087,6.45449,6.81204,.0255852,.208771,.0570651,.0564061,1.15991,.736215,-.00322859,-.011546,1.20597,.0312404,.010015,.00131284,-.0591081,.0132511,6,-.388855,.195831,.0752795,.763736,0,.0725196,.186678,.303137,-2.74136,-1.90158,-1.55759,.558697,5.27148,5.31131,1.25433,31,-23.0669,27.2,-1.5242,-2.99765,6,.999237,.0296651,-.0229491,-1.05724,5.35884,-2.60132,22.0877,2.38259,-2.36782,-.0121319,.20603,.534819,.0523293,4.4341,18.55,2.70805,-1.92522,-3.72717,-2.60638,-1.52784,-.854346,.112336,-.155172,-.0881026,-.662306,-.832916,6.39163,.703456,.176868,.738095,-.0675891,.305992,.606772,.813809,.735214,1.86618,2.01481,2.05878,.0272765,2.02427,-1.6689,.00759419];
const SC=[1e-12,1e-12,.00271613,.0070283,.00111499,1e-12,1e-12,.000422601,1e-12,1e-12,.00569178,.000112157,1.43005e-05,1e-12,.000460073,9.70482e-06,3.45093e-06,1.83828e-06,.000169764,1e-12,.000996739,.00290308,.00146701,.000923077,1e-12,.000743142,.000378844,.00586348,.00363617,.0059787,.00109251,.00279803,.00107316,.00763683,1e-12,1e-12,.0133309,.0192,.00917198,.00147882,1e-12,1e-12,1e-12,1e-12,.000767821,1e-12,.000997749,.0712986,.0201467,1e-12,.00083072,.000717182,.00504296,.000196696,.0115069,.0132,.0128755,.00496095,.0010879,1e-12,.00908317,.0130266,.000136645,1e-12,.000971166,.00036651,.00228612,.000340832,.000526198,3.19403e-05,.000571429,.000540713,.00157584,1e-12,.0056752,.00495366,.00726961,1e-12,.00149929,1e-12,.00740342,1e-12,.000150578];
const BA=[-2.03992,-2.06021,-2.13516,-2.34128,-2.30772,-2.08258];
const LS=.00851399;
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
rl*t7s,
su,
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
mr,
mf,
mr*(.5+pe),
m14*(.5+pe),
L1(mx)-L1(MD(d)),
mx>0?d[n-1]/mx:0,
Ms(MN(d.map((x)=>(x-dm)**2)))/(dm+1),
pf7,
mnw,
mxw,
t7*fs*10,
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
