// Solo se proyectan datos identificados para la entrega. Cada receptor continúa su copia.
const receiverLinks=new WeakMap(),copies=new WeakMap()
let reader=null
function seedGuides(x,h,tam){
 receiverLinks.set(tam,companies[0])
 h.record.moves[0].samples=[{date:'2026-12-19',weight:'483'}]
 h.record.moves[1].samples=[{date:'2026-12-12',weight:'387'}]
}
function copyFor(h,a,m){
 if(!copies.has(m)){
  const {birth,line}=h.record
  const fromWork=events(h).filter(r=>r.key==='weigh'&&!r.wait&&r.forSlip===m).map(r=>({date:r.date,weight:r.readings.reduce((a,b)=>a+b,0)/r.readings.length}))
  copies.set(m,{customer:a.customer,slip:m.support,delivered:m.date,count:+m.count,birth,line,
   origin:[...(m.samples||[]).map(r=>({date:r.date,weight:r.weight})),...fromWork],entries:[]})
 }
 return copies.get(m)
}
function inboxFor(){
 if(c===portfolio||!companyDirector())return []
 return companies.flatMap(x=>x.houses.flatMap(h=>[h,...(h.turns||[])]).flatMap(h=>!h.record?[]:(h.record.agreements||[]).filter(a=>receiverLinks.get(a)===c).flatMap(a=>
  salesOf(h.record).filter(m=>m.approval&&m.agreement===a.id).map(m=>copyFor(h,a,m)))))
}
function inboxView(){
 return title('Mis guías Hy-Line',c.name+' · Entregas recibidas en la simulación')+
 panel(inboxFor().map((g,i)=>row(info('Remisión '+g.slip+' · '+date(g.delivered),num(g.count)+' aves'),b('Continuar registro','inboxOpen:'+i,'primary','arrow'))).join(''))
}
const approvedFor=(h,a)=>salesOf(h.record).filter(m=>m.approval&&m.agreement===a.id)
function guideList(h,a){
 const i=h.record.agreements.indexOf(a)
 wide('Guías · '+a.customer,hint('Una guía por entrega aprobada en esta propuesta. Se conserva la edad de las aves. Los totales del galpón quedan fuera.')+
 approvedFor(h,a).map((m,k)=>row(info('Remisión '+m.support+' · '+date(m.date),num(+m.count)+' aves'),b('Ver como comprador','guideOpen:'+i+'-'+k,'','arrow'))).join(''))
}
function openSlip(h,a,index){
 const m=approvedFor(h,a)[+index]
 if(m)enterReader(copyFor(h,a,m))
}
function enterReader(g){
 dialog.close();dialog.innerHTML='';apply=null;$('#toast').hidden=true
 reader={g,cut:day};render();window.scrollTo(0,0)
}
const productionDate=g=>g.birth?offsetDate(g.birth,105):null
const phaseAt=(g,d)=>!g.birth?'Edad por confirmar':(d>=productionDate(g)?'Producción':'Levante')+' · Semana '+weekAt(g.birth,d)
function journalLine(g,r){
 const names={weight:'Peso medio (g)',deaths:'Mortalidad (aves)',kg:'Alimento suministrado (kg)',eggs:'Huevos recogidos'}
 return row(info(date(r.date)+' · '+phaseAt(g,r.date),Object.entries(names).filter(([k])=>r[k]!==undefined&&r[k]!=='').map(([k,t])=>t+' · '+num(+r[k])).join(' / ')))
}
function renderReader(){
 const {g,cut}=reader,prod=productionDate(g)
 document.title='Guía Hy-Line · '+g.customer
 document.body.classList.add('portfolio','guideMode')
 document.documentElement.style.setProperty('--brand','#2455bf')
 $('aside').innerHTML=''
 $('header').innerHTML=b('Salir del ejemplo','readerExit','','arrow')+tag('Comprador · Datos ficticios','gold')+b(icon(document.body.classList.contains('dark')?'sun':'moon'),'theme','round')
 $('article').innerHTML=title('Guía Hy-Line',g.customer+' · Remisión '+g.slip,b('Imprimir mi guía','readerPrint','','list'))+
 '<div class="scopebar">'+info('Aves de esta entrega',num(g.count))+info('Fecha de entrega',date(g.delivered))+info('Nacimiento',g.birth?date(g.birth):'Sin informar')+info('Línea',g.line||'Sin informar')+'</div>'+
 '<div class="flockGrid"><div>'+panel(row('<h2>Mi registro diario</h2>',tag(phaseAt(g,cut)))+
 '<p>Corte simulado · '+date(cut)+'</p>'+b('Registrar día','readerDay','primary full','plus')+
 (g.entries.filter(r=>r.date<=cut).map(r=>journalLine(g,r)).join('')||empty('Sin registros propios en este corte.')))+
 panel('<h2>Historial recibido</h2><p>Solo incluye mediciones identificadas para estas aves.</p>'+
 (g.origin.map(r=>journalLine(g,r)).join('')||empty('Sin mediciones atribuibles antes de la entrega.'))+
 row(info('Entrega · '+date(g.delivered),phaseAt(g,g.delivered)),tag(num(g.count)+' aves','grey')))+'</div><div>'+
 panel('<h2>Continuidad del ciclo</h2>'+row(info('Edad al recibir las aves',phaseAt(g,g.delivered)))+
 row(info('Inicio de semana 16',prod?date(prod):'Falta la fecha de nacimiento'))+
 hint('La edad se conserva al cambiar de granja. Desde la semana 16 puedes registrar huevos. Un día vacío sigue sin informar.')+
 (prod&&prod>day?b(cut===day?'Simular semana 16':'Volver al corte de hoy','readerNext','full','time'):'')+
 (cut!==day?'<p>Estás explorando una fecha futura de prueba.</p>':''))+'</div></div>'
}
function readerAction(k){
 const {g,cut}=reader
 if(k==='readerExit'){reader=null;document.body.classList.remove('guideMode');dialog.innerHTML='';render();window.scrollTo(0,0)}
 if(k==='theme'){document.body.classList.toggle('dark');render()}
 if(k==='readerNext'){reader.cut=cut===day?productionDate(g):day;render()}
 if(k==='readerPrint')window.print()
 if(k==='close')dialog.close()
 if(k!=='readerDay')return
 wide('Registro · '+g.customer,field({date:cut},'date','Fecha del registro *','date','required min="'+g.delivered+'" max="'+cut+'"')+
 '<p id="phase"></p>'+grid(numberField({},'deaths','Mortalidad (aves)',0,g.count,1),numberField({},'kg','Suministro (kg)'),numberField({},'weight','Peso medio de muestra (g)',0.01),numberField({},'eggs','Huevos recogidos',0,'',1))+
 hint('Registra solo lo observado en tus aves. Deja en blanco lo que aún desconoces.'),'Guardar día en demo',d=>{
  if(!['deaths','kg','weight','eggs'].some(k=>d[k]))return fail('Completa al menos una medición.')
  if(g.entries.some(r=>r.date===d.date))return fail('Este día ya tiene un registro.')
  if(d.eggs&&(!g.birth||d.date<productionDate(g)))return fail('La producción comienza en semana 16.')
  if(g.entries.reduce((n,r)=>n+Number(r.deaths||0),0)+Number(d.deaths||0)>g.count)return fail('Revisa la mortalidad acumulada de esta entrega.')
  g.entries.push(d);g.entries.sort((a,b)=>b.date.localeCompare(a.date));dialog.close();render();note('Registro del comprador guardado en demo')
 })
 const dt=$('[name=date]'),egg=$('[name=eggs]')
 dt.oninput=()=>{egg.disabled=!g.birth||dt.value<productionDate(g);egg.parentElement.hidden=egg.disabled;$('#phase').textContent=dt.value?phaseAt(g,dt.value):''}
 dt.oninput()
}
