// Datos en memoria por empresa y lote. La selección de perfil es un simulador.
const tasksByKey={
 egg:['Recogida','egg','Huevos por turno'],
 feed:['Suministro','box','Bultos entregados a las aves'],
 death:['Mortalidad','bird','Total diario, incluido cero'],
 delivery:['Recepción de alimento','house','Entrega física en el galpón'],
 weigh:['Pesaje de aves','weight','Gramos individuales por sección'],
 note:['Novedad','list','Observación de la jornada'],
 grade:['Clasificación','egg','Tipología, condición y destino'],
 labor:['Labor realizada','people','Actividad y cantidad ejecutada']
}
const signals={egg:['Huevos recogidos','huevos','egg'],feed:['Alimento suministrado','kg','box'],death:['Mortalidad informada','aves','bird'],delivery:['Alimento recibido','kg','house'],weigh:['Peso medio de la muestra','g/ave','weight'],grade:['Huevos clasificados','huevos','egg']}
const receiptLabels={egg:'Recogida',feed:'Suministro',death:'Informe diario',delivery:'Entrega',weigh:'Pesaje',note:'Novedad',grade:'Clasificación',labor:'Labor'}
const grantsFor=(u,h)=>u&&!u[3]?grants(u).filter(([,s])=>covers(s,c.houses.indexOf(h))).map(([r])=>r):[]
const team=()=>c.users.filter(u=>!u[3]&&grants(u).some(([r])=>r===role))
const actor=()=>team().includes(c.person)?c.person:team()[0]
const workLots=()=>active().filter(h=>grantsFor(actor(),h).includes(role))
const right=(h,u=actor())=>u?.reports?.get(h)||[]
const canSee=(h,key)=>workLots().includes(h)&&(role===0||right(h).includes(key))
const authorized=()=>workLots().filter(h=>role===0||right(h).length)
const selectedLot=lots=>lots.includes(c.focus)?c.focus:lots[0]
const choose=h=>c.farms[h.f]+' / '+h.name+' / '+h.lot
const events=h=>h.entries??=[]
const areaTasks=(h,area)=>{
 const production=h.record.stage===activities[1]
 if(area===2)return [...(production?['egg']:[]),'feed','death','delivery','weigh','note','labor']
 if(area===3&&production)return ['grade']
 return []
}
const taskList=h=>areaTasks(h,role).filter(k=>!actor()?.duties?.has(h)||actor().duties.get(h).includes(k))
function assignDuties(i){
 if(role!==0)return
 const u=c.users[i]
 const lots=workLots().filter(h=>grantsFor(u,h).some(r=>areaTasks(h,r).length))
 if(!lots.length)return pop('Tareas',hint('La persona necesita primero un rol de captura o bodega con alcance sobre un lote activo.'))
 wide('Tareas de '+u[0],hint('Propuesta para el '+date(day)+' · Elige las tareas que realiza durante la jornada. La asignación no concede acceso a los indicadores.')+lots.map(h=>{
 const keys=[...new Set(grantsFor(u,h).flatMap(r=>areaTasks(h,r)))]
 return block(choose(h),'<div class="picks">'+keys.map(k=>'<label><input type="checkbox" name="'+c.houses.indexOf(h)+'_'+k+'" '+(!u.duties?.has(h)||u.duties.get(h).includes(k)?'checked':'')+'>'+tasksByKey[k][0]+'</label>').join('')+'</div>')
 }).join(''),'Guardar tareas en demo',d=>{
 u.duties??=new Map()
 for(const h of lots)u.duties.set(h,Object.keys(tasksByKey).filter(k=>d[c.houses.indexOf(h)+'_'+k]))
 done('Tareas de '+u[0]+' actualizadas')
 })
}
function contextBar(lots,h,person=true){
 return '<div class="scopebar">'+(person&&team().length>1?sel('personView','Persona de prueba',team().map(u=>[c.users.indexOf(u),u[0]]),c.users.indexOf(actor())):info('Perfil de prueba',actor()?.[0]||roles[role]))+
 (lots.length>1?sel('lotView','Lugar de trabajo',lots.map(x=>[c.houses.indexOf(x),choose(x)]),c.houses.indexOf(h)):h?info('Lote',choose(h)):'')+info('Fecha · Colombia',date(day))+'</div>'
}
function changeContext(e){
 const k=e.target.name,v=e.target.value
 if(k==='personView'){c.person=c.users[+v];c.focus=null;render()}
 if(k==='lotView'){c.focus=c.houses[+v];render()}
 if(k==='metricGroup'||k==='findMetric')filterDefs()
}
function journal(){
 if(tripAccess()&&(role===5||!grows(c)))return tripView()
 const lots=workLots(),h=selectedLot(lots)
 const tools=role===2?b(offline?'Sin conexión':'En línea','network','','settings'):''
 const head=title(role===0?'Seguimiento de la jornada':role===1?'Movimientos de aves':'Mi jornada',c.name+' · '+roles[role]+' · Simulación',tools)+contextBar(lots,h)+(role===2?turnWork():'')+(eggAccess()?b('Producción y ventas','go:market','full','egg'):'')
 if(!h)return head+panel(empty('No hay lotes activos asignados a este perfil.'))
 c.focus=h
 if(role<2)return head+panel(row('Movimientos de aves',b('Abrir historial','birds:'+c.houses.indexOf(h),'text','arrow'))+(role===0?row('Resultados de la jornada',b('Abrir indicadores','go:dash','text','arrow')):''))
 const mine=events(h).filter(x=>x.worker===actor()&&x.role===role)
 const pending=mine.filter(x=>x.wait)
 const cards=taskList(h).map(k=>{
 const [label,ic,desc]=tasksByKey[k],count=mine.filter(x=>x.key===k&&!x.wait).length
 return b('<div class="tileTop"><i>'+icon(ic,24)+'</i>'+icon('plus')+'</div><h2>'+label+'</h2><p>'+desc+'</p><small>'+(count?count+(count===1?' recibido':' recibidos')+' · demo':'Registrar ahora')+(['weigh','labor','note'].includes(k)?' · Propuesta':'')+'</small>','startWork:'+k,'workTile')
 }).join('')
 return head+(authorized().length?b('Ver mis indicadores autorizados','go:dash','text','arrow'):'')+
 (pending.length?panel(row(pending.length+' por enviar',offline?'Recupera la conexión':b('Simular envío','sync','primary'))):'')+
 '<div class="cards tasks">'+(cards||empty('Este perfil no tiene tareas de captura para la etapa seleccionada.'))+'</div>'+
 panel('<h2>Mis comprobantes</h2>'+([...mine].reverse().map(x=>row(info(x.time+' · '+receiptLabels[x.key],x.summary),tag(x.wait?'Por enviar':'Recibido · demo',x.wait?'gold':''))).join('')||empty('Aquí verás únicamente tus propios registros.')))+hint('Los datos de prueba se pierden al recargar la página. El selector superior simula el cambio de persona en la tablet.')
}
const nowCO=()=>new Date().toLocaleTimeString('es-CO',{timeZone:'America/Bogota',hourCycle:'h23',hour:'2-digit',minute:'2-digit'})
function recordWork(k,previous={}){
 const h=c.focus,u=actor()
 if(!h||!workLots().includes(h)||!taskList(h).includes(k))return
 if(k==='grade')return go('market')
 const samplesFor=k==='weigh'?salesOf(h.record).filter(m=>m.date===day&&m.agreement&&!m.approval):[]
 const sampleOwner=samplesFor.length?sel('batch','Origen de la muestra',[['general','Galpón · sin destinatario'],...samplesFor.map((m,i)=>[i,'Grupo de la remisión '+m.support])],previous.batch)+hint('Selecciona una remisión solo si pesaste exclusivamente aves de ese grupo antes de la salida.'):''
 const q=(t,min=0,step=1)=>field(previous,'amount',t+' *','number','required min="'+min+'" step="'+step+'" max="2147483647"')
 const fields={
 egg:sel('turn','Recogida *',[['','Elegir turno'],['1','Primera'],['2','Segunda'],['3','Tercera'],['4','Cuarta · propuesta AH2']],previous.turn)+q('Huevos recogidos',1),
 feed:field(previous,'product','Producto o fórmula *','text','required')+q('Bultos de 40 kg suministrados',0,'any'),
 death:q('Aves muertas en todo el día')+hint('Registra cero solo si lo verificaste. No incluyas ventas ni salidas por selección.'),
 delivery:field(previous,'product','Producto *','text','required')+field(previous,'location','Lugar de recepción *','text','required')+q('Bultos de 40 kg recibidos',0.001,'any'),
 note:field(previous,'note','¿Qué observaste? *','text','required'),
 labor:field(previous,'job','Labor realizada *','text','required')+q('Cantidad',0.001,'any')+field(previous,'unit','Unidad de trabajo *','text','required'),
 weigh:sampleOwner+field(previous,'section','Sección del galpón *','text','required')+'<label>Pesos individuales en gramos *<textarea name="weights" required placeholder="410 425 415" rows="3">'+(previous.weights||'')+'</textarea></label><p>Separa las lecturas con espacios o saltos de línea.</p>',
 }
 if(offline&&(!['feed','egg','death','delivery'].includes(k)))return pop('Sin conexión',hint('La tarea necesita conexión en esta demo.'))
 wide(tasksByKey[k][0],row(u[0],h.lot)+grid(info('Día operativo',date(day)),field({time:previous.time||nowCO()},'time','Hora en Colombia *','time','required'))+fields[k],'Revisar',d=>{
 const rows=events(h).filter(x=>x.key===k&&x.date===day)
 if(k==='egg'&&rows.some(x=>x.turn===d.turn))return fail('Turno ya registrado o pendiente. Revisa antes de repetir.')
 if(k==='death'&&rows.length)return fail('Ya existe un informe diario. La corrección del total requiere revisión.')
 if(k==='weigh'){
 const weights=d.weights.split(/\s+/).map(v=>Number(v.replace(',','.')))
 if(!weights.every(v=>Number.isFinite(v)&&v>0))return fail('Revisa los pesos. Usa gramos positivos separados por espacios.')
 d.readings=weights
 if(d.batch!==undefined&&d.batch!=='general'){
  const group=samplesFor[+d.batch]
  if(!group||group.approval||d.time>group.time)return fail('Revisa la hora. La muestra debe ser anterior o simultánea a la salida del grupo.')
  if(weights.length>group.count)return fail('Revisa la cantidad de pesajes del grupo.')
  d.forSlip=group
 }
 }
 const summary={egg:'Turno '+d.turn+' · '+d.amount+' huevos',feed:d.product+' · '+d.amount+' bultos',delivery:d.product+' · '+d.amount+' bultos · '+d.location,death:d.amount+' aves',weigh:d.section+' · '+d.readings?.length+' pesajes',note:d.note,labor:d.job+' · '+d.amount+' '+d.unit,grade:['PIPO',...types,'No determinada'][d.type]+' · '+d.amount+' huevos'}[k]
 const entries=[...$('#edit').querySelectorAll('label')].map(l=>{const el=l.querySelector('input,select,textarea');return row(l.firstChild.textContent,esc(el.selectedOptions?.[0]?.textContent??el.value))}).join('')
 wide('Revisar '+tasksByKey[k][0].toLowerCase(),row(u[0],choose(h))+entries+b('Volver a editar','editDraft','text'),offline?'Dejar pendiente en demo':'Confirmar en demo',()=>{
 events(h).push({...d,key:k,worker:u,role,date:day,summary,wait:offline})
 dialog.close();render();note(offline?'Por enviar · Solo en esta pestaña':'Registro recibido · Demo')
 })
 $('[data-a=editDraft]').onclick=e=>{e.stopPropagation();recordWork(k,d)}
 })
}
function sendMine(){
 const h=c.focus
 if(!offline&&workLots().includes(h))for(const x of events(h))if(x.worker===actor()&&x.role===role)x.wait=false
 render();note('Envío simulado · Consulta tus comprobantes')
}
function rightsView(i){
 if(role!==0)return
 const u=c.users[i]
 const lots=workLots().filter(h=>grantsFor(u,h).length)
 if(!lots.length)return pop('Indicadores',hint('Sin lotes activos dentro del alcance compartido.'))
 wide('Resultados para '+u[0],hint('Propuesta de permisos de lectura por lote. El acceso a las tareas se configura aparte. Solo se comparten los totales marcados.')+lots.map(h=>block(choose(h),'<div class="picks">'+Object.entries(signals).map(([k,[t]])=>'<label><input type="checkbox" name="'+c.houses.indexOf(h)+'_'+k+'" '+(right(h,u).includes(k)?'checked':'')+'>'+t+'</label>').join('')+'</div>')).join(''),'Guardar permisos en demo',d=>{
 u.reports??=new Map()
 for(const h of lots)u.reports.set(h,Object.keys(signals).filter(k=>d[c.houses.indexOf(h)+'_'+k]))
 done('Permisos de resultados · '+u[0])
 })
}

function received(h,key){
 return events(h).filter(x=>!x.wait&&x.date===day&&(!key||x.key===key))
}
function measure(h,k){
 const rows=received(h,k).filter(x=>x.category!=='PÉRDIDA')
 if(!rows.length)return ['—','Sin informe']
 let amount=rows.reduce((s,x)=>s+Number(x.amount),0),state='Registrado'
 if(k==='weigh'){
 const all=rows.flatMap(x=>x.readings)
 amount=all.reduce((a,b)=>a+b,0)/all.length
 state=all.length+' aves pesadas'
 }
 if(['feed','delivery'].includes(k))amount*=40
 if(k==='egg')state=['1','2','3'].every(t=>rows.some(r=>r.turn===t))?rows.length+' turnos registrados':'Parcial · '+rows.length+(rows.length===1?' turno registrado':' turnos registrados')
 if(k==='grade')state=lotMetrics(h).open?'Parcial · '+num(lotMetrics(h).open)+' pendientes':'Recepción procesada'
 return [num(amount),state]
}
const formulas={egg:'Suma de huevos de los turnos recibidos. Tres turnos o excepción documentada para completar el día.',feed:'Bultos suministrados × 40 kg. La ingesta requiere medición adicional.',delivery:'Bultos recibidos × 40 kg. Las compras y los pagos se verifican aparte.',death:'Total diario declarado. Una corrección sustituye el total anterior.',weigh:'Suma de los pesos individuales en gramos dividida por el número de aves pesadas.',grade:'Suma de líneas de clasificación sin pérdidas. Incluye productos pendientes, no equivale a unidades vendibles.'}
function resultDetail(k){
 const h=selectedLot(authorized())
 if(!h||!canSee(h,k))return
 const [v,status]=measure(h,k)
 wide(signals[k][0],row(info(choose(h),v+' '+signals[k][1]),tag(status,'grey'))+hint(formulas[k])+(role===0?block('Registros de origen',sourceRows(h,k)):''))
}
function sourceRows(h,k){
 if(role!==0)return ''
 return received(h,k).sort((a,b)=>b.time.localeCompare(a.time)).map(x=>row(info(x.time+' · '+x.worker[0]+' · '+roles[x.role],receiptLabels[x.key]),'<div>'+x.summary+(x.readings?'<small>'+x.readings.map(num).join(' · ')+' g</small>':'')+(x.key==='grade'?'<small>'+['Sin incidencia','Sucio','Roto','Yema'][x.state]+' · '+['Pendiente','Descarte'][x.dest]+'</small>':'')+'</div>')).join('')||empty('Sin registros recibidos en este corte.')
}
const groups={CORE:'Empresa',PAU:'Levante',TAM:'Producción',TRA:'Transporte',GRP:'Grupo'}
const mapped={'TAM-PROD-001':'egg','TAM-PROD-003':'grade'}
function filterDefs(){
 let count=0
 const norm=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
 document.querySelectorAll('[data-def]').forEach(el=>{
 el.hidden=!norm(el.textContent).includes(norm($('#findMetric').value))||!el.dataset.def.startsWith($('#metricGroup').value)
 if(!el.hidden)count++
 })
 $('#matches').textContent=count+' de '+definitions.length+' definiciones'
}
function catalogView(h){
 const rows=definitions.map(([id,q,label])=>{
 const key=mapped[id]
 return '<button class="metricLine" data-def="'+id+'" data-a="definition:'+id+'"><div><small>'+esc(id)+'</small><b>'+esc(label)+'</b><small>'+esc(q)+'</small></div>'+tag(h&&key&&received(h,key).length?measure(h,key).join(' · '):'Sin cálculo','grey')+icon('right')+'</button>'
 }).join('')
 return panel('<h2>Diccionario de métricas</h2><p>Definiciones propuestas para toda la empresa. Abre una métrica para ver sus requisitos.</p><div class="filters"><input type="search" id="findMetric" name="findMetric" placeholder="Buscar por nombre o código" aria-label="Buscar métrica"><select name="metricGroup" id="metricGroup" aria-label="Área de indicadores"><option value="">Todas las áreas</option>'+Object.entries(groups).map(([v,t])=>'<option value="'+v+'">'+t+'</option>').join('')+'</select></div><p id="matches">'+definitions.length+' definiciones</p><div class="definitionList">'+rows+'</div>')
}
function definitionView(code){
 if(role!==0)return
 const def=definitions.find(d=>d[0]===code)
 if(!def)return
 const [id,q,label,formula,unit,level,min,freq,check,version]=def.map(esc),k=mapped[id],h=selectedLot(authorized())
 const live=h&&k&&canSee(h,k)&&h.record.stage===activities[1]
 wide(label,'<p>'+id+' · '+version+'</p><h3>'+q+'</h3>'+hint(formula)+defs({unit,level,min,freq,check},{unit:'Unidad',level:'Nivel de cálculo',min:'Datos necesarios',freq:'Frecuencia',check:'Control de calidad'})+(live?b('Ver resultado · '+measure(h,k).join(' · '),'result:'+k,'full','arrow'):hint(id==='TAM-PROD-002'?'Faltan aves-día verificadas. La fórmula propuesta usa el promedio de apertura y cierre.':'Cálculo pendiente de integración. Solo se muestra la definición.')))
}
function summaryByCompany(lots){
 if(!lots.length||role!==0)return ''
 const rows=Object.entries(signals).map(([k,[label,unit]])=>{
 const relevant=lots.filter(h=>!['egg','grade'].includes(k)||h.record.stage===activities[1])
 if(!relevant.length)return ''
 const covered=relevant.filter(h=>received(h,k).length)
 const all=covered.flatMap(h=>received(h,k)).filter(x=>x.category!=='PÉRDIDA')
 const weights=all.flatMap(x=>x.readings||[])
 const total=k==='weigh'?weights.reduce((a,b)=>a+b,0)/weights.length:all.reduce((a,x)=>a+Number(x.amount),0)*(['feed','delivery'].includes(k)?40:1)
 return row(info(label,all.length?num(total)+' '+unit:'Sin informe'),tag(covered.length+' de '+relevant.length+' lotes con datos',covered.length===relevant.length?'':'gold'))
 }).join('')
 return panel('<details class="companyTotals"><summary>'+icon('city')+'<b>Resumen de empresa · '+lots.length+' lotes autorizados</b>'+icon('down')+'</summary><p>Solo incluye informes recibidos hoy. Tener datos de un lote no garantiza que estén completos.</p>'+rows+'</details>')
}
function insights(){
 if(role===0&&tripAccess()&&!grows(c))return tripDashboard()
 const lots=authorized(),h=selectedLot(lots)
 const list=h?Object.keys(signals).filter(k=>canSee(h,k)&&(!['egg','grade'].includes(k)||h.record.stage===activities[1])):[]
 const cards=list.map(k=>{
 const [v,state]=measure(h,k),[t,unit,ic]=signals[k]
 return b('<div class="tileTop"><i>'+icon(ic)+'</i>'+icon('right')+'</div><p>'+t+'</p><strong>'+v+' <small>'+unit+'</small></strong>'+tag(state,state.startsWith('Parcial')?'gold':'grey'),'result:'+k,'workTile')
 }).join('')
 return title(role===0?'Indicadores':'Resultados compartidos',c.name+' · Corte diario · Datos ficticios',role===0?b('Configurar acceso','go:users','','people'):'')+summaryByCompany(lots)+contextBar(lots,h,false)+
 (cards?'<div class="cards">'+cards+'</div>':panel(empty('Sin lotes con indicadores habilitados.')))+
 (role===0?((h&&h.record.stage===activities[1]?panel(row('<h2>Producción y ventas</h2>',b('Abrir recorrido','go:market','text','arrow'))+grid(info('Disponible en la demo',num(lotMetrics(h).free)+' huevos'),info('Por cobrar',cop(lotMetrics(h).due)))):'')+(h?panel(row('<h2>Actividad recibida</h2>',b('Revisar jornada','go:review','text','arrow'))+sourceRows(h)):'')):'')
}
function dayReview(){
 if(tripAccess()&&!grows(c))return tripDashboard()
 const lots=workLots(),h=selectedLot(lots)
 return title('Revisión de Dirección','Capturas recibidas del lote. Un informe ausente queda sin dato.')+summaryByCompany(lots)+contextBar(lots,h,false)+(h?panel('<h2>Jornada · '+h.lot+'</h2>'+sourceRows(h)+hint('Las capturas pendientes en los dispositivos no forman parte del corte. Esta consulta no acredita el cierre del día.')):'')+(h&&h.record.stage===activities[1]?panel(row('Recepción y diferencias de custodia',b('Ver envíos','go:market','text','arrow'))):'')
}
function journalAction(a,n){
 switch(a){
 case 'startWork':return recordWork(n)
 case 'sync':return sendMine()
 case 'reports':return rightsView(+n)
 case 'duties':return assignDuties(+n)
 case 'result':return resultDetail(n)
 case 'definition':return definitionView(n)
 default:return false
 }
}

