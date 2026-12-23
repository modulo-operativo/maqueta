// Los acuerdos comerciales existen aunque todavía no haya encasete.
const hasFlock=()=>flockLots().length>0||(c!==portfolio&&role===0&&c.areas.includes(activities[0])&&companyDirector())
const dealType=a=>a.type==='pre'?'Preventa':'Venta de aves propias'
const grossDeal=a=>Number(a.count)*Number(a.price)
const moneyTotal=lines=>lines.reduce((s,v)=>s+Number(v.value),0)
const applied=a=>moneyTotal(a.dues.flatMap(v=>v.payments))
const dueBalance=v=>v.value-moneyTotal(v.payments)
const nextId=(x,prefix)=>prefix+'-'+String(x.contractSeq=(x.contractSeq||0)+1).padStart(2,'0')
const companyDirector=()=>role===0&&actor()&&grants(actor()).some(([r,s])=>r===0&&s==='*')
function dealButtons(a,i,sent){
 return '<div class="dealActions">'+b('Ver acuerdo','flockInfo:'+i,'','right')+b('Plan de pagos','dueList:'+i,'','price')+
 (sent?b('Guía Hy-Line','guideList:'+i,'primary','list'):'')+'</div>'
}
function createDeal(h,plan){
 const pre=!h
 if(pre&&(!companyDirector()||!plan||plan.closed))return
 const arrival=h?.record.arrival
 wide(pre?'Preventa · '+plan.code:'Acuerdo · '+h.lot,
  (pre?hint('Cupo restante · '+num(spaceLeft(plan))+' aves. Llegada prevista el '+date(plan.start)+'.'):h.record.fromPlan?hint('Preventa cerrada. Esta venta corresponde a las aves propias del ciclo.'):sel('type','Origen comercial',[['own','Venta de aves propias'],['pre','Preventa previa al encasete']],'own'))+
  grid(input('customer','Cliente *'),input('signed','Fecha del acuerdo *',day,'date','max="'+day+'"'),
  input('count','Aves acordadas *','','number','min="1" max="10000000"'),input('price','Precio por ave · COP *','','number','min="1" max="10000000"'))+
  (pre?exitField(plan,{}):hint('Encasete del lote · '+date(arrival)))+
  '<p>El precio por ave incluye alimento. Puedes pactar varias cuotas y destinar pagos a conceptos específicos.</p>',
  pre?'Crear preventa':'Crear acuerdo en demo',d=>{
   if(pre&&+d.count>spaceLeft(plan))return fail('No alcanza el cupo. Registra esta preventa en otro lote o ajusta la cantidad.')
   if(pre&&d.signed>plan.start)return fail('El acuerdo debe ser previo a la llegada o del mismo día.')
   if(!pre&&h.record.fromPlan){
    d.type='own'
    const limit=h.record.ownAtOrder-birdSum((h.record.agreements||[]).filter(a=>a.type==='own'))
    if(+d.count>limit)return fail('Quedan '+num(limit)+' aves propias sin acuerdo en el plan. Usa otro lote para la preventa.')
   }
   if(!pre&&d.type==='pre'&&d.signed>arrival)return fail('Una preventa debe acordarse antes del encasete o ese mismo día.')
   if(!pre&&d.type==='own'&&d.signed<arrival)return fail('El acuerdo es anterior al encasete. Elige preventa.')
   const list=pre?(c.presales??=[]):(h.record.agreements??=[])
   const a={...d,id:nextId(c,pre?'PV':'AC'),type:pre?'pre':d.type,dues:[]}
   if(pre)a.plan=plan
   list.push(a)
   done(a.id+' · Acuerdo registrado')
  })
}
function dealDetail(h,a){
 const moves=salesOf(h.record).filter(m=>m.agreement===a.id)
 const i=h.record.agreements.indexOf(a)
 wide(a.id+' · '+a.customer,row(info(dealType(a),date(a.signed)),tag(h.lot,'grey'))+
 grid(info('Cantidad acordada',num(+a.count)+' aves'),info('Sin remisión',num(a.count-birdSum(moves))+' aves'))+
 block('Información comercial · Dirección',grid(info('Precio por ave con alimento',cop(+a.price)),info('Valor bruto acordado',cop(grossDeal(a))),info('Abonos registrados',cop(applied(a))),info('Pendiente del acuerdo',cop(grossDeal(a)-applied(a))))+b('Plan de pagos','dueList:'+i,'full','price'))+
 block('Remisiones',moves.map(m=>row(info(m.support,num(+m.count)+' aves'),tag(m.approval?'Aprobada':'Pendiente',m.approval?'':'gold'))).join('')||empty('Sin remisiones.'))+
 (moves.some(m=>m.approval)?b('Guía Hy-Line del cliente','guideList:'+i,'full','list'):''))
}
function dueList(a,id){
 const total=grossDeal(a),paid=applied(a),unplanned=total-moneyTotal(a.dues)
 const items=a.dues.map((q,i)=>{
  const left=dueBalance(q)
  return '<div class="installment">'+row(info(date(q.date)+' · '+q.item,cop(+q.value)),tag(!left?'Cubierta':q.date<day?'Vencida':q.date===day?'Vence hoy':'Programada',left?'gold':''))+
   q.payments.map(p=>row(info('Abono · '+date(p.date)+' · '+p.ref+(p.recipient?' · '+p.recipient:''),cop(+p.value)),tag('Registrado','grey'))).join('')+
   (left?row(info('Pendiente de la cuota',cop(left)),b('Registrar abono','instPay:'+id+'-'+i,'','plus')):'')+'</div>'
 }).join('')
 wide('Plan de pagos · '+a.customer,
  row(info(a.id+' · '+dealType(a)+' · '+date(a.signed),num(+a.count)+' aves × '+cop(+a.price)),tag('Alimento incluido','grey'))+
  '<div class="budget">'+grid(info('Total acordado · COP',cop(total)),info('Saldo del acuerdo',cop(total-paid)))+
  '<div class="meter"><span style="width:'+100*paid/total+'%"></span></div>'+row(info('Abonos registrados',cop(paid)),info('Falta programar',cop(unplanned)))+'</div>'+
  hint('Cada abono se descuenta una sola vez del precio acordado. El concepto indica a qué se dirige el dinero. No crea otro cargo ni confirma un pago al proveedor.')+
  block('Cuotas por fecha',items||empty('Aún no se han definido cuotas.'))+(unplanned?b('Pactar cuota','newDue:'+id,'full primary','plus'):''))
}
function addDue(a,id){
 const available=grossDeal(a)-moneyTotal(a.dues)
 wide('Pactar cuota · '+a.id,info('Falta programar',cop(available))+
  grid(input('date','Fecha pactada *',day,'date','min="'+a.signed+'"'),input('value','Valor · COP *','','number','min="1" step="1"'))+
  input('item','Concepto acordado *','','text','placeholder="Por ejemplo, alimento"')+b('Volver al plan','dueList:'+id,'text'),'Guardar cuota',d=>{
   if(+d.value>available)return fail('La suma de las cuotas supera el precio pactado. Quedan '+cop(available)+' por programar.')
   a.dues.push({...d,payments:[]});a.dues.sort((x,y)=>x.date.localeCompare(y.date))
   render();dueList(a,id)
  })
}
function payDue(a,id,q){
 wide('Registrar abono · '+a.id,row(info(q.item,'Cuota del '+date(q.date)),tag('Pendiente '+cop(dueBalance(q)),'gold'))+
  grid(input('date','Fecha del pago *',day,'date','min="'+a.signed+'" max="'+day+'"'),input('value','Abono · COP *','','number','min="1" step="1"'),input('ref','Referencia del pago *'),field({},'recipient','Destinatario del pago'))+b('Volver al plan','dueList:'+id,'text'),'Registrar en demo',d=>{
   if(+d.value>dueBalance(q))return fail('El valor excede el pendiente de esta cuota.')
   if(a.dues.some(v=>v.payments.some(p=>p.ref.toUpperCase()===d.ref.toUpperCase())))return fail('Ya hay un pago con esa referencia en el acuerdo.')
   q.payments.push(d);render();dueList(a,id)
  })
}
function contractAction(k,n=''){
 if(k.startsWith('cycle'))return cycleAction(k,n)
 if(!['dueList','newDue','instPay','guideList','guideOpen','inboxOpen'].includes(k))return false
 if(role!==0)return
 if(k==='inboxOpen'){const projection=inboxFor()[+n];if(projection)enterReader(projection);return}
 const [id,index]=n.split('-')
 const h=c.focus,pre=id.startsWith('p')
 const a=pre?(companyDirector()?c.presales?.[+id.slice(1)]:null):flockLots().includes(h)?h.record.agreements?.[+id]:null
 if(!a)return
 if(k==='dueList')return dueList(a,id)
 if(k==='newDue')return addDue(a,id)
 if(k==='instPay'&&a.dues[+index])return payDue(a,id,a.dues[+index])
 if(!pre&&k==='guideList')return guideList(h,a)
 if(!pre&&k==='guideOpen')return openSlip(h,a,index)
}

// El cupo aplica a un ciclo previsto. Nunca se calcula disponibilidad física desde las preventas.
function seedCycles(x,h){
 const free={name:'Galpón C',f:h.f,lot:'',install:{housing:'Piso',capacity:5000}}
 x.houses.push(free)
 x.cycles=[
  {house:h,code:'B32-DEMO',start:'2027-03-02',quota:9000,own:1500},
  {house:h,code:'B33-DEMO',start:'2027-06-22',quota:9500,own:0},
  {house:free,code:'C01-DEMO',start:day,quota:4500,own:500}
 ]
 const [p,,r]=x.cycles
 Object.assign(x.presales[0],{plan:p,exit:'2027-04-12'})
 x.presales.push({plan:p,id:'PV-02',customer:'Aves del Valle',type:'pre',signed:'2026-12-16',count:4500,price:20000,exit:'2027-06-21',dues:[]},
 {plan:r,id:'PV-03',customer:'Finca La Colina',type:'pre',signed:'2026-11-20',count:4000,price:19000,exit:'2027-04-12',dues:[]})
 x.contractSeq=3
 seedTurn(x,h.f)
}
const cycleEnd=p=>offsetDate(p.start,111)
const planSales=p=>(c.presales||[]).filter(a=>a.plan===p)
const booked=p=>p.closed?.count??(+p.own+birdSum(planSales(p)))
const spaceLeft=p=>p.quota-booked(p)
const houseTitle=h=>c.farms[h.f]+' · '+h.name
const exitField=(p,d)=>field({exit:d.exit||cycleEnd(p)},'exit','Salida prevista del cliente *','date','required min="'+p.start+'" max="'+cycleEnd(p)+'"')
const phaseOf=p=>p.departed?'Salida total':p.receipt?'En levante':p.order?'Pedido registrado':p.closed?'Venta cerrada':spaceLeft(p)===0?'Cupo completo':'En preventa'
const planPlace=p=>p.code+' · '+houseTitle(p.house)
const rangeOverlap=p=>(c.cycles||[]).filter(v=>v!==p&&!v.receipt&&v.house===p.house&&v.start<=cycleEnd(p)&&p.start<=cycleEnd(v))
function cycleRisks(p){
 const h=p.house,alerts=[]
 if(!+h.install.capacity)alerts.push('Falta la capacidad de referencia del galpón.')
 else if(+p.quota>+h.install.capacity)alerts.push('El cupo supera la referencia del galpón. Comprueba el espacio antes de confirmar.')
 if(h.lot&&h.lot!==p.code)alerts.push('Actualmente ocupado por '+h.lot+'. La llegada requiere salida total, limpieza, esterilización y alistamiento.')
 const matches=rangeOverlap(p)
 if(matches.length)alerts.push('Fechas coincidentes con '+matches.map(x=>x.code).join(', ')+'. Separa los ciclos. El galpón solo admite un lote a la vez.')
 return alerts.join(' ')
}
function cycleBoard(){
 const list=c.cycles||[],i=list.includes(c.chosenCycle)?list.indexOf(c.chosenCycle):0,p=list[i]
 if(!p)return panel('<h2>Planifica el primer lote</h2>'+hint('Define el galpón, el cupo para este ciclo y la llegada estimada de pollitas de un día. Después podrás ir sumando preventas.')+(!c.houses.length?b('Configurar granjas y galpones','go:map','full','farm'):''))
 const sales=planSales(p),sold=p.closed?.sold??birdSum(sales),own=+p.own,total=booked(p),free=spaceLeft(p)
 const nav='<div class="scopebar cycleTop">'+sel('chooseCycle','Lote planificado',list.map((v,j)=>[j,v.code+' · '+date(v.start)+' · '+phaseOf(v)]),i)+
 info('Ubicación',houseTitle(p.house))+info('Capacidad de referencia',+p.house.install.capacity?num(+p.house.install.capacity)+' aves':'Sin definir')+tag(phaseOf(p),p.closed?'':'gold')+'</div>'
 const dates=row(info('Llegada · 1 día de edad',date(p.start)),info('Fin de semana 16',date(cycleEnd(p))))
 const chart=Array.from({length:16},(_,n)=>{
  const d=offsetDate(p.start,n*7)
  const count=own+birdSum((p.closed?.groups||sales).filter(a=>a.exit>=d))
  return '<div title="Semana '+(n+1)+' · '+num(count)+' aves"><span>'+num(count)+'</span><i style="height:'+Math.round(100*count/p.quota)+'%"></i><small>'+(n+1)+'</small></div>'
 }).join('')
 const capacity=panel(row('<h2>Cupo del lote</h2>',p.closed?tag('Cierre confirmado'):b('Ajustar cupo y fechas','cycleEdit:'+i,'text','edit'))+
 '<div class="cycleCount"><strong>'+num(total)+'</strong> de '+num(+p.quota)+' aves</div>'+
 '<div class="meter capacity"><span style="width:'+100*sold/p.quota+'%"></span><i style="width:'+100*own/p.quota+'%"></i></div>'+
 '<div class="capacityKeys">'+info('Preventas',num(sold))+info('Propias',num(own))+info(p.closed?'Sin asignar al cierre':'Cupos libres',num(free))+'</div>'+
 (p.closed?'':free?b('Agregar preventa','cycleSale:'+i,'full primary','plus'):hint('El cupo está completo. Puedes ajustar clientes o cerrar la venta para preparar el pedido.'))+
 b('Vender en otro lote','cycleOther:'+i,'full','arrow'))
 const lines=sales.map(a=>{
  const idx=c.presales.indexOf(a)
  return '<div class="deal">'+row(info(a.id+' · '+a.customer,num(+a.count)+' aves'),info('Salida prevista · S'+weekAt(p.start,a.exit),date(a.exit)))+
  '<div class="dealActions">'+b('Plan de pagos','dueList:p'+idx,'','price')+(!p.closed?b('Ajustar o cambiar lote','cycleClient:'+idx,'','edit'):'')+'</div></div>'
 }).join('')
 const actions=p.departed?'':p.receipt?b('Ver lote y entregas','cycleActive:'+i,'full primary','arrow'):p.order?b(canReceive(p.house)?'Registrar llegada':'Llegada bloqueada','cycleArrive:'+i,'full primary','bird'):p.closed?b('Registrar pedido','cycleOrder:'+i,'full primary','list'):total?b('Cerrar venta del lote','cycleClose:'+i,'full','check'):''
 const order=panel('<h2>Pedido de pollitas</h2>'+dates+row(info(p.closed?'Cantidad al cierre':'Cantidad prevista',num(total)+' pollitas de un día'),tag('16 semanas','grey'))+
 (p.order?row(info('Pedido · '+p.order.ref,date(p.order.date)),info('Pedidas',num(+p.order.quantity))):'')+
 (p.receipt?row(info('Llegada real',date(p.receipt.arrival)),info('Recibidas',num(+p.receipt.birds))):'')+
 (cycleRisks(p)&&!p.receipt?hint(cycleRisks(p)):'')+actions+(!p.closed?'<p>Completar el cupo deja la venta abierta hasta que Dirección confirme el cierre. El pedido y la llegada se registran después.</p>':''))
 return nav+'<div class="flockGrid"><div>'+capacity+panel('<h2>Clientes del lote</h2>'+(p.receipt?hint(p.departed?'Lote finalizado. Consulta el historial del galpón.':'Los acuerdos se conservan en el lote activo.'):lines||empty(p.closed?'Cierre sin preventas. Las aves previstas son propias.':'Sin preventas. Puedes reservar aves propias o agregar clientes.')))+'</div><div>'+(p.receipt?'':panel('<h2>Estado del galpón</h2>'+turnPanel(p.house)))+order+
 panel('<h2>Ocupación prevista</h2><p>Aves al inicio de cada semana</p><div class="weeks">'+chart+'</div><p>Proyección de preventas y aves propias. Las salidas tempranas reducen la ocupación posterior, sin crear cupos al inicio.</p>')+
 (p.changes?.length?panel('<h2>Ajustes del ciclo</h2>'+p.changes.map(t=>row(t)).join('')):'')+'</div></div>'
}
function cycleEdit(p){
 if(!c.houses.length)return pop('Planificar lote',hint('Añade una granja y un galpón antes de planificar el ciclo.'))
 const o=p||{start:day,own:0},idx=p?c.houses.indexOf(p.house):0
 wide(p?'Ajustar '+p.code:'Planificar lote',grid(p?info('Galpón',houseTitle(p.house)):sel('house','Galpón *',c.houses.map(h=>houseTitle(h)),idx),
 p?info('Lote',p.code):input('code','Código previsto *'),field(o,'start','Llegada estimada *','date','required min="'+day+'" max="9998-12-31"'),info('Duración','16 semanas'),
 field(o,'quota','Cupo de este ciclo *','number','required min="1" step="1" max="10000000"'),field(o,'own','Aves propias incluidas *','number','required min="0" step="1" max="10000000"'))+
 '<p id="cycleHelp"></p>'+hint('Puedes ajustar el cupo sin cambiar la capacidad de referencia. Al cambiar la llegada, las salidas previstas conservan su edad relativa.')+(p?input('reason','Motivo del ajuste *'):''),
 p?'Guardar ajuste':'Crear lote en preventa',d=>{
  if(!p&&[...c.houses.flatMap(h=>[h.lot,...(h.turns||[]).map(t=>t.lot)]),...(c.cycles||[]).map(v=>v.code)].some(v=>v.toUpperCase()===d.code.toUpperCase()))return fail('Ese código de lote ya existe.')
  const home=p?p.house:c.houses[+d.house]
  if(home.lot&&home.record?.stage===activities[0]&&home.record.arrival&&d.start<=offsetDate(home.record.arrival,111))
   return fail('La fecha coincide con el ciclo de 16 semanas de '+home.lot+'. Revisa la llegada prevista.')
  const collision=(c.cycles||[]).find(v=>v!==p&&!v.receipt&&v.house===home&&v.start<=cycleEnd(d)&&d.start<=cycleEnd(v))
  if(collision)return fail('Las fechas coinciden con '+collision.code+'. Este galpón solo admite un lote a la vez.')
  if(+d.own+(p?birdSum(planSales(p)):0)>+d.quota)return fail('El cupo debe cubrir las preventas y las aves propias. Ajusta primero las cantidades.')
  if(p){
   for(const a of planSales(p))a.exit=offsetDate(d.start,Math.round((Date.parse(a.exit)-Date.parse(p.start))/86400000))
   ;(p.changes??=[]).unshift('Cupo '+p.quota+' → '+d.quota+' · Propias '+p.own+' → '+d.own+' · '+date(p.start)+' → '+date(d.start)+' · '+d.reason)
   Object.assign(p,d)
  }else{
   const item={...d,house:c.houses[+d.house]}
   ;(c.cycles??=[]).push(item);c.chosenCycle=item
  }
  sub=1;done('Planificación actualizada')
 })
 const el=$('#edit').elements
 function refresh(){
  const h=p?p.house:c.houses[+el.house.value],capacity=+h.install.capacity
  if(!p&&!el.quota.value)el.quota.value=capacity||''
  $('#cycleHelp').textContent='Referencia · '+(capacity?num(capacity)+' aves':'Sin definir')+(el.start.value&&el.start.checkValidity()?' · Fin de semana 16 · '+date(offsetDate(el.start.value,111)):'')
 }
 if(!p)el.house.onchange=()=>{el.quota.value='';refresh()}
 el.start.oninput=refresh;refresh()
}
function adjustClient(a){
 const current=a.plan,plans=c.cycles.filter(p=>!p.closed&&p.start>=a.signed)
 wide('Ajustar preventa · '+a.customer,sel('target','Lote de destino *',plans.map((p,j)=>[j,p.code+' · '+num(spaceLeft(p)+(p===current?+a.count:0))+' para asignar']),plans.indexOf(current))+
 grid(field(a,'count','Aves acordadas *','number','required min="1" step="1"'),exitField(current,a))+input('reason','Motivo del cambio *')+
 hint('La preventa se mueve completa con sus cuotas y abonos. Si necesitas vender una cantidad adicional en otro lote, crea otra preventa.'),'Guardar ajuste',d=>{
  const target=plans[+d.target]
  if(+d.count>spaceLeft(target)+(target===current?+a.count:0))return fail('No hay cupo suficiente en ese lote.')
  if(d.count*a.price<moneyTotal(a.dues))return fail('La nueva cantidad no cubre las cuotas pactadas. Revisa el acuerdo antes de reducirla.')
  const reason=a.id+' · '+current.code+' → '+target.code+' · '+a.count+' → '+d.count+' aves · '+date(a.exit)+' → '+date(d.exit)+' · '+d.reason
  for(const plan of new Set([current,target]))(plan.changes??=[]).unshift(reason)
  Object.assign(a,{plan:target,count:d.count,exit:d.exit});c.chosenCycle=target;done('Preventa ajustada')
 })
 const el=$('#edit').elements
 el.target.onchange=()=>{
  const plan=plans[+el.target.value];el.exit.min=plan.start;el.exit.max=cycleEnd(plan);el.exit.value=plan===current?a.exit:el.exit.max
 }
}
function cycleAction(k,n){
 if(!companyDirector()||page!=='flock')return
 const p=c.cycles?.[+n]
 if(k==='cycleAdd')return cycleEdit()
 if(k==='cycleClient'){
  const a=c.presales[+n]
  if(a&&!a.plan.closed)return adjustClient(a)
  return
 }
 if(!p)return
 const h=p.house
 if(k==='cycleOther'){
  const options=c.cycles.filter(v=>v!==p&&!v.closed&&spaceLeft(v)>0)
  return wide('Continuar en otro lote',options.map(v=>b(v.code+' · '+date(v.start)+' · '+num(spaceLeft(v))+' cupos','cycleSale:'+c.cycles.indexOf(v),'full','bird')).join('')+b('Planificar otro lote','cycleAdd','full','plus'))
 }
 if(k==='cycleActive'&&p.receipt&&!p.departed&&h.lot===p.code){c.focus=h;return go('flock')}
 if(!p.closed){
  if(k==='cycleEdit')return cycleEdit(p)
  if(k==='cycleSale'&&spaceLeft(p)>0){c.chosenCycle=p;render();return createDeal(null,p)}
  if(k==='cycleClose'&&booked(p)>0){
   const alerts=cycleRisks(p)
   return wide('Cerrar venta · '+p.code,grid(info('Preventas',num(birdSum(planSales(p)))),info('Propias',num(+p.own)),info('Total previsto',num(booked(p))),info('Sin asignar',num(spaceLeft(p))))+
    hint('Las cantidades y los clientes quedarán fijos para el pedido. Las cuotas continúan abiertas. Las ventas adicionales irán a otro lote.')+
    (alerts?hint(alerts)+'<label class="release"><input type="checkbox" required name="review">Revisé el cupo y las fechas previstas</label>':''),'Confirmar cierre comercial',()=>{
     p.closed={count:booked(p),sold:birdSum(planSales(p)),groups:planSales(p).map(a=>({count:a.count,exit:a.exit})),date:day}
     done(p.code+' · Venta cerrada, pedido pendiente')
    })
  }
  return
 }
 if(k==='cycleOrder'&&!p.order){
  return wide('Pedido · '+p.code,info('Llegada prevista · '+date(p.start),num(p.closed.count)+' pollitas de un día')+
   grid(input('ref','Referencia del pedido *'),input('date','Fecha de pedido *',day,'date','min="'+p.closed.date+'" max="'+day+'"'),input('quantity','Cantidad pedida *',p.closed.count,'number','min="1" max="10000000" step="1"'),field({},'reason','Motivo de diferencia'))+hint('Simulación interna. No envía pedidos ni registra aves recibidas.'),'Registrar pedido en demo',d=>{
    if(+d.quantity!==p.closed.count&&!d.reason)return fail('Explica la diferencia frente al cierre comercial.')
    if(c.cycles.some(v=>v.order?.ref.toLowerCase()===d.ref.toLowerCase()))return fail('Ya se usó esa referencia de pedido.')
    p.order=d;done(p.code+' · Pedido registrado en demo')
   })
 }
 if(k==='cycleArrive'&&p.order&&!p.receipt){
  if(!canReceive(h))return pop(h.lot?'Galpón ocupado':'Preparación pendiente',hint(arrivalBlock(h,{}))+turnPanel(h))
  wide('Llegada de pollitas · '+p.code,info(houseTitle(h),num(+p.order.quantity)+' pedidas · 1 día de edad')+
   grid(input('arrival','Llegada efectiva *',day,'date','min="'+p.order.date+'" max="'+day+'"'),arrivalClock(h,{}),input('birth','Nacimiento informado *',day,'date','max="'+day+'"'),input('birds','Aves recibidas *','','number','min="1" step="1" max="10000000"'),field({},'line','Línea genética'),field({},'origin','Procedencia'),field({},'reason','Motivo de diferencia'))+
   hint('Se abrirá el lote con las cantidades efectivas. La revisión documental y el saldo oficial siguen separados.'),'Abrir lote en demo',d=>{
    const blocked=arrivalBlock(h,d);if(blocked)return fail(blocked)
    if(d.birth>d.arrival)return fail('El nacimiento debe ser anterior o igual a la llegada.')
    if(d.birth<offsetDate(d.arrival,-1)&&!d.reason)return fail('Estas aves superan un día de edad. Documenta la diferencia frente al pedido.')
    if(+d.birds!==+p.order.quantity&&!d.reason)return fail('Documenta la diferencia entre recepción y pedido.')
    const list=planSales(p)
    p.receipt=d
    c.presales=(c.presales||[]).filter(a=>a.plan!==p)
    for(const a of list)delete a.plan
    h.date=d.arrival;h.lot=p.code
    h.record={...h.install,...d,company:c.name,house:h.name,farm:{...c.sites[h.f]},code:p.code,arrival:d.arrival,start:d.arrival,stage:activities[0],basis:'birth',planWeek:'16',agreements:list,fromPlan:true,ownAtOrder:p.own}
    c.focus=h;sub=0;done(p.code+' · Llegada registrada')
   })
 }
}
