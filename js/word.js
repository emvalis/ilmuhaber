/* ---------- Word ---------- */
async function buildDoc(rows,f){
  const D=docx,FN="Times New Roman",DX=D.WidthType.DXA,TW=10466;
  const run=(t,b,s,o)=>new D.TextRun({text:String(t||""),bold:!!b,size:s,font:FN,...(o||{})});
  const P=(r,o)=>new D.Paragraph({children:r,...(o||{})});
  const C=(r,sb,sa)=>P(r,{alignment:D.AlignmentType.CENTER,spacing:{before:sb||0,after:sa||0}});
  const L1={style:D.BorderStyle.SINGLE,size:4,color:"000000"},L0={style:D.BorderStyle.NONE,size:0,color:"FFFFFF"},bd=s=>({top:s,bottom:s,left:s,right:s});
  const cell=(ch,w,o)=>new D.TableCell({children:ch,width:{size:w,type:DX},margins:{top:35,bottom:35,left:80,right:80},verticalAlign:D.VerticalAlign.CENTER,...(o||{})});
  const row=(c,o)=>new D.TableRow({cantSplit:true,children:c,...(o||{})});
  const tbl=(cw,r)=>new D.Table({width:{size:TW,type:DX},columnWidths:cw,layout:D.TableLayoutType.FIXED,rows:r});
  const sh={type:D.ShadingType.CLEAR,fill:"EDEDED",color:"auto"};
  const hc=(t,w,s)=>cell([C([run(t,1,s)])],w,{shading:sh}),dead=f.olum==="Ölü",ch=[];
  const photo=dead?["MALİK","ÖLÜDÜR."]:["Maliğin fotoğrafı","eklenip muhtarlık","mührü basılacaktır."];
  const PW=1985,PH=2551; /* vesikalık 3,5 × 4,5 cm (1 cm = 567 twip) */
  ch.push(tbl([TW-PW,PW],[row([cell([C([run("İLMÜHABER",1,44,{characterSpacing:120})])],TW-PW,{borders:bd(L0)}),cell(photo.map(t=>C([run(t,1,16)])),PW,{borders:bd(L1),margins:{top:0,bottom:0,left:40,right:40}})],{height:{value:PH,rule:"exact"}})]));
  const bar=t=>P([run(t,1,22,{characterSpacing:40})],{alignment:D.AlignmentType.CENTER,keepNext:true,spacing:{before:110,after:50},border:{bottom:{style:D.BorderStyle.SINGLE,size:6,color:"000000",space:2}}});
  ch.push(bar("NÜFUS KAYIT ÖRNEĞİ"));
  const nw=NUFUS.w,nH=NUFUS.h,nV=NUFUS.v(f);
  ch.push(tbl(nw,[row(nH.map((h,i)=>hc(h,nw[i],17))),row(nV.map((v,i)=>cell([P([run(v,0,18)])],nw[i]))),
    row([cell([P([run("T.C. Kimlik No: ",1,18),run(f.tc,0,18)])],5400,{columnSpan:3}),cell([P([run("Cinsiyet: ",1,18),run(f.cins,0,18)].concat(dead?[run("   Ölüm tarihi: ",1,18),run(f.olumT,0,18)]:[]))],5066,{columnSpan:2})])]));
  ch.push(bar("TAPU KAYIT ÖRNEĞİ"));
  const tw=TAPU.w,tH=TAPU.h,tv=r=>TAPU.v(r,f);
  ch.push(tbl(tw,[row(tH.map((h,i)=>hc(h,tw[i],15)),{tableHeader:true})].concat(rows.map(r=>row(tv(r).map((v,i)=>cell([P([run(v,0,16)])],tw[i])))))));
  const ps=paragraphs(f,rows,f.adv);
  ps.forEach((p,i)=>ch.push(P([run(p.t,0,21)],{alignment:D.AlignmentType.JUSTIFIED,keepLines:true,keepNext:i>=ps.length-2,spacing:{before:i?80:150,line:259},indent:p.li?{left:567,hanging:284}:{firstLine:567}})));
  const sg=(a,n,b,w)=>cell([C([run(a,1,20)]),C([run("",0,20)],420),C([run(n||"……………………",0,20)]),C([run(b||"",0,17)],60)],w,{borders:bd(L0)});
  ch.push(P([],{spacing:{before:60}}));
  ch.push(tbl([2616,2616,2616,2618],[row([sg("Muhtar",f.sig[0],"",2616),sg("Aza",f.sig[1],"",2616),sg("Aza",f.sig[2],"",2616),sg("Kaymakamlık Onayı","","......../......../20....",2618)])]));
  const header=new D.Header({children:[P([run("Başvuru No: ",1,20),run(f.bn,1,20)],{alignment:D.AlignmentType.RIGHT,border:{bottom:{style:D.BorderStyle.SINGLE,size:6,color:"000000",space:3}}})]});
  const footer=new D.Footer({children:[P([run("Başvuru No: "+f.bn+"  ·  Sayfa ",0,16),new D.TextRun({children:[D.PageNumber.CURRENT],size:16,font:FN}),run(" / ",0,16),new D.TextRun({children:[D.PageNumber.TOTAL_PAGES],size:16,font:FN})],{alignment:D.AlignmentType.CENTER})]});
  return D.Packer.toBlob(new D.Document({title:"İlmühaber – "+f.bn,creator:"İlmühaber Studio",styles:{default:{document:{run:{font:FN,size:21}}}},
    sections:[{properties:{page:{size:{width:11906,height:16838},margin:{top:900,bottom:800,left:720,right:720,header:400,footer:350}}},headers:{default:header},footers:{default:footer},children:ch}]}));
}

