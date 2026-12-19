/* FIAS · Motor de reuniones por código (sin IA).
   Decide qué dice cada parte, cuándo cede, cuándo cierra y cómo termina, usando los datos reales de la liga.
   Los textos viven en js/dialogos.js. Gemini ya NO interviene aquí: solo lee capturas.
   Script clásico: carga después de dialogos.js; las funciones globales de index.html (S, P, TM, TPN, ecm, value…) se leen al ejecutar. */
(()=>{
const NEG=["Renovación","Oferta","Propuesta de representante","Retención","Sueldo"],EXT=["Retención","Sueldo"],SIGN=["Renovación","Oferta","Propuesta de representante"];
const PF={ahorrador:[.92,.8],leal:[1.12,.92],impaciente:[1.02,.9],agresivo:[1.18,.86]};
const TEMP=["ambicioso","leal","orgulloso","prudente"];
const R=()=>typeof rnd=="function"?rnd():Math.random(),pk=a=>a[Math.floor(R()*a.length)],r1=n=>Math.round(n*10)/10,cl=(x,a,b)=>Math.max(a,Math.min(b,x)),fN=s=>String(s).split(" ")[0];
const norm=s=>String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9 ]/g," ").replace(/\s+/g," ").trim();
const temp=i=>TEMP[[...P[i][0]].reduce((a,c)=>(a*37+c.charCodeAt(0))>>>0,11)%4];
const pers=t=>typeof persona=="function"?persona(t):"leal";
const agente=i=>typeof hasAg=="function"&&hasAg(i);
const ASKS={ambicioso:["coche","dinero","tiempo"],leal:["apoyo","tiempo","datos"],orgulloso:["compa","coche","dinero","apoyo"],prudente:["datos","tiempo","apoyo"]};
const OKASK={"Accidentes":["datos","tiempo","coche","apoyo"],"Rendimiento":["coche","apoyo","tiempo","datos"],"Ultimátum":["coche","tiempo","datos"],"Duelo interno":["compa","apoyo"],"Cláusula":["datos","tiempo"],"Futuro":["tiempo","apoyo","datos"],"Felicitación":["coche","dinero"],"Evolución del coche":["coche","tiempo","apoyo"],"Queja":["apoyo","coche","compa","dinero"]};
const ASKT={coche:"mejoras en el coche",tiempo:"un plazo más amplio",datos:"datos de fiabilidad para evaluarlo",apoyo:"más respaldo del equipo",compa:"igualdad de trato con su compañero",dinero:"revisar su sueldo"};
const OBJ={"Accidentes":"terminar las próximas 3 carreras reduciendo daños","Rendimiento":"acercarse a lo que da el coche en las próximas 3 carreras","Ultimátum":"reaccionar en las próximas 3 carreras","Duelo interno":"respeto y limpieza con su compañero","Cláusula":"informarle cada ronda del estado de su cláusula","Futuro":"reabrir la conversación si mejoran sus números","Felicitación":"mantener la regularidad","Evolución del coche":"exprimir el coche y dar feedback al desarrollo","Queja":"atender su queja antes de la próxima ronda"};

/* ---------- condiciones y textos ---------- */
const ev=(c,fl)=>!c||c.split("&").every(x=>x[0]=="!"?!fl[x.slice(1)]:!!fl[x]);
const parse=e=>{const k=e.indexOf("|");return k>0&&/^[!a-zA-Z&]+$/.test(e.slice(0,k))?[e.slice(0,k),e.slice(k+1)]:["",e]};
const fill=(t,v)=>t.replace(/\{(\w+)\}/g,(a,k)=>v[k]??"");
function pick(m,key,arr,X){if(!arr||!arr.length)return null;if(X.sync)X.sync();
 const L=arr.map((e,k)=>{const[c,t]=parse(e);return{c,t,id:key+"#"+k}}).filter(x=>ev(x.c,X.fl));if(!L.length)return null;
 let fr=L.filter(x=>!m.u.includes(x.id));if(!fr.length)fr=L;const sp=fr.filter(x=>x.c),x=pk(sp.length&&R()<.75?sp:fr);m.u.push(x.id);
 const ps=x.t.split("//"),t=m.solo&&ps[1]?parse(ps[1].trim())[1]:ps[0];return fill(t.trim(),X.v)}

/* ---------- contexto: banderas y variables con los datos reales ---------- */
function ctx(t,i,c,m){const d=S.d[i],own=d.t==t,e=ecm(i),o=Math.round(over(i)),cla=P[i][8]||{},mate=mates(d.t).find(j=>j!=i),mo=(S.mo&&S.mo[i])||0,
 fan=typeof fans=="function"?fans(i).filter(k=>k!=t):[],dnf=d.r.filter((x,k)=>crash(i,k)).length,last=d.r[d.r.length-1],dc=CAR[t]-(S.snap&&S.snap[t]!=null?S.snap[t]:CAR[t]),
 df=mate!=null?avg(i)-avg(mate):0,txt=norm(c.k+" "+c.topic);
 const fl={own,ag:!m.solo,fans:fan.length>0,ecmAlto:e>=7.5,ecmBajo:e<5.5,sobreCoche:o>=2,bajoCoche:o<=-2,salida:!!(own&&cla.p&&rank(t)>cla.p),bajoClau:!!(cla.e&&e<cla.e),hasClau:!!(cla.p||cla.e),
  ult:!!(S.ult&&S.ult[i])||/ultim/.test(txt),dnf:dnf>=2,mejorCompa:df<=-3,peorCompa:df>=3,valorAlto:value(i)>d.s*1.15,sueldoAlto:d.s>value(i)*1.15,moPos:mo>0,moNeg:mo<0,
  topeJusto:m.max<=d.s*1.05+.2,gano:last==1,podio:last>0&&last<=3,cocheFuerte:CAR[t]>=40,cocheDebil:CAR[t]<=15,cocheSube:dc>=6,cocheBaja:dc<=-6,rot:!own&&buyout(i)>0};
 const ys=EXT.includes(c.k)?(m.hasta>d.f?"un contrato hasta la T"+m.hasta:"tu contrato actual hasta la T"+d.f):m.y+(m.y==1?" año":" años");
 const v={pn:fN(P[i][0]),jn:fN(TPN[t]),ag:m.solo?fN(P[i][0]):fN(AG(i)),s:f(m.s),d:f(m.dem),y:ys,v:f(value(i)),sal:f(d.s),ecm:e.toFixed(1),pos:Math.abs(o),car:CAR[t],mx:Math.max(...CAR),
  top:f(FOC[foco(t)]),eq:TM[t][0],clau:String(P[i][7]).replace(/[.\s]+$/,""),rot:f(buyout(i)),cmp:mate!=null?fN(P[mate][0]):"su compañero",fan:fan.slice(0,2).map(k=>TM[k][0]).join(" y "),hasta:d.f,n:3,dnf};
 const sync=()=>{v.s=f(m.s);v.d=f(m.dem);v.y=EXT.includes(c.k)?(m.hasta>d.f?"un contrato hasta la T"+m.hasta:"tu contrato actual hasta la T"+d.f):m.y+(m.y==1?" año":" años")};
 return{fl,v,e,mo,mate,own,d,sync}}

/* ---------- estado de la reunión (se guarda en la propia reunión: c.m) ---------- */
function estado(t,i,c){if(c.m&&c.m.v==2)return c.m;
 const d=S.d[i],own=d.t==t,p=pers(t),tp=temp(i),mo=(S.mo&&S.mo[i])||0,neg=NEG.includes(c.k),ext=EXT.includes(c.k),cla=P[i][8]||{},
 usado=mates(t).filter(k=>k!=i&&S.d[k].f>8).reduce((a,k)=>a+S.d[k].s,0)+S.deals.filter(x=>x.t==t&&x.p!=i).reduce((a,x)=>a+x.s,0),
 mx=r1(Math.max(.5,Math.min(FOC[foco(t)]-usado,value(i)*PF[p][0]))),dm=r1(Math.max(.5,Math.max(value(i),d.s*.9)*(1+(ecm(i)-6)*.03-mo*.04))),
 salida=!!(own&&cla.p&&rank(t)>cla.p),bajo=!!(cla.e&&ecm(i)<cla.e);
 let M=r1(Math.max(.5,mx*(bajo?.85:salida?1.08:1))),D=r1(Math.max(.5,dm*(salida?1.1:bajo?.92:1)));
 if(ext){const cap=Math.max(value(i)*1.5,d.s*1.3)*.97;M=r1(Math.min(cap,Math.max(M,d.s)));D=r1(Math.min(cap,Math.max(D,d.s*1.05)))}
 const hasta=ext?Math.min(11,d.f+(ecm(i)>=7?2:1)):null;
 return c.m={v:2,k:c.k,neg,ext,p,tp,max:M,dem:D,s:r1(Math.max(ext?d.s:.5,M*PF[p][1])),y:p=="ahorrador"?1:ecm(i)>=7?3:2,hasta,mo:0,ok:null,fin:null,rn:0,u:[],lv:[],acta:[],ask:null,cc:null,bono:false,firme:false,solo:!agente(i),blq:""}}

const bueno=(k,fl)=>k=="Felicitación"||(k=="Rendimiento"&&fl.sobreCoche)||(k=="Evolución del coche"&&fl.cocheSube)||(k=="Duelo interno"&&fl.mejorCompa);
function palanca(m,X,lado){const ks=Object.keys(DLG.palanca).filter(k=>!m.lv.includes(k+lado)&&DLG.palanca[k][lado].some(e=>ev(parse(e)[0],X.fl)));if(!ks.length)return null;const k=pk(ks);m.lv.push(k+lado);return DLG.palanca[k][lado]}

/* ---------- una ronda de reunión ---------- */
function ronda(t,i,c,rn,dicho){const m=estado(t,i,c);m.rn=Math.max(m.rn,rn);m.solo=!agente(i);const X=ctx(t,i,c,m),J=TPN[t],Pn=P[i][0],A=m.solo?Pn:AG(i),out=[],
 say=(who,key,arr)=>{const x=pick(m,key,arr,X);if(x)out.push(who+": "+x);return x};
 return(m.neg?negRonda:charlaRonda)(m,X,t,i,c,rn,dicho,J,Pn,A,say,out)}

function charlaRonda(m,X,t,i,c,rn,dicho,J,Pn,A,say,out){const k=c.k,q=norm(dicho),good=bueno(k,X.fl),short=k=="Felicitación",step=short&&rn>=2?4:Math.min(rn,4),mq=DLG.motivo;
 if(q){if(/gracias|perdon/.test(q)){m.mo++;say(Pn,"i1",DLG.gracias)}else if(/\bno\b|tonto|ridicul|absurd/.test(q)){m.mo--;say(Pn,"i2",DLG.molesto)}else if(/\?/.test(dicho))say(J,"i3",DLG.interv.pregunta)}
 if(step==1){say(J,"saludo",DLG.saludo[m.p]);say(J,"motivo",mq[k]||mq._);say(Pn,"reac",DLG.reac[m.tp][good?"bien":"mal"])}
 else if(step==2){say(J,"obj",DLG.objetivo[k]||DLG.objetivo._);
  const ok=OKASK[k]||Object.keys(ASKT).filter(a=>a!="dinero"||!X.fl.sueldoAlto);let a=(ASKS[m.tp]||[]).find(x=>ok.includes(x)&&(x!="compa"||X.mate!=null));m.ask=a||pk(ok);
  say(Pn,"pide"+m.ask,DLG.pide[m.ask]);
  const base={leal:.8,ahorrador:.4,impaciente:.5,agresivo:.4}[m.p],caro=m.ask=="dinero"||m.ask=="coche";m.cc=R()<base-(caro?(m.p=="ahorrador"?.25:.12):0)+(X.e-6)*.05+X.mo*.05+(good?.15:0);
  m.acta.push("objetivo: "+(OBJ[k]||"seguir en contacto"))}
 else if(step==3){const ask=m.ask||"apoyo";say(J,"resp",DLG[m.cc?"concede":"niega"][m.p]);m.mo+=m.cc?1:-1;say(Pn,"val",m.cc?DLG.gracias:DLG.molesto);m.acta.push(ASKT[ask]+(m.cc?": se lo concede":": no se lo concede"))}
 if(step>=4){const base=(good?1:-.5)+m.mo,tono=base>=1?"bien":base>-1?"neutro":"mal";m.fin=tono;m.mo=base;
  if(short){say(J,"obj",DLG.objetivo[k]);m.acta.push("objetivo: "+OBJ[k])}
  say(J,"cierre",DLG.cierre[tono]);say(Pn,"desp",DLG.despide[tono]);out.push("[FIN]")}
 return out.join("\n")}

function negRonda(m,X,t,i,c,rn,dicho,J,Pn,A,say,out){const k=c.k,q=norm(dicho),gap=()=>(m.dem-m.s)/m.dem;let roto=false;
 if(q){let hit=0;const h=()=>hit++;
  if(/mas dinero|subid|sube|mejora/.test(q)){h();m.s=r1(Math.min(m.max*1.08,m.s*1.08+.1));say(J,"i_mas",DLG.interv.mas)}
  else if(/menos dinero|baja|rebaja/.test(q)){h();m.dem=r1(m.dem*.93);say(A,"i_menos",DLG.interv.menos)}
  if(/(un )?ano mas|mas anos/.test(q)&&!m.ext){h();m.y=Math.min(4,m.y+1)}else if(/ano menos|menos anos/.test(q)&&!m.ext){h();m.y=Math.max(1,m.y-1)}
  if(/clausula/.test(q)){h();say(A,"i_cl",DLG.interv.clausula)}
  if(/bono|prima|incentivo/.test(q)){h();if(m.p!="ahorrador"&&!m.bono){m.bono=true;m.dem=r1(m.dem*.96);say(J,"i_bono",DLG.interv.bono.ok)}else say(J,"i_bono",DLG.interv.bono.no)}
  if(/ultima|definitiv|ultimo|final/.test(q)){h();m.firme=true;say(J,"i_ult",DLG.interv.ultima)}
  if(/otras ofertas|ofertas|rival/.test(q)){h();say(A,"i_of",DLG.interv.ofertas)}
  if(/ultimatum/.test(q)){h();m.mo--;m.dem=r1(m.dem*1.04);say(Pn,"i_mal",DLG.interv.mal.pil)}
  if(/gracias|perdon/.test(q)){h();m.mo++;m.dem=r1(m.dem*.97);say(Pn,"i_gr",DLG.interv.gracias.pil)}
  else if(/\bno\b|tonto|ridicul|absurd/.test(q)){h();m.mo--;roto=rn>=2;say(Pn,"i_mal",DLG.interv.mal.pil)}
  if(!hit&&/\?/.test(dicho))say(J,"i_preg",DLG.interv.pregunta)}
 const prop=k=="Propuesta de representante";
 if(rn==1){say(J,"saludo",DLG.saludo[m.p]);say(J,"motivo",DLG.motivo[k]);if(prop&&!m.solo)say(A,"pitch",DLG.pitch);
  say(J,"abre",DLG.abre[m.p]);say(Pn,"pil",DLG.piloto[X.own?"own":"ext"]);if(X.own&&R()<.5)say(Pn,"pilm",DLG.piloto[X.fl.moNeg?"moNeg":"moPos"]);
  if(!prop||m.solo){const lv=palanca(m,X,"a");say(A,"pide",DLG.pideAg);if(lv)say(A,"lva",lv)}
  return out.join("\n")}
 /* rondas siguientes: el jefe recibe la petición, defiende su cifra con un argumento distinto y mueve (o no) */
 say(J,"recibe",DLG.recibe[gap()>.12?"lejos":"cerca"]);const lb=palanca(m,X,"b");if(lb&&R()<.8)say(J,"lb",lb);
 const ya=m.firme,ns=r1(Math.min(Math.max(m.max,m.s),m.s+Math.max(0,m.dem-m.s)*(m.p=="ahorrador"?.3:.5)));
 if(ya||m.s>=m.max-.05||ns<=m.s+.04){say(J,ya?"firme2":"firme",DLG[ya?"firme2":"firme"][m.p]);m.firme=true}
 else{m.s=ns;say(J,"sube",DLG.sube[m.p]);m.dem=r1(m.dem*(m.p=="agresivo"?.97:.95))}
 let ok=!roto&&gap()<=(rn>=MAXR?.1:.03);
 if(ok&&SIGN.includes(k)&&S.ronda>=4){const w=blocked(t,i,m.s,m.y);if(w){m.blq=w.replace(/\.$/,"");ok=false}}
 const acaba=rn>=MAXR||roto||ok||(m.p=="impaciente"&&rn>=3);
 if(!acaba){const lv=palanca(m,X,"a");if(lv)say(A,"lva",lv);say(A,"contra",DLG.contra);if(rn==2&&R()<.5)say(Pn,"pil",DLG.piloto[X.own?"own":"ext"]);return out.join("\n")}
 /* final: acuerdo cordial, acuerdo ajustado, piden tiempo o ruptura */
 if(ok){m.ok=true;m.mo+=1;const cord=m.mo>=2||rn<=3||m.p=="leal",ps=DLG[cord?"okCordial":"okDura"];m.fin=cord?"cordial":"ajustado";
  say(A,"si",DLG.si);say(J,"ok",ps.jefe);if(m.bono)out.push(J+": Y añado el bono por objetivos que se habló, ligado a resultados.");say(Pn,"okp",ps.pil)}
 else if(m.blq){m.ok=false;m.fin="bloqueado";out.push(J+": Estamos de acuerdo en las cifras ("+f(m.s)+"), pero ahora no puedo formalizarlo: "+m.blq+".");say(A,"tm",DLG.tiempo.ag)}
 else if(gap()<=.2&&!roto){m.ok=false;m.fin="tiempo";say(J,"tj",DLG.tiempo.jefe);say(A,"tm",DLG.tiempo.ag)}
 else{m.ok=false;m.fin=(m.p=="agresivo"||m.p=="impaciente"||roto)?"hostil":"rompe";m.mo-=m.fin=="hostil"?2:1;say(J,"no",DLG.rompe[m.p]);say(A,"noa",DLG.rompeAg)}
 out.push("[FIN]");return out.join("\n")}

/* ---------- resultado de la reunión, en el mismo formato que usaba la IA (lo aplica settle) ---------- */
function cierre(t,i,c){const m=estado(t,i,c),yy=m.ext?(m.hasta>S.d[i].f?"contrato ampliado hasta T"+m.hasta:"mismo contrato"):m.y+" año(s)",bono=m.bono?", con bono por objetivos":"";
 if(!m.neg){const mo=cl(Math.round(m.fin?m.mo:m.mo+(bueno(c.k,ctx(t,i,c,m).fl)?1:-.5)),-3,3),tono={bien:"cordial",neutro:"correcta",mal:"tensa"}[m.fin||"neutro"];
  return{acuerdo:false,sueldo:null,anios:null,hasta:null,moral:mo,resumen:(m.acta.length?m.acta.join("; ")+". ":"")+"Reunión "+tono+"."}}
 if(m.ok==null)m.ok=m.s>=m.dem*.9&&!m.blq;if(m.ok&&m.mo<1&&!m.fin)m.mo+=1;
 const ok=!!m.ok,mo=cl(Math.round(m.mo),-3,3),R_={cordial:`acuerdo cordial: ${f(m.s)}, ${yy}${bono}`,ajustado:`acuerdo ajustado tras dura negociación: ${f(m.s)}, ${yy}${bono}`,
  tiempo:`sin firma: piden tiempo y la oferta de ${f(m.s)} (${yy}) queda sobre la mesa`,bloqueado:`acuerdo en cifras (${f(m.s)}, ${yy}) pero sin firma: ${m.blq}`,rompe:`no hubo acuerdo: ${f(m.s)} quedó lejos de los ${f(m.dem)} que se pedían`,hostil:`ruptura de la negociación: ${f(m.s)} frente a ${f(m.dem)}, con mal ambiente`};
 return{acuerdo:ok,sueldo:ok?m.s:null,anios:ok&&!m.ext?m.y:null,hasta:ok&&m.ext?m.hasta:null,moral:mo,resumen:R_[m.fin||(ok?"ajustado":"rompe")]}}

/* ---------- decisión directa del jefe (botón «veredicto») ---------- */
function veredicto(t,p){const c={k:"Oferta",topic:""},m=estado(t,p,c),ok=m.max>=m.dem*.92,s=r1(Math.max(.5,Math.min(m.max,m.dem))),J=fN(TPN[t]),Pn=fN(P[p][0]);
 const si={ahorrador:"los números cuadran, cierro",leal:"es lo justo y quiero tenerlo conmigo",impaciente:"no perdamos más tiempo, cierro",agresivo:"lo quiero en mi coche, cierro"},no={ahorrador:"no entra en mi presupuesto",leal:"me duele, pero no llego a lo que pide",impaciente:"no hay trato",agresivo:"que busque en otro sitio"};
 return{acuerdo:ok,sueldo:s,anios:m.y,motivo:ok?`${J} decide: ${si[m.p]} (${f(s)}, ${m.y} año(s) con ${Pn}).`:`${J} decide: ${no[m.p]} (su tope es ${f(m.max)} y piden ${f(m.dem)}).`}}

window.MEET={ronda,cierre,veredicto,temp,estado,NEG,SIGN,EXT};
})();
