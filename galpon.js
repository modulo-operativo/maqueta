// Rotación física de un galpón. Solo la confirmación de los cuatro hechos permite reutilizarlo.
const turnLabels=['Salida total','Limpieza','Esterilización','Alistamiento']
const lastTurn=h=>h.turns?.[0]
const turnStep=h=>h.lot?0:lastTurn(h)?.steps.length??4
const canReceive=h=>!h.lot&&turnStep(h)===4
const houseState=h=>h.lot?'Ocupado':canReceive(h)?'Disponible':turnLabels[turnStep(h)]+' pendiente'
const readyAt=h=>lastTurn(h)?.steps[3]
const turnAccess=h=>!!actor()&&grants(actor()).some(([r,s])=>r===role&&['*','f'+h.f,'h'+c.houses.indexOf(h)].includes(s))
function arrivalBlock(h,d){
 if(!canReceive(h))return h.lot?'Galpón ocupado por '+h.lot+'. Confirma la salida de todas las aves y completa la preparación.':houseState(h)+'. Completa la preparación antes de recibir otro lote.'
 const ready=readyAt(h)
 if(ready&&(!d.arrival||d.arrival<ready.date||d.arrival===ready.date&&(!d.arrivalTime||d.arrivalTime<ready.time)))
  return 'La llegada debe ser posterior al alistamiento del '+date(ready.date)+' a las '+ready.time+'.'
}
function arrivalClock(h,d){
 const ready=readyAt(h)
 return ready?field(d,'arrivalTime','Hora de llegada al galpón *','time','required')+hint('Alistamiento confirmado el '+date(ready.date)+' a las '+ready.time+'.'):''
}
function turnPanel(h){
 const step=turnStep(h),j=c.houses.indexOf(h),prior=lastTurn(h)
 const completed=h.lot?[]:prior?.steps||[]
 const badge=tag(houseState(h),step===4?'':'gold')
 if(!h.lot&&!prior)return row('<b>Sin ciclo anterior registrado</b>',badge)
 const lines=turnLabels.map((s,i)=>{
  const e=completed[i]
  return '<li class="'+(e?'checked':i===step?'next':'')+'"><i>'+(e?icon('check',15):i+1)+'</i><div><b>'+s+'</b><small>'+(e?date(e.date)+' · '+e.time+' · '+e.by:i===step?'Por confirmar':'Pendiente')+'</small></div></li>'
 }).join('')
 const enabled=step<4&&turnAccess(h)&&(role===0||role===1||role===2&&step>0)
 const actions=enabled?b(step?'Confirmar '+turnLabels[step].toLowerCase():'Confirmar salida total','turn:'+j,'full','check'):''
 return '<div class="turnPanel">'+row(info(h.name,h.lot||'Último lote · '+prior.lot),badge)+'<ol>'+lines+'</ol>'+actions+
 (step===4?'<p>Preparación completa. El galpón puede recibir el siguiente lote.</p>':'<p>El galpón permanece bloqueado hasta completar los cuatro pasos.</p>')+'</div>'
}
function turnWork(){
 const pending=c.houses.filter(h=>!h.lot&&!canReceive(h)&&turnAccess(h))
 return pending.length?panel('<h2>Preparación entre lotes</h2>'+pending.map(turnPanel).join('')):''
}
function turnHistory(h){
 return (h.turns||[]).map(t=>'<details><summary>'+t.lot+' · Salida '+date(t.steps[0].date)+'</summary>'+
  row(info('Inicio del ciclo',date(t.date)),info('Etapa',t.record.stage))+
  t.steps.map((e,i)=>row(info(turnLabels[i]+' · '+e.by,date(e.date)+' · '+e.time),e.note||'')).join('')+'</details>').join('')
}
function changeHouse(j){
 const h=c.houses[j],step=turnStep(h)
 if(step===4||!turnAccess(h)||!(role<2||role===2&&step>0))return
 if(offline)return pop('Sin conexión',hint('La preparación del galpón requiere conexión en esta demo.'))
 const moves=h.record?.moves||[]
 if(!step&&(moves.some(v=>!v.approval)||h.entries?.some(v=>v.wait)))return pop('Revisión pendiente',hint('Revisa los movimientos pendientes y los registros sin enviar antes de confirmar la salida total.'))
 const prior=step?lastTurn(h).steps[step-1]:[...moves,...(h.entries||[]).filter(e=>e.date&&e.time),{date:h.record.arrival||h.date,time:h.record.arrivalTime||'00:00'}].sort((a,b)=>(b.date+b.time).localeCompare(a.date+a.time))[0]
 const lot=h.lot||lastTurn(h).lot
 const base={date:day,time:prior.date===day&&prior.time>nowCO()?prior.time:nowCO()}
 wide(turnLabels[step]+' · '+h.name,row(info(houseTitle(h),lot),tag(roles[role],'grey'))+
  (step?hint('Último paso confirmado · '+turnLabels[step-1]+' · '+date(prior.date)+' a las '+prior.time):
   hint('Comprueba físicamente que ya salieron todas las aves. Esta declaración cierra la jornada del lote y deja el galpón pendiente de limpieza. No registra otra salida ni modifica las ventas.')+
   input('remaining','Aves que permanecen en el galpón *','','number','min="0" step="1"'))+
  grid(field(base,'date','Fecha efectiva *','date','required min="'+prior.date+'" max="'+day+'"'),field(base,'time','Hora en Colombia *','time','required'))+
  field({},'note','Observación o referencia (opcional)')+
  '<label class="release"><input name="confirm" type="checkbox" required>'+(step?'Confirmo que se completó el paso de '+turnLabels[step].toLowerCase():'Verifiqué que el galpón está vacío')+'</label>',
  step?'Confirmar en demo':'Confirmar salida total en demo',d=>{
   if(turnStep(h)!==step||d.date+d.time<prior.date+prior.time)return fail('Revisa la secuencia y la hora del paso anterior.')
   if(!step&&Number(d.remaining)!==0)return fail('Todavía hay aves. Una salida parcial mantiene el galpón ocupado.')
   const event={...d,by:actor()[0]}
   if(!step)archiveLot(h,j,event)
   else lastTurn(h).steps.push(event)
   done(h.name+' · '+turnLabels[step]+' · '+houseState(h))
  })
}
function archiveLot(h,j,event){
 const {lot,date,record,entries,commerce}=h
 ;(h.turns??=[]).unshift({lot,date,record,entries,commerce,steps:[event]})
 const cycle=c.cycles?.find(v=>v.house===h&&v.code===lot)
 if(cycle)cycle.departed=event
 for(const u of c.users){
  u.reports?.delete(h);u.duties?.delete(h)
  const list=grants(u).filter(([,scope])=>scope!=='l'+j)
  if(list.length!==grants(u).length){
   if(list.length)[u[1],u[2]]=list.shift()
   else {u[3]='Sin rol';u[2]=''}
   u.extra=list
  }
 }
 h.lot='';delete h.date;delete h.record;delete h.entries;delete h.commerce
 if(c.focus===h)c.focus=null
}
function seedTurn(x,f){
 const h={name:'Galpón D',lot:'D04-DEMO',date:'2026-09-01',f,install:{housing:'Piso',capacity:3500}}
 h.record={stage:activities[0],code:h.lot,start:h.date,arrival:h.date,birth:h.date,birds:'3000',planWeek:'16',basis:'arrival',farm:{...x.sites[f]},house:h.name,company:x.name,
  moves:[{kind:'other_exit',count:'3000',date:'2026-12-21',time:'09:00',reason:'Salida final de ejemplo',support:'DEMO-40',approval:'Revisada en demo'}]}
 x.users.push(['Paula Ríos',2,'h'+x.houses.length]);x.houses.push(h)
 x.cycles.push({house:h,code:'D05-DEMO',start:day,quota:3000,own:3000,closed:{count:3000,sold:0,groups:[],date:'2026-12-01'},order:{ref:'OC-DEMO-05',quantity:3000,date:'2026-12-02'}})
}

