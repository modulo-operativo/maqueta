// Simulación comercial por lote y jornada. Las reservas no son salidas físicas.
const eggLots=()=>workLots().filter(h=>h.record.stage===activities[1])
const marketRoles=[2,3,4,0]
const marketNames=['Dirección','','Galpón','Bodega','Ventas y cartera']
const eggAccess=()=>c!==portfolio&&marketRoles.includes(role)&&eggLots().length>0
const commercialTypes=['YUMBO','AAA','AA','A','B','C','BLANCO','ROTOS','YEMAS','PIPO','SUCIO','PÉRDIDA']
const sizes={YUMBO:150,AAA:210,AA:300,A:300,B:300,C:300}
const labelType=t=>t==='AAA'?'Extra (AAA)':t
const cop=n=>'$ '+num(n)
const totalOf=(rows,get)=>rows.reduce((s,x)=>s+Number(get(x)),0)
const orderTotal=o=>totalOf(o.lines,x=>x.quantity*x.price)
const due=o=>orderTotal(o)-(o.invoice?.retained||0)-totalOf(o.payments,x=>x.amount)
const historyFor=h=>h.commerce??={transfers:[],orders:[],counts:[]}
const salesStage=o=>o.cancelled?'Cancelado':!o.dispatch?'Reservado':o.kind!=='Venta'?'Entregado':!o.invoice?'Por facturar':!due(o)?'Pagado':o.payments.length?'Pago parcial':'Por cobrar'
const grading=h=>received(h,'grade')
const qty=rows=>totalOf(rows,x=>x.amount)
const classified=(h,t)=>qty(grading(h).filter(x=>x.transfer===t.id))
const toGrade=(h,t)=>t.receipt?t.receipt.amount-classified(h,t):0
function lotsStock(h){
 const db=historyFor(h)
 return commercialTypes.map(t=>{
 const start=qty(grading(h).filter(x=>x.category===t&&x.release))
 const take=dispatch=>totalOf(db.orders.filter(o=>!o.cancelled&&!!o.dispatch===dispatch),o=>totalOf(o.lines.filter(x=>x.type===t),x=>x.quantity))
 const out=take(true),hold=take(false)
 return {t,start,out,hold,physical:start-out,free:start-out-hold}
 }).filter(x=>x.start)
}
function lotMetrics(h){
 const {transfers,orders}=historyFor(h),stock=lotsStock(h)
 const receipts=transfers.filter(x=>x.receipt),invoices=orders.filter(x=>x.invoice)
 return {collected:qty(received(h,'egg')),sent:totalOf(transfers,x=>x.amount),received:totalOf(receipts,x=>x.receipt.amount),
 difference:totalOf(receipts,x=>x.amount-x.receipt.amount),graded:qty(grading(h)),loss:qty(grading(h).filter(x=>x.category==='PÉRDIDA')),
 open:totalOf(receipts,t=>toGrade(h,t)),physical:totalOf(stock,x=>x.physical),free:totalOf(stock,x=>x.free),held:totalOf(stock,x=>x.hold),out:totalOf(stock,x=>x.out),
 billed:totalOf(invoices,orderTotal),retained:totalOf(invoices,o=>o.invoice.retained),paid:totalOf(invoices,o=>totalOf(o.payments,x=>x.amount)),due:totalOf(invoices,due)}
}
function marketSwitch(){
 return '<div class="marketSwitch" aria-label="Cambiar perfil de demostración">'+marketRoles.map(r=>b(marketNames[r],'marketRole:'+r,r===role?'on':'')).join('')+'</div>'
}
function marketView(){
 const lots=eggLots(),h=selectedLot(lots)
 const head=title('Del galpón a la venta',c.name+' · Propuesta comercial con datos ficticios',tag('Demo por perfil','gold'))+marketSwitch()
 if(!h)return head+empty('Sin lotes de producción autorizados.')
 c.focus=h
 const db=historyFor(h),m=lotMetrics(h)
 const intro=head+contextBar(lots,h)
 if(role===2){
 const mine=events(h).filter(x=>x.key==='egg'&&x.worker===actor())
 return intro+panel(row('<h2>Mis recogidas</h2>',taskList(h).includes('egg')?add('Recogida','startWork:egg'):'')+
 (mine.map(x=>row(info(x.time+' · Turno '+x.turn,num(+x.amount)+' huevos'),x.wait?tag('Por enviar','gold'):x.shipped?tag('Enviado a bodega'):b('Enviar a bodega','transfer:'+events(h).indexOf(x),'primary','arrow'))).join('')||empty('Registra los huevos al terminar cada recogida.'))+
 (mine.some(x=>x.wait)?b('Ir a Mi jornada para enviar','go:ops','full'):'')+hint('Cada envío toma la cantidad de su recogida. La recepción la confirma Bodega. El cuarto turno es una propuesta para el formato AH2.'))
 }
 const physical=stats([['egg','Recibidos',num(m.received)],['weight','Por clasificar',num(m.open)],['box','En bodega',num(m.physical)],['list','Reservados',num(m.held)]])
 const money=stats([['price','Facturado',cop(m.billed)],['list','Retenciones',cop(m.retained)],['check','Cobrado',cop(m.paid)],['time','Por cobrar',cop(m.due)]])
 const orderList=panel(row('<h2>'+(role===3?'Despachos':'Pedidos y cobros')+'</h2>',role===4?add('Nuevo pedido','newOrder'):'')+
 '<div class="filters"><input aria-label="Buscar pedido" placeholder="Cliente, pedido o factura" id="orderSearch"><select id="orderState" aria-label="Estado del pedido"><option value="">Todos los estados</option>'+[...new Set(db.orders.map(salesStage))].map(s=>'<option>'+s+'</option>').join('')+'</select></div>'+
 db.orders.map((o,i)=>'<div class="orderRow" data-status="'+salesStage(o)+'">'+row(info(o.id+' · '+o.kind+(o.invoice?' · '+o.invoice.ref:''),o.client),'<div class="tools">'+(role!==3&&o.kind==='Venta'?'<b>'+cop(orderTotal(o))+'</b>':'')+tag(salesStage(o),o.cancelled?'grey':o.dispatch&&(!due(o)||o.kind!=='Venta')?'':'gold')+b('Abrir','order:'+i,'text','right')+'</div>')+'</div>').reverse().join('')+'<p id="noOrders" '+(db.orders.length?'hidden':'')+'>Sin pedidos para mostrar.</p>')
 if(role===4)return intro+money+orderList+stockTable(h)
 const warehouse=panel(row('<h2>Recepción y clasificación</h2>',tag(db.transfers.length+' envíos','grey'))+
 (db.transfers.map((t,i)=>row(info(t.id+' · Turno '+t.turn+' · '+num(t.amount)+' enviados',t.receipt?num(t.receipt.amount)+' recibidos · '+num(toGrade(h,t))+' por clasificar':'Recepción pendiente'),'<div class="tools">'+(t.receipt&&t.amount!==t.receipt.amount?tag('Diferencia '+num(t.amount-t.receipt.amount),'gold'):'')+b('Detalle','trace:'+i,'text')+(role===3&&taskList(h).includes('grade')?(!t.receipt?b('Recibir','receive:'+i,'primary'):toGrade(h,t)?b('Clasificar','sort:'+i,'primary'):tag('Procesado')):'')+'</div>')).join('')||empty('Sin envíos del galpón.'))+
 hint('La diferencia de recepción queda abierta. Las pérdidas posteriores se registran aparte.'))
 const summary=panel('<h2>Conciliación de la jornada</h2>'+row('Recogidos · '+received(h,'egg').length+' turnos',num(m.collected))+row('Sin enviar',num(m.collected-m.sent))+row('En tránsito',num(totalOf(db.transfers.filter(t=>!t.receipt),t=>t.amount)))+row('Diferencia de custodia · enviados menos recibidos',num(m.difference))+row('Procesados · incluye pérdidas',num(m.graded))+row('Pérdidas en bodega',num(m.loss))+row('Fuera de venta · pendientes o descarte',num(m.graded-m.loss-m.out-m.physical))+row('Salidas físicas',num(m.out)))
 return intro+physical+(role===0?money+summary:'')+warehouse+stockTable(h)+orderList
}
function pendingLines(h){
 const lines=grading(h).filter(x=>!x.release&&!['PIPO','PÉRDIDA','SUCIO'].includes(x.category))
 if(!lines.length||![0,3].includes(role))return ''
 return block('Pendiente de habilitación',lines.map(x=>row(info(x.transfer+' · '+labelType(x.category),num(x.amount)+' unidades'),role===0?b('Revisar','releaseLine:'+events(h).indexOf(x),'text','arrow'):tag('En revisión','gold'))).join(''))
}
function reviewLine(h,x){
 if(role!==0||x.key!=='grade'||x.release||['PIPO','PÉRDIDA','SUCIO'].includes(x.category))return
 wide('Revisar disponibilidad',row(x.transfer+' · '+labelType(x.category),num(x.amount)+' unidades')+hint('Propuesta de Dirección. Se mantiene la cantidad original de la línea. En esta simulación solo se permiten ventas por unidad, sin conversión a bolsas.')+field({},'ref','Referencia de autorización *','text','required'),'Habilitar en demo',d=>{
 x.release=true;x.review={by:actor()[0],ref:d.ref,time:nowCO()};done('Línea habilitada · '+h.lot)
 })
}
function stockTable(h){
 const stock=lotsStock(h),db=historyFor(h)
 return panel(row('<h2>Existencias por categoría</h2>',tag(num(totalOf(stock,x=>x.free))+' disponibles','grey'))+
 (stock.length?stock.map(x=>{
 const count=db.counts.filter(v=>v.type===x.t).at(-1)
 return '<div class="inventoryLine">'+info('Categoría',labelType(x.t))+info('Físico esperado',num(x.physical))+info('Reservado',num(x.hold))+info('Disponible',num(x.free))+(role===3?b('Contar','count:'+x.t,'text','edit'):'')+'</div>'+
 (sizes[x.t]?'<small>Disponible · '+Math.floor(x.free/sizes[x.t])+' torres de '+sizes[x.t]+' y '+x.free%sizes[x.t]+' unidades</small>':'')+
 (count&&role!==4?'<p>Último conteo · '+count.time+' · '+count.seen+' unidades · Diferencia al contar '+num(count.seen-count.expected)+'</p>':'')
 }).join(''):empty('Sin unidades habilitadas para la venta.'))+pendingLines(h)+hint('Solo se incluyen líneas habilitadas en este lote de prueba. Un pedido reserva, el despacho descuenta y un cobro no modifica unidades. Las equivalencias de torres son propuestas.'))
}
function dispatchFromHouse(h,i){
 const x=events(h)[i]
 if(role!==2||!taskList(h).includes('egg')||x.worker!==actor()||x.shipped||x.wait||x.key!=='egg')return
 pop('Enviar recogida',row(h.lot+' · Turno '+x.turn,num(+x.amount)+' huevos')+hint('Bodega confirmará la cantidad recibida.'),'Confirmar envío',()=>{
 const db=historyFor(h)
 x.shipped=true;db.transfers.push({id:'TR-'+(101+db.transfers.length),amount:+x.amount,turn:x.turn,by:actor()[0],time:nowCO()})
 done('Envío a bodega · '+h.lot)
 })
}
function receiveFromHouse(h,t){
 if(role!==3||!taskList(h).includes('grade')||t.receipt)return
 pop('Recibir '+t.id,row('Enviados',num(t.amount))+field({},'actual','Huevos contados al recibir','number','required min="0" max="2147483647" step="1"')+'<output id="diff">Indica la cantidad física.</output>','Confirmar recepción',d=>{
 t.receipt={amount:+d.actual,by:actor()[0],time:nowCO()};done('Recepción '+t.id+' · '+h.lot)
 })
 $('[name=actual]').oninput=e=>$('#diff').textContent=e.target.value===''?'Falta el conteo':t.amount==e.target.value?'Coincide':'Diferencia abierta · '+num(t.amount-e.target.value)+' huevos'
}
function gradeBatch(h,t){
 if(role!==3||!taskList(h).includes('grade')||!toGrade(h,t))return
 const available=toGrade(h,t)
 wide('Clasificar · '+t.id,hint('Cuenta cada huevo una vez. Puedes dejar parte para otra sesión. Los sucios y las yemas quedan en revisión. PIPO conserva el descarte de la maqueta manual.')+
 '<div class="sortGrid">'+commercialTypes.map((v,i)=>field({},'q'+i,labelType(v),'number','min="0" step="1" max="'+available+'" placeholder="—"')).join('')+
 '</div><output id="sortTotal"></output><label class="release"><input name="release" type="checkbox"> Habilitar para venta las categorías limpias y blancos de esta sesión</label>'+hint('Propuesta comercial. Rotos y yemas requieren validar condición y presentación. Las pérdidas se registran aparte.'),'Revisar clasificación',d=>{
 const rows=commercialTypes.map((t,i)=>({category:t,amount:+d['q'+i],release:!!d.release&&i<7})).filter(x=>x.amount)
 if(!rows.length||qty(rows)>available)return fail('Revisa el total. Debe estar entre 1 y '+available+'.')
 wide('Confirmar clasificación',rows.map(x=>row(labelType(x.category)+' · '+(x.release?'Para venta':x.category==='PÉRDIDA'?'Pérdida':'Fuera de venta'),num(x.amount))).join('')+row('Por clasificar después',num(available-qty(rows)))+b('Volver a editar','editBatch','text'),'Confirmar sesión',()=>{
 const time=nowCO()
 for(const x of rows)events(h).push({...x,transfer:t.id,key:'grade',worker:actor(),role,date:day,time,wait:false,summary:t.id+' · '+x.amount+' '+labelType(x.category),state:x.category==='SUCIO'?1:x.category==='ROTOS'?2:x.category==='YEMAS'?3:0,dest:['PIPO','PÉRDIDA'].includes(x.category)?1:0})
 done('Clasificación '+t.id+' · '+h.lot)
 })
 $('[data-a=editBatch]').onclick=e=>{e.stopPropagation();gradeBatch(h,t);for(const [k,v] of Object.entries(d)){const el=$('#edit').elements[k];if(k==='release')el.checked=true;else el.value=v}$('#edit').oninput()}
 })
 $('#edit').oninput=()=>{const n=totalOf([...$('.sortGrid').querySelectorAll('input')],x=>x.value);$('#sortTotal').textContent='Asignados '+num(n)+' de '+num(available)+' · Restan '+num(available-n)}
 $('#edit').oninput()
}

function orderForm(h,old={}){
 if(role!==4)return
 const db=historyFor(h),stock=lotsStock(h).filter(x=>x.free>0)
 if(!stock.length)return pop('Sin existencias disponibles',hint('Revisa las entradas clasificadas, las cantidades habilitadas y las reservas de este lote.'))
 const clients=[...new Set(db.orders.map(o=>o.client))]
 const lines=stock.map(({t,free},i)=>{
 const ref=c.catalog.find(x=>x.t===t)?.price
 return '<div class="orderLine">'+info(num(free)+' disponibles',labelType(t))+sel('unit'+i,'Presentación',[[1,'Unidades'],...(sizes[t]?[[sizes[t],'Torre × '+sizes[t]]]:[])],old['unit'+i])+field(old,'qty'+i,'Cantidad','number','min="0" step="1" placeholder="—"')+field(old,'price'+i,'COP / unidad','number','min="0" step="1" class="moneyInput" placeholder="'+(ref?'Ref. '+ref:'Precio')+'"')+'<small id="line'+i+'"></small></div>'
 }).join('')
 wide('Nuevo pedido · '+h.lot,grid(sel('kind','Tipo de salida',[['Venta','Venta'],['Regalo','Regalo'],['Consumo interno','Consumo interno']],old.kind),field(old,'client','Cliente o destinatario *','text','list="clients" required'))+
 '<datalist id="clients">'+clients.map(x=>'<option value="'+x+'">').join('')+'</datalist>'+field(old,'reason','Referencia o motivo')+lines+'<output id="orderTotal"></output>'+hint('Ingresa el precio acordado por unidad en COP. El precio de referencia es orientativo. El regalo o consumo interno requiere motivo.'),'Revisar pedido',d=>{
 const sale=d.kind==='Venta',items=orderItems()
 if(!items.length||items.some(x=>x.quantity>x.free))return fail('Selecciona cantidades disponibles en este lote.')
 if(sale&&items.some(x=>!x.price))return fail('Falta el precio por unidad de una categoría.')
 if(!sale&&!d.reason)return fail('Indica el motivo de la salida.')
 const o={id:'P-'+(db.orders.length+1),client:d.client,kind:d.kind,reason:d.reason,lines:items,payments:[],time:nowCO(),by:actor()[0],date:day}
 wide('Revisar pedido',orderSummary(o)+b('Volver a editar','editOrder','text'),'Reservar unidades',()=>{
 db.orders.push(o);done(o.id+' · Unidades reservadas');orderView(h,db.orders.length-1)
 })
 $('[data-a=editOrder]').onclick=e=>{e.stopPropagation();orderForm(h,d)}
 })
 const form=$('#edit')
 function orderItems(){
 return stock.map(({t,free},i)=>({type:t,free,quantity:+form.elements['qty'+i].value*Number(form.elements['unit'+i].value),price:form.elements.kind.value==='Venta'?+form.elements['price'+i].value:0})).filter(x=>x.quantity)
 }
 form.oninput=()=>{
 const items=orderItems(),sale=form.elements.kind.value==='Venta'
 stock.forEach(({t},i)=>{
 const item=items.find(x=>x.type===t)
 form.elements['price'+i].disabled=!sale
 $('#line'+i).textContent=item?item.quantity>item.free?'Supera lo disponible':num(item.quantity)+' uds.'+(sale?' · '+cop(item.quantity*item.price):''):''
 })
 $('#orderTotal').textContent=num(totalOf(items,x=>x.quantity))+' unidades'+(sale?' · '+cop(orderTotal({lines:items}))+' COP':' · Sin cobro')
 };form.oninput()
}
function orderSummary(o){
 const priced=role!==3&&o.kind==='Venta'
 return row(info(o.id+' · '+date(o.date)+' · '+o.time,o.client),tag(o.kind,'grey'))+
 o.lines.map(x=>row(labelType(x.type)+' · '+num(x.quantity)+' uds.'+(priced?' × '+cop(x.price):''),priced?cop(x.quantity*x.price):'')).join('')+
 (o.reason?hint(o.reason):'')+(priced?row('<b>Total bruto</b>',cop(orderTotal(o))):'')
}
function orderView(h,i){
 const o=historyFor(h).orders[i]
 if(!o||![0,3,4].includes(role))return
 const invoice=o.invoice,commercial=role===4
 let controls=''
 if(!o.cancelled&&!o.dispatch){
 if(role===3)controls=b('Confirmar despacho','ship:'+i,'full primary','box')
 else if(commercial)controls=hint('Bodega debe confirmar la salida física.')+b('Ver como Bodega','marketRole:3','full','arrow')+b('Cancelar reserva','cancelOrder:'+i,'full')
 }else if(o.dispatch&&o.kind==='Venta'&&commercial){
 if(!invoice)controls=b('Registrar factura','bill:'+i,'full primary','list')
 else if(due(o)>0)controls=b('Registrar abono','pay:'+i,'full primary','price')
 }
 wide('Pedido · '+h.lot,orderSummary(o)+row('Estado',tag(salesStage(o),'grey'))+
 (o.dispatch?row('Despacho · '+o.dispatch.time,o.dispatch.driver+' · '+o.dispatch.ref):'')+
 (invoice&&role!==3?block('Factura '+invoice.ref,row('Fecha',date(invoice.date))+row('Retención',cop(invoice.retained))+row('Total a pagar',cop(orderTotal(o)-invoice.retained))+o.payments.map(x=>row('Recibo '+x.ref+' · '+date(x.date),cop(x.amount))).join('')+row('<b>Pendiente</b>',cop(due(o)))):'')+controls)
}
function orderAction(h,a,i){
 const o=historyFor(h).orders[i]
 if(!o||o.cancelled)return
 const confirmed=msg=>{done(o.id+' · '+msg);orderView(h,i)}
 const ref=field({},'ref','Referencia *','text','required')
 if(a==='ship'&&role===3&&!o.dispatch){
 wide('Despacho · '+o.id,orderSummary(o)+field({},'driver','Conductor o persona que recibe *','text','required')+ref+hint('Confirma solo cuando los productos hayan salido de bodega.'),'Confirmar salida física',d=>{
 o.dispatch={...d,by:actor()[0],date:day,time:nowCO()};confirmed('Salida física')
 });return
 }
 if(role!==4)return
 if(a==='cancelOrder'&&!o.dispatch)return pop('Liberar reserva',orderSummary(o)+field({},'why','Motivo *','text','required'),'Confirmar cancelación',d=>{o.cancelled=d.why;done(o.id+' · Reserva cancelada')})
 if(!o.dispatch||o.kind!=='Venta')return
 const duplicate=(value,payment)=>c.houses.some(h=>h.commerce?.orders.some(x=>(payment?x.payments:[x.invoice]).some(r=>r?.ref.toLowerCase()===value.toLowerCase())))
 if(a==='bill'&&!o.invoice)return wide('Registrar factura',orderSummary(o)+field({},'ref','Número de factura *','text','required')+field({date:day},'date','Fecha de factura *','date','required min="'+o.dispatch.date+'" max="'+day+'"')+field({},'retained','Retención informada en COP (0 si corresponde) *','number','required min="0" max="'+orderTotal(o)+'" step="1"')+hint('Registro de una referencia de prueba. No emite facturas ni calcula una tasa fiscal.'),'Registrar factura en demo',d=>{
 if(duplicate(d.ref,false))return fail('La referencia de factura ya se utilizó en esta empresa.')
 o.invoice={...d,retained:+d.retained,by:actor()[0]};confirmed('Factura registrada')
 })
 if(a==='pay'&&o.invoice&&due(o)>0)return wide('Abono · '+o.invoice.ref,row('Saldo por cobrar',cop(due(o)))+field({date:day},'date','Fecha de pago *','date','required min="'+o.invoice.date+'" max="'+day+'"')+field({},'amount','Valor recibido en COP *','number','required min="1" max="'+due(o)+'" step="1"')+field({},'ref','Recibo de caja *','text','required'),'Confirmar abono en demo',d=>{
 if(duplicate(d.ref,true))return fail('Ese recibo ya se registró.')
 o.payments.push({...d,amount:+d.amount,by:actor()[0]});confirmed('Abono registrado')
 })
}
function filterOrders(){
 const search=$('#orderSearch').value.toLowerCase(),state=$('#orderState').value
 let count=0
 document.querySelectorAll('.orderRow').forEach(el=>{
 el.hidden=!el.textContent.toLowerCase().includes(search)||!!state&&el.dataset.status!==state
 if(!el.hidden)count++
 })
 $('#noOrders').hidden=!!count
}
function marketAction(a,n){
 if(a==='tryMarket')return startMarket()
 if(!['releaseLine','transfer','marketRole','receive','sort','trace','newOrder','order','bill','ship','pay','cancelOrder','count'].includes(a))return false
 const h=c.focus,i=+n
 if(!eggLots().includes(h))return
 if(a==='marketRole'){
 const person=c.users.find(u=>grantsFor(u,h).includes(i))
 if(!person){note('Falta una persona con este rol para el lote seleccionado.');return}
 dialog.close();offline=false;role=i;c.person=person;go('market');return
 }
 const db=historyFor(h),t=db.transfers[i]
 if(a==='transfer')return dispatchFromHouse(h,i)
 if(a==='receive')return receiveFromHouse(h,t)
 if(a==='sort')return gradeBatch(h,t)
 if(a==='trace'&&[0,3].includes(role))return wide(t.id+' · '+h.lot,row(t.by+' · '+t.time,num(t.amount)+' enviados')+(t.receipt?row(t.receipt.by+' · '+t.receipt.time,num(t.receipt.amount)+' recibidos'):'')+grading(h).filter(x=>x.transfer===t.id).map(x=>row(info(x.time+' · '+x.worker[0]+(x.review?' · Autorización '+x.review.ref:''),x.summary),tag(x.release?'Habilitado':'Fuera de venta','grey'))).join(''))
 if(a==='releaseLine')return reviewLine(h,events(h)[i])
 if(a==='newOrder')return orderForm(h)
 if(a==='order')return orderView(h,i)
 if(a==='count'&&role===3){
 const x=lotsStock(h).find(x=>x.t===n)
 return pop('Conteo físico · '+labelType(n),field({},'seen','Unidades contadas *','number','required min="0" step="1"')+hint('El conteo no ajusta el inventario automáticamente.'),'Guardar conteo',d=>{
 db.counts.push({type:n,expected:x.physical,seen:+d.seen,time:nowCO(),by:actor()[0]});done('Conteo registrado · '+n)
 })
 }
 return orderAction(h,a,i)
}
function startMarket(){
 ci=0;c=companies[0];role=4;offline=false;c.person=null
 // El caso con datos de demostración utiliza un lote independiente del ejercicio Mi jornada.
 const h=c.houses[1];c.focus=h
 if(h.lot==='TP-25'&&!h.commerce&&!events(h).length){
 const worker=c.users[4],warehouse=c.users[3]
 events(h).push({key:'egg',worker,role:2,date:day,time:'07:10',amount:1200,turn:'1',shipped:true,summary:'Turno 1 · 1.200 huevos'})
 const db=historyFor(h)
 db.transfers.push({id:'TR-101',amount:1200,turn:'1',time:'07:20',by:worker[0],receipt:{amount:1198,by:warehouse[0],time:'07:42'}})
 for(const [category,amount] of [['AA',600],['A',300],['AAA',150]])events(h).push({key:'grade',worker:warehouse,role:3,date:day,time:'08:15',category,amount,release:true,transfer:'TR-101',summary:'TR-101 · '+amount+' '+category,state:0,dest:0})
 db.orders.push({id:'P-1',kind:'Venta',client:'Mercado del Parque',time:'09:10',date:day,by:actor()[0],lines:[{type:'AA',quantity:120,price:450},{type:'A',quantity:60,price:400}],dispatch:{driver:'Ruta 1',ref:'R-001',time:'10:00',date:day},invoice:{ref:'DEMO-001',retained:0,date:day},payments:[{ref:'RC-001',date:day,amount:30000}]})
 }
 go('market')
}

