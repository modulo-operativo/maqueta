let chartDays=14
function initializeDemo(){
 const [tam,pau,tra]=companies
 tam.links={9:{partner:tra}}
 pau.links={9:{partner:tra}}
 tra.links={9:{sell:true,bagCost:true}}
 // El mismo ejemplo de clasificación y venta que abre #tamago.
 startMarket()
 ci=0;c=tam;role=0;page='home';c.focus=null
 const extra=['Inés Gil',2,'h3']
 tam.users.push(extra)
 function log(h,worker,key,amount,time,turn){
  const summary=key==='egg'?'Turno '+turn+' · '+num(amount)+' huevos':key==='feed'?'Postura 1 · '+amount+' bultos':num(amount)+' aves'
  events(h).push({key,worker,role:2,date:day,time,amount,turn,summary,product:key==='feed'?'Postura 1':undefined})
 }
 const [a,d,,e]=tam.houses
 log(a,tam.users[2],'feed',32,'06:45')
 log(d,tam.users[4],'feed',21,'07:05')
 log(e,extra,'feed',35,'07:20')
 log(d,tam.users[4],'death',2,'08:32')
 log(e,extra,'death',1,'09:02')
 log(e,extra,'egg',7750,'08:40','1')
 log(d,tam.users[4],'egg',3200,'09:35','2')
 log(e,extra,'egg',6700,'10:12','2')
 log(a,tam.users[2],'egg',6000,'10:42','1')
 log(pau.houses[0],pau.users[2],'feed',14,'06:30')
 log(pau.houses[0],pau.users[2],'death',0,'08:00')
}
const scopedLots=()=>authorized().filter(h=>c.where==null||h.f===c.where)
const eligible=k=>scopedLots().filter(h=>!['egg','grade'].includes(k)||h.record.stage===activities[1])
function countMetric(k){
 const lots=eligible(k),rows=lots.flatMap(h=>received(h,k)).filter(x=>x.category!=='PÉRDIDA')
 return {v:rows.length?rows.reduce((s,x)=>s+Number(x.amount),0)*(k==='feed'||k==='delivery'?40:1):null,
  n:lots.filter(h=>received(h,k).length).length,total:lots.length}
}
function inspectMetric(k){
 if(!companyDirector()||!signals[k])return
 const {v,n,total}=countMetric(k)
 wide(signals[k][0],row(info('Hoy · '+(c.farms[c.where]||'Todas las granjas'),v==null?'Sin registro':num(v)+' '+signals[k][1]),tag(n+' de '+total+' lotes','grey'))+hint(formulas[k])+
 eligible(k).map(h=>row(info(h.name+' · '+h.lot,measure(h,k)[0]+' '+signals[k][1]),b('Ver origen','focusMetric:'+c.houses.indexOf(h)+'-'+k,'text','right'))).join('')+
 hint('Solo registros recibidos en la simulación del 22 dic. La cobertura indica presencia de datos, no cierre de jornada.'))
}
function trendCard(){
 const {v,n,total}=countMetric('egg')
 // Serie ilustrativa agregada de los 13 días previos. El valor de hoy se calcula desde las recogidas.
 const series=c===companies[0]&&c.where==null?[16500,18150,17600,20750,19300,21300,23000,20200,19500,21700,21250,23800,23100]:[]
 const history=series.length>0&&v!=null
 const nums=history?[...series,v].slice(-chartDays):[]
 const x=i=>i*540/(nums.length-1)
 const bottom=Math.floor(Math.min(...nums)/2000)*2000-1000,top=Math.ceil(Math.max(...nums)/2000)*2000+1000
 const y=t=>128-116*(t-bottom)/(top-bottom)
 const line=nums.map((v,i)=>i?`C${(x(i-1)+x(i))/2} ${y(nums[i-1])} ${(x(i-1)+x(i))/2} ${y(v)} ${x(i)} ${y(v)}`:'M0 '+y(v)).join(' ')
 const diff=history?100*(v/series.at(-1)-1):0
 const chart=history?`<div class="chartGrid">
 <svg viewBox="0 0 540 140" preserveAspectRatio="none" role="img" aria-label="Huevos recogidos por día">
 <defs><linearGradient id="tint" x1="0" x2="0" y1="0" y2="1"><stop stop-color="currentColor" stop-opacity=".32"/><stop offset="1" stop-color="currentColor" stop-opacity=".01"/></linearGradient></defs>
 ${[16,54,92,130].map(h=>`<path d="M0 ${h}H540" stroke="currentColor" opacity=".18" stroke-dasharray="3 4"/>`).join('')}
 <path d="${line} L540 140H0Z" fill="url(#tint)"/>
 <path d="${line}" stroke="currentColor" fill="none" stroke-width="3" vector-effect="non-scaling-stroke"/>
 </svg>${nums.map((v,i)=>`<button class="point" aria-label="${23-nums.length+i} dic · ${num(v)} huevos" style="left:${x(i)/5.4}%;top:${y(v)/1.4}%"><span>${num(v)}</span></button>`).join('')}</div>
 <div class="axis">${nums.map((_,i)=>chartDays===7||i%2===0&&i!==12||i===13?`<small style="left:${x(i)/5.4}%">${i===nums.length-1?'Hoy':23-nums.length+i+' dic'}</small>`:'').join('')}</div>`:'<p class="noData">Sin serie histórica para esta selección.</p>'
 return `<section class="trend"><div class="trendTitle"><span>${icon('egg',21)} Huevos recogidos</span>${history?b(chartDays+' días '+icon('down',14),'period:'+(chartDays===7?14:7)):''}</div>
 <div class="total">${v==null?'Sin registro':num(v)} ${history?'<span>'+(diff>0?'↗ +':diff<0?'↘ ':'')+num(Math.round(diff*10)/10)+' %</span>':''}</div>
 <small>${history?'Ayer a este corte · ':''}Corte parcial de hoy · ${n} de ${total} lotes con datos</small>
 ${chart}
 ${b('Ver origen del dato','inspect:egg','source','rise')}</section>`
}
function todayStats(keys){
 return '<section class="totals"><h2>Indicadores de hoy</h2>'+keys.map(k=>{
 const {v,n,total}=countMetric(k),[label,unit,ic]=signals[k]
 return b(`<i class="ic-${k}">${icon(ic,21)}</i><div><small>${label}</small><strong>${v==null?'Sin registro':num(v)} ${v==null?'':'<em>'+unit+'</em>'}</strong></div>${icon('right',16)}`,'inspect:'+k,'metricRow')
 }).join('')+'</section>'
}
function stream(){
 const list=scopedLots().flatMap(h=>received(h).map(x=>({x,h}))).sort((a,b)=>b.x.time.localeCompare(a.x.time))
 return '<section class="stream">'+row('<h2>Actividad reciente</h2>',b('Ver jornada','go:review','text','arrow'))+(list.slice(0,5).map(({x,h})=>
 b(`<i class="ic-${x.key}">${icon(tasksByKey[x.key][1])}</i><div><b>${receiptLabels[x.key]} · ${h.name}</b><small>${x.worker[0]} · ${h.lot}</small></div><span>${x.summary}</span><small>${x.time}</small>`,signals[x.key]?'focusMetric:'+c.houses.indexOf(h)+'-'+x.key:'source:'+c.houses.indexOf(h),'activity')
 ).join('')||empty('Sin registros recibidos en la jornada.'))+'</section>'
}
function lotCoverage(){
 const lots=eligible('egg')
 return '<section class="progressBox">'+row('<h2>Recogidas por lote</h2>',icon('bars'))+lots.map(h=>{
 const turns=new Set(received(h,'egg').map(x=>x.turn))
 return b(`<div><b>${h.lot}</b><small>${h.name}</small></div><div class="ticks">${['1','2','3'].map(t=>'<span class="'+(turns.has(t)?'filled':'')+'"></span>').join('')}</div><small>${turns.size?turns.size+(turns.size===1?' turno':' turnos'):'Sin registro'}</small>`,'focusMetric:'+c.houses.indexOf(h)+'-egg','lotRow')
 }).join('')+'<small>Las barras representan los tres turnos habituales.</small></section>'
}
function dashboard(){
 if(!companyDirector())return insights()
 if(!grows(c)&&tripAccess())return tripDashboard()
 if(!authorized().length)return title('Inicio',c.name)+panel('<h2>Prepara tu operación</h2><p>Revisa las actividades y asigna responsables para empezar a recibir datos.</p>'+b('Organización','go:org','full','org')+(grows(c)?b('Granjas y galpones','go:map','full','farm'):''))+(tripAccess()?tripDashboard():'')
 const select=`<select aria-label="Filtrar por granja" id="siteFilter"><option value="">Todas las granjas</option>${c.farms.map((f,i)=>`<option value="${i}" ${i===c.where?'selected':''}>${f}</option>`).join('')}</select>`
 const head=`<div class="deskHeading"><div><div class="mobileCompany">${b(c.name+icon('down',15),'switch','text')}</div><h1>Resumen de hoy</h1><p>${icon('cal',16)} Martes, 22 de diciembre de 2026</p></div><div>${select}${b('Organización','go:org','primary','org')}</div></div>`
 const layers=eligible('egg').length>0
 const stats=todayStats(layers?['feed','grade','death']:['feed','delivery','death'])
 const chart=layers?trendCard():panel('<h2>Lotes de hoy</h2>'+scopedLots().map(h=>row(info(h.name,h.lot),b('Ver indicadores','source:'+c.houses.indexOf(h),'text','right'))).join(''))
 const activity=stream(),lots=layers?lotCoverage():panel('<h2>Equipo</h2>'+b('Ver personas y permisos','go:users','full','people'))
 return head+`<div class="dashboard">${design==='B'?stats+chart+lots+activity:chart+stats+activity+lots}</div>`+
 (tripAccess()?tripDashboard():'')+hint('Datos ficticios · La serie histórica es ilustrativa. La comparación usa cortes parciales de ejemplo. Hoy se suman los registros recibidos en la demo.')
}
document.addEventListener('change',e=>{
 if(e.target.id==='siteFilter'){c.where=e.target.value===''?null:+e.target.value;render()}
})
document.addEventListener('click',e=>{
 const dot=e.target.closest('.point')
 if(dot)dot.focus()
})
