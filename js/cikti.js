/* ---------- Çıktı ---------- */
let outputs=[];
/* Word ve PDF: her mahalle / köy için ayrı belge */
const mahGrup=rows=>{const by={};rows.forEach(r=>{const m=r.mah||"Genel";(by[m]=by[m]||[]).push(r)});return by};
const saveF=o=>saveAs(o.blob,o.name);
function check(f){
  const E=[];const e=(id,m)=>E.push({id,m});
  if(!f.bn)e("bn","Başvuru numarası boş olamaz");else if(!/^[\p{L}\p{N}\s./\-_\\]+$/u.test(f.bn))e("bn","Başvuru numarasında geçersiz karakter var");
  if(!exRows)e("exIn","Önce Excel dosyasını yükleyin");
  if(!f.ad)e("f_ad","Ad Soyad boş olamaz");
  if(!/^\d{11}$/.test(f.tc))e("f_tc","T.C. kimlik no 11 haneli olmalı");else if(!tcOk(f.tc))e("f_tc","T.C. kimlik no geçersiz görünüyor; kontrol edin");
  if(f.dogum&&!tarih(f.dogum))e("f_dogum","Doğum tarihi gg.aa.yyyy biçiminde olmalı");
  if(!f.baba&&!f.anne)e("f_baba","Baba veya anne adından en az biri gerekli");
  if(f.olum==="Ölü"){if(!tarih(f.olumT))e("f_olumT","Geçerli bir ölüm tarihi girin (gg.aa.yyyy)");else if(tarih(f.dogum)&&tarih(f.olumT)<tarih(f.dogum))e("f_olumT","Ölüm tarihi doğum tarihinden önce olamaz")}
  if(exRows&&maliks.length>1&&!$("malik").value)e("malik","Listeden bir malik seçin");
  if(exRows&&!E.some(x=>x.id==="malik")&&!usable().length)e("parcels","Dahil edilmiş taşınmaz yok");
  if(f.adv&&exRows)usable().forEach(r=>{const s=st(r._i);KEYS.forEach(k=>{if(s.k[k[0]].on&&!{ad:f.ad,baba:f.baba,anne:f.anne,dogum:f.dogum,tc:f.tc}[k[0]])e("f_"+k[0],LBL[k[0]]+" işaretli ama kişi bilgisinde boş");const v=s.k[k[0]].v,d={ad:f.ad,baba:f.baba,anne:f.anne,dogum:f.dogum,tc:f.tc}[k[0]];if(s.k[k[0]].on&&v&&v.toLocaleUpperCase("tr")===d.toLocaleUpperCase("tr"))e("parcels",fmtAP(r.ada,r.parsel)+": tapudaki "+LBL[k[0]]+" doğru bilgiyle aynı; işareti kaldırın veya düzeltin")})});
  return E;
}
$("gen").onclick=async()=>{
  if(!window.docx||!window.saveAs){toast("Word kütüphanesi yüklenemedi; bağlantıyı kontrol edip sayfayı yenileyin",1);return}
  if(!hazirMi())return;
  const f=F();
  const by=mahGrup(usable());
  const b=$("gen");b.disabled=true;b.classList.add("busy");b.textContent="Oluşturuluyor…";
  try{outputs=[];for(const m in by)outputs.push({blob:await buildDoc(by[m],f),name:[slug(f.bn),slug(f.ad)||"malik",f.tc,slug(m),"ilmuhaber"].join("_")+".docx"});
    $("files").innerHTML=outputs.map((o,i)=>`<div class="file"><span>📝 ${esc(o.name)}</span><button data-i="${i}">İndir</button></div>`).join("");
    $("all").hidden=outputs.length<2;toast(outputs.length+" belge hazırlandı, indiriliyor",0,1);snd.play("done");for(let i=0;i<outputs.length;i++){saveF(outputs[i]);if(i<outputs.length-1)await new Promise(r=>setTimeout(r,700))}}
  catch(e){console.error(e);toast("Hata: "+e.message,1)}
  b.disabled=false;b.classList.remove("busy");b.textContent="Word olarak indir";
};
$("files").onclick=e=>{const i=e.target.dataset&&e.target.dataset.i;if(i!=null)saveF(outputs[i])};
$("all").onclick=async()=>{for(const o of outputs){saveF(o);await new Promise(r=>setTimeout(r,600))}};

/* ---------- Adım çubuğu: görünür karta göre vurgu ---------- */
(()=>{const lis=document.querySelectorAll(".steps li"),ids=["c0","c1","c2","c3","c4"];if(!lis.length)return;lis[0].classList.add("cur");
if(!("IntersectionObserver" in window))return;const vis={};
const io=new IntersectionObserver(es=>{es.forEach(e=>vis[e.target.id]=e.isIntersecting);const i=ids.findIndex(id=>vis[id]);if(i<0)return;lis.forEach((li,k)=>li.classList.toggle("cur",k===i))},{rootMargin:"-30% 0px -50% 0px"});
ids.forEach(id=>{const el=$(id);el&&io.observe(el)})})();

/* ---------- Araçlar ve taslak ---------- */
$("anlatim").onchange=upd;
$("kopyala").onclick=async()=>{const t=[...$("prev").querySelectorAll("p:not(.e)")].map(p=>p.textContent).join("\n\n");
  if(!t)return toast("Kopyalanacak metin henüz oluşmadı",1);
  try{await navigator.clipboard.writeText(t);toast("Metin kopyalandı")}catch(e){toast("Kopyalanamadı; metni önizlemeden seçin",1)}};
["f_ad","f_tc","f_baba"].forEach(id=>$(id).addEventListener("change",()=>{if(exRows&&!$("malik").value){cross();upd()}}));
/* Veri değişince eski Word çıktıları geçersiz sayılır */
["input","change"].forEach(n=>document.querySelector(".col").addEventListener(n,()=>{if(outputs.length){outputs=[];$("files").innerHTML="";$("all").hidden=true}}));
