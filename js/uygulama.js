function upd(){
  const f=F(),rows=usable(),ok=(id,v)=>{const el=$(id),was=el.classList.contains("ok");el.classList.toggle("ok",!!v);if(v&&!was&&upd.ready)snd.play("check")};
  ok("k0",f.bn);ok("k1",f.ad&&tcOk(f.tc));ok("k2",exRows&&rows.length);ok("k3",f.sig.some(Boolean));
  const sv=[f.bn,f.ad&&tcOk(f.tc),exRows&&rows.length,exRows&&rows.length&&f.ad,f.sig.some(Boolean)];document.querySelectorAll(".steps li").forEach((li,i)=>li.classList.toggle("ok",!!sv[i]));
  /* İmza adları isteğe bağlı: yüzdeye katılmaz */
  const pc=sv.slice(0,4).filter(Boolean).length*25,tamam=sv[0]&&sv[1]&&sv[2];$("pct").textContent=pc+"%";$("pbar").style.width=pc+"%";$("hpct").textContent=pc+"%";$("hprog").style.width=pc+"%";root.style.setProperty("--pv",pc);$("dpct").textContent=pc+"%";$("dock").classList.toggle("ready",!!tamam);document.querySelector(".dock-t small").textContent=pc===100?"Her şey hazır, indirebilirsiniz":"Eksikleri tamamla, sonra indir";
  const head=`<div class="no">${f.bn?"Başvuru No: "+esc(f.bn):"Başvuru No: …"}</div><div class="top"><h3>İLMÜHABER</h3><div class="pbox">${f.olum==="Ölü"?"MALİK<br>ÖLÜDÜR.":"Maliğin fotoğrafı<br>eklenip muhtarlık<br>mührü basılacaktır."}</div></div>`;
  if(!rows.length||!f.ad){$("prev").innerHTML=head+'<p class="e">Kişi bilgilerini girip Excel’den malik seçince metin burada görünür.</p>';return}
  const bas=t=>`<div class="bolum">${t}</div>`,dead=f.olum==="Ölü";
  const tb=(T,satirlar,ek="")=>`<table class="pt-t"><colgroup>${T.w.map(x=>`<col style="width:${(x/104.66).toFixed(2)}%">`).join("")}</colgroup><tr>${T.h.map(x=>"<th>"+x+"</th>").join("")}</tr>${satirlar.map(a=>"<tr>"+a.map(x=>"<td>"+esc(x)+"</td>").join("")+"</tr>").join("")}${ek}</table>`;
  const tcSatir=`<tr><td colspan="3"><b>T.C. Kimlik No: </b>${esc(f.tc)}</td><td colspan="2"><b>Cinsiyet: </b>${esc(f.cins)}${dead?` &nbsp; <b>Ölüm tarihi: </b>${esc(f.olumT)}`:""}</td></tr>`;
  $("prev").innerHTML=head+bas("NÜFUS KAYIT ÖRNEĞİ")+tb(NUFUS,[NUFUS.v(f)],tcSatir)+bas("TAPU KAYIT ÖRNEĞİ")+tb(TAPU,rows.map(r=>TAPU.v(r,f)))+paragraphs(f,rows,f.adv).map(p=>`<p class="${p.li?"li":""}">${esc(p.t)}</p>`).join("")+`<div class="imza">${["Muhtar","Aza","Aza"].map((u,i)=>`<div>${u}<br><br>${esc(f.sig[i]||"……………")}</div>`).join("")}<div>Kaymakamlık Onayı<br><br>..../..../20....</div></div>`;
}
function setMode(adv){$("mAdv").classList.toggle("on",adv);$("mGen").classList.toggle("on",!adv);$("adv").hidden=!adv;$("mHint").hidden=adv;if(adv)renderParcels();upd()}
$("mGen").onclick=()=>setMode(false);$("mAdv").onclick=()=>setMode(true);
$("malik").onchange=()=>{renderParcels();upd()};
document.querySelectorAll("#c0 input,#c1 input,#c1 select,#c3 input,#c4 input").forEach(el=>el.addEventListener("input",()=>{el.classList.remove("bad");upd()}));
setMode(false);upd.ready=true;

