// Propuesta de transporte en memoria. Un recorrido reúne varios servicios y paradas.
paths.truck='M2 5h12v12H7m-4 0H2V5m12 4h4l4 5v3h-2m-4 0h-2M7 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0m13 0a2 2 0 1 1-4 0 2 2 0 1 1 4 0'
const tripAccess=()=>c!==portfolio&&c.areas.includes(activities[9])&&[0,1,5].includes(role)&&!!actor()&&grants(actor()).some(([r,s])=>r===role&&s==='*')
const visibleTrips=()=>!tripAccess()?[]:(c.trips||[]).filter(t=>role!==5||t.driver===actor())
const selectedTrip=()=>visibleTrips().includes(c.currentTrip)?c.currentTrip:visibleTrips()[0]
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
 const other=buildTrip({id:'V-102',date:day,driver,plate:'EXT 02',mode:'outside',provider:'Fletes del Valle',quote:540000,feedCompany:companies[1].name,bags:100,bagRate:7000,order:'OC-220',factory:'Fábrica del Sur',farm:'Los Cedros'},[])
 x.trips=[t,other]
 x.roadMonths=[{month:day.slice(0,7),plate:t.plate,base:4950000,fuel:1550000,bags:1000}]
}
function startTrips(){
 ci=2;c=companies[ci];role=0;offline=false;c.person=null;hi=fi=0;go('trips')
}
function tripDashboard(){
 const list=visibleTrips()
 return title('Indicadores de transporte',c.name+' · Viajes de la demo · '+date(day),b('Ver viajes','go:trips','primary','truck'))+
 stats([['truck','Viajes',list.length],['time','Por completar',list.filter(nextStop).length],['egg','Huevos entregados',num(list.reduce((n,t)=>n+transported(t,'eggOut'),0))],['box','Bultos entregados',num(list.reduce((n,t)=>n+transported(t,'feedOut'),0))]])+
 panel('<h2>Actividad de transporte</h2>'+list.map((t,i)=>row(info(t.id+' · '+t.plate,tripState(t)),b('Abrir recorrido','tripSelect:'+i,'text','arrow'))).join(''))
}
function tripView(){
 const driver=role===5,t=selectedTrip()
 const heading=title(driver?'Mi ruta':'Viajes y rutas',c.name+' · '+date(day)+' · Simulación',driver?'':add('Programar viaje','tripNew'))
 if(!t)return heading+panel(empty(driver?'No hay viajes asignados a este conductor.':'Programa un recorrido con un vehículo propio o contratado.'))
 c.currentTrip=t
 const bar='<div class="scopebar">'+sel('tripPick','Recorrido',visibleTrips().map(v=>v.id+' · '+v.plate+' · '+(v.mode==='own'?'Propio':'Tercero')),visibleTrips().indexOf(t))+
 info('Conductor',t.driver[0])+info('Fecha programada',date(t.date))+tag(tripState(t),nextStop(t)?'gold':'')+'</div>'
 const menu=driver?'':'<div class="flockTabs">'+tabs(['Recorrido','Tarifas y cobros',t.mode==='own'?'Costo mensual':'Costo del tercero'])+'</div>'
 return heading+menu+bar+(driver||sub===0?routeView(t,driver):sub===1?tripRates(t):tripCost(t))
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
  return row(info(egg?'Ida · Huevos':'Alimento · '+t.order,egg?t.eggCompany:t.feedCompany),num(transported(t,egg?'eggOut':'feedOut'))+' / '+num(v.qty)+' '+stopUnit(v.type)+' entregados')
 }).join('')+(t.eggCompany&&t.feedCompany?hint('El tramo desde el último cliente hasta la fábrica se hace vacío. La recogida de alimento se habilita al entregar todos los huevos.'):''))
 const side=next+cargo+(t.expenses.length?panel('<h2>Gastos reportados</h2>'+t.expenses.map(e=>row(info(e.kind,e.ref),cop(+e.value))).join('')):'')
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
 hint('Transagro cobra cada servicio a su empresa cliente. El valor sobre entregas es una estimación con lo validado por el conductor. Facturación, recaudo y recepción en destino se verifican aparte.')+
 (t.changes||[]).map(x=>row(x)).join(''))
}
function ownPeriod(t){
 const month=t.date.slice(0,7),trips=c.trips.filter(v=>v.mode==='own'&&v.plate===t.plate)
 const base=c.roadMonths?.find(x=>x.month===month&&x.plate===t.plate)
 const monthRows=trips.flatMap(v=>v.expenses).filter(e=>e.date.startsWith(month))
 const logs=trips.flatMap(v=>v.stops.filter(s=>s.type==='feedOut').flatMap(s=>s.logs)).filter(x=>x.date.startsWith(month))
 const fuel=sumTrip(monthRows.filter(e=>e.kind==='Combustible'),'value'),other=sumTrip(monthRows.filter(e=>e.kind!=='Combustible'),'value')
 const bags=sumTrip(logs,'qty'),total=base?+base.base + +base.fuel+fuel+other:null
 return {month,base,fuel,other,bags,total,qty:base?+base.bags+bags:null}
}
function tripCost(t){
 if(t.mode==='outside')return panel(row('<h2>'+t.provider+'</h2>',tag(t.check?+t.check.value===+t.quote?'Coincide':'Diferencia':'Por validar',!t.check||+t.check.value!==+t.quote?'gold':''))+
 row(info('Pactado antes del transporte',cop(+t.quote)),info('Valor reportado',t.check?cop(+t.check.value):'Sin soporte'))+
 (t.check?row(info('Referencia',t.check.ref),info('Diferencia frente al pacto',cop(t.check.value-t.quote))):'')+hint('El costo de referencia de este servicio es el precio pactado con el transportista. El recorrido queda fuera del cálculo de la flota propia.')+
 b(t.check?'Revisar otro soporte':'Validar valor del tercero','tripCheck','full','list'))
 const {month,base,fuel,other,bags,total,qty}=ownPeriod(t)
 return '<div class="flockGrid"><div>'+panel(row('<h2>Camión propio · '+t.plate+'</h2>',tag(month,'grey'))+
 row(info('Otros gastos del mes',base?cop(+base.base+other):'Sin base'),info('Combustible del mes',base?cop(+base.fuel+fuel):'Sin base'))+
 row(info('Costo acumulado',base?cop(total):'Sin base'),info('Bultos transportados',base?num(qty):'Sin base'))+
 '<div class="cargoNow">'+icon('box',26)+info('Valor mensual por bulto · Provisional',qty?cop(total/qty):'Sin cálculo')+'</div>'+
 hint('Se suman los gastos sin combustible y el combustible del mes. El total se divide entre los bultos transportados. Los cobros por huevo se muestran aparte.'))+'</div><div>'+
 panel('<h2>Origen de los datos</h2>'+row('Gastos adicionales en ruta',cop(other))+row('Combustible en ruta',cop(fuel))+row('Bultos validados en la demo',num(bags))+
 '<p>Se agregan a la base del mes. Excluye del saldo inicial los gastos y las entregas ya registrados en estos viajes.</p>'+b('Ver y ajustar base','tripBase','full','edit'))+'</div></div>'
}
