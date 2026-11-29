import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
const root='http://127.0.0.1:8765';
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH,args:['--no-sandbox','--disable-dev-shm-usage']});
const context=await browser.newContext({viewport:{width:390,height:844},acceptDownloads:true});
const page=await context.newPage(), problems=[], results=[], external=[];
page.on('pageerror',e=>problems.push(e.message));
page.on('request',r=>{if(!r.url().startsWith(root)&&!r.url().startsWith('data:')&&!r.url().startsWith('blob:'))external.push(r.url())});
async function visit(path){await page.goto(root+path,{waitUntil:'load'});await page.waitForFunction(()=>document.readyState==='complete');}
async function check(name,fn){try{await fn();results.push({name,status:'OK'});console.log('OK',name)}catch(e){results.push({name,status:'ERRO',message:e.message});console.log('ERRO',name,e.message)}}
const txt=async s=>(await page.locator(s).textContent())||'';
async function fill(s,v){await page.locator(s).fill(String(v))}
async function contains(s,re){assert.match(await txt(s),re)}
try{
await check('Home: busca, filtro, tema e ausência de Analytics',async()=>{await visit('/');assert.equal(await page.locator('[data-article]').count(),6);await fill('#article-search','identidades');assert.equal(await page.locator('[data-article]:visible').count(),1);await fill('#article-search','');await page.locator('[data-filter="seo"]').click();assert.equal(await page.locator('[data-article]:visible').count(),2);await page.locator('[data-filter="all"]').click();await page.locator('.id-theme').click();assert.equal(await page.locator('body').getAttribute('data-theme'),'dark');assert.equal(await page.evaluate(()=>window['ga-disable-G-J68Q0TNDN2']),true);assert.equal(await page.locator('script[src*="googletagmanager"]').count(),0);await page.locator('.id-theme').click();await page.getByRole('button',{name:'Recusar Analytics',exact:true}).click()});
await check('ROI: cenário válido e investimento zero',async()=>{await visit('/ferramentas/calculadora-roi/');await fill('#cost',2000);await fill('#return',5000);await contains('#roi-result',/150%/);await fill('#cost',0);await contains('#roi-result',/maior que zero/)});
await check('UTM: gera URL e rejeita protocolo inadequado',async()=>{await visit('/ferramentas/gerador-utm/');await fill('#destination','https://example.org/?keep=1');await fill('#utm-source','linkedin');await fill('#utm-medium','social');await fill('#utm-campaign','teste');await page.locator('#utm-form button').click();await contains('#utm-result',/utm_source=linkedin/);await contains('#utm-result',/keep=1/);await fill('#destination','ftp://example.org');await page.locator('#utm-form button').click();await contains('#utm-result',/URL válida/)});
await check('SERP: atualização da prévia',async()=>{await visit('/ferramentas/simulador-serp/');await fill('#serp-title','Teste editorial');await contains('#preview-title',/Teste editorial/);await contains('#title-count',/15 caracteres/)});
await check('Economia orgânica: cálculo, caso inválido e CSV',async()=>{await visit('/ferramentas/economia-trafego-organico/');await fill('#eco-n',2000);await fill('#eco-paid',2.5);await fill('#eco-cost',1000);await contains('#eco-saving',/4\.000,00/);const download=page.waitForEvent('download');await page.locator('#eco-download').click();assert.match((await download).suggestedFilename(),/\.csv$/);await fill('#eco-n',0);assert.equal(await page.locator('#eco-output').isVisible(),false)});
await check('Economia orgânica 2.0: composição, exportação, custo zero e restauração',async()=>{await visit('/ferramentas/economia-trafego-organico/');await page.locator('[name="eco-mode"][value="detail"]').check();await fill('#eco-hours',20);await fill('#eco-hour-rate',50);await fill('#eco-tools',200);await fill('#eco-content',200);await fill('#eco-other',100);await contains('#eco-detail-total',/1\.500,00/);await contains('#eco-saving',/3\.500,00/);await contains('#eco-break',/600/);assert.equal(await page.locator('#eco-cost').isDisabled(),true);const d=page.waitForEvent('download');await page.locator('#eco-download').click();const download=await d;const csv=await fs.readFile(await download.path(),'utf8');assert.match(csv,/Mão de obra/);assert.match(csv,/Detalhado/);await fill('#eco-hours',0);await fill('#eco-tools',0);await fill('#eco-content',0);await fill('#eco-other',0);await contains('#eco-saving',/5\.000,00/);await fill('#eco-paid',0);await contains('#eco-rate',/não aplicável/);await fill('#eco-tools',-1);assert.equal(await page.locator('#eco-output').isVisible(),false);await page.locator('button[type="reset"]').click();await page.locator('#eco-cost').waitFor({state:'visible'});await contains('#eco-saving',/3\.500,00/);assert.equal(await page.locator('#eco-details').isDisabled(),true)});

await check('Governança: exemplo, ficha e JSON',async()=>{await visit('/ferramentas/gerador-fichas-governanca-ia/');await page.locator('#gov-example').click();await page.locator('#gov-generate').click();assert.equal(await page.locator('#gov-result').isVisible(),true);await contains('#gov-impact-result',/Impacto declarado/);await contains('#gov-message',/Ficha gerada/);const d=page.waitForEvent('download');await page.locator('#gov-json').click();assert.match((await d).suggestedFilename(),/\.json$/)});
await check('Biblioteca: histórico desligado, salvar, ativar, excluir',async()=>{await visit('/blog/como-calcular-roi-do-seo/');const state=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('idigital_reader_v1')||'null'));assert.equal((await state())?.enabled||false,false);await page.getByRole('button',{name:'Salvar artigo'}).click();assert.equal((await state()).favorites.length,1);await page.locator('.id-reader-tools').getByRole('button',{name:'Minha biblioteca'}).click();await page.getByRole('button',{name:'Ativar histórico de leitura'}).click();assert.equal((await state()).enabled,true);assert.equal((await state()).history.length,1);page.once('dialog',d=>d.accept());await page.getByRole('button',{name:'Apagar biblioteca'}).click();assert.equal((await state()).favorites.length,0);assert.equal((await state()).enabled,false);await page.getByRole('button',{name:'Fechar',exact:true}).click()});
await check('Radar SEO: CSV local, resultados e limpeza',async()=>{await visit('/admin/radar/');await page.locator('#csv').setInputFiles({name:'teste.csv',mimeType:'text/csv',buffer:Buffer.from('Query,Clicks,Impressions,CTR,Position\nseo,5,1000,0.5%,8\nmarketing,20,2000,1%,12\n')});await page.locator('#results').waitFor({state:'visible'});await contains('#clicks',/25/);await contains('#impressions',/3\.000/);await contains('#ctr',/0,83%/);assert.equal(await page.locator('#rows tr').count(),2);await page.locator('#clear').click();assert.equal(await page.locator('#results').isVisible(),false)});
await check('CMS abre sem token e sem erros de JavaScript',async()=>{await visit('/admin/');await contains('#connection',/Modo demonstração/);await page.locator('#new1').click();assert.equal(await page.locator('#editor').isVisible(),true)});
await check('Privacidade: nenhuma requisição externa durante os cenários',async()=>{assert.deepEqual(external,[])});
await check('Sem exceções JavaScript',async()=>assert.deepEqual(problems,[]));
await check('Consentimento: recusa, aceite, persistência e revogação (tag simulada)',async()=>{
 const ctx=await browser.newContext({viewport:{width:390,height:844}});try{
 const p=await ctx.newPage();let loads=0;
 await ctx.route('https://www.googletagmanager.com/gtag/js?**',async route=>{loads++;await route.fulfill({status:200,contentType:'application/javascript',body:'/* tag simulada para teste local, sem dados enviados ao Google */'})});
 await p.goto(root+'/');await p.getByRole('button',{name:'Recusar Analytics',exact:true}).waitFor();
 assert.equal(loads,0);assert.equal(await p.locator('script[src*="googletagmanager"]').count(),0);
 await p.getByRole('button',{name:'Recusar Analytics',exact:true}).click();await p.reload();assert.equal(loads,0);
 await p.getByRole('button',{name:'Preferências de privacidade'}).click();
 const requested=p.waitForRequest(r=>r.url().startsWith('https://www.googletagmanager.com/gtag/js'));
 await p.getByRole('button',{name:'Aceitar Analytics',exact:true}).click();await requested;
 assert.equal(await p.evaluate(()=>window['ga-disable-G-J68Q0TNDN2']),false);
 const calls=await p.evaluate(()=>window.dataLayer.map(a=>Array.from(a)));
 assert.ok(calls.some(a=>a[0]==='consent'&&a[1]==='default'&&a[2].analytics_storage==='denied'));
 assert.ok(calls.some(a=>a[0]==='consent'&&a[1]==='update'&&a[2].analytics_storage==='granted'&&a[2].ad_storage==='denied'&&a[2].ad_user_data==='denied'&&a[2].ad_personalization==='denied'));
 assert.ok(calls.some(a=>a[0]==='config'&&a[2].allow_google_signals===false&&a[2].allow_ad_personalization_signals===false));
 await p.reload({waitUntil:'load'});await p.locator('script[src*="googletagmanager"]').waitFor({state:'attached'});
 await p.getByRole('button',{name:'Preferências de privacidade'}).click();await Promise.all([p.waitForNavigation({waitUntil:'load'}),p.getByRole('button',{name:'Recusar Analytics',exact:true}).click()]);
 assert.equal(await p.evaluate(()=>window['ga-disable-G-J68Q0TNDN2']),true);assert.equal(await p.locator('script[src*="googletagmanager"]').count(),0);
 }finally{await ctx.close()}
});

}finally{await browser.close();await fs.mkdir('audit-results',{recursive:true});await fs.writeFile('audit-results/functional.json',JSON.stringify({results,problems,external},null,2));const summary=['## Testes funcionais e privacidade','',...results.map(r=>'- '+r.status+' — '+r.name+(r.message?': '+r.message:''))].join('\n');if(process.env.GITHUB_STEP_SUMMARY)await fs.appendFile(process.env.GITHUB_STEP_SUMMARY,summary+'\n');}
if(results.some(r=>r.status!=='OK'))process.exitCode=1;
