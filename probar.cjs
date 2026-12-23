// Ejecutar con la demo servida en 8774 y Playwright del proyecto.
const {chromium}=require('playwright')
async function test(){
 const browser=await chromium.launch({channel:'chrome',headless:true})
 try{
 const p=await browser.newPage({viewport:{width:1360,height:910}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.setDefaultTimeout(4500)
 const visit=async()=>{await p.goto('http://127.0.0.1:8774/');await p.waitForSelector('.dashboard')}
 const click=a=>p.locator('[data-a="'+a+'"]:visible').first().click()
 const read=async()=>console.log(await p.title())
{
await visit()
const assert=require('node:assert/strict')
const submit=()=>p.click('#edit button.primary'),fill=(k,v)=>p.fill('[name='+k+']',v), select=(k,v)=>p.selectOption('[name='+k+']',v), data=()=>p.evaluate(()=>[c.areas,can(),dialog.open,document.querySelector('.error')?.innerText])
await click('go:org');await click('structure:9');await p.check('[name=own]');await p.uncheck('[name=partner]');await submit();console.log(await data());assert.equal(await p.locator('nav [data-a="go:trips"]').count(),1)
await click('structure:9');await p.check('[name=supplier]');await fill('vendor','Prueba');await submit();console.log(await p.locator('[data-a="structure:9"]').first().innerText())
await click('structure:9');await p.uncheck('[name=own]');await submit();assert.equal(await p.locator('nav [data-a="go:trips"]').count(),0)
await click('structure:9');await p.check('[name=own]');await p.uncheck('[name=supplier]');await submit()
await click('go:users');await click('newUser');await fill('name','Juan');await fill('email','juan@example.com');await select('role','5');await submit();await p.locator('.row').filter({hasText:'Juan'}).locator('button').first().click();await p.locator('[data-a^="first:"]').click()
await click('go:trips');await click('tripNew');await fill('plate','XYZ');await select('legs','egg');await fill('eggOrigin','Bodega');await fill('place','Prueba');await fill('units','500');assert.equal(await p.locator('#edit [name=eggRate]').count(),0);await submit();await submit();await read()
assert.equal(await p.evaluate(()=>c.trips[0].internal),true);await click('tab:1');assert.doesNotMatch(await p.innerText('article'),/Valor mensual por bulto|Tarifas y cobros/i);await read()
await click('go:org');await click('structure:9');await p.uncheck('[name=own]');await submit();assert.match(await p.innerText('.error'),/Hay viajes/);await click('close')
await click('switch');await click('company:2');await read();console.log('Transagro',await data());await click('go:trips');await click('tab:1');await read()
await click('tripNew');await click('internalRoute');assert.equal(await p.locator('[name=eggRate]').count(),0);await click('close');await click('tripNew');await click('clientRoute');assert.equal(await p.locator('[name=eggRate]').count(),1);await click('close');await click('go:org');await click('go:companies');await click('newCompany')
const pick=id=>p.check('[name=startModel][value='+id+']')
const choices=()=>p.locator('.picks input:checked').evaluateAll(nodes=>nodes.map(el=>el.name))
const back=()=>p.click('.creationActions button:first-child')
await submit()
assert.match(await p.innerText('#edit .error'),/modelo/)
await pick('huevo');await submit()
assert.deepEqual(await choices(),['area1','area5'])
await p.uncheck('[name=area5]');await p.check('[name=area9]');await submit()
await fill('name','Finca Nueva');await fill('code','ZZZ')
await p.locator('#edit details').last().locator('summary').click()
await fill('income','Venta')
await back();await back();await pick('levante');await submit()
assert.deepEqual(await choices(),['area0','area9'])
await p.click('.restoreModel')
assert.deepEqual(await choices(),['area0'])
await back();await pick('transporte');await submit()
assert.deepEqual(await choices(),['area9'])
await back();await pick('libre');await submit()
assert.deepEqual(await choices(),[])
await submit();assert.match(await p.innerText('.error'),/actividad propia/)
await p.check('[name=area1]');await p.check('[name=area9]');await submit()
assert.equal(await p.inputValue('[name=name]'),'Finca Nueva')
assert.equal(await p.inputValue('[name=income]'),'Venta')
await submit()
assert.equal(await p.evaluate(()=>c.name),'Finca Nueva')
assert.deepEqual(await p.evaluate(()=>c.areas),['Producción de huevo','Transporte'])
assert.equal(await p.evaluate(()=>!!ownService(c)||!!relation(c,9).bagCost),false)
assert.equal(await p.locator('nav [data-a="go:trips"]').count(),1)
assert.equal(await p.locator('nav [data-a="go:map"]').count(),1)
await click('go:org');await click('structure:9');await p.check('[name=bagCost]');await submit();assert.equal(await p.evaluate(()=>relation(c,9).bagCost),true);console.log("OK")
}
{
await visit()
const assert=require("node:assert/strict");const submit=()=>p.click('#edit button.primary')
await click('inspect:egg');await p.click('dialog [data-a="focusMetric:0-egg"]');console.log(await p.innerText('dialog'));await click('close')
await p.selectOption('#siteFilter','0');assert.equal(await p.innerText('.total'),'10.400');await p.selectOption('#siteFilter','')
for(const d of ['A','B','C']){
 await click('design:'+d)
 for(const width of [320,375,390,768,820,1024,1440]){
  await p.setViewportSize({width,height:855})
  const check=async()=>{if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth))throw Error('Desbordamiento '+d+width+await p.evaluate(()=>page))}
  await check();await p.selectOption('#role','2');await check();await p.selectOption('#role','0');await click('go:org');await check();await click('structure:9');if(await p.evaluate(()=>dialog.scrollWidth>dialog.clientWidth))throw Error('Diálogo '+d+width);await p.keyboard.press('Escape');await p.selectOption('#role','2');await p.selectOption('#role','0')
 }
}
await p.selectOption('#role','2');await click('startWork:egg');await p.selectOption('[name=turn]','2');await p.fill('[name=amount]','100');await submit();await submit();await p.selectOption('#role','0');console.log(await p.innerText('.total'));assert.match(await p.innerText('.total'),/24.950/)
await click('switch');await click('company:1');await read()
await click('go:org');await click('addArea');await click('structure:6');await p.check('[name=supplier]');await p.fill('[name=vendor]','Alimento externo');await submit();await read()

}
for(const width of [320,390,768,1280]){
 await p.setViewportSize({width,height:844})
 await p.goto('http://127.0.0.1:8774/#crear')
 await p.waitForSelector('.modelChoices')
 if(width===390)await p.evaluate(()=>document.body.classList.add('dark'))
 await p.check('[value="huevo"]')
 for(let step=0;step<3;step++){
  if(await p.evaluate(()=>dialog.scrollWidth>dialog.clientWidth))throw Error('Alta de empresa '+width+' paso '+step)
  if(step<2)await p.click('#edit .primary')
 }
 await p.keyboard.press('Escape')
 await visit()
}
 if(errors.length)throw Error(errors.join('\n'))
 console.log('Pruebas de organización, viajes y captura completadas')
 }finally{await browser.close()}
}
test().catch(error=>{console.error(error);process.exitCode=1})
