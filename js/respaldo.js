/* FIAS · Respaldo de la sesión (exportar / importar JSON).
   Script clásico: se carga con <script src="js/respaldo.js" data-ext="respaldo"> después del script principal. */
/* ===== Archivos externos: se recuerdan para que 💾 Copia .html pueda volver a juntarlos ===== */
(()=>{window.__EXT=[];const all=[...document.querySelectorAll("script[data-ext]")];
 all.forEach(s=>{const n=s.getAttribute("data-ext");if(!s.src){window.__EXT.push({n,t:s.textContent});return}
  try{fetch(s.src).then(r=>r.ok?r.text():null).then(t=>{if(t)window.__EXT.push({n,t})}).catch(()=>{})}catch(e){}});
 window.EXTS=()=>window.__EXT.map(x=>'<script data-ext="'+x.n+'">'+x.t.replace(/<\/script/gi,"<\\/script")+"<\/script>").join("\n")})();
/* ===== Respaldo JSON: exportar e importar toda la sesión ===== */
(()=>{const KS=["fu_t8_estado","fu_t8_motores","t8sim2","t8presets"],E=s=>String(s).replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");let msg="",ask=0;
const st=()=>document.querySelector("#st");
async function pack(){try{if(typeof save=="function")await save()}catch(e){}const o={tipo:"fias-liga-respaldo",v:1,at:Date.now(),estado:JSON.stringify(S),motores:window.SIMDB||null,ls:{}};KS.forEach(k=>{try{const v=localStorage.getItem(k);if(v!=null)o.ls[k]=v}catch(e){}});return o}
async function bajar(o,pref){const fn=(pref||"fias-respaldo")+"-"+new Date().toISOString().slice(0,16).replace(/[:T]/g,"-")+".json",blob=new Blob([JSON.stringify(o)],{type:"application/json"});
 try{const dl=window.claude?await window.claude.use("downloads"):null;if(dl){await dl.save({filename:fn,data:blob});return fn}}catch(e){if(e&&e.code=="declined")return null}
 const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=fn;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);return fn}
async function exportar(){const o=await pack(),fn=await bajar(o);msg=fn?"✅ Respaldo descargado: "+fn+". Guárdalo en un lugar seguro.":"Descarga cancelada.";rbDraw()}
async function importar(file){let o;try{o=JSON.parse(await file.text())}catch(e){msg="❌ El archivo no es un respaldo válido.";return rbDraw()}
 if(!o||o.tipo!="fias-liga-respaldo"||typeof o.estado!="string"){msg="❌ Ese archivo no parece un respaldo de la liga.";return rbDraw()}
 try{JSON.parse(o.estado)}catch(e){msg="❌ El respaldo está dañado.";return rbDraw()}
 window.__rbPend=o;ask=1;msg="Respaldo leído ("+new Date(o.at).toLocaleString("es-MX")+"). Pulsa «Restaurar» para reemplazar lo que tienes ahora. Antes se descarga una copia automática de tu estado actual.";rbDraw()}
async function restaurar(){const o=window.__rbPend;if(!o)return;msg="Restaurando…";rbDraw();
 try{const cur=await pack();await bajar(cur,"fias-antes-de-restaurar");
  canSave=false;S=Object.assign(fresh(),JSON.parse(o.estado));if(o.motores!=null)window.SIMDB=o.motores;
  if(db){await db.doc("liga/estado").set({j:o.estado});if(o.motores!=null)await db.doc("liga/motores").set({j:o.motores,rev:MREV})}
  else{LS.set("fu_t8_estado",{at:Date.now(),j:o.estado});if(o.motores!=null)LS.set("fu_t8_motores",{at:Date.now(),j:o.motores,rev:MREV});Object.keys(o.ls||{}).forEach(k=>{if(k!="fu_t8_estado"&&k!="fu_t8_motores"&&KS.includes(k)){try{localStorage.setItem(k,o.ls[k])}catch(e){}}})}
  msg="✅ Restaurado. Recargando la página…";rbDraw();setTimeout(()=>location.reload(),900)}catch(e){msg="❌ No se pudo restaurar: "+(e&&e.message||e)+". Tu estado actual no se tocó.";rbDraw()}}
window.rbDraw=()=>{const nj=(S.d||[]).length,r=(S.log||[]).length;document.querySelector("#cat").innerHTML=`<div class="row"><button data-page="menu">← Menú</button></div><h2>💾 Respaldo de la sesión</h2>
 <p class="m">Tu progreso vive en <b>este navegador</b>, no en GitHub. Un respaldo en JSON guarda todo: contratos, mercado, resultados, Mega y Super, rumores, Actas, el desarrollo de motores y la contabilidad. Úsalo antes de cambiar de dispositivo, de limpiar el navegador o de actualizar la página.</p>
 <section><h2>Exportar</h2><p class="m">Ahora mismo hay ${nj} pilotos, ronda ${S.ronda} y ${r} movimientos en el registro.</p><div class="row"><button class="red" data-rb="exp">Descargar respaldo (.json)</button></div></section>
 <section style="margin-top:14px"><h2>Importar</h2><p class="m">Restaura un respaldo descargado antes. Reemplaza el estado actual (antes se descarga una copia del actual, por si acaso).</p><div class="row"><input type="file" id="rb-f" accept=".json,application/json"><button class="red" data-rb="res" ${ask?"":"disabled"}>Restaurar</button></div></section>
 <p class="risk" id="rb-s">${E(msg)}</p>
 <section style="margin-top:14px"><h2>Consejos</h2><ul class="m"><li>Descarga un respaldo después de sesiones importantes.</li><li>Si abres la página desde otro navegador o dispositivo, empezará vacía: importa tu respaldo ahí.</li><li>La clave de Gemini no se incluye en el respaldo, a propósito.</li></ul></section>`};
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("#cat [data-rb]");if(!b)return;if(b.dataset.rb=="exp")exportar();else if(b.dataset.rb=="res")restaurar()});
document.addEventListener("change",e=>{const t=e.target;if(t&&t.id=="rb-f"&&t.files&&t.files[0])importar(t.files[0])});
const old=window.catDraw;window.catDraw=k=>k=="rb"?window.rbDraw():old(k);
})();
