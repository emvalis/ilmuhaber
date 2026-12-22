/* ---------- PDF ---------- */
const SKIP=new Set(["İli","İlçesi","Mahalle/Köy","CiltNo","Aile","Sıra","No","BSN","Cinsiyet","Yakınlık","Derecesi","TCKimlikNo","Adı","Soyadı","Baba","Anne","Doğum","Yeri","ve","Medeni","Tescil","Nüfus","Olay","Bilgisi","Cüzdanı","Seri","Tarihi","Hali","Dini","TAPU","VE","KADASTRO","ÇALIŞMALARINDA","KULLANILMAK","ÜZERE","MERNİS","SİSTEMİNDEN","ALINMIŞTIR.","ALIMIŞTIR.","Kullanıcı:","Kendisi","Erkek","Kadın","/","Sayfa:"]);
async function handlePDF(file){
  if(!file)return;if(!window.pdfjsLib)return msg("pdfSt","err","PDF kütüphanesi yüklenemedi. İnternet bağlantınızı kontrol edip sayfayı yenileyin.");$("pdfZone").classList.remove("ok");$("c1").classList.remove("done");msg("pdfSt","warn","PDF okunuyor…");
  try{
    if(!/\.pdf$/i.test(file.name)&&file.type!=="application/pdf")throw Error("Seçtiğiniz dosya PDF değil. e-Devlet’ten indirdiğiniz “Nüfus Kayıt Örneği” PDF’sini seçin.");
    if(file.size>10485760)throw Error("Dosya 10 MB’tan büyük; yanlış dosya olabilir.");
    const buf=await file.arrayBuffer();
    if(String.fromCharCode(...new Uint8Array(buf.slice(0,5)))!=="%PDF-")throw Error("Dosya bozuk veya gerçek bir PDF değil.");
    let pdf;try{pdf=await pdfjsLib.getDocument({data:buf,isEvalSupported:false}).promise}catch(e){throw Error(e&&e.name==="PasswordException"?"PDF şifreli. Şifresiz bir kopya yükleyin.":"PDF açılamadı, dosya bozuk olabilir.")}
    const ct=await(await pdf.getPage(1)).getTextContent();
    const W=ct.items.filter(i=>i.str.trim()).map(i=>({s:i.str.trim(),x:i.transform[4],y:i.transform[5]}));
    if(!W.length)throw Error("PDF’de okunabilir metin yok (taranmış görüntü olabilir). e-Devlet’ten indirilen orijinal PDF’yi yükleyin.");
    const all=W.map(w=>w.s).join(" ").toLocaleUpperCase("tr");
    if(!/N[ÜU]FUS|MERN[İI]S|KAYIT/.test(all))throw Error("Bu PDF bir Nüfus Kayıt Örneği değil gibi görünüyor. Portal › Kişi › Nüfus Kayıt Örneği (Tapu ve Kadastro amaçlı) belgesini yükleyin.");
    const tcW=W.find(w=>/^\d{11}$/.test(w.s));
    if(!tcW)throw Error("PDF’de 11 haneli T.C. kimlik numarası bulunamadı; belge farklı biçimde olabilir.");
    const vx=tcW.x,ex=vx-45,ty=tcW.y;
    const pick=(y0,y1,rx,tx,f)=>W.filter(w=>w.y>=y0&&w.y<y1&&Math.abs(w.x-rx)<=tx&&(!f||(!SKIP.has(w.s)&&!DATE.test(w.s)&&!/^\d+$/.test(w.s)&&!/^(Seri:|No:|Evlenme:|Boşanma:|Son|Geçerlilik|Tarih:|Kullanıcı:|Sayfa:|NÜFUS|KAYIT|ÖRNEĞİ)/.test(w.s)))).sort((a,b)=>b.y-a.y).map(w=>w.s).join(" ");
    const dW=W.find(w=>Math.abs(w.y-(ty+340))<=20&&Math.abs(w.x-vx)<=25&&DATE.test(w.s));
    const oW=W.find(w=>w.s.indexOf("Ölüm:")===0);let od="Hayatta",ot="";
    if(oW){const m=oW.s.match(/Ölüm:([^-]+)-/);if(m&&m[1]!==".."&&/^\d/.test(m[1])&&oW.s.indexOf("Açık")<0){ot=m[1];od="Ölü"}}
    const V={tc:tcW.s,ad:[pick(ty+56,ty+86,vx,25),pick(ty+126,ty+156,vx,25)].filter(Boolean).join(" "),baba:pick(ty+208,ty+238,vx,25),anne:pick(ty+261,ty+291,vx,25),dogum:dW?dW.s:"",
      il:pick(60,140,ex,30,1),ilce:pick(230,305,ex,35,1).replace(/\bMerkez\b/g,"").trim(),mah:pick(460,495,ex,15,1),cilt:pick(668,692,ex,15),sira:pick(762,785,ex,15)};
    const names={ad:"Ad Soyad",baba:"Baba adı",anne:"Anne adı",dogum:"Doğum tarihi",il:"İl",ilce:"İlçe",mah:"Mahalle",cilt:"Cilt no",sira:"Sıra no"},miss=[];
    Object.keys(V).forEach(k=>{$("f_"+k).value=V[k]||"";if(!V[k]&&names[k]){miss.push(names[k]);mark("f_"+k,1)}else mark("f_"+k,0)});
    $("f_olum").value=od;$("f_olumT").value=ot;olumTog();
    const warn=[];if(miss.length>=5)warn.push("Birçok alan okunamadı; PDF biçimi beklenenden farklı olabilir. Tüm alanları kontrol edin.");else if(miss.length)warn.push("Okunamayan alanlar elle doldurulmalı: "+miss.join(", "));
    if(!tcOk(V.tc))warn.push("T.C. kimlik numarası doğrulama algoritmasına uymuyor; PDF’den yanlış okunmuş olabilir.");
    $("pdfZone").classList.add("ok");$("c1").classList.add("done");
    warn.length?msg("pdfSt","warn","✓ "+file.name+" okundu, ancak kontrol gerekli:",warn):msg("pdfSt","ok","✓ "+file.name+" okundu. Bilgileri gözden geçirin.");
    cross();upd();
  }catch(e){msg("pdfSt","err","✗ "+e.message);toast(e.message,1)}
}
function cross(){ /* PDF T.C. ile Excel malikini eşleştir */
  if(!exRows||!maliks.length)return;const tc=g("f_tc"),ad=nk(g("f_ad")),baba=nk(g("f_baba"));
  let m=maliks.find(x=>x.tc&&x.tc===tc),ayni=[];
  if(!m&&ad){
    ayni=maliks.filter(x=>nk(tapuSplit(x.ad).ad)===ad); /* ":" öncesi */
    if(ayni.length>1){const b=ayni.filter(x=>nk(tapuSplit(x.ad).baba)===baba);if(b.length)ayni=b}
    if(ayni.length===1)m=ayni[0];
  }
  if(m){$("malik").value=m.k;renderParcels();if(m.tc&&tc&&m.tc!==tc)toast("Dikkat: malik adla eşleşti ama Excel’deki T.C. PDF’dekinden farklı",1)}
  else if(maliks.length>1){$("malik").value="";renderParcels()}
  else if(ayni.length>1)toast("Uyarı: Aynı adda birden fazla malik var, listeden seçin",1);
  else if(tcOk(tc)||ad)toast("Uyarı: PDF’deki kişi Excel’deki hiçbir malikle eşleşmiyor",1);
}

/* ---------- Excel ---------- */
let exRows=null,maliks=[],S={};
const CAN={mah:"Taşınmazın Mahallesi",ada:"Ada",parsel:"Parsel",cins:"Taşınmazın Cinsi",pay:"Pay",payda:"Payda",alan:"Hisse Karşılığı Alan",mal:"Zemin Hisse Maliği",tc:"TCKimlikNo"};
function excelGoster(){
    $("malik").innerHTML=(maliks.length>1?'<option value="">— Malik seçiniz —</option>':"")+maliks.map(m=>`<option value="${esc(m.k)}">${m.tc?esc(m.tc)+" — ":""}${esc(m.ad)}</option>`).join("");$("malikW").hidden=false;
    const cols=["mah","ada","parsel","cins","mal"];
    $("exPrev").innerHTML=`<div class="tbl"><table><thead><tr>${cols.map(c=>"<th>"+esc(CAN[c])+"</th>").join("")}</tr></thead><tbody>${exRows.slice(0,5).map(o=>"<tr>"+cols.map(c=>"<td>"+esc(o[c]||"—")+"</td>").join("")+"</tr>").join("")}</tbody></table><div class="ft">İlk ${Math.min(5,exRows.length)} / toplam ${exRows.length} satır</div></div>`;
    $("exZone").classList.add("ok");$("c2").classList.add("done");
}
function handleEx(file){
  if(!file)return;if(!window.XLSX)return msg("exSt","err","Excel kütüphanesi yüklenemedi. İnternet bağlantınızı kontrol edip sayfayı yenileyin.");msg("exSt","warn","Excel okunuyor…");
  const fail=m=>{exRows=null;$("exZone").classList.remove("ok");$("c2").classList.remove("done");$("malikW").hidden=true;$("exPrev").innerHTML="";msg("exSt","err","✗ "+m);toast(m,1);renderParcels();upd()};
  if(!/\.(xlsx|xls|csv)$/i.test(file.name))return fail("Dosya türü desteklenmiyor. .xlsx, .xls veya .csv seçin.");
  if(file.size>15728640)return fail("Dosya 15 MB’tan büyük; yanlış dosya olabilir.");
  const r=new FileReader();r.onerror=()=>fail("Dosya okunamadı.");
  r.onload=e=>{try{
    let wb;try{const u=e.target.result;
    if(/\.csv$/i.test(file.name)){let t;try{t=new TextDecoder("utf-8",{fatal:true}).decode(u)}catch(x){t=new TextDecoder("windows-1254").decode(u)}wb=XLSX.read(t,{type:"string",raw:true})}
    else wb=XLSX.read(u,{type:"array"})}catch(x){return fail("Dosya bozuk veya geçerli bir Excel değil.")}
    if(!wb.SheetNames.length)return fail("Excel’de hiç sayfa yok.");
    let hit=null;
    for(const sn of wb.SheetNames){const all=XLSX.utils.sheet_to_json(wb.Sheets[sn],{header:1,defval:"",raw:false});
      for(let i=0;i<Math.min(all.length,40);i++){const h=all[i].map(nk);if(h.includes(nk(CAN.mal))){hit={all,i,h,sn};break}}if(hit)break}
    if(!hit)return fail("Gerekli “Zemin Hisse Maliği” sütunu bulunamadı. Bu dosya özel sorgu Excel’i olmayabilir.")
    const ix={},warn=[];Object.keys(CAN).forEach(k=>{ix[k]=hit.h.indexOf(nk(CAN[k]))});
    const noc=Object.keys(CAN).filter(k=>ix[k]<0).map(k=>CAN[k]);if(noc.length)warn.push("Sütun yok, boş kalacak: "+noc.join(", "));
    let badTc=0,noAP=0,noTc=0;exRows=[];
    hit.all.slice(hit.i+1).forEach(row=>{const o={};Object.keys(CAN).forEach(k=>{o[k]=ix[k]>=0?String(row[ix[k]]==null?"":row[ix[k]]).trim():""});o.tc=num(o.tc);
      if(!o.mal)return;
      if(o.tc==="0"||!/^\d{11}$/.test(o.tc)){if(o.tc&&o.tc!=="0")badTc++;o.tc=""}
      o.k=o.tc||"n:"+nk(o.mal);if(!o.tc)noTc++;
      if(!num(o.ada)&&!num(o.parsel))noAP++;exRows.push(o)});
    if(badTc)warn.push(badTc+" satırda T.C. numarası geçersiz olduğundan boş sayıldı.");if(noAP)warn.push(noAP+" satırda ada/parsel boş.");
    if(!exRows.length)return fail("Excel’de kullanılabilir malik satırı bulunamadı.");
    /* T.C.'si boş satır, aynı malik ifadesinde tek bir T.C. varsa o kişiye bağlanır */
    exRows.forEach(o=>{if(o.tc)return;const t=[...new Set(exRows.filter(x=>x.tc&&nk(x.mal)===nk(o.mal)).map(x=>x.tc))];if(t.length===1)o.k=o.tc=t[0]});
    exRows.forEach((o,i)=>o._i=i);S={};const sn={};maliks=[];
    exRows.forEach(o=>{if(!sn[o.k]){sn[o.k]=1;maliks.push({k:o.k,tc:o.tc,ad:o.mal})}});
    excelGoster();
    const t="✓ "+file.name+" · "+exRows.length+" taşınmaz, "+maliks.length+" malik"+(noTc?" · "+noTc+" satırda T.C. boş (malik adıyla eşleştirilir)":"");warn.length?msg("exSt","warn",t+" — dikkat:",warn):msg("exSt","ok",t);
    cross();renderParcels();upd();
  }catch(err){fail("Excel işlenemedi: "+err.message)}};
  r.readAsArrayBuffer(file);
}

/* ---------- Yardımcılar ---------- */
const fmtAP=(a,p)=>{a=num(a);p=num(p);const A=a&&a!=="0"?a:"",P=p&&p!=="0"?p:"";return A&&P?A+"/"+P:A||P};
const fmtH=(p,d)=>{p=num(p);d=num(d);return p&&d?p+"/"+d:""};
function sfx(name,k){const w=String(name).trim().split(/\s+/).pop().toLocaleLowerCase("tr"),V="aıoueiöüâîû";if(!w)return"";let lv="";
  for(let i=w.length-1;i>=0;i--)if(V.includes(w[i])){lv=w[i];break}
  const last=w[w.length-1],ev=V.includes(last),bk="aıouâû".includes(lv),h="aıâ".includes(lv)?"ı":"eiî".includes(lv)?"i":"ouû".includes(lv)?"u":"ü";
  if(k==="dat")return"’"+(ev?"y":"")+(bk?"a":"e");if(k==="gen")return"’"+(ev?"n":"")+h+"n";
  return"’"+("fstkçşhp".includes(last)?"t":"d")+(bk?"a":"e")+"n"}
function selRows(){if(!exRows)return[];const sel=$("malik").value;if(maliks.length>1&&!sel)return[];const key=sel||(maliks[0]&&maliks[0].k);
  const mn=(a,b)=>String(a.mah).localeCompare(b.mah,"tr")||(parseInt(a.ada)||0)-(parseInt(b.ada)||0)||(parseInt(a.parsel)||0)-(parseInt(b.parsel)||0);
  return exRows.filter(r=>r.k===key).sort(mn)}
const usable=()=>{const adv=$("mAdv").classList.contains("on");return selRows().filter(r=>!adv||st(r._i).inc)};
function F(){const f={};["ad","baba","anne","dogum","tc","il","ilce","mah","cilt","sira","cins","olum","olumT"].forEach(k=>f[k]=g("f_"+k));f.tapuD=g("tapuDog");f.bn=g("bn");f.sig=[g("s_m"),g("s_a1"),g("s_a2")];f.adv=$("mAdv").classList.contains("on");f.birlestir=$("anlatim").value==="akici";return f}

