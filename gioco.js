// Logica del gioco: scene, scelte, escape room, carrozza, finali.
/* ====================== IL GIOCO ====================== */
let Gm=null,RUN=0;
const TV={f:1,n:0,s:-1,x:-1};
const pts=()=>(Gm.v?1:-1)+(Gm.c?1:-1)+TV[Gm.t]+Gm.dk+Gm.dd+Gm.ds+(Gm.sc||0)+(Gm.ex||0);
const sg=n=>(n>0?'+':'')+n;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const EMB=`<svg viewBox="0 0 60 60" width="100%" height="100%"><rect width="60" height="60" fill="#2b1d10"/><g fill="none" stroke="#d9b45a" stroke-width="1.6" transform="translate(15 13)"><path d="M15 2c-4 6-4 11 0 16 4-5 4-10 0-16zM15 18c-5-3-10-2-13 2 4 3 9 3 13-2zm0 0c5-3 10-2 13 2-4 3-9 3-13-2zM15 18v14M9 32h12"/></g></svg>`;

function newGame(s,me,t){return {me:me||'io',me0:me||'io',t0:t,t2:0,trail:[],story:s,b:null,k:0,d:0,m:0,v:0,c:0,t:'n',dk:0,dd:0,ds:0,el:0,pen:0,iv:null,rej:false,hints:{},cp:null}}
function bg(key,arg){const box=$('#gbg'),ly=document.createElement('div');ly.className='ly';
 if(key.startsWith('carrozza')){const im=key.split(':')[2]==='2'?IMG.carr2:IMG.carr1;ly.classList.add('car');ly.innerHTML=`<div class="bl" style="background-image:url(${im})"></div><img src="${im}" alt="">`;
  box.appendChild(ly);requestAnimationFrame(()=>ly.classList.add('on'));const old=[...box.children].slice(0,-1);setTimeout(()=>old.forEach(o=>o.remove()),1000);return}
 if(key[0]==='*'){const [k,a,b]=key.slice(1).split(':');ly.classList.add('engr');ly.innerHTML=`<svg viewBox="0 0 300 190" preserveAspectRatio="xMidYMid slice">${k==='strada'?strada(a||'giorno',b||''):k==='montmedy'?montmedy(a||'giorno'):ART[k]()}</svg>`}
 else ly.style.backgroundImage=`url(${IMG[key]})`;
 box.appendChild(ly);requestAnimationFrame(()=>ly.classList.add('on'));
 const old=[...box.children].slice(0,-1);setTimeout(()=>old.forEach(o=>o.remove()),1000)}
function hud(t,d){$('#hT').textContent=t;$('#hD').textContent=d||''}
function showPts(){$('#spts').innerHTML='Punti del viaggio: <b>'+sg(pts())+'</b>'}
function toast(m,bad){const t=$('#toast');t.textContent=m;t.className=bad?'on bad':'on';clearTimeout(t._h);t._h=setTimeout(()=>t.className='',2600)}
/* dialogo: w = chiave del personaggio, {n:'nome'} o null (narratore); ch = [[testo,valore,classe]] */
function say(w,text,ch,kind){const my=RUN;return new Promise(res=>{
 const box=$('#box'),fig=$('#fig');box.classList.remove('on');void box.offsetWidth;
 if(w&&typeof w==='string'){const nw=$('#figi').dataset.k!==w;$('#figi').src=IMG['f_'+w];$('#figi').dataset.k=w;$('#fign').textContent=whoName(w);
  if(nw||!fig.classList.contains('on')){fig.classList.remove('on');void fig.offsetWidth}fig.classList.add('on');box.classList.remove('solo')}
 else{fig.classList.remove('on');$('#figi').dataset.k='';box.classList.add('solo')}
 const tx=$('#bt');tx.className='txt'+(w?'':' nar');
 tx.innerHTML=(w&&typeof w==='object'?'<b style="font:400 20px \'IM Fell English SC\',serif;color:#8a1c24">'+w.n+'</b><br>':'')+(w?'«'+text+'»':text);
 const c=$('#bc');const opts=ch||[['Continua ▸',null,'main']];
 c.className=kind==='fork'?'fork':'ch'+(ch?'':' one');
 c.innerHTML=opts.map((o,i)=>kind==='fork'?`<button data-i="${i}">${o[0]==='sinistra'?'<svg viewBox="0 0 46 30"><path d="M44 15H6M16 4L4 15l12 11" fill="none" stroke="currentColor" stroke-width="3"/></svg> a sinistra':'a destra <svg viewBox="0 0 46 30"><path d="M2 15h38M30 4l12 11-12 11" fill="none" stroke="currentColor" stroke-width="3"/></svg>'}</button>`
  :`<button class="cb ${o[2]||''}" data-i="${i}">${o[0]}</button>`).join('');
 c.onclick=e=>{const b=e.target.closest('[data-i]');if(!b||my!==RUN)return;box.classList.remove('on');setTimeout(()=>{if(!box.classList.contains('on'))fig.classList.remove('on')},60);res(opts[+b.dataset.i][1])};
 box.classList.add('on');c.querySelector('button').focus({preventScroll:true})})}
const N=(t,ch)=>say(null,t,ch);
const SHORT={io:'il servitore',rivo:'il rivoluzionario',re:'Luigi XVI',launay:'de Launay',lafayette:'La Fayette',necker:'Necker',regina:'Maria Antonietta',eli:'Madame Élisabeth',tourzel:'Madame de Tourzel',mt:'Marie-Thérèse',delfino:'il Delfino',fersen:'Fersen',bouille:'Bouillé'};
function whoName(w){return P[w].n}
function drawSide(){const tr=Gm.trail;$('#smap').innerHTML=sideMap(tr);
 const last=tr[tr.length-1];$('#sdate').textContent=last?last[2]:'';
 $('#steps').innerHTML=tr.slice(-9).map((t,i,a)=>`<li class="${i===a.length-1?'now':''}"><b>${t[1]}</b><i>${t[2]}</i></li>`).join('')||'<li class="now"><b>Si parte…</b></li>'}
function step(pl,label,date){Gm.trail.push([pl,label,date]);drawSide()}
function card(k,title,date,text,btn='Comincia',cls=''){const my=RUN;return new Promise(res=>{
 $('#c2').innerHTML=`<div class="k">${k}</div><div class="orn">❦</div><h2>${title}</h2><div class="d">${date||''}</div>${text?`<div class="x">${text}</div>`:''}<div class="bt"><button class="cb main" id="c2go">${btn}</button></div>`;
 $('#card2').className='on '+cls;$('#c2go').onclick=()=>{if(my!==RUN)return;$('#card2').className='';res()}})}
function checkpoint(fn){Gm.cp={fn,snap:JSON.stringify({...Gm,iv:null,cp:null})}}
function retry(){const {fn,snap}=Gm.cp;RUN++;stopTimer();Gm={...JSON.parse(snap),cp:Gm.cp};clearUI();fn()}
function clearUI(){['#box','#fig','#rooms','#inv','#pz','#card2'].forEach(s=>$(s).classList.remove('on'));$('#card2').className='';$('#hot').innerHTML='';$('#timer').hidden=true}
function stopTimer(){if(Gm&&Gm.iv){clearInterval(Gm.iv);Gm.iv=null}}

function ending(n,o){o=o||{};stopTimer();$('#rooms').classList.remove('on');$('#hot').innerHTML='';$('#box').classList.remove('on');$('#fig').classList.remove('on');
 const pers=typeof n==='string';const f=pers?{t:o.t,g:o.g||'bad',x:o.x,ep:o.ep,img:o.img}:FIN[n];bg(o.img||f.img);
 if(!pers&&!FOUND.includes(n)){FOUND.push(n);try{localStorage.setItem('fuga_finali',JSON.stringify(FOUND))}catch(e){}showFound()}
 const oct=Gm.where==='vers'&&!Gm.rej;
 const ep=f.ep==='real'?(oct?OCT_EP:REAL_EP):f.ep;let fx=oct?f.x.replace(', verso le 23,',''):f.x;if(Gm.me!=='io'&&f.x2)fx=f.x2;if(o.x)fx=o.x;
 const rec=(!pers&&n>=5&&!o.norec)?`<div class="ep" style="font-style:normal">Punti: <b>${sg(pts())}</b> · vestiti ${Gm.v?'+1':'−1'}, documenti ${Gm.c?'+1':'−1'}, tempo ${sg(TV[Gm.t])}, il re ${sg(Gm.dk)}, il Delfino ${sg(Gm.dd)}, la sosta ${sg(Gm.ds)}${Gm.sc!==undefined?', la scorta '+sg(Gm.sc):''}${Gm.ex?', gli imprevisti '+sg(Gm.ex):''}</div>`:'';
 $('#c2').innerHTML=`<div class="k">${pers?'Finale del personaggio · '+P[Gm.me].n:'Finale '+n+' di 12 · '+(f.g==='good'?'storia alternativa':'la storia si chiude')}</div><div class="orn">❦</div><h2>${f.t}</h2><div class="x">${fx}</div><div class="ep">${ep}</div>${rec}
  <div class="bt"><button class="cb" id="eR">↺ Riprova dalla tappa</button><button class="cb" id="eA">Gioca di nuovo la storia</button><button class="cb main" id="eX">Torna alla scelta delle storie</button></div>`;
 $('#card2').className='on end '+f.g;
 $('#eR').onclick=retry;$('#eA').onclick=()=>startGame(Gm.story,Gm.me0,Gm.t0);$('#eX').onclick=exitGame}

function startGame(s,me,t){me=me||'io';if(t===undefined)t=ST[s].start;RUN++;if(Gm)stopTimer();Gm=newGame(s,me,t);clearInterval(AT);clearUI();$('#gbg').innerHTML='';$('#game').classList.add('on');$('#inv').classList.remove('on');$('#spts').innerHTML='';drawSide();hud('Storia '+ST[s].num+' · '+ST[s].title,where(s,t).replace(/^t/,'T'));
 START[s][t][me]()}
function exitGame(){RUN++;stopTimer();clearUI();$('#game').classList.remove('on');auto()}
$('#gx').onclick=exitGame;
/* inizio con il personaggio scelto */
async function intro(where,date,txt){await card('Giochi con '+P[Gm.me].n,where,date,txt,'Comincia')}
async function handoff(txt,fn){await card('Il capitolo di '+SHORT[Gm.me]+' si chiude','La storia continua','',txt+'<br><br>Da qui prosegui con <b>il servitore del re</b>.','Continua');Gm.me='io';return fn()}
const DESC={io:'il servitore del re',rivo:'un rivoluzionario parigino',launay:'il governatore della Bastiglia',lafayette:'il comandante della Guardia Nazionale',necker:'il ministro delle Finanze',regina:'la regina',eli:'la sorella del re',tourzel:'la governante dei bambini, sui documenti la «baronessa von Korff»',mt:'la figlia del re, dodici anni',delfino:'il Delfino, sei anni, vestito da bambina',fersen:'il conte von Fersen',bouille:'il generale Bouillé'};
const defaults=()=>{Gm.k=Gm.d=Gm.m=Gm.v=Gm.c=1;Gm.t='n';Gm.t2=1};
const asT2=(where,k)=>async()=>{Gm.where=where;bg(where==='vers'?'vers_notte':'tui_notte');
 await intro(where==='vers'?'Versailles':'Le Tuileries',where==='vers'?'notte del 5–6 ottobre 1789':'20 giugno 1791, sera','Sei '+DESC[k]+'. '+(where==='vers'?'Stanotte si fugge da Versailles':'Stasera si fugge dalle Tuileries')+': servono la chiave, la porta segreta e la mappa, poi i vestiti e i documenti.');return tappa2(where)};
const asT3=(where,k)=>async()=>{Gm.where=where;defaults();bg(where==='bondy'?'tui_giardino':'carr1');
 await intro(where==='bondy'?'Bondy':'La carrozza',where==='vers'?'notte del 6 ottobre 1789':'21 giugno 1791','Sei '+DESC[k]+'. '+(where==='bondy'?(k==='fersen'?'Hai guidato la famiglia fuori da Parigi travestito da cocchiere: a Bondy dovresti scendere, ma decidi di restare a cassetta.':'La fuga dalle Tuileries è riuscita; a Bondy il conte von Fersen decide di restare con voi.'):'La fuga dal palazzo è riuscita: ora la berlina corre verso est, e ai bivi bisogna scegliere la strada.'));return tappa3()};
const asT4=(where,k)=>async()=>{Gm.where=where==='bondy'?undefined:where;defaults();bg('montmedy_notte');
 await intro('Verso Montmédy','notte del 21–22 giugno','Sei '+DESC[k]+'. '+(k==='bouille'?'Da giorni aspetti il re alla frontiera: stanotte la berlina deve arrivare.':'La berlina ha superato l’ultimo bivio: davanti c’è Montmédy.'));return tappa4()};
const FAMK=['io','regina','eli','tourzel','mt','delfino'];
const mk=(keys,f)=>Object.fromEntries(keys.map(k=>[k,f(k)]));
/* START[storia][tappa][personaggio] = da dove si parte. Unica fonte: disponibile = giocabile. */
/* START[storia][tappa][personaggio]: si parte SEMPRE dall'inizio della storia (I e II: tappa 1; III: tappa 3). Disponibile = giocabile. */
const START={
 I:[{io:()=>tappa1(),rivo:()=>arcRivo(),launay:()=>arcLaunay(),lafayette:()=>arcLafayette()},{},{},{},{}],
 II:[{io:()=>tappa1(),rivo:()=>arcRivo(),lafayette:()=>arcLafayette(),necker:()=>arcNecker()},{},{},{},{}],
 III:[{},{},{io:()=>tappa3(),...mk(['regina','eli','tourzel','mt','delfino','fersen'],k=>asT3('bondy',k)),bouille:()=>arcBouille()},{},{}]};
const PLAYABLE=s=>START[s][ST[s].start];

/* ---------------- TAPPA 1 · novella interattiva ---------------- */
async function tappa1(){checkpoint(tappa1);
 if(Gm.story==='II')return scOttobre();
 bg('bast_forte');hud('Tappa 1 · Parigi','14 luglio 1789');step('paris','La Bastiglia','14 luglio 1789');
 await card('Tappa 1 · Novella interattiva','Parigi, 1789','14 luglio 1789','Sei l’assistente di Luigi XVI. Il re ti ha mandato in città con un incarico semplice: guardare, ascoltare e riferire.');
 await N('Parigi, 14 luglio 1789. Da due giorni la città è in fermento: l’11 luglio il re ha licenziato il ministro <em>Necker</em>, e il pane costa troppo. Stamattina la folla ha preso i fucili agli Invalides. Ora le serve la polvere da sparo, e la polvere è alla Bastiglia.');
 await say('launay','Nessuno entra nella fortezza senza il mio ordine!');
 const b=await say('rivo','Tu! Hai le scarpe troppo pulite per essere del Faubourg Saint-Antoine. Da che parte stai?',[
  ['<span class="k">Con coraggio</span> — «Dalla parte di chi ha fame. Ma il sangue non sfama nessuno.»','c'],
  ['<span class="k">Con prudenza</span> — «Sono un servitore. Cerco solo di tornare a casa.»','p'],
  ['<span class="k">In silenzio</span> — abbassi lo sguardo e non rispondi.','s']]);
 Gm.b=b;
 await say('rivo',{c:'Parole grosse, per uno con le scarpe pulite. Ma mi piaci: mi ricorderò della tua faccia.',p:'Allora torna a casa, servitore. E di’ al tuo padrone che Parigi non ha più paura.',s:'Il silenzio è la lingua dei padroni. Sparisci, prima che cambi idea.'}[b]);

 await N('Nel pomeriggio cominciano gli spari. Il governatore de Launay tratta con i delegati della folla, poi la fortezza si arrende. Quando cala la sera, la Bastiglia è caduta.');
 return scReport()}
async function scReport(){checkpoint(scReport);
 bg('vers_notte');hud('Tappa 1 · Versailles','notte del 14 luglio 1789');step('vers','Versailles, dal re','14 luglio, notte');
 await N('A notte fonda il servitore arriva a Versailles. Il re lo riceve nei suoi appartamenti.');
 const r=await say('re','Allora? Che cosa succede a Parigi? È una sommossa?',[['Racconti tutto, senza nascondere nulla.','t'],['Addolcisci il racconto per non spaventarlo.','d']]);
 await say('re',r==='t'?'Dunque Parigi non si fida più del suo re… Richiamerò Necker. Che altro posso fare?':'Me lo dici con la voce calma, ma i tuoi occhi dicono altro. Richiamerò Necker.');
 return scOttobre()}
async function scOttobre(){const II=Gm.story==='II';checkpoint(scOttobre);
 bg('vers_giorno');hud('Tappa 1 · Versailles','5 ottobre 1789');step('vers','Versailles, la marcia','5 ottobre 1789');
 if(II&&Gm.me==='io')await card('Tappa 1 · Storia alternativa I','Fuga a ottobre','Versailles, 5 ottobre 1789','La storia comincia dalla scena 3. Il re ha già vissuto la presa della Bastiglia; ora la folla marcia su Versailles.');
 await N((II?'':'Tre mesi dopo. ')+'5 ottobre 1789. Piove. Da Parigi arrivano migliaia di donne: chiedono pane, e chiedono il re.');
 bg('vers_cancello');
 await say('lafayette','Sire, la Guardia Nazionale è qui. Garantisco io l’ordine, ma Parigi vuole che la famiglia reale venga a vivere in città.');
 return scBivio()}
async function scBivio(){const II=Gm.story==='II';checkpoint(scBivio);bg('vers_cancello');
 await N('Prima dell’alba resti solo con il re. È il momento di parlargli.');
 await say('io','Maestà, c’è ancora tempo. Una carrozza, la notte, la strada dell’Est…');
 const ch=await N('<b>Il bivio.</b> Che cosa fai?',[['Convincere il re a fuggire','flee','main'],['Restare e parlare alla folla','stay']]);
 if(ch==='stay')return speech();
 if(II){
  await say('re','Hai ragione. Stanotte, prima che sia troppo tardi.');
  await say('regina','Prepara tutto. Noi saremo pronti: io, i bambini, mia cognata e Madame de Tourzel.');
  return stalle()
 }
 await say('re','Non stanotte. Non porterò la mia famiglia per strada in mezzo alla paura… Ma prepara tutto, in silenzio. Verrà il giorno.');
 return toParis()}
async function toParis(){bg('vers_sacco');
 step('paris','Le Tuileries','6 ottobre 1789');await N('All’alba del 6 ottobre la folla irrompe nella reggia. La regina si salva per un passaggio segreto. Nel pomeriggio un lungo corteo riporta la famiglia reale a Parigi, nel palazzo delle Tuileries.');
 return pianoFuga()}
async function speech(){bg('vers_giorno');hud('Tappa 1 · Versailles','6 ottobre 1789');step('vers','Davanti alla folla','6 ottobre 1789');
 await N('Esci nel cortile. La folla è ovunque. Sali su una panca e alzi la voce.');
 const s=await N('Che cosa dici alla folla?',[['«Il re vi darà pane: lo giuro sulla mia vita.»','pane'],['«Anch’io ho fame come voi. Ma così non avremo né pane né pace.»','fame'],['«Tornate a casa, o sarà peggio per tutti.»','min']]);
 const score=(Gm.b==='c'?1:0)+(s==='fame'?1:s==='pane'?.5:0);
 const win=Gm.story==='II'?s==='fame':score>=1.5;
 if(win){if(Gm.b==='c')await say('rivo','Lo conosco! Era alla Bastiglia: è uno onesto. Ascoltatelo!');
  await N('Un silenzio lungo. Poi qualcuno abbassa la picca, e un altro, e un altro ancora.');return ending(1)}
 await N('Qualcuno ride. Qualcuno grida «servo del re!». La folla avanza.');return ending(2)}
async function pianoFuga(){checkpoint(pianoFuga);
 bg('tui_crepuscolo');hud('Tappa 1 · Le Tuileries','primavera 1791');step('paris','Il piano di fuga','primavera 1791');
 await N('Passano quasi due anni. Alle Tuileries la famiglia reale vive sorvegliata giorno e notte dalla Guardia Nazionale di La Fayette.');
 bg('consiglio');
 await say('re','Ad aprile mi hanno impedito perfino di andare a Saint-Cloud per Pasqua. Ora basta: andremo a Montmédy, dal generale Bouillé.');
 await say('fersen','Il piano è pronto, Maestà. Usciremo uno alla volta, a orari diversi, e ci ritroveremo a una carrozza da nolo al Petit Carrousel. Ma ditemi: quale carrozza per il viaggio?');
 const c=await N(Gm.me==='fersen'?'Quale carrozza proponi al re?':'Fersen guarda te: quale carrozza consigli?',[['La grande berlina: c’è posto per tutti.','b'],['Due carrozze leggere: più veloci, meno sospette.','2']]);
 await say('re',c==='b'?'La berlina, sì. La famiglia viaggia unita.':'No. Non dividerò la mia famiglia. Prenderemo la berlina.');
 return tappa2('tui')}

/* ---------------- Storia II · scene nuove del servitore ---------------- */
async function stalle(){checkpoint(stalle);bg('vers_cancello');hud('Tappa 1 · Versailles','sera del 5 ottobre 1789');
 await N('Nel pomeriggio il re aveva fatto preparare le carrozze per Rambouillet, ma la folla le ha fermate davanti alle scuderie. Serve un’altra carrozza.');
 const c=await N('Quale carrozza scegli per la fuga?',[['Una vecchia carrozza da caccia, nascosta in fondo al parco.',1],['Una carrozza del conte von Fersen, che stasera è a Versailles.',0],['La carrozza della regina: è già pronta, ma ha lo stemma.',-1]]);
 Gm.ex=(Gm.ex||0)+c;
 if(c===0)await say('fersen','Prendete la mia. Nessuno controlla le carrozze di uno svedese.');
 await N(c===1?'La carrozza da caccia è scomoda e polverosa, ma nessuno la cercherà.':c===0?'La carrozza di Fersen aspetterà oltre il cancello del parco.':'Lo stemma reale si vede anche al buio. Bisognerà coprirlo.');
 return tappa2('vers')}
async function parco(){bg('vers_notte');step('vers','Il parco di notte','notte, 6 ottobre');
 const c=await N('Nella notte la famiglia esce da una porta di servizio. Come attraversate il parco?',[['Dai boschetti del Trianon, al buio.',1],['Lungo il Grande Canale: più veloce, ma allo scoperto.',0],['Dal cancello principale, mescolati alla folla.',-1]]);
 Gm.ex=(Gm.ex||0)+c;showPts();
 if(c<1){bg('vers_cancello');
  const l=await say('lafayette','Chi va là? A quest’ora nessuno lascia la reggia.',[['«Servitori, monsieur: portiamo via i bauli di una dama russa.»','b'],['Ti nascondi con la famiglia dietro le siepi.','h'],['Corri via.','r']]);
  if(l==='r'){await N('Una pattuglia vi insegue e vi raggiunge al cancello.');ending(3,{x:'Nel parco di Versailles una pattuglia della Guardia Nazionale vi insegue e vi ferma al cancello. La fuga è finita prima di cominciare.'});return false}
  await say('lafayette',l==='b'?'Una dama russa… Passate, e in fretta.':'…Nessuno. Avrò sentito un gatto.')}
 await N('Oltre il cancello del parco la carrozza aspetta. Si prende la strada di Rambouillet, poi si gira verso est.');
 return true}

/* ---------------- archi dei personaggi: si gioca con lo stesso personaggio fino alla fine ---------------- */
async function arcLaunay(){checkpoint(arcLaunay);
 bg('bast_forte');hud('Tappa 1 · La Bastiglia','14 luglio 1789, mattina');step('paris','La Bastiglia','14 luglio 1789');
 await intro('La Bastiglia','14 luglio 1789','Sei il governatore della Bastiglia. Hai un’ottantina di invalidi, una trentina di soldati svizzeri, molta polvere da sparo e una folla davanti alle porte.');
 await N('Dall’alba la folla circonda la fortezza. Chiede le armi e la polvere. Dalle torri vedi il Faubourg Saint-Antoine riempirsi di gente.');
 const a=await say({n:'Un delegato della città'},'Governatore, la città chiede che ritiriate i cannoni dalle torri e che consegniate la polvere.',[['Fai ritirare i cannoni dalle feritoie, in segno di pace.','p'],['Rifiuti: senza un ordine del re non cedi nulla.','r'],['Prendi tempo: scriverai a Versailles.','t']]);
 await say({n:'Un delegato della città'},{p:'È un buon segno, governatore. Lo riferirò alla città.',r:'Allora la città verrà a prendersela.',t:'Versailles è lontana. La folla no.'}[a]);
 hud('Tappa 1 · La Bastiglia','14 luglio, primo pomeriggio');
 await N('Verso l’una e mezza alcuni uomini salgono sul tetto del corpo di guardia e tagliano le catene del primo ponte levatoio. La folla dilaga nel cortile esterno.');
 const b=await say('rivo','Governatore! Aprite le porte, o la prenderemo con la forza!',[['Ordini ai soldati di sparare sul cortile.','f'],['Ordini di non sparare.','n'],['Minacci di far saltare la polvere.','m']]);
 await N({f:'Gli spari riempiono il cortile di fumo. Ci sono morti, e la rabbia della folla raddoppia.',n:'I tuoi soldati abbassano i fucili. Ma qualcuno, sulle mura, spara lo stesso.',m:'Dalla folla sale un urlo. Nessuno sa se lo faresti davvero.'}[b]);
 hud('Tappa 1 · La Bastiglia','14 luglio, verso le cinque');
 await N('Arrivano le guardie francesi con i cannoni, schierati contro la porta della fortezza. Gli invalidi ti chiedono di arrenderti.');
 const c=await N('Che cosa fai?',[['Passi un biglietto da una feritoia: ti arrendi se avrete salva la vita.','s'],['Resisti fino all’ultimo.','r'],['Corri verso la polveriera con una miccia accesa.','p']]);
 if(c==='p')await N('Due invalidi ti sbarrano la strada e ti strappano la miccia di mano. La guarnigione apre le porte.');
 else await N(c==='s'?'Il biglietto passa di mano in mano. Poco dopo il ponte si abbassa e la folla entra.':'Resistere è impossibile: i tuoi stessi soldati abbassano il ponte.');
 return ending('launay',{t:'La caduta della Bastiglia',g:'bad',img:'bast_forte',
  x:'Verso le cinque e mezza la Bastiglia cade. Vieni catturato e trascinato tra la folla verso l’Hôtel de Ville: non ci arriverai vivo.'+(a==='p'||b==='n'?' Qualcuno, anni dopo, ricorderà che avevi provato a evitare il sangue.':''),
  ep:'Epilogo (storia reale): la fortezza viene demolita nei mesi seguenti. In ottobre la folla marcerà su Versailles, e nel giugno 1791 il re tenterà la fuga verso Montmédy.'})}

async function arcRivo(){checkpoint(arcRivo);const II=Gm.story==='II';if(II)Gm.where='vers';
 if(!II){bg('bast_forte');hud('Tappa 1 · Parigi','14 luglio 1789');step('paris','La Bastiglia','14 luglio 1789');
  await intro('Parigi, 1789','14 luglio 1789','Sei un parigino del Faubourg Saint-Antoine. Hai fame, hai paura che il re faccia entrare i soldati in città, e stamattina hai preso un fucile agli Invalides.');
  await N('Ora serve la polvere da sparo, e la polvere è alla Bastiglia.');
  await say('launay','Nessuno entra nella fortezza senza il mio ordine!');
  await N('Tra la folla noti un uomo con le scarpe troppo pulite: un servitore del re.');
  const b=await say('io','Lasciatemi passare, vi prego: devo tornare a Versailles.',[['Lo lasci passare: «Di’ al tuo re che Parigi ha fame.»','c'],['Lo minacci: «Un servo del re? Qui non sei il benvenuto.»','p'],['Lo ignori e corri verso la fortezza.','s']]);
  Gm.b=b;
  await N('Nel pomeriggio cominciano gli spari. Verso le cinque la fortezza si arrende: la Bastiglia è caduta, e Parigi è vostra.')}
 else{bg('vers_giorno');await intro('Versailles','5 ottobre 1789','Sei un parigino del Faubourg Saint-Antoine. Con le donne di Parigi hai camminato sotto la pioggia fino a Versailles.')}
 bg('vers_giorno');hud('Tappa 1 · Versailles','5 ottobre 1789');step('vers','Versailles, la marcia','5 ottobre 1789');
 await N('5 ottobre 1789. Piove. Migliaia di donne arrivano da Parigi: chiedono pane, e chiedono il re. Tu sei con loro.');
 await say('lafayette','Cittadini, la Guardia Nazionale garantisce l’ordine. Il re vi ascolterà.');
 if(II)return rivoOttobre();
 bg('vers_sacco');
 await N('All’alba del 6 ottobre la folla entra nei cortili. Su una panca sale un uomo: è il servitore che hai incontrato alla Bastiglia.');
 await say('io','Ascoltatemi! Anch’io ho fame come voi. Ma così non avremo né pane né pace!');
 const d=await N('La folla rumoreggia. Che cosa fai?',[['Lo difendi: «Lo conosco, è uno onesto! Ascoltatelo!»','d'],['Lasci decidere la folla.','n'],['Gridi: «È un servo del re!»','x']]);
 if(d==='d'&&Gm.b==='c'){await N('La gente si volta verso di te: ti conoscono. Un silenzio lungo, poi le picche si abbassano.');return ending(1)}
 if(d==='x'){await N('La tua voce trascina tutti. La folla avanza.');return ending(2)}
 await N(d==='d'?'Provi a difenderlo, ma alla Bastiglia lo avevi trattato da nemico: nessuno ti ascolta. Il servitore scende dalla panca e sparisce nella reggia.':'Nessuno prende le sue parti, ma nessuno lo tocca: il servitore scende dalla panca e sparisce nella reggia.');
 step('paris','Il corteo verso Parigi','6 ottobre 1789');
 await N('Nel pomeriggio un lungo corteo riporta la famiglia reale a Parigi. Davanti alla carrozza la folla canta: «Riportiamo il fornaio, la fornaia e il piccolo garzone!»');
 /* tappa 2 · giugno 1791 */
 bg('tui_notte');hud('Tappa 2 · Le Tuileries','20 giugno 1791, sera');step('paris','Di guardia alle Tuileries','20 giugno 1791');
 await card('Tappa 2 · Il rivoluzionario','Di guardia alle Tuileries','20 giugno 1791','Sono passati quasi due anni. Ora sei nella Guardia Nazionale, e stanotte sei di sentinella intorno al palazzo.');
 await say('lafayette','Si parla di una fuga del re. Stanotte nessuno esce senza essere guardato in faccia.');
 bg('tui_giardino');
 const f=await N('Verso le undici, al Petit Carrousel, una carrozza da nolo aspetta da troppo tempo. Il cocchiere fuma e guarda il palazzo.',[['Vai a controllare.','c'],['Lasci perdere: ci sono sempre carrozze, qui.','n']]);
 if(f==='c'){await say({n:'Il cocchiere'},'Aspetto dei clienti, cittadino. Signore che escono tardi dai salotti. Prendete, per il disturbo.');await N('Una moneta d’argento ti scivola in mano. Il cocchiere parla un francese strano, ma tu torni al tuo posto.')}
 const q=await N('Più tardi una dama con un grande cappello si avvicina, smarrita nel buio dei vicoli.',[['Le indichi la strada per il Carrousel.','h'],['Le chiedi il nome.','a']]);
 await say({n:'La dama'},q==='h'?'Grazie, monsieur. Siete molto gentile.':'Sono una dama di compagnia… mi sono persa. Lasciatemi passare, vi prego.');
 await N('La dama sparisce nel buio. La notte passa tranquilla.');
 /* tappa 3 · la mattina dopo */
 bg('tui_giorno');hud('Tappa 3 · Il re è fuggito','21 giugno 1791, mattina');step('paris','«Il re è fuggito!»','21 giugno, mattina');
 await N('Alle sette del mattino le stanze del re sono vuote. In poche ore tutta Parigi lo sa: il re è fuggito.');
 if(q==='h'||f==='c')await N('Ripensi alla carrozza al Petit Carrousel, e alla dama con il cappello. Ti si gela il sangue.');
 const t=await N('Le campane suonano a martello. Che cosa fai?',[['Corri all’Hôtel de Ville a chiedere notizie.','h'],['Entri con la folla nelle stanze vuote del palazzo.','p'],['Resti al tuo posto e aspetti ordini.','w']]);
 await N({h:'All’Hôtel de Ville si dice che La Fayette abbia mandato corrieri su tutte le strade.',p:'Nelle stanze del re la folla stacca il suo ritratto dal muro. Qualcuno appende un cartello: «Appartamento da affittare».',w:'Da La Fayette arriva un solo ordine: chiudere le barriere della città.'}[t]);
 /* tappa 4 · il ritorno */
 bg('tui_crepuscolo');hud('Tappa 4 · Il ritorno','25 giugno 1791');step('paris','Il ritorno del re','25 giugno 1791');
 await card('Tappa 4 · Il finale','Il ritorno del re','22–25 giugno 1791','Il 22 giugno arriva la notizia: la famiglia reale è stata fermata in un villaggio dell’Argonne. Il 25 giugno la berlina rientra a Parigi.');
 await N('Sui muri hanno incollato un avviso: chi applaude il re sarà bastonato, chi lo insulta sarà impiccato.');
 const r=await N('La berlina passa davanti a te, lentissima, tra le guardie. Che cosa fai?',[['Resti in silenzio, con il cappello in testa, come tutti.','s'],['Gridi contro il re.','g']]);
 return ending(8,{img:'tui_crepuscolo',norec:true,x:'Hai vissuto la fuga dalla parte di Parigi. A Varennes-en-Argonne, verso le 23 del 21 giugno, il ponte era stato sbarrato e la famiglia fermata, a circa 50 km da Montmédy. Il 25 giugno la berlina rientra '+(r==='s'?'tra una folla muta, con il cappello in testa: tu sei uno di loro.':'tra una folla muta: il tuo grido risuona solo, e una guardia ti spinge indietro.')})}

async function rivoOttobre(){checkpoint(rivoOttobre);
 bg('vers_notte');hud('Tappa 1 · Versailles','notte del 5–6 ottobre 1789');step('vers','Il parco di notte','notte, 6 ottobre');
 await N('A notte fonda, mentre la folla dorme sotto i portici, vedi una lanterna muoversi tra gli alberi del parco. Una carrozza senza stemmi aspetta oltre un cancello.');
 const c=await N('Che cosa fai?',[['Dai l’allarme.','a'],['Segui la carrozza a cavallo.','f'],['Lasci perdere e torni a dormire.','l']]);
 if(c==='a'){await N('Le tue grida svegliano i portici. In un attimo centinaia di persone circondano la carrozza.');
  return ending(3,{x:'Hai dato l’allarme: la folla circonda la carrozza nel parco di Versailles e la fuga del re finisce prima di cominciare.'})}
 if(c==='l'){step('paris','Ritorno a Parigi','6 ottobre');bg('vers_sacco');
  await N('All’alba la notizia corre di bocca in bocca: il re non c’è più. Versailles è vuota.');
  return ending(10,{x:'Hai lasciato andare la carrozza. Giorni dopo a Parigi si sa che il re è arrivato a Montmédy, tra le truppe del generale Bouillé.'})}
 /* la caccia */
 bg('carrozza');hud('Tappa 3 · L’inseguimento','6 ottobre 1789');step('meaux','Sulle tracce della berlina','6 ottobre');
 await N('Prendi un cavallo da una stalla e segui la carrozza da lontano. All’alba è diventata una grande berlina: hanno cambiato vettura e cavalli.');
 bg('carrozza:x:2');step('chalons','Châlons-sur-Marne','pomeriggio');
 await N('A Châlons la berlina si ferma per il cambio dei cavalli. Ti avvicini: dietro la tendina riconosci il profilo del re, lo stesso delle monete.');
 const d=await N('Il mastro di posta è a pochi passi da te.',[['Denunci il re al mastro di posta.','d'],['Taci e guardi la berlina ripartire.','t']]);
 if(d==='d')return ending(9,{x:'A Châlons denunci il re al mastro di posta. La berlina viene fermata e la famiglia riportata a Parigi.'});
 return ending(10,{x:'A Châlons taci. La berlina riparte e la notte dopo arriva a Montmédy, tra le truppe di Bouillé. Tu torni a Parigi con un segreto che non racconterai a nessuno.'})}

async function arcLafayette(){checkpoint(arcLafayette);const II=Gm.story==='II';if(II)Gm.where='vers';
 bg('vers_cancello');hud('Tappa 1 · Versailles','5 ottobre 1789');step('vers','Versailles, la Guardia Nazionale','5 ottobre 1789, sera');
 await intro('Versailles','5 ottobre 1789','Comandi la Guardia Nazionale di Parigi. La folla ti ha costretto a marciare su Versailles: ora devi proteggere il re e calmare Parigi.');
 await say('re','Marchese, che cosa vuole Parigi?',[['«Pane, Sire. E il suo re a Parigi.»',0],['«Calma, Sire. Garantisco io l’ordine stanotte.»',0]]);
 if(II)return lafayetteOttobre();
 const n=await N('È notte fonda. La reggia sembra tranquilla. Che cosa fai?',[['Resti sveglio a vegliare sulla reggia.','w'],['Vai a riposare qualche ora.','s']]);
 bg('vers_sacco');
 await N(n==='s'?'Ti addormenti. All’alba la folla entra nella reggia mentre dormi: per anni ti chiameranno «Generale Morfeo».':'Resti sveglio tutta la notte. All’alba la folla entra lo stesso, ma tu sei lì e riesci a proteggere la famiglia.');
 step('paris','Scorta verso Parigi','6 ottobre 1789');
 await N('Nel pomeriggio scorti la famiglia reale fino a Parigi, alle Tuileries. Da oggi la loro sicurezza, e la loro prigionia, sono affar tuo.');
 /* tappa 2 */
 bg('tui_notte');hud('Tappa 2 · Le Tuileries','20 giugno 1791');step('paris','Tuileries, la sorveglianza','20 giugno 1791');
 await card('Tappa 2 · Il marchese di La Fayette','Le Tuileries','20 giugno 1791','Da giorni a Parigi si parla di una fuga del re. Una cameriera della regina ti ha avvertito: qualcosa si prepara.');
 const w=await N('Che cosa fai?',[['Raddoppi le sentinelle intorno al palazzo.','d'],['Ti fidi della parola del re.','f'],['Controlli tu stesso le porte, stanotte.','c']]);
 await N({d:'Le sentinelle raddoppiano. Ma il palazzo ha troppe porte, e troppe scale di servizio.',f:'Il re ti ha dato la sua parola: non lascerà Parigi.',c:'Fai il giro delle porte con una lanterna. Tutto è chiuso, tutto è in ordine.'}[w]);
 bg('trono');
 await say('re','Buonanotte, marchese. Come vedete, vado a dormire.');
 await N('Alle undici assisti alla cerimonia del coucher. Poi esci dal palazzo in carrozza.');
 bg('tui_giardino');
 const s=await N('Al Carrousel la tua carrozza incrocia una dama con un grande cappello, che si schiaccia contro un muro per farti passare.',[['Fai fermare la carrozza.','s'],['Prosegui: è solo una dama che rientra tardi.','p']]);
 if(s==='s')await say({n:'La dama'},'Una dama di compagnia, monsieur. Mi sono persa nei vicoli.');
 await N('La lasci andare. Tornando a casa, non pensi più a lei.');
 /* tappa 3 */
 bg('tui_giorno');hud('Tappa 3 · La caccia','21 giugno 1791, mattina');step('paris','La fuga scoperta','21 giugno, 7:00');
 await N('Alle sette del mattino ti svegliano: le stanze del re sono vuote. La folla accusa te.');
 const c=await N('Dove mandi i corrieri?',[['Sulla strada dell’Est, verso Châlons e Metz.','e'],['Verso nord, verso il confine dei Paesi Bassi.','n'],['Aspetti un ordine dell’Assemblea.','a']]);
 await N({e:'Il tuo aiutante Romeuf parte al galoppo sulla strada dell’Est, con l’ordine di fermare il re.',n:'I primi corrieri partono verso nord. Solo più tardi l’Assemblea manda Romeuf sulla strada dell’Est.',a:'L’Assemblea firma un decreto: il re va fermato. Romeuf parte con il decreto sulla strada dell’Est.'}[c]);
 /* tappa 4 */
 bg('tui_crepuscolo');hud('Tappa 4 · Il ritorno','22–25 giugno 1791');step('paris','Il ritorno del re','25 giugno 1791');
 await card('Tappa 4 · Il finale','Il ritorno del re','22–25 giugno 1791','Il 22 giugno, alle sei del mattino, Romeuf raggiunge la famiglia reale in un villaggio dell’Argonne, dove è stata fermata nella notte.');
 const e=await N('Il 25 giugno la berlina rientra a Parigi e tu la scorti. Come la proteggi?',[['Schieri la Guardia lungo tutto il percorso.','s'],['Cavalchi accanto alla carrozza, a viso scoperto.','v']]);
 return ending(8,{img:'tui_crepuscolo',norec:true,x:'A Varennes-en-Argonne, verso le 23 del 21 giugno, il ponte era stato sbarrato e la famiglia fermata, a circa 50 km da Montmédy. Il 25 giugno '+(e==='s'?'la tua Guardia, schierata lungo le strade, tiene a bada la folla':'cavalchi accanto alla berlina e la folla ti guarda in silenzio')+': il re rientra alle Tuileries, di nuovo sotto la tua sorveglianza.'})}

async function lafayetteOttobre(){checkpoint(lafayetteOttobre);
 bg('vers_notte');hud('Tappa 1 · Versailles','notte del 5–6 ottobre 1789');
 await N('A notte fonda un ufficiale ti sussurra: il re si prepara a fuggire da una porta del parco.');
 const c=await N('Che cosa fai?',[['Lo impedisci: la Guardia sorveglierà ogni uscita.','stop'],['Chiudi un occhio: non è compito tuo fermare il re.','let']]);
 if(c==='stop')return ending(3,{x:'Le tue sentinelle chiudono ogni uscita del parco. La carrozza del re torna nella rimessa e all’alba la famiglia viene portata a Parigi, come vuole la folla.'});
 bg('vers_sacco');hud('Tappa 2 · Coprire la fuga','6 ottobre 1789, alba');step('vers','La reggia vuota','6 ottobre, alba');
 await N('All’alba la folla entra nella reggia e trova le stanze vuote. Tutti si voltano verso di te.');
 let ex=0;
 const a=await N('Che cosa dici alla folla?',[['«Il re è a Rambouillet, a caccia. Tornerà.»',1],['Non dici nulla.',0],['Dici la verità: il re è fuggito.',-1]]);ex+=a;
 hud('Tappa 3 · L’inseguimento','6 ottobre 1789');step('paris','Gli ordini della Guardia','6 ottobre');
 const b=await N('L’Assemblea ti ordina di mandare cavalieri all’inseguimento. Dove li mandi?',[['Verso nord, lontano dalla vera strada.',1],['Su tutte le strade, ma senza fretta.',0],['Sulla strada dell’Est, al galoppo.',-1]]);ex+=b;
 if(ex<=-1)return ending(9,{x:'I tuoi cavalieri raggiungono la berlina a Châlons. La famiglia viene riconosciuta e riportata a Parigi, sotto la tua scorta.'});
 bg('montmedy_notte');hud('Tappa 4 · Il finale','ottobre 1789');step('montmedy','Notizie da Montmédy','ottobre 1789');
 await N('Giorni dopo arriva una lettera: il re è a Montmédy, protetto dal generale Bouillé.');
 const f=await N('Che cosa gli scrivi?',[['Gli proponi di trattare con l’Assemblea: farai da mediatore.',12],['Non rispondi.',10]]);
 return ending(f,{x:f===12?'Hai coperto la fuga e ora fai da ponte tra il re a Montmédy e l’Assemblea a Parigi.':'Hai lasciato fuggire il re e ora resti in silenzio. A Montmédy il re è libero, ma solo.'})}

async function arcNecker(){checkpoint(arcNecker);Gm.where='vers';
 bg('vers_giorno');hud('Tappa 1 · Versailles','5 ottobre 1789');step('vers','Versailles, il consiglio','5 ottobre 1789');
 await intro('Versailles','5 ottobre 1789','Sei il ministro delle Finanze, richiamato dal re dopo la presa della Bastiglia. Oggi la folla marcia su Versailles.');
 await N('Nel consiglio della sera un ministro propone di portare la famiglia reale lontano da Versailles, prima che arrivi la folla.');
 const c=await say('re','Necker, voi che ne dite?',[['«Partite, Sire, finché siete in tempo.»','go'],['«Restate: se fuggite, Parigi non vi perdonerà.»','stay']]);
 if(c==='stay'){await say('re','Resteremo, allora. Che Dio ci assista.');bg('vers_sacco');
  return ending('necker',{t:'Il re resta',g:'bad',img:'vers_sacco',x:'Il re segue il tuo consiglio e resta. All’alba del 6 ottobre la folla entra nella reggia e nel pomeriggio la famiglia reale viene portata a Parigi.',ep:'Epilogo (storia reale): nel settembre 1790 lasci il governo e la Francia. Nel giugno 1791 il re tenterà la fuga senza di te.'})}
 await say('re','Sia. Stanotte, in silenzio.');
 let ex=0;
 bg('consiglio');hud('Tappa 2 · Il denaro della fuga','notte del 5–6 ottobre');
 const m=await N('Una fuga costa: cavalli di posta, cambi, mance per il silenzio. Dove trovi il denaro?',[['Dal tuo patrimonio personale: nessuno lo saprà.',1],['Dai banchieri di Parigi: domani faranno domande.',0],['Dalle casse del Tesoro: ci sono registri ovunque.',-1]]);ex+=m;
 bg('vers_notte');await N('Nella notte la carrozza del re lascia il parco. Tu resti a Versailles: qualcuno deve rispondere domani.');
 bg('vers_sacco');hud('Tappa 3 · Davanti all’Assemblea','6 ottobre 1789');step('vers','L’Assemblea','6 ottobre');
 const a=await N('All’alba l’Assemblea vuole sapere dov’è il re. Che cosa rispondi?',[['«Il re è a Rambouillet, a caccia.»',1],['«Non sono informato degli spostamenti del re.»',0],['Dici la verità.',-1]]);ex+=a;
 if(ex<=-1)return ending(9,{x:'Il denaro del Tesoro e le tue parole lasciano una traccia. Cavalieri raggiungono la berlina a Châlons: la famiglia viene riconosciuta e riportata a Parigi.'});
 bg('montmedy_notte');hud('Tappa 4 · Il finale','ottobre 1789');step('montmedy','Notizie da Montmédy','ottobre 1789');
 await N('Una settimana dopo arriva la notizia: il re è a Montmédy.');
 return ending(ex>=2?12:10,{x:ex>=2?'La tua prudenza ha coperto la fuga. Il re a Montmédy ti chiama come consigliere: si tratterà con l’Assemblea, e i conti del regno passano ancora da te.':'Il re è arrivato a Montmédy, ma a Parigi ti guardano con sospetto. Lasci il governo poche settimane dopo.'})}

async function arcBouille(){checkpoint(arcBouille);Gm.k=Gm.d=Gm.m=Gm.v=Gm.c=1;Gm.t='n';Gm.t2=1;
 bg('montmedy_giorno');hud('Tappa 3 · Gli ordini di Bouillé','21 giugno 1791');
 await intro('Montmédy','21 giugno 1791','Sei il marchese di Bouillé, generale delle truppe dell’Est. Il re sta fuggendo verso di te: tocca a te proteggere la strada.');
 await say('fersen','(lettera) Generale, il piano resta quello concordato: a Meaux a destra, prima di Châlons a sinistra, a Châlons ancora a sinistra. Io resto a cassetta con loro.');
 await N('Lungo la strada hai disposto piccoli reparti di cavalleria. Devono aspettare la berlina sulla strada giusta, senza dare nell’occhio.');
 const sc=await N('Un messaggero: la berlina è in ritardo di ore, e nei villaggi la gente fa domande sui soldati. Che ordini dai?',[['«Aspettate la carrozza, anche se è in ritardo.»',1],['«Se la folla si agita, ritiratevi e aspettate più avanti.»',0],['«Andate incontro alla carrozza a briglia sciolta.»',-1]]);
 Gm.sc=sc;showPts();
 const F=[[1,'Meaux','R',6,'alba'],[2,'prima di Châlons','L',7,'giorno'],[3,'Châlons','L',8,'tramonto']];
 for(const [n,where,ok,endN,t] of F){bg('carrozza'+(n===2?':x:2':''));step(FPL[n][0],'Bivio '+n+' · '+where,t);hud('Tappa 3 · I bivi','21 giugno 1791 · '+t);
  const v=await say(null,`<b>Bivio ${n} · ${where}.</b> Un corriere: la berlina si avvicina al bivio. Su quale strada mandi i cavalieri ad aspettarla?`,[['sinistra','L'],['destra','R']],'fork');
  if(v!==ok){if(n===3)step('stemen','Sainte-Menehould','21 giugno, 19:30');step(FPL[n][1],FPL[n][2],'arresto');
   return ending(endN,{x:'I tuoi cavalieri aspettano sulla strada sbagliata. La berlina, senza scorta, prende l’altra via e viene fermata'+(n===3?' a Varennes-en-Argonne, a circa 50 km da Montmédy.':n===2?' a Vitry-le-François.':' a Compiègne.')})}
  toast('I cavalieri sono sulla strada giusta.');
  if(n===2){step('chalons','Châlons-sur-Marne','verso le 16:00');
   const ds=await N('Da Châlons: la berlina è passata con quasi tre ore di ritardo, e la gente l’ha guardata a lungo. Un ufficiale chiede ordini.',[['Mandi un ufficiale fidato incontro alla berlina, in borghese.',1],['Nessun ordine nuovo.',0],['Mandi uno squadrone intero incontro alla berlina.',-1]]);
   Gm.ds=ds;showPts()}}
 return tappa4()}

/* ---------------- TAPPA 2 · escape room ---------------- */
function hsPos(x,y,key){const [w,h]=IMGWH[key]||[1100,733],W0=1060,H0=900,s0=Math.max(W0/w,H0/h);
 const ix=(x/100*W0-(W0-w*s0)/2)/(w*s0),iy=(y/100*H0-(H0-h*s0)/2)/(h*s0);
 const sc=$('#scene'),W=sc.offsetWidth,H=sc.offsetHeight,s=Math.max(W/w,H/h);
 let px=(W-w*s)/2+ix*w*s,py=(H-h*s)/2+iy*h*s;
 return [Math.round(Math.min(W-70,Math.max(300,px))),Math.round(Math.min(H-60,Math.max(90,py)))]}
const ROOMS={
 tui:[{id:'camera',n:'Camera del re',bg:'consiglio',hs:[[38,66,'Scrittoio','casket'],[66,52,'Letto a baldacchino','nulla'],[88,70,'Camino','nulla']]},
  {id:'gab',n:'Gabinetto di geografia',bg:'salone',hs:[[57,68,'Tavolo delle carte','map'],[36,46,'Finestra','nulla']]},
  {id:'guard',n:'Guardaroba',bg:'vers_camera_regina',hs:[[56,86,'Cassapanca','clothes'],[88,42,'Specchio','nulla'],[88,68,'Console','nulla']]},
  {id:'arch',n:'Galleria delle statue',bg:'vers_statue',hs:[[72,84,'Piedistallo cavo','docs'],[80,62,'Busto','nulla'],[57,70,'Statua','nulla']]},
  {id:'trono',n:'Sala del trono',bg:'trono',hs:[[50,64,'Dietro il trono','door'],[84,58,'Arazzo','nulla']]}],
 vers:[{id:'camera',n:'Camera del re',bg:'vers_camera_re',hs:[[69,72,'Tavolino','casket'],[85,74,'Poltrona','nulla'],[64,42,'Porta','nulla']]},
  {id:'gab',n:'Galleria degli Specchi',bg:'vers_specchi',hs:[[88,68,'Console delle carte','map'],[72,44,'Specchio','nulla'],[40,62,'Candelabro','nulla']]},
  {id:'guard',n:'Camera della regina',bg:'vers_camera_regina',hs:[[56,86,'Cassapanca','clothes'],[88,42,'Specchio','nulla'],[88,68,'Console','nulla']]},
  {id:'arch',n:'Cappella reale',bg:'vers_cappella',hs:[[46,84,'Altare','docs'],[50,52,'Organo','nulla'],[86,74,'Candelabro','nulla']]},
  {id:'trono',n:'Sala del trono',bg:'trono',hs:[[50,64,'Dietro il trono','door'],[84,58,'Arazzo','nulla']]}]};
const NULLA=['Niente di utile qui.','Solo polvere e vecchie lettere.','Un rumore di passi: meglio non restare.','Nulla. Il tempo scorre.'];
function fmt(s){s=Math.max(0,Math.floor(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}
function phase(){const s=Gm.el+Gm.pen;return s<=240?'f':s<=420?'n':s<=600?'s':'x'}
async function tappa2(where){Gm.where=where;Gm.k=Gm.d=Gm.m=Gm.v=Gm.c=0;Gm.el=0;Gm.pen=0;Gm.hints={};checkpoint(()=>tappa2(where));
 const V=where==='vers';
 step(V?'vers':'paris',V?'La reggia: escape room':'Tuileries: escape room',V?'notte 5–6 ottobre 1789':'20 giugno 1791, sera');bg(V?'vers_notte':'tui_notte');hud('Tappa 2 · Escape room',V?'Versailles, notte del 5–6 ottobre 1789':'Le Tuileries, sera del 20 giugno 1791');
 await card('Tappa 2 · Gameplay','Escape room',V?'Versailles, notte del 5–6 ottobre 1789':'Le Tuileries, 20 giugno 1791',
  'Obbligatori: <b>la chiave</b>, <b>la porta segreta</b>, <b>la mappa</b> da memorizzare. Facoltativi: <b>i vestiti</b> e <b>i documenti</b>.<br>Entro 4 minuti +1 punto · entro 7 nessun punto · entro 10 −1 · oltre 10 minuti la fuga fallisce.','Avvia il tempo');
 if(!V)await say('regina','Questo pomeriggio ho portato i bambini a passeggio a Tivoli, come se nulla fosse. Ora tocca a te.');
 else await say('regina','La folla dorme nel cortile. Abbiamo poche ore.');
 const my=RUN;let res;const done=new Promise(r=>res=r);
 const rooms=ROOMS[where];let cur=rooms[0];
 const inv=()=>{const it=[['k','🗝','Chiave','obbligatorio'],['d','🚪','Porta segreta','obbligatorio'],['m','🗺','Mappa memorizzata','obbligatorio'],['v','👗','Vestiti','+1 / −1'],['c','📜','Documenti falsi','+1 / −1']];
  $('#inv').innerHTML='<div class="h">Oggetti per la fuga</div>'+it.map(([k,ic,n,r])=>`<div class="it ${Gm[k]?'ok':''}"><i>${Gm[k]?'✓':''}</i>${n}<span class="req">${Gm[k]?'':r}</span></div>`).join('');$('#inv').classList.add('on');drawRooms()};
 function drawRooms(){const ok=Gm.k&&Gm.d&&Gm.m;
  $('#rooms').innerHTML='<div class="h">Le stanze</div>'+rooms.map(r=>`<button class="rb" data-r="${r.id}" aria-current="${r===cur}">${r.n}</button>`).join('')+
  '<div class="h" style="margin-top:8px">Chiedi aiuto <span style="font-size:14px;font-style:italic">(+45 s)</span></div>'+
  ['eli','tourzel'].filter(h=>h!==Gm.me).map(h=>`<button class="rb ppl" data-h="${h}">${P[h].n}<small>${Gm.hints[h]?'già chiesto':''}</small></button>`).join('')+
  `<button class="rb exit" id="exitB" ${ok?'':'disabled'}>${ok?'Fuggi dalla porta segreta ▸':'Servono chiave, porta e mappa'}</button>`;
  $('#rooms').classList.add('on')}
 function drawHot(){window.onFit=()=>{if($('#hot').innerHTML)drawHot()};$('#hot').innerHTML=cur.hs.map(([x,y,l,a],i)=>{const [px,py]=hsPos(x,y,cur.bg);return `<button class="hs ${doneHs(a)?'done':''}" data-i="${i}" style="left:${px}px;top:${py}px"><span class="o"></span>${l}</button>`}).join('')}
 const doneHs=a=>({casket:Gm.k,map:Gm.m,clothes:Gm.v,docs:Gm.c,door:Gm.d})[a];
 function go(r){cur=r;bg(r.bg);drawHot();drawRooms()}
 const tick=()=>{if(my!==RUN)return;Gm.el++;const s=Gm.el+Gm.pen,e=$('#timer');e.hidden=false;
  const p=phase();e.className='pill'+(p==='s'?' warn':p==='x'?' bad':'');e.innerHTML='⏳ <b>'+fmt(s)+'</b> · '+({f:'veloce',n:'normale',s:'lento',x:'troppo lento'})[p];
  if(s>600){stopTimer();res('late')}};
 Gm.iv=setInterval(tick,1000);tick();
 const pen=(n,m)=>{Gm.pen+=n;toast(m+' (+'+n+' s)',true);tick()};
 $('#rooms').onclick=async e=>{if(my!==RUN)return;const r=e.target.closest('[data-r]'),h=e.target.closest('[data-h]');
  if(r)return go(rooms.find(x=>x.id===r.dataset.r));
  if(h){const k=h.dataset.h;if(Gm.hints[k]){toast('Ti ha già aiutato.');return}Gm.hints[k]=1;pen(45,'Il tempo scorre mentre parlate');
   await say(k,k==='eli'?'Mio fratello tiene la chiave in uno scrigno che ha costruito lui. La combinazione è una data che Parigi non dimenticherà: giorno e mese. E la mappa è sul tavolo delle carte.'
    :'I documenti sono intestati a una baronessa russa: cercateli '+(V?'vicino all’altare della cappella':'nella galleria delle statue, dentro un piedistallo')+'. I vestiti sono nella cassapanca della camera: ognuno di noi ha il suo ruolo.');drawRooms();return}
  if(e.target.closest('#exitB')&&Gm.k&&Gm.d&&Gm.m)res('exit')};
 $('#hot').onclick=async e=>{const b=e.target.closest('[data-i]');if(!b||my!==RUN)return;const a=cur.hs[+b.dataset.i][3];
  if(a==='nulla')return pen(10,NULLA[Math.floor(Math.random()*NULLA.length)]);
  if(a==='door'){if(Gm.d)return toast('La porta segreta è già aperta.');if(!Gm.k)return pen(10,'Dietro il trono c’è una porta nascosta, ma è chiusa a chiave');Gm.d=1;toast('La chiave gira: la porta segreta si apre!');inv();drawHot();return}
  if(doneHs(a)&&a!=='map')return toast('Già fatto.');
  const ok=await PUZ[a](pen);if(my!==RUN)return;if(ok){Gm[{casket:'k',map:'m',clothes:'v',docs:'c'}[a]]=1;inv();drawHot()}};
 go(cur);inv();
 const out=await done;if(my!==RUN)return;
 stopTimer();$('#rooms').classList.remove('on');$('#hot').innerHTML='';$('#pz').classList.remove('on');
 Gm.t=phase();Gm.t2=1;
 if(out==='late'){Gm.t='x';
  if(Gm.story==='II'&&!Gm.rej)return rejoin();
  return ending(3)}
 toast('Tempo: '+fmt(Gm.el+Gm.pen)+' · '+({f:'veloce, +1 punto',n:'normale, 0 punti',s:'lento, −1 punto'})[Gm.t]);
 showPts();
 bg(V?'vers_cancello':'trono_prot');
 const dk=await say('re','Forse… forse è una follia. E se ci riconoscono?',[['Lo incoraggi con calma: «Maestà, è tutto pronto. Fidatevi.»',1],['Taci e aspetti.',0],['Dici ad alta voce i tuoi dubbi.',-1]]);
 Gm.dk=dk;showPts();
 await say('re',dk===1?'Hai ragione. Andiamo.':dk===0?'Il tuo silenzio… sì. Andiamo, prima che io cambi idea.':'Anche tu hai paura. Allora siamo in due… andiamo comunque.');
 bg(V?'vers_notte':'tui_notte');
 const g=await say({n:'Una guardia'},'Ehi, tu! Dove vai a quest’ora?',[['Non dici nulla e mostri il lasciapassare di servizio.','ok'],['Riveli il piano.','tr']]);
 if(g==='tr')return ending(4);
 await say({n:'Una guardia'},'Sempre di corsa, voi servitori. Passa.');
 if(V){if(!await parco())return}
 else{step('paris','Petit Carrousel','22:30 – 00:30');await N('Verso le 22:30 i bambini escono con Madame de Tourzel e salgono sul fiacre guidato da Fersen, che fa giri di depistaggio e attende al Petit Carrousel. Alle 23:30, dopo la cerimonia del coucher davanti a La Fayette, il re si traveste.');
  if(Gm.t==='s'){bg('tui_giardino');await N('La regina incrocia la carrozza scortata di La Fayette, si nasconde e si perde nel buio. Sale sul fiacre solo verso le 00:30, con un’ora di ritardo.')}
  else await N('La regina raggiunge il fiacre senza intoppi. Si parte.')}
 return tappa3()}
async function rejoin(){bg('vers_sacco');hud('Ricongiungimento','6 ottobre 1789');step('paris','Riportati a Parigi','6 ottobre 1789');
 await card('La storia si ricongiunge','Troppo tardi','6 ottobre 1789','All’alba la folla irrompe nella reggia. Nel pomeriggio un lungo corteo riporta la famiglia reale a Parigi, alle Tuileries: la storia torna sui suoi binari, come nella Storia reale.','Continua');
 Gm.rej=true;Gm.t='n';return pianoFuga()}

/* rompicapi */
function pz(html){$('#pzc').innerHTML=html;$('#pz').classList.add('on')}
const PUZ={
 casket(pen){return new Promise(res=>{let d=[0,0,0];const draw=()=>{
  pz(`<h3>Lo scrigno del re</h3><div class="x">Il re costruisce serrature con le sue mani. Sul coperchio ha inciso: <em>«Il giorno in cui Parigi prese le armi. Giorno e mese.»</em></div>
  <div class="dial">${d.map((v,i)=>`<div><button data-u="${i}" aria-label="Aumenta">▲</button><b>${v}</b><button data-dn="${i}" aria-label="Diminuisci">▼</button></div>`).join('')}</div>
  <div class="msg" id="pm"></div><div class="bt"><button class="cb" id="pc">Lascia stare</button><button class="cb main" id="po">Gira la chiavetta</button></div>`);
  $('#pzc').onclick=e=>{const u=e.target.closest('[data-u]'),dn=e.target.closest('[data-dn]');
   if(u){d[+u.dataset.u]=(d[+u.dataset.u]+1)%10;draw()}if(dn){d[+dn.dataset.dn]=(d[+dn.dataset.dn]+9)%10;draw()}
   if(e.target.id==='pc'){$('#pz').classList.remove('on');res(false)}
   if(e.target.id==='po'){if(d.join('')==='147'){$('#pz').classList.remove('on');toast('Clic. Nello scrigno c’è la chiave della porta segreta!');res(true)}else{pen(20,'Lo scrigno resta chiuso');$('#pm').textContent='Lo scrigno resta chiuso. Una data: giorno e mese…'}}}};draw()})},
 map(pen){return new Promise(res=>{const again=Gm.m;if(again)pen(30,'Studi di nuovo la mappa');let n=12;
  pz(`<h3>La mappa del viaggio</h3><div class="x">Memorizza la strada: nel viaggio non potrai guardarla. <span class="cnt" id="cd">${n}</span></div><div class="mapw">${routeMap()}</div><div class="bt"><button class="cb main" id="pm2">Ho memorizzato</button></div>`);
  const iv=setInterval(()=>{n--;const c=$('#cd');if(c)c.textContent=n;if(n<=0)fin()},1000);
  function fin(){clearInterval(iv);$('#pz').classList.remove('on');toast('La mappa ti resta in testa. Ora rimettila al suo posto.');res(true)}
  $('#pzc').onclick=e=>{if(e.target.id==='pm2')fin()}})},
 clothes(pen){return new Promise(res=>{const who=[['Luigi XVI','servitore'],['Maria Antonietta','governante'],['Madame Élisabeth','dama di compagnia'],['Madame de Tourzel','baronessa von Korff'],['Marie-Thérèse','prima figlia della baronessa'],['Louis-Charles, il Delfino','seconda figlia della baronessa']];
  const opts=who.map(w=>w[1]).sort();
  pz(`<h3>I travestimenti</h3><div class="x">Nei bauli ci sono i vestiti per la fuga. Sui documenti viaggia una baronessa russa con le sue due figlie, la governante, una dama di compagnia e i servitori. Chi interpreta chi?</div>
  ${who.map((w,i)=>`<div class="row"><span class="p">${w[0]}</span><select data-w="${i}"><option value="">— scegli —</option>${opts.map(o=>`<option>${o}</option>`).join('')}</select></div>`).join('')}
  <div class="msg" id="pm"></div><div class="bt"><button class="cb" id="pc">Lascia stare</button><button class="cb main" id="po">Consegna i vestiti</button></div>`);
  $('#pzc').onclick=e=>{if(e.target.id==='pc'){$('#pz').classList.remove('on');res(false)}
   if(e.target.id==='po'){const wrong=$$('#pzc select').filter(s=>s.value!==who[+s.dataset.w][1]).length;
    if(!wrong){$('#pz').classList.remove('on');toast('Ognuno ha il suo vestito. Il re si guarda allo specchio: un servitore.');res(true)}
    else{pen(20,'Qualcosa non torna');$('#pm').textContent=wrong+(wrong===1?' travestimento sbagliato.':' travestimenti sbagliati.')}}}})},
 docs(pen){return new Promise(res=>{const o=[['Passaporto per la marchesa de Tourzel, governante dei figli di Francia',0],['Passaporto per la baronessa von Korff, con due figlie, una governante, una dama di compagnia e servitori',1],['Lasciapassare per la duchessa di Polignac, in viaggio per la Svizzera',0]];
  pz(`<h3>I documenti</h3><div class="x">Tre fogli con il sigillo. Uno solo serve alla fuga senza tradire nessuno.</div>${o.map((x,i)=>`<button class="cb" style="display:block;width:100%;margin:8px 0" data-o="${i}">${x[0]}</button>`).join('')}<div class="msg" id="pm"></div><div class="bt"><button class="cb" id="pc">Lascia stare</button></div>`);
  $('#pzc').onclick=e=>{if(e.target.id==='pc'){$('#pz').classList.remove('on');res(false)}const b=e.target.closest('[data-o]');if(!b)return;
   if(o[+b.dataset.o][1]){$('#pz').classList.remove('on');toast('I documenti della baronessa von Korff: perfetti.');res(true)}else{pen(20,'Quel documento vi tradirebbe');$('#pm').textContent='Con questo nome vi riconoscerebbero al primo controllo.'}}})}};

/* ---------------- TAPPA 3 · la carrozza ---------------- */
const FPL={1:['meaux','compiegne','Compiègne'],2:['bivio2','vitry','Vitry-le-François'],3:['chalons','varennes','Varennes']};
async function fork(n,where,t,ok,endN){bg('carrozza:'+t);step(FPL[n][0],'Bivio '+n+' · '+where,t);
 const v=await say(null,`<b>Bivio ${n} · ${where}.</b> La strada si divide. Ricordi la mappa?`,[['sinistra','L'],['destra','R']],'fork');
 if(v!==ok){await N('La carrozza prende la strada '+(v==='L'?'di sinistra':'di destra')+'. Per un po’ nessuno parla.');if(n===3)step('stemen','Sainte-Menehould','21 giugno, 19:30');step(FPL[n][1],FPL[n][2],'arresto');ending(endN);return false}
 toast('Strada giusta.');return true}
async function tappa3(){const III=Gm.story==='III';$('#timer').hidden=true;
 if(III||!Gm.t2){Gm.k=Gm.d=Gm.m=Gm.v=Gm.c=1;Gm.t='n';Gm.t2=1}
 checkpoint(tappa3);showPts();
 hud('Tappa 3 · La carrozza',III?'Bondy, notte del 21 giugno 1791':Gm.where==='vers'?'notte del 6 ottobre 1789':'notte del 20–21 giugno 1791');
 if(III){bg('tui_giardino');step('bondy','Bondy: Fersen resta','21 giugno, ~2:30');
  await card('Tappa 3 · Storia alternativa II','Fersen resta','Bondy, notte del 21 giugno 1791','La fuga dalle Tuileries è riuscita: vestiti e documenti sono a posto. A Bondy, primo cambio di cavalli, il conte von Fersen dovrebbe lasciarvi.');
  await say('re','Qui le nostre strade si separano, conte. Uno straniero accanto a noi desterebbe sospetti.');
  await say('fersen','Perdonatemi, Maestà, ma non vi lascio ora. A cassetta ci sto io, con il vostro servitore.');
  await say('re','Sia. Ma che nessuno senta il vostro accento.');
  await say('fersen','Ascoltami bene, tu che guidi: a Meaux si va a destra. Poi, prima di Châlons, a sinistra. E a Châlons ancora a sinistra. Ripetilo dentro di te.');
 }else if(Gm.where==='vers'){bg('vers_cancello');step('paris','Intorno a Parigi','6 ottobre, notte');
  await card('Tappa 3 · Gameplay','La carrozza','Notte del 6 ottobre 1789','La berlina aggira Parigi a nord e prende la strada dell’Est. Ai bivi segui la mappa che hai memorizzato.');
 }else{bg('tui_giardino');
  await card('Tappa 3 · Gameplay','La carrozza','Notte del 20–21 giugno 1791','Ai bivi segui la mappa che hai memorizzato: a sinistra o a destra?');
  step('paris','Barriera Saint-Martin','21 giugno, ~2:00');await N('Barriera Saint-Martin, verso le 2 di notte: la famiglia passa dal fiacre alla grande berlina a sei cavalli. A Bondy si uniscono le due cameriere in un calesse.');
  step('bondy','Bondy: addio a Fersen','21 giugno, ~2:30');await say('fersen','Qui le nostre strade si separano, Maestà. Che Dio vi accompagni.');
 }
 if(!await fork(1,'Meaux','alba','R',6))return;
 bg('carrozza:giorno:2');step('chaintrix','Chaintrix: finimenti rotti','mattina');
 await N('Verso Chaintrix i finimenti si rompono: si perde quasi un’ora. Durante il cambio dei cavalli il re scende a parlare con i contadini.');
 if(III){const F=Gm.me==='fersen';
  const rc=await N('Al cambio dei cavalli il genero del mastro di posta guarda a lungo il viaggiatore vestito da servitore: lo ha riconosciuto.',[[(F?'Gli metti':'Fersen gli mette')+' in mano una borsa di monete: «Non hai visto nessuno.»',1],['Fate finta di niente e ripartite subito.',0],['Lo minacciate perché taccia.',-1]]);
  Gm.ex=(Gm.ex||0)+rc;showPts();
  await N(rc===1?'L’uomo intasca le monete e si toglie il cappello. Non dirà nulla.':rc===0?'Ripartite in fretta. L’uomo resta a guardare la berlina finché scompare.':'L’uomo abbassa gli occhi, ma corre subito a parlare con il mastro di posta.')}
 let dd;
 if(Gm.me==='delfino'){dd=await N('Sei stanco e la carrozza non si ferma mai. Che cosa fai?',[['Giochi in silenzio con tua sorella.',1],['Chiedi piano: «Dove andiamo?»',0],['Piangi forte e chiedi di scendere.',-1]]);
  await say('tourzel',dd===1?'Bravissima, piccola mia. Sei la migliore attrice della recita.':dd===0?'Lontano, tesoro. Ora dormi un poco.':'Zitto, zitto! Ti sentiranno!')}
 else{dd=await say('delfino','Signora governante… dove andiamo? È ancora la recita?',[['Lo calmi con un gioco o una favola.',1],['Rispondi in breve: «Lontano, piccolo.»',0],['Gli dici la verità.',-1]]);
  await say('delfino',dd===1?'Allora io sono la principessa della favola! Ma zitta zitta.':dd===0?'Lontano dove? …Va bene.':'Scappiamo? Perché scappiamo? Ho paura!')}
 Gm.dd=dd;showPts();
 if(III){const F=Gm.me==='fersen';
  const av=await N(F?'I cavalieri di Bouillé non sanno del ritardo: potrebbero andarsene. Che cosa fai?':'Fersen propone di galoppare avanti ad avvisare i cavalieri di Bouillé del ritardo.',F?[['Mandi avanti un postiglione con un biglietto per i cavalieri.',1],['Nessuno si separa dalla berlina.',0]]:[['Lo lasci andare: vi raggiungerà prima di Châlons.',1],['Lo tieni a cassetta: è più sicuro.',0]]);
  Gm.ex=(Gm.ex||0)+av;showPts();
  await N(av?'Il messaggio parte al galoppo: i cavalieri aspetteranno.':'La berlina prosegue tutta insieme. I cavalieri non sanno nulla del ritardo.')}
 if(!await fork(2,'prima di Châlons','giorno','L',7))return;
 bg('carrozza:tramonto');step('chalons','Châlons-sur-Marne','verso le 16:00');
 await N('Châlons-sur-Marne, verso le quattro del pomeriggio: con quasi tre ore di ritardo. Si cambiano i cavalli; la gente guarda la grande berlina.');
 let ds;
 if(III&&Gm.me==='fersen'){const f=await N('Il mastro di posta si avvicina alla cassetta. Parli tu, con il tuo accento svedese?',[['Lasci parlare il servitore.','me'],['Rispondi tu.','f']]);
  if(f==='f'){await say({n:'Il mastro di posta'},'Che strano accento, per un cocchiere francese…');ds=-1;Gm.ds=ds;showPts()}}
 else if(III){const f=await say('fersen','Lascia parlare me, conosco questi posti.',[['«No, conte: parlo io.»','me'],['Lasci parlare Fersen.','f']]);
  if(f==='f'){await say({n:'Il mastro di posta'},'Che strano accento, per un cocchiere francese…');ds=-1;Gm.ds=ds;showPts()}}
 if(ds===undefined){ds=await say({n:'Il mastro di posta'},'Bella carrozza, per una baronessa. Venite da lontano?',[['Rispondi con calma e cortesia.',1],['Rispondi in breve.',0],['Gli metti fretta, infastidito.',-1],['Attiri l’attenzione su di te per proteggere gli altri.',9]]);
  if(ds===9){await N('Fai una scenata, ti fai fermare dalla guardia. La berlina riparte senza di te.');return ending(5)}
  Gm.ds=ds;showPts()}
 if(pts()<=-1){await N('Punti totali: '+sg(pts())+'. Il mastro di posta confronta il volto del viaggiatore con quello stampato su una moneta…');return ending(9)}
 await N(!Gm.v?'Il mastro di posta guarda a lungo il re, ma non lo riconosce. Si riparte.':!Gm.c?'Un ufficiale fa domande in più sui documenti, poi lascia partire la carrozza.':'Tutto in ordine. Si riparte.');
 if(!await fork(3,'Châlons','tramonto','L',8))return;
 return tappa4()}

/* ---------------- TAPPA 4 · il finale ---------------- */
async function tappa4(){checkpoint(tappa4);showPts();
 bg('montmedy_notte');hud('Tappa 4 · Il finale','notte del 21–22 giugno 1791');step('montmedy','Montmédy','notte del 21–22 giugno');
 await card('Tappa 4 · Novella interattiva','Il finale','Notte del 21–22 giugno 1791','La strada scelta era quella giusta. Ora contano gli oggetti raccolti e i punti: '+sg(pts())+'.');
 const p=pts();
 if(p>=2){
  await N('All’alba, sulle colline, compaiono i bastioni di Montmédy. Uno squadrone di cavalleria vi viene incontro.');
  await say('bouille','Maestà! Montmédy è vostra, e le mie truppe sono pronte. Che cosa ordinate?');
  const c=await N('Il re si volta verso di te: vuole sapere che cosa ne pensi.',[['Consigli di chiamare l’esercito.',11],['Consigli di trattare con l’Assemblea.',12]]);
  await say('re',c===11?'Allora che l’esercito marci. Che Dio perdoni tutti noi.':'Tratteremo. Ma questa volta da uomini liberi.');
  return ending(c)}
 await N('Il viaggio è stato teso fino all’ultimo miglio.'+(!Gm.v?' Senza i vestiti giusti, a ogni sosta il re ha sentito addosso gli sguardi.':!Gm.c?' Senza documenti in regola, un ufficiale vi ha trattenuti a lungo.':' Troppi errori, troppa paura.'));
 await say('bouille','Maestà… siete arrivati. Non ci speravo più.');
 return ending(10)}
