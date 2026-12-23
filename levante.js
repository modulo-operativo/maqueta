// Propuesta visual. El movimiento de aves es la única fuente de la salida.
const flockLots=()=>c!==portfolio&&role<2?workLots().filter(h=>h.record.stage===activities[0]):[]
const salesOf=o=>(o.moves||[]).filter(m=>m.kind==='sale_exit')
const slipKey=s=>s.toUpperCase().replace(/^REMISI[ÓO]N\s+/,'').replace(/\s+/g,'')
const duplicateSupport=(o,s)=>salesOf(o).some(m=>slipKey(m.support)===slipKey(s))
const birdSum=rows=>rows.reduce((n,r)=>n+Number(r.count),0)
function addFlockExample(){
 const x=companies[1],f=x.farms.length
 x.farms.push('El Indostán')
 x.sites.push({name:x.farms[f],country:'Colombia'})
 const h={name:'Galpón B',lot:'B31-DEMO',date:'2026-11-10',past:'',f,install:{housing:'Piso',capacity:10000}}
 const a={id:'AC-01',customer:'Granja Horizonte',count:1200,price:12500,signed:'2026-10-24',type:'pre',dues:[
  {date:'2026-11-02',item:'Alimento',value:5500000,payments:[{value:2500000,date:'2026-11-01',ref:'P-101',recipient:'Proveedor de alimento'}]},
  {date:'2026-12-29',item:'Saldo de las aves',value:9500000,payments:[]}]}
 const tam={id:'AC-02',customer:companies[0].name,count:1800,price:21000,signed:'2026-12-14',type:'own',dues:[]}
 x.presales=[{id:'PV-01',customer:'Finca Los Pinos',count:2000,price:18500,type:'pre',signed:'2026-12-12',expected:'2027-01-08',dues:[{date:'2026-12-27',item:'Alimento',value:9000000,payments:[]}]}]
 x.contractSeq=2
 h.record={stage:activities[0],code:h.lot,start:h.date,arrival:h.date,birth:h.date,line:'Hy-Line Brown',birds:'9600',planWeek:'16',basis:'arrival',farm:{...x.sites[f]},house:h.name,company:x.name,
 agreements:[a,tam],
 moves:[{kind:'sale_exit',agreement:a.id,support:'D-101',count:600,date:day,time:'07:30',reason:'Entrega parcial · '+a.customer,destination:'Horizonte',driver:'Martín Sol',vehicle:'DEMO 01',approval:'Remisión de prueba revisada'},
 {kind:'sale_exit',agreement:tam.id,support:'D-098',count:1800,date:'2026-12-15',time:'09:30',reason:'Venta de aves propias',destination:'La Esperanza',approval:'Remisión de prueba revisada'}]}
 seedGuides(x,h,tam)
 x.users.push(['Inés Luna',2,'h'+x.houses.length])
 x.houses.push(h)
 seedCycles(x,h)
}
function startFlock(){
 ci=1;c=companies[ci];role=0;offline=false;c.person=null
 c.focus=c.houses.find(h=>h.lot==='B31-DEMO')
 go('flock')
}
function flockView(){
 const lots=flockLots(),h=selectedLot(lots)
 const menu=companyDirector()?'<div class="flockTabs">'+tabs(['Lotes en levante','Cupos y pedidos'])+'</div>':''
 const pre=companyDirector()&&(sub===1||!h)
 const lead=title('Ventas de aves','Cría y levante · Propuesta con datos ficticios',role===0?add(pre?'Planificar lote':'Nuevo acuerdo',pre?'cycleAdd':'flockDeal'):h?b('Ver movimientos','birds:'+c.houses.indexOf(h),'','list'):'')
 if(pre)return lead+(h?menu:'')+cycleBoard()
 if(!h)return lead+empty('Sin lotes de levante asignados.')
 c.focus=h
 const o=h.record,j=c.houses.indexOf(h),deals=o.agreements||[],moves=salesOf(o)
 const waiting=moves.filter(m=>!m.approval),ok=moves.filter(m=>m.approval)
 const top=lead+menu+contextBar(lots,h)
 const heading=row('<h2>Acuerdos por cliente</h2>',b(role===0?'Ver como Administración':'Ver como Dirección','flockRole','text','people'))
 const lines=deals.map((a,i)=>{
  const sent=birdSum(ok.filter(m=>m.agreement===a.id)),pending=birdSum(waiting.filter(m=>m.agreement===a.id))
  const left=a.count-sent-pending
  return '<div class="deal">'+row(info(a.id+' · '+dealType(a)+' · '+num(+a.count)+' aves',a.customer),tag(sent==a.count?'Completo':pending?'En revisión':sent?'Parcial':'Sin entregas',sent==a.count?'':'gold'))+
   '<div class="meter"><span style="width:'+100*sent/a.count+'%"></span><i style="width:'+100*pending/a.count+'%"></i></div>'+
   '<p>'+num(sent)+' aprobadas · '+num(pending)+' en revisión · '+num(left)+' sin remisión</p>'+
   (role===1&&left?b('Registrar cargue','flockLoad:'+i,'full primary','plus'):role===0?dealButtons(a,i,sent):b('Ver acuerdo','flockInfo:'+i,'full','right'))+'</div>'
 }).join('')
 const slips=moves.map(m=>row(info(date(m.date)+' · '+m.time+' · '+(m.agreement||'Sin acuerdo vinculado'),m.support+' · '+num(+m.count)+' aves'),
 b(m.approval?'Aprobada':role===0?'Revisar':'Pendiente','moveInfo:'+j+'-'+o.moves.indexOf(m),'text','right'))).join('')
 const mortality=role===0?measure(h,'death'):null
 return top+stats([['list','Aves acordadas',num(birdSum(deals))],['check','Salidas aprobadas',num(birdSum(ok))],['time','En revisión',num(birdSum(waiting))],role===0?['bird','Mortalidad hoy',mortality[0]]:['bird','Acuerdos',num(deals.length)]])+
 '<div class="flockGrid"><div>'+panel(heading+(lines||empty('Sin acuerdos en este lote. Dirección puede crear el primero.')))+
 panel(row('<h2>Remisiones y salidas</h2>',b('Historial','birds:'+j,'text','list'))+(slips||empty('Aún no se han registrado cargues.'))+
 hint('Las salidas sin acuerdo también figuran en el total del lote. Cada remisión vinculada cuenta una sola vez.'))+'</div><div>'+
 panel(row('<h2>'+h.lot+'</h2>',tag('En levante'))+row(info('Llegada · '+date(o.arrival),o.birds?num(+o.birds)+' aves':'Sin cantidad'))+
 row(info('Previsión de salida',planText(o)))+hint('Las entregas parciales mantienen el lote abierto. Los acuerdos y anticipos no retiran aves. El saldo físico sigue sin calcularse.')+
 b('Abrir ficha del lote','record:'+j,'full','bird'))+
 (role===0?panel('<h2>Jornada del galpón</h2>'+['death','feed','weigh'].map(k=>{
 const [v,status]=measure(h,k)
 return row(info(signals[k][0],v==='—'?status:v+' '+signals[k][1]))}).join('')+b('Probar como galponero','flockField','full','people')+b('Ver indicadores','go:dash','full','arrow')):panel('<h2>Registro de cargue</h2>'+hint('Selecciona el acuerdo y registra una remisión por viaje. Dirección revisa cada salida desde el mismo historial de movimientos.')))+'</div></div>'
}
function flockAction(a,n){
 if(a==='tryFlock')return startFlock()
 if(!['flockRole','flockDeal','flockInfo','flockLoad','flockField'].includes(a))return false
 const h=c.focus
 if(!flockLots().includes(h))return
 const o=h.record,deal=o.agreements?.[+n]
 if(a==='flockRole'||a==='flockField'){
  const target=a==='flockField'?2:1-role,u=c.users.find(x=>grantsFor(x,h).includes(target))
  if(!u)return note('Falta una persona con este perfil en el lote.')
  role=target;c.person=u;offline=false;go(role===2?'ops':'flock');return
 }
 if(a==='flockDeal'&&role===0)return createDeal(h)
 if(!deal)return
 if(a==='flockInfo'&&role===0)return dealDetail(h,deal)
 if(a==='flockInfo'){
  const moves=salesOf(o).filter(m=>m.agreement===deal.id)
  wide(deal.id+' · '+deal.customer,grid(info('Cantidad acordada',num(+deal.count)+' aves'),info('Sin remisión',num(deal.count-birdSum(moves))+' aves'))+
   block('Remisiones',moves.map(m=>row(info(m.support,num(+m.count)+' aves'),tag(m.approval?'Aprobada':'Pendiente',m.approval?'':'gold'))).join('')||empty('Sin remisiones.')))
 }
 if(a==='flockLoad'&&role===1)loadBirds(h,deal)
}
function loadBirds(h,deal,draft={}){
 const o=h.record,remaining=()=>deal.count-birdSum(salesOf(o).filter(m=>m.agreement===deal.id))
 const validate=d=>{
  if(duplicateSupport(o,d.support))return 'Esa remisión ya aparece en el lote. Revisa las salidas.'
  if(+d.count>remaining())return 'El acuerdo solo tiene '+num(remaining())+' aves sin remisión. Revisa la cantidad.'
 }
 wide('Registrar cargue · '+deal.id,row(info(choose(h),deal.customer),tag(num(remaining())+' sin remisión','gold'))+
  grid(field({date:day,...draft},'date','Fecha de salida *','date','required min="'+(o.arrival>deal.signed?o.arrival:deal.signed)+'" max="'+day+'"'),field({time:nowCO(),...draft},'time','Hora en Colombia *','time','required'),
  field(draft,'support','N.º de remisión *','text','required'),field(draft,'count','Aves cargadas *','number','required min="1" step="1"'),
  field(draft,'destination','Destino *','text','required'),field(draft,'vehicle','Vehículo','text'),field(draft,'driver','Conductor','text'))+
  hint('El cargue se registrará también en Movimientos de aves. No lo vuelvas a ingresar en mortalidad.'),'Revisar cargue',d=>{
   const err=validate(d)
   if(err)return fail(err)
   Object.assign(d,{kind:'sale_exit',agreement:deal.id,reason:'Entrega · '+deal.customer})
   wide('Revisar cargue · '+h.lot,moveSummary(o,d)+b('Volver a editar','editLoad','text'),'Enviar a Dirección en demo',()=>{
    const error=validate(d)
    if(error)return fail(error)
    ;(o.moves??=[]).push(d)
    o.moves.sort((x,y)=>(y.date+y.time).localeCompare(x.date+x.time))
    done(h.lot+' · Remisión '+d.support+' pendiente de aprobación')
   })
   $('[data-a=editLoad]').onclick=e=>{e.stopPropagation();loadBirds(h,deal,d)}
  })
}
