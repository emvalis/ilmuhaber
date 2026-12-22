/* ---------- Yazdır ve PDF indir ----------
   Belge, sitenin tasarımından ayrı ve gizli bir A4 sayfasında (794px = 210 mm) hazırlanır. */
const BELGE_CSS=`*{box-sizing:border-box;margin:0;padding:0}
body{background:#fff;color:#000;font:14px/1.35 "Times New Roman",Times,serif;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.sayfa{width:100%;border-collapse:collapse}.sayfa>*>tr>td{padding:0}
.no{display:none;font-weight:700;border-bottom:1px solid #000;padding-bottom:4px}
.top{display:flex;align-items:center;gap:16px;margin:10px 0}.top h3{flex:1;text-align:center;font-size:29px;letter-spacing:8px}
.pbox{width:132px;height:170px;border:1px solid #000;display:flex;align-items:center;justify-content:center;text-align:center;font-weight:700;font-size:11px}
.bolum{text-align:center;font-weight:700;border-bottom:1px solid #000;margin:10px 0 6px;padding-bottom:3px}
.pt-t{width:100%;table-layout:fixed;border-collapse:collapse;font-size:11px}
.pt-t th,.pt-t td{border:1px solid #000;padding:3px 5px;overflow-wrap:anywhere;text-align:left}.pt-t th{background:#ededed;text-align:center}
tr,p,.top,.imza{break-inside:avoid}
p{margin-top:7px;text-align:justify;text-indent:38px;letter-spacing:.01px}p.li{padding-left:38px;text-indent:-19px}
.imza{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;text-align:center;margin-top:22px;padding-bottom:4px}`;

function hazirMi(){
  const E=check(F());if(!E.length)return true;
  const x=E[0],el=$(x.id==="exIn"?"exZone":x.id);toast(x.m,1);if(el){el.scrollIntoView({behavior:"smooth",block:"center"});mark(el.id,1);setTimeout(()=>el.focus&&el.focus({preventScroll:true}),400)}return false}
/* Kenar boşluğu yazıları tarayıcının kendi tarih/dosya yolu yazılarının yerini alır */
function sayfaCss(){
  const no=("Başvuru No: "+g("bn")).replace(/["\\<>\n]/g,""),F='font-family:"Times New Roman",serif;';
  return`@page{size:A4;margin:16mm 12mm 14mm;
@top-left{content:" "}@top-center{content:" "}@top-right{content:"${no}";${F}font-weight:700;font-size:10pt}
@bottom-left{content:" "}@bottom-right{content:" "}@bottom-center{content:"${no}  ·  Sayfa " counter(page) " / " counter(pages);${F}font-size:8pt}}`}
function belgeKur(){
  upd();
  const c=document.createElement("iframe");c.style.cssText="position:fixed;left:-9999px;top:0;width:794px;height:1123px;border:0";c.setAttribute("aria-hidden","true");
  document.body.appendChild(c);const d=c.contentDocument;
  d.open();d.write(`<!DOCTYPE html><html lang="tr"><head><meta charset="UTF-8"><title>${esc([slug(g("bn")),slug(g("f_ad")),"ilmuhaber"].join("_"))}</title><style>${sayfaCss()}${BELGE_CSS}</style></head><body><table class="sayfa"><tbody><tr><td>${$("prev").innerHTML}</td></tr></tbody></table></body></html>`);d.close();
  return c}
function yazdir(){
  if(!hazirMi())return;
  document.querySelectorAll("iframe.yazici").forEach(x=>x.remove());
  const c=belgeKur();c.className="yazici";
  setTimeout(()=>{c.contentWindow.focus();c.contentWindow.print()},250)}
/* Gerçek dijital PDF: metin seçilebilir ve aranabilir */
function pdfTanim(f,rows){
  const cizgi={hLineWidth:()=>.6,vLineWidth:()=>.6,paddingLeft:()=>4,paddingRight:()=>4,paddingTop:()=>2,paddingBottom:()=>2};
  const yok={hLineWidth:()=>0,vLineWidth:()=>0},dead=f.olum==="Ölü",G=523;
  const h=t=>({text:t,bold:true,alignment:"center",fillColor:"#ededed"});
  const bolum=t=>({stack:[{text:t,bold:true,fontSize:11,characterSpacing:1.5,alignment:"center"},{canvas:[{type:"line",x1:0,y1:2,x2:G,y2:2,lineWidth:.8}]}],margin:[0,7,0,4]});
  const tablo=(T,govde)=>({fontSize:8,layout:cizgi,table:{headerRows:1,dontBreakRows:true,widths:T.w.map(w=>w/10466*G-8.7),body:[T.h.map(h),...govde]}});
  const tcSatir=[{text:[{text:"T.C. Kimlik No: ",bold:true},f.tc],colSpan:3},{},{},{text:[{text:"Cinsiyet: ",bold:true},f.cins,...(dead?[{text:"   Ölüm tarihi: ",bold:true},f.olumT]:[])],colSpan:2},{}];
  const foto={table:{widths:[89],heights:[121],body:[[{text:dead?"MALİK\nÖLÜDÜR.":"Maliğin fotoğrafı\neklenip muhtarlık\nmührü basılacaktır.",bold:true,fontSize:8,alignment:"center",margin:[0,dead?48:44,0,0]}]]},layout:cizgi,width:99};
  const P=paragraphs(f,rows,f.adv).map(p=>p.li
    ?{columns:[{width:14,text:p.t.slice(0,p.t.indexOf(" "))},{width:"*",text:p.t.slice(p.t.indexOf(" ")+1),alignment:"justify"}],margin:[14,5,0,0]}
    :{text:p.t,alignment:"justify",leadingIndent:28,margin:[0,5,0,0]});
  const imza=(a,n,alt)=>({stack:[a,{text:n||"……………………",margin:[0,22,0,0]},{text:alt||"",fontSize:8.5,margin:[0,3,0,0]}],alignment:"center"});
  const son={unbreakable:true,stack:[...P.splice(-2),{columns:[imza("Muhtar",f.sig[0]),imza("Aza",f.sig[1]),imza("Aza",f.sig[2]),imza("Kaymakamlık Onayı","","..../..../20....")],margin:[0,16,0,0]}]};
  return{pageSize:"A4",pageMargins:[36,46,36,40],info:{title:"İlmühaber – "+f.bn,creator:"İlmühaber Studio"},
    defaultStyle:{font:"Times",fontSize:10.5,lineHeight:1.08},
    header:()=>({margin:[36,20,36,0],stack:[{text:"Başvuru No: "+f.bn,bold:true,fontSize:10,alignment:"right"},{canvas:[{type:"line",x1:0,y1:2,x2:G,y2:2,lineWidth:.8}]}]}),
    footer:(s,t)=>({text:`Başvuru No: ${f.bn}  ·  Sayfa ${s} / ${t}`,alignment:"center",fontSize:8,margin:[0,16,0,0]}),
    content:[{columns:[{text:"İLMÜHABER",bold:true,fontSize:22,characterSpacing:6,alignment:"center",margin:[0,50,0,0]},foto]},
      bolum("NÜFUS KAYIT ÖRNEĞİ"),tablo(NUFUS,[NUFUS.v(f).map(v=>v||""),tcSatir]),
      bolum("TAPU KAYIT ÖRNEĞİ"),tablo(TAPU,rows.map(r=>TAPU.v(r,f).map(v=>v||""))),...P,son]};
}
/* Gerçek Times New Roman bilgisayardan okunur (Chrome/Edge izin sorar); PDF'in içine gömülür */
let gercekTimes=null;
const b64=blob=>new Promise((ok,hata)=>{const r=new FileReader();r.onload=()=>ok(r.result.split(",")[1]);r.onerror=hata;r.readAsDataURL(blob)});
async function timesOku(){
  if(gercekTimes||!window.queryLocalFonts)return gercekTimes;
  try{
    const ad=["TimesNewRomanPSMT","TimesNewRomanPS-BoldMT"],liste=await queryLocalFonts({postscriptNames:ad});
    const[n,k]=ad.map(a=>liste.find(x=>x.postscriptName===a));
    if(n&&k)gercekTimes={"Regular.ttf":await b64(await n.blob()),"Bold.ttf":await b64(await k.blob())};
  }catch(e){console.warn("Times New Roman okunamadı",e)}
  return gercekTimes}
async function pdfIndir(){
  if(!hazirMi())return;
  if(!window.pdfMake)return toast("PDF kütüphanesi yüklenemedi; bağlantıyı kontrol edip sayfayı yenileyin",1);
  const f=F(),b=$("pdf2");b.disabled=true;
  try{
    /* Büyük yazı tipi dosyaları yalnızca PDF istenince yüklenir */
    await jsYukle("js/times.js").catch(()=>{});
    const times=typeof TIMES_FONT==="object"?TIMES_FONT:await timesOku();
    if(!times)await jsYukle("js/font.js");
    pdfMake.vfs=times||PDF_FONT;pdfMake.fonts={Times:{normal:"Regular.ttf",bold:"Bold.ttf",italics:"Regular.ttf",bolditalics:"Bold.ttf"}};
    const L=Object.entries(mahGrup(usable()));
    for(const[m,rows]of L){
      pdfMake.createPdf(pdfTanim(f,rows)).download([slug(f.bn),slug(f.ad)||"malik",...(L.length>1?[slug(m)]:[]),"ilmuhaber"].join("_")+".pdf");
      if(L.length>1)await new Promise(r=>setTimeout(r,700))}
    toast(times?"PDF Times New Roman ile indiriliyor":"Benzer yazı tipi kullanıldı. Times New Roman için times-kur.bat dosyasını bir kez çalıştırın",!times)}
  catch(x){console.error(x);toast("PDF oluşturulamadı: "+x.message,1)}
  b.disabled=false;
}
const yuklenen={};
const jsYukle=src=>yuklenen[src]||(yuklenen[src]=new Promise((ok,hata)=>{const s=document.createElement("script");s.src=src;s.onload=ok;s.onerror=()=>{delete yuklenen[src];s.remove();hata(Error(src+" yüklenemedi"))};document.body.appendChild(s)}));
$("yazdir").onclick=yazdir;$("pdf2").onclick=pdfIndir;
addEventListener("keydown",e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="p"){e.preventDefault();yazdir()}});
