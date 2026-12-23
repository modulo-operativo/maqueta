// Propuesta local. La fecha física determina el orden. No se activa un libro de aves.
const movementNames={arrival:'Ingreso adicional',selection_exit:'Salida por selección',sale_exit:'Salida física por venta',other_exit:'Otra salida física'}
const weekAt=(origin,d)=>Math.floor((Date.parse(d)-Date.parse(origin))/604800000)+1
const offsetDate=(base,n)=>new Date(Date.parse(base)+n*86400000).toISOString().slice(0,10)
function planFields(o){
 return grid(numberField(o,'planWeek','Semana prevista de salida (opcional)',1,5200,1),
 sel('basis','Contar semanas desde',[['arrival','Llegada al galpón'],['birth','Nacimiento']],o.basis||'arrival'))+
 '<p>La semana 1 empieza el día elegido. La previsión no retira aves ni cierra el lote.</p>'
}
function planText(o){
 if(!o.planWeek)return 'Sin fecha prevista'
 const base=o.basis==='birth'?o.birth:o.arrival
 const start=offsetDate(base,(o.planWeek-1)*7)
 return 'Semana '+o.planWeek+' desde '+(o.basis==='birth'?'nacimiento':'llegada')+' · '+date(start)+' – '+date(offsetDate(start,6))
}
function when(o,d){
 return 'Semana '+weekAt(o.arrival,d)+' desde llegada'+(o.birth&&o.birth!==o.arrival?' · Semana '+weekAt(o.birth,d)+' desde nacimiento':'')
}
function birdPanel(j){
 const o=c.houses[j].record
 const events=o.moves||[],approved=events.filter(m=>m.approval)
 const quantity=kind=>approved.filter(m=>kind==='in'?m.kind==='arrival':m.kind!=='arrival').reduce((s,m)=>s+Number(m.count),0)
 const pending=events.length-approved.length
 const actionBtn=role===1?add('Registrar movimiento','movement:'+j):b('Ver como Administración','birdRole:'+j,'','people')
 const lines=events.map((m,i)=>row(info(date(m.date)+' · '+m.time+' · '+when(o,m.date),movementNames[m.kind]+' · '+num(+m.count)+' aves'),b(tag(m.approval?'Aprobado':'Pendiente',m.approval?'':'gold')+icon('right'),'moveInfo:'+j+'-'+i,'plain'))).join('')
 return '<div class="birdPanel">'+row('<h3>Llegada al galpón</h3>',tag('Lote activo'))+
 grid(info('Fecha física',o.arrival?date(o.arrival):'Sin informar'),info('Aves recibidas',o.birds?num(+o.birds):'Sin informar'))+
 row(info('Salida prevista',planText(o)),o.arrival?b('Editar previsión','plan:'+j,'text','edit'):'')+
 row('<h3>Movimientos físicos</h3>',actionBtn)+
 (events.length?grid(info('Ingresos adicionales aprobados',num(quantity('in'))),info('Salidas aprobadas',num(quantity('out'))))+'<p>'+pending+(pending===1?' pendiente':' pendientes')+' de aprobación</p>'+lines:empty('Sin movimientos posteriores a la llegada.'))+
 hint('La previsión se mantiene tras una salida parcial. Los totales excluyen mortalidad y movimientos pendientes. El saldo oficial sigue sin calcularse.')+
 (role===1?b('Ver como Dirección','birdRole:'+j,'full','people'):'')+'</div>'
}
function birdView(j){
 const h=c.houses[j]
 wide('Aves · '+h.lot,row(c.name+' / '+c.farms[h.f]+' / '+h.name,tag(roles[role],'grey'))+birdPanel(j)+b('Volver a la ficha','record:'+j,'full'))
}
function planForm(j){
 const o=c.houses[j].record
 wide('Previsión · '+o.code,planFields(o)+hint('Deja la semana vacía si todavía no conoces la salida.'),'Guardar previsión',d=>{
 if(d.planWeek&&d.basis==='birth'&&!o.birth)return fail('Falta el nacimiento. Usa la fecha de llegada.')
 if(d.planWeek&&d.basis==='birth'&&offsetDate(o.birth,d.planWeek*7-1)<o.arrival)return fail('La semana elegida es anterior a la llegada.')
 const before=planText(o)
 Object.assign(o,d)
 done(o.code+' · '+before+' → '+planText(o));birdView(j)
 })
}
function movementForm(j,m={}){
 if(role!==1)return
 const o=c.houses[j].record
 wide('Registrar movimiento · '+o.code,tag('Administración','grey')+hint('Informa un hecho físico. Excluye la mortalidad y los cambios de cuarto dentro del mismo galpón.')+
 sel('kind','Tipo de movimiento *',[['','Selecciona un movimiento'],...Object.entries(movementNames)],m.kind)+
 grid(field(m,'date','Fecha física en Colombia *','date','required min="'+(o.arrival||o.start)+'" max="'+day+'"'),field(m,'time','Hora en Colombia *','time','required'))+
 '<p id="age"></p>'+field(m,'count','Cantidad de aves *','number','required min="1" step="1" max="2147483647"')+
 field(m,'reason','Motivo *','text','required')+field(m,'support','Referencia del soporte *','text','required')+
 (o.demoSale?b('Rellenar ejemplo de venta en semana 4','fillSale:'+j,'full'):'')+b('Volver al historial','birds:'+j,'text'),'Revisar movimiento',d=>{
 wide('Revisar movimiento · '+o.code,moveSummary(o,d)+hint('Quedará pendiente de aprobación de Dirección. El lote seguirá activo.')+b('Volver a editar','backMove','text'),'Registrar en demo',()=>{
 if(o.agreements&&d.kind==='sale_exit'&&duplicateSupport(o,d.support))return fail('Ya hay un movimiento de venta con esta remisión. Revisa el historial.')
 ;(o.moves??=[]).push(d)
 o.moves.sort((a,b)=>(b.date+b.time).localeCompare(a.date+a.time))
 done(o.code+' · '+movementNames[d.kind]+' · '+d.count+' aves pendientes');birdView(j)
 })
 $('[data-a=backMove]').onclick=e=>{e.stopPropagation();movementForm(j,d)}
 })
 const dateInput=$('[name=date]')
 dateInput.oninput=()=>$('#age').textContent=dateInput.value&&o.arrival&&dateInput.checkValidity()?when(o,dateInput.value):''
 dateInput.oninput()
}
function moveSummary(o,m){
 return row('<b>'+movementNames[m.kind]+'</b>',tag(num(+m.count)+' aves','grey'))+
 defs({...m,date:date(m.date)},{date:'Fecha física',time:'Hora · Colombia',reason:'Motivo',support:'Referencia del soporte'})+
 (m.agreement?defs(m,{agreement:'Acuerdo',destination:'Destino',driver:'Conductor',vehicle:'Vehículo'}):'')+
 (o.arrival?'<p>'+when(o,m.date)+'</p>':'')+'<p>Registrado por Administración · Demo</p>'
}
function movementDetail(n){
 const [j,i]=n.split('-').map(Number),o=c.houses[j].record,m=o.moves[i]
 const allow=role===0&&!m.approval
 wide('Movimiento · '+o.code,moveSummary(o,m)+(m.approval?hint('Aprobado por Dirección · '+m.approval):hint('Pendiente de Dirección'))+(allow?field({},'approval','Motivo de aprobación *','text','required'):'')+b('Volver al historial','birds:'+j,'text'),allow?'Revisar aprobación':'',d=>{
 wide('Confirmar aprobación',moveSummary(o,m)+hint(d.approval)+b('Volver','moveInfo:'+n,'text'),'Aprobar en demo',()=>{
 m.approval=d.approval;done(o.code+' · Movimiento aprobado · '+m.count+' aves');birdView(j)
 })
 })
}
function birdActions(a,n){
 const j=Number(n)
 switch(a){
 case 'birds':return birdView(j)
 case 'plan':return planForm(j)
 case 'birdRole':role=1-role;page='lots';render();return birdView(j)
 case 'movement':return movementForm(j)
 case 'fillSale':return movementForm(j,{date:offsetDate(c.houses[j].record.arrival,21),time:'09:00',kind:'sale_exit',count:'500',reason:'Venta parcial de aves',support:'Remisión de ejemplo 004'})
 case 'moveInfo':return movementDetail(n)
 default:return false
 }
}

