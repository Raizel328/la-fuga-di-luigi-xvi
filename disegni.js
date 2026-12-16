// Mappe e gallerie disegnate dal gioco.
/* ====================== INCISIONI E MAPPE (SVG) ====================== */
const INK='#3a2814',PAP='#efe2c2';
const SKY={notte:['#1c2547','#3a4670'],alba:['#e8c9a0','#c98f6a'],giorno:['#e6d6b0','#d9c69a'],tramonto:['#e3a76f','#8a4a3a']};
function sky(t,moon){const [a,b]=SKY[t]||SKY.giorno;const ln=Array.from({length:22},(_,i)=>`<line x1="0" y1="${12+i*4}" x2="300" y2="${12+i*4}" stroke="${t==='notte'?'#fff':INK}" stroke-width=".45" opacity="${(.3-i*.011).toFixed(3)}"/>`).join('');
 return `<defs><linearGradient id="sk${t}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${b}"/><stop offset="1" stop-color="${a}"/></linearGradient>
 <pattern id="h2" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="4" stroke="${INK}" stroke-width="1"/></pattern></defs>
 <rect width="300" height="190" fill="url(#sk${t})"/>${ln}${moon?`<circle cx="${moon}" cy="40" r="13" fill="#f6ecd2" stroke="${INK}" stroke-width="1"/>`:''}`}
/* strada dell'Est: t = momento del giorno, town = cartello */
function strada(t='giorno',town=''){const night=t==='notte';let g=sky(t,night?240:t==='alba'?60:0);
 g+=`<path d="M0 130q60-20 120-6t180-12v80H0z" fill="${night?'#2b3352':'#d7c49a'}" stroke="${INK}" stroke-width="1"/><path d="M0 150q80-14 160-2t140-8v50H0z" fill="${night?'#232a45':'#cdb98e'}" stroke="${INK}"/>`;
 g+=`<g fill="${INK}" opacity="${night?.9:.7}"><rect x="222" y="88" width="14" height="40"/><path d="M220 88l9-18 9 18z"/><rect x="238" y="102" width="30" height="26"/><path d="M238 102l15-12 15 12z"/></g>`;
 g+=`<path d="M118 190L180 126h10L232 190z" fill="${night?'#3d4566':'#efe2c2'}" stroke="${INK}" stroke-width="1.2"/><path d="M184 130v6M182 144v8M178 162v10" stroke="${INK}" stroke-width="1.5"/>`;
 [[28,118],[66,114],[262,136],[96,122]].forEach(([x,y])=>g+=`<path d="M${x} ${y+30}v-12" stroke="${INK}" stroke-width="2"/><circle cx="${x}" cy="${y+8}" r="12" fill="url(#h2)" stroke="${INK}"/>`);
 g+=`<g fill="${INK}"><path d="M96 168h40v-22q0-8-8-8h-24q-8 0-8 8z"/><rect x="102" y="146" width="10" height="10" fill="#f2c870"/><rect x="118" y="146" width="10" height="10" fill="#f2c870"/><circle cx="102" cy="172" r="7" fill="none" stroke="${INK}" stroke-width="2"/><circle cx="130" cy="172" r="7" fill="none" stroke="${INK}" stroke-width="2"/>
 <path d="M138 160h14l6-10 6 2-2 6h10l4-8 6 2-3 8 2 12h-4l-2-8h-12l-2 8h-4l1-10h-8l-2 10h-4z"/></g>`;
 if(town)g+=`<path d="M48 176v-28" stroke="${INK}" stroke-width="2"/><rect x="20" y="138" width="58" height="14" fill="#f6ecd2" stroke="${INK}"/><text x="49" y="148.5" text-anchor="middle" font-size="9" fill="${INK}" font-family="'IM Fell English SC',serif">${town}</text>`;
 return g}
function nebbia(){let g=`<rect width="300" height="190" fill="#d8ccb0"/>`;[[60,60],[200,50],[150,130],[250,140],[30,150]].forEach(([x,y])=>g+=`<circle cx="${x}" cy="${y}" r="60" fill="#8c7a64" opacity=".35" filter="url(#fgb)"/>`);
 return `<defs><filter id="fgb"><feGaussianBlur stdDeviation="14"/></filter></defs>`+g+`<text x="150" y="112" text-anchor="middle" fill="${INK}" font-size="46" font-family="'IM Fell English SC',serif">?</text>`}
function vuota(){return `<rect width="300" height="190" fill="#e6d8b6"/><path d="M20 20L280 170M280 20L20 170" stroke="#b89a62" stroke-width="1" opacity=".5"/><text x="150" y="100" text-anchor="middle" fill="#6b5640" font-size="14" font-style="italic" font-family="'Cormorant Garamond',serif">questa tappa non si gioca in questa storia</text>`}
function montmedy(t='giorno'){let g=sky(t,t==='notte'?60:0);
 g+=`<path d="M0 190V150q60-50 150-58t150 54v44z" fill="${t==='notte'?'#2b3352':'#cdb98e'}" stroke="${INK}" stroke-width="1.2"/>`;
 g+=`<path d="M70 120l30-14 18 8 32-10 32 10 18-8 30 14-12 16H82z" fill="${PAP}" stroke="${INK}" stroke-width="1.6"/>`;
 for(let x=86;x<216;x+=8)g+=`<line x1="${x}" y1="114" x2="${x+4}" y2="136" stroke="${INK}" stroke-width=".6" opacity=".55"/>`;
 g+=`<g fill="${PAP}" stroke="${INK}" stroke-width="1.2"><rect x="110" y="92" width="26" height="22"/><path d="M108 92l15-10 15 10z"/><rect x="140" y="70" width="16" height="44"/><path d="M138 70l10-24 10 24z"/><rect x="160" y="88" width="30" height="26"/><path d="M158 88l17-12 17 12z"/></g>`;
 g+=`<path d="M148 46v-16" stroke="${INK}" stroke-width="1.2"/><path d="M148 30l14 4-14 4z" fill="#f6ecd2" stroke="${INK}"/><path d="M142 136v-10q8-8 16 0v10z" fill="${INK}"/><path d="M150 136L120 190h60z" fill="#e6d6b0" stroke="${INK}" stroke-width=".8"/>`;
 [[40,160],[250,166]].forEach(([x,y])=>g+=`<path fill="${INK}" d="M${x} ${y}h18l4-6 4 2-2 6 2 10h-3l-2-6h-14l-2 6h-3l1-8zM${x+8} ${y}v-10h4v10z"/>`);
 return g}
const ART={strada:()=>strada('giorno'),nebbia,vuota,montmedy:()=>montmedy('giorno')};
function artSvg(key,extra){const f=typeof key==='function'?key:ART[key];return `<svg viewBox="0 0 300 190" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">${f(extra)}</svg>`}

/* cornice ad arco del Livello 1 */
const ARCH='M12 172V64Q12 10 150 10Q288 10 288 64V172Q220 180 150 178Q80 180 12 172Z';
function T(x,y,t,o=''){return `<text x="${x}" y="${y}" fill="#2b1d10" font-size="14" font-family="'Cormorant Garamond',serif" ${o}>${t}</text>`}
function arch(gal,idx){const p=gal[idx%gal.length];
 const body=p.src[0]==='*'?`<svg x="12" y="10" width="276" height="170" viewBox="0 0 300 190" preserveAspectRatio="xMidYMid slice">${ART[p.src.slice(1)]()}</svg>`
  :`<image class="kb" href="${IMG[p.src]}" x="12" y="10" width="276" height="170" preserveAspectRatio="xMidYMid slice"/>`;
 return `<defs><clipPath id="arch"><path d="${ARCH}"/></clipPath><radialGradient id="vg" cx="50%" cy="55%" r="65%"><stop offset=".6" stop-color="#2b1d10" stop-opacity="0"/><stop offset="1" stop-color="#2b1d10" stop-opacity=".5"/></radialGradient>
 <marker id="ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M1 1L9 5L1 9" fill="none" stroke="#8a1c24" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></marker></defs>
 <g clip-path="url(#arch)">${body}<path d="${ARCH}" fill="url(#vg)"/></g>
 <path d="${ARCH}" fill="none" stroke="#a37b2c" stroke-width="3"/><path d="M18 168V66Q18 16 150 16Q282 16 282 66V168" fill="none" stroke="#a37b2c" stroke-width="1" opacity=".7"/>
 <path d="M150 2l5 7-5 7-5-7z" fill="#a37b2c"/>
 ${T(150,198,p.cap,`text-anchor="middle" font-size="15" font-family="'IM Fell English SC',serif"`)}
 ${gal.length>1?gal.map((_,j)=>`<circle cx="${150+(j-(gal.length-1)/2)*12}" cy="210" r="${j===idx%gal.length?3.5:2.2}" fill="${j===idx%gal.length?'#8a1c24':'#a37b2c'}"/>`).join(''):'<path d="M70 208h160" stroke="#a37b2c"/><circle cx="150" cy="208" r="2.5" fill="#a37b2c"/>'}`}
function route(pts){if(!pts)return T(150,268,'Il percorso si scopre giocando',`text-anchor="middle" font-style="italic" fill="#6b5640" font-size="16"`);
 const n=pts.length,st=n>1?Math.min(42,124/(n-1)):0;let g='';const Q=pts.map((p,i)=>[i%2?66:40,236+i*st,...p]);
 for(let i=0;i<n-1;i++){const [x1,y1]=Q[i],[x2,y2]=Q[i+1];g+=`<path d="M${x1} ${y1+8}Q${Math.min(x1,x2)-(i%2?-30:28)} ${(y1+y2)/2} ${x2} ${y2-9}" fill="none" stroke="#8a1c24" stroke-width="2" stroke-dasharray="5 4" marker-end="url(#ah)" class="dash"/>`}
 Q.forEach(([x,y,nm,d,c,fk])=>{g+=`<circle cx="${x}" cy="${y}" r="6" fill="${c||'#2b1d10'}" stroke="#f7eed8" stroke-width="2"/>`+(fk?`<path d="M${x} ${y-12}l4 4-4 4-4-4z" fill="#c9962a"/>`:'')+
  `<text x="${x+14}" y="${y+5}" fill="#2b1d10" font-family="'Cormorant Garamond',serif"><tspan font-size="16" font-weight="700">${nm}</tspan>${d?`<tspan font-size="14" font-style="italic" fill="#6b5640"> — ${d}</tspan>`:''}</text>`});
 return g}

/* la mappa da memorizzare (tappa 2): niente nomi delle strade sbagliate */
function routeMap(){const ink=INK;
 const nodes=[[50,360,'Parigi'],[150,300,'Meaux'],[300,250,'(bivio)'],[420,215,'Châlons'],[600,120,'Montmédy']];
 let g=`<image width="700" height="430" preserveAspectRatio="none" href="${IMG.mapbg}"/><rect x="12" y="12" width="676" height="406" fill="#fff1d2" opacity=".48"/>`;
 g+=`<path d="M50 360L150 300L300 250L420 215L600 120" stroke="#8a1c24" stroke-width="6" fill="none" stroke-linecap="round"/>`;
 // diramazioni senza nome
 g+=`<path d="M150 300L120 200M300 250L330 340M420 215L470 300" stroke="#8c7a64" stroke-width="3" stroke-dasharray="7 6" fill="none"/>`;
 const turns=[[150,300,'a destra'],[300,250,'a sinistra'],[420,215,'a sinistra']];
 turns.forEach(([x,y,t],i)=>{g+=`<circle cx="${x}" cy="${y}" r="13" fill="#c9962a" stroke="${ink}" stroke-width="2"/><text x="${x}" y="${y+5}" text-anchor="middle" font-size="14" font-weight="700" fill="${ink}" font-family="'Cormorant Garamond',serif">${i+1}</text>
  <rect x="${x-60}" y="${y-62}" width="120" height="30" rx="4" fill="#fbf5e6" stroke="#8a1c24"/><text x="${x}" y="${y-41}" text-anchor="middle" font-size="18" font-weight="700" fill="#8a1c24" font-family="'Cormorant Garamond',serif">${t}</text>`});
 nodes.forEach(([x,y,n],i)=>{if(n==='(bivio)')return;g+=(i===1||i===3?'':`<circle cx="${x}" cy="${y}" r="9" fill="${i===4?'#2e6b3a':ink}"/>`)+`<text x="${x+(i===4?-10:14)}" y="${y+(i===4?-16:28)}" ${i===4?'text-anchor="end"':''} font-size="22" paint-order="stroke" stroke="#fff1d2" stroke-width="4" stroke-linejoin="round" fill="${ink}" font-family="'IM Fell English SC',serif">${n}</text>`});
 g+=`<path d="M600 120l-10 -22h20z" fill="#2e6b3a"/><text x="350" y="40" text-anchor="middle" font-size="26" paint-order="stroke" stroke="#fff1d2" stroke-width="5" fill="${ink}" font-family="'IM Fell English SC',serif">La strada per Montmédy</text>`;
 return `<svg viewBox="0 0 700 430" xmlns="http://www.w3.org/2000/svg">${g}</svg>`}

/* ====================== MAPPA PASSO PASSO (pannello destro) ====================== */
/* coordinate: x=(lon-2)*95+10, y=(49.65-lat)*145+20 */
const PL={vers:[22,143,'Versailles',-4,16,'start'],paris:[43,135,'Parigi',-2,-9,'start'],bondy:[56,130,'Bondy',4,16],meaux:[94,120,'Meaux',0,-9],chaintrix:[200,129,'Chaintrix',0,17],bivio2:[218,124,'',0,0],chalons:[234,119,'Châlons',0,-9],montmedy:[330,39,'Montmédy',-6,16,'end'],compiegne:[89,53,'Compiègne',0,-9],vitry:[255,155,'Vitry-le-François',0,16],varennes:[298,81,'Varennes',-8,4,'end'],stemen:[286,101,'Ste-Menehould',-8,14,'end']};
function sideMap(trail){const ink=INK;const geo={"vers": [2.13, 48.8], "paris": [2.35, 48.86], "bondy": [2.48, 48.9], "meaux": [2.89, 48.96], "chaintrix": [4.14, 48.94], "bivio2": [4.25, 48.96], "chalons": [4.36, 48.96], "montmedy": [5.37, 49.52], "compiegne": [2.83, 49.42], "vitry": [4.58, 48.72], "varennes": [5.04, 49.23], "stemen": [4.9, 49.09]};const MP=Object.fromEntries(Object.entries(geo).map(([k,[lon,lat]])=>[k,[Math.round(20+(lon-2.13)*94),Math.round(22+(49.52-lat)*143),...PL[k].slice(2)]]));let g=`<rect width="350" height="200" fill="#efe3c4"/><image width="350" height="200" href="${IMG.sidebg}"/><text x="12" y="14" font-size="9" font-weight="bold" fill="#292019">FRANCIA NORD-ORIENTALE</text><text x="10" y="192" font-size="8" fill="#292019">1789–1791 · posizioni geografiche</text><path d="M310 180h28m-28 -3v6m28 -6v6" stroke="#292019"/><text x="324" y="175" text-anchor="middle" font-size="7">~22 km</text>`;
 const seen=[];trail.forEach(t=>{if(seen[seen.length-1]!==t[0])seen.push(t[0])});
 if(seen.length>1){const d=seen.map((p,i)=>(i?'L':'M')+MP[p][0]+' '+MP[p][1]).join('');g+=`<path d="${d}" stroke="#8a1c24" stroke-width="2.4" fill="none" stroke-dasharray="6 4" stroke-linejoin="round" marker-end="url(#sa)"/>`}
 const cur0=seen[seen.length-1];[...new Set(seen)].forEach(p=>{const [x,y,n,dx,dy,an]=MP[p];g+=`<circle cx="${x}" cy="${y}" r="3.6" fill="${ink}"/>`+(n?`<text x="${x+dx}" y="${y+dy}" text-anchor="${an||'middle'}" font-size="13" font-weight="700" fill="${p===cur0?'#8a1c24':ink}" stroke="#efe3c4" stroke-width="3" paint-order="stroke" font-family="'Cormorant Garamond',serif">${n}</text>`:'')});
 if(!seen.includes('montmedy')){const [x,y]=MP.montmedy;g+=`<path d="M${x} ${y}v-14l10 4-10 4" fill="#2e6b3a" stroke="#2e6b3a"/><circle cx="${x}" cy="${y}" r="4" fill="none" stroke="#2e6b3a" stroke-width="2"/><text x="${x-8}" y="${y+16}" text-anchor="end" font-size="13" font-weight="700" fill="#2e6b3a" font-family="'Cormorant Garamond',serif">Montmédy · la meta</text>`}
 const cur=seen[seen.length-1];if(cur){const [x,y]=MP[cur];g+=`<circle class="here" cx="${x}" cy="${y}" r="7" fill="#8a1c24" opacity=".5"/><circle cx="${x}" cy="${y}" r="5" fill="#8a1c24" stroke="#fbf5e6" stroke-width="1.5"/>`}
 return `<svg viewBox="0 0 350 200" role="img" aria-label="Mappa del percorso fin qui"><defs><marker id="sa" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M1 1L9 5L1 9" fill="none" stroke="#8a1c24" stroke-width="2"/></marker></defs>${g}</svg>`}

