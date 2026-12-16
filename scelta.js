// Schermata di scelta di storia e personaggio.
/* ====================== SCHERMATA DI SCELTA ====================== */
const st=$('#stage'),wr=$('#wrap');
function fit(){const iw=innerWidth,ih=innerHeight,land=iw>ih;const s=land?Math.min(iw/1440,ih/900):iw/1440;
 const W=land?iw/s:1440,H=land?ih/s:900;
 st.style.width=W+'px';st.style.height=H+'px';st.style.transform='scale('+s+')';wr.style.width=W*s+'px';wr.style.height=H*s+'px';
 document.documentElement.style.setProperty('--side',Math.round(Math.min(480,Math.max(400,380+(W-1440)/2)))+'px');
 if(window.onFit)onFit()}
addEventListener('resize',fit);fit();
const S={s:'I',t:0,who:null,ph:0,play:'io'};
const nm=k=>P[k].n;
function seal(){const g=$('#go');if(g)g.querySelector('.b').textContent='con '+SHORT[S.play]+' · Storia '+ST[S.s].num;$$('#grid .pc').forEach(x=>x.classList.toggle('sel',x.dataset.p===S.play))}
let FOUND=[];try{FOUND=JSON.parse(localStorage.getItem('fuga_finali')||'[]')}catch(e){}
function showFound(){$('#found').textContent='Finali scoperti: '+FOUND.length+' su 12'}
showFound();

const usable=k=>!!PLAYABLE(S.s)[k];
const where=(st,t)=>'tappa '+(t<4?t+1:'finale')+' · '+(t===4?'Montmédy':st==='II'&&t<2?'Versailles':TAPPE[t].t);
const playList=k=>Object.keys(ST).filter(st=>PLAYABLE(st)[k]).map(st=>`Storia ${ST[st].num} («${ST[st].title}»)`);
const por=(k,anim)=>IMG[(anim?'p_':'s_')+k];

function left(){const k=ST[S.s].kinds[S.t],tp=TAPPE[S.t],gal=PH[S.s][S.t];
 $('#p1t').textContent=S.t<4?'Tappa '+tp.n+' · '+tp.t:tp.t;$('#p1s').textContent=tp.kind+(S.s==='II'&&S.t<2?' · a Versailles':'');
 $('#map').innerHTML=(gal.length>1?`<button class="gb" data-g="-1" aria-label="Immagine precedente" style="left:6px">‹</button><button class="gb" data-g="1" aria-label="Immagine successiva" style="right:6px">›</button>`:'')+
  `<svg viewBox="0 0 300 370" role="img" aria-label="${tp.t}">${arch(gal,S.ph)}${S.t===3?T(150,262,'Il finale dipende dai bivi',`text-anchor="middle" font-size="17"`)+T(150,284,'e dagli oggetti raccolti',`text-anchor="middle" font-size="17"`):route(RT[S.s][S.t])}</svg>`;
 $('#tinfo').innerHTML=`${tp.d}<br><span style="color:${KL[k][0]}">● ${KL[k][1]}</span>`;
 $('#tchips').innerHTML=TAPPE.map((t,j)=>`<button class="chip" data-t="${j}" aria-pressed="${j===S.t}" aria-label="${t.t}">${t.n}</button>`).join('');
 grid()}
let AT;function auto(){clearInterval(AT);if(PH[S.s][S.t].length>1)AT=setInterval(()=>{if($('#game').classList.contains('on'))return;S.ph++;const sv=$('#map svg');if(sv)sv.innerHTML=arch(PH[S.s][S.t],S.ph)+(S.t===3?'':route(RT[S.s][S.t]))},5500)}
$('#tchips').onclick=e=>{const b=e.target.closest('[data-t]');if(b){S.t=+b.dataset.t;S.ph=0;left();auto()}};
$('#tprev').onclick=()=>{S.t=Math.max(0,S.t-1);S.ph=0;left();auto()};$('#tnext').onclick=()=>{S.t=Math.min(4,S.t+1);S.ph=0;left();auto()};
$('#map').onclick=e=>{const b=e.target.closest('[data-g]');if(b){const n=PH[S.s][S.t].length;S.ph=(S.ph+ +b.dataset.g+n)%n;left();auto()}};

function grid(){
 $('#grid').innerHTML=ORDER.map(k=>{const p=P[k],on=usable(k);
  return `<button class="pc${on?'':' dim'}" data-p="${k}" aria-pressed="${S.who===k}" aria-label="${p.n}${on?'':', non presente in questa tappa'}: apri la biografia">${on?'<span class="you">giocabile</span>':''}<span class="im"><img src="${por(k,on)}" alt="">${on?'':'<span class="lk">non giocabile</span>'}</span><span class="nm2">${p.n}</span></button>`}).join('');
 setTimeout(seal);$('#capT').textContent='giocabili nella '+ST[S.s].tag+' · si parte da '+where(S.s,ST[S.s].start);$('#bub').classList.remove('on')}
$('#grid').onclick=e=>{const b=e.target.closest('[data-p]');if(b)open(b.dataset.p)};
function act(k){const b=$('#grid [data-p="'+k+'"]');
 $$('#grid .pc').forEach(x=>{x.setAttribute('aria-pressed',x===b);x.classList.remove('act')});
 const u=$('#bub');if(!b||!usable(k)){u.classList.remove('on');return}
 void b.offsetWidth;b.classList.add('act');
 const g=$('#grid'),x=g.offsetLeft+b.offsetLeft+b.offsetWidth/2,y=g.offsetTop+b.offsetTop+b.offsetHeight-8,lx=Math.max(10,Math.min(x-135,$('#p2').offsetWidth-290));
 u.innerHTML='<span class="who">'+P[k].n+'</span>«'+P[k].line+'»';u.style.left=lx+'px';u.style.top=y+'px';
 u.classList.remove('on');void u.offsetWidth;u.classList.add('on');clearTimeout(u._h);u._h=setTimeout(()=>u.classList.remove('on'),3400)}

function story(){const s=ST[S.s];
 $('#stTitle').textContent='Storia '+s.num+' — '+s.title;
 $('#text').innerHTML=s.text.map(p=>'<p>'+p.replace(/\[(\w+)\]/g,(m,k)=>`<button class="nm" data-p="${k}">${P[k].n}</button>`)+'</p>').join('')+'<p style="font-style:italic;color:#6b5640;font-size:15.5px">Tocca un nome in corsivo o un ritratto per aprire la scheda del personaggio.</p>';
 $('#meta').innerHTML=`<dt>Tipo di storia</dt><dd>${s.tag}</dd><dt>Punto di partenza</dt><dd>${s.when}</dd><dt>Storia reale</dt><dd>${s.link}</dd>`;
 $('#choose').innerHTML=Object.keys(ST).map(k=>{const x=ST[k];return `<button class="sc" data-s="${k}" aria-pressed="${k===S.s}"><span class="k"><span class="n">${x.num}</span><span><span class="g">${x.tag}</span><span class="t">${x.title}</span></span></span><span class="h">${x.hook}</span></button>`}).join('')+
  `<button class="go" id="go"><span class="a">Inizia</span><span class="b">con ${SHORT[S.play]} · Storia ${s.num}</span></button>`}
$('#text').onclick=e=>{const b=e.target.closest('[data-p]');if(b)open(b.dataset.p)};
function open(k){S.who=k;const p=P[k],on=usable(k);if(on){S.play=k;seal()}
 $('#por').innerHTML=`<img src="${por(k,true)}" alt="Ritratto animato di ${p.n}">`;$('#cN').textContent=p.n;$('#cR').textContent=p.r;$('#cY').textContent=p.ty+(on?' · giocabile in questa storia':' · non giocabile in questa storia');
 const play=(on?`<div class="play"><div class="chosen">✓ Selezionato: premi <b>Inizia</b> in basso a destra per giocare con ${nm(k)}<br><span>Storia ${ST[S.s].num} · si parte dall’inizio: ${where(S.s,ST[S.s].start)}</span></div></div>`
   :k==='re'?`<p class="np">Luigi XVI non è giocabile in nessuna storia: puoi leggere la sua biografia, non iniziare la partita con lui.</p>`
   :`<p class="np">Non giocabile nella Storia ${ST[S.s].num}. Puoi giocarci nella ${playList(k).join(' e nella ')}: si parte sempre dall’inizio della storia.</p>`);
 $('#cBody').innerHTML=play+`<h4>Chi è</h4><p>${p.chi}</p><h4>Nel gioco</h4><p>${p.gioco}</p>${p.tr?`<h4>Travestimento nella fuga</h4><p>${p.tr}</p>`:''}<h4>Curiosità</h4><p>${p.cur}</p><h4>Connessioni trasversali</h4><div class="cx">${p.c.map(c=>`<button data-p="${c}">› ${P[c].n}</button>`).join('')}</div>`;
 $('#cBody').scrollTop=0;$('#card').classList.add('on');act(k)}
$('#cBody').onclick=e=>{const b=e.target.closest('[data-p]');if(b)open(b.dataset.p)};
$('#cardX').onclick=()=>{S.who=null;$('#card').classList.remove('on');act(null)};
$('#choose').onclick=e=>{const b=e.target.closest('[data-s]');
 if(b){S.s=b.dataset.s;S.t=ST[S.s].start;S.ph=0;S.who=null;if(!usable(S.play))S.play='io';$('#card').classList.remove('on');story();left();auto();seal();return}
 if(e.target.closest('#go'))startGame(S.s,S.play)};
story();left();auto();
