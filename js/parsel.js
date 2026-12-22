/* ---------- Parsel bazlı modül ---------- */
const KEYS=[["ad","Ad / soyad"],["baba","Baba adı"],["anne","Anne adı"],["dogum","Doğum tarihi"],["tc","T.C. kimlik no"]];
const LBL={ad:"ad-soyad bilgisi",baba:"baba adı",anne:"anne adı",dogum:"doğum tarihi",tc:"T.C. kimlik numarası"};
/* Tapu malik ifadesi: "AD SOYAD : BABA ADI Oğlu/Kızı" → ad-soyad ve baba adı (oğlu/kızı atılır) */
function tapuSplit(m){m=String(m==null?"":m).replace(/\s+/g," ").trim();const i=m.indexOf(":");if(i<0)return{ad:m,baba:""};
  let ad=m.slice(0,i).trim(),b=m.slice(i+1).trim();
  const mt=b.toLocaleLowerCase("tr").match(/(?:^|\s)(oğlu|kızı|oglu|kizi)[.\s]*$/);
  if(mt)b=b.slice(0,b.toLocaleLowerCase("tr").lastIndexOf(mt[1])).trim();
  return{ad,baba:b}}
function st(i){if(!S[i]){S[i]={inc:1,open:0,note:"",k:{}};KEYS.forEach(k=>S[i].k[k[0]]={on:0,v:""})}return S[i]}
const cnt=s=>KEYS.filter(k=>s.k[k[0]].on).length+(s.note?1:0);
function renderParcels(){
  const rows=selRows(),box=$("parcels");
  if(!rows.length){box.innerHTML='<p class="hint">Önce Excel yükleyin'+(maliks.length>1?" ve malik seçin":"")+".</p>";return}
  const inc=rows.filter(r=>st(r._i).inc).length;
  box.innerHTML=`<div class="sum"><span><b>${inc}/${rows.length}</b> parsel dahil</span>${inc<rows.length?'<button class="lnk" data-a="all1">Kapatılanları geri aç</button>':""}</div>`+rows.map(r=>{
    const s=st(r._i),n=cnt(s),ap=fmtAP(r.ada,r.parsel);
    return`<div class="pc${s.inc?"":" off"}${s.open?" open":""}" data-i="${r._i}"><div class="ph" data-a="tog"><label class="sw"><input type="checkbox" data-a="inc" aria-label="Dahil et"${s.inc?" checked":""}><i></i></label><div class="pt"><b>${esc(r.mah||"—")} · ${esc(ap||"—")}</b><small>${esc(r.cins)} ${esc(fmtH(r.pay,r.payda))}</small></div><span class="bd${n?" has":""}">${n?n+" husus":"Genel"}</span><span class="chev">›</span></div>
<div class="pb"><label style="margin:0">Tapuda hatalı olan alanlar</label><div class="pills">${KEYS.map(k=>`<button class="pill${s.k[k[0]].on?" on":""}" data-a="k" data-k="${k[0]}">${k[1]}</button>`).join("")}</div>
${KEYS.filter(k=>s.k[k[0]].on).map(k=>`<div><label>${k[1]} — tapudaki yazılı hali</label><input type="text" data-a="v" data-k="${k[0]}" value="${esc(s.k[k[0]].v)}" placeholder="${k[0]==="tc"?"Boş bırakılırsa “eksik” yazılır":"Tapuda yazan hali"}"></div>`).join("")}
<div><label>Ek açıklama</label><input type="text" data-a="note" value="${esc(s.note)}" placeholder="İsteğe bağlı"></div><button class="sm" data-a="copy">Bu seçimi tüm parsellere uygula</button></div></div>`}).join("");
}
$("parcels").addEventListener("click",e=>{
  const t=e.target,a=t.closest("[data-a]");if(!a)return;const A=a.dataset.a,pc=t.closest(".pc");
  if(A==="all1"){selRows().forEach(r=>st(r._i).inc=1);renderParcels();upd();return}
  if(!pc)return;const s=st(pc.dataset.i);
  if(A==="inc"){s.inc=a.checked?1:0;renderParcels();upd()}
  else if(A==="tog"){if(!t.closest(".sw")){s.open=s.open?0:1;renderParcels()}}
  else if(A==="k"){const k=a.dataset.k,o=s.k[k];o.on=o.on?0:1;
    if(o.on&&!o.v){const sp=tapuSplit(exRows[pc.dataset.i].mal);
      if(k==="ad"){o.v=sp.ad;if(sp.baba&&!s.k.baba.v)s.k.baba.v=sp.baba}
      if(k==="baba"&&sp.baba)o.v=sp.baba;
      if(k==="dogum"&&g("tapuDog"))o.v=g("tapuDog")}
    renderParcels();upd();if(o.on){const i=$("parcels").querySelector(`.pc[data-i="${pc.dataset.i}"] input[data-k="${k}"]`);i&&i.focus()}}
  else if(A==="copy"){selRows().forEach(r=>{const d=st(r._i);d.note=s.note;KEYS.forEach(k=>d.k[k[0]]={on:s.k[k[0]].on,v:s.k[k[0]].v})});renderParcels();upd();toast("Seçim tüm parsellere uygulandı")}
});
$("parcels").addEventListener("input",e=>{const el=e.target,a=el.dataset.a,pc=el.closest(".pc");if(!pc||(a!=="v"&&a!=="note"))return;
  const s=st(pc.dataset.i);if(a==="v")s.k[el.dataset.k].v=el.value.trim();else s.note=el.value.trim();
  const n=cnt(s),bd=pc.querySelector(".bd");bd.textContent=n?n+" husus":"Genel";bd.classList.toggle("has",!!n);upd()});

