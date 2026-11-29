const $=(s,r=document)=>r.querySelector(s);const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const menu=$('.mobile-toggle');if(menu){const n=$('#main-nav');function closeMenu(){n.classList.remove('open');menu.setAttribute('aria-expanded','false')}menu.addEventListener('click',()=>{const open=n.classList.toggle('open');menu.setAttribute('aria-expanded',String(open))});n.addEventListener('keydown',e=>{if(e.key==='Escape'&&n.classList.contains('open')){closeMenu();menu.focus()}});n.addEventListener('click',e=>{if(e.target.closest('a')&&n.classList.contains('open'))closeMenu()});}
const normalize=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const search=$('#article-search');if(search){const cards=$$('[data-article]');const filters=$$('[data-filter]');let category='all';function filter(){const q=normalize(search.value.trim());let n=0;for(const card of cards){const match=(category==='all'||card.dataset.category===category)&&normalize(card.textContent+' '+(card.dataset.search||'')).includes(q);card.hidden=!match;if(match)n++;}$('#search-status').textContent=n===0?'Nenhum artigo encontrado.':`${n} artigo(s) encontrado(s).`;filters.forEach(b=>{b.classList.toggle('active',b.dataset.filter===category);b.setAttribute('aria-pressed',String(b.dataset.filter===category));});}search.addEventListener('input',filter);filters.forEach(b=>b.addEventListener('click',()=>{category=b.dataset.filter;filter();}));filter();}
const money=n=>n.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});const num=n=>n.toLocaleString('pt-BR',{maximumFractionDigits:2});
const roi=$('#roi-form');if(roi){function update(){const cost=$('#cost').valueAsNumber,ret=$('#return').valueAsNumber,leads=$('#leads').valueAsNumber,clients=$('#clients').valueAsNumber;const out=$('#roi-result');if(!Number.isFinite(cost)||cost<=0||!Number.isFinite(ret)||ret<0){out.textContent='Informe um investimento maior que zero e um retorno válido.';return;}out.replaceChildren();const strong=document.createElement('strong');strong.textContent=`ROI: ${num((ret-cost)/cost*100)}%`;out.append(strong);const p=document.createElement('p');p.textContent=`Retorno líquido: ${money(ret-cost)} · CPL: ${leads>0?money(cost/leads):'—'} · CAC: ${clients>0?money(cost/clients):'—'}`;out.append(p);}roi.addEventListener('input',update);roi.addEventListener('submit',e=>{e.preventDefault();update();});update();}
const utm=$('#utm-form');if(utm){const output=$('#utm-result');utm.addEventListener('submit',e=>{e.preventDefault();try{const url=new URL($('#destination').value.trim());if(!['https:','http:'].includes(url.protocol))throw Error();for(const key of ['source','medium','campaign','content','term']){const val=$('#utm-'+key).value.trim();if(val)url.searchParams.set('utm_'+key,val);}output.textContent=url.href;$('#copy-utm').disabled=false;}catch{output.textContent='Insira uma URL válida, iniciada por https:// ou http://.';$('#copy-utm').disabled=true;}});$('#copy-utm').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(output.textContent);$('#copy-status').textContent='Link copiado.';}catch{const range=document.createRange();range.selectNodeContents(output);const sel=window.getSelection();sel.removeAllRanges();sel.addRange(range);$('#copy-status').textContent='Link selecionado. Use Ctrl+C ou Cmd+C para copiar.';}});}
const serp=$('#serp-form');if(serp){function update(){for(const key of ['title','url','description']){$('#preview-'+key).textContent=$('#serp-'+key).value||'—';}$('#title-count').textContent=$('#serp-title').value.length+' caracteres';$('#description-count').textContent=$('#serp-description').value.length+' caracteres';}serp.addEventListener('input',update);update();}

/* Inteligência Digital v1.3 — medição opcional, sem dados dos formulários. */
(()=>{
  'use strict';
  if(window.IDigitalAnalytics) return;
  // Privacidade: manter desativado até confirmação do controlador, contato e retenção.
  const analyticsReady=false;
  if(!analyticsReady){
    window['ga-disable-G-J68Q0TNDN2']=true;
    window.IDigitalAnalytics={event:()=>{}};
    try{localStorage.removeItem('idigital_analytics_consent_v1')}catch{}
    for(const c of document.cookie.split(';')){const name=c.split('=')[0].trim();if(/^_ga(?:_|$)/.test(name)){document.cookie=name+'=; Max-Age=0; path=/; SameSite=Lax';document.cookie=name+'=; Max-Age=0; path=/; domain='+location.hostname+'; SameSite=Lax'}}
    const footer=document.querySelector('footer');if(footer){const p=document.createElement('p');p.className='id-cookie-status';p.textContent='Medição opcional temporariamente desativada. ';const a=document.createElement('a');a.href='/privacidade/';a.textContent='Saiba mais sobre privacidade.';p.append(a);footer.append(p)}
    return;
  }
  const id='G-J68Q0TNDN2', key='idigital_analytics_consent_v2', ttl=180*86400000;
  const denied={analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'};
  let active=false, initialized=false, choice=null;
  try {const saved=JSON.parse(localStorage.getItem(key)||'null'); if(saved && ['yes','no'].includes(saved.choice) && Date.now()-saved.at<ttl && Date.now()>=saved.at) choice=saved.choice;} catch{}
  window['ga-disable-'+id]=true;
  const allowed=['utm_source','utm_medium','utm_campaign','utm_content','utm_term','utm_id'];
  function cleanUrl(raw, keepUTM=false){try{const u=new URL(raw);if(!['http:','https:'].includes(u.protocol))return '';const out=new URL(u.origin+(u.origin===location.origin?u.pathname:'/'));if(keepUTM)for(const k of allowed){const v=u.searchParams.get(k);if(v&&/^[\p{L}\p{N} _.-]{1,80}$/u.test(v))out.searchParams.set(k,v);}return out.href;}catch{return '';}}
  const context={page_location:cleanUrl(location.href,true),page_referrer:cleanUrl(document.referrer),page_title:document.title};
  function send(name,tool){if(!active)return;const params={...context};if(tool)params.tool_name=tool;window.gtag('event',name,params);}
  window.IDigitalAnalytics={event:send};
  function enable(){if(active)return;active=true;window['ga-disable-'+id]=false;
    if(initialized){window.gtag('consent','update',{...denied,analytics_storage:'granted'});send('page_view');return;}
    initialized=true;window.dataLayer=window.dataLayer||[];window.gtag=window.gtag||function(){window.dataLayer.push(arguments);};
    window.gtag('consent','default',denied);window.gtag('consent','update',{...denied,analytics_storage:'granted'});
    window.gtag('js',new Date());window.gtag('config',id,{...context,send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false});
    send('page_view');const script=document.createElement('script');script.async=true;script.src='https://www.googletagmanager.com/gtag/js?id='+id;document.head.append(script);
  }
  function clearCookies(){for(const c of document.cookie.split(';')){const name=c.split('=')[0].trim();if(/^_ga(?:_|$)/.test(name)){for(const path of ['/']){document.cookie=name+'=; Max-Age=0; path='+path+'; SameSite=Lax';document.cookie=name+'=; Max-Age=0; path='+path+'; domain='+location.hostname+'; SameSite=Lax';}}}}
  function disable(){active=false;window['ga-disable-'+id]=true;if(initialized)window.gtag('consent','update',denied);clearCookies();}
  function choose(v){choice=v;try{localStorage.setItem(key,JSON.stringify({choice:v,at:Date.now()}));}catch{}if(v==='yes')enable();else disable();banner.hidden=true;status.textContent=v==='yes'?'Analytics permitido.':'Analytics desativado.';settings.focus();}
  const footer=document.querySelector('footer')||document.body;
  const settings=document.createElement('button');settings.type='button';settings.className='id-cookie-settings';settings.textContent='Preferências de privacidade';settings.setAttribute('aria-controls','id-analytics-banner');settings.setAttribute('aria-expanded','false');footer.append(settings);
  const status=document.createElement('span');status.className='id-cookie-status';status.setAttribute('role','status');footer.append(status);
  const banner=document.createElement('section');banner.id='id-analytics-banner';banner.className='id-cookie-banner';banner.setAttribute('aria-label','Preferências de privacidade');banner.hidden=true;
  const title=document.createElement('strong');title.textContent='Sua privacidade importa';const p=document.createElement('p');p.textContent='Com sua autorização, usamos Google Analytics para entender acessos e uso das ferramentas. Recusar não limita nenhuma funcionalidade. Os valores digitados nas ferramentas não são enviados pelos nossos eventos.';
  const link=document.createElement('a');link.href='/privacidade/';link.textContent='Política de privacidade';const actions=document.createElement('div');actions.className='id-cookie-actions';
  function makeButton(label,v){const b=document.createElement('button');b.type='button';b.textContent=label;b.addEventListener('click',()=>{choose(v);settings.setAttribute('aria-expanded','false');});return b;}
  const reject=makeButton('Recusar Analytics','no'),accept=makeButton('Aceitar Analytics','yes');actions.append(reject,accept);banner.append(title,p,link,actions);document.body.append(banner);
  settings.addEventListener('click',()=>{banner.hidden=!banner.hidden;settings.setAttribute('aria-expanded',String(!banner.hidden));if(!banner.hidden)reject.focus();});
  if(choice==='yes')enable();else if(choice==='no')disable();else {banner.hidden=false;settings.setAttribute('aria-expanded','true');}
  const byId=x=>document.getElementById(x), number=x=>byId(x)?.valueAsNumber;
  function trackedTool(event,tool){send(event,tool);send('tool_used',tool);}
  function debounceForm(form,check,event,tool){if(!form)return;let timer,last=null;function emit(){if(!active||!check())return;const snapshot=Array.from(form.elements).filter(e=>e.matches('input,select,textarea')).map(e=>e.value).join('\u0000');if(snapshot===last)return;last=snapshot;trackedTool(event,tool);}form.addEventListener('input',()=>{clearTimeout(timer);if(active)timer=setTimeout(emit,700);});form.addEventListener('submit',()=>{clearTimeout(timer);emit();});form.addEventListener('reset',()=>{clearTimeout(timer);last=null;});}
  debounceForm(byId('roi-form'),()=>Number.isFinite(number('cost'))&&number('cost')>0&&Number.isFinite(number('return'))&&number('return')>=0,'roi_calculated','roi');
  debounceForm(byId('serp-form'),()=>Boolean(byId('serp-title')?.value.trim()||byId('serp-description')?.value.trim()),'serp_previewed','serp');
  debounceForm(byId('eco-form'),()=>!byId('eco-output')?.hidden&&byId('eco-form').checkValidity(),'organic_savings_calculated','organic_savings');
  byId('utm-form')?.addEventListener('submit',()=>{if(!byId('copy-utm')?.disabled)trackedTool('utm_generated','utm');});
  byId('eco-download')?.addEventListener('click',()=>{if(!byId('eco-output')?.hidden)send('report_downloaded','organic_savings');});
  const searchInput=byId('article-search');if(searchInput){let timer;searchInput.addEventListener('input',()=>{clearTimeout(timer);if(active&&searchInput.value.trim())timer=setTimeout(()=>send('internal_search'),800);});}
  const article=document.querySelector('main article:not(.article-card)');if(article&&location.pathname.startsWith('/blog/')&&'IntersectionObserver' in window){let sent=false;const marker=document.createElement('span');marker.style.cssText='display:block;height:1px';marker.setAttribute('aria-hidden','true');article.append(marker);let scrolled=false;window.addEventListener('scroll',()=>{if(window.scrollY>100)scrolled=true;},{passive:true});const observer=new IntersectionObserver(entries=>{if(active&&scrolled&&!sent&&entries.some(e=>e.isIntersecting)){sent=true;send('article_end_viewed');observer.disconnect();}});observer.observe(marker);}
})();

/* Editorial Intelligence 2.0: preferências locais, navegação e simulação sem envio de valores */
(()=>{
 const body=document.body, nav=document.querySelector('header .nav');
 if(nav){const btn=document.createElement('button');btn.type='button';btn.className='id-theme';btn.setAttribute('aria-label','Alternar modo escuro');const menu=nav.querySelector('.mobile-toggle');if(menu)nav.insertBefore(btn,menu);else nav.append(btn);function theme(dark){body.dataset.theme=dark?'dark':'light';btn.textContent=dark?'☀':'◐';btn.setAttribute('aria-pressed',String(dark));btn.title=dark?'Modo claro':'Modo escuro';try{localStorage.setItem('id2-theme',dark?'dark':'light')}catch{}}let saved=null;try{saved=localStorage.getItem('id2-theme')}catch{}theme(saved==='dark');btn.addEventListener('click',()=>theme(body.dataset.theme!=='dark'));}
 const article=document.querySelector('.article-shell > article');if(article&&location.pathname.startsWith('/blog/')){const bar=document.createElement('div'),fill=document.createElement('span');bar.className='id-reading-progress';bar.setAttribute('aria-hidden','true');bar.append(fill);body.append(bar);const update=()=>{const start=article.getBoundingClientRect().top+scrollY;const end=Math.max(1,article.offsetHeight-innerHeight);fill.style.width=Math.min(100,Math.max(0,(scrollY-start)/end*100))+'%'};let pending=false;const schedule=()=>{if(!pending){pending=true;requestAnimationFrame(()=>{pending=false;update()})}};window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule);update()}
 if(!body.classList.contains('id-home'))return;
 const get=id=>document.getElementById(id);
 const cards=[...document.querySelectorAll('main [data-article]')];
 get('id-count-articles').textContent=String(cards.length).padStart(2,'0');
 get('id-count-tools').textContent=String(document.querySelectorAll('main .tool-card').length).padStart(2,'0');
 const updateFilter=()=>{const filtered=get('article-search').value.trim()!==''||!!document.querySelector('[data-filter].active:not([data-filter="all"])');body.classList.toggle('id-filtering',filtered);for(const section of document.querySelectorAll('.id-featured,.id-perspectives'))section.hidden=filtered&&![...section.querySelectorAll('[data-article]')].some(c=>!c.hidden)};
 get('article-search').addEventListener('input',updateFilter);for(const b of document.querySelectorAll('[data-filter]'))b.addEventListener('click',updateFilter);
 const brl=(v,d=0)=>v.toLocaleString('pt-BR',{style:'currency',currency:'BRL',minimumFractionDigits:d,maximumFractionDigits:d});
 const updateSim=()=>{const t=Number(get('id-traffic').value),c=Number(get('id-cpc').value);get('id-traffic-out').textContent=t.toLocaleString('pt-BR');get('id-cpc-out').textContent=brl(c,2);get('id-value').textContent=brl(t*c);get('id-annual').textContent=brl(t*c*12)+' ao ano, mantendo o cenário.'};
 get('id-traffic').addEventListener('input',updateSim);get('id-cpc').addEventListener('input',updateSim);updateSim();
})();

/* Biblioteca local, glossário e leitura — sem rastreamento adicional. */
(()=>{
'use strict';
const key='idigital_reader_v1', days=90*86400000;
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n};
const valid=x=>x&&typeof x.path==='string'&&/^\/blog\/[a-z0-9-]+\/$/.test(x.path)&&typeof x.title==='string';
let state={favorites:[],history:[],enabled:false};let available=true;
try{const a=JSON.parse(localStorage.getItem(key)||'null');if(a){state.favorites=Array.isArray(a.favorites)?a.favorites.filter(valid).slice(0,100):[];state.history=Array.isArray(a.history)?a.history.filter(x=>valid(x)&&Number.isFinite(x.at)&&Date.now()-x.at<days&&Date.now()>=x.at).slice(0,30):[];state.enabled=a.enabled===true;if(!state.enabled)state.history=[]}}catch{available=false}
function save(){try{localStorage.setItem(key,JSON.stringify(state));available=true;return true}catch{available=false;return false}}
const button=(text,fn)=>{const b=el('button',text,'id-reader-btn');b.type='button';b.addEventListener('click',fn);return b};
const dialog=el('dialog',undefined,'id-library');dialog.setAttribute('aria-labelledby','id-library-title');const title=el('h2','Minha biblioteca');title.id='id-library-title';const desc=el('p','Salve conteúdos e, se desejar, retome suas leituras neste navegador. Nenhuma conta necessária.','muted');const content=el('div');const status=el('p','','muted');status.setAttribute('role','status');const close=button('Fechar',()=>dialog.close());dialog.append(title,desc,content,status,close);document.body.append(dialog);
let previousFocus=null;dialog.addEventListener('close',()=>previousFocus?.focus());
function announce(message){status.textContent=message}
function render(){content.replaceChildren();const toggle=button(state.enabled?'Desativar histórico e apagar registros':'Ativar histórico de leitura',()=>{state.enabled=!state.enabled;if(!state.enabled)state.history=[];const ok=save();render();announce(ok?'Preferência atualizada.':'Armazenamento indisponível.');if(state.enabled)record()});toggle.setAttribute('aria-pressed',String(state.enabled));content.append(toggle);
for(const [name,list,history] of [['Favoritos',state.favorites,false],['Leituras recentes',state.history,true]]){content.append(el('h3',name));if(!list.length){content.append(el('p','Nenhum conteúdo salvo.','muted'));continue}const ul=el('ul',undefined,'id-library-list');for(const item of list){const li=el('li'),a=el('a',item.title);a.href=item.path+(history&&item.progress>0&&item.progress<100?'?retomar=1':'');li.append(a);if(history)li.append(el('small',Math.round(item.progress||0)+'% lido'));else li.append(button('Remover',()=>{state.favorites=state.favorites.filter(x=>x.path!==item.path);save();render();sync()}));ul.append(li)}content.append(ul)}
content.append(button('Apagar biblioteca',()=>{if(confirm('Apagar todos os favoritos e o histórico deste navegador?')){state.favorites=[];state.history=[];state.enabled=false;save();render();sync();announce('Biblioteca limpa.')}}));if(!available)announce('O armazenamento local não está disponível.');}
function open(){previousFocus=document.activeElement;render();if(typeof dialog.showModal==='function')dialog.showModal();else dialog.setAttribute('open','')}
const footer=document.querySelector('footer');if(footer){const b=button('Minha biblioteca',open);b.classList.add('id-library-launch');footer.append(b)}
const article=document.querySelector('.article-shell > article'), body=article?.querySelector('.article-body');
let record=()=>{},sync=()=>{};
if(!article||!body||!/^\/blog\/[^/]+\/(?:index\.html)?$/.test(location.pathname))return;
const path=location.pathname.replace(/index\.html$/,'');if(!/^\/blog\/[a-z0-9-]+\/$/.test(path))return;
const label=(article.querySelector('h1')?.textContent||document.title).trim().slice(0,250);
const toolbar=el('div',undefined,'id-reader-tools'), msg=el('span','','muted');msg.setAttribute('role','status');const fav=button('Salvar artigo',()=>{const exists=state.favorites.some(x=>x.path===path);state.favorites=exists?state.favorites.filter(x=>x.path!==path):[{path,title:label},...state.favorites].slice(0,100);const ok=save();sync();msg.textContent=ok?(exists?'Artigo removido dos favoritos.':'Artigo salvo neste navegador.'):'Armazenamento indisponível.'});
sync=()=>{const on=state.favorites.some(x=>x.path===path);fav.textContent=on?'★ Salvo':'☆ Salvar artigo';fav.setAttribute('aria-pressed',String(on))};sync();
const share=button('Compartilhar',async()=>{const url=location.origin+path;try{if(navigator.share){await navigator.share({title:label,url});return}await navigator.clipboard.writeText(url);msg.textContent='Link copiado.'}catch(e){if(e.name==='AbortError')return;msg.textContent='Copie o endereço: '+url}});
const remaining=el('span','','id-reader-remaining');toolbar.append(fav,share,button('Minha biblioteca',open),remaining,msg);article.querySelector('.byline')?.after(toolbar);
const words=body.textContent.trim().split(/\s+/).length, minutes=Math.max(1,Math.ceil(words/220));
function progress(){const rect=body.getBoundingClientRect();return Math.max(0,Math.min(100,((innerHeight*.7-rect.top)/Math.max(1,rect.height))*100))}
let last=0;record=()=>{if(!state.enabled)return;state.history=[{path,title:label,at:Date.now(),progress:Math.round(progress())},...state.history.filter(x=>x.path!==path)].slice(0,30);save();last=Date.now()};
const previous=state.history.find(x=>x.path===path);if(state.enabled&&previous&&new URLSearchParams(location.search).get('retomar')==='1'&&previous.progress>0){requestAnimationFrame(()=>scrollTo({top:Math.max(0,body.getBoundingClientRect().top+scrollY+body.offsetHeight*previous.progress/100-innerHeight*.7),behavior:'instant'}))}
function update(){remaining.textContent=progress()>=99?'Leitura concluída':Math.max(1,Math.ceil(minutes*(1-progress()/100)))+' min restantes (estimativa)';if(state.enabled&&Date.now()-last>4000)record()}
let pending=false;window.addEventListener('scroll',()=>{if(!pending){pending=true;requestAnimationFrame(()=>{pending=false;update()})}},{passive:true});window.addEventListener('pagehide',record);update();
const terms=[['SEO','Otimização para descoberta e visibilidade em mecanismos de busca.'],['GEO','Otimização da visibilidade em respostas generativas, sem garantia de citação.'],['AEO','Estruturação de conteúdo para respostas diretas às perguntas.'],['ROI','Retorno sobre investimento: (retorno atribuível − custo) ÷ custo.'],['CTR','Taxa de cliques: cliques divididos por impressões.'],['UTM','Parâmetros de URL utilizados para identificar campanhas.'],['NHI','Identidades não humanas: identidades digitais de aplicações, serviços e agentes.'],['IA','Inteligência artificial: sistemas capazes de realizar tarefas que envolvem inferência e processamento de informações.'],['CAC','Custo de aquisição de cliente.'],['CPL','Custo por lead.']];
const source=body.textContent;const match=terms.filter(([term])=>new RegExp('(^|[^A-Za-z0-9])'+term+'([^A-Za-z0-9]|$)').test(source));
if(match.length){const panel=el('details',undefined,'id-glossary');panel.append(el('summary','Glossário deste artigo ('+match.length+')'));const dl=el('dl');for(const [term,def] of match){dl.append(el('dt',term),el('dd',def))}panel.append(dl);body.after(panel)}
})();
