const $=q=>document.querySelector(q), esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'), num=x=>x.toLocaleString('es-CO'), day='2026-12-22'
const roles=['Dirección','Administración','Captura','Bodega y clasificación','Facturación','Transporte']
const names=['Huevos Tamago','Avícola La Paulina','Transagro'],logos=['tamago.png','la-paulina.svg','transagro.png']
const types=['C','B','A','AA','AAA','YUMBO'],profiles=['Producción de huevo','Levante de aves','Transporte']
const companies=names.map((name,i)=>{
 const farms=i===0?['La Esperanza','El Porvenir']:i===1?['Los Cedros']:[]
 const houses=farms.flatMap((f,j)=>Array.from({length:i?2:j?2:3},(_,k)=>{
 let id=k+1+j*3
 return {f:j,name:'Galpón 0'+id,lot:id===3?'':(i?'LV':'TP')+'-'+(23+id),date:'2026-0'+(4+id)+'-12',past:id===1?'2025-01-03 → 2026-03-31':''}
 }))
 return {name,code:['TAM','PAU','TRA'][i],profile:profiles[i],logo:logos[i],color:['#2455bf','#ad4714','#167255'][i],farms,houses,
 users:[['María Torres',0,'*'],['David Paz',1,'*'],...(i===2?[['Nicolás Ríos',5,'*']]:[['Ana Rojas',2,'h0'],['Sofía Díaz',3,'f0'],['Carlos Vega',2,'l1'],['Luis León',2,'h1','Primer acceso']])],
 versions:[],catalog:i===0?types.map((t,j)=>({t,price:340+j*35,low:40+6*j,high:46+6*j})):[],feed:houses.length?[['Producto',i?'Levante 1':'Postura 1',0],['Ubicación','Depósito norte',0]]:[],events:[]}
})
let ci=0,c=companies[0],role=0,page='map',hi=0,fi=0,sub=0,period=0,offline=false,sequence=0
const nav={dash:['Inicio','home'],companies:['Empresas','city'],map:['Granjas y galpones','farm'],users:['Usuarios y permisos','people'],prices:['Precios y tarifas','price'],weights:['Pesos y tipologías','weight'],feed:['Catálogo de alimento','box'],ops:['Operación diaria','list'],review:['Revisión de Dirección','check'],log:['Historial de cambios','time'],prefs:['Configuración','settings']}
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
const can=()=>role<2?['dash','companies',...(c.profile===profiles[2]?[]:['map']),'users','prices',...(c.profile===profiles[0]?['weights']:[]),...(c.profile!==profiles[2]?['feed']:[]),'ops',...(role===0?['review']:[]),'log','prefs']:['ops','prefs']
function render(){
 if(!can().includes(page))page=role<2?'companies':'ops'
 document.documentElement.style.setProperty('--brand',c.color)
 document.title=nav[page][0]+' · '+c.name
 const link=id=>can().includes(id)?b(nav[id][0],'go:'+id,page===id?'active':'',nav[id][1]):''
 $('aside').innerHTML=`<div class="identity">${logo(c)}${b(icon('close'),'menu','mobile')}</div>${role<2?b('<div><small>Empresa activa</small><b>'+c.name+'</b></div>'+icon('down'),'switch','company'):row(c.name)}
 <nav>${link('dash')}${role<2?'<small>Organizador</small>':''}${['companies','map','users','prices','weights','feed'].map(link).join('')}<small>Trabajo diario</small>${link('ops')}${link('review')}<small>Sistema</small>${link('log')}${link('prefs')}</nav><footer>${avatar(c.users.find(u=>u[1]===role&&!u[3])?.[0]||'Perfil demo')}<div><b>${c.users.find(u=>u[1]===role&&!u[3])?.[0]||'Perfil demo'}</b><small>${roles[role]}</small></div></footer>`
 $('header').innerHTML=`${b(icon('menu'),'menu','mobile')}<div class="crumb">${icon('org')} ${['ops','review'].includes(page)?'Trabajo diario':page==='dash'?'Panel':'Organizador'} ${icon('right',14)} <b>${nav[page][0]}</b></div><div class="tools">${tag('Demo · Datos ficticios','gold')}${b(icon(document.body.classList.contains('dark')?'sun':'moon'),'theme','round')}<select id="role" aria-label="Cambiar perfil">${roles.map((t,i)=>'<option value="'+i+'" '+(role===i?'selected':'')+'>'+t+'</option>').join('')}</select></div>`
 $('#role').onchange=e=>{role=+e.target.value;hi=fi=sub=0;go(role<2?'map':'ops')}
 $('article').innerHTML=({map:mapView,companies:companiesView,users:usersView,prices:refs,weights:refs,feed:feedView,log:historyView,dash:dashboard,ops:operations,review:review,prefs:settings})[page]()
 document.querySelectorAll('button').forEach(el=>{if(!el.textContent.trim())el.setAttribute('aria-label',({menu:'Menú',theme:'Cambiar tema',close:'Cerrar',edit:'Editar'})[el.dataset.a]||'Editar nombre')})
}
function go(id){page=id;sub=0;render();window.scrollTo(0,0)}
function stats(arr){return '<div class="stats">'+arr.map(([k,a,v],i)=>panel('<i class="i'+i+'">'+icon(k,22)+'</i>'+info(a,v))).join('')+'</div>'}
function mapView(){
 const h=c.houses[hi],occ=c.houses.filter(x=>x.lot).length
 const tree=c.farms.map((f,j)=>`<details ${fi===j?'open':''}><summary>${icon('farm')}<b>${f}</b><small>${c.houses.filter(x=>x.f===j).length}</small>${icon('down',15)}</summary><div class="tree">${c.houses.map((x,i)=>x.f===j?b(icon('house',17)+x.name+'<span class="dot '+(x.lot?'':'free')+'"></span>','house:'+i,i===hi?'active':''):'').join('')}${b('Añadir galpón','newHouse:'+j,'text','plus')+b('Editar granja','renameFarm:'+j,'text','edit')}</div></details>`).join('')
 const left=panel('<h2>Estructura</h2>'+tree+b('Nueva granja','newFarm','full','plus'),'treebox')
 let right=panel(empty('Añade una granja y su primer galpón para organizar los lotes.'))
 if(h){
 const people=c.users.map((u,i)=>assigned(u,hi)?person(u,i):'').join('')
 const lot=h.lot?row(info('Lote activo',h.lot)+info('Inicio',date(h.date)),b('Ver lote','lot','text','arrow')):row('<b>Disponible para un lote</b>',add('Nuevo lote','newLot'))
 const parts=[lot+'<h3>Personas con acceso</h3>'+people, (h.lot?row(info(h.date+' → actualidad',h.lot),tag('Activo')):'')+(h.past?row(info(h.past,'Lote '+c.code+'-18'),tag('Finalizado','grey')):empty('Sin lotes anteriores.')),people+add('Asignar acceso','newUser')]
 right=panel(landscape+'<div class="pad">'+row('<small>'+c.farms[h.f]+' / '+c.code+'</small><h2 class="big">'+h.name+'</h2>','<div class="tools">'+tag(h.lot?'En uso':'Disponible',h.lot?'':'grey')+b(icon('edit'),'rename:2','plain')+'</div>')+tabs(['Resumen','Historial de lotes','Accesos'])+parts[sub]+'</div>','detail')
 }
 return title('Granjas y galpones','Organiza los espacios de '+c.name+' y consulta qué lote ocupa cada galpón.',add('Añadir','create'))+stats([['farm','Granjas',c.farms.length],['house','Galpones',c.houses.length],['bird','Lotes activos',occ],['pin','Disponibles',c.houses.length-occ]])+'<div class="split">'+left+right+'</div>'+hint('Propuesta de gestión · El galpón permanece cuando cambia el lote. Crear un lote deja pendiente documentar la apertura de aves y alimento.')
}
const date=d=>d.split('-').reverse().join('/')
function person(u,i){return row('<div class="person">'+avatar(u[0])+'<div><b>'+u[0]+'</b><small>'+(u[3]==='Sin rol'?'Membresía vigente':grants(u).filter(([,s])=>page!=='map'||covers(s,hi)).map(([r,s])=>roles[r]+' · '+scope(s)).join('<br>'))+'</small></div></div>',b((u[3]?tag(u[3],'gold'):'')+'Ver acceso '+icon('right',16),'user:'+i,'plain'))}
function companiesView(){return title('Empresas','Cada empresa conserva sus lugares, personas y referencias.',role===0?add('Nueva empresa','newCompany'):'')+'<div class="cards">'+companies.map((x,i)=>panel('<div class="logo">'+logo(x)+'</div><h2>'+x.name+'</h2><p>'+x.profile+'</p>'+row(x.users.length+' miembros',x.code)+b(ci===i?'Ver empresa activa':'Cambiar empresa','company:'+i,ci===i?'primary full':'full','arrow'))).join('')+'</div>'+panel(row(info('Empresa activa',c.name),tag('Activa'))+row('Identificador',c.code)+(role===0?row('Nombre de la empresa',b('Editar nombre','rename:0','text','edit')):'')+row('Día operativo','America/Bogota')+row('Ámbito de trabajo',c.profile)+b('Gestionar miembros','go:users','text','people'))+hint('Propuesta de alta y selección. Una transferencia entre empresas necesita su propia referencia bilateral. Aquí se consulta cada empresa por separado.')}
function usersView(){return title('Usuarios y permisos','Consulta la membresía, el rol y los lugares que cubre cada acceso.',add('Nuevo miembro','newUser'))+panel('<input id="filter" type="search" aria-label="Buscar personas" placeholder="Buscar por nombre, rol o lugar">'+c.users.map(person).join('')+'<p id="none" hidden>Sin coincidencias</p>')+hint('Una asignación a una granja incluye sus galpones y lotes. Para cubrir un único ciclo elige el lote. La lista diaria de participantes se revisa aparte.')}
function feedView(){return title('Catálogo de alimento','Productos y ubicaciones vinculados al galpón. Unidad operativa de 40 kg por bulto.',role===0&&c.houses.length?add('Añadir referencia','catalog'):'')+panel(c.feed.map(([type,n,i])=>row(info(type,n),c.farms[c.houses[i].f]+' · '+c.houses[i].name)).join('')||empty('Sin referencias. Crea un galpón antes de añadir productos.'))+hint('Registrar una fórmula o una ubicación deja el saldo intacto. La apertura requiere conteo y aprobación.') }
function historyView(){return title('Historial de cambios','Cambios simulados en '+c.name+' durante esta sesión.')+panel(c.events.map(e=>row(info(e[1],e[0]),tag('Demo','grey'))).join('')||empty('Todavía no has hecho cambios en esta empresa.'))}
function settings(){return title('Configuración','Personaliza la vista de esta sesión.')+panel(row('Tema de la aplicación',b('Cambiar tema','theme','','moon'))+row('Perfil simulado',roles[role])+row('Empresa',c.name)+row('Día de demostración','22 dic 2026'))+hint('Recargar restablece todos los ejemplos y descarta las ediciones. Usa solo información ficticia.')}

function refs(){
 const weight=page==='weights',egg=c.profile===profiles[0],items=weight?['Rangos','Muestras','Versiones']:['Referencias','Versiones']
 const lines=c.catalog.map((x,i)=>row(info('Tipología',x.t),'<b>'+(weight?x.low+' ≤ g < '+x.high:'$ '+num(x.price)+' COP / huevo')+'</b>'+b('Probar','ref:'+i,'text','edit'))).join('')
 const history=c.versions.filter(x=>x[0]===page).map(x=>row(info(x[1],x[2]),tag('Escenario','gold'))).join('')
 return title(nav[page][0],weight?'Clasificación manual y medición de masa de huevo.':'Referencias económicas de '+c.name+'.',tag('Propuesta','gold'))+panel(tabs(items)+(sub===items.length-1?history||empty('Sin escenarios. Prueba un cambio para comparar versiones.'):sub===1?(active().length?sample():empty('Se requiere un lote activo.')):egg?hint(weight?'Intervalos ficticios para probar el diseño. PIPO y No determinada quedan sin rango. La clasificación manual conserva la tipología declarada.':'Lista de referencia ficticia del 22/12/2026. El valor teórico de producción se calcula aparte del ingreso por ventas.')+(lines||empty('Sin referencias configuradas.')):row(info(c.profile===profiles[1]?'Transferencia de aves a Tamago':'Servicio de transporte','Política pendiente'),b('Probar escenario','policy','text','arrow'))))+hint(weight?'Pendiente de decisión · Acordar límites, precisión, método de muestreo y tratamiento de PIPO. El formulario manual del prototipo exige descarte para PIPO.':'Pendiente de decisión · Definir quién propone y aprueba, fuente del valor y fecha de aplicación. Ningún escenario cambia la lista base.')
}
function sample(){return '<form id="sample">'+sel('lot','Lote',c.houses.filter(h=>h.lot).map(h=>h.lot))+sel('t','Tipología',types,3)+input('date','Fecha de muestra',day,'date')+input('method','Método','Báscula de mesa')+input('count','Huevos de la muestra',10,'number','min="1"')+input('grams','Peso neto total (g)',650,'number','min="0.01" step="any"')+'<output></output><button class="primary">Simular muestra</button></form>'+hint('La media se calcula solo para esta muestra. Un intervalo de clasificación no sustituye una medición.')}
function updateSample(){let f=$('#sample');if(f){let d=new FormData(f),v=d.get('grams')/d.get('count');$('output').textContent=f.checkValidity()?'Peso medio de la muestra · '+num(v)+' g por huevo':'Completa los datos de la muestra.'}}
const active=()=>c.houses.filter(h=>h.lot)
function dashboard(){
 const eggs=c.profile===profiles[0], data=period?[3210,3250,3180,2950,3310,3090,3290]:[3350,3500,3240,3610,3420,3520,3680]
 const sum=data.reduce((a,x)=>a+x,0)
 return title('Resumen de '+c.name,'Datos ficticios de la empresa seleccionada.',b('Organizador','go:companies','','org'))+stats([['people','Miembros',c.users.length],['farm','Granjas',c.farms.length],['bird','Lotes activos',active().length],['time','Cambios en demo',c.events.length]])+(eggs?panel(row('<h2>Huevos recogidos</h2>',b(period?'9 – 15 dic':'16 – 22 dic','period','','time'))+'<h2 class="big">'+num(sum)+' huevos</h2><p>'+(period?'Semana anterior':'Frente a 22.280 huevos la semana anterior')+'</p><div class="bars">'+data.map((v,i)=>'<div><b>'+num(v)+'</b><i style="height:'+v/30+'px"></i>'+(i+(period?9:16))+' dic</div>').join('')+'</div>'):'')+panel('<h2>Actividad reciente</h2>'+c.events.slice(0,3).map(e=>row(e[0],e[1])).join('')+(c.users[1]?row('Membresía de '+c.users[1][0],b('Ver acceso','user:1','text','right')):'')+(active().length?row('Asignación de lote '+active()[0].lot,b('Ver galpón','house:0','text','right')):''))}
function review(){return title('Revisión de Dirección','Consulta de evidencias del día operativo · '+date(day))+(!active().length?panel(empty('Sin lotes activos.')):panel('<h2>'+active()[0].lot+' · Participantes y constancias</h2>'+row('Ana Rojas · Recogidas',tag('Sin evidencia','gold'))+row('Suministro · Dispositivo 02',tag('Recibida'))+hint('La ausencia de constancia deja el dato desconocido. Una constancia describe el corte de ese dispositivo y no cierra el día.'))+ (c.profile===profiles[0]?panel(row('Traslado TR-104 · Diferencia de 2 huevos',b('Investigar','incident','text','arrow'))):''))}
function operations(){
 const eggs=c.profile===profiles[0],tasks=['Recogidas','Suministros','Mortalidad','Recepción de alimento','Custodia','Clasificación','Inventario de alimento','Aves y movimientos','Constancias']
 const ids=role===2?[0,1,2,3,6,8]:role===3?[4,5]:role===0?[0,1,2,3,4,5,6,7,8]:[]
 const show=ids.filter(i=>eggs||![0,4,5].includes(i))
 const profile=c.users.find(u=>!u[3]&&u[1]===role)
 const places=role===0?active():c.houses.filter((h,j)=>h.lot&&profile&&grants(profile).some(([r,s])=>r===role&&covers(s,j)))
 if(!places.includes(c.selected))c.selected=places[0]
 return title('Operación diaria',c.name+' · '+date(day)+' · Colombia',role===2?b(offline?'Sin conexión':'En línea','network','','settings'):'')+(!places.length||!show.length?panel(empty('No hay tareas de captura representadas para este perfil y empresa.')):'<div class="lotselect">'+sel('workLot','Lote de trabajo',places.map(h=>[c.houses.indexOf(h),c.farms[h.f]+' / '+h.name+' / '+h.lot]),c.houses.indexOf(c.selected))+'</div><div class="cards">'+show.map(i=>b(icon(['egg','box','bird','house','list','weight','box','bird','list'][i],27)+'<h2>'+tasks[i]+'</h2><small>'+(role===0?'Consultar':'Abrir tarea')+' →</small>','task:'+i,'task')).join('')+'</div>')+hint('Vista simulada por perfil. Los permisos definitivos dependen del servicio de cada área. Los ejercicios de operación son independientes de las altas de prueba.')}
const dialog=$('dialog')
let apply
function pop(t,body,save,fn){
 apply=fn;dialog.innerHTML='<div class="modalHead"><h2>'+t+'</h2>'+b(icon('close'),'close','plain')+'</div><p>'+c.name+' · Simulación</p><form id="edit">'+body+'<p class="error" role="alert"></p>'+(save?'<button class="primary">'+save+'</button>':'')+'</form>'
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
 if(u){u[1]=+d.role;u[2]=d.scope;if(u[3]==='Sin rol')u[3]=u.needsFirst?'Primer acceso':''}else c.users.push([d.name,+d.role,d.scope,'Primer acceso',d.email])
 done('Acceso de '+(u?.[0]||d.name)+' · '+scope(d.scope))
 });previewAccess()
}
function previewAccess(){
 if(!$('#access'))return
 let s=$('[name=scope]').value
 const places=c.houses.map((h,i)=>assigned(['',0,s],i)?h.name+(h.lot?' / '+h.lot:''):'').filter(Boolean)
 $('#access').textContent='Cobertura del rol · '+(places.join(' · ')||scope(s))
}
function rename(k,j){
 const old=k===0?c.name:k===1?c.farms[j]:c.houses[j].name
 const others=k===0?companies.map(x=>x.name):k===1?c.farms:c.houses.filter(x=>x.f===c.houses[j].f).map(x=>x.name)
 pop('Editar '+['empresa','granja','galpón'][k],input('name','Nombre',old)+input('reason','Motivo')+hint('Propuesta · Los vínculos con personas y lotes se conservan.'),'Aplicar en demo',d=>{
 if(others.some(x=>x.toLowerCase()===d.name.toLowerCase()))return fail('Escribe un nombre nuevo y único.')
 if(k===0)c.name=d.name
 else if(k===1){c.farms[j]=d.name;fi=j}
 else c.houses[j].name=d.name
 done(old+' → '+d.name+' · '+d.reason)
 })
}
function newSite(j){
 const farm=j===undefined
 pop(farm?'Nueva granja':'Nuevo galpón',(farm?'':sel('f','Granja',c.farms,j))+input('name',farm?'Nombre de la granja':'Nombre del galpón')+hint('Propuesta · Solo se añadirá en esta sesión.'),'Añadir en demo',d=>{
 if((farm?c.farms:c.houses.filter(h=>h.f===+d.f).map(h=>h.name)).some(n=>n.toLowerCase()===d.name.toLowerCase()))return fail('Ese nombre ya existe en este lugar.')
 if(farm){fi=c.farms.push(d.name)-1;hi=-1}else{fi=+d.f;hi=c.houses.push({f:fi,name:d.name,lot:''})-1}
 page='map';sub=0;done('Alta de '+d.name)
 })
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

function task(i){
 const h=c.selected,t=['Recogidas','Suministros','Mortalidad','Recepción de alimento','Custodia','Clasificación','Inventario de alimento','Aves y movimientos','Constancias'][i]
 if(i===4)return incident()
 if(i===8)return pop(t,row('Recogidas','Sin evidencia')+row('Suministro','Recibida')+hint('Una constancia solo informa sobre el dispositivo y la fecha declarados.'))
 if(i===6)return pop(t,row('Apertura aprobada','12 bultos')+row('Entrada aplicada','+ 8')+row('Suministro aplicado','− 4,25')+row('Saldo del libro','15,75 bultos')+hint('Cuenta de ejemplo · Un suministro pendiente de aplicación no se descuenta parcialmente.'))
 if(i===7)return pop(t,row('Apertura aprobada','1.200 aves')+row('Mortalidad registrada','3 aves')+row('Retiro pendiente','20 aves')+hint('El movimiento pendiente de aprobación se consulta por separado.'))
 const forms=[sel('turn','Recogida',['Primera','Segunda','Tercera'])+input('q','Cantidad de huevos','','number','min="1"'),input('p','Producto o fórmula')+input('q','Bultos de 40 kg','','number','min="0" step="any"'),input('q','Aves muertas en el día','','number','min="0"')+hint('Indica cero solo si lo verificaste.'),input('p','Producto o fórmula')+input('loc','Ubicación de recepción')+input('q','Bultos de 40 kg recibidos','','number','min="0.01" step="any"'),'',row('TR-105 · Disponibles','28 huevos')+input('q','Huevos a procesar','','number','min="1" max="28"')+sel('type','Tipología',['PIPO',...types,'No determinada'],4)+sel('state','Condición',['Sin incidencia','Sucio','Roto','Yema'])+sel('dest','Destino',['Pendiente de definir','Descarte'])]
 if(role===0)return pop(t,row('Lote',h.lot)+row('Ejemplo del día',['1.200 huevos · Primera','4,25 bultos','3 aves','8 bultos','','20 AA · Sin incidencia'][i])+hint('Vista de consulta de Dirección.'))
 pop(t,row(c.farms[h.f]+' / '+h.name,h.lot)+input('date','Fecha de operación',day,'date')+input('time','Hora en Colombia','10:00','time')+forms[i], 'Revisar captura',d=>{
 if(i===5&&d.type==='0'&&d.dest!=='1')return fail('PIPO requiere destino Descarte.')
 const fields=[...$('#edit').querySelectorAll('label')].map(l=>row(l.firstChild.textContent,esc(l.lastChild.selectedOptions?.[0]?.textContent??l.lastChild.value))).join('')
 pop('Revisar '+t.toLowerCase(),row(h.name,h.lot)+fields,'Simular confirmación',()=>pop('Resultado de la demo',tag(offline?'Sin conexión · Pendiente':'Acuse simulado',offline?'gold':'')+hint('Ejercicio terminado. La captura no se guarda ni se envía.')))
 })
}
function incident(){pop('Traslado TR-104',row('Enviados','100 huevos')+row('Recibidos','98 huevos')+row('Diferencia',tag('2 · Abierta','gold'))+row('Pérdida neta en bodega','2 huevos')+row('Clasificados','96 huevos')+hint('Bodega investiga y Dirección resuelve. La diferencia de custodia no altera la producción ni se descuenta otra vez.'))}
function action(a,n){
 const i=+n,h=c.houses[hi]
 switch(a){
 case 'go':return go(n)
 case 'menu':document.body.classList.toggle('open');$('#veil').hidden=!document.body.classList.contains('open');return
 case 'switch':return pop('Selecciona una empresa',companies.map((x,j)=>b(logo(x)+x.name+icon('right'),'company:'+j,'full picker')).join(''))
 case 'company':ci=i;c=companies[i];hi=fi=0;period=0;offline=false;dialog.close();return go(ci===2?'companies':c.farms.length?'map':'companies')
 case 'newCompany':return pop('Nueva empresa',input('name','Nombre')+input('code','Código','','text','pattern="[A-Za-z0-9]{2,10}"')+sel('p','Actividad de referencia',profiles)+hint('Propuesta de alta. Los accesos y catálogos empiezan vacíos.'),'Crear en demo',d=>{
 if(companies.some(x=>x.code===d.code.toUpperCase()||x.name.toLowerCase()===d.name.toLowerCase()))return fail('Ya existe una empresa con ese código o nombre.')
 c={...companies[+d.p],name:d.name,code:d.code.toUpperCase(),logo:null,farms:[],houses:[],users:[],versions:[],catalog:[],feed:[],events:[]};ci=companies.push(c)-1;hi=fi=0;done('Empresa creada')
 })
 case 'close':return dialog.close()
 case 'theme':document.body.classList.toggle('dark');return render()
 case 'tab':sub=i;render();return updateSample()
 case 'house':hi=i;fi=c.houses[i].f;go('map');if(innerWidth<=740)$('.detail').scrollIntoView();return
 case 'create':return pop('Añadir a la estructura',b('Granja','newFarm','full','farm')+(c.farms.length?b('Galpón','newHouse:'+fi,'full','house'):'')+(c.houses.some(x=>!x.lot)?b('Lote en galpón disponible','newLot','full','bird'):hint('Todos los galpones existentes están ocupados o aún no hay galpones.')))
 case 'renameFarm':return rename(1,i)
 case 'rename':return rename(i,hi)
 case 'newFarm':return newSite()
 case 'newHouse':return newSite(i)
 case 'newLot':return pop('Nuevo lote',sel('h','Galpón disponible',c.houses.map((x,j)=>[j,c.farms[x.f]+' / '+x.name]).filter(([j])=>!c.houses[j].lot),hi)+input('code','Código del lote')+input('date','Inicio',day,'date','max="'+day+'"')+hint('Se proponen intervalos sin solapamiento. Las aperturas de aves y alimento requieren documentos separados.'),'Iniciar en demo',d=>{
 if(c.houses.some(x=>x.lot.toLowerCase()===d.code.toLowerCase()||(x.past&&d.code.toUpperCase()===c.code+'-18')))return fail('El código ya se utilizó en esta empresa.')
 hi=+d.h;let x=c.houses[hi];fi=x.f;x.lot=d.code;x.date=d.date;sub=0;done('Inicio de lote '+d.code)
 })
 case 'lot':return pop('Lote '+h.lot,row(c.farms[h.f],h.name)+row('Inicio',date(h.date))+row('Aves y alimento',h.past?'Documentos de ejemplo':'Sin documentos en esta ficha')+hint('El lote identifica un ciclo. Los permisos del galpón se extienden a este lote.')+b('Revisar accesos','lotAccess','full','people'))
 case 'lotAccess':dialog.close();sub=2;return render()
 case 'newUser':return userForm()
 case 'user':return accessCard(i)
 case 'editAccess':return userForm(i)
 case 'extra':return extra(i)
 case 'first':c.users[i][3]='';return done('Primer acceso simulado · '+c.users[i][0])
 case 'removeGrant':{
 const [who,index]=n.split('-').map(Number),u=c.users[who],list=grants(u),[r,s]=list[index]
 return pop('Retirar asignación',hint(u[0]+' · '+roles[r]+' · '+scope(s)+'. La membresía se conserva.'),'Confirmar en demo',()=>{
 list.splice(index,1)
 if(list.length){[u[1],u[2]]=list.shift();u.extra=list}
 else{u.needsFirst=u[3]==='Primer acceso';u[3]='Sin rol'}
 done('Rol retirado · '+u[0]+' · '+roles[r]+' · '+scope(s))
 })
 }
 
 case 'catalog':return pop('Referencia de alimento',sel('kind','Tipo',['Producto','Ubicación'])+sel('h','Galpón',c.houses.map(x=>c.farms[x.f]+' / '+x.name))+input('name','Nombre'),'Añadir en demo',d=>{c.feed.push([+d.kind?'Ubicación':'Producto',d.name,+d.h]);done('Referencia añadida · '+d.name)})
 case 'ref':return ref(i)
 case 'policy':return pop('Escenario de referencia',input('amount',c.profile===profiles[1]?'COP por ave':'COP por viaje','','number','min="1"')+input('date','Desde',day,'date')+input('reason','Fuente o supuesto'),'Guardar escenario',d=>{c.versions.unshift([page,date(d.date)+' · '+d.reason,d.amount+(c.profile===profiles[1]?' COP / ave':' COP / viaje')]);sub=1;done('Escenario de referencia')})
 case 'incident':return incident()
 case 'task':return task(i)
 case 'network':offline=!offline;return render()
 case 'period':period=1-period;return render()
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
 if(e.target.id==='filter'){
 let count=0;document.querySelectorAll('section .row').forEach(r=>{r.hidden=!r.textContent.toLowerCase().includes(e.target.value.toLowerCase());if(!r.hidden)count++});$('#none').hidden=!!count
 }
 if(e.target.name==='scope')previewAccess()
 if(e.target.name==='workLot')c.selected=c.houses[+e.target.value]
 updateSample();compare()
}
document.onsubmit=e=>{
 e.preventDefault();const d=Object.fromEntries([...new FormData(e.target)].map(([k,v])=>[k,esc(v.trim())]))
 if(Object.values(d).some(x=>!x))return fail('Completa todos los campos.')
 if(e.target.id==='sample'){c.versions.unshift(['weights',date(d.date)+' · '+active()[+d.lot].lot+' · '+d.method,types[+d.t]+' · '+d.grams+' g / '+d.count+' huevos · '+num(d.grams/d.count)+' g por huevo']);sub=2;return done('Muestra simulada')}
 apply?.(d)
}
document.onkeydown=e=>{if(e.key==='Escape'&&document.body.classList.contains('open'))action('menu')}
render()

