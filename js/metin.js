/* ---------- İlmühaber metin motoru ---------- */
const L2={ad:"adı-soyadı",baba:"baba adı",anne:"anne adı",dogum:"doğum tarihi",tc:"T.C. kimlik numarası"};
const jn=a=>a.length<2?a.join(""):a.slice(0,-1).join(", ")+" ve "+a[a.length-1];
const buyuk=s=>s.charAt(0).toLocaleUpperCase("tr")+s.slice(1);
function mahOf(m){m=String(m||"").trim();const x=m.replace(/\s+mah(?:\.?si|allesi|\.)?\.?$/i,"");if(x===m)return m;return x+" "+(x===x.toLocaleUpperCase("tr")?"MAHALLESİ":"Mahallesi")}

/* Aynı mahalle, ada ve cinsteki parseller tek ifadede: "170 ada 5 ve 7 parsel (Arsa)" */
function parselListesi(rows){
  const mah=new Map();
  rows.forEach(r=>{const m=mahOf(r.mah),A=num(r.ada),p=num(r.parsel),ada=A&&A!=="0"?A:"",cins=r.cins||"",key=ada+"|"+cins;
    if(!mah.has(m))mah.set(m,new Map());const g=mah.get(m);if(!g.has(key))g.set(key,{ada,cins,p:[]});
    if(p&&p!=="0"&&!g.get(key).p.includes(p))g.get(key).p.push(p)});
  return jn([...mah].map(([m,g])=>(m?m+" ":"")+jn([...g.values()].map(x=>[x.ada?x.ada+" ada":"",x.p.length?jn(x.p)+" parsel":"",x.cins?"("+x.cins+")":""].filter(Boolean).join(" ")))));
}
/* Aynı yanlışlara ve aynı açıklamaya sahip parseller tek grup olur */
function grupla(rows,birlestir){
  const G=new Map();
  rows.forEach(r=>{const s=st(r._i),on=KEYS.map(k=>k[0]).filter(k=>s.k[k].on);
    const key=birlestir?JSON.stringify([on.map(k=>[k,s.k[k].v]),s.note]):r._i;
    if(!G.has(key))G.set(key,{rows:[],on,s});G.get(key).rows.push(r)});
  return[...G.values()];
}
function hata(s,on){
  if(!on.length)return"malikin kimlik bilgileri eksik veya hatalı olarak tescil edilmiştir";
  const yanlis=on.filter(k=>s.k[k].v).map(k=>`${L2[k]} “${s.k[k].v}” olarak yanlış yazılmış`),eksik=on.filter(k=>!s.k[k].v).map(k=>L2[k]);
  if(!eksik.length)return"malikin "+jn(yanlis)+"tır";
  if(!yanlis.length)return`malikin ${jn(eksik)} hiç yazılmamıştır`;
  return`malikin ${jn(yanlis)}, ${jn(eksik)} ise hiç yazılmamıştır`;
}
function grupCumlesi(g,f){
  const adet=g.rows.length;
  let t=`${parselListesi(g.rows)} sayılı ${adet>1?"taşınmazların tapu kayıtlarında":"taşınmazın tapu kaydında"} ${hata(g.s,g.on)}.`;
  if(g.on.length)t+=` ${g.on.length>1?"Doğru bilgiler":"Doğru bilgi"} ise ${jn(g.on.map(k=>`${L2[k]} “${f[k]||"…"}”`))} şeklindedir.`;
  const n=g.s.note.replace(/[.\s]+$/,"");if(n)t+=` ${buyuk(n)}.`;
  return t;
}
function paragraphs(f,rows,adv){
  const cok=rows.length>1,dead=f.olum==="Ölü",ev=f.cins==="Kadın"?"kızı":"oğlu",B=f.baba,A=f.anne;
  const tas=cok?"taşınmazlar":"taşınmaz",son=A||B;
  const par=son?`${B&&A?B+" ile "+A:son}${sfx(son,"gen")} ${ev}`:"";
  const kisi=`nüfus kayıt örneği yukarıda yer alan ${f.ad}${par?` (${par})`:""} adına kayıtlı`;
  const P=[{t:`Kadastro/tapulama çalışmaları sonucunda tespiti kesinleşen; kütük, pafta ve diğer kanıtlayıcı belgeleri Tapu Sicil Müdürlüğüne devredilen yukarıdaki ${cok?"taşınmazlara":"taşınmaza"} ait kayıt hatalarının, tahdit ve tespit işlemleri sırasında muhtar ve bilirkişi beyanlarına dayanılarak yapılan tescilden kaynaklandığı incelemelerimizden anlaşılmıştır.`}];
  if(!adv)P.push({t:`Yukarıda tapu kayıt bilgileri yazılı ${tas}, ${kisi} olup eksik veya hatalı kimlik bilgileriyle tespit ve tescil edilmiştir.`});
  else{
    const G=grupla(rows,f.birlestir);
    if(G.length===1)P.push({t:`Yukarıda belirtilen ${tas}, ${kisi}dır. Buna göre ${grupCumlesi(G[0],f)}`});
    else{
      P.push({t:`Yukarıda belirtilen taşınmazlar, ${kisi} olup tespit edilen eksik ve hatalı hususlar aşağıda açıklanmıştır:`});
      G.forEach((g,i)=>P.push({li:1,t:`${i+1}) ${grupCumlesi(g,f)}`}));
    }
  }
  const kim=`${f.dogum?f.dogum+" doğumlu, ":""}${f.tc?f.tc+" T.C. kimlik numaralı ":""}${f.ad}${sfx(f.ad,"dat")}`;
  const konu=cok?"taşınmazların tamamının":"taşınmazın";
  const giris=adv?`Yukarıda belirtilen ${konu} gerçekte`:`Yukarıda belirtilen ${konu}, kayıtlarda ${f.tapuD?f.tapuD+" doğumlu olarak ve ":""}eksik veya hatalı kimlik bilgileriyle tescil edilmiş olmasına rağmen, gerçekte`;
  const olum=dead?`; adı geçenin ${f.olumT||"…"} tarihinde vefat ettiğini, vefatına kadar ${tas} üzerinde malik sıfatıyla zilyet ve tasarruf sahibi olduğunu, vefatından sonra ise ${cok?"taşınmazların":"taşınmazın"} hâlen mirasçılarının zilyetliğinde ve tasarrufunda bulunduğunu`:"";
  P.push({t:`${giris} ${kim} ait olduğunu${olum} beyan ederiz.`});
  P.push({t:"Yapılacak düzeltme işleminden doğabilecek her türlü hukuki ve cezai sorumluluğun, aşağıda ad ve unvanları yazılı bizlere ait olacağını taahhüt ederiz. İşbu ilmühaber, ilgilisinin isteği üzerine tarafımızca düzenlenmiş, okunmuş ve imza altına alınmıştır."});
  return P.map(p=>({...p,t:p.t.replace(/\s+/g," ").trim()}));
}

/* ---------- Orijinal tablolar: önizleme ve Word ortak kullanır (genişlikler twip) ---------- */
const NUFUS={w:[2500,1500,1500,1400,3566],h:["Adı ve Soyadı","Baba adı","Ana adı","Doğum tarihi","İl / İlçe / Mahalle / Cilt / Hane No"],
  v:f=>[f.ad,f.baba,f.anne,f.dogum,[f.il,f.ilce,f.mah,f.cilt,f.sira].filter(Boolean).join(" / ")]};
const TAPU={w:[1700,1200,1300,900,1500,2166,1700],h:["MAHALLE / KÖY","ADA / PARSEL","MİKTARI","HİSSE","CİNSİ","MALİK","MALİKİN DOĞUM TARİHİ"],
  v:(r,f)=>[r.mah,fmtAP(r.ada,r.parsel),r.alan?r.alan+" m²":"",fmtH(r.pay,r.payda),r.cins,r.mal,f.tapuD]};
