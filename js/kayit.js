/* ---------- Otomatik kayıt (localStorage) ve sıfırlama ---------- */
(()=>{
  const ANAHTAR="emv-ilm-veri";
  const alanlar=[...document.querySelectorAll(".col input[type=text][id],.col select[id]")].filter(el=>el.id!=="malik");
  let silindi=false,uyarildi=false,hazir=false;
  /* Tarayıcının kendi form geri yüklemesi sıfırlamayı bozmasın */
  document.querySelectorAll("input,select").forEach(el=>el.setAttribute("autocomplete","off"));

  function kaydet(){
    if(silindi||!hazir)return;
    const veri={alan:Object.fromEntries(alanlar.map(el=>[el.id,el.value])),adv:$("mAdv").classList.contains("on"),
      pdf:$("pdfZone").classList.contains("ok"),exRows,maliks,S,malik:exRows?$("malik").value:""};
    try{localStorage.setItem(ANAHTAR,JSON.stringify(veri))}
    catch(e){if(!uyarildi){uyarildi=true;toast("Veriler tarayıcıya kaydedilemedi (depolama dolu veya kapalı)",1)}}
  }
  function yukle(){
    let v;try{v=JSON.parse(localStorage.getItem(ANAHTAR))}catch(e){}
    if(!v||!v.alan)return;
    alanlar.forEach(el=>{if(typeof v.alan[el.id]==="string")el.value=v.alan[el.id]});
    olumTog();
    if(v.pdf){$("pdfZone").classList.add("ok");$("c1").classList.add("done")}
    if(Array.isArray(v.exRows)&&v.exRows.length){
      exRows=v.exRows;maliks=v.maliks||[];S=v.S||{};
      excelGoster();$("malik").value=v.malik||(maliks.length>1?"":maliks[0].k);
      msg("exSt","warn","Kayıtlı Excel verisi geri yüklendi ("+exRows.length+" satır).");
    }
    setMode(!!v.adv);
  }
  try{yukle()}catch(e){console.error(e);try{localStorage.removeItem(ANAHTAR)}catch(x){}}
  hazir=true;

  /* Her güncellemede kaydet; PDF ve Excel okumaları da upd() çağırır */
  const eski=upd;upd=function(){eski();kaydet()};upd.ready=true;
  ["input","change","click"].forEach(n=>document.addEventListener(n,kaydet));
  addEventListener("pagehide",kaydet);

  const b=$("sifirla"),yazi=b.querySelector("span");let sayac;
  b.onclick=()=>{
    if(!b.dataset.emin){b.dataset.emin=1;yazi.textContent="Emin misiniz?";sayac=setTimeout(()=>{delete b.dataset.emin;yazi.textContent="Sıfırla"},3000);return}
    clearTimeout(sayac);silindi=true;
    try{localStorage.removeItem(ANAHTAR)}catch(e){}
    scrollTo(0,0);location.reload();
  };
})();
