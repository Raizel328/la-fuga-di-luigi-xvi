// TESTI DEL GIOCO: storie, personaggi, tappe, finali. Qui si cambiano i dialoghi e le descrizioni.
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
/* ====================== DATI DEL GIOCO ====================== */
const TAPPE=[
 {n:'1',t:'Parigi, 1789',kind:'Novella interattiva',d:'La presa della Bastiglia, Versailles, la marcia del 5–6 ottobre e l’arrivo alle Tuileries.'},
 {n:'2',t:'L’escape room',kind:'Gameplay',d:'Chiave, porta segreta e mappa (obbligatori), poi vestiti e documenti, contro il tempo.'},
 {n:'3',t:'La carrozza',kind:'Gameplay',d:'Tre bivi da scegliere seguendo la mappa memorizzata, e due dialoghi in viaggio.'},
 {n:'4',t:'Il finale',kind:'Novella interattiva',d:'Il finale dipende dalla strada scelta, dagli oggetti raccolti e dai punti.'},
 {n:'♔',t:'Montmédy',kind:'La meta',d:'La fortezza di frontiera dove attendono le truppe fedeli del generale Bouillé.'}];
const KL={start:['#9a6f1e','punto di partenza di questa storia'],known:['#2b1d10','da giocare'],locked:['#6b5640','da scoprire'],skip:['#8c7a64','non giocata in questa storia'],diverge:['#8a1c24','punto di divergenza'],converge:['#2f4a8a','possibile ricongiungimento con la Storia reale'],goal:['#9a6f1e','la meta']};

const ST={
 I:{num:'I',tag:'Storia reale',title:'Al servizio del re',start:0,scene:'bastiglia',
  hook:'Dal 14 luglio 1789 alla fuga del giugno 1791: la Bastiglia, Versailles, le Tuileries. Tutte e 4 le tappe.',
  when:'Parigi, 14 luglio 1789',link:'Questa è la Storia reale.',
  kinds:['start','known','known','locked','goal'],
  text:['Parigi, 14 luglio 1789. [io] è stato mandato in città da [re] con un incarico. Davanti alla Bastiglia si ritrova in mezzo a una folla furiosa e un [rivo] gli sbarra la strada: risponderà con coraggio, con prudenza o in silenzio?',
   'Il re ha appena licenziato il ministro [necker], il pane costa troppo e la città cerca armi. Il governatore [launay] ha chiuso le porte della fortezza.',
   'In ottobre la folla marcia su Versailles e la famiglia reale viene portata alle Tuileries, sorvegliata dalla Guardia Nazionale di [lafayette].',
   'Nel giugno 1791 il re decide di fuggire verso Montmédy. Toccherà a te trovare chiave, porta segreta e mappa, e poi i vestiti e i documenti preparati per [tourzel].']},
 II:{num:'II',tag:'Storia alternativa I',title:'Fuga a ottobre',start:0,scene:'ottobre',
  hook:'5 ottobre 1789: la folla marcia su Versailles. E se il re accettasse di fuggire subito, quella notte?',
  when:'Versailles, 5 ottobre 1789 · Tappa 1, scena 3',link:'Può ricongiungersi alla Storia reale.',
  kinds:['diverge','known','converge','locked','goal'],
  text:['Versailles, 5 ottobre 1789. Sotto la pioggia migliaia di donne arrivano da Parigi chiedendo pane. In serata arriva anche [lafayette] con la Guardia Nazionale.',
   'Nella storia reale il re esitò e il giorno dopo la famiglia fu portata a Parigi. In questa storia [re] accetta di fuggire subito, nella notte. Ma la folla ha bloccato le scuderie: bisogna trovare un’altra carrozza.',
   'Le stanze della reggia diventano un’escape room per [regina], [eli] e [tourzel]; poi c’è il parco da attraversare al buio, con le pattuglie della Guardia Nazionale.',
   'La stessa notte si può vivere da altri punti di vista: [necker] deve coprire la fuga davanti all’Assemblea, [lafayette] decide se fermarla, un [rivo] vede una lanterna tra gli alberi.',
   'Se qualcosa va storto, la folla riporta tutti a Parigi e la storia si ricongiunge a quella reale.']},
 III:{num:'III',tag:'Storia alternativa II',title:'Fersen resta',start:2,scene:'bondy',
  hook:'Il conte von Fersen non scende a Bondy e guida la carrozza con te. Si comincia dalla tappa 3.',
  when:'Bondy, notte del 21 giugno 1791 · Tappa 3',link:'Può ricongiungersi alla Storia reale.',
  kinds:['skip','skip','diverge','converge','goal'],
  text:['Il conte [fersen] ha guidato i fuggitivi fuori da Parigi travestito da cocchiere. A Bondy dovrebbe congedarsi: lo chiede [re] stesso, perché uno straniero accanto alla famiglia reale desterebbe sospetti.',
   'In questa storia Fersen resta a cassetta. Conosce il piano meglio di chiunque altro, ma il suo accento e il suo volto noto a corte sono un rischio in ogni villaggio.',
   'A Chaintrix qualcuno riconosce il re: Fersen può comprarne il silenzio. Prima di Châlons può galoppare avanti ad avvisare i cavalieri di [bouille], che a Montmédy aspetta e dà gli ordini lungo la strada.',
   'Si gioca con chi è sulla berlina, o con Bouillé che la attende. Un alleato in più. Un sospetto in più.']}};

/* personaggi disponibili per storia e tappa (0..4) */
const FAM=['io','re','regina','eli','tourzel','mt','delfino'];
const AV={
 I:[['io','rivo','re','launay','lafayette','necker','regina'],[...FAM,'fersen','lafayette'],[...FAM,'fersen','bouille'],[...FAM,'bouille'],['io','re','bouille']],
 II:[['io','rivo','re','regina','lafayette','necker'],[...FAM,'fersen','lafayette'],[...FAM,'fersen','bouille'],[...FAM,'bouille'],['io','re','bouille']],
 III:[[],[],[...FAM,'fersen'],[...FAM,'fersen','bouille'],['io','re','bouille','fersen']]};

const P={
 io:{n:'Il servitore del re',r:'Assistente personale di Luigi XVI',ty:'Personaggio inventato',
  chi:'È l’assistente personale del re: abbastanza vicino da ascoltare i suoi dubbi, abbastanza invisibile da muoversi per Parigi senza dare nell’occhio. Vive la Rivoluzione prima dall’esterno, come testimone, poi dall’interno, come complice della fuga.',
  gioco:'Nella tappa 1 viene mandato in città e si trova in mezzo alla folla. Nella tappa 2 raccoglie gli oggetti per la fuga contro il tempo; nella tappa 3 guida la carrozza, o aiuta a guidarla, scegliendo la strada ai bivi. È giocabile in tutte e tre le storie.',
  tr:'Nessuno: è lui a preparare quelli degli altri.',cur:'Non ha un nome: è un personaggio inventato per raccontare la fuga da vicino.',c:['re','rivo','fersen'],
  line:'Tenete alta la lanterna… qualcuno sta arrivando.'},
 rivo:{n:'Il rivoluzionario',r:'Uno dei capi della folla',ty:'Personaggio inventato',
  chi:'Un parigino del quartiere di Saint-Antoine, uno dei tanti che il 14 luglio guidano la folla verso la Bastiglia. Rappresenta la rabbia e le speranze della città: la paura di un colpo di forza del re e la fame per il prezzo del pane.',
  gioco:'È la prima voce della Rivoluzione che incontri. Con lui scegli se rispondere con coraggio, con prudenza o in silenzio, e la sua opinione su di te conta se un giorno dovrai parlare alla folla.',
  cur:'Porta il berretto frigio, che diventerà uno dei simboli della Rivoluzione.',c:['io','launay','necker'],line:'Alla Bastiglia! Vogliamo armi, non promesse!'},
 re:{n:'Luigi XVI',r:'Re di Francia, 34 anni nel 1789',ty:'Personaggio storico',
  chi:'Nato a Versailles nel 1754, re dal 1774 alla morte del nonno Luigi XV, sposato dal 1770 con l’arciduchessa Maria Antonietta. Timido, coscienzioso, spesso indeciso; appassionato di geografia, di carte e di serrature, che costruisce con le sue mani. Nel maggio 1789 convoca gli Stati Generali per la crisi finanziaria, ma non riesce a controllare ciò che ne segue.',
  gioco:'È la persona che servi. Dopo la marcia dell’ottobre 1789 vive alle Tuileries, di fatto sorvegliato. Profondamente religioso, è ferito dalla Costituzione civile del clero: per riavere libertà d’azione decide di raggiungere Montmédy.',
  tr:'Servitore della baronessa von Korff.',cur:'La sua passione per le serrature diventa un enigma dell’escape room: la chiave della porta segreta è chiusa in uno scrigno costruito da lui.',c:['regina','io','necker','bouille'],
  line:'Montmédy… se solo la strada fosse corta come sulla carta.'},
 launay:{n:'Bernard-René de Launay',r:'Governatore della Bastiglia',ty:'Personaggio storico',
  chi:'Nato nel 1740 proprio alla Bastiglia, dove il padre era governatore, ne ha preso il comando nel 1776. Nel luglio 1789 la vecchia fortezza custodisce pochissimi prigionieri, ma una grande scorta di polvere da sparo.',
  gioco:'Giocabile nella Storia I: vivi con lui tutta la giornata del 14 luglio, dalla trattativa del mattino alla resa del pomeriggio. La sua storia finisce con la caduta della fortezza.',
  cur:'La Bastiglia aveva otto torri circolari unite da mura spesse e un fossato.',c:['rivo','lafayette'],line:'Nessuno entra nella fortezza senza il mio ordine.'},
 lafayette:{n:'Marchese di La Fayette',r:'Comandante della Guardia Nazionale',ty:'Personaggio storico',
  chi:'Nato nel 1757, combatte giovanissimo nella guerra d’indipendenza americana con George Washington e torna in Francia come un eroe. Liberale, vuole una monarchia costituzionale. Il 15 luglio 1789 diventa comandante della Guardia Nazionale di Parigi.',
  gioco:'Nell’ottobre 1789 arriva a Versailles con la Guardia Nazionale e poi scorta la famiglia reale alle Tuileries. Da allora risponde della sua sorveglianza: per chi prepara la fuga è l’uomo da ingannare.',
  cur:'Si attribuisce a lui la coccarda tricolore: il blu e il rosso di Parigi uniti al bianco della monarchia.',c:['re','launay'],line:'La Guardia Nazionale veglia sul re. Giorno e notte.'},
 necker:{n:'Jacques Necker',r:'Ministro delle Finanze',ty:'Personaggio storico',
  chi:'Banchiere ginevrino nato nel 1732, responsabile delle finanze del regno, molto popolare tra i parigini che lo considerano l’unico capace di evitare la bancarotta.',
  gioco:'L’11 luglio 1789 il re lo licenzia. La notizia arriva a Parigi il giorno dopo e la città teme un colpo di forza: è una delle scintille della presa della Bastiglia. Il suo nome è ovunque nella folla.',
  cur:'Dopo la presa della Bastiglia il re lo richiama al governo.',c:['re','rivo'],line:'Le casse sono vuote, Sire. E Parigi lo sa.'},
 regina:{n:'Maria Antonietta',r:'Regina di Francia, 35 anni nel 1791',ty:'Personaggio storico',
  chi:'Nata a Vienna nel 1755, figlia dell’imperatrice Maria Teresa, sposa il futuro Luigi XVI a quattordici anni. È molto impopolare: la chiamano “l’Austriaca” e le attribuiscono, spesso a torto, gli sprechi della corte.',
  gioco:'Con il conte von Fersen segue da vicino i preparativi della fuga: carrozza, passaporti, cambi di cavalli. Se l’escape room va per le lunghe, si perde nei vicoli intorno al palazzo.',
  tr:'Governante delle figlie della baronessa von Korff.',cur:'La sera del 20 giugno 1791 passeggiò con i figli a Tivoli come se nulla fosse.',c:['re','fersen','eli'],
  line:'È tutto pronto. Dobbiamo solo essere puntuali.'},
 eli:{n:'Madame Élisabeth',r:'Sorella del re, 27 anni nel 1791',ty:'Personaggio storico',
  chi:'Nata nel 1764, è la sorella più giovane di Luigi XVI. Molto religiosa e riservata, rifiuta di lasciare la Francia e sceglie di restare accanto al fratello.',
  gioco:'Nell’escape room può darti un suggerimento su dove cercare: costa un po’ di tempo del timer.',
  tr:'Dama di compagnia della baronessa.',cur:'Viveva in una piccola tenuta a Montreuil, vicino a Versailles, regalo del fratello.',c:['re','regina'],
  line:'Dove va mio fratello, vado anch’io.'},
 tourzel:{n:'Madame de Tourzel',r:'Marchesa, governante dei figli del re',ty:'Personaggio storico',
  chi:'Nata nel 1749, diventa governante dei figli di Francia nel luglio 1789, quando la duchessa di Polignac lascia il paese. Segue i bambini ovunque, anche alle Tuileries.',
  gioco:'Sui documenti falsi è lei la padrona del viaggio. Nell’escape room può suggerirti dove sono i documenti, ma il tempo scorre.',
  tr:'La baronessa Anna Christina von Korff, in viaggio con due figlie e i servitori.',cur:'Il passaporto era intestato a una vera baronessa russa che viveva a Parigi.',c:['mt','delfino','regina'],
  line:'D’ora in poi chiamatemi baronessa.'},
 mt:{n:'Marie-Thérèse',r:'Figlia del re, 12 anni nel 1791',ty:'Personaggio storico',
  chi:'Nata a Versailles nel 1778, primogenita del re e della regina, chiamata “Madame Royale”. Ha vissuto la marcia su Versailles: è abbastanza grande da capire che non è un semplice viaggio.',
  gioco:'In carrozza osserva tutto e tiene d’occhio il fratello.',tr:'Prima figlia della baronessa von Korff.',
  cur:'Con il travestimento della baronessa e delle sue due figlie i bambini viaggiano senza cambiare la composizione del gruppo.',c:['delfino','tourzel','regina'],
  line:'Perché dobbiamo partire di notte?'},
 delfino:{n:'Louis-Charles, il Delfino',r:'Figlio del re, 6 anni nel 1791',ty:'Personaggio storico',
  chi:'Nato nel 1785, diventa Delfino, cioè erede al trono, nel giugno 1789, alla morte del fratello maggiore Louis-Joseph. Vivace, è affidato a Madame de Tourzel.',
  gioco:'In carrozza, vestito da bambina, ti chiede dove state andando: la tua risposta vale punti.',
  tr:'Seconda figlia della baronessa von Korff, vestito da bambina.',cur:'Gli fu detto che si trattava di una recita.',c:['mt','tourzel'],
  line:'È una recita? Allora io faccio la bambina!'},
 fersen:{n:'Axel von Fersen',r:'Conte svedese, organizzatore della fuga',ty:'Personaggio storico',
  chi:'Nato a Stoccolma nel 1755, ufficiale al servizio della Francia, ha combattuto in America come aiutante del generale Rochambeau. È legato da una profonda amicizia alla regina.',
  gioco:'Fa costruire la grande berlina, procura il passaporto, finanzia il viaggio. Travestito da cocchiere guida i fuggitivi fuori da Parigi fino a Bondy. Nella Storia alternativa II non scende a Bondy e resta a cassetta con te.',
  tr:'Cocchiere.',cur:'Il re gli chiese di non proseguire oltre Bondy per non far sospettare la presenza di uno straniero.',c:['regina','io','bouille'],
  line:'Salite, presto. A cassetta ci penso io.'},
 bouille:{n:'Marchese di Bouillé',r:'Generale, comandante delle truppe dell’Est',ty:'Personaggio storico',
  chi:'Nato nel 1739, militare esperto e fedele al re, comanda le truppe nell’Est della Francia. Nel 1790 ha represso con durezza un ammutinamento a Nancy.',
  gioco:'Aspetta il re a Montmédy, vicino al confine. Lungo la strada ha disposto reparti di cavalleria per scortare la carrozza. Se lo giochi (Storia III) dai tu gli ordini ai cavalieri lungo la strada, poi la storia prosegue con la berlina e nel finale accogli il re.',
  cur:'Montmédy era una fortezza di frontiera: da lì il re avrebbe potuto trattare con l’Assemblea da una posizione di forza.',c:['re','fersen'],
  line:'I miei cavalieri aspettano lungo la strada. Non fateli attendere.'}};
const ORDER=['io','rivo','re','launay','lafayette','necker','regina','eli','tourzel','mt','delfino','fersen','bouille'];

/* gallerie del Livello 1: per storia e tappa */
const G=(src,cap)=>({src,cap});
const PH={
 I:[[G('bast_forte','La Bastiglia e i suoi bastioni'),G('vers_notte','Versailles di notte'),G('vers_giorno','Versailles · 5 ottobre 1789'),G('vers_sacco','Versailles dopo il 6 ottobre')],
    [G('tui_giardino','Le Tuileries dai giardini'),G('tui_notte','Le Tuileries di notte'),G('tui_giorno','Il palazzo e i cortili'),G('tui_3d','Ricostruzione del palazzo'),G('tui_crepuscolo','Le Tuileries al crepuscolo'),G('consiglio','Il piano di fuga'),G('salone','Un salone del palazzo'),G('trono','La sala del trono: la porta segreta?')],
    [G('carr1','La berlina sulla strada dell’Est'),G('carr2','Sei cavalli verso Montmédy')],[G('*nebbia','Il finale')],[G('montmedy_giorno','La cittadella di Montmédy')]],
 II:[[G('vers_giorno','Versailles · 5 ottobre 1789'),G('vers_cancello','Il cancello di Versailles di notte'),G('vers_notte','Il cortile di notte')],
    [G('vers_camera_re','La camera del re'),G('vers_camera_regina','La camera della regina'),G('vers_statue','La galleria delle statue'),G('vers_specchi','La Galleria degli Specchi'),G('vers_cappella','La cappella reale'),G('trono','La sala del trono')],
    [G('carr1','La berlina sulla strada dell’Est'),G('carr2','Sei cavalli verso Montmédy')],[G('*nebbia','Il finale')],[G('montmedy_giorno','La cittadella di Montmédy')]],
 III:[[G('*vuota','Non giocata in questa storia')],[G('*vuota','Non giocata in questa storia')],[G('tui_giardino','La partenza nella notte'),G('carr1','La berlina sulla strada dell’Est'),G('carr2','Sei cavalli verso Montmédy')],[G('*nebbia','Il finale')],[G('montmedy_giorno','La cittadella di Montmédy')]]};
const RT={
 I:[[['Bastiglia','14 luglio 1789','#8a1c24'],['Versailles','5–6 ottobre 1789'],['Tuileries','la famiglia sorvegliata','#9a6f1e']],
    [['Tuileries','notte del 20 giugno 1791','#9a6f1e'],['Barriera Saint-Martin','la berlina'],['Bondy','primo cambio','#8a1c24']],
    [['Parigi','partenza','#9a6f1e'],['Meaux','bivio 1','',1],['Châlons','bivi 2 e 3','',1],['Montmédy','? ? ?','#9a6f1e']],null,[['Châlons','l’ultima città'],['Montmédy','le truppe di Bouillé','#9a6f1e']]],
 II:[[['Versailles','5 ottobre 1789','#8a1c24'],['La reggia','notte del 5–6 ottobre','#9a6f1e']],
    [['Camera del re','la chiave','#9a6f1e'],['Sala del trono','la porta segreta'],['Il cancello','la fuga','#8a1c24']],
    [['Versailles','partenza','#9a6f1e'],['Meaux','bivio 1','',1],['Châlons','bivi 2 e 3','',1],['Montmédy','? ? ?','#9a6f1e']],null,[['Châlons','l’ultima città'],['Montmédy','le truppe di Bouillé','#9a6f1e']]],
 III:[null,null,[['Bondy','Fersen resta','#8a1c24'],['Meaux','bivio 1','',1],['Châlons','bivi 2 e 3','',1],['Montmédy','? ? ?','#9a6f1e']],null,[['Châlons','l’ultima città'],['Montmédy','le truppe di Bouillé','#9a6f1e']]]};

/* i 12 finali dello schema */
const FIN={
 1:{t:'Rivoluzione fermata',g:'good',x:'Resti e parli alla folla. Qualcuno ti riconosce, ti ascolta, e la piazza si calma.',x2:'La folla ascolta il servitore del re, e la piazza si calma.',ep:'Epilogo (storia alternativa): la monarchia sopravvive e la rivoluzione si ferma.',img:'vers_giorno'},
 2:{t:'La morte del protagonista',g:'bad',x:'Resti e parli alla folla, ma nessuno ti ascolta. La piazza ti travolge.',x2:'Il servitore del re parla alla folla, ma nessuno lo ascolta: la piazza lo travolge.',ep:'Epilogo: la storia continua senza di te.',img:'vers_sacco'},
 3:{t:'Arresto all’uscita',g:'bad',x:'Hai impiegato troppo tempo. Quando finalmente esci, le guardie sono già sulla porta.',ep:'real',img:'tui_notte'},
 4:{t:'Il traditore',g:'bad',x:'Hai rivelato il piano alla guardia. La fuga è sventata prima ancora di cominciare.',ep:'real',img:'tui_notte'},
 5:{t:'Il sacrificio',g:'bad',x:'A Châlons attiri l’attenzione su di te. La carrozza riparte e ti lascia indietro: vieni arrestato al posto loro.',ep:'Epilogo: la famiglia arriva a Montmédy; tu resti prigioniero.',img:'strada'},
 6:{t:'Arresto a Compiègne',g:'bad',x:'Al primo bivio hai preso la strada sbagliata. A Compiègne la carrozza viene fermata.',ep:'real',img:'strada'},
 7:{t:'Arresto a Vitry-le-François',g:'bad',x:'Al secondo bivio hai sbagliato strada. A Vitry-le-François la famiglia viene riconosciuta.',ep:'real',img:'strada'},
 8:{t:'Arresto a Varennes',g:'bad',x:'Al terzo bivio hai preso la strada sbagliata: quella della storia reale. A Varennes-en-Argonne, verso le 23, il ponte è sbarrato e la famiglia viene fermata, a circa 50 km da Montmédy.',ep:'real',img:'strada'},
 9:{t:'Riconosciuti',g:'bad',x:'Troppi errori: alla sosta qualcuno confronta il volto del viaggiatore con quello stampato sulle monete. La famiglia viene riconosciuta e arrestata.',ep:'real',img:'strada'},
 10:{t:'Montmédy con paura',g:'good',x:'La strada era giusta, ma il viaggio è stato teso fino all’ultimo miglio. La famiglia arriva al campo dei realisti.',ep:'Epilogo (storia alternativa): il re raggiunge Montmédy ed è libero di agire.',img:'montmedy_giorno'},
 11:{t:'Il re chiama l’esercito',g:'good',x:'A Montmédy il re ascolta Bouillé e chiama a raccolta le truppe.',ep:'Epilogo (storia alternativa): inizia una guerra civile.',img:'montmedy_giorno'},
 12:{t:'Il re tratta con l’Assemblea',g:'good',x:'A Montmédy il re sceglie di trattare con l’Assemblea da una posizione di forza.',ep:'Epilogo (storia alternativa): nasce una monarchia costituzionale.',img:'montmedy_giorno'}};
const REAL_EP='Epilogo (storia reale): il 25 giugno 1791 la famiglia rientra a Parigi tra una folla silenziosa; il 10 agosto 1792 le Tuileries vengono assaltate; il 21 gennaio 1793 Luigi XVI viene giustiziato.';
const OCT_EP='Epilogo: la famiglia viene riportata a Parigi, alle Tuileries, e la storia si ricongiunge a quella reale. Nel giugno 1791 il re tenterà di nuovo la fuga.';

/* con chi si può giocare, e da dove si parte (Luigi XVI non è mai giocabile) */
const SL={
 I:{bouille:'tappa 3 · gli ordini ai cavalieri',io:'tappa 1 · la Bastiglia',rivo:'tappa 1 · la Bastiglia',launay:'tappa 1 · la Bastiglia',lafayette:'tappa 1 · Versailles, 5 ottobre',fersen:'tappa 1 · il piano di fuga',regina:'tappa 2 · le Tuileries',eli:'tappa 2 · le Tuileries',tourzel:'tappa 2 · le Tuileries',mt:'tappa 3 · la carrozza',delfino:'tappa 3 · la carrozza'},
 II:{bouille:'tappa 3 · gli ordini ai cavalieri',io:'tappa 1 · Versailles, 5 ottobre',rivo:'tappa 1 · Versailles, 5 ottobre',lafayette:'tappa 1 · Versailles, 5 ottobre',necker:'tappa 1 · il consiglio del re',fersen:'tappa 2 · la reggia',regina:'tappa 2 · la reggia',eli:'tappa 2 · la reggia',tourzel:'tappa 2 · la reggia',mt:'tappa 3 · la carrozza',delfino:'tappa 3 · la carrozza'},
 III:{io:'tappa 3 · Bondy',fersen:'tappa 3 · Bondy',regina:'tappa 3 · Bondy',eli:'tappa 3 · Bondy',tourzel:'tappa 3 · Bondy',mt:'tappa 3 · Bondy',delfino:'tappa 3 · Bondy',bouille:'tappa 4 · Montmédy'}};
const playIn=k=>Object.keys(SL).filter(s=>SL[s][k]);
