// Propuesta de transporte en memoria. Un recorrido reúne varios servicios y paradas.
paths.truck='M2 5h12v12H7m-4 0H2V5m12 4h4l4 5v3h-2m-4 0h-2M7 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0m13 0a2 2 0 1 1-4 0 2 2 0 1 1 4 0'
const tripAccess=()=>c!==portfolio&&c.areas.includes(activities[9])&&[0,1,5].includes(role)&&!!actor()&&grants(actor()).some(([r,s])=>r===role&&s==='*')
const visibleTrips=()=>!tripAccess()?[]:(c.trips||[]).filter(t=>role!==5||t.driver===actor())
const selectedTrip=()=>visibleTrips().includes(c.currentTrip)?c.currentTrip:visibleTrips()[0]
const monthlyBagValue=s=>s.qty?Math.round(s.total*100/s.qty)/100:null
const tripDrivers=()=>c.users.filter(u=>!u[3]&&grants(u).some(([r,s])=>r===5&&s==='*'))
const sumTrip=(items,key)=>items.reduce((n,x)=>n+Number(x[key]),0)
const stopLabel={eggIn:'Cargar huevos',eggOut:'Entregar huevos',feedIn:'Recoger alimento',feedOut:'Entregar alimento'}
const stopUnit=s=>s.type.startsWith('egg')?'huevos':'bultos'
const remainingStop=s=>s.qty-sumTrip(s.logs,'qty')
const nextStop=t=>t.stops.find(s=>remainingStop(s)>0)
const transported=(t,type)=>t.stops.filter(s=>s.type===type).reduce((n,s)=>n+sumTrip(s.logs,'qty'),0)
const tripState=t=>!nextStop(t)?'Entregas confirmadas':t.stops.some(s=>s.logs.length)?'En ruta':'Programado'
const tripStop=(type,place,qty)=>({type,place,qty:+qty,logs:[]})
function buildTrip(d,clients){
 const stops=[]
 if(clients.length)stops.push(tripStop('eggIn',d.eggOrigin,sumTrip(clients,'qty')),...clients.map(x=>tripStop('eggOut',x.place,x.qty)))
 if(+d.bags)stops.push(tripStop('feedIn',d.factory,d.bags),tripStop('feedOut',d.farm,d.bags))
 return {...d,stops,expenses:[]}
}
function seedTrips(){
 const x=companies[2],driver=x.users[2]
 const t=buildTrip({id:'V-101',date:day,driver,plate:'DEMO 01',mode:'own',eggCompany:companies[0].name,eggOrigin:'Bodega de Tamago',eggRate:6,feedCompany:companies[1].name,bags:160,bagRate:6500,order:'OC-218',factory:'Fábrica del Norte',farm:'El Indostán · Galpón B'},[{place:'Mercado Central',qty:9000},{place:'Distribuciones El Prado',qty:6000}])
 t.stops[0].logs.push({date:day,time:'06:00',qty:15000,by:driver[0]})
 const external=['Sara León',5,'*'];x.users.push(external)
 const other=buildTrip({id:'V-102',date:day,driver:external,plate:'EXT 02',mode:'outside',provider:'Fletes del Valle',quote:540000,feedCompany:companies[1].name,bags:100,bagRate:7000,order:'OC-220',factory:'Fábrica del Sur',farm:'Los Cedros'},[])
 x.trips=[t,other]
 x.roadMonths=[{month:day.slice(0,7),plate:t.plate,base:4950000,fuel:1550000,bags:1000}]
}
function startTrips(){
 ci=2;c=companies[ci];role=0;offline=false;c.person=null;hi=fi=0;go('trips')
}
function roadSummary(list){
 const own=list.filter((t,i)=>t.mode==='own'&&list.findIndex(x=>x.mode==='own'&&x.plate===t.plate&&x.date.slice(0,7)===t.date.slice(0,7))===i)
 const external=list.filter(t=>t.mode==='outside')
 const projected=own.map(t=>{
  const data=ownPeriod(t),rate=monthlyBagValue(data)
  if(!relation(c,9).bagCost)return row(info(t.plate+' · '+data.month,'Gastos en ruta · '+(data.hasOther||data.hasFuel?cop(data.fuel+data.other):'Sin informe')),b('Ver gastos','tripDetail:'+list.indexOf(t),'text','right'))
  return row(info(t.plate+' · '+data.month,rate===null?'Sin cálculo':cop(rate)+' / bulto'),b('Ver cálculo','tripDetail:'+list.indexOf(t),'text','right'))
 }).join('')
 const hired=external.map(t=>row(info(t.id+' · '+t.provider,!t.check?'Soporte pendiente':+t.check.value===+t.quote?'Coincide con el pacto':'Diferencia de '+cop(t.check.value-t.quote)),b('Ver costo','tripDetail:'+list.indexOf(t),'text','right'))).join('')
 return '<div class="roadCharges">'+panel('<h2>'+(relation(c,9).bagCost?'Valor mensual por bulto':'Gastos en ruta')+'</h2><p>Camiones propios · Provisional</p>'+(projected||empty('Sin camiones propios.')))+panel('<h2>Viajes de terceros</h2><p>Control frente al precio pactado</p>'+(hired||empty('Sin viajes de terceros.')))+'</div>'
}
function tripDashboard(){
 const list=visibleTrips()
 return title('Indicadores de transporte',c.name+' · Viajes de la demo · '+date(day),b('Ver viajes','go:trips','primary','truck'))+
 stats([['truck','Viajes',list.length],['time','Por completar',list.filter(nextStop).length],['egg','Huevos entregados',num(list.reduce((n,t)=>n+transported(t,'eggOut'),0))],['box','Bultos entregados',num(list.reduce((n,t)=>n+transported(t,'feedOut'),0))]])+
 roadSummary(list)+panel('<h2>Actividad de transporte</h2>'+list.map((t,i)=>row(info(t.id+' · '+t.plate,tripState(t)),b('Abrir recorrido','tripSelect:'+i,'text','arrow'))).join(''))
}
function tripView(){
 const driver=role===5,t=selectedTrip()
 const heading=title(driver?'Mi ruta':'Viajes y rutas',c.name+' · '+date(day)+' · Simulación',driver?'':add('Programar viaje','tripNew'))
 if(!t)return heading+panel((driver&&tripDrivers().length>1?sel('personView','Conductor de prueba',tripDrivers().map(u=>[c.users.indexOf(u),u[0]]),c.users.indexOf(actor())):'')+empty(driver?'No hay viajes asignados a este conductor.':'Programa un recorrido con un vehículo propio o contratado.'))
 c.currentTrip=t
 const bar='<div class="scopebar roadBar">'+(driver&&tripDrivers().length>1?sel('personView','Conductor de prueba',tripDrivers().map(u=>[c.users.indexOf(u),u[0]]),c.users.indexOf(actor())):'')+sel('tripPick','Recorrido',visibleTrips().map(v=>v.id+' · '+v.plate+' · '+(v.mode==='own'?'Propio':'Tercero')),visibleTrips().indexOf(t))+
 info('Conductor',t.driver[0])+info('Fecha programada',date(t.date))+tag(tripState(t),nextStop(t)?'gold':'')+'</div>'
 const menu=driver?'':t.internal?'<div class="flockTabs">'+tabs(['Recorrido',t.mode==='own'?(relation(c,9).bagCost?'Costo mensual':'Gastos en ruta'):'Costo del tercero'])+'</div>':'<div class="flockTabs">'+tabs(['Recorrido','Tarifas y cobros',t.mode==='own'?(relation(c,9).bagCost?'Costo mensual':'Gastos en ruta'):'Costo del tercero'])+'</div>'
 return heading+menu+bar+(driver||sub===0?routeView(t,driver):sub===1&&!t.internal?tripRates(t):tripCost(t))
}
function routeView(t,driver){
 const s=nextStop(t),eggs=transported(t,'eggIn')-transported(t,'eggOut'),bags=transported(t,'feedIn')-transported(t,'feedOut')
 const onBoard=eggs?num(eggs)+' huevos':bags?num(bags)+' bultos':'Sin carga'
 const finished=t.stops.filter(v=>!remainingStop(v)).length
 const next=panel('<div class="cargoNow">'+icon('truck',28)+info('A bordo ahora',onBoard)+'</div>'+
 (s?row(info('Próxima parada · '+(finished+1)+' de '+t.stops.length,s.place))+info(stopLabel[s.type],num(remainingStop(s))+' '+stopUnit(s))+
 (driver?b('Validar parada','tripConfirm','full primary','check'):b('Ver como conductor','tripDriver','full primary','people')):
 row('<b>Recorrido completado</b>',tag('Confirmado')))+
 (driver&&t.mode==='own'?b('Registrar gasto','tripExpense','full','plus'):'')+
 (driver?b('Volver a Dirección','tripDirector','text full','arrow'):''))
 const stops=t.stops.map((v,i)=>{
  const left=remainingStop(v),active=v===s,unit=stopUnit(v)
  const detail=v.logs.map(x=>'<small>'+date(x.date)+' · '+x.time+' · '+x.by+' · '+num(+x.qty)+' '+unit+(x.note?' · '+x.note:'')+'</small>').join('')
  return '<li class="'+(left?active?'current':'':'passed')+'"><i>'+(!left?icon('check',16):i+1)+'</i><div><small>'+stopLabel[v.type]+' · '+(unit==='huevos'?t.eggCompany:t.feedCompany)+'</small><strong>'+v.place+'</strong><p>'+num(v.qty)+' '+unit+(left&&v.logs.length?' · Faltan '+num(left):'')+'</p>'+detail+'</div>'+
   tag(!left?'Validada':v.logs.length?'Parcial':active?'Siguiente':'Pendiente',!left?'':active?'gold':'grey')+'</li>'
 }).join('')
 const route=panel(row('<h2>Paradas del viaje</h2>',tag(finished+' / '+t.stops.length,'grey'))+
 '<ol class="roadStops">'+stops+'</ol>')
 const cargo=panel('<h2>Servicios del recorrido</h2>'+t.stops.filter(v=>v.type.endsWith('In')).map(v=>{
  const egg=v.type==='eggIn'
  return row(info(egg?'Ida · Huevos':'Alimento · '+t.order,egg?t.eggCompany:t.feedCompany),num(transported(t,egg?'eggOut':'feedOut'))+' / '+num(v.qty)+' '+stopUnit(v)+' entregados')
 }).join('')+(t.eggCompany&&t.feedCompany?hint('El tramo desde el último cliente hasta la fábrica se hace vacío. La recogida de alimento se habilita al entregar todos los huevos.'):''))
 const idea=!driver&&!t.eggCompany&&t.feedCompany&&s===t.stops[0]&&!s.logs.length?panel('<h2>¿Hay carga para la ida?</h2><p>El pedido '+t.order+' ya cubre el regreso. Puedes organizar entregas de huevos antes de pasar por la fábrica.</p>'+b('Coordinar ida con huevos','tripPair','full','egg')):''
 const side=next+idea+cargo+(t.expenses.length?panel('<h2>Gastos reportados</h2>'+t.expenses.map(e=>row(info(e.kind,e.ref),cop(+e.value))).join('')):'')
 return '<div class="flockGrid roadGrid'+(driver?' driving':'')+'"><div>'+route+'</div><div>'+side+'</div></div>'
}
function tripRates(t){
 const charges=t.stops.filter(s=>s.type.endsWith('In')).map(s=>{
  const egg=s.type==='eggIn',actual=transported(t,egg?'eggOut':'feedOut'),rate=+(egg?t.eggRate:t.bagRate)
  return panel(row('<h2>'+(egg?t.eggCompany:t.feedCompany)+'</h2>',tag(egg?'Huevos':'Alimento','grey'))+
   row(info('Tarifa del servicio',cop(rate)+(egg?' / huevo':' / bulto')),info('Valor previsto',cop(rate*s.qty)))+
   row(info('Entregado por el conductor',num(actual)+' de '+num(s.qty)+' '+stopUnit(s)),info('Valor sobre entregas',actual?cop(actual*rate):'Sin entrega')),'roadMoney')
 }).join('')
 return '<div class="roadCharges">'+charges+'</div>'+panel(row('<h2>Tarifas del viaje</h2>',b('Editar tarifas','tripRate','','edit'))+
 hint('La empresa cobra cada servicio a su empresa cliente. El valor sobre entregas es una estimación con lo validado por el conductor. Facturación, recaudo y recepción en destino se verifican aparte.')+
 (t.changes||[]).map(x=>row(x)).join(''))
}
function ownPeriod(t){
 const month=t.date.slice(0,7),trips=c.trips.filter(v=>v.mode==='own'&&v.plate===t.plate)
 const base=c.roadMonths?.find(x=>x.month===month&&x.plate===t.plate)
 const monthRows=trips.flatMap(v=>v.expenses).filter(e=>e.date.startsWith(month))
 const logs=trips.flatMap(v=>v.stops.filter(s=>s.type==='feedOut').flatMap(s=>s.logs)).filter(x=>x.date.startsWith(month))
 const fuel=sumTrip(monthRows.filter(e=>e.kind==='Combustible'),'value'),other=sumTrip(monthRows.filter(e=>e.kind!=='Combustible'),'value')
 const bags=sumTrip(logs,'qty'),total=base?+base.base + +base.fuel+fuel+other:null
 return {month,base,fuel,other,bags,total,hasFuel:monthRows.some(x=>x.kind==='Combustible'),hasOther:monthRows.some(x=>x.kind!=='Combustible'),qty:base?+base.bags+bags:null}
}
function tripCost(t){
 if(t.mode==='outside')return panel(row('<h2>'+t.provider+'</h2>',tag(t.check?+t.check.value===+t.quote?'Coincide':'Diferencia':'Por validar',!t.check||+t.check.value!==+t.quote?'gold':''))+
 row(info('Pactado antes del transporte',cop(+t.quote)),info('Valor reportado',t.check?cop(+t.check.value):'Sin soporte'))+
 (t.check?row(info('Referencia',t.check.ref),info('Diferencia frente al pacto',cop(t.check.value-t.quote))):'')+hint('El costo de referencia de este servicio es el precio pactado con el transportista. El recorrido queda fuera del cálculo de la flota propia.')+
 b(t.check?'Revisar otro soporte':'Validar valor del tercero','tripCheck','full','list'))
 if(!relation(c,9).bagCost){
  const {month,other,fuel,hasFuel,hasOther}=ownPeriod(t)
  return panel('<h2>'+t.plate+' · Gastos en ruta del mes '+month+'</h2>'+row('Combustible',hasFuel?cop(fuel):'Sin informe')+row('Otros gastos',hasOther?cop(other):'Sin informe')+hint('Solo incluye gastos registrados durante los recorridos. No se aplica una fórmula por bulto.'))
 }
 const state=ownPeriod(t),{month,base,fuel,other,bags,total,qty}=state,monthly=monthlyBagValue(state)
 return '<div class="flockGrid"><div>'+panel(row('<h2>Camión propio · '+t.plate+'</h2>',tag(month,'grey'))+
 row(info('Otros gastos del mes',base?cop(+base.base+other):'Sin base'),info('Combustible del mes',base?cop(+base.fuel+fuel):'Sin base'))+
 row(info('Costo acumulado',base?cop(total):'Sin base'),info('Bultos transportados',base?num(qty):'Sin base'))+
 '<div class="cargoNow">'+icon('box',26)+info('Valor mensual por bulto · Provisional',qty?cop(monthly):'Sin cálculo')+'</div>'+
 (!t.internal&&t.feedCompany?row(info('Tarifa prevista · '+t.feedCompany,cop(+t.bagRate)+' / bulto'),monthly>0&&monthly!==+t.bagRate?b('Revisar tarifa mensual','tripMonthly','text','arrow'):monthly===+t.bagRate?tag('Coincide'):''):'')+
 hint('Se suman los gastos sin combustible y el combustible del mes. El total se divide entre los bultos transportados. Los cobros por huevo se muestran aparte.'))+'</div><div>'+
 panel('<h2>Origen de los datos</h2>'+row('Gastos adicionales en ruta',cop(other))+row('Combustible en ruta',cop(fuel))+row('Bultos validados en la demo',num(bags))+
 '<p>Se agregan a la base del mes. Excluye del saldo inicial los gastos y las entregas ya registrados en estos viajes.</p>'+b('Ver y ajustar base','tripBase','full','edit'))+'</div></div>'
}

const roadNum=(key,label,value='',min=1,max=1000000000,step=1)=>input(key,label,value,'number','min="'+min+'" max="'+max+'" step="'+step+'"')
const roadTariff=(name,label,rate)=>roadNum(name,label,rate,0.01,10000000,0.01)
const newClient=()=>'<div class="roadClient">'+grid(input('place','Punto de entrega *'),roadNum('units','Huevos *','',1,10000000))+b('Retirar parada','tripRemove','text')+'</div>'
function clientRows(){
 return [...document.querySelectorAll('.roadClient')].map(r=>({place:esc(r.querySelector('[name=place]').value.trim()),qty:+r.querySelector('[name=units]').value}))
}
function pairTrip(t){
 wide('Coordinar ida · '+t.id,info(t.order+' · Regreso desde '+t.factory,num(+t.bags)+' bultos para '+t.feedCompany)+
  grid(input('eggCompany','Empresa de los huevos *',t.internal?c.name:c===companies[2]?companies[0].name:'','text',t.internal?'readonly':''),input('eggOrigin','Origen de la carga *'),(t.internal?'':roadTariff('eggRate','Tarifa por huevo · COP *',6)))+
  '<div id="routeClients">'+newClient()+'</div>'+b('Añadir destino','tripAdd','full','plus')+
  (t.mode==='outside'?'<label class="release"><input name="accepted" type="checkbox" required>Confirmo que el precio pactado de '+cop(+t.quote)+' cubre el nuevo recorrido</label>':'')+
  hint('La recogida de alimento se mantiene después de todas las entregas.'),'Añadir ida al viaje',d=>{
   const clients=clientRows()
   if(!clients.length||t.stops[0].logs.length||t.eggCompany)return fail('Revisa la ruta antes de añadir la ida.')
   const {eggCompany,eggOrigin,eggRate}=d
   Object.assign(t,{eggCompany,eggOrigin,eggRate})
   t.stops.unshift(...buildTrip({eggOrigin},clients).stops)
   done(t.id+' · Ida vinculada al pedido '+t.order)
  })
 routeControls(false)
}
function newTrip(localOnly){
 const drivers=tripDrivers()
 if(!drivers.length)return pop('Programar viaje',hint('En Personas y permisos asigna el rol Transporte para toda la empresa. Simula el primer acceso de la persona y vuelve a Viajes y rutas.')+b('Personas y permisos','manageDrivers','full','people'))
 if(ownService(c)&&localOnly===undefined)return pop('¿Para quién es el recorrido?',b('Para clientes · Con tarifa','clientRoute','full','price')+b('Para nuestra operación · Sin tarifa de venta','internalRoute','full','truck'))
 const sell=ownService(c)&&!localOnly
 const targets=sell?(c===companies[2]?[companies[0].name,companies[1].name]:['','']):[c.name,c.name]

 wide('Programar viaje',grid(input('date','Fecha de viaje *',day,'date','min="'+day+'"'),sel('driver','Conductor asignado *',drivers.map(u=>u[0])),sel('mode','Camión *',[['own','Propio'],['outside','De un tercero']]),input('plate','Placa *'))+
 '<div id="outsideFields">'+grid(input('provider','Transportista externo *'),roadNum('quote','Costo pactado del viaje · COP *'))+'</div>'+
 sel('legs','Carga del recorrido',[['both','Ida con huevos y regreso con alimento'],['feed','Solo alimento'],['egg','Solo huevos']])+
 '<div id="feedFields">'+block('Pedido de alimento',grid(input('feedCompany','Empresa del alimento *',targets[1],'text',sell?'':'readonly'),input('order','Referencia de compra *'),input('factory','Fábrica de recogida *'),input('farm','Destino del alimento *'),roadNum('bags','Bultos *','',1,100000),(sell?roadTariff('bagRate','Tarifa prevista por bulto · COP *',6500):'')))+'</div>'+
 '<div id="eggFields">'+block('Entregas de huevos en orden de ruta',grid(input('eggCompany','Empresa de los huevos *',targets[0],'text',sell?'':'readonly'),input('eggOrigin','Origen de la carga *'),(sell?roadTariff('eggRate','Tarifa por huevo · COP *',6):'')))+
 '<div id="routeClients">'+newClient()+'</div>'+b('Añadir destino','tripAdd','full','plus')+'</div>'+
 hint(sell?'Servicio a clientes. El conductor solo verá las paradas y cantidades asignadas.':'Recorrido interno de '+c.name+' · Sin tarifas de venta.'),'Revisar recorrido',d=>{
  const clients=d.legs==='feed'?[]:clientRows()
  if(d.legs!=='feed'&&!clients.length)return fail('Añade al menos una entrega de huevos.')
  if(sell&&[d.feedCompany,d.eggCompany].some(name=>name&&name.toLowerCase()===c.name.toLowerCase()))return fail('Selecciona el recorrido interno para las cargas de la propia empresa.')
  const driver=drivers[+d.driver]
  delete d.place;delete d.units
  const t=buildTrip({...d,internal:!sell,driver,plate:d.plate.toUpperCase().replace(/\s+/g,' '),id:'V-'+(101+(c.trips||[]).length)},clients)
  const form=$('#edit'),callback=apply
  const head=dialog.querySelector('h2').textContent
  wide('Revisar recorrido',row(info(t.plate,driver[0]),date(t.date))+
   t.stops.map((s,i)=>row(info((i+1)+' · '+stopLabel[s.type],s.place),num(s.qty)+' '+stopUnit(s))).join('')+
   (t.mode==='outside'?row(info('Costo pactado · '+t.provider,cop(+t.quote))):'')+
   b('Editar recorrido','tripEdit','text'),'Programar en demo',()=>{
    ;(c.trips??=[]).unshift(t)
    c.currentTrip=t;sub=0;done(t.id+' · Viaje asignado')
   })
  $('[data-a=tripEdit]').onclick=e=>{e.stopPropagation();$('#edit').replaceWith(form);apply=callback;dialog.querySelector('h2').textContent=head;dialog.scrollTop=0;fail('')}
 })
 routeControls(true)
}
function routeControls(full){
 const form=$('#edit')
 const show=(id,on)=>{const box=$(id);box.hidden=!on;box.querySelectorAll('input').forEach(x=>{x.disabled=!on;x.required=on})}
 function refresh(){
  if(full)show('#outsideFields',form.elements.mode.value==='outside')
  if(full)show('#feedFields',form.elements.legs.value!=='egg')
  if(full)show('#eggFields',form.elements.legs.value!=='feed')
  form.querySelectorAll('[data-a=tripRemove]').forEach(x=>x.hidden=form.querySelectorAll('.roadClient').length<2)
 }
 form.onchange=refresh
 form.onclick=e=>{
  const a=e.target.closest('button')?.dataset.a
  if(!['tripAdd','tripRemove'].includes(a))return
  e.stopPropagation()
  if(a==='tripAdd'){$('#routeClients').insertAdjacentHTML('beforeend',newClient());$('#routeClients .roadClient:last-child input').focus()}
  else e.target.closest('.roadClient').remove()
  refresh()
 }
 refresh()
}
function confirmStop(t){
 const s=nextStop(t)
 if(!s)return
 if(t.date>day)return pop('Viaje programado',hint('La fecha del viaje es posterior al corte de la demo.'))
 const last=t.stops.flatMap(v=>v.logs).at(-1)
 const left=remainingStop(s),unit=stopUnit(s)
 const time=last?.date===day&&last.time>nowCO()?last.time:nowCO()
 wide(stopLabel[s.type],row(info('Parada asignada',s.place),tag(t.plate,'grey'))+
 grid(roadNum('qty','Cantidad real · '+unit+' *',left,1,left),input('time','Hora en Colombia *',time,'time'))+
 field({},'note','Observación o referencia')+hint('Pendiente en esta parada · '+num(left)+' '+unit+'. Si es una entrega parcial, explica la diferencia.'),
 'Confirmar en demo',d=>{
  if(s!==nextStop(t)||+d.qty>remainingStop(s))return fail('Revisa el pendiente de esta parada.')
  if(last&&day+d.time<last.date+last.time)return fail('La hora es anterior a la última validación.')
  if(+d.qty<left&&!d.note)return fail('Indica el motivo de la diferencia.')
  s.logs.push({...d,date:day,by:actor()[0]})
  done(t.id+' · '+stopLabel[s.type]+' · '+num(+d.qty)+' '+unit+(remainingStop(s)?' · Parcial':''))
 })
}
function roadExpense(t){
 if(t.date>day)return pop('Viaje programado',hint('El viaje está previsto para después del corte.'))
 wide('Gasto del recorrido',info(t.id+' · '+t.plate,actor()[0])+
 grid(sel('kind','Concepto *',['Combustible','Peaje','Cargue y descargue','Otro'].map(k=>[k,k])),roadNum('value','Importe · COP *'),input('date','Fecha efectiva *',day,'date','min="'+t.date+'" max="'+day+'"'),input('ref','Referencia del soporte *'))+
 field({},'note','Observación')+hint('El gasto se incorpora una vez a los datos provisionales del camión.'),'Registrar en demo',d=>{
  if(c.trips.some(v=>v.plate===t.plate&&v.expenses.some(x=>x.ref.toUpperCase()===d.ref.toUpperCase())))return fail('Ya se registró este soporte para el vehículo.')
  t.expenses.push({...d,by:actor()[0]});done(t.id+' · Gasto registrado')
 })
}
function tripAction(k,n){
 if(!tripAccess())return
 if(k==='tripDetail'&&role<2){c.currentTrip=visibleTrips()[+n];page='trips';sub=c.currentTrip.internal?1:2;render();window.scrollTo(0,0);return}
 if(k==='tripSelect'){c.currentTrip=visibleTrips()[+n];return go('trips')}
 if(k==='tripNew'&&role<2)return newTrip()
 const t=selectedTrip()
 if(!t)return
 if(k==='tripDriver'&&role<2){
  $('#toast').hidden=true
  if(!tripDrivers().includes(t.driver))return note('Revisa la asignación del conductor.')
  role=5;c.person=t.driver;return go('trips')
 }
 if(role===5){
  if(k==='tripDirector'){$('#toast').hidden=true;role=0;c.person=null;return go('trips')}
  if(k==='tripConfirm')return confirmStop(t)
  if(k==='tripExpense'&&t.mode==='own')return roadExpense(t)
  return
 }
 if(k==='tripMonthly'&&relation(c,9).bagCost&&!t.internal&&t.mode==='own'&&t.feedCompany){
  const summary=ownPeriod(t),rate=monthlyBagValue(summary)
  if(!(rate>0))return
  return wide('Tarifa mensual · '+t.id,info(t.plate+' · '+summary.month,cop(summary.total)+' ÷ '+num(summary.qty)+' bultos')+
   row(info('Tarifa prevista',cop(+t.bagRate)),info('Valor por bulto',cop(rate)))+
   row(info('Importe previsto del alimento · '+num(+t.bags)+' bultos',cop(rate*t.bags)))+
   hint('Se guardará el valor provisional de este momento solo para este viaje. Los cambios posteriores del mes no modificarán la tarifa aplicada.'),'Aplicar al viaje en demo',()=>{
    ;(t.changes??=[]).unshift('Bulto · '+cop(+t.bagRate)+' → '+cop(rate)+' · '+summary.month+' · '+cop(summary.total)+' / '+num(summary.qty)+' bultos')
    t.bagRate=rate;sub=1;done(t.id+' · Tarifa mensual aplicada')
   })
 }
 if(k==='tripPair'&&!t.eggCompany&&t.feedCompany&&nextStop(t)===t.stops[0]&&!t.stops[0].logs.length)return pairTrip(t)
 if(k==='tripRate'&&!t.internal){
  return wide('Tarifas · '+t.id,(t.eggCompany?roadTariff('eggRate',t.eggCompany+' · COP por huevo *',t.eggRate):'')+
   (t.feedCompany?roadTariff('bagRate',t.feedCompany+' · COP por bulto *',t.bagRate):'')+input('reason','Motivo del ajuste *')+
   hint('El cambio aplica solo al viaje seleccionado y recalcula sus importes provisionales.'),'Actualizar en demo',d=>{
    const changes=['eggRate','bagRate'].filter(key=>d[key]&&+d[key]!==+t[key])
    if(!changes.length)return fail('Indica un cambio de tarifa.')
    ;(t.changes??=[]).unshift(changes.map(key=>(key==='eggRate'?'Huevo':'Bulto')+' · '+cop(+t[key])+' → '+cop(+d[key])).join(' / ')+' · '+d.reason)
    for(const key of changes)t[key]=d[key]
    done(t.id+' · Tarifas actualizadas')
   })
 }
 if(k==='tripCheck'&&t.mode==='outside')return wide('Contrastar cuenta de cobro',info('Costo pactado con '+t.provider,cop(+t.quote))+
  input('ref','Referencia de la cuenta *')+roadNum('value','Valor del soporte · COP *')+
  hint('El valor pactado se conserva aunque el soporte presente una diferencia.'),'Comparar',d=>{
   ;(t.checks??=[]).push(d);t.check=d;done(t.id+(+d.value===+t.quote?' · Valor coincidente':' · Revisar diferencia'))
  })
 if(k==='tripBase'&&t.mode==='own'){
  const {month,base}=ownPeriod(t)
  wide('Base mensual · '+t.plate,info('Período',month)+hint('Incluye solo cantidades e importes del mes que todavía no figuren en los viajes de esta demo. Si los gastos ya incluyen combustible, sepáralo antes de registrar la base.')+
   roadNum('base','Otros gastos sin combustible · COP *',base?.base??'',0,100000000000)+roadNum('fuel','Combustible · COP *',base?.fuel??'',0,100000000000)+roadNum('bags','Bultos ya transportados *',base?.bags??'',0),
   'Actualizar en demo',d=>{
    if(base)Object.assign(base,d)
    else (c.roadMonths??=[]).push({...d,plate:t.plate,month})
    done(t.plate+' · Base de transporte actualizada')
   })
 }
}
