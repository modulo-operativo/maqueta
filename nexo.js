// Capa exclusiva de la maqueta. Los índices de actividad pertenecen a organizador.js.
let design='C'
Object.assign(paths,{
 book:'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15',
 bars:'M4 20v-6m7 6V4m7 16V9',rise:'M4 17 18 3M5 3h13v13',
 cal:'M4 5h16v16H4zM4 10h16M8 3v4m8-4v4',
 stack:'m12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5',
 circle:'M21 12a9 9 0 1 1-9-9M12 3v9h9a9 9 0 0 0-9-9',
 swap:'M4 8h16l-4-4M20 16H4l4 4',alert:'M12 8v5m0 3v.2M12 2a10 10 0 1 1-10 10A10 10 0 0 1 12 2'
})
const mark=`<div class="brandMark"><svg width="35" height="35" viewBox="0 0 36 36" aria-hidden="true"><rect width="36" height="36" rx="11" fill="#103f36"/><path d="M7 25V11a3 3 0 0 1 5-2l12 12V9h5v15a3 3 0 0 1-5 2L12 14v11Z" fill="#d2f589"/><path fill="#fff" d="M7 27h5v-9l-5 5z"/></svg>Nexo</div>`
function renderFrame(){
 const pages=can(),driver=role===5,manager=role<2
 document.body.dataset.design=design
 document.body.dataset.page=page
 const label={dash:'Indicadores',review:'Revisión',ops:role===0?'Jornada':'Mi jornada',trips:driver?'Mi recorrido':'Viajes y rutas'}
 const link=id=>pages.includes(id)?b(label[id]||nav[id][0],'go:'+id,page===id?'active':'',id==='dash'?'bars':nav[id][1]):''
 function group(t,ids){
  const html=ids.map(link).join('')
  return html?'<small>'+t+'</small>'+html:''
 }
 const roadOnly=tripAccess()&&!grows(c)
 const company=`<div class="firmName">${c.name}</div>`
 $('aside').innerHTML=`<div class="identity">${mark}${b(icon('close'),'menu','mobile')}</div>
 ${manager?b((c.logo?logo(c):icon('city'))+company+icon('down',15),'switch','company'):company}
 <nav>${link('home')}${roadOnly&&role===0?'':link('dash')}${group('Operación',['trips',...(!roadOnly&&!driver?['ops']:[]),'market','flock','guides','lots','map'])}
 ${group('Control',[...(!roadOnly?['review']:[]),'book','log'])}${group('Gestión',['org','users'])}
 </nav><div class="navEnd">${link('prefs')}</div>
 <footer>${avatar(actor()?.[0]||'Demo')}<div><b>${actor()?.[0]||'Sin asignación'}</b><small>${roles[role]}</small></div></footer>`
 const sample=`<div class="variants" role="group" aria-label="Propuestas de diseño">${['A','B','C'].map((l,i)=>`<button title="${['Esencial','Analítica','Panorama'][i]}" data-a="design:${l}" aria-pressed="${l===design}">${l}</button>`).join('')}</div>`
 $('header').innerHTML=`${b(icon('menu'),'menu','mobile')}<div class="crumb">${icon('stack',17)} ${c.name} ${icon('right',14)} <b>${nav[page][0]}</b></div>
 <div class="tools"><span class="demoNote">Demo<span> · Datos ficticios</span></span>${sample}${b(icon(document.body.classList.contains('dark')?'sun':'moon'),'theme','round')}<select id="role" aria-label="Cambiar perfil de demostración">${roles.map((t,i)=>'<option value="'+i+'" '+(role===i?'selected':'')+'>'+t+'</option>').join('')}</select></div>`
}
function businesses(){
 const cards=list=>'<div class="cards">'+list.map(x=>panel((x.logo?'<div class="logo">'+logo(x)+'</div>':icon('city',28))+'<h2>'+x.name+'</h2><p>'+x.areas.join(' · ')+'</p>'+b('Abrir empresa','company:'+companies.indexOf(x),'full','arrow'))).join('')+'</div>'
 const mine=companies.filter(x=>!x.example)
 return title('Mis empresas','Cada empresa conserva sus procesos, registros y accesos.',!role?add('Crear empresa','newCompany'):'')+
 (mine.length?cards(mine):'')+'<h2>Empresas de ejemplo</h2>'+cards(companies.filter(x=>x.example))+hint('Datos ficticios en esta pestaña. Recargar restaura los tres ejemplos.')
}
const areaIcons=['bird','egg','bird','bird','egg','box','house','settings','price','truck','stack']
const relation=(x,j)=>x.links?.[j]||{}
const internal=(x,j)=>x.areas?.includes(activities[j])
const profileAreas=x=>activities.map((_,j)=>j).filter(j=>internal(x,j)||relation(x,j).partner||relation(x,j).supplier)
const ownService=x=>internal(x,9)&&relation(x,9).sell
function modes(x,j){
 const r=relation(x,j)
 return [internal(x,j)?(j===9&&r.sell?'Servicio a clientes':'Equipo propio'):'',r.partner?.name,r.supplier].filter(Boolean)
}
function validStructure(x,areas){
 if(!areas.includes(activities[9])&&x.trips?.length){fail('Hay viajes vinculados. Conserva Transporte para consultar su historial.');return false}
 for(const [j,t] of activities.entries()){
  if(!areas.includes(t)&&companies.some(y=>relation(y,j).partner===x)){fail('Otra empresa depende de '+t+'. Revisa sus vínculos antes de quitarla.');return false}
 }
 return true
}
function syncStructure(x,areas){
 x.links??={}
 if(!areas.includes(activities[9])&&x.links[9])Object.assign(x.links[9],{sell:false,bagCost:false})
}
function organization(){
 const areas=profileAreas(c),transport=areas.includes(9)
 const link=(text,id,ic)=>can().includes(id)?b(text,'go:'+id,'text',ic):''
 const rows=areas.map(j=>{
  const r=relation(c,j),list=modes(c,j)
  return `<button class="areaRow" data-a="structure:${j}"><i>${icon(areaIcons[j],21)}</i><div><b>${activities[j]}</b><small>${[internal(c,j)?'Interna':'',r.partner?'Otra empresa':'',r.supplier?'Proveedor externo':''].filter(Boolean).join(' + ')}</small></div><div class="modes">${list.map(t=>'<span>'+t+'</span>').join('')}</div>${icon('right',17)}</button>`
 }).join('')
 const shortcuts=[['model','Ficha y procesos'],['users','Personas y permisos'],['map','Granjas y galpones'],['prices','Precios y tarifas'],['weights','Pesos y tipologías'],['feed','Catálogo de alimento']].filter(([id])=>can().includes(id))
 return title('Organización','Define qué hace '+c.name+' y quién participa.',b('Mis empresas','go:companies','','city'))+
 `<div class="orgGrid"><div>
 <section class="orgHero"><div>${c.logo?logo(c):icon('city',34)}</div><div><small>${c.code} · ${c.details.country}</small><h2>${c.name}</h2><p>${c.details.income||'Modelo por describir'}</p></div>${role?'':b('Editar','editCompany','','edit')}</section>
 <section class="functions">${row('<h2>Actividades y responsables</h2>',role?'':b('Añadir','addArea','text','plus'))}
 ${rows}
 ${!transport&&!role?b('Configurar transporte','structure:9','full','truck'):''}</section>
 ${transport?panel('<h2>Transporte</h2>'+impact(9,internal(c,9),relation(c,9))+(tripAccess()?link('Abrir viajes','trips','truck'):'')+(!role?b('Cambiar modalidad','structure:9','text','settings'):'')):''}</div>
 <div><section class="shortcuts"><h2>Administrar</h2>${shortcuts.map(([id,text])=>b(icon(nav[id][1])+text+icon('right',16),'go:'+id)).join('')}</section>
 ${panel('<h2>Alcance de los datos</h2><p>Los registros y permisos de '+c.name+' se mantienen separados. Vincular un proveedor no abre sus cuentas ni comparte tus costos.</p>'+link('Revisar accesos','users','people'))}
 ${hint('Propuesta de organización · Solo datos ficticios. Los vínculos se simulan en esta pestaña.')}</div></div>`
}
function impact(j,own,r){
 const trip=j===9
 const parts=[]
 if(own)parts.push(trip?(r.sell?'Tu equipo programa rutas y gestiona costos y tarifas a clientes.':'Tu equipo programa rutas y registra gastos. Los traslados internos no generan cobros entre empresas.'):'El equipo gestiona esta actividad dentro de la empresa.')
 if(own&&trip)parts.push(r.bagCost?'Por camión propio, suma combustible y otros gastos del mes y divide entre los bultos transportados.':'Se muestran los gastos de los camiones propios sin repartirlos entre bultos.')
 if(r.partner)parts.push('La empresa vinculada conserva sus registros y costos internos.')
 if(r.supplier)parts.push('Se identifica al proveedor externo sin crear otra empresa ni darle acceso.')
 if(!own&&trip)parts.push('El menú de esta empresa no incluye la gestión de rutas.')
 return '<p>'+parts.join(' ')+'</p>'
}
function configureArea(j,force=false){
 const r=relation(c,j),own=internal(c,j),trip=j===9
 const candidates=companies.filter(x=>x!==c&&!!x.example===!!c.example&&internal(x,j)&&(!trip||ownService(x)))
 if(role!==0)return pop(activities[j],row('Responsables',modes(c,j).join(' · '))+impact(j,own,r))
 const check=(key,label,yes)=>`<label class="choice"><input type="checkbox" name="${key}" ${yes?'checked':''}>${label}</label>`
 wide(activities[j],'<h3>¿Quién se encarga?</h3><p>Combina opciones si el trabajo se reparte. Desmarca todas para quitar esta actividad.</p>'+
 check('own',trip?'Nuestro equipo gestiona los viajes':'Nuestro equipo',own||force)+
 (trip?'<div id="ownFields">'+check('sell','Prestamos transporte a clientes con tarifa',r.sell)+check('bagCost','Calcular costo mensual por bulto en camión propio',r.bagCost)+hint('El vehículo puede ser propio o de un tercero en cada viaje.')+'</div>':'')+
 check('partner','Otra empresa de mi espacio',!!r.partner)+
 '<div id="partnerFields">'+(candidates.length?sel('linked','Empresa que presta el servicio',candidates.map(x=>[companies.indexOf(x),x.name]),companies.indexOf(r.partner)):hint('No hay otra empresa que ofrezca esta actividad. Configúrala primero en Mis empresas.'))+'</div>'+
 check('supplier','Un proveedor externo',!!r.supplier)+'<div id="supplierFields">'+field({vendor:r.supplier},'vendor','Nombre del proveedor','text','required')+'</div><output id="impact"></output>'+
 hint('Propuesta de configuración. No genera cobros, movimientos ni permisos.'),'Aplicar a '+c.name,d=>{
 const next={partner:d.partner?companies[+d.linked]:null,supplier:d.supplier?d.vendor:'',sell:!!(d.own&&d.sell),bagCost:!!(d.own&&d.bagCost)}
 if(d.partner&&!candidates.includes(next.partner))return fail('Selecciona una empresa con esta actividad o usa un proveedor externo.')
 const areas=activities.filter((t,i)=>i===j?d.own:internal(c,i))
 if(!areas.length)return fail('Conserva una actividad propia para este modelo de demostración.')
 if(!validStructure(c,areas))return
 if(trip&&!next.sell&&companies.some(x=>relation(x,j).partner===c))return fail('Hay empresas vinculadas a tu servicio de transporte. Revisa sus vínculos primero.')
 if(!d.own&&(c.processes?.some(x=>x.activity===activities[j])||c.houses.some(h=>h.lot&&h.record.stage===activities[j])||c.farms.length&&!grows({areas})||j===0&&(c.cycles?.length||c.presales?.length)))return fail('Esta actividad tiene procesos, instalaciones o lotes asociados. Conserva la gestión interna.')
 if(!d.own&&!next.partner&&!next.supplier&&!profileAreas(c).includes(j))return fail('Selecciona al menos un responsable.')
 c.areas=areas;c.links??={};c.links[j]=next
 finish('Organización actualizada · '+activities[j],'org')
 })
 const form=$('#edit')
 function preview(){
  const f=form.elements
  for(const name of ['own','partner','supplier']){
   const box=$('#'+name+'Fields')
   if(!box)continue
   box.hidden=!f[name].checked
   box.querySelectorAll('input,select').forEach(el=>el.disabled=box.hidden)
  }
  $('#impact').innerHTML='<b>Así quedaría la empresa</b>'+(!f.own.checked&&!f.partner.checked&&!f.supplier.checked?'<p>La actividad se retiraría de la configuración.</p>':impact(j,f.own.checked,{sell:f.sell?.checked,bagCost:f.bagCost?.checked,partner:f.partner.checked,supplier:f.supplier.checked}))
 }
 form.onchange=preview;preview()
}
function nexoAction(a,n){
 if(a==='design'){design=n;render();return}
 if(a==='addArea'&&!role)return pop('Añadir actividad',activities.map((t,i)=>profileAreas(c).includes(i)?'':b(t,'structure:'+i,'full',areaIcons[i])).join('')||hint('Todas las actividades ya tienen un responsable.'))
 if(a==='structure'&&role<2)return configureArea(+n)
 if(a==='manageDrivers'&&role<2){dialog.close();return go('users')}
 if(a==='internalRoute'&&tripAccess()&&role<2)return newTrip(true)
 if(a==='clientRoute'&&tripAccess()&&role<2&&ownService(c))return newTrip(false)
 if(a==='inspect')return inspectMetric(n)
 if(a==='period'){chartDays=+n;render();return}
 if(a==='source'){dialog.close();c.focus=c.houses[+n];return go('dash')}
 if(a==='focusMetric'){dialog.close();c.focus=c.houses[+n.split('-')[0]];return resultDetail(n.split('-')[1])}
 return false
}

// Cada modelo sugiere actividades propias. No se copian datos ni políticas de una empresa.
const businessModels=[
 {id:'huevo',label:'Producción de huevo',icon:'egg',areas:[1,5],description:'Producción, clasificación y empaque.'},
 {id:'levante',label:'Cría y levante',icon:'bird',areas:[0],description:'Manejo de aves durante el levante.'},
 {id:'transporte',label:'Transporte',icon:'truck',areas:[9],description:'Gestión de viajes y rutas.'},
 {id:'libre',label:'Desde cero',icon:'plus',areas:[],description:'Elige cada actividad de tu empresa.'}
]

function companySteps(explain){
 const form=$('#edit')
 form.classList.add('createCompany')
 const [identity,areas,operations]=form.querySelectorAll(':scope > .block')
 const types=document.createElement('div')
 types.className='startModels'
 types.innerHTML='<h3>¿Qué hace tu empresa?</h3><p>Elige un punto de partida. En el siguiente paso podrás combinar o quitar actividades.</p>'+
  '<div class="modelChoices" role="radiogroup" aria-label="Modelo inicial">'+businessModels.map(m=>
   '<label><input type="radio" name="startModel" value="'+m.id+'"><i>'+icon(m.icon,24)+'</i><b>'+m.label+'</b><span>'+m.description+'</span></label>'
  ).join('')+'</div><p id="adjustNote" hidden>Al cambiar de modelo se conservan los ajustes manuales. Puedes restablecer las sugerencias en el siguiente paso.</p>'
 const progress=document.createElement('div')
 progress.className='creationProgress'
 progress.innerHTML=['Modelo','Actividades','Datos'].map((label,i)=>'<span>'+(i+1)+' · '+label+'</span>').join('')
 form.prepend(progress,types)
 form.insertBefore(areas,identity)
 const sections=[types,areas,identity]
 const extra=document.createElement('details')
 extra.innerHTML='<summary>Información fiscal y de contacto</summary><div class="fields"></div>'
 for(const key of ['nit','dv','city','contact'])extra.querySelector('.fields').append(form.elements[key].parentElement)
 extra.querySelector('[name=contact]').addEventListener('invalid',()=>extra.open=true)
 const business=document.createElement('details')
 business.innerHTML='<summary>Modelo de negocio y operación</summary>'
 business.append(operations.querySelector('.fields'),form.querySelector(':scope > .hint'))
 operations.remove()
 identity.append(extra,business)
 const review=document.createElement('div')
 review.className='selectionReview'
 identity.prepend(review)
 const reset=document.createElement('button')
 reset.type='button';reset.className='text restoreModel'
 areas.querySelector('h3').after(reset)
 areas.querySelector('p').textContent='Selecciona lo que hace tu equipo. Incluye Transporte si organizas viajes propios. Después podrás vincular proveedores en Organización.'
 const boxes=activities.map((_,i)=>form.elements['area'+i])
 // Las excepciones manuales sobreviven al cambiar el punto de partida.
 const edits=new Map()
 let model,at=0
 function refresh(){
  boxes.forEach((box,i)=>box.checked=edits.get(i)??model.areas.includes(i))
  reset.textContent=model.id==='libre'?'Quitar selección':'Restablecer sugerencias'
  reset.disabled=!edits.size
  types.querySelector('#adjustNote').hidden=!edits.size
  explain()
  fail('')
 }
 types.onchange=e=>{
  model=businessModels.find(m=>m.id===e.target.value)
  refresh()
 }
 reset.onclick=()=>{edits.clear();refresh()}
 areas.querySelector('.picks').onchange=e=>{
  const i=boxes.indexOf(e.target)
  if(e.target.checked===model.areas.includes(i))edits.delete(i)
  else edits.set(i,e.target.checked)
  refresh()
 }
 const submit=form.querySelector('button.primary')
 const back=document.createElement('button')
 back.type='button';back.textContent='Atrás'
 const controls=document.createElement('div')
 controls.className='creationActions'
 form.append(controls);controls.append(back,submit)
 function view(){
  dialog.querySelector('.modalHead + p').textContent='Paso '+(at+1)+' de 3 · Datos ficticios'+(at===2?' · * Campo requerido':'')
  sections.forEach((v,i)=>{
   v.hidden=i!==at
   // Solo se validan los datos de identificación al llegar al último paso.
   if(v===identity)v.querySelectorAll('input').forEach(el=>el.disabled=at!==2)
   if(i===at)progress.children[i].setAttribute('aria-current','step')
   else progress.children[i].removeAttribute('aria-current')
  })
  if(at===2){
   const names=activities.filter((_,i)=>boxes[i].checked)
   review.innerHTML='<small>Actividades propias</small><b>'+names.join(' · ')+'</b>'
  }
  back.hidden=at===0
  submit.textContent=at===2?'Crear empresa':'Continuar'
  dialog.scrollTop=0;fail('')
  const focus=at===0?types.querySelector('input:checked')||types.querySelector('input'):sections[at].querySelector('input')
  focus.focus({preventScroll:true})
 }
 back.onclick=()=>{at--;view()}
 form.onsubmit=e=>{
  if(at===2)return
  e.preventDefault();e.stopPropagation()
  if(!model)return fail('Elige un modelo o selecciona Desde cero.')
  if(at===1&&!boxes.some(box=>box.checked))return fail('Selecciona al menos una actividad propia.')
  at++;view()
 }
 view()
}
