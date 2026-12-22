
if(window.pdfjsLib)pdfjsLib.GlobalWorkerOptions.workerSrc="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
const $=i=>document.getElementById(i),g=i=>$(i).value.trim(),esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const root=document.documentElement,reduce=matchMedia("(prefers-reduced-motion:reduce)").matches;

/* ---------- Ses motoru (Web Audio ile üretilir, ses dosyası gerekmez) ---------- */
const snd=(()=>{
  let ctx=null,master=null,on=true,last=0;
  try{on=localStorage.getItem("emv-ilm-snd")!=="off"}catch(e){}
  const AC=window.AudioContext||window.webkitAudioContext;
  function init(){
    if(!AC)return null;
    if(!ctx){ctx=new AC();master=ctx.createGain();master.gain.value=.95;const cp=ctx.createDynamicsCompressor();master.connect(cp);cp.connect(ctx.destination)}
    if(ctx.state==="suspended")ctx.resume();return ctx}
  function tone(f,t,d,o){o=o||{};const c=ctx,os=c.createOscillator(),gn=c.createGain(),v=o.v||.1;
    os.type=o.type||"sine";os.frequency.setValueAtTime(f,t);if(o.to)os.frequency.exponentialRampToValueAtTime(o.to,t+d);
    gn.gain.setValueAtTime(.0001,t);gn.gain.exponentialRampToValueAtTime(v,t+.008);gn.gain.exponentialRampToValueAtTime(.0001,t+d);
    os.connect(gn);gn.connect(master);os.start(t);os.stop(t+d+.03)}
  function noise(t,d,f0,f1,v,q){const c=ctx,n=Math.floor(c.sampleRate*d),b=c.createBuffer(1,n,c.sampleRate),a=b.getChannelData(0);
    for(let i=0;i<n;i++)a[i]=Math.random()*2-1;
    const s=c.createBufferSource();s.buffer=b;const fl=c.createBiquadFilter();fl.type="bandpass";fl.Q.value=q||1;
    fl.frequency.setValueAtTime(f0,t);fl.frequency.exponentialRampToValueAtTime(f1,t+d);
    const gn=c.createGain();gn.gain.setValueAtTime(.0001,t);gn.gain.exponentialRampToValueAtTime(v,t+d*.35);gn.gain.exponentialRampToValueAtTime(.0001,t+d);
    s.connect(fl);fl.connect(gn);gn.connect(master);s.start(t)}
  const S={
    tap:t=>tone(900,t,.05,{v:.07,to:600}),
    on:t=>{tone(520,t,.09,{v:.09});tone(780,t+.07,.13,{v:.09})},
    off:t=>{tone(700,t,.09,{v:.09});tone(440,t+.07,.13,{v:.08})},
    theme:(t,dark)=>{noise(t,.55,dark?1800:350,dark?300:2200,.16,.8);tone(dark?330:520,t+.04,.42,{v:.06,to:dark?200:800})},
    ok:t=>[523,659,784].forEach((f,i)=>tone(f,t+i*.07,.22,{type:"triangle",v:.08})),
    done:t=>[523,659,784,1046].forEach((f,i)=>tone(f,t+i*.08,.36,{type:"triangle",v:.09})),
    warn:t=>{tone(440,t,.12,{type:"triangle",v:.09});tone(440,t+.14,.18,{type:"triangle",v:.09,to:390})},
    err:t=>{tone(200,t,.24,{type:"sawtooth",v:.06,to:110});tone(150,t+.02,.22,{type:"square",v:.025,to:90})},
    check:t=>{tone(1320,t,.12,{v:.06});tone(1760,t+.05,.15,{v:.04})}
  };
  return{
    get on(){return on},
    set(v){on=!!v;try{localStorage.setItem("emv-ilm-snd",on?"on":"off")}catch(e){}},
    unlock(){init()},
    play(n,arg){
      if(!on||!S[n])return;const now=performance.now();
      if(n==="check"&&now-last<350)return;if(n==="tap"&&now-last<40)return;last=now;
      const c=init();if(c)S[n](c.currentTime+.005,arg)}
  };
})();
addEventListener("pointerdown",()=>snd.unlock(),{once:true,passive:true});

const sb=$("snd");
function paintSnd(){sb.setAttribute("aria-pressed",snd.on?"true":"false");sb.title=snd.on?"Sesler açık":"Sesler kapalı"}
paintSnd();
sb.onclick=()=>{if(snd.on){snd.play("off");snd.set(false)}else{snd.set(true);snd.play("on")}paintSnd()};

/* ---------- Tema (404.html ile aynı anahtar: 'emv', aynı dairesel geçiş) ---------- */
const knob=$("kn"),meta=$("tcm"),SV='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">',
ICON={light:SV+'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',dark:SV+'<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>'};
function setTheme(t,save){root.setAttribute("data-theme",t);knob.innerHTML=ICON[t];meta.content=t==="dark"?"#070B17":"#E8EEFA";if(save)try{localStorage.setItem("emv",t)}catch(e){}}
setTheme(root.getAttribute("data-theme"));
function toggleTheme(){
  const next=root.dataset.theme==="dark"?"light":"dark",tg=$("tog").getBoundingClientRect();
  const x=tg.left+tg.width/2,y=tg.top+tg.height/2,r=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y));
  const apply=()=>{setTheme(next,1);knob.classList.remove("spin");void knob.offsetWidth;knob.classList.add("spin")};
  snd.play("theme",next==="dark");
  if(!document.startViewTransition||reduce){apply();return}
  root.classList.add("theme-vt");
  const vt=document.startViewTransition(apply);
  vt.ready.then(()=>root.animate({clipPath:["circle(0px at "+x+"px "+y+"px)","circle("+r+"px at "+x+"px "+y+"px)"]},{duration:700,easing:"cubic-bezier(.65,0,.25,1)",pseudoElement:"::view-transition-new(root)"})).catch(()=>{});
  vt.finished.finally(()=>root.classList.remove("theme-vt"));
}
$("tog").onclick=toggleTheme;
$("tog").onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();toggleTheme()}};

function toast(m,err,silent){const e=document.createElement("div");e.className="toast"+(err?" err":"");e.textContent=m;if(err)snd.play("err");else if(!silent)snd.play("ok");$("toasts").appendChild(e);setTimeout(()=>e.remove(),4500)}
function msg(id,type,title,list){const hasList=list&&list.length;if(type==="ok")snd.play("ok");else if(type==="warn"&&hasList)snd.play("warn");
  $(id).innerHTML=`<div class="msg ${type}"><div>${esc(title)}${hasList?"<ul>"+list.map(x=>"<li>"+esc(x)+"</li>").join("")+"</ul>":""}</div></div>`}

/* ---------- Etkileşim sesleri ve efektleri ---------- */
document.addEventListener("click",e=>{const t=e.target;if(!t.closest)return;
  if(t.matches(".sw input")){snd.play(t.checked?"on":"off");return}
  if(t.closest("#tog,#snd,.sw"))return;
  if(t.closest("button,.pill,.dz,.ph,.hm"))snd.play("tap")});
document.addEventListener("change",e=>{if(e.target.matches&&e.target.matches("select"))snd.play("tap")});
document.addEventListener("pointerdown",e=>{const b=e.target.closest&&e.target.closest(".btn");if(!b||reduce)return;
  const r=b.getBoundingClientRect(),s=Math.max(r.width,r.height)*2,p=document.createElement("span");p.className="rip";
  p.style.cssText=`width:${s}px;height:${s}px;left:${e.clientX-r.left-s/2}px;top:${e.clientY-r.top-s/2}px`;b.appendChild(p);setTimeout(()=>p.remove(),700)});
document.addEventListener("pointermove",e=>{const c=e.target.closest&&e.target.closest(".card");if(!c)return;
  const r=c.getBoundingClientRect();c.style.setProperty("--mx",(e.clientX-r.left)+"px");c.style.setProperty("--my",(e.clientY-r.top)+"px")},{passive:true});

const mark=(id,on)=>$(id).classList.toggle("bad",!!on);
const DATE=/^\d{1,2}[./]\d{1,2}[./]\d{4}$/;
/* 31.02.2000 gibi olmayan ve gelecekteki tarihleri reddeder */
const tarih=s=>{if(!DATE.test(s))return null;const[d,m,y]=s.split(/[./]/).map(Number),t=new Date(y,m-1,d);return y>1800&&t.getDate()===d&&t.getMonth()===m-1&&t<=new Date()?t:null};
const tcOk=t=>{if(!/^[1-9]\d{10}$/.test(t))return false;const d=[...t].map(Number),o=d[0]+d[2]+d[4]+d[6]+d[8],e=d[1]+d[3]+d[5]+d[7];return((o*7-e)%10+10)%10===d[9]&&d.slice(0,10).reduce((a,b)=>a+b)%10===d[10]};
const num=v=>{v=String(v==null?"":v).trim();return/^-?\d+(\.0+)?$/.test(v)?String(parseInt(v,10)):v};
const nk=s=>String(s).toLocaleLowerCase("tr").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/ı/g,"i").replace(/[^a-z0-9]/g,"");
const slug=s=>String(s).replace(/[^\p{L}\p{N}]+/gu,"_").replace(/^_|_$/g,"");
["dragover","drop"].forEach(n=>addEventListener(n,e=>e.preventDefault()));
const olumTog=()=>{$("olumW").hidden=$("f_olum").value!=="Ölü"};$("f_olum").onchange=()=>{olumTog();upd()};

[["pdfZone",f=>handlePDF(f)],["exZone",f=>handleEx(f)]].forEach(([id,fn])=>{const z=$(id);
["dragenter","dragover"].forEach(n=>z.addEventListener(n,e=>{e.preventDefault();z.classList.add("over")}));
["dragleave","drop"].forEach(n=>z.addEventListener(n,()=>z.classList.remove("over")));
z.addEventListener("drop",e=>{e.preventDefault();fn(e.dataTransfer.files[0])});
z.querySelector("input").onchange=e=>{fn(e.target.files[0]);e.target.value=""}});

