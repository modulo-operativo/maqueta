const $=q=>document.querySelector(q), esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'), num=x=>x.toLocaleString('es-CO'), day='2026-12-22'
const roles=['Dirección','Administración','Captura','Bodega y clasificación','Facturación','Transporte']
const names=['Huevos Tamago','Avícola La Paulina','Transagro'],logos=['tamago.png','la-paulina.svg','transagro.png']
const types=['C','B','A','AA','AAA','YUMBO']
const companies=names.map((name,i)=>{
 const farms=i===0?['La Esperanza','El Porvenir']:i===1?['Los Cedros']:[]
 const houses=farms.flatMap((f,j)=>Array.from({length:i?2:j?2:3},(_,k)=>{
 let id=k+1+j*3
 return {f:j,name:'Galpón 0'+id,lot:id===3?'':(i?'LV':'TP')+'-'+(23+id),date:'2026-0'+(4+id)+'-12',past:id===1?'2025-01-03 → 2026-03-31':''}
 }))
 return {name,code:['TAM','PAU','TRA'][i],logo:logos[i],color:['#2455bf','#ad4714','#167255'][i],farms,houses,
 users:[['María Torres',0,'*'],['David Paz',1,'*'],...(i===2?[['Nicolás Ríos',5,'*']]:[['Ana Rojas',2,'h0'],['Sofía Díaz',3,'f0'],['Carlos Vega',2,'l1'],['Luis León',2,'h1','Primer acceso']])],
 versions:[],catalog:i===0?types.map((t,j)=>({t,price:340+j*35,low:40+6*j,high:46+6*j})):[],feed:houses.length?[['Producto',i?'Levante 1':'Postura 1',0],['Ubicación','Depósito norte',0]]:[],events:[]}
})
let ci=0,c=companies[0],role=0,page='map',hi=0,fi=0,sub=0,period=0,offline=false,sequence=0
const nav={trips:['Viajes y rutas','truck'],flock:['Ventas de aves','bird'],guides:['Mis guías Hy-Line','list'],market:['Producción y ventas','egg'],dash:['Indicadores','home'],companies:['Mis empresas','city'],model:['Modelo de negocio','org'],lots:['Lotes y aperturas','bird'],map:['Granjas y galpones','farm'],users:['Usuarios y permisos','people'],prices:['Precios y tarifas','price'],weights:['Pesos y tipologías','weight'],feed:['Catálogo de alimento','box'],ops:['Mi jornada','list'],review:['Revisión de Dirección','check'],log:['Historial de cambios','time'],prefs:['Configuración','settings']}
const b=(label,action,cl='',ic='')=>`<button type="button" class="${cl}" data-a="${action}">${ic?icon(ic):''}${label}</button>`
const tag=(t,k='')=>`<span class="tag ${k}">${t}</span>`,hint=t=>`<p class="hint">${t}</p>`,logo=x=>x.logo?`<img alt="${x.name}" src="assets/${x.logo}">`:icon('city',32)
const row=(a,z='')=>`<div class="row"><div>${a}</div>${z}</div>`,panel=(x,cl='')=>`<section class="${cl}">${x}</section>`,empty=t=>`<p class="empty">${t}</p>`
const title=(t,p,a='')=>`<div class="heading"><div><h1>${t}</h1><p>${p}</p></div>${a}</div>`
const tabs=arr=>`<div class="tabs">${arr.map((t,i)=>b(t,'tab:'+i,i===sub?'on':'')).join('')}</div>`
const add=(label,a)=>b(label,a,'primary','plus'),info=(k,v)=>`<div><small>${k}</small><strong>${v}</strong></div>`
const input=(k,t,v='',type='text',more='')=>`<label>${t}<input name="${k}" type="${type}" value="${v}" required maxlength="70" ${more}></label>`
const sel=(k,t,arr,v)=>`<label>${t}<select name="${k}" required>${arr.map((a,i)=>{let [x,y]=Array.isArray(a)?a:[i,a];return `<option value="${x}" ${x==v?'selected':''}>${y}</option>`}).join('')}</select></label>`
const initials=n=>n.split(' ').filter(Boolean).map(x=>Array.from(x)[0]).join('').slice(0,2)
const avatar=n=>`<span class="avatar">${esc(initials(n))}</span>`
const scope=s=>s==='*'?'Toda la empresa':s[0]==='f'?c.farms[+s.slice(1)]:s[0]==='h'?c.houses[+s.slice(1)].name:'Lote '+c.houses[+s.slice(1)].lot
const grants=u=>[[u[1],u[2]],...(u.extra||[])]
const covers=(s,i)=>['*','f'+c.houses[i].f,'h'+i,'l'+i].includes(s)
const assigned=(u,i)=>!u[3]&&grants(u).some(([,s])=>covers(s,i))
const existingPages=()=>c===portfolio?['companies']:role<2?[...(role===0||authorized().length?['dash']:[]),'companies','model',...(grows(c)?['map','lots','feed']:[]),'users',...(handlesEggs(c)?['prices','weights']:c.example?['prices']:[]),'ops',...(role===0?['review']:[]),'log','prefs']:[...(authorized().length?['dash']:[]),'ops','prefs']
const can=()=>[...existingPages(),...(tripAccess()?['trips']:[]),...(hasFlock()?['flock']:[]),...(inboxFor().length?['guides']:[]),...(eggAccess()?['market']:[])]
function render(){
 if(reader)return renderReader()
 document.body.classList.toggle('portfolio',c===portfolio)
 if(!can().includes(page))page=role<2?'companies':'ops'
 document.documentElement.style.setProperty('--brand',c.color)
 document.title=nav[page][0]+' · '+c.name
 const link=id=>can().includes(id)?b(nav[id][0],'go:'+id,page===id?'active':'',nav[id][1]):''
 $('aside').innerHTML=`<div class="identity">${wordmark()}${b(icon('close'),'menu','mobile')}</div>${c===portfolio?'':role<2?b((c.logo?logo(c):'')+'<div><small>Empresa activa</small><b>'+c.name+'</b></div>'+icon('down'),'switch','company'):row(c.name)}
 <nav>${link('dash')}${role<2?'<small>Organizador</small>':''}${['companies','model','map','lots','users','prices','weights','feed'].map(link).join('')}${c===portfolio?'':'<small>Trabajo diario</small>'}${link('trips')}${link('ops')}${link('market')}${link('flock')}${link('guides')}${link('review')}${c===portfolio?'':'<small>Sistema</small>'}${link('log')}${link('prefs')}</nav><footer>${avatar(actor()?.[0]||'Perfil demo')}<div><b>${actor()?.[0]||'Perfil demo'}</b><small>${roles[role]}</small></div></footer>`
 $('header').innerHTML=`${c===portfolio?wordmark():b(icon('menu'),'menu','mobile')}<div class="crumb">${icon('org')} ${['ops','review','trips'].includes(page)?'Trabajo diario':page==='dash'?'Panel':'Organizador'} ${icon('right',14)} <b>${nav[page][0]}</b></div><div class="tools">${tag('Demo · Datos ficticios','gold')}${b(icon(document.body.classList.contains('dark')?'sun':'moon'),'theme','round')}<select id="role" aria-label="Cambiar perfil">${roles.map((t,i)=>'<option value="'+i+'" '+(role===i?'selected':'')+'>'+t+'</option>').join('')}</select></div>`
 $('#role').hidden=c===portfolio;$('#role').onchange=e=>{role=+e.target.value;c.person=page==='flock'&&c.focus?c.users.find(u=>grantsFor(u,c.focus).includes(role)):null;offline=false;hi=fi=sub=0;go(tripAccess()&&(page==='trips'||role===5)?'trips':page==='flock'&&flockLots().length?'flock':(role===4||page==='market')&&eggAccess()?'market':role===0?'dash':'ops')}
 $('article').innerHTML=({trips:tripView,guides:inboxView,flock:flockView,market:marketView,map:mapView,companies:mySpace,model:model,lots:lotsView,users:usersView,prices:refs,weights:refs,feed:feedView,log:historyView,dash:insights,ops:journal,review:dayReview,prefs:settings})[page]()
 document.querySelectorAll('button').forEach(el=>{if(!el.textContent.trim())el.setAttribute('aria-label',({menu:'Menú',theme:'Cambiar tema',close:'Cerrar',edit:'Editar'})[el.dataset.a]||'Editar nombre')})
}
function go(id){page=id;sub=0;render();window.scrollTo(0,0)}
function stats(arr){return '<div class="stats">'+arr.map(([k,a,v],i)=>panel('<i class="i'+i+'">'+icon(k,22)+'</i>'+info(a,v))).join('')+'</div>'}
function mapView(){
 const h=c.houses[hi],occ=c.houses.filter(x=>x.lot).length
 const tree=c.farms.map((f,j)=>`<details ${fi===j?'open':''}><summary>${icon('farm')}<b>${f}</b><small>${c.houses.filter(x=>x.f===j).length}</small>${icon('down',15)}</summary><div class="tree">${c.houses.map((x,i)=>x.f===j?b(icon('house',17)+x.name+'<span class="dot '+(canReceive(x)?'free':'')+'"></span>','house:'+i,i===hi?'active':''):'').join('')}${b('Añadir galpón','newHouse:'+j,'text','plus')+b('Ficha de granja','renameFarm:'+j,'text','edit')}</div></details>`).join('')
 const left=panel('<h2>Estructura</h2>'+tree+b('Nueva granja','newFarm','full','plus'),'treebox')
 let right=panel(c.farms.length?'<h2>'+c.farms[fi]+'</h2>'+defs(c.sites[fi],farmFields)+add('Añadir galpón','newHouse:'+fi):empty('Añade una granja y su primer galpón para organizar los lotes.'))
 if(h){
 const people=c.users.map((u,i)=>assigned(u,hi)?person(u,i):'').join('')
 const lot=defs(c.sites[h.f],{owner:'Propietario del predio',town:'Municipio',climate:'Clima',alt:'Altitud (m s. n. m.)'})+defs(h.install,equipment)+(h.lot?row(info('Lote activo',h.lot)+info('Inicio',date(h.date)),b('Ver lote','lot','text','arrow')):canReceive(h)?row('<b>Disponible para un lote</b>',add('Abrir lote','newLot')):'')+(turnAccess(h)?turnPanel(h):'')
 const parts=[lot+'<h3>Personas con acceso</h3>'+people, (h.lot?row(info(h.date+' → actualidad',h.lot),tag('Activo')):'')+turnHistory(h)+(h.past?row(info(h.past,'Lote '+c.code+'-18'),tag('Finalizado','grey')):h.turns?.length?'':empty('Sin lotes anteriores.')),people+add('Asignar acceso','newUser')]
 right=panel(landscape+'<div class="pad">'+row('<small>'+c.farms[h.f]+' / '+c.code+'</small><h2 class="big">'+h.name+'</h2>','<div class="tools">'+tag(houseState(h),canReceive(h)?'':'gold')+b(icon('edit'),'rename:2','plain')+'</div>')+tabs(['Resumen','Historial de lotes','Accesos'])+parts[sub]+'</div>','detail')
 }
 return title('Granjas y galpones','Organiza los espacios de '+c.name+' y consulta qué lote ocupa cada galpón.',add('Abrir lote','newLot'))+setupStrip()+stats([['farm','Granjas',c.farms.length],['house','Galpones',c.houses.length],['bird','Lotes activos',occ],['pin','Disponibles',c.houses.filter(canReceive).length]])+'<div class="split">'+left+right+'</div>'+hint('Propuesta de gestión · El galpón permanece cuando cambia el lote. Crear un lote deja pendiente documentar la apertura de aves y alimento.')
}
const date=d=>d.split('-').reverse().join('/')
function person(u,i){return row('<div class="person">'+avatar(u[0])+'<div><b>'+u[0]+'</b><small>'+(u[3]==='Sin rol'?'Membresía vigente':grants(u).filter(([,s])=>page!=='map'||covers(s,hi)).map(([r,s])=>roles[r]+' · '+scope(s)).join('<br>'))+'</small></div></div>',b((u[3]?tag(u[3],'gold'):'')+'Ver acceso '+icon('right',16),'user:'+i,'plain'))}
function usersView(){return title('Usuarios y permisos','Consulta la membresía, el rol y los lugares que cubre cada acceso.',add('Nuevo miembro','newUser'))+panel('<input id="filter" type="search" aria-label="Buscar personas" placeholder="Buscar por nombre, rol o lugar">'+c.users.map(person).join('')+'<p id="none" hidden>Sin coincidencias</p>')+hint('Una asignación a una granja incluye sus galpones y lotes. Para cubrir un único ciclo elige el lote. La lista diaria de participantes se revisa aparte.')}
function feedView(){return title('Catálogo de alimento','Productos y ubicaciones vinculados al galpón. Unidad operativa de 40 kg por bulto.',role===0&&c.houses.length?add('Añadir referencia','catalog'):'')+panel(c.feed.map(([type,n,i])=>row(info(type,n),c.farms[c.houses[i].f]+' · '+c.houses[i].name)).join('')||empty('Sin referencias. Crea un galpón antes de añadir productos.'))+hint('Registrar una fórmula o una ubicación deja el saldo intacto. La apertura requiere conteo y aprobación.') }
function historyView(){return title('Historial de cambios','Cambios simulados en '+c.name+' durante esta sesión.')+panel(c.events.map(e=>row(info(e[1],e[0]),tag('Demo','grey'))).join('')||empty('Todavía no has hecho cambios en esta empresa.'))}
function settings(){return title('Configuración','Personaliza la vista de esta sesión.')+panel(row('Tema de la aplicación',b('Cambiar tema','theme','','moon'))+row('Perfil simulado',roles[role])+row('Empresa',c.name)+row('Día de demostración','22 dic 2026'))+hint('Recargar restablece todos los ejemplos y descarta las ediciones. Usa solo información ficticia.')}

function refs(){
 const weight=page==='weights',egg=handlesEggs(c),items=weight?['Rangos','Muestras','Versiones']:['Referencias','Versiones']
 const lines=c.catalog.map((x,i)=>row(info('Tipología',x.t),'<b>'+(weight?x.low+' ≤ g < '+x.high:'$ '+num(x.price)+' COP / huevo')+'</b>'+b('Probar','ref:'+i,'text','edit'))).join('')
 const history=c.versions.filter(x=>x[0]===page).map(x=>row(info(x[1],x[2]),tag('Escenario','gold'))).join('')
 return title(nav[page][0],weight?'Clasificación manual y medición de masa de huevo.':'Referencias económicas de '+c.name+'.',tag('Propuesta','gold'))+panel(tabs(items)+(sub===items.length-1?history||empty('Sin escenarios. Prueba un cambio para comparar versiones.'):sub===1?(active().length?sample():empty('Se requiere un lote activo.')):egg?hint(weight?'Intervalos ficticios para probar el diseño. PIPO y No determinada quedan sin rango. La clasificación manual conserva la tipología declarada.':'Lista de referencia ficticia del 22/12/2026. El valor teórico de producción se calcula aparte del ingreso por ventas.')+(lines||empty('Sin referencias configuradas.')):row(info(c.areas.includes(activities[0])?'Transferencia de aves':'Servicio de transporte','Política pendiente'),b('Probar escenario','policy','text','arrow'))))+hint(weight?'Pendiente de decisión · Acordar límites, precisión, método de muestreo y tratamiento de PIPO. El formulario manual del prototipo exige descarte para PIPO.':'Pendiente de decisión · Definir quién propone y aprueba, fuente del valor y fecha de aplicación. Ningún escenario cambia la lista base.')
}
function sample(){return '<form id="sample">'+sel('lot','Lote',c.houses.filter(h=>h.lot).map(h=>h.lot))+sel('t','Tipología',types,3)+input('date','Fecha de muestra',day,'date')+input('method','Método','Báscula de mesa')+input('count','Huevos de la muestra',10,'number','min="1"')+input('grams','Peso neto total (g)',650,'number','min="0.01" step="any"')+'<output></output><button class="primary">Simular muestra</button></form>'+hint('La media se calcula solo para esta muestra. Un intervalo de clasificación no sustituye una medición.')}
function updateSample(){let f=$('#sample');if(f){let d=new FormData(f),v=d.get('grams')/d.get('count');$('output').textContent=f.checkValidity()?'Peso medio de la muestra · '+num(v)+' g por huevo':'Completa los datos de la muestra.'}}
const active=()=>c.houses.filter(h=>h.lot)
const dialog=$('dialog')
let apply
function pop(t,body,save,fn){
 dialog.classList.remove('wide');apply=fn;dialog.innerHTML='<div class="modalHead"><h2>'+t+'</h2>'+b(icon('close'),'close','plain')+'</div><p>'+c.name+' · Simulación</p><form id="edit">'+body+'<p class="error" role="alert"></p>'+(save?'<button class="primary">'+save+'</button>':'')+'</form>'
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
}
function note(msg){clearTimeout(sequence);$('#toast').textContent=msg;$('#toast').hidden=false;sequence=setTimeout(()=>$('#toast').hidden=true,3400)}
function done(msg){c.events.unshift([msg,roles[role]+' · '+date(day)]);dialog.close();render();note('Demo · '+msg)}
function fail(t){$('.error').textContent=t}
function choices(){return [['*','Toda la empresa'],...c.farms.map((f,i)=>['f'+i,'Granja · '+f]),...c.houses.flatMap((h,i)=>[['h'+i,c.farms[h.f]+' / '+h.name],...(h.lot?[['l'+i,'Solo lote '+h.lot]]:[])])]}
function accessCard(i){
 const u=c.users[i]
 const entries=u[3]==='Sin rol'?empty('Sin asignaciones activas.'):grants(u).map(([r,s],j)=>row(info(roles[r],scope(s)),r>role?b('Quitar','removeGrant:'+i+'-'+j,'text'):'')).join('')
 pop(u[0],row('Membresía',tag('Activa'))+row('Cuenta',tag(u[3]==='Primer acceso'?'Primer acceso pendiente':'Habilitada',u[3]==='Primer acceso'?'gold':''))+entries+
 (u[3]==='Primer acceso'?b('Simular primer acceso completado','first:'+i,'full','check'):'')+
 (u[1]>role||u[3]==='Sin rol'?b(u[3]==='Sin rol'?'Asignar rol':'Editar asignación principal','editAccess:'+i,'full','edit'):'')+
 (!u[3]&&u[1]>role?b('Añadir otro alcance','extra:'+i,'full','plus'):'')+
 (role===0&&!u[3]&&u[1]!==0?b('Asignar tareas de hoy','duties:'+i,'full','list')+b('Permisos de indicadores','reports:'+i,'full','home'):'')+
 hint('La lista de participantes del día se define por lote y fecha. Cambiar aquí un permiso no confirma ninguna tarea.'))
}
function extra(i){
 const u=c.users[i]
 pop('Otra asignación · '+u[0],sel('role','Rol',roles.map((x,k)=>[k,x]).filter(([k])=>k>1),2)+sel('scope','Alcance',choices(),'h0')+'<output id="access"></output>','Asignar en demo',d=>{
 if(grants(u).some(([r,s])=>r===+d.role&&s===d.scope))return fail('Esta asignación ya existe.')
 ;(u.extra??=[]).push([+d.role,d.scope])
 done(u[0]+' · '+roles[d.role]+' en '+scope(d.scope))
 })
 previewAccess()
}
function userForm(i){
 let u=c.users[i],editable=!u||u[1]>1||(!role&&u[1]===1)
 const allowed=roles.map((x,k)=>[k,x]).filter(([k])=>k>role)
 if(!editable)return pop(u[0],row('Rol',roles[u[1]])+row('Alcance',scope(u[2]))+hint('La cuenta de Dirección y los accesos privilegiados requieren autorización específica.'))
 pop(u?u[0]:'Nuevo miembro',(u?row('Estado',u[3]||'Activo'):input('name','Nombre ficticio')+input('email','Correo ficticio','','email'))+sel('role','Rol',allowed,u?.[1]??2)+sel('scope','Alcance',choices(),u?.[2]??(page==='map'&&c.houses[hi]?'h'+hi:'*'))+'<output id="access"></output>'+hint('Propuesta de asignación. Una cuenta nueva debe completar el primer acceso antes de trabajar.')+'',u?'Aplicar en demo':'Simular alta',d=>{
 if(!u&&c.users.some(x=>x[4]===d.email))return fail('Correo ya vinculado a esta empresa.')
 if(u?.extra?.some(([r,s])=>r===+d.role&&s===d.scope))return fail('Esta asignación ya existe.')
 if(u){if(u[1]!==+d.role||u[2]!==d.scope)u.reports?.clear();u[1]=+d.role;u[2]=d.scope;if(u[3]==='Sin rol')u[3]=u.needsFirst?'Primer acceso':''}else c.users.push([d.name,+d.role,d.scope,'Primer acceso',d.email])
 done('Acceso de '+(u?.[0]||d.name)+' · '+scope(d.scope))
 });previewAccess()
}
function previewAccess(){
 if(!$('#access'))return
 let s=$('[name=scope]').value
 const places=c.houses.map((h,i)=>assigned(['',0,s],i)?h.name+(h.lot?' / '+h.lot:''):'').filter(Boolean)
 $('#access').textContent='Cobertura del rol · '+(places.join(' · ')||scope(s))
}
function ref(i){
 const x=c.catalog[i],weight=page==='weights'
 pop(x.t+' · '+(weight?'Rango de peso':'Precio de referencia'),(weight?input('low','Desde (g), incluido',x.low,'number','min="0" step="any"')+input('high','Hasta (g), excluido',x.high,'number','min="0" step="any"'):input('price','COP por huevo',x.price,'number','min="1"')+input('q','Huevos para comparar',100,'number','min="1"')+'<output id="compare"></output>')+input('date','Vigente desde','2026-12-23','date','min="2026-12-23"')+input('reason','Fuente o motivo')+hint('Escenario independiente. Conserva la versión base.'),'Guardar escenario',d=>{
 if(weight&&(+d.low>=+d.high||c.catalog.some(y=>x!==y&&+d.low<y.high&&+d.high>y.low)))return fail('Revisa los límites. El intervalo debe ser positivo y no puede solaparse con otra categoría.')
 const desc=weight?x.low+'–'+x.high+' → '+d.low+'–'+d.high+' g':x.price+' → '+d.price+' COP / huevo'
 c.versions.unshift([page,x.t+' · '+date(d.date)+' · '+d.reason,desc]);sub=weight?2:1;done(x.t+' · '+desc)
 });compare()
}
function compare(){if($('#compare')){let f=$('#edit'),q=+f.elements.q.value,p=+f.elements.price.value;$('#compare').textContent=p&&q?'Valor teórico · $ '+num(q*Number(f.elements.price.defaultValue))+' → $ '+num(q*p)+' COP':'Completa cantidad y precio.'}}

function incident(){pop('Traslado TR-104',row('Enviados','100 huevos')+row('Recibidos','98 huevos')+row('Diferencia',tag('2 · Abierta','gold'))+row('Pérdida neta en bodega','2 huevos')+row('Clasificados','96 huevos')+hint('Bodega investiga y Dirección resuelve. La diferencia de custodia no altera la producción ni se descuenta otra vez.'))}
function action(a,n){
 if(reader)return readerAction(a,n)
 if(a==='tryTrip')return startTrips()
 if(a.startsWith('trip'))return tripAction(a,n)
 if(a==='turn')return changeHouse(+n)
 if(contractAction(a,n)!==false||flockAction(a,n)!==false||marketAction(a,n)!==false||journalAction(a,n)!==false||organize(a,n)!==false)return
 const i=+n,h=c.houses?.[hi]
 switch(a){
 case 'go':return go(n)
 case 'menu':document.body.classList.toggle('open');$('#veil').hidden=!document.body.classList.contains('open');return
 case 'switch':return pop('Selecciona una empresa',listOf(c).map(x=>b(logo(x)+x.name+icon('right'),'company:'+companies.indexOf(x),'full picker')).join('')+b('Mis empresas y ejemplos','all','full','city'))
 case 'all':dialog.close();return go('companies')
 case 'company':ci=i;c=companies[i];hi=fi=0;period=0;offline=false;dialog.close();return go(tripAccess()&&!grows(c)?'trips':'model')
 case 'close':return dialog.close()
 case 'theme':document.body.classList.toggle('dark');return render()
 case 'tab':sub=i;render();return updateSample()
 case 'house':hi=i;fi=c.houses[i].f;go('map');if(innerWidth<=740)$('.detail').scrollIntoView();return
 case 'newUser':return userForm()
 case 'user':return accessCard(i)
 case 'editAccess':return userForm(i)
 case 'extra':return extra(i)
 case 'first':c.users[i][3]='';return done('Primer acceso simulado · '+c.users[i][0])
 case 'removeGrant':{
 const [who,index]=n.split('-').map(Number),u=c.users[who],list=grants(u),[r,s]=list[index]
 return pop('Retirar asignación',hint(u[0]+' · '+roles[r]+' · '+scope(s)+'. La membresía se conserva.'),'Confirmar en demo',()=>{
 u.reports?.clear();list.splice(index,1)
 if(list.length){[u[1],u[2]]=list.shift();u.extra=list}
 else{u.needsFirst=u[3]==='Primer acceso';u[3]='Sin rol'}
 done('Rol retirado · '+u[0]+' · '+roles[r]+' · '+scope(s))
 })
 }
 
 case 'catalog':return pop('Referencia de alimento',sel('kind','Tipo',['Producto','Ubicación'])+sel('h','Galpón',c.houses.map(x=>c.farms[x.f]+' / '+x.name))+input('name','Nombre'),'Añadir en demo',d=>{c.feed.push([+d.kind?'Ubicación':'Producto',d.name,+d.h]);done('Referencia añadida · '+d.name)})
 case 'ref':return ref(i)
 case 'policy':return pop('Escenario de referencia',input('amount',c.areas.includes(activities[0])?'COP por ave':'COP por viaje','','number','min="1"')+input('date','Desde',day,'date')+input('reason','Fuente o supuesto'),'Guardar escenario',d=>{c.versions.unshift([page,date(d.date)+' · '+d.reason,d.amount+(c.areas.includes(activities[0])?' COP / ave':' COP / viaje')]);sub=1;done('Escenario de referencia')})
 case 'incident':return incident()

 case 'network':offline=!offline;return render()

 }
}
document.onclick=e=>{
 let el=e.target.closest('[data-a]')
 if(e.target===$('#veil'))return action('menu')
 if(!el)return
 if(document.body.classList.contains('open')&&el.dataset.a!=='menu')action('menu')
 action(...el.dataset.a.split(':'))
}
document.oninput=e=>{
 if(e.target.name==='tripPick'&&tripAccess()){c.currentTrip=visibleTrips()[+e.target.value];render();return}
 if(e.target.name==='chooseCycle'&&companyDirector()){c.chosenCycle=c.cycles[+e.target.value];render();return}
 if(['orderSearch','orderState'].includes(e.target.id))filterOrders()
 changeContext(e)
 if(e.target.id==='filter'){
 let count=0;document.querySelectorAll('section .row').forEach(r=>{r.hidden=!r.textContent.toLowerCase().includes(e.target.value.toLowerCase());if(!r.hidden)count++});$('#none').hidden=!!count
 }
 if(e.target.name==='scope')previewAccess()
 
 updateSample();compare()
}
document.onsubmit=e=>{
 e.preventDefault();const d=Object.fromEntries([...new FormData(e.target)].map(([k,v])=>[k,esc(v.trim())]))
 if([...e.target.querySelectorAll('[required]')].some(x=>!x.value.trim()))return fail('Completa todos los campos.')
 if(e.target.id==='sample'){c.versions.unshift(['weights',date(d.date)+' · '+active()[+d.lot].lot+' · '+d.method,types[+d.t]+' · '+d.grams+' g / '+d.count+' huevos · '+num(d.grams/d.count)+' g por huevo']);sub=2;return done('Muestra simulada')}
 apply?.(d)
}
document.onkeydown=e=>{if(e.key==='Escape'&&document.body.classList.contains('open'))action('menu')}
