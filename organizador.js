// Las actividades son combinables. Ninguna regla depende del nombre de la empresa.
const activities = ['Cría y levante','Producción de huevo','Engorde','Reproducción','Incubación','Clasificación y empaque','Fabricación de alimento','Transformación de productos','Comercialización','Transporte','Otros servicios']
const grows=x=>x.areas.some(v=>activities.slice(0,4).includes(v))
const lays=x=>x.areas.includes(activities[1])
const handlesEggs=x=>lays(x)||x.areas.includes(activities[5])
const stages=x=>x.areas.filter(v=>activities.slice(0,4).includes(v))
const portfolio={name:'Mi espacio',color:'#166150',users:[]}
const listOf=x=>x.example?companies.filter(y=>y.example):companies.filter(y=>!y.example)
const wordmark=()=>'<div class="wordmark">'+icon('org',26)+' Mi espacio</div>'
companies.forEach((x,i)=>{
 x.example=true
 x.areas=[[activities[1],activities[5]],[activities[0]],[activities[9]]][i]
 x.details={name:x.name,code:x.code,country:'Colombia',income:['Venta de huevo','Venta de aves','Servicio por viaje'][i],outputs:['Huevo clasificado','Pollas levantadas','Transporte de carga'][i]}
 x.sites=x.farms.map(name=>({name,owner:x.name,country:'Colombia'}))
 x.houses.forEach(h=>{
  h.install={housing:'Piso',feeder:'Plato automático',drinker:'Niple 360°'}
  if(h.lot)h.record={stage:x.areas[0],code:h.lot,start:h.date,arrival:h.date,owner:x.name,line:'Hy-Line Brown',housing:'Piso',feeder:'Plato automático',drinker:'Niple 360°',farm:{...x.sites[h.f]},house:h.name,company:x.name}
 })
})
// Formularios de demostración. Cada valor libre entra escapado una sola vez.
const field=(o,k,t,kind='text',extra='')=>'<label>'+t+'<input name="'+k+'" type="'+kind+'" maxlength="140" value="'+(o[k]??'')+'" '+extra+'></label>'
const numberField=(o,k,t,min=0,max='',step='any')=>field(o,k,t,'number','min="'+min+'" step="'+step+'" '+(max!==''?'max="'+max+'"':''))
const grid=(...items)=>'<div class="fields">'+items.join('')+'</div>'
const block=(heading,items)=>'<div class="block"><h3>'+heading+'</h3>'+items+'</div>'
const defs=(o,pairs)=>'<dl>'+Object.entries(pairs).map(([k,t])=>'<div><dt>'+t+'</dt><dd>'+(o[k]?(k==='start'||k==='arrival'||k==='birth'||k==='effective'?date(o[k]):o[k]):'Sin informar')+'</dd></div>').join('')+'</dl>'
const values=()=>Object.fromEntries([...new FormData($('#edit'))].map(([k,v])=>[k,esc(v.trim())]))
function wide(t,html,label,fn){
 pop(t,html,label,fn)
 dialog.classList.add('wide')
 dialog.querySelector('.modalHead + p').textContent='Propuesta · Datos ficticios · * Campos necesarios para esta demo'
 dialog.querySelector('input,select')?.focus({preventScroll:true})
}
function finish(msg,dest){
 page=dest;sub=0;done(msg);window.scrollTo(0,0)
}
function mySpace(){
 const own=companies.filter(x=>!x.example)
 const cards=arr=>'<div class="cards">'+arr.map(x=>panel((x.logo?'<div class="logo">'+logo(x)+'</div>':'<i>'+icon('city',25)+'</i>')+'<h2>'+x.name+'</h2><p>'+x.areas.join(' · ')+'</p>'+row(x.code,x.example?tag('Ejemplo','grey'):tag('Mi empresa'))+b('Abrir empresa','company:'+companies.indexOf(x),'full','arrow'))).join('')+'</div>'
 return title('Mis empresas','Gestiona una o varias empresas desde tu espacio de trabajo.',role===0?add('Crear empresa','newCompany'):'')+
 (!own.length&&role===0?panel('<div class="welcomeCopy"><small>CONFIGURACIÓN INICIAL</small><h2>¿Cómo funciona tu empresa?</h2><p>Elige las actividades que realizas, los insumos que utilizas y lo que entregas a tus clientes.</p>'+b('Configurar mi primera empresa','newCompany','primary','arrow')+'</div>'+landscape,'welcome'):cards(own))+
 b('Probar viajes de Transagro','tryTrip','full','truck')+b('Probar preventas y entregas de aves','tryFlock','full','bird')+b('Probar producción y ventas','tryMarket','full','price')+b('Probar jornada del galponero','tryWork','full','bird')+'<div class="examples"><h2>Explorar ejemplos</h2><p>Tres modelos de negocio para recorrer la aplicación con datos ficticios.</p></div>'+cards(companies.filter(x=>x.example))
}
function businessForm(edit=false){
 const o=edit?c.details:{country:'Colombia'}
 const picks=activities.map((v,j)=>'<label><input type="checkbox" name="area'+j+'" '+(edit&&c.areas.includes(v)?'checked':'')+'>'+v+'</label>').join('')
 wide(edit?'Editar empresa':'Crear empresa',block('Identificación',grid(field(o,'name','Razón social o nombre legal *','text','required'),field(o,'trade','Nombre comercial'),field(o,'country','País *','text','required'),field(o,'nit','NIT o identificación fiscal'),field(o,'dv','Dígito de verificación'),field(o,'code','Código interno *','text','required'),field(o,'city','Domicilio principal'),field(o,'contact','Correo de contacto','email')))+
 block('Actividades que realiza tu equipo *','<p>Marca solo las propias. Después podrás asignar servicios a otras empresas. Marca Transporte si gestionas viajes, incluso para tu propia operación.</p><div class="picks">'+picks+'</div><p id="modules"></p>')+
 block('Modelo de negocio y operación',grid(field(o,'income','¿Cómo genera ingresos?','text','placeholder="Venta, maquila, servicio…"'),field(o,'clients','Clientes o canales'),field(o,'inputs','Materias primas e insumos'),field(o,'process','Procesos o áreas de trabajo'),field(o,'outputs','Productos terminados o servicios'),field(o,'units','Unidades de entrada y salida')))+hint('Estos datos describen la operación. Las conversiones, recetas y rendimientos requieren reglas propias.'),edit?'Guardar cambios':'Crear empresa',d=>{
 const areas=activities.filter((v,j)=>d['area'+j])
 if(!areas.length)return fail('Selecciona al menos una actividad.')
 if(companies.some(x=>(!edit||x!==c)&&(x.code.toLowerCase()===d.code.toLowerCase()||(d.nit&&x.details.nit===d.nit&&x.details.country===d.country))))return fail('Revisa el código o identificación. Ya se utiliza en este espacio.')
 if(edit&&(c.presales?.length||c.cycles?.length)&&!areas.includes(activities[0]))return fail('Hay preventas de levante por vincular.')
 if(edit&&c.processes?.some(x=>!areas.includes(x.activity)))return fail('Hay procesos que dependen de esa actividad. Reasígnalos antes de quitarla.')
 if(edit&&((c.farms.length&&!grows({areas}))||active().some(h=>!areas.includes(h.record.stage))))return fail('Conserva las actividades de las instalaciones y lotes existentes.')
 if(edit&&!validStructure(c,areas))return
 if(!edit){
 c={color:'#166150',users:[['Perfil demo',0,'*']],farms:[],sites:[],houses:[],catalog:[],feed:[],events:[],versions:[]}
 ci=companies.push(c)-1;fi=hi=0;offline=false;period=0
 }
 syncStructure(c,areas)
 Object.assign(c,{name:d.name,code:d.code,details:d,areas,profile:areas.join(' · ')})
 finish(edit?'Datos de empresa actualizados':'Empresa creada','org')
 })
 const explain=()=>{let x={areas:activities.filter((v,j)=>$('[name=area'+j+']').checked)}
 $('#modules').textContent='Vista disponible · Empresas y personas'+(grows(x)?' · Granjas, galpones, lotes y alimento':'')+(handlesEggs(x)?' · Pesos y tipologías':'')+(internal(x,9)?' · Viajes y rutas':'')+'. Las demás actividades se documentan en la ficha.'}
 $('.picks').onchange=explain;explain()
 if(!edit)companySteps(explain)
}
function model(){
 const o=c.details
 return title(c.name,c.areas.join(' · '),role===0?b('Editar empresa','editCompany','','edit'):'')+
 (grows(c)?setupStrip():'')+
 panel('<h2>Identificación</h2>'+defs(o,{name:'Razón social',trade:'Nombre comercial',code:'Código interno',country:'País',nit:'NIT o identificación fiscal',dv:'Dígito de verificación',city:'Domicilio',contact:'Correo'}))+
 panel('<h2>Modelo de negocio</h2>'+defs(o,{income:'Origen de ingresos',clients:'Clientes y canales'})+'<div class="flow">'+['Materias primas e insumos','Procesos','Productos o servicios'].map((t,j)=>info(t,o[['inputs','process','outputs'][j]]||'Sin informar')).join(icon('arrow'))+'</div>'+defs(o,{units:'Unidades declaradas'}))+
 panel(row('<h2>Procesos por actividad</h2>',role===0?add('Añadir proceso','process'):'')+((c.processes||[]).map((v,i)=>'<div class="block">'+row(info(v.activity+' · '+v.area,v.name),role===0?b('Editar','process:'+i,'text','edit'):'')+defs(v,{inputs:'Entradas',inUnit:'Unidades de entrada',outputs:'Salidas',outUnit:'Unidades de salida',conversion:'Transformación declarada',recipient:'Destino'})+'</div>').join('')||empty('Define qué recibe cada área, qué hace y qué entrega.')))+
 hint('Las actividades determinan las secciones visibles. La demo desarrolla el manejo de aves con mayor detalle en levante y postura. Las demás líneas se describen sin simular su operación industrial.')
}
function processForm(i){
 const o=c.processes?.[i]||{}
 wide('Proceso operativo',grid(sel('activity','Actividad *',c.areas.map(t=>[t,t]),o.activity),field(o,'area','Área responsable *','text','required'),field(o,'name','Nombre del proceso *','text','required'),field(o,'recipient','Destino o siguiente área'))+
 block('Entradas y salidas',grid(field(o,'inputs','Materias primas, insumos o servicios *','text','required'),field(o,'inUnit','Unidades de entrada'),field(o,'outputs','Productos, subproductos o servicios *','text','required'),field(o,'outUnit','Unidades de salida'))+field(o,'conversion','Descripción de la transformación'))+
 hint('La ficha describe el proceso. Los rendimientos y movimientos de inventario se calculan aparte.'),'Guardar proceso',d=>{
 c.processes??=[]
 if(Number.isInteger(i))c.processes[i]=d
 else c.processes.push(d)
 done('Proceso · '+d.name)
 })
}
function setupStrip(){
 return '<div class="steps">'+[['Empresa','go:model',true],['Granja',c.farms.length?'go:map':'newFarm',c.farms.length],['Galpón','newHouse:'+fi,c.houses.length],['Apertura de lote','newLot',active().length]].map(([t,a,ok],i)=>b('<i>'+(ok?icon('check',16):i+1)+'</i>'+t,a,ok?'complete':'')).join('')+'</div>'
}
const farmFields={owner:'Propietario del predio',country:'País',dept:'Departamento',town:'Municipio',place:'Vereda o dirección',lat:'Latitud',lng:'Longitud',alt:'Altitud (m s. n. m.)',climate:'Clima',source:'Fuente de la referencia'}
const equipment={housing:'Tipo de alojamiento',feeder:'Tipo de comedero',drinker:'Tipo de bebedero',lighting:'Tipo de iluminación'}
function kit(o){return grid(...Object.entries(equipment).map(([k,t])=>field(o,k,t)))}
function farmForm(j){
 const prev=c.sites[j],o=prev||{country:c.details.country}
 wide(prev?'Ficha de granja':'Nueva granja',block('Predio',grid(field(o,'name','Nombre de la granja *','text','required'),field(o,'owner','Propietario del predio *','text','required'))+b('Usar la empresa operadora','useOwner','text','city'))+
 block('Ubicación',grid(field(o,'country','País *','text','required'),field(o,'dept','Departamento *','text','required'),field(o,'town','Municipio *','text','required'),field(o,'place','Vereda o dirección'),numberField(o,'lat','Latitud',-90,90),numberField(o,'lng','Longitud',-180,180)))+
 block('Referencia ambiental','<p id="geo"></p>'+grid(field(o,'alt','Altitud o intervalo (m s. n. m.)'),field(o,'climate','Clima de referencia'),field(o,'source','Fuente o método'))+hint('El municipio orienta la búsqueda. Confirma la altitud del predio con coordenadas o medición. La temperatura del ciclo se registra con el lote.')),prev?'Actualizar granja':'Crear granja',d=>{
 if(c.farms.some((v,i)=>i!==j&&v.toLowerCase()===d.name.toLowerCase()))return fail('Ya existe una granja con ese nombre.')
 if(Boolean(d.lat)!==Boolean(d.lng))return fail('Completa ambas coordenadas o déjalas vacías.')
 fi=prev?j:c.farms.length;c.farms[fi]=d.name;c.sites[fi]=d;hi=c.houses.findIndex(h=>h.f===fi)
 finish((prev?'Granja actualizada · ':'Granja creada · ')+d.name,'map')
 })
 const form=$('#edit'),norm=v=>v.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
 const geo=()=>{
 const valid=['country','dept','town'].map(k=>norm(form.elements[k].value)).join('/')==='colombia/cundinamarca/fomeque'
 $('#geo').innerHTML=valid?'Ficha aportada · Fómeque · Frío · Más de 1.901 m. Dato del ejemplo, pendiente de verificar en el predio.'+b('Usar referencia de la ficha','geo','text','pin'):'Sin referencia local. Puedes ingresar los datos manualmente. Prueba Fómeque, Cundinamarca, para ver la sugerencia de la ficha.'
 }
 for(let k of ['country','dept','town','place','lat','lng'])form.elements[k].oninput=()=>{for(const t of ['alt','climate','source'])form.elements[t].value='';geo()}
 geo()
}
function houseForm(j,edit=false){
 if(!c.farms.length)return farmForm()
 const h=edit?c.houses[j]:null,o=h?.install||{},f=h?h.f:j
 wide(h?'Ficha del galpón':'Nuevo galpón',block('Instalación',grid(h?info('Granja',c.farms[f]):sel('f','Granja *',c.farms,f),field(h||{},'name','Nombre o código *','text','required'),numberField(o,'area','Superficie útil (m²)'),numberField(o,'capacity','Capacidad de referencia (aves)',0,'',1)))+
 block('Equipamiento habitual',kit(o))+hint('El lote tomará una copia de estos valores al abrirse. Podrás indicar variaciones propias del ciclo.'),h?'Actualizar galpón':'Crear galpón',d=>{
 const farm=h?f:+d.f
 if(c.houses.some(x=>x!==h&&x.f===farm&&x.name.toLowerCase()===d.name.toLowerCase()))return fail('Ese galpón ya existe en esta granja.')
 fi=farm;hi=h?j:c.houses.push({f:fi,lot:''})-1;Object.assign(c.houses[hi],{name:d.name,install:d})
 finish('Ficha de galpón · '+d.name,'map')
 })
}

const openingLabels=o=>({stage:'Etapa',owner:'Propietario de las aves',code:'Código de lote',line:'Línea genética',birth:'Nacimiento',arrival:'Fecha de llegada',start:o.stage===activities[1]?'Inicio de producción':'Inicio del ciclo',birds:'Aves recibidas al llegar',advisor:o.stage===activities[0]?'Asesor técnico':'Médico veterinario',origin:'Procedencia declarada',...(o.linked?{linked:'Lote de levante vinculado'}:{}),physical:'Aves según documento',document:'Referencia del proveedor',time:'Hora del registro (Colombia)'})
const cycleLabels=o=>({...equipment,food:'Presentación del alimento',light:'Programa de luz',intensity:'Intensidad lumínica',period:'Fotoperiodo (h)',temp:'Temperatura promedio (°C)',cage:'Densidad final en jaulón',floor:'Densidad final en piso',...(o.stage===activities[0]?{transfer:'Edad real de traslado (semanas)',trim:'Edad de despique (semanas)',weight:'Peso inicial (g/ave)',uniform:'Uniformidad primer día (%)'}:{}),...(o.stage===activities[1]?{stimulus:'Edad de fotoestímulo (semanas)'}:{})})
function cycle(o){
 return block('Instalación utilizada en este ciclo',kit(o))+
 block('Manejo y ambiente',grid(field(o,'food','Presentación del alimento'),field(o,'light','Programa de luz'),field(o,'intensity','Intensidad y unidad o descripción'),numberField(o,'period','Fotoperiodo (horas)',0,24),numberField(o,'temp','Temperatura promedio (°C)',-100),...(o.stage===activities[0]?[numberField(o,'weight','Peso promedio inicial (g/ave)'),numberField(o,'uniform','Uniformidad primer día (%)',0,100),numberField(o,'transfer','Edad real de traslado (semanas)'),numberField(o,'trim','Edad de despique (semanas)')]:[]),...(o.stage===activities[1]?[numberField(o,'stimulus','Edad de fotoestímulo (semanas)')]:[])))+
 block('Resultados al final del ciclo',grid(field(o,'cage','Densidad final en jaulón y unidad'),field(o,'floor','Densidad final en piso y unidad'))+'<p>Completa estos valores cuando se conozcan. Usa «No aplica» cuando corresponda.</p>')
}
function lotSummary(o){
 return block('Identidad y apertura',defs(o,openingLabels(o))+hint('Salida prevista · '+planText(o)))+
 block('Lugar al abrir el lote',defs({company:o.company,farm:o.farm.name,house:o.house,...o.farm},{company:'Empresa operadora',farm:'Granja',house:'Galpón',...farmFields}))+
 block('Ficha del ciclo',defs(o,cycleLabels(o)))
}
let draft,step
function openLot(){
 const free=c.houses.findIndex(canReceive)
 if(free<0)return pop('Apertura de lote',hint(!c.farms.length?'Crea primero la granja y el galpón.':'Los galpones ocupados o pendientes de preparación no admiten otro lote.')+(c.farms.length?b('Crear galpón','newHouse:'+fi,'full','house'):b('Crear granja','newFarm','full','farm')))
 const idx=c.houses[hi]&&canReceive(c.houses[hi])?hi:free
 draft={idx,stage:stages(c)[0],start:day,arrival:day};step=0;wizard()
}
function wizard(){
 const o=draft,h=c.houses[o.idx],lev=o.stage===activities[0],prod=o.stage===activities[1]
 const steps=['Lugar y etapa','Datos del lote','Manejo','Revisión']
 const start=grid(sel('idx','Granja y galpón disponibles *',c.houses.flatMap((x,i)=>!canReceive(x)?[]:[[i,c.farms[x.f]+' / '+x.name]]),o.idx),sel('stage','Etapa del lote *',stages(c).map(t=>[t,t]),o.stage))+'<div id="origin"></div>'+hint('Solo se muestran galpones libres y las actividades elegidas en la empresa. Puedes iniciar producción sin tener un levante propio.')
 const sources=c.houses.filter(x=>x.record?.stage===activities[0])
 const originChoice=prod&&sources.length?sel('linked','Levante en esta empresa (opcional)',[['','Otro origen o sin vincular'],...sources.map(x=>[x.lot,x.lot+' · '+x.record.farm.name])],o.linked):''
 const entry=block(o.stage,originChoice+grid(field(o,'code','Código de lote *','text','required'),field(o,'owner','Propietario de las aves *','text','required'),field(o,'line','Línea genética'),field(o,'birth','Fecha de nacimiento','date','max="'+day+'"'),field(o,'arrival','Fecha de llegada al galpón *','date','required max="'+day+'"'),arrivalClock(h,o),field(o,'start',(prod?'Inicio de producción':'Inicio de ciclo')+' *','date','required max="'+day+'"'),field(o,'birds',lev?'Pollitas recibidas al llegar *':'Aves encasetadas al llegar *','number','min="1" step="1" required'),field(o,'advisor',lev?'Asesor técnico':'Médico veterinario'),field(o,'origin',prod?'Granja y lote de levante de origen':'Procedencia de las aves'))+b('Usar la empresa como propietaria','useOwner','text','city'))+
 block('Salida prevista',planFields(o))+
 block('Apertura documental de aves','<p>Opcional en esta propuesta. Se revisa aparte del número de aves encasetadas.</p>'+grid(numberField(o,'physical','Aves según documento del proveedor',0,'',1),field(o,'document','Referencia del documento'),field(o,'time','Hora en Colombia','time')))
 const content=[start,entry,hint('Los equipos provienen del galpón. Los ajustes solo afectan a este lote. Puedes completar después los campos que falten.')+cycle(o),(o.farm?lotSummary(o):'')+hint('La apertura simulada ocupa el galpón. Las aprobaciones documentales y los saldos de aves y alimento quedan fuera de esta acción.')]
 wide('Apertura de lote','<div class="progress">'+steps.map((s,i)=>'<div class="'+(i===step?'current':'')+'">'+(i+1)+' · '+s+'</div>').join('')+'</div>'+content[step]+(step?b('Volver','prev','text'):''),step===3?'Abrir lote en demo':'Continuar',d=>{
 if(step===0){
 const house=c.houses[+d.idx]
 if(!canReceive(house))return fail('El galpón aún no está listo para recibir otro lote.')
 if(o.stage!==d.stage)for(const k of ['birds','advisor','transfer','trim','weight','uniform','stimulus','linked'])delete o[k]
 if(o.idx!=d.idx||!o.farm)for(const k of Object.keys(equipment))o[k]=house.install[k]||''
 Object.assign(o,d,{idx:+d.idx,company:c.name,house:house.name,farm:{...c.sites[house.f]}})
 }
 if(step===1){
 const blocked=arrivalBlock(h,d);if(blocked)return fail(blocked)
 if(c.cycles?.some(v=>v.code.toLowerCase()===d.code.toLowerCase()))return fail('Lote planificado. Registra su llegada en Ventas de aves → Cupos y pedidos.')
 if(c.houses.some(x=>x.lot.toLowerCase()===d.code.toLowerCase()||x.turns?.some(t=>t.lot.toLowerCase()===d.code.toLowerCase())||(x.past&&d.code.toUpperCase()===c.code+'-18')))return fail('Este código de lote ya está registrado en la empresa.')
 if(d.linked&&sources.find(x=>x.lot===d.linked).date>d.start)return fail('Revisa la fecha. La producción comienza antes del levante elegido.')
 if(d.birth&&d.arrival<d.birth)return fail('La llegada no puede ser anterior al nacimiento.')
 if(d.planWeek&&d.basis==='birth'&&!d.birth)return fail('Indica la fecha de nacimiento o cuenta desde la llegada.')
 if(d.planWeek&&d.basis==='birth'&&offsetDate(d.birth,d.planWeek*7-1)<d.arrival)return fail('La salida prevista es anterior a la llegada.')
 if(d.birth&&d.birth>d.start)return fail('El nacimiento debe ser anterior o igual al inicio.')
 if([d.physical,d.document,d.time].filter(Boolean).length%3)return fail('Completa cantidad documental, referencia y hora o deja los tres campos vacíos.')
 }
 if(step===1||step===2)Object.assign(o,d)
 if(step<3){step++;return wizard()}
 const issue=arrivalBlock(h,o);if(issue)return fail(issue)
 hi=o.idx;fi=h.f;Object.assign(h,{lot:o.code,date:o.start,record:o})
 finish('Lote '+h.lot+' abierto en '+h.name,'lots')
 })
 if(step===1&&originChoice){
 const picker=$('[name=linked]')
 picker.closest('label').insertAdjacentHTML('afterend','<div id="linkedSource"></div>')
 picker.onchange=()=>{
 const linked=sources.find(x=>x.lot===picker.value)?.record
 $('#linkedSource').innerHTML=linked?hint('Referencia de levante · '+(linked.line||'Línea sin informar')+' · '+(linked.birth?date(linked.birth):'Nacimiento sin informar')+'. Registra las aves que ingresan a producción por separado.'):''
 }
 picker.onchange()
 }
 if(step===0){
 const show=()=>{let x=c.houses[+$('[name=idx]').value];$('#origin').innerHTML=defs(c.sites[x.f],{owner:'Propietario del predio',town:'Municipio',climate:'Clima',alt:'Altitud (m s. n. m.)'})}
 $('[name=idx]').onchange=show;show()
 }
}
function lotView(j){
 const h=c.houses[j],o=h.record
 wide('Lote '+h.lot,row(o.stage,tag(o.document?'Documento por revisar':'Sin apertura documental','gold'))+
 b('Aves y movimientos','birds:'+j,'primary full','bird')+(turnAccess(h)?turnPanel(h):'')+b('Actualizar manejo','follow:'+j,'full','edit')+lotSummary(o)+block('Historial de manejo',(o.history||[]).map(v=>'<details><summary>'+date(v.effective)+' · '+v.reason+'</summary>'+defs(v,cycleLabels(v))+'</details>').join('')||'<p>Sin revisiones de manejo.</p>'))
}
function follow(j){
 const h=c.houses[j],o=h.record
 wide('Actualizar ciclo · '+o.code,grid(field({effective:day},'effective','Fecha del cambio *','date','required min="'+(o.effective||o.start)+'" max="'+day+'"'),field({},'reason','Motivo *','text','required'))+cycle(o),'Guardar revisión en demo',d=>{
 const prev={...o};delete prev.history
 h.record={...o,...d,history:[{...prev,effective:d.effective,reason:'Antes del cambio · '+d.reason},...(o.history||[])]}
 done('Manejo de '+h.lot+' actualizado')
 })
}
function lotsView(){
 const open=c.houses.map((h,j)=>h.lot?row(info(c.farms[h.f]+' / '+h.name,h.lot),'<div class="tools">'+tag(h.record.stage,'grey')+b('Aves y movimientos','birds:'+j,'text','bird')+b('Ver ficha','record:'+j,'text','right')+'</div>'):'').join('')
 const free=c.houses.map((h,j)=>canReceive(h)?row(info(c.farms[h.f],h.name),b('Abrir lote','openHere:'+j,'text','plus')):'').join('')
 return title('Lotes y aperturas','Cada ciclo conserva su propia ficha y el lugar donde comenzó.',add('Abrir lote','newLot'))+setupStrip()+turnWork()+panel('<h2>Galpones disponibles</h2>'+(free||empty('No hay galpones disponibles.')))+panel('<h2>Lotes activos</h2>'+(open||empty('Todavía no hay lotes.')))+hint('El levante y la producción se registran por separado. Identificar un origen no transfiere aves ni genera movimientos entre empresas.')
}
function organize(a,n){
 if(birdActions(a,n)!==false)return
 const i=+n
 switch(a){
 case 'process':return processForm(i)
 case 'tryWork':ci=0;c=companies[0];role=2;offline=false;go('ops');return
 case 'newCompany':return businessForm()
 case 'editCompany':return businessForm(true)
 case 'newFarm':return farmForm()
 case 'renameFarm':return farmForm(i)
 case 'newHouse':return houseForm(i)
 case 'rename':return houseForm(hi,true)
 case 'newLot':return openLot()
 case 'openHere':hi=i;return openLot()
 case 'prev':if(step===1||step===2)Object.assign(draft,values());step--;return wizard()
 case 'lot':return lotView(hi)
 case 'record':return lotView(i)
 case 'follow':return follow(i)
 case 'useOwner':$('#edit').elements.owner.value=new DOMParser().parseFromString(c.name,'text/html').body.textContent;return
 case 'geo':{let f=$('#edit').elements;f.alt.value='> 1.901';f.climate.value='Frío';f.source.value='Ficha de ejemplo · Por verificar';return}
 default:return false
 }
}
companies[0].users.push(['Laura Pérez',4,'*'])
const exampleHouse=companies[1].houses[0]
exampleHouse.date='2026-11-24'
Object.assign(exampleHouse.record,{arrival:exampleHouse.date,start:exampleHouse.date,birth:exampleHouse.date,birds:'10000',planWeek:'16',basis:'arrival',demoSale:true})
addFlockExample()
seedTrips()
initializeDemo()
render()
function openExample(){
 if(location.hash==='#crear'){
  dialog.close();reader=null;document.body.classList.remove('guideMode','open');$('#veil').hidden=true
  role=0;ci=0;c=companies[0];c.person=null;offline=false;hi=fi=0
  go('companies')
  return businessForm()
 }
 if(['#organizacion','#empresas','#A','#B','#C'].includes(location.hash)){
  dialog.close();reader=null;document.body.classList.remove('guideMode');role=0;ci=0;c=companies[0];c.person=null;offline=false;hi=fi=0
  if(location.hash.length===2)design=location.hash[1]
  return go(location.hash==='#organizacion'?'org':location.hash==='#empresas'?'companies':'home')
 }
 if(!['#levante','#jornada','#tamago','#paulina','#guias','#cupos','#alistamiento','#transagro'].includes(location.hash))return
 dialog.close();dialog.innerHTML='';apply=null;reader=null;document.body.classList.remove('guideMode','open');$('#veil').hidden=true
 offline=false;role=0;hi=fi=sub=0
 if(location.hash==='#transagro')startTrips()
 if(location.hash==='#levante'){ci=1;c=companies[ci];go('lots');if(c.houses[0].lot)birdView(0)}
 if(location.hash==='#jornada')organize('tryWork')
 if(location.hash==='#tamago')startMarket()
 if(location.hash==='#paulina')startFlock()
 if(location.hash==='#guias'){ci=0;c=companies[0];c.person=null;go('guides')}
 if(['#cupos','#alistamiento'].includes(location.hash)){startFlock();c.chosenCycle=c.cycles[location.hash==='#cupos'?0:3];sub=1;render()}
}
window.addEventListener('hashchange',openExample)
openExample()
