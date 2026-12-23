/* Shared by every post: pictures made of squares that change while you read. */
const $=id=>document.getElementById(id),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=u=>u<.5?4*u*u*u:1-(-2*u+2)**3/2,mod=(a,b)=>((a%b)+b)%b;


/* A picture returns squares [x, y, colour, size] on a 32x32 board. t = seconds since it started.
   Every picture keeps the same number of squares, in the same order, at any t. */
const box=(o,x,y,w,h,c,z=1)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++)o.push([x+i,y+j,typeof c==='function'?c(i,j):c,z])};
const cut=o=>{for(const c of o)if(c[0]<-.5||c[0]>31.5)c[3]=0;return o};      // hide what drives off the board
const key=(c,s)=>`<span><i style="--c:${c}"></i>${s}</span>`;

function play(SCENES,CAPS){
/* one set of squares, moving from picture to picture */
const pic=$('pic'),ctx=pic.getContext('2d'),U=32,MOVE=1.15,rgb={};
const hex=h=>rgb[h]||(rgb[h]=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)));
let scene=null,t0=0,pairs=null,shown=[];
const put=(x,y,c,z)=>{if(z<=.02)return;ctx.fillStyle=c;ctx.fillRect(x*U+(1-Math.min(1,z))*U/2,y*U+(1-Math.min(1,z))*U/2,z*U-2,z*U-2)};
function go(name,now){
  const cells=SCENES[name](0),by=a=>a.map((c,i)=>i).sort((p,q)=>a[p][1]-a[q][1]||a[p][0]-a[q][0]);
  scene=name;t0=now;if(!shown.length||still){pairs=null;return}
  const from=shown.filter(c=>c[3]>.02),fi=by(from),ti=by(cells),n=Math.max(fi.length,ti.length);
  pairs=[...Array(n)].map((_,k)=>({a:from[fi[Math.floor(k*fi.length/n)]],to:ti[Math.floor(k*ti.length/n)],d:k/n*.3})).sort((p,q)=>p.to-q.to);
}
function frame(now){
  const t=still?6:Math.max(0,now-t0)/1000,cells=SCENES[scene](t);ctx.clearRect(0,0,1024,1024);
  if(pairs&&t<MOVE+.35)shown=pairs.map(p=>{const u=ease(clamp((t-p.d)/(MOVE-.05))),b=cells[p.to],a=p.a,A=hex(a[2]),B=hex(b[2]);
    return [a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,'#'+A.map((v,k)=>Math.round(v+(B[k]-v)*u).toString(16).padStart(2,'0')).join(''),a[3]+(b[3]-a[3])*u]});
  else{pairs=null;shown=cells}
  shown.forEach(c=>put(...c));if(!still)requestAnimationFrame(frame);
}

/* the part you are reading picks the picture */
const secs=[...$('story').children];let on=-1;
function pick(){
  const top=innerWidth<=820?document.querySelector('.stage').getBoundingClientRect().bottom:0,y=(Math.max(0,top)+innerHeight)/2;
  let best=0,d=1e9;secs.forEach((s,i)=>{const r=s.getBoundingClientRect(),m=Math.abs(r.top+r.height/2-y);if(m<d){d=m;best=i}});
  if(best===on)return;on=best;secs.forEach((s,i)=>s.classList.toggle('on',i===on));
  const s=secs[on].dataset.s;pic.setAttribute('aria-label',secs[on].dataset.alt);$('cap').innerHTML=CAPS[s]||'';go(s,performance.now());if(still)requestAnimationFrame(frame);
}
addEventListener('scroll',pick,{passive:true});addEventListener('resize',pick);
pick();requestAnimationFrame(frame);
}
