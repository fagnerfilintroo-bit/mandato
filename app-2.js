// ===== Mapa-múndi do comércio, blocos, dependência e autonomia estratégica =====
const ISO={chn:'CHN',usa:'USA',arg:'ARG',nld:'NLD',esp:'ESP',deu:'DEU',mex:'MEX',can:'CAN',ind:'IND',jpn:'JPN',kor:'KOR',rus:'RUS',chl:'CHL',sau:'SAU'};
const BLOCO={usa:'oc',can:'oc',deu:'oc',esp:'oc',nld:'oc',jpn:'oc',kor:'oc',chn:'le',rus:'le',ind:'le',sau:'le',arg:'viz',chl:'viz',mex:'viz',rw:'rw'};
const BCOR={oc:'#4f9bc9',le:'#d95a43',viz:'#58b88a',rw:'#6b7580'};
const BNOME={oc:'Ocidente (EUA, UE, Japão, Coreia, Canadá)',le:'Leste e BRICS (China, Rússia, Índia, Arábia Saudita)',viz:'Vizinhança (Argentina, Chile, México)',rw:'Demais países'};
function initDep(){const p=PW();if(!p.stake)p.stake={};if(!p.pacts)p.pacts={};if(!p.ach)p.ach={}}
const shares=f=>{const e={},m={};let te=0,tm=0;CT.forEach(c=>{te+=f.cty[c.k].exp;tm+=f.cty[c.k].imp});CT.forEach(c=>{e[c.k]=f.cty[c.k].exp/te;m[c.k]=f.cty[c.k].imp/tm});return{e,m,te,tm}};
function blocShare(sh,kind){const o={oc:0,le:0,viz:0,rw:0};CT.forEach(c=>o[BLOCO[c.k]]+=sh[kind][c.k]);return o}
// ----- autonomia estratégica -----
function autonomia(){
  initDep();const f=tf(),sh=shares(f),p=PW();
  const maxE=Math.max(...CT.filter(c=>c.k!=='rw').map(c=>sh.e[c.k])),maxM=Math.max(...CT.filter(c=>c.k!=='rw').map(c=>sh.m[c.k]));
  const stakeMax=Math.max(0,...Object.values(p.stake));
  const div=clamp(100*(1-Math.max(maxE,maxM)/.5)-stakeMax*.6,0,100);
  const ins=clamp(17+(ht('h2')?15:0)+(ht('pre')?10:0)+(ht('bio1')?10:0)+(ht('smr')?6:0)+(S.ind-40)*.4+(S.budget.ind-.7)*8,0,100);
  const tec=clamp(10+Object.keys(p.tech).length*4.2,0,100);
  const def=clamp(p.det,0,100),fin=clamp(S.cred??70,0,100);
  const t=div*.3+ins*.2+tec*.2+def*.15+fin*.15;
  return{t,div,ins,tec,def,fin,maxE,maxM,sh,f};
}
const aLabel=t=>t>=80?'Potência independente':t>=65?'Potência regional':t>=50?'Autonomia parcial':t>=30?'País vulnerável':'País dependente';
// alinhamento: diferença entre a relação com o Leste e com o Ocidente, ponderada pelo comércio
function eixo(){
  const f=tf(),sh=shares(f);let w=0,s=0,w2=0,s2=0;
  CT.forEach(c=>{const b=BLOCO[c.k];const wt=sh.e[c.k]+sh.m[c.k]+.02;if(b==='le'){w+=wt;s+=wt*rel(c.k)}else if(b==='oc'){w2+=wt;s2+=wt*rel(c.k)}});
  return{le:s/Math.max(w,.01),oc:s2/Math.max(w2,.01)};
}
// ----- pactos estratégicos -----
const PACTOS={
 fta:{n:'Acordo de livre comércio',d:'Corta tarifas dos dois lados. No Mercosul, acordos bilaterais exigem o consentimento dos sócios, e a Argentina costuma vetar.',cost:0,min:55},
 par:{n:'Parceria estratégica',d:'Cooperação política e científica. Melhora a relação e abre portas.',cost:2,min:0},
 inv:{n:'Atrair investimento direto',d:'Fábricas e infraestrutura do parceiro no país. Gera indústria, mas cria participação estrangeira e dependência.',cost:0,min:50},
 tec:{n:'Cooperação tecnológica',d:'Transferência de conhecimento. Ganha pontos de pesquisa.',cost:3,min:60}
};
A.pact=(c,t)=>{
  initDep();const p=PW(),x=PACTOS[t];if(!x||!S.tr||p.pacts[c]===S.year)return;
  if(rel(c)<x.min){S.toast=`${CN[c].n} só aceita com relação de pelo menos ${x.min}.`;return}
  if(S.treasury<x.cost)return;
  p.pacts[c]=S.year;S.treasury-=x.cost;const b=BLOCO[c];
  if(t==='fta'){
    const ok=!['arg','chl'].includes(c)&&!luck(.35+rel(c)/200)?false:true;
    if(!ok){relAll(['arg'],-2);S.toast='O Mercosul não aprovou o acordo bilateral. A Argentina vetou.';addLog(`Acordo de livre comércio com ${CN[c].n} barrado no Mercosul.`,'bad');return}
    if(typeof tradeNudge==='function')tradeNudge(c,-4);relAll([c],4);S.ind-=.3;S.elite+=1;addLog(`Acordo de livre comércio com ${CN[c].n}.`,'good')}
  else if(t==='par'){relAll([c],8);tens(c==='usa'?'eua':c==='chn'?'chn':c==='rus'?'rus':'ue',-4);addLog(`Parceria estratégica com ${CN[c].n}.`)}
  else if(t==='inv'){const st=p.stake[c]||0;p.stake[c]=st+6;S.ind+=1.2;S.treasury+=4;S.pop+=.5;relAll([c],3);addLog(`Investimento de ${CN[c].n} chega ao país. Participação estrangeira: ${f1(p.stake[c])}%.`)}
  else if(t==='tec'){p.bank+=40;relAll([c],4)}
  // rivalidade entre blocos
  if(b==='le'){const g=BLOCO.usa;relAll(['usa'],-2);tens('eua',3)}else if(b==='oc'){relAll(['chn'],-1.5);tens('chn',2.5)}
  if(c==='chn'&&t!=='par')tens('eua',3);if(c==='usa'&&t!=='par')tens('chn',3);
};
A.mission=c=>{initDep();const p=PW();if(!S.tr||p.pacts['m'+c]===S.year||S.treasury<1)return;p.pacts['m'+c]=S.year;S.treasury-=1;if(typeof tradeNudge==='function')tradeNudge(c,-1.5);relAll([c],3);addLog(`Missão comercial a ${CN[c].n}: novos contratos.`)};
A.selC=c=>{S.selC=S.selC===c?'':c};
A.wmode=k=>{S.wmode=k};
// ----- efeitos anuais -----
function depYear(){
  initDep();const p=PW(),au=autonomia(),ex=eixo(),d=ex.le-ex.oc;
  // reação dos blocos: aproximar-se de um lado esfria o outro e estimula pressão
  if(d>15){tens('eua',(d-15)*.18);relAll(['usa'],-(d-15)*.015)}
  else if(d<-15){tens('chn',(-d-15)*.18);relAll(['chn'],-(-d-15)*.015)}
  // multialinhamento
  if(rel('chn')>=58&&rel('usa')>=58&&Math.abs(d)<15){S.cred=clamp((S.cred??70)+.8,0,100);S.growthShock+=.1}
  // dependência concentrada: parceiro que compra muito tem poder de barganha
  if(au.maxE>.3){const k=CT.filter(c=>c.k!=='rw').sort((a,b)=>au.sh.e[b.k]-au.sh.e[a.k])[0].k;tens(k==='usa'?'eua':k==='chn'?'chn':'ue',(au.maxE-.3)*10)}
  // participação estrangeira dá influência
  Object.keys(p.stake).forEach(c=>{p.stake[c]=Math.max(0,p.stake[c]-.4);if(p.stake[c]>25&&BLOCO[c]==='le')tens('eua',1.5);if(p.stake[c]>25&&BLOCO[c]==='oc')tens('chn',1.5)});
  // benefício da autonomia: quem depende menos sofre menos com sanções
  if(au.t>=50&&p.sanc>0)p.sanc=Math.max(0,p.sanc-(au.t-50)*.12);
  S.growthShock+=(au.t-50)/450;
  if(au.t>=80&&!p.ach.ind){p.ach.ind=true;S.pop+=4;S.cred=clamp((S.cred??70)+5,0,100);
    modal({kind:'texto',ic:'coroa',titulo:'Potência independente',txt:'O país diversificou comércio, domina tecnologias críticas, tem dissuasão e crédito sólidos. Já consegue recusar pressões e escolher parceiros sem depender de nenhum. É um feito de décadas.'})}
  else if(au.t>=65&&!p.ach.reg){p.ach.reg=true;S.pop+=2;addLog('O país é reconhecido como potência regional.','good')}
}
const _eyD=endYear;
endYear=function(){const r=_eyD.apply(this,arguments);if(!S.over)depYear();return r};
// ----- eventos de coerção econômica -----
const _ge=GEV.length;
GEV.push(
 {id:'coerc_chn',w:()=>{const a=autonomia();return (a.sh.e.chn>.2?1:0)*(PW().geo.tens.chn/20+(rel('chn')<50?1.5:0))},mk:()=>({ic:'queda',t:'China suspende compras de carne e soja',txt:`A China absorve ${f0(autonomia().sh.e.chn*100)}% das nossas exportações de bens. Pequim alega problemas sanitários e atrasa os embarques, como forma de pressão política.`,op:[
   {t:'Fazer concessões políticas e restabelecer a compra',f:()=>{relAll(['chn'],8);tens('chn',-12);relAll(['usa'],-3);S.elite+=1;S.pop-=.5}},
   {t:'Abrir novos mercados às pressas (-4 bi)',f:()=>{S.treasury-=4;['ind','arg','sau','mex'].forEach(c=>{if(typeof tradeNudge==='function')tradeNudge(c,-2)});relAll(['ind','sau'],4);S.pop-=1.5;tens('chn',3)}},
   {t:'Retaliar contra produtos chineses',f:()=>{if(typeof tradeNudge==='function')tradeNudge('chn',4);tens('chn',14);relAll(['chn'],-8);S.pop+=1;S.elite-=2}}]})},
 {id:'bloc_yuan',w:()=>.8,mk:()=>({ic:'moeda',t:'Pequim propõe comércio em yuan e banco dos BRICS',txt:'A China oferece liquidar parte do comércio em yuan e financiar obras pelo banco dos BRICS. Washington vê o gesto como desafio ao dólar.',op:[
   {t:'Aderir (financiamento e menos dependência do dólar)',f:()=>{relAll(['chn','rus','ind'],5);relAll(['usa'],-6);tens('eua',12);S.treasury+=8;S.debt+=8;PW().bank+=10}},
   {t:'Aderir só ao banco, sem abandonar o dólar',f:()=>{relAll(['chn','ind'],3);relAll(['usa'],-2);tens('eua',4);S.treasury+=4;S.debt+=4}},
   {t:'Recusar e manter o dólar',f:()=>{relAll(['usa'],3);relAll(['chn'],-3);S.cred=clamp((S.cred??70)+1,0,100)}}]})},
 {id:'bloc_eua',w:()=>.8,mk:()=>({ic:'papel',t:'Washington oferece acordo de segurança e tecnologia',txt:'Os EUA propõem acesso a tecnologia e crédito em troca do afastamento da China em setores como 5G e infraestrutura crítica.',op:[
   {t:'Aceitar e excluir fornecedores chineses',f:()=>{relAll(['usa','jpn','kor'],6);relAll(['chn'],-8);tens('chn',14);PW().bank+=25;S.cred=clamp((S.cred??70)+2,0,100)}},
   {t:'Aceitar só a parte tecnológica',f:()=>{relAll(['usa'],3);relAll(['chn'],-2);tens('chn',4);PW().bank+=10}},
   {t:'Recusar: o Brasil não escolhe lados',f:()=>{relAll(['usa','chn'],-1);S.cred=clamp((S.cred??70)+1,0,100);S.pop+=.5}}]})}
);
// ----- mapa-múndi -----
function worldSvg(f,mode){
  const sh=shares(f),W=720,H=300,get=k=>mode==='imp'?sh.m[k]:sh.e[k],mx=Math.max(...CT.filter(c=>c.k!=='rw').map(c=>get(c.k)),.01);
  const byIso={};Object.keys(ISO).forEach(k=>byIso[ISO[k]]=k);
  const colOf=k=>{
    if(mode==='rel'){const r=rel(k);return r<40?'#d95a43':r<55?'#e3ab3c':'#58b88a'}
    if(mode==='bloc')return BCOR[BLOCO[k]];
    return mode==='imp'?'#4f9bc9':'#e3ab3c'};
  const opOf=k=>mode==='rel'||mode==='bloc'?.85:clamp(.3+get(k)/mx*.7,.3,1);
  const rwv=get('rw'),rwOp=mode==='bloc'||mode==='rel'?.18:clamp(.1+rwv*.5,.1,.2);
  let paths='';
  Object.keys(WMAP).forEach(i=>{
    const k=byIso[i];
    if(i==='BRA')paths+=`<path d="${WMAP[i]}" fill="#58b88a" stroke="#0a1419" stroke-width=".5"/>`;
    else if(k)paths+=`<g data-act="selC" data-arg="${k}" style="cursor:pointer"><path d="${WMAP[i]}" fill="${colOf(k)}" fill-opacity="${opOf(k)}" stroke="${S.selC===k?'#fff':'#0a1419'}" stroke-width="${S.selC===k?1.4:.5}"/></g>`;
    else paths+=`<path d="${WMAP[i]}" fill="${mode==='bloc'||mode==='rel'?'#6b7580':(mode==='imp'?'#4f9bc9':'#e3ab3c')}" fill-opacity="${rwOp}" stroke="#0a1419" stroke-width=".4"/>`;
  });
  const b=WCEN.BRA;let arcs='',dots='';
  CT.filter(c=>c.k!=='rw').sort((a,c)=>get(c.k)-get(a.k)).forEach((c,idx)=>{
    const t=WCEN[ISO[c.k]];if(!t)return;const v=get(c.k),w=clamp(v/mx*5,.6,5);
    if(idx<9){const mxp=(b[0]+t[0])/2,myp=Math.min(b[1],t[1])-Math.abs(b[0]-t[0])*.28-12;
      arcs+=`<path d="M${b[0]},${b[1]} Q${mxp},${myp} ${t[0]},${t[1]}" fill="none" stroke="${mode==='imp'?'#8fc4e8':'#ffd37a'}" stroke-width="${w.toFixed(1)}" stroke-opacity=".55" stroke-linecap="round"/>`}
    dots+=`<g data-act="selC" data-arg="${c.k}" style="cursor:pointer"><circle cx="${t[0]}" cy="${t[1]}" r="${(2.5+Math.sqrt(v/mx)*7).toFixed(1)}" fill="${mode==='rel'?colOf(c.k):mode==='bloc'?BCOR[BLOCO[c.k]]:'#fff'}" fill-opacity=".9" stroke="#0a1419" stroke-width="1"/><text x="${t[0]}" y="${t[1]+3}" font-size="7.5" font-weight="700" text-anchor="middle" fill="#0a1419" style="pointer-events:none">${ISO[c.k]}</text></g>`;
  });
  return `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Mapa-múndi do comércio" style="background:#0a1419;border-radius:8px;border:1px solid var(--line)">${paths}${arcs}${dots}<circle cx="${b[0]}" cy="${b[1]}" r="6" fill="#58b88a" stroke="#fff" stroke-width="1.5"/><text x="${b[0]}" y="${b[1]+18}" font-size="9" font-weight="700" text-anchor="middle" fill="#fff">AURORA</text></svg>`;
}
function mMapa(f){
  initDep();S.wmode=S.wmode||'exp';const mode=S.wmode,sh=shares(f),get=k=>mode==='imp'?sh.m[k]:sh.e[k];
  const modes=[['exp','Quem compra de nós'],['imp','De quem compramos'],['rel','Relações'],['bloc','Blocos']];
  const list=CT.slice().sort((a,b)=>get(b.k)-get(a.k)),mxv=Math.max(...list.map(c=>get(c.k)),.01);
  const tot=mode==='imp'?f.gm:f.gx;
  const val=c=>mode==='imp'?f.cty[c.k].imp:f.cty[c.k].exp;
  const legend=mode==='rel'?`<div class="row small" style="gap:12px"><span><b style="color:#58b88a">■</b> relação boa (55+)</span><span><b style="color:#e3ab3c">■</b> regular</span><span><b style="color:#d95a43">■</b> tensa (&lt;40)</span></div>`
   :mode==='bloc'?`<div class="small">${Object.keys(BNOME).map(k=>`<div><b style="color:${BCOR[k]}">■</b> ${BNOME[k]}</div>`).join('')}</div>`
   :`<div class="row small" style="gap:8px;align-items:center"><span>Menos</span><span style="display:inline-block;width:110px;height:10px;border-radius:5px;background:linear-gradient(90deg,${mode==='imp'?'#4f9bc955,#4f9bc9':'#e3ab3c55,#e3ab3c'})"></span><span>Mais</span><span class="mute">As linhas mostram os maiores parceiros. O tom nos demais países vem do total de "Demais".</span></div>`;
  const rows=list.map(c=>{const v=val(c),s=get(c.k),sel=S.selC===c.k;
    return `<div data-act="selC" data-arg="${c.k}" style="cursor:pointer;padding:3px 0;${sel?'background:var(--surf);border-radius:6px':''}"><div class="row small" style="flex-wrap:nowrap;gap:6px;justify-content:space-between"><span style="display:flex;gap:6px;align-items:center;min-width:0"><b style="color:${mode==='bloc'?BCOR[BLOCO[c.k]]:c.c}">■</b><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${c.n}</span></span><span class="mono">US$ ${f1(v)} bi · ${f1(s*100)}%</span></div><div class="bar" style="height:5px"><div style="width:${s/mxv*100}%;background:${mode==='imp'?'#4f9bc9':c.c}"></div></div></div>`}).join('');
  return `<div class="pills">${modes.map(([k,n])=>`<button class="${mode===k?'on':''}" data-act="wmode" data-arg="${k}">${n}</button>`).join('')}</div>
   ${worldSvg(f,mode)}<div class="panel" style="margin-top:6px">${legend}</div>
   <div class="panel"><b>${mode==='imp'?'Nossos fornecedores':'Nossos compradores'}</b> <span class="small mute">· total de bens US$ ${f1(tot)} bi · toque num país para ver detalhes e agir</span>${rows}</div>${cardC(f,sh)}`;
}
function cardC(f,sh){
  const k=S.selC;if(!k||!CN[k])return '';initDep();const p=PW(),c=CN[k],r=rel(k),pa=p.pacts;
  const tk=k==='usa'?'eua':k==='chn'?'chn':k==='rus'?'rus':k==='arg'?'arg':null;
  const bt=(t,l)=>{const x=PACTOS[t],dis=pa[k]===S.year||r<x.min||S.treasury<x.cost||k==='rw';return `<button data-act="pact" data-arg="${k}" data-arg2="${t}" ${dis?'disabled':''} title="${x.d}">${l}</button>`};
  return `<div class="panel hi"><div class="row" style="justify-content:space-between"><b>${c.n}</b><span class="tag">${BNOME[BLOCO[k]].split(' (')[0]}</span></div>
   <div class="grid2 small mono"><div>Compra de nós: US$ ${f1(f.cty[k].exp)} bi (${f1(sh.e[k]*100)}%)</div><div>Vende a nós: US$ ${f1(f.cty[k].imp)} bi (${f1(sh.m[k]*100)}%)</div><div>Tarifa deles: ${f1(c.t0+S.tr.th[k])}%</div><div>Relação: ${f0(r)}/100</div>${tk&&p.geo.tens[tk]!==undefined?`<div>Tensão: ${f0(p.geo.tens[tk])}/100</div>`:''}${p.stake[k]?`<div>Participação estrangeira: ${f1(p.stake[k])}%</div>`:''}</div>
   ${k!=='rw'?`<div class="row" style="margin-top:6px">${bt('fta','Livre comércio')}${bt('par','Parceria (-2 bi)')}${bt('inv','Atrair investimento')}${bt('tec','Tecnologia (-3 bi)')}<button data-act="mission" data-arg="${k}" ${pa['m'+k]===S.year||S.treasury<1?'disabled':''}>Missão comercial (-1 bi)</button></div><p class="small mute" style="margin:4px 0 0">Cada passo em direção a um bloco é lido pelo outro. A relação mínima para livre comércio é 55 e, no Mercosul, a Argentina pode vetar.</p>`:''}</div>`;
}
function mDep(f){
  const a=autonomia(),ex=eixo(),d=ex.le-ex.oc,be=blocShare(a.sh,'e'),bm=blocShare(a.sh,'m'),p=PW();
  const row=(n,v,t)=>`<div class="small" style="margin:6px 0"><div class="row" style="justify-content:space-between"><span>${n}</span><b class="mono">${f0(v)}</b></div>${bar(v,v<35?'#d9534f':v<60?'#e3ab3c':'#58b88a')}<span class="mute">${t}</span></div>`;
  const stack=(b)=>`<div class="seats" style="height:20px">${Object.keys(b).map(k=>`<div style="width:${b[k]*100}%;background:${BCOR[k]}" title="${BNOME[k]}">${b[k]>.12?f0(b[k]*100)+'%':''}</div>`).join('')}</div>`;
  const pos=clamp(50+d*1.2,2,98);
  return `<div class="kpis" style="grid-template-columns:repeat(auto-fit,minmax(130px,1fr))">${kp('Autonomia',f0(a.t)+'/100',aLabel(a.t))}${kp('Maior comprador',f0(a.maxE*100)+'%','>30% dá poder de barganha')}${kp('Maior fornecedor',f0(a.maxM*100)+'%','')}</div>
  <div class="panel"><b>Qual lado o Brasil escolheu</b><div style="position:relative;height:26px;margin:8px 0 4px;background:linear-gradient(90deg,#4f9bc9,#6b7580 50%,#d95a43);border-radius:13px"><div style="position:absolute;left:${pos}%;top:-3px;width:6px;height:32px;background:#fff;border-radius:3px;transform:translateX(-3px)"></div></div>
   <div class="row small" style="justify-content:space-between"><span>Ocidente ${f0(ex.oc)}</span><span class="mute">${Math.abs(d)<15?'Multialinhado':d>0?'Inclinado ao Leste':'Inclinado ao Ocidente'}</span><span>Leste ${f0(ex.le)}</span></div>
   <p class="small mute" style="margin:6px 0 0">Na vida real, aproximar-se da China gera pressão de Washington (tarifas, sanções e vetos tecnológicos) e o contrário também. Ficar nos dois lados rende crédito e crescimento, mas exige cuidado com cada gesto. Mude a postura em <b>Poder › Geopolítica</b> e faça pactos com cada país aqui no mapa.</p></div>
  <div class="panel"><b>Quem compra de nós, por bloco</b>${stack(be)}<b style="display:block;margin-top:8px">De quem compramos</b>${stack(bm)}<div class="small" style="margin-top:6px">${Object.keys(BNOME).map(k=>`<div><b style="color:${BCOR[k]}">■</b> ${BNOME[k]}</div>`).join('')}</div></div>
  <div class="panel"><b>Componentes da autonomia</b>
   ${row('Diversificação comercial',a.div,'Nenhum parceiro deve passar de 30% do que vendemos ou compramos. Participação estrangeira alta também pesa.')}
   ${row('Insumos essenciais',a.ins,'O Brasil importa cerca de 85% dos fertilizantes e boa parte do diesel. Hidrogênio verde, pré-sal, biotecnologia e indústria elevam o índice.')}
   ${row('Tecnologia própria',a.tec,'Semicondutores, ímãs, IA e reatores. Cada avanço em Poder › Ciência sobe o índice.')}
   ${row('Defesa e dissuasão',a.def,'Cresce com orçamento e programas militares.')}
   ${row('Finanças e crédito',a.fin,'Confiança dos credores: depende de dívida, inflação e do respeito às regras.')}</div>
  <div class="panel small"><b>Pontos de estrangulamento reais</b><p class="mute" style="margin:4px 0 0">Fertilizantes (85% importados, sobretudo Rússia, China e Canadá). Semicondutores e eletrônicos (US$ 14 bi por ano, quase tudo da Ásia). Medicamentos e insumos farmacêuticos (US$ 15 bi). Diesel e derivados (cerca de 25% do consumo). Terras raras refinadas (a China refina cerca de 90% do mundo). Quem controla esses fluxos pode apertar o Brasil em crises.</p></div>
  <div class="panel small"><b>Como virar potência independente</b><p class="mute" style="margin:4px 0 0">É um caminho de décadas: diversificar compradores sem romper com ninguém, investir em ciência e processamento de minerais, reduzir a dependência de insumos, manter a economia estável e ter dissuasão crível. Com autonomia acima de 50 você resiste melhor a sanções e cresce um pouco mais. Acima de 65 é potência regional, acima de 80, independente. ${p.ach.ind?'<b class="up">Você já chegou lá.</b>':''}</p></div>`;
}
// nova tela Mundo com as abas Mapa e Autonomia
viewMundo=function(){
  const f=tf();S.mtab=S.mtab||'mapa';
  const tabs=[['mapa','Mapa-múndi'],['dep','Autonomia'],['resumo','Resumo'],['paises','Países'],['vendemos','Vendemos'],['compramos','Compramos'],['estoques','Estoques'],['solo','Solo']];
  const body={mapa:mMapa,dep:mDep,resumo:mResumo,paises:mPaises,vendemos:mVendemos,compramos:mCompramos,estoques:mEstoques,solo:mSolo}[S.mtab](f);
  return `<h2>Mundo</h2><p class="small mute">Comércio exterior de Aurora, calibrado no Brasil de 2025. Valores em US$ bilhões, na escala do Brasil real (PIB de cerca de US$ 2,3 tri).</p>
  <div class="pills">${tabs.map(([k,n])=>`<button class="${S.mtab===k?'on':''}" data-act="mtab" data-arg="${k}">${n}</button>`).join('')}</div>${body}`;
};
const _pkD=pjKey;pjKey=function(){return _pkD()+(S.pw&&S.pw.stake?JSON.stringify(S.pw.stake):'')};
// ===== Jogabilidade: painel do que acontece, tutorial, dificuldade, metas, efeitos defasados, orçamento com emendas e mais eventos =====
// ----- dificuldade -----
const DIFFS={facil:['Tranquilo','Mais caixa e popularidade, juros mais brandos. Bom para aprender.'],normal:['Normal','Equilíbrio calibrado nos dados reais.'],real:['Realista','Menos folga: crises mais duras e o caixa aperta rápido.']};
A.setDiff=k=>{setup.diff=k};
const _vsD=viewSetup;
viewSetup=function(){
  const d=setup.diff||'normal',h=_vsD();
  const box=`<h2>3. Dificuldade</h2><div class="panel"><div class="pills">${Object.keys(DIFFS).map(k=>`<button class="${d===k?'on':''}" data-act="setDiff" data-arg="${k}">${DIFFS[k][0]}</button>`).join('')}</div><p class="small mute" style="margin:2px 0 0">${DIFFS[d][1]}</p></div>`;
  return h.replace('<div style="margin-top:14px"><button class="pri"',box+'<div style="margin-top:14px"><button class="pri"');
};
const _ngX=newGame;
newGame=function(){
  const r=_ngX.apply(this,arguments);const d=(typeof setup!=='undefined'&&setup.diff)||'normal';S.diff=d;
  if(d==='facil'){S.treasury+=30;S.pop=clamp(S.pop+6,0,100);S.cred=clamp((S.cred??70)+5,0,100)}
  if(d==='real'){S.treasury=Math.max(10,S.treasury-20);S.pop=clamp(S.pop-4,0,100)}
  S.lag=[];S.goals=null;S.leg=0;S.tut=0;S.noSecret=false;
  newGoals();
  if(!(typeof localStorage!=='undefined'&&tutSeen()))tutStart();
  return r;
};
const tutSeen=()=>{try{return localStorage.getItem('mandato_tut')==='1'}catch(e){return false}};
// ----- tutorial em passos -----
const TUT=[
 ['livro','Bem-vindo ao Mandato','Você governa a República de Aurora, que tem a mesma economia e o mesmo mapa do Brasil. Não existe resposta certa: cada decisão tem custo e benefício, e tudo se liga. Corte uma verba e o povo reclama nas redes. Aproxime-se da China e os EUA reagem.'],
 ['moeda','O que olhar primeiro','Na aba Mapa, o painel "O que está acontecendo" lista o que pede sua atenção agora, do mais urgente ao menos. Os números de cima são PIB, caixa, dívida, inflação e popularidade. O caixa e a dívida mandam: dívida acima de 180% do PIB é calote.'],
 ['papel','Como se decide','Gabinete: orçamento e impostos. Congresso: leis, PECs e coalizão. Mundo: comércio e mapa-múndi. Poder: ciência, defesa, geopolítica e minerais. Povo: o humor dos grupos. Quase tudo que você muda aparece como notícia e reação das redes.'],
 ['sol','O tempo','O relógio corre dia a dia. Use ▶ para ver as mudanças aos poucos ou "Pular para o fim do ano". Eventos param o tempo e pedem uma escolha. Reformas e obras têm efeito lento: parte vem no mesmo ano e parte nos anos seguintes.'],
 ['coroa','Metas do mandato','A cada mandato você recebe três metas, como reduzir o desemprego ou a dívida. Cumpri-las dá prestígio. Falhar custa popularidade. Se travar, abra a ajuda no painel a qualquer momento.']
];
function tutStart(){S.tut=0;tutPush()}
function tutPush(){if(S.tut>=TUT.length){try{localStorage.setItem('mandato_tut','1')}catch(e){}return}const t=TUT[S.tut];modal({kind:'texto',tut:true,ic:t[0],titulo:`${t[1]} (${S.tut+1}/${TUT.length})`,txt:t[2]})}
const _clT=A.close;
A.close=()=>{const m=S&&S.modals[0];const was=m&&m.tut;_clT();if(was&&S&&!S.over){S.tut++;tutPush()}};
A.help=()=>{tutStart()};
A.goto=k=>{S.tab=k};
// ----- metas de mandato -----
const GOALS=[
 {id:'unemp',t:'Levar o desemprego abaixo de 7%',chk:()=>S.unemp<7,val:()=>f1(S.unemp)+'%'},
 {id:'debt',t:'Reduzir a dívida a menos de 70% do PIB',chk:()=>S.debt/S.pib<.7,val:()=>f0(S.debt/S.pib*100)+'%'},
 {id:'infl',t:'Manter a inflação abaixo de 4,5%',chk:()=>S.infl<4.5,val:()=>f1(S.infl)+'%'},
 {id:'pop',t:'Fechar o mandato com popularidade acima de 55%',chk:()=>S.pop>55,val:()=>f0(S.pop)+'%'},
 {id:'saude',t:'Elevar o índice de saúde a 72 ou mais',chk:()=>S.idx.saude>=72,val:()=>f0(S.idx.saude)},
 {id:'educ',t:'Elevar o índice de educação a 76 ou mais',chk:()=>S.idx.educ>=76,val:()=>f0(S.idx.educ)},
 {id:'seg',t:'Elevar o índice de segurança a 70 ou mais',chk:()=>S.idx.seg>=70,val:()=>f0(S.idx.seg)},
 {id:'pib',t:'Crescer o PIB em mais de 12% no mandato',chk:()=>S.pib>=S.goalsPib*1.12,val:()=>'+'+f1((S.pib/S.goalsPib-1)*100)+'%'},
 {id:'scand',t:'Terminar o mandato com escândalo abaixo de 8',chk:()=>S.scandal<8,val:()=>f0(S.scandal)},
 {id:'aut',t:'Elevar a autonomia estratégica a 40 ou mais',chk:()=>typeof autonomia==='function'&&autonomia().t>=40,val:()=>typeof autonomia==='function'?f0(autonomia().t):'-'},
 {id:'amb',t:'Elevar o índice ambiental a 70 ou mais',chk:()=>S.idx.amb>=70,val:()=>f0(S.idx.amb)}
];
function newGoals(){
  const ids=GOALS.map(g=>g.id).filter(id=>!(S.goals&&S.goals.ids.includes(id))).sort(()=>Math.random()-.5);
  const cur=ids.filter(id=>!GOALS.find(g=>g.id===id).chk()).slice(0,3);
  while(cur.length<3&&ids.length)cur.push(ids.shift());
  S.goals={ids:[...new Set(cur)].slice(0,3),start:S.year,end:S.year+4,done:[]};S.goalsPib=S.pib;
}
const gOf=id=>GOALS.find(g=>g.id===id);
function goalsYear(){
  const g=S.goals;if(!g||S.over||S.year<g.end)return;
  const ok=g.ids.filter(id=>gOf(id).chk()),bad=g.ids.filter(id=>!gOf(id).chk());
  S.leg=(S.leg||0)+ok.length*10-bad.length*3;S.pop=clamp(S.pop+ok.length*1.5-bad.length*1,0,100);
  if(ok.length===3)S.cred=clamp((S.cred??70)+3,0,100);
  addLog(`Metas do mandato: ${ok.length} de 3 cumpridas.`,ok.length>=2?'good':'bad');
  modal({kind:'texto',ic:'papel',titulo:`Balanço do mandato ${g.start} a ${g.end}`,txt:`Cumpridas: ${ok.map(i=>gOf(i).t).join('; ')||'nenhuma'}. Não cumpridas: ${bad.map(i=>gOf(i).t).join('; ')||'nenhuma'}. Prestígio acumulado: ${S.leg}.`});
  newGoals();
}
// ----- efeitos defasados das leis -----
const LAGK=k=>k.startsWith('i.')||k==='ind'||k==='unemp'||k==='infl';
function lagSplit(snap,nome){
  const d=numDiff(snap);if(!S.lag)S.lag=[];
  Object.keys(d).forEach(k=>{if(!LAGK(k))return;const v=d[k],hold=v*.6;
    if(k.startsWith('i.'))S.idx[k.slice(2)]-=hold;else S[k]-=hold;
    S.lag.push({k,v:hold/3,n:3,nome})});
}
function lagYear(){
  if(!S.lag||!S.lag.length)return;
  S.lag.forEach(x=>{if(x.k.startsWith('i.'))S.idx[x.k.slice(2)]+=x.v;else S[x.k]+=x.v;x.n--});
  S.lag=S.lag.filter(x=>x.n>0);
}
LEIS.forEach(l=>{if(l.lagged)return;l.lagged=true;const f0e=l.ef;l.ef=()=>{const s=numSnap();f0e();lagSplit(s,l.nome)}});
PECCAT.forEach(p=>{if(p.lagged)return;p.lagged=true;const f0e=p.ef;p.ef=()=>{const s=numSnap();f0e();lagSplit(s,p.nome)};if(p.id==='emendas'){const f1e=p.ef;p.ef=()=>{f1e();S.noSecret=true}}});
// ----- Lei Orçamentária: emendas -----
function loaModal(){
  if(S.over||S.regime==='ditadura'||S.regime==='monarquia')return;
  const pool=Math.max(2,Math.round(S.pib*.0045*10)/10),sec=!S.noSecret;
  const nome=S.regime==='aristocracia'?'As casas':S.regime==='presidencialismo'?'O Congresso':'O Parlamento';
  const rel=(inc,d)=>S.parties.forEach(p=>{if(!p.player&&(inc===undefined||inCoal(p)===inc))p.rel=clamp(p.rel+d,0,100)});
  const op=[
   {t:`Liberar as emendas da base (-${f1(pool)} bi)`,f:()=>{S.treasury-=pool;rel(true,8);rel(false,2);S.scandal+=1;S.ind+=.1}},
   {t:'Condicionar a obras com transparência total (-'+f1(pool)+' bi)',f:()=>{S.treasury-=pool;rel(true,3);rel(false,1);S.pop+=.6;S.idx.infra+=1;S.scandal=Math.max(0,S.scandal-1.5)}},
   {t:'Contingenciar parte das emendas e segurar o caixa',f:()=>{S.treasury+=pool*.3;rel(true,-7);rel(false,-4);S.pop+=.3}}
  ];
  if(sec)op.push({t:`Emendas de relator, em sigilo (-${f1(pool*1.5)} bi)`,f:()=>{S.treasury-=pool*1.5;rel(undefined,13);S.scandal+=7;S.pop-=.8;if(S.feed)postNews('Imprensa denuncia emendas de relator sem identificação de autores.',-1,'Notícia')}});
  modal({kind:'evento',ev:{ic:'papel',t:'Lei Orçamentária do ano',txt:`${nome} aprovou a LOA e pede ${f1(pool)} bi (cerca de 0,45% do PIB) em emendas, como no Brasil real, onde elas passam de R$ 40 bi por ano. O que você faz com elas decide a relação da base e o clima de escândalo.`,op}});
}
// ----- novos eventos -----
EVENTOS2.push(
 {id:'apagao',ic:'queda',t:'Apagão atinge várias capitais',txt:'Uma falha em linhas de transmissão deixou milhões sem luz por horas. A indústria perdeu produção e o povo está furioso.',cond:()=>S.idx.infra<65,w:1.2,op:[
   {t:'Investir em transmissão e reservas (-12 bi)',f:()=>{S.treasury-=12;S.idx.infra+=4;S.pop+=1}},{t:'Responsabilizar a concessionária e multar',f:()=>{S.pop+=1;S.elite-=2;S.scandal+=1}},{t:'Esperar passar',f:()=>{S.pop-=4;S.ind-=.6}}]},
 {id:'enchente',ic:'gota',t:'Enchentes devastam o Sul',txt:'Chuvas extremas inundaram cidades e a produção agrícola. Há milhares de desabrigados.',cond:()=>true,w:1,op:[
   {t:'Socorro federal e reconstrução (-20 bi)',f:()=>{S.treasury-=20;S.pop+=3;S.idx.saude+=1;ufIn(u=>u.reg==='sul',u=>{u.hum+=3;u.gov.rel=clamp(u.gov.rel+5,0,100)})}},{t:'Liberar crédito e deixar o estado agir',f:()=>{S.treasury-=6;S.pop-=2;ufIn(u=>u.reg==='sul',u=>{u.hum-=3})}}]},
 {id:'queimadas',ic:'sol',t:'Temporada de queimadas e fumaça',txt:'Focos de incêndio cobrem a Amazônia e o Pantanal. A fumaça chega às grandes cidades e a imprensa estrangeira cobra o governo.',cond:()=>true,w:1,op:[
   {t:'Reforçar brigadas e fiscalização (-8 bi)',f:()=>{S.treasury-=8;S.idx.amb+=4;S.pop+=1;S.cred=clamp((S.cred??70)+1,0,100)}},{t:'Minimizar e culpar a seca',f:()=>{S.idx.amb-=5;S.pop-=2;S.cred=clamp((S.cred??70)-2,0,100);S.elite+=1}}]},
 {id:'dengue',ic:'cruz',t:'Epidemia de dengue',txt:'Os casos explodiram no verão e os pronto-socorros lotaram.',cond:()=>S.idx.saude<75,w:1.2,op:[
   {t:'Mutirão de vacinação e controle do mosquito (-8 bi)',f:()=>{S.treasury-=8;S.idx.saude+=4;S.pop+=2}},{t:'Orientar só pela mídia',f:()=>{S.pop-=3;S.epi=1.04}}]},
 {id:'cambio',ic:'queda',t:'Dólar dispara e o real desaba',txt:'Uma fuga de capitais encareceu importados e a inflação voltou a assustar.',cond:()=>(S.cred??70)<70||S.debt/S.pib>.85,w:1.3,op:[
   {t:'Vender reservas e segurar o câmbio (-10 bi)',f:()=>{S.treasury-=10;S.infl-=.4;S.cambio=Math.max(.8,(S.cambio||1)-.08)}},{t:'Deixar flutuar',f:()=>{S.infl+=.7;S.pop-=2;S.ind+=.4}},{t:'Anunciar ajuste fiscal para acalmar o mercado',f:()=>{S.cred=clamp((S.cred??70)+3,0,100);S.pop-=2;S.elite+=2}}]},
 {id:'fakenews',ic:'papel',t:'Deepfake do presidente viraliza',txt:'Um vídeo falso mostra você dizendo algo escandaloso. Milhões compartilham antes da checagem.',cond:()=>true,w:1,op:[
   {t:'Pedir remoção à Justiça e às plataformas',f:()=>{S.pop-=.5;S.scandal+=1;ideoAct(-1,'Pediu remoção de vídeo')}},{t:'Responder com transparência nas redes',f:()=>{S.pop+=1;S.scandal=Math.max(0,S.scandal-2)}},{t:'Ignorar',f:()=>{S.pop-=3;S.scandal+=3}}]},
 {id:'professores',ic:'livro',t:'Greve nacional de professores',txt:'Escolas fechadas exigem piso salarial e reajuste.',cond:()=>S.budget.educ<1,w:1.2,op:[
   {t:'Conceder reajuste (-10 bi)',f:()=>{S.treasury-=10;S.idx.educ+=3;S.pop+=2}},{t:'Negociar parcelado',f:()=>{S.treasury-=4;S.pop-=.5}},{t:'Cortar o ponto dos grevistas',f:()=>{S.pop-=5;S.idx.educ-=2;ideoAct(3,'Cortou o ponto de professores',5)}}]},
 {id:'facca',ic:'punho',t:'Facção ordena ataques em várias cidades',txt:'Ônibus queimados e toque de recolher imposto por criminosos. O pânico cresce.',cond:()=>S.idx.seg<65,w:1.3,op:[
   {t:'Operação conjunta das polícias e das Forças Armadas (-8 bi)',f:()=>{S.treasury-=8;S.idx.seg+=5;S.mil+=2;S.pop+=2}},{t:'Deixar os governadores resolverem',f:()=>{S.pop-=4;S.idx.seg-=3}},{t:'Decretar estado de defesa',f:()=>{S.mil+=4;S.pop-=2;S.idx.seg+=4;ideoAct(5,'Decretou estado de defesa',8)}}]},
 {id:'fuga',ic:'queda',t:'Fuga de cérebros preocupa cientistas',txt:'Pesquisadores e engenheiros estão indo para o exterior atrás de salários melhores.',cond:()=>S.budget.ind<.9,w:1,op:[
   {t:'Bolsas e programa de retorno (-6 bi)',f:()=>{S.treasury-=6;if(S.pw)S.pw.bank+=15;S.idx.educ+=1}},{t:'Deixar o mercado decidir',f:()=>{if(S.pw)S.pw.bank=Math.max(0,S.pw.bank-10)}}]},
 {id:'bancarios',ic:'moeda',t:'Banco privado quebra e provoca corrida',txt:'Um banco médio quebrou e o pânico se espalhou entre correntistas.',cond:()=>S.debt/S.pib>.8||S.infl>8,w:1,op:[
   {t:'Socorrer com recursos públicos (-18 bi)',f:()=>{S.treasury-=18;S.elite+=3;S.pop-=2}},{t:'Acionar o fundo garantidor e deixar o banco falir',f:()=>{S.treasury-=6;S.pop-=1;S.elite-=1}}]},
 {id:'safra',ic:'sol',t:'Supersafra e preços em queda',txt:'A colheita recorde derrubou os preços do grão. O campo pede ajuda e a inflação de alimentos cede.',cond:()=>true,w:1,op:[
   {t:'Comprar estoques e sustentar preços (-9 bi)',f:()=>{S.treasury-=9;S.elite+=2;ufIn(u=>u.agro>60,u=>{u.hum+=1.5})}},{t:'Deixar o mercado ajustar',f:()=>{S.infl-=.4;S.pop+=1;S.elite-=1}}]},
 {id:'refugiados',ic:'cruz',t:'Onda de refugiados na fronteira Norte',txt:'Milhares de pessoas cruzam a fronteira fugindo da crise no país vizinho.',cond:()=>true,w:1,op:[
   {t:'Acolher e interiorizar (-7 bi)',f:()=>{S.treasury-=7;S.pop-=.5;S.cred=clamp((S.cred??70)+2,0,100);S.unemp-=.1}},{t:'Fechar a fronteira',f:()=>{S.mil+=3;S.pop+=1;S.cred=clamp((S.cred??70)-2,0,100)}}]},
 {id:'pensao',ic:'papel',t:'Aposentados fazem passeata em Brasília',txt:'Milhares de idosos exigem reajuste e criticam a demora nas filas do INSS.',cond:()=>ratioOf('previd')<1,w:1.2,op:[
   {t:'Reajustar benefícios (+0,2% do PIB)',f:()=>{setBudget('previd',S.budget.previd+.2);S.pop+=3}},{t:'Mutirão de atendimento (-3 bi)',f:()=>{S.treasury-=3;S.pop+=1}},{t:'Manter as regras',f:()=>{S.pop-=3}}]},
 {id:'reg_sec',ic:'sol',t:'Seca histórica no Sudeste ameaça abastecimento',txt:'Os reservatórios de água e energia estão no limite. O racionamento começa a ser discutido.',cond:()=>S.idx.infra<70,w:1,op:[
   {t:'Plano de obras hídricas (-14 bi)',f:()=>{S.treasury-=14;S.idx.infra+=3;S.pop+=1}},{t:'Racionar e apelar ao uso consciente',f:()=>{S.pop-=3;S.ind-=.5}}]}
);
// ----- ciclo do jogo -----
const _eyG=endYear;
endYear=function(){
  lagYear();
  const r=_eyG.apply(this,arguments);
  if(!S.over){
    if(S.diff==='facil'){S.treasury+=5;S.pop=clamp(S.pop+.5,0,100)}
    else if(S.diff==='real'){S.treasury-=3;S.pop=clamp(S.pop-.4,0,100);S.infl+=.1}
    goalsYear();
  }
  return r;
};
const _cyG=closeYear;
closeYear=function(){const r=_cyG.apply(this,arguments);if(!S.over){loaModal();try{saveGame(true)}catch(e){}}return r};
const _pkG=pjKey;
pjKey=function(){return _pkG()+JSON.stringify([S.lag&&S.lag.length,S.diff])};
// ----- painel "o que está acontecendo" -----
function alertas(){
  const a=[],dp=S.debt/S.pib,R_=R(),cs=coalSeats();
  const add=(sev,t,txt,tab)=>a.push({sev,t,tab,txt});
  if(dp>1.5)add(3,'Calote à vista',`Dívida em ${f0(dp*100)}% do PIB. Acima de 180% o país quebra.`,'orc');
  else if(dp>1)add(2,'Dívida alta',`${f0(dp*100)}% do PIB. Juros sobem e o espaço para gastar some.`,'eco');
  if(S.treasury<10)add(3,'Caixa quase vazio',`Só ${f0(S.treasury)} bi. Déficits viram dívida.`,'orc');
  if(S.infl>8)add(2,'Inflação alta',`${f1(S.infl)}% ao ano. O Banco Central pode subir a Selic.`,'eco');
  if(S.unemp>11)add(2,'Desemprego alto',`${f1(S.unemp)}% dos trabalhadores sem vaga.`,'eco');
  if(S.pop<35)add(3,'Popularidade baixíssima',`${f0(S.pop)}%. Risco de revolta ou queda.`,'povo');
  else if(S.pop<45)add(2,'Popularidade em queda',`${f0(S.pop)}%. Veja que grupos estão insatisfeitos.`,'povo');
  if((S.regime==='parlamentarismo'||S.regime==='presidencialismo')&&cs<R_.need)add(3,'Sem maioria no Congresso',`Sua base tem ${cs} de ${R_.need} cadeiras. Atenda partidos ou negocie emendas.`,'cong');
  if(typeof impRisk==='function'&&S.regime==='presidencialismo'&&impRisk()>45)add(3,'Risco de impeachment',`Risco em ${f0(impRisk())}%. Reduza o escândalo e reconquiste o povo.`,'cong');
  if(S.scandal>25)add(2,'Escândalos pesando',`Índice ${f0(S.scandal)}. Uma operação da PF pode vir.`,'cong');
  const pend=S.bills.filter(b=>b.status==='pend'||b.status==='aprovado').length;
  if(pend)add(1,'Projetos aguardando',`${pend} projeto${pend>1?'s':''} em pauta ou para sancionar.`,'cong');
  const r=typeof riscos==='function'?riscos():null;if(r&&r.golpe>35)add(3,'Risco de golpe',`Militares inquietos (${f0(r.golpe)}%). Verbas de defesa e segurança ajudam.`,'orc');
  if(S.mil<35)add(2,'Quartéis insatisfeitos',`Lealdade em ${f0(S.mil)}%.`,'orc');
  if(S.pw&&S.pw.geo){const k=Object.keys(S.pw.geo.tens).sort((x,y)=>S.pw.geo.tens[y]-S.pw.geo.tens[x])[0];if(S.pw.geo.tens[k]>70)add(2,'Tensão internacional',`${HOT[k][0]}: ${f0(S.pw.geo.tens[k])}/100.`,'poder')}
  if(S.pw&&S.pw.cur===null&&S.pw.bank>40)add(1,'Pesquisa parada','Há pontos de pesquisa acumulados sem projeto.','poder');
  if(S.treasury>90)add(1,'Caixa folgado',`Há ${f0(S.treasury)} bi sem uso. Considere investir ou amortizar a dívida.`,'orc');
  const gv=S.ufs.filter(u=>u.gov.rel<28).length;if(gv>=4)add(2,'Governadores em atrito',`${gv} governadores com relação ruim.`,'mapa');
  return a.sort((x,y)=>y.sev-x.sev);
}
function dash(){
  const al=alertas().slice(0,4),g=S.goals,col=['','var(--mute)','var(--gold)','var(--red)'];
  const gh=g?g.ids.map(id=>{const o=gOf(id),ok=o.chk();return `<div class="small row" style="flex-wrap:nowrap;justify-content:space-between;gap:6px"><span>${ok?'✅':'⬜'} ${o.t}</span><b class="mono">${o.val()}</b></div>`}).join(''):'';
  const lag=(S.lag||[]).reduce((m,x)=>{m[x.nome]=1;return m},{}),ln=Object.keys(lag);
  return `<div class="panel hi"><div class="row" style="justify-content:space-between"><b>O que está acontecendo</b><button style="padding:2px 10px;min-height:28px;font-size:12px" data-act="help">Ajuda</button></div>
   ${al.length?al.map(x=>`<div class="small" style="margin:5px 0;border-left:3px solid ${col[x.sev]};padding-left:8px"><b>${x.t}.</b> <span class="mute">${x.txt}</span> <button style="padding:1px 9px;min-height:26px;font-size:12px" data-act="goto" data-arg="${x.tab}">Abrir</button></div>`).join(''):'<p class="small mute" style="margin:6px 0">Nenhum alerta urgente. Bom momento para planejar reformas, ciência e diplomacia.</p>'}
   ${g?`<div style="margin-top:8px"><b class="small">Metas do mandato até ${g.end}</b>${gh}<div class="small mute">Prestígio acumulado: ${S.leg||0}</div></div>`:''}
   ${ln.length?`<div class="small mute" style="margin-top:6px">Efeitos em andamento (reformas que ainda vão amadurecer): ${ln.join(', ')}.</div>`:''}</div>`;
}
const _vmG=viewMapa;
viewMapa=function(){return dash()+_vmG()};
render();
// ===== Perfil do líder, apoio a candidatos a governador com histórias e legendas que explicam cada escolha =====
const hs=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0};
// ----- avatares -----
const SKIN=['#f1c8a5','#e0ac7e','#c68a5b','#9a6640','#6b4429','#f5d5b8'],HAIRC=['#1b1b1b','#4a2c17','#8a5a2b','#c8a24a','#8a8a8a','#a33b2a'];
function avatarSvg(i,s=56){
  i=Math.abs(i|0)%12;const sk=SKIN[i%6],hr=HAIRC[(i*5+Math.floor(i/6))%6],lg=i%2,suit=['#2b4a6b','#5b2b3a','#2f5d4a','#3a3a46'][i%4];
  return `<svg viewBox="0 0 64 64" width="${s}" height="${s}" role="img" aria-label="Foto" style="border-radius:50%;background:#173039;flex:none;display:block"><rect x="12" y="46" width="40" height="24" rx="10" fill="${suit}"/><path d="M26 46h12l-6 8z" fill="#e9f0ec"/><rect x="28" y="38" width="8" height="10" fill="${sk}"/>${lg?`<path d="M15 36c-3-22 8-28 17-28s20 6 17 28c-2 5-6 7-8 5 0-10-4-15-9-15s-9 5-9 15c-2 2-6 0-8-5z" fill="${hr}"/>`:''}<ellipse cx="32" cy="28" rx="12" ry="14" fill="${sk}"/><path d="M19 25c0-10 6-15 13-15s13 5 13 15c-3-5-8-7-13-7s-10 2-13 7z" fill="${hr}"/><circle cx="27" cy="29" r="1.4" fill="#222"/><circle cx="37" cy="29" r="1.4" fill="#222"/><path d="M28 35q4 3 8 0" stroke="#7a3b2e" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>`;
}
function fotoHtml(f,s=56){
  if(f&&f.up)return `<img src="${f.up}" width="${s}" height="${s}" alt="Foto" style="border-radius:50%;object-fit:cover;flex:none;display:block">`;
  return avatarSvg(f&&f.k!==undefined?f.k:0,s);
}
// ----- vertentes e origens -----
const VERTS=[
 {k:'comun',n:'Comunista',ideo:-90,a:'Propriedade coletiva, economia planificada e Estado dominante.',r:'Assusta o mercado e os quartéis. Em regime democrático você terá de moderar, ou irá ao autoritarismo.'},
 {k:'socia',n:'Socialista democrático',ideo:-65,a:'Estado forte, serviços universais e imposto sobre a riqueza, dentro da democracia.',r:'Atrito constante com a elite e o mercado; base popular forte.'},
 {k:'socdem',n:'Social-democrata',ideo:-35,a:'Economia de mercado com rede de proteção e serviços públicos.',r:'Gasto social alto e carga tributária pesada.'},
 {k:'eco',n:'Ecologista',ideo:-20,a:'Floresta em pé, transição energética e economia verde.',r:'Choca com o agro e a mineração.'},
 {k:'centro',n:'Centrista pragmático',ideo:0,a:'Governa pelo meio, negociando com todos.',r:'Sem base própria forte, depende do Congresso.'},
 {k:'liberal',n:'Liberal',ideo:42,a:'Menos Estado, mais mercado, contas em ordem.',r:'Corte de gastos e privatizações custam popularidade.'},
 {k:'conserv',n:'Conservador',ideo:62,a:'Ordem, família, tradição e segurança pública.',r:'Atrito com movimentos de direitos civis e com a imprensa.'},
 {k:'nacion',n:'Nacionalista',ideo:80,a:'Soberania, indústria nacional, Forças Armadas fortes.',r:'Tensão com parceiros comerciais e risco de isolamento.'}
];
const vertOf=v=>VERTS.slice().sort((a,b)=>Math.abs(a.ideo-v)-Math.abs(b.ideo-v))[0];
const ORIG=[
 {k:'sind',n:'Sindicalista',d:'Veio do chão de fábrica. Povo e trabalhadores confiam, elite desconfia.',ef:()=>{S.pop+=4;S.elite-=4}},
 {k:'emp',n:'Empresário',d:'Fez fortuna e conhece o mercado. A elite o apoia, os pobres desconfiam.',ef:()=>{S.elite+=7;S.pop-=2;S.funds+=8}},
 {k:'mil',n:'Militar da reserva',d:'Os quartéis o respeitam. Civis e a imprensa o olham com cautela.',ef:()=>{S.mil+=10;S.pop-=2;S.idx.seg+=3}},
 {k:'prof',n:'Professor universitário',d:'Cresceu na vida acadêmica. Bem visto na educação, pouco traquejo político.',ef:()=>{S.idx.educ+=5;S.pop+=2;S.funds-=5}},
 {k:'juiz',n:'Ex-juiz ou promotor',d:'Reputação de combate à corrupção. Pouco apreço do Congresso.',ef:()=>{S.scandal=Math.max(0,S.scandal-4);S.pop+=2;S.parties.forEach(p=>{if(!p.player)p.rel=clamp(p.rel-4,0,100)})}},
 {k:'med',n:'Médico sanitarista',d:'Sabe lidar com crises de saúde. Bem avaliado depois de epidemias.',ef:()=>{S.idx.saude+=6;S.pop+=1}},
 {k:'agro',n:'Produtor rural',d:'Forte nos estados do interior, fraco nas capitais.',ef:()=>{S.elite+=4;ufIn(u=>u.agro>60,u=>{u.hum+=3});S.idx.amb-=3}},
 {k:'jorn',n:'Jornalista e comunicador',d:'Domina as redes e a opinião. Ganha o debate, mas tem pouca base no Congresso.',ef:()=>{S.pop+=4;S.parties.forEach(p=>{if(!p.player)p.rel=clamp(p.rel-3,0,100)})}}
];
const TITULO={presidencialismo:['Presidente','Presidenta'],parlamentarismo:['Primeiro-ministro','Primeira-ministra'],monarquia:['Rei','Rainha'],ditadura:['Líder supremo','Líder suprema'],aristocracia:['Chefe do Senado','Chefe do Senado']};
const titulo=()=>{const t=TITULO[S.regime]||['Governante','Governante'];return t[S.prof&&S.prof.gen==='a'?1:0]};
// ----- configuração do jogo -----
setup.pnome=setup.pnome||'';setup.foto={k:3};setup.gen='o';setup.orig='emp';setup.vert='centro';
A.setNome=null;
A.pickFoto=k=>{setup.foto={k:+k}};
A.pickVert=k=>{const v=VERTS.find(x=>x.k===k);setup.vert=k;setup.ideo=v.ideo};
A.pickOrig=k=>{setup.orig=k};
A.pickGen=k=>{setup.gen=k};
function perfilSetup(){
  const v=VERTS.find(x=>x.k===setup.vert)||VERTS[4],o=ORIG.find(x=>x.k===setup.orig)||ORIG[0];
  return `<h2>2. Seu perfil</h2><div class="panel">
   <div class="row" style="flex-wrap:nowrap;gap:12px;align-items:center">${fotoHtml(setup.foto,64)}<div style="flex:1"><label class="small mute" for="pnome">Seu nome</label><input id="pnome" type="text" maxlength="40" placeholder="Ex.: Maria Silva" value="${(setup.pnome||'').replace(/"/g,'&quot;')}" data-in="pnome"></div></div>
   <p class="small mute" style="margin:10px 0 4px">Escolha uma foto ou envie a sua (fica só neste aparelho)</p>
   <div class="row" style="gap:6px">${[0,1,2,3,4,5,6,7,8,9,10,11].map(i=>`<button data-act="pickFoto" data-arg="${i}" style="padding:2px;min-height:0;border-radius:50%;border:2px solid ${setup.foto&&setup.foto.k===i&&!setup.foto.up?'var(--gold)':'transparent'};background:transparent" aria-label="Foto ${i+1}">${avatarSvg(i,38)}</button>`).join('')}</div>
   <div class="row" style="margin-top:6px"><label class="small mute" for="fotoup">Enviar foto</label><input id="fotoup" type="file" accept="image/*" class="small"></div>
   <p class="small mute" style="margin:10px 0 4px">Como o jogo deve se referir a você</p>
   <div class="pills"><button class="${setup.gen==='o'?'on':''}" data-act="pickGen" data-arg="o">Masculino (Presidente, Rei...)</button><button class="${setup.gen==='a'?'on':''}" data-act="pickGen" data-arg="a">Feminino (Presidenta, Rainha...)</button></div>
   <p class="small mute" style="margin:10px 0 4px">Vertente política</p>
   <div class="pills">${VERTS.map(x=>`<button class="${setup.vert===x.k?'on':''}" data-act="pickVert" data-arg="${x.k}">${x.n}</button>`).join('')}</div>
   <p class="small" style="margin:4px 0 0"><b>${v.n}.</b> ${v.a}<br><span class="mute"><b>Atenção:</b> ${v.r}</span></p>
   <p class="small mute" style="margin:10px 0 4px">De onde você veio</p>
   <div class="pills">${ORIG.map(x=>`<button class="${setup.orig===x.k?'on':''}" data-act="pickOrig" data-arg="${x.k}">${x.n}</button>`).join('')}</div>
   <p class="small" style="margin:4px 0 0"><b>${o.n}.</b> ${o.d}</p></div>`;
}
const _vsP=viewSetup;
viewSetup=function(){
  let h=_vsP();
  h=h.replace('<h2>3. Dificuldade</h2>','<h2>4. Dificuldade</h2>').replace('<h2>2. Funde seu partido</h2>',perfilSetup()+'<h2>3. Funde seu partido</h2>');
  return h;
};
document.addEventListener('change',e=>{
  const t=e.target;if(!t||t.id!=='fotoup'||!t.files||!t.files[0])return;
  const rd=new FileReader();rd.onload=()=>{const im=new Image();im.onload=()=>{
    const c=document.createElement('canvas');c.width=c.height=96;const x=c.getContext('2d'),s=Math.min(im.width,im.height);
    x.drawImage(im,(im.width-s)/2,(im.height-s)/2,s,s,0,0,96,96);setup.foto={up:c.toDataURL('image/jpeg',.8)};render()};im.src=rd.result};
  rd.readAsDataURL(t.files[0]);
});
const _ngP=newGame;
newGame=function(regime,pt){
  const r=_ngP.apply(this,arguments);
  const o=ORIG.find(x=>x.k===setup.orig)||ORIG[0],v=VERTS.find(x=>x.k===setup.vert)||VERTS[4];
  S.prof={nome:(setup.pnome||'').trim()||mkNome(),foto:setup.foto,gen:setup.gen,orig:o.k,vert:v.k};
  o.ef();clampAll();S.apoio={};S.asp={};S.guia=true;
  addLog(`${titulo()} ${S.prof.nome}, ${o.n.toLowerCase()} de vertente ${v.n.toLowerCase()}, assume o governo.`,'e');
  return r;
};
// cartão do líder
function profHtml(){
  if(!S.prof)return '';const o=ORIG.find(x=>x.k===S.prof.orig),v=VERTS.find(x=>x.k===S.prof.vert);
  return `<div class="panel" style="padding:8px 10px"><div class="row" style="flex-wrap:nowrap;gap:10px;align-items:center">${fotoHtml(S.prof.foto,46)}<div style="min-width:0"><b>${titulo()} ${S.prof.nome}</b><div class="small mute">${o?o.n:''} · ${v?v.n:''} · ${S.party.sigla}</div></div></div></div>`;
}
const _dsh=dash;dash=function(){return profHtml()+_dsh()};
const _vpP=viewPartido;
viewPartido=function(){return `<h2>Seu perfil</h2>${profHtml()}${apoioResumo()}${_vpP()}`};
// ----- biografias dos governadores -----
const HIST=['Ganhou projeção ao enfrentar uma crise local.','Foi deputado antes de disputar o governo.','Cresceu na política como braço direito de um governador antigo.','Ficou conhecido por cortar gastos e equilibrar as contas.','É lembrado por obras de saneamento.','Responde a um processo de improbidade, arquivado por falta de provas.','Liderou uma greve histórica antes de entrar na política.','Ganhou fama com uma operação contra o crime organizado.','Fez carreira técnica e entrou na política a convite de um partido.'];
const ORG2={esq:['sindicalista metalúrgico','professora e ex-reitora','médica sanitarista','líder de movimento popular','advogada de direitos humanos'],cen:['ex-prefeito de {c}','economista de carreira','deputado federal de longa trajetória','engenheiro e gestor público','ex-secretário estadual de planejamento'],dir:['empresário do agronegócio','delegado de polícia','coronel reformado da PM','juiz aposentado','empresário do comércio de {c}','pastor e comunicador']};
const BANDN={sau:'saúde',edu:'educação',seg:'segurança',infra:'infraestrutura'};
function mkBio(nome,pid,u,comp,car,prob){
  const p=partyOf(pid),id=p?p.ideo:0,rng=seedRng(hs(nome+(u?u.sig:'')));const pk=a=>a[Math.floor(rng()*a.length)];
  const cl=id<-25?'esq':id>25?'dir':'cen',city=u?pk(u.cid):'sua cidade';
  let band;if(u&&rng()<.6)band=['sau','edu','seg','infra'].sort((a,b)=>u[a]-u[b])[0];else band=pk(cl==='esq'?['edu','sau']:cl==='dir'?['seg','infra']:['infra','sau','edu']);
  return {orig:pk(ORG2[cl]).replace('{c}',city),hist:pk(HIST),band,city,vert:vertOf(id+Math.round((rng()-.5)*30)).k,forte:comp>66?'gestor competente':car>66?'carismático':prob>70?'reputação limpa':'político hábil',fraco:prob<42?'cercado de suspeitas':comp<42?'gestão desastrada':car<40?'pouco carisma':'sem grandes fraquezas'};
}
function bioOf(g,u){if(!g.bio)g.bio=mkBio(g.nome,g.party,u,g.comp,g.car,g.prob);return g.bio}
function bioHtml(c,u,bio){
  const p=partyOf(c.party),v=VERTS.find(x=>x.k===bio.vert);
  return `<div class="row" style="flex-wrap:nowrap;gap:10px;align-items:flex-start">${avatarSvg(hs(c.nome),40)}<div class="small" style="min-width:0"><b>${c.nome}</b> <span class="tag" style="color:${p.cor}">${p.sigla}</span><br><span class="mute">${bio.orig}, nascido em ${bio.city}. ${bio.hist}</span><br><span><b class="up">Forte:</b> ${bio.forte}. <b class="dn">Fraco:</b> ${bio.fraco}.</span><br><span class="mute">Vertente: ${v?v.n:ideoLabel(p.ideo)} (${ideoLabel(p.ideo)}) · bandeira: ${BANDN[bio.band]}</span></div></div>`;
}
// bandeira do governador melhora o índice dele
const _stY=statesYear;
statesYear=function(rat){_stY(rat);S.ufs.forEach(u=>{const b=bioOf(u.gov,u);const k=b.band;if(u[k]!==undefined)u[k]=clamp(u[k]+.5*(u.gov.comp/70),0,100)})};
// ----- candidatos ao governo e apoio -----
function aspList(u){
  S.asp=S.asp||{};const cur=S.asp[u.sig];if(cur&&cur.c===S.lastElection)return cur.list;
  const inc=u.gov,list=[];
  if(inc.terms<2&&Math.random()<.92)list.push({id:'inc',nome:inc.nome,party:inc.party,inc:true,comp:inc.comp,car:inc.car,prob:inc.prob,bio:bioOf(inc,u)});
  const used=new Set(list.map(x=>x.party)),ps=S.parties.slice().sort((a,b)=>(Math.abs(a.ideo-u.lean)+rnd(0,40))-(Math.abs(b.ideo-u.lean)+rnd(0,40)));
  for(const p of ps){if(list.length>=3)break;if(used.has(p.id)||p.player)continue;used.add(p.id);const nome=mkNome(),comp=Math.round(rnd(35,82)),car=Math.round(rnd(30,85)),prob=Math.round(rnd(25,85));list.push({id:'a'+Math.floor(Math.random()*1e6),nome,party:p.id,inc:false,comp,car,prob,bio:mkBio(nome,p.id,u,comp,car,prob)})}
  S.asp[u.sig]={c:S.lastElection,list};return list;
}
const nextElec=()=>elecYears()?S.lastElection+elecYears():0;
A.apoiar=(sig,id)=>{
  if(!nextElec())return;S.apoio=S.apoio||{};const cur=S.apoio[sig];
  if(cur&&cur.id===id){delete S.apoio[sig];return}
  if(!cur){if(S.funds<6){S.toast='Apoiar um candidato custa 6 do caixa partidário.';return}S.funds-=6}
  S.apoio[sig]={id,y:S.year};const u=ufOf(sig),a=aspList(u).find(x=>x.id===id);
  addLog(`Seu partido apoia ${a?a.nome:'um candidato'} ao governo de ${u.nome}.`);
};
A.lancar=sig=>{
  const u=ufOf(sig),L=aspList(u);if(L.some(x=>x.own)||S.funds<10){S.toast=S.funds<10?'Lançar candidato próprio custa 10 do caixa partidário.':'Você já lançou candidato neste estado.';return}
  S.funds-=10;const nome=mkNome(),comp=Math.round(rnd(45,80)),car=Math.round(rnd(35,80)),prob=Math.round(rnd(55,90));
  const a={id:'own'+sig,nome,party:'p0',inc:false,own:true,comp,car,prob,bio:mkBio(nome,'p0',u,comp,car,prob)};L.push(a);S.apoio=S.apoio||{};S.apoio[sig]={id:a.id,y:S.year};addLog(`Seu partido lança ${nome} ao governo de ${u.nome}.`);
};
A.goUF=sig=>{S.uf=sig;S.tab='mapa'};
function candHtml(u){
  if(!nextElec())return '';
  const g=u.gov,b=bioOf(g,u),L=aspList(u),ap=(S.apoio||{})[u.sig];
  const row=a=>{const p=partyOf(a.party),sel=ap&&ap.id===a.id,tp=Math.round((a.comp+a.car+a.prob)/3);
   return `<div style="border-top:1px solid var(--line);padding:8px 0;${sel?'background:var(--surf);border-radius:6px;padding:8px':''}">${bioHtml(a,u,a.bio)}<div class="small mute" style="margin:4px 0">${a.inc?'Governador em exercício, busca a reeleição. ':a.own?'Candidato do seu partido. ':''}Apoio sugere ${Math.abs(p.ideo-S.party.ideo)>55?'<b class="dn">distância ideológica grande do seu partido</b>':Math.abs(p.ideo-S.party.ideo)<25?'<b class="up">alinhamento ideológico com o seu partido</b>':'uma aliança pragmática'}. Perfil geral ${tp}/100.</div>
    <button class="${sel?'ok':'pri'}" data-act="apoiar" data-arg="${u.sig}" data-arg2="${a.id}">${sel?'Apoiando (toque para retirar)':ap?'Trocar apoio para este':'Apoiar (-6 caixa)'}</button></div>`};
  return `<div class="panel"><h3 style="margin:0 0 4px">Perfil do governador</h3>${bioHtml(g,u,b)}
   <h3 style="margin:12px 0 2px">Eleição ${nextElec()}: candidatos ao governo</h3><p class="small mute" style="margin:0">Apoiar um candidato aumenta as chances dele e cria uma dívida de gratidão: se ele vencer, a relação com você sobe muito. Perder custa o caixa e prestígio.</p>${L.map(row).join('')}
   <div class="row" style="margin-top:6px"><button data-act="lancar" data-arg="${u.sig}" ${L.some(x=>x.own)||S.funds<10?'disabled':''}>Lançar candidato do meu partido (-10 caixa)</button></div></div>`;
}
const _ucP=ufCard;ufCard=u=>_ucP(u)+candHtml(u);
function apoioResumo(){
  if(!nextElec())return '';const ap=S.apoio||{},ks=Object.keys(ap);
  return `<div class="panel"><b>Apoios nas eleições estaduais de ${nextElec()}</b><p class="small mute" style="margin:2px 0 6px">Caixa partidário: ${f0(S.funds)}. Abra o estado no Mapa para ver os candidatos e as histórias de cada um.</p>
   ${ks.length?ks.map(k=>{const u=ufOf(k),a=aspList(u).find(x=>x.id===ap[k].id);return `<div class="row small" style="justify-content:space-between"><span><b>${u.sig}</b> · ${a?a.nome:'?'} (${a?partyOf(a.party).sigla:''})</span><button style="padding:1px 8px;min-height:26px;font-size:11px" data-act="goUF" data-arg="${k}">Ver</button></div>`}).join(''):'<p class="small mute" style="margin:0">Nenhum apoio ainda.</p>'}</div>`;
}
// governadores por eleição: usa os candidatos listados
function runGov(res){
  S.ufs.forEach(u=>{
    const r=res.ufs[u.sig],inc=u.gov,L=aspList(u),ap=(S.apoio||{})[u.sig],cands=[];
    L.forEach(a=>cands.push({id:a.id,nome:a.nome,party:a.party,inc:!!a.inc,own:!!a.own,comp:a.comp,car:a.car,prob:a.prob,bio:a.bio}));
    const order=r.w.map((x,i)=>[x,i]).sort((a,b)=>b[0]-a[0]).map(a=>a[1]);
    for(const i of order){if(cands.length>=4)break;const p=S.parties[i];if(cands.some(c=>c.party===p.id))continue;const nome=mkNome(),comp=Math.round(rnd(35,82)),car=Math.round(rnd(30,85)),prob=Math.round(rnd(25,85));cands.push({id:'x'+i,nome,party:p.id,inc:false,comp,car,prob,bio:mkBio(nome,p.id,u,comp,car,prob)})}
    cands.forEach(c=>{const pi=S.parties.findIndex(p=>p.id===c.party);c.sc=r.w[pi]*(.7+c.car/160)*(c.inc?1+(inc.aprov-50)/160:1)*(1+rnd(-.12,.12))*(ap&&ap.id===c.id?1.28:1)});
    const tot=cands.reduce((a,c)=>a+c.sc,0);cands.forEach(c=>c.s1=c.sc/tot);cands.sort((a,b)=>b.s1-a.s1);
    let runoff=false,win=cands[0];
    if(cands[0].s1<.5&&cands.length>1){runoff=true;const a=cands[0],b=cands[1],pa=partyOf(a.party).ideo,pb=partyOf(b.party).ideo;let sa=a.s1,sb=b.s1;
      cands.slice(2).forEach(c=>{const pc=partyOf(c.party).ideo,wa=Math.exp(-Math.abs(pc-pa)/40),wb=Math.exp(-Math.abs(pc-pb)/40);sa+=c.s1*.85*wa/(wa+wb);sb+=c.s1*.85*wb/(wa+wb)});
      if(ap&&ap.id===a.id)sa*=1.06;if(ap&&ap.id===b.id)sb*=1.06;sa*=1+rnd(-.05,.05);const t2=sa+sb;a.s2=sa/t2;b.s2=sb/t2;win=a.s2>=b.s2?a:b}
    res.gov[u.sig]={cands,runoff,win,apoio:ap&&ap.id};
  });
}
const _reG=runElection;runElection=function(aris){const res=_reG(aris);runGov(res);return res};
const _agG=applyGovResults;
applyGovResults=function(res){
  _agG(res);let ok=0,lost=0;
  S.ufs.forEach(u=>{const g=res.gov[u.sig],w=g.win;if(!w.inc)u.gov.bio=w.bio;u.gov.ally=false;
    if(g.apoio){if(g.apoio===w.id){ok++;u.gov.ally=true;u.gov.rel=clamp(u.gov.rel+22,0,100);S.leg=(S.leg||0)+1}else{lost++;S.leg=(S.leg||0)-1;if(!w.inc||true){u.gov.rel=clamp(u.gov.rel-4,0,100)}}}});
  if(ok||lost){addLog(`Apoios estaduais: ${ok} candidato${ok===1?'':'s'} vitorioso${ok===1?'':'s'}, ${lost} derrota${lost===1?'':'s'}.`,ok>=lost?'good':'bad')}
  S.apoio={};S.asp={};
};
const _grA=govRel;govRel=u=>clamp(_grA(u)+(u.gov.ally?14:0),0,100);
// ----- legendas: o que cada escolha provavelmente faz -----
const LBL={pop:['Popularidade',1],elite:['Elite',1],mil:['Militares',1],scandal:['Escândalo',-1],treasury:['Caixa',1,' bi'],infl:['Inflação',-1,' pp'],unemp:['Desemprego',-1,' pp'],ind:['Indústria',1],cred:['Credibilidade',1],debt:['Dívida',-1,' bi'],funds:['Caixa partidário',1],tariff:['Tarifa',0,' pp'],mining:['Mineração',0],royalty:['Royalties',0]};
const IL={saude:'Saúde',educ:'Educação',assist:'Assistência',seg:'Segurança',infra:'Infraestrutura',ind:'Indústria (índice)',amb:'Meio ambiente',def:'Defesa',maq:'Máquina pública'};
function snapL(){const o=numSnap();o.debt=S.debt;o.funds=S.funds;o.tariff=S.tariff;return o}
function deepRestore(t,s){
  if(Array.isArray(t)){t.length=s.length;for(let i=0;i<s.length;i++){if(t[i]&&s[i]&&typeof t[i]==='object'&&typeof s[i]==='object')deepRestore(t[i],s[i]);else t[i]=s[i]}return}
  Object.keys(t).forEach(k=>{if(!(k in s))delete t[k]});
  Object.keys(s).forEach(k=>{if(t[k]&&s[k]&&typeof t[k]==='object'&&typeof s[k]==='object'&&Array.isArray(t[k])===Array.isArray(s[k]))deepRestore(t[k],s[k]);else t[k]=s[k]});
}
const SKIPK=['feed','live','log','undo','modals','pec'];
function dry(fn){
  if(!S||typeof fn!=='function')return null;
  const keep={};SKIPK.forEach(k=>keep[k]=S[k]);
  const bk=JSON.stringify(S,(k,v)=>SKIPK.includes(k)?undefined:v),oi=ideoAct,o2=Math.random;let dx=0,res=null,lg0=S.lag?S.lag.length:0;
  S.feed=null;S.live=[];S.log=[];S.undo=[];S.modals=[];S.pec=null;
  ideoAct=(d)=>{dx+=d||0};
  try{const s0=snapL();withSeed(777,()=>fn());const s1=snapL(),d={};Object.keys(s1).forEach(k=>{const x=s1[k]-(s0[k]??0);if(Math.abs(x)>1e-9)d[k]=x});res={d,dx,slow:(S.lag?S.lag.length:0)>lg0}}
  catch(e){res=null}
  finally{
    ideoAct=oi;Math.random=o2;
    const back=JSON.parse(bk);const live={};SKIPK.forEach(k=>live[k]=keep[k]);
    deepRestore(S,back);SKIPK.forEach(k=>{S[k]=live[k]});
  }
  return res;
}
const LG=new WeakMap();
function legendHtml(fn){
  if(!S||S.guia===false||typeof fn!=='function')return '';
  const c=LG.get(fn);if(c&&c.y===S.year&&c.t===S.treasury&&c.s===S.pop)return c.h;
  const r=dry(fn);let h='';
  if(r){
    const chips=[];
    Object.keys(r.d).forEach(k=>{
      let lab,good,suf='',v=r.d[k];
      if(k.startsWith('i.')){lab=IL[k.slice(2)]||k;good=1}
      else if(k.startsWith('b.')){lab='Verba '+(CATS.find(c=>c.k===k.slice(2))||{nome:k}).nome.split(' (')[0];good=0;suf='% PIB'}
      else if(k.startsWith('t.')){lab='Imposto '+k.slice(2);good=0;suf=' pp'}
      else if(LBL[k]){lab=LBL[k][0];good=LBL[k][1];suf=LBL[k][2]||''}
      else return;
      const mag=k==='treasury'||k==='debt'?Math.abs(v)/6:Math.abs(v);if(mag<.15)return;
      const cls=good===0?'':(v>0)===(good>0)?'up':'dn';
      chips.push({mag,html:`<span class="${cls}" style="white-space:nowrap">${lab} <b class="mono">${v>0?'+':'−'}${Math.abs(v)>=10?f0(Math.abs(v)):f1(Math.abs(v))}${suf}</b></span>`});
    });
    chips.sort((a,b)=>b.mag-a.mag);
    const tip=Math.abs(r.dx)>=.6?`Inclina ${r.dx>0?'à direita':'à esquerda'}.`:'';
    if(chips.length||tip)h=`<span class="small" style="display:block;font-weight:400;margin-top:3px;line-height:1.5">${chips.slice(0,4).map(x=>x.html).join(' · ')}${chips.length>4?' · <span class="mute">(+'+(chips.length-4)+' efeitos)</span>':''}${r.slow?' · <span class="mute">parte do efeito vem nos anos seguintes</span>':''}${tip?`<br><span class="mute">${tip}</span>`:''}</span>`;
    else h='<span class="small mute" style="display:block;font-weight:400;margin-top:3px">Efeito direto pequeno ou indireto.</span>';
  }
  LG.set(fn,{y:S.year,t:S.treasury,s:S.pop,h});return h;
}
A.guia=()=>{S.guia=!(S.guia===false)?false:true};
const _dsh2=dash;dash=function(){return _dsh2().replace('<button style="padding:2px 10px;min-height:28px;font-size:12px" data-act="help">Ajuda</button>',`<span class="row" style="gap:4px"><button style="padding:2px 10px;min-height:28px;font-size:12px" data-act="guia">Legendas: ${S.guia===false?'não':'sim'}</button><button style="padding:2px 10px;min-height:28px;font-size:12px" data-act="help">Ajuda</button></span>`)};
// alerta de eleição estadual
const _alP=alertas;
alertas=function(){const a=_alP();if(nextElec()&&nextElec()-S.year<=1&&!Object.keys(S.apoio||{}).length&&S.funds>=6)a.push({sev:2,t:'Eleições estaduais chegando',txt:`Em ${nextElec()} há eleição para governador. Escolha candidatos para apoiar e peça a eles gratidão.`,tab:'mapa'});return a.sort((x,y)=>y.sev-x.sev)};
render();
// ===== V13: oposição, consequências de governadores, dinastias, avisos =====
function facPlayer(canRun){
  if(S.opp){const o=S.opp;return clamp(1+(50-S.pop)/160+(o.prof-40)/250+(o.front||0)*.03,.7,1.35)}
  return canRun?(1+(S.pop-50)/180-S.scandal*.004):.85;
}
const oppI=()=>{const _i=ideoAct;ideoAct=()=>{};return ()=>{ideoAct=_i}};
function oppSetGov(w){
  const wp=S.parties[w.i];S.opp.gov={nome:w.nome,i:w.i,id:wp.id,sigla:wp.sigla,ideo:wp.ideo};
  S.coalition=[wp.id];
  S.parties.filter(p=>!p.player&&p.id!==wp.id).sort((a,b)=>Math.abs(a.ideo-wp.ideo)-Math.abs(b.ideo-wp.ideo)).forEach(p=>{if(coalSeats()<51)S.coalition.push(p.id)});
}
function goOpp(w,pr){
  const g=RG();g.t=0;g.mps=[];
  S.opp={since:S.year,loss:1,prof:40,front:0,acts:{},used:[],gov:null,yrs:0};
  oppSetGov(w);S.goals=null;S.bills=[];S.pop=clamp(58,0,100);S.lowPop=0;S.revolta=0;
  addLog(`${w.nome} (${S.parties[w.i].sigla}) venceu a eleição presidencial. Você agora lidera a oposição.`,'bad');
  modal({kind:'texto',ic:'papel',titulo:'Você perdeu, mas o jogo continua',txt:`${w.nome} (${S.parties[w.i].sigla}) assumiu o Planalto. Você agora é líder da oposição: denuncie o governo, obstrua o Congresso, apareça na imprensa, percorra o país e apoie governadores aliados. Quem governa decide leis e orçamento; você constrói reconhecimento para a próxima eleição. Atenção: ${3-S.opp.loss} derrota${3-S.opp.loss===1?'':'s'} a mais e a história esquece o seu nome.`});
}
function regain(w){
  const g=RG(),n=S.opp.loss;S.opp=null;g.t=1;autoCoalition();S.bills=[];drawBills();newGoals();
  S.pop=clamp(S.pop+4,0,100);S.lowPop=0;S.revolta=0;
  addLog('Você voltou ao Planalto, eleito presidente.','good');
  modal({kind:'texto',ic:'estrela',titulo:'A volta por cima',txt:`Depois de ${n} derrota${n===1?'':'s'}, ${S.prof?S.prof.nome:'você'} vence a eleição e reassume a Presidência. O governo que você herda tem as contas e as leis que a oposição ou o seu antecessor deixaram. Monte a base e governe.`});
}
function oppLose(w){
  const o=S.opp;o.loss++;
  if(o.loss>=3)return endGame('Esquecido pela história',`Três derrotas seguidas encerraram o seu projeto presidencial. ${w.nome} (${S.parties[w.i].sigla}) venceu de novo e o seu partido virou nota de rodapé.`);
  oppSetGov(w);o.prof=Math.max(20,o.prof-10);o.front=Math.max(0,(o.front||0)-1);
  addLog(`Nova derrota presidencial (${o.loss}ª seguida). ${w.nome} governa.`,'bad');
  modal({kind:'texto',ic:'papel',titulo:`${o.loss}ª derrota seguida`,txt:`${w.nome} (${S.parties[w.i].sigla}) venceu. Seu reconhecimento caiu. Mais uma derrota e o jogo acaba.`});
}
const _apP28=applyPres;
applyPres=function(pr){
  const w=pr.win,me=w.i===0;
  if(S.opp){if(me)regain(w);else oppLose(w);return}
  if(!me){goOpp(w,pr);return}
  _apP28(pr);
};
// piloto automático do governo adversário
function oppYear(){
  const o=S.opp;if(!o)return;o.yrs++;
  S.funds+=6;o.acts={};
  const wi=o.gov.ideo,restore=oppI();
  try{
    const dp=S.debt/S.pib;
    if(dp>1.1){const ks=CATS.map(c=>c.k).filter(k=>k!=='previd'&&k!=='juros'&&S.budget[k]>.6);if(ks.length){const k=pick(ks);S.budget[k]=Math.max(0,S.budget[k]-.3)}taxShift(1);addLog(`${o.gov.nome} anunciou ajuste fiscal.`)}
    else if(S.treasury>60&&Math.random()<.5){S.pop=clamp(S.pop+.8,0,100)}
    if(!o.obs&&Math.random()<.7){
      const c=LEIS.filter(l=>l.ef&&!o.used.includes(l.id)&&Math.abs(l.ideo-wi)<45);
      if(c.length){const l=pick(c);o.used.push(l.id);(o.laws=o.laws||[]).push({y:S.year,n:l.nome});try{l.ef()}catch(e){}addLog(`O governo ${o.gov.nome} sancionou: "${l.nome}".`)}
    }
    o.obs=0;
    clampAll();
  }finally{restore()}
}
const _eyO=endYear;
endYear=function(){
  if(S.opp&&!S.over){
    // governo adversário governa; sem metas, sem LOA do jogador
    const r=_eyO.apply(this,arguments);if(!S.over)oppYear();return r;
  }
  return _eyO.apply(this,arguments);
};
const _crO=crises;
crises=function(){
  if(S.opp){
    if(S.debt/S.pib>1.8){S.debt=S.pib*1.55;S.pop=clamp(S.pop-10,0,100);taxShift(2);addLog('Crise da dívida: o governo adversário foi obrigado a um ajuste duro.','bad')}
    S.revolta=0;return;
  }
  return _crO.apply(this,arguments);
};
const _imO=impYear;impYear=function(){if(S.opp)return;return _imO.apply(this,arguments)};
const _gyO=goalsYear;goalsYear=function(){if(S.opp||!S.goals)return;return _gyO.apply(this,arguments)};
const _loO=loaModal;loaModal=function(){if(S.opp)return;return _loO.apply(this,arguments)};
const _mdO=modal;
modal=function(m){
  if(S&&S.opp&&m&&m.kind==='evento'&&m.ev&&!m.ev.opp){
    const op=m.ev.op||[];if(op.length){const x=pick(op),r=oppI();try{x.f()}catch(e){}finally{r()}clampAll();addLog(`O governo ${S.opp.gov.nome} lidou com: ${m.ev.t}.`)}
    return;
  }
  return _mdO(m);
};
// bloqueia ações de quem governa
const OKA=new Set('pickRegime setupSet setupPlat start tab mapMode selReg apTab apSkip apFast selUF ufMode mtab selC cy cyStep cyLast end close evento restart speed stepDay fArea fTag saveGame loadGame pecEx ptab wmode setDiff help goto setNome pickFoto pickVert pickOrig pickGen apoiar lancar goUF guia'.split(' '));
Object.keys(A).forEach(k=>{
  if(OKA.has(k))return;const f=A[k];
  A[k]=function(){if(S&&S.opp&&!S.over){S.toast='Você está na oposição: quem decide é '+S.opp.gov.nome+'. Use o painel de oposição no Início.';return}return f.apply(this,arguments)};
});
['setBudget','setRange','setVal'].forEach(n=>{const f=window[n];if(typeof f==='function')window[n]=function(){if(S&&S.opp)return;return f.apply(this,arguments)}});
// ações de oposição
const OACT={
  den:{n:'Denunciar o governo',c:4,d:'Derruba a aprovação do governo; pode colar ou virar bumerangue.',f:o=>{if(Math.random()<.78){S.pop=clamp(S.pop-2.5,0,100);S.scandal=(S.scandal||0)+1;o.prof+=4;addLog('A denúncia da oposição pegou e desgastou o governo.','good')}else{o.prof-=3;addLog('A denúncia não colou e a oposição foi acusada de oportunismo.','bad')}}},
  obs:{n:'Obstruir o Congresso',c:3,d:'O governo aprova menos leis no ano. Se a aprovação dele estiver alta, você parece radical.',f:o=>{o.obs=1;S.pop=clamp(S.pop-1,0,100);o.prof+=S.pop>62?-2:2;addLog('A oposição obstruiu a pauta do Congresso.')}},
  mid:{n:'Aparecer na imprensa',c:3,d:'Ganha reconhecimento nacional.',f:o=>{o.prof+=Math.random()<.8?5:1;addLog('Você deu entrevistas e ganhou espaço na mídia.')}},
  tour:{n:'Percorrer o país',c:5,d:'Reconhecimento e presença em vários estados.',f:o=>{o.prof+=3;S.camp=(S.camp||0)+.2;pick(S.ufs).hum+=0;addLog('Você percorreu estados e visitou prefeitos e lideranças.')}},
  front:{n:'Costurar frente ampla',c:8,d:'Aproxima partidos próximos ao seu. Dá até 3 níveis.',f:o=>{o.front=Math.min(3,(o.front||0)+1);o.prof+=2;S.parties.forEach(p=>{if(!p.player&&Math.abs(p.ideo-S.parties[0].ideo)<45)p.rel=clamp(p.rel+8,0,100)});addLog('Você articulou uma frente ampla com partidos próximos.','good')}}
};
Object.keys(OACT).forEach(k=>{A['opp_'+k]=()=>{
  const o=S.opp,a=OACT[k];if(!o)return;if(o.acts[k]){S.toast='Você já fez isso neste ano.';return}
  if(S.funds<a.c){S.toast=`Isso custa ${a.c} do caixa partidário.`;return}
  S.funds-=a.c;o.acts[k]=1;a.f(o);o.prof=clamp(o.prof,0,100);clampAll();
}});
function oppPanel(){
  const o=S.opp,ne=nextElec(),left=ne?ne-S.year:0;
  const btn=k=>{const a=OACT[k],done=o.acts[k];return `<div class="small" style="margin:6px 0"><button ${done||S.funds<a.c?'disabled':''} data-act="opp_${k}">${a.n} (-${a.c})</button> <span class="mute">${done?'feito neste ano':a.d}</span></div>`};
  return `<div class="panel hi"><b>Você é a oposição</b>
   <div class="small" style="margin:6px 0">Governa: <b>${o.gov.nome}</b> (${o.gov.sigla}) · aprovação do governo <b>${f0(S.pop)}%</b><br>Seu reconhecimento: <b>${f0(o.prof)}%</b> · frente ampla ${o.front||0}/3 · caixa partidário ${f0(S.funds)}<br>Derrotas seguidas: <b>${o.loss}</b> de 3 · próxima eleição em ${left} ano${left===1?'':'s'}</div>
   ${Object.keys(OACT).map(btn).join('')}
   <p class="small mute" style="margin:8px 0 0">Dica: apoie candidatos a governador na aba Mapa. Quem governa bem te dificulta; crise e escândalo te ajudam.</p></div>`;
}
const _dsh28=dash;dash=function(){return S.opp?profHtml()+oppPanel():_dsh28()};
const _tb28=topbar;topbar=function(){const h=_tb28();return S.opp?h.replace(/(<span class="chip">[^<]*<\/span>)/,'$1 <span class="chip y">Oposição</span>'):h};
// governadores: origem e pontos fracos têm consequências
const _mk28=mkBio;
mkBio=function(nome,pid,u,comp,car,prob){
  const b=_mk28(nome,pid,u,comp,car,prob),o=b.orig;
  if(/delegado|coronel/.test(o))b.band='seg';else if(/sanitarista/.test(o))b.band='sau';else if(/professora|reitora/.test(o))b.band='edu';else if(/engenheiro|agroneg/.test(o))b.band='infra';
  return b;
};
const _st28=statesYear;
statesYear=function(rat){
  _st28(rat);
  S.ufs.forEach(u=>{
    const b=bioOf(u.gov,u);
    if(/delegado|coronel|sanitarista|professora|reitora|engenheiro|agroneg/.test(b.orig)&&u[b.band]!==undefined)u[b.band]=clamp(u[b.band]+.4,0,100);
    if(b.fraco==='cercado de suspeitas'&&Math.random()<.15){
      u.gov.car=clamp(u.gov.car-8,0,100);u.gov.rel=clamp(u.gov.rel-6,0,100);
      if(u.gov.ally){S.scandal=(S.scandal||0)+2;S.pop=clamp(S.pop-.5,0,100)}
      addLog(`Escândalo no governo de ${u.nome}: ${u.gov.nome} é investigado pela PF.`,'bad');
      if(S.feed)try{postNews(`${u.gov.nome} (${partyOf(u.gov.party).sigla}) vira alvo de operação em ${u.nome}.`,0,'Escândalo')}catch(e){}
    }
  });
};
// dinastias: ex-governadores tentam voltar
const _ag28=applyGovResults;
applyGovResults=function(res){
  const old={};S.ufs.forEach(u=>{old[u.sig]={nome:u.gov.nome,party:u.gov.party,comp:u.gov.comp,car:u.gov.car,prob:u.gov.prob,bio:u.gov.bio}});
  _ag28(res);
  S.ex=S.ex||{};
  S.ufs.forEach(u=>{const o=old[u.sig];if(o&&o.nome!==u.gov.nome){o.bio=o.bio||bioOf(Object.assign({},u.gov,o),u);S.ex[u.sig]=((S.ex[u.sig]||[]).concat(o)).slice(-2)}});
};
const _al28=aspList;
aspList=function(u){
  S.asp=S.asp||{};const had=S.asp[u.sig]&&S.asp[u.sig].c===S.lastElection;
  const l=_al28(u);
  if(!had){
    const ex=((S.ex||{})[u.sig]||[]).filter(e=>partyOf(e.party)&&!l.some(x=>x.nome===e.nome));
    if(ex.length&&Math.random()<.5){
      const e=ex[ex.length-1];
      const c={id:'x'+Math.floor(Math.random()*1e6),nome:e.nome,party:e.party,inc:false,ex:true,comp:e.comp,car:Math.min(100,e.car+6),prob:e.prob,bio:Object.assign({},e.bio,{hist:'Ex-governador que tenta voltar ao cargo. '+(e.bio.hist||'')})};
      if(l.length>=4)l.splice(l.length-1,1);l.push(c);S.ex[u.sig]=S.ex[u.sig].filter(x=>x.nome!==e.nome);
    }
  }
  return l;
};
// aviso de vertente radical em democracia
const _ps28=perfilSetup;
perfilSetup=function(){
  const h=_ps28(),dem=!['ditadura','monarquia','aristocracia'].includes(setup.regime);
  if(dem&&(setup.vert==='comun'||setup.vert==='nacion'))
    return h.replace(/<\/div>$/,`<div class="panel small" style="border-left:3px solid var(--red);margin-top:8px"><b>Aviso:</b> uma agenda ${setup.vert==='comun'?'comunista':'nacionalista radical'} sob regime democrático é muito difícil. Congresso, mercado e elites vão resistir, e cada medida cobra um preço alto. É possível, mas exige paciência e alianças.</div></div>`);
  return h;
};
render();
// ===== V14: oposição como campanha =====
const TEMAS={eco:'Economia e custo de vida',seg:'Segurança pública',sau:'Saúde',edu:'Educação',etic:'Combate à corrupção'};
function temaForca(k){
  const i=S.idx||{};
  if(k==='eco')return clamp(((S.infl-4.5)/6+(S.unemp-8)/6)/2+.3,0,1);
  if(k==='seg')return clamp((55-(i.seg||50))/30+.2,0,1);
  if(k==='sau')return clamp((55-(i.saude||50))/30+.2,0,1);
  if(k==='edu')return clamp((55-(i.educ||50))/30+.2,0,1);
  return clamp(S.scandal/30,0,1);
}
const aliSeats=()=>(S.opp.ali||[]).reduce((a,id)=>{const p=partyOf(id);return a+(p?p.seats:0)},0);
const aliadosUF=()=>S.ufs.filter(u=>u.gov&&u.gov.ally).length;
function viceBonus(){const o=S.opp;if(!o.vice)return 0;const p=partyOf(o.vice.pid);if(!p)return 0;return .01+p.seats*.002-(Math.abs(p.ideo-S.parties[0].ideo)>60?.02:0)}
facPlayer=function(canRun){
  const termo=(typeof govTermo==='function')?govTermo():0;
  if(S.opp){const o=S.opp;
    return clamp(1-termo/170+(o.prof-40)/250+(o.front||0)*.03+aliSeats()*.0012+aliadosUF()*.004+viceBonus()+(o.tema?temaForca(o.tema)*.04:0),.68,1.45)}
  return canRun?clamp(1+termo/220,.72,1.3):clamp(.9+termo/300,.68,1.12);
};
function forca(){return Math.round(clamp((facPlayer(true)-.7)/.7*100,0,100))}
// pesquisa "se a eleição fosse hoje"
let _pq={k:null,v:null};
function pesq(){
  const o=S.opp,k=[S.year,Math.floor(S.day/30),Math.round(o.prof),o.front,aliSeats(),aliadosUF(),o.vice&&o.vice.pid,o.tema,Math.round(S.pop),o.pesqY===S.year].join('|');
  if(_pq.k===k)return _pq.v;
  let v=null;
  try{
    const bk=JSON.stringify(S.asp||{}),ex=JSON.stringify(S.ex||{});
    const res=withSeed(hs(k),()=>runElection(false));
    S.asp=JSON.parse(bk);S.ex=JSON.parse(ex);
    const pr=res.pres;
    if(pr){
      const me=pr.cands.find(c=>c.i===0),riv=pr.cands.find(c=>c.i!==0);
      v={me:me.s1,riv:riv.s1,top:pr.cands.slice(0,3),runoff:pr.runoff,me2:me.s2,riv2:riv.s2,win:pr.win.i===0};
      if(pr.runoff&&me.s2==null){v.me2=null}
    }
  }catch(e){}
  _pq={k,v};return v;
}
const pc1=x=>(x*100).toFixed(1).replace('.',',')+'%';
function pesqHtml(){
  const p=pesq(),o=S.opp;if(!p)return '<p class="small mute">Sem pesquisa disponível.</p>';
  const exact=o.pesqY===S.year,mg=exact?'':' ± 3,5';
  const bar=(c,i)=>{const pt=S.parties[c.i];return `<div class="row" style="margin:3px 0;flex-wrap:nowrap"><span class="small" style="width:118px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${c.i===0?(S.prof?S.prof.nome:'Você'):c.nome}</span><div class="bar" style="flex:1"><div style="width:${c.s1*100}%;background:${pt.cor}"></div></div><span class="mono small" style="width:84px;text-align:right">${pc1(c.s1)}${mg}</span></div>`};
  let rows=p.top.map(bar).join('');
  if(!p.top.some(c=>c.i===0)){const me=S.parties[0];rows+=`<div class="row" style="margin:3px 0;flex-wrap:nowrap"><span class="small" style="width:118px">${S.prof?S.prof.nome:'Você'}</span><div class="bar" style="flex:1"><div style="width:${p.me*100}%;background:${me.cor}"></div></div><span class="mono small" style="width:84px;text-align:right">${pc1(p.me)}${mg}</span></div>`}
  const seg=p.runoff&&p.me2!=null?`<p class="small" style="margin:6px 0 0"><b>Segundo turno:</b> você ${pc1(p.me2)} × ${pc1(p.riv2)}. ${p.win?'<span class="up">Você venceria hoje.</span>':'<span class="dn">Você perderia hoje.</span>'}</p>`:`<p class="small" style="margin:6px 0 0">${p.win?'<span class="up">Você lidera a corrida.</span>':'<span class="dn">Você está atrás na corrida.</span>'}${p.runoff?' Fora do segundo turno.':''}</p>`;
  return rows+seg+`<p class="small mute" style="margin:4px 0 0">${exact?'Pesquisa interna: números exatos deste ano.':'Pesquisa pública, com margem de erro. A pesquisa interna dá o número exato.'}</p>`;
}
function vulns(){
  const a=[],i=S.idx||{};
  const add=(k,t,txt,s)=>a.push({k,t,txt,s});
  if(S.infl>6)add('eco','Inflação','está em '+f1(S.infl)+'% ao ano',S.infl-6);
  if(S.unemp>9)add('eco','Desemprego','está em '+f1(S.unemp)+'%',S.unemp-9);
  if((i.seg||50)<55)add('seg','Segurança','índice em '+f0(i.seg||0),55-(i.seg||0));
  if((i.saude||50)<55)add('sau','Saúde','índice em '+f0(i.saude||0),55-(i.saude||0));
  if((i.educ||50)<55)add('edu','Educação','índice em '+f0(i.educ||0),55-(i.educ||0));
  if(S.scandal>10)add('etic','Escândalos','índice em '+f0(S.scandal),S.scandal-10);
  if(S.debt/S.pib>1)add('eco','Dívida','em '+f0(S.debt/S.pib*100)+'% do PIB',(S.debt/S.pib-1)*20);
  return a.sort((x,y)=>y.s-x.s).slice(0,4);
}
// ações
Object.assign(OACT,{
  den:{n:'Atacar o governo',c:4,d:'Mais forte no tema que você escolheu e onde o governo vai mal.',f:o=>{
    const fz=o.tema?temaForca(o.tema):.3;
    if(Math.random()<.55+fz*.3){S.pop=clamp(S.pop-1.5-fz*2,0,100);o.prof+=3+fz*4;addLog('O ataque da oposição pegou e desgastou o governo.','good')}
    else{o.prof-=3;addLog('O ataque não colou e a oposição foi acusada de oportunismo.','bad')}}},
  arr:{n:'Arrecadar com apoiadores',c:0,d:'+9 no caixa partidário. Risco de caixa dois.',f:o=>{S.funds+=9;if(Math.random()<.22){S.scandal=(S.scandal||0)+3;o.prof-=5;addLog('Doação suspeita vira escândalo para o seu partido.','bad')}else addLog('Apoiadores fizeram doações ao partido.')}},
  pesq:{n:'Encomendar pesquisa interna',c:2,d:'Mostra os números exatos deste ano.',f:o=>{o.pesqY=S.year}}
});
['arr','pesq'].forEach(k=>{A['opp_'+k]=()=>{
  const o=S.opp,a=OACT[k];if(!o)return;if(o.acts[k]){S.toast='Você já fez isso neste ano.';return}
  if(S.funds<a.c){S.toast=`Isso custa ${a.c} do caixa partidário.`;return}
  S.funds-=a.c;o.acts[k]=1;a.f(o);o.prof=clamp(o.prof,0,100);clampAll();
}});
A.opp_tema=k=>{const o=S.opp;if(!o||!TEMAS[k])return;o.tema=o.tema===k?null:k;if(o.tema){addLog(`Sua campanha vai girar em torno de: ${TEMAS[k]}.`)}};
A.opp_vice=i=>{const o=S.opp;if(!o||!o.vices)return;const v=o.vices[+i];if(!v)return;if(o.vice){S.toast='Você já escolheu a chapa neste ciclo.';return}
  o.vice={pid:v.pid,nome:v.nome};const p=partyOf(v.pid);if(p)p.rel=clamp(p.rel+15,0,100);o.prof+=1;addLog(`${v.nome} (${p.sigla}) será seu vice na chapa.`,'good')};
A.opp_ali=pid=>{const o=S.opp;if(!o)return;o.ali=o.ali||[];const p=partyOf(pid);if(!p)return;
  if(o.ali.includes(pid)){o.ali=o.ali.filter(x=>x!==pid);return}
  if(o.ali.length>=4){S.toast='Máximo de 4 partidos aliados.';return}
  if(S.funds<5){S.toast='Fechar uma aliança custa 5 do caixa.';return}
  S.funds-=5;o.ali.push(pid);p.rel=clamp(p.rel+12,0,100);addLog(`O ${p.sigla} fecha aliança com a sua candidatura.`,'good')};
A.opp_com=sig=>{const o=S.opp;if(!o)return;if(S.funds<8){S.toast='Comício custa 8 do caixa partidário.';return}comicioUF(sig);o.prof=clamp(o.prof+1,0,100)};
// ciclo de candidatura
function oppNewCycle(){
  const o=S.opp,pl=S.parties[0];o.tema=null;o.vice=null;o.ali=[];o.pesqY=0;
  o.vices=S.parties.filter(p=>!p.player&&p.id!==o.gov.id).sort((a,b)=>Math.abs(a.ideo-pl.ideo)-Math.abs(b.ideo-pl.ideo)).slice(0,3).map(p=>({pid:p.id,nome:mkNome()}));
}
const _go29=goOpp;
goOpp=function(w,pr){_go29(w,pr);const o=S.opp;o.start={pop:S.pop,infl:S.infl,unemp:S.unemp,debt:S.debt/S.pib,y:S.year};o.laws=[];oppNewCycle();S.tab='op_camp'};
const _ol29=oppLose;
oppLose=function(w){_ol29(w);if(S.opp){oppNewCycle()}};
const _rg29=regain;regain=function(w){_rg29(w);S.tab='mapa'};
// eventos de oposição
const OEV=[
 {id:'pf',w:1,cond:()=>S.scandal>6,mk:()=>({ic:'papel',opp:true,t:'PF investiga ministro do governo',txt:'Uma operação atinge um ministro. A imprensa pede posição da oposição.',op:[
   {t:'Explorar o caso',f:()=>{if(Math.random()<.7){S.opp.prof+=4;S.pop=clamp(S.pop-2,0,100)}else{S.opp.prof-=3}}},
   {t:'Pedir apuração serena',f:()=>{S.opp.prof+=1.5}},{t:'Ficar quieto',f:()=>{}}]})},
 {id:'greve',w:1,cond:()=>S.infl>5||S.unemp>9,mk:()=>({ic:'punho',opp:true,t:'Greve geral contra o custo de vida',txt:'Sindicatos e caminhoneiros param o país contra a inflação e o desemprego.',op:[
   {t:'Apoiar a greve',f:()=>{S.opp.prof+=3;S.pop=clamp(S.pop-3,0,100);S.elite=clamp(S.elite-3,0,100)}},
   {t:'Propor mediação',f:()=>{S.opp.prof+=2}},{t:'Criticar a greve',f:()=>{S.opp.prof-=1;S.elite=clamp(S.elite+3,0,100)}}]})},
 {id:'centrao',w:1.2,cond:()=>true,mk:()=>{const p=pick(S.parties.filter(x=>!x.player&&x.id!==S.opp.gov.id));return {ic:'papel',opp:true,t:`O ${p.sigla} oferece apoio à sua candidatura`,txt:'Eles pedem espaço em um futuro governo em troca do tempo de TV e das cadeiras.',op:[
   {t:'Aceitar a aliança',f:()=>{S.opp.front=Math.min(3,(S.opp.front||0)+1);S.opp.prof-=2;p.rel=clamp(p.rel+15,0,100)}},
   {t:'Negociar (-3 caixa)',f:()=>{S.funds-=3;p.rel=clamp(p.rel+8,0,100);S.opp.prof+=.5}},
   {t:'Recusar e manter o discurso',f:()=>{S.opp.prof+=2}}]}}},
 {id:'debate',w:1,cond:()=>true,mk:()=>({ic:'livro',opp:true,t:'Debate na TV',txt:'Os candidatos da oposição são chamados para um debate nacional.',op:[
   {t:'Atacar o governo',f:()=>{if(Math.random()<.6){S.opp.prof+=4}else{S.opp.prof-=3}}},
   {t:'Apresentar propostas',f:()=>{S.opp.prof+=3}},{t:'Evitar o confronto',f:()=>{S.opp.prof-=1}}]})},
 {id:'fake',w:.8,cond:()=>true,mk:()=>({ic:'papel',opp:true,t:'Boato falso circula contra você',txt:'Um vídeo adulterado viraliza nas redes e atribui frases ao seu partido.',op:[
   {t:'Processar (-3 caixa)',f:()=>{S.funds-=3;S.opp.prof+=1}},{t:'Ignorar',f:()=>{if(Math.random()<.4)S.opp.prof-=3}},
   {t:'Contra-atacar',f:()=>{S.opp.prof+=2;S.scandal=(S.scandal||0)+1}}]})},
 {id:'doacao',w:.8,cond:()=>true,mk:()=>({ic:'moeda',opp:true,t:'Empresário oferece doação milionária',txt:'Ele quer "apenas ajudar a democracia" e pede uma audiência depois.',op:[
   {t:'Aceitar',f:()=>{S.funds+=10;if(Math.random()<.4){S.scandal=(S.scandal||0)+3;S.opp.prof-=6}}},{t:'Recusar',f:()=>{S.opp.prof+=2}}]})},
 {id:'pacote',w:1,cond:()=>S.pop>55,mk:()=>({ic:'papel',opp:true,t:'Governo anuncia pacote popular',txt:'O pacote agrada ao eleitor e tira espaço da oposição.',op:[
   {t:'Criticar o pacote',f:()=>{S.opp.prof+=Math.random()<.4?3:-2}},{t:'Apoiar a parte boa',f:()=>{S.opp.prof+=1;S.pop=clamp(S.pop+1,0,100)}},{t:'Propor algo melhor (-2 caixa)',f:()=>{S.funds-=2;S.opp.prof+=2}}]})}
];
function oppEvent(){
  const o=S.opp;if(!o||Math.random()>.75)return;
  const ok=OEV.filter(e=>e.cond()&&e.id!==o.lastEv);if(!ok.length)return;
  const e=pick(ok);o.lastEv=e.id;modal({kind:'evento',ev:e.mk()});
}
const _eyP=endYear;
endYear=function(){
  const was=!!S.opp,r=_eyP.apply(this,arguments);
  if(was&&S.opp&&!S.over){const o=S.opp;o.prof=clamp(o.prof-2,0,100);oppEvent();o.prof=clamp(o.prof,0,100)}
  return r;
};
// interface
function oppTop(){
  const o=S.opp,ne=nextElec(),left=ne?ne-S.year:0,p=pesq();
  return `<div class="top"><div class="t1"><span class="brand">MANDATO</span><span><span class="chip y">${S.year}</span> <span class="chip y">Candidatura</span></span></div>${clockHtml()}
  <div class="kpis">
   <div class="kpi"><span>Eleição</span><b>${left?ne:'-'}</b><i class="mute">em ${left} ano${left===1?'':'s'}</i></div>
   <div class="kpi"><span>Voto hoje</span><b>${p?pc1(p.me):'-'}</b><i class="${p&&p.win?'up':'dn'}">${p&&p.win?'à frente':'atrás'}</i></div>
   <div class="kpi"><span>Força</span><b>${forca()}</b><i class="mute">de 100</i></div>
   <div class="kpi"><span>Reconhec.</span><b>${f0(o.prof)}%</b><i class="mute">desgaste ${o.loss}/3</i></div>
   <div class="kpi"><span>Caixa</span><b>${f0(S.funds)}</b><i class="mute">partido</i></div></div></div>`;
}
function opCamp(){
  const o=S.opp,ne=nextElec(),left=ne?ne-S.year:0;
  const ck=(ok,t,tab)=>`<div class="small row" style="flex-wrap:nowrap;justify-content:space-between"><span>${ok?'✅':'⬜'} ${t}</span>${ok?'':`<button style="padding:1px 9px;min-height:26px;font-size:12px" data-act="tab" data-arg="${tab}">Ir</button>`}</div>`;
  const v=vulns();
  const btn=k=>{const a=OACT[k],done=o.acts[k];return `<div class="small" style="margin:5px 0"><button ${done||S.funds<a.c?'disabled':''} data-act="opp_${k}">${a.n}${a.c?` (-${a.c})`:''}</button> <span class="mute">${done?'feito neste ano':a.d}</span></div>`};
  return `${profHtml()}
  <div class="panel hi"><b>Pesquisa: se a eleição fosse hoje</b>${pesqHtml()}</div>
  <div class="panel"><b>Força da candidatura: ${forca()}/100</b><div class="bar" style="margin:6px 0"><div style="width:${forca()}%"></div></div>
   <p class="small mute" style="margin:0">Reconhecimento ${f0(o.prof)}% · aprovação do governo ${f0(S.pop)}% (quanto menor, melhor para você) · ${aliSeats()} cadeiras aliadas · ${aliadosUF()} governadores aliados · frente ampla ${o.front||0}/3${o.vice?' · vice definido':''}${o.tema?' · tema: '+TEMAS[o.tema]:''}</p></div>
  <div class="panel"><b>Rumo à eleição de ${ne||'?'}</b> <span class="small mute">(${left} ano${left===1?'':'s'})</span>
   ${ck(!!o.tema,'Escolher o tema da campanha','op_ali')}${ck(!!o.vice,'Definir o vice da chapa','op_ali')}${ck((o.ali||[]).length>=2,'Fechar ao menos 2 alianças partidárias','op_ali')}${ck(Object.keys(S.apoio||{}).length>=5,'Apoiar candidatos em 5 estados','op_mapa')}${ck(o.pesqY===S.year,'Encomendar pesquisa interna','op_camp')}${ck(S.funds>=25,'Ter 25 de caixa para a reta final','op_camp')}</div>
  <div class="panel"><b>Ações do ano</b>${['den','obs','mid','tour','front','arr','pesq'].map(btn).join('')}</div>
  <div class="panel"><b>Onde o governo vai mal</b>${v.length?v.map(x=>`<div class="small" style="margin:4px 0"><b>${x.t}</b> <span class="mute">${x.txt}</span>${o.tema===x.k?' <span class="tag">seu tema</span>':''}</div>`).join(''):'<p class="small mute">O governo vai bem. Será difícil atacar. Foque em alianças e estados.</p>'}</div>`;
}
function opAli(){
  const o=S.opp,pl=S.parties[0];
  const tema=`<div class="panel"><b>Tema da campanha</b><p class="small mute" style="margin:2px 0 6px">Quanto pior o governo estiver no tema, mais forte o seu ataque.</p><div class="pills">${Object.keys(TEMAS).map(k=>`<button class="${o.tema===k?'on':''}" data-act="opp_tema" data-arg="${k}">${TEMAS[k]} · ${f0(temaForca(k)*100)}%</button>`).join('')}</div></div>`;
  const vice=`<div class="panel"><b>Vice da chapa</b>${o.vice?`<p class="small">${o.vice.nome} (${partyOf(o.vice.pid).sigla})</p>`:`<p class="small mute" style="margin:2px 0 6px">Escolha com cuidado: o vice traz votos e conflito.</p>${(o.vices||[]).map((v,i)=>{const p=partyOf(v.pid);return `<div class="row small" style="justify-content:space-between;flex-wrap:nowrap"><span>${v.nome} <b style="color:${p.cor}">${p.sigla}</b> · ${p.seats} cad. · ${ideoLabel(p.ideo)}</span><button data-act="opp_vice" data-arg="${i}">Escolher</button></div>`}).join('')}`}</div>`;
  const als=`<div class="panel"><b>Alianças (${(o.ali||[]).length}/4)</b><p class="small mute" style="margin:2px 0 6px">Fechar aliança custa 5. Cada aliado soma cadeiras e tempo de TV.</p>${S.parties.filter(p=>!p.player).sort((a,b)=>Math.abs(a.ideo-pl.ideo)-Math.abs(b.ideo-pl.ideo)).map(p=>{const on=(o.ali||[]).includes(p.id),gov=p.id===o.gov.id;return `<div class="row small" style="justify-content:space-between;flex-wrap:nowrap;margin:3px 0"><span>${badge(p,16)} <b>${p.sigla}</b> · ${p.seats} cad. · ${ideoLabel(p.ideo)} · rel ${f0(p.rel)}${gov?' · governo':''}</span><button data-act="opp_ali" data-arg="${p.id}" ${gov?'disabled':''}>${on?'Romper':'Aliar'}</button></div>`}).join('')}</div>`;
  return tema+vice+als;
}
function opMapa(){
  const top=S.ufs.slice().sort((a,b)=>b.pop-a.pop).slice(0,6);
  return `${apoioResumo()}<div class="panel"><b>Comícios nos maiores colégios eleitorais</b><p class="small mute" style="margin:2px 0 6px">Cada comício custa 8 e dá reconhecimento. Governadores aliados ajudam na eleição presidencial.</p><div class="pills">${top.map(u=>`<button data-act="opp_com" data-arg="${u.sig}" ${S.funds<8?'disabled':''}>${u.sig}</button>`).join('')}</div></div>${viewMapa()}`;
}
function opGov(){
  const o=S.opp,s=o.start||{},d=(a,b,dec)=>{const x=a-b;return `<i class="${x<=0?'up':'dn'}">${x>0?'+':''}${x.toFixed(dec)}</i>`};
  return `<div class="panel"><b>Governo ${o.gov.nome} (${o.gov.sigla})</b>
   <p class="small" style="margin:4px 0">Aprovação: <b>${f0(S.pop)}%</b> (início ${f0(s.pop||0)}%) · Inflação: <b>${f1(S.infl)}%</b> ${d(S.infl,s.infl||0,1)} · Desemprego: <b>${f1(S.unemp)}%</b> ${d(S.unemp,s.unemp||0,1)} · Dívida/PIB: <b>${f0(S.debt/S.pib*100)}%</b> ${d(S.debt/S.pib*100,(s.debt||0)*100,0)}</p>
   <p class="small mute" style="margin:0">Base no Congresso: ${coalSeats()} de 100 cadeiras.</p></div>
  <div class="panel"><b>Leis que o governo aprovou</b>${(o.laws||[]).length?(o.laws.slice().reverse().slice(0,10).map(l=>`<div class="small" style="margin:3px 0">${l.y} · ${l.n}</div>`).join('')):'<p class="small mute">Nenhuma até agora.</p>'}</div>
  <div class="panel"><b>Pontos de ataque</b>${vulns().map(x=>`<div class="small" style="margin:3px 0"><b>${x.t}</b> <span class="mute">${x.txt}</span></div>`).join('')||'<p class="small mute">Poucos pontos fracos hoje.</p>'}</div>`;
}
const _vm29=viewMain;
viewMain=function(){
  if(!S||!S.opp){if(S&&/^op_/.test(S.tab))S.tab='mapa';return _vm29()}
  if(!/^op_/.test(S.tab))S.tab='op_camp';
  const tabs=[['op_camp','Campanha'],['op_mapa','Estados'],['op_ali','Alianças'],['op_gov','Governo'],['op_part','Partido']];
  const v={op_camp:opCamp,op_mapa:opMapa,op_ali:opAli,op_gov:opGov,op_part:()=>viewPartido()+viewLog()}[S.tab]();
  return `${oppTop()}${S.toast?`<div class="panel hi small" role="status">${S.toast}</div>`:''}${v}${liveHtml()}<button class="pri endyear" data-act="end" ${S.over?'disabled':''}>Pular para o fim do ano</button>
  <nav class="bottom" aria-label="Seções"><div>${tabs.map(([k,n])=>`<button class="${S.tab===k?'on':''}" data-act="tab" data-arg="${k}">${n}</button>`).join('')}</div></nav>${viewModal()}`;
};
render();
// ===== V15: campanha de 10 dias antes do 2º turno =====
const inRun=pr=>pr&&pr.runoff&&(pr.cands[0].i===0||pr.cands[1].i===0);
const segMe=pr=>pr.cands[0].i===0?pr.cands[0]:pr.cands[1];
const segRiv=pr=>pr.cands[0].i===0?pr.cands[1]:pr.cands[0];
const SEGA={
 tv:{n:'Horário eleitoral',d:1,c:3,m:3,t:'Spots na TV e no rádio. Pode repetir.'},
 com:{n:'Comício de massa',d:2,c:8,m:1,t:'Grande ato numa capital. Custa caixa e tempo.'},
 deb:{n:'Debate na TV',d:2,c:0,m:1,t:'Alto risco, alto retorno.'},
 atq:{n:'Atacar o rival',d:1,c:0,m:2,t:'Pode colar ou virar bumerangue.'},
 apo:{n:'Buscar apoio dos eliminados',d:2,c:4,m:1,t:'Traz os votos de quem ficou de fora, se forem próximos de você.'},
 gov:{n:'Mobilizar governadores aliados',d:2,c:0,m:1,t:'Rende conforme o número de governadores aliados.'}
};
const _ah30=apurHtml;
apurHtml=function(m){
  const pr=m.res&&m.res.pres;
  if(!inRun(pr)||(pr.seg&&pr.seg.done))return _ah30(m);
  if(m.tab==='seg'&&pr.seg)return segHtml(m,pr);
  let h=_ah30(m);
  if(m.t>=100){
    const me=segMe(pr),rv=segRiv(pr),P=S.parties;
    h=h.replace(/<div class="panel hi small"><b>Segundo turno:[\s\S]*?<\/div>/,`<div class="panel hi small"><b>Vai para o segundo turno</b> em 10 dias: ${me.nome} (${P[me.i].sigla}) × ${rv.nome} (${P[rv.i].sigla}). Use o tempo para fazer campanha.</div>`);
    h=h.replace(/<div style="margin-top:12px"><button class="pri" data-act="close">Concluir<\/button><\/div>/,`<div style="margin-top:12px"><button class="pri" data-act="segIni">Campanha do 2º turno (10 dias)</button></div>`);
  }
  return h;
};
A.segIni=()=>{const m=S.modals[0],pr=m&&m.res&&m.res.pres;if(!inRun(pr))return;pr.seg=pr.seg||{dia:0,pts:0,rp:0,acts:{},log:[],done:false};m.tab='seg'};
A.segAct=k=>{
  const m=S.modals[0],pr=m&&m.res&&m.res.pres,a=SEGA[k];if(!inRun(pr)||!pr.seg||!a)return;
  const sg=pr.seg;
  if((sg.acts[k]||0)>=a.m){S.toast='Você já usou isso o máximo de vezes.';return}
  if(sg.dia+a.d>10){S.toast='Não há dias suficientes para isso.';return}
  if(S.funds<a.c){S.toast=`Isso custa ${a.c} do caixa partidário.`;return}
  const me=segMe(pr),rv=segRiv(pr),P=S.parties;let g=0,txt='';
  S.funds-=a.c;sg.acts[k]=(sg.acts[k]||0)+1;sg.dia+=a.d;
  if(k==='tv'){g=rnd(.6,1.8);txt='Seus spots reforçaram a mensagem da campanha.'}
  else if(k==='com'){g=rnd(1,3)+(S.camp||0)*.3;txt='O comício lotou a avenida e rendeu manchetes.'}
  else if(k==='deb'){const ok=Math.random()<.55;g=ok?rnd(2.5,4.5):-rnd(2,4);txt=ok?'Você foi bem no debate e ganhou o dia.':'Você tropeçou no debate e o rival aproveitou.'}
  else if(k==='atq'){const ok=Math.random()<.6;g=ok?rnd(1,2):-rnd(1.5,2.5);txt=ok?'O ataque pegou e o rival perdeu terreno.':'O ataque virou bumerangue.'}
  else if(k==='apo'){
    const wm=Math.exp(-Math.abs(P[0].ideo-0)/1e9);let s=0;
    pr.cands.forEach(c=>{if(c.i===me.i||c.i===rv.i)return;const d1=Math.abs(P[c.i].ideo-P[me.i].ideo),d2=Math.abs(P[c.i].ideo-P[rv.i].ideo),a1=Math.exp(-d1/40),a2=Math.exp(-d2/40);s+=c.s1*100*(a1-a2)/(a1+a2)});
    g=clamp(s*.3,-1,5);txt=g>0.5?'Candidatos eliminados declararam apoio a você.':'Os eliminados ficaram neutros ou se aproximaram do rival.';
  }
  else if(k==='gov'){g=clamp(aliadosUF()*.3+rnd(0,.6),0,3.5);txt=g>0.8?'Governadores aliados foram às ruas por você.':'Poucos governadores aliados ajudaram.'}
  const rg=rnd(0,1.1)*a.d/1.5;
  sg.pts+=g;sg.rp+=rg;
  sg.log.unshift(`Dia ${sg.dia}: ${txt} O rival também fez campanha.`);sg.log=sg.log.slice(0,6);
};
A.segFim=()=>{
  const m=S.modals[0],pr=m&&m.res&&m.res.pres;if(!inRun(pr)||!pr.seg)return;
  const sg=pr.seg,me=segMe(pr),rv=segRiv(pr);
  const v=clamp(me.s2+(sg.pts-sg.rp)/100+rnd(-.012,.012),.04,.96);
  me.s2=v;rv.s2=1-v;pr.win=v>=.5?me:rv;sg.done=true;m.tab='pres';
  addLog(`Segundo turno: ${pr.win.nome} venceu com ${(Math.max(v,1-v)*100).toFixed(1).replace('.',',')}%.`,pr.win.i===0?'good':'bad');
};
function segHtml(m,pr){
  const sg=pr.seg,me=segMe(pr),rv=segRiv(pr),P=S.parties,left=10-sg.dia;
  const est=clamp(me.s2+(sg.pts-sg.rp)/100,.04,.96),nz=Math.sin(sg.dia*1.7+me.i)*.012,sh=clamp(est+nz,0,1);
  const row=(c,v)=>`<div class="row" style="margin:4px 0;flex-wrap:nowrap">${badge(P[c.i],22)}<span class="small" style="width:120px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${c.nome}</span><div class="bar" style="flex:1"><div style="width:${v*100}%;background:${P[c.i].cor}"></div></div><b class="mono small" style="width:56px;text-align:right">${(v*100).toFixed(1).replace('.',',')}%</b></div>`;
  const btn=k=>{const a=SEGA[k],used=sg.acts[k]||0,dis=used>=a.m||sg.dia+a.d>10||S.funds<a.c;return `<div class="small" style="margin:5px 0"><button ${dis?'disabled':''} data-act="segAct" data-arg="${k}">${a.n} (${a.d} dia${a.d>1?'s':''}${a.c?`, -${a.c}`:''})</button> <span class="mute">${used>=a.m&&a.m>1?`${used}/${a.m} · `:used>=a.m?'feito · ':''}${a.t}</span></div>`};
  return `<h2 style="margin-top:0">Segundo turno: campanha</h2>
   <div class="row" style="justify-content:space-between"><span class="small mute">Faltam ${left} dia${left===1?'':'s'}</span><b class="mono" style="color:var(--gold)">Dia ${sg.dia}/10</b></div><div class="bar"><div style="width:${sg.dia*10}%"></div></div>
   <div class="panel" style="margin-top:8px"><b class="small">Pesquisa de intenção de voto</b>${row(me,sh)}${row(rv,1-sh)}<p class="small mute" style="margin:2px 0 0">Caixa partidário: ${f0(S.funds)}. A pesquisa tem margem de erro.</p></div>
   <div class="panel"><b class="small">Ações</b>${Object.keys(SEGA).map(btn).join('')}</div>
   ${sg.log.length?`<div class="panel small">${sg.log.map(x=>`<div style="margin:3px 0">${x}</div>`).join('')}</div>`:''}
   <div style="margin-top:12px"><button class="pri" data-act="segFim">${sg.dia>=10?'Ir às urnas':'Encerrar a campanha e ir às urnas'}</button></div>`;
}
render();
// ===== V16: desgaste político (derrotas com peso) =====
const DESG={seg:1,fora:2,max:3};
const _ap31=applyPres;
applyPres=function(pr){window.__pt=(pr.runoff&&inRun(pr))?DESG.seg:DESG.fora;return _ap31(pr)};
const _go31=goOpp;
goOpp=function(w,pr){
  const pts=window.__pt||1;_go31(w,pr);
  if(!S.opp)return;S.opp.loss=pts;
  const m=S.modals[S.modals.length-1];
  if(m&&m.titulo&&/Você perdeu/.test(m.titulo))m.txt=`${w.nome} (${S.parties[w.i].sigla}) assumiu o Planalto. ${pts===2?'Você nem chegou ao segundo turno.':'Você perdeu no segundo turno.'} Você agora é líder da oposição e acumulou ${pts} ponto${pts>1?'s':''} de desgaste (limite: ${DESG.max}). Denuncie, monte alianças, escolha um vice e prepare a volta.`;
};
oppLose=function(w){
  const o=S.opp,pts=window.__pt||1;o.loss+=pts;
  if(o.loss>=DESG.max)return endGame('Esquecido pela história',`Seu desgaste político chegou a ${o.loss} pontos. ${w.nome} (${S.parties[w.i].sigla}) venceu de novo e o seu projeto presidencial virou nota de rodapé.`);
  oppSetGov(w);o.prof=Math.max(20,o.prof-(pts===2?14:8));o.front=Math.max(0,(o.front||0)-1);oppNewCycle();
  addLog(`Nova derrota presidencial (+${pts} de desgaste, ${o.loss}/${DESG.max}). ${w.nome} governa.`,'bad');
  modal({kind:'texto',ic:'papel',titulo:`Desgaste ${o.loss}/${DESG.max}`,txt:`${w.nome} (${S.parties[w.i].sigla}) venceu. ${pts===2?'Você ficou fora do segundo turno (+2 de desgaste).':'Você perdeu o segundo turno (+1 de desgaste).'} Com ${DESG.max} pontos, o jogo acaba. Vencer a eleição zera o desgaste.`});
};
function desgasteHtml(){
  const o=S.opp,n=o.loss||0;
  const pip=i=>`<span style="display:inline-block;width:14px;height:14px;border-radius:50%;margin-right:4px;background:${i<n?'var(--red)':'transparent'};border:2px solid var(--red)"></span>`;
  return `<div class="panel" style="border-left:3px solid var(--red)"><div class="row" style="justify-content:space-between"><b>Desgaste político</b><span>${[0,1,2].map(pip).join('')}<b class="mono">${n}/${DESG.max}</b></span></div>
   <div class="small" style="margin-top:6px"><b>Como funciona:</b><br>Perder o segundo turno: <b>+1</b> (você ainda era competitivo).<br>Ficar fora do segundo turno: <b>+2</b> (o eleitor preferiu outros).<br>Chegou a <b>3</b>: fim de jogo, "esquecido pela história".<br>Vencer a eleição presidencial: <b>zera</b> o desgaste.</div></div>`;
}
const _oc31=opCamp;
opCamp=function(){return _oc31().replace('<div class="panel hi"><b>Pesquisa',desgasteHtml()+'<div class="panel hi"><b>Pesquisa')};
// avisos nas telas de eleição
const _ah31=apurHtml;
apurHtml=function(m){
  let h=_ah31(m);const pr=m.res&&m.res.pres;
  if(!pr)return h;
  const cur=S.opp?S.opp.loss:0;
  if(m.tab==='seg'&&pr.seg&&!pr.seg.done)
    h=h.replace(/<div style="margin-top:12px"><button class="pri" data-act="segFim"/,`<p class="small mute" style="margin:8px 0 0">Perder este segundo turno custa <b>1 ponto</b> de desgaste (você está com ${cur}/${DESG.max}).</p><div style="margin-top:12px"><button class="pri" data-act="segFim"`);
  else if(m.t>=100&&m.tab==='pres'&&pr.win.i!==0&&(!pr.runoff||!inRun(pr)||(pr.seg&&pr.seg.done))){
    const pts=(pr.runoff&&inRun(pr))?DESG.seg:DESG.fora;
    h=h.replace(/<div style="margin-top:12px"><button class="pri" data-act="close">Concluir/,`<div class="panel small" style="border-left:3px solid var(--red)"><b>Desgaste político +${pts}.</b> ${pts===2?'Ficar fora do segundo turno pesa 2 pontos.':'Perder o segundo turno pesa 1 ponto.'} Com ${DESG.max} pontos, o jogo acaba. Você está com ${Math.min(DESG.max,cur+pts)}/${DESG.max}.</div><div style="margin-top:12px"><button class="pri" data-act="close">Concluir`);
  }
  return h;
};
render();
// ===== V17: jornal do dia, epílogo, conquistas e efeitos =====
(function(){const st=document.createElement('style');st.textContent=`
.paper{background:#efe6d2;color:#1b1b1b;border:3px double #3a3326;border-radius:4px;padding:12px;font-family:Georgia,'Times New Roman',serif}
.paper h3{margin:0;font-size:26px;line-height:1.05;text-align:center;letter-spacing:1px}
.paper .mast{border-bottom:2px solid #1b1b1b;padding-bottom:4px;margin-bottom:6px;text-align:center}
.paper .mast small{display:flex;justify-content:space-between;font-size:11px;font-family:var(--body,sans-serif)}
.paper .head{font-size:23px;font-weight:700;line-height:1.15;margin:8px 0 4px}
.paper .sub{font-size:14px;margin:0 0 8px;color:#3a3326}
.paper .col{border-top:1px solid #1b1b1b;margin-top:8px;padding-top:6px;font-size:14px;line-height:1.4}
.paper .col b{font-variant:small-caps}
.paper svg{display:block;width:100%;height:auto;border:1px solid #1b1b1b;background:#f6efdc}
.fxc{position:fixed;inset:0;pointer-events:none;z-index:9999}
@keyframes shk{0%,100%{transform:translate(0)}20%{transform:translate(-6px,3px)}40%{transform:translate(5px,-4px)}60%{transform:translate(-4px,-2px)}80%{transform:translate(3px,4px)}}
body.shake #app{animation:shk .5s}
.kup{color:var(--green)!important}.kdn{color:var(--red)!important}
.conq{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:6px}
.conq div{border:1px solid var(--line);border-radius:8px;padding:6px 8px;font-size:12px;line-height:1.3}
.conq .off{opacity:.45}
`;document.head.appendChild(st)})();
// preferências de efeitos
let FX={som:1,fx:1};try{FX=Object.assign(FX,JSON.parse(localStorage.getItem('mandato_fx')||'{}'))}catch(e){}
const fxSave=()=>{try{localStorage.setItem('mandato_fx',JSON.stringify(FX))}catch(e){}};
A.fxSom=()=>{FX.som=FX.som?0:1;fxSave();if(FX.som)beep('ok')};
A.fxVis=()=>{FX.fx=FX.fx?0:1;fxSave()};
let _ac=null;
function beep(k){
  if(!FX.som)return;
  try{
    _ac=_ac||new (window.AudioContext||window.webkitAudioContext)();
    const seq={ok:[[523,.09],[659,.09],[784,.16]],win:[[523,.1],[659,.1],[784,.1],[1046,.25]],lose:[[392,.15],[330,.15],[262,.3]],conq:[[784,.08],[988,.08],[1175,.2]],news:[[440,.07],[440,.07]]}[k]||[];
    let t=_ac.currentTime;
    seq.forEach(([f,d])=>{const o=_ac.createOscillator(),g=_ac.createGain();o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(.06,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g);g.connect(_ac.destination);o.start(t);o.stop(t+d);t+=d*.9});
  }catch(e){}
}
function confete(){
  if(!FX.fx)return;
  try{
    const c=document.createElement('canvas');c.className='fxc';c.width=innerWidth;c.height=innerHeight;document.body.appendChild(c);
    const x=c.getContext('2d'),cols=['#e3ab3c','#58b88a','#4f9bc9','#d95a43','#e9f0ec'];
    const ps=Array.from({length:90},()=>({x:Math.random()*c.width,y:-20-Math.random()*c.height*.4,vx:(Math.random()-.5)*3,vy:2+Math.random()*4,r:3+Math.random()*4,c:cols[Math.floor(Math.random()*cols.length)],a:Math.random()*6}));
    let n=0;(function f(){x.clearRect(0,0,c.width,c.height);ps.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.a+=.15;x.save();x.translate(p.x,p.y);x.rotate(p.a);x.fillStyle=p.c;x.fillRect(-p.r,-p.r/2,p.r*2,p.r);x.restore()});if(++n<110)requestAnimationFrame(f);else c.remove()})();
  }catch(e){}
}
function tremor(){if(!FX.fx)return;document.body.classList.add('shake');setTimeout(()=>document.body.classList.remove('shake'),520)}
// ---------- conquistas ----------
const CONQ=[
 {id:'ano1',n:'Primeiro ano',d:'Complete um ano de governo.',ok:()=>true},
 {id:'dez',n:'Década no poder',d:'Dez anos no jogo.',ok:()=>S.year-S.j0.y>=10},
 {id:'contas',n:'Contas em ordem',d:'Dívida abaixo de 45% do PIB.',ok:()=>S.debt/S.pib<.45},
 {id:'pleno',n:'Quase pleno emprego',d:'Desemprego abaixo de 5%.',ok:()=>S.unemp<5},
 {id:'casa',n:'Casa arrumada',d:'Inflação abaixo de 3,5% e crescimento acima de 3%.',ok:()=>S.infl<3.5&&S.growth>3},
 {id:'amado',n:'Querido do povo',d:'Aprovação de 75% ou mais.',ok:()=>S.pop>=75},
 {id:'ruas',n:'Sobrevivente das ruas',d:'Supere uma onda de revolta.',ok:()=>S.ruaPico>=60&&(S.revolta||0)<20},
 {id:'limpo',n:'Mãos limpas',d:'Escândalo abaixo de 3 depois de 8 anos.',ok:()=>S.year-S.j0.y>=8&&S.scandal<3},
 {id:'potencia',n:'Potência independente',d:'Autonomia estratégica acima de 70.',ok:()=>{try{return autonomia().tot>70}catch(e){return false}}},
 {id:'atomo',n:'Clube atômico',d:'Realize o primeiro teste nuclear.',ok:()=>!!(S.pw&&S.pw.nuc&&S.pw.nuc.tested)},
 {id:'aliados',n:'Mapa amigo',d:'15 ou mais governadores aliados.',ok:()=>S.ufs.filter(u=>u.gov&&u.gov.ally).length>=15},
 {id:'reeleito',n:'Reeleito',d:'Vença a reeleição presidencial.',ok:()=>false},
 {id:'volta',n:'A volta por cima',d:'Volte ao Planalto depois da oposição.',ok:()=>false},
 {id:'oposicao',n:'Resistência',d:'Lidere a oposição.',ok:()=>!!S.opp},
 {id:'caixa',n:'Cofre cheio',d:'Mais de 150 bi em caixa.',ok:()=>S.treasury>150}
];
function unlock(id,silent){
  S.ach=S.ach||{};if(S.ach[id])return false;const c=CONQ.find(x=>x.id===id);if(!c)return false;
  S.ach[id]=S.year;S.achNew=(S.achNew||[]);S.achNew.push(c.n);addLog(`Conquista: ${c.n}.`,'good');
  if(!silent){confete();beep('conq')}return true;
}
function checkConq(){CONQ.forEach(c=>{try{if(c.ok())unlock(c.id,true)}catch(e){}})}
function conqHtml(){
  S.ach=S.ach||{};const n=Object.keys(S.ach).length;
  return `<div class="panel"><div class="row" style="justify-content:space-between"><b>Conquistas</b><span class="small mute">${n}/${CONQ.length}</span></div><div class="conq" style="margin-top:6px">${CONQ.map(c=>`<div class="${S.ach[c.id]?'':'off'}"><b>${S.ach[c.id]?'🏅':'🔒'} ${c.n}</b><br><span class="mute">${c.d}</span></div>`).join('')}</div>
   <div class="row small" style="margin-top:8px"><button data-act="fxSom">Som: ${FX.som?'sim':'não'}</button><button data-act="fxVis">Efeitos visuais: ${FX.fx?'sim':'não'}</button></div></div>`;
}
const _vp32=viewPartido;viewPartido=function(){return conqHtml()+_vp32()};
// hooks de reeleição/volta
const _ap32=applyPres;
applyPres=function(pr){
  const wasOpp=!!S.opp,me=pr.win.i===0,could=pr.canRun;
  const r=_ap32.apply(this,arguments);
  if(me&&could&&!wasOpp){unlock('reeleito',true);confete();beep('win')}
  else if(me&&wasOpp){unlock('volta',true);confete();beep('win')}
  else if(!me){beep('lose')}
  return r;
};
// ---------- jornal do dia ----------
const f1b=x=>x.toFixed(1).replace('.',',');
function jSnap(){return {pib:S.pib,pop:S.pop,infl:S.infl,unemp:S.unemp,debt:S.debt/S.pib*100,sc:S.scandal||0,tr:S.treasury}}
function manchete(p,c){
  const L=[];const add=(s,h,sub)=>L.push({s,h,sub});
  const dp=c.pop-p.pop;
  if(dp<=-8)add(Math.abs(dp),`Aprovação despenca ${f0(-dp)} pontos e governo vira alvo`,`A popularidade cai para ${f0(c.pop)}%, a pior marca recente.`);
  if(dp>=6)add(dp*1.2,`Governo ganha fôlego: aprovação sobe ${f0(dp)} pontos`,`O índice chega a ${f0(c.pop)}% e anima a base aliada.`);
  if(c.infl-p.infl>=2)add((c.infl-p.infl)*2.2,`Preços disparam: inflação chega a ${f1b(c.infl)}%`,'O custo de vida pesa no bolso e domina as conversas nas feiras.');
  if(p.infl-c.infl>=2)add((p.infl-c.infl)*2,`Inflação cede para ${f1b(c.infl)}% e alivia o bolso`,'Economistas falam em "aterrissagem suave", mas pedem cautela.');
  if(c.unemp-p.unemp>=1.5)add((c.unemp-p.unemp)*3,`Desemprego sobe para ${f1b(c.unemp)}% e preocupa sindicatos`,'Fábricas anunciam demissões e a fila do seguro-desemprego cresce.');
  if(p.unemp-c.unemp>=1.5)add((p.unemp-c.unemp)*3,`Mais empregos: desemprego cai para ${f1b(c.unemp)}%`,'Vagas formais crescem e o consumo reage.');
  if(S.growth>=4)add(S.growth*1.5,`Economia cresce ${f1b(S.growth)}% e surpreende o mercado`,'Indústria e serviços puxam o resultado do ano.');
  if(S.growth<0)add(-S.growth*3,`Recessão: PIB encolhe ${f1b(-S.growth)}%`,'Analistas revisam projeções e o setor produtivo pede socorro.');
  if(c.debt-p.debt>=8)add((c.debt-p.debt)*.8,`Dívida sobe para ${f0(c.debt)}% do PIB`,'Credores acompanham o ritmo dos gastos com lupa.');
  if(c.sc-p.sc>=6)add((c.sc-p.sc)*1.3,'Escândalo abala o Planalto','Oposição pede CPI e a base aliada fica dividida.');
  if(c.tr<5)add(14,'Cofres quase vazios: governo corre atrás de caixa','O Tesouro opera no limite e o ajuste fiscal volta à pauta.');
  if(!L.length)return {h:S.opp?`Ano de bastidores: ${S.opp.gov.nome} governa sem grandes sustos`:'Ano de relativa calmaria política',sub:`Aprovação em ${f0(c.pop)}%, inflação em ${f1b(c.infl)}% e desemprego em ${f1b(c.unemp)}%.`};
  return L.sort((a,b)=>b.s-a.s)[0];
}
function charge(c){
  const mood=c.pop<38||c.infl>8?'fogo':c.pop>=62?'festa':(c.tr<15||c.debt>105)?'cofre':'neutro';
  const fala={fogo:'"Está tudo sob controle!"',festa:'"Nunca antes neste país!"',cofre:'"Cadê o dinheiro?"',neutro:'"Seguimos o plano."'}[mood];
  const bg={fogo:'<path d="M20 130 Q30 80 45 110 Q55 70 70 112 Q85 85 95 130Z" fill="#d95a43"/><path d="M215 130 Q225 90 240 112 Q252 80 270 130Z" fill="#e3ab3c"/>',
    festa:'<circle cx="40" cy="40" r="14" fill="#4f9bc9"/><line x1="40" y1="54" x2="55" y2="120" stroke="#1b1b1b"/><circle cx="250" cy="35" r="14" fill="#d95a43"/><line x1="250" y1="49" x2="235" y2="120" stroke="#1b1b1b"/>',
    cofre:'<rect x="215" y="85" width="50" height="45" fill="#8a8575" stroke="#1b1b1b"/><text x="240" y="113" text-anchor="middle" font-size="22" fill="#1b1b1b">0</text>',
    neutro:'<rect x="30" y="95" width="40" height="35" fill="#cfc6ae" stroke="#1b1b1b"/><rect x="230" y="85" width="40" height="45" fill="#cfc6ae" stroke="#1b1b1b"/>'}[mood];
  return `<svg viewBox="0 0 300 140" role="img" aria-label="Charge do dia">${bg}
   <rect x="125" y="95" width="50" height="35" fill="#6b5b3a" stroke="#1b1b1b"/><circle cx="150" cy="62" r="17" fill="#e8c9a0" stroke="#1b1b1b" stroke-width="2"/>
   <rect x="138" y="78" width="24" height="20" fill="#2b4650" stroke="#1b1b1b"/>
   <circle cx="144" cy="60" r="2" fill="#1b1b1b"/><circle cx="156" cy="60" r="2" fill="#1b1b1b"/>
   ${mood==='fogo'||mood==='cofre'?'<path d="M143 70 Q150 66 157 70" stroke="#1b1b1b" fill="none" stroke-width="2"/>':'<path d="M143 68 Q150 74 157 68" stroke="#1b1b1b" fill="none" stroke-width="2"/>'}
   <rect x="168" y="8" width="124" height="30" rx="8" fill="#fff" stroke="#1b1b1b"/><text x="230" y="27" text-anchor="middle" font-size="11" font-family="Georgia,serif" fill="#1b1b1b">${fala}</text></svg>`;
}
function colunas(c){
  const i=S.idx||{},pos=[],neg=[];
  if(S.growth>=2.5)pos.push(`o PIB cresce ${f1b(S.growth)}%`);
  if(c.unemp<7)pos.push(`o desemprego está em ${f1b(c.unemp)}%`);
  if(c.infl<4.5)pos.push('a inflação está sob controle');
  if(c.pop>=55)pos.push(`a aprovação é de ${f0(c.pop)}%`);
  if((i.saude||0)>=60)pos.push('a saúde pública melhora');
  if((i.educ||0)>=60)pos.push('as escolas avançam');
  if((i.seg||0)>=60)pos.push('a segurança dá resultado');
  if(c.infl>6)neg.push(`a inflação de ${f1b(c.infl)}% corrói o salário`);
  if(c.unemp>9)neg.push(`${f1b(c.unemp)}% dos trabalhadores estão sem vaga`);
  if(c.debt>100)neg.push(`a dívida passou de ${f0(c.debt)}% do PIB`);
  if(c.sc>10)neg.push('os escândalos se acumulam');
  if(c.pop<40)neg.push(`só ${f0(c.pop)}% aprovam o governo`);
  if((i.saude||99)<45)neg.push('a saúde pública agoniza');
  if((i.seg||99)<45)neg.push('a violência segue fora de controle');
  if((i.educ||99)<45)neg.push('a escola pública está abandonada');
  const gv=S.opp?S.opp.gov.nome:'o governo';
  const a=pos.slice(0,2),b=neg.slice(0,2);
  const pro=a.length?`«Apesar do barulho, ${a.join(' e ')}. Governar é escolher, e ${gv} escolheu com método.»`:'«Os acertos são discretos, mas existem. O ruído esconde o trabalho feito.»';
  const con=b.length?`«${b.join('; ')}. Quem paga a conta é o povo, enquanto o Planalto fala em avanço.»`:'«Falta ousadia. O país merecia mais do que gestão burocrática.»';
  return {pro,con};
}
function jornalYear(){
  if(S.over)return;
  const cur=jSnap(),prev=S.jp||cur;
  S.js=S.js||{popMin:{v:101,y:0},popMax:{v:-1,y:0},drop:{d:0,y:0},scMax:{v:0,y:0}};
  const y=S.year-1,dp=cur.pop-prev.pop;
  if(cur.pop<S.js.popMin.v)S.js.popMin={v:cur.pop,y};
  if(cur.pop>S.js.popMax.v)S.js.popMax={v:cur.pop,y};
  if(-dp>S.js.drop.d)S.js.drop={d:-dp,y};
  if(cur.sc>S.js.scMax.v)S.js.scMax={v:cur.sc,y};
  S.ruaPico=Math.max(S.ruaPico||0,S.revolta||0);if((S.revolta||0)<20&&S.ruaPico<60)S.ruaPico=Math.max(0,S.ruaPico-5);
  checkConq();
  if((S.achNew||[]).length){confete();beep('conq')}
  const m=manchete(prev,cur),col=colunas(cur);
  S.modals.unshift({kind:'jornal',y,h:m.h,sub:m.sub,cur,col,ch:charge(cur),ach:(S.achNew||[]).slice()});
  S.jp=cur;S.achNew=[];
  beep('news');
}
const _cy32=closeYear;
closeYear=function(){const r=_cy32.apply(this,arguments);try{jornalYear()}catch(e){}return r};
const _vm32=viewModal;
viewModal=function(){
  const m=S.modals[0];
  if(m&&m.kind==='jornal'){
    const nm=S.regime==='parlamentarismo'?'Diário do Parlamento':S.regime==='ditadura'?'A Voz da Ordem':S.regime==='monarquia'?'A Crônica da Corte':S.regime==='aristocracia'?'O Gazeteiro do Senado':S.opp?'O Estado de Aurora':'Jornal da República';
    return `<div class="modal" role="dialog" aria-modal="true"><div><div class="body"><div class="paper">
     <div class="mast"><small><span>Edição de fim de ano</span><span>31 de dezembro de ${m.y}</span></small><h3>${nm}</h3></div>
     <div class="head">${m.h}</div><p class="sub">${m.sub}</p>${m.ch}
     <div class="col"><b>Coluna a favor</b> · Helena Prado<br>${m.col.pro}</div>
     <div class="col"><b>Coluna contra</b> · Otávio Reis<br>${m.col.con}</div>
     <div class="col" style="font-size:12px">PIB ${f0(m.cur.pib)} bi · aprovação ${f0(m.cur.pop)}% · inflação ${f1b(m.cur.infl)}% · desemprego ${f1b(m.cur.unemp)}% · dívida ${f0(m.cur.debt)}% do PIB</div>
     ${m.ach.length?`<div class="col"><b>Conquistas do ano:</b> ${m.ach.map(x=>'🏅 '+x).join(' · ')}</div>`:''}
     </div><div style="margin-top:12px"><button class="pri" data-act="close">Virar a página</button></div></div></div></div>`;
  }
  if(m&&m.kind==='cartao')return `<div class="modal" role="dialog" aria-modal="true"><div><div class="body"><h2 style="margin-top:0">Seu cartão</h2><img src="${m.img}" alt="Cartão de resultado" style="width:100%;border-radius:8px"><p class="small mute">Segure o dedo sobre a imagem para salvar, ou tire um print para postar.</p><button class="pri" data-act="close">Fechar</button></div></div></div>`;
  let h=_vm32();
  if(m&&m.kind==='fim'&&S.over){
    const ep=epilogo(m),i=h.lastIndexOf('<div class="row">');
    if(i>0)h=h.slice(0,i)+ep+h.slice(i);
  }
  return h;
};
// ---------- epílogo ----------
function scoreFim(){return Math.round(clamp(S.pib/1000*35,0,60)+S.pop*.3+Math.max(0,20-S.debt/S.pib*10)-20)}
function epiTexto(m){
  const j0=S.j0||{y:(S.hist&&S.hist[0]?S.hist[0].y:S.year),pib:S.pib},js=S.js||{},yrs=Math.max(1,S.year-j0.y),nome=S.prof?`${titulo()} ${S.prof.nome}`:'O líder';
  const regs=[...new Set((S.hist||[]).map(h=>REGIMES[h.r].nome))].join(', ');
  const g=(S.pib/j0.pib-1)*100;
  const P=[];
  P.push(`${nome} esteve à frente de Aurora entre ${j0.y} e ${S.year}, ${yrs} ano${yrs>1?'s':''} sob ${regs.toLowerCase()}.`);
  P.push(`Nesse período o PIB ${g>=0?'cresceu':'encolheu'} ${f0(Math.abs(g))}%, a dívida terminou em ${f0(S.debt/S.pib*100)}% do PIB e a aprovação final foi de ${f0(S.pop)}%.`);
  if(js.popMax&&js.popMax.y)P.push(`O auge foi em ${js.popMax.y}, com ${f0(js.popMax.v)}% de aprovação.${js.drop&&js.drop.d>=6?` O ponto de virada veio em ${js.drop.y}, quando a popularidade caiu ${f0(js.drop.d)} pontos em um único ano.`:''}`);
  P.push(`O desfecho: ${m.titulo.toLowerCase()}.`);
  const sc=scoreFim();
  const ver=sc>=60?'Os manuais futuros o tratarão como um governo que deixou o país melhor do que o encontrou, mesmo com erros.':sc>=35?'Os historiadores divergem: para uns, um governo possível em tempos difíceis; para outros, uma oportunidade desperdiçada.':sc>=15?'A memória será dura. Mais cautela diante dos sinais de alerta poderia ter mudado o desfecho.':'Os livros o lembrarão como advertência sobre o que acontece quando as contas, o povo e as armas se desencontram.';
  P.push(ver);
  return {P,sc,nome};
}
function epilogo(m){
  const e=epiTexto(m),nc=Object.keys(S.ach||{}).length;
  return `<div class="panel" style="border-left:3px solid var(--gold)"><b>O que os historiadores dirão</b>${e.P.map(p=>`<p class="small" style="margin:6px 0">${p}</p>`).join('')}<p class="small mute" style="margin:6px 0 0">Prof.ª Clara Nogueira, História de Aurora. Conquistas: ${nc}/${CONQ.length}.</p>
   <div class="row" style="margin-top:8px"><button data-act="copiaFim">Copiar resumo</button><button data-act="cartao">Gerar cartão</button></div></div>`;
}
function resumoTxt(){
  const m=S.modals.find(x=>x.kind==='fim')||{titulo:'Fim de jogo'},e=epiTexto(m);
  return `MANDATO · ${m.titulo}\n${e.P.join('\n')}\nLegado: ${e.sc}\n#Descompolitica`;
}
A.copiaFim=()=>{const t=resumoTxt();try{navigator.clipboard.writeText(t);S.toast='Resumo copiado.'}catch(e){S.toast='Não consegui copiar neste navegador.'}};
A.cartao=()=>{
  try{
    const m=S.modals.find(x=>x.kind==='fim')||{titulo:'Fim de jogo'},e=epiTexto(m),c=document.createElement('canvas');c.width=1080;c.height=1350;const x=c.getContext('2d');
    x.fillStyle='#0c171d';x.fillRect(0,0,1080,1350);x.fillStyle='#e3ab3c';x.font='bold 64px sans-serif';x.fillText('MANDATO',70,120);
    x.fillStyle='#e9f0ec';x.font='bold 56px sans-serif';
    const wrap=(t,y,w,lh,font,col)=>{x.font=font;x.fillStyle=col;const ws=t.split(' ');let l='';ws.forEach(k=>{if(x.measureText(l+k).width>w){x.fillText(l,70,y);y+=lh;l=''}l+=k+' '});x.fillText(l,70,y);return y+lh};
    let y=wrap(m.titulo,230,940,68,'bold 56px sans-serif','#e9f0ec');
    y=wrap(`Legado ${e.sc}`,y+10,940,60,'bold 48px sans-serif','#e3ab3c')+10;
    e.P.forEach(p=>{y=wrap(p,y,940,42,'30px sans-serif','#cfdad6')+14});
    x.fillStyle='#93a9a8';x.font='28px sans-serif';x.fillText('#Descompolitica',70,1290);
    S.modals.unshift({kind:'cartao',img:c.toDataURL('image/png')});
  }catch(er){S.toast='Não consegui gerar o cartão.'}
};
// efeitos em game over
const _eg32=endGame;
endGame=function(t,x){tremor();beep('lose');return _eg32(t,x)};
// novo jogo: marca início
const _ng32=newGame;
newGame=function(){const r=_ng32.apply(this,arguments);S.j0={y:S.year,pib:S.pib};S.jp=jSnap();S.js=null;S.ach={};S.ruaPico=0;return r};
// números animados no topo
let _kv={};
const _rd32=render;
render=function(){
  _rd32();
  if(!FX.fx)return;
  try{
    document.querySelectorAll('.kpi b').forEach((el,i)=>{
      const tx=el.textContent,mm=tx.match(/^(-?\d[\d.]*(?:,\d+)?)(.*)$/);if(!mm){_kv[i]=null;return}
      const to=parseFloat(mm[1].replace(/\./g,'').replace(',','.')),pv=_kv[i];_kv[i]=to;
      if(pv==null||isNaN(pv)||pv===to||Math.abs(to-pv)<Math.max(.5,Math.abs(pv)*.02))return;
      const dec=(mm[1].split(',')[1]||'').length,suf=mm[2],t0=performance.now();
      el.classList.add(to>pv?'kup':'kdn');
      (function f(t){const k=Math.min(1,(t-t0)/500),v=pv+(to-pv)*k;el.textContent=(dec?v.toFixed(dec).replace('.',','):Math.round(v).toLocaleString('pt-BR'))+suf;if(k<1)requestAnimationFrame(f);else{el.textContent=tx;setTimeout(()=>el.classList.remove('kup','kdn'),600)}})(t0);
    });
  }catch(e){}
};
render();
// ===== V18: Seu Pombo (narrador), glossário "Entenda" e Modo Aprendiz =====
(function(){const st=document.createElement('style');st.textContent=`
.gl{border-bottom:1px dotted var(--gold);cursor:help}
.pombo{display:flex;gap:10px;align-items:flex-start}
.pombo svg{flex:0 0 auto}
.pombo p{margin:0}
.gbox h2{margin-top:0}
`;document.head.appendChild(st)})();
if(FX.glos===undefined)FX.glos=1;
A.fxGlos=()=>{FX.glos=FX.glos?0:1;fxSave()};
function pomboSvg(s=44){
  return `<svg viewBox="0 0 48 48" width="${s}" height="${s}" role="img" aria-label="Seu Pombo"><ellipse cx="22" cy="31" rx="15" ry="11" fill="#9fb1b5"/><circle cx="33" cy="20" r="9" fill="#b7c6c9"/><path d="M41 20 L47 22 L41 24Z" fill="#e3ab3c"/><circle cx="35" cy="18" r="2" fill="#0c171d"/><path d="M10 28 Q4 36 14 40 Z" fill="#7f9296"/><rect x="29" y="28" width="8" height="5" fill="#d95a43"/><path d="M18 42 L18 46 M26 42 L26 46" stroke="#e3ab3c" stroke-width="2"/></svg>`;
}
// ---------- glossário ----------
const GLOS={
 selic:{n:'Selic',r:/Selic/,s:'É a taxa básica de juros do país, decidida pelo Banco Central. Juros altos esfriam a economia e seguram os preços. Juros baixos animam o crédito e o consumo.',real:'Em 2021, a Selic chegou a 2% ao ano. Em 2023, passou de 13%.',p:'Se o dinheiro fosse uma festa, a Selic é o porteiro.'},
 pec:{n:'PEC',r:/PECs?/,s:'Proposta de Emenda à Constituição: muda a regra mais importante do país. Precisa de 3/5 dos votos na Câmara e no Senado, em dois turnos. Presidente não veta.',real:'A reforma da Previdência de 2019 foi uma PEC.',p:'É a "lei das leis". Por isso é difícil. E por isso é divertido.'},
 veto:{n:'Veto',r:/veto/,s:'O presidente recusa, no todo ou em parte, uma lei aprovada pelo Congresso. O Congresso ainda pode derrubar o veto.',real:'No Brasil, derrubar um veto exige maioria absoluta das duas casas.',p:'É o "não" mais caro da república.'},
 impeachment:{n:'Impeachment',r:/[Ii]mpeachment/,s:'Processo para tirar o presidente por crime de responsabilidade. A Câmara autoriza e o Senado julga.',real:'Aconteceu com Collor, em 1992, e com Dilma, em 2016.',p:'Quando a base aliada some, a conversa vira outra.'},
 pib:{n:'PIB',r:/PIB/,s:'Soma de tudo que o país produz num ano. É como o "tamanho da economia". Quando cresce, em geral tem mais emprego e imposto.',real:'O PIB do Brasil gira em torno de 10 a 11 trilhões de reais por ano.',p:'É o placar do campeonato, e todo mundo quer o troféu.'},
 inflacao:{n:'Inflação',r:/[Ii]nfla[çc][ãa]o/,s:'É o aumento geral dos preços. Se a inflação é alta, seu salário compra menos.',real:'Em 1993 a inflação chegou a cerca de 2.500% ao ano, até o Plano Real, em 1994.',p:'O supermercado virou parque de diversões com montanha-russa.'},
 deficit:{n:'Déficit',r:/[Dd]éficit/,s:'Quando o governo gasta mais do que arrecada no ano. A diferença vira dívida.',real:'Por quase todo o período desde 2014, o governo central fechou as contas no vermelho.',p:'Cartão de crédito com bandeira do Estado.'},
 superavit:{n:'Superávit',r:/[Ss]uperávit/,s:'Quando o governo arrecada mais do que gasta. A sobra ajuda a pagar dívida.',real:'Entre 2003 e 2013, o Brasil teve superávits primários quase todo ano.',p:'Raro como pombo albino.'},
 divida:{n:'Dívida pública',r:/[Dd]ívida/,s:'O que o governo deve a quem emprestou dinheiro. Quanto mais alta em relação ao PIB, mais caros ficam os juros.',real:'A dívida bruta do Brasil já passou de 75% do PIB.',p:'Hoje você paga. Amanhã, seu sucessor.'},
 mp:{n:'Medida provisória',r:/[Mm]edidas? [Pp]rovisórias?|\bMPs?\b/,s:'O presidente edita uma regra com efeito imediato. O Congresso precisa votar depois, ou ela perde a validade.',real:'No Brasil, a MP vale 60 dias, prorrogáveis por mais 60.',p:'Pizza sem esperar o motoboy, mas com prazo.'},
 stf:{n:'STF',r:/\bSTF\b|Supremo/,s:'Supremo Tribunal Federal: a última palavra sobre o que a Constituição permite. Tem 11 ministros indicados pelo presidente e aprovados pelo Senado.',real:'O STF já decidiu sobre união homoafetiva, cotas e prisão em segunda instância.',p:'É o juiz que apita até o juiz.'},
 golpe:{n:'Golpe',r:/\b[Gg]olpe\b/,s:'Tomada do poder fora das regras, em geral pelas Forças Armadas ou por um grupo armado.',real:'O Brasil teve golpes em 1889, 1930 e 1964.',p:'Quem manda no quartel pensa nisso toda terça.'},
 coalizao:{n:'Base aliada',r:/[Bb]ase aliada|[Cc]oaliz[ãa]o/,s:'Partidos que apoiam o governo no Congresso, normalmente em troca de cargos e verbas.',real:'Nenhum presidente brasileiro governa sozinho: o Congresso é fragmentado em mais de 20 partidos.',p:'Amizade com contrato.'},
 emenda:{n:'Emenda parlamentar',r:/[Ee]mendas? (?:parlamentares?|ao orçamento)|\bemendas\b/,s:'Dinheiro do orçamento que deputados e senadores indicam para suas bases (obras, hospitais, prefeituras).',real:'Hoje, as emendas passam de R$ 40 bilhões por ano.',p:'O jeitinho com CNPJ.'},
 loa:{n:'LOA',r:/\bLOA\b/,s:'Lei Orçamentária Anual: diz quanto o governo vai arrecadar e em que vai gastar no ano seguinte.',real:'O Congresso vota a LOA até dezembro.',p:'Planilha mais disputada do país.'},
 federalismo:{n:'Federalismo',r:/[Ff]ederalismo/,s:'Divisão de poder entre a União, os estados e os municípios. Cada nível tem suas tarefas e seu dinheiro.',real:'O Brasil tem 26 estados, o Distrito Federal e mais de 5.500 municípios.',p:'Um condomínio com 5.570 apartamentos.'},
 privat:{n:'Privatização',r:/[Pp]rivatiza\w*/,s:'O governo vende uma empresa estatal para o setor privado. Ganha caixa agora, perde o controle depois.',real:'Em 1998, a Telebras foi privatizada. Antes, uma linha de telefone podia levar anos.',p:'Vender o sofá e depois alugar o sofá.'},
 royalty:{n:'Royalties',r:/[Rr]oyalties/,s:'Parte do dinheiro que as empresas pagam ao Estado por explorar petróleo ou minério do país.',real:'Estados e municípios produtores de petróleo recebem royalties todo mês.',p:'Aluguel do subsolo.'},
 tarifa:{n:'Tarifa',r:/[Tt]arifas?\b/,s:'Imposto sobre produtos que entram (ou saem) do país. Protege a indústria, mas encarece o que é importado.',real:'Em 2025, os EUA impuseram tarifas altas a produtos brasileiros.',p:'Pedágio internacional.'},
 brics:{n:'BRICS',r:/BRICS/,s:'Grupo de grandes países emergentes que cooperam em comércio e finanças. Começou com Brasil, Rússia, Índia, China e África do Sul.',real:'O grupo foi ampliado em 2024 e criou um banco próprio.',p:'O clube dos que não querem pedir permissão.'},
 tnp:{n:'TNP',r:/\bTNP\b/,s:'Tratado de Não Proliferação Nuclear: países sem bomba prometem não fabricar. Os que têm prometem reduzir.',real:'O Brasil assinou o TNP em 1998.',p:'Aperto de mão com cláusula.'},
 plebiscito:{n:'Plebiscito',r:/[Pp]lebiscito/,s:'Consulta ao povo sobre uma decisão antes de ela virar lei.',real:'Em 1993, o Brasil votou entre monarquia e república e entre presidencialismo e parlamentarismo.',p:'Democracia de perguntar.'},
 parlam:{n:'Parlamentarismo',r:/[Pp]arlamentarismo/,s:'O chefe de governo (primeiro-ministro) sai do Congresso e cai se perder a confiança dele.',real:'Reino Unido, Alemanha e Japão funcionam assim.',p:'Presidente de condomínio com voto de desconfiança toda semana.'},
 presid:{n:'Presidencialismo',r:/[Pp]residencialismo/,s:'O presidente é eleito direto pelo povo e governa por mandato fixo. Só cai por crime de responsabilidade.',real:'É o sistema do Brasil, dos EUA e da Argentina.',p:'Um chefe, um mandato, mil negociações.'},
 arcabouco:{n:'Arcabouço fiscal',r:/[Aa]rcabouço fiscal/,s:'Regra que limita o crescimento dos gastos e fixa metas para as contas do governo.',real:'Foi aprovado em 2023, no lugar do teto de gastos.',p:'Cinto de segurança do orçamento.'},
 previd:{n:'Previdência',r:/[Pp]revidência/,s:'O sistema que paga aposentadorias e pensões. Os trabalhadores de hoje pagam os benefícios de hoje.',real:'Em 2019, uma reforma fixou idade mínima de 65 anos (homens) e 62 (mulheres).',p:'Você contribui hoje para o seu eu de 70 anos.'},
 desemprego:{n:'Desemprego',r:/[Dd]esemprego/,s:'Parcela dos trabalhadores que procuram vaga e não encontram.',real:'Chegou a 14,9% no Brasil em 2021.',p:'Todo mundo quer vaga. Poucos entendem de onde ela vem.'},
 segturno:{n:'Segundo turno',r:/[Ss]egundo turno/,s:'Se ninguém passa de 50% dos votos válidos, os dois mais votados disputam de novo.',real:'No Brasil o segundo turno acontece quatro semanas depois do primeiro.',p:'A prorrogação da política.'},
 cpi:{n:'CPI',r:/\bCPI\b/,s:'Comissão Parlamentar de Inquérito: o Congresso investiga um assunto, convoca pessoas e pede documentos.',real:'A CPI da Covid, em 2021, durou seis meses.',p:'Reality show com microfone.'},
 bc:{n:'Banco Central',r:/Banco Central/,s:'Cuida da moeda e dos juros. Precisa segurar a inflação, e não deve obedecer ao governo na marra.',real:'Desde 2021, o BC tem autonomia formal no Brasil.',p:'O adulto da sala.'},
 desgaste:{n:'Desgaste político',r:/[Dd]esgaste político/,s:'No jogo: cada derrota presidencial arranha o seu nome. Com 3 pontos, a carreira acaba.',real:'Na vida real, poucos políticos voltam depois de várias derrotas seguidas.',p:'Ninguém ama um perdedor, mas muita gente já voltou.'}
};
const GKEYS=Object.keys(GLOS);
A.gl=k=>{if(GLOS[k])S.modals.unshift({kind:'glos',k})};
function glosModal(m){
  const g=GLOS[m.k];
  return `<div class="modal" role="dialog" aria-modal="true"><div><div class="body gbox"><div class="pombo">${pomboSvg(52)}<div><h2>${g.n}</h2></div></div>
   <p><b>Em português claro:</b> ${g.s}</p><p class="small"><b>No Brasil real:</b> ${g.real}</p><p class="small mute" style="font-style:italic">Seu Pombo: "${g.p}"</p>
   <button class="pri" data-act="close">Entendi</button></div></div></div>`;
}
// transforma termos em links ao glossário
function marcaGlos(){
  if(!FX.glos)return;
  const root=document.getElementById('app');if(!root)return;
  const used=new Set(),w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode(n){
    if(!n.nodeValue||n.nodeValue.trim().length<3)return NodeFilter.FILTER_REJECT;
    const p=n.parentElement;if(!p||p.closest('button,input,select,textarea,svg,.gl,nav,.kpi,.top,script,style'))return NodeFilter.FILTER_REJECT;
    return NodeFilter.FILTER_ACCEPT}});
  const nodes=[];while(w.nextNode())nodes.push(w.currentNode);
  for(const n of nodes){
    if(used.size>=GKEYS.length)break;
    let txt=n.nodeValue,best=null;
    for(const k of GKEYS){if(used.has(k))continue;const m=GLOS[k].r.exec(txt);if(m&&(!best||m.index<best.i))best={k,i:m.index,len:m[0].length}}
    if(!best)continue;
    used.add(best.k);
    const a=txt.slice(0,best.i),b=txt.slice(best.i,best.i+best.len),c=txt.slice(best.i+best.len);
    const sp=document.createElement('span');sp.className='gl';sp.dataset.act='gl';sp.dataset.arg=best.k;sp.textContent=b;sp.setAttribute('role','button');sp.setAttribute('tabindex','0');sp.title='Toque para entender';
    const f=document.createDocumentFragment();if(a)f.appendChild(document.createTextNode(a));f.appendChild(sp);if(c)f.appendChild(document.createTextNode(c));
    n.parentNode.replaceChild(f,n);
  }
}
const _rd33=render;
render=function(){_rd33();try{marcaGlos()}catch(e){}};
// ---------- Seu Pombo: comentários ----------
const QP={
 crise:['Sua aprovação agora disputa vaga com a fila do SUS. Respire.','O povo está mais bravo que trânsito em dia de chuva. Faça algo bonito.','Boas notícias: pior não fica. Más notícias: eu já ouvi isso antes.'],
 divida:['A dívida está tão alta que já pediu emprego fixo na planilha.','Dívida alta é como pombo na janela: ninguém convidou, mas fica.','O Tesouro me pediu para dizer que está "preocupado". Ele estava chorando.'],
 infl:['O preço do pão agora usa elevador, e é o de subir.','Inflação alta: a feira virou parque de diversões.','Seu salário agora tem prazo de validade, como iogurte.'],
 desemp:['Muita gente sem vaga. A fila virou networking.','Desemprego alto: o currículo virou carta ao Papai Noel.'],
 escand:['Escândalo no ar. Lembre-se: toda boa história começa com "eu não sabia de nada".','A imprensa farejou. Hora de saber de tudo, rápido.'],
 bom:['Está tudo bem demais. Desconfie, é treino.','O povo gosta de você. Aproveite, dura menos que promoção de supermercado.','Aprovação alta! Tire foto antes que ela mude.'],
 normal:['Tudo calmo. Um dia isso acaba.','Governar é fingir que o planejamento não é só torcida. Mas continue.','Sigo de olho. Pombo vê tudo, inclusive reunião ministerial.']
};
function quip(){
  const dp=S.debt/S.pib*100,cat=S.pop<35?'crise':dp>105?'divida':S.infl>7?'infl':S.unemp>10?'desemp':(S.scandal||0)>14?'escand':S.pop>=65?'bom':'normal';
  const L=QP[cat];return L[hs(`${S.year}${cat}${Math.floor((S.day||0)/90)}`)%L.length];
}
function pomboPanel(txt){
  return `<div class="panel pombo">${pomboSvg()}<p class="small" style="flex:1"><b>Seu Pombo:</b> "${txt||quip()}"</p></div>`;
}
const _dsh33=dash;dash=function(){return pomboPanel()+_dsh33()};
const _oc33=opCamp;opCamp=function(){return pomboPanel()+_oc33()};
// quip em eventos (antes de escolher) e reação após escolher
const EVQ=[
 [/greve|paralis/i,['Greve geral: o único dia em que o trânsito melhora.','Todo mundo parou, menos o boleto.']],
 [/seca|racion|água/i,['A natureza mandou o recado. Sem emoji.','Torneira seca: a única coisa mais seca que o orçamento.']],
 [/infla|preço|custo/i,['O caixa do supermercado agora é seu terapeuta.']],
 [/pf |polícia federal|opera[çc]/i,['Operação da PF: o pombo recomenda não atender o telefone.','Quando a PF chega, até o cafezinho vira prova.']],
 [/stf|supremo|ministro/i,['Toga é tipo fantasia: só que ninguém ri.']],
 [/protest|passeata|manifesta/i,['Povo na rua. Bom sinal de democracia, mau sinal de popularidade.']],
 [/militar|quartel|general/i,['Os generais estão "só olhando". Isso nunca é só olhar.']],
 [/imigr|fronteira|refug/i,['Fronteira: lugar onde a política encontra o mapa.']],
 [/tarifa|exporta|comércio|china|eua|estados unidos/i,['Comércio exterior: onde um tuíte vira crise.']],
 [/nuclear|bomba|atôm|urânio/i,['Nuclear: assunto que ninguém quer ter, mas todo mundo quer discutir.']],
 [/mineral|terras raras|lítio|nióbio/i,['O subsolo tem opinião. E cotação.']],
 [/escândalo|corrup|propina|esquema/i,['Corrupção: o único assunto em que todo partido concorda que o outro é culpado.']],
 [/congress|deputad|senad|centrão/i,['Congresso: onde se negocia tudo, inclusive o cafezinho.']]
];
const EVG=['Decisão difícil. Pior que escolher sabor de sorvete.','Toda opção tem custo. Eu fico só com o comentário.','Respire fundo. É só o futuro do país.','Dica: ler o botão até o fim ajuda.'];
function evQuip(ev){
  const t=(ev.t||'')+' '+(ev.txt||'');
  for(const [re,L] of EVQ)if(re.test(t))return L[hs(ev.t||'x')%L.length];
  return EVG[hs(ev.t||'x')%EVG.length];
}
const _vm33=viewModal;
viewModal=function(){
  const m=S.modals[0];
  if(m&&m.kind==='glos')return glosModal(m);
  let h=_vm33();
  if(m&&m.kind==='evento'&&m.ev){
    const i=h.indexOf('<button style="width:100%');
    const q=`<div class="pombo small" style="margin:8px 0;align-items:center">${pomboSvg(34)}<p class="mute" style="font-style:italic">${evQuip(m.ev)}</p></div>`;
    if(i>0)h=h.slice(0,i)+q+h.slice(i);
  }
  if(m&&m.kind==='jornal'){
    h=h.replace('</div><div style="margin-top:12px"><button class="pri" data-act="close">Virar a página',`<div class="col" style="font-size:13px"><b>Seu Pombo:</b> «${quip()}»</div></div><div style="margin-top:12px"><button class="pri" data-act="close">Virar a página`);
  }
  return h;
};
const _ev33=A.evento;
A.evento=function(i){
  const p0=S.pop,r=_ev33.apply(this,arguments),d=S.pop-p0;
  if(!S.over)S.toast='Seu Pombo: '+(d<=-3?'Ótimo. Mais uma dessas e a gente vira meme.':d<=-1?'Hmm. A conta chegou, mas foi pequena.':d>=3?'Funcionou! Anote, isso é raro.':d>=1?'Não foi mal. Eu aplaudo baixinho.':'Mudou pouco. Política também é paciência.');
  return r;
};
// Modo Aprendiz: "na vida real" ao sancionar
const REAL={
 eco:['Em 1994, o Plano Real acabou com uma inflação de mais de 2.000% ao ano.','Em 2016 o Brasil criou o teto de gastos. Em 2023, ele foi trocado pelo arcabouço fiscal.'],
 trab:['A reforma trabalhista de 2017 criou o trabalho intermitente e acabou com a contribuição sindical obrigatória.'],
 prev:['A reforma da Previdência de 2019 fixou idade mínima de 65 anos para homens e 62 para mulheres.'],
 saude:['O SUS nasceu com a Constituição de 1988, e a maioria dos brasileiros depende só dele.'],
 educ:['O Fundeb, criado em 2007 e tornado permanente em 2020, redistribui dinheiro para a educação básica.'],
 seg:['O Brasil tem uma das maiores populações carcerárias do mundo.','A Lei Maria da Penha, de 2006, endureceu a pena para violência doméstica.'],
 amb:['O desmatamento da Amazônia caiu forte entre 2004 e 2012, com fiscalização e áreas protegidas.'],
 agro:['O Brasil é um dos maiores exportadores de soja do mundo.'],
 infra:['A privatização das teles, em 1998, expandiu a telefonia. Antes, uma linha podia levar anos.'],
 pol:['A Constituição de 1988 ficou conhecida como "Constituição Cidadã".'],
 dir:['Em 2011, o STF reconheceu a união estável entre pessoas do mesmo sexo.'],
 ext:['O Brasil assinou o Tratado de Não Proliferação Nuclear em 1998.'],
 tec:['Embrapa e Embraer são exemplos de ciência brasileira que virou negócio.'],
 fed:['O Brasil tem 26 estados, o Distrito Federal e mais de 5.500 municípios.']
};
const _sg33=A.sign;
A.sign=function(id){
  const r=_sg33.apply(this,arguments);
  try{
    const l=lawOf(id);
    if(FX.glos&&l&&REAL[l.area]){const L=REAL[l.area];S.toast=(S.toast?S.toast+' ':'')+'Na vida real: '+L[hs(id)%L.length]}
  }catch(e){}
  return r;
};
// preferências
const _vp33=viewPartido;
viewPartido=function(){return `<div class="panel"><div class="pombo">${pomboSvg(40)}<div class="small" style="flex:1"><b>Modo Aprendiz</b><br><span class="mute">Termos em dourado abrem uma explicação curta. Ao sancionar leis, aparece um fato do Brasil real.</span><div style="margin-top:6px"><button data-act="fxGlos">Modo Aprendiz: ${FX.glos?'ligado':'desligado'}</button></div></div></div></div>`+_vp33()};
render();
// ===== V19: visual de desenho animado =====
if(FX.toon===undefined)FX.toon=1;
(function(){
  /* fontes do sistema: sem Google Fonts (offline) */
  const st=document.createElement('style');st.textContent=`
body.toon{--ink:#050c0e}
body.toon h1,body.toon h2,body.toon h3{font-family:'Bangers','Big Shoulders Display',Impact,sans-serif;font-weight:400;letter-spacing:.06em}
body.toon h2{font-size:27px;text-shadow:2px 2px 0 var(--ink)}
body.toon .brand{font-family:'Bangers','Big Shoulders Display',Impact,sans-serif;font-weight:400;font-size:32px;letter-spacing:.09em;-webkit-text-stroke:1px var(--ink);text-shadow:3px 3px 0 var(--ink);display:inline-block;transform:rotate(-2deg)}
body.toon .panel{border:2.5px solid var(--ink);border-radius:14px;box-shadow:4px 4px 0 var(--ink)}
body.toon .panel.hi{box-shadow:4px 4px 0 var(--gold);border-color:var(--ink)}
body.toon .kpi{border:2px solid var(--ink);border-radius:12px;box-shadow:3px 3px 0 var(--ink)}
body.toon .top{border-bottom:3px solid var(--ink)}
body.toon button{border:2.5px solid var(--ink);border-radius:12px;box-shadow:3px 3px 0 var(--ink);font-family:'Fredoka',var(--body);font-weight:600;transition:transform .08s,box-shadow .08s}
body.toon button:hover:not(:disabled){transform:translate(-1px,-1px);box-shadow:4px 4px 0 var(--ink);border-color:var(--ink);filter:brightness(1.12)}
body.toon button:active:not(:disabled){transform:translate(3px,3px);box-shadow:0 0 0 var(--ink)}
body.toon button.pri{border-color:var(--ink)}
body.toon nav.bottom button,body.toon .pills button{box-shadow:none}
body.toon nav.bottom button:hover:not(:disabled),body.toon nav.bottom button:active:not(:disabled){transform:none;box-shadow:none;filter:none}
body.toon nav.bottom button{border:none}
body.toon .pills button{border-width:2px}
body.toon .modal>div{border:3px solid var(--ink);border-radius:18px;box-shadow:6px 6px 0 var(--gold)}
body.toon .panel.pombo{background:transparent;border:none;box-shadow:none;padding:4px 0}
body.toon .pombo p{background:#1d3640;border:2.5px solid var(--ink);border-radius:14px;padding:7px 11px;position:relative;box-shadow:3px 3px 0 var(--ink);font-family:'Fredoka',var(--body)}
body.toon .pombo p::before{content:'';position:absolute;left:-10px;top:14px;border:7px solid transparent;border-right:7px solid var(--ink);border-left:0}
body.toon .pombo p::after{content:'';position:absolute;left:-6px;top:15px;border:6px solid transparent;border-right:6px solid #1d3640;border-left:0}
body.toon .paper{border-radius:6px}
body.toon .bar{border:2px solid var(--ink);border-radius:99px}
@keyframes bob{0%,100%{transform:translateY(0) rotate(-2deg)}50%{transform:translateY(-3px) rotate(2deg)}}
body.toon .pombo svg{animation:bob 2.6s ease-in-out infinite}
@media (prefers-reduced-motion:reduce){body.toon .pombo svg{animation:none}}
`;document.head.appendChild(st)})();
A.fxToon=()=>{FX.toon=FX.toon?0:1;fxSave()};
// ícones tipo adesivo
const _gl34=glyph;
const GLC={sol:'#f4d35e',moeda:'#e3ab3c',punho:'#e8735a',queda:'#e8735a',gota:'#6fb7e0',papel:'#efe6d2',cruz:'#7fcf9f',livro:'#8fc4e8',coroa:'#f4d35e'};
glyph=function(n,s=48){
  if(!FX.toon)return _gl34(n,s);
  const raw=_gl34(n,s),i=raw.indexOf('>'),j=raw.lastIndexOf('</svg>');
  const inner=raw.slice(i+1,j);
  return `<svg viewBox="0 0 48 48" width="${s}" height="${s}" aria-hidden="true"><circle cx="24" cy="24" r="22" fill="${GLC[n]||'#e3ab3c'}" stroke="#050c0e" stroke-width="3"/><g transform="translate(9 9) scale(.62)" fill="none" stroke="#050c0e" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">${inner.replace(/<(circle|rect|path)([^>]*)>/g,(m,t,a)=>`<${t}${a}>`)}</g></svg>`;
};
// Seu Pombo com expressões
function moodNow(){
  const dp=S.debt/S.pib*100;
  return S.pop<35?'crise':dp>105?'choque':S.infl>7?'bravo':S.unemp>10?'triste':(S.scandal||0)>14?'duvida':S.pop>=65?'feliz':'deboche';
}
pomboSvg=function(s=44,mood){
  mood=mood||moodNow();
  const ink='#050c0e',w=`<circle cx="35" cy="18" r="3.6" fill="#fff" stroke="${ink}" stroke-width="1.4"/>`;
  let eye=w+`<circle cx="36" cy="18.3" r="1.6" fill="${ink}"/>`,brow='',mouth='',extra='';
  if(mood==='crise'){brow=`<path d="M31 12.5 L38 14" stroke="${ink}" stroke-width="1.8" stroke-linecap="round"/>`;extra=`<path d="M41 8 q2 3 0 5 q-2 -2 0 -5z" fill="#6fb7e0" stroke="${ink}" stroke-width="1"/>`}
  else if(mood==='choque'){eye=`<circle cx="35" cy="18" r="4.4" fill="#fff" stroke="${ink}" stroke-width="1.4"/><circle cx="35" cy="18" r="1" fill="${ink}"/>`;mouth=`<ellipse cx="38" cy="25.5" rx="1.6" ry="2" fill="${ink}"/>`}
  else if(mood==='bravo'){brow=`<path d="M31 14.5 L38 12" stroke="${ink}" stroke-width="2" stroke-linecap="round"/>`;extra=`<path d="M40 6 l2 3 l2 -3" stroke="#d95a43" stroke-width="1.8" fill="none" stroke-linecap="round"/>`}
  else if(mood==='triste'){brow=`<path d="M31 13 L38 14.5" stroke="${ink}" stroke-width="1.6" stroke-linecap="round"/>`;mouth=`<path d="M33.5 26 q2 -1.8 4 0" stroke="${ink}" stroke-width="1.4" fill="none" stroke-linecap="round"/>`}
  else if(mood==='duvida'){brow=`<path d="M32 12.5 L38 11.5" stroke="${ink}" stroke-width="1.8" stroke-linecap="round"/>`;eye=w+`<circle cx="34" cy="18.4" r="1.6" fill="${ink}"/>`}
  else if(mood==='feliz'){mouth=`<path d="M33.5 25 q2 2.2 4 0" stroke="${ink}" stroke-width="1.4" fill="none" stroke-linecap="round"/>`;extra=`<path d="M42 7 l1 2 l2 .3 l-1.5 1.4 l.4 2 l-1.9 -1 l-1.9 1 l.4 -2 l-1.5 -1.4 l2 -.3z" fill="#f4d35e" stroke="${ink}" stroke-width=".8"/>`}
  else{eye=w+`<path d="M31.5 15 H38.5 V18 H31.5Z" fill="#b7c6c9"/><circle cx="36" cy="18.6" r="1.5" fill="${ink}"/>`;brow=`<path d="M31 14.8 L38 14.8" stroke="${ink}" stroke-width="1.6" stroke-linecap="round"/>`;mouth=`<path d="M33.5 25.5 q3 1 4.5 -.8" stroke="${ink}" stroke-width="1.3" fill="none" stroke-linecap="round"/>`}
  return `<svg viewBox="0 0 48 48" width="${s}" height="${s}" role="img" aria-label="Seu Pombo" style="flex:none"><path d="M18 41 L18 46 M26 41 L26 46" stroke="#e3ab3c" stroke-width="2.4" stroke-linecap="round"/><ellipse cx="22" cy="31" rx="15" ry="11" fill="#9fb1b5" stroke="${ink}" stroke-width="2"/><path d="M10 27 Q3 36 15 40 Z" fill="#7f9296" stroke="${ink}" stroke-width="1.6" stroke-linejoin="round"/><circle cx="33" cy="20" r="9.5" fill="#b7c6c9" stroke="${ink}" stroke-width="2"/><path d="M41.5 19 L47.5 21.5 L41.5 24Z" fill="#e3ab3c" stroke="${ink}" stroke-width="1.4" stroke-linejoin="round"/>${eye}${brow}${mouth}<path d="M27 28.5 h9 l-2.2 6 h-4.6z" fill="#d95a43" stroke="${ink}" stroke-width="1.4" stroke-linejoin="round"/>${extra}</svg>`;
};
// rostos no gabinete
const _vg34=viewGab;
viewGab=function(){
  const h=_vg34();
  return h.replace(/<div class="party">((?:(?!<div><b>)[\s\S])*?)<div><b>([^<]+)<\/b>/g,(m,pre,nm)=>`<div class="party">${avatarSvg(hs(nm)%12,42)}${pre}<div><b>${nm}</b>`);
};
// preferências
const _vp34=viewPartido;
viewPartido=function(){return `<div class="panel"><div class="row small" style="justify-content:space-between"><span><b>Estilo desenho animado</b><br><span class="mute">Contornos grossos, balões de fala e Seu Pombo com expressões.</span></span><button data-act="fxToon">${FX.toon?'ligado':'desligado'}</button></div></div>`+_vp34()};
const _rd34=render;
render=function(){document.body.classList.toggle('toon',!!FX.toon);_rd34()};
render();
// ===== V20: parlamentarismo como jogo próprio =====
const isPar=()=>!!(S&&S.regime==='parlamentarismo');
const parOn=()=>isPar()&&S.parl;
function lidName(p){const P=S.parl;P.lid=P.lid||{};return P.lid[p.id]||(P.lid[p.id]=mkNome())}
const ph=t=>{const P=S.parl;if(!P)return;P.hist=P.hist||[];P.hist.unshift({y:S.year,t});P.hist=P.hist.slice(0,14);addLog(t,'e')};
function setCast(first){
  const P=S.parl,others=S.parties.slice(1);P.cast=P.cast||{};
  if(first||!P.cast.chefe)P.cast.chefe={nome:mkNome(),aff:55,since:S.year};
  const inC=others.filter(inCoal).sort((a,b)=>b.seats-a.seats),out=others.filter(p=>!inCoal(p)).sort((a,b)=>b.seats-a.seats);
  const sp=inC[0]||others[0];P.cast.speaker={nome:lidName(sp),pid:sp.id};
  P.cast.lider=out[0]?{nome:lidName(out[0]),pid:out[0].id}:null;
}
function initParl(){S.parl={fase:'gov',cast:{},lid:{},form:null,falls:0,hist:[],tent:0,min:false};setCast(true)}
// ---------- termos de cada sócio ----------
const PREF=p=>p.ideo<-45?['assist','educ','saude','amb']:p.ideo<-10?['saude','amb','educ','assist']:p.ideo<30?['infra','previd','pessoal','ind']:p.ideo<70?['faz','ind','infra','previd']:['def','seg','faz','ind'];
const CN2=k=>'Min. '+(CARGO_BASE[k]||k);
function terms(p){const n=clamp(Math.round(p.seats/11),1,3);return {n,pref:PREF(p).filter(k=>minOf(k)),pauta:DEMANDAS[p.dem%DEMANDAS.length]}}
function dispo(p){const d=Math.abs(p.ideo-S.parties[0].ideo);return clamp(Math.round(30+p.rel*.55-d*.28),0,100)}
function ceded(sel){const taken=new Set(),map={};sel.forEach(s=>{const p=partyById(s.pid),t=terms(p);let n=0;for(const k of t.pref){if(n>=t.n)break;if(!taken.has(k)&&k!=='faz'||(k==='faz'&&!taken.has(k)&&n<t.n)){taken.add(k);map[k]=p.id;n++}}});return map}
function resetMins(sel){
  const map=ceded(sel);
  S.mins.forEach((m,i)=>{const tg=map[m.k]||'p0';if(m.party!==tg)S.mins[i]=newMinister(m.k,tg)});
}
// ---------- formação de governo ----------
function startFormation(ctx){
  const P=S.parl;S.speed=0;P.fase='form';P.form={ctx,sel:[],recus:{}};if(ctx!=='rodada')P.tent=0;
  S.coalition=['p0'];S.tab='parl';
}
A.form_conv=(pid,pa)=>{
  const P=S.parl;if(!P||P.fase!=='form')return;const f=P.form,p=partyById(pid);
  if(!p||f.sel.some(s=>s.pid===pid)||f.recus[pid])return;
  const t=terms(p),used=Object.keys(ceded(f.sel)).length;
  if(used+t.n>8){S.toast='Você precisa ficar com pelo menos 3 ministérios. Não há mais o que oferecer.';return}
  const d=dispo(p)+(pa==='1'?20:0)+rnd(-6,6);
  if(d>=45){f.sel.push({pid,pauta:pa==='1'});S.coalition=['p0',...f.sel.map(s=>s.pid)];S.toast=`${lidName(p)} (${p.sigla}) aceitou entrar no governo.`}
  else{f.recus[pid]=1;p.rel=clamp(p.rel-3,0,100);S.toast=`${lidName(p)} (${p.sigla}) recusou o convite. A distância ideológica e a relação pesaram.`}
};
A.form_ret=pid=>{const P=S.parl;if(!P||!P.form)return;P.form.sel=P.form.sel.filter(s=>s.pid!==pid);S.coalition=['p0',...P.form.sel.map(s=>s.pid)]};
function commitGov(mino){
  const P=S.parl,f=P.form,wasOpp=!!S.opp;
  resetMins(f.sel);
  f.sel.forEach(s=>{const p=partyById(s.pid);if(s.pauta){try{terms(p).pauta.efeito()}catch(e){}}p.rel=clamp(p.rel+(s.pauta?24:12),0,100);p.dem=(p.dem+1)%DEMANDAS.length});
  P.fase='gov';P.min=!!mino;P.form=null;P.tent=0;
  if(wasOpp){S.opp=null;RG().t=1;try{unlock('volta',true);confete();beep('win')}catch(e){}}
  S.pop=clamp(S.pop+2,0,100);S.lowPop=0;S.revolta=0;setCast();S.bills=[];drawBills();S.goals=null;try{newGoals()}catch(e){}
  ph(`Governo investido com ${coalSeats()} cadeiras${mino?' (minoria)':''}.`);S.tab='parl';
  modal({kind:'texto',ic:'estrela',titulo:mino?'Governo de minoria':'Governo investido',txt:mino?`Você obteve a investidura com ${coalSeats()} cadeiras: governa sem maioria própria e depende de acordos pontuais. Qualquer sócio que saia pode derrubá-lo.`:`O Parlamento aprovou o seu gabinete com ${coalSeats()} cadeiras. Cuide dos sócios: eles querem ministérios, pautas e respeito.`});
}
A.form_vote=()=>{
  const P=S.parl;if(!P||!P.form)return;const cs=coalSeats();
  if(cs>=51)return commitGov(false);
  if(cs>=44&&Math.random()<(cs-40)/18)return commitGov(true);
  P.tent=(P.tent||0)+1;ph(`A investidura do gabinete foi rejeitada (${cs} cadeiras).`);
  if(P.tent>=3){impasse();return}
  const f=P.form;f.sel=[];f.recus={};S.coalition=['p0'];S.toast=`A investidura foi rejeitada com ${cs} cadeiras. Restam ${3-P.tent} tentativa${3-P.tent===1?'':'s'}.`;
};
A.form_desist=()=>impasse(true);
function bigRival(){return S.parties.slice(1).sort((a,b)=>b.seats-a.seats)[0]}
function impasse(vol){
  const lp=bigRival();modal({kind:'texto',ic:'papel',titulo:vol?'Você renuncia à formação':'Impasse',txt:vol?`Sem número para governar, você abre mão do mandato. ${lidName(lp)} (${lp.sigla}) é chamado a formar governo.`:`Três tentativas fracassadas. O chefe de Estado indica ${lidName(lp)} (${lp.sigla}) para formar governo e você vai para a oposição.`});
  goParlOpp(lp,'impasse');
}
// ---------- coalizões possíveis ----------
function assemble(lp,exclPlayer){
  const sel=[lp.id];let s=lp.seats;
  S.parties.filter(p=>p.id!==lp.id&&!(exclPlayer&&p.player)).sort((a,b)=>Math.abs(a.ideo-lp.ideo)-Math.abs(b.ideo-lp.ideo)).forEach(p=>{if(s<51&&Math.abs(p.ideo-lp.ideo)<=75){sel.push(p.id);s+=p.seats}});
  return s>=51?sel:null;
}
function canLead(){const me=S.parties[0],big=S.parties.slice().sort((a,b)=>b.seats-a.seats)[0];if(me===big)return true;return me.seats>=big.seats-5&&!assemble(big,true)}
// ---------- queda do governo ----------
const _gf35=govFall;
govFall=function(why){
  if(!isPar()||!S.parl)return _gf35(why);
  const P=S.parl;
  if(S.opp){ph(`O governo de ${S.opp.gov.nome} caiu: ${why}.`);modal({kind:'texto',ic:'papel',titulo:'O governo caiu',txt:`${why}. O Parlamento é dissolvido e há eleição antecipada. É a sua chance de voltar.`});election(true);return}
  P.falls++;S.pop=clamp(S.pop-5,0,100);ph(`O governo caiu: ${why}.`);
  const lp=bigRival(),alt=lp&&assemble(lp,true);
  if(alt&&Math.random()<.5){goParlOpp(lp,'queda',alt);return}
  modal({kind:'texto',ic:'papel',titulo:'O governo caiu',txt:`${why}. O chefe de Estado dissolve o Parlamento e convoca eleição antecipada.`});election(true);
};
function goParlOpp(lp,why,alt){
  const P=S.parl,idx=S.parties.indexOf(lp);window.__pt=1;
  const mark=S.modals.length;
  goOpp({i:idx,nome:lidName(lp)},{});
  const o=S.opp;o.kind='parl';o.loss=why==='queda'?0:1;
  if(alt){S.coalition=alt.slice();}
  P.fase='opp';P.form=null;S.mins.forEach((m,i)=>{if(m.party==='p0')S.mins[i]=newMinister(m.k,lp.id)});
  S.modals.forEach(m=>{if(m.titulo&&/Você perdeu/.test(m.titulo)){m.titulo='Você está na oposição';m.txt=`${lidName(lp)} (${lp.sigla}) forma o novo governo. Você lidera a oposição no Parlamento: acumule reconhecimento, costure alianças e derrube o governo com uma moção de desconfiança ou vença a próxima eleição. Com 3 pontos de desgaste, a sua carreira acaba.`}});
  setCast();ph(`${lidName(lp)} (${lp.sigla}) assume como primeiro-ministro. Você vai para a oposição.`);
}
// ---------- eleição legislativa e formação ----------
const _el35=election;
election=function(early){
  if(isPar()&&S.opp&&S.opp.kind==='parl'){const sp=S.pop,o=S.opp;S.pop=clamp(100-S.pop+(o.prof-40)*.4+aliSeats()*.05,0,100);try{_el35(early)}finally{S.pop=sp}}
  else _el35(early);
};
function afterParlElection(){
  const P=S.parl,me=S.parties[0],sorted=S.parties.slice().sort((a,b)=>b.seats-a.seats),big=sorted[0];
  if(S.opp&&S.opp.kind==='parl'){
    if(me===big||canLead()){startFormation('regresso');modal({kind:'texto',ic:'estrela',titulo:'A chance de governar',txt:`O resultado das urnas abre uma porta: o chefe de Estado pede que você tente formar governo. Monte uma maioria de 51 cadeiras.`});return}
    const o=S.opp;o.loss=(o.loss||0)+1;
    if(o.loss>=3)return endGame('Esquecido pela história',`Três derrotas eleitorais seguidas encerraram o seu projeto. ${S.opp.gov.nome} segue no poder e o seu partido virou nota de rodapé.`);
    const lp=big;oppSetGov({i:S.parties.indexOf(lp),nome:lidName(lp)});setCast();
    ph(`Nova derrota (desgaste ${o.loss}/3). ${lidName(lp)} (${lp.sigla}) governa.`);
    modal({kind:'texto',ic:'papel',titulo:`Desgaste ${o.loss}/3`,txt:`Você não conseguiu formar maioria. ${lidName(lp)} (${lp.sigla}) governa. Com 3 pontos de desgaste, o jogo acaba. Vencer a eleição ou derrubar o governo zera o desgaste.`});return;
  }
  if(me===big||canLead()){startFormation('eleicao');modal({kind:'texto',ic:'papel',titulo:'Forme o seu governo',txt:`Nenhum partido tem maioria sozinho. O chefe de Estado lhe pede que tente formar um gabinete de coalizão com 51 cadeiras.`});return}
  goParlOpp(big,'eleicao');
}
const _cl35=A.close;
A.close=function(){const m=S.modals[0],el=!!(m&&m.kind==='apuracao'&&isPar()&&!(m.res&&m.res.pres));_cl35.apply(this,arguments);if(el&&S.parl&&!S.over)afterParlElection()};
// ---------- sócios e ministérios ----------
function giveMin(pid){
  const idx=S.mins.findIndex(m=>m.party==='p0'&&m.k!=='faz'),held=S.mins.filter(m=>m.party==='p0').length;
  if(idx<0||held<=3)return false;const k=S.mins[idx].k;S.mins[idx]=newMinister(k,pid);return true;
}
function takeMins(pid){S.mins.forEach((m,i)=>{if(m.party===pid)S.mins[i]=newMinister(m.k,'p0')})}
function leaveCoal(pid,why){
  const p=partyById(pid);S.coalition=S.coalition.filter(x=>x!==pid);takeMins(pid);p.rel=clamp(p.rel-12,0,100);
  ph(`${p.sigla} ${why} e deixou a coalizão. A base cai para ${coalSeats()} cadeiras.`);
}
function riscoDesc(){
  const cs=coalSeats();let r=60-(cs-51)*3+(S.pop<40?14:0)+(S.pop<30?10:0);
  S.parties.forEach(p=>{if(!p.player&&inCoal(p)&&p.rel<45)r+=(45-p.rel)*.5});
  if(S.parl&&S.parl.min)r+=12;
  return Math.round(clamp(r,0,100));
}
function parlYear(){
  const P=S.parl;if(P.fase!=='gov')return;
  const me=S.parties[0];
  S.parties.forEach(p=>{
    if(p.player||!inCoal(p))return;
    const d=Math.abs(p.ideo-me.ideo),ms=S.mins.filter(m=>m.party===p.id),sat=ms.length?ms.reduce((a,m)=>a+m.satisf,0)/ms.length:45;
    p.rel=clamp(p.rel+(sat-55)/14-2.5-(d>55?3:0)-(S.pop<40?3:0)+(S.pop>60?2:0)+rnd(-3,3)-(P.min?1:0),0,100);
    if(p.rel<12&&S.coalition.includes(p.id))leaveCoal(p.id,'rompeu com o governo');
  });
  P.cast.chefe.aff=clamp(P.cast.chefe.aff+(S.pop>55?2:-2)+rnd(-2,2),0,100);
  S.coalition=S.coalition.filter(id=>partyById(id));
  setCast();
}
function aiYear(){
  const o=S.opp;if(!o||o.kind!=='parl'||S.over)return;
  const p=clamp(.04+(50-S.pop)/260+Math.max(0,(54-coalSeats())/120),0,.45);
  if(Math.random()<p)govFall(`a base do governo se esfacelou`);
}
// ---------- agenda própria do regime ----------
const socios=()=>S.parties.filter(p=>!p.player&&inCoal(p));
const mocaoOutcome=boost=>{const d=socios().reduce((a,p)=>a+(p.rel<38?p.seats*.6:0),0);return coalSeats()-d+boost>=51};
function dissOk(){const c=S.parl.cast.chefe;return Math.random()<clamp(.3+c.aff/160+(S.pop>=55?.1:-.05),.1,.85)}
A.dissolver=()=>{
  if(!isPar()||S.opp)return;
  if(S.year-S.lastElection<1){S.toast='O chefe de Estado só aceita dissolver depois de um ano de legislatura.';return}
  if(!onceY('diss'))return;
  if(dissOk()){ph('O chefe de Estado aceitou dissolver o Parlamento a seu pedido.');S.pop=clamp(S.pop-1,0,100);election(true)}
  else{S.parl.cast.chefe.aff=clamp(S.parl.cast.chefe.aff-5,0,100);S.pop=clamp(S.pop-2,0,100);S.toast=`${S.parl.cast.chefe.nome} recusou a dissolução e o episódio desgastou o governo.`}
};
A.par_agrado=pid=>{const p=partyById(pid),k='ag'+pid;if(!p||!onceY(k))return;if(S.funds<3){RG().acts[k]=0;S.toast='Isso custa 3 do caixa partidário.';return}S.funds-=3;p.rel=clamp(p.rel+8,0,100)};
A.par_pauta=pid=>{const p=partyById(pid),k='pa'+pid;if(!p||!onceY(k))return;if(S.treasury<4){RG().acts[k]=0;S.toast='O Tesouro não tem 4 bi para isso.';return}S.treasury-=4;try{terms(p).pauta.efeito()}catch(e){}p.rel=clamp(p.rel+18,0,100);p.dem=(p.dem+1)%DEMANDAS.length};
A.par_min=pid=>{const p=partyById(pid);if(!p)return;if(giveMin(pid))p.rel=clamp(p.rel+12,0,100);else S.toast='Você precisa ficar com pelo menos 3 ministérios.'};
A.par_exp=pid=>{if(inCoal(partyById(pid)))leaveCoal(pid,'foi expulso')};
A.par_conv=pid=>{
  const p=partyById(pid);if(!p||inCoal(p)||!onceY('cv'+pid))return;
  if(dispo(p)+rnd(-6,6)>=52&&giveMin(pid)){S.coalition.push(pid);p.rel=clamp(p.rel+10,0,100);ph(`${p.sigla} entrou na coalizão. A base sobe para ${coalSeats()} cadeiras.`)}
  else{p.rel=clamp(p.rel-3,0,100);S.toast=`${p.sigla} recusou entrar no governo agora.`}
};
A.par_conf=()=>{
  if(!isPar()||S.opp||!onceY('pconf'))return;
  const r=riscoDesc();
  if(Math.random()>r/110){S.pop=clamp(S.pop+1,0,100);socios().forEach(p=>p.rel=clamp(p.rel+3,0,100));ph('Voto de confiança vencido: a base se reaproxima do governo.')}
  else govFall('o Parlamento negou o voto de confiança');
};
// ---------- eventos do regime ----------
const pk=a=>a[Math.floor(Math.random()*a.length)];
const PEV=[
 {id:'saida',cond:()=>socios().some(p=>p.rel<50),mk:()=>{const p=pk(socios().filter(p=>p.rel<50)),id=p.id,dm=terms(p).pauta;return{ic:'punho',t:`${p.sigla} ameaça deixar o governo`,txt:`${lidName(p)} diz que o partido está desconfortável e exige ${dm.t}. Sem o ${p.sigla}, sua base cai para ${coalSeats()-p.seats} cadeiras.`,op:[
  {t:`Aceitar: ${dm.t}`,f:()=>{const q=partyById(id);S.treasury-=5;try{dm.efeito()}catch(e){}q.rel=clamp(q.rel+22,0,100)}},
  {t:'Oferecer mais um ministério',f:()=>{const q=partyById(id);if(giveMin(id))q.rel=clamp(q.rel+14,0,100);else q.rel=clamp(q.rel+3,0,100)}},
  {t:'Peitar o sócio',f:()=>{const q=partyById(id);q.rel=clamp(q.rel-10,0,100);if(Math.random()<.4)leaveCoal(id,'rompeu com o governo')}}]}}},
 {id:'mocao',cond:()=>S.parl.cast.lider&&(coalSeats()<64||S.pop<45),mk:()=>{const l=S.parl.cast.lider;return{ic:'papel',t:'Moção de desconfiança',txt:`${l.nome}, líder da oposição, protocolou uma moção de desconfiança contra o seu governo. A votação é esta semana. Sua base tem ${coalSeats()} cadeiras e ${socios().filter(p=>p.rel<38).length} sócio(s) estão balançando.`,op:[
  {t:'Negociar com os indecisos (-3 bi)',f:()=>{S.treasury-=3;if(mocaoOutcome(8)){S.pop=clamp(S.pop+1,0,100);ph('A moção foi rejeitada.')}else govFall('o Parlamento aprovou a moção de desconfiança')}},
  {t:'Enfrentar no plenário',f:()=>{if(mocaoOutcome(0)){S.pop=clamp(S.pop+2,0,100);ph('A moção foi rejeitada com folga curta.')}else govFall('o Parlamento aprovou a moção de desconfiança')}},
  {t:'Anunciar um pacote popular (-6 bi)',f:()=>{S.treasury-=6;S.pop=clamp(S.pop+3,0,100);if(mocaoOutcome(4)){ph('A moção foi rejeitada.')}else govFall('o Parlamento aprovou a moção de desconfiança')}}]}}},
 {id:'orc',cond:()=>true,mk:()=>{const sp=S.parl.cast.speaker;return{ic:'moeda',t:'O orçamento está engavetado',txt:`${sp.nome}, presidente da Câmara, segura a votação do orçamento e cobra emendas para a base dele.`,op:[
  {t:'Liberar emendas (-6 bi)',f:()=>{S.treasury-=6;socios().forEach(p=>p.rel=clamp(p.rel+8,0,100))}},
  {t:'Questão de confiança no orçamento',f:()=>{const avg=socios().reduce((a,p)=>a+p.rel,0)/Math.max(1,socios().length);if(avg>55||Math.random()<.35){S.pop=clamp(S.pop+1,0,100);ph('A base aprovou o orçamento em votação de confiança.')}else govFall('o Parlamento negou a questão de confiança do orçamento')}},
  {t:'Deixar parado',f:()=>{S.cred=clamp(S.cred-5,0,100);S.pop=clamp(S.pop-1.5,0,100)}}]}}},
 {id:'minesc',cond:()=>socios().some(p=>S.mins.some(m=>m.party===p.id)),mk:()=>{const p=pk(socios().filter(p=>S.mins.some(m=>m.party===p.id))),id=p.id,m=S.mins.find(m=>m.party===id);return{ic:'papel',t:`Escândalo no ${CN2(m.k)}`,txt:`${m.nome}, ministro do ${p.sigla}, é acusado de desvio. A imprensa pede a cabeça dele.`,op:[
  {t:`Demitir ${m.nome}`,f:()=>{const q=partyById(id);S.scandal=Math.max(0,(S.scandal||0)-2);q.rel=clamp(q.rel-15,0,100);const i=S.mins.findIndex(x=>x.k===m.k);if(i>=0)S.mins[i]=newMinister(m.k,id)}},
  {t:'Defender o ministro',f:()=>{const q=partyById(id);S.scandal=(S.scandal||0)+4;q.rel=clamp(q.rel+8,0,100)}},
  {t:'Pedir investigação interna',f:()=>{S.scandal=(S.scandal||0)+(Math.random()<.5?3:0);partyById(id).rel=clamp(partyById(id).rel+2,0,100)}}]}}},
 {id:'cafe',cond:()=>true,mk:()=>{const c=S.parl.cast.chefe;return{ic:'livro',t:'O chefe de Estado convida para um café',txt:`${c.nome} é cerimonial, mas tem peso moral. Quer conversar sobre "o clima no país".`,op:[
  {t:'Ouvir com atenção',f:()=>{c.aff=clamp(c.aff+8,0,100)}},
  {t:'Mandar um assessor',f:()=>{c.aff=clamp(c.aff-4,0,100)}},
  {t:'Pedir apoio a uma eventual dissolução',f:()=>{c.aff=clamp(c.aff+(S.pop>55?4:-4),0,100)}}]}}},
 {id:'rebelde',cond:()=>true,mk:()=>({ic:'punho',t:'Bancada rebelde no seu partido',txt:'Deputados do seu próprio partido ameaçam votar contra o governo se não ganharem cargos.',op:[
  {t:'Ceder cargos (-4 do caixa)',f:()=>{S.funds-=4;S.scandal=(S.scandal||0)+1}},
  {t:'Expulsar os rebeldes',f:()=>{const me=S.parties[0];if(me.seats>3){me.seats-=2;const o=pk(S.parties.slice(1));o.seats+=2}}},
  {t:'Ignorar',f:()=>{S.pop=clamp(S.pop-1,0,100)}}]})},
 {id:'janela',cond:()=>socios().length>0&&S.parties.some(p=>!p.player&&!inCoal(p)),mk:()=>{const q=pk(socios()),r=pk(S.parties.filter(p=>!p.player&&!inCoal(p))),qi=q.id,ri=r.id,k=Math.min(q.seats-1,Math.floor(rnd(2,5)));return{ic:'papel',t:'Janela de troca partidária',txt:`${k} deputados do ${q.sigla} querem migrar para o ${r.sigla}, da oposição. Isso mexe na sua maioria.`,op:[
  {t:'Reter com cargos (-5 do caixa)',f:()=>{S.funds-=5;if(Math.random()<.6)return;const a=partyById(qi),b=partyById(ri);a.seats-=k;b.seats+=k}},
  {t:'Deixar ir',f:()=>{const a=partyById(qi),b=partyById(ri);a.seats-=k;b.seats+=k}}]}}},
 {id:'chefe_eleicao',cond:()=>S.year-S.parl.cast.chefe.since>=7,mk:()=>({ic:'coroa',t:'Eleição do chefe de Estado',txt:`O mandato de ${S.parl.cast.chefe.nome} acabou e o Parlamento escolhe o próximo chefe de Estado.`,op:[
  {t:'Candidato do governo',f:()=>{S.parl.cast.chefe={nome:mkNome(),aff:85,since:S.year};S.scandal=(S.scandal||0)+1}},
  {t:'Candidato de consenso',f:()=>{S.parl.cast.chefe={nome:mkNome(),aff:60,since:S.year}}},
  {t:'Deixar a oposição indicar',f:()=>{S.parl.cast.chefe={nome:mkNome(),aff:30,since:S.year};socios().forEach(p=>p.rel=clamp(p.rel+2,0,100))}}]})},
 {id:'oport',cond:()=>S.pop>=62&&S.parties[0].seats<45&&S.year-S.lastElection>=1,mk:()=>({ic:'sol',t:'Janela de oportunidade',txt:'As pesquisas favorecem o seu partido. Uma eleição antecipada poderia render maioria própria, com o risco de o eleitor mudar de ideia.',op:[
  {t:'Pedir dissolução e antecipar',f:()=>{if(dissOk()){ph('O Parlamento foi dissolvido a seu pedido.');election(true)}else{S.parl.cast.chefe.aff=clamp(S.parl.cast.chefe.aff-5,0,100);S.pop=clamp(S.pop-2,0,100)}}},
  {t:'Esperar',f:()=>{}}]})},
 {id:'pacto',cond:()=>inCoal(partyById('pta'))&&inCoal(partyById('al')),mk:()=>({ic:'punho',t:'Esquerda e direita da coalizão em choque',txt:'O PTA exige mais gasto social e a AL exige corte de impostos. Os dois não cabem no mesmo orçamento.',op:[
  {t:'Ficar com o PTA',f:()=>{partyById('pta').rel=clamp(partyById('pta').rel+10,0,100);partyById('al').rel=clamp(partyById('al').rel-14,0,100);S.budget.assist=Math.min(CATS.find(c=>c.k==='assist').max,S.budget.assist+.2)}},
  {t:'Ficar com a AL',f:()=>{partyById('al').rel=clamp(partyById('al').rel+10,0,100);partyById('pta').rel=clamp(partyById('pta').rel-14,0,100);taxShift(-2)}},
  {t:'Empurrar o problema (-3 bi)',f:()=>{S.treasury-=3;partyById('pta').rel=clamp(partyById('pta').rel-3,0,100);partyById('al').rel=clamp(partyById('al').rel-3,0,100)}}]})}
];
function pEvent(){
  const P=S.parl;if(!P||P.fase!=='gov'||Math.random()>.85)return;
  const ok=PEV.filter(e=>{if(e.id===P.lastEv)return false;try{return !!e.cond()}catch(x){return false}});if(!ok.length)return;
  const e=pk(ok);P.lastEv=e.id;modal({kind:'evento',ev:e.mk()});
}
const _ey35=endYear;
endYear=function(){
  const gov=parOn()&&S.parl.fase==='gov'&&!S.opp;
  if(gov)parlYear();
  const r=_ey35.apply(this,arguments);
  if(parOn()&&!S.over){
    if(S.parl.fase==='gov'&&!S.opp&&!S.modals.some(m=>m.kind==='apuracao'))pEvent();
    else if(S.opp&&S.opp.kind==='parl')aiYear();
  }
  return r;
};
// ---------- moção da oposição (jogador na oposição) ----------
A.opp_mocao=()=>{
  const o=S.opp;if(!o||o.kind!=='parl'||o.acts.mocao)return;
  if(S.funds<10){S.toast='A moção custa 10 do caixa partidário.';return}
  S.funds-=10;o.acts.mocao=1;
  const p=clamp(.12+(50-S.pop)/140+(55-coalSeats())/70+aliSeats()/250+(o.front||0)*.04,.04,.65);
  if(Math.random()<p){
    ph(`A moção de desconfiança contra ${o.gov.nome} foi aprovada.`);
    const mine=S.parties[0].seats+aliSeats();
    if(mine>=51&&Math.random()<.5){modal({kind:'texto',ic:'estrela',titulo:'O governo caiu',txt:'A moção passou e a sua aliança tem maioria. O chefe de Estado pede que você forme governo, sem nova eleição.'});startFormation('queda')}
    else{modal({kind:'texto',ic:'papel',titulo:'O governo caiu',txt:'A moção passou, mas ninguém tem maioria clara. O Parlamento é dissolvido e há eleição antecipada.'});election(true)}
  }else{o.prof=clamp(o.prof-6,0,100);S.pop=clamp(S.pop+2,0,100);ph('A moção foi rejeitada e o governo saiu fortalecido.')}
};
// ---------- pesquisa em parlamentarismo ----------
const _pq35=pesq;
pesq=function(){
  if(!isPar()||!S.opp)return _pq35();
  const o=S.opp,k=['par',S.year,Math.floor(S.day/30),Math.round(o.prof),o.front,aliSeats(),Math.round(S.pop),o.pesqY===S.year].join('|');
  if(_pq.k===k)return _pq.v;
  let v=null;
  try{
    const bk=JSON.stringify(S.asp||{}),ex=JSON.stringify(S.ex||{}),sp=S.pop;S.pop=clamp(100-S.pop+(o.prof-40)*.4+aliSeats()*.05,0,100);
    let res;try{res=withSeed(hs(k),()=>runElection(false))}finally{S.pop=sp}
    S.asp=JSON.parse(bk);S.ex=JSON.parse(ex);
    const rows=S.parties.map((p,i)=>({i,nome:p.sigla,s1:res.seats[i]/100})).sort((a,b)=>b.s1-a.s1);
    const me=rows.find(r=>r.i===0),riv=rows.find(r=>r.i!==0);
    v={me:me.s1,riv:riv.s1,top:rows.slice(0,3),runoff:false,win:rows[0].i===0};
  }catch(e){}
  _pq={k,v};return v;
};
// ---------- início do parlamentarismo: eleição 2026 e formação ----------
const _ng35=newGame;
newGame=function(regime,pt){
  const r=_ng35.apply(this,arguments);
  if(regime==='parlamentarismo'){
    const me=S.parties[0];me.seats=26;const oth=S.parties.slice(1),tot=oth.reduce((a,p)=>a+p.seats,0);
    let left=74;oth.forEach(p=>{p.seats=Math.max(3,Math.round(p.seats/tot*74));left-=p.seats});
    oth.sort((a,b)=>b.seats-a.seats)[0].seats+=left;
    initParl();startFormation('abertura');
    S.bills=[];
    modal({kind:'texto',ic:'papel',titulo:'Você venceu as eleições, sem maioria',txt:`O seu partido, o ${me.sigla}, é o maior do Parlamento com ${me.seats} das 100 cadeiras, mas ninguém governa sozinho. O chefe de Estado pede que você, como primeiro-ministro indicado, monte uma coalizão de pelo menos 51 cadeiras. Convide os partidos, ceda ministérios e aceite pautas. Cada acordo tem preço.`});
  }
  return r;
};
// ---------- guarda da fase de formação ----------
(()=>{const OK=new Set('pickRegime setupSet setupPlat start tab selReg end close evento restart speed saveGame loadGame help goto setNome gl fxGlos fxToon fxSom fxFx guia cartao copiaFim'.split(' '));
 Object.keys(A).forEach(k=>{if(OK.has(k)||/^form_/.test(k))return;const f=A[k];if(typeof f!=='function')return;
  A[k]=function(){if(S&&S.parl&&S.parl.fase==='form'&&isPar()){S.toast='Primeiro conclua a formação do governo.';return}return f.apply(this,arguments)}});
 const e0=A.end;A.end=function(){if(S&&S.parl&&S.parl.fase==='form'&&isPar()){S.toast='Primeiro conclua a formação do governo.';return}return e0.apply(this,arguments)};
})();
// ---------- visual ----------
function hemiSvg(){
  const ps=S.parties.slice().sort((a,b)=>a.ideo-b.ideo),dots=[];ps.forEach(p=>{for(let i=0;i<p.seats;i++)dots.push(p)});
  const rows=[10,15,35,40].slice(0,4),tot=rows.reduce((a,b)=>a+b,0);const pos=[];
  rows.forEach((n,ri)=>{const r=60+ri*26;for(let i=0;i<n;i++){const a=Math.PI*(1-(i+.5)/n);pos.push({a,x:150+r*Math.cos(a),y:130-r*Math.sin(a)})}});
  pos.sort((u,v)=>v.a-u.a);
  return `<svg viewBox="0 0 300 140" style="width:100%;max-width:420px" role="img" aria-label="Hemiciclo"><g>${pos.map((q,i)=>{const p=dots[i]||ps[ps.length-1],c=inCoal(p);return `<circle cx="${q.x.toFixed(1)}" cy="${q.y.toFixed(1)}" r="4.6" fill="${p.cor||'#888'}" ${c?'stroke="#fff" stroke-width="1.4"':'opacity=".55"'}/>`}).join('')}</g><text x="150" y="112" text-anchor="middle" font-size="26" font-weight="700" fill="currentColor">${coalSeats()}</text><text x="150" y="128" text-anchor="middle" font-size="9" fill="currentColor">de 100 · maioria 51</text></svg>`;
}
const pbar=(v,c)=>`<div style="height:6px;background:rgba(128,128,128,.25);border-radius:4px;overflow:hidden"><div style="width:${clamp(v,0,100)}%;height:100%;background:${c||'var(--gold)'}"></div></div>`;
function minsOf(pid){return S.mins.filter(m=>m.party===pid).map(m=>CN2(m.k))}
function formHtml(){
  const P=S.parl,f=P.form,cs=coalSeats(),ctxT={abertura:'Você foi indicado primeiro-ministro',eleicao:'Novo Parlamento: forme o governo',regresso:'A chance de voltar ao poder',queda:'O governo caiu: tente formar maioria',rodada:'Nova rodada'}[f.ctx]||'Formação de governo';
  const used=Object.keys(ceded(f.sel)).length;
  const rows=S.parties.filter(p=>!p.player).sort((a,b)=>a.ideo-b.ideo).map(p=>{
    const sel=f.sel.find(s=>s.pid===p.id),t=terms(p),d=dispo(p),rec=f.recus[p.id];
    return `<div class="panel" style="${sel?'border-color:var(--gold)':''}"><div class="row" style="justify-content:space-between"><b>${p.sigla} <span class="mute small">${p.nome||''}</span></b><span class="mono">${p.seats} cadeiras</span></div>
    <p class="small mute" style="margin:2px 0">Líder: ${lidName(p)} · ideologia ${p.ideo>0?'+':''}${p.ideo}</p>
    <div class="small">Disposição ${d}%</div>${pbar(d,d>55?'#4a4':d>40?'#ca3':'#c44')}
    <p class="small" style="margin:6px 0">Quer: ${t.n} ministério${t.n>1?'s':''} (${t.pref.slice(0,t.n).map(k=>CARGO_BASE[k]||k).join(', ')})<br>Pauta: ${t.pauta.t}</p>
    ${sel?`<div class="row"><b class="small">No gabinete${sel.pauta?' · pauta aceita':''}</b><button data-act="form_ret" data-arg="${p.id}">Retirar</button></div>`:rec?'<p class="small mute">Recusou o convite.</p>':`<div class="row"><button data-act="form_conv" data-arg="${p.id}" data-arg2="0">Convidar</button><button data-act="form_conv" data-arg="${p.id}" data-arg2="1">Convidar + aceitar a pauta</button></div>`}</div>`}).join('');
  return `<div class="panel hi"><h2 style="margin:0">${ctxT}</h2><p class="small">Reúna 51 das 100 cadeiras. Cada sócio exige ministérios e pauta. Você deve ficar com ao menos 3 ministérios (usados: ${used} cedidos). Tentativas restantes: ${3-(P.tent||0)}.</p>${hemiSvg()}
  <p class="small">Com 44 a 50 cadeiras existe chance de governar em minoria, mais frágil.</p>
  <div class="row"><button class="pri" data-act="form_vote">Submeter gabinete à investidura (${cs})</button><button data-act="form_desist">Desistir e ir para a oposição</button></div></div>${rows}`;
}
function viewParl(){
  const P=S.parl,r=riscoDesc(),c=P.cast;
  const tbl=S.parties.filter(p=>!p.player).sort((a,b)=>b.seats-a.seats).map(p=>{
    const inc=inCoal(p);
    return `<div class="panel"><div class="row" style="justify-content:space-between"><b>${p.sigla} ${inc?'· sócio':'· oposição'}</b><span class="mono">${p.seats}</span></div>
    <p class="small mute" style="margin:2px 0">${lidName(p)}${inc&&minsOf(p.id).length?' · '+minsOf(p.id).join(', '):''}</p>
    ${inc?`<div class="small">Humor ${f0(p.rel)}%</div>${pbar(p.rel,p.rel>55?'#4a4':p.rel>35?'#ca3':'#c44')}
    <div class="row"><button data-act="par_agrado" data-arg="${p.id}">Agrado (3 caixa)</button><button data-act="par_pauta" data-arg="${p.id}">Pauta (4 bi)</button><button data-act="par_min" data-arg="${p.id}">+ ministério</button><button data-act="par_exp" data-arg="${p.id}">Expulsar</button></div>`
    :`<div class="row"><button data-act="par_conv" data-arg="${p.id}">Convidar p/ coalizão (${dispo(p)}%)</button></div>`}</div>`}).join('');
  return `<div class="panel"><b>Parlamento</b>${hemiSvg()}
   <div class="small">Risco de queda do governo: <b>${r}%</b></div>${pbar(r,r>60?'#c44':r>35?'#ca3':'#4a4')}
   ${P.min?'<p class="small mute">Governo de minoria: dependa de acordos pontuais.</p>':''}
   <div class="row"><button data-act="par_conf">Pedir voto de confiança</button><button data-act="dissolver">Pedir dissolução</button></div></div>
  <div class="panel"><b>Quem é quem</b><p class="small" style="margin:4px 0">Chefe de Estado (cerimonial): <b>${c.chefe.nome}</b> · afinidade ${f0(c.chefe.aff)}%<br>Presidente da Câmara: <b>${c.speaker.nome}</b><br>Líder da oposição: <b>${c.lider?c.lider.nome:'—'}</b><br>Quedas de governo: ${P.falls}</p></div>
  ${tbl}
  <div class="panel"><b>Linha do tempo</b>${P.hist.length?P.hist.map(h=>`<div class="small" style="margin:3px 0">${h.y} · ${h.t}</div>`).join(''):'<p class="small mute">Nada ainda.</p>'}</div>`;
}
const _vm35=viewMain;
viewMain=function(){
  if(!S||!isPar()||!S.parl||S.opp){if(S&&S.tab==='parl'&&!(S.parl&&isPar()&&!S.opp))S.tab='mapa';return _vm35()}
  const P=S.parl;
  if(P.fase==='form'){S.tab='parl';return `${topbar()}${S.toast?`<div class="panel hi small" role="status">${S.toast}</div>`:''}${formHtml()}${viewModal()}`}
  if(S.tab!=='parl'){const orig=_vm35();return orig.replace(/<nav class="bottom"[^>]*><div>/,'$&<button data-act="tab" data-arg="parl">Governo</button>')}
  const tabs=[['parl','Governo'],['mapa','Mapa'],['eco','Economia'],['orc','Gabinete'],['cong','Congresso'],['mundo','Mundo'],['poder','Poder'],['povo','Povo'],['graf','Gráficos'],['partido','Partido']];
  return `${topbar()}${S.toast?`<div class="panel hi small" role="status">${S.toast}</div>`:''}${viewParl()}${liveHtml()}<button class="pri endyear" data-act="end" ${S.over?'disabled':''}>Pular para o fim do ano</button>
  <nav class="bottom" aria-label="Seções"><div>${tabs.map(([k,n])=>`<button class="${S.tab===k?'on':''}" data-act="tab" data-arg="${k}">${n}</button>`).join('')}</div></nav>${viewModal()}`;
};
render();
// ===== V21: ditadura como jogo próprio =====
const isDit=()=>!!(S&&S.regime==='ditadura');
const FORCAS=[['ex','Exército'],['mar','Marinha'],['aer','Aeronáutica'],['pol','Polícia política (SNI)']];
const GEN=()=>pick(['General','Brigadeiro','Almirante','Coronel'])+' '+mkNome();
function initDit(modo){
  const m=modo||'golpe';
  S.dit={age:randInt(50,58),nome:S.prof?S.prof.nome:'O Líder',tem:50,opo:25,exilio:0,linha:60,abert:0,cult:25,intl:35,hist:[],plot:0,ultAb:-9,
    f:{ex:{l:65,c:GEN()},mar:{l:55,c:GEN()},aer:{l:55,c:GEN()},pol:{l:60,c:GEN()}},
    cast:{sni:mkNome(),econ:mkNome(),bispo:mkNome(),exul:mkNome()}};
  if(m==='golpe'){S.dit.f.ex.l=75;S.dit.intl=45;S.dit.linha=70}
  if(m==='empresarial'){S.elite=clamp(S.elite+10,0,100);S.dit.f.ex.l=62;S.dit.intl=30;S.dit.cast.econ=mkNome()}
  if(m==='populista'){S.pop=clamp(S.pop+8,0,100);S.dit.cult=45;S.dit.f.ex.l=55;S.dit.opo=15}
}
const randInt=(a,b)=>Math.floor(a+Math.random()*(b-a+1));
const dh=t=>{const D=S.dit;if(!D)return;D.hist.unshift({y:S.year,t});D.hist=D.hist.slice(0,14);addLog(t,'e')};
const fmed=()=>{const f=S.dit.f;return (f.ex.l+f.mar.l+f.aer.l+f.pol.l)/4};
const ensureDit=()=>{if(isDit()&&!S.dit)initDit('golpe')};
// ---------- ações ----------
A.dit_soldo=k=>{ensureDit();if(!isDit())return;const F=S.dit.f[k];if(!F||!onceY('so'+k))return;if(S.treasury<4){RG().acts['so'+k]=0;S.toast='Soldo e verbas custam 4 bi.';return}S.treasury-=4;F.l=clamp(F.l+10,0,100);S.mil=clamp(S.mil+1,0,100);S.scandal+=1};
A.dit_purga=k=>{ensureDit();if(!isDit())return;const F=S.dit.f[k];if(!F||!onceY('pu'+k))return;F.c=GEN();F.l=clamp(F.l-8,0,100);S.dit.tem=clamp(S.dit.tem+4,0,100);S.dit.plot=0;S.scandal+=2;S.dit.intl=clamp(S.dit.intl+2,0,100);dh(`Purga no comando: ${F.c} assume ${FORCAS.find(x=>x[0]===k)[1]}.`)};
A.dit_terror=v=>{ensureDit();if(!isDit())return;S.dit.tem=+v;dh(`Linha de repressão: ${v<40?'branda':v<65?'firme':'dura'}.`)};
A.dit_prop=()=>{ensureDit();if(!isDit()||!onceY('prop'))return;if(S.treasury<4){RG().acts.prop=0;S.toast='Propaganda custa 4 bi.';return}S.treasury-=4;S.dit.cult=clamp(S.dit.cult+10,0,100);S.pop=clamp(S.pop+1.2,0,100);S.cred=clamp((S.cred??70)-1,0,100)};
A.dit_conc=()=>{ensureDit();if(!isDit()||!onceY('conc'))return;S.dit.opo=clamp(S.dit.opo+2,0,100);S.pop=clamp(S.pop+2,0,100);S.elite=clamp(S.elite-2,0,100);S.treasury-=3;S.dit.linha=clamp(S.dit.linha-3,0,100)};
const ABT=['Anistia ampla aos presos e exilados','Liberar os partidos','Eleições indiretas para presidente','Eleições diretas: entregar o poder'];
A.dit_abrir=()=>{
  ensureDit();if(!isDit())return;const D=S.dit;
  if(D.abert>=4)return;
  if(S.year-D.ultAb<2&&D.abert>0){S.toast='A abertura é lenta e gradual: espere pelo menos 2 anos entre os passos.';return}
  if(!onceY('abre'))return;
  const st=D.abert;D.ultAb=S.year;D.abert++;
  S.pop=clamp(S.pop+3,0,100);D.opo=clamp(D.opo+6,0,100);D.intl=clamp(D.intl-14,0,100);D.tem=clamp(D.tem-15,0,100);RG().leg=clamp(RG().leg+6,0,100);D.f.pol.l=clamp(D.f.pol.l-12,0,100);D.f.ex.l=clamp(D.f.ex.l-6,0,100);D.linha=clamp(D.linha+8,0,100);
  dh(`Abertura: ${ABT[st]}.`);
  if(D.abert>=4){
    modal({kind:'texto',ic:'livro',titulo:'Transição para a democracia',txt:'Você entrega o poder: o país terá eleições diretas e uma nova constituição. É o fim da ditadura. Você disputa a primeira eleição como um político qualquer.'});
    applyRegime('presidencialismo');S.pop=clamp(S.pop,40,100);S.dit=null;election(true);return;
  }
  const risk=D.linha/100*(.35-D.f.ex.l/400);
  if(Math.random()<risk){
    modal({kind:'evento',ev:{ic:'punho',t:'A linha dura reage à abertura',txt:`Oficiais da linha dura, ligados a ${D.cast.sni}, dizem que você está "entregando o país". Há bombas em bancas de jornal e um oficial ameaça um levante.`,op:[
      {t:'Negociar com a linha dura (-8 bi)',f:()=>{S.treasury-=8;S.dit.linha=clamp(S.dit.linha-12,0,100);S.dit.f.ex.l=clamp(S.dit.f.ex.l+8,0,100)}},
      {t:'Enfrentar e seguir com a abertura',f:()=>{if(Math.random()<.4+S.dit.f.ex.l/300){S.dit.tem=clamp(S.dit.tem-5,0,100);S.pop=clamp(S.pop+3,0,100);S.dit.f.pol.l=clamp(S.dit.f.pol.l-10,0,100);dh('Você dobrou a linha dura.')}else endGame('Golpe da linha dura','Os oficiais da linha dura tomaram o poder antes que a abertura terminasse. A repressão voltou pior.')}},
      {t:'Recuar e frear a abertura',f:()=>{S.dit.abert=Math.max(0,S.dit.abert-1);S.dit.linha=clamp(S.dit.linha+10,0,100);S.dit.opo=clamp(S.dit.opo+5,0,100);S.pop=clamp(S.pop-3,0,100)}}]}});
  }
};
// ---------- virada de ano ----------
function ditYear(){
  const D=S.dit,g=RG();D.age++;
  Object.keys(D.f).forEach(k=>{const F=D.f[k];F.l=clamp(F.l+(S.mil-F.l)*.2+(S.growth-1.5)*1.2-(k==='pol'&&D.abert?2:0)+rnd(-4,4),0,100)});
  S.mil=clamp(S.mil+(fmed()-S.mil)*.25,0,100);
  D.opo=clamp(D.opo+(45-S.pop)/10+(S.unemp>10?2:0)-D.tem*.07-(g.cens?1:0)+D.abert*1.2+rnd(-2,2),0,100);
  D.exilio=clamp(D.exilio+(D.tem>60?3:D.tem<30?-3:0),0,100);
  D.intl=clamp(D.intl+(D.tem-40)*.07+(g.cens?2:0)-(S.growth>3?1.5:0)+rnd(-2,2),0,100);
  D.cult=clamp(D.cult-3+(S.pop>50?1:0),0,100);
  S.pop=clamp(S.pop+(D.cult-40)*.03-(D.tem>70?1:0)+(D.tem>55&&D.opo>55?-1:0),0,100);
  D.linha=clamp(D.linha+(D.abert?0:rnd(-2,3)),0,100);
  if(D.intl>70){S.treasury-=3;S.cred=clamp((S.cred??70)-3,0,100);S.pop=clamp(S.pop-.5,0,100);dh('Sanções internacionais pesam sobre a economia.')}
  if(D.opo>88)S.revolta=(S.revolta||0)+15;
  const low=Object.values(D.f).filter(f=>f.l<22).length;
  if(low>=2)return endGame('Golpe de palácio',`As forças armadas romperam com você e ${D.cast.sni} entregou o seu paradeiro aos conspiradores. Um novo chefe assume.`);
  if(Object.values(D.f).some(f=>f.l<30))D.plot++;else D.plot=0;
  if(D.age>=70&&Math.random()<(D.age-68)*.06)return sucessao();
}
function sucessao(){
  const D=S.dit;
  modal({kind:'evento',ev:{ic:'coroa',t:'O ditador morre no cargo',txt:`Aos ${D.age} anos, o líder morreu. Os quartéis disputam a sucessão e o regime depende da escolha.`,op:[
   {t:'General da linha dura',f:()=>{const d=S.dit;d.age=55;d.linha=clamp(d.linha+20,0,100);d.tem=clamp(d.tem+15,0,100);d.f.ex.l=clamp(d.f.ex.l+10,0,100);d.intl=clamp(d.intl+8,0,100);dh('Sucessão: assume um general da linha dura.')}},
   {t:'Tecnocrata de confiança dos militares',f:()=>{const d=S.dit;d.age=58;d.linha=clamp(d.linha-10,0,100);S.cred=clamp((S.cred??70)+4,0,100);d.f.ex.l=clamp(d.f.ex.l-6,0,100);dh('Sucessão: um tecnocrata assume.')}},
   {t:'O filho do ditador',f:()=>{const d=S.dit;d.age=40;RG().leg=clamp(RG().leg-12,0,100);d.f.ex.l=clamp(d.f.ex.l-10,0,100);d.cult=clamp(d.cult+10,0,100);dh('Sucessão dinástica: o filho assume.')}}]}});
}
// ---------- eventos ----------
const DEV=[
 {id:'coronel',cond:()=>Object.values(S.dit.f).some(f=>f.l<45),mk:()=>{const k=Object.keys(S.dit.f).filter(k=>S.dit.f[k].l<45)[0]||'ex',nm=FORCAS.find(x=>x[0]===k)[1],F=S.dit.f[k];return{ic:'punho',t:`Conspiração na ${nm}`,txt:`${F.c} é acusado de articular contra o governo. A lealdade da força está em ${f0(F.l)}%.`,op:[
  {t:'Prender os conspiradores',f:()=>{const d=S.dit;d.f[k].l=clamp(d.f[k].l-4,0,100);d.tem=clamp(d.tem+6,0,100);d.plot=0;d.intl=clamp(d.intl+3,0,100)}},
  {t:'Comprar com promoções e soldo (-5 bi)',f:()=>{S.treasury-=5;S.dit.f[k].l=clamp(S.dit.f[k].l+14,0,100);S.scandal+=2}},
  {t:'Fingir que não viu',f:()=>{S.dit.f[k].l=clamp(S.dit.f[k].l-6,0,100)}}]}}},
 {id:'tortura',cond:()=>S.dit.tem>55,mk:()=>({ic:'papel',t:'Denúncia de tortura',txt:`A ONU e o arcebispo ${S.dit.cast.bispo} divulgam relatório sobre presos políticos mortos nos porões. A imprensa estrangeira repercute.`,op:[
  {t:'Negar tudo e censurar',f:()=>{RG().cens=true;S.dit.intl=clamp(S.dit.intl+6,0,100);S.cred=clamp((S.cred??70)-3,0,100)}},
  {t:'Abrir inquérito de fachada',f:()=>{S.dit.intl=clamp(S.dit.intl-3,0,100);S.dit.f.pol.l=clamp(S.dit.f.pol.l-6,0,100);S.dit.tem=clamp(S.dit.tem-6,0,100)}},
  {t:'Afastar o chefe do SNI',f:()=>{S.dit.cast.sni=mkNome();S.dit.f.pol.l=clamp(S.dit.f.pol.l-10,0,100);S.dit.intl=clamp(S.dit.intl-8,0,100);S.dit.tem=clamp(S.dit.tem-10,0,100)}}]})},
 {id:'milagre',cond:()=>S.growth>3.5,mk:()=>({ic:'moeda',t:'O "milagre econômico"',txt:'O PIB cresce a galope e o regime ganha uma narrativa: "ordem e progresso". Mas o bolo cresce sem dividir, e o crédito externo financia tudo.',op:[
  {t:'Propaganda total (-4 bi)',f:()=>{S.treasury-=4;S.dit.cult=clamp(S.dit.cult+14,0,100);S.pop=clamp(S.pop+3,0,100);S.debt+=S.pib*.01}},
  {t:'Dividir o bolo (mais assistência)',f:()=>{S.pop=clamp(S.pop+4,0,100);S.elite=clamp(S.elite-3,0,100);S.dit.opo=clamp(S.dit.opo-3,0,100)}},
  {t:'Reinvestir e conter a dívida',f:()=>{S.cred=clamp((S.cred??70)+4,0,100);S.elite=clamp(S.elite+2,0,100)}}]})},
 {id:'greve',cond:()=>S.pop<48||S.unemp>8,mk:()=>({ic:'punho',t:'Greve geral nas fábricas',txt:'Metalúrgicos cruzam os braços exigindo reposição salarial, apesar da proibição. A greve cresce por cidade.',op:[
  {t:'Intervir nos sindicatos',f:()=>{S.dit.tem=clamp(S.dit.tem+8,0,100);S.pop=clamp(S.pop-3,0,100);S.dit.opo=clamp(S.dit.opo+4,0,100)}},
  {t:'Negociar reajuste (-5 bi)',f:()=>{S.treasury-=5;S.pop=clamp(S.pop+3,0,100);S.infl+=.6;S.dit.opo=clamp(S.dit.opo-2,0,100)}},
  {t:'Mandar o Exército para as fábricas',f:()=>{S.mil=clamp(S.mil-2,0,100);S.dit.f.ex.l=clamp(S.dit.f.ex.l-5,0,100);S.pop=clamp(S.pop-4,0,100);S.dit.tem=clamp(S.dit.tem+10,0,100)}}]})},
 {id:'guerrilha',cond:()=>S.dit.opo>55,mk:()=>({ic:'punho',t:'Guerrilha e atentado',txt:`Um grupo clandestino sequestrou um embaixador e exige a libertação de presos políticos. A oposição pelas armas cresce.`,op:[
  {t:'Ceder e libertar presos',f:()=>{S.dit.opo=clamp(S.dit.opo+6,0,100);S.dit.linha=clamp(S.dit.linha+8,0,100);S.dit.intl=clamp(S.dit.intl-4,0,100);S.pop=clamp(S.pop+1,0,100)}},
  {t:'Caça total aos guerrilheiros',f:()=>{S.dit.tem=clamp(S.dit.tem+12,0,100);S.dit.opo=clamp(S.dit.opo-14,0,100);S.dit.intl=clamp(S.dit.intl+6,0,100);S.dit.exilio=clamp(S.dit.exilio+8,0,100)}},
  {t:'Decretar estado de sítio (-3 bi)',f:()=>{S.treasury-=3;S.dit.opo=clamp(S.dit.opo-8,0,100);S.pop=clamp(S.pop-2,0,100);S.dit.f.ex.l=clamp(S.dit.f.ex.l+4,0,100)}}]})},
 {id:'igreja',cond:()=>S.dit.tem>45,mk:()=>({ic:'livro',t:'A Igreja se levanta',txt:`O arcebispo ${S.dit.cast.bispo} celebra missa pelos mortos pelo regime. Fiéis lotam a catedral e a polícia cerca a praça.`,op:[
  {t:'Respeitar e dialogar',f:()=>{S.dit.opo=clamp(S.dit.opo+2,0,100);S.dit.intl=clamp(S.dit.intl-3,0,100);S.pop=clamp(S.pop+1.5,0,100)}},
  {t:'Reprimir a missa',f:()=>{S.dit.tem=clamp(S.dit.tem+8,0,100);S.pop=clamp(S.pop-4,0,100);S.dit.intl=clamp(S.dit.intl+7,0,100)}}]})},
 {id:'crise',cond:()=>S.debt/S.pib>.6||S.infl>9,mk:()=>({ic:'moeda',t:'Crise da dívida e do petróleo',txt:`O choque externo aperta: a inflação passa de ${f0(S.infl)}% e o ministro da Economia, ${S.dit.cast.econ}, pede um ajuste duro.`,op:[
  {t:'Ajuste ortodoxo (corta gasto)',f:()=>{S.infl-=1.2;S.pop=clamp(S.pop-4,0,100);S.cred=clamp((S.cred??70)+5,0,100);S.unemp+=.8}},
  {t:'Congelar preços e imprimir moeda',f:()=>{S.pop=clamp(S.pop+2,0,100);S.infl+=1.5;S.cred=clamp((S.cred??70)-6,0,100)}},
  {t:'Pedir empréstimo ao FMI',f:()=>{S.treasury+=12;S.debt+=S.pib*.02;S.dit.opo=clamp(S.dit.opo+3,0,100);S.pop=clamp(S.pop-2,0,100)}}]})},
 {id:'empresarios',cond:()=>S.pop<50&&S.elite<55,mk:()=>({ic:'papel',t:'Empresários pedem eleições',txt:'A elite que apoiou o regime agora publica manifesto: "chega de exceção". A abertura virou pauta nos jantares.',op:[
  {t:'Ouvir e iniciar um plano de abertura',f:()=>{S.elite=clamp(S.elite+5,0,100);S.dit.linha=clamp(S.dit.linha+5,0,100);S.cred=clamp((S.cred??70)+2,0,100)}},
  {t:'Ameaçar com a Lei de Segurança',f:()=>{S.elite=clamp(S.elite-6,0,100);S.dit.tem=clamp(S.dit.tem+5,0,100)}},
  {t:'Comprar o silêncio (-6 bi)',f:()=>{S.treasury-=6;S.elite=clamp(S.elite+4,0,100);S.scandal+=2}}]})},
 {id:'saude',cond:()=>S.dit.age>=62,mk:()=>({ic:'sol',t:'Boatos sobre a saúde do líder',txt:'Você tem um mal-estar em público e circulam boatos de que está doente. Os quartéis começam a pensar na sucessão.',op:[
  {t:'Aparecer em público e desmentir',f:()=>{S.dit.cult=clamp(S.dit.cult+6,0,100);S.dit.f.ex.l=clamp(S.dit.f.ex.l+3,0,100)}},
  {t:'Indicar um sucessor de confiança',f:()=>{S.dit.f.ex.l=clamp(S.dit.f.ex.l+6,0,100);S.dit.linha=clamp(S.dit.linha+4,0,100)}},
  {t:'Ignorar',f:()=>{S.dit.f.ex.l=clamp(S.dit.f.ex.l-5,0,100);S.dit.plot++}}]})},
 {id:'culto',cond:()=>true,mk:()=>({ic:'estrela',t:'Estátua, hino e sua cara em todo lugar',txt:'Seus assessores querem batizar uma ponte com o seu nome e fazer um hino do regime. O povo ri baixinho, mas os quartéis gostam.',op:[
  {t:'Aprovar a pompa (-3 bi)',f:()=>{S.treasury-=3;S.dit.cult=clamp(S.dit.cult+12,0,100);S.cred=clamp((S.cred??70)-2,0,100);S.scandal+=1}},
  {t:'Recusar, sem alarde',f:()=>{S.cred=clamp((S.cred??70)+2,0,100)}}]})},
 {id:'exul',cond:()=>S.dit.exilio>25,mk:()=>({ic:'livro',t:'O líder exilado fala ao mundo',txt:`${S.dit.cast.exul}, líder da oposição no exílio, dá entrevistas em jornais estrangeiros e organiza comitês de solidariedade.`,op:[
  {t:'Cassar a cidadania dele',f:()=>{S.dit.intl=clamp(S.dit.intl+4,0,100);S.dit.tem=clamp(S.dit.tem+3,0,100)}},
  {t:'Oferecer anistia para voltar',f:()=>{S.dit.opo=clamp(S.dit.opo+4,0,100);S.dit.intl=clamp(S.dit.intl-4,0,100);S.dit.linha=clamp(S.dit.linha+4,0,100)}},
  {t:'Mandar a polícia política atrás dele',f:()=>{S.dit.tem=clamp(S.dit.tem+6,0,100);S.dit.intl=clamp(S.dit.intl+8,0,100);S.dit.exilio=clamp(S.dit.exilio+4,0,100)}}]})}
];
function dEvent(){
  const D=S.dit;if(!D||Math.random()>.85)return;
  const ok=DEV.filter(e=>{if(e.id===D.lastEv)return false;try{return !!e.cond()}catch(x){return false}});if(!ok.length)return;
  const e=ok[Math.floor(Math.random()*ok.length)];D.lastEv=e.id;modal({kind:'evento',ev:e.mk()});
}
const _ey36=endYear;
endYear=function(){
  const on=isDit()&&!S.over;if(on)ensureDit();
  const pre=on?ditYear():null;
  if(S.over)return;
  const r=_ey36.apply(this,arguments);
  if(isDit()&&!S.over&&S.dit&&!S.modals.some(m=>m.kind==='apuracao'||m.kind==='fim'))dEvent();
  return r;
};
// ---------- início ----------
const _ng36=newGame;
newGame=function(regime,pt){
  const r=_ng36.apply(this,arguments);
  if(regime==='ditadura'){
    initDit('golpe');
    modal({kind:'evento',ev:{ic:'punho',t:'Como você tomou o poder',txt:'Os tanques saíram às ruas e as rádios tocam marchas. Falta decidir qual será a narrativa do regime, porque ela define seus primeiros apoios e inimigos.',op:[
      {t:'Golpe militar "para salvar a ordem"',f:()=>{initDit('golpe')}},
      {t:'Golpe com apoio dos empresários',f:()=>{initDit('empresarial')}},
      {t:'Autogolpe populista (fechar o Congresso)',f:()=>{initDit('populista')}}]}});
  }
  return r;
};
// ---------- painel ----------
const dpb=(v,c)=>`<div style="height:6px;background:rgba(128,128,128,.25);border-radius:4px;overflow:hidden"><div style="width:${clamp(v,0,100)}%;height:100%;background:${c||'var(--gold)'}"></div></div>`;
const dcol=(v,inv)=>{const x=inv?100-v:v;return x>60?'#4a4':x>38?'#ca3':'#c44'};
function viewDit(){
  ensureDit();const D=S.dit,g=RG(),c=D.cast;
  const frs=FORCAS.map(([k,n])=>{const F=D.f[k];return `<div class="panel"><div class="row" style="justify-content:space-between"><b>${n}</b><span class="mono">${f0(F.l)}%</span></div>
   <p class="small mute" style="margin:2px 0">Comando: ${F.c}${F.l<30?' · <b class="dn">conspirando</b>':''}</p>${dpb(F.l,dcol(F.l))}
   <div class="row"><button data-act="dit_soldo" data-arg="${k}">Soldo e verbas (4 bi)</button><button class="bad" data-act="dit_purga" data-arg="${k}">Purgar comando</button></div></div>`}).join('');
  const lv=D.tem<40?'branda':D.tem<65?'firme':'dura';
  const nxt=ABT[D.abert]||'';
  return `<div class="panel hi"><b>Regime militar</b><p class="small" style="margin:4px 0">Você tem ${D.age} anos. Sem eleições, o poder depende dos quartéis, do medo e do desempenho. Cada decisão tem custo: repressão alimenta oposição e sanções; abertura enfurece a linha dura.</p>
   <div class="small">Legitimidade ${f0(g.leg)}%</div>${dpb(g.leg,dcol(g.leg))}
   <div class="small">Medo / repressão: ${lv} (${f0(D.tem)})</div>${dpb(D.tem,'#a55')}
   <div class="row"><button data-act="dit_terror" data-arg="25">Branda</button><button data-act="dit_terror" data-arg="50">Firme</button><button class="bad" data-act="dit_terror" data-arg="80">Dura</button></div>
   <div class="small">Oposição clandestina ${f0(D.opo)}% · exílio ${f0(D.exilio)}%</div>${dpb(D.opo,dcol(D.opo,1))}
   <div class="small">Pressão internacional ${f0(D.intl)}%${D.intl>70?' · <b class="dn">sanções</b>':''}</div>${dpb(D.intl,dcol(D.intl,1))}
   <div class="small">Culto à personalidade ${f0(D.cult)}%</div>${dpb(D.cult)}
   <div class="small">Linha dura no regime ${f0(D.linha)}%</div>${dpb(D.linha,'#a73')}
   <div class="row"><button data-act="censura" class="${g.cens?'':'bad'}">${g.cens?'Suspender censura':'Impor censura'}</button><button class="bad" data-act="policia">Polícia política (6 bi)</button><button data-act="plebiscito">Plebiscito de fachada</button><button data-act="dit_prop">Propaganda (4 bi)</button><button data-act="dit_conc">Concessões ao povo (3 bi)</button></div></div>
  ${frs}
  <div class="panel"><b>Abertura política</b><p class="small" style="margin:4px 0">Passo ${D.abert} de 4. ${D.abert>=4?'':`Próximo: <b>${nxt}</b>. Espere 2 anos entre os passos; a linha dura pode reagir.`}</p><div class="row"><button class="pri" data-act="dit_abrir" ${D.abert>=4?'disabled':''}>${nxt?'Dar o passo: '+nxt:'—'}</button></div></div>
  <div class="panel"><b>Quem é quem</b><p class="small" style="margin:4px 0">Chefe da polícia política: <b>${c.sni}</b><br>Ministro da Economia: <b>${c.econ}</b><br>Arcebispo crítico: <b>${c.bispo}</b><br>Líder da oposição no exílio: <b>${c.exul}</b></p></div>
  <div class="panel"><b>Linha do tempo</b>${D.hist.length?D.hist.map(h=>`<div class="small" style="margin:3px 0">${h.y} · ${h.t}</div>`).join(''):'<p class="small mute">Nada ainda.</p>'}</div>`;
}
const _vm36=viewMain;
viewMain=function(){
  if(!S||!isDit()||S.opp){if(S&&S.tab==='dit'&&!isDit())S.tab='mapa';return _vm36()}
  if(S.tab!=='dit'){const o=_vm36();return o.replace(/<nav class="bottom"[^>]*><div>/,'$&<button data-act="tab" data-arg="dit">Regime</button>')}
  const tabs=[['dit','Regime'],['mapa','Mapa'],['eco','Economia'],['orc','Gabinete'],['cong','Congresso'],['mundo','Mundo'],['poder','Poder'],['povo','Povo'],['graf','Gráficos'],['partido','Partido']];
  return `${topbar()}${S.toast?`<div class="panel hi small" role="status">${S.toast}</div>`:''}${viewDit()}${liveHtml()}<button class="pri endyear" data-act="end" ${S.over?'disabled':''}>Pular para o fim do ano</button>
  <nav class="bottom" aria-label="Seções"><div>${tabs.map(([k,n])=>`<button class="${S.tab===k?'on':''}" data-act="tab" data-arg="${k}">${n}</button>`).join('')}</div></nav>${viewModal()}`;
};
render();
// ===== V22: monarquia como jogo próprio (intriga de casas, sucessão, guerra dos pretendentes) =====
const isMon=()=>!!(S&&S.regime==='monarquia');
const CASAS0=[
 {id:'cor',nome:'Casa Corvalho',lema:'Aço antes da palavra',ter:'Marechais da fronteira',pod:70,lea:60},
 {id:'mir',nome:'Casa Mirelle',lema:'O ouro governa as marés',ter:'Mercadores do Porto Azul',pod:62,lea:58},
 {id:'alb',nome:'Casa Albrecht',lema:'O Norte não esquece',ter:'Senhores das terras geladas',pod:56,lea:52},
 {id:'sar',nome:'Casa Sarmento',lema:'Sangue e vinho',ter:'Senhores do vale e do Alto Cálice',pod:50,lea:62}];
const mrn=(a,b)=>Math.floor(a+Math.random()*(b-a+1));
function initMon(){
  S.mon={houses:CASAS0.map(c=>({...c,pat:mkNome(),plot:10,lig:false})),
   heirs:[{n:mkNome(),age:mrn(9,20),q:mrn(30,85),legit:true},{n:mkNome(),age:mrn(5,14),q:mrn(30,85),legit:true}],named:0,
   cast:{chanc:mkNome(),moeda:mkNome(),sacer:mkNome(),guarda:mkNome(),espiao:mkNome()},spy:35,hist:[],start:S.year,saude:80,lastEv:null,ate:0};
  S.mon.heirs.sort((a,b)=>b.age-a.age);
}
const ensureMon=()=>{if(isMon()&&!S.mon)initMon()};
const mh=t=>{const M=S.mon;if(!M)return;M.hist.unshift({y:S.year,t});M.hist=M.hist.slice(0,14);addLog(t,'e')};
const hse=id=>S.mon.houses.find(h=>h.id===id);
const kingName=()=>S.prof?S.prof.nome:'O Rei';
// ---------- ações ----------
A.mon_favor=id=>{ensureMon();if(!isMon())return;const h=hse(id);if(!h||!onceY('mf'+id))return;if(S.treasury<4){RG().acts['mf'+id]=0;S.toast='Mercês custam 4 bi.';return}S.treasury-=4;h.lea=clamp(h.lea+9,0,100);h.pod=clamp(h.pod+3,0,100);S.elite=clamp(S.elite+1,0,100)};
A.mon_casa=id=>{ensureMon();if(!isMon())return;const h=hse(id);if(!h||h.lig||S.treasury<3){if(h&&h.lig)S.toast='Já existe um laço de sangue com esta casa.';return}S.treasury-=3;h.lig=true;h.lea=clamp(h.lea+20,0,100);RG().leg=clamp(RG().leg+3,0,100);mh(`Casamento do herdeiro com a ${h.nome}.`)};
A.mon_confisca=id=>{ensureMon();if(!isMon())return;const h=hse(id);if(!h||!onceY('mc'+id))return;h.pod=clamp(h.pod-12,0,100);h.lea=clamp(h.lea-22,0,100);h.plot=clamp(h.plot+12,0,100);S.treasury+=6;S.scandal+=1;mh(`Terras da ${h.nome} confiscadas.`)};
A.mon_prender=id=>{ensureMon();if(!isMon())return;const h=hse(id);if(!h||!onceY('mp'+id))return;
  if(h.plot<45){S.toast='Sem provas suficientes. Prender sem motivo irrita todas as casas.';S.mon.houses.forEach(x=>x.lea=clamp(x.lea-5,0,100));return}
  const ok=Math.random()<.45+(S.mil-50)/200+S.mon.spy/400;
  if(ok){h.plot=0;h.lea=clamp(h.lea-25,0,100);h.pod=clamp(h.pod-10,0,100);h.pat=mkNome();mh(`O patriarca da ${h.nome} foi preso por conspiração.`)}
  else{h.lea=clamp(h.lea-30,0,100);h.plot=clamp(h.plot+25,0,100);mh(`A prisão do patriarca da ${h.nome} fracassou e a casa pegou em armas.`)}};
A.mon_espia=()=>{ensureMon();if(!isMon()||!onceY('esp'))return;if(S.treasury<4){RG().acts.esp=0;S.toast='A rede de espiões custa 4 bi.';return}S.treasury-=4;S.mon.spy=clamp(S.mon.spy+12,0,100)};
A.mon_banq=()=>{ensureMon();if(!isMon()||!onceY('banq'))return;if(S.treasury<6){RG().acts.banq=0;S.toast='O banquete custa 6 bi.';return}S.treasury-=6;S.mon.houses.forEach(h=>{h.lea=clamp(h.lea+5,0,100);h.plot=clamp(h.plot-3,0,100)});S.pop=clamp(S.pop+1,0,100);
  const mx=Math.max(...S.mon.houses.map(h=>h.plot));if(Math.random()<mx/450){mh('Houve tentativa de envenenamento no banquete.');modal({kind:'evento',ev:banqEv()})}else mh('Um banquete de reconciliação reuniu todas as casas.')};
A.mon_herdeiro=i=>{ensureMon();if(!isMon())return;i=+i;if(!S.mon.heirs[i])return;S.mon.named=i;mh(`${S.mon.heirs[i].n} foi nomeado herdeiro.`);S.mon.houses.forEach(h=>{if(h.lig)h.lea=clamp(h.lea+2,0,100)})};
A.mon_carta=()=>{
  ensureMon();if(!isMon())return;const M=S.mon,avg=M.houses.reduce((a,h)=>a+h.lea,0)/M.houses.length;
  if(S.year-M.start<8||S.pop<55||avg<55||RG().leg<50){S.toast='A Carta Magna exige: 8 anos de reinado, povo >55%, lealdade média das casas >55% e legitimidade >50%.';return}
  modal({kind:'texto',ic:'livro',titulo:'Carta Magna',txt:'O rei assina a Constituição: o Parlamento passa a governar e a coroa se torna cerimonial. É a monarquia constitucional. Você agora disputa a primeira eleição.'});
  applyRegime('parlamentarismo');S.pop=clamp(S.pop+4,0,100);S.mon=null;election(true);
};
// ---------- guerra e sucessão ----------
function forcaCoroa(){const M=S.mon;return S.mil*.5+M.houses.filter(h=>h.lea>=50).reduce((a,h)=>a+h.pod*.45,0)}
function guerra(hid,apoio){
  const M=S.mon,h=hse(hid);if(!h)return;
  const reb=h.pod+M.houses.filter(x=>x.id!==hid&&x.lea<40).reduce((a,x)=>a+x.pod*.5,0)+(apoio||0);
  const cor=forcaCoroa();const p=clamp(.5+(cor-reb)/160,.1,.9);
  if(Math.random()<p){h.pod=clamp(h.pod-28,0,100);h.lea=45;h.plot=0;h.pat=mkNome();S.mil=clamp(S.mil+2,0,100);S.pop=clamp(S.pop-3,0,100);S.treasury-=8;mh(`A Coroa esmagou a rebelião da ${h.nome}.`);S.toast=`Vitória: a ${h.nome} foi quebrada.`}
  else endGame('Deposto na guerra dos pretendentes',`Os exércitos da ${h.nome} e seus aliados venceram. ${kingName()} foi deposto e a coroa passou a outra linhagem.`);
}
function monSucc(cause){
  const M=S.mon,g=RG();
  if(!M.heirs.length)return endGame('Extinção da dinastia','O rei morreu sem herdeiros. As casas disputaram o trono e a sua linhagem desapareceu da história.');
  let i=M.named<M.heirs.length?M.named:0;let h=M.heirs.splice(i,1)[0];M.named=0;
  const old=S.monarch.age;S.monarch={age:h.age,q:h.q};M.saude=85;
  if(!h.legit){g.leg=clamp(g.leg-12,0,100)}
  g.leg=clamp(g.leg+(h.q-50)*.2,0,100);
  const nm=h.n;S.prof&&(M.reiNome=nm);
  mh(`O rei morreu${cause==='veneno'?' envenenado':''} aos ${old} anos. Sobe ${nm}, ${h.age} anos.`);
  if(Math.random()<.5)M.heirs.push({n:mkNome(),age:mrn(0,8),q:mrn(30,85),legit:true});
  if(!M.heirs.length)M.heirs.push({n:mkNome(),age:mrn(0,6),q:mrn(30,85),legit:true});
  const fraco=h.q<40||!h.legit;
  const riv=M.houses.filter(x=>x.pod>55&&x.lea<(fraco?58:42)).sort((a,b)=>b.pod-a.pod)[0];
  if(h.age<16){
    g.regen=16-h.age;
    modal({kind:'evento',ev:{ic:'coroa',t:`O rei é só uma criança: quem será o regente?`,txt:`${nm} tem ${h.age} anos. Durante ${g.regen} anos alguém governa por ele, e todas as casas querem a regência.`,op:M.houses.slice(0,3).map(x=>({t:`${x.nome} (${x.ter})`,f:()=>{const H=hse(x.id);H.pod=clamp(H.pod+15,0,100);H.lea=clamp(H.lea+10,0,100);M.houses.forEach(o=>{if(o.id!==x.id){o.lea=clamp(o.lea-6,0,100);o.plot=clamp(o.plot+5,0,100)}});mh(`A ${H.nome} assume a regência.`)}})).concat([{t:'Conselho de Nobres, sem uma casa só',f:()=>{M.houses.forEach(o=>o.lea=clamp(o.lea-2,0,100));S.elite=clamp(S.elite+4,0,100)}}])}});
  }
  if(riv){
    modal({kind:'evento',ev:{ic:'punho',t:`A ${riv.nome} levanta um pretendente`,txt:`A ${riv.nome} diz que ${nm} é fraco ou ilegítimo e proclama outro candidato ao trono. É a guerra dos pretendentes.`,op:[
     {t:'Marchar contra a casa (-8 bi)',f:()=>{S.treasury-=8;guerra(riv.id,0)}},
     {t:'Comprar a neutralidade das outras casas (-10 bi)',f:()=>{S.treasury-=10;M.houses.forEach(o=>{if(o.id!==riv.id)o.lea=clamp(o.lea+8,0,100)});guerra(riv.id,-12)}},
     {t:'Negociar: ceder terras e um casamento',f:()=>{const H=hse(riv.id);H.lea=clamp(H.lea+25,0,100);H.pod=clamp(H.pod+8,0,100);H.lig=true;RG().leg=clamp(RG().leg-4,0,100);mh(`Acordo com a ${H.nome}: terras e casamento.`)}}]}});
  }else{S.toast='Sucessão tranquila: as casas juraram lealdade.'}
}
const _sc37=succession;
succession=function(){if(isMon()&&S.mon)return monSucc('natural');return _sc37()};
// ---------- eventos ----------
function banqEv(){return{ic:'papel',t:'Veneno no banquete',txt:'Um provador cai morto diante da mesa real. Alguém queria matar o rei. Há quatro casas suspeitas.',op:[
  {t:'Investigar com os espiões (-4 bi)',f:()=>{S.treasury-=4;const h=S.mon.houses.slice().sort((a,b)=>b.plot-a.plot)[0];h.plot=clamp(h.plot+15,0,100);h.lea=clamp(h.lea-8,0,100);mh(`Os espiões apontaram a ${h.nome}.`)}},
  {t:'Culpar o inimigo mais conveniente',f:()=>{const h=S.mon.houses.slice().sort((a,b)=>a.lea-b.lea)[0];h.lea=clamp(h.lea-20,0,100);h.plot=clamp(h.plot+10,0,100);S.scandal+=2}},
  {t:'Abafar o caso',f:()=>{S.mon.saude=clamp(S.mon.saude-8,0,100);S.cred=clamp((S.cred??70)-2,0,100)}}]}}
const MEV=[
 {id:'banq',cond:()=>S.mon.houses.some(h=>h.plot>35),mk:banqEv},
 {id:'bastardo',cond:()=>S.mon.heirs.length<4,mk:()=>{const h=S.mon.houses.slice().sort((a,b)=>a.lea-b.lea)[0],hid=h.id,nm=mkNome();return{ic:'coroa',t:'Um bastardo reclama o sangue real',txt:`${nm}, filho de uma antiga amante do rei, aparece com apoio da ${h.nome} e exige reconhecimento.`,op:[
  {t:'Reconhecer como herdeiro menor',f:()=>{S.mon.heirs.push({n:nm,age:mrn(15,24),q:mrn(35,85),legit:false});hse(hid).lea=clamp(hse(hid).lea+12,0,100);RG().leg=clamp(RG().leg-3,0,100)}},
  {t:'Mandá-lo para o exílio',f:()=>{hse(hid).lea=clamp(hse(hid).lea-6,0,100);S.pop=clamp(S.pop-1,0,100)}},
  {t:'Mandar prender (mais drástico)',f:()=>{hse(hid).lea=clamp(hse(hid).lea-14,0,100);hse(hid).plot=clamp(hse(hid).plot+10,0,100);S.scandal+=1}}]}}},
 {id:'norte',cond:()=>true,mk:()=>({ic:'punho',t:'Hordas atravessam a fronteira norte',txt:'Povos do norte, vindos de um inverno longo, invadem as terras da Casa Albrecht e saqueiam aldeias. Todos olham para a coroa.',op:[
  {t:'Convocar todas as casas e a guarda (-6 bi)',f:()=>{S.treasury-=6;S.mon.houses.forEach(h=>{h.lea=clamp(h.lea+5,0,100)});S.mil=clamp(S.mil+3,0,100);RG().leg=clamp(RG().leg+4,0,100)}},
  {t:'Deixar a Casa Albrecht resolver',f:()=>{const a=hse('alb');a.pod=clamp(a.pod+10,0,100);a.lea=clamp(a.lea-6,0,100);S.pop=clamp(S.pop-2,0,100)}},
  {t:'Pagar tributo às hordas (-8 bi)',f:()=>{S.treasury-=8;S.cred=clamp((S.cred??70)-3,0,100);RG().leg=clamp(RG().leg-5,0,100)}}]})},
 {id:'fome',cond:()=>S.pop<58,mk:()=>({ic:'moeda',t:'Inverno longo e fome',txt:'A colheita falhou. O povo passa fome e o grão vira moeda de poder. A Casa Mirelle controla os armazéns do porto.',op:[
  {t:'Abrir os celeiros reais (-6 bi)',f:()=>{S.treasury-=6;S.pop=clamp(S.pop+4,0,100);RG().leg=clamp(RG().leg+3,0,100)}},
  {t:'Deixar os mercadores especularem',f:()=>{const m=hse('mir');m.pod=clamp(m.pod+8,0,100);S.pop=clamp(S.pop-6,0,100);S.infl+=1}},
  {t:'Confiscar o grão dos armazéns',f:()=>{const m=hse('mir');m.lea=clamp(m.lea-16,0,100);S.pop=clamp(S.pop+2,0,100);m.plot=clamp(m.plot+12,0,100)}}]})},
 {id:'peste',cond:()=>true,mk:()=>({ic:'sol',t:'Peste nas cidades',txt:'Uma febre mata nos portos. O Grão-Sacerdote diz que é castigo divino pelos pecados da corte.',op:[
  {t:'Quarentena e hospitais (-5 bi)',f:()=>{S.treasury-=5;S.pop=clamp(S.pop+1,0,100)}},
  {t:'Procissões e penitência',f:()=>{const s=hse('sar');s.pod=clamp(s.pod+6,0,100);s.lea=clamp(s.lea+5,0,100);S.pop=clamp(S.pop-2,0,100)}},
  {t:'Fechar os portos (-4 bi)',f:()=>{S.treasury-=4;const m=hse('mir');m.lea=clamp(m.lea-10,0,100);S.pop=clamp(S.pop+2,0,100)}}]})},
 {id:'duelo',cond:()=>true,mk:()=>{const a=hse('cor'),b=hse('mir');return{ic:'punho',t:'Corvalho contra Mirelle',txt:'Uma briga por pedágios de uma ponte virou duelo de cavaleiros. Cada casa exige que o rei decida a favor dela.',op:[
  {t:'Dar razão à Casa Corvalho',f:()=>{hse('cor').lea=clamp(hse('cor').lea+10,0,100);hse('mir').lea=clamp(hse('mir').lea-12,0,100)}},
  {t:'Dar razão à Casa Mirelle',f:()=>{hse('mir').lea=clamp(hse('mir').lea+10,0,100);hse('cor').lea=clamp(hse('cor').lea-12,0,100)}},
  {t:'Cobrar o pedágio para a Coroa',f:()=>{S.treasury+=5;hse('mir').lea=clamp(hse('mir').lea-4,0,100);hse('cor').lea=clamp(hse('cor').lea-4,0,100)}}]}}},
 {id:'espiao',cond:()=>true,mk:()=>({ic:'papel',t:'O mestre dos espiões vende um segredo',txt:`${S.mon.cast.espiao} traz uma carta comprometedora sobre uma casa poderosa. Ele também pode estar jogando dos dois lados.`,op:[
  {t:'Usar a carta para chantagear',f:()=>{const h=S.mon.houses.slice().sort((a,b)=>b.pod-a.pod)[0];h.lea=clamp(h.lea+8,0,100);h.plot=clamp(h.plot+8,0,100);S.scandal+=1}},
  {t:'Ampliar a rede de espiões (-4 bi)',f:()=>{S.treasury-=4;S.mon.spy=clamp(S.mon.spy+15,0,100)}},
  {t:'Demitir o mestre dos espiões',f:()=>{S.mon.cast.espiao=mkNome();S.mon.spy=clamp(S.mon.spy-12,0,100)}}]})},
 {id:'principe',cond:()=>S.mon.heirs.some(h=>h.age>=16),mk:()=>{const h=S.mon.heirs.find(h=>h.age>=16);return{ic:'estrela',t:`${h.n} quer casar por amor`,txt:'O herdeiro quer casar com uma plebeia, contra os planos de alianças da corte. O povo adora a história, mas as casas não.',op:[
  {t:'Permitir',f:()=>{S.pop=clamp(S.pop+4,0,100);S.mon.houses.forEach(o=>o.lea=clamp(o.lea-4,0,100))}},
  {t:'Proibir e casar com uma casa',f:()=>{const x=S.mon.houses.find(h=>!h.lig)||S.mon.houses[0];x.lig=true;x.lea=clamp(x.lea+15,0,100);S.pop=clamp(S.pop-3,0,100)}}]}}},
 {id:'torneio',cond:()=>true,mk:()=>({ic:'estrela',t:'Torneio real',txt:'A corte quer um grande torneio de cavaleiros. É caro, mas as casas disputam honra e o povo gosta de pão e circo.',op:[
  {t:'Financiar (-5 bi)',f:()=>{S.treasury-=5;S.pop=clamp(S.pop+3,0,100);S.mon.houses.forEach(h=>h.lea=clamp(h.lea+2,0,100));RG().leg=clamp(RG().leg+2,0,100)}},
  {t:'Cancelar',f:()=>{S.mon.houses.forEach(h=>h.lea=clamp(h.lea-2,0,100))}}]})},
 {id:'camp',cond:()=>S.pop<42,mk:()=>({ic:'punho',t:'Revolta camponesa',txt:'Camponeses queimam celeiros de um senhor e pedem o fim das corveias. Alguns exigem que o rei governe com um conselho eleito.',op:[
  {t:'Enviar a guarda real',f:()=>{S.mil=clamp(S.mil-1,0,100);S.pop=clamp(S.pop-3,0,100);RG().leg=clamp(RG().leg-3,0,100)}},
  {t:'Reduzir as corveias (nobreza reclama)',f:()=>{S.pop=clamp(S.pop+5,0,100);S.mon.houses.forEach(h=>h.lea=clamp(h.lea-5,0,100))}},
  {t:'Prometer um conselho consultivo',f:()=>{S.pop=clamp(S.pop+3,0,100);S.elite=clamp(S.elite-3,0,100);RG().leg=clamp(RG().leg+2,0,100)}}]})},
 {id:'clero',cond:()=>true,mk:()=>({ic:'livro',t:'O Grão-Sacerdote exige o dízimo',txt:`${S.mon.cast.sacer} quer o dízimo dobrado e um tribunal de heresia. Em troca, abençoa a dinastia.`,op:[
  {t:'Aceitar',f:()=>{const s=hse('sar');s.pod=clamp(s.pod+8,0,100);s.lea=clamp(s.lea+10,0,100);S.pop=clamp(S.pop-2,0,100);RG().leg=clamp(RG().leg+4,0,100)}},
  {t:'Recusar',f:()=>{hse('sar').lea=clamp(hse('sar').lea-12,0,100);RG().leg=clamp(RG().leg-3,0,100)}}]})}
];
function mEvent(){
  const M=S.mon;if(!M||Math.random()>.85)return;
  const ok=MEV.filter(e=>{if(e.id===M.lastEv)return false;try{return !!e.cond()}catch(x){return false}});if(!ok.length)return;
  const e=ok[Math.floor(Math.random()*ok.length)];M.lastEv=e.id;modal({kind:'evento',ev:e.mk()});
}
// ---------- virada de ano ----------
function monYear(){
  const M=S.mon,g=RG();
  M.heirs.forEach(h=>{h.age++});
  M.saude=clamp(M.saude-(S.monarch.age>55?2.2:.5)+rnd(-3,3),0,100);
  M.houses.forEach(h=>{
    h.lea=clamp(h.lea+(S.elite-50)*.05-4-(h.pod>65?1.5:0)+(h.lig?1.5:0)+rnd(-3,3),0,100);
    h.pod=clamp(h.pod+rnd(-2,3)+(h.lea<40?1:0),0,100);
    h.plot=clamp(h.plot+(h.lea<40?9:-4)+(h.pod>70?2:0)-M.spy*.02,0,100);
  });
  M.spy=clamp(M.spy-3,0,100);
  if(M.heirs.length&&Math.random()<.02){const h=M.heirs.splice(Math.floor(Math.random()*M.heirs.length),1)[0];M.named=0;mh(`${h.n}, herdeiro da coroa, morreu de febre.`)}
  if(S.monarch.age<56&&M.heirs.length<4&&Math.random()<.15){const c=mkNome();M.heirs.push({n:c,age:0,q:mrn(30,85),legit:true});mh(`Nasceu ${c}, novo herdeiro da dinastia.`)}
  const plotter=M.houses.filter(h=>h.plot>=95)[0];
  if(plotter)return modal({kind:'evento',ev:{ic:'punho',t:`A ${plotter.nome} se rebela`,txt:`Depois de anos de conspiração, a ${plotter.nome} ergueu o estandarte e convocou os vassalos.`,op:[
    {t:'Marchar contra a casa (-8 bi)',f:()=>{S.treasury-=8;guerra(plotter.id,0)}},
    {t:'Pedir ajuda às casas leais (-5 bi)',f:()=>{S.treasury-=5;guerra(plotter.id,-10)}},
    {t:'Ceder: título e terras',f:()=>{plotter.lea=60;plotter.plot=20;plotter.pod=clamp(plotter.pod+10,0,100);RG().leg=clamp(RG().leg-6,0,100)}}]}});
  if(M.houses.filter(h=>h.lea<25).length>=3)return endGame('Deposto pelas casas','Três das quatro grandes casas romperam o juramento e o conselho de nobres declarou o trono vago.');
  if(M.saude<12||(S.monarch.age>=50&&Math.random()<(100-M.saude)/1200))return monSucc('natural');
}
const _ey37=endYear;
endYear=function(){
  const on=isMon()&&!S.over;if(on)ensureMon();
  if(on&&S.mon&&monYear()&&S.over)return;
  if(S.over)return;
  const r=_ey37.apply(this,arguments);
  if(isMon()&&!S.over&&S.mon&&!S.modals.some(m=>m.kind==='apuracao'||m.kind==='fim'))mEvent();
  return r;
};
// ---------- início ----------
const _ng37=newGame;
newGame=function(regime,pt){
  const r=_ng37.apply(this,arguments);
  if(regime==='monarquia'){
    initMon();
    modal({kind:'texto',ic:'coroa',titulo:'O reino e as quatro casas',txt:'Você é o rei. Quatro casas sustentam o trono: Corvalho (as armas), Mirelle (o ouro), Albrecht (o norte) e Sarmento (a fé). Cada uma quer terras, títulos e herdeiros no trono. Mantenha a lealdade delas, descubra as conspirações a tempo, cuide da sucessão e decida se o reino fica absoluto ou vira constitucional.'});
  }
  return r;
};
// ---------- painel ----------
const mpb=(v,c)=>`<div style="height:6px;background:rgba(128,128,128,.25);border-radius:4px;overflow:hidden"><div style="width:${clamp(v,0,100)}%;height:100%;background:${c||'var(--gold)'}"></div></div>`;
const mcol=(v,inv)=>{const x=inv?100-v:v;return x>60?'#4a4':x>38?'#ca3':'#c44'};
function viewMon(){
  ensureMon();const M=S.mon,g=RG(),c=M.cast,avg=M.houses.reduce((a,h)=>a+h.lea,0)/M.houses.length;
  const spyOk=M.spy>=45;
  const hs_=M.houses.map(h=>`<div class="panel"><div class="row" style="justify-content:space-between"><b>${h.nome}</b><span class="small mute">${h.ter}</span></div>
   <p class="small mute" style="margin:2px 0">"${h.lema}" · patriarca ${h.pat}${h.lig?' · laço de sangue':''}</p>
   <div class="small">Poder ${f0(h.pod)}%</div>${mpb(h.pod,'#79a')}
   <div class="small">Lealdade ${f0(h.lea)}%</div>${mpb(h.lea,mcol(h.lea))}
   <div class="small">Conspiração ${spyOk?f0(h.plot)+'%':(h.plot>60?'rumores sombrios':h.plot>30?'há murmúrios':'sem sinais')}</div>${spyOk?mpb(h.plot,mcol(h.plot,1)):''}
   <div class="row"><button data-act="mon_favor" data-arg="${h.id}">Mercê (4 bi)</button><button data-act="mon_casa" data-arg="${h.id}" ${h.lig?'disabled':''}>Casar (3 bi)</button><button class="bad" data-act="mon_confisca" data-arg="${h.id}">Confiscar terras</button><button class="bad" data-act="mon_prender" data-arg="${h.id}">Prender patriarca</button></div></div>`).join('');
  const hrs=M.heirs.map((h,i)=>`<div class="small" style="margin:4px 0"><b>${h.n}</b> · ${h.age} anos · qualidade ${h.q}${h.legit?'':' · bastardo'}${i===M.named?' · <b>herdeiro nomeado</b>':''} <button data-act="mon_herdeiro" data-arg="${i}" ${i===M.named?'disabled':''}>Nomear</button></div>`).join('');
  return `<div class="panel hi"><b>A Coroa</b><p class="small" style="margin:4px 0">${kingName()}, ${S.monarch.age} anos, qualidade ${S.monarch.q}. ${g.regen>0?`<b class="dn">Regência por mais ${g.regen} anos.</b>`:''}</p>
   <div class="small">Saúde do rei ${f0(M.saude)}%</div>${mpb(M.saude,mcol(M.saude))}
   <div class="small">Legitimidade da dinastia ${f0(g.leg)}%</div>${mpb(g.leg,mcol(g.leg))}
   <div class="small">Rede de espiões ${f0(M.spy)}%${spyOk?'':' · veja só rumores; precisa de 45%'}</div>${mpb(M.spy)}
   <div class="row"><button data-act="mon_espia">Ampliar espiões (4 bi)</button><button data-act="mon_banq">Banquete de reconciliação (6 bi)</button><button data-act="titulo">Vender título (+10 bi)</button><button data-act="conselho">Conselho de Nobres</button></div></div>
  <div class="panel"><b>Linha de sucessão</b>${hrs||'<p class="small mute">Sem herdeiros: a dinastia está em risco!</p>'}</div>
  ${hs_}
  <div class="panel"><b>Corte</b><p class="small" style="margin:4px 0">Chanceler: <b>${c.chanc}</b><br>Mestre da moeda: <b>${c.moeda}</b><br>Grão-Sacerdote: <b>${c.sacer}</b><br>Capitão da guarda: <b>${c.guarda}</b><br>Mestre dos espiões: <b>${c.espiao}</b></p></div>
  <div class="panel"><b>Rumo constitucional</b><p class="small" style="margin:4px 0">Se o povo, a nobreza e a dinastia estiverem fortes, o rei pode assinar uma Carta Magna e virar monarca constitucional. Requisitos: 8 anos de reinado, povo >55%, lealdade média >55% (hoje ${f0(avg)}%), legitimidade >50%.</p><button class="pri" data-act="mon_carta">Assinar a Carta Magna</button></div>
  <div class="panel"><b>Crônica do reino</b>${M.hist.length?M.hist.map(h=>`<div class="small" style="margin:3px 0">${h.y} · ${h.t}</div>`).join(''):'<p class="small mute">Nada ainda.</p>'}</div>`;
}
const _vm37=viewMain;
viewMain=function(){
  if(!S||!isMon()||S.opp){if(S&&S.tab==='mon'&&!isMon())S.tab='mapa';return _vm37()}
  if(S.tab!=='mon'){const o=_vm37();return o.replace(/<nav class="bottom"[^>]*><div>/,'$&<button data-act="tab" data-arg="mon">Coroa</button>')}
  const tabs=[['mon','Coroa'],['mapa','Mapa'],['eco','Economia'],['orc','Gabinete'],['cong','Conselho'],['mundo','Mundo'],['poder','Poder'],['povo','Povo'],['graf','Gráficos'],['partido','Partido']];
  return `${topbar()}${S.toast?`<div class="panel hi small" role="status">${S.toast}</div>`:''}${viewMon()}${liveHtml()}<button class="pri endyear" data-act="end" ${S.over?'disabled':''}>Pular para o fim do ano</button>
  <nav class="bottom" aria-label="Seções"><div>${tabs.map(([k,n])=>`<button class="${S.tab===k?'on':''}" data-act="tab" data-arg="${k}">${n}</button>`).join('')}</div></nav>${viewModal()}`;
};
render();
// ===== V23: aristocracia como jogo próprio (Senado das Casas, plebe, banco, mercenários, República) =====
const isAri=()=>!!(S&&S.regime==='aristocracia');
const NOMEC=['Montealto','Valdoro','Fontelles','Aurelli','Brandão-Rei','Castelmar','Dorneles','Vilarinho'];
const DIREITOS=['Tribunos da plebe com direito de veto','Fim das corveias e dos pedágios','Assembleia popular consultiva','Voto censitário ampliado','Sufrágio amplo e República'];
const crn=(a,b)=>Math.floor(a+Math.random()*(b-a+1));
function initAri(){
  const ca={};let k=0;
  S.parties.forEach(p=>{ca[p.id]={nome:'Casa '+(p.player?(S.prof?S.prof.nome.split(' ').slice(-1)[0]:'Real'):NOMEC[k++%NOMEC.length]),pat:p.player?(S.prof?S.prof.nome:'Você'):mkNome(),rico:crn(40,80),odio:null,lig:false,pacto:0}});
  const ot=S.parties.slice(1);ot.forEach((p,i)=>{ca[p.id].odio=ot[(i+1+crn(0,1))%ot.length].id;if(ca[p.id].odio===p.id)ca[p.id].odio=ot[(i+1)%ot.length].id});
  S.ar={ca,plebe:{raiva:32,trib:mkNome(),dir:0,ult:-9},clero:{apoio:58,sacer:mkNome()},merc:{poder:50,banq:mkNome(),div:0},cond:{nome:'Capitão '+mkNome(),forca:0,pago:true},dez:{chefe:mkNome(),med:45},hist:[],start:S.year,lastEv:null,consul:S.year+5};
}
const ensureAri=()=>{if(isAri()&&!S.ar)initAri()};
const ah=t=>{const R_=S.ar;if(!R_)return;R_.hist.unshift({y:S.year,t});R_.hist=R_.hist.slice(0,14);addLog(t,'e')};
const cs=pid=>S.ar.ca[pid],pn=pid=>cs(pid).nome;
const outros=()=>S.parties.filter(p=>!p.player);
// ---------- ações ----------
A.ar_merce=pid=>{ensureAri();if(!isAri())return;const p=partyById(pid);if(!p||!onceY('am'+pid))return;if(S.treasury<4){RG().acts['am'+pid]=0;S.toast='Mercês custam 4 bi.';return}S.treasury-=4;p.rel=clamp(p.rel+12,0,100);cs(pid).rico=clamp(cs(pid).rico+4,0,100)};
A.ar_pacto=pid=>{ensureAri();if(!isAri())return;const p=partyById(pid),c=p&&cs(pid);if(!c||c.lig||S.treasury<3)return;S.treasury-=3;c.lig=true;c.pacto=S.year+6;p.rel=clamp(p.rel+22,0,100);ah(`Pacto matrimonial com a ${c.nome}.`)};
A.ar_proc=pid=>{ensureAri();if(!isAri())return;const p=partyById(pid),c=p&&cs(pid);if(!c||!onceY('ap'+pid))return;
  const ok=Math.random()<.4+S.ar.dez.med/200;
  if(ok&&p.rel<50){p.seats=Math.max(2,p.seats-5);S.parties[0].seats+=5;c.rico=clamp(c.rico-15,0,100);p.rel=clamp(p.rel-15,0,100);ah(`O Conselho dos Dez condenou o patriarca da ${c.nome} e sequestrou seus bens.`);S.scandal+=1}
  else{S.parties.forEach(q=>{if(!q.player)q.rel=clamp(q.rel-6,0,100)});S.scandal+=2;ah(`O processo contra a ${c.nome} fracassou e o Senado se alarmou com o poder do Conselho.`)}};
A.ar_dez=()=>{ensureAri();if(!isAri()||!onceY('adz'))return;if(S.treasury<4){RG().acts.adz=0;S.toast='Custa 4 bi.';return}S.treasury-=4;S.ar.dez.med=clamp(S.ar.dez.med+12,0,100)};
A.ar_banco=()=>{ensureAri();if(!isAri()||!onceY('abn'))return;S.treasury+=12;S.ar.merc.div=clamp(S.ar.merc.div+12,0,100);S.ar.merc.poder=clamp(S.ar.merc.poder+4,0,100);ah('Empréstimo tomado dos banqueiros (+12 bi).')};
A.ar_pagar=()=>{ensureAri();if(!isAri()||S.treasury<8||S.ar.merc.div<=0)return;S.treasury-=8;S.ar.merc.div=clamp(S.ar.merc.div-12,0,100)};
A.ar_cond=()=>{ensureAri();if(!isAri()||!onceY('acd'))return;if(S.treasury<6){RG().acts.acd=0;S.toast='Mercenários custam 6 bi.';return}S.treasury-=6;S.ar.cond.forca=clamp(S.ar.cond.forca+18,0,100);S.mil=clamp(S.mil+2,0,100);S.ar.plebe.raiva=clamp(S.ar.plebe.raiva+2,0,100)};
A.ar_clero=()=>{ensureAri();if(!isAri()||!onceY('acl'))return;if(S.treasury<3){RG().acts.acl=0;S.toast='Custa 3 bi.';return}S.treasury-=3;S.ar.clero.apoio=clamp(S.ar.clero.apoio+10,0,100);S.pop=clamp(S.pop+.5,0,100)};
A.ar_direito=()=>{
  ensureAri();if(!isAri())return;const P=S.ar.plebe;
  if(P.dir>=5)return;if(S.year-P.ult<2&&P.dir>0){S.toast='Os direitos vêm um de cada vez: espere 2 anos entre as concessões.';return}
  if(!onceY('adr'))return;
  P.ult=S.year;P.dir++;P.raiva=clamp(P.raiva-14,0,100);S.pop=clamp(S.pop+4,0,100);S.ar.merc.poder=clamp(S.ar.merc.poder+4,0,100);
  S.parties.forEach(p=>{if(!p.player)p.rel=clamp(p.rel-7,0,100)});S.elite=clamp(S.elite-3,0,100);
  ah(`Direito concedido: ${DIREITOS[P.dir-1]}.`);
  if(P.dir>=5){modal({kind:'texto',ic:'livro',titulo:'A República',txt:'O Senado das Casas é dissolvido e o povo vota. A aristocracia dá lugar a uma república. Você disputa a primeira eleição como cidadão e cabeça de uma antiga casa.'});applyRegime('presidencialismo');S.pop=clamp(S.pop+5,0,100);S.ar=null;election(true)}
};
A.ar_signore=()=>{
  ensureAri();if(!isAri())return;const me=S.parties[0];
  if(me.seats<40||S.ar.cond.forca<45){S.toast='Para virar Signore você precisa de ao menos 40 cadeiras e mercenários com força 45%.';return}
  modal({kind:'texto',ic:'coroa',titulo:'Você se coroa Signore',txt:'Com os mercenários nas ruas, o Senado vota um título vitalício e hereditário. O governo das casas acabou: nasce uma monarquia, com as casas derrotadas à espreita.'});
  applyRegime('monarquia');initMon();S.mon.houses.forEach(h=>{h.lea=40;h.plot=30});S.ar=null;
};
// ---------- eleição do Cônsul ----------
function apoioConsul(){const me=S.parties[0];return me.seats+S.parties.filter(p=>!p.player&&(p.rel>=55||cs(p.id).lig)).reduce((a,p)=>a+p.seats,0)+(S.ar.cond.forca>50?4:0)}
function consul(){
  const R_=S.ar,ap=apoioConsul();
  modal({kind:'evento',ev:{ic:'coroa',t:'Eleição do Cônsul',txt:`O Senado vota se o seu mandato de Cônsul continua. Você conta hoje com ${ap} de 100 votos prováveis e precisa de 51.`,op:[
   {t:'Comprar votos (-8 bi)',f:()=>{S.treasury-=8;S.scandal+=2;resCons(ap+10)}},
   {t:'Prometer cargos e monopólios',f:()=>{S.parties.forEach(p=>{if(!p.player&&p.rel>40)p.rel=clamp(p.rel+5,0,100)});S.elite=clamp(S.elite-2,0,100);resCons(ap+6)}},
   {t:'Confiar nas alianças',f:()=>{resCons(ap)}}]}});
}
function resCons(v){
  const R_=S.ar;R_.consul=S.year+5;
  if(Math.random()<clamp(.5+(v-51)/30,.05,.95)){ah('Você foi reeleito Cônsul pelo Senado.');S.pop=clamp(S.pop+1,0,100)}
  else endGame('Destituído pelo Senado','As casas votaram contra o seu consulado e escolheram outro. Você volta a ser apenas um patriarca entre os demais.');
}
// ---------- eventos ----------
const AEV=[
 {id:'vend',cond:()=>true,mk:()=>{const o=outros(),a=o[crn(0,o.length-1)],b=partyById(cs(a.id).odio)||o[0],ai=a.id,bi=b.id;return{ic:'punho',t:`Vendeta: ${pn(ai)} contra ${pn(bi)}`,txt:`Um filho da ${pn(ai)} foi morto num duelo. A casa jura vingança e o Senado exige que o Cônsul arbitre.`,op:[
  {t:`Apoiar a ${pn(ai)}`,f:()=>{partyById(ai).rel=clamp(partyById(ai).rel+10,0,100);partyById(bi).rel=clamp(partyById(bi).rel-14,0,100)}},
  {t:`Apoiar a ${pn(bi)}`,f:()=>{partyById(bi).rel=clamp(partyById(bi).rel+10,0,100);partyById(ai).rel=clamp(partyById(ai).rel-14,0,100)}},
  {t:'Impor paz com multa (+4 bi)',f:()=>{S.treasury+=4;partyById(ai).rel=clamp(partyById(ai).rel-4,0,100);partyById(bi).rel=clamp(partyById(bi).rel-4,0,100)}}]}}},
 {id:'banq',cond:()=>S.ar.merc.div>25,mk:()=>({ic:'moeda',t:'Os banqueiros cobram',txt:`${S.ar.merc.banq}, o maior banqueiro do reino, lembra a dívida da cidade e exige garantias.`,op:[
  {t:'Pagar uma parte (-8 bi)',f:()=>{S.treasury-=8;S.ar.merc.div=clamp(S.ar.merc.div-15,0,100)}},
  {t:'Dar o monopólio do sal',f:()=>{S.ar.merc.div=clamp(S.ar.merc.div-25,0,100);S.ar.merc.poder=clamp(S.ar.merc.poder+8,0,100);S.pop=clamp(S.pop-3,0,100);S.infl+=.5}},
  {t:'Dar o calote',f:()=>{S.ar.merc.div=0;S.cred=clamp((S.cred??70)-12,0,100);S.ar.merc.poder=clamp(S.ar.merc.poder+10,0,100)}}]})},
 {id:'trib',cond:()=>S.ar.plebe.raiva>30,mk:()=>({ic:'papel',t:'O tribuno denuncia os privilégios',txt:`${S.ar.plebe.trib}, voz da plebe, lê na praça a lista de monopólios e isenções das casas. A praça lota.`,op:[
  {t:'Prender o tribuno',f:()=>{S.ar.plebe.raiva=clamp(S.ar.plebe.raiva+10,0,100);S.ar.plebe.trib=mkNome();S.pop=clamp(S.pop-3,0,100);S.scandal+=2}},
  {t:'Comprar o tribuno (-4 bi)',f:()=>{S.treasury-=4;S.ar.plebe.raiva=clamp(S.ar.plebe.raiva-5,0,100);S.scandal+=2}},
  {t:'Ouvir e prometer revisão',f:()=>{S.ar.plebe.raiva=clamp(S.ar.plebe.raiva-8,0,100);S.parties.forEach(p=>{if(!p.player)p.rel=clamp(p.rel-3,0,100)})}}]})},
 {id:'clero',cond:()=>true,mk:()=>({ic:'livro',t:'O Alto Clero ameaça excomungar',txt:`${S.ar.clero.sacer} acusa uma casa de heresia e quer o confisco dos bens dela para a Igreja.`,op:[
  {t:'Apoiar o clero',f:()=>{S.ar.clero.apoio=clamp(S.ar.clero.apoio+10,0,100);const o=outros()[crn(0,outros().length-1)];o.rel=clamp(o.rel-14,0,100)}},
  {t:'Proteger a casa',f:()=>{S.ar.clero.apoio=clamp(S.ar.clero.apoio-12,0,100);S.pop=clamp(S.pop-1.5,0,100)}}]})},
 {id:'cond',cond:()=>S.ar.cond.forca>0,mk:()=>({ic:'punho',t:'Os mercenários exigem pagamento',txt:`${S.ar.cond.nome} diz que os soldos estão atrasados e ameaça saquear o interior.`,op:[
  {t:'Pagar o soldo (-6 bi)',f:()=>{S.treasury-=6;S.ar.cond.forca=clamp(S.ar.cond.forca+8,0,100)}},
  {t:'Dispensar a companhia',f:()=>{S.ar.cond.forca=0;S.mil=clamp(S.mil-3,0,100);S.pop=clamp(S.pop-2,0,100)}},
  {t:'Prometer terras de uma casa rival',f:()=>{const o=outros()[crn(0,outros().length-1)];o.rel=clamp(o.rel-16,0,100);o.seats=Math.max(2,o.seats-3);S.parties[0].seats+=3}}]})},
 {id:'guerra',cond:()=>true,mk:()=>({ic:'punho',t:'A cidade-rival bloqueia o porto',txt:'Uma república vizinha fecha o estreito e ameaça as rotas do comércio. Os mercadores pedem esquadras.',op:[
  {t:'Armar uma esquadra (-8 bi)',f:()=>{S.treasury-=8;S.mil=clamp(S.mil+3,0,100);S.ar.merc.poder=clamp(S.ar.merc.poder+3,0,100)}},
  {t:'Negociar um tratado',f:()=>{S.cred=clamp((S.cred??70)+2,0,100);S.exp=(S.exp||0)}},
  {t:'Ceder o estreito',f:()=>{S.ar.merc.poder=clamp(S.ar.merc.poder-10,0,100);S.pop=clamp(S.pop-3,0,100)}}]})},
 {id:'dez',cond:()=>S.ar.dez.med>40,mk:()=>({ic:'papel',t:'O Conselho dos Dez vaza segredos',txt:`${S.ar.dez.chefe}, chefe do Conselho dos Dez, descobriu que a casa de um senador financia a plebe. Ele quer ordens.`,op:[
  {t:'Mandar abafar',f:()=>{S.ar.dez.med=clamp(S.ar.dez.med+6,0,100)}},
  {t:'Usar para chantagear',f:()=>{const o=outros()[crn(0,outros().length-1)];o.rel=clamp(o.rel+12,0,100);S.scandal+=1;S.ar.plebe.raiva=clamp(S.ar.plebe.raiva-3,0,100)}},
  {t:'Expor publicamente',f:()=>{const o=outros()[crn(0,outros().length-1)];o.rel=clamp(o.rel-14,0,100);S.pop=clamp(S.pop+2,0,100)}}]})},
 {id:'fome',cond:()=>S.pop<56,mk:()=>({ic:'moeda',t:'Fome e preço do pão',txt:'A casa que controla os moinhos dobrou o preço do pão. A plebe cerca os armazéns.',op:[
  {t:'Tabelar o pão (-5 bi)',f:()=>{S.treasury-=5;S.ar.plebe.raiva=clamp(S.ar.plebe.raiva-8,0,100);S.pop=clamp(S.pop+2,0,100)}},
  {t:'Deixar o mercado agir',f:()=>{S.ar.plebe.raiva=clamp(S.ar.plebe.raiva+12,0,100);S.pop=clamp(S.pop-4,0,100)}},
  {t:'Confiscar os moinhos da casa',f:()=>{const o=outros()[crn(0,outros().length-1)];o.rel=clamp(o.rel-16,0,100);S.ar.plebe.raiva=clamp(S.ar.plebe.raiva-6,0,100)}}]})},
 {id:'festa',cond:()=>true,mk:()=>({ic:'estrela',t:'Carnaval do Senado',txt:'Tradição da cidade: uma semana de festas em que todas as casas competem em luxo. É a chance de selar alianças, ou de ostentar demais.',op:[
  {t:'Dar uma festa memorável (-4 bi)',f:()=>{S.treasury-=4;S.parties.forEach(p=>{if(!p.player)p.rel=clamp(p.rel+4,0,100)});S.ar.plebe.raiva=clamp(S.ar.plebe.raiva+3,0,100)}},
  {t:'Festa popular na praça (-3 bi)',f:()=>{S.treasury-=3;S.pop=clamp(S.pop+3,0,100);S.ar.plebe.raiva=clamp(S.ar.plebe.raiva-4,0,100)}},
  {t:'Não gastar',f:()=>{S.parties.forEach(p=>{if(!p.player)p.rel=clamp(p.rel-2,0,100)})}}]})}
];
function aEvent(){
  const R_=S.ar;if(!R_||Math.random()>.85)return;
  const ok=AEV.filter(e=>{if(e.id===R_.lastEv)return false;try{return !!e.cond()}catch(x){return false}});if(!ok.length)return;
  const e=ok[Math.floor(Math.random()*ok.length)];R_.lastEv=e.id;modal({kind:'evento',ev:e.mk()});
}
// ---------- virada de ano ----------
function ariYear(){
  const R_=S.ar,P=R_.plebe,mono=S.parties.reduce((a,p)=>a+(p.mono||0),0);
  S.parties.forEach(p=>{const c=cs(p.id);c.rico=clamp(c.rico+(S.growth-1.5)*.8+(p.mono||0)*2+crn(-3,3),0,100);
    if(!p.player){const rival=partyById(c.odio);p.rel=clamp(p.rel-2.5-(rival&&rival.rel>70?0:0)+(c.lig?2:0)+(S.elite-50)*.03+crn(-3,3),0,100);
     if(c.lig&&c.pacto&&S.year>c.pacto){c.lig=false;ah(`O pacto com a ${c.nome} expirou.`)}}});
  P.raiva=clamp(P.raiva+3+(50-S.pop)/9+mono*1.6+(S.unemp>9?2:0)-P.dir*1.2+crn(-2,3),0,100);
  R_.clero.apoio=clamp(R_.clero.apoio-2+crn(-2,2),0,100);
  R_.merc.div=clamp(R_.merc.div+R_.merc.div*.05,0,100);R_.merc.poder=clamp(R_.merc.poder+crn(-2,2)+R_.merc.div*.03,0,100);
  R_.dez.med=clamp(R_.dez.med-2,0,100);
  if(R_.cond.forca>0){S.treasury-=2;R_.cond.forca=clamp(R_.cond.forca-5,0,100)}
  if(R_.merc.div>85){S.cred=clamp((S.cred??70)-4,0,100);S.treasury-=3;ah('Os banqueiros restringiram o crédito da cidade.')}
  if(P.raiva>=100)return endGame('Revolução popular',`${P.trib} liderou a plebe armada. O Senado das Casas foi tomado e as grandes famílias fugiram ou foram presas.`);
  if(P.raiva>85&&Math.random()<.5)modal({kind:'evento',ev:{ic:'punho',t:'A plebe sobe aos telhados',txt:`Greves, barricadas e panfletos de ${P.trib} tomam a cidade. Se nada for feito, a revolta vira revolução.`,op:[
   {t:'Mercenários nas ruas (-6 bi)',f:()=>{S.treasury-=6;S.ar.plebe.raiva=clamp(S.ar.plebe.raiva-20,0,100);S.pop=clamp(S.pop-4,0,100);S.scandal+=3}},
   {t:'Conceder um direito agora',f:()=>{P.ult=-9;S.ar.plebe.raiva=clamp(S.ar.plebe.raiva-10,0,100);A.ar_direito()}},
   {t:'Esperar passar',f:()=>{S.ar.plebe.raiva=clamp(S.ar.plebe.raiva+6,0,100)}}]}});
  const big=S.parties.filter(p=>!p.player&&p.rel<22&&p.seats>=22)[0];
  if(big&&Math.random()<.5)return endGame('Golpe da '+cs(big.id).nome,`A ${cs(big.id).nome}, com ${big.seats} cadeiras, tomou o Senado à força. Você foi deposto e exilado.`);
  if(S.year>=R_.consul)consul();
}
const _ey38=endYear;
endYear=function(){
  const on=isAri()&&!S.over;if(on)ensureAri();
  if(on&&S.ar)ariYear();
  if(S.over)return;
  const r=_ey38.apply(this,arguments);
  if(isAri()&&!S.over&&S.ar&&!S.modals.some(m=>m.kind==='apuracao'||m.kind==='fim'))aEvent();
  return r;
};
const _ng38=newGame;
newGame=function(regime,pt){
  const r=_ng38.apply(this,arguments);
  if(regime==='aristocracia'){initAri();
    modal({kind:'texto',ic:'coroa',titulo:'O Senado das Casas',txt:'Você é o Cônsul, eleito pelo Senado das grandes famílias. Aqui não há eleição popular: o poder vem de pactos, cargos, monopólios e dinheiro. Mas a plebe observa e os banqueiros emprestam. A cada 5 anos o Senado vota se o seu consulado continua. No fim, você pode virar Signore (monarquia) ou dar direitos à plebe até nascer uma república.'});
  }
  return r;
};
// ---------- painel ----------
const apb=(v,c)=>`<div style="height:6px;background:rgba(128,128,128,.25);border-radius:4px;overflow:hidden"><div style="width:${clamp(v,0,100)}%;height:100%;background:${c||'var(--gold)'}"></div></div>`;
const acol=(v,inv)=>{const x=inv?100-v:v;return x>60?'#4a4':x>38?'#ca3':'#c44'};
function viewAri(){
  ensureAri();const R_=S.ar,P=R_.plebe,ap=apoioConsul();
  const cas=S.parties.filter(p=>!p.player).sort((a,b)=>b.seats-a.seats).map(p=>{const c=cs(p.id),od=partyById(c.odio);return `<div class="panel"><div class="row" style="justify-content:space-between"><b>${c.nome}</b><span class="mono">${p.seats} cadeiras</span></div>
   <p class="small mute" style="margin:2px 0">Patriarca ${c.pat} · riqueza ${f0(c.rico)}% · inimiga: ${od?pn(od.id):'—'}${c.lig?' · pacto de sangue':''}${(p.mono||0)?` · ${p.mono} monopólio(s)`:''}</p>
   <div class="small">Lealdade ${f0(p.rel)}%</div>${apb(p.rel,acol(p.rel))}
   <div class="row"><button data-act="ar_merce" data-arg="${p.id}">Mercê (4 bi)</button><button data-act="ar_pacto" data-arg="${p.id}" ${c.lig?'disabled':''}>Pacto matrimonial (3 bi)</button><button data-act="mono" data-arg="${p.id}">Monopólio</button><button class="bad" data-act="ar_proc" data-arg="${p.id}">Processo dos Dez</button></div></div>`}).join('');
  const nd=DIREITOS[P.dir]||'';
  return `<div class="panel hi"><b>Senado das Casas</b><p class="small" style="margin:4px 0">Sem eleição popular. Votos prováveis para o seu consulado: <b>${ap}</b>/100 (precisa de 51). Próxima votação: <b>${R_.consul}</b>.</p>
   <div class="small">Plebe em revolta ${f0(P.raiva)}%${P.raiva>85?' · <b class="dn">revolução à vista</b>':''}</div>${apb(P.raiva,acol(P.raiva,1))}
   <div class="small">Clero ${f0(R_.clero.apoio)}% · Banqueiros (poder ${f0(R_.merc.poder)}%, dívida ${f0(R_.merc.div)}%)</div>${apb(R_.merc.div,acol(R_.merc.div,1))}
   <div class="small">Mercenários ${f0(R_.cond.forca)}% · Conselho dos Dez ${f0(R_.dez.med)}%</div>${apb(R_.cond.forca)}
   <div class="row"><button data-act="ar_cond">Contratar mercenários (6 bi)</button><button data-act="ar_clero">Doar à Igreja (3 bi)</button><button data-act="ar_dez">Reforçar o Conselho dos Dez (4 bi)</button><button data-act="ar_banco">Empréstimo dos banqueiros</button><button data-act="ar_pagar">Pagar dívida (8 bi)</button></div></div>
  ${cas}
  <div class="panel"><b>Direitos da plebe</b><p class="small" style="margin:4px 0">${P.dir} de 5 concedidos${P.dir>=5?'':`. Próximo: <b>${nd}</b>`}. Cada direito acalma o povo e irrita as casas. Ao quinto, nasce a República.</p><div class="row"><button class="pri" data-act="ar_direito" ${P.dir>=5?'disabled':''}>Conceder direito</button></div></div>
  <div class="panel"><b>Tentação do trono</b><p class="small" style="margin:4px 0">Com 40 cadeiras e mercenários fortes, o Cônsul pode se coroar Signore e transformar a cidade em monarquia.</p><button class="bad" data-act="ar_signore">Tornar-se Signore</button></div>
  <div class="panel"><b>Quem é quem</b><p class="small" style="margin:4px 0">Tribuno da plebe: <b>${P.trib}</b><br>Alto Sacerdote: <b>${R_.clero.sacer}</b><br>Banqueiro: <b>${R_.merc.banq}</b><br>Chefe dos Dez: <b>${R_.dez.chefe}</b><br>Mercenários: <b>${R_.cond.nome}</b></p></div>
  <div class="panel"><b>Crônica da cidade</b>${R_.hist.length?R_.hist.map(h=>`<div class="small" style="margin:3px 0">${h.y} · ${h.t}</div>`).join(''):'<p class="small mute">Nada ainda.</p>'}</div>`;
}
const _vm38=viewMain;
viewMain=function(){
  if(!S||!isAri()||S.opp){if(S&&S.tab==='ari'&&!isAri())S.tab='mapa';return _vm38()}
  if(S.tab!=='ari'){const o=_vm38();return o.replace(/<nav class="bottom"[^>]*><div>/,'$&<button data-act="tab" data-arg="ari">Senado</button>')}
  const tabs=[['ari','Senado'],['mapa','Mapa'],['eco','Economia'],['orc','Gabinete'],['mundo','Mundo'],['poder','Poder'],['povo','Povo'],['graf','Gráficos'],['partido','Partido']];
  return `${topbar()}${S.toast?`<div class="panel hi small" role="status">${S.toast}</div>`:''}${viewAri()}${liveHtml()}<button class="pri endyear" data-act="end" ${S.over?'disabled':''}>Pular para o fim do ano</button>
  <nav class="bottom" aria-label="Seções"><div>${tabs.map(([k,n])=>`<button class="${S.tab===k?'on':''}" data-act="tab" data-arg="${k}">${n}</button>`).join('')}</div></nav>${viewModal()}`;
};
render();
// ===== V24: equilíbrio, conquistas, epílogos e mais eventos por regime =====
// ---------- conquistas por regime ----------
const reg0=()=>S.regime;
CONQ.push(
 {id:'pm',n:'Primeiro-ministro',d:'Seja investido com uma coalizão.',ok:()=>!!(S.parl&&S.parl.hist.some(h=>/investido/.test(h.t)))},
 {id:'maioria',n:'Maioria sólida',d:'Governe com 65 cadeiras ou mais no Parlamento.',ok:()=>isPar()&&!S.opp&&S.parl&&S.parl.fase==='gov'&&coalSeats()>=65},
 {id:'mocao',n:'Passou raspando',d:'Derrube uma moção de desconfiança.',ok:()=>!!(S.parl&&S.parl.hist.some(h=>/moção foi rejeitada|Voto de confiança vencido/.test(h.t)))},
 {id:'quartel',n:'Quartéis fiéis',d:'Todas as forças armadas acima de 70% de lealdade.',ok:()=>isDit()&&S.dit&&Object.values(S.dit.f).every(f=>f.l>=70)},
 {id:'abert1',n:'Primeira fresta',d:'Dê o primeiro passo da abertura política.',ok:()=>!!(S.dit&&S.dit.abert>=1)},
 {id:'sucessor',n:'O regime sobrevive ao líder',d:'Passe por uma sucessão na ditadura.',ok:()=>!!(S.dit&&S.dit.hist.some(h=>/Sucessão/.test(h.t)))},
 {id:'transicao',n:'Transição democrática',d:'Conduza a ditadura até eleições diretas.',ok:()=>false},
 {id:'dinastia',n:'Vinte anos de reinado',d:'A dinastia segura o trono por 20 anos.',ok:()=>!!(isMon()&&S.mon&&S.year-S.mon.start>=20)},
 {id:'esmaga',n:'Casa quebrada',d:'Esmague a rebelião de uma casa.',ok:()=>!!(S.mon&&S.mon.hist.some(h=>/esmagou/.test(h.t)))},
 {id:'carta',n:'Carta Magna',d:'Torne o reino uma monarquia constitucional.',ok:()=>false},
 {id:'consul',n:'Cônsul reeleito',d:'Seja reeleito pelo Senado das Casas.',ok:()=>!!(S.ar&&S.ar.hist.some(h=>/reeleito Cônsul/.test(h.t)))},
 {id:'republica',n:'Nasce a República',d:'Conceda os cinco direitos à plebe.',ok:()=>false},
 {id:'signore',n:'Signore',d:'Coroe-se e acabe com o governo das casas.',ok:()=>false}
);
function wrapTrans(name,idFn,pre){
  const f=A[name];A[name]=function(){const before=S&&S.regime,ab=S.dit&&S.dit.abert;const r=f.apply(this,arguments);
    if(S&&before!==S.regime){const id=idFn(before,S.regime);if(id){S.ach=S.ach||{};try{unlock(id)}catch(e){}}}return r};
}
wrapTrans('dit_abrir',(a,b)=>a==='ditadura'&&b==='presidencialismo'?'transicao':null);
wrapTrans('mon_carta',(a,b)=>a==='monarquia'&&b==='parlamentarismo'?'carta':null);
wrapTrans('ar_direito',(a,b)=>a==='aristocracia'&&b==='presidencialismo'?'republica':null);
wrapTrans('ar_signore',(a,b)=>a==='aristocracia'&&b==='monarquia'?'signore':null);
// ---------- epílogo por regime ----------
const _et39=epiTexto;
epiTexto=function(m){
  const e=_et39(m);let t=null;
  try{
    if(S.regime==='parlamentarismo'&&S.parl)t=`No Parlamento, o governo caiu ${S.parl.falls} vez${S.parl.falls===1?'':'es'} e a última coalizão tinha ${coalSeats()} cadeiras. Os cientistas políticos citam o episódio como exemplo de como o parlamentarismo troca o governo sem trocar o regime.`;
    else if(S.regime==='ditadura'&&S.dit)t=`Sob o regime militar, a repressão ficou em ${S.dit.tem<40?'nível brando':S.dit.tem<65?'nível firme':'nível brutal'} e a oposição clandestina chegou a ${f0(S.dit.opo)}%. ${S.dit.abert?`A abertura política chegou ao passo ${S.dit.abert} de 4.`:'Nenhum passo de abertura foi dado.'} Os arquivos do período só se abrem décadas depois.`;
    else if(S.regime==='monarquia'&&S.mon)t=`A dinastia reinou por ${S.year-S.mon.start} anos, com ${S.mon.houses.filter(h=>h.lea>=50).length} das 4 grandes casas ainda leais no fim. Cronistas lembram que reis raramente caem por um só motivo: caem quando as casas, o povo e a fé se afastam ao mesmo tempo.`;
    else if(S.regime==='aristocracia'&&S.ar)t=`O Senado das Casas terminou com a plebe em ${f0(S.ar.plebe.raiva)}% de revolta e ${S.ar.plebe.dir} dos 5 direitos concedidos. ${S.ar.plebe.dir>=3?'Para os historiadores, a abertura gradual foi o que evitou o pior.':'Para os historiadores, a recusa em ceder deixou a cidade à mercê da próxima crise.'}`;
  }catch(x){}
  if(t)e.P.splice(Math.max(0,e.P.length-2),0,t);
  return e;
};
// ---------- mais eventos ----------
const P2=(a,b)=>Math.random()<.5?a:b;
PEV.push(
 {id:'cpi',cond:()=>socios().some(p=>S.mins.some(m=>m.party===p.id)),mk:()=>({ic:'papel',t:'CPI contra o governo',txt:`A oposição, liderada por ${S.parl.cast.lider?S.parl.cast.lider.nome:'um deputado'}, instalou uma CPI para investigar contratos do governo. O depoimento de um ministro vai ao ar na TV.`,op:[
  {t:'Colaborar e abrir os documentos',f:()=>{S.scandal=(S.scandal||0)+1;S.cred=clamp((S.cred??70)+2,0,100)}},
  {t:'Controlar a CPI com os aliados (-3 do caixa)',f:()=>{S.funds-=3;S.scandal=(S.scandal||0)+3;socios().forEach(p=>p.rel=clamp(p.rel+2,0,100))}},
  {t:'Sacrificar um ministro',f:()=>{const p=pk(socios());p.rel=clamp(p.rel-12,0,100);S.scandal=Math.max(0,(S.scandal||0)-2)}}]})},
 {id:'distrital',cond:()=>true,mk:()=>({ic:'livro',t:'Reforma eleitoral na pauta',txt:'Parte do Parlamento quer voto distrital e cláusula de barreira, o que encolheria os partidos pequenos e premiaria os grandes.',op:[
  {t:'Apoiar: favorece os grandes',f:()=>{const me=S.parties[0];const sm=S.parties.filter(p=>!p.player).sort((a,b)=>a.seats-b.seats)[0];if(sm&&sm.seats>2){sm.seats-=2;me.seats+=2}S.parties.forEach(p=>{if(!p.player&&p.seats<10)p.rel=clamp(p.rel-8,0,100)})}},
  {t:'Barrar para proteger os sócios',f:()=>{socios().forEach(p=>p.rel=clamp(p.rel+4,0,100));S.pop=clamp(S.pop-.5,0,100)}},
  {t:'Deixar para a próxima legislatura',f:()=>{}}]})},
 {id:'orcsec',cond:()=>S.parl.cast.speaker,mk:()=>({ic:'moeda',t:'Emendas secretas',txt:`${S.parl.cast.speaker.nome} propõe um esquema de emendas sem transparência para fidelizar os deputados. Funciona, mas a imprensa fareja.`,op:[
  {t:'Topar (-5 bi)',f:()=>{S.treasury-=5;socios().forEach(p=>p.rel=clamp(p.rel+5,0,100));S.scandal=(S.scandal||0)+3}},
  {t:'Exigir transparência',f:()=>{socios().forEach(p=>p.rel=clamp(p.rel-4,0,100));S.cred=clamp((S.cred??70)+3,0,100)}}]})},
 {id:'pesq',cond:()=>S.pop<50,mk:()=>({ic:'sol',t:'Pesquisa derruba a moral do governo',txt:'Uma pesquisa mostra o governo com aprovação baixa. Parte dos sócios começa a falar em "se descolar" antes da eleição.',op:[
  {t:'Lançar um pacote de bondades (-6 bi)',f:()=>{S.treasury-=6;S.pop=clamp(S.pop+3,0,100);socios().forEach(p=>p.rel=clamp(p.rel+3,0,100))}},
  {t:'Reunir os líderes e pedir união',f:()=>{socios().forEach(p=>p.rel=clamp(p.rel+(Math.random()<.6?4:-3),0,100))}},
  {t:'Ignorar',f:()=>{socios().forEach(p=>p.rel=clamp(p.rel-4,0,100))}}]})}
);
DEV.push(
 {id:'estud',cond:()=>S.pop<55,mk:()=>({ic:'punho',t:'Passeata de estudantes',txt:'Estudantes tomam as ruas contra a censura e as mortes sob custódia. A polícia monta cerco em frente à universidade.',op:[
  {t:'Reprimir a passeata',f:()=>{S.dit.tem=clamp(S.dit.tem+7,0,100);S.dit.opo=clamp(S.dit.opo+4,0,100);S.pop=clamp(S.pop-3,0,100);S.dit.intl=clamp(S.dit.intl+4,0,100)}},
  {t:'Deixar passar e anotar os nomes',f:()=>{S.dit.f.pol.l=clamp(S.dit.f.pol.l+3,0,100);S.dit.opo=clamp(S.dit.opo+2,0,100)}},
  {t:'Abrir diálogo com a universidade',f:()=>{S.dit.linha=clamp(S.dit.linha+4,0,100);S.dit.opo=clamp(S.dit.opo-3,0,100);S.pop=clamp(S.pop+2,0,100)}}]})},
 {id:'copa',cond:()=>true,mk:()=>({ic:'estrela',t:'Uma grande competição internacional',txt:'O país sediará um torneio mundial. O regime vê uma vitrine perfeita para esconder o que acontece nos porões, e a imprensa estrangeira vai estar no país.',op:[
  {t:'Investir pesado na imagem (-6 bi)',f:()=>{S.treasury-=6;S.dit.intl=clamp(S.dit.intl-8,0,100);S.dit.cult=clamp(S.dit.cult+10,0,100);S.pop=clamp(S.pop+3,0,100)}},
  {t:'Endurecer para evitar protestos',f:()=>{S.dit.tem=clamp(S.dit.tem+6,0,100);S.dit.intl=clamp(S.dit.intl+5,0,100)}}]})},
 {id:'impr',cond:()=>RG().cens,mk:()=>({ic:'papel',t:'Jornalistas driblam a censura',txt:'Um jornal publica receitas de bolo no lugar das matérias vetadas. O público entende o recado e o riso circula.',op:[
  {t:'Endurecer a censura',f:()=>{S.dit.opo=clamp(S.dit.opo+3,0,100);S.cred=clamp((S.cred??70)-3,0,100)}},
  {t:'Fingir que não viu',f:()=>{S.dit.opo=clamp(S.dit.opo+1,0,100);S.pop=clamp(S.pop+1,0,100)}},
  {t:'Suspender a censura',f:()=>{RG().cens=false;S.dit.intl=clamp(S.dit.intl-4,0,100);S.dit.linha=clamp(S.dit.linha-3,0,100)}}]})},
 {id:'anist',cond:()=>S.dit.abert===0&&S.dit.opo>35,mk:()=>({ic:'livro',t:'Movimento pela anistia',txt:'Mães de presos e desaparecidos fazem vigília na praça pedindo anistia e notícias dos filhos.',op:[
  {t:'Ceder: anistia parcial',f:()=>{S.dit.opo=clamp(S.dit.opo+3,0,100);S.dit.intl=clamp(S.dit.intl-5,0,100);S.dit.linha=clamp(S.dit.linha+5,0,100);S.pop=clamp(S.pop+2,0,100)}},
  {t:'Dispersar a vigília',f:()=>{S.dit.tem=clamp(S.dit.tem+5,0,100);S.dit.intl=clamp(S.dit.intl+5,0,100);S.pop=clamp(S.pop-2,0,100)}}]})}
);
MEV.push(
 {id:'princesa',cond:()=>S.mon.heirs.some(h=>h.age>=14),mk:()=>({ic:'estrela',t:'Proposta de casamento estrangeiro',txt:'Um reino vizinho oferece uma princesa em casamento com o herdeiro, em troca de um tratado de comércio. As casas estão divididas.',op:[
  {t:'Aceitar a aliança estrangeira',f:()=>{S.cred=clamp((S.cred??70)+4,0,100);S.mon.houses.forEach(h=>h.lea=clamp(h.lea-4,0,100));RG().leg=clamp(RG().leg+3,0,100)}},
  {t:'Casar com uma casa do reino',f:()=>{const x=S.mon.houses.find(h=>!h.lig)||S.mon.houses[0];x.lig=true;x.lea=clamp(x.lea+14,0,100)}},
  {t:'Recusar e ganhar tempo',f:()=>{S.cred=clamp((S.cred??70)-2,0,100)}}]})},
 {id:'cometa',cond:()=>true,mk:()=>({ic:'sol',t:'Um cometa no céu',txt:`O povo vê um cometa e o Grão-Sacerdote ${S.mon.cast.sacer} diz ser mau presságio para a dinastia. A superstição corre solta.`,op:[
  {t:'Encomendar missas e procissões (-3 bi)',f:()=>{S.treasury-=3;RG().leg=clamp(RG().leg+4,0,100);hse('sar').lea=clamp(hse('sar').lea+6,0,100)}},
  {t:'Chamar de fenômeno natural',f:()=>{RG().leg=clamp(RG().leg-3,0,100);hse('sar').lea=clamp(hse('sar').lea-8,0,100)}}]})},
 {id:'bandidos',cond:()=>S.pop<55,mk:()=>({ic:'punho',t:'Bandoleiros nas estradas do reino',txt:'Bandos armados atacam comerciantes nas estradas. Dizem que alguns são soldados desmobilizados pagos por uma casa rival.',op:[
  {t:'Mandar a guarda real (-4 bi)',f:()=>{S.treasury-=4;S.mil=clamp(S.mil+1,0,100);S.pop=clamp(S.pop+2,0,100)}},
  {t:'Pedir à Casa Corvalho que resolva',f:()=>{hse('cor').pod=clamp(hse('cor').pod+6,0,100);hse('cor').lea=clamp(hse('cor').lea+4,0,100)}},
  {t:'Investigar quem paga os bandos',f:()=>{S.mon.spy=clamp(S.mon.spy+6,0,100);const h=S.mon.houses.slice().sort((a,b)=>b.plot-a.plot)[0];h.plot=clamp(h.plot+8,0,100)}}]})},
 {id:'regambi',cond:()=>RG().regen>0,mk:()=>({ic:'coroa',t:'O regente gosta demais do poder',txt:'A casa que governa em nome do rei-menino já fala em estender a regência além da maioridade.',op:[
  {t:'Limitar o regente',f:()=>{S.mon.houses.forEach(h=>h.lea=clamp(h.lea-3,0,100));RG().leg=clamp(RG().leg+3,0,100)}},
  {t:'Deixar o regente à vontade',f:()=>{const h=S.mon.houses.slice().sort((a,b)=>b.pod-a.pod)[0];h.pod=clamp(h.pod+8,0,100);RG().leg=clamp(RG().leg-3,0,100)}}]})}
);
AEV.push(
 {id:'incendio',cond:()=>true,mk:()=>({ic:'sol',t:'Incêndio no arsenal e no porto',txt:'Um incêndio destruiu armazéns e parte da esquadra. Os mercadores acusam sabotagem de uma casa inimiga.',op:[
  {t:'Reconstruir com dinheiro público (-7 bi)',f:()=>{S.treasury-=7;S.pop=clamp(S.pop+1,0,100)}},
  {t:'Apontar o dedo para uma casa',f:()=>{const o=outros()[crn(0,outros().length-1)];o.rel=clamp(o.rel-14,0,100);S.ar.merc.poder=clamp(S.ar.merc.poder+4,0,100)}},
  {t:'Deixar os banqueiros bancarem',f:()=>{S.ar.merc.div=clamp(S.ar.merc.div+14,0,100);S.ar.merc.poder=clamp(S.ar.merc.poder+6,0,100)}}]})},
 {id:'assass',cond:()=>true,mk:()=>({ic:'papel',t:'Um senador é assassinado',txt:'Um senador foi encontrado morto na escadaria do Senado. Cada casa acusa outra, e há quem aponte o Conselho dos Dez.',op:[
  {t:'Abrir investigação independente (-3 bi)',f:()=>{S.treasury-=3;S.cred=clamp((S.cred??70)+2,0,100);S.ar.dez.med=clamp(S.ar.dez.med-6,0,100)}},
  {t:'Deixar o Conselho dos Dez resolver',f:()=>{S.ar.dez.med=clamp(S.ar.dez.med+8,0,100);S.parties.forEach(p=>{if(!p.player)p.rel=clamp(p.rel-3,0,100)})}},
  {t:'Culpar a plebe radical',f:()=>{S.ar.plebe.raiva=clamp(S.ar.plebe.raiva+8,0,100);S.pop=clamp(S.pop-2,0,100)}}]})},
 {id:'gremio',cond:()=>true,mk:()=>({ic:'punho',t:'Os grêmios de ofício cruzam os braços',txt:'Tecelões, estivadores e ferreiros exigem representação própria no Senado. Sem eles, a cidade para.',op:[
  {t:'Dar um assento consultivo',f:()=>{S.ar.plebe.raiva=clamp(S.ar.plebe.raiva-8,0,100);S.parties.forEach(p=>{if(!p.player)p.rel=clamp(p.rel-3,0,100)})}},
  {t:'Dobrar os soldos (-5 bi)',f:()=>{S.treasury-=5;S.ar.plebe.raiva=clamp(S.ar.plebe.raiva-4,0,100)}},
  {t:'Mandar os mercenários',f:()=>{S.ar.plebe.raiva=clamp(S.ar.plebe.raiva+8,0,100);S.mil=clamp(S.mil+1,0,100);S.scandal+=1}}]})},
 {id:'estrang',cond:()=>S.ar.cond.forca>20||S.mil<50,mk:()=>({ic:'punho',t:'Um reino vizinho cobiça a cidade',txt:'Embaixadores estrangeiros oferecem ajuda "amistosa" às casas rivais. Sabem que o Senado está dividido.',op:[
  {t:'Unir as casas contra o estrangeiro',f:()=>{S.parties.forEach(p=>{if(!p.player)p.rel=clamp(p.rel+5,0,100)});S.pop=clamp(S.pop+1,0,100)}},
  {t:'Comprar o embaixador (-6 bi)',f:()=>{S.treasury-=6;S.cred=clamp((S.cred??70)+2,0,100)}},
  {t:'Ignorar',f:()=>{const o=outros()[crn(0,outros().length-1)];o.rel=clamp(o.rel-8,0,100)}}]})}
);
render();
// ===== V25: mapa 3D (renderizador próprio em canvas, sem bibliotecas) =====
const M3={yaw:-.3,pit:.95,zoom:1,px:0,py:0,h:{},cv:null,on:false,ptr:{},hits:[],moved:0,relief:1,geo:null,rgbc:{},cc:null};
function m3Geo(){
  if(M3.geo)return M3.geo;const G={};
  Object.keys(UFMAP).forEach(k=>{
    if(k[0]==='_')return;const g=UFMAP[k];if(!g||!g.d)return;
    const rings=g.d.split('M').filter(Boolean).map(seg=>{const n=(seg.match(/-?\d+\.?\d*/g)||[]).map(Number),r=[];for(let i=0;i+1<n.length;i+=2)r.push([n[i]-200,n[i+1]-UFMAP._H/2]);
      // simplifica: um a cada 2 pontos em anéis grandes
      return r.length>60?r.filter((_,i)=>i%2===0):r}).filter(r=>r.length>2);
    rings.forEach(r=>{let a=0;for(let i=0;i<r.length;i++){const p=r[i],q=r[(i+1)%r.length];a+=p[0]*q[1]-q[0]*p[1]}r.sgn=a>0?1:-1;r.area=Math.abs(a/2)});
    const cx=rings.reduce((a,r)=>a+(r[0]?r.reduce((s,p)=>s+p[0],0)/r.length*r.area:0),0)/Math.max(1,rings.reduce((a,r)=>a+r.area,0));
    const cy=rings.reduce((a,r)=>a+(r[0]?r.reduce((s,p)=>s+p[1],0)/r.length*r.area:0),0)/Math.max(1,rings.reduce((a,r)=>a+r.area,0));
    G[k]={rings,gx:g.x-200,gy:g.y-UFMAP._H/2,cx,cy};
  });
  return M3.geo=G;
}
function m3Rgb(css){
  if(M3.rgbc[css])return M3.rgbc[css];
  if(!M3.cc){const c=document.createElement('canvas');c.width=c.height=1;M3.cc=c.getContext('2d',{willReadFrequently:true})}
  const x=M3.cc;x.clearRect(0,0,1,1);x.fillStyle='#000';x.fillStyle=css;x.fillRect(0,0,1,1);const d=x.getImageData(0,0,1,1).data;
  return M3.rgbc[css]=[d[0],d[1],d[2]];
}
const m3Sh=(c,k)=>`rgb(${Math.min(255,Math.round(c[0]*k))},${Math.min(255,Math.round(c[1]*k))},${Math.min(255,Math.round(c[2]*k))})`;
function m3Target(u,m){
  if(!M3.relief)return 3;
  const v=(m==='reg'||m==='gov')?ufVal(u,'dens'):ufVal(u,m==='min'?'min':m);
  return 3+clamp(v,0,100)*.2;
}
function m3Init(){
  if(M3.cv)return;const cv=document.createElement('canvas');cv.className='m3cv';cv.style.cssText='width:100%;height:430px;display:block;touch-action:none;border-radius:8px;background:#0a1419;cursor:grab';M3.cv=cv;
  cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);M3.ptr[e.pointerId]={x:e.clientX,y:e.clientY};M3.moved=0;M3.d0=null});
  cv.addEventListener('pointermove',e=>{
    const p=M3.ptr[e.pointerId];if(!p)return;const ids=Object.keys(M3.ptr);
    if(ids.length===1){const dx=e.clientX-p.x,dy=e.clientY-p.y;M3.moved+=Math.abs(dx)+Math.abs(dy);
      if(e.shiftKey||e.buttons===2){M3.px+=dx;M3.py+=dy}else{M3.yaw+=dx*.008;M3.pit=clamp(M3.pit-dy*.006,.3,1.5)}}
    else if(ids.length===2){const o=M3.ptr[ids.find(i=>+i!==e.pointerId)];const d=Math.hypot(e.clientX-o.x,e.clientY-o.y),d0=Math.hypot(p.x-o.x,p.y-o.y);
      if(d0>0)M3.zoom=clamp(M3.zoom*d/d0,.6,3.5);M3.moved+=9;M3.px+=(e.clientX-p.x)/2;M3.py+=(e.clientY-p.y)/2}
    p.x=e.clientX;p.y=e.clientY;
  });
  const up=e=>{const had=M3.ptr[e.pointerId];delete M3.ptr[e.pointerId];
    if(had&&M3.moved<8&&e.type==='pointerup'&&!Object.keys(M3.ptr).length){const r=cv.getBoundingClientRect();m3Pick(e.clientX-r.left,e.clientY-r.top)}};
  cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
  cv.addEventListener('wheel',e=>{e.preventDefault();M3.zoom=clamp(M3.zoom*Math.exp(-e.deltaY*.001),.6,3.5)},{passive:false});
  cv.addEventListener('contextmenu',e=>e.preventDefault());
}
function m3Pick(x,y){
  for(let i=M3.hits.length-1;i>=0;i--){const h=M3.hits[i];
    for(const poly of h.polys){let ins=false;for(let a=0,b=poly.length-1;a<poly.length;b=a++){const pa=poly[a],pb=poly[b];if((pa[1]>y)!==(pb[1]>y)&&x<(pb[0]-pa[0])*(y-pa[1])/(pb[1]-pa[1])+pa[0])ins=!ins}
      if(ins){try{A.selUF(h.sig)}catch(e){S.uf=h.sig}render();return}}}
}
function m3Frame(t){
  const cv=M3.cv;if(!cv||!cv.isConnected||!S||!S.map3d){M3.on=false;return}
  requestAnimationFrame(m3Frame);if(document.hidden||document.body.classList.contains('painel-aberto'))return;
  const dpr=Math.min(2,window.devicePixelRatio||1),W=cv.clientWidth,H=cv.clientHeight;if(!W)return;
  if(cv.width!==Math.round(W*dpr)||cv.height!==Math.round(H*dpr)){cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr)}
  const ctx=cv.getContext('2d');ctx.setTransform(dpr,0,0,dpr,0,0);
  const G=m3Geo(),m=S.ufMode||'reg',sc=Math.min(W/440,H/330)*M3.zoom*.84,cx=W/2+M3.px,cy=H/2+M3.py+10;
  const ya=M3.yaw,cyw=Math.cos(ya),syw=Math.sin(ya),ph=M3.pit,sp=Math.sin(ph),cp=Math.cos(ph);
  const P=(x,z,y)=>{const X=x*cyw-z*syw,Z=x*syw+z*cyw;return [cx+X*sc,cy+(-(y*cp)+Z*sp)*sc,Y_(Z,y)]};
  const Y_=(Z,y)=>y*sp+Z*cp;
  ctx.clearRect(0,0,W,H);
  const bg=ctx.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#10303d');bg.addColorStop(1,'#0a1419');ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
  // mar com grade
  ctx.fillStyle='#0d2733';ctx.beginPath();[[-300,-300],[300,-300],[300,300],[-300,300]].forEach((q,i)=>{const p=P(q[0],q[1],0);i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])});ctx.closePath();ctx.fill();
  ctx.strokeStyle='rgba(120,190,210,.12)';ctx.lineWidth=1;ctx.beginPath();for(let g=-300;g<=300;g+=50){let a=P(g,-300,0),b=P(g,300,0);ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);a=P(-300,g,0);b=P(300,g,0);ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1])}ctx.stroke();
  // estados, de longe para perto
  const order=S.ufs.filter(u=>G[u.sig]).map(u=>{const g=G[u.sig],X=g.cx*cyw-g.cy*syw,Z=g.cx*syw+g.cy*cyw;return {u,g,near:Z*cp}}).sort((a,b)=>a.near-b.near);
  M3.hits=[];const L=[.6,.8];
  order.forEach(({u,g})=>{
    const tgt=m3Target(u,m);M3.h[u.sig]=(M3.h[u.sig]==null?tgt:M3.h[u.sig]+(tgt-M3.h[u.sig])*.12);const h=M3.h[u.sig];
    const col=m3Rgb(ufColor(u,m)),sel=S.uf===u.sig;
    // laterais
    ctx.lineWidth=.6;
    g.rings.forEach(r=>{
      const es=[];
      for(let i=0;i<r.length;i++){const p=r[i],q=r[(i+1)%r.length],dx=q[0]-p[0],dz=q[1]-p[1],l=Math.hypot(dx,dz)||1;
        let nx=dz/l*r.sgn,nz=-dx/l*r.sgn;
        const rz=nx*syw+nz*cyw;if(rz*cp<.02)continue;
        const k=.5+.42*Math.max(0,nx*L[0]+nz*L[1]);es.push({p,q,k,d:((p[0]+q[0])*syw+(p[1]+q[1])*cyw)/2})}
      es.sort((a,b)=>a.d-b.d);
      es.forEach(e=>{const a=P(e.p[0],e.p[1],0),b=P(e.q[0],e.q[1],0),c=P(e.q[0],e.q[1],h),d=P(e.p[0],e.p[1],h);
        const f=m3Sh(col,e.k*.8);ctx.fillStyle=f;ctx.strokeStyle=f;ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.lineTo(c[0],c[1]);ctx.lineTo(d[0],d[1]);ctx.closePath();ctx.fill();ctx.stroke()});
    });
    // topo
    ctx.beginPath();const polys=[];
    g.rings.forEach(r=>{const pl=[];r.forEach((p,i)=>{const q=P(p[0],p[1],h);pl.push(q);i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1])});ctx.closePath();polys.push(pl)});
    ctx.fillStyle=m3Sh(col,sel?1.25:1.05);ctx.fill();
    ctx.strokeStyle=sel?'#e3ab3c':'rgba(10,20,25,.8)';ctx.lineWidth=sel?2.4:.8;ctx.stroke();
    M3.hits.push({sig:u.sig,polys});
    // cidade
    const sz=2+Math.sqrt(Math.max(.2,u.pop))*.8,ch=sz*1.3;
    const sq=[[-1,-1],[1,-1],[1,1],[-1,1]].map(q=>[g.gx+q[0]*sz/2,g.gy+q[1]*sz/2]);
    for(let i=0;i<4;i++){const p=sq[i],q=sq[(i+1)%4],dx=q[0]-p[0],dz=q[1]-p[1],l=Math.hypot(dx,dz),nx=dz/l,nz=-dx/l;const rz=nx*syw+nz*cyw;if(rz*cp<.01)continue;
      const a=P(p[0],p[1],h),b=P(q[0],q[1],h),c=P(q[0],q[1],h+ch),d=P(p[0],p[1],h+ch);ctx.fillStyle=m3Sh([225,220,200],.5+.4*Math.max(0,nx*L[0]+nz*L[1]));ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.lineTo(c[0],c[1]);ctx.lineTo(d[0],d[1]);ctx.closePath();ctx.fill()}
    ctx.fillStyle='#f4efe0';ctx.beginPath();sq.forEach((p,i)=>{const q=P(p[0],p[1],h+ch);i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1])});ctx.closePath();ctx.fill();
    // protesto
    let mood=100;try{mood=ufVal(u,'pop')}catch(e){}
    if(mood<35){const pc=P(g.gx,g.gy,h+ch);ctx.fillStyle='rgba(230,60,50,'+(.25+.2*Math.sin(t/220))+')';ctx.beginPath();ctx.arc(pc[0],pc[1],(8+4*Math.sin(t/220))*sc/1.4,0,6.3);ctx.fill();
      for(let i=0;i<7;i++){const a=i*.9+t/900,rr=(5+i%3*2.5)*1;const q=P(g.gx+Math.cos(a)*rr,g.gy+Math.sin(a)*rr,h+1);ctx.fillStyle='#ff6a5a';ctx.fillRect(q[0]-1.6,q[1]-1.6,3.2,3.2)}}
    if(typeof m3Build==='function')m3Build(ctx,P,u,g,h,t,{cyw,syw,cp,L,sc});
    g.top=P(g.gx,g.gy,h+ch+2);
  });
  // rótulos por cima
  ctx.textAlign='center';ctx.font='700 '+Math.max(9,Math.round(10*Math.min(1.4,M3.zoom)))+'px IBM Plex Mono,monospace';
  order.forEach(({u,g})=>{if(!g.top)return;const sm=['SE','AL','PB','RN','DF','PE','ES','RJ'].includes(u.sig);if(sm&&M3.zoom<1.2)return;ctx.lineWidth=3;ctx.strokeStyle='#0a1419';ctx.fillStyle='#f4f7f4';ctx.strokeText(u.sig,g.top[0],g.top[1]);ctx.fillText(u.sig,g.top[0],g.top[1])});
  // legenda
  ctx.textAlign='left';ctx.font='11px IBM Plex Mono,monospace';ctx.fillStyle='rgba(233,240,236,.75)';
  const ln=(UFLAYERS.find(x=>x[0]===m)||[0,m])[1];ctx.fillText(`Camada: ${ln} · altura = valor${M3.relief?'':' (relevo desligado)'}`,10,H-10);
}
function m3Start(){if(M3.on)return;M3.on=true;requestAnimationFrame(m3Frame)}
const _r40=render;
render=function(){_r40.apply(this,arguments);
  try{const host=document.getElementById('m3d');if(host&&S&&S.map3d){m3Init();if(M3.cv.parentNode!==host)host.appendChild(M3.cv);m3Start()}}catch(e){console.error(e)}};
const _ms40=mapSvg;
mapSvg=function(){
  if(S&&S.map3d===undefined)S.map3d=true;
  const tog=`<div class="row" style="gap:6px;margin:4px 0"><button class="${S.map3d?'':'on'}" data-act="map3d" data-arg="0">Mapa 2D</button><button class="${S.map3d?'on':''}" data-act="map3d" data-arg="1">Mapa 3D</button>${S.map3d?`<button data-act="m3reset">Câmera</button><button data-act="m3rel">Relevo</button>`:''}</div>`;
  if(!S.map3d)return tog+_ms40();
  return tog+`<div id="m3d"></div><p class="small mute" style="margin:4px 0">Arraste para girar e inclinar, role ou pince para zoom, toque num estado para abrir. A altura mostra o valor da camada escolhida. Construções aparecem conforme os indicadores sobem: hospitais (saúde), escolas (educação), fábricas (indústria) e torres (infraestrutura). Pontos vermelhos pulsando indicam protestos.</p>`;
};
A.map3d=v=>{S.map3d=v==='1'};
A.m3reset=()=>{M3.yaw=-.3;M3.pit=.95;M3.zoom=1;M3.px=0;M3.py=0};
A.m3rel=()=>{M3.relief=M3.relief?0:1};
render();
// ===== V26: realismo de longevidade, teto de aprovação, nome e epílogo coerente =====
const POPCAP={presidencialismo:85,parlamentarismo:85,aristocracia:88,monarquia:92,ditadura:95};
const _ca41=clampAll;
clampAll=function(){_ca41.apply(this,arguments);if(S&&S.regime&&POPCAP[S.regime])S.pop=Math.min(S.pop,POPCAP[S.regime])};
const _ap41=applyPres;
applyPres=function(pr){
  const succ=pr&&pr.win&&pr.win.i===0&&!pr.canRun;
  if(succ){RG().cic=(RG().cic||0)+1}
  _ap41.apply(this,arguments);
  if(succ&&!S.over&&RG().cic>=2){
    endGame('Fim de um ciclo longo','Depois de dois ciclos de mandato e de sucessores do seu grupo, a alternância chegou. Nenhum projeto de poder dura para sempre numa democracia: é hora de a história julgar o que foi feito.');
  }
};
const _et41=epiTexto;
epiTexto=function(m){
  const e=_et41(m);
  try{
    if(/impeach|golpe|deposto|revolu|calote|derrotado|esquecido|destitu|extin/i.test(m.titulo)&&e.sc>=35){
      e.P[e.P.length-1]=`Os números até ajudam, mas o desfecho (${m.titulo.toLowerCase()}) domina a memória: os livros falarão mais da queda do que das conquistas.`;
    }
  }catch(x){}
  return e;
};
render();
// ===== V27: IDH, vice/conselheiro com ideologia, observador que narra as consequências =====
// ---------- IDH ----------
function ihInit(){if(!S.ih)S.ih={mys:8.1,eys:15.6,h:[],h0:null}}
function idhParts(){
  ihInit();const st=demStats(),e0=lifeExp(),pc=(S.pib/Math.max(1,st.tot))/(1000/207)*18000,I=S.ih;
  const s=(clamp(e0,20,85)-20)/65,e=(clamp(I.mys,0,15)/15+clamp(I.eys,0,18)/18)/2,r=(Math.log(clamp(pc,100,75000))-Math.log(100))/(Math.log(75000)-Math.log(100));
  const tot=Math.cbrt(Math.max(.01,s)*Math.max(.01,e)*Math.max(.01,r));
  if(I.h0==null)I.h0=tot;
  return {tot,s,e,r,e0,mys:I.mys,eys:I.eys,pc};
}
const idhFmt=v=>v.toFixed(3).replace('.',',');
const idhClasse=v=>v>=.8?'muito alto':v>=.7?'alto':v>=.55?'médio':'baixo';
function idhmUF(u){return Math.cbrt((.62+u.sau/100*.30)*(.45+u.edu/100*.45)*(.50+u.dev/100*.42))}
function idhStatus(p,d){
  const pil=[['saúde',p.s,'Invista em saúde, saneamento e atenção básica: cada ano a mais de vida pesa muito.'],['educação',p.e,'Eleve a verba de educação e mantenha: o efeito leva anos, mas é o pilar mais lento.'],['renda',p.r,'Estimule emprego, indústria e produtividade: a renda sobe devagar e em escala logarítmica.']].sort((x,y)=>x[1]-y[1]),w=pil[0];
  let st,cor,ic;
  if(p.tot<.6||d<=-.01){st='Em alerta';cor='#e55';ic='▲'}
  else if(p.tot<.7||d<0||w[1]<.65){st='Atenção';cor='#e3ab3c';ic='●'}
  else if(p.tot>=.85){st='Excelente';cor='#4fc08a';ic='★'}
  else {st='Saudável';cor='#58b88a';ic='✓'}
  let fala;
  if(st==='Em alerta')fala=`O IDH está ${d<=-.01?'caindo rápido':'baixo'}. O pilar mais fraco é ${w[0]} (${idhFmt(w[1])}). ${w[2]}`;
  else if(st==='Atenção')fala=`O IDH merece cuidado${d<0?', porque piorou no ano':''}. O pilar que mais puxa para baixo é ${w[0]} (${idhFmt(w[1])}). ${w[2]}`;
  else if(st==='Excelente')fala='O país está entre os de desenvolvimento mais alto do mundo. Mantenha os três pilares equilibrados para não regredir.';
  else fala=`O país está em bom caminho. O ponto de atenção é ${w[0]} (${idhFmt(w[1])}), o mais baixo dos três; ${d>0?'continue assim':'segure o investimento'} para não perder terreno.`;
  return {st,cor,ic,fala,w};
}
function idhBar(v){
  const pos=clamp((v-.4)/.6*100,0,100),seg=(a,b,c)=>`<div style="width:${(b-a)/.6*100}%;background:${c}"></div>`;
  return `<div style="position:relative;margin:8px 0 2px"><div style="display:flex;height:10px;border-radius:5px;overflow:hidden;opacity:.9">${seg(.4,.55,'#c44')}${seg(.55,.7,'#d9a23a')}${seg(.7,.8,'#6fb36f')}${seg(.8,1,'#3aa37a')}</div>
   <div style="position:absolute;left:calc(${pos}% - 5px);top:-4px;width:0;height:0;border-left:5px solid transparent;border-right:5px solid transparent;border-top:8px solid #fff"></div></div>
   <div class="small mute mono" style="display:flex;justify-content:space-between;font-size:10px"><span>baixo &lt;0,55</span><span>médio</span><span>alto 0,70</span><span>muito alto 0,80+</span></div>`;
}
function idhCard(){
  const p=idhParts(),I=S.ih,prev=I.h.length?I.h[I.h.length-1].v:I.h0,d=p.tot-prev,all=p.tot-I.h0,sv=idhStatus(p,d);
  return `<div class="panel" style="border-left:4px solid ${sv.cor}"><div class="row" style="justify-content:space-between"><b>IDH de Aurora</b><span class="mono" style="font-size:20px;color:var(--gold)">${idhFmt(p.tot)}</span></div>
  <p class="small" style="margin:2px 0"><b style="color:${sv.cor}">${sv.ic} ${sv.st}</b> · desenvolvimento ${idhClasse(p.tot)} · ${d>=0?'+':'−'}${Math.abs(d*1000).toFixed(0)} milésimos no ano · ${all>=0?'+':'−'}${Math.abs(all*1000).toFixed(0)} desde o início</p>
  ${idhBar(p.tot)}
  <p class="small" style="margin:6px 0"><b>Diagnóstico:</b> ${sv.fala}</p>
  <div class="grid2 small mono" style="margin-top:4px"><span>Saúde ${idhFmt(p.s)} (${f1(p.e0)} anos de vida)</span><span>Educação ${idhFmt(p.e)} (${f1(p.mys)} anos de estudo)</span><span>Renda ${idhFmt(p.r)}</span></div>
  <p class="small mute" style="margin:4px 0 0">Legenda: o IDH vai de 0 a 1 e é uma média geométrica, então um pilar muito fraco puxa tudo para baixo. Saúde e educação demoram anos para responder. "Em alerta" aparece quando o índice está baixo ou caindo rápido.</p></div>`;
}
const _dsh42=dash;dash=function(){return _dsh42()+idhCard()};
const _ey42=endYear;
endYear=function(){
  const r=_ey42.apply(this,arguments);
  try{ihInit();const I=S.ih,ed=S.idx&&S.idx.educ!=null?S.idx.educ:NEU;
    I.mys=clamp(I.mys+.07+(ed-NEU)*.004,0,15);I.eys=clamp(I.eys+((15.6+(ed-NEU)*.06)-I.eys)*.12,0,18);
    const p=idhParts();I.h.push({y:S.year,v:p.tot});if(I.h.length>80)I.h.shift();
  }catch(e){}
  return r;
};
UFLAYERS.push(['idh','IDH']);
const _uv42=ufVal;ufVal=function(u,m){if(m==='idh')return idhmUF(u)*100;return _uv42(u,m)};
const _uc42=ufColor;ufColor=function(u,m){if(m==='idh'){const t=clamp((idhmUF(u)*100-50)/40,0,1);return `hsl(${Math.round(t*115)} 42% ${30+t*10}%)`}return _uc42(u,m)};
const _ucard42=ufCard;ufCard=function(u){return _ucard42(u)+`<p class="small" style="margin:4px 0">IDHM de ${u.nome}: <b class="mono">${idhFmt(idhmUF(u))}</b> (${idhClasse(idhmUF(u))})</p>`};
// conquistas e epílogo
CONQ.push(
 {id:'idh80',n:'Desenvolvimento muito alto',d:'IDH de 0,800 ou mais.',ok:()=>{try{return idhParts().tot>=.8}catch(e){return false}}},
 {id:'idhup',n:'País que melhorou',d:'Suba o IDH em 30 milésimos desde o início.',ok:()=>{try{const p=idhParts();return p.tot-S.ih.h0>=.03}catch(e){return false}}}
);
const _et42=epiTexto;
epiTexto=function(m){
  const e=_et42(m);
  try{const p=idhParts(),I=S.ih,d=p.tot-I.h0;
    e.P.splice(Math.max(1,e.P.length-2),0,`O IDH de Aurora foi de ${idhFmt(I.h0)} para ${idhFmt(p.tot)} (${d>=0?'+':'−'}${Math.abs(d*1000).toFixed(0)} milésimos), ${idhClasse(p.tot)}. ${d<0?'Para quem vive no país, a vida piorou, mesmo que as planilhas digam outra coisa.':d>.03?'Saúde, educação e renda andaram juntas, o que é raro e difícil.':'O país mudou pouco para a vida das pessoas.'}`)}catch(x){}
  return e;
};
// ---------- vice / conselheiro ----------
const VICES=[
 {k:'com',nome:'Marta Quintela',lab:'Comunista',ideo:-85,foto:3,bio:'Ex-sindicalista. Quer redistribuir renda e fortalecer o Estado.',
  w:{pop:.5,elite:-.3,mil:-.3,scandal:-.5,infl:-.5,unemp:-1,ind:.3,'i.assist':1,'i.saude':.8,'i.educ':.8,'i.amb':.3,'b.assist':2,'b.saude':1.5,'b.educ':1.5,'b.def':-1,debt:-.002,cred:.1},pd:-.8,
  ok:['Isso aproxima o país do povo.','Esse é o caminho: gente antes de lucro.'],no:['Isso favorece quem já tem tudo.','Os trabalhadores vão pagar essa conta.'],mid:['Efeito pequeno. Eu cobraria mais.','Dá para ir além.']},
 {k:'lib',nome:'Rui Almeida',lab:'Liberal',ideo:70,foto:8,bio:'Ex-banqueiro. Defende mercado, juros baixos e Estado enxuto.',
  w:{pop:.3,elite:.6,treasury:.1,debt:-.01,infl:-1,cred:1,ind:.4,scandal:-.4,'b.maq':-1,'t.ren':-.6,'t.ind':-.6,'t.mer':-.6,'t.ser':-.6,'t.pes':-.6},pd:.5,
  ok:['Mercado calmo, Estado menor. Assim se cresce.','Responsável, finalmente.'],no:['Isso gasta e distorce. Vai dar problema.','Mais Estado, menos eficiência.'],mid:['Neutro para o mercado.','Dá para ser mais ousado.']},
 {k:'mil',nome:'Cel. Augusto Teixeira',lab:'Conservador-militar',ideo:55,foto:1,bio:'Ex-comandante. Valoriza ordem, segurança e hierarquia.',
  w:{pop:.3,mil:1,elite:.3,scandal:-.6,'i.seg':1,'b.seg':1.5,'b.def':1.5,unemp:-.3},pd:.4,
  ok:['A ordem agradece.','Os quartéis vão gostar.'],no:['Isso enfraquece a autoridade.','Vai dar bagunça.'],mid:['Sem impacto na segurança.','Falta firmeza.']},
 {k:'tec',nome:'Dra. Helena Ramos',lab:'Tecnocrata',ideo:0,foto:5,bio:'Economista de carreira. Decide com dados, não com bandeira.',
  w:{cred:1.2,infl:-.8,unemp:-.5,debt:-.008,'i.saude':.5,'i.educ':.7,scandal:-.7,pop:.2,elite:.1},pd:0,
  ok:['Os números sustentam isso.','Decisão baseada em evidência.'],no:['Os dados não fecham.','Isso cria um problema fiscal adiante.'],mid:['Sem muita diferença nos indicadores.','Vale testar e medir.']},
 {k:'ver',nome:'Frei Tomás Aragão',lab:'Ambientalista e comunitário',ideo:-45,foto:10,bio:'Religioso de base. Defende meio ambiente, comunidades e os mais pobres.',
  w:{'i.amb':1.5,'b.amb':2,pop:.3,mining:-.3,'i.saude':.4,'i.assist':.6,scandal:-.5,ind:-.1},pd:-.3,
  ok:['Cuida da casa comum e dos pobres.','Bom para as futuras gerações.'],no:['Isso cobra um preço da natureza e do povo.','Curto prazo demais.'],mid:['Nem ajuda nem atrapalha o meio ambiente.','Pode ser melhor.']},
 {k:'pop',nome:'Zé Lacerda',lab:'Populista',ideo:10,foto:6,bio:'Ex-radialista. Fala a língua da rua e vive de aprovação.',
  w:{pop:1.5,unemp:-.5,scandal:-.2,infl:-.3,treasury:.02},pd:0,
  ok:['O povo vai adorar!','Isso dá voto.'],no:['Impopular. Evite.','Não dá palanque.'],mid:['Não aparece no noticiário.','Precisa de um gesto maior.']}
];
const TV={presidencialismo:'Vice-presidente',parlamentarismo:'Vice-primeiro-ministro',ditadura:'Conselheiro do regime',monarquia:'Chanceler',aristocracia:'Conselheiro do Senado'};
const viceOf=()=>S&&S.vice?VICES.find(v=>v.k===S.vice.k):null;
function viceScore(r,V){
  let sc=0,best=null,bm=0;
  Object.keys(r.d).forEach(k=>{const w=V.w[k];if(!w)return;const x=r.d[k]*w*(k==='treasury'?.2:k==='debt'?.2:1);sc+=x;if(Math.abs(x)>bm){bm=Math.abs(x);best=k}});
  sc+=(r.dx||0)*V.pd;return {sc,best};
}
function viceReact(r){
  const V=viceOf();if(!V||!r)return '';
  const {sc,best}=viceScore(r,V),pool=sc>1?V.ok:sc<-1?V.no:V.mid,cls=sc>1?'up':sc<-1?'dn':'mute',tx=pool[Math.abs(Math.round(sc*7))%pool.length];
  const why=best&&LBL[best]?` (sobre ${LBL[best][0].toLowerCase()})`:'';
  return `<span class="small ${cls}" style="display:block;font-weight:400;margin-top:2px">${V.nome.split(' ')[0]} (${V.lab.toLowerCase()}): "${tx}"${why}</span>`;
}
// ---------- observador: efeitos em cadeia ----------
const CHAIN={
 treasury:[1,'mais caixa dá folga para investir no ano que vem'],'treasury-':[0,'menos caixa aperta o orçamento e pode obrigar a cortar ou pedir dinheiro emprestado'],
 unemp:[0,'mais desemprego derruba a popularidade e a arrecadação'],'unemp-':[1,'mais emprego sobe a renda, a arrecadação e a popularidade'],
 infl:[0,'inflação alta corrói o salário e a aprovação'],'infl-':[1,'inflação menor devolve poder de compra e confiança'],
 scandal:[0,'escândalo alimenta a oposição e o risco de impeachment ou queda'],'scandal-':[1,'menos escândalo reduz o risco político'],
 mil:[1,'quartéis satisfeitos diminuem o risco de golpe'],'mil-':[0,'militares descontentes aumentam o risco de golpe'],
 elite:[1,'a elite satisfeita facilita financiamento e votações no Congresso'],'elite-':[0,'a elite irritada dificulta o Congresso e o crédito'],
 pop:[1,'mais popularidade dá força nas votações e na reeleição'],'pop-':[0,'menos popularidade enfraquece o governo e abre espaço a protestos'],
 cred:[1,'mais credibilidade baixa os juros da dívida'],'cred-':[0,'menos credibilidade encarece os juros e afasta investimento'],
 'i.saude':[1,'mais saúde aumenta a expectativa de vida e, em anos, o IDH'],'i.educ':[1,'educação sobe o IDH e a produtividade, mas só dá resultado em anos'],
 'i.saude-':[0,'menos saúde derruba o IDH e a popularidade nos estados mais pobres'],'i.educ-':[0,'menos educação trava a renda e o IDH a longo prazo'],
 ind:[1,'indústria maior gera emprego, exportação e arrecadação'],'ind-':[0,'menos indústria perde emprego e comércio exterior'],
 debt:[0,'dívida maior pesa nos juros dos próximos anos'],'debt-':[1,'dívida menor abre espaço no orçamento futuro']
};
function chainFor(r){
  const out=[];const ks=Object.keys(r.d).map(k=>({k,v:r.d[k],m:k==='treasury'||k==='debt'?Math.abs(r.d[k])/6:Math.abs(r.d[k])})).filter(x=>x.m>=.3).sort((a,b)=>b.m-a.m);
  for(const x of ks){const key=(CHAIN[x.k]&&x.v>0?x.k:(CHAIN[x.k+'-']&&x.v<0?x.k+'-':null));if(!key)continue;out.push(CHAIN[key][1]);if(out.length>=2)break}
  if(Math.abs(r.dx||0)>=.6)out.push('a ideologia do partido se move, mudando quem apoia você');
  return out;
}
function obsHtml(r){
  if(!r)return '';const ch=chainFor(r);if(!ch.length)return '';
  return `<span class="small mute" style="display:block;font-weight:400;margin-top:2px">Seu Pombo observa: ${ch.join('; e ')}.</span>`;
}
const DC=new WeakMap();
const _dry42=dry;
dry=function(fn){const c=DC.get(fn);if(c&&c.y===S.year&&c.t===S.treasury&&c.s===S.pop&&c.d===S.day)return c.r;const r=_dry42(fn);try{DC.set(fn,{y:S.year,t:S.treasury,s:S.pop,d:S.day,r})}catch(e){}return r};
const _lh42=legendHtml;
legendHtml=function(fn){
  const h=_lh42(fn);if(!S||S.guia===false||typeof fn!=='function')return h;
  let r=null;try{r=dry(fn)}catch(e){}
  return h+viceReact(r)+obsHtml(r);
};
// ---------- painel do vice ----------
const ADV=[
 {id:'des',cond:()=>S.unemp>9,sev:.9,t:{com:'O desemprego passa de 9%. Trabalhador sem emprego não é número, é família sem comida.',lib:'Desemprego alto: falta investimento privado. Reduza a burocracia e o custo de contratar.',mil:'O desemprego alimenta a violência. Jovem sem trabalho vira problema de segurança.',tec:'Desemprego acima de 9% pede política de renda e crédito para pequenas empresas.',ver:'Há emprego verde a gerar: reflorestamento, saneamento, energia limpa.',pop:'O povo está sem emprego e sem paciência. Anuncie algo agora.'}},
 {id:'inf',cond:()=>S.infl>6,sev:.9,t:{com:'A inflação come o salário. Congele preços da cesta básica e proteja a renda.',lib:'Inflação alta: o remédio é juro e corte de gasto. Sem isso, a conta sobe.',mil:'Inflação desorganiza o país. Ordem fiscal já.',tec:'Inflação acima da meta: sinalize compromisso fiscal e deixe o Banco Central agir.',ver:'O preço dos alimentos sobe com a seca. Pense em reservas e produção local.',pop:'O supermercado virou o novo adversário do governo.'}},
 {id:'div',cond:()=>S.debt/S.pib>.9,sev:.8,t:{com:'A dívida cobra juros dos pobres. Taxe grandes fortunas antes de cortar escola.',lib:'A dívida passa de 90% do PIB. Privatize e corte gasto antes que os credores cortem o país.',mil:'Dívida alta é fragilidade nacional. Pense em soberania.',tec:'Dívida acima de 90% do PIB limita tudo. Plano plurianual de ajuste, e já.',ver:'Dívida cara pesa mais sobre as próximas gerações.',pop:'Ninguém entende dívida, mas todo mundo sente imposto e corte.'}},
 {id:'pop',cond:()=>S.pop<40,sev:1,t:{com:'O povo está distante. Volte às bases: escute os sindicatos e os movimentos.',lib:'Baixa popularidade tira capital político. Entregue resultados rápidos que o mercado aplauda.',mil:'Sem apoio popular, o governo fica refém dos quartéis e do Congresso. Cuidado.',tec:'Popularidade em queda: identifique a causa (preços, emprego, serviços) antes de reagir.',ver:'Falta conexão com as comunidades. Visite os estados mais afetados.',pop:'Popularidade baixa: faça uma obra, um comício, qualquer coisa!'}},
 {id:'esc',cond:()=>S.scandal>50,sev:.85,t:{com:'Escândalo mina a esquerda. Mostre transparência para a base.',lib:'Escândalos afastam investidores. Limpe a casa.',mil:'Corrupção é falta de disciplina. Demita e puna.',tec:'Escândalo em nível alto aumenta o risco político. Publique os dados.',ver:'A confiança se perde. Convoque a sociedade civil.',pop:'O noticiário só fala do escândalo. Mude a pauta.'}},
 {id:'sau',cond:()=>S.idx.saude<NEU-8,sev:.7,t:{com:'A saúde está sucateada. O povo pobre depende dela.',lib:'Saúde com gestão eficiente: parcerias e metas, mais que mais dinheiro.',mil:'Hospital público sem capacidade pesa na ordem em tempo de crise.',tec:'Saúde abaixo do padrão derruba o IDH. Um pilar fraco puxa os três.',ver:'Saneamento e água limpa são saúde também.',pop:'Fila de hospital é notícia ruim todo dia.'}},
 {id:'edu',cond:()=>S.idx.educ<NEU-8,sev:.7,t:{com:'Sem educação pública forte não há futuro para os filhos dos pobres.',lib:'Educação precisa de avaliação, autonomia e vouchers para competir.',mil:'Escola com disciplina e mérito forma cidadãos.',tec:'Educação demora uma geração para render, mas pesa no IDH desde cedo.',ver:'Escola em tempo integral e educação ambiental mudam a cultura.',pop:'Escola boa dá voto em dez anos, só.'}},
 {id:'seg',cond:()=>S.idx.seg<NEU-8,sev:.7,t:{com:'Segurança é prevenção: emprego, escola e inclusão.',lib:'Segurança é função essencial do Estado. Invista e cobre resultados.',mil:'A segurança está frágil. É hora de reforçar polícia e inteligência.',tec:'Indicadores de segurança caem. Use dados para focar onde há crime.',ver:'Território seguro depende de comunidades fortes.',pop:'Medo de violência dá a pior das notícias.'}},
 {id:'cai',cond:()=>S.treasury<0,sev:.9,t:{com:'Caixa negativo. Cobre de quem tem mais, antes de cortar de quem não tem.',lib:'Caixa no vermelho: corte gasto e privatize o que for possível.',mil:'Sem caixa, o Estado não paga quem o defende.',tec:'Caixa negativo exige plano de ajuste hoje, antes dos juros subirem.',ver:'Cortar no meio ambiente custa mais caro depois.',pop:'Sem caixa, sem obra, sem aplauso.'}},
 {id:'mil',cond:()=>S.mil<38,sev:.8,t:{com:'Quartéis inquietos: não alimente a tentação do golpe.',lib:'Instituições fortes evitam aventuras. Diálogo com as Forças.',mil:'Os quartéis estão descontentes. Cuidado com o que pode vir da caserna.',tec:'Lealdade militar baixa aumenta o risco de ruptura. Cuide.',ver:'A democracia precisa dos quartéis dentro do quartel.',pop:'Militar bravo é manchete ruim.'}}
];
function viceAdvice(){
  const V=viceOf();if(!V)return null;
  const wt={com:{des:1.2,inf:1,pop:.8,esc:.8,sau:1.3,edu:1.3},lib:{div:1.5,inf:1.2,cai:1.4,esc:1},mil:{seg:1.5,mil:1.4,esc:1.1},tec:{div:1.1,inf:1.1,des:1,sau:1.1,edu:1.1},ver:{sau:1.1,edu:1.1,des:.9},pop:{pop:1.6,des:1.3,inf:1.2}}[V.k]||{};
  let best=null,bs=0;
  ADV.forEach(a=>{let ok=false;try{ok=a.cond()}catch(e){}if(!ok)return;const s=a.sev*(wt[a.id]||1);if(s>bs){bs=s;best=a}});
  return best?best.t[V.k]:null;
}
function viceCard(){
  const V=viceOf();if(!V||!S.vice)return '';
  const adv=viceAdvice()||'No momento, nada me tira o sono. Siga com cuidado e olhe o IDH.';
  return `<div class="panel pombo"><div style="flex:none">${avatarSvg(V.foto,46)}</div><div style="flex:1"><p class="small" style="margin:0"><b>${V.nome}</b> <span class="mute">${TV[S.regime]||'Conselheiro'} · ${V.lab} · confiança ${f0(S.vice.lea)}%</span></p><p class="small" style="margin:4px 0 0">"${adv}"</p></div></div>`;
}
const _dsh42b=dash;dash=function(){return viceCard()+_dsh42b()};
// escolha inicial
const _ng42=newGame;
newGame=function(regime,pt){
  const r=_ng42.apply(this,arguments);
  const eff={com:()=>{S.pop=clamp(S.pop+1,0,100);S.elite=clamp(S.elite-2,0,100)},lib:()=>{S.elite=clamp(S.elite+3,0,100);S.pop=clamp(S.pop-1,0,100)},mil:()=>{S.mil=clamp(S.mil+4,0,100)},tec:()=>{S.cred=clamp((S.cred??70)+4,0,100)},ver:()=>{S.idx.amb=(S.idx.amb||NEU)+4},pop:()=>{S.pop=clamp(S.pop+3,0,100);S.scandal=(S.scandal||0)+1}};
  modal({kind:'evento',ev:{ic:'estrela',t:`Escolha seu ${TV[regime]||'conselheiro'}`,txt:'Ele (ou ela) aconselha com a lente da própria ideologia, reage às suas decisões e pode romper com você se o governo for contra tudo o que defende. Não existe escolha errada: cada um enxerga o país por um ângulo.',
    op:VICES.map(v=>({t:`${v.nome} · ${v.lab}. ${v.bio}`,f:()=>{S.vice={k:v.k,lea:70,since:S.year};try{eff[v.k]()}catch(e){}addLog(`${v.nome} (${v.lab}) é o seu ${TV[S.regime]||'conselheiro'}.`,'e')}}))}});
  return r;
};
// confiança do vice ao longo dos anos
const _ey42b=endYear;
endYear=function(){
  const r=_ey42b.apply(this,arguments);
  try{if(S.vice&&S.party&&!S.over){const V=viceOf(),al=1-Math.abs(S.party.ideo-V.ideo)/100;S.vice.lea=clamp(S.vice.lea+(al-.45)*8+rnd(-2,2),0,100);
    if(S.vice.lea<22&&!S.vice.rompeu&&!S.modals.some(m=>m.kind==='apuracao'||m.kind==='fim')){
      S.vice.rompeu=1;
      modal({kind:'evento',ev:{ic:'papel',t:`${V.nome} ameaça romper com você`,txt:`${V.lab} e distante de onde o governo foi parar. Nos bastidores, ${V.nome.split(' ')[0]} conversa com a oposição.`,op:[
        {t:'Ouvir as demandas e ceder uma pauta',f:()=>{S.vice.lea=clamp(S.vice.lea+25,0,100);S.vice.rompeu=0;if(V.pd<0)ideoAct(-4,'Cedeu ao vice');else if(V.pd>0)ideoAct(4,'Cedeu ao vice')}},
        {t:'Trocar de vice',f:()=>{const o=VICES.filter(v=>v.k!==V.k)[Math.floor(Math.random()*5)];S.vice={k:o.k,lea:55,since:S.year};S.pop=clamp(S.pop-2,0,100);addLog(`${o.nome} (${o.lab}) assume como novo conselheiro.`,'e')}},
        {t:'Manter e esperar passar',f:()=>{S.vice.lea=clamp(S.vice.lea-6,0,100);S.scandal=(S.scandal||0)+3}}]}});
    }}}catch(e){}
  return r;
};
render();
// ===== V28: construções no mapa 3D conforme os indicadores =====
const BT=[['sau','Hospital'],['edu','Escola'],['ind','Fábrica'],['infra','Torre']];
function m3Slots(g,sig){
  if(g.slots)return g.slots;
  const ring=g.rings.slice().sort((a,b)=>b.area-a.area)[0],xs=ring.map(p=>p[0]),ys=ring.map(p=>p[1]);
  const x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
  let seed=hs(sig)||12345;const rnd_=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
  const inside=(x,y)=>{let ins=false;for(let a=0,b=ring.length-1;a<ring.length;b=a++){const pa=ring[a],pb=ring[b];if((pa[1]>y)!==(pb[1]>y)&&x<(pb[0]-pa[0])*(y-pa[1])/(pb[1]-pa[1])+pa[0])ins=!ins}return ins};
  const out=[],gap=Math.max(5,Math.min(x1-x0,y1-y0)/6);
  for(let i=0;i<600&&out.length<16;i++){
    const x=x0+rnd_()*(x1-x0),y=y0+rnd_()*(y1-y0);
    if(!inside(x,y)||!inside(x+2,y+2)||!inside(x-2,y-2))continue;
    if(Math.hypot(x-g.gx,y-g.gy)<5)continue;
    if(out.some(o=>Math.hypot(o.x-x,o.y-y)<gap))continue;
    out.push({x,y});
  }
  return g.slots=out;
}
function m3Box(ctx,P,x,z,s,z0,z1,col,o){
  const {cyw,syw,cp,L}=o,sq=[[-1,-1],[1,-1],[1,1],[-1,1]].map(q=>[x+q[0]*s/2,z+q[1]*s/2]);
  for(let i=0;i<4;i++){const p=sq[i],q=sq[(i+1)%4],dx=q[0]-p[0],dz=q[1]-p[1],l=Math.hypot(dx,dz),nx=dz/l,nz=-dx/l;if((nx*syw+nz*cyw)*cp<.01)continue;
    const a=P(p[0],p[1],z0),b=P(q[0],q[1],z0),c=P(q[0],q[1],z1),d=P(p[0],p[1],z1);ctx.fillStyle=m3Sh(col,.5+.45*Math.max(0,nx*L[0]+nz*L[1]));ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.lineTo(c[0],c[1]);ctx.lineTo(d[0],d[1]);ctx.closePath();ctx.fill()}
  ctx.fillStyle=m3Sh(col,1.12);ctx.beginPath();sq.forEach((p,i)=>{const q=P(p[0],p[1],z1);i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1])});ctx.closePath();ctx.fill();
}
function m3Build(ctx,P,u,g,h,t,o){
  const slots=m3Slots(g,u.sig);if(!slots.length)return;
  M3.seen=M3.seen||{};M3.bt=M3.bt||{};const first=!M3.seen[u.sig];
  const cnt=BT.map(([k])=>clamp(Math.round((((u[k]??50)-30)/17)),0,4));
  // hospitais, escolas, fábricas, torres: o slot i é do tipo i%4
  slots.forEach((sl,i)=>{
    const t4=i%4,idx=(i/4)|0;if(idx>=cnt[t4])return;
    const key=u.sig+i;if(M3.bt[key]==null)M3.bt[key]={born:first?-9999:t,g:first?1:0};
    const b=M3.bt[key];b.g=Math.min(1,b.g+.04);const gr=b.g,age=t-b.born;
    const fl=age<2200?1-age/2200:0;
    const x=sl.x,z=sl.y,sz=3.4;
    if(t4===0){m3Box(ctx,P,x,z,sz,h,h+4*gr,[240,240,240],o);const q=P(x,z,h+4*gr+.1);ctx.fillStyle='#d33';ctx.fillRect(q[0]-1.8,q[1]-.5,3.6,1.1);ctx.fillRect(q[0]-.5,q[1]-1.8,1.1,3.6)}
    else if(t4===1){m3Box(ctx,P,x,z,sz,h,h+3*gr,[236,196,90],o);const a=P(x,z,h+3*gr+2.4*gr);const bs=[[-1,-1],[1,-1],[1,1],[-1,1]].map(q=>P(x+q[0]*sz/2,z+q[1]*sz/2,h+3*gr));ctx.fillStyle=m3Sh([200,80,60],.95);ctx.beginPath();ctx.moveTo(bs[0][0],bs[0][1]);ctx.lineTo(a[0],a[1]);ctx.lineTo(bs[1][0],bs[1][1]);ctx.lineTo(bs[2][0],bs[2][1]);ctx.closePath();ctx.fill();ctx.beginPath();ctx.moveTo(bs[2][0],bs[2][1]);ctx.lineTo(a[0],a[1]);ctx.lineTo(bs[3][0],bs[3][1]);ctx.lineTo(bs[0][0],bs[0][1]);ctx.closePath();ctx.fillStyle=m3Sh([170,60,50],.9);ctx.fill()}
    else if(t4===2){m3Box(ctx,P,x,z,sz+1,h,h+3*gr,[150,160,168],o);m3Box(ctx,P,x+1,z-1,1.2,h+3*gr,h+7*gr,[90,95,100],o);if(gr>.9){const q=P(x+1,z-1,h+7.5+((t/60)%8)*.5);ctx.fillStyle='rgba(220,220,220,'+(.5-((t/60)%8)*.06)+')';ctx.beginPath();ctx.arc(q[0],q[1],2+((t/60)%8)*.35,0,6.3);ctx.fill()}}
    else{m3Box(ctx,P,x,z,1,h,h+8*gr,[200,200,210],o);if(gr>.9&&Math.sin(t/300+i)>0){const q=P(x,z,h+8.6);ctx.fillStyle='#ff5a4a';ctx.beginPath();ctx.arc(q[0],q[1],1.8,0,6.3);ctx.fill()}}
    if(fl>0){const q=P(x,z,h+2);ctx.strokeStyle=`rgba(255,235,120,${fl})`;ctx.lineWidth=2;ctx.beginPath();ctx.arc(q[0],q[1],(1-fl)*14*o.sc/2+4,0,6.3);ctx.stroke()}
  });
  M3.seen[u.sig]=true;
}
render();
// ===== V29: Relatório do Pombo — análise real do governo =====
const TXN={ind:'imposto sobre a indústria',com:'imposto sobre vendas',serv:'imposto sobre serviços',fin:'imposto sobre o setor financeiro',agro:'imposto do agro',corp:'imposto sobre o lucro das empresas',folha:'encargos sobre a folha',exempt:'faixa de isenção do IR',top:'alíquota máxima do IR',div:'imposto sobre dividendos'};
function anSnap(){
  ihInit();let p;try{p=idhParts()}catch(e){p={tot:.78,e0:76,mys:8.1}}
  return {y:S.year,pib:S.pib,g:S.growth,pop:S.pop,infl:S.infl,un:S.unemp,dp:S.debt/S.pib*100,cred:S.cred??70,esc:S.scandal||0,mil:S.mil,el:S.elite,tre:S.treasury,idh:p.tot,e0:p.e0,mys:p.mys,bud:{...S.budget},tx:{...S.tx},grp:{...S.grp},idx:{...S.idx},mood:S.mood||50};
}
function anInit(){if(!S.an)S.an={s0:anSnap(),h:[]}}
const _ey44=endYear;
endYear=function(){const r=_ey44.apply(this,arguments);try{anInit();S.an.h.push(anSnap());if(S.an.h.length>40)S.an.h.shift()}catch(e){}return r};
const _ng44=newGame;newGame=function(){const r=_ng44.apply(this,arguments);try{S.an=null;anInit()}catch(e){}return r};
// ---------- helpers ----------
const sgn=(v,d=1)=>(v>=0?'+':'−')+Math.abs(v).toFixed(d).replace('.',',');
const A1=(a,b,good,d=1,u='')=>{const dv=b-a,ok=Math.abs(dv)<(d===0?.5:Math.pow(10,-d)*1.5)?0:(dv>0?1:-1)*(good?1:-1);return `<span class="mono">${a.toFixed(d).replace('.',',')}${u} → <b style="color:${ok>0?'#58b88a':ok<0?'#e55':'inherit'}">${b.toFixed(d).replace('.',',')}${u}</b></span>`};
function anNota(c,s0,p){
  const econ=clamp((S.growth-2)*4+(8-S.unemp)*1.5+(4.5-S.infl)*2.5,-20,20);
  const soc=clamp((p.tot-s0.idh)*1000*.9+(S.pop-50)*.3,-20,20);
  const fisc=clamp((76-S.debt/S.pib*100)*.4+((S.cred??70)-70)*.15+(S.treasury>0?3:-8),-15,15);
  const inst=clamp(-((S.scandal||0)-30)*.15-(riscos().golpe>20?8:0)-(riscos().rev>30?6:0),-15,10);
  const sc=clamp(50+econ+soc+fisc+inst,0,100);
  return {sc,econ,soc,fisc,inst};
}
function anLabel(sc){return sc>=75?'Excelente':sc>=60?'Bom':sc>=45?'Regular':sc>=30?'Ruim':'Crítico'}
const EFEITO_UP={saude:'mais atendimento, menos mortes evitáveis e, em anos, expectativa de vida maior',educ:'mais anos de estudo, mais produtividade e IDH maior, mas só em anos',assist:'menos fome e pobreza, mais consumo nas cidades pequenas',previd:'aposentados com benefício em dia, mas pressão crescente sobre a dívida',def:'militares satisfeitos e menor risco de golpe',seg:'menos violência, principalmente entre jovens',infra:'logística melhor, mais crescimento e emprego nas regiões atendidas',ind:'indústria e ciência mais fortes, mais emprego qualificado e exportação',amb:'menos desmatamento e dano da mineração',pessoal:'serviço público mais eficiente, ou ao menos servidores mais satisfeitos'};
function anCausa(s0){
  const out=[];
  CATS.forEach(c=>{
    const a=s0.bud[c.k],b=S.budget[c.k],d=b-a;if(Math.abs(d)<.12)return;
    const up=d>0;let obs='';
    try{
      if(c.k==='saude')obs=`A expectativa de vida foi de ${s0.e0.toFixed(1).replace('.',',')} para ${lifeExp().toFixed(1).replace('.',',')} anos.`;
      else if(c.k==='educ'){const ih=idhParts();obs=`Os anos médios de estudo foram de ${s0.mys.toFixed(1).replace('.',',')} para ${ih.mys.toFixed(1).replace('.',',')}.`}
      else if(c.k==='assist')obs=`Famílias de baixa renda: humor de ${f0(s0.grp.vuln)} para ${f0(S.grp.vuln)}.`;
      else if(c.k==='previd')obs=`Aposentados: humor de ${f0(s0.grp.apos)} para ${f0(S.grp.apos)}. Dívida/PIB: ${f0(s0.dp)}% → ${f0(S.debt/S.pib*100)}%.`;
      else if(c.k==='def')obs=`Lealdade militar: ${f0(s0.mil)} → ${f0(S.mil)}.`;
      else if(c.k==='seg')obs=`Índice de segurança: ${f0(s0.idx.seg||NEU)} → ${f0(S.idx.seg||NEU)}.`;
      else if(c.k==='infra')obs=`Índice de infraestrutura: ${f0(s0.idx.infra||NEU)} → ${f0(S.idx.infra||NEU)}; crescimento atual ${S.growth.toFixed(1).replace('.',',')}% a.a.`;
      else if(c.k==='ind')obs=`Desemprego: ${s0.un.toFixed(1).replace('.',',')}% → ${S.unemp.toFixed(1).replace('.',',')}%.`;
      else if(c.k==='amb')obs=`Ambientalistas: humor ${f0(s0.grp.amb)} → ${f0(S.grp.amb)}.`;
      else if(c.k==='pessoal')obs=`Servidores: humor ${f0(s0.grp.serv)} → ${f0(S.grp.serv)}.`;
    }catch(e){}
    out.push({w:Math.abs(d),h:`<p class="small" style="margin:6px 0"><b>${c.k==='previd'?'A despesa com':up?'Você aumentou':'Você reduziu'} ${c.nome.split(' (')[0]}${c.k==='previd'?' mudou':''}</b> de ${a.toFixed(1).replace('.',',')}% para ${b.toFixed(1).replace('.',',')}% do PIB. ${up?`O que isso costuma gerar: ${EFEITO_UP[c.k]||'efeitos locais'}.${c.k==='previd'?' (Ela cresce sozinha com o envelhecimento da população.)':''}`:`O que isso costuma gerar: ${c.corte}`} ${obs?`<span class="mute">No jogo: ${obs}</span>`:''}</p>`});
  });
  Object.keys(S.tx).forEach(k=>{const a=s0.tx[k],b=S.tx[k];if(a==null||TXN[k]==null)return;const d=b-a;if(Math.abs(d)<.5)return;
    const up=d>0;out.push({w:Math.abs(d)/8,h:`<p class="small" style="margin:6px 0"><b>${up?'Você aumentou':'Você reduziu'}: ${TXN[k]}</b>, de ${a.toFixed(1).replace('.',',')} para ${b.toFixed(1).replace('.',',')}. ${k==='exempt'?(up?'Menos gente paga IR: trabalhadores e classe média agradecem; a arrecadação cai.':'Mais gente passa a pagar IR: sobe a arrecadação, mas trabalhadores e classe média reclamam.'):up?'A arrecadação sobe no curto prazo, mas pressiona preços, lucros ou empregos do setor.':'O setor respira e investe mais, mas a arrecadação diminui.'}</p>`});
  });
  out.sort((a,b)=>b.w-a.w);return out.slice(0,5).map(x=>x.h).join('');
}
function anGrupos(s0){
  const rows=GP.map(g=>({g,now:S.grp[g.k],d:S.grp[g.k]-s0.grp[g.k],why:(S.grpWhy[g.k]||[]).slice(0,2)}));
  const lose=rows.slice().sort((a,b)=>a.d-b.d).slice(0,3),win=rows.slice().sort((a,b)=>b.d-a.d).slice(0,3);
  const line=r=>`<div class="small" style="margin:4px 0"><b>${r.g.n}</b>: humor ${f0(r.now)}/100 (${sgn(r.d,0)} desde o início).${r.why.length?` Motivo principal: ${r.why.map(w=>REASONS[w[0]]||w[0]).join(', ')}.`:''}</div>`;
  return `<p class="small" style="margin:4px 0 2px"><b>Quem mais ganhou</b></p>${win.map(line).join('')}<p class="small" style="margin:8px 0 2px"><b>Quem mais perdeu</b></p>${lose.map(line).join('')}`;
}
function anMapa(){
  const L=S.ufs.map(u=>({u,i:idhmUF(u),h:ufVal(u,'pop')})).sort((a,b)=>a.i-b.i),lo=L[0],hi=L[L.length-1],bad=L.filter(x=>x.h<35).slice(0,4);
  return `<p class="small" style="margin:4px 0">Melhor IDHM: <b>${hi.u.nome}</b> (${idhFmt(hi.i)}). Pior: <b>${lo.u.nome}</b> (${idhFmt(lo.i)}). Diferença de ${((hi.i-lo.i)*1000).toFixed(0)} milésimos entre o topo e o fundo: ${(hi.i-lo.i)>.15?'um país muito desigual por dentro':(hi.i-lo.i)>.1?'desigualdade regional relevante':'diferença moderada'}.</p>${bad.length?`<p class="small" style="margin:4px 0">Estados com humor muito baixo: <b>${bad.map(x=>x.u.sig).join(', ')}</b>. É onde protestos tendem a começar.</p>`:''}`;
}
function anRiscos(){
  const r=[],rk=riscos();
  if(rk.golpe>=12)r.push(`Risco de golpe: ${f0(rk.golpe*.6)}% ao ano (militares em ${f0(S.mil)}/100${(S.scandal||0)>40?', escândalos pesando':''}).`);
  if(rk.rev>=25)r.push(`Revolta popular em ${f0(S.revolta||0)}/100. Se chegar a 100, as ruas tomam o poder.`);
  if(S.debt/S.pib>.9)r.push(`Dívida em ${f0(S.debt/S.pib*100)}% do PIB: juros altos e pouco espaço para investir.`);
  if(S.treasury<0)r.push(`Caixa negativo (${f0(S.treasury)} bi): o governo se financia com dívida.`);
  if(S.infl>7)r.push(`Inflação de ${S.infl.toFixed(1).replace('.',',')}%: corrói salários e aprovação.`);
  if(S.unemp>10)r.push(`Desemprego de ${S.unemp.toFixed(1).replace('.',',')}%: pressiona popularidade e arrecadação.`);
  if(S.vice&&S.vice.lea<35)r.push(`Seu ${TV[S.regime]||'conselheiro'} está com confiança de ${f0(S.vice.lea)}%: pode romper.`);
  return r.length?r.map(x=>`<p class="small" style="margin:3px 0">• ${x}</p>`).join(''):'<p class="small mute" style="margin:3px 0">Nenhum risco crítico no momento.</p>';
}
function anAcoes(p){
  const a=[];
  const pil=[['saúde',p.s,'Aumente a verba de Saúde no Gabinete e preserve o saneamento.'],['educação',p.e,'Eleve a verba de Educação e mantenha por anos: ela é o pilar mais lento.'],['renda',p.r,'Estimule emprego e indústria (Infraestrutura e Indústria no orçamento).']].sort((x,y)=>x[1]-y[1]);
  if(S.treasury<0)a.push('Caixa no vermelho: reduza gasto ou aumente arrecadação antes de qualquer nova despesa.');
  if(S.infl>7)a.push('Inflação alta: segure gasto e confira os juros do Banco Central.');
  if(S.unemp>9)a.push('Desemprego alto: priorize Indústria, Infraestrutura e crédito às empresas.');
  if(S.pop<40)a.push('Popularidade baixa: algum grupo grande está insatisfeito. Veja "Quem mais perdeu" acima.');
  if(pil[0][1]<.7)a.push(`O pilar mais fraco do IDH é ${pil[0][0]}. ${pil[0][2]}`);
  if((S.scandal||0)>45)a.push('Escândalo alto: o risco político cresce. Evite decisões que gerem mais escândalo.');
  if(!a.length)a.push('O quadro está estável. Aproveite para investir em saúde e educação, que dão frutos lentos, e mantenha o caixa positivo.');
  return a.slice(0,4).map(x=>`<p class="small" style="margin:3px 0">• ${x}</p>`).join('');
}
function anHtml(){
  anInit();const s0=S.an.s0,prev=S.an.h.length?S.an.h[S.an.h.length-1]:s0,p=idhParts(),nt=anNota(null,s0,p),anos=S.year-s0.y;
  const dp=S.debt/S.pib*100;
  const comp=(n,v,max)=>`<div class="small" style="display:flex;justify-content:space-between"><span>${n}</span><b class="mono" style="color:${v>2?'#58b88a':v<-2?'#e55':'inherit'}">${sgn(v,0)}</b></div>`;
  const ideo=(S.ideoLog||[]).slice(0,4).map(l=>`<div class="small" style="margin:3px 0"><span class="mono mute">${l.y}</span> ${l.t}</div>`).join('');
  return `<div class="modal" role="dialog" aria-modal="true"><div><div class="body gbox" style="max-height:88vh;overflow:auto"><div class="pombo">${pomboSvg(52)}<div><h2 style="margin:0">Relatório do Seu Pombo</h2><p class="small mute" style="margin:0">${S.year} · ${anos} ano${anos===1?'':'s'} de governo</p></div></div>
  <div class="panel" style="margin:8px 0"><div class="row" style="justify-content:space-between"><b>Nota do governo</b><span class="mono" style="font-size:24px;color:var(--gold)">${(nt.sc/10).toFixed(1).replace('.',',')}/10 · ${anLabel(nt.sc)}</span></div>
   ${comp('Economia (crescimento, emprego, preços)',nt.econ)}${comp('Vida das pessoas (IDH e popularidade)',nt.soc)}${comp('Contas públicas e credibilidade',nt.fisc)}${comp('Estabilidade institucional',nt.inst)}
   <p class="small" style="margin:6px 0 0">${nt.sc>=60?'Os números sustentam um governo que está funcionando, ainda que com falhas.':nt.sc>=45?'O governo se segura, mas há pontos frágeis que podem virar crise.':'O governo está sob pressão real. Sem correções, o quadro tende a piorar.'}</p></div>
  <h3 style="margin:10px 0 2px">O que mudou</h3><div class="small" style="line-height:1.7">
   PIB: ${A1(s0.pib,S.pib,true,0)} · Crescimento: ${S.growth.toFixed(1).replace('.',',')}% a.a.<br>
   Desemprego: ${A1(s0.un,S.unemp,false,1,'%')} · Inflação: ${A1(s0.infl,S.infl,false,1,'%')}<br>
   Dívida/PIB: ${A1(s0.dp,dp,false,0,'%')} · Credibilidade: ${A1(s0.cred,S.cred??70,true,0)}<br>
   IDH: ${A1(s0.idh,p.tot,true,3)} · Expectativa de vida: ${A1(s0.e0,p.e0,true,1)} anos<br>
   Popularidade: ${A1(s0.pop,S.pop,true,0,'%')} (no último ano: ${sgn(S.pop-prev.pop,0)})</div>
  <h3 style="margin:10px 0 2px">Causa e efeito das suas decisões</h3>${anCausa(s0)||'<p class="small mute" style="margin:4px 0">Você ainda não mexeu de forma relevante no orçamento ou nos impostos. O país está em piloto automático.</p>'}
  ${ideo?`<p class="small mute" style="margin:8px 0 2px">Decisões recentes que mexeram na posição do partido:</p>${ideo}`:''}
  <h3 style="margin:10px 0 2px">Quem ganhou e quem perdeu</h3>${anGrupos(s0)}
  <h3 style="margin:10px 0 2px">O país por dentro</h3>${anMapa()}
  <h3 style="margin:10px 0 2px">Riscos</h3>${anRiscos()}
  <h3 style="margin:10px 0 2px">O que eu faria agora</h3>${anAcoes(p)}
  ${S.vice?`<p class="small mute" style="margin:8px 0 2px">Pelo olhar do seu ${TV[S.regime]||'conselheiro'} (${viceOf().lab.toLowerCase()}):</p><p class="small" style="margin:2px 0">"${viceAdvice()||'Sigo atento.'}"</p>`:''}
  <p class="small mute" style="font-style:italic;margin:10px 0">Seu Pombo: "${quip()}"</p>
  <button class="pri" data-act="close">Entendi</button></div></div></div>`;
}
A.analise=()=>{if(!S.modals.some(m=>m.kind==='analise'))S.modals.unshift({kind:'analise'})};
const _vm44=viewModal;
viewModal=function(){const m=S.modals[0];if(m&&m.kind==='analise')return anHtml();return _vm44()};
// painel principal: o Pombo passa a ter um botão de relatório
const _pp44=pomboPanel;
pomboPanel=function(txt){
  const h=_pp44(txt);
  return h.replace(/<\/div>$/,`<button data-act="analise" style="margin-left:6px;flex:none;align-self:center">Relatório</button></div>`);
};
// relatório automático ao fim de cada 4 anos de mandato (resumo do ciclo)
const _cy44=closeYear;
closeYear=function(){
  const r=_cy44.apply(this,arguments);
  try{if(S.an&&S.an.h.length&&S.an.h.length%4===0&&!S.over&&S.modals.length<4)S.modals.push({kind:'analise'})}catch(e){}
  return r;
};
render();
// ===== Campanha: Ato 1 - A Posse =====
const CP_CH={
  min:{nome:'Heitor Brandão',cargo:'ministro da Fazenda'},
  gen:{nome:'Gen. Otávio Salgado',cargo:'chefe do Estado-Maior'},
  jor:{nome:'Clarice Medeiros',cargo:'jornalista do Diário de Aurora'}
};
const CPFOCO={2026:['Economia e orçamento','Feche o ano com o caixa no azul e a inflação abaixo de 8,5%. Use Orçamento e Tributos.',()=>S.treasury>0&&S.infl<8.5],
  2027:['Congresso e Partido','Mantenha a popularidade acima de 40% e o escândalo abaixo de 30. Negocie com o Congresso.',()=>S.pop>=40&&S.scandal<30],
  2028:['Poder e Gabinete','Mantenha os militares acima de 40 e o caixa positivo. Atenção ao Estado-Maior.',()=>S.mil>=40&&S.treasury>0]};
function cpIdh(){try{return idhParts().tot}catch(e){return 0}}
function cpSnap(){return {pib:S.pib,pop:S.pop,debt:S.debt/S.pib*100,infl:S.infl,idh:cpIdh(),unemp:S.unemp}}
const cpOk=(t,o)=>modal({kind:'evento',ev:{ic:'papel',t,txt:o,op:[{t:'Seguir',f:()=>{}}]}});
function cpStart(){
  setup.regime='presidencialismo';
  if(setup.plat.length!==2)setup.plat=['estado','educ'];
  if(!setup.nome.trim())setup.nome='Partido Novo Horizonte';if(!setup.sigla.trim())setup.sigla='PNH';
  A.start();
  S.cp={ato:1,fl:{},diario:[],s0:null,fim:false};
  try{const faz=S.mins.find(m=>m.k==='faz');if(faz){faz.nome=CP_CH.min.nome;faz.g='m';faz.comp=Math.max(faz.comp,82);faz.satisf=62}}catch(e){}
  S.treasury=10;S.infl=9.5;S.debt=880;S.pop=40;S.scandal=22;S.growth=1;S.elite=48;S.mil=52;
  clampAll();S.cp.s0=cpSnap();
  addLog('Campanha, Ato 1: o governo anterior caiu em escândalo e o caixa está vazio.','bad');
  const M=CP_CH.min;
  S.modals.unshift({kind:'evento',ev:{ic:'moeda',t:`${M.nome} apresenta o plano`,txt:`${M.nome}, seu ministro da Fazenda, abre a pasta: caixa quase vazio, inflação em 9,5% e dívida em 88% do PIB. "Presidente, há três caminhos. Todos têm preço." Depois da decisão, ajuste os números de verdade em Economia: a escolha só dá o tom.`,op:[
    {t:'Ajuste duro: cortar já, o povo sofre agora e o mercado respira (caixa +, inflação -, popularidade --)',f:()=>{S.treasury+=10;S.infl-=1;S.pop-=4;S.elite+=5;S.cp.fl.min='duro';cpLog('Você escolheu o ajuste duro.')}},
    {t:'Gradualismo: cortar aos poucos e negociar (equilibrado)',f:()=>{S.treasury+=4;S.infl-=.4;S.pop-=1;S.cp.fl.min='grad';cpLog('Você escolheu o gradualismo.')}},
    {t:'Gastar para crescer: aposta no crescimento (popularidade +, dívida e inflação +)',f:()=>{S.treasury-=4;S.debt+=20;S.infl+=.8;S.pop+=4;S.cp.fl.min='gasto';cpLog('Você escolheu gastar para crescer.')}}]}});
  S.modals.unshift({kind:'texto',ic:'estrela',titulo:'ATO 1 · A POSSE',txt:`Aurora, 2026. Valdemar Prado foi seu padrinho na política: dava carona, pagava café e dizia "esse menino vai longe". Agora ele caiu num escândalo de contratos e você ocupa a cadeira dele. O caixa está vazio, a inflação sobe e ninguém confia em ninguém. Você assume com 12 cadeiras de 100 e três pessoas que vão marcar seu governo: ${CP_CH.min.nome} (Fazenda), ${CP_CH.gen.nome} (Estado-Maior) e ${CP_CH.jor.nome} (jornalista). Não há escolha errada. Há consequências, e o Sr. Mister vai mostrá-las.`});
  render();
}
function cpLog(t){S.cp.diario.push({y:S.year,t});addLog(t,'e')}
A.camp_start=cpStart;
// tela inicial: escolha de modo
let modoSel=null;
A.modo=m=>{modoSel=m;if(m==='historia')cpStart()};
A.modo_voltar=()=>{modoSel=null};
const _vs45=viewSetup;
viewSetup=function(){
  if(modoSel==='livre')return `<div class="row" style="padding:8px 0"><button data-act="modo_voltar">← Escolher outro modo</button></div>`+_vs45.apply(this,arguments);
  return `<div class="top" style="position:static;border:0"><div class="brand">MANDATO</div></div>
  <h1 class="title">Como você quer jogar?</h1>
  <button class="card" style="width:100%;text-align:left;margin-bottom:12px" data-act="modo" data-arg="historia"><div class="body"><h3>Modo História</h3><p class="small mute">Uma campanha em ordem cronológica: crise herdada, personagens fixos, decisões que voltam como consequência e um relatório do Sr. Mister no fim de cada ato. Começa pelo Ato 1, A Posse (presidencialismo, três anos).</p></div></button>
  <button class="card" style="width:100%;text-align:left" data-act="modo" data-arg="livre"><div class="body"><h3>Modo Livre</h3><p class="small mute">Você escolhe o regime, funda o partido e governa sem roteiro. Cinco regimes, cada um com mecânica própria.</p></div></button>`;
};
// painel de missão
function cpPanel(){
  if(!S||!S.cp||S.cp.fim)return '';
  const f=CPFOCO[S.year];if(!f)return '';
  const ok=f[2]();
  return `<div class="panel hi"><p class="small mute" style="margin:0">ATO ${S.year<2029?1:S.year<2032?2:3} · ${S.year} · FOCO: ${f[0].toUpperCase()}</p><p class="small" style="margin:4px 0 0">${f[1]} <b class="${ok?'up':'dn'}">${ok?'Hoje, no caminho.':'Hoje, fora da meta.'}</b></p></div>`;
}
const _d45=dash;dash=function(){return cpPanel()+_d45.apply(this,arguments)};
// marcos anuais
function cpYear(){
  const c=S.cp;if(!c||c.fim||S.over)return;
  const y=S.year,F=c.fl,M=CP_CH.min,G=CP_CH.gen,J=CP_CH.jor;
  const prevF=CPFOCO[y-1];
  if(prevF)c.diario.push({y:y-1,t:`Meta de ${y-1}: ${prevF[3]===undefined?'':''}${prevF[2]()?'cumprida':'não cumprida'}.`});
  if(y===2027){
    const ok=S.treasury>0&&S.infl<8.5;
    cpOk(`${M.nome} faz o balanço do primeiro ano`,ok?`"Fechamos no azul e a inflação cedeu, presidente. Não é milagre: é conta." Caixa ${f0(S.treasury)} bi, inflação ${f1(S.infl)}%.`:`"Não fechou, presidente. Caixa ${f0(S.treasury)} bi e inflação em ${f1(S.infl)}%. ${F.min==='gasto'?'Gastar sem arrecadar cobra a fatura.':'O ajuste não foi suficiente.'} Corrija em Economia."`);
    modal({kind:'evento',ev:{ic:'jornal',t:`${J.nome} publica um dossiê`,txt:`${J.nome} revela que um contrato da empreiteira Vasconcelos & Filhos, herdado do governo Prado, passou por gente do seu partido. Ninguém prova nada, mas o nome de Valdemar, seu padrinho, está na página 3. Ele ligou ontem: "Eu confio em você, menino." O que você faz?`,op:[
      {t:'Abrir a investigação, mesmo que atinja o padrinho (escândalo curto, elite irritada)',f:()=>{S.scandal+=4;S.pop+=3;S.elite-=4;F.jor='aliada';cpLog(`Você abriu a investigação pedida por ${J.nome}.`)}},
      {t:'Proteger o padrinho e engavetar (elite satisfeita, escândalo cresce)',f:()=>{S.elite+=4;S.scandal+=8;S.pop-=2;F.jor='hostil';cpLog(`Você engavetou o dossiê. ${J.nome} não esqueceu.`)}},
      {t:'Dar uma entrevista exclusiva (neutro)',f:()=>{S.scandal+=2;S.pop+=1;F.jor='neutra';cpLog(`Você falou com ${J.nome} em entrevista exclusiva.`)}}]}});
  }
  if(y===2028){
    if(F.jor==='hostil')modal({kind:'evento',ev:{ic:'jornal',t:`${J.nome} volta ao assunto`,txt:`Um ano depois, ${J.nome} publica a continuação do dossiê engavetado, agora com documentos. A reportagem derruba sua popularidade e anima a oposição.`,op:[{t:'Enfrentar a crise',f:()=>{S.scandal+=7;S.pop-=3;S.elite-=2;cpLog('A reportagem sobre o caso engavetado explodiu.')}}]}});
    if(F.jor==='aliada')modal({kind:'evento',ev:{ic:'jornal',t:`${J.nome} reconhece a investigação`,txt:`${J.nome} publica que o governo abriu o caso sem pressão. A imprensa passa a cobrar a oposição.`,op:[{t:'Ótimo',f:()=>{S.scandal=Math.max(0,S.scandal-5);S.pop+=2}}]}});
    modal({kind:'evento',ev:{ic:'escudo',t:`${G.nome} pede mais verba`,txt:`${G.nome} diz que o quartel está sucateado e propõe a "Operação Aurora Segura": mais verba e mais presença militar nas ruas. Há quem diga que ele conta votos em quartel. ${F.min==='duro'?'Com o ajuste, ele está especialmente irritado.':''}`,op:[
      {t:'Atender (militares satisfeitos, caixa e povo sentem)',f:()=>{S.mil+=8;S.budget.def=(S.budget.def||1)+.2;S.pop-=1;F.gen='aliado';cpLog(`Você atendeu ${G.nome}.`)}},
      {t:'Negar (militares ressentidos)',f:()=>{S.mil-=8;F.gen='rancor';cpLog(`Você negou o pedido de ${G.nome}.`)}},
      {t:'Dar a ele o Ministério da Defesa e dividir o poder',f:()=>{S.mil+=4;S.elite+=2;S.scandal+=2;F.gen='cooptado';cpLog(`Você deu um ministério a ${G.nome}.`)}}]}});
  }
  if(y===2029)cpFim();
}
function cpFim(){
  const c=S.cp,F=c.fl,a=c.s0,b=cpSnap(),G=CP_CH.gen,J=CP_CH.jor,M=CP_CH.min;
  c.ato=2;
  const d=(x,y,u)=>`${f1(x)}${u} → ${f1(y)}${u}`;
  const lin=[
    `${M.nome}: ${F.min==='duro'?'o ajuste duro custou popularidade, mas o mercado respirou':F.min==='gasto'?'gastar para crescer comprou popularidade com dívida':'o gradualismo evitou o susto e também o alívio'}.`,
    `${J.nome}: ${F.jor==='hostil'?'o dossiê engavetado voltou como crise':F.jor==='aliada'?'a investigação aberta virou crédito com a imprensa':'a entrevista manteve a relação neutra'}.`,
    `${G.nome}: ${F.gen==='aliado'?'atendido, ele é aliado, mas custa caro':F.gen==='rancor'?'negado, ele guarda rancor e conta com os quartéis':F.gen==='cooptado'?'dentro do governo, ele ganhou poder e visibilidade':'sem registro'}.`];
  modal({kind:'texto',ic:'estrela',titulo:'FIM DO ATO 1 · A POSSE',txt:`Três anos depois, o placar: PIB ${f0(a.pib)} → ${f0(b.pib)} bi. Popularidade ${d(a.pop,b.pop,'%')}. Dívida/PIB ${d(a.debt,b.debt,'%')}. Inflação ${d(a.infl,b.infl,'%')}. IDH ${a.idh.toFixed(3)} → ${b.idh.toFixed(3)}.<br><br>${lin.join('<br>')}<br><br>Nada disso foi acaso: cada decisão do início mexeu no resto. ${F.gen==='rancor'||F.jor==='hostil'?'Os inimigos que você fez agora estão se juntando, e o Ato 2 (O Cerco) vai cobrar. ':'Você chega ao próximo ato com mais aliados do que inimigos. '}O Ato 2, O Cerco, começa agora.`});
  S.modals.push({kind:'analise'});
  addLog('Fim do Ato 1. Começa o Ato 2, O Cerco.','e');
}
const _cy45=closeYear;
closeYear=function(){_cy45.apply(this,arguments);try{cpYear()}catch(e){console.error(e)}};
render();
// ===== Campanha: camada emocional =====
const NEIDE={nome:'Dona Neide',bio:'feirante em Vila Nova, 61 anos, viúva, cria o neto Davi (9) que tem asma'};
function neideState(){
  const P=[];
  P.push(S.infl>=8?`o feijão subiu de novo, filha. Hoje só levei meio quilo para casa`:S.infl<6?`o feijão parou de subir. Pela primeira vez em muito tempo sobrou um trocado`:`o preço dá uns sustos, mas ainda dou conta`);
  P.push(S.idx.saude<NEU-3?`o Davi passou a madrugada na fila do posto com falta de ar. Quando chegou a vez, acabou o remédio`:S.idx.saude>NEU+3?`o Davi foi atendido no posto sem demora e voltou pra escola respirando melhor`:`o Davi tem passado mais ou menos, a fila do posto continua grande`);
  P.push(S.unemp>=10?`meu genro está sem trabalho há meses e a casa anda quieta`:S.unemp<7.5?`meu genro arranjou emprego com carteira assinada`:`meu genro faz bico onde aparece`);
  return P;
}
function neideCarta(y){
  const [a,b,c]=neideState();
  const abre=y===2027?'Senhor presidente, escrevo na mesa da feira, entre um freguês e outro.':y===2028?'Presidente, faz um ano que o senhor me respondeu e eu guardei a carta numa lata de bolacha.':y===2031?'Presidente, o país anda tenso e eu envelheci. O Davi já alcança a prateleira de cima.':'Presidente, escrevo antes do fim. A feira mudou de dono, de preço e de gente.';
  const bom=S.pop>=50;
  modal({kind:'evento',ev:{ic:'papel',t:`Carta de ${NEIDE.nome}`,txt:`"${abre} ${a[0].toUpperCase()+a.slice(1)}. ${b[0].toUpperCase()+b.slice(1)}. E ${c}. Não sei se o senhor lê isso. Só queria que soubesse que tem gente aqui."<br><span class="small mute">${NEIDE.nome}, ${NEIDE.bio}.</span>`,op:[
    {t:'Responder pessoalmente, de próprio punho',f:()=>{S.pop=clamp(S.pop+1.5,0,100);S.cp.fl.neide=(S.cp.fl.neide||0)+1;cpLog(`Você respondeu à carta de ${NEIDE.nome} pessoalmente.`)}},
    {t:'Pedir à assessoria para mandar uma resposta padrão',f:()=>{S.cp.fl.neide=(S.cp.fl.neide||0)-1;cpLog(`A carta de ${NEIDE.nome} foi para a assessoria.`)}},
    {t:'Guardar na gaveta, sem responder',f:()=>{S.cp.fl.neide=(S.cp.fl.neide||0)-1}}]}});
}
// laços
function lacos(){
  const c=S.cp;if(!c||c.fim)return '';const F=c.fl;
  const L=[[CP_CH.min.nome.split(' ')[0],F.min==='duro'?'cobra firmeza':F.min==='gasto'?'está preocupado':'confia em você'],
   [CP_CH.jor.nome.split(' ')[0],F.jor==='hostil'?'te vigia':F.jor==='aliada'?'confia em você':F.jor?'observa':'à espreita'],
   [CP_CH.gen.nome.split(' ')[1]||'General',F.gen==='rancor'?'guarda rancor':F.gen==='aliado'?'é leal, por ora':F.gen==='cooptado'?'ganhou poder':'calado'],
   ['Dona Neide',(F.neide||0)>0?'guarda sua carta':(F.neide||0)<0?'ainda espera':'ainda não escreveu']];
  return `<div class="panel"><p class="small mute" style="margin:0 0 6px">LAÇOS</p><div class="row" style="flex-wrap:wrap;gap:6px">${L.map(x=>`<span class="chip"><b>${x[0]}</b> ${x[1]}</span>`).join('')}</div></div>`;
}
const _d46=dash;dash=function(){return lacos()+_d46.apply(this,arguments)};
// carta anual + momento do ministro
const _cy46=closeYear;
closeYear=function(){
  const y0=S.year;_cy46.apply(this,arguments);
  try{const c=S.cp;if(!c||c.fim&&S.year!==2029&&false)return;if(c&&!S.over&&S.year>y0&&[2027,2028,2031,2033].includes(S.year))neideCarta(S.year);
    if(c&&!S.over&&S.year===2029&&c.fl.min&&!c.hm){c.hm=1;heitorMomento()}}catch(e){console.error(e)}
};
function heitorMomento(){
  const F=S.cp.fl,H=CP_CH.min.nome;
  const t=F.min==='duro'?`${H} entra no gabinete sem bater. "Fiz o que o senhor mandou, presidente. Vi gente chorando por causa dos meus números. Preciso saber se valeu."`:F.min==='gasto'?`${H} deixa a pasta na mesa. "Passei três anos avisando da conta. Ela chegou, presidente. Não quero ser o homem que assinou o calote."`:`${H} tira os óculos. "Fomos devagar, presidente. Não sei se agradamos a alguém. Mas ninguém caiu da ponte."`;
  S.modals.unshift({kind:'evento',ev:{ic:'moeda',t:`${H} quer uma conversa a sós`,txt:t,op:[
    {t:'Segurar a mão dele: "Você fica, e a responsabilidade é minha."',f:()=>{S.elite+=2;S.cp.fl.minLeal=1;cpLog(`Você assumiu a responsabilidade ao lado de ${H}.`)}},
    {t:'Aceitar a demissão e assumir o comando da economia',f:()=>{S.elite-=3;S.pop+=1;S.cp.fl.minLeal=0;cpLog(`${H} deixou o governo.`)}}]}});
}
// final: payoff de Neide
const _cf46=cpFim;
cpFim=function(){
  _cf46.apply(this,arguments);
  const F=S.cp.fl,[a,b]=neideState(),n=F.neide||0;
  const bom=S.idx.saude>=NEU&&S.infl<8;
  S.modals.splice(1,0,{kind:'texto',ic:'papel',titulo:`Carta de ${NEIDE.nome}`,txt:`"Presidente, ${bom?'a vida não ficou fácil, mas ficou possível. O Davi corre atrás da bola sem tossir.':'ainda é difícil por aqui. O Davi segue tossindo, mas a gente segue de pé.'} ${n>0?'Guardei a sua carta na lata de bolacha, ao lado da certidão do meu marido.':n<0?'Eu esperei sua resposta, mas entendo que o senhor tem muita coisa na cabeça.':''} Seja qual for o futuro, obrigada por ter lido até aqui."<br><span class="small mute">${NEIDE.nome}</span>`});
};
render();
// ===== Campanha: Ato 2 (O Cerco), Ato 3 (A Grande Crise) e finais =====
CPFOCO[2030]=['Lealdade e ruas','Atravesse a greve e a eleição sem perder os militares (acima de 35) nem a popularidade (acima de 35).',()=>S.mil>=35&&S.pop>=35];
CPFOCO[2031]=['Congresso','Evite o impeachment: mantenha o escândalo abaixo de 45 e a base coesa.',()=>S.scandal<45];
CPFOCO[2032]=['Choque externo','Segure a inflação abaixo de 12% e o desemprego abaixo de 13% durante a tempestade.',()=>S.infl<12&&S.unemp<13];
CPFOCO[2033]=['A virada','Chegue ao último ano com a popularidade acima de 30%. Tudo o que você fez está para cobrar.',()=>S.pop>=30];
const cpEv=(ic,t,txt,op)=>modal({kind:'evento',ev:{ic,t,txt,op}});
const cpY2=cpYear;
cpYear=function(){
  cpY2.apply(this,arguments);
  const c=S.cp;if(!c||c.fim||S.over)return;
  try{cpAto(S.year)}catch(e){console.error(e)}
};
function cpAto(y){
  const c=S.cp,F=c.fl,G=CP_CH.gen,J=CP_CH.jor,M=CP_CH.min,V='Valdemar Prado';
  const prot=F.jor==='hostil',inv=F.jor==='aliada';
  if(y===2030){
    cpEv('estrela','ATO 2 · O CERCO',`Os mesmos três nomes, agora com cobranças. ${prot?`${V}, protegido por você, está solto e confiante.`:inv?`${V}, investigado por você, jura vingança.`:`${V} observa de longe.`} ${F.gen==='rancor'?`${G.nome} ainda guarda o "não" que ouviu.`:F.gen==='cooptado'?`${G.nome} já se acha sócio do governo.`:`${G.nome} sabe quanto você deve a ele.`} O cerco não vem de um lado só.`,[{t:'Seguir',f:()=>{}}]);
    cpEv('papel',`${V} escreve do exílio`,prot?`"Menino, você me segurou quando todos largaram. Agora preciso de um indulto antes que o Supremo me alcance."`:inv?`"Você me vendeu, menino. Vou depor contra o seu governo e vou contar tudo o que sei."`:`"Sigo de longe. O país não me esqueceu, mas você me esqueceu."`,
      prot?[{t:'Conceder o indulto (elite satisfeita, escândalo explode)',f:()=>{S.elite+=4;S.scandal+=10;S.pop-=3;F.val='indultado';cpLog(`Você indultou ${V}.`)}},{t:'Recusar, rompendo de vez com o padrinho',f:()=>{S.scandal=Math.max(0,S.scandal-3);S.elite-=2;F.val='rompido';cpLog(`Você negou o indulto a ${V}.`)}}]
      :[{t:'Responder com respeito, sem prometer nada',f:()=>{S.scandal+=2;F.val='neutro';cpLog(`Você respondeu a ${V}.`)}},{t:'Ignorar',f:()=>{S.scandal+=5;F.val='testemunha';cpLog(`${V} depôs contra o governo.`)}}]);
    const dur=S.unemp>=9||S.infl>=8;
    cpEv('escudo','Greve geral e o general na porta',`${dur?'O custo de vida e o desemprego':'Uma pauta antiga'} levou sindicatos e estudantes às ruas. ${G.nome} entra no gabinete: "Presidente, ou a ordem volta hoje, ou volta amanhã sem o senhor."`,[
      {t:'Mandar o Exército às ruas (militares +, povo --)',f:()=>{S.mil+=8;S.pop-=7;S.scandal+=3;F.rua='forca';cpLog('Você mandou o Exército às ruas.')}},
      {t:'Negociar com os sindicatos (povo +, elite e militares -)',f:()=>{S.pop+=5;S.elite-=4;S.mil-=5;F.rua='dialogo';cpLog('Você negociou com os sindicatos.')}},
      {t:`Demitir ${G.nome} e arriscar (militares --)`,f:()=>{S.mil-=14;S.pop+=2;F.rua='demitiu';F.gen='rancor';cpLog(`Você demitiu ${G.nome}.`)}}]);
  }
  if(y===2031){
    if(!F.minLeal)cpEv('moeda',`${M.nome} deixa o governo`,`${M.nome}, que você deixou ir, dá entrevista no mesmo dia: "Fiz o que podia. Não vou fingir que o rumo está certo." Os mercados leem a entrevista como sinal.`,[{t:'Sentir o golpe',f:()=>{S.elite-=4;S.cred=clamp((S.cred||70)-6,0,100);S.pop-=1}}]);
    const risco=S.scandal>=35||F.val==='indultado'||F.val==='testemunha';
    cpEv('papel','O cerco do Congresso',`${J.nome} publica a série final. ${risco?'Com o escândalo alto, a oposição junta assinaturas para o impeachment.':'A oposição tenta o impeachment, mas as assinaturas faltam.'} ${F.rua==='forca'?'Os mortos na greve entram na peça acusatória.':''}`,[
      {t:'Negociar com o Centrão, dando ministérios (escândalo +, base +)',f:()=>{S.scandal+=5;S.elite+=3;S.pop-=2;F.cerco='centrao';cpLog('Você comprou a paz com o Centrão.')}},
      {t:'Ir à TV e enfrentar o Congresso (povo decide)',f:()=>{const w=S.pop>=45;S.pop+=w?5:-6;S.scandal+=w?-3:6;F.cerco=w?'povo':'sozinho';cpLog(w?'O povo apoiou seu enfrentamento.':'Você enfrentou o Congresso sozinho.')}},
      {t:'Abrir tudo à CPI e aceitar o desgaste (escândalo curto)',f:()=>{S.scandal+=3;S.pop+=1;F.cerco='transparente';cpLog('Você abriu tudo à CPI.')}}]);
    cpAtoFim(2,'O CERCO',`Dois atos depois, os fios se ligam: ${F.val==='indultado'?'o indulto ao padrinho pesa nas manchetes':F.val==='rompido'?'a ruptura com o padrinho te deixou sem rede, mas com a consciência limpa':'o passado ainda ronda'}; ${F.rua==='forca'?'as ruas guardam o Exército':F.rua==='dialogo'?'os sindicatos viraram aliados incômodos':'o general demitido se tornou um problema'}. Vem aí a maior tempestade.`);
  }
  if(y===2032){
    cpEv('estrela','ATO 3 · A GRANDE CRISE','Uma crise financeira global derruba as commodities e fecha o crédito. Dívida, inflação e desemprego aparecem juntos, e ninguém tem culpa nem tempo. Todos que você enfrentou nos últimos seis anos estão de olho.',[{t:'Seguir',f:()=>{}}]);
    S.growthShock-=3;S.infl+=2;S.unemp+=1.5;
    cpEv('moeda','A tempestade chega',`O Fundo Internacional oferece socorro com condições. ${F.min==='gasto'?'Com a dívida alta, as opções estreitam.':''}`,[
      {t:'Aceitar o socorro com condições (caixa +, povo --, elite +)',f:()=>{S.treasury+=25;S.pop-=6;S.elite+=4;S.cred=clamp((S.cred||70)+5,0,100);F.crise='fundo';cpLog('Você aceitou o socorro do Fundo.')}},
      {t:'Decretar moratória parcial (povo +, crédito --)',f:()=>{S.pop+=5;S.elite-=6;S.cred=clamp((S.cred||70)-12,0,100);S.infl+=1.5;F.crise='moratoria';cpLog('Você decretou moratória parcial.')}},
      {t:'Gastar para atravessar (povo +, inflação ++)',f:()=>{S.pop+=4;S.infl+=3;S.debt+=40;S.treasury-=8;F.crise='gasto';cpLog('Você gastou para atravessar a crise.')}}]);
  }
  if(y===2033){
    cpAtoFim(3,'A GRANDE CRISE','A tempestade passou. O que sobrou é o que você construiu. Chega a última noite.');
    cpEv('estrela','A NOITE DO PLANALTO',`Faltam semanas para o fim. Cercado: ${CP_CH.gen.nome} ${F.gen==='aliado'||F.gen==='cooptado'?'oferece o Exército para "fechar a casa"':'espera no corredor'}, ${J.nome} transmite ao vivo, ${M.nome} ${F.minLeal?'segue ao seu lado':'está longe'}, e a Dona Neide assiste na feira. A pergunta é só uma: que presidente você foi?`,[
      {t:'Falar ao país e respeitar a Constituição',f:()=>cpFinal('const')},
      {t:'Decretar estado de sítio com o apoio do general',f:()=>cpFinal('sitio')},
      {t:'Renunciar e passar o governo ao vice',f:()=>cpFinal('renuncia')}]);
  }
}
function cpAtoFim(n,nome,txt){
  const b=cpSnap();
  modal({kind:'texto',ic:'estrela',titulo:`FIM DO ATO ${n} · ${nome}`,txt:`${txt}<br><br>Placar agora: PIB ${f0(b.pib)} bi, popularidade ${f0(b.pop)}%, dívida ${f0(b.debt)}% do PIB, inflação ${f1(b.infl)}%, IDH ${b.idh.toFixed(3)}.`});
  S.modals.push({kind:'analise'});
}
function cpFinal(rota){
  const c=S.cp,F=c.fl,a=c.s0,b=cpSnap(),G=CP_CH.gen.nome;
  let k,tit,txt;
  const est=S.pop>=45&&b.idh>=a.idh+.005&&S.scandal<40&&b.debt<100;
  if(rota==='sitio'){
    if(F.gen==='aliado'||F.gen==='cooptado'){k='autocrata';tit='FINAL: O AUTOCRATA';txt=`Você assinou o decreto e ${G} cumpriu. O Congresso fechou numa madrugada, ${CP_CH.jor.nome} foi presa e Aurora ganhou paz de cemitério. Dona Neide deixou de escrever. Você ficou no poder, e ninguém mais pôde dizer que você errou.`}
    else{k='queda';tit='FINAL: A QUEDA';txt=`Você assinou o decreto, mas ${G}, a quem tinha negado ou demitido, não o cumpriu. Os quartéis o depuseram antes do amanhecer. A história anotou o decreto como a sua última decisão.`}
  }else if(rota==='renuncia'){k='queda';tit='FINAL: A QUEDA';txt=`Você renunciou. Foi uma saída digna, mas incompleta: ${S.scandal>=40?'o escândalo não deixou o governo se defender':'o país queria uma resposta e recebeu uma carta'}. Dona Neide guardou o seu nome na lata de bolacha, ao lado das cartas.`}
  else if(est){k='estadista';tit='FINAL: O ESTADISTA';txt=`Você falou ao país, respeitou a Constituição e entregou o governo em paz. O IDH subiu de ${a.idh.toFixed(3)} para ${b.idh.toFixed(3)}, a popularidade fechou em ${f0(S.pop)}%. Dona Neide diz que o Davi corre sem tossir. Ninguém sabe se foi mérito ou sorte, mas Aurora é um país onde se pode discordar.`}
  else if(S.pop>=28&&S.scandal<65){k='sobrevivente';tit='FINAL: O SOBREVIVENTE';txt=`Você respeitou a Constituição, mas chega ao fim ferido: popularidade ${f0(S.pop)}%, escândalo ${f0(S.scandal)}. Não foi um grande governo, nem um desastre. Aurora sobreviveu, e você também.`}
  else{k='queda';tit='FINAL: A QUEDA';txt=`Você falou ao país, mas já ninguém ouvia. Popularidade ${f0(S.pop)}%, escândalo ${f0(S.scandal)}. O Congresso fechou o cerco naquela noite e o mandato acabou antes do último dia.`}
  c.fim=true;c.fin=k;
  const out=(k==='autocrata'||k==='queda');
  addLog(tit,out?'bad':'e');
  if(out){endGame(tit,txt);S.modals.push({kind:'analise'})}
  else{modal({kind:'texto',ic:'estrela',titulo:tit,txt:txt+'<br><br>O Modo História termina aqui. Seu governo continua em modo livre.'});S.modals.push({kind:'analise'})}
}
const _iy47=impYear;
impYear=function(){if(S.cp&&!S.cp.fim&&S.year<2031)return;return _iy47.apply(this,arguments)};
render();
// ===== Nome do país (modo livre) =====
setup.pais='Aurora';
const paisNome=()=>(S&&S.pais)||'Aurora';
const _vs48=viewSetup;
viewSetup=function(){
  const h=_vs48.apply(this,arguments);
  if(modoSel!=='livre')return h;
  const box=`<h2>Nome do país</h2><div class="panel"><label class="small mute" for="pais">Como se chama a sua nação?</label><input id="pais" type="text" maxlength="30" value="${String(setup.pais||'').replace(/[<>"&]/g,'')}" data-in="pais" placeholder="Aurora"><p class="small mute">O nome aparece nos jornais, nos relatórios e nos textos do jogo. A economia continua calibrada no Brasil.</p></div>`;
  return h.replace('<h2>1. Regime de governo</h2>',box+'<h2>1. Regime de governo</h2>');
};
const _st48=A.start;
A.start=function(){
  _st48.apply(this,arguments);
  if(S)S.pais=(modoSel==='historia')?'Aurora':((setup.pais||'').replace(/[<>]/g,'').trim().slice(0,30)||'Aurora');
};
function trocaPais(){
  const n=paisNome();if(n==='Aurora')return;
  const root=document.getElementById('app');if(!root)return;
  const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let x;const L=[];
  while(x=w.nextNode())if(x.nodeValue.indexOf('Aurora')>=0)L.push(x);
  L.forEach(t=>t.nodeValue=t.nodeValue.replace(/Aurora/g,n));
}
const _r48=render;
render=function(){_r48.apply(this,arguments);try{trocaPais()}catch(e){}};
render();
// ===== Modo História: perfil, partido e interface de foco =====
// --- etapa de perfil e partido antes da história ---
A.modo=(m=>{const _o=A.modo;return k=>{if(k==='historia'){modoSel='perfil';return}_o(k)}})();
A.modo_comecar=()=>{modoSel='historia';cpStart();};
const _vs49=viewSetup;
viewSetup=function(){
  if(modoSel!=='perfil')return _vs49.apply(this,arguments);
  let h;modoSel='livre';try{h=_vs49.apply(this,arguments)}finally{modoSel='perfil'}
  const a=h.indexOf('<h2>2. Seu perfil</h2>');let b=h.indexOf('<h2>4. Dificuldade</h2>');
  if(b<0)b=h.indexOf('<div style="margin-top:14px"><button class="pri"');
  const mid=(a>=0&&b>a?h.slice(a,b):'').replace('2. Seu perfil','Seu perfil').replace('3. Funde seu partido','Seu partido');
  const ok=setup.nome.trim()&&setup.sigla.trim();
  return `<div class="row" style="padding:8px 0"><button data-act="modo_voltar">← Escolher outro modo</button></div>
  <h1 class="title" style="font-size:30px">Antes da posse</h1><p class="mute">Quem é você e qual é o seu partido? A história de Aurora começa com essas duas respostas.</p>${mid}
  <div style="margin-top:14px"><button class="pri" style="width:100%;font-size:17px;padding:14px" data-act="modo_comecar" ${ok?'':'disabled'}>Começar a história</button></div>`;
};
// --- progressão: o que aparece em cada fase ---
const FOCO=false; // interface de foco desligada: a história usa a tela completa
const storyOn=()=>FOCO&&!!(S&&S.cp&&!S.cp.fim&&!S.opp&&S.regime==='presidencialismo');
const TABU={mapa:2026,eco:2026,cong:2027,partido:2027,orc:2026,poder:2028,povo:2029,graf:2030,mundo:2032};
const TABN={mapa:'Início',eco:'Economia',cong:'Congresso',partido:'Partido',orc:'Gabinete',poder:'Poder',povo:'Povo',graf:'Gráficos',mundo:'Mundo'};
const TABI={
 eco:['Economia','Receita contra despesa: se o caixa não fecha, a dívida cresce. Os impostos que você cobra são a outra metade da conta.'],
 cong:['Congresso','Seu partido tem 12 cadeiras de 100. Leis só passam com maioria, então a política é negociar com quem pensa diferente.'],
 partido:['Partido','Seu partido muda de posição conforme as suas decisões. Cuidado para não trair quem votou em você.'],
 orc:['Gabinete e orçamento','Aqui você decide quanto cada área recebe: saúde, educação, defesa... Cortar ou gastar, tudo tem consequência.'],
 poder:['Poder','Militares, elite e povo sustentam (ou derrubam) o governo. Aqui você vê quem está contigo.'],
 povo:['Povo','Os grupos sociais reagem ao que você faz. Veja quem ganhou, quem perdeu e quem está com raiva.'],
 graf:['Gráficos','O quadro geral: tudo se liga. Mudar uma coisa mexe em todas as outras.'],
 mundo:['Mundo','O que vem de fora. A crise global entra por aqui, e as relações com outros países decidem quanto ela dói.']};
const tabOk=k=>S.year>=(TABU[k]||2026);
const SECS={ // seções liberadas por ano (título → ano)
 eco:[[/Orçamento do ano|Tributos/,2026],[/Banco Central|Comércio/,2028],[/Como o PIB/,2029],[/Mineração|Estatais|Evolução/,2030]],
 cong:[[/Congresso Nacional|Projetos|Bancadas/,2027],[/Emenda/,2029],[/Supremo|Enviar/,2030],[/Mudar de regime/,2032]],
 partido:[[/Seu partido|Cadeiras/,2027],[/./,2029]],
 orc:[[/Gabinete e orçamento/,2026],[/Secretários/,2028],[/Arcabouço/,2029],[/./,2031]],
 povo:[[/Povo de|Reflexos/,2029],[/./,2031]],
 graf:[[/Como tudo/,2030],[/./,2031]]};
function secFilter(h,k){
  const R=SECS[k];if(!R)return h;
  return h.split(/(?=<h2)/).filter(p=>{const m=p.match(/^<h2[^>]*>([^<]*)/);if(!m)return k!=='cong'||S.year>=2030;const r=R.find(x=>x[0].test(m[1]));return r?S.year>=r[1]:S.year>=2031}).join('');
}
const CTA={2026:['orc','Abrir o orçamento'],2027:['cong','Falar com o Congresso'],2028:['orc','Ver o Gabinete'],2029:['povo','Ouvir o povo'],2030:['poder','Medir os apoios'],2031:['cong','Contar votos no Congresso'],2032:['eco','Reorganizar o orçamento'],2033:['poder','Medir os apoios']};
function storyHome(){
  const c=S.cp,key='h'+S.year,fresh=c.an!==key;c.an=key;const a=fresh?' sin':'';
  const cta=CTA[S.year]||['eco','Abrir a Economia'];
  let pomb=pomboPanel();if(S.year<2028)pomb=pomb.replace(/<button[^>]*data-act="analise"[\s\S]*?<\/button>/,'');
  let h=`<div class="${a}" style="--d:0">${cpPanel()}</div>
  <div class="${a}" style="--d:1">${pomb}</div>
  ${S.year>=2027?`<div class="${a}" style="--d:2">${lacos()}</div>`:''}
  ${S.year>=2027?`<div class="${a}" style="--d:2">${viceCard()}</div>`:''}
  ${S.year>=2028?`<div class="${a}" style="--d:3">${idhCard()}</div>`:''}
  <div class="${a}" style="--d:3"><button class="pri" style="width:100%;font-size:17px;padding:14px" data-act="tab" data-arg="${cta[0]}">${cta[1]} →</button></div>
  <div class="${a}" style="--d:4"><button style="width:100%;margin-top:10px" data-act="cp_mapa">${c.mapa?'Esconder o mapa do país':'Ver o mapa do país'}</button></div>`;
  if(S.year>=2029)h+=`<div class="${a}" style="--d:5"><button style="width:100%;margin-top:10px" data-act="cp_painel">${c.painel?'Esconder o painel completo':'Ver o painel completo (alertas, diagnóstico e metas)'}</button></div>`;
  if(c.painel&&S.year>=2029)h+=`<div class="sin">${dash()}</div>`;
  if(c.mapa){const d=dash;dash=()=>'';try{h+=`<div class="sin">${viewMapa()}</div>`}finally{dash=d}}
  return h;
}
A.cp_mapa=()=>{S.cp.mapa=!S.cp.mapa;S.cp.an='h'+S.year};
A.cp_painel=()=>{S.cp.painel=!S.cp.painel;S.cp.an='h'+S.year};
A.cp_seen=k=>{(S.cp.seen=S.cp.seen||{})[k]=1};
const _tab49=A.tab;
A.tab=k=>{if(storyOn()&&!tabOk(k))return;_tab49(k)};
const _vm49=viewMain;
viewMain=function(){
  if(!storyOn())return _vm49.apply(this,arguments);
  const c=S.cp;c.seen=c.seen||{};
  if(!tabOk(S.tab))S.tab='mapa';
  let top=topbar();
  const keep=S.year>=2028?null:S.year>=2027?['PIB','Caixa','Inflação','Popular.']:['Caixa','Inflação','Popular.'];
  if(keep)top=top.replace(/<div class="kpi"[^>]*>\s*<span>([^<]*)<\/span>[\s\S]*?<\/div>/g,(m,l)=>keep.includes(l)?m:'');
  let v;
  if(S.tab==='mapa')v=storyHome();
  else{
    const f={eco:viewEco,mundo:viewMundo,poder:viewPoder,orc:viewGab,povo:viewPovo,graf:viewGraf,cong:viewCong,partido:()=>viewPartido()+viewLog()}[S.tab];
    const fresh=c.an!=='t'+S.tab+S.year;c.an='t'+S.tab+S.year;
    const intro=TABI[S.tab]&&!c.seen[S.tab]?`<div class="panel hi${fresh?' sin':''}"><p class="small mute" style="margin:0">NOVO NO SEU GOVERNO</p><b>${TABI[S.tab][0]}</b><p class="small" style="margin:4px 0 8px">${TABI[S.tab][1]}</p><button data-act="cp_seen" data-arg="${S.tab}">Entendi</button></div>`:'';
    v=intro+secFilter(f(),S.tab);
  }
  const tabs=Object.keys(TABN).filter(tabOk);
  return `${top}${S.toast?`<div class="panel hi small" role="status">${S.toast}</div>`:''}${S.year>=2029?riscoHtml():''}${v}${S.year>=2028?liveHtml():''}<button class="pri endyear" data-act="end" ${S.over?'disabled':''}>Pular para o fim do ano</button>
  <nav class="bottom" aria-label="Seções"><div>${tabs.map(k=>`<button class="${S.tab===k?'on':''}${!c.seen[k]&&TABI[k]?' novo':''}" data-act="tab" data-arg="${k}">${TABN[k]}</button>`).join('')}</div></nav>${viewModal()}`;
};
render();
// ===== Animações dentro do jogo =====
const _an50=document.createElement('style');
_an50.textContent=`.an-stage{--sky1:#10252e;--sky2:#0b1a21;--ink:#9db8c0;--ground:#1f3640;--panel:#12222a;--line:#243a43;--fg:#e8eef0;--mute:#8fa5ab;--gold:#e8ae3c;--red:#e0604a;--green:#4fb78a;--blue:#52a3d8;aspect-ratio:16/8.5;background:linear-gradient(var(--sky1),var(--sky2));border-radius:10px;overflow:hidden;margin:0 0 12px;position:relative}.an-stage svg{width:100%;height:100%;display:block}
/* cores de arte */
.an-fg-ink{fill:var(--ink)}.an-f-gold{fill:var(--gold)}.an-f-red{fill:var(--red)}.an-f-green{fill:var(--green)}.an-f-blue{fill:var(--blue)}.an-f-ground{fill:var(--ground)}.an-f-panel{fill:var(--panel)}.an-f-line{fill:var(--line)}.an-f-fg{fill:var(--fg)}
.an-s-ink{stroke:var(--ink)}.an-s-gold{stroke:var(--gold)}.an-s-red{stroke:var(--red)}.an-s-fg{stroke:var(--fg)}.an-s-mute{stroke:var(--mute)}
.an-stage svg text{font-family:var(--display);font-weight:700}
/* 1 pombo */
.an-pb-fly{animation:pbFly 1.6s cubic-bezier(.2,.8,.2,1) both}
@keyframes pbFly{from{transform:translate(-190px,-40px) rotate(-12deg)}to{transform:none}}
.an-pb-bob{animation:pbBob 1.4s ease-in-out infinite;transform-box:fill-box}
@keyframes pbBob{50%{transform:translateY(-6px)}}
.an-pb-wing{transform-origin:150px 92px;animation:pbWing .32s ease-in-out infinite alternate}
@keyframes pbWing{from{transform:rotate(-26deg)}to{transform:rotate(18deg)}}
.an-pb-paper{transform-origin:196px 118px;animation:pbPaper 1.4s ease-in-out infinite}
@keyframes pbPaper{50%{transform:rotate(6deg)}}
/* 2 caixa */
.an-cx-coin{animation:cxCoin 2.4s ease-in infinite;opacity:0}
@keyframes cxCoin{0%{opacity:1;transform:translate(0,0)}60%{opacity:1}100%{opacity:0;transform:translate(120px,26px) rotate(260deg)}}
.an-cx-stack{transform-origin:70px 146px;animation:cxStack 7s linear infinite}
@keyframes cxStack{0%{transform:scaleY(1)}85%,100%{transform:scaleY(.12)}}
.an-cx-red{animation:cxRed 2.4s ease-in-out infinite}
@keyframes cxRed{50%{opacity:.35}}
/* 3 inflação */
.an-in-fill{transform-origin:160px 138px;animation:inFill 5s ease-in-out infinite}
@keyframes inFill{0%{transform:scaleY(.18)}80%,100%{transform:scaleY(1)}}
.an-in-up{animation:inUp 1.2s ease-in-out infinite}
@keyframes inUp{50%{transform:translateY(-7px)}}
/* 5 protesto */
.an-pt-p{animation:ptP .7s ease-in-out infinite alternate}
@keyframes ptP{from{transform:translateY(0)}to{transform:translateY(-6px)}}
.an-pt-glow{animation:ptG 1.4s ease-in-out infinite}
@keyframes ptG{50%{opacity:.15}}
.an-pt-fill{transform-origin:12px 168px;animation:ptF 6s ease-in infinite}
@keyframes ptF{0%{transform:scaleX(.05)}90%,100%{transform:scaleX(var(--r,1))}}
/* 6 obra */
.an-ob-b{transform-box:fill-box;transform-origin:50% 100%;animation:obB 7s ease-out infinite both}
@keyframes obB{0%,12%{transform:scaleY(0)}30%,100%{transform:scaleY(1)}}
.an-ob-arm{transform-origin:236px 52px;animation:obArm 3.2s ease-in-out infinite alternate}
@keyframes obArm{from{transform:rotate(-7deg)}to{transform:rotate(6deg)}}
.an-ob-cross{transform-box:fill-box;transform-origin:center;animation:obX 7s ease-out infinite both}
@keyframes obX{0%,70%{transform:scale(0)}80%{transform:scale(1.25)}88%,100%{transform:scale(1)}}
/* 8 tanque */
.an-tk-go{animation:tkGo 7s linear infinite}
@keyframes tkGo{from{transform:translateX(-120px)}to{transform:translateX(360px)}}
.an-tk-w{transform-box:fill-box;transform-origin:center;animation:tkW .5s linear infinite}
@keyframes tkW{to{transform:rotate(360deg)}}
.an-tk-beam{transform-origin:40px 20px;animation:tkB 4s ease-in-out infinite alternate}
@keyframes tkB{from{transform:rotate(-30deg)}to{transform:rotate(30deg)}}
.an-tk-dust{animation:tkD .9s ease-out infinite;opacity:0}
@keyframes tkD{0%{opacity:.7;transform:translate(0,0) scale(.4)}100%{opacity:0;transform:translate(-26px,-12px) scale(1.5)}}
/* 9 tempestade */
.an-tp-cloud{animation:tpC 9s linear infinite alternate}
@keyframes tpC{from{transform:translateX(-14px)}to{transform:translateX(14px)}}
.an-tp-rain{animation:tpR .55s linear infinite}
@keyframes tpR{from{transform:translateY(-18px)}to{transform:translateY(60px)}}
.an-tp-bolt{animation:tpB 3.6s linear infinite;opacity:0}
@keyframes tpB{0%,8%,100%{opacity:0}2%{opacity:1}4%{opacity:.2}6%{opacity:1}}
.an-tp-line{stroke-dasharray:400;animation:tpL 5s ease-in-out infinite}
@keyframes tpL{0%{stroke-dashoffset:400}70%,100%{stroke-dashoffset:0}}
/* 10 manchete */
.an-mc-paper{transform-origin:160px 90px;animation:mcP 4.5s cubic-bezier(.2,.8,.2,1) infinite}
@keyframes mcP{0%{transform:scale(0) rotate(-540deg)}22%,88%{transform:scale(1) rotate(-3deg)}100%{transform:scale(1) rotate(-3deg)}}
.an-mc-stamp{transform-box:fill-box;transform-origin:center;animation:mcS 4.5s ease-out infinite}
@keyframes mcS{0%,26%{transform:scale(3) rotate(-14deg);opacity:0}34%{transform:scale(.9) rotate(-14deg);opacity:1}40%,88%{transform:scale(1) rotate(-14deg);opacity:1}100%{opacity:1}}
/* 11 carta */
.an-ct-flap{transform-box:fill-box;transform-origin:50% 0%;animation:ctF 5s ease-in-out infinite}
@keyframes ctF{0%,10%{transform:scaleY(1)}30%,80%{transform:scaleY(-1)}95%,100%{transform:scaleY(1)}}
.an-ct-let{animation:ctL 5s ease-in-out infinite}
@keyframes ctL{0%,24%{transform:translateY(34px)}48%,80%{transform:translateY(-34px)}95%,100%{transform:translateY(34px)}}
.an-ct-ln{stroke-dasharray:70;animation:ctN 5s ease-in-out infinite}
@keyframes ctN{0%,44%{stroke-dashoffset:70}64%,100%{stroke-dashoffset:0}}
/* 12 discurso */
.an-ds-w{transform-box:fill-box;transform-origin:left center;animation:dsW 1.8s ease-out infinite;opacity:0}
@keyframes dsW{0%{opacity:.9;transform:scale(.3)}100%{opacity:0;transform:scale(1.6)}}
.an-ds-arm{transform-origin:150px 100px;animation:dsA 1.1s ease-in-out infinite alternate}
@keyframes dsA{from{transform:rotate(-10deg)}to{transform:rotate(14deg)}}
.an-ds-h{animation:dsH 1.2s ease-in-out infinite alternate}
@keyframes dsH{to{transform:translateY(-4px)}}

@media (prefers-reduced-motion:reduce){.an-stage *{animation:none!important}.an-cx-coin,.an-tk-dust,.an-tp-bolt,.an-ds-w{opacity:.8}}`;
document.head.appendChild(_an50);
const ANIM=(()=>{
const NS='http://www.w3.org/2000/svg';
const V='<svg viewBox="0 0 320 180" role="img" aria-label="';
const person=(x,y,c,s)=>`<g class="an-pt-p" style="animation-delay:${(x%7)*.09}s"><circle cx="${x}" cy="${y}" r="5.5" class="an-fg-ink"/><rect x="${x-6}" y="${y+6}" width="12" height="20" rx="5" class="${c}"/>${s?`<line x1="${x}" y1="${y+8}" x2="${x+5}" y2="${y-14}" class="an-s-ink" stroke-width="1.6"/><rect x="${x-3}" y="${y-26}" width="20" height="13" rx="2" class="an-f-gold"/>`:''}</g>`;
const SC=[
{t:'Seu Pombo entrega o relatório',u:'Fim de ato, relatório anual e conselhos do Pombo',
 s:()=>V+`Pombo voando com um relatório"><rect y="146" width="320" height="34" class="an-f-ground"/><g class="an-pb-fly"><g class="an-pb-bob">
  <ellipse cx="150" cy="96" rx="34" ry="23" fill="#8da3a9"/><circle cx="184" cy="82" r="13" fill="#9db2b8"/><circle cx="188" cy="79" r="2.6" fill="#10202a"/><polygon points="196,82 210,86 196,89" class="an-f-gold"/>
  <g class="an-pb-wing"><path d="M150 92 C120 52 96 58 92 74 C112 76 130 88 150 100Z" fill="#6f8890"/></g>
  <path d="M118 100 L92 112 L120 112Z" fill="#6f8890"/>
  <g class="an-pb-paper"><rect x="184" y="108" width="40" height="30" rx="2" fill="#f4efe0"/><line x1="190" y1="118" x2="216" y2="118" stroke="#8a7f5c" stroke-width="2"/><line x1="190" y1="124" x2="212" y2="124" stroke="#8a7f5c" stroke-width="2"/><line x1="190" y1="130" x2="206" y2="130" stroke="#8a7f5c" stroke-width="2"/></g></g></g></svg>`},
{t:'Caixa esvaziando',u:'Déficit, calote, caixa negativo, corte de gastos',
 s:()=>{let c='';for(let i=0;i<7;i++)c+=`<g style="animation-delay:${i*.34}s" class="an-cx-coin"><circle cx="78" cy="${112-i*0}" r="7" class="an-f-gold"/><circle cx="78" cy="112" r="3.4" fill="none" stroke="#fff6" stroke-width="1"/></g>`;
  return V+`Moedas saindo do caixa"><rect y="146" width="320" height="34" class="an-f-ground"/><g class="an-cx-stack"><rect x="48" y="112" width="44" height="34" rx="3" class="an-f-gold"/><rect x="48" y="112" width="44" height="6" class="an-f-gold" opacity=".7"/><rect x="48" y="126" width="44" height="2" fill="#0003"/><rect x="48" y="136" width="44" height="2" fill="#0003"/></g>${c}
  <ellipse cx="236" cy="150" rx="46" ry="12" fill="#0a1316" opacity=".8"/><ellipse cx="236" cy="150" rx="30" ry="7" class="an-f-red an-cx-red" opacity=".5"/><text x="236" y="86" text-anchor="middle" font-size="15" class="an-f-red an-cx-red">DÍVIDA</text><text x="70" y="86" text-anchor="middle" font-size="13" class="an-f-fg">CAIXA</text></svg>`}},
{t:'Inflação subindo',u:'Inflação alta, custo de vida, carta da Dona Neide',
 s:()=>V+`Termômetro de inflação e preço do feijão"><rect y="146" width="320" height="34" class="an-f-ground"/><rect x="152" y="28" width="16" height="112" rx="8" class="an-f-line"/><circle cx="160" cy="146" r="14" class="an-f-red"/><g class="an-in-fill"><rect x="155" y="30" width="10" height="112" rx="5" class="an-f-red"/></g>
  <g class="an-in-up"><polygon points="196,60 208,40 220,60" class="an-f-red"/></g>
  <g transform="translate(24,56)"><rect width="94" height="58" rx="6" class="an-f-panel"/><rect width="94" height="58" rx="6" fill="none" class="an-s-mute" stroke-width="1.2"/><text x="47" y="19" text-anchor="middle" font-size="11" class="an-f-fg" opacity=".7">FEIJÃO / KG</text><text id="price" x="47" y="46" text-anchor="middle" font-size="22" class="an-f-gold">R$ 8,00</text></g>
  <g transform="translate(206,86)"><rect width="90" height="42" rx="6" class="an-f-panel"/><rect width="90" height="42" rx="6" fill="none" class="an-s-mute" stroke-width="1.2"/><text id="inf" x="45" y="28" text-anchor="middle" font-size="19" class="an-f-red">9,5% a.a.</text></g></svg>`,
 i:el=>{let p=8,n=9.5;const a=el.querySelector('#price'),b=el.querySelector('#inf');if(el.dataset.inf)b.textContent=el.dataset.inf;el._t=setInterval(()=>{p+=.35;n+=.18;if(p>13){p=8;n=9.5}a.textContent='R$ '+p.toFixed(2).replace('.',',');if(!el.dataset.inf)b.textContent=n.toFixed(1).replace('.',',')+'% a.a.'},330)}},
{t:'Votação no Congresso',u:'Projetos, PEC, impeachment, Centrão',
 s:()=>V+`Plenário com votos sendo contados"><g id="hemi"></g><text id="vt" x="160" y="152" text-anchor="middle" font-size="20" class="an-f-fg">0 SIM</text><text id="vs" x="160" y="171" text-anchor="middle" font-size="12" class="an-f-gold" opacity="0">APROVADO · 54 de 100</text></svg>`,
 i:el=>{const g=el.querySelector('#hemi'),dots=[];const rows=[[56,12],[72,16],[88,20],[104,24],[120,28]],pts=[];
  rows.forEach(([R,n])=>{for(let k=0;k<n;k++){const a=Math.PI*(1-k/(n-1));pts.push([160+R*Math.cos(a),132-R*Math.sin(a),a])}});
  pts.sort((p,q)=>q[2]-p[2]);
  const N=pts.length,yes=Math.round(N*(+el.dataset.y||54)/100),no=Math.round(N*(+el.dataset.n||33)/100);
  pts.forEach((p,r)=>{const c=document.createElementNS(NS,'circle');c.setAttribute('cx',p[0].toFixed(1));c.setAttribute('cy',p[1].toFixed(1));c.setAttribute('r',4);c.setAttribute('class','an-f-line');c._k=r<yes?'an-f-green':r<yes+no?'an-f-red':'an-f-ground';g.appendChild(c);dots.push(c)});
  const order=dots.map((_,i)=>i).sort(()=>Math.random()-.5),vt=el.querySelector('#vt'),vs=el.querySelector('#vs');
  const run=()=>{dots.forEach(d=>d.setAttribute('class','an-f-line'));vs.setAttribute('opacity',0);vt.textContent='0 SIM';let k=0,s=0;
   el._t=setInterval(()=>{if(k>=N){clearInterval(el._t);vs.textContent=el.dataset.txt||vs.textContent;vs.setAttribute('opacity',1);el._t=setTimeout(run,2600);return}
    const d=dots[order[k]];d.setAttribute('class',d._k);if(d._k==='an-f-green')s++;vt.textContent=s+' SIM';k++},38)};run()}},
{t:'Protesto nas ruas',u:'Greve geral, revolta popular, mapa em alerta',
 s:()=>{let p='';[30,58,86,114,142,170,198,226,254,282].forEach((x,i)=>p+=person(x,118-(i%3)*10,i%2?'an-f-red':'an-f-blue',i%2===0));
  return V+`Multidão protestando com cartazes"><rect y="150" width="320" height="30" class="an-f-ground"/><ellipse cx="160" cy="150" rx="170" ry="26" class="an-f-red an-pt-glow" opacity=".35"/>${p}
  <g transform="translate(14,10)"><text x="0" y="12" font-size="11" class="an-f-fg" opacity=".8">REVOLTA</text><rect x="0" y="18" width="292" height="7" rx="3" class="an-f-line"/><rect x="0" y="18" width="292" height="7" rx="3" class="an-f-red an-pt-fill" style="transform-origin:0 21px"/></g></svg>`}},
{t:'Obra do hospital',u:'Construções no mapa, anúncio de obra, investimento em saúde',
 s:()=>V+`Hospital sendo construído com guindaste"><rect y="150" width="320" height="30" class="an-f-ground"/><rect x="70" y="118" width="170" height="32" rx="2" class="an-f-panel an-ob-b" style="animation-delay:.1s"/><rect x="82" y="86" width="146" height="32" rx="2" class="an-f-panel an-ob-b" style="animation-delay:.9s"/><rect x="94" y="54" width="122" height="32" rx="2" class="an-f-panel an-ob-b" style="animation-delay:1.7s"/>
  <g class="an-ob-b" style="animation-delay:.3s"><rect x="82" y="126" width="14" height="14" class="an-f-line"/><rect x="108" y="126" width="14" height="14" class="an-f-line"/><rect x="134" y="126" width="14" height="14" class="an-f-line"/><rect x="160" y="126" width="14" height="14" class="an-f-line"/><rect x="186" y="126" width="14" height="14" class="an-f-line"/></g>
  <g class="an-ob-cross"><circle cx="155" cy="40" r="15" class="an-f-red"/><rect x="152" y="30" width="6" height="20" fill="#fff"/><rect x="145" y="37" width="20" height="6" fill="#fff"/></g>
  <rect x="244" y="46" width="6" height="104" class="an-f-gold"/><g class="an-ob-arm"><rect x="190" y="46" width="108" height="5" class="an-f-gold"/><line x1="206" y1="51" x2="206" y2="78" class="an-s-gold" stroke-width="1.5"/><rect x="199" y="78" width="14" height="9" class="f-ink"/></g></svg>`},
{t:'Noite de apuração',u:'Eleição, reeleição, resultado do impeachment',
 s:()=>V+`Barras da apuração eleitoral"><g id="ap"></g><text x="160" y="20" text-anchor="middle" font-size="13" class="an-f-fg" opacity=".8">APURAÇÃO · 2º TURNO</text></svg>`,
 i:el=>{const g=el.querySelector('#ap'),D=JSON.parse(el.dataset.d||'null')||[['Seu partido',51.8,'an-f-gold'],['Oposição',44.2,'an-f-blue'],['Brancos e nulos',4,'an-f-ground']];
  g.innerHTML=D.map((d,i)=>`<text x="22" y="${58+i*38}" font-size="11" class="an-f-fg" opacity=".85">${d[0]}</text><rect x="22" y="${64+i*38}" width="276" height="12" rx="6" class="an-f-line"/><rect id="b${i}" x="22" y="${64+i*38}" width="0" height="12" rx="6" class="${d[2]}"/><text id="n${i}" x="298" y="${58+i*38}" text-anchor="end" font-size="12" class="an-f-fg">0,0%</text>`).join('');
  const run=()=>{const t0=performance.now(),T=3800;el._t=setInterval(()=>{let e=Math.min(1,(performance.now()-t0)/T);e=1-Math.pow(1-e,3);D.forEach((d,i)=>{const w=276*Math.min(1,d[1]/60)*e;el.querySelector('#b'+i).setAttribute('width',w);el.querySelector('#n'+i).textContent=(d[1]*e).toFixed(1).replace('.',',')+'%'});if(e>=1){clearInterval(el._t);el._t=setTimeout(run,2400)}},30)};run()}},
{t:'Estado de sítio',u:'Golpe, general rancoroso, toque de recolher, ditadura',
 s:()=>V+`Tanque atravessando a cidade sob holofote"><rect y="140" width="320" height="40" class="an-f-ground"/><g class="an-tk-beam"><polygon points="40,20 10,150 90,150" fill="#e8ae3c" opacity=".16"/></g><rect x="30" y="20" width="22" height="10" rx="2" class="f-ink"/>
  <g fill="var(--ink)" opacity=".55"><rect x="190" y="70" width="30" height="70"/><rect x="226" y="52" width="34" height="88"/><rect x="266" y="82" width="28" height="58"/></g>
  <g class="an-tk-go"><g class="an-tk-dust"><circle cx="8" cy="138" r="8" fill="#9aa"/></g><g class="an-tk-dust" style="animation-delay:.3s"><circle cx="8" cy="138" r="7" fill="#9aa"/></g>
  <rect x="26" y="112" width="78" height="20" rx="8" fill="#3f5a4b"/><rect x="44" y="98" width="40" height="16" rx="5" fill="#4b6b59"/><rect x="82" y="102" width="50" height="5" rx="2" fill="#2f4638"/>
  <rect x="22" y="128" width="88" height="14" rx="7" fill="#2a3a33"/>${[34,52,70,88,102].map(x=>`<circle cx="${x}" cy="135" r="5" fill="#506a5c"/><line class="an-tk-w an-s-fg" x1="${x-3.5}" y1="135" x2="${x+3.5}" y2="135" stroke-width="1.4"/>`).join('')}</g></svg>`},
{t:'Tempestade global',u:'Choque externo, crise financeira, queda do PIB',
 s:()=>V+`Tempestade com relâmpago e gráfico caindo"><rect y="146" width="320" height="34" class="an-f-ground"/>
  <g class="an-tp-cloud"><ellipse cx="90" cy="38" rx="54" ry="22" fill="#4a5c66"/><ellipse cx="140" cy="30" rx="42" ry="22" fill="#566a75"/><ellipse cx="200" cy="40" rx="52" ry="20" fill="#4a5c66"/></g>
  <polygon class="an-tp-bolt" points="150,52 134,92 150,90 138,128 172,78 154,80 166,52" fill="#ffe27a"/>
  ${[40,70,100,130,175,205,235,265].map((x,i)=>`<line class="an-tp-rain" style="animation-delay:${-(i%4)*.14}s" x1="${x}" y1="62" x2="${x-5}" y2="76" stroke="var(--blue)" stroke-width="1.8" stroke-linecap="round"/>`).join('')}
  <polyline class="an-tp-line" points="20,96 60,92 100,100 140,114 180,126 220,134 260,146 300,156" fill="none" stroke="var(--red)" stroke-width="3" stroke-linecap="round"/><text x="302" y="168" text-anchor="end" font-size="11" class="an-f-red">PIB −3%</text></svg>`},
{t:'Manchete do dia',u:'Escândalo, CPI, dossiê da Clarice, jornal do ano',
 s:()=>V+`Jornal girando com a manchete"><g class="an-mc-paper"><rect x="76" y="22" width="168" height="136" rx="3" fill="#f2ecd9"/><rect x="88" y="34" width="144" height="7" fill="#2b2b2b"/><rect x="88" y="48" width="96" height="14" fill="#2b2b2b"/><rect x="88" y="68" width="68" height="40" fill="#b7ae92"/><g fill="#a19877"><rect x="162" y="68" width="70" height="4"/><rect x="162" y="78" width="70" height="4"/><rect x="162" y="88" width="70" height="4"/><rect x="162" y="98" width="52" height="4"/></g><g fill="#a19877"><rect x="88" y="116" width="144" height="4"/><rect x="88" y="126" width="144" height="4"/><rect x="88" y="136" width="100" height="4"/></g></g>
  <g class="an-mc-stamp"><rect x="196" y="100" width="82" height="30" rx="4" fill="none" stroke="var(--red)" stroke-width="3"/><text x="237" y="122" text-anchor="middle" font-size="19" class="an-f-red">EXTRA!</text></g></svg>`},
{t:'Carta da Dona Neide',u:'Cartas do povo, respostas pessoais, finais emocionais',
 s:()=>V+`Envelope abrindo e uma carta subindo"><rect y="150" width="320" height="30" class="an-f-ground"/><g transform="translate(0,6)">
  <g class="an-ct-let"><rect x="104" y="64" width="112" height="82" rx="3" fill="#f4efe0"/><g fill="none" stroke="#8a7f5c" stroke-width="2.2" stroke-linecap="round"><line class="an-ct-ln" x1="116" y1="82" x2="200" y2="82"/><line class="an-ct-ln" x1="116" y1="94" x2="196" y2="94" style="animation-delay:.1s"/><line class="an-ct-ln" x1="116" y1="106" x2="186" y2="106" style="animation-delay:.2s"/><line class="an-ct-ln" x1="116" y1="118" x2="176" y2="118" style="animation-delay:.3s"/></g><text x="160" y="140" text-anchor="middle" font-size="11" fill="#8a7f5c">Dona Neide</text></g>
  <rect x="90" y="86" width="140" height="64" rx="4" fill="#d8c58f"/><polygon points="90,150 160,108 230,150" fill="#c9b574"/><polygon points="90,86 160,126 230,86" class="an-ct-flap" fill="#bfa95f" stroke="#a99349"/></g></svg>`},
{t:'Discurso à nação',u:'Noite do Planalto, posse, pronunciamentos',
 s:()=>V+`Presidente discursando num palanque"><rect y="148" width="320" height="32" class="an-f-ground"/>
  ${[24,52,80,236,264,292].map((x,i)=>`<g class="an-ds-h" style="animation-delay:${i*.17}s"><circle cx="${x}" cy="158" r="7" class="an-fg-ink"/><rect x="${x-8}" y="164" width="16" height="16" rx="6" class="${i%2?'an-f-blue':'an-f-red'}"/></g>`).join('')}
  <g><circle cx="150" cy="70" r="12" fill="#c79a78"/><rect x="132" y="84" width="36" height="46" rx="8" fill="#2a4350"/><polygon points="150,84 144,98 150,116 156,98" fill="#e8ae3c"/><g class="an-ds-arm"><rect x="164" y="92" width="26" height="8" rx="4" fill="#2a4350"/></g></g>
  <rect x="124" y="118" width="72" height="30" rx="3" class="an-f-gold"/><circle cx="180" cy="104" r="4" fill="#222"/>
  ${[0,.6,1.2].map(d=>`<path class="an-ds-w" style="animation-delay:${d}s" d="M196 98 q16 10 0 24" fill="none" stroke="var(--gold)" stroke-width="2.4" stroke-linecap="round"/>`).join('')}</svg>`}
];

return {pombo:SC[0],caixa:SC[1],inflacao:SC[2],votacao:SC[3],protesto:SC[4],obra:SC[5],apuracao:SC[6],sitio:SC[7],tempestade:SC[8],manchete:SC[9],carta:SC[10],discurso:SC[11]};
})();
// --- uso das animações ---
const ANT=[];
function animHtml(key,o){
  o=o||{};const a=ANIM[key];if(!a)return '';
  let svg=a.s();
  if(key==='caixa'&&S)svg=svg.replace('>CAIXA<','>CAIXA '+f0(S.treasury)+' bi<');
  if(key==='apuracao')svg=svg.replace('2º TURNO',o.titulo||'ELEIÇÃO');
  const at=Object.keys(o).filter(k=>/^(y|n|txt|inf|d)$/.test(k)).map(k=>` data-${k}='${String(o[k]).replace(/'/g,'&#39;')}'`).join('');
  return `<div class="an-stage" data-an="${key}"${at}${o.style?` style="${o.style}"`:''}>${svg}</div>`;
}
function animFor(m){
  if(m.kind==='analise')return 'pombo';
  const txt=m.ev?(m.ev.t+' '+m.ev.txt):((m.titulo||'')+' '+(m.txt||''));
  const an=m.an||(m.ev&&m.ev.an);if(an&&ANIM[an])return an;
  const T=m.ev?m.ev.t:(m.titulo||'');
  const R=[[/^Carta de|^Uma última carta/i,'carta',T],[/Noite do Planalto|POSSE|discurso|pronunciamento|ao país|cadeia nacional/i,'discurso',txt],
   [/FINAL: O AUTOCRATA|estado de sítio|golpe|tropas|quartel|Exército|general|Estado-Maior|militares/i,'sitio',txt],
   [/greve|protesto|manifest|revolta|multidão|nas ruas/i,'protesto',txt],
   [/crise (financeira|global)|tempestade|choque externo|recess|queda do PIB|GRANDE CRISE/i,'tempestade',txt],
   [/escândalo|dossiê|CPI|corrup|reportagem|jornalista|imprensa|manchete|impeachment/i,'manchete',txt],
   [/inflação|preços|carestia|custo de vida/i,'inflacao',txt],
   [/caixa|déficit|calote|moratória|dívida|quebr|rombo/i,'caixa',txt],
   [/hospital|escola|inaugur|construç|ponte|ferrovia|estrada|obra/i,'obra',txt]];
  const r=R.find(x=>x[0].test(x[2]));return r?r[1]:null;
}
// votação de projetos com resultado real
const _vote50=vote;
vote=function(id){
  const b=S.bills.find(b=>b.id===id),was=b&&b.status;_vote50(id);
  if(b&&was==='pend'&&b.status!=='pend')modal({kind:'votacao',nome:lawOf(id).nome,y:b.yes,need:R().need,ok:b.status==='aprovado',votos:b.votos||[]});
};
function votacaoModal(m){
  const tot=S.parties.reduce((a,p)=>a+p.seats,0)||100,y=Math.round(m.y/tot*100);
  const txt=(m.ok?'APROVADO':'REJEITADO')+' · '+m.y+' de '+tot+' (precisava de '+m.need+')';
  return `<div class="modal" role="dialog" aria-modal="true"><div><div class="body">${animHtml('votacao',{y:y,n:100-y,txt:txt})}<h2 style="margin-top:0">${m.nome}</h2>
  <p>${m.ok?'O plenário aprovou. Agora a decisão é sua: sancionar ou vetar.':'O plenário rejeitou. Negocie com as bancadas e tente de novo.'}</p>
  <div class="row" style="gap:6px;flex-wrap:wrap;margin:6px 0 12px">${m.votos.map(([p,ok,del])=>`<span class="chip">${p.sigla} <b class="${ok?'up':'dn'}">${del==null?(ok?'sim':'não'):del+'/'+p.seats}</b></span>`).join('')}</div>
  <button class="pri" data-act="close">Continuar</button></div></div></div>`;
}
const _vm50=viewModal;
viewModal=function(){
  const m=S&&S.modals&&S.modals[0];
  if(m&&m.kind==='votacao')return votacaoModal(m);
  const h=_vm50.apply(this,arguments);
  if(!m||!h||!/^(evento|texto|fim|analise|eleicao)$/.test(m.kind))return h;
  let k=m.kind==='eleicao'?'apuracao':animFor(m);if(!k)return h;
  let o={};
  if(k==='inflacao')o={inf:f1(S.infl)+'% a.a.'};
  if(k==='protesto')o={style:'--r:'+Math.max(.15,Math.min(1,(S.revolta||40)/100))};
  if(k==='apuracao'){const cl=['an-f-gold','an-f-blue','an-f-ground'],top=S.parties.slice().sort((a,b)=>b.seats-a.seats).slice(0,3);o={titulo:'ELEIÇÃO',d:JSON.stringify(top.map((p,i)=>[p.sigla,p.seats,cl[i]]))}}
  return h.replace(/<div class="body[^"]*"[^>]*>/,m=>m+animHtml(k,o));
};
const _r50=render;
render=function(){
  ANT.splice(0).forEach(el=>{clearInterval(el._t);clearTimeout(el._t)});
  _r50.apply(this,arguments);
  try{document.querySelectorAll('.an-stage[data-an]').forEach(el=>{const a=ANIM[el.dataset.an];if(a&&a.i){a.i(el);ANT.push(el)}})}catch(e){console.error(e)}
};
render();
// ===== Elenco: rostos e nomes =====
let _rc=0;
function rosto(c,s){
  s=s||80;const id='rc'+(++_rc),sk=c.skin||'#d9a98a',hc=c.hair||'#2a2220',hb=c.brow||hc,ag=c.age||40,ey=c.eye||'#3a2a20';
  const sh='rgba(0,0,0,.16)',tie=c.tie||'#7a8fa6',cl=c.cloth||'#2e3a46';
  let body='';
  const o=c.out||'terno';
  if(o==='habito')body+=`<path d="M20 70 C22 30 98 30 100 70 L108 120 L12 120Z" fill="${cl}"/>`;
  body+=`<path d="M6 120 C8 92 30 84 60 84 C90 84 112 92 114 120Z" fill="${cl}"/>`;
  body+=`<rect x="50" y="70" width="20" height="20" rx="8" fill="${sk}"/><path d="M50 80 Q60 90 70 80 L70 86 Q60 94 50 86Z" fill="${sh}"/>`;
  if(o==='terno')body+=`<path d="M44 86 L60 108 L76 86 L70 84 L60 98 L50 84Z" fill="${c.shirt||'#f2f2f2'}"/><path d="M57 92 L63 92 L65 112 L60 119 L55 112Z" fill="${tie}"/><path d="M30 90 L46 86 L58 110 L50 120 L24 120Z M90 90 L74 86 L62 110 L70 120 L96 120Z" fill="rgba(0,0,0,.18)"/>`;
  if(o==='farda')body+=`<path d="M46 84 L60 100 L74 84 L70 82 L60 92 L50 82Z" fill="${c.shirt||'#d9d2b6'}"/><circle cx="34" cy="94" r="5" fill="#e8ae3c"/><circle cx="86" cy="94" r="5" fill="#e8ae3c"/><path d="M52 90 L48 86 M68 90 L72 86" stroke="#e8ae3c" stroke-width="3"/>${[0,1,2,3].map(i=>`<rect x="${74+i*6}" y="102" width="5" height="8" fill="${['#c0392b','#e8ae3c','#2f86bf','#3a9a6b'][i]}"/>`).join('')}<rect x="30" y="110" width="22" height="3" fill="#e8ae3c"/>`;
  if(o==='blazer')body+=`<path d="M44 85 L60 104 L76 85 L70 83 L60 94 L50 83Z" fill="${c.shirt||'#f4efe6'}"/><path d="M30 92 L48 86 L58 112 L52 120 L24 120Z M90 92 L72 86 L62 112 L68 120 L96 120Z" fill="rgba(0,0,0,.2)"/>${c.cracha?`<rect x="78" y="100" width="14" height="9" rx="1.5" fill="#f3f3f3"/><rect x="80" y="102" width="10" height="2" fill="#c0392b"/><rect x="80" y="106" width="7" height="1.4" fill="#777"/>`:''}`;
  if(o==='avental')body+=`<path d="M40 86 L80 86 L88 120 L32 120Z" fill="${c.apron||'#cfe3d3'}"/><path d="M40 86 L46 120 M80 86 L74 120 M54 98 L66 98" stroke="rgba(0,0,0,.18)" stroke-width="1.6"/><path d="M46 86 L52 120 M74 86 L68 120" stroke="${cl}" stroke-width="3"/>`;
  if(o==='camisa')body+=`<path d="M46 84 Q60 94 74 84 L74 88 Q60 100 46 88Z" fill="rgba(0,0,0,.25)"/>${c.listras?[0,1,2,3,4].map(i=>`<rect x="${14+i*22}" y="92" width="9" height="30" fill="#fff" opacity=".85"/>`).join(''):''}`;
  if(o==='habito')body+=`<path d="M50 84 L60 104 L70 84Z" fill="rgba(0,0,0,.28)"/><path d="M38 108 Q60 118 82 108" stroke="#e9dfc7" stroke-width="3.2" fill="none"/><rect x="58" y="100" width="4" height="14" fill="#7b4a22"/><rect x="54" y="104" width="12" height="4" fill="#7b4a22"/>`;
  if(o==='jaleco')body+=`<path d="M44 85 L60 106 L76 85 L70 83 L60 94 L50 83Z" fill="${c.shirt||'#cfd8dc'}"/><path d="M30 92 L48 86 L58 112 L52 120 L24 120Z M90 92 L72 86 L62 112 L68 120 L96 120Z" fill="rgba(0,0,0,.12)"/>`;
  if(c.estrela)body+=`<polygon points="84,98 86,103 91,103 87,106 89,111 84,108 79,111 81,106 77,103 82,103" fill="#e0342c"/>`;
  if(c.cachecol)body+=`<path d="M40 84 Q60 98 80 84 L82 94 Q60 108 38 94Z" fill="${c.cachecol}"/><path d="M70 96 L76 120 L66 120Z" fill="${c.cachecol}"/>`;
  let hairBack='',hairFront='';
  const H=c.hs||'curto';
  if(H==='cacho'){hairBack=`<g fill="${hc}">${[[38,34,10],[50,25,11],[66,25,11],[80,34,10],[32,48,9],[88,48,9],[30,62,8],[90,62,8],[60,22,10]].map(a=>`<circle cx="${a[0]}" cy="${a[1]}" r="${a[2]}"/>`).join('')}</g>`;hairFront=`<g fill="${hc}">${[[44,34,8],[58,30,9],[72,34,8],[38,44,6],[82,44,6]].map(a=>`<circle cx="${a[0]}" cy="${a[1]}" r="${a[2]}"/>`).join('')}</g>`}
  if(H==='longo'){hairBack=`<path d="M32 50 C28 24 92 24 88 50 L92 92 L28 92Z" fill="${hc}"/>`;hairFront=`<path d="M34 52 C32 32 50 24 60 24 C72 24 88 32 86 52 C80 40 70 36 60 36 C50 36 40 40 34 52Z" fill="${hc}"/>`}
  if(H==='curto')hairFront=`<path d="M35 52 C32 28 48 21 60 21 C74 21 88 28 85 52 C80 40 70 35 60 35 C50 35 40 40 35 52Z" fill="${hc}"/>`;
  if(H==='penteado')hairFront=`<path d="M35 54 C28 26 56 13 80 22 C92 28 90 42 85 54 C82 42 74 32 58 32 C46 34 38 42 35 54Z" fill="${hc}"/><path d="M50 26 C62 20 74 22 82 28" stroke="rgba(255,255,255,.35)" stroke-width="2" fill="none"/>`;
  if(H==='calvo')hairFront=`<path d="M36 54 C33 44 36 34 44 29 C40 38 40 46 41 56Z M84 54 C87 44 84 34 76 29 C80 38 80 46 79 56Z" fill="${hc}"/><path d="M48 28 Q60 22 72 28" stroke="rgba(255,255,255,.4)" stroke-width="2.2" fill="none"/>`;
  if(H==='coque'){hairBack=`<circle cx="60" cy="16" r="9" fill="${hc}"/>`;hairFront=`<path d="M35 52 C32 28 48 21 60 21 C74 21 88 28 85 52 C80 40 70 35 60 35 C50 35 40 40 35 52Z" fill="${hc}"/>`}
  if(H==='tonsura'){hairBack=`<path d="M34 60 C30 34 46 26 60 26 C74 26 90 34 86 60 C86 46 80 40 72 38 L48 38 C40 40 34 46 34 60Z" fill="${hc}"/>`;hairFront=`<path d="M36 56 C32 46 36 38 42 36 C40 44 40 50 41 58Z M84 56 C88 46 84 38 78 36 C80 44 80 50 79 58Z" fill="${hc}"/><ellipse cx="60" cy="30" rx="12" ry="5" fill="rgba(255,255,255,.16)"/>`}
  if(H==='lenco'){hairBack=`<path d="M30 58 C26 24 52 12 66 14 C90 16 94 38 90 60 L82 56 L38 56Z" fill="${c.scarf||'#e8ae3c'}"/><path d="M80 40 L98 54 L86 62Z" fill="${c.scarf||'#e8ae3c'}"/>`;hairFront=`<path d="M35 50 C34 36 44 30 60 30 C76 30 86 36 85 50 C78 40 70 36 60 36 C50 36 42 40 35 50Z" fill="${c.scarf||'#e8ae3c'}"/><path d="M38 44 C44 38 50 37 56 37" stroke="${hc}" stroke-width="3.4" fill="none" stroke-linecap="round"/>${[[46,30],[58,26],[70,30],[78,38],[40,38],[86,48],[34,52]].map(a=>`<circle cx="${a[0]}" cy="${a[1]}" r="1.6" fill="#fff" opacity=".8"/>`).join('')}`}
  if(H==='bone'){hairFront=`<path d="M34 46 C34 24 48 17 60 17 C74 17 86 24 86 46Z" fill="${c.cap||'#d1382c'}"/><path d="M58 44 L100 48 C98 54 72 54 58 51Z" fill="${c.cap||'#d1382c'}"/><path d="M58 44 L100 48" stroke="rgba(0,0,0,.25)" stroke-width="2"/><circle cx="60" cy="20" r="2.4" fill="rgba(0,0,0,.25)"/><path d="M34 50 C33 44 36 42 38 46 L38 56Z M86 50 C87 44 84 42 82 46 L82 56Z" fill="${hc}"/>`}
  if(H==='quepe'){hairFront=`<path d="M33 44 L35 28 C44 18 76 18 85 28 L87 44Z" fill="${c.cap||'#4b6b3f'}"/><rect x="33" y="38" width="54" height="7" fill="#1f2a1a"/><circle cx="60" cy="40" r="5" fill="#e8ae3c"/><path d="M32 46 Q60 56 88 46 L88 50 Q60 60 32 50Z" fill="#121a10"/><path d="M34 50 C33 50 35 58 38 60 M86 50 C87 50 85 58 82 60" stroke="${hc}" stroke-width="5" fill="none"/>`}
  let brows=`<path d="M41 47 Q49 ${43-(c.bw||0)} 57 46 M63 46 Q71 ${43-(c.bw||0)} 79 47" stroke="${hb}" stroke-width="${2.2+(c.bw||0)}" fill="none" stroke-linecap="round"/>`;
  if(c.sobrancelha)brows=`<path d="M41 47 Q49 44 57 46 M63 43 Q71 38 79 44" stroke="${hb}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
  const eyes=`<ellipse cx="49" cy="54" rx="4.6" ry="3" fill="#fff"/><ellipse cx="71" cy="54" rx="4.6" ry="3" fill="#fff"/><circle cx="49.6" cy="54" r="2.4" fill="${ey}"/><circle cx="70.4" cy="54" r="2.4" fill="${ey}"/><circle cx="50.2" cy="53.2" r=".8" fill="#fff"/><circle cx="71" cy="53.2" r=".8" fill="#fff"/><path d="M44 52 Q49 49.5 54 52 M66 52 Q71 49.5 76 52" stroke="rgba(0,0,0,.45)" stroke-width="1.2" fill="none"/>`;
  const nose=`<path d="M60 55 C58 62 56 65 58 67 C60 69 64 69 64 67" stroke="rgba(0,0,0,.35)" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
  const lip=c.lip||'#8a3f38';
  const M=c.mouth||'leve';
  let mouth=M==='sorriso'?`<path d="M49 73 Q60 85 71 73 Q60 77 49 73Z" fill="#fff" stroke="${lip}" stroke-width="1.6" stroke-linejoin="round"/>`:M==='serio'?`<path d="M52 75 L68 75" stroke="${lip}" stroke-width="2.4" stroke-linecap="round"/>`:M==='torto'?`<path d="M51 76 Q60 74 69 71" stroke="${lip}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`:`<path d="M51 74 Q60 80 69 74" stroke="${lip}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
  let fh='';
  if(c.fh==='bigode')fh=`<path d="M47 70 Q54 65 60 69 Q66 65 73 70 Q66 74 60 72 Q54 74 47 70Z" fill="${c.fhc||hc}"/>`;
  if(c.fh==='barba')fh=`<path d="M36 58 C34 80 46 94 60 94 C74 94 86 80 84 58 C82 70 76 78 70 78 Q60 72 50 78 C44 78 38 70 36 58Z" fill="${c.fhc||hc}"/><path d="M50 72 Q60 68 70 72" stroke="${c.fhc||hc}" stroke-width="5" fill="none"/>`;
  let gl='';
  if(c.gl==='rect')gl=`<g fill="rgba(255,255,255,.1)" stroke="${c.glc||'#222'}" stroke-width="2"><rect x="40" y="48" width="18" height="13" rx="3"/><rect x="62" y="48" width="18" height="13" rx="3"/></g><path d="M58 53 L62 53 M40 52 L35 51 M80 52 L85 51" stroke="${c.glc||'#222'}" stroke-width="1.8"/>`;
  if(c.gl==='redondo')gl=`<g fill="rgba(255,255,255,.12)" stroke="${c.glc||'#3a2a20'}" stroke-width="3"><circle cx="49" cy="54" r="9"/><circle cx="71" cy="54" r="9"/></g><path d="M58 53 Q60 51 62 53 M40 52 L35 51 M80 52 L85 51" stroke="${c.glc||'#3a2a20'}" stroke-width="2.4" fill="none"/>`;
  let rg='';
  if(ag>=40)rg+=`<path d="M40 56 l-4 -1 M40 59 l-4 1 M80 56 l4 -1 M80 59 l4 1" stroke="rgba(0,0,0,.22)" stroke-width="1.1"/>`;
  if(ag>=52)rg+=`<path d="M46 38 Q60 35 74 38 M48 42 Q60 40 72 42" stroke="rgba(0,0,0,.16)" stroke-width="1.2" fill="none"/><path d="M52 62 Q49 70 51 76 M68 62 Q71 70 69 76" stroke="rgba(0,0,0,.2)" stroke-width="1.3" fill="none"/>`;
  if(ag>=62)rg+=`<path d="M44 64 Q60 70 76 64" stroke="rgba(0,0,0,.1)" stroke-width="1.4" fill="none"/>`;
  if(ag<14)rg+=`<circle cx="44" cy="66" r="4" fill="#e8776a" opacity=".3"/><circle cx="76" cy="66" r="4" fill="#e8776a" opacity=".3"/>`;
  let ex=c.cic?`<path d="M74 60 L80 74" stroke="#b86a58" stroke-width="2" stroke-linecap="round"/><path d="M73 66 L79 66 M74 70 L80 70" stroke="#b86a58" stroke-width="1"/>`:'';
  if(c.brinco)ex+=`<circle cx="35" cy="66" r="3" fill="#e8ae3c"/><circle cx="85" cy="66" r="3" fill="#e8ae3c"/>`;
  if(c.bomba)ex+=`<g transform="translate(86,100) rotate(-20)"><rect width="10" height="18" rx="3" fill="#3a8fd0"/><rect x="2" y="-5" width="6" height="6" rx="1" fill="#e8e8e8"/></g>`;
  if(c.caneta)ex+=`<rect x="84" y="92" width="3" height="14" rx="1.4" fill="#2f86bf"/><rect x="84" y="90" width="3" height="4" fill="#e8ae3c"/>`;
  return `<svg viewBox="0 0 120 120" width="${s}" height="${s}" role="img" aria-label="${(c.nome||'Retrato').replace(/"/g,'')}" style="border-radius:50%;flex:none"><defs><clipPath id="${id}"><circle cx="60" cy="60" r="60"/></clipPath></defs><g clip-path="url(#${id})"><rect width="120" height="120" fill="${c.bg||'#1d3a46'}"/>${hairBack}${body}<ellipse cx="36" cy="57" rx="4.6" ry="7" fill="${sk}"/><ellipse cx="84" cy="57" rx="4.6" ry="7" fill="${sk}"/><ellipse cx="60" cy="54" rx="24" ry="29" fill="${sk}"/><path d="M38 66 Q40 86 60 86 Q80 86 82 66 Q80 80 60 82 Q40 80 38 66Z" fill="${sh}"/>${eyes}${brows}${nose}${fh?'':''}${mouth}${fh}${rg}${gl}${hairFront}${ex}</g></svg>`;
}
// Seu Pombo, de rosto cheio
function pomboRosto(s){
  s=s||44;const id='pg'+(++_rc);
  return `<svg viewBox="0 0 120 120" width="${s}" height="${s}" role="img" aria-label="Seu Pombo" style="border-radius:50%;flex:none"><defs><clipPath id="c${id}"><circle cx="60" cy="60" r="60"/></clipPath><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3fa98a"/><stop offset="1" stop-color="#8a5fbf"/></linearGradient></defs><g clip-path="url(#c${id})"><rect width="120" height="120" fill="#1d3a46"/>
  <ellipse cx="52" cy="118" rx="56" ry="34" fill="#b3c1c5"/><path d="M30 120 C28 96 40 84 56 84 C72 84 84 96 82 120Z" fill="url(#${id})" opacity=".9"/>
  <path d="M40 98 Q56 104 74 98 M38 108 Q56 114 76 108" stroke="rgba(0,0,0,.18)" stroke-width="1.6" fill="none"/>
  <path d="M50 96 L56 104 L62 96 L68 104 L68 112 L62 108 L56 112 L50 108 L44 112 L44 104Z" fill="#d1382c"/><circle cx="56" cy="102" r="3.4" fill="#a82a20"/>
  <circle cx="86" cy="106" r="6" fill="#e8ae3c"/><path d="M82 100 L80 94 M90 100 L92 94" stroke="#c0392b" stroke-width="3"/>
  <circle cx="54" cy="52" r="29" fill="#a9b8bd"/><path d="M30 60 C32 74 42 82 56 82 C46 74 40 68 38 58Z" fill="rgba(255,255,255,.12)"/>
  <path d="M30 70 Q44 86 66 84 L66 92 Q40 96 28 78Z" fill="url(#${id})" opacity=".85"/>
  <path d="M76 44 L106 54 C104 60 90 62 76 58Z" fill="#454d52"/><path d="M76 58 C90 62 104 60 106 54 C96 60 86 60 76 56Z" fill="#2c3236"/><ellipse cx="80" cy="45" rx="8" ry="5.5" fill="#eceeee"/><circle cx="90" cy="52" r="1.2" fill="#111"/>
  <circle cx="68" cy="46" r="8.5" fill="#f1f1ee"/><circle cx="68" cy="46" r="6.6" fill="#e8892c"/><circle cx="69" cy="46" r="3.4" fill="#141414"/><circle cx="70.4" cy="44.4" r="1.2" fill="#fff"/>
  <path d="M60 36 Q70 32 78 38" stroke="#7d8a8f" stroke-width="3.6" fill="none" stroke-linecap="round"/>
  <g fill="rgba(255,255,255,.13)" stroke="#e8ae3c" stroke-width="2.6"><circle cx="68" cy="46" r="12"/></g><path d="M56 44 L30 40" stroke="#e8ae3c" stroke-width="2.4"/>
  <path d="M26 40 C24 16 44 8 58 10 C76 12 84 24 80 40 C66 32 44 30 26 40Z" fill="#1c3866"/><path d="M26 40 C44 32 66 32 80 40 L100 38 C98 44 80 46 62 42 C46 40 34 42 26 40Z" fill="#14264a"/><circle cx="54" cy="22" r="6.5" fill="#e8ae3c"/><rect x="50" y="19" width="8" height="6" rx="1" fill="#fff6d8"/><path d="M50 19 L54 23 L58 19" stroke="#c9a23a" stroke-width="1" fill="none"/>
  <path d="M40 58 Q44 62 48 58 M34 66 Q40 70 46 66" stroke="rgba(0,0,0,.14)" stroke-width="1.4" fill="none"/></g></svg>`;
}
pomboSvg=function(s){return pomboRosto(s)};
// fichas
const ELENCO={
 pombo:{nome:'Hermenegildo Arrulho',ap:'Seu Pombo',idade:'14 anos de serviço',papel:'Observador do governo',bio:'Ex-pombo-correio da Presidência, aposentado por excesso de recados verdadeiros. Usa quepe dos Correios, lentes de aro dourado e uma gravata borboleta que ninguém lhe deu. Sabe de tudo, avisa tarde e nunca erra a conta. Só erra a data do próprio aniversário.',fala:'Eu só trago a carta. O conteúdo é culpa do remetente.',pombo:1},
 heitor:{nome:'Heitor Brandão',idade:58,papel:'Ministro da Fazenda',bio:'Economista, três décadas entre bancos e ministérios. Acredita que toda conta fecha e que o difícil é convencer o povo disso. Carrega uma caneta azul que nunca lhe emprestam duas vezes.',fala:'Presidente, a conta não tem partido.',c:{skin:'#d9a98a',hs:'calvo',hair:'#b9b9b9',brow:'#8a8a8a',gl:'rect',out:'terno',cloth:'#2e3a46',tie:'#7a8fa6',mouth:'serio',age:58,caneta:1,bg:'#1f3a4a'}},
 otavio:{nome:'Gen. Otávio Salgado',idade:61,papel:'Chefe do Estado-Maior',bio:'Filho e neto de militares, conhece cada quartel pelo nome do cozinheiro. Fala baixo, anota tudo e se lembra de todo "não" que ouviu. Tem uma cicatriz que conta três versões diferentes.',fala:'A ordem não pede licença, presidente. Pede data.',c:{skin:'#c58f6f',hs:'quepe',hair:'#8a8a8a',brow:'#6f6f6f',bw:1.6,fh:'bigode',fhc:'#9a9a9a',out:'farda',cloth:'#47603c',cap:'#4b6b3f',mouth:'serio',age:61,cic:1,bg:'#26372a'}},
 clarice:{nome:'Clarice Medeiros',idade:44,papel:'Jornalista do Diário de Aurora',bio:'Cobriu quatro governos e perdeu a conta dos telefonemas de ameaça. Não grita, pergunta. Tem o hábito de deixar o gravador ligado depois do "encerramos".',fala:'Eu só faço a pergunta. A resposta é por sua conta.',c:{skin:'#8d5a3f',hs:'cacho',hair:'#1d1512',out:'blazer',cloth:'#a63d2f',mouth:'leve',age:44,brinco:1,cracha:1,sobrancelha:1,bg:'#3b2a2e',ey:'#2a1a14'}},
 neide:{nome:'Dona Neide',idade:61,papel:'Feirante de Vila Nova',bio:'Viúva, cria o neto Davi desde que a filha foi trabalhar na capital. Vende feijão, farinha e conselho. Escreve cartas ao presidente com a mesma letra que usa nos preços da banca.',fala:'Não sei se o senhor lê isso. Só queria que soubesse que tem gente aqui.',c:{skin:'#a8734f',hs:'lenco',scarf:'#e8ae3c',hair:'#c9c9c9',brow:'#8a8a8a',gl:'redondo',glc:'#3a2a20',out:'avental',cloth:'#4a7a56',apron:'#e0ecd8',mouth:'sorriso',age:66,bg:'#2e4234'}},
 davi:{nome:'Davi',idade:9,papel:'Neto de Dona Neide',bio:'Joga bola no beco, torce pelo time da vila e conhece todos os atalhos da feira. Tem asma e uma bombinha que guarda no bolso como quem guarda um segredo.',fala:'Vó, hoje o posto tinha remédio?',c:{skin:'#a8734f',hs:'curto',hair:'#1b1411',brow:'#1b1411',out:'camisa',cloth:'#3568b0',listras:1,mouth:'sorriso',age:9,bomba:1,bg:'#2c4a5a',ey:'#2a1a14'}},
 valdemar:{nome:'Valdemar Prado',idade:67,papel:'Ex-presidente, seu padrinho político',bio:'Deu carona, pagou café e apostou no menino que hoje ocupa a cadeira dele. Caiu num escândalo de contratos e ainda acha que foi "um mal-entendido de cartório".',fala:'Eu confio em você, menino.',c:{skin:'#e0b79a',hs:'penteado',hair:'#e9e9e9',brow:'#d8d8d8',out:'terno',cloth:'#1f3556',tie:'#e8ae3c',mouth:'sorriso',age:67,bg:'#3a2f1f'}},
 com:{nome:'Marta Quintela',idade:52,papel:'Vice comunista',bio:'Ex-sindicalista, rouca de assembleia. Lê o orçamento como quem lê um poema e desconfia de tudo o que lucra.',fala:'Gente antes de lucro.',c:{skin:'#b9805d',hs:'curto',hair:'#2b1d1a',out:'blazer',cloth:'#7a1f1f',estrela:1,mouth:'serio',age:52,bw:1,bg:'#3a2020'}},
 lib:{nome:'Rui Almeida',idade:49,papel:'Vice liberal',bio:'Ex-banqueiro, fala em "eficiência" até no almoço de domingo. Usa relógio caro e jura que é por pontualidade.',fala:'Mercado calmo, Estado menor.',c:{skin:'#e6c3a3',hs:'penteado',hair:'#6b4a2b',out:'terno',cloth:'#1c2d4a',tie:'#2f9a6b',mouth:'leve',age:49,bg:'#1f3a3a'}},
 mil:{nome:'Cel. Augusto Teixeira',idade:63,papel:'Vice conservador-militar',bio:'Ex-comandante, acorda às cinco e acha que o resto do país devia fazer o mesmo. Respeita hierarquia, horário e bigode.',fala:'A ordem agradece.',c:{skin:'#c58f6f',hs:'curto',hair:'#8d8d8d',brow:'#777',bw:1.2,fh:'bigode',fhc:'#9d9d9d',out:'farda',cloth:'#4b4f3a',mouth:'serio',age:63,bg:'#2a3326'}},
 tec:{nome:'Dra. Helena Ramos',idade:46,papel:'Vice tecnocrata',bio:'Economista de carreira, tem planilha para tudo, inclusive para o próprio humor. Só se emociona com série histórica bem alinhada.',fala:'Mostre os dados e eu mostro o caminho.',c:{skin:'#e9c9ad',hs:'coque',hair:'#4a3a2c',gl:'rect',glc:'#444',out:'jaleco',cloth:'#cfd8dc',shirt:'#9bb0ba',mouth:'leve',age:46,bg:'#233c47'}},
 ver:{nome:'Frei Tomás Aragão',idade:57,papel:'Vice ambientalista e comunitário',bio:'Frade franciscano que prefere plantar a discursar. Anda de sandália em reunião de ministério e ninguém tem coragem de reclamar.',fala:'O país é uma casa. Cuide do quintal.',c:{skin:'#c9987a',hs:'tonsura',hair:'#6a4a30',fh:'barba',fhc:'#6a4a30',out:'habito',cloth:'#6b4f33',mouth:'leve',age:57,bg:'#2c3a2a'}},
 pop:{nome:'Zé Lacerda',idade:54,papel:'Vice populista',bio:'Ex-radialista, fala a língua do povo e às vezes a da própria cabeça. Aperta mão como quem passa troco e promete como quem paga em dobro.',fala:'Povo na rua, rádio ligado!',c:{skin:'#b87c58',hs:'bone',cap:'#d1382c',hair:'#2a2220',out:'camisa',cloth:'#e3b23c',mouth:'sorriso',age:54,bg:'#3a2a1a'}}
};
function eloFace(k,s){const e=ELENCO[k];return e.pombo?pomboRosto(s):rosto(Object.assign({nome:e.nome},e.c),s)}
function eloCard(k){const e=ELENCO[k];return `<div class="panel" style="display:flex;gap:12px;align-items:flex-start;margin:8px 0">${eloFace(k,72)}<div style="min-width:0"><b>${e.nome}</b>${e.ap?` <span class="mute small">"${e.ap}"</span>`:''}<div class="small mute">${typeof e.idade==='number'?e.idade+' anos · ':e.idade+' · '}${e.papel}</div><p class="small" style="margin:6px 0">${e.bio}</p><p class="small" style="margin:0;color:var(--gold)">"${e.fala}"</p></div></div>`}
A.elenco=()=>modal({kind:'elenco'});
function elencoModal(){
  const ks=['pombo'];if(S.vice&&S.vice.k&&ELENCO[S.vice.k])ks.push(S.vice.k);
  if(S.cp)ks.push('heitor','otavio','clarice','neide','davi','valdemar');
  return `<div class="modal" role="dialog" aria-modal="true"><div><div class="body" style="max-height:88vh;overflow:auto"><h2 style="margin-top:0">Elenco</h2><p class="small mute">As pessoas que cruzam o seu governo.</p>${ks.map(eloCard).join('')}<button class="pri" data-act="close">Fechar</button></div></div></div>`;
}
const ELNOMES=[[/Heitor/,'heitor'],[/Clarice/,'clarice'],[/Otávio|Salgado/,'otavio'],[/Neide/,'neide'],[/Valdemar/,'valdemar'],[/Seu Pombo|Relatório do/,'pombo']];
const _vm51=viewModal;
viewModal=function(){
  const m=S&&S.modals&&S.modals[0];
  if(m&&m.kind==='elenco')return elencoModal();
  let h=_vm51.apply(this,arguments);
  if(!m||!h)return h;
  if(m.kind==='evento'||m.kind==='texto'){
    const T=m.ev?m.ev.t:(m.titulo||'');
    if(/^Escolha seu/.test(T)){
      h=h.replace(/<button[^>]*data-act="evento"[\s\S]*?<\/button>/g,b=>{const k=Object.keys(ELENCO).find(k=>ELENCO[k].nome&&b.indexOf(ELENCO[k].nome)>=0&&!ELENCO[k].pombo);return k?b.replace(/(<button[^>]*>)/,'$1<span style="float:left;margin:0 10px 4px 0">'+eloFace(k,52)+'</span>'):b});
    }else{
      const n=ELNOMES.find(x=>x[0].test(T));
      if(n)h=h.replace(/(<div class="row" style="gap:12px">)<svg[\s\S]*?<\/svg>/,'$1'+eloFace(n[1],64));
    }
  }
  return h;
};
const _pp51=pomboPanel;
pomboPanel=function(){const h=_pp51.apply(this,arguments);return h.replace(/<\/div>$/,'<button data-act="elenco" style="padding:2px 10px;min-height:28px;font-size:12px;align-self:center">Elenco</button></div>')};
const _vc51=viceCard;
viceCard=function(){const h=_vc51.apply(this,arguments);const k=S.vice&&S.vice.k;return k&&ELENCO[k]?h.replace(/<div style="flex:none">[\s\S]*?<\/svg><\/div>/,'<div style="flex:none">'+eloFace(k,52)+'</div>'):h};
render();
// ===== Painel político com Códice =====
const qhsh=s=>{let h=2166136261;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0};
const qsr=s=>{let a=qhsh(s);return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const qpk=(r,a)=>a[Math.floor(r()*a.length)];
function rostoSeed(seed,o){
  o=o||{};const r=qsr(seed),f=o.g==='f',age=o.age||Math.round(40+r()*24);
  const skin=qpk(r,['#f0cdb0','#e6c3a3','#d9a98a','#c58f6f','#b87c58','#a8734f','#8d5a3f','#6f4530']);
  const old=age>=62,mid=age>=50;
  const hair=old?qpk(r,['#e9e9e9','#c9c9c9','#9a9a9a']):mid?qpk(r,['#8a8a8a','#4a3a2c','#2a2220','#b9b9b9']):qpk(r,['#1b1411','#2a2220','#4a3a2c','#6b4a2b','#8a5a2b']);
  let hs;if(f)hs=qpk(r,['curto','longo','coque','cacho','curto']);else hs=(age>=48&&r()<.4)?'calvo':qpk(r,['curto','penteado','curto']);
  const c={skin,hair,brow:hair,hs,age,g:o.g,eye:qpk(r,['#3a2a20','#2a1a14','#4a3a20','#2f4a3a']),mouth:qpk(r,['leve','leve','sorriso','serio']),bg:'hsl('+Math.floor(r()*360)+',32%,22%)',nome:o.nome};
  if(r()<.38)c.gl=qpk(r,['rect','redondo']);
  if(!f){if(r()<.25)Object.assign(c,{fh:'bigode',fhc:hair});else if(r()<.15)Object.assign(c,{fh:'barba',fhc:hair})}
  if(f&&r()<.5)c.brinco=1;
  const out=o.out||'terno';c.out=out;
  if(out==='terno'){c.cloth=qpk(r,['#1f2f4a','#2e3a46','#2b2b33','#4a3a30','#3a4a5a']);c.tie=qpk(r,['#a63d2f','#2f7a9a','#e8ae3c','#2f9a6b','#7a5fa6'])}
  if(out==='blazer'){c.cloth=qpk(r,['#7a1f3a','#2e5a7a','#3a6a4a','#5a3a7a','#a63d2f'])}
  if(out==='farda'){c.cloth='#47603c';c.cap='#4b6b3f'}
  if(out==='toga'){c.out='terno';c.cloth='#17171f';c.tie='#e8e8e8';c.shirt='#f2f2f2'}
  return c;
}
const qrs=(seed,o,s)=>rosto(rostoSeed(seed,o),s||56);
const PROFS_M=['Médico sanitarista','Engenheiro civil','Ex-prefeito de cidade média','Advogado trabalhista','Economista de banco público','Delegado aposentado','Agrônomo','Professor universitário','Ex-sindicalista','Promotor de justiça'];
const PROFS_F=['Médica sanitarista','Engenheira civil','Ex-prefeita de cidade média','Advogada trabalhista','Economista de banco público','Delegada aposentada','Agrônoma','Professora universitária','Ex-sindicalista','Promotora de justiça'];
const QUIRKS=['Só responde e-mail às cinco da manhã e depois reclama de cansaço.','Mantém um bonsai no gabinete que nunca recebeu verba e nunca reclamou.','Cita o avô em todas as reuniões, mesmo quando o avô não tem nada a ver.','Decide tudo no papel e depois pergunta ao assessor o que decidiu.','Tem o hábito de dizer "isso a gente resolve" sem dizer quem é a gente.','Carrega três canetas e nunca empresta nenhuma.','Chega sempre dez minutos antes e se ofende com quem não chega.','Faz as melhores piadas do ministério e as piores contas.','Só confia em planilha que ele mesmo montou.','Já foi demitido duas vezes e continua achando que tinha razão.'];
const IDEO_FR=v=>v<=-60?['“O Estado precisa estar à frente.”','”Quem lucra deve pagar mais.”']:v<=-20?['“Dá para crescer sem deixar ninguém para trás.”']:v<20?['“Governo bom é o que funciona.”']:v<60?['“Menos burocracia, mais resultado.”']:['“O mercado resolve melhor.”'];
const polLeader=(k)=>{const r=qsr('lead'+k);return {nome:qpk(r,NOMES1)+' '+qpk(r,NOMES2),g:r()<.5?'f':'m'}};
function polPessoa(id){
  const [t,k]=id.split(':');
  if(t==='min'){
    const m=S.mins.find(x=>x.k===k);if(!m)return null;
    if(S.cp&&k==='faz'&&ELENCO&&ELENCO.heitor&&m.nome===ELENCO.heitor.nome){const e=ELENCO.heitor;return{face:eloFace('heitor',92),nome:e.nome,papel:cargoOf(m),idade:e.idade,ideo:20,bio:e.bio,fala:e.fala,stats:[['Competência',m.comp],['Satisfação',m.satisf]]}}
    const r=qsr('m'+m.nome),f=m.g==='f',age=Math.round(40+r()*24),p=partyById(m.party);
    return{face:qrs('m'+m.nome,{g:m.g,age,out:f?'blazer':'terno',nome:m.nome},92),nome:m.nome,papel:cargoOf(m)+(p?' · '+p.sigla:''),idade:age,ideo:p?p.ideo:0,
      bio:`${qpk(r,f?PROFS_F:PROFS_M)}, ${Math.round(10+r()*25)} anos de carreira. ${qpk(r,QUIRKS)} ${m.satisf<40?'Anda desanimado com o governo e já ensaiou o discurso de demissão.':m.satisf>68?'Está satisfeito e diz isso a qualquer um.':'Cumpre o que promete, sem entusiasmo.'}`,
      fala:qpk(r,IDEO_FR(p?p.ideo:0)),stats:[['Competência',m.comp],['Satisfação',m.satisf]]};
  }
  if(t==='par'){
    const p=partyById(k);if(!p)return null;const L=polLeader(p.id),r=qsr('p'+p.id),age=Math.round(46+r()*20);
    return{face:qrs('par'+p.id,{g:L.g,age,out:L.g==='f'?'blazer':'terno',nome:L.nome},92),nome:L.nome,papel:'Presidente do '+p.sigla+(S.coalition.includes(p.id)?' · base do governo':p.player?' · seu partido':' · fora da base'),idade:age,ideo:p.ideo,
      bio:`Comanda o ${p.nome} há ${Math.round(4+r()*14)} anos. Lema do partido: ${p.lema.replace(/\.$/,"")}. ${qpk(r,QUIRKS)}`,fala:qpk(r,IDEO_FR(p.ideo)),stats:[['Cadeiras',p.seats],['Relação com você',Math.round(p.rel)]]};
  }
  if(t==='stf'){
    const j=S.stf&&S.stf.min[+k];if(!j)return null;const r=qsr('j'+j.nome),f=/a$/.test(j.nome.split(' ')[0]);
    return{face:qrs('stf'+j.nome,{g:f?'f':'m',age:j.age,out:'toga',nome:j.nome},92),nome:j.nome,papel:'Ministro'+(f?'a':'')+' do Supremo · indicado por '+j.by,idade:j.age,ideo:j.ideo,
      bio:`${qpk(r,['Doutor','Doutora'])} em direito constitucional, ${Math.round(15+r()*25)} anos de magistratura. ${qpk(r,QUIRKS)} Costuma votar com a corrente ${ideoLabel(j.ideo).toLowerCase()}.`,fala:qpk(r,IDEO_FR(j.ideo)),stats:[['Tendência (−100 esq · +100 dir)',j.ideo]]};
  }
  if(t==='for'){
    const nm={mil:'Forças Armadas',elite:'Elite econômica',pop:'Povo e sindicatos'}[k],val={mil:S.mil,elite:S.elite,pop:S.pop}[k];
    if(k==='mil'&&S.cp&&ELENCO&&ELENCO.otavio){const e=ELENCO.otavio;return{face:eloFace('otavio',92),nome:e.nome,papel:'Voz das Forças Armadas',idade:e.idade,ideo:50,bio:e.bio,fala:e.fala,stats:[['Apoio dos militares',Math.round(S.mil)]]}}
    const L=polLeader(k),r=qsr('f'+k),age=Math.round(52+r()*14);
    return{face:qrs('for'+k,{g:L.g,age,out:k==='mil'?'farda':(L.g==='f'?'blazer':'terno'),nome:L.nome},92),nome:(k==='mil'?'Gen. ':'')+L.nome,papel:'Voz de: '+nm,idade:age,ideo:{mil:50,elite:65,pop:-30}[k],
      bio:`Fala em nome de ${nm.toLowerCase()} e acredita nisso mais do que eles próprios. ${qpk(r,QUIRKS)}`,fala:{mil:'“A ordem não pede licença.”',elite:'“Estabilidade é a palavra mais bonita do dicionário.”',pop:'“Quem sente no bolso sabe quem governa.”'}[k],stats:[['Apoio a você',Math.round(val)]]};
  }
  return null;
}
A.politica=()=>{S.pol=S.pol||{tab:'leg',sel:null};modal({kind:'politica'})};
A.pol_tab=k=>{S.pol.tab=k;S.pol.sel=null};
A.pol_sel=id=>{S.pol.sel=id};
const polBar=(l,v,mn,mx)=>`<div class="small" style="margin:5px 0"><div class="row" style="justify-content:space-between"><span class="mute">${l}</span><b class="mono">${v}</b></div><div class="bar"><div style="width:${Math.max(2,Math.min(100,(v-mn)/(mx-mn)*100))}%;background:var(--gold)"></div></div></div>`;
function polCodex(){
  const p=polPessoa(S.pol.sel);if(!p)return '';
  return `<div class="panel hi sin" style="margin:0 0 12px"><div class="row" style="justify-content:space-between;flex-wrap:nowrap;align-items:flex-start;gap:8px"><p class="small mute" style="margin:0;letter-spacing:.1em">CÓDICE</p><button data-act="pol_sel" data-arg="" style="padding:2px 10px;min-height:26px;font-size:12px">Fechar</button></div>
  <div style="display:flex;gap:12px;align-items:flex-start;margin-top:6px">${p.face}<div style="min-width:0"><b style="font-size:17px">${p.nome}</b><div class="small mute">${p.papel}</div><div class="small" style="margin-top:4px"><span class="chip">${p.idade} anos</span> <span class="chip">${ideoLabel(p.ideo)}</span></div></div></div>
  <p class="small" style="margin:10px 0 6px">${p.bio}</p><p class="small" style="margin:0 0 6px;color:var(--gold)">${p.fala}</p>${p.stats.map(s=>polBar(s[0],s[1],s[0].indexOf('−100')>=0?-100:0,s[0].indexOf('−100')>=0?100:(s[0]==='Cadeiras'?40:100))).join('')}</div>`;
}
function polCard(id,sub){const p=polPessoa(id);if(!p)return '';return `<button data-act="pol_sel" data-arg="${id}" style="display:flex;gap:10px;align-items:center;text-align:left;width:100%;margin:5px 0;padding:8px"><span style="flex:none">${p.face.replace(/width="92" height="92"/,'width="46" height="46"')}</span><span style="min-width:0"><b>${p.nome}</b><br><span class="small mute">${sub||p.papel}</span></span></button>`}
function hemi(){
  const parts=S.parties.slice().sort((a,b)=>a.ideo-b.ideo),tot=parts.reduce((a,p)=>a+p.seats,0);
  const rows=[[56,12],[72,16],[88,20],[104,24],[120,28]],pts=[];rows.forEach(([R,n])=>{for(let k=0;k<n;k++){const a=Math.PI*(1-k/(n-1));pts.push([160+R*Math.cos(a),134-R*Math.sin(a),a])}});
  pts.sort((a,b)=>b[2]-a[2]);const N=pts.length;let i=0,dots='';
  parts.forEach(p=>{const n=Math.round(p.seats/tot*N);for(let k=0;k<n&&i<N;k++,i++){dots+=`<circle cx="${pts[i][0].toFixed(1)}" cy="${pts[i][1].toFixed(1)}" r="4.2" fill="${p.cor}" ${S.coalition.includes(p.id)?'stroke="#fff" stroke-width="1.2"':''}/>`}});
  while(i<N){dots+=`<circle cx="${pts[i][0].toFixed(1)}" cy="${pts[i][1].toFixed(1)}" r="4.2" fill="#555"/>`;i++}
  const cs=coalSeats();
  return `<svg viewBox="0 0 320 150" width="100%" role="img" aria-label="Plenário">${dots}<text x="160" y="118" text-anchor="middle" font-size="26" fill="var(--fg)" style="font-weight:700">${tot}</text><text x="160" y="134" text-anchor="middle" font-size="10" fill="var(--mute)">cadeiras · maioria ${R().need||51}</text></svg>
  <div class="row small" style="gap:6px;flex-wrap:wrap;margin:2px 0 8px"><span class="chip">Governo <b>${cs}</b></span><span class="chip">Oposição <b>${tot-cs}</b></span><span class="chip" style="border-color:#fff">contorno branco = base</span></div>`;
}
function polBody(){
  const t=S.pol.tab;
  if(t==='gab')return `<p class="small mute">Seus ministros. Toque para abrir o Códice.</p>${(S.mins||[]).map(m=>polCard('min:'+m.k,cargoOf(m)+' · satisf. '+Math.round(m.satisf))).join('')}`;
  if(t==='fac'){
    const cs=S.parties.filter(p=>S.coalition.includes(p.id)),op=S.parties.filter(p=>!S.coalition.includes(p.id));
    const blk=(n,L)=>`<div class="panel"><b>${n}</b> <span class="mono small mute">${L.reduce((a,p)=>a+p.seats,0)} cadeiras</span>${L.map(p=>polCard('par:'+p.id,p.nome+' · '+p.seats+' cad.')).join('')}</div>`;
    return `${blk('Base do governo',cs)}${blk('Oposição e independentes',op)}<div class="panel"><b>Forças fora do Congresso</b>${['mil','elite','pop'].map(k=>polCard('for:'+k,{mil:'Forças Armadas · apoio '+Math.round(S.mil),elite:'Elite econômica · apoio '+Math.round(S.elite),pop:'Povo e sindicatos · apoio '+Math.round(S.pop)}[k])).join('')}</div>`;
  }
  if(t==='leg')return `${hemi()}<div class="panel"><b>Líderes de partido</b>${S.parties.slice().sort((a,b)=>b.seats-a.seats).slice(0,5).map(p=>polCard('par:'+p.id,p.sigla+' · '+p.seats+' cadeiras')).join('')}</div>`;
  if(t==='jud'){
    if(!S.stf)return '<p class="small mute">Este regime não tem Supremo independente.</p>';
    const av=Math.round(S.stf.min.reduce((a,m)=>a+m.ideo,0)/S.stf.min.length);
    return `<p class="small mute">Tendência média do Supremo: <b>${ideoLabel(av)}</b> (${av}).</p><div class="panel">${S.stf.min.map((j,i)=>polCard('stf:'+i,'ideologia '+ideoLabel(j.ideo)+' · '+j.age+' anos')).join('')}</div>${(S.stf.q&&S.stf.q.length)?`<div class="panel hi small"><b>Leis contestadas:</b> ${S.stf.q.map(q=>q.nome).join('; ')}</div>`:''}`;
  }
  return '';
}
function politicaModal(){
  S.pol=S.pol||{tab:'leg',sel:null};const tb=[['gab','Gabinete'],['fac','Facções'],['leg','Legislativo'],['jud','Judiciário']];
  return `<div class="modal" role="dialog" aria-modal="true"><div><div class="body" style="max-height:92vh;overflow:auto"><div class="row" style="justify-content:space-between;flex-wrap:nowrap"><h2 style="margin:0">Panorama político</h2><button data-act="close">Fechar</button></div>
  <div class="pills" style="margin:10px 0">${tb.map(([k,n])=>`<button class="${S.pol.tab===k?'on':''}" data-act="pol_tab" data-arg="${k}">${n}</button>`).join('')}</div>${S.pol.sel?polCodex():''}${polBody()}</div></div></div>`;
}
const _vm52=viewModal;
viewModal=function(){const m=S&&S.modals&&S.modals[0];if(m&&m.kind==='politica')return politicaModal();return _vm52.apply(this,arguments)};
const _pp52=pomboPanel;
pomboPanel=function(){const h=_pp52.apply(this,arguments);return h.replace(/<\/div>$/,'<button data-act="politica" style="padding:2px 10px;min-height:28px;font-size:12px;align-self:center">Política</button></div>')};
const _vmain52=viewMain;
viewMain=function(){const h=_vmain52.apply(this,arguments);return h.replace(/(data-arg="partido">Partido<\/button>)/,'$1<button data-act="politica">Política</button>')};
render();
// ===== Cenas de gabinete: diálogos com opções numeradas =====
function falasDe(m){
  if(!m.ev)return null;if(m.ev.falas)return m.ev.falas;
  const t=m.ev.t||'',F=(S.cp&&S.cp.fl)||{};
  if(/Heitor Brandão apresenta o plano/.test(t))return [['heitor','Presidente: caixa em 10 bilhões, inflação em 9,5% e dívida em 88% do PIB. Quem montou esse orçamento usou lápis e fé.'],['pombo','Para constar: o lápis era emprestado.'],['eu','Quais são as saídas?'],['heitor','Três. Todas têm preço, e o preço é cobrado de gente diferente.']];
  if(/publica um dossiê/.test(t))return [['clarice','Vou ser direta: um contrato da Vasconcelos & Filhos passou por gente do seu partido. Publico amanhã, com ou sem comentário.'],['heitor','O nome do Valdemar está na página 3, presidente. Ele ligou ontem, lembra?'],['valdemar','Menino, eu sempre fui seu amigo. Não deixe a imprensa me transformar em cenário.'],['pombo','Amigo de quem, ainda não ficou claro.']];
  if(/pede mais verba/.test(t))return [['otavio','O quartel está sucateado, presidente. Proponho a Operação Aurora Segura: mais verba e mais presença nas ruas.'],['heitor','Esse dinheiro não existe. A última vez que existiu foi ontem, em outro orçamento.'],['otavio','Dinheiro eu respeito. Mas o silêncio do governo diante dos quartéis também tem um custo.'],['pombo','Isso foi uma ameaça educada. Educada é o forte dele.']];
  if(/quer uma conversa a sós/.test(t))return [['heitor',F.min==='duro'?'Vi gente chorando por causa dos meus números. Preciso saber se valeu.':F.min==='gasto'?'Passei três anos avisando da conta. Ela chegou, presidente. Não quero ser o homem que assinou o calote.':'Fomos devagar. Não sei se agradamos a alguém, mas ninguém caiu da ponte.'],['pombo','Ele fechou a porta. Quando ministro fecha a porta, o assunto é maior que o orçamento.']];
  if(/escreve do exílio/.test(t))return [['valdemar',F.jor==='hostil'?'Menino, você me segurou quando todos largaram. Agora preciso de um indulto antes que o Supremo me alcance.':F.jor==='aliada'?'Você me vendeu, menino. Vou depor contra o seu governo e contar tudo o que sei.':'Sigo de longe. O país não me esqueceu, mas você me esqueceu.'],['heitor','Se o senhor indultar, o Congresso acorda hoje. Se negar, o padrinho acorda zangado.'],['pombo','Dos dois, o Congresso morde mais. O padrinho, porém, sabe onde o senhor mora.']];
  if(/Greve geral e o general/.test(t))return [['otavio','Ou a ordem volta hoje, ou volta amanhã sem o senhor.'],['pombo','Lá fora a Clarice já está ao vivo. Hoje ela também não tem nada contra o senhor.'],['heitor','A greve custa mais do que a pauta. A repressão custa mais do que a greve.']];
  if(/O cerco do Congresso/.test(t))return [['clarice','Série final no ar. As assinaturas estão a duas do impeachment.'],['pombo','Duas assinaturas. É a distância entre um mandato e um livro de memórias.'],['heitor',F.minLeal?'Estou com o senhor. Mas preciso que decida rápido.':'Eu já saí. Mas ainda leio os jornais.']];
  if(/A tempestade chega/.test(t))return [['heitor','O Fundo oferece socorro com condições. Condição, presidente, é o nome elegante de "faça o que eu mandar".'],['pombo','A moratória é pedir licença ao relógio. Ele não escuta.'],['eu','E gastar?'],['heitor','Gastar é remédio e veneno. Depende de quem aguenta a dose.']];
  if(/A NOITE DO PLANALTO/.test(t))return [['otavio','O Exército está pronto. Basta uma palavra.'],['clarice','Estou ao vivo. Diga ao país o que quiser, eu transmito inteiro.'],['heitor',F.minLeal?'Seja qual for a decisão, estou aqui.':'Eu estaria aí, se o senhor tivesse me chamado.'],['neide','(Na feira, Dona Neide para de pesar o feijão para ouvir o rádio.)']];
  return null;
}
function cnWho(w){
  if(w==='pombo')return{n:'Seu Pombo',f:pomboRosto(44),it:1};
  if(w==='eu')return{n:S.prof?S.prof.nome:'Você',f:S.prof?fotoHtml(S.prof.foto,44):'',me:1};
  if(w==='vice'&&S.vice&&ELENCO[S.vice.k])return{n:ELENCO[S.vice.k].nome,f:eloFace(S.vice.k,44)};
  if(w.indexOf('min:')===0){const p=polPessoa(w);return p?{n:p.nome,f:p.face.replace(/width="92" height="92"/,'width="44" height="44"')}:{n:'Ministro',f:''}}
  if(ELENCO[w])return{n:ELENCO[w].nome,f:eloFace(w,44)};
  return{n:'',f:''};
}
function cenaModal(m,F){
  m.i=m.i||0;const last=F.length-1,ev=m.ev;
  const lines=F.slice(0,m.i+1).map((l,k)=>{const o=cnWho(l[0]),nw=k===m.i;
    return `<div class="cn-l${nw?' sin':''}${o.me?' cn-me':''}" style="--d:0">${o.f}<div class="cn-b${o.it?' cn-it':''}"><span class="cn-n2">${o.n}</span><div>${l[1]}</div></div></div>`}).join('');
  const an=animFor(m);
  const ops=m.i>=last?`<div class="sin" style="margin-top:12px">${ev.op.map((o,i)=>`<button class="cn-op" data-act="evento" data-arg="${i}"><b class="cn-n">${i+1}</b><span>${o.t}</span></button>`).join('')}</div>`:`<div style="margin-top:12px;text-align:right"><button class="pri" data-act="cena_next">Continuar ▸</button></div>`;
  return `<div class="modal" role="dialog" aria-modal="true"><div><div class="body cn-scroll" style="max-height:92vh;overflow:auto"><p class="small mute" style="margin:0 0 6px;letter-spacing:.12em">CENA · GABINETE PRESIDENCIAL</p><h2 style="margin:0 0 8px">${ev.t}</h2>${an&&m.i===0?animHtml(an,{}):''}${lines}${ops}</div></div></div>`;
}
A.cena_next=()=>{const m=S.modals[0];if(m)m.i=(m.i||0)+1};
const cn53=document.createElement('style');
cn53.textContent=`.cn-l{display:flex;gap:10px;align-items:flex-start;margin:10px 0}.cn-l>svg,.cn-l>img{flex:none}.cn-me{flex-direction:row-reverse}.cn-me .cn-b{border-color:var(--gold)}
.cn-b{background:rgba(255,255,255,.04);border:1px solid var(--line,#243a43);border-radius:12px;padding:8px 12px;font-size:14px;line-height:1.45;min-width:0}.cn-it{font-style:italic;color:var(--mute)}
.cn-n2{display:block;font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:var(--gold);font-weight:700;margin-bottom:2px}
.cn-op{display:flex;gap:10px;align-items:flex-start;width:100%;text-align:left;margin:6px 0;padding:10px 12px}.cn-n{flex:none;width:24px;height:24px;border-radius:50%;background:var(--gold);color:#111;display:inline-flex;align-items:center;justify-content:center;font-size:13px}`;
document.head.appendChild(cn53);
const _vm53=viewModal;
viewModal=function(){const m=S&&S.modals&&S.modals[0];if(m&&m.kind==='evento'){const F=falasDe(m);if(F)return cenaModal(m,F)}return _vm53.apply(this,arguments)};
const _r53=render;
render=function(){_r53.apply(this,arguments);try{document.querySelectorAll('.cn-scroll').forEach(e=>{e.scrollTop=e.scrollHeight})}catch(e){}};
// cenas aleatórias de gabinete no modo livre
function freeCena(){
  if(!S.mins||!S.mins.length)return;
  const m=S.mins[Math.floor(Math.random()*S.mins.length)],id='min:'+m.k,c=cargoOf(m).toLowerCase(),m2=S.mins.filter(x=>x!==m)[Math.floor(Math.random()*(S.mins.length-1))],T=Math.floor(Math.random()*4);
  const fx=()=>{clampAll()};
  if(T===0)return modal({kind:'evento',ev:{ic:'moeda',t:'Reunião de ministério: pedido de verba',txt:'',falas:[[id,`Presidente, a pasta ${c.replace('secretário ','').replace('secretária ','')} está no osso. Preciso de mais verba, ou paro de prometer.`],['pombo','"Paro de prometer" é a versão polida de "paro de trabalhar".']],op:[
    {t:'Atender o pedido (caixa −, ministro satisfeito)',f:()=>{S.treasury-=4;m.satisf=Math.min(100,m.satisf+10);S.pop+=1;fx()}},
    {t:'Negar (ministro ressentido)',f:()=>{m.satisf=Math.max(0,m.satisf-9);fx()}},
    {t:'Exigir um plano de cortes antes',f:()=>{m.satisf=Math.max(0,m.satisf-2);S.treasury+=2;fx()}}]}});
  if(T===1&&m2)return modal({kind:'evento',ev:{ic:'papel',t:'Reunião de ministério: acusação de vazamento',txt:'',falas:[[id,`Presidente, desconfio que ${m2.nome} está vazando documentos para a imprensa.`],['pombo','Quando dois ministros se acusam, um deles está certo. Normalmente é o que fala mais baixo.']],op:[
    {t:`Abrir investigação sobre ${m2.nome} (escândalo +2, ${m2.nome.split(' ')[0]} abalado)`,f:()=>{S.scandal+=2;m2.satisf=Math.max(0,m2.satisf-8);fx()}},
    {t:'Ignorar o assunto (escândalo +4)',f:()=>{S.scandal+=4;fx()}},
    {t:'Chamar os dois e pedir paz',f:()=>{m.satisf=Math.max(0,m.satisf-2);m2.satisf=Math.max(0,m2.satisf-2);fx()}}]}});
  if(T===2&&S.vice&&S.vice.k&&ELENCO[S.vice.k]){const k=S.vice.k,L={com:['O povo precisa sentir o Estado. Mais assistência, menos desculpa.',{pop:2,elite:-2}],lib:['Corte despesa e o mercado agradece. É só ter coragem de ser antipático.',{elite:2,pop:-1}],mil:['O país precisa de ordem. O resto é conversa.',{mil:3,pop:-1}],tec:['Antes de decidir, olhe a série histórica. Ela nunca mente, só incomoda.',{elite:1,scandal:-1}],ver:['Cuide do quintal. A conta ambiental chega depois.',{pop:1,elite:-1}],pop:['Fale com o povo, presidente. Ele ouve melhor do que o Congresso.',{pop:3,elite:-1}]}[k]||['Estou aqui se precisar.',{}];
    return modal({kind:'evento',ev:{ic:'estrela',t:'O vice pede uma palavra',txt:'',falas:[['vice',L[0]],['pombo','Conselho de vice é como previsão do tempo: acerta quando ele tem sorte.']],op:[
      {t:'Seguir o conselho do vice (lealdade +)',f:()=>{Object.keys(L[1]).forEach(x=>S[x]=(S[x]||0)+L[1][x]);if(S.vice)S.vice.lea=Math.min(100,(S.vice.lea||50)+6);fx()}},
      {t:'Agradecer e seguir o próprio caminho (lealdade −)',f:()=>{if(S.vice)S.vice.lea=Math.max(0,(S.vice.lea||50)-4);fx()}}]}})}
  return modal({kind:'evento',ev:{ic:'papel',t:'Reunião de ministério: ameaça de demissão',txt:'',falas:[[id,'Presidente, estou cansado de ser ouvido e não atendido. Se nada mudar, entrego a pasta.'],['pombo','Ameaça de demissão é pedido de aumento com roupa social.']],op:[
    {t:'Pedir que fique, prometendo mais autonomia (satisfação +)',f:()=>{m.satisf=Math.min(100,m.satisf+8);S.elite-=1;fx()}},
    {t:'Aceitar a saída e trocar o ministro',f:()=>{const n=newMinister(m.k,m.party);S.mins[S.mins.indexOf(m)]=n;S.pop-=1;fx()}}]}});
}
const _cy53=closeYear;
closeYear=function(){_cy53.apply(this,arguments);try{if(!S.cp&&!S.over&&Math.random()<.55)freeCena()}catch(e){console.error(e)}};
render();
// ===== Lupa do estado: mapa-mesa aproximado com cidades, gente e obras =====
const LP={cv:null,on:false,ptr:{},moved:0,hits:[],obra:{},prev:{},cache:{}};
const LPT=[['sau','Hospital','saude',18,'Atende a população do estado. Com mais investimento, a fila encolhe e a mortalidade cai.'],['edu','Escola','educ',14,'Educação básica e técnica. Resultado demora anos, mas sustenta o futuro do estado.'],['ind','Fábrica','ind',20,'Gera emprego e arrecadação. Atrai gente e também pressiona a infraestrutura.'],['infra','Torre/estrada','infra',15,'Energia, telecom e estradas. Sem isso nada mais cresce direito.']];
function lpRnd(seed){let s=seed>>>0||1;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}}
function lpInside(ring,x,y){let ins=false;for(let a=0,b=ring.length-1;a<ring.length;b=a++){const pa=ring[a],pb=ring[b];if((pa[1]>y)!==(pb[1]>y)&&x<(pb[0]-pa[0])*(y-pa[1])/(pb[1]-pa[1])+pa[0])ins=!ins}return ins}
function lpModel(u){
  if(LP.cache[u.sig])return LP.cache[u.sig];
  const g=m3Geo()[u.sig],ring=g.rings.slice().sort((a,b)=>b.area-a.area)[0],xs=ring.map(p=>p[0]),ys=ring.map(p=>p[1]);
  const b={x0:Math.min(...xs),x1:Math.max(...xs),y0:Math.min(...ys),y1:Math.max(...ys)},R=lpRnd(hs(u.sig)||777);
  const pts=[],gap=Math.max(4,Math.min(b.x1-b.x0,b.y1-b.y0)/5),cs=[{x:g.gx,y:g.gy}];
  if(!lpInside(ring,cs[0].x,cs[0].y)){cs[0]={x:g.cx,y:g.cy}}
  for(let i=0;i<900&&cs.length<Math.max(3,Math.min(5,(u.cid||[]).length));i++){const x=b.x0+R()*(b.x1-b.x0),y=b.y0+R()*(b.y1-b.y0);if(!lpInside(ring,x,y)||!lpInside(ring,x+3,y+3)||!lpInside(ring,x-3,y-3))continue;if(cs.some(o=>Math.hypot(o.x-x,o.y-y)<gap))continue;cs.push({x,y})}
  const cities=cs.map((c,i)=>{const n=i===0?26:9+Math.floor(R()*7),bl=[];for(let k=0;k<n;k++){const a=R()*6.28,r=Math.sqrt(R())*(i===0?4.6:2.8);bl.push({x:c.x+Math.cos(a)*r,y:c.y+Math.sin(a)*r,h:(i===0?1+R()*3.4:.7+R()*1.7),w:.55+R()*.5,c:R()})}
    return {x:c.x,y:c.y,nome:i===0?u.cap:(u.cid.filter(n=>n!==u.cap)[i-1]||'Vila '+i),cap:i===0,bl,ppl:Array.from({length:i===0?30:12},()=>({a:R()*6.28,r:R()*(i===0?5:3.2),s:.4+R()*.9,ph:R()*6.28}))}});
  const roads=[];for(let i=1;i<cities.length;i++){let j=0,d=1e9;for(let k=0;k<i;k++){const dd=Math.hypot(cities[i].x-cities[k].x,cities[i].y-cities[k].y);if(dd<d){d=dd;j=k}}roads.push({a:cities[i],b:cities[j],off:(R()-.5)*8,v:[0,1].map(()=>({t:R(),sp:.0002+R()*.0003}))})}
  const slots=[];for(let i=0;i<24&&slots.length<12;i++){}
  const sl=[];for(let i=0;i<1200&&sl.length<16;i++){const x=b.x0+R()*(b.x1-b.x0),y=b.y0+R()*(b.y1-b.y0);if(!lpInside(ring,x,y)||!lpInside(ring,x+2,y+2)||!lpInside(ring,x-2,y-2))continue;if(cities.some(c=>Math.hypot(c.x-x,c.y-y)<5.5))continue;if(sl.some(o=>Math.hypot(o.x-x,o.y-y)<Math.max(4,gap*.55)))continue;sl.push({x,y})}
  const river=[];{let x=b.x0+R()*(b.x1-b.x0),y=b.y0;for(let i=0;i<14;i++){river.push([x,y]);x+=(R()-.5)*(b.x1-b.x0)*.25;y+=(b.y1-b.y0)/13}}
  const dots=Array.from({length:70},()=>{const x=b.x0+R()*(b.x1-b.x0),y=b.y0+R()*(b.y1-b.y0);return lpInside(ring,x,y)?[x,y,R()]:null}).filter(Boolean);
  return LP.cache[u.sig]={ring,b,cities,roads,sl,river,dots};
}
A.lupa=sig=>{S.lupa={sig,z:1,px:0,py:0,sel:null};LP.cv=null;S.uf=sig};
A.lupa_off=()=>{S.lupa=null;LP.cv=null};
A.lupa_z=d=>{if(S.lupa)S.lupa.z=clamp(S.lupa.z*(d==='+'?1.4:1/1.4),.7,7)};
A.lupa_cid=i=>{const L=S.lupa;if(!L)return;const c=lpModel(ufOf(L.sig)).cities[+i];if(c)L.focus={x:c.x,y:c.y,z:5.5}};
A.lupa_sel=()=>{if(S.lupa)S.lupa.sel=null};
A.lupa_inv=k=>{const L=S.lupa;if(!L)return;const u=ufOf(L.sig),t=LPT.find(x=>x[2]===k);if(!t||S.treasury<t[3])return;investUF(L.sig,k);LP.obra[L.sig+':'+t[0]]=performance.now();if(L.sel&&L.sel.k===t[0])L.sel={...L.sel}};
function lpInit(){
  const cv=document.createElement('canvas');cv.className='lpcv';cv.style.cssText='width:100%;height:100%;display:block;touch-action:none;cursor:grab';LP.cv=cv;
  cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);LP.ptr[e.pointerId]={x:e.clientX,y:e.clientY};LP.moved=0});
  cv.addEventListener('pointermove',e=>{const p=LP.ptr[e.pointerId];if(!p||!S.lupa)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;LP.moved+=Math.abs(dx)+Math.abs(dy);S.lupa.px+=dx;S.lupa.py+=dy;p.x=e.clientX;p.y=e.clientY});
  const up=e=>{const had=LP.ptr[e.pointerId];delete LP.ptr[e.pointerId];if(had&&LP.moved<8&&e.type==='pointerup'){const r=cv.getBoundingClientRect();lpPick(e.clientX-r.left,e.clientY-r.top)}};
  cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
  cv.addEventListener('wheel',e=>{e.preventDefault();if(S.lupa)S.lupa.z=clamp(S.lupa.z*Math.exp(-e.deltaY*.0012),.7,7)},{passive:false});
}
function lpPick(x,y){let best=null,bd=1e9;LP.hits.forEach(h=>{const d=Math.hypot(h.x-x,h.y-y);if(d<h.r&&d<bd){bd=d;best=h}});S.lupa.sel=best?{kind:best.kind,k:best.k,i:best.i,nome:best.nome}:null;render()}
function lpBox(ctx,P,x,y,w,h,col,yaw){
  const s=w/2,q=[[-s,-s],[s,-s],[s,s],[-s,s]].map(p=>[x+p[0],y+p[1]]);
  const f=(a,b,k)=>{const A_=P(a[0],a[1],0),B_=P(b[0],b[1],0),C=P(b[0],b[1],h),D=P(a[0],a[1],h);ctx.fillStyle=lpSh(col,k);ctx.beginPath();ctx.moveTo(A_[0],A_[1]);ctx.lineTo(B_[0],B_[1]);ctx.lineTo(C[0],C[1]);ctx.lineTo(D[0],D[1]);ctx.closePath();ctx.fill()};
  f(q[1],q[2],.62);f(q[2],q[3],.8);
  ctx.fillStyle=lpSh(col,1.08);ctx.beginPath();q.forEach((p,i)=>{const T=P(p[0],p[1],h);i?ctx.lineTo(T[0],T[1]):ctx.moveTo(T[0],T[1])});ctx.closePath();ctx.fill();
}
const lpSh=(c,k)=>`rgb(${Math.min(255,c[0]*k|0)},${Math.min(255,c[1]*k|0)},${Math.min(255,c[2]*k|0)})`;
function lpFrame(t){
  const cv=LP.cv;if(!cv||!cv.isConnected||!S||!S.lupa){LP.on=false;return}
  requestAnimationFrame(lpFrame);if(document.hidden||document.body.classList.contains('painel-aberto'))return;
  const dpr=Math.min(2,devicePixelRatio||1),W=cv.clientWidth,H=cv.clientHeight;if(!W)return;
  if(cv.width!==Math.round(W*dpr)||cv.height!==Math.round(H*dpr)){cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr)}
  const ctx=cv.getContext('2d');ctx.setTransform(dpr,0,0,dpr,0,0);
  const L=S.lupa,u=ufOf(L.sig),M=lpModel(u),bw=M.b.x1-M.b.x0,bh=M.b.y1-M.b.y0,sc0=Math.min(W/(bw*1.25),H/(bh*1.1))*.8,sc=sc0*L.z;
  const ya=-.55,cyw=Math.cos(ya),syw=Math.sin(ya),pt=.85,sp=Math.sin(pt),cp=Math.cos(pt),mx=(M.b.x0+M.b.x1)/2,my=(M.b.y0+M.b.y1)/2;
  LP.sc=sc;const P=(x,z,y)=>{x-=mx;z-=my;const X=x*cyw-z*syw,Z=x*syw+z*cyw,f=Math.max(.72,Math.min(1.38,1+((Z*sp*sc+L.py)/H)*.45));return [W/2+L.px+X*sc*f,H/2+L.py+(Z*sp-y*cp)*sc*f]};
  if(L.focus){const f=L.focus,q0=P(f.x,f.y,0);L.px+=(W/2-q0[0])*.1;L.py+=(H/2-q0[1])*.1;L.z+=(f.z-L.z)*.08;if(Math.abs(W/2-q0[0])<2&&Math.abs(H/2-q0[1])<2&&Math.abs(f.z-L.z)<.05)L.focus=null}
  // mesa
  const bg=ctx.createRadialGradient(W/2,H/2,20,W/2,H/2,Math.max(W,H)*.8);bg.addColorStop(0,'#1c3a45');bg.addColorStop(1,'#0a1419');ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
  // papel do mapa (cartografia)
  const col=m3Rgb(ufColor(u,S.ufMode||'reg')),par=[216,200,155],gc=par.map((v,i)=>v*.82+col[i]*.18);
  const path=(h,off)=>{ctx.beginPath();M.ring.forEach((p,i)=>{const q=P(p[0],p[1],h);i?ctx.lineTo(q[0],q[1]+(off||0)):ctx.moveTo(q[0],q[1]+(off||0))});ctx.closePath()};
  path(0,sc*.9);ctx.fillStyle='rgba(0,0,0,.45)';ctx.fill();path(0,sc*.35);ctx.fillStyle='#5b4630';ctx.fill();
  path(0);ctx.fillStyle=`rgb(${gc.map(v=>v|0)})`;ctx.fill();ctx.strokeStyle='#8b6b35';ctx.lineWidth=2;ctx.stroke();
  ctx.save();path(0);ctx.clip();
  // textura/curvas de nível
  ctx.strokeStyle='rgba(120,90,40,.16)';ctx.lineWidth=1;for(let k=1;k<5;k++){ctx.beginPath();M.ring.forEach((p,i)=>{const cx_=mx+(p[0]-mx)*(1-k*.17),cy_=my+(p[1]-my)*(1-k*.17),q=P(cx_,cy_,0);i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1])});ctx.closePath();ctx.stroke()}
  ctx.fillStyle='rgba(90,70,30,.35)';M.dots.forEach(d=>{const q=P(d[0],d[1],0);ctx.fillRect(q[0],q[1],1.3,1.3)});
  // rio
  ctx.strokeStyle='#5aa3bd';ctx.lineWidth=Math.max(2,sc*.45);ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();M.river.forEach((p,i)=>{const q=P(p[0],p[1],0);i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1])});ctx.stroke();
  // estradas
  M.roads.forEach(r=>{const mxp=(r.a.x+r.b.x)/2+r.off,myp=(r.a.y+r.b.y)/2-r.off,a=P(r.a.x,r.a.y,0),m=P(mxp,myp,0),b=P(r.b.x,r.b.y,0);
    ctx.strokeStyle='#6b5530';ctx.lineWidth=Math.max(2.4,sc*.7);ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.quadraticCurveTo(m[0],m[1],b[0],b[1]);ctx.stroke();
    ctx.strokeStyle='#e8d9a8';ctx.lineWidth=Math.max(1,sc*.22);ctx.setLineDash([sc*.9,sc*.9]);ctx.stroke();ctx.setLineDash([]);
    r.v.forEach(v=>{v.t=(v.t+v.sp*16)%1;const tt=v.t,x=(1-tt)*(1-tt)*r.a.x+2*(1-tt)*tt*mxp+tt*tt*r.b.x,y=(1-tt)*(1-tt)*r.a.y+2*(1-tt)*tt*myp+tt*tt*r.b.y,q=P(x,y,.4);ctx.fillStyle='#d9534f';ctx.fillRect(q[0]-1.6,q[1]-1.2,3.4,2.4)})});
  ctx.restore();
  LP.hits=[];const items=[];
  const mood=ufMood(u);
  lpCities(ctx,P,M,L,u,t,sc,mx,my,syw,cyw,items,mood,W,H);
  M.cities.forEach((c,ci)=>{const q=P(c.x,c.y,0);LP.hits.push({x:q[0],y:q[1],r:Math.max(16,sc*3),kind:'cid',k:ci,i:ci,nome:c.nome})});
  // equipamentos
  const cnt=BT.map(([k])=>clamp(Math.round((((u[k]??50)-30)/17)),0,4));
  M.sl.forEach((sl,i)=>{const t4=i%4,idx=(i/4)|0,T=LPT[t4],key=L.sig+':'+T[0]+idx;
    const built=idx<cnt[t4],plot=idx===cnt[t4];if(!built&&!plot)return;
    const pk=L.sig+i;if(LP.prev[pk]===undefined)LP.prev[pk]=built;else if(!LP.prev[pk]&&built&&!LP.obra[key])LP.obra[key]=t;LP.prev[pk]=built;
    const ob=LP.obra[key],age=ob?t-ob:1e9,gr=built?Math.min(1,age/9000):0,q=P(sl.x,sl.y,0);
    LP.hits.push({x:q[0],y:q[1]-sc*2,r:Math.max(16,sc*2.6),kind:'eq',k:T[0],i,nome:T[1]+' de '+(u.cid[i%u.cid.length]||u.nome)});
    items.push({d:(sl.x-mx)*syw+(sl.y-my)*cyw,f:()=>{
      if(plot){const s=2;const a=[[-s,-s],[s,-s],[s,s],[-s,s]].map(p=>P(sl.x+p[0],sl.y+p[1],0));ctx.setLineDash([4,3]);ctx.strokeStyle='rgba(60,40,10,.7)';ctx.lineWidth=1.3;ctx.beginPath();a.forEach((p,j)=>j?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();ctx.stroke();ctx.setLineDash([]);ctx.fillStyle='rgba(60,40,10,.75)';ctx.font='700 '+Math.max(9,sc*1.1)+'px Space Grotesk,sans-serif';ctx.textAlign='center';ctx.fillText('+ '+T[1],q[0],q[1]-sc*1.2);return}
      const hh=[4,3,3.2,7][t4]*(.15+.85*gr),cl=[[245,245,245],[236,196,90],[150,160,168],[200,200,210]][t4];lpBox(ctx,P,sl.x,sl.y,t4===3?.9:2.6,hh,cl,ya);
      if(t4===0&&gr>.95){const c=P(sl.x,sl.y,hh+.05);ctx.fillStyle='#d33';const z=sc*.5;ctx.fillRect(c[0]-z,c[1]-z*.3,z*2,z*.6);ctx.fillRect(c[0]-z*.3,c[1]-z,z*.6,z*2)}
      if(gr<1){const c0=P(sl.x+1.8,sl.y-1.8,0),c1=P(sl.x+1.8,sl.y-1.8,hh+5),sw=Math.sin(t/700)*1.6,c2=P(sl.x+1.8+sw,sl.y-1.8,hh+5);ctx.strokeStyle='#e3ab3c';ctx.lineWidth=Math.max(1.5,sc*.22);ctx.beginPath();ctx.moveTo(c0[0],c0[1]);ctx.lineTo(c1[0],c1[1]);ctx.lineTo(c2[0]-sc*3,c2[1]);ctx.stroke();ctx.strokeStyle='#fff';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(c2[0]-sc*2,c2[1]);ctx.lineTo(c2[0]-sc*2,c2[1]+sc*1.8+((t/300)%2)*sc*.2);ctx.stroke()}
    }})});
  items.sort((a,b)=>a.d-b.d).forEach(it=>it.f());lpHaze(ctx,W,H);
  // rótulos
  ctx.textAlign='center';ctx.font='700 '+Math.max(10,Math.min(15,sc*1.5))+'px Space Grotesk,sans-serif';ctx.lineWidth=3;ctx.strokeStyle='rgba(10,20,25,.9)';ctx.fillStyle='#f4efe0';
  M.cities.forEach(c=>{const q=P(c.x,c.y,c.cap?5:3);ctx.strokeText(c.nome,q[0],q[1]);ctx.fillText(c.nome,q[0],q[1])});
  // barra de escala e título
  ctx.textAlign='left';ctx.font='11px IBM Plex Mono,monospace';ctx.fillStyle='rgba(233,240,236,.8)';ctx.fillText(u.nome.toUpperCase()+' · aproximação '+L.z.toFixed(1)+'×',12,H-12);
  const km=Math.max(1,Math.round(10/L.z))*10;ctx.strokeStyle='#e3ab3c';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(W-110,H-14);ctx.lineTo(W-30,H-14);ctx.moveTo(W-110,H-18);ctx.lineTo(W-110,H-10);ctx.moveTo(W-30,H-18);ctx.lineTo(W-30,H-10);ctx.stroke();ctx.textAlign='right';ctx.fillText('~'+km+' km',W-34,H-20);
}
function lpStart(){if(LP.on)return;LP.on=true;requestAnimationFrame(lpFrame)}
function lpCard(){
  const L=S.lupa,u=ufOf(L.sig),s=L.sel;if(!s)return `<p class="small mute">Toque em uma cidade, num hospital, escola, fábrica ou num terreno tracejado para ver as opções. Arraste para mover e use + e − para aproximar.</p>`;
  if(s.kind==='cid'){const mood=ufMood(u),c=lpModel(u).cities[s.i];
    return `<h3 style="margin:0">${s.nome}${c.cap?' <span class="mute small">capital</span>':''}</h3><p class="small mute">${u.nome} · ${f1(u.pop)} mi hab. no estado · humor ${f0(mood)}%</p><p class="small">${mood<35?'Ruas tomadas por cartazes vermelhos: o povo está insatisfeito e pode virar protesto.':mood>65?'Comércio cheio e gente de bom humor.':'Cotidiano normal, mas sem folga.'}</p><p class="small mute">Governador: ${u.gov.nome}. Relação com você: ${f0(govRel(u))}.</p><div class="row"><button class="pri" data-act="lupa_cid" data-arg="${s.i}">Entrar na cidade ▸</button><button data-act="agrado" data-arg="${u.sig}" ${S.treasury<6?'disabled':''}>Negociar convênios (−6 bi)</button></div>`}
  const T=LPT.find(x=>x[0]===s.k),v=u[s.k]??50,c=T[3];
  return `<h3 style="margin:0">${s.nome}</h3><p class="small mute">Índice do estado em ${T[1].toLowerCase()}: <b>${f0(v)}</b>/100</p><p class="small">${T[4]}</p><div class="row"><button class="pri" data-act="lupa_inv" data-arg="${T[2]}" ${S.treasury<c?'disabled':''}>Investir e construir (−${c} bi)</button></div><p class="small mute" style="margin:6px 0 0">A obra aparece no mapa com guindaste. Governadores aliados entregam mais rápido.</p>`;
}
// ===== Mesa de comando: mapa em tela cheia com painéis flutuantes =====
const ms54=document.createElement('style');
ms54.textContent=`.ms{position:fixed;inset:0;z-index:50;background:#0a1419;overflow:hidden;font-family:inherit}
.ms-map{position:absolute;inset:0}.ms-map .mapwrap{width:100%;height:100%;max-height:none;margin:0;border:0;border-radius:0}.ms-map svg{width:100%;height:100%;display:block}
.ms-map #m3d{position:absolute;inset:0}.ms-map .m3cv{height:100%!important;border-radius:0!important}.ms-map:after{content:"";position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at center,transparent 45%,#0a1419cc 100%)}
.ms-top{position:absolute;left:0;right:0;top:0;z-index:3;padding:8px;display:flex;gap:6px;align-items:center;flex-wrap:wrap;background:linear-gradient(#0a1419ee,#0a141900)}
.ms-chip{background:#12232be6;border:1px solid var(--gold);border-radius:6px;padding:3px 9px;font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:var(--mute)}.ms-chip b{display:block;font-size:15px;color:#f4f7f4;letter-spacing:0}
.ms-news{position:absolute;left:50%;transform:translateX(-50%);top:52px;z-index:3;background:var(--gold);color:#111;border:0;font-weight:800;letter-spacing:.18em;padding:5px 22px;border-radius:3px 3px 8px 8px;box-shadow:0 3px 0 #0006}
.ms-lay{position:absolute;left:0;right:0;top:88px;z-index:3;display:flex;gap:6px;overflow-x:auto;padding:0 8px}.ms-lay button{flex:none;font-size:12px;padding:3px 10px;min-height:28px}
.ms-side{position:absolute;right:8px;top:130px;z-index:3;display:flex;flex-direction:column;gap:8px}
.ms-side button,.ms-bar button{width:48px;height:48px;border-radius:50%;padding:0;font-size:10px;line-height:1.05;background:#12232bf2;border:1.5px solid var(--gold);color:var(--gold);font-weight:700;letter-spacing:.04em}
.ms-card{position:absolute;z-index:4;left:64px;right:8px;bottom:8px;max-height:44%;overflow:auto;background:#0f1d24f5;border:1.5px solid var(--gold);border-radius:10px;padding:10px 12px;box-shadow:0 10px 30px #000a}.ms-bar{position:absolute;left:8px;bottom:8px;z-index:3;display:flex;gap:8px;align-items:flex-end}.ms-bar .col{display:flex;flex-direction:column;gap:7px}
.ms-who{display:flex;gap:8px;align-items:center;background:#12232bf2;border:1.5px solid var(--gold);border-radius:8px;padding:5px 10px 5px 5px;max-width:210px}.ms-who small{display:block;color:var(--mute);font-size:11px;line-height:1.2}.ms-who b{font-size:13px;line-height:1.2}
.ms-panel{position:absolute;z-index:4;left:8px;right:8px;top:126px;bottom:228px;background:#0f1d24f5;border:1.5px solid var(--gold);border-radius:10px;box-shadow:0 10px 30px #000a;display:flex;flex-direction:column;min-height:0}
.ms-panel>.h{display:flex;justify-content:space-between;align-items:center;padding:8px 12px;border-bottom:1px solid var(--line,#243a43)}.ms-panel>.h h2{margin:0;font-size:15px;letter-spacing:.14em;text-transform:uppercase;color:var(--gold)}
.ms-panel>.b{overflow:auto;padding:10px 12px;min-height:0}
@media(min-width:900px){.ms-panel.fis{width:880px;top:100px;bottom:20px}.ms-panel{left:50%;right:auto;width:560px;transform:translateX(-50%)}.ms-panel.cod{left:auto;right:70px;transform:none;width:360px}}
@media(max-height:620px){.ms-panel{top:96px;bottom:8px;left:64px;right:64px}}`;
document.head.appendChild(ms54);
A.mesa=()=>{S.mesa=S.mesa||{p:null};S.mesaOpen=true};A.mesa_off=()=>{S.mesaOpen=false;S.lupa=null};
A.mesa_p=k=>{S.mesa=S.mesa||{};S.mesa.p=S.mesa.p===k?null:k};
A.mesa_go=t=>{S.mesaOpen=false;A.tab(t)};
const _su54=A.selUF;A.selUF=function(k){_su54(k);if(S.mesaOpen&&k){S.mesa.p='cod'}};
function mesaHtml(){
  S.mesa=S.mesa||{p:null};S.pol=S.pol||{tab:'leg',sel:null};const p=S.mesa.p;
  const m=S.ufMode||'reg',pr=S.prof||{};
  const chip=(n,v)=>`<div class="ms-chip">${n}<b>${v}</b></div>`;
  const lay=UFLAYERS.map(([k,n])=>`<button class="${m===k?'on':''}" data-act="ufMode" data-arg="${k}">${n}</button>`).join('');
  let panel='';
  if(p==='pol'){const tb=[['gab','Gabinete'],['fac','Facções'],['leg','Legislativo'],['jud','Judiciário']];
    panel=`<div class="ms-panel"><div class="h"><h2>Visão política</h2><button data-act="mesa_p" data-arg="pol">Fechar</button></div><div class="b"><div class="pills" style="margin:0 0 10px">${tb.map(([k,n])=>`<button class="${S.pol.tab===k?'on':''}" data-act="pol_tab" data-arg="${k}">${n}</button>`).join('')}</div>${S.pol.sel?polCodex():''}${polBody()}</div></div>`}
  else if(p==='cod'){const u=S.uf?ufOf(S.uf):null;
    panel=`<div class="ms-panel cod"><div class="h"><h2>Códice</h2><button data-act="mesa_p" data-arg="cod">Fechar</button></div><div class="b">${u?`<div class="row" style="margin-bottom:8px"><button class="pri" data-act="lupa" data-arg="${u.sig}">Aproximar do estado ▸</button></div>`+ufCard(u):'<p class="small mute">Toque em um estado no mapa para abrir sua ficha: governador, índices e competências.</p>'}</div></div>`}
  else if(p==='fis'){panel=fisPanel()}
  else if(p==='mun'){panel=munPanel()}
  return `<div class="ms" role="dialog" aria-modal="true" aria-label="Mesa de comando">
   <div class="ms-map">${S.lupa?'<div id="lupa" style="position:absolute;inset:0"></div>':mapSvg().replace(/^<div class="row"[\s\S]*?<\/div>/,'').replace(/<p class="small mute"[\s\S]*?<\/p>/,'')}</div>
   <div class="ms-top">${chip('Economia',f0(S.pib))}${chip('Caixa',f0(S.treasury)+' bi')}${chip('Popular.',f0(S.pop)+'%')}${chip('Inflação',f1(S.infl)+'%')}<span style="flex:1"></span><button data-act="close" aria-label="Fechar mesa" style="width:40px;height:40px;border-radius:50%;padding:0;font-size:18px">✕</button></div>
   <button class="ms-news" data-act="mesa_go" data-arg="povo">NOTÍCIAS</button>
   ${S.lupa?`<div class="ms-lay"><button data-act="lupa_off">◂ País</button><button data-act="lupa_z" data-arg="-">−</button><button data-act="lupa_z" data-arg="+">+</button></div>`:`<div class="ms-lay">${lay}</div>`}
   <div class="ms-side"><button data-act="mesa_p" data-arg="cod">Códice</button><button data-act="elenco">Elenco</button><button data-act="mesa_p" data-arg="fis">Fiscal</button></div>
   ${S.lupa?`<div class="ms-card">${lpCard()}</div>`:panel}
   <div class="ms-bar"><div class="col"><button data-act="mesa_p" data-arg="pol">Política</button><button data-act="mesa_go" data-arg="orc">Orçam.</button><button data-act="mesa_p" data-arg="mun">Mundo</button><button data-act="mesa_go" data-arg="cong">Congr.</button></div>
    <div class="ms-who">${fotoHtml(pr.foto,44)}<div><b>${titulo?titulo():'Presidente'} ${pr.nome||''}</b><small>${S.year} · ${R().nome||''}</small></div></div></div></div>`;
}
const _vm54=viewModal;
viewModal=function(){const m=S&&S.modals&&S.modals[0];if(m&&m.kind==='mesa')return mesaHtml();return _vm54.apply(this,arguments)};
const _pp54=pomboPanel;
pomboPanel=function(){const h=_pp54.apply(this,arguments);return h.replace(/<\/div>$/,'<button data-act="mesa" style="padding:2px 10px;min-height:28px;font-size:12px;align-self:center;border-color:var(--gold)">Mesa</button></div>')};
const _vmain54=viewMain;
viewMain=function(){const h=_vmain54.apply(this,arguments);return h.replace(/(data-arg="partido">Partido<\/button>)/,'$1<button data-act="mesa">Mesa</button>')};
const _r54=render;

render=function(){_r54.apply(this,arguments);try{const m=S&&S.mesaOpen;if(m&&S.lupa){const h=document.querySelector('.ms #lupa');if(h){if(!LP.cv)lpInit();if(LP.cv.parentNode!==h)h.appendChild(LP.cv);lpStart()}}else if(m&&S.map3d){const h=document.querySelector('.ms #m3d');if(h){m3Init();if(M3.cv.parentNode!==h)h.appendChild(M3.cv);m3Start()}}}catch(e){console.error(e)}};
render();
// ===== Política fiscal na Mesa: sliders de gastos e impostos + gráficos =====
const FTX=[['corp','Lucro das empresas'],['folha','Folha e encargos'],['ind','Indústria'],['com','Comércio'],['serv','Serviços'],['top','IR da faixa mais alta'],['div','Dividendos']];
function fisDonut(){
  const items=CATS.map(c=>({n:c.nome.split(' (')[0],v:S.budget[c.k],c:c.cor})).filter(x=>x.v>0),tot=items.reduce((a,x)=>a+x.v,0)||1;let a0=-Math.PI/2,paths='';
  items.forEach(x=>{const a1=a0+x.v/tot*Math.PI*2,R=62,r=38,L=a1-a0>Math.PI?1:0,p=(a,rr)=>[70+Math.cos(a)*rr,70+Math.sin(a)*rr];const A1=p(a0,R),A2=p(a1-.001,R),B2=p(a1-.001,r),B1=p(a0,r);
    paths+=`<path d="M${A1}A${R},${R} 0 ${L} 1 ${A2}L${B2}A${r},${r} 0 ${L} 0 ${B1}Z" fill="${x.c}"><title>${x.n}: ${f2(x.v)}% do PIB</title></path>`;a0=a1});
  return `<div class="row" style="flex-wrap:nowrap;gap:10px;align-items:center"><svg viewBox="0 0 140 140" width="120" height="120" role="img" aria-label="Composição do orçamento">${paths}<text x="70" y="68" text-anchor="middle" font-size="15" font-weight="700" fill="#f4f7f4">${f1(tot)}%</text><text x="70" y="82" text-anchor="middle" font-size="9" fill="#93a9a8">do PIB</text></svg>
   <div class="small" style="min-width:0">${items.slice().sort((a,b)=>b.v-a.v).slice(0,6).map(x=>`<div class="row" style="gap:6px;flex-wrap:nowrap"><span style="width:9px;height:9px;background:${x.c};border-radius:2px;flex:none"></span><span class="mute" style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${x.n}</span><b class="mono">${f1(x.v)}</b></div>`).join('')}</div></div>`;
}
function fisSpark(t,arr,col,suf){
  arr=(arr||[]).filter(v=>isFinite(v));if(arr.length<2)return `<div class="small mute">${t}: dados após o primeiro ano.</div>`;
  const mn=Math.min(...arr),mx=Math.max(...arr),rg=(mx-mn)||1,w=200,h=44,pts=arr.map((v,i)=>`${4+i*(w-8)/(arr.length-1)},${h-4-(v-mn)/rg*(h-8)}`).join(' ');
  return `<div style="margin:6px 0"><div class="row small" style="justify-content:space-between"><span class="mute">${t}</span><b class="mono">${f1(arr[arr.length-1])}${suf}</b></div><svg viewBox="0 0 ${w} ${h}" width="100%" height="44" preserveAspectRatio="none"><polyline points="${pts}" fill="none" stroke="${col}" stroke-width="2"/></svg></div>`;
}
function fisPanel(){
  const p=project(),prim=primaryPct(),rec=p.rev/S.pib*100,prima=(p.rev-primBi())/S.pib*100,res=(p.rev-p.spend)/S.pib*100,div=S.debt/S.pib*100,sr=S.ser||{};
  const kp=(n,v,c)=>`<div class="ms-kp"><span>${n}</span><b class="${c||''}">${v}</b></div>`;
  const bud=CATS.map(c=>`<div style="margin:6px 0"><div class="row small" style="justify-content:space-between"><span>${c.nome.split(' (')[0]}</span><b class="mono" data-out>${f2(S.budget[c.k])}% do PIB</b></div><input type="range" min="0" max="${c.max}" step="0.05" value="${S.budget[c.k]}" data-range="bud:${c.k}" aria-label="${c.nome}"></div>`).join('');
  const tax=FTX.map(([k,n])=>{const r=TXR[k];return `<div style="margin:6px 0"><div class="row small" style="justify-content:space-between"><span>${n}</span><b class="mono" data-out>${S.tx[k].toLocaleString('pt-BR',{maximumFractionDigits:2})}%</b></div><input type="range" min="${r[0]}" max="${r[1]}" step="${r[2]}" value="${S.tx[k]}" data-range="tx:${k}" data-suf="%" aria-label="${n}"></div>`}).join('');
  return `<div class="ms-panel fis"><div class="h"><h2>Política fiscal</h2><div class="row" style="gap:6px"><button data-act="undo" aria-label="Desfazer">↶ Desfazer</button><button data-act="mesa_p" data-arg="fis">Fechar</button></div></div><div class="b">
   <div class="ms-kps">${kp('Receita',f1(rec)+'%')}${kp('Despesa primária',f1(prim)+'%')}${kp('Resultado primário',(prima>=0?'+':'')+f2(prima)+'%',prima>=-.5?'up':'dn')}${kp('Resultado nominal',(res>=0?'+':'')+f2(res)+'%',res>=-3?'up':'dn')}${kp('Dívida/PIB',f0(div)+'%',div>90?'dn':'')}${kp('Crescimento',f1(S.growth)+'%',S.growth>=1?'up':'dn')}</div>
   <div class="ms-cols"><div><h3>Gastos (% do PIB)</h3>${bud}</div><div><h3>Impostos</h3>${tax}<h3 style="margin-top:14px">Para onde vai o orçamento</h3><div class="fis-donut">${fisDonut()}</div><h3 style="margin-top:14px">Histórico</h3>${fisSpark('Crescimento do PIB',sr.growth,'#58b88a','%')}${fisSpark('Dívida/PIB',sr.debt,'#d9534f','%')}${fisSpark('Receita',sr.rev,'#4f9bc9','%')}${fisSpark('Despesa primária',sr.spend,'#e3ab3c','%')}</div></div>
   <p class="small mute" style="margin:8px 0 0">Tudo se liga: mais gasto social agrada o povo e pesa no caixa; imposto alto sobre o topo reduz a desigualdade e irrita a elite; corte de saúde e educação cobra a conta depois. Mudanças valem na hora e dá para desfazer.</p></div></div>`;
}
const fs56=document.createElement('style');
fs56.textContent=`.ms-kps{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:10px}.ms-kp{background:#12232b;border:1px solid var(--line,#243a43);border-radius:8px;padding:5px 8px}.ms-kp span{display:block;font-size:10px;letter-spacing:.06em;text-transform:uppercase;color:var(--mute)}.ms-kp b{font-size:16px}
.ms-cols h3{margin:0 0 4px;font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:var(--gold)}@media(min-width:760px){.ms-cols{display:grid;grid-template-columns:1fr 1fr;gap:18px}.ms-kps{grid-template-columns:repeat(6,1fr)}}`;
document.head.appendChild(fs56);
render();

function munPanel(){
  let body='';try{body=mMapa(tf())}catch(e){body='<p class="small mute">Mapa-múndi indisponível.</p>'}
  return `<div class="ms-panel fis"><div class="h"><h2>Relações no mundo</h2><div class="row" style="gap:6px"><button data-act="mesa_go" data-arg="mundo">Comércio completo</button><button data-act="mesa_p" data-arg="mun">Fechar</button></div></div><div class="b">${body}</div></div>`;
}
// ===== Estilo Cartógrafo: mapa de pergaminho, painéis ornamentados, medalhões =====
/* fontes do sistema: sem Google Fonts (offline) */
const VPAL={norte:['#a3b06c','#8fa361','#b4ba78','#97a766','#a9b472','#86995a','#b9c07f'],nordeste:['#dc8f4c','#d17c3b','#e29c5a','#c9733a','#e6a766','#d4853f','#db9350','#cf7a45','#e39c60'],centro:['#e5bb5e','#dcae4c','#eecb76','#d6a644'],sudeste:['#cda46c','#d6b07c','#c1965c','#dab887'],sul:['#bc835c','#ca966d','#d3a780']};
function vintCor(u,i){const a=VPAL[u.reg]||VPAL.centro,b=a[(hs(u.sig)+i)%a.length],m=S.ufMode||'reg';if(m==='reg'||m==='gov')return b;const c=m3Rgb(ufColor(u,m)),p=m3Rgb(b);return `rgb(${[0,1,2].map(k=>Math.round(p[k]*.35+c[k]*.65))})`}
function vintMap(){
  const H=UFMAP._H;let land='',tok='';
  S.ufs.forEach((u,i)=>{const g=UFMAP[u.sig],sel=S.uf===u.sig,mood=ufMood(u);
    land+=`<path class="vr${sel?' sel':''}" data-act="selUF" data-arg="${u.sig}" d="${g.d}" fill="${vintCor(u,i)}" stroke="${sel?'#fff3c4':'#4a2f14'}" stroke-width="${sel?2.6:1.3}" stroke-linejoin="round" role="button" tabindex="0" aria-label="${u.nome}"><title>${u.nome}</title></path>`;
    const prot=mood<35;tok+=`<g style="pointer-events:none"><circle cx="${g.x}" cy="${g.y}" r="8.2" fill="#2a1a0a" opacity=".35" transform="translate(1,1.6)"/><circle cx="${g.x}" cy="${g.y}" r="8" fill="url(#vbrass)" stroke="${prot?'#c0392b':'#3a2410'}" stroke-width="${prot?2.2:1.2}"/><text x="${g.x}" y="${g.y+2.6}" text-anchor="middle" font-family="Cinzel,Georgia,serif" font-weight="700" font-size="7" fill="#2a1a0a">${u.sig}</text></g>`});
  return `<svg viewBox="-30 -20 460 ${H+40}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Mapa de Aurora" style="width:100%;height:100%;display:block"><defs>
   <radialGradient id="vbrass" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#f3d98a"/><stop offset="1" stop-color="#a8791f"/></radialGradient>
   <filter id="vsh" x="-5%" y="-5%" width="110%" height="115%"><feDropShadow dx="2" dy="3" stdDeviation="2.2" flood-color="#2a1a0a" flood-opacity=".55"/></filter>
   <filter id="vnoise"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 .3  0 0 0 0 .2  0 0 0 0 .08  0 0 0 .22 0"/></filter>
   <pattern id="vhatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><line x1="0" y1="0" x2="0" y2="6" stroke="#8a7a52" stroke-width=".5" opacity=".35"/></pattern></defs>
   <rect x="-30" y="-20" width="460" height="${H+40}" fill="#dccb98"/><rect x="-30" y="-20" width="460" height="${H+40}" fill="url(#vhatch)"/>
   <g stroke="#8a7a52" stroke-width=".4" opacity=".35" fill="none">${[0,1,2,3,4,5,6,7].map(k=>`<line x1="${-30+k*66}" y1="-20" x2="${-30+k*66}" y2="${H+20}"/>`).join('')}${[0,1,2,3,4,5,6].map(k=>`<line x1="-30" y1="${-20+k*(H+40)/6}" x2="430" y2="${-20+k*(H+40)/6}"/>`).join('')}</g>
   <text x="30" y="${H-60}" font-family="IM Fell English,Georgia,serif" font-style="italic" font-size="13" fill="#6b5a3a" opacity=".7" letter-spacing="3" transform="rotate(-18 30 ${H-60})">Oceano Atlântico</text>
   <text x="10" y="${H*.72}" font-family="IM Fell English,Georgia,serif" font-style="italic" font-size="11" fill="#6b5a3a" opacity=".6" letter-spacing="2">Oceano Pacífico</text>
   <g filter="url(#vsh)">${land}</g>${tok}
   <g transform="translate(375,${H-28})" stroke="#4a2f14" fill="none" opacity=".85"><circle r="16"/><circle r="11"/><path d="M0,-22L4,0L0,22L-4,0Z" fill="#7a4e12" stroke="none"/><path d="M-22,0L0,-3L22,0L0,3Z" fill="#a8791f" stroke="none"/><text y="-26" text-anchor="middle" font-family="Cinzel,serif" font-size="9" fill="#4a2f14" stroke="none">N</text></g>
   <text x="200" y="-4" text-anchor="middle" font-family="Cinzel,Georgia,serif" font-weight="700" font-size="12" letter-spacing="6" fill="#4a2f14" opacity=".8">${(S.pais||'AURORA').toUpperCase()}</text>
   <rect x="-30" y="-20" width="460" height="${H+40}" filter="url(#vnoise)" style="pointer-events:none"/></svg>`;
}
A.vint=()=>{S.vint=S.vint===false};
const _mh57=mesaHtml;
mesaHtml=function(){
  let h=_mh57.apply(this,arguments);
  if(S.lupa)return h.replace('class="ms"','class="ms vint"');
  const lay=S.vint===false?'':'';
  if(S.vint!==false){h=h.replace(/<div class="ms-map">[\s\S]*?<\/div>\n\s*<div class="ms-top">/,`<div class="ms-map">${vintMap()}</div>\n   <div class="ms-top">`)}
  h=h.replace('<div class="ms-lay">','<div class="ms-lay"><button data-act="vint" title="Alternar mapa antigo / relevo 3D">'+(S.vint===false?'Mapa antigo':'Relevo 3D')+'</button>');
  return h.replace('class="ms"','class="ms vint"');
};
const VIC=d=>`url("data:image/svg+xml;utf8,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#e8c76a" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+d+'</svg>')}")`;
const VICONS={pol:'<path d="M3 21h18M5 21V10M9 21V10M15 21V10M19 21V10M2 10l10-6 10 6z"/>',orc:'<circle cx="12" cy="12" r="8"/><path d="M12 7v10M9.5 9.5c0-1 1-1.5 2.5-1.5s2.5.7 2.5 1.7-1 1.4-2.5 1.8-2.5.8-2.5 1.8 1 1.7 2.5 1.7 2.5-.5 2.5-1.5"/>',mun:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',cong:'<path d="M3 18a9 9 0 0 1 18 0M6.5 18a5.5 5.5 0 0 1 11 0M10 18a2 2 0 0 1 4 0M2 18h20"/>',cod:'<path d="M5 4h10a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h10M9 8h5"/>',elenco:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-4 3-6 6.5-6s6.5 2 6.5 6M16 5a3 3 0 0 1 0 6M18 14c2 .7 3.5 2.5 3.5 6"/>',fis:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'};
const vst=document.createElement('style');
vst.textContent=`.ms.vint{--bg2:#17120d;--surf:#241b10;--line:#5a4520;--gold:#dfb55a;--mute:#b7a57c;font-family:'IM Fell English',Georgia,serif}
.ms.vint .ms-map{background:radial-gradient(ellipse at center,#e2d3a2,#c9b57f)}
.ms.vint .ms-map:after{background:radial-gradient(ellipse at center,transparent 50%,#2a1a0acc 100%)}
.ms.vint .ms-top{background:linear-gradient(#1a120aee,#1a120a00)}
.ms.vint .ms-chip{background:linear-gradient(#2a1f12,#17110a);border:1.5px solid #c9a24a;border-radius:4px;color:#d2bd8a;font-family:Cinzel,Georgia,serif;font-size:10px;box-shadow:inset 0 0 0 2px #17110a,inset 0 0 0 3px #7a5a22,0 2px 0 #0006}.ms.vint .ms-chip b{font-family:Cinzel,Georgia,serif;color:#f6e7b8}
.ms.vint .ms-news{background:linear-gradient(#efe0b0,#d9c488);color:#3a2410;font-family:Cinzel,Georgia,serif;border:1.5px solid #7a5a22;letter-spacing:.3em;box-shadow:0 3px 0 #0007,inset 0 0 0 2px #efe0b0}
.ms.vint .ms-lay button{background:#241b10dd;border:1px solid #c9a24a;color:#e8d29a;font-family:Cinzel,Georgia,serif;font-size:11px}.ms.vint .ms-lay button.on{background:#dfb55a;color:#2a1a0a}
.ms.vint .ms-side button,.ms.vint .ms-bar button{background:radial-gradient(circle at 35% 28%,#3b2c18,#120d07);border:2px solid #c9a24a;box-shadow:inset 0 0 0 2px #120d07,inset 0 0 0 3px #7a5a22,0 3px 6px #000a;color:#e8c76a;font-family:Cinzel,Georgia,serif;font-size:7.5px;letter-spacing:.06em;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:1px;padding:0 0 5px}
.ms.vint .ms-side button::before,.ms.vint .ms-bar button::before{content:"";width:22px;height:22px;background-size:contain;background-repeat:no-repeat;background-position:center;flex:none}
${Object.keys(VICONS).map(k=>`.ms.vint [data-arg="${k}"].ms-ic::before,.ms.vint .ms-side [data-arg="${k}"]::before,.ms.vint .ms-bar [data-arg="${k}"]::before{background-image:${VIC(VICONS[k])}}`).join('')}
.ms.vint .ms-side [data-act="elenco"]::before{background-image:${VIC(VICONS.elenco)}}.ms.vint .ms-bar [data-arg="orc"]::before{background-image:${VIC(VICONS.orc)}}.ms.vint .ms-bar [data-arg="cong"]::before{background-image:${VIC(VICONS.cong)}}
.ms.vint .ms-who{background:linear-gradient(#2a1f12,#120d07);border:2px solid #c9a24a;border-radius:6px;box-shadow:inset 0 0 0 2px #120d07,inset 0 0 0 3px #7a5a22,0 3px 8px #000a;max-width:230px}.ms.vint .ms-who b{font-family:Cinzel,Georgia,serif;color:#f6e7b8}.ms.vint .ms-who small{color:#b7a57c}
.ms.vint .ms-panel,.ms.vint .ms-card{background:linear-gradient(#1c150c,#0f0a05);border:2px solid #c9a24a;border-radius:6px;box-shadow:inset 0 0 0 3px #0f0a05,inset 0 0 0 4px #7a5a22,0 14px 34px #000c;color:#eadfc4}
.ms.vint .ms-panel>.h{border-bottom:1px solid #7a5a22;background:linear-gradient(#2b2012,#1c150c)}.ms.vint .ms-panel>.h h2{font-family:Cinzel,Georgia,serif;color:#e8c76a;font-size:14px;letter-spacing:.2em}
.ms.vint .ms-panel.cod{--bg2:#e9dcb2;--surf:#dccb98;--line:#b79c5e;--mute:#6b5a3a;--gold:#7a4e12;background:linear-gradient(#eee0b6,#dccb98);color:#2b1d0e;border-color:#7a5a22}.ms.vint .ms-panel.cod>.h{background:linear-gradient(#d9c488,#cdb677)}.ms.vint .ms-panel.cod>.h h2{color:#3a2410}
.ms.vint .ms-panel.cod .panel{background:#e4d4a0;border-color:#b79c5e;color:#2b1d0e}.ms.vint .ms-panel.cod h3{color:#5a3a10}
.ms.vint .ms-panel.cod button{background:#3a2410;color:#f1dfae;border:1px solid #7a5a22}.ms.vint .ms-panel.cod button.pri{background:#7a4e12;color:#fff3c4}.ms.vint .ms-panel.cod h2,.ms.vint .ms-panel.cod h3{text-shadow:none}.ms.vint h2,.ms.vint h3{font-family:Cinzel,Georgia,serif}
.ms.vint .vr{cursor:pointer;transition:filter .15s}.ms.vint .vr:hover{filter:brightness(1.12)}.ms.vint .vr.sel{filter:drop-shadow(0 0 4px #fff3c4)}`;
document.head.appendChild(vst);

const _vmn57=viewMain;
viewMain=function(){const h=_vmn57.apply(this,arguments);if(S.mesaOpen)return h+mesaHtml();return h+'<button class="ms-fab" data-act="mesa" aria-label="Abrir a Mesa de comando">Mesa de comando</button>'};
const _r57=render;
render=function(){
  if(S&&!S.mesaShown&&!S.over&&S.year){S.mesaShown=true;S.mesa=S.mesa||{p:null};S.mesaOpen=true}
  _r57.apply(this,arguments)};
const fab=document.createElement('style');
fab.textContent=`.ms-fab{position:fixed;right:12px;bottom:14px;z-index:40;background:linear-gradient(#2a1f12,#120d07);color:#f6e7b8;border:2px solid #c9a24a;border-radius:28px;padding:10px 18px;font-family:Cinzel,Georgia,serif;font-weight:700;letter-spacing:.12em;font-size:12px;box-shadow:inset 0 0 0 2px #120d07,inset 0 0 0 3px #7a5a22,0 4px 12px #000a}`;
document.head.appendChild(fab);
render();
// ===== Coerência visual (todas as telas no estilo cartógrafo) + prévia de efeitos nas decisões =====
const sk58=document.createElement('style');
sk58.textContent=`:root{--bg:#120d07;--bg2:#1c150c;--surf:#261c10;--line:#5a4520;--fg:#efe3c4;--mute:#b7a57c;--gold:#dfb55a;--red:#d9624a;--green:#7bbf6a;--blue:#6aa7c9;--display:Cinzel,'IM Fell English',Georgia,serif;--body:'IM Fell English',Georgia,'Times New Roman',serif}
body{background:radial-gradient(ellipse at top,#241a0e,#0d0905 70%) fixed;font-size:16px}
h1,h2,h3,.h,.title{font-family:Cinzel,Georgia,serif;letter-spacing:.06em}
.card,.panel,.box,section.card{border:1.5px solid #7a5a22;border-radius:8px;box-shadow:inset 0 0 0 3px #120d07,inset 0 0 0 4px #4a3a1c}
button{font-family:Cinzel,Georgia,serif;letter-spacing:.04em}
.mono,.small{font-family:inherit}
.pv{display:flex;flex-wrap:wrap;gap:4px;margin-top:6px}.pv i{font-style:normal;font-family:Cinzel,Georgia,serif;font-size:11px;font-weight:700;padding:2px 7px;border-radius:10px;border:1px solid;white-space:nowrap}
.pv .g{color:#9fdc8a;border-color:#4d7a3e;background:#1a2a14}.pv .r{color:#f0907c;border-color:#8a3b2c;background:#2e1812}.pv .n{color:#d2bd8a;border-color:#6b5a3a;background:#241b10}
.cn-op{flex-wrap:wrap}.cn-op .pv,.cn-op .pvh{flex-basis:100%;padding-left:34px}
.pvh{font-size:10px;letter-spacing:.14em;text-transform:uppercase;color:var(--mute);margin-top:6px}`;
document.head.appendChild(sk58);
const PVM=[['pop','Popularidade','%',1,1],['treasury','Caixa',' bi',1,3],['infl','Inflação',' pp',-1,.3],['growth','Crescimento',' pp',1,.2],['scandal','Escândalo','',-1,1],['elite','Elite','',0,1.5],['mil','Militares','',0,1.5],['cred','Credibilidade','',1,1.5],['dpib','Dívida',' pp',-1,1]];
function pvSnap(){return {pop:S.pop,treasury:S.treasury,infl:S.infl,growth:S.growth,scandal:S.scandal,elite:S.elite,mil:S.mil,cred:S.cred,dpib:S.debt/S.pib*100}}
function pvCompute(m){
  if(m._pv)return m._pv;const real=S,rnd=Math.random;let seed=12345;const res=[];
  const base=JSON.stringify(S);
  m.ev.op.forEach(o=>{let out=null;
    try{S=JSON.parse(base);Math.random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};const a=pvSnap();o.f&&o.f();const b=pvSnap();
      out=PVM.map(([k,n,u,sg,th])=>{const d=(b[k]||0)-(a[k]||0);return Math.abs(d)>=th?{n,d,u,sg}:null}).filter(Boolean).sort((x,y)=>Math.abs(y.d)/ (PVM.find(p=>p[1]===y.n)[4])-Math.abs(x.d)/(PVM.find(p=>p[1]===x.n)[4])).slice(0,4)}
    catch(e){out=null}
    finally{S=real;Math.random=rnd}
    res.push(out)});
  S=real;return m._pv=res;
}
function pvHtml(c){if(c===null)return '';if(!c.length)return '<div class="pv"><i class="n">Sem efeito imediato</i></div>';
  return '<div class="pv">'+c.map(x=>{const good=x.sg===0?null:(x.d*x.sg>0),cl=good===null?'n':good?'g':'r',v=Math.abs(x.d)>=10?Math.round(Math.abs(x.d)):Math.abs(x.d).toFixed(1);return `<i class="${cl}">${x.d>0?'▲':'▼'} ${x.n} ${v}${x.u}</i>`}).join('')+'</div><div class="pvh">Efeito imediato estimado · outros efeitos aparecem com o tempo</div>'}
const _vm58=viewModal;
viewModal=function(){
  const h=_vm58.apply(this,arguments),m=S&&S.modals&&S.modals[0];
  if(!m||m.kind!=='evento'||!m.ev||!m.ev.op||!m.ev.op.length||h.indexOf('data-act="evento"')<0)return h;
  let pv;try{pv=pvCompute(m)}catch(e){return h}
  return h.replace(/(<button[^>]*data-act="evento"[^>]*data-arg="(\d+)"[^>]*>)([\s\S]*?)(<\/button>)/g,(a,o,i,body,c)=>o+body+(body.indexOf('observa:')>=0?'':pvHtml(pv[+i]))+c);
};
render();
// ===== Mesa como tela real: tempo correndo, relógio, painéis de todas as áreas =====
const TABP={eco:['Economia',()=>viewEco()],orc:['Gabinete',()=>viewGab()],povo:['Notícias e povo',()=>viewPovo()],cong:['Congresso',()=>viewCong()],poder:['Poder',()=>viewPoder()],partido:['Partido',()=>viewPartido()]};
function msClock(){const sp=[[0,'❚❚'],[1,'▶'],[2,'▶▶'],[3,'▶▶▶']];
  return `<div class="ms-clk"><b id="ms-d" class="ms-date">${dateStr(S.day)}</b><span class="ms-sp">${sp.map(([k,g])=>`<button data-act="speed" data-arg="${k}" class="${S.speed===k?'on':''}" aria-label="${['Pausar','1 dia por vez','1 semana por vez','1 mês por vez'][k]}">${g}</button>`).join('')}<button data-act="end" ${S.over?'disabled':''} class="ms-ye">Fim do ano</button></span></div><div class="ms-pb"><i id="ms-pb" style="width:${S.day/3.65}%"></i></div>`}
function msChips(){const c=(k,n,v)=>`<div class="ms-chip">${n}<b data-ms="${k}">${v}</b></div>`;return c('pib','Economia',f0(S.pib))+c('tr','Caixa',f0(S.treasury)+' bi')+c('pop','Popular.',f0(S.pop)+'%')+c('inf','Inflação',f1(S.infl)+'%')}
const _mh59=mesaHtml;
mesaHtml=function(){
  let h=_mh59.apply(this,arguments);
  S.mesa=S.mesa||{p:null};const p=S.mesa.p;
  h=h.replace(/<div class="ms-top">[\s\S]*?<\/button><\/div>/,`<div class="ms-top">${msChips()}<span style="flex:1"></span><button data-act="mesa_off" aria-label="Sair da Mesa" style="width:40px;height:40px;border-radius:50%;padding:0;font-size:18px">✕</button><div style="flex-basis:100%">${msClock()}</div></div>`);
  h=h.replace(/<button class="ms-news"[\s\S]*?<\/button>/,'');
  h=h.replace(/<div class="ms-side">[\s\S]*?<\/div>/,`<div class="ms-side"><button data-act="mesa_p" data-arg="povo">Notícias</button><button data-act="mesa_p" data-arg="cod">Códice</button><button data-act="mesa_p" data-arg="eco">Econ.</button><button data-act="elenco">Elenco</button></div>`);
  h=h.replace(/<div class="col">[\s\S]*?<\/div>/,`<div class="col"><button data-act="mesa_p" data-arg="pol">Política</button><button data-act="mesa_p" data-arg="fis">Orçam.</button><button data-act="mesa_p" data-arg="orc">Gabin.</button><button data-act="mesa_p" data-arg="cong">Congr.</button><button data-act="mesa_p" data-arg="mun">Mundo</button></div>`);
  if(!S.lupa&&TABP[p]){let body='';try{body=TABP[p][1]()}catch(e){body='<p class="small mute">Esta seção não está disponível neste regime. Use o ✕ e a tela completa.</p>'}
    const pn=`<div class="ms-panel fis"><div class="h"><h2>${TABP[p][0]}</h2><button data-act="mesa_p" data-arg="${p}">Fechar</button></div><div class="b">${body}</div></div>`;
    h=h.replace('<div class="ms-bar">',pn+'<div class="ms-bar">')}
  return h;
};
// atualização leve a cada tick (sem refazer a tela)
const _ui59=updUI;
updUI=function(){_ui59.apply(this,arguments);if(!S||!S.mesaOpen)return;try{
  const d=document.getElementById('ms-d');if(d)d.textContent=dateStr(S.day);const pb=document.getElementById('ms-pb');if(pb)pb.style.width=(S.day/3.65)+'%';
  const set=(k,v)=>{const e=document.querySelector('[data-ms="'+k+'"]');if(e)e.textContent=v};set('pib',f0(S.pib));set('tr',f0(S.treasury)+' bi');set('pop',f0(S.pop)+'%');set('inf',f1(S.infl)+'%');
  document.querySelectorAll('.ms-sp [data-act="speed"]').forEach(b=>b.classList.toggle('on',+b.dataset.arg===S.speed))}catch(e){}};
const st59=document.createElement('style');
st59.textContent=`.modal{z-index:80}
.ms-clk{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:6px}.ms-date{font-family:Cinzel,Georgia,serif;color:#f6e7b8;font-size:14px;letter-spacing:.08em;text-shadow:0 1px 3px #000}
.ms-sp{display:flex;gap:4px}.ms-sp button{min-width:34px;min-height:30px;padding:2px 7px;font-size:11px;background:#241b10e6;border:1px solid #c9a24a;color:#e8d29a;border-radius:4px}.ms-sp button.on{background:#dfb55a;color:#2a1a0a}.ms-sp .ms-ye{padding:2px 10px;letter-spacing:.05em}
.ms-pb{height:4px;background:#0006;margin-top:4px;border-radius:2px;overflow:hidden}.ms-pb i{display:block;height:100%;background:#dfb55a}
.ms-lay{top:118px}.ms-side{top:156px}.ms-panel{top:156px}.ms-bar .col button{width:44px;height:44px}.ms-bar .col{gap:5px}
.ms-panel .b{-webkit-overflow-scrolling:touch}
@media(max-height:760px){.ms-bar .col button{width:38px;height:38px;font-size:6.5px}.ms-bar .col button::before{width:16px;height:16px}}`;
const VI=d=>`url("data:image/svg+xml;utf8,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#e8c76a" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+d+'</svg>')}")`;
st59.textContent+=`.ms.vint .ms-side [data-arg="povo"]::before{background-image:${VI('<path d="M4 5h13v14H6a2 2 0 0 1-2-2zM17 9h3v8a2 2 0 0 1-2 2M7 8h7M7 12h7M7 15h4"/>')}}.ms.vint .ms-side [data-arg="eco"]::before{background-image:${VI('<path d="M3 3v18h18M7 15l4-5 3 3 5-7"/>')}}`;
document.head.appendChild(st59);
render();
// ===== Cidade realista: prédios com janelas, sombras, árvores, pessoas e carros com profundidade =====
const LPFAC=[[238,226,196],[205,160,120],[190,200,205],[222,192,160],[176,152,132],[214,206,180]];
function lpH(a,b,c){let h=(a*374761393+b*668265263+c*2147483647)|0;h=(h^(h>>>13))*1274126177|0;return((h^(h>>>16))>>>0)/4294967296}
function lpBox(ctx,P,x,y,w,h,col,yaw,o){
  o=o||{};const z0=o.z0||0,s=w/2,q=[[-s,-s],[s,-s],[s,s],[-s,s]].map(p=>[x+p[0],y+p[1]]),sc=LP.sc||5,win=(o.win===undefined?(sc>5&&h>=1.4):o.win)&&sc>4.2;
  const face=(a,b,k)=>{const A_=P(a[0],a[1],z0),B_=P(b[0],b[1],z0),C=P(b[0],b[1],z0+h),D=P(a[0],a[1],z0+h);ctx.fillStyle=lpSh(col,k);ctx.beginPath();ctx.moveTo(A_[0],A_[1]);ctx.lineTo(B_[0],B_[1]);ctx.lineTo(C[0],C[1]);ctx.lineTo(D[0],D[1]);ctx.closePath();ctx.fill();
    if(win){const n=Math.max(1,Math.round(w/.42)),rows=Math.max(1,Math.floor(h/.5)),lit=new Path2D(),dark=new Path2D(),du=.26/n,dv=.26/rows;
      for(let i=0;i<n;i++)for(let j=0;j<rows;j++){const u=(i+.5)/n,v=(j+.5)/rows,L=lpH(Math.round(x*10)+i,Math.round(y*10)+j,k*10|0)<.2?lit:dark,
        pt=(uu,vv)=>P(a[0]+(b[0]-a[0])*uu,a[1]+(b[1]-a[1])*uu,z0+vv*h),p1=pt(u-du,v-dv),p2=pt(u+du,v-dv),p3=pt(u+du,v+dv),p4=pt(u-du,v+dv);
        L.moveTo(p1[0],p1[1]);L.lineTo(p2[0],p2[1]);L.lineTo(p3[0],p3[1]);L.lineTo(p4[0],p4[1]);L.closePath()}
      ctx.fillStyle='#4b6b7a';ctx.fill(dark);ctx.fillStyle='#ffe08a';ctx.fill(lit)}};
  face(q[1],q[2],.62);face(q[2],q[3],.8);
  ctx.fillStyle=lpSh(col,1.1);ctx.beginPath();q.forEach((p,i)=>{const T=P(p[0],p[1],z0+h);i?ctx.lineTo(T[0],T[1]):ctx.moveTo(T[0],T[1])});ctx.closePath();ctx.fill();
  ctx.strokeStyle='rgba(40,28,14,.35)';ctx.lineWidth=.8;ctx.stroke();
}
function lpQuad(ctx,P,x,y,hw,hh,fill,z){ctx.fillStyle=fill;ctx.beginPath();[[-hw,-hh],[hw,-hh],[hw,hh],[-hw,hh]].forEach((p,i)=>{const q=P(x+p[0],y+p[1],z||0);i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1])});ctx.closePath();ctx.fill()}
function lpPerson(ctx,q,z,cl,ph,alarm){
  ctx.fillStyle='rgba(30,20,10,.28)';ctx.beginPath();ctx.ellipse(q[0],q[1],z*.55,z*.22,0,0,6.3);ctx.fill();
  const sw=Math.sin(ph)*z*.28;ctx.fillStyle='#2b2a33';ctx.fillRect(q[0]-z*.34+sw,q[1]-z*.9,z*.3,z*.9);ctx.fillRect(q[0]+z*.04-sw,q[1]-z*.9,z*.3,z*.9);
  ctx.fillStyle=cl;ctx.fillRect(q[0]-z*.42,q[1]-z*1.75,z*.84,z*.95);
  ctx.fillStyle='#f0c9a0';ctx.beginPath();ctx.arc(q[0],q[1]-z*2.08,z*.36,0,6.3);ctx.fill();
  ctx.fillStyle=['#2a1d12','#6b4a2a','#c9a24a','#1a1a1a'][(z*7|0)%4];ctx.beginPath();ctx.arc(q[0],q[1]-z*2.2,z*.36,3.3,6.1);ctx.fill();
  if(alarm){ctx.fillStyle='#fff';ctx.fillRect(q[0]+z*.5,q[1]-z*3.5,z*1.5,z*1.1);ctx.fillStyle='#c0392b';ctx.fillRect(q[0]+z*.5,q[1]-z*3.5,z*1.5,z*.4);ctx.fillStyle='#5a3c1c';ctx.fillRect(q[0]+z*.45,q[1]-z*2.6,z*.12,z*1.8)}
}
function lpTree(ctx,q,r,v){ctx.fillStyle='rgba(30,20,10,.25)';ctx.beginPath();ctx.ellipse(q[0]+r*.3,q[1],r*.9,r*.35,0,0,6.3);ctx.fill();ctx.fillStyle='#5a3c1c';ctx.fillRect(q[0]-r*.12,q[1]-r*1.1,r*.24,r*1.1);
  ctx.fillStyle=v<.5?'#4f7d3a':'#6b9a45';ctx.beginPath();ctx.arc(q[0],q[1]-r*1.7,r*.85,0,6.3);ctx.fill();ctx.fillStyle='rgba(255,255,200,.18)';ctx.beginPath();ctx.arc(q[0]-r*.25,q[1]-r*1.95,r*.45,0,6.3);ctx.fill()}
function lpHaze(ctx,W,H){const g=ctx.createLinearGradient(0,0,0,H*.5);g.addColorStop(0,'rgba(226,211,168,.38)');g.addColorStop(1,'rgba(226,211,168,0)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H*.5);
  const v=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*.35,W/2,H/2,Math.max(W,H)*.75);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(20,12,4,.35)');ctx.fillStyle=v;ctx.fillRect(0,0,W,H)}
function lpCities(ctx,P,M,L,u,t,sc,mx,my,syw,cyw,items,mood,W,H){
  const CARS=['#d9534f','#4f9bc9','#e3ab3c','#f4f7f4','#3d3d44','#6aa86a'],CL=['#2a2118','#3b6ea5','#8a3b3b','#356b4a','#a8791f','#5b4a8a'];
  M.cities.forEach((c,ci)=>{
    const q0=P(c.x,c.y,0);if(q0[0]<-300||q0[0]>W+300||q0[1]<-300||q0[1]>H+300)return;
    const R=c.cap?5.4:3.5,det=L.z>=2.2,seedc=ci*97+hs(u.sig);
    // solo urbano e quarteirões
    lpQuad(ctx,P,c.x,c.y,R+.9,R+.9,'rgba(110,96,66,.45)',0);
    if(det){const st=1.3;lpQuad(ctx,P,c.x,c.y,R+.4,R+.4,'rgba(188,172,128,.6)',0);
      ctx.strokeStyle='#4a4234';ctx.lineWidth=Math.max(2,sc*.5);ctx.beginPath();for(let k=-R;k<=R+.01;k+=st){let a=P(c.x-R,c.y+k,0),b=P(c.x+R,c.y+k,0);ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);a=P(c.x+k,c.y-R,0);b=P(c.x+k,c.y+R,0);ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1])}ctx.stroke();
      ctx.strokeStyle='rgba(240,225,170,.7)';ctx.lineWidth=Math.max(.8,sc*.07);ctx.setLineDash([sc*.5,sc*.5]);ctx.stroke();ctx.setLineDash([])}
    // parque/praça
    const px=c.x+R*.35,py=c.y-R*.3;lpQuad(ctx,P,px,py,1.1,1.1,'rgba(111,160,86,.85)',.02);lpQuad(ctx,P,px,py,.35,.35,'rgba(200,185,140,.9)',.03);
    // sombras (antes dos itens)
    const off=[.55,.4];ctx.fillStyle='rgba(35,25,12,.3)';
    c.bl.forEach(b=>{const hh=b.h*(b.h>2.6?1.25:1),sx=off[0]*hh,sy=off[1]*hh,s=b.w/2,A=[[-s,-s],[s,-s],[s,s],[-s,s]].map(p=>[b.x+p[0],b.y+p[1]]);
      for(let i=0;i<4;i++){const a=A[i],bb=A[(i+1)%4];const pts=[a,bb,[bb[0]+sx,bb[1]+sy],[a[0]+sx,a[1]+sy]].map(p=>P(p[0],p[1],0));ctx.beginPath();pts.forEach((p,j)=>j?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();ctx.fill()}});
    // prédios (torres escalonadas no centro)
    c.bl.forEach((b,bi)=>{const col=LPFAC[Math.floor(b.c*LPFAC.length)%LPFAC.length],tall=b.h>2.6,d=(b.x-mx)*syw+(b.y-my)*cyw;
      items.push({d,f:()=>{lpBox(ctx,P,b.x,b.y,b.w,b.h,col,0);
        if(tall)lpBox(ctx,P,b.x,b.y,b.w*.62,b.h*.28,col.map(v=>v*.93),0,{z0:b.h});
        else{const r=P(b.x,b.y,b.h+.04),z=Math.max(2,sc*.22);ctx.fillStyle='#7a6a55';ctx.fillRect(r[0]-z*1.1,r[1]-z*.6,z*1.2,z*.8)}
        if(b.c>.75&&!tall){const r=P(b.x+b.w*.2,b.y,b.h+.05);ctx.fillStyle='#b5503c';ctx.fillRect(r[0]-sc*.18,r[1]-sc*.14,sc*.4,sc*.28)}}})});
    // árvores
    for(let k=0;k<(c.cap?20:9);k++){const a=lpH(seedc,k,1)*6.28,r=R*(.75+lpH(seedc,k,2)*.55),x=c.x+Math.cos(a)*r,y=c.y+Math.sin(a)*r,v=lpH(seedc,k,3);
      items.push({d:(x-mx)*syw+(y-my)*cyw,f:()=>{const q=P(x,y,0);lpTree(ctx,q,Math.max(2.5,sc*.5),v)}})}
    // ruas: gente e carros
    if(det){const st=1.3,n=Math.round(2*R/st);
      const cars=c.cap?12:5;for(let k=0;k<cars;k++){const hz=k%2===0,ln=-R+(1+(k*3)%n)*st,ph=((k*.173)+t*.00006*(1+k%3*.35))%1,pp=k%4<2?-R+ph*2*R:R-ph*2*R,x=hz?c.x+pp:c.x+ln+(k%4<2?.18:-.18),y=hz?c.y+ln+(k%4<2?.18:-.18):c.y+pp;
        items.push({d:(x-mx)*syw+(y-my)*cyw+.1,f:()=>{lpBox(ctx,P,x,y,.62,.26,hexRgb(CARS[k%CARS.length]),0,{win:false});lpBox(ctx,P,x,y,.4,.2,[225,235,240],0,{z0:.26,win:false})}})}
      const walkers=c.cap?34:14;for(let k=0;k<walkers;k++){const hz=k%2===0,ln=-R+(k*5%n)*st+.62,ph=((k*.137)+t*.00004*(1+k%3*.5))%1,pp=k%4<2?-R+ph*2*R:R-ph*2*R,x=hz?c.x+pp:c.x+ln,y=hz?c.y+ln:c.y+pp;
        items.push({d:(x-mx)*syw+(y-my)*cyw+.3,f:()=>{const q=P(x,y,0),z=Math.max(2.2,sc*.34);lpPerson(ctx,q,z,mood<35?'#e0553f':CL[k%CL.length],t*.012+k,mood<35&&k%4===0)}})}}
    // multidão pela praça
    const crowd=Math.round((c.cap?16:7)*(L.z>1.2?1:.5));
    for(let k=0;k<crowd;k++){const a=k*2.4+t*.0003*(.5+(k%3)*.3),r=.35+.55*lpH(seedc,k,9),x=px+Math.cos(a)*r,y=py+Math.sin(a)*r;
      items.push({d:(x-mx)*syw+(y-my)*cyw+.2,f:()=>{const q=P(x,y,.02),z=Math.max(1.9,sc*.3);lpPerson(ctx,q,z,mood<35?'#e0553f':CL[(k+2)%CL.length],t*.01+k,mood<35&&k%3===0)}})}
  });
}
function hexRgb(h){const n=parseInt(h.slice(1),16);return [n>>16,(n>>8)&255,n&255]}
render();
// ===== Mesa como única versão: Menu com tudo, painéis acoplados, dock de áreas =====
function oldPage(k){
  const sv={t:S.tab,m:S.mesaOpen,mo:S.modals,sp:S.speed};let html='';
  try{S.tab=k;S.mesaOpen=false;S.modals=[];html=viewMain()}catch(e){html='<p class="small mute">Esta seção não está disponível agora.</p>'}
  finally{S.tab=sv.t;S.mesaOpen=sv.m;S.modals=sv.mo}
  const d=new DOMParser().parseFromString('<body>'+html+'</body>','text/html'),tabs=[...d.querySelectorAll('nav.bottom button[data-arg]')].map(b=>[b.dataset.arg,b.textContent.trim()]);
  d.querySelectorAll('.top,.live,.endyear,nav.bottom,.modal,.ms,.ms-fab,[role="status"]').forEach(e=>e.remove());
  return {html:d.body.innerHTML,tabs};
}
let TABS61=null;
function navTabs(){if(!TABS61||TABS61.k!==S.regime+'|'+(S.opp?1:0))TABS61={k:S.regime+'|'+(S.opp?1:0),t:oldPage(S.tab||'mapa').tabs.filter(t=>t[0]!=='mapa')};return TABS61.t}
function findTab(re,fb){const t=navTabs().find(x=>re.test(x[1]));return t?t[0]:fb}
const _mh61=mesaHtml;
mesaHtml=function(){
  let h=_mh61.apply(this,arguments);S.mesa=S.mesa||{p:null};const p=S.mesa.p||'';
  const cong=findTab(/congr|parlam|senado|assembl|casas|conselho|corte/i,'cong'),gab=findTab(/gabinete/i,'orc'),eco=findTab(/econom/i,'eco'),povo=findTab(/povo|notíc/i,'povo');
  const alert=(()=>{try{return riscoHtml().replace(/<[^>]+>/g,'').trim().length>0}catch(e){return false}})();
  h=h.replace(/<div class="ms-side">[\s\S]*?<\/div>/,`<div class="ms-side">${alert?'<button data-act="mesa_p" data-arg="home" class="ms-alert">Alerta</button>':''}<button class="ic-povo" data-act="mesa_p" data-arg="tab:${povo}">Notícias</button><button data-act="mesa_p" data-arg="cod">Códice</button><button class="ic-eco" data-act="mesa_p" data-arg="tab:${eco}">Econ.</button><button data-act="elenco">Elenco</button></div>`);
  h=h.replace(/<div class="col">[\s\S]*?<\/div>/,`<div class="col"><button data-act="mesa_p" data-arg="pol">Política</button><button data-act="mesa_p" data-arg="fis">Orçam.</button><button class="ic-gab" data-act="mesa_p" data-arg="tab:${gab}">Gabin.</button><button class="ic-cong" data-act="mesa_p" data-arg="tab:${cong}">Congr.</button><button data-act="mesa_p" data-arg="mun">Mundo</button></div>`);
  h=h.replace(/<button data-act="mesa_off"[\s\S]*?<\/button>/,`<button data-act="mesa_p" data-arg="menu" aria-label="Menu" class="ms-menu">☰</button>`);
  // remove painéis da versão anterior e coloca o novo, se houver
  h=h.replace(/<div class="ms-panel fis"><div class="h"><h2>(Economia|Gabinete|Notícias e povo|Congresso|Poder|Partido)<\/h2>[\s\S]*?<\/div><\/div><\/div>(?=<div class="ms-bar">)/,'');
  let pn='';
  if(!S.lupa&&(p==='menu'||p==='home'||p.indexOf('tab:')===0)){
    let title='Menu',body='';
    if(p==='menu'){const tb=navTabs();title='Menu do governo';
      body=`<h3>Governar</h3><div class="ms-grid">${tb.map(t=>`<button data-act="mesa_p" data-arg="tab:${t[0]}">${t[1]}</button>`).join('')}</div>
      <h3>Entender</h3><div class="ms-grid"><button data-act="mesa_p" data-arg="home">Painel do governo</button><button data-act="analise">Relatório do Pombo</button><button data-act="mesa_p" data-arg="pol">Política e Códice</button><button data-act="elenco">Elenco</button><button data-act="mesa_p" data-arg="mun">Mundo</button><button data-act="mesa_p" data-arg="fis">Orçamento fiscal</button></div>
      <h3>Jogo</h3><div class="ms-grid"><button data-act="help">Ajuda e tutorial</button><button data-act="vint">${S.vint===false?'Mapa antigo':'Relevo 3D'}</button><button data-act="mesa_p" data-arg="tab:partido">Salvar, carregar e partido</button></div>
      <p class="small mute" style="margin-top:10px">Tudo da versão anterior continua aqui. O tempo segue correndo enquanto você navega; pause no relógio quando quiser pensar.</p>`}
    else if(p==='home'){title='Painel do governo';body=oldPage('mapa').html.replace(/<canvas[\s\S]*?<\/canvas>/g,'')}
    else{const k=p.slice(4),pg=oldPage(k);title=(navTabs().find(t=>t[0]===k)||[0,k])[1];body=pg.html}
    pn=`<div class="ms-panel fis${S.mesa.big?' big':''}"><div class="h"><h2>${title}</h2><div class="row" style="gap:6px">${p!=='menu'?'<button data-act="mesa_p" data-arg="menu" aria-label="Voltar ao menu">☰</button>':''}<button data-act="mesa_big" aria-label="Expandir ou recolher">${S.mesa.big?'⤡':'⤢'}</button><button data-act="mesa_p" data-arg="${p}">✕</button></div></div><div class="b">${body}</div></div>`}
  else if(!S.lupa&&p){h=h.replace(/<div class="ms-panel([^"]*)">/,(m,c)=>`<div class="ms-panel${c}${S.mesa.big?' big':''}">`)}
  if(pn)h=h.replace('<div class="ms-bar">',pn+'<div class="ms-bar">');
  return h;
};
A.mesa_big=()=>{S.mesa.big=!S.mesa.big};
A.mesa_go=t=>{S.mesa=S.mesa||{};S.mesa.p='tab:'+t};
// a Mesa é sempre a tela
const _r61=render;
render=function(){if(S&&S.year&&!S.over)S.mesaOpen=true;_r61.apply(this,arguments)};
const st61=document.createElement('style');
st61.textContent=`.ms-fab{display:none!important}
.ms-menu{width:40px;height:40px;border-radius:50%;padding:0;font-size:18px}
.ms-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px;margin:6px 0 12px}.ms-grid button{min-height:44px}
.ms-alert{animation:msal 1.4s infinite;border-color:#e0553f!important;color:#ffb4a6!important}@keyframes msal{50%{box-shadow:0 0 0 6px #e0553f55}}
.ms-panel>.b .top,.ms-panel>.b .endyear{display:none}
@media(min-width:900px){.ms-panel,.ms-panel.fis,.ms-panel.cod{left:auto!important;right:78px!important;transform:none!important;width:min(560px,46vw)!important;top:156px;bottom:16px}.ms-panel.big{width:min(900px,70vw)!important}}
@media(max-width:899px){
 .ms-bar{left:0;right:0;bottom:0;padding:8px 8px 10px;background:linear-gradient(#0000,#120d07f5 35%)}
 .ms-bar .col{flex-direction:row;gap:8px;width:100%;justify-content:space-around}.ms-bar .col button{width:50px;height:50px}
 .ms-who{display:none}
 .ms-panel,.ms-panel.fis,.ms-panel.cod,.ms-card{left:8px!important;right:8px!important;top:46%!important;bottom:76px!important;width:auto!important;transform:none!important}
 .ms-panel.big{top:150px!important}
 .ms-card{top:auto!important;max-height:34%}
}`;
const VJ=d=>`url("data:image/svg+xml;utf8,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#e8c76a" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+d+'</svg>')}")`;
st61.textContent+=`.ms.vint button.ic-povo::before{background-image:${VJ('<path d="M4 5h13v14H6a2 2 0 0 1-2-2zM17 9h3v8a2 2 0 0 1-2 2M7 8h7M7 12h7M7 15h4"/>')}}.ms.vint button.ic-eco::before{background-image:${VJ('<path d="M3 3v18h18M7 15l4-5 3 3 5-7"/>')}}.ms.vint button.ic-gab::before{background-image:${VJ('<circle cx="12" cy="12" r="8"/><path d="M12 7v10M9.5 9.5c0-1 1-1.5 2.5-1.5s2.5.7 2.5 1.7-1 1.4-2.5 1.8-2.5.8-2.5 1.8 1 1.7 2.5 1.7 2.5-.5 2.5-1.5"/>')}}.ms.vint button.ic-cong::before{background-image:${VJ('<path d="M3 18a9 9 0 0 1 18 0M6.5 18a5.5 5.5 0 0 1 11 0M10 18a2 2 0 0 1 4 0M2 18h20"/>')}}`;
document.head.appendChild(st61);
render();
// ===== Guia "O que fazer agora": prioridades curtas, sempre ligadas aos painéis =====
function nowTasks(){
  const T=[],cg=findTab(/congr|parlam|senado|assembl|casas|conselho|corte/i,'cong'),gab=findTab(/gabinete/i,'orc'),povo=findTab(/povo|notíc/i,'povo');
  try{
    const pend=(S.bills||[]).filter(b=>b.status==='pend'),ap=(S.bills||[]).filter(b=>b.status==='aprovado');
    if(ap.length)T.push({t:'Sancionar ou vetar: '+lawOf(ap[0].id).nome,s:'Aprovado pelo Congresso. Decida antes do fim do ano.',a:'tab:'+cg,i:'3'});
    if(pend.length)T.push({t:pend.length+' projeto'+(pend.length>1?'s':'')+' de lei esperando votação',s:'Negocie com os partidos e coloque em votação.',a:'tab:'+cg,i:'2'});
    const bal=project?project().rev-project().spend:0;
    if(S.treasury<8||bal<-S.pib*.04)T.push({t:'Caixa em risco',s:'A despesa está acima da receita. Ajuste gastos ou impostos.',a:'fis',i:'1'});
    if(S.pop<38)T.push({t:'Popularidade baixa ('+f0(S.pop)+'%)',s:'Veja o que o povo reclama e responda.',a:'tab:'+povo,i:'2'});
    if(S.scandal>35)T.push({t:'Escândalo em alta',s:'Pode virar operação da PF. Reforce o gabinete.',a:'tab:'+gab,i:'2'});
    if(S.idx&&S.idx.saude<50)T.push({t:'Saúde em alerta',s:'Hospitais lotados cobram mortes e votos.',a:'tab:'+gab,i:'2'});
    if(S.mil<35)T.push({t:'Militares insatisfeitos',s:'Risco de golpe sobe. Reveja a verba de defesa.',a:'tab:'+gab,i:'1'});
  }catch(e){}
  T.sort((a,b)=>b.i-a.i);
  if(!T.length)T.push({t:'Tudo em ordem por enquanto',s:'Aperte ▶▶ para o tempo correr. Eu aviso quando algo precisar de você.',a:null,i:0});
  return T.slice(0,3);
}
const _mh62=mesaHtml;
mesaHtml=function(){
  let h=_mh62.apply(this,arguments);S.mesa=S.mesa||{p:null};
  if(S.lupa||S.mesa.p||S.nowHide===S.year+'|'+Math.floor(S.day/60))return h;
  const T=nowTasks(),first=T[0];
  const strip=`<div class="ms-now" role="region" aria-label="O que fazer agora"><div class="nw-h"><span>O que fazer agora</span><button data-act="now_hide" aria-label="Esconder dica">✕</button></div>${T.map((x,i)=>`<button class="nw-i${i===0?' first':''}" ${x.a?`data-act="mesa_p" data-arg="${x.a}"`:'data-act="speed" data-arg="2"'}><b>${x.t}</b><small>${x.s}</small><em>${x.a?'Abrir ▸':'Avançar ▸'}</em></button>`).join('')}</div>`;
  return h.replace('<div class="ms-bar">',strip+'<div class="ms-bar">');
};
A.now_hide=()=>{S.nowHide=S.year+'|'+Math.floor(S.day/60)};
const st62=document.createElement('style');
st62.textContent=`.ms-now{position:absolute;z-index:3;left:8px;bottom:84px;width:min(360px,calc(100% - 76px));background:linear-gradient(#1c150cf2,#0f0a05f2);border:2px solid #c9a24a;border-radius:8px;box-shadow:inset 0 0 0 3px #0f0a05,inset 0 0 0 4px #7a5a22,0 10px 24px #000a;padding:6px 8px 8px}
.nw-h{display:flex;justify-content:space-between;align-items:center;font-family:Cinzel,Georgia,serif;font-size:10px;letter-spacing:.2em;text-transform:uppercase;color:#e8c76a;margin-bottom:4px}.nw-h button{min-height:26px;padding:0 8px;font-size:12px}
.nw-i{display:block;width:100%;text-align:left;margin:4px 0 0;padding:7px 10px;position:relative;min-height:0;background:#241b10;border:1px solid #5a4520}.nw-i b{display:block;font-size:13px;color:#f6e7b8;line-height:1.2}.nw-i small{display:block;font-family:'IM Fell English',Georgia,serif;font-size:12px;color:#b7a57c;line-height:1.25;margin-top:2px;padding-right:56px}.nw-i em{position:absolute;right:10px;top:50%;transform:translateY(-50%);font-style:normal;font-size:11px;color:#dfb55a;letter-spacing:.06em}
.nw-i.first{border-color:#dfb55a;box-shadow:0 0 0 2px #dfb55a33;animation:nwp 2.2s ease-in-out infinite}@keyframes nwp{50%{box-shadow:0 0 0 5px #dfb55a22}}
@media(min-width:900px){.ms-now{bottom:16px;left:340px;width:400px}}
@media(max-height:700px){.ms-now{bottom:76px}.nw-i small{display:none}}`;
document.head.appendChild(st62);
render();
// ===== Correções: tempo (modal "mesa" antigo), redes sociais visíveis, rolagem preservada =====
const _r63=render;
render=function(){
  let keep=null;
  try{
    if(S&&S.modals)S.modals=S.modals.filter(m=>m.kind!=='mesa');
    const b=document.querySelector('.ms-panel>.b'),c=document.querySelector('.ms-card'),m=document.querySelector('.modal>div'),m0=S&&S.modals&&S.modals[0];
    keep={p:S&&S.mesa&&S.mesa.p,b:b?b.scrollTop:null,c:c?c.scrollTop:null,m:m?m.scrollTop:null,mk:m0?m0.kind+(m0.ev?m0.ev.t:m0.titulo||''):'',w:window.scrollY};
  }catch(e){}
  _r63.apply(this,arguments);
  try{
    document.body.classList.toggle('in-mesa',!!(S&&S.mesaOpen));
    if(keep){
      const b=document.querySelector('.ms-panel>.b'),c=document.querySelector('.ms-card'),m=document.querySelector('.modal>div'),m0=S&&S.modals&&S.modals[0],mk=m0?m0.kind+(m0.ev?m0.ev.t:m0.titulo||''):'';
      if(b&&keep.b!==null&&keep.p===(S.mesa&&S.mesa.p))b.scrollTop=keep.b;
      if(c&&keep.c!==null)c.scrollTop=keep.c;
      if(m&&keep.m!==null&&keep.mk===mk&&!document.querySelector('.cn-scroll'))m.scrollTop=keep.m;
      // Na Mesa a janela fica travada no topo; fora dela (criação do
      // jogador, perfil, partido) cada escolha re-renderiza a tela e a
      // rolagem precisa ficar onde o jogador estava, não voltar ao topo.
      if(S&&S.mesaOpen)window.scrollTo(0,0);
      else if(keep.w!=null)window.scrollTo(0,keep.w);
    }
  }catch(e){}
};
// dica do relógio: mostra se está pausado e o que está acontecendo
const _mh64=mesaHtml;
mesaHtml=function(){
  let h=_mh64.apply(this,arguments);
  const tk=S.speed?(S.tick||'O tempo está correndo…'):'Pausado · toque em ▶ para o tempo correr';
  return h.replace('<div class="ms-pb">',`<div class="ms-pb">`).replace(/(<div class="ms-pb"><i id="ms-pb"[^>]*><\/i><\/div>)/,`$1<div class="ms-tk" id="ms-tk">${tk}</div>`);
};
const _ui64=updUI;
updUI=function(){_ui64.apply(this,arguments);try{const e=document.getElementById('ms-tk');if(e&&S)e.textContent=S.speed?(S.tick||'O tempo está correndo…'):'Pausado · toque em ▶ para o tempo correr'}catch(e){}};
const st64=document.createElement('style');
st64.textContent=`body.in-mesa{overflow:hidden;padding-block:0}
body.in-mesa #app>*:not(.ms):not(.modal):not(.live){visibility:hidden}
.live{z-index:70;bottom:96px}
.ms-tk{font-family:'IM Fell English',Georgia,serif;font-style:italic;font-size:12px;color:#d8c690;margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-shadow:0 1px 3px #000}
@media(min-width:900px){.live{left:auto;right:84px;bottom:16px;width:380px;margin:0}}`;
document.head.appendChild(st64);
render();
// ===== V52: tempo automático (só pausar) e glossário dentro da Mesa =====
const _sp65=A.speed;
A.speed=function(k){k=+k;S.userPause=(k===0);if(k)S.lastSp=k;_sp65(k);render()};
const spBtn=()=>S.speed?`<button data-act="speed" data-arg="0" class="on" aria-label="Pausar">❚❚ Pausar</button>`:`<button data-act="speed" data-arg="${S.lastSp||1}" aria-label="Continuar">▶ Continuar</button>`;
const _mh65=mesaHtml;
mesaHtml=function(){
  let h=_mh65.apply(this,arguments);
  return h.replace(/<span class="ms-sp">[\s\S]*?(<button data-act="end")/,(a,b)=>`<span class="ms-sp">${spBtn()}${b}`);
};
const _rd65=render;
render=function(){
  try{
    if(S&&S.mesaOpen&&!S.over&&!S.speed&&!S.userPause&&!S.modals.length&&!(S.parl&&S.parl.fase==='form')){S.speed=S.lastSp||1}
  }catch(e){}
  _rd65.apply(this,arguments);
};
const _ui65=updUI;
updUI=function(){_ui65.apply(this,arguments);try{const b=document.querySelector('.ms-sp [data-act="speed"]');if(b&&S){const on=!!S.speed;b.dataset.arg=on?0:(S.lastSp||1);b.classList.toggle('on',on);b.textContent=on?'❚❚ Pausar':'▶ Continuar'}}catch(e){}};
// glossário: marcar termos só na Mesa / modais (a página antiga fica escondida por baixo)
marcaGlos=function(){
  if(!FX.glos)return;
  const roots=[...document.querySelectorAll(S&&S.mesaOpen?'.ms-panel,.ms-card,.ms-now,.modal':'#app')];
  const used=new Set();
  for(const root of roots){
    const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode(n){
      if(!n.nodeValue||n.nodeValue.trim().length<3)return NodeFilter.FILTER_REJECT;
      const p=n.parentElement;if(!p||p.closest('button,input,select,textarea,svg,.gl,nav,.kpi,.top,script,style,canvas'))return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT}});
    const nodes=[];while(w.nextNode())nodes.push(w.currentNode);
    for(const n of nodes){
      if(used.size>=GKEYS.length)break;
      const txt=n.nodeValue;let best=null;
      for(const k of GKEYS){if(used.has(k))continue;const m=GLOS[k].r.exec(txt);if(m&&(!best||m.index<best.i))best={k,i:m.index,len:m[0].length}}
      if(!best)continue;used.add(best.k);
      const a=txt.slice(0,best.i),b=txt.slice(best.i,best.i+best.len),c=txt.slice(best.i+best.len);
      const sp=document.createElement('span');sp.className='gl';sp.dataset.act='gl';sp.dataset.arg=best.k;sp.textContent=b;sp.setAttribute('role','button');sp.setAttribute('tabindex','0');sp.title='Toque para entender';
      const f=document.createDocumentFragment();if(a)f.appendChild(document.createTextNode(a));f.appendChild(sp);if(c)f.appendChild(document.createTextNode(c));
      n.parentNode.replaceChild(f,n);
    }
  }
};
const st65=document.createElement('style');
st65.textContent=`.ms .gl{border-bottom:1.5px dotted #b8862b;color:inherit;cursor:help;background:#dfb55a22}.modal:has(.gbox){z-index:90}`;
document.head.appendChild(st65);
render();
// ===== V53: efeitos visíveis — indicadores vivos, projeção de fim de ano e aviso de impacto das decisões =====
const CH=[['pib','Economia',v=>f0(v),1],['tr','Caixa',v=>f0(v)+' bi',1,'treasury'],['pop','Popular.',v=>f0(v)+'%',1],['inf','Inflação',v=>f1(v)+'%',-1,'infl'],['un','Desemprego',v=>f1(v)+'%',-1,'unemp']];
msChips=function(){
  let P;try{P=projection()}catch(e){P=S}
  return CH.map(([k,n,fm,g,key])=>{key=key||k;const v=dv(key),p=P[key],d=p-S[key];
    return `<div class="ms-chip">${n}<b data-ms="${k}">${fm(v)}</b><u title="Projeção para o fim do ano" data-mt="${k}" class="${d*g>0.05?'up':d*g<-0.05?'dn':''}">${Math.abs(d)<.05?'estável':(d>0?'▲ dez ':'▼ dez ')+fm(p)}</u></div>`}).join('');
};
const _ui66=updUI;
updUI=function(){_ui66.apply(this,arguments);if(!S||!S.mesaOpen)return;try{
  let P;try{P=projection()}catch(e){P=S}
  CH.forEach(([k,n,fm,g,key])=>{key=key||k;const e=document.querySelector('[data-ms="'+k+'"]');if(!e)return;const t=fm(dv(key));if(e.textContent!==t){e.textContent=t;e.classList.remove('fl');void e.offsetWidth;e.classList.add('fl')}
    const u=document.querySelector('[data-mt="'+k+'"]');if(u){const d=P[key]-S[key];u.textContent=Math.abs(d)<.05?'estável':(d>0?'▲ dez ':'▼ dez ')+fm(P[key]);u.className=d*g>0.05?'up':d*g<-0.05?'dn':''}})}catch(e){}};
// aviso do impacto a cada decisão (compara a projeção antes/depois)
const FXL=[['pop','Popularidade',1,.4,v=>f1(v)+'%'],['pib','Economia',1,.8,v=>f0(v)],['treasury','Caixa',1,2,v=>f0(v)+' bi'],['infl','Inflação',-1,.2,v=>f1(v)+'%'],['unemp','Desemprego',-1,.2,v=>f1(v)+'%'],['debt','Dívida',-1,3,v=>f0(v)+' bi']];
let PREV=null;
const _rd66=render;
render=function(){
  _rd66.apply(this,arguments);
  try{
    if(!S||!S.mesaOpen)return;
    const P=projection(),cur={y:S.year,v:{}};FXL.forEach(([k])=>cur.v[k]=P[k]);
    if(PREV&&PREV.y===S.year){
      const rows=FXL.map(([k,n,g,th,fm])=>{const d=cur.v[k]-PREV.v[k];return Math.abs(d)>=th?`<div class="${d*g>0?'up':'dn'}"><b>${n}</b> ${d>0?'▲':'▼'} fim do ano: ${fm(PREV.v[k])} → ${fm(cur.v[k])}</div>`:''}).filter(Boolean);
      if(rows.length){let el=document.getElementById('ms-fx');if(!el){el=document.createElement('div');el.id='ms-fx';el.className='ms-fx';document.body.appendChild(el)}
        el.innerHTML='<h4>Efeito da sua decisão</h4>'+rows.join('');el.style.display='block';clearTimeout(el._t);el._t=setTimeout(()=>{el.style.display='none'},7000)}
    }
    PREV=cur;
  }catch(e){}
};
const st66=document.createElement('style');
st66.textContent=`.ms-chip u{display:block;text-decoration:none;font-size:9px;line-height:1.1;color:#b9a97d;font-style:normal;white-space:nowrap}.ms-chip u.up{color:#7fd6a6}.ms-chip u.dn{color:#ff8a7a}
.ms-chip b.fl{animation:msfl .9s}@keyframes msfl{0%{color:#fff;text-shadow:0 0 10px #ffd36a}100%{}}
.ms-fx{position:fixed;z-index:95;left:50%;transform:translateX(-50%);top:150px;width:min(360px,92vw);background:#1b140bf2;border:1px solid #c9a24a;border-radius:8px;padding:10px 14px;color:#e8d29a;font-size:13px;box-shadow:0 6px 24px #000a;display:none;pointer-events:none;animation:msin .3s}
.ms-fx h4{margin:0 0 6px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:#dfb55a}.ms-fx .up{color:#7fd6a6}.ms-fx .dn{color:#ff8a7a}.ms-fx b{color:#f3e4b8}@keyframes msin{from{opacity:0;top:130px}}`;
document.head.appendChild(st66);
render();

{const st=document.createElement('style');st.textContent=`.ms-chip{min-width:0;flex:1 1 0;padding:3px 5px}.ms-chip b{font-size:15px}.ms-chip u{font-size:10px}@media(max-width:600px){.ms-chip{font-size:8px;letter-spacing:0}}`;document.head.appendChild(st)}
// ===== V54: formação de governo (parlamentarismo) abre sozinha na Mesa; avisos (toast) visíveis =====
const _rd67=render;
render=function(){
  try{
    if(S&&S.mesaOpen&&S.parl&&S.parl.fase==='form'&&typeof isPar==='function'&&isPar()&&!S.modals.length){
      if(!S.mesa||S.mesa.p!=='tab:parl'){S.mesa={p:'tab:parl',big:true}}
    }
  }catch(e){}
  _rd67.apply(this,arguments);
  try{
    if(S&&S.toast){let el=document.getElementById('ms-toast');if(!el){el=document.createElement('div');el.id='ms-toast';el.className='ms-fx';document.body.appendChild(el)}
      el.className='ms-fx';el.style.top='96px';el.innerHTML=S.toast;el.style.display='block';clearTimeout(el._t);const t=S.toast;el._t=setTimeout(()=>{el.style.display='none'},4500)}
  }catch(e){}
};
render();
{const st=document.createElement('style');st.textContent=`.modal{z-index:88!important}.modal:has(.gbox){z-index:92!important}`;document.head.appendChild(st)}
// ===== V55: zona única de avisos (efeito, aviso, redes sociais) sem sobrepor painéis =====
function stackLayout(){
  try{
    let st=document.getElementById('ms-stack');if(!st){st=document.createElement('div');st.id='ms-stack';document.body.appendChild(st)}
    ['ms-fx','ms-toast'].forEach(id=>{const e=document.getElementById(id);if(e&&e.parentNode!==st)st.appendChild(e)});
    const all=[...document.querySelectorAll('.live')];const lv=all.find(x=>x.closest('#app'))||all[0];all.forEach(x=>{if(x!==lv)x.remove()});if(lv&&lv.parentNode!==st)st.appendChild(lv);
    const f=document.getElementById('ms-fx'),t=document.getElementById('ms-toast');if(f&&t&&f.nextSibling!==t)st.insertBefore(t,lv||null);
    document.body.classList.toggle('mp-big',!!(S&&S.mesa&&S.mesa.big&&document.querySelector('.ms-panel')));
    document.body.classList.toggle('mp-open',!!document.querySelector('.ms-panel'));
  }catch(e){}
}
const _rd68=render;render=function(){_rd68.apply(this,arguments);stackLayout()};
const _ui68=updUI;updUI=function(){_ui68.apply(this,arguments);stackLayout()};
{const st=document.createElement('style');st.textContent=`
#ms-stack{position:fixed;z-index:94;top:156px;left:8px;right:64px;display:flex;flex-direction:column;gap:6px;pointer-events:none;max-height:calc(100vh - 260px);overflow:hidden}
#ms-stack>*{pointer-events:auto}
#ms-stack .ms-fx{position:static!important;transform:none!important;width:auto!important;margin:0;animation:none;top:auto!important;pointer-events:none}
#ms-stack .live{position:static!important;width:auto!important;margin:0!important;max-height:130px;overflow:hidden;z-index:auto;left:auto!important;right:auto!important;bottom:auto!important}
body.mp-big #ms-stack .live{display:none}
body.mp-big #ms-stack{top:auto;bottom:92px;left:8px;right:8px}
@media(min-width:900px){#ms-stack{width:400px;right:auto;max-height:calc(100vh - 240px)}body.mp-big #ms-stack{top:156px;bottom:auto;left:8px;right:auto}body.mp-big #ms-stack .live{display:none}}
`;document.head.appendChild(st)}
render();
{const st=document.createElement('style');st.textContent=`#ms-stack .live{max-height:none!important;overflow:visible}#ms-stack .live>div:not(:last-child){display:none}`;document.head.appendChild(st)}
{const st=document.createElement('style');st.textContent='#ms-stack{z-index:60!important}';document.head.appendChild(st)}
// ===== V56: ritmo dos eventos (intervalo mínimo + fila), rostos nos eventos e nas redes, conquistas =====
let INDAY=false;
const absDay=()=>S.year*365+S.day;
const URG=/impeachment|morre|coroa|golpe|tomou o poder|Orçamentária|STF abre|nuclear|armado|ATO \d|NOITE DO PLANALTO|cerco do Congresso|escreve do ex[íi]lio|Greve geral e o general|tempestade chega|Carta de Dona Neide|apresenta o plano|quer uma conversa a s[óo]s|CL[ÍI]MAX/i; /* beats da Historia nunca esperam na fila de eventos (v20: era assim que o final se perdia) */
const _modal69=modal;
modal=function(m){
  try{
    if(INDAY&&m&&m.kind==='evento'&&m.ev&&!URG.test(m.ev.t||'')){
      const gap=S.lastEvAbs==null?999:absDay()-S.lastEvAbs;
      if(gap<80||S.modals.some(x=>x.kind==='evento')){S.evq=S.evq||[];if(S.evq.length>=1)S.evq.shift();S.evq.push(m);return}
    }
    if(m&&m.kind==='evento')S.lastEvAbs=absDay();
  }catch(e){}
  return _modal69.apply(this,arguments);
};
const _ds69=dayStep;
dayStep=function(){
  INDAY=true;
  try{
    _ds69.apply(this,arguments);
    if(S&&S.evq&&S.evq.length&&!S.modals.length&&(S.lastEvAbs==null||absDay()-S.lastEvAbs>=80)&&S.day>8&&S.day<350){
      const m=S.evq.shift();S.lastEvAbs=absDay();_modal69.call(this,m);
    }
    cnqCheck();
  }finally{INDAY=false}
};
// ---- rostos nas redes sociais
const _ph69=postHtml;
postHtml=function(m){
  let h=_ph69.apply(this,arguments);
  try{
    if(m&&!m.ad&&m.gn&&m.gn!=='Imprensa'&&m.who){
      const nm=m.who.split(' ')[0],g=/a$/i.test(nm)&&!/^(Luca|Joa)/i.test(nm)?'f':'m';
      h=h.replace(/<div class="av"[^>]*>[^<]*<\/div>/,`<div class="av" style="background:none;padding:0;overflow:hidden;flex:none;width:44px;height:44px;border-radius:50%">${qrs('post'+m.who,{g,nome:m.who,out:g==='f'?'blazer':'terno'},44)}</div>`)
    }
  }catch(e){}
  return h;
};
// ---- rosto em todo evento sem cena
const PERS=[[/sa[uú]de|hospital|UPA|médic|vacina|dengue|epidemia|remédio/i,'f','Médica sanitarista','blazer'],[/polícia|PM|greve|seguran|crime|facção|presídio/i,'m','Comandante da PM','farda'],[/militar|quartel|caserna|general|Forças/i,'m','General da reserva','farda'],[/mercado|dólar|Selic|banco|juros|bolsa|inflação|PIB|fiscal|dívida/i,'m','Analista de mercado','terno'],[/escola|professor|ensino|educa|universidade/i,'f','Professora da rede pública','blazer'],[/seca|chuva|enchente|incêndio|safra|agro|desmat|rio|tempestade|deslizamento/i,'m','Prefeito da região atingida','terno'],[/Congresso|Senado|Câmara|deputad|senador|partido|emenda|voto/i,'f','Líder do Congresso','blazer'],[/Supremo|STF|juiz|tribunal|ministro/i,'m','Assessor jurídico','toga']];
const _vm69=viewModal;
viewModal=function(){
  const m=S&&S.modals&&S.modals[0];let h=_vm69.apply(this,arguments);
  try{
    if(m&&m.kind==='evento'&&m.ev&&h&&h.indexOf('class="cn-')<0&&h.indexOf('data-act="evento"')>=0&&!/^Escolha seu/.test(m.ev.t)&&!ELNOMES.some(x=>x[0].test(m.ev.t))){
      const T=m.ev.t+' '+m.ev.txt,p=PERS.find(x=>x[0].test(T))||[0,'m','Cidadão preocupado','terno'];
      const r=qsr('ev'+m.ev.t),f=p[1]==='f',nome=qpk(r,f?['Marina','Helena','Joana','Renata','Cláudia','Sônia']:['Paulo','Antônio','Geraldo','Wilson','Marcelo','Raul'])+' '+qpk(r,['Souza','Lima','Ribeiro','Teixeira','Barros','Nogueira']);
      const face=qrs('ev'+m.ev.t,{g:p[1],age:Math.round(38+r()*24),out:p[3],nome},64);
      h=h.replace(/(<div class="row" style="gap:12px">)<svg[\s\S]*?<\/svg>/,`$1<div style="flex:none;text-align:center">${face}<div class="small mute" style="font-size:10px;line-height:1.1;margin-top:2px;max-width:70px">${nome}<br>${p[2]}</div></div>`);
    }
  }catch(e){}
  return h;
};
// ---- conquistas
const CNQ=[['ano1','Primeiro ano de mandato','Sobreviveu a um ano inteiro no poder.',()=>S.year>S.y0],['pop70','Povo nas ruas (a favor)','Popularidade acima de 70%.',()=>S.pop>=70],['cx100','Cofre cheio','Caixa acima de 100 bi.',()=>S.treasury>=100],['inf3','Âncora firme','Inflação abaixo de 3,5% com a economia crescendo.',()=>S.infl<3.5&&S.pib>1000],['emp','Pleno emprego (quase)','Desemprego abaixo de 6%.',()=>S.unemp<6],['ano4','Mandato completo','Quatro anos de governo.',()=>S.year-S.y0>=4]];
function cnqCheck(){
  if(!S)return;if(S.y0==null)S.y0=S.year;S.conq=S.conq||{};
  CNQ.forEach(([k,n,d,f])=>{try{if(!S.conq[k]&&f()){S.conq[k]=absDay();S.cqNew=(S.cqNew||[]);S.cqNew.push([n,d])}}catch(e){}});
}
const _rd69=render;
render=function(){
  _rd69.apply(this,arguments);
  try{
    if(S&&S.cqNew&&S.cqNew.length&&!S.modals.length){
      const [n,d]=S.cqNew.shift();let st=document.getElementById('ms-stack');
      const el=document.createElement('div');el.className='ms-fx ms-cq';el.innerHTML=`<h4>★ Conquista desbloqueada</h4><b>${n}</b><div class="small">${d}</div>`;
      if(st)st.insertBefore(el,st.firstChild);else document.body.appendChild(el);setTimeout(()=>el.remove(),7000);
    }
  }catch(e){}
};
{const st=document.createElement('style');st.textContent=`.ms-cq{display:block!important;border-color:#ffd36a!important;background:#2a1f08f5!important;box-shadow:0 0 22px #ffcf5a55}.ms-cq b{color:#ffe49a;font-size:15px}.post .av{flex:none}`;document.head.appendChild(st)}
render();
// ===== V57: tutorial jogado (coach sobre a tela), tempo pausado até começar, metas sempre visíveis =====
const rectOf=sel=>{const es=[...document.querySelectorAll(sel)].filter(e=>e.getBoundingClientRect().width>2);if(!es.length)return null;let l=1e9,t=1e9,r=0,b=0;es.forEach(e=>{const q=e.getBoundingClientRect();l=Math.min(l,q.left);t=Math.min(t,q.top);r=Math.max(r,q.right);b=Math.max(b,q.bottom)});return{l,t,w:r-l,h:b-t}};
const COACH=[
 {sel:'.ms-chip',t:'Os números do país',d:'Economia, caixa, popularidade, inflação e desemprego. A setinha embaixo mostra para onde cada um caminha até dezembro, se você não mudar nada.'},
 {sel:'.ms-sp',t:'O tempo corre sozinho',d:'Use ▶ 1x, ▶▶ 7x ou ▶▶▶ 30x para acelerar, ⏭ Evento para avançar até a próxima decisão e ❚❚ para pausar e pensar. Eventos param o tempo sozinhos.'},
 {box:()=>({l:16,t:Math.round(innerHeight*.33),w:innerWidth-32,h:Math.round(innerHeight*.33)}),t:'Este é o seu país',d:'Toque num estado para ver o que acontece lá dentro: pessoas, hospitais, obras e problemas. As abas acima do mapa trocam o que as cores mostram.'},
 {sel:'.ms-bar',t:'É aqui que você decide',d:'Orçamento, leis, gabinete, Congresso e o mundo. Eventos também vão pedir escolhas. Cada decisão mostra na hora o efeito esperado.'},
 {goals:1,t:'Sua missão neste mandato',d:''}
];
tutPush=function(){S.coach=0;S.speed=0;S.userPause=true;render()};
A.coach_next=()=>{S.coach++;if(S.coach>=COACH.length){S.coach=null;S.tut=999;S.userPause=false;S.speed=S.lastSp||1;try{localStorage.setItem('mandato_tut','1')}catch(e){}}render()};
A.coach_skip=()=>{S.coach=COACH.length-1;render()};
const _rd70=render;
render=function(){
  _rd70.apply(this,arguments);
  try{
    let o=document.getElementById('ms-coach');
    if(!S||S.coach==null||!S.mesaOpen||S.over){if(o)o.remove();document.body.classList.remove('coaching');return}
    document.body.classList.add('coaching');S.speed=0;
    const st=COACH[S.coach];let R=st.box?st.box():st.sel?rectOf(st.sel):null;
    let body=st.d;
    if(st.goals){const ids=(S.goals&&S.goals.ids)||[];body=ids.length?'Cumprir metas dá prestígio; falhar custa popularidade. Suas três metas até '+S.goals.end+':<ul style="margin:8px 0 0;padding-left:18px">'+ids.map(i=>'<li>'+gOf(i).t+'</li>').join('')+'</ul>':'Governe bem: popularidade alta, contas em dia e o país melhorando.'}
    if(!o){o=document.createElement('div');o.id='ms-coach';document.body.appendChild(o)}
    const last=S.coach===COACH.length-1,W=Math.min(340,innerWidth-24);
    let pos='';if(R){const mid=R.t+R.h/2;pos=mid<innerHeight/2?`top:${Math.min(R.t+R.h+16,innerHeight-240)}px`:`bottom:${Math.max(innerHeight-R.t+16,12)}px`}else pos='top:30%';
    o.innerHTML=(R?`<div class="co-ring" style="left:${R.l-6}px;top:${R.t-6}px;width:${R.w+12}px;height:${R.h+12}px"></div>`:'<div class="co-dim"></div>')+
     `<div class="co-card" style="width:${W}px;left:${Math.round((innerWidth-W)/2)}px;${pos}"><div class="co-n">${last?'META':'PASSO '+(S.coach+1)+' DE '+(COACH.length-1)}</div><h3>${st.t}</h3><p>${body}</p><div class="co-b">${last?'':'<button data-act="coach_skip" class="co-s">Pular</button>'}<button data-act="coach_next" class="co-p">${last?'Começar a governar':'Entendi'}</button></div></div>`;
  }catch(e){}
};
// metas sempre visíveis (uma por vez, alternando)
function goalStrip(){
  try{
    let g=document.getElementById('ms-goal');
    if(!S||!S.mesaOpen||S.over||!S.goals||S.coach!=null){if(g)g.remove();return}
    if(!g){g=document.createElement('div');g.id='ms-goal';g.setAttribute('role','status');document.body.appendChild(g)}
    const ids=S.goals.ids,i=Math.floor(Date.now()/4500)%ids.length,gl=gOf(ids[i]);if(!gl)return;
    let ok=false,v='';try{ok=gl.chk();v=gl.val()}catch(e){}
    const dots=ids.map((x,k)=>{let c=false;try{c=gOf(x).chk()}catch(e){}return `<i class="${c?'ok':''}${k===i?' cur':''}"></i>`}).join('');
    const h=`<span class="g-l">META ${S.goals.end-S.year>0?'· '+(S.goals.end-S.year)+' a':''}</span><b>${ok?'✓ ':''}${gl.t}</b><span class="g-v">agora ${v}</span><span class="g-d">${dots}</span>`;
    if(g._h!==h){g.innerHTML=h;g._h=h}
  }catch(e){}
}
const _ui70=updUI;updUI=function(){_ui70.apply(this,arguments);goalStrip()};
const _rd71=render;render=function(){_rd71.apply(this,arguments);goalStrip()};
// projeção do caixa: rótulo "dez"
{const st=document.createElement('style');st.textContent=`
body.coaching .modal{display:none!important}
#ms-coach{position:fixed;inset:0;z-index:130}
.co-dim{position:absolute;inset:0;background:#000a}
.co-ring{position:absolute;border:2px solid #ffd36a;border-radius:12px;box-shadow:0 0 0 9999px #000b,0 0 22px #ffcf5a;animation:cop 1.4s infinite}
@keyframes cop{50%{box-shadow:0 0 0 9999px #000b,0 0 34px #ffe28a}}
.co-card{position:absolute;background:#1b140b;border:1px solid #c9a24a;border-radius:10px;padding:14px 16px;color:#ecdcae;box-shadow:0 10px 40px #000}
.co-card h3{margin:2px 0 6px;font-size:20px;color:#ffd36a;font-family:'IM Fell English',Georgia,serif}
.co-card p{margin:0 0 12px;font-size:14px;line-height:1.45;color:#e8d9b0}
.co-n{font-size:10px;letter-spacing:.14em;color:#b9a97d}
.co-b{display:flex;gap:10px;justify-content:flex-end}
.co-b button{min-height:40px;padding:6px 16px;border-radius:8px;font-weight:700}
.co-p{background:#ffd36a;color:#2a1f08;border:0}.co-s{background:transparent;color:#b9a97d;border:1px solid #5a4a2a}
#ms-goal{position:fixed;z-index:56;top:152px;left:8px;right:64px;display:flex;align-items:center;gap:8px;padding:5px 10px;background:#1b140bee;border:1px solid #c9a24a88;border-radius:8px;color:#ecdcae;font-size:12px;overflow:hidden;white-space:nowrap}
#ms-goal b{overflow:hidden;text-overflow:ellipsis;color:#ffe49a;font-weight:600;flex:1;min-width:0}
#ms-goal .g-l{font-size:9px;letter-spacing:.12em;color:#b9a97d}#ms-goal .g-v{font-size:11px;color:#b9a97d}
#ms-goal .g-d i{display:inline-block;width:7px;height:7px;border-radius:50%;background:#5a4a2a;margin-left:3px}#ms-goal .g-d i.ok{background:#7fd6a6}#ms-goal .g-d i.cur{outline:1px solid #ffd36a}
#ms-stack{top:190px!important}
@media(min-width:900px){#ms-goal{width:400px;right:auto}#ms-stack{top:190px!important}}
@media(max-width:600px){.ms-chip{font-size:9.5px!important}.ms-chip b{font-size:16px!important}.ms-chip u{font-size:10px!important}}
`;document.head.appendChild(st)}
render();
{const st=document.createElement('style');st.textContent=`.ms-chip u{text-transform:none!important;letter-spacing:0!important;font-size:9.5px!important;overflow:hidden;text-overflow:clip}`;document.head.appendChild(st)}
// ===== V58: ações rápidas no Gabinete e no Congresso =====
A.qbud=a=>{const [k,d]=String(a).split('|');pushUndo();setBudget(k,S.budget[k]+(+d))};
const QK=['saude','educ','seg','infra','assist','amb'],QI={saude:'🏥',educ:'🎓',seg:'🛡️',infra:'🚧',assist:'🤝',amb:'🌳'};
function qaBudget(){
  try{
    const bi=.1*S.pib/100;
    return `<div class="qa"><h2>Ações rápidas</h2><p class="small mute" style="margin:0 0 8px">Mexa na verba de cada área. O efeito esperado aparece no alto da tela logo após o toque. Mais detalhes abaixo.</p><div class="qa-g">`+QK.map(k=>{
      const c=CATS.find(x=>x.k===k);if(!c)return '';const m=minOf(k),v=S.budget[k],r=ratioOf(k),ix=c.idx?S.idx[c.idx]:null;
      const st=r<.9?['Faltando verba','r']:r<1.05?['Em dia','g']:['Folgado','y'];
      const nm=c.nome.replace(/ \(.*\)/,'');
      return `<div class="qa-t"><div class="qa-h"><span class="qa-f">${m?qrs('m'+m.nome,{g:m.g,age:48,out:m.g==='f'?'blazer':'terno',nome:m.nome},34):''}</span><div style="min-width:0"><b>${QI[k]||''} ${nm}</b><div class="small mute" style="font-size:11px">${m?m.nome:''}</div></div></div>
       <div class="qa-v"><b class="mono">${f2(v)}%</b> <span class="small mute">do PIB · ${f0(v*S.pib/100)} bi</span></div>
       ${ix!==null?`<div class="qa-bar" title="Qualidade do serviço"><i style="width:${clamp(ix,0,100)}%;background:${ix<45?'#d9534f':ix<65?'#e3ab3c':'#58b88a'}"></i></div><div class="small mute" style="font-size:10px">Qualidade do serviço ${f0(ix)}</div>`:''}
       <span class="chip ${st[1]}" style="margin:4px 0">${st[0]}</span>
       <div class="qa-b"><button data-act="qbud" data-arg="${k}|-0.1">− ${f1(bi)} bi</button><button class="pri" data-act="qbud" data-arg="${k}|0.1">+ ${f1(bi)} bi</button></div></div>`}).join('')+`</div><div class="row" style="margin-top:8px"><button data-act="undo">↩ Desfazer</button><button data-act="budBase">Padrão do Brasil real</button></div></div>`;
  }catch(e){return ''}
}
const _vg72=viewGab;viewGab=function(){return qaBudget()+_vg72.apply(this,arguments)};
function qaCong(){
  try{
    const rg=R(),bills=(S.bills||[]).filter(b=>b.status==='pend'||b.status==='aprovado');
    if(!bills.length)return '';
    return `<div class="qa"><h2>Projetos em pauta</h2><p class="small mute" style="margin:0 0 8px">Você precisa de ${rg.need} votos de 100. A barra mostra a previsão: sim, indecisos, não.</p>`+bills.map(b=>{
      const l=lawOf(b.id),fc=forecast(b),ok=b.status==='aprovado';
      return `<div class="qa-t" style="margin-bottom:8px"><b>${l.nome}</b><div class="small mute" style="margin:2px 0 6px">${l.desc}</div>
       ${ok?`<span class="chip g">Aprovado com ${b.yes} votos</span>`:`<div class="qa-vote"><i class="y" style="width:${fc.y}%">${fc.y}</i><i class="u" style="width:${fc.u}%"></i><i class="n" style="width:${100-fc.y-fc.u}%">${100-fc.y-fc.u}</i></div><div class="small mono mute" style="font-size:10px">sim · indecisos · não</div>`}
       <div class="qa-b" style="margin-top:6px">${ok?`<button class="ok" data-act="sign" data-arg="${b.id}">Sancionar</button><button class="bad" data-act="veto" data-arg="${b.id}">Vetar</button>`:`<button class="pri" data-act="vote" data-arg="${b.id}" style="flex:1">Pôr em votação${fc.y>=rg.need?'':' (apertado)'}</button>`}</div></div>`}).join('')+`</div>`;
  }catch(e){return ''}
}
const _vc72=viewCong;viewCong=function(){return qaCong()+_vc72.apply(this,arguments)};
{const st=document.createElement('style');st.textContent=`
.qa{margin:0 0 14px}.qa h2{margin:0 0 4px}
.qa-g{display:grid;grid-template-columns:1fr 1fr;gap:8px}@media(min-width:900px){.qa-g{grid-template-columns:1fr 1fr 1fr}}
.qa-t{background:#2a1f0e;border:1px solid #6a5226;border-radius:10px;padding:9px 10px;color:#ecdcae}
.qa-t b{color:#ffe49a}.qa-t .mute{color:#b9a97d!important}
.qa-h{display:flex;gap:8px;align-items:center;margin-bottom:4px}.qa-f{flex:none;width:34px;height:34px;border-radius:50%;overflow:hidden;background:#1b140b}
.qa-v{margin:2px 0 4px}.qa-bar{height:6px;background:#1b140b;border-radius:3px;overflow:hidden;margin-top:4px}.qa-bar i{display:block;height:100%}
.qa-b{display:flex;gap:6px}.qa-b button{flex:1;min-height:38px;font-size:13px;padding:4px 6px;border-radius:8px;background:#3a2c14;color:#ecdcae;border:1px solid #6a5226}.qa-b button.pri{background:#ffd36a;color:#2a1f08;border:0;font-weight:700}
.qa-b button.ok{background:#3b8f64;color:#fff;border:0}.qa-b button.bad{background:#a63d2f;color:#fff;border:0}
.qa-vote{display:flex;height:18px;border-radius:4px;overflow:hidden;background:#1b140b;font-size:11px;font-weight:700}.qa-vote i{display:block;text-align:center;color:#111;font-style:normal;line-height:18px;overflow:hidden}.qa-vote .y{background:#58b88a}.qa-vote .u{background:#8a8f98}.qa-vote .n{background:#d9534f}
`;document.head.appendChild(st)}
render();
// ===== V59: profundidade dos personagens — ambição, ponto fraco, limites, confiança e memória =====
const AMB={
 min:['Quer disputar o Senado em 2030 e usa a pasta de vitrine','Quer deixar uma lei com o próprio nome antes de sair','Sonha com a presidência e conta votos até no elevador','Quer proteger a pasta de cortes a qualquer custo','Quer só estabilidade, aposentadoria e um bom restaurante em Brasília','Quer provar que o partido sabe administrar de verdade'],
 parIn:['Ampliar a bancada na próxima eleição','Presidir a Câmara e cobrar o preço da lealdade','Garantir cargos para os aliados e manter a máquina azeitada','Ser indispensável, mas sem parecer dependente'],
 parOut:['Derrubar o governo e ocupar o lugar','Crescer em cima dos seus erros até 2030','Fazer oposição barulhenta e negociar caro em silêncio','Atrair os deputados insatisfeitos da sua base'],
 vice:['Ser o herdeiro natural do governo','Assumir a cadeira antes do fim do mandato, sem parecer que quis','Fazer o próprio nome e deixar o crédito de fora']};
const FRAQ=['Dívida de campanha que quase ninguém conhece','Parente investigado numa operação ainda sigilosa','Pavor de perder a base eleitoral no estado de origem','Vaidade: não suporta ser ignorado(a) em reunião','Doença na família que exige dinheiro e tempo','Amizade antiga com um empresário de reputação duvidosa','Insegurança: precisa de aplauso público para funcionar','Um áudio antigo guardado num celular alheio'];
const VALL=v=>v<=-35?['Nunca aceita cortar saúde e educação','Desconfia de banqueiros e de gente de gravata demais']:v<=15?['Não embarca em aventura fiscal','Respeita o regimento acima da própria opinião']:['Nunca aceita aumento de imposto','Defende ordem e hierarquia acima do carisma'];
function trustOf(id){
  const [t,k]=id.split(':');
  if(id==='vice')return S.vice?S.vice.lea:50;
  if(t==='min'){const m=S.mins.find(x=>x.k===k);return m?m.satisf:50}
  if(t==='par'){const p=partyById(k);return p?p.rel:50}
  return 50;
}
const trustLab=v=>v>=75?['Leal','g']:v>=55?['Confiável','g']:v>=40?['Reticente','y']:v>=25?['Ressentido','r']:['Prestes a romper','r'];
function persona(id){
  const [t,k]=id.split(':');let nome='',ideo=0,amb;
  if(id==='vice'){const e=S.vice&&ELENCO[S.vice.k];nome=e?e.nome:'Vice';amb=AMB.vice}
  else{const p=polPessoa(id);if(!p)return null;nome=p.nome;ideo=p.ideo;amb=t==='par'?(S.coalition&&S.coalition.includes(k)?AMB.parIn:AMB.parOut):AMB.min}
  const r=qsr('persona'+id+nome);
  return{nome,amb:qpk(r,amb),fraq:qpk(r,FRAQ),val:VALL(ideo).slice(0,2),trust:trustOf(id)};
}
function addMem(id,txt,w,key){
  S.mem=S.mem||{};const L=S.mem[id]=S.mem[id]||[];
  const apply=d=>{const [t,k]=id.split(':');if(id==='vice'&&S.vice)S.vice.lea=clamp(S.vice.lea+d,0,100);else if(t==='min'){const m=S.mins.find(x=>x.k===k);if(m)m.satisf=clamp(m.satisf+d,0,100)}else if(t==='par'&&key!=='noeff'){const p=partyById(k);if(p)p.rel=clamp(p.rel+d,0,100)}};
  if(key&&key!=='noeff'){const e=L.find(x=>x.key===key&&x.y===S.year);if(e){const nw=w;apply((nw-e.w)*.6);e.w=nw;e.t=txt;return}}
  if(L.some(x=>x.t===txt&&x.y===S.year))return;
  L.unshift({y:S.year,t:txt,w,key:key&&key!=='noeff'?key:null});if(L.length>12)L.pop();apply(w*.6);
}
function personaHtml(id){
  try{
    const P=persona(id);if(!P)return '';const [lb,c]=trustLab(P.trust),L=(S.mem&&S.mem[id])||[];
    return `<div class="pe"><div class="pe-r"><span>Confiança em você</span><b class="chip ${c}">${lb}</b></div><div class="qa-bar"><i style="width:${clamp(P.trust,0,100)}%;background:${P.trust<40?'#d9534f':P.trust<60?'#e3ab3c':'#58b88a'}"></i></div>
    <p><b>Quer:</b> ${P.amb}.</p><p><b>Seu Pombo suspeita:</b> ${P.fraq}.</p><p><b>Linha vermelha:</b> ${P.val.join('; ')}.</p>
    <p><b>O que ${P.nome.split(' ')[0]} lembra de você:</b></p>${L.length?`<ul>${L.slice(0,5).map(m=>`<li class="${m.w>=0?'up':'dn'}">${m.y}: ${m.t}</li>`).join('')}</ul>`:'<p class="mute" style="margin-top:0">Ainda nada entre vocês. Cada decisão sua vai ficando registrada aqui.</p>'}</div>`;
  }catch(e){return ''}
}
// onde mostrar
const _pc73=polCodex;
polCodex=function(){
  let h=_pc73.apply(this,arguments);const id=S.pol&&S.pol.sel;
  if(id&&/^(min|par):/.test(id)){const b=personaHtml(id);if(b)h=h.replace(/<\/div>$/,b+'</div>')}
  return h;
};
const _ec73=eloCard;
eloCard=function(k){let h=_ec73.apply(this,arguments);if(S.vice&&S.vice.k===k){const b=personaHtml('vice');if(b)h=h.replace(/<\/div>$/,b+'</div>')}return h};
// o que gera memória
const _sg73=sign;sign=function(id){const b=S.bills.find(x=>x.id===id),ok=b&&b.status==='aprovado';_sg73.apply(this,arguments);
  if(ok){const l=lawOf(id);S.parties.slice(1).forEach(p=>{const d=Math.abs(p.ideo-l.ideo);if(d<30)addMem('par:'+p.id,`Você sancionou “${l.nome}”, que o partido defendia`,5);else if(d>70)addMem('par:'+p.id,`Você sancionou “${l.nome}”, que o partido combatia`,-4)});
    const mk=(l.nome.match(/saúde|SUS|vacina/i)?'saude':l.nome.match(/escola|educa|professor/i)?'educ':null);if(mk&&S.mins.find(x=>x.k===mk))addMem('min:'+mk,`Você sancionou “${l.nome}”, da pasta dele(a)`,4);
    if(S.vice&&Math.abs((S.vice.ideo||0)-l.ideo)<40)addMem('vice',`Você sancionou “${l.nome}” e ouviu o conselho dele(a)`,2)}};
const _vt73=veto;veto=function(id){const b=S.bills.find(x=>x.id===id),ok=b&&b.status==='aprovado';_vt73.apply(this,arguments);
  if(ok){const l=lawOf(id);S.parties.slice(1).forEach(p=>{if(Math.abs(p.ideo-l.ideo)<35)addMem('par:'+p.id,`Você vetou “${l.nome}”, que o partido defendia`,-5,'noeff')})}};
const _sb73=setBudget;setBudget=function(k,v){
  const old=S.budget[k];_sb73.apply(this,arguments);
  try{const nw=S.budget[k];if(!INDAY&&!S.modals.length&&S.mins.find(x=>x.k===k)){
    const o=(S.mem&&S.mem['min:'+k]&&S.mem['min:'+k].find(x=>x.key==='bud'&&x.y===S.year))?S.mem['min:'+k].find(x=>x.key==='bud').o:old;
    const dlt=nw-o;if(Math.abs(dlt)>=.09)addMem('min:'+k,`Você ${dlt>0?'aumentou':'cortou'} a verba da pasta em ${f2(Math.abs(dlt))}% do PIB`,clamp(Math.round(dlt*50),-12,12),'bud');
    const e=S.mem&&S.mem['min:'+k]&&S.mem['min:'+k].find(x=>x.key==='bud'&&x.y===S.year);if(e&&e.o==null)e.o=o}}catch(e){}
};
const _em73=A.emendas;A.emendas=function(){const t=S.treasury;_em73.apply(this,arguments);if(S.treasury<t)S.parties.slice(1).forEach(p=>{if(inCoal(p))addMem('par:'+p.id,'Você liberou emendas parlamentares para a base',4)})};
// confiança visível no Gabinete
const _qb73=qaBudget;
qaBudget=function(){let h=_qb73.apply(this,arguments);return h.replace(/<div class="small mute" style="font-size:11px">([^<]*)<\/div>/g,(m,n)=>{const mm=S.mins.find(x=>x.nome===n);if(!mm)return m;const [lb,c]=trustLab(mm.satisf);return `<div class="small mute" style="font-size:11px">${n} · <span class="chip ${c}" style="padding:0 6px">${lb}</span></div>`})};
{const st=document.createElement('style');st.textContent=`.pe{margin-top:12px;padding-top:10px;border-top:1px dashed #6a5226}.pe p{margin:6px 0;font-size:13px;line-height:1.4}.pe ul{margin:4px 0 0;padding-left:18px;font-size:12.5px}.pe li{margin:3px 0}.pe-r{display:flex;justify-content:space-between;align-items:center;font-size:12px;margin-bottom:4px}.pe .qa-bar{margin-bottom:8px}`;document.head.appendChild(st)}
render();
// ===== V60: retratos mais realistas (luz, sombra, pele, olhos, cabelo) =====
const _hx=h=>{const m=/^#([0-9a-f]{6})$/i.exec(h||'');return m?[parseInt(m[1].slice(0,2),16),parseInt(m[1].slice(2,4),16),parseInt(m[1].slice(4,6),16)]:null};
const _mx=(h,t,to)=>{const a=_hx(h);if(!a)return h;const b=to==='w'?[255,255,255]:[0,0,0];return '#'+a.map((v,i)=>Math.round(v+(b[i]-v)*t).toString(16).padStart(2,'0')).join('')};
const _rosto74=rosto;
rosto=function(c,s){
  let h=_rosto74.apply(this,arguments);
  try{
    const m=/id="(rc\d+)"/.exec(h);if(!m)return h;const id=m[1],sk=(c&&c.skin)||'#d9a98a',hc=(c&&c.hair)||'#2a2220',ey=(c&&c.eye)||'#3a2a20',cl=c&&c.cloth,big=(s||80)>=56;
    const defs=`<radialGradient id="${id}s" cx=".42" cy=".36" r=".8"><stop offset="0" stop-color="${_mx(sk,.12,'w')}"/><stop offset=".6" stop-color="${sk}"/><stop offset="1" stop-color="${_mx(sk,.2)}"/></radialGradient>
<linearGradient id="${id}h" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${_mx(hc,.28,'w')}"/><stop offset=".5" stop-color="${hc}"/><stop offset="1" stop-color="${_mx(hc,.35)}"/></linearGradient>
<radialGradient id="${id}i" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="${_mx(ey,.45,'w')}"/><stop offset=".55" stop-color="${ey}"/><stop offset="1" stop-color="${_mx(ey,.6)}"/></radialGradient>
<radialGradient id="${id}v" cx=".5" cy=".42" r=".75"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></radialGradient>
<filter id="${id}b" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.4"/></filter><filter id="${id}c" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="1.1"/></filter>
<filter id="${id}n"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 .5  0 0 0 0 .5  0 0 0 0 .5  0 0 0 .9 0"/></filter>
<clipPath id="${id}f"><ellipse cx="60" cy="54" rx="24" ry="29"/></clipPath>`;
    h=h.replace('</clipPath></defs>','</clipPath>'+defs+'</defs>');
    // cabelo e roupa com gradiente
    if(_hx(hc))h=h.split('fill="'+hc+'"').join('fill="url(#'+id+'h)"');
    if(cl&&_hx(cl))h=h.split('fill="'+cl+'"').join('fill="'+_mx(cl,.12,'w')+'"');
    // pele
    const face='<ellipse cx="60" cy="54" rx="24" ry="29" fill="'+sk+'"/>';
    const shade=`<g clip-path="url(#${id}f)"><ellipse cx="60" cy="54" rx="24" ry="29" fill="url(#${id}s)"/>
<ellipse cx="82" cy="60" rx="9" ry="27" fill="#000" opacity=".14" filter="url(#${id}b)"/><ellipse cx="44" cy="42" rx="10" ry="12" fill="#fff" opacity=".09" filter="url(#${id}b)"/>
<ellipse cx="56" cy="34" rx="13" ry="6" fill="#fff" opacity=".12" filter="url(#${id}b)"/>
<ellipse cx="45" cy="66" rx="6" ry="4" fill="#d9605a" opacity=".10" filter="url(#${id}b)"/><ellipse cx="75" cy="66" rx="6" ry="4" fill="#d9605a" opacity=".10" filter="url(#${id}b)"/>
<ellipse cx="49" cy="51.5" rx="8" ry="4.5" fill="#000" opacity=".10" filter="url(#${id}b)"/><ellipse cx="71" cy="51.5" rx="8" ry="4.5" fill="#000" opacity=".12" filter="url(#${id}b)"/>
<ellipse cx="64.5" cy="62" rx="2.6" ry="8" fill="#000" opacity=".12" filter="url(#${id}c)"/><ellipse cx="59" cy="58" rx="1.6" ry="7" fill="#fff" opacity=".15" filter="url(#${id}c)"/>
<ellipse cx="61" cy="69.8" rx="5" ry="1.5" fill="#000" opacity=".2" filter="url(#${id}c)"/><ellipse cx="57.6" cy="68" rx="1.3" ry=".8" fill="#000" opacity=".35"/><ellipse cx="63.4" cy="68" rx="1.3" ry=".8" fill="#000" opacity=".35"/>
<ellipse cx="60" cy="79.5" rx="6" ry="1.8" fill="#000" opacity=".13" filter="url(#${id}c)"/><ellipse cx="58" cy="81" rx="6" ry="2.5" fill="#fff" opacity=".07" filter="url(#${id}b)"/>
<ellipse cx="40" cy="70" rx="4" ry="12" fill="#000" opacity=".10" filter="url(#${id}b)"/>
${big?`<rect x="30" y="20" width="60" height="70" filter="url(#${id}n)" opacity=".12"/>`:''}</g>`;
    h=h.replace(face,face.replace('fill="'+sk+'"','fill="'+sk+'"')+shade);
    // olhos
    const e0=h.indexOf('<ellipse cx="49" cy="54" rx="4.6"'),e1=h.indexOf('stroke-width="1.2" fill="none"/>',e0);
    if(e0>0&&e1>e0){
      const eye=(x,ix)=>`<ellipse cx="${x}" cy="54" rx="4.8" ry="3.1" fill="#f1ede6"/><ellipse cx="${x}" cy="52.6" rx="4.8" ry="1.4" fill="#000" opacity=".10"/><circle cx="${ix}" cy="54" r="2.55" fill="url(#${id}i)"/><circle cx="${ix}" cy="54" r="1.1" fill="#080808"/><circle cx="${ix-.8}" cy="53.1" r=".75" fill="#fff"/><circle cx="${ix+.9}" cy="54.9" r=".35" fill="#fff" opacity=".7"/>`;
      const lids=`<path d="M43.6 54 Q49 49.6 54.4 54" stroke="rgba(10,6,4,.7)" stroke-width="1.5" fill="none" stroke-linecap="round"/><path d="M65.6 54 Q71 49.6 76.4 54" stroke="rgba(10,6,4,.7)" stroke-width="1.5" fill="none" stroke-linecap="round"/><path d="M44.5 55.6 Q49 57.6 53.5 55.6 M66.5 55.6 Q71 57.6 75.5 55.6" stroke="rgba(0,0,0,.22)" stroke-width=".9" fill="none"/><path d="M43.4 53.6 L41.6 52.6 M76.6 53.6 L78.4 52.6" stroke="rgba(10,6,4,.6)" stroke-width="1" stroke-linecap="round"/>`;
      h=h.slice(0,e0)+eye(49,49.6)+eye(71,70.4)+lids+h.slice(e1+'stroke-width="1.2" fill="none"/>'.length);
    }
    // vinheta/luz de estúdio sobre o fundo
    h=h.replace(/(<g clip-path="url\(#rc\d+\)"><rect width="120" height="120" fill="[^"]*"\/>)/,`$1<rect width="120" height="120" fill="url(#${id}v)"/>`);
  }catch(e){}
  return h;
};
render();
// ===== V61: previsão até dezembro junto de cada escolha do evento =====
const PFM=[['pop','Popularidade',1,.4,v=>f1(v)+'%'],['treasury','Caixa',1,1.5,v=>f0(v)+' bi'],['infl','Inflação',-1,.15,v=>f1(v)+'%'],['unemp','Desemprego',-1,.15,v=>f1(v)+'%'],['pib','Economia',1,3,v=>f0(v)]];
const PFX={arcViol:['Descumpre o arcabouço fiscal: credibilidade e juros pagam a conta',-1],arcSlow:['Limite de gastos reduzido no ano seguinte',-1],teto:['Cria um teto de gastos',0]};
function pvForecast(m){
  if(m._pf)return m._pf;const real=S,rnd=Math.random;let seed=777;const res=[];
  const P0=projection(),base=JSON.stringify(S,(k,v)=>(k==='feed'||k==='live'||k==='undo')?undefined:v);
  m.ev.op.forEach(o=>{let out=null;
    try{S=JSON.parse(base);S.feed=null;S.live=[];S.undo=[];Math.random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
      const pre={};Object.keys(PFX).forEach(k=>pre[k]=S[k]);
      o.f&&o.f();const P1=projection();
      const rows=PFM.map(([k,n,g,th,fm])=>{const a=P0[k],b=P1[k];return Math.abs(b-a)>=th?{n,hoje:fm(real[k]),a:fm(a),b:fm(b),good:(b-a)*g>0}:null}).filter(Boolean);
      const fx=Object.keys(PFX).filter(k=>S[k]!==pre[k]&&S[k]).map(k=>({t:PFX[k][0],good:PFX[k][1]>0}));
      out={rows,fx,txt:o.t}}
    catch(e){out=null}
    finally{S=real;Math.random=rnd;PJ.k=null}
    res.push(out)});
  S=real;return m._pf=res;
}
function pfHtml(p){
  if(!p)return '';
  const NOTE=[[/Estourar o limite/,'Credibilidade cai e os juros sobem no fim do ano',0],[/Propor PEC/,'Abre disputa no Congresso: exige 3/5 dos votos',1]];const nt=NOTE.find(n=>n[0].test(p.txt||''));if(nt&&!p.fx.some(f=>f.t===nt[1]))p.fx.push({t:nt[1],good:!!nt[2],neu:true});
  const items=p.rows.map(r=>`<i class="${r.good?'g':'r'}">${r.good?'▲':'▼'} ${r.n}: hoje ${r.hoje} · dez. ${r.a} → ${r.b}</i>`).concat(p.fx.map(f=>`<i class="${f.neu&&f.good?'n':f.good?'g':'r'}">${f.t}</i>`));
  return `<div class="pf"><span>Previsão até dezembro (sem a escolha → com a escolha)</span>${items.length?items.join(''):'<i class="n">sem efeito direto nos números; pode ter consequências depois</i>'}</div>`;
}
const _vm75=viewModal;
viewModal=function(){
  const h=_vm75.apply(this,arguments),m=S&&S.modals&&S.modals[0];
  if(!m||m.kind!=='evento'||!m.ev||!m.ev.op||!m.ev.op.length||h.indexOf('data-act="evento"')<0)return h;
  let pf;try{pf=pvForecast(m)}catch(e){return h}
  return h.replace(/(<button[^>]*data-act="evento"[^>]*data-arg="(\d+)"[^>]*>)([\s\S]*?)(<\/button>)/g,(a,o,i,body,c)=>o+(pf[+i]&&!pf[+i].rows.length&&!pf[+i].fx.length?body.replace(/<div class="pv"><i class="n">Sem efeito imediato<\/i><\/div>/,''):body)+pfHtml(pf[+i])+c);
};
{const st=document.createElement('style');st.textContent=`.pf{display:flex;flex-wrap:wrap;gap:4px 6px;align-items:center;margin-top:8px;padding-top:7px;border-top:1px dashed #6a5226;font-size:12px}.pf span{width:100%;font-size:10px;letter-spacing:.1em;text-transform:uppercase;color:#b9a97d}.pf i{font-style:normal;padding:2px 8px;border-radius:10px;background:#00000040}.pf i.g{color:#7fd6a6;border:1px solid #3b8f6488}.pf i.r{color:#ff8a7a;border:1px solid #a63d2f88}.pf i.n{color:#b9a97d;border:1px solid #5a4a2a}`;document.head.appendChild(st)}
render();

/* autosave continuo: nao perder o ano ao fechar a aba */
(function(){var last='';function auto(){try{if(typeof S!=='undefined'&&S&&!S.over&&S.year&&typeof saveGame==='function'){var k=S.year+'-'+S.day+'-'+(S.pop||0);if(k!==last){last=k;saveGame(true)}}}catch(e){}}
setInterval(auto,15000);window.addEventListener('beforeunload',auto);document.addEventListener('visibilitychange',function(){if(document.hidden)auto()});})();

/* ===== Ritmo + balanceamento fiscal (2026-12-22) =====
   Ritmo: restaura na Mesa o controle de velocidade que o motor ja tinha
   (1 dia / 7 dias / 30 dias a cada 250ms) e que a V52 tinha escondido,
   deixando so Pausar/Continuar. Padrao continua 1x. Eventos e modais
   pausam o avanco, como antes. Botao extra: avancar ate o proximo evento.
   Balanceamento: opcoes de eventos aleatorios (nacionais, estaduais,
   geopoliticos e problemas de fim de ano) custam 65% do valor original
   em bi (ex.: 20 -> 13, 14 -> 9,1, 10 -> 6,5), com o rotulo atualizado.
   Economia calibrada (% do PIB, tributos, divida) nao foi alterada. */
(function(){
  var BAL=0.65;
  function balEv(ev){
    if(!ev||ev._balDone||!ev.op)return ev;
    ev._balDone=1;
    ev.op.forEach(function(o){
      if(o.t)o.t=o.t.replace(/(\d+(?:[.,]\d+)?)(\s*bi\b)/g,function(a,n,u){
        var v=parseFloat(n.replace(',','.'))*BAL;
        return (Math.round(v*10)/10).toString().replace('.',',')+u;
      });
      if(typeof o.f!=='function')o.f=function(){};
      if(!o._balF){
        var f=o.f;o._balF=1;
        o.f=function(){
          var antes=(typeof S!=='undefined'&&S)?S.treasury:null;
          var r=f.apply(this,arguments);
          try{
            if(antes!=null&&S&&typeof S.treasury==='number'&&S.treasury<antes){
              S.treasury+=(antes-S.treasury)*(1-BAL);
            }
          }catch(e){}
          return r;
        };
      }
    });
    return ev;
  }
  try{var _pe=pickEvent;pickEvent=function(){return balEv(_pe.apply(this,arguments))};}catch(e){}
  try{var _gp=genProblems;genProblems=function(){return _gp.apply(this,arguments).map(balEv)};}catch(e){}
  try{STE.forEach(function(e){var mk=e.mk;e.mk=function(u){return balEv(mk(u))}});}catch(e){}
  try{var _pg=pickGeo;pickGeo=function(){var e=_pg.apply(this,arguments);
    if(e&&e.mk&&!e._balMk){var mk=e.mk;e._balMk=1;e.mk=function(){return balEv(mk())};}
    return e};}catch(e){}
  /* no maximo 4 eventos agendados por ano (alem do espacamento de 60 dias da V56) */
  try{var _bs2=buildSched;buildSched=function(){_bs2.apply(this,arguments);
    if(S&&S.sched&&S.sched.length>4)S.sched=S.sched.slice().sort(function(a,b){return a.d-b.d}).slice(0,4)};}catch(e){}

  try{var _ae=A.evento;A.evento=function(i){
    try{var m=S&&S.modals&&S.modals[0];
      if(m&&m.kind==='evento'&&m.ev&&m.ev.op&&m.ev.op[+i]&&typeof m.ev.op[+i].f!=='function')m.ev.op[+i].f=function(){};
    }catch(e){}
    return _ae.apply(this,arguments)};}catch(e){}
  /* --- controle de velocidade visivel na Mesa --- */
  var SP=[[0,'❚❚','Pausar'],[1,'▶ 1x','Velocidade normal: 1 dia por vez'],[2,'▶▶ 7x','Rapido: 1 semana por vez'],[3,'▶▶▶ 30x','Muito rapido: 1 mes por vez']];
  function spHtml(){
    return SP.map(function(x){
      return '<button data-act="speed" data-arg="'+x[0]+'" class="'+(S.speed===x[0]?'on':'')+'" aria-label="'+x[2]+'" title="'+x[2]+'">'+x[1]+'</button>';
    }).join('')+'<button data-act="skipEv" aria-label="Avancar ate o proximo evento" title="Avancar ate o proximo evento ou o fim do ano">⏭ Evento</button>';
  }
  A.skipEv=function(){
    if(!S||S.over||S.modals.length)return;
    S.userPause=true;S.speed=0;
    advance(400);
    render();
  };
  try{
    var _mh=mesaHtml;
    mesaHtml=function(){
      var h=_mh.apply(this,arguments);
      return h.replace(/<span class="ms-sp">[\s\S]*?(<button data-act="end")/,function(a,b){
        return '<span class="ms-sp ms-sp2">'+spHtml()+b;
      });
    };
  }catch(e){}
  try{
    var _ui=updUI;
    updUI=function(){
      _ui.apply(this,arguments);
      try{
        document.querySelectorAll('.ms-sp2 [data-act="speed"]').forEach(function(b){
          var k=+b.dataset.arg;
          b.classList.toggle('on',!!S&&S.speed===k);
          if(SP[k])b.textContent=SP[k][1];
        });
      }catch(e){}
    };
  }catch(e){}
  var st=document.createElement('style');
  st.textContent='.ms-sp2{flex-wrap:wrap;justify-content:flex-end}.ms-sp2 button{min-width:30px;padding:2px 6px;font-size:10.5px;white-space:nowrap}';
  document.head.appendChild(st);
  if(typeof render==='function')render();
})();


/* ===== Polimento visual + onboarding + fila de eventos (2026-12-23) =====
   Visual: transicoes de modal/botoes/barras, jornal com cara de jornal,
   numeros-chave animando ao mudar (parado, sem correr com o relogio).
   Onboarding: jogador novo comeca com Modo Aprendiz ligado e metas curtas
   do primeiro ano visiveis; veterano com save nao e afetado.
   Eventos: fila de fim de ano organizada (decisoes primeiro, jornal e
   balanco por ultimo), indicador da fila, custo imediato visivel na opcao,
   "avancar ate evento" parando so no que exige decisao e tempo retomando
   sozinho depois que a fila esvazia (se o jogador nao pausou). */
(function(){
  var st=document.createElement('style');
  st.textContent=`
@keyframes fadeIn{from{opacity:0}}
@keyframes modalIn{from{opacity:0;transform:translateY(14px) scale(.99)}to{opacity:1;transform:none}}
.modal{animation:fadeIn .18s ease-out}
.modal>div{animation:modalIn .22s ease-out;box-shadow:0 18px 50px #000c}
button{transition:border-color .15s ease,background .15s ease,transform .08s ease}
button:active:not(:disabled){transform:translateY(1px)}
.panel,.card,.kpi{box-shadow:0 2px 10px #0005}
.bar>div{transition:width .45s ease}
.queue-strip{font-size:11px;letter-spacing:.04em;color:#b9a97d;border:1px dashed #6a5226;border-radius:8px;padding:5px 9px;margin-bottom:10px;background:#00000030}
.queue-strip b{color:#ffe49a;text-transform:uppercase}
.cost-chip{display:inline-block;margin:8px 6px 0 0;padding:2px 8px;border-radius:10px;font-size:12px;background:#00000040}
.cost-chip.neg{color:#ff8a7a;border:1px solid #a63d2f88}
.cost-chip.pos{color:#7fd6a6;border:1px solid #3b8f6488}
.paper{background:linear-gradient(#f4ecd8,#eadfc4);box-shadow:0 4px 18px #0007}
.paper .mast{border-top:4px double #1b1b1b;border-bottom:3px double #1b1b1b;padding:7px 0 6px}
.paper h3{font-family:Georgia,'Times New Roman',serif;letter-spacing:.01em;text-transform:none}
.paper .head{font-family:Georgia,'Times New Roman',serif}
.paper .sub{font-style:italic}
.paper .col{line-height:1.5}
#ms-onboard{position:fixed;z-index:56;top:188px;left:8px;right:64px;display:flex;flex-wrap:wrap;gap:3px 12px;align-items:center;padding:6px 10px;background:#12232bee;border:1px solid #4f9bc988;border-radius:8px;color:#cfe3ee;font-size:12px;box-shadow:0 4px 16px #0008}
#ms-onboard .ob-l{font-size:9px;letter-spacing:.12em;color:#8fc3e2}
#ms-onboard .ob-g{white-space:nowrap}
#ms-onboard .ob-g.ok{color:#7fd6a6}
body.onboarding #ms-stack{top:232px!important}
@media(max-width:600px){#ms-onboard{right:8px;top:198px;font-size:11px}body.onboarding #ms-stack{top:258px!important}}
@media(min-width:900px){#ms-onboard{width:560px;right:auto}}
@media (prefers-reduced-motion:reduce){.modal,.modal>div{animation:none}button,.bar>div{transition:none}}
`;
  document.head.appendChild(st);

  /* ----- fila de eventos organizada ----- */
  var PRIO={evento:0,votacao:1,apuracao:1,eleicao:1,texto:2,regime:2,mesa:2,analise:3,rel:4,jornal:5,fim:6};
  function prio(m){if(m.onboardSummary)return 5.5;return PRIO[m.kind]!=null?PRIO[m.kind]:2}
  function sortQueue(){
    if(!S||!S.modals||S.modals.length<2)return;
    S.modals=S.modals.map(function(m,i){return[m,i]})
      .sort(function(a,b){return prio(a[0])-prio(b[0])||a[1]-b[1]})
      .map(function(x){return x[0]});
  }
  function isDecision(m){return !!m&&(m.kind==='evento'||m.kind==='votacao'||m.kind==='apuracao'||m.kind==='regime'||m.kind==='fim')}
  try{
    var _cyP=closeYear;
    closeYear=function(){var r=_cyP.apply(this,arguments);try{sortQueue();onboardYear()}catch(e){}return r};
  }catch(e){}

  /* indicador da fila + custo imediato visivel na opcao */
  try{
    var _vmP=viewModal;
    viewModal=function(){
      var h=_vmP.apply(this,arguments);
      try{
        if(!S||!S.modals||!S.modals.length||!h)return h;
        var m=S.modals[0];
        if(m.kind==='evento'&&m.ev&&m.ev.op){
          h=h.replace(/(<button[^>]*data-act="evento"[^>]*data-arg="(\d+)"[^>]*>)([\s\S]*?)(<\/button>)/g,function(a,o,i,body,c){
            var op=m.ev.op[+i];
            if(!op||body.indexOf('cost-chip')>=0)return a;
            var mm=/([+-])\s*([\d]+(?:[.,][\d]+)?)\s*bi\b/.exec(op.t||'');
            if(!mm)return a;
            var chip='<span class="cost-chip '+(mm[1]==='-'?'neg':'pos')+'">'+(mm[1]==='-'?'Custo imediato: ':'Valor envolvido: ')+mm[2]+' bi</span>';
            if(body.indexOf('class="pf"')>=0)return o+body.replace(/(<div class="pf">)/,chip+'$1')+c;
            return o+body+chip+c;
          });
        }
        if(S.modals.length>1&&m.kind!=='mesa'&&m.kind!=='glos'&&h.indexOf('queue-strip')<0){
          var labels={evento:'decisão',votacao:'votação',apuracao:'eleição',eleicao:'eleição',texto:'aviso',regime:'regime',analise:'análise',rel:'balanço do ano',jornal:'jornal',fim:'fim'};
          var rest=S.modals.slice(1).map(function(x){return labels[x.kind]||x.kind});
          var strip='<div class="queue-strip">Agora: <b>'+(labels[m.kind]||m.kind)+'</b> · depois: '+rest.join(' → ')+'</div>';
          h=h.replace('<div class="body">','<div class="body">'+strip);
        }
      }catch(e){}
      return h;
    };
  }catch(e){}

  /* tempo retoma sozinho quando a fila esvazia (se o jogador nao pausou) */
  function maybeResume(){
    try{
      if(S&&!S.over&&!S.modals.length&&!S.userPause&&S.coach==null&&!S.speed)S.speed=S.lastSp||1;
    }catch(e){}
  }
  ['close','evento'].forEach(function(k){
    try{var f=A[k];A[k]=function(){var r=f.apply(this,arguments);maybeResume();return r}}catch(e){}
  });

  /* avancar ate o proximo evento: para so no que exige decisao;
     avisos ficam na fila, atras da decisao, sem se perder */
  A.skipEv=function(){
    if(!S||S.over)return;
    if(S.modals.length){sortQueue();render();return}
    S.speed=0;
    var y=S.year,g=0;
    while(g++<400&&!S.over&&S.year===y&&S.day<365&&!(S.modals.length&&S.day>=364)){
      dayStep();
      if(S.modals.some(isDecision))break;
      if(S.year!==y)break;
    }
    sortQueue();render();
  };

  /* ----- onboarding do jogador novo ----- */
  try{
    var _ngP=newGame;
    newGame=function(){
      var novo=false;try{novo=!tutSeen()}catch(e){}
      var r=_ngP.apply(this,arguments);
      try{
        if(novo&&S){
          FX.glos=1;fxSave();
          S.onboard={start:S.year,law:false,popOk:false,done:false};
        }
      }catch(e){}
      return r;
    };
  }catch(e){}
  try{
    COACH[0].d='Economia, caixa, popularidade, inflação e desemprego. Comece por aqui: a setinha mostra para onde cada número caminha até dezembro.';
    COACH[1].d='▶ 1x, ▶▶ 7x, ▶▶▶ 30x ou ⏭ Evento para ir até a próxima decisão. Eventos param o tempo e pedem uma escolha.';
    COACH[2].d='Toque num estado para ver pessoas, hospitais, obras e problemas. Não precisa decorar nada agora.';
    COACH[3].d='Orçamento, leis, gabinete, Congresso e mundo ficam aqui. Abra um de cada vez; cada decisão mostra o efeito esperado.';
  }catch(e){}

  function onboardGoals(){
    var o=S.onboard;if(!o)return null;
    if(!o.law&&(S.bills||[]).some(function(b){return b.status==='aprovado'||b.status==='sancionado'}))o.law=true;
    if(S.pop>=50)o.popOk=true;
    return [
      {t:'Aprove uma lei no Congresso',ok:!!o.law},
      {t:'Popularidade em 50% ou mais',ok:!!o.popOk},
      {t:'Feche o primeiro ano',ok:S.year>o.start}
    ];
  }
  function onboardStrip(){
    try{
      var el=document.getElementById('ms-onboard');
      if(!S||!S.onboard||S.onboard.done||S.over||S.coach!=null||S.modals.length){if(el)el.remove();document.body.classList.remove('onboarding');return}
      document.body.classList.add('onboarding');
      var gs=onboardGoals();if(!gs)return;
      if(!el){el=document.createElement('div');el.id='ms-onboard';el.setAttribute('role','status');document.body.appendChild(el)}
      var h='<span class="ob-l">PRIMEIRO ANO</span>'+gs.map(function(g){
        return '<span class="ob-g '+(g.ok?'ok':'')+'">'+(g.ok?'✓':'○')+' '+g.t+'</span>';
      }).join('');
      if(el._h!==h){el.innerHTML=h;el._h=h}
    }catch(e){}
  }
  function onboardYear(){
    try{
      var o=S&&S.onboard;
      if(!o||o.done||S.year<=o.start)return;
      var gs=onboardGoals();o.done=true;
      var ok=gs.filter(function(g){return g.ok}).length;
      var m={kind:'texto',onboardSummary:true,ic:'estrela',titulo:'Primeiro ano concluído',
        txt:'Você cumpriu '+ok+' de 3 metas do primeiro ano: '+gs.map(function(g){return (g.ok?'✓ ':'○ ')+g.t}).join('; ')+'. '+
        (ok===3?'Começo de mandato exemplar.':'Daqui em diante, as metas do mandato guiam o jogo.')+
        ' O Modo Aprendiz continua ligado; dá para desligar na aba Partido.'};
      var i=S.modals.findIndex(function(x){return x.kind==='fim'});
      if(i>=0)S.modals.splice(i,0,m);else S.modals.push(m);
    }catch(e){}
  }

  /* ----- numeros-chave animando ao mudar (so com o tempo parado) ----- */
  var prevNum={};
  function animateNums(){
    try{
      if(!S||S.speed)return;
      if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;
      document.querySelectorAll('.kpi b,.ms-chip b').forEach(function(el,i){
        var txt=el.textContent.trim();
        var m=/-?[\d.]+(?:,\d+)?/.exec(txt);if(!m)return;
        var val=parseFloat(m[0].replace(/\./g,'').replace(',','.'));
        if(!isFinite(val))return;
        var host=el.closest('.kpi,.ms-chip');
        var key=((host?host.textContent:'').replace(/[\d.,%+\-\s]/g,'').slice(0,24))+'#'+i;
        var prev=prevNum[key];prevNum[key]=val;
        if(prev==null||prev===val||Math.abs(val-prev)<0.5)return;
        var prefix=txt.slice(0,m.index),suffix=txt.slice(m.index+m[0].length);
        var dec=m[0].indexOf(',')>=0?1:0,t0=performance.now();
        var step=function(t){
          var p=Math.min(1,(t-t0)/450);
          var cur=prev+(val-prev)*(1-Math.pow(1-p,3));
          el.textContent=prefix+cur.toLocaleString('pt-BR',{minimumFractionDigits:dec,maximumFractionDigits:dec})+suffix;
          if(p<1&&el.isConnected)requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      });
    }catch(e){}
  }
  try{
    var _rdP=render;
    render=function(){_rdP.apply(this,arguments);try{onboardStrip();animateNums()}catch(e){}};
  }catch(e){}
  try{
    var _uiP=updUI;
    updUI=function(){_uiP.apply(this,arguments);onboardStrip()};
  }catch(e){}
  render();
})();

/* ===== Pacote de arte 3D (2026-12-24) =====
   Capa na tela inicial, Congresso na aba Congresso, Seu Pombo 3D nos
   paineis do Pombo e urna nas telas de eleicao/apuracao. Imagens em
   arte.js (data URI otimizado); se falharem, somem sem quebrar a tela. */
(function(){
  function arte(nome,cls,alt){
    try{
      if(!window.ARTE||!ARTE[nome])return '';
      return '<div class="arte-banner '+cls+'"><img src="'+ARTE[nome]+'" alt="'+alt+'" loading="lazy" onerror="this.parentNode.remove()"></div>';
    }catch(e){return ''}
  }
  try{
    var _vsArte=viewSetup;
    viewSetup=function(){
      var h=_vsArte.apply(this,arguments);
      try{
        if(typeof modoSel!=='undefined'&&modoSel==null&&h.indexOf('arte-capa')<0)
          h=h.replace('<h1 class="title">',arte('capa','arte-capa','Mesa de comando presidencial com mapa do Brasil em relevo dourado e o Seu Pombo de terno')+'<h1 class="title">');
      }catch(e){}
      return h;
    };
  }catch(e){}
  try{
    var _vcArte=viewCong;
    viewCong=function(){
      var h=_vcArte.apply(this,arguments);
      try{
        if(h.indexOf('arte-congresso')<0)
          h=h.replace('</h2>','</h2>'+arte('congresso','arte-wide arte-congresso','Plenario do Congresso Nacional em 3D'));
      }catch(e){}
      return h;
    };
  }catch(e){}
  try{
    var _ppArte=pomboPanel;
    pomboPanel=function(){
      var h=_ppArte.apply(this,arguments);
      try{
        if(window.ARTE&&ARTE.pombo)
          h=h.replace(/<svg[\s\S]*?<\/svg>/,'<img class="arte-pombo" src="'+ARTE.pombo+'" alt="Seu Pombo de terno lendo jornal" loading="lazy" onerror="this.remove()">');
      }catch(e){}
      return h;
    };
  }catch(e){}
  try{
    var _apArte=apurHtml;
    apurHtml=function(m){
      var h=_apArte.apply(this,arguments);
      try{
        if(h.indexOf('arte-eleicao')<0)
          h=arte('eleicao','arte-wide arte-eleicao','Urna eletronica e eleitores votando em 3D')+h;
      }catch(e){}
      return h;
    };
  }catch(e){}
  try{
    var _vmArte=viewModal;
    viewModal=function(){
      var h=_vmArte.apply(this,arguments);
      try{
        var m=S&&S.modals&&S.modals[0];
        if(m&&m.kind==='eleicao'&&h.indexOf('arte-eleicao')<0)
          h=h.replace('<div class="body">','<div class="body">'+arte('eleicao','arte-wide arte-eleicao','Urna eletronica e eleitores votando em 3D'));
      }catch(e){}
      return h;
    };
  }catch(e){}
  render();
})();

/* ===== Cidade viva, mapa 3D elegante e animações (2026-12-24) =====
   Zoom em 3 escalas (Brasil -> estado -> cidade). Na capital de cada
   estado, o jogador constrói e organiza prédios em lotes; a POSIÇÃO
   importa e os efeitos alimentam os indicadores reais do jogo.
   Regras e números documentados no README. */
(function(){
  var COLS=5,ROWS=4;
  var TIPOS={
    escola:   {n:'Escola',   ic:'🏫',custo:6,manut:.15,cor:'#e8b34b',lado:'#a87c2a',topo:'#c7503c',h:24},
    hospital: {n:'Hospital', ic:'🏥',custo:8,manut:.25,cor:'#eef2f0',lado:'#9fb4ae',topo:'#d9534f',h:32},
    moradia:  {n:'Moradia',  ic:'🏠',custo:7,manut:.10,cor:'#7fb6d9',lado:'#4a7d9c',topo:'#33566e',h:30},
    mercado:  {n:'Mercado',  ic:'🛒',custo:4,manut:.10,cor:'#8fd0a0',lado:'#4d8a5f',topo:'#2f6b45',h:20},
    parque:   {n:'Parque',   ic:'🌳',custo:3,manut:.35,cor:'#58b88a',lado:'#35785a',topo:'#7fd6a8',h:10},
    industria:{n:'Indústria',ic:'🏭',custo:9,manut:.20,cor:'#c9a37e',lado:'#8a6a48',topo:'#6e5638',h:26}
  };
  var ORDEM=['escola','hospital','moradia','mercado','parque','industria'];
  function cidade(sig){
    S.cidade=S.cidade||{};
    if(!S.cidade[sig]){
      var lotes={},seed={'1,1':'moradia','3,1':'moradia','2,2':'mercado','2,1':'parque','0,3':'industria','1,0':'escola','3,0':'hospital','0,1':'moradia','4,1':'moradia','1,3':'moradia','3,3':'mercado'};
      Object.keys(seed).forEach(function(k){lotes[k]={t:seed[k],base:1,fx:{}}});
      S.cidade[sig]={lotes:lotes,sel:null,tipo:'escola'};
    }
    return S.cidade[sig];
  }
  function dist(a,b){var p=a.split(',').map(Number),q=b.split(',').map(Number);return Math.hypot(p[0]-q[0],p[1]-q[1])}
  function distTipo(lotes,tipo,key,ignorar){
    var d=99;Object.keys(lotes).forEach(function(k){if(k!==key&&k!==ignorar&&lotes[k].t===tipo)d=Math.min(d,dist(k,key))});
    return d;
  }
  function escala(u){return clamp(Math.sqrt(Math.max(.4,u.pop)/6),.55,1.6)}
  function custo(u,tipo){return Math.round(TIPOS[tipo].custo*clamp(Math.sqrt(Math.max(.4,u.pop)/6),.6,1.8)*10)/10}
  /* Efeito de construir `tipo` no lote `key`, dada a cidade atual.
     Vetor: edu/sau/ind/dev = índices do estado; hum = humor do estado;
     pop = popularidade nacional; assist = assistência (menos fome);
     unemp = desemprego; amb = meio ambiente. */
  function efeito(u,tipo,key,ignorar){
    var c=cidade(u.sig),L=c.lotes,s=escala(u),fx={};
    var dMor=distTipo(L,'moradia',key,ignorar),dInd=distTipo(L,'industria',key,ignorar),
        dPar=distTipo(L,'parque',key,ignorar),dMer=distTipo(L,'mercado',key,ignorar);
    var proxMor=dMor<=1.5?1:dMor<=2.5?.7:.35;
    if(tipo==='escola'){fx.edu=2.2*s*proxMor;fx.hum=.6*proxMor;fx.pop=.15*proxMor}
    else if(tipo==='hospital'){fx.sau=2.4*s*proxMor;fx.hum=.5*proxMor;if(dInd<=1.5){fx.sau*=.55;fx.hum-=.8}}
    else if(tipo==='moradia'){
      fx.hum=1.2;fx.pop=.25;fx.assist=.4;
      if(dInd<=1.5){fx.hum-=1.4;fx.sau=-.8}
      if(dPar<=1.5)fx.hum+=.6;
      if(dMer<=1.5){fx.assist+=.5;fx.hum+=.4}
    }
    else if(tipo==='mercado'){
      var distrib=dMer<=2?.5:dMer>3?1.15:.85;
      fx.assist=1.6*s*distrib*(dMor<=2.5?1:.5);fx.hum=.7*distrib;
    }
    else if(tipo==='parque'){
      var p=key.split(',').map(Number),dc=Math.hypot(p[0]-2,p[1]-1.5);
      fx.pop=.45*(dc<=1.5?1.4:.8);fx.hum=1.0;fx.amb=.5;
    }
    else if(tipo==='industria'){
      fx.ind=2.2*s;fx.dev=1.2*s;fx.unemp=-.18*s;
      if(dMor<=1.5){fx.sau=-1.6;fx.hum=-1.6;fx.pop=-.5;fx.amb=-1.2}
      else{fx.amb=-.5;fx.hum=-.2}
    }
    return fx;
  }
  function aplicar(u,fx,mult){
    mult=mult==null?1:mult;
    if(fx.edu){u.edu=clamp(u.edu+fx.edu*mult,0,100);S.idx.educ+=fx.edu*.25*mult}
    if(fx.sau){u.sau=clamp(u.sau+fx.sau*mult,0,100);S.idx.saude+=fx.sau*.25*mult}
    if(fx.ind)u.ind=clamp(u.ind+fx.ind*mult,0,100);
    if(fx.dev)u.dev=clamp(u.dev+fx.dev*mult,0,100);
    if(fx.hum)u.hum+=fx.hum*mult;
    if(fx.pop)S.pop+=fx.pop*mult;
    if(fx.assist)S.idx.assist+=fx.assist*.3*mult;
    if(fx.unemp)S.unemp+=fx.unemp*mult;
    if(fx.amb)S.idx.amb+=fx.amb*.3*mult;
    try{aggUF()}catch(e){}
    clampAll();
  }
  var ROT={edu:'Educação do estado',sau:'Saúde do estado',hum:'Humor do estado',pop:'Popularidade',assist:'Menos fome (assistência)',unemp:'Desemprego',ind:'Indústria do estado',dev:'Riqueza do estado',amb:'Meio ambiente'};
  function fxTexto(fx){
    var out=[];
    Object.keys(ROT).forEach(function(k){
      var v=fx[k];if(!v||Math.abs(v)<.05)return;
      var bom=(k==='unemp')?v<0:v>0;
      out.push('<span class="'+(bom?'up':'dn')+'">'+ROT[k]+' '+(v>0?'+':'−')+Math.abs(v).toFixed(1).replace('.',',')+'</span>');
    });
    return out.length?out.join(' · '):'sem efeito relevante';
  }
  function manutencao(sig){
    var c=S.cidade&&S.cidade[sig];if(!c)return 0;
    return Object.keys(c.lotes).reduce(function(a,k){var l=c.lotes[k];return a+(l.base?0:(TIPOS[l.t]?TIPOS[l.t].manut:0))},0);
  }
  function qualidade(u){
    var c=cidade(u.sig),q=45,n=0;
    Object.keys(c.lotes).forEach(function(k){var l=c.lotes[k];n++;if(l.fx&&l.fx.hum)q+=l.fx.hum*4});
    return clamp(Math.round(q+n*2),0,100);
  }
  /* ---------- desenho isométrico da cidade ---------- */
  function cidadeSvg(u){
    var c=cidade(u.sig),mood=50;try{mood=ufMood(u)}catch(e){}
    var crise=mood<35,tw=64,th=32,ox=200,oy=34;
    function pt(x,y){return [ox+(x-y)*tw/2,oy+(x+y)*th/2]}
    var s='<svg viewBox="0 0 400 262" role="img" aria-label="Cidade de '+u.cap+'" style="width:100%;height:auto;display:block">';
    s+='<defs><linearGradient id="cvCeu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#16303e"/><stop offset="1" stop-color="#0a1419"/></linearGradient></defs>';
    s+='<rect width="400" height="300" fill="url(#cvCeu)"/>';
    // rio + ponte ao fundo da maquete
    s+='<path d="M0,262 C90,238 180,282 270,258 C330,242 370,252 400,240 L400,300 L0,300 Z" fill="#14425c" opacity=".9"/>';
    s+='<path d="M120,268 Q200,238 280,262" stroke="#e3ab3c" stroke-width="3" fill="none" opacity=".8"/>';
    // base da maquete
    var b0=pt(-.4,-.4),b1=pt(COLS-.6,-.4),b2=pt(COLS-.6,ROWS-.6),b3=pt(-.4,ROWS-.6);
    s+='<polygon points="'+b0+' '+b1+' '+b2+' '+b3+'" fill="#1d3a2e" stroke="#e3ab3c" stroke-width="1.4"/>';
    var lotes=[];
    for(var y=0;y<ROWS;y++)for(var x=0;x<COLS;x++)lotes.push([x,y]);
    lotes.sort(function(a,b){return (a[0]+a[1])-(b[0]+b[1])});
    lotes.forEach(function(xy){
      var x=xy[0],y=xy[1],key=x+','+y,l=c.lotes[key],sel=c.sel===key;
      var c0=pt(x,y),c1=pt(x+1,y),c2=pt(x+1,y+1),c3=pt(x,y+1);
      var chao=l?(l.t==='parque'?'#2c6b45':'#37505c'):'#24404a';
      s+='<polygon points="'+c0+' '+c1+' '+c2+' '+c3+'" fill="'+chao+'" stroke="'+(sel?'#e3ab3c':'rgba(227,171,60,.35)')+'" stroke-width="'+(sel?2.6:1)+'" '+(l?'':'stroke-dasharray="4 3"')+' data-act="cvLot" data-arg="'+u.sig+'|'+key+'" style="cursor:pointer"><title>'+(l?TIPOS[l.t].n:'Lote livre')+' ('+key+')</title></polygon>';
      var cx=(c0[0]+c2[0])/2,cy=(c0[1]+c2[1])/2;
      if(!l){s+='<text x="'+cx+'" y="'+(cy+4)+'" text-anchor="middle" font-size="13" fill="rgba(233,240,236,.55)" style="pointer-events:none">+</text>';return}
      var T=TIPOS[l.t];
      var vigor=l.t==='escola'?u.edu:l.t==='hospital'?u.sau:l.t==='industria'?u.ind:mood;
      var h=T.h*(0.75+clamp(vigor,0,100)/100*.5);
      var w=17,d=8;
      var t0=[cx,cy-h-d],t1=[cx+w,cy-h],t2=[cx,cy-h+d],t3=[cx-w,cy-h];
      var f2=[cx,cy+d],f1=[cx+w,cy],f3=[cx-w,cy];
      s+='<g style="pointer-events:none">';
      s+='<polygon points="'+t3+' '+t2+' '+f2+' '+f3+'" fill="'+T.lado+'"/>';
      s+='<polygon points="'+t1+' '+t2+' '+f2+' '+f1+'" fill="'+T.cor+'"/>';
      s+='<polygon points="'+t0+' '+t1+' '+t2+' '+t3+'" fill="'+T.topo+'" stroke="rgba(227,171,60,.6)" stroke-width=".8"/>';
      // janelas acesas conforme humor/popularidade; crise apaga
      var luz=crise?.18:clamp(mood/100,.25,1);
      for(var i=0;i<4;i++){
        var wy=cy-h+6+i*Math.max(5,h/4.5);if(wy>cy-2)break;
        s+='<rect x="'+(cx+3)+'" y="'+wy+'" width="4" height="3" fill="#ffd97a" opacity="'+luz+'"/>';
        s+='<rect x="'+(cx-8)+'" y="'+wy+'" width="4" height="3" fill="#ffd97a" opacity="'+(luz*.8)+'"/>';
      }
      s+='<text x="'+cx+'" y="'+(cy-h-d-4)+'" text-anchor="middle" font-size="13">'+T.ic+'</text>';
      s+='</g>';
    });
    if(crise){
      s+='<g fill="#ff6a5a"><circle cx="196" cy="238" r="3"/><circle cx="208" cy="242" r="3"/><circle cx="186" cy="244" r="3"/><circle cx="218" cy="236" r="3"/></g>';
      s+='<text x="200" y="228" text-anchor="middle" font-size="11" fill="#ff8a7a">protesto na praça</text>';
    }
    s+='</svg>';
    return s;
  }
  function cidadeHtml(u){
    var c=cidade(u.sig),sel=c.sel,l=sel?c.lotes[sel]:null;
    var paleta=ORDEM.map(function(t){
      return '<button class="'+(c.tipo===t?'on':'')+'" data-act="cvTipo" data-arg="'+u.sig+'|'+t+'">'+TIPOS[t].ic+' '+TIPOS[t].n+' ('+f1(custo(u,t))+' bi)</button>';
    }).join('');
    var acao='';
    if(sel&&!l){
      var fx=efeito(u,c.tipo,sel),cst=custo(u,c.tipo);
      acao='<p class="small" style="margin:6px 0"><b>Previsão — '+TIPOS[c.tipo].n+' no lote '+sel+':</b> '+fxTexto(fx)+'. Custo '+f1(cst)+' bi + manutenção '+f1(TIPOS[c.tipo].manut)+' bi/ano.</p>'+
        '<button class="pri" data-act="cvBuild" data-arg="'+u.sig+'" '+(S.treasury<cst?'disabled':'')+'>Construir '+TIPOS[c.tipo].n+' (−'+f1(cst)+' bi)</button>';
    }else if(sel&&l){
      acao='<p class="small" style="margin:6px 0"><b>'+TIPOS[l.t].ic+' '+TIPOS[l.t].n+'</b> no lote '+sel+(l.base?' (já existia na cidade)':'')+'. Toque num lote livre para <b>mover</b> (−0,5 bi, efeitos recalculados pela nova posição) ou demula.</p>'+
        '<button class="bad" data-act="cvDemo" data-arg="'+u.sig+'" '+(S.treasury<1?'disabled':'')+'>Demolir (−1 bi)</button>';
    }else{
      acao='<p class="small mute" style="margin:6px 0">Toque num lote livre, escolha o prédio e veja a previsão antes de construir. A posição importa: escola longe da moradia rende menos; indústria colada nas casas derruba saúde e aprovação; mercado bem distribuído reduz a fome; parque no centro sobe a popularidade.</p>';
    }
    return '<div class="panel" id="cidade-viva"><div class="row" style="justify-content:space-between;flex-wrap:nowrap"><h3 style="margin:0">🏙️ Cidade viva — '+u.cap+'</h3><span class="chip y">qualidade urbana '+qualidade(u)+'</span></div>'+
      '<p class="small mute" style="margin:4px 0">A cidade reflete suas decisões: prédios crescem com os indicadores, janelas acendem com o humor do povo e crise enche a praça. Manutenção das suas obras: '+f1(manutencao(u.sig))+' bi/ano.</p>'+
      cidadeSvg(u)+
      '<div class="pills">'+paleta+'</div>'+acao+'</div>';
  }
  var _ufCardCv=ufCard;
  ufCard=function(u){return cidadeHtml(u)+_ufCardCv(u)};
  A.cvTipo=function(arg){var p=arg.split('|');cidade(p[0]).tipo=p[1]};
  A.cvLot=function(arg){
    var p=arg.split('|'),sig=p[0],key=p[1],c=cidade(sig),u=ufOf(sig);
    if(c.sel&&c.sel!==key&&c.lotes[c.sel]&&!c.lotes[key]){
      // mover prédio selecionado para o lote livre
      if(S.treasury<.5){S.toast='Caixa insuficiente para mover a obra.';return}
      var de=c.sel,l=c.lotes[de];
      var novoFx=l.base?{}:efeito(u,l.t,key,de);
      var delta={};Object.keys(ROT).forEach(function(k){delta[k]=(novoFx[k]||0)-((l.fx&&l.fx[k])||0)});
      S.treasury-=.5;aplicar(u,delta,1);
      delete c.lotes[de];c.lotes[key]={t:l.t,base:l.base,fx:novoFx};c.sel=key;
      addLog('Obra reorganizada em '+u.cap+': '+TIPOS[l.t].n.toLowerCase()+' mudou de lote (-0,5 bi). Efeito da nova posição: '+fxTexto(delta).replace(/<[^>]+>/g,'')+'.');
      return;
    }
    c.sel=(c.sel===key)?null:key;
  };
  A.cvBuild=function(sig){
    var u=ufOf(sig),c=cidade(sig);if(!u||!c.sel||c.lotes[c.sel])return;
    var tipo=c.tipo,cst=custo(u,tipo);
    if(S.treasury<cst){S.toast='Caixa insuficiente para construir.';return}
    var fx=efeito(u,tipo,c.sel);
    S.treasury-=cst;aplicar(u,fx,1);
    c.lotes[c.sel]={t:tipo,fx:fx};c.sel=null;
    addLog(TIPOS[tipo].n+' construído(a) em '+u.cap+' ('+u.sig+') por '+f1(cst)+' bi. '+fxTexto(fx).replace(/<[^>]+>/g,'')+'.','good');
    S.toast=TIPOS[tipo].n+' pronto(a) em '+u.cap+'.';
  };
  A.cvDemo=function(sig){
    var u=ufOf(sig),c=cidade(sig);if(!u||!c.sel||!c.lotes[c.sel]||S.treasury<1)return;
    var l=c.lotes[c.sel];S.treasury-=1;
    if(l.fx)aplicar(u,l.fx,-1);
    delete c.lotes[c.sel];c.sel=null;
    addLog(TIPOS[l.t].n+' demolido(a) em '+u.cap+' (-1 bi).');
  };
  /* manutenção anual das obras do jogador */
  try{
    var _eyCv=endYear;
    endYear=function(){
      var r=_eyCv.apply(this,arguments);
      try{
        var total=0;Object.keys(S.cidade||{}).forEach(function(sig){total+=manutencao(sig)});
        if(total>0){S.treasury-=total;addLog('Manutenção das obras urbanas: -'+f1(total)+' bi no ano.')}
      }catch(e){}
      return r;
    };
  }catch(e){}

  /* ---------- zoom em 3 escalas + câmera suave ---------- */
  function focarEstado(sig){
    try{
      var G=m3Geo(),g=G[sig];if(!g)return;
      var cv=M3.cv,W=cv&&cv.clientWidth?cv.clientWidth:700,H=cv&&cv.clientHeight?cv.clientHeight:430;
      var zoom=2.3,base=Math.min(W/440,H/330)*.84,sc=base*zoom;
      var ya=-.3,cyw=Math.cos(ya),syw=Math.sin(ya),sp=Math.sin(.95),cp=Math.cos(.95);
      var X=g.cx*cyw-g.cy*syw,Z=g.cx*syw+g.cy*cyw;
      M3.cam={yaw:ya,pit:.95,zoom:zoom,px:-X*sc,py:-(-10*cp+Z*sp)*sc-10};
    }catch(e){}
  }
  A.mapZoom=function(v){
    S.mapZoom=+v;
    if(S.mapZoom===0)M3.cam={yaw:-.3,pit:.95,zoom:1,px:0,py:0};
    else if(S.mapZoom===1){if(!S.uf)S.uf='SP';focarEstado(S.uf)}
    else{
      if(!S.uf)S.uf='SP';focarEstado(S.uf);
      if(S.mesaOpen){S.mesa=S.mesa||{};S.mesa.p='cod'}
      setTimeout(function(){var el=document.getElementById('cidade-viva');if(el)el.scrollIntoView({behavior:'smooth',block:'start'})},80);
    }
  };
  try{
    var _selUFCv=A.selUF;
    if(_selUFCv)A.selUF=function(sig){_selUFCv(sig);if(sig){S.mapZoom=1;focarEstado(sig)}};
  }catch(e){}
  var _mapSvgCv=mapSvg;
  mapSvg=function(){
    var h=_mapSvgCv(),z=S.mapZoom||0;
    var rot=[['🌍 Mundo',-1],['🌎 Brasil',0],['🗺️ Estado',1],['🏙️ Cidade',2]];
    var pills='<div class="row" style="gap:6px;margin:4px 0" role="group" aria-label="Nível de zoom do mapa">'+
      rot.map(function(r){return '<button class="'+(z===r[1]?'on':'')+'" data-act="mapZoom" data-arg="'+r[1]+'">'+r[0]+'</button>'}).join('')+
      '<span class="small mute">'+(z===-1?'globo girando: toque num país para negociar':z===0?'27 UFs em relevo dourado':z===1?'estado em destaque — toque para trocar':'zoom na capital: construa e organize a cidade')+'</span></div>';
    return pills+h;
  };
  /* câmera suave + luz nas capitais + vinheta dourada sobre o mapa 3D */
  try{
    var _m3FrameCv=m3Frame;
    m3Frame=function(t){
      try{
        if(M3.cam){
          var c=M3.cam,k=.14;
          M3.yaw+=(c.yaw-M3.yaw)*k;M3.pit+=(c.pit-M3.pit)*k;M3.zoom+=(c.zoom-M3.zoom)*k;
          M3.px+=(c.px-M3.px)*k;M3.py+=(c.py-M3.py)*k;
          if(Math.abs(c.zoom-M3.zoom)<.01&&Math.abs(c.px-M3.px)<1)M3.cam=null;
        }
      }catch(e){}
      _m3FrameCv(t);
      try{
        var cv=M3.cv;if(!cv||!cv.isConnected||!S||!S.map3d)return;
        var dpr=Math.min(2,window.devicePixelRatio||1),W=cv.clientWidth,H=cv.clientHeight;if(!W)return;
        var ctx=cv.getContext('2d');ctx.setTransform(dpr,0,0,dpr,0,0);
        var G=m3Geo(),m=S.ufMode||'reg',sc=Math.min(W/440,H/330)*M3.zoom*.84,cx=W/2+M3.px,cy=H/2+M3.py+10;
        var cyw=Math.cos(M3.yaw),syw=Math.sin(M3.yaw),sp=Math.sin(M3.pit),cp=Math.cos(M3.pit);
        var pulso=.65+.35*Math.sin((t||0)/420);
        S.ufs.forEach(function(u){
          var g=G[u.sig];if(!g)return;
          var h=m3Target(u,m)+4;
          var X=g.gx*cyw-g.gy*syw,Z=g.gx*syw+g.gy*cyw;
          var x=cx+X*sc,y=cy+(-(h*cp)+Z*sp)*sc;
          if(x<-20||x>W+20||y<-20||y>H+20)return;
          var sel=S.uf===u.sig,r=(sel?5:3)*pulso;
          var gr=ctx.createRadialGradient(x,y,0,x,y,r*3.2);
          gr.addColorStop(0,sel?'rgba(255,217,122,.95)':'rgba(255,217,122,.75)');
          gr.addColorStop(1,'rgba(255,217,122,0)');
          ctx.fillStyle=gr;ctx.beginPath();ctx.arc(x,y,r*3.2,0,6.3);ctx.fill();
          ctx.fillStyle='#ffe9a8';ctx.beginPath();ctx.arc(x,y,sel?2.4:1.6,0,6.3);ctx.fill();
        });
        var vg=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*.42,W/2,H/2,Math.max(W,H)*.75);
        vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(4,10,14,.5)');
        ctx.fillStyle=vg;ctx.fillRect(0,0,W,H);
        ctx.strokeStyle='rgba(227,171,60,.55)';ctx.lineWidth=1.4;
        ctx.strokeRect(1,1,W-2,H-2);
      }catch(e){}
    };
  }catch(e){}

  /* ---------- animações ---------- */
  var reduz=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(!reduz){
    document.addEventListener('pointermove',function(e){
      try{
        var b=e.target.closest&&e.target.closest('.arte-capa');if(!b)return;
        var img=b.querySelector('img');if(!img)return;
        var r=b.getBoundingClientRect();
        var dx=(e.clientX-r.left)/r.width-.5,dy=(e.clientY-r.top)/r.height-.5;
        img.style.transform='scale(1.07) translate('+(-dx*10)+'px,'+(-dy*8)+'px)';
      }catch(err){}
    },{passive:true});
  }
  var ultimoPombo='',confeteApur=new WeakSet();
  try{
    var _renderCv=render;
    render=function(){
      _renderCv.apply(this,arguments);
      try{
        if(!reduz){
          var img=document.querySelector('.arte-pombo');
          if(img){
            var txt=(img.closest('.panel')||img.parentNode).textContent||'';
            if(txt!==ultimoPombo){ultimoPombo=txt;img.classList.remove('pombo-novo');void img.offsetWidth;img.classList.add('pombo-novo')}
          }
        }
        var m=S&&S.modals&&S.modals[0];
        if(m&&m.kind==='apuracao'&&m.t>=100&&!confeteApur.has(m)){
          confeteApur.add(m);
          var seats=S.parties.map(function(p){return p.seats});
          if(seats[0]>=Math.max.apply(null,seats)&&typeof confete==='function'){confete();setTimeout(confete,450)}
        }
      }catch(e){}
    };
  }catch(e){}
  try{
    var _viewModalCv=viewModal;
    viewModal=function(){
      var h=_viewModalCv.apply(this,arguments);
      try{
        var m=S&&S.modals&&S.modals[0];
        if(m&&m.kind==='jornal')h=h.replace('<div class="body">','<div class="body jornal-abre">');
      }catch(e){}
      return h;
    };
  }catch(e){}
  /* botoes de zoom tambem na Mesa de comando */
  try{
    var _mesaCv=mesaHtml;
    mesaHtml=function(){
      var h=_mesaCv.apply(this,arguments),z=S.mapZoom||0;
      var rot=[['🌍 Mundo',-1],['🌎 Brasil',0],['🗺️ Estado',1],['🏙️ Cidade',2]];
      var pills=rot.map(function(r){return '<button class="'+(z===r[1]?'on':'')+'" data-act="mapZoom" data-arg="'+r[1]+'">'+r[0]+'</button>'}).join('');
      return h.replace('<div class="ms-lay">','<div class="ms-lay">'+pills);
    };
  }catch(e){}
  render();
})();

/* ===== Reforma da tela principal: cidade viva em foco (2026-12-24) =====
   Mapa/cidade ocupam a tela; topo so com data + 3 indicadores;
   ferramentas na barra inferior + menu "Mais" (tudo a 1-2 toques);
   avisos aparecem, podem ser tocados e somem, sem empilhar sobre o mapa.
   Cidade tipo Sims: gente andando, criancas para a escola, fila no
   hospital, praca cheia/vazia e demografia visivel, ligados aos
   indicadores reais. Nenhum sistema foi removido. */
(function(){
  var reduz=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  A.tnLay=function(){S.tnLay=!S.tnLay};

  function cidadeStageHtml(){
    try{
      var u=ufOf(S.uf||'SP');if(!u)return '';
      var d=new DOMParser().parseFromString('<body>'+ufCard(u)+'</body>','text/html');
      var el=d.querySelector('#cidade-viva');if(!el)return '';
      var mood=50;try{mood=ufMood(u)}catch(e){}
      var demo='';
      try{var st=demStats();
        demo='<div class="tn-demo" role="status">👶 fecundidade '+f2(tfr())+' · 🧓 65+ '+f1(st.s65*100)+'% · idade mediana '+f0(st.med)+' · '+(mood<35?'praça em protesto':mood>65?'praça cheia, povo de bom humor':'cotidiano da cidade')+'</div>';
      }catch(e){}
      return '<div class="tn-stage" aria-label="Cidade de '+u.cap+' em tela cheia">'+el.outerHTML+demo+'</div>';
    }catch(e){return ''}
  }

  var _mesaTn=mesaHtml;
  mesaHtml=function(){
    var h=_mesaTn.apply(this,arguments);
    try{
      h=h.replace('>Fim do ano<',' title="Fim do ano">Ano ▸<').replace('>⏭ Evento<',' title="Avançar até o próximo evento">⏭<');
      h=h.replace('class="ms vint"','class="ms vint tn"').replace('class="ms"','class="ms tn"');
      /* camadas do mapa atras de um botao (continuam a 1 toque) */
      if(S.tnLay)h=h.replace('<div class="ms-lay">','<div class="ms-lay tn-lay-open">');
      h=h.replace('<div class="ms-lay">','<div class="ms-lay"><button data-act="tnLay" class="tn-lay-btn" aria-expanded="'+(!!S.tnLay)+'">Camadas '+(S.tnLay?'▾':'▸')+'</button>');
      h=h.replace('<div class="ms-lay tn-lay-open">','<div class="ms-lay tn-lay-open"><button data-act="tnLay" class="tn-lay-btn" aria-expanded="true">Camadas ▾</button>');
      /* botao Mais na barra inferior: Noticias, Codice, Economia, Elenco e tudo mais */
      if(h.indexOf('tn-mais')<0)
        h=h.replace(/(<button data-act="mesa_p" data-arg="mun">Mundo<\/button>)/,'$1<button data-act="mesa_p" data-arg="menu" class="tn-mais">Mais</button>');
      /* zoom Cidade: a cidade vira a tela (painel do Codice nao duplica) */
      if((S.mapZoom||0)===2&&!S.lupa){
        var stage=cidadeStageHtml();
        if(stage){
          h=h.replace('<div class="ms-top">',stage+'<div class="ms-top">');
          h=h.replace('<div class="ms-panel cod">','<div class="ms-panel cod tn-hide">')
             .replace('<div class="ms-panel cod big">','<div class="ms-panel cod big tn-hide">');
        }
      }
    }catch(e){}
    return h;
  };

  /* ---------- vida na cidade (gente, criancas, fila, praca, carros) ---------- */
  function centro(key){var p=key.split(',').map(Number);return [200+(p[0]-p[1])*32,34+(p[0]+p[1]+1)*16]}
  function pessoa(x,y,cor,esc,extra){
    return '<g transform="translate('+x+','+y+') scale('+(esc||1)+')">'+
      '<ellipse cx="0" cy="1" rx="3.2" ry="1.1" fill="rgba(0,0,0,.35)"/>'+
      '<rect x="-2.4" y="-7" width="4.8" height="7" rx="2" fill="'+cor+'"/>'+
      '<circle cx="0" cy="-9.4" r="2.5" fill="#f0c9a0"/>'+(extra||'')+'</g>';
  }
  function andando(path,cor,dur,esc,extra){
    if(reduz)return '';
    return '<g><g transform="scale('+(esc||1)+')"><ellipse cx="0" cy="1" rx="3.2" ry="1.1" fill="rgba(0,0,0,.35)"/>'+
      '<rect x="-2.4" y="-7" width="4.8" height="7" rx="2" fill="'+cor+'"/><circle cx="0" cy="-9.4" r="2.5" fill="#f0c9a0"/>'+(extra||'')+'</g>'+
      '<animateMotion dur="'+dur+'s" repeatCount="indefinite" path="'+path+'"/></g>';
  }
  var CORES=['#3b6ea5','#8a3b3b','#356b4a','#a8791f','#5b4a8a','#c25e7a','#2a7a8a'];
  function vidaHtml(u){
    var c=(S.cidade&&S.cidade[u.sig])||{lotes:{}};
    var mood=50;try{mood=ufMood(u)}catch(e){}
    var crise=mood<35;
    var porTipo={};Object.keys(c.lotes).forEach(function(k){(porTipo[c.lotes[k].t]=porTipo[c.lotes[k].t]||[]).push(k)});
    var g='<g class="tn-life" style="pointer-events:none">';
    /* ruas: gente andando no anel da cidade; densidade pelo humor */
    var nRua=crise?5:mood>65?16:11;
    var anel='M104,150 L200,118 L296,150 L200,198 Z';
    for(var i=0;i<nRua;i++)
      g+=andando(anel,crise?'#e0553f':CORES[i%CORES.length],26+i*2.3,.92);
    /* criancas de mochila: moradia -> escola (mais com educacao alta) */
    if(porTipo.escola&&porTipo.moradia){
      var a=centro(porTipo.moradia[0]),b=centro(porTipo.escola[0]);
      var nKid=clamp(Math.round(u.edu/16),1,6);
      for(var j=0;j<nKid;j++)
        g+=andando('M'+a[0]+','+(a[1]+8)+' L'+b[0]+','+(b[1]+10)+' L'+a[0]+','+(a[1]+8),
          '#e8b34b',15+j*2,.62,'<rect x="2" y="-6.4" width="3" height="4.4" rx="1" fill="#3b6ea5"/>');
    }
    /* fila no hospital quando a saude esta baixa */
    if(porTipo.hospital){
      var hp=centro(porTipo.hospital[0]);
      var fila=u.sau<45?7:u.sau<60?4:u.sau<72?2:0;
      for(var q=0;q<fila;q++)g+=pessoa(hp[0]+16+q*7,hp[1]+13+q*2.4,'#d8d2c4',.85);
      if(fila>=4)g+='<text x="'+(hp[0]+18)+'" y="'+(hp[1]+2)+'" font-size="9" fill="#ff8a7a">fila no hospital</text>';
    }
    /* praca: cheia com humor alto, vazia/protesto em crise */
    var pc=porTipo.parque?centro(porTipo.parque[0]):[200,150];
    var nPraca=crise?9:mood>65?12:mood>45?7:3;
    for(var p2=0;p2<nPraca;p2++){
      var ang=p2*2.4,rr=7+(p2%3)*6;
      g+=pessoa(pc[0]+Math.cos(ang)*rr,pc[1]+10+Math.sin(ang)*rr*.45,
        crise?'#e0553f':CORES[(p2+2)%CORES.length],.88,
        crise&&p2%3===0?'<rect x="3" y="-17" width="8" height="5" fill="#fff"/><rect x="3" y="-17" width="8" height="2" fill="#c0392b"/><rect x="3.4" y="-12" width="1" height="7" fill="#5a3c1c"/>':'');
    }
    /* mercado: movimento; em crise, loja fechada. fome = assistencia baixa */
    if(porTipo.mercado){
      var mp=centro(porTipo.mercado[0]);
      if(crise)g+='<text x="'+mp[0]+'" y="'+(mp[1]+16)+'" text-anchor="middle" font-size="10" fill="#ff8a7a">✕ fechado</text>';
      else{
        var nMer=(S.idx&&S.idx.assist<45)?2:5;
        for(var m2=0;m2<nMer;m2++)g+=pessoa(mp[0]-14+m2*7,mp[1]+13,CORES[(m2+4)%CORES.length],.85);
        if(S.idx&&S.idx.assist<45)g+='<text x="'+mp[0]+'" y="'+(mp[1]+26)+'" text-anchor="middle" font-size="9" fill="#ffb37a">comida cara</text>';
      }
    }
    /* trabalhadores indo para a industria */
    if(porTipo.industria&&porTipo.moradia){
      var ia=centro(porTipo.moradia[porTipo.moradia.length-1]),ib=centro(porTipo.industria[0]);
      for(var w=0;w<4;w++)
        g+=andando('M'+ia[0]+','+(ia[1]+9)+' L'+ib[0]+','+(ib[1]+11)+' L'+ia[0]+','+(ia[1]+9),'#6b7a86',18+w*3,.9);
    }
    /* idosos na praca (demografia) */
    var nOld=2;try{nOld=clamp(Math.round(demStats().s65*26),1,6)}catch(e){}
    for(var o=0;o<nOld;o++)
      g+=pessoa(pc[0]-20+o*8,pc[1]+24,'#8a8f96',.82,'<circle cx="0" cy="-10.4" r="2.5" fill="#e8e8e8"/>');
    /* carros na avenida da ponte */
    if(!reduz)for(var car=0;car<3;car++)
      g+='<g><rect x="-8" y="-4" width="16" height="6" rx="3" fill="'+['#d9534f','#4f9bc9','#e3ab3c'][car]+'"/><rect x="-4" y="-7" width="8" height="4" rx="2" fill="#dfe9ee"/>'+
        '<animateMotion dur="'+(11+car*4)+'s" repeatCount="indefinite" path="M40,238 Q200,214 360,234 L40,238"/></g>';
    return g+'</g>';
  }
  function injectLife(){
    try{
      if(!S||!S.mesaOpen)return;
      var svgs=document.querySelectorAll('.tn-stage #cidade-viva svg,.ms-panel.cod:not(.tn-hide) #cidade-viva svg');
      svgs.forEach(function(svg){
        if(svg.closest('.tn-stage')){svg.setAttribute('viewBox','0 0 400 262');svg.setAttribute('preserveAspectRatio','xMidYMid meet')}
        if(svg.querySelector('.tn-life'))return;
        var u=ufOf(S.uf||'SP');if(!u)return;
        var tmp=document.createElementNS('http://www.w3.org/2000/svg','g');
        tmp.innerHTML=vidaHtml(u);
        var life=tmp.firstChild;if(life)svg.appendChild(life);
        if(document.hidden&&svg.pauseAnimations)svg.pauseAnimations();
      });
    }catch(e){}
  }
  document.addEventListener('visibilitychange',function(){
    document.querySelectorAll('#cidade-viva svg').forEach(function(svg){
      try{if(document.hidden)svg.pauseAnimations();else svg.unpauseAnimations()}catch(e){}
    });
  });

  /* ---------- consequencia evidente na cidade/mapa ---------- */
  var tnFx=null;
  function marcaFx(sig,key,txt,bom){
    tnFx={sig:sig,key:key,txt:txt,bom:bom,ate:Date.now()+6500};
  }
  try{
    var _cvBuild=A.cvBuild;
    A.cvBuild=function(sig){
      var c=S.cidade&&S.cidade[sig],key=c&&c.sel,tipo=c&&c.tipo;
      var r=_cvBuild.apply(this,arguments);
      try{if(key&&S.cidade[sig].lotes[key])marcaFx(sig,key,'✨ Novo prédio: o bairro reagiu',true)}catch(e){}
      return r;
    };
    var _cvDemo=A.cvDemo;
    A.cvDemo=function(sig){
      var c=S.cidade&&S.cidade[sig],key=c&&c.sel;
      var r=_cvDemo.apply(this,arguments);
      try{if(key&&!(S.cidade[sig].lotes[key]))marcaFx(sig,key,'Demolido: o bairro sentiu',false)}catch(e){}
      return r;
    };
    var _cvLot=A.cvLot;
    A.cvLot=function(arg){
      var p=String(arg).split('|'),c=S.cidade&&S.cidade[p[0]];
      var de=c&&c.sel,moveu=de&&de!==p[1]&&c.lotes[de]&&!c.lotes[p[1]];
      var r=_cvLot.apply(this,arguments);
      try{if(moveu&&S.cidade[p[0]].lotes[p[1]])marcaFx(p[0],p[1],'Prédio reorganizado: nova posição, novo efeito',true)}catch(e){}
      return r;
    };
  }catch(e){}
  function injectFx(){
    try{
      if(!tnFx||Date.now()>tnFx.ate)return;
      var svg=document.querySelector('.tn-stage #cidade-viva svg,.ms-panel.cod:not(.tn-hide) #cidade-viva svg');
      if(!svg||svg.querySelector('.tn-fx'))return;
      var c=centro(tnFx.key),cor=tnFx.bom?'#7fd6a6':'#ff8a7a';
      var tmp=document.createElementNS('http://www.w3.org/2000/svg','g');
      tmp.innerHTML='<g class="tn-fx" style="pointer-events:none">'+
        '<ellipse cx="'+c[0]+'" cy="'+(c[1]+6)+'" rx="30" ry="13" fill="none" stroke="'+cor+'" stroke-width="2.4">'+
        (reduz?'':'<animate attributeName="rx" values="16;34;16" dur="1.6s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;.35;1" dur="1.6s" repeatCount="indefinite"/>')+'</ellipse>'+
        '<text x="'+c[0]+'" y="'+(c[1]-34)+'" text-anchor="middle" font-size="11" font-weight="700" fill="'+cor+'" stroke="#0a1419" stroke-width="3" paint-order="stroke">'+tnFx.txt+'</text></g>';
      if(tmp.firstChild)svg.appendChild(tmp.firstChild);
    }catch(e){}
  }
  /* decisao importante: pulso no mapa quando o efeito aparece */
  var fxVisto='';
  function pulsoDecisao(){
    try{
      var el=document.getElementById('ms-fx');
      if(!el||el.style.display==='none'||!el.textContent)return;
      if(el.textContent===fxVisto)return;fxVisto=el.textContent;
      document.body.classList.add('tn-fx-on');clearTimeout(pulsoDecisao._t);pulsoDecisao._t=setTimeout(function(){document.body.classList.remove('tn-fx-on')},7200);
      var map=document.querySelector('.ms .ms-map,.ms .tn-stage');
      if(map&&!reduz){map.classList.remove('tn-pulse');void map.offsetWidth;map.classList.add('tn-pulse')}
    }catch(e){}
  }


  /* continuar jogo salvo visivel na tela inicial (save preservado) */
  try{
    var _vsTn=viewSetup;
    viewSetup=function(){
      var h=_vsTn.apply(this,arguments);
      try{
        if(!S&&typeof modoSel!=='undefined'&&modoSel==null&&h.indexOf('loadGame')<0){
          var m=saveMeta();
          if(m)h='<div class="panel hi"><b>Jogo salvo</b><p class="small mute" style="margin:4px 0">'+(REGIMES[m.reg]?REGIMES[m.reg].nome:m.reg)+', ano '+m.y+'.</p><button class="pri" data-act="loadGame">Continuar jogo salvo</button></div>'+h;
        }
      }catch(e){}
      return h;
    };
  }catch(e){}
  var _renderTn=render;
  render=function(){_renderTn.apply(this,arguments);injectLife();injectFx();pulsoDecisao()};
  var _uiTn=updUI;
  updUI=function(){_uiTn.apply(this,arguments);pulsoDecisao()};
  render();
})();

/* ===== Mapa novo: relevo 3D elegante (2026-12-24) =====
   Substitui o mapa plano pastel da Mesa pelo canvas 3D com altura,
   sombra projetada, bordas douradas, luz de fim de tarde, oceano
   profundo sem grade e luzes nas capitais. Estados clicaveis,
   camadas e zoom Brasil/Estado/Cidade preservados. */
(function(){
  var reduz=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  var st=document.createElement('style');
  st.textContent=
    '.ms .ms-map{background:radial-gradient(ellipse at 50% 42%,#16404f,#050f16 80%)!important}'+
    '.ms .ms-map #m3d{position:absolute;inset:0;height:auto!important}.ms-map .m3cv{width:100%;height:100%!important;display:block}'+
    '#m3d{height:min(64dvh,580px)}#m3d .m3cv{width:100%;height:100%;display:block;border-radius:12px}'+
    /* card de imprensa compacto: nao cobre o mapa de forma permanente */
    '#ms-fx{width:min(300px,82vw)!important;font-size:12px!important;padding:8px 12px!important}'+'#ms-stack{width:min(218px,62vw)!important;bottom:calc(132px + env(safe-area-inset-bottom,0px))!important}'+
    '#ms-stack .live{max-height:86px!important;overflow:hidden;opacity:.94}'+
    '#ms-stack .post{font-size:10.5px!important;line-height:1.35;padding:4px 0!important}'+
    '@media(min-width:900px){#ms-stack{width:300px!important;bottom:calc(84px + env(safe-area-inset-bottom,0px))!important}}';
  document.head.appendChild(st);

  /* o mapa da Mesa passa a ser o canvas 3D (nao mais o SVG plano) */
  try{ vintMap=function(){ if(S)S.map3d=true; return '<div id="m3d"></div>'; }; }catch(e){}
  try{
    var _mesaMapa=mesaHtml;
    mesaHtml=function(){
      if(S)S.map3d=true;
      var h=_mesaMapa.apply(this,arguments);
      return h.replace(/>Relevo 3D</g,'>Mapa 3D<').replace(/>Mapa antigo</g,'>Mapa 3D<');
    };
  }catch(e){}

  var REG={norte:[46,230,140],nordeste:[255,140,40],centro:[255,205,40],sudeste:[40,210,230],sul:[200,110,255]};
  var BIOMA={norte:[26,92,46],nordeste:[150,104,52],centro:[168,138,62],sudeste:[52,104,58],sul:[74,110,64]};
  function hash(s){var h=0;for(var i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;return h}
  function corEstado(u,m){
    if(m==='reg'||m==='gov'){
      var b=REG[u.reg]||REG.centro,k=.82+((hash(u.sig)%40)/40)*.42;
      return [Math.min(255,b[0]*k),Math.min(255,b[1]*k),Math.min(255,b[2]*k)];
    }
    var c=m3Rgb(ufColor(u,m));
    /* aprofunda e satura a cor da camada (nada de pastel chapado) */
    var mx=Math.max(c[0],c[1],c[2]),mn=Math.min(c[0],c[1],c[2]),mid=(mx+mn)/2;
    return c.map(function(v){return Math.max(18,Math.min(245,mid+(v-mid)*1.45))});
  }
  function shade(c,k){return 'rgb('+Math.min(255,Math.round(c[0]*k))+','+Math.min(255,Math.round(c[1]*k))+','+Math.min(255,Math.round(c[2]*k))+')'}
  function baseEscala(W,H){return Math.min(W/468,H/520)}
  function focar(sig){
    try{
      var G=m3Geo(),g=G[sig];if(!g)return;
      var cv=M3.cv,W=cv&&cv.clientWidth?cv.clientWidth:390,H=cv&&cv.clientHeight?cv.clientHeight:700;
      var zoom=2.3,sc=baseEscala(W,H)*zoom;
      var ya=-.3,cyw=Math.cos(ya),syw=Math.sin(ya),sp=Math.sin(.95),cp=Math.cos(.95);
      var X=g.cx*cyw-g.cy*syw,Z=g.cx*syw+g.cy*cyw;
      M3.cam={yaw:ya,pit:.95,zoom:zoom,px:-X*sc,py:-(-12*cp+Z*sp*1.22)*sc};
    }catch(e){}
  }
  try{
    var _mz=A.mapZoom;
    A.mapZoom=function(v){_mz(v);if(+v===0)M3.cam={yaw:-.3,pit:.95,zoom:1,px:0,py:0};else if(S&&S.uf)focar(S.uf)};
    var _su=A.selUF;
    A.selUF=function(sig){_su(sig);if(sig)focar(sig)};
  }catch(e){}

  /* clique: topo + laterais + proximidade do rotulo da capital */
  m3Pick=function(x,y){
    for(var i=M3.hits.length-1;i>=0;i--){var h=M3.hits[i];
      for(var j=0;j<h.polys.length;j++){var poly=h.polys[j],ins=false;
        for(var a=0,b=poly.length-1;a<poly.length;b=a++){var pa=poly[a],pb=poly[b];
          if((pa[1]>y)!==(pb[1]>y)&&x<(pb[0]-pa[0])*(y-pa[1])/(pb[1]-pa[1])+pa[0])ins=!ins}
        if(ins){try{A.selUF(h.sig)}catch(e){S.uf=h.sig}render();return}}}
    var best=null,bd=26;
    M3.hits.forEach(function(h){if(!h.lab)return;var d=Math.hypot(h.lab[0]-x,h.lab[1]-y);if(d<bd){bd=d;best=h}});
    if(best){try{A.selUF(best.sig)}catch(e){S.uf=best.sig}render()}
  };


  /* paises vizinhos (contornos simplificados em lon/lat, mesma projecao do Brasil) */
  var VIZINHOS=[
    ['Chile',[[-70,-18.3],[-68,-20],[-69.5,-24],[-70,-30],[-73,-37],[-73.5,-44],[-73,-50],[-71,-54],[-74,-50],[-75,-44],[-74,-37],[-71.5,-30],[-70.5,-23]]],
    ['Equador',[[-81,1.2],[-79,1],[-76,-1],[-75,-4],[-80,-5],[-81,-3]]],
    ['Colômbia',[[-77,7],[-75,10.5],[-71.8,10],[-72,7],[-73.5,4],[-70,1.2],[-70,-1],[-73,-4.2],[-76,-1],[-79,1],[-77.5,4]]],
    ['Venezuela',[[-73,12],[-64,10.8],[-61.5,8.5],[-61.8,4.5],[-60,1.2],[-66.8,.8],[-67,1.8],[-70,1.2],[-73.5,4],[-72,7],[-71.8,10]]],
    ['Guiana',[[-61.5,8.5],[-57.5,6],[-57.5,2],[-60,1.2],[-61.8,4.5]]],
    ['Suriname',[[-57.5,6],[-54,5.2],[-54,2.3],[-57.5,2]]],
    ['Guiana Francesa',[[-54,5.2],[-51.8,4.4],[-52,2.2],[-54,2.3]]],
    ['Peru',[[-81,-5],[-80,-5],[-75,-4],[-73,-4.2],[-70,-7.5],[-69.5,-10.5],[-69,-12.5],[-69.6,-17],[-70,-18.3],[-75,-15],[-79,-8]]],
    ['Bolívia',[[-69.6,-17],[-69,-12.5],[-65,-11],[-62,-13],[-58.2,-15.5],[-57.8,-19],[-58.5,-22],[-62,-22],[-65,-22],[-68,-20],[-70,-18.3]]],
    ['Paraguai',[[-58.5,-22],[-57.8,-19],[-55.5,-22.5],[-54.5,-24],[-55,-26.5],[-57.5,-27.5],[-58.5,-25]]],
    ['Argentina',[[-68,-20],[-65,-22],[-62,-22],[-58.5,-22],[-58.5,-25],[-57.5,-27.5],[-55,-29],[-57,-30.5],[-57.5,-34],[-62,-39],[-65,-41],[-65.5,-45],[-67,-50],[-68.5,-54],[-71,-54],[-73,-50],[-73.5,-44],[-73,-37],[-70,-30],[-69.5,-24]]],
    ['Uruguai',[[-57,-30.5],[-53.5,-32.5],[-53,-35],[-56,-35],[-57.5,-34],[-57.5,-31.5]]]
  ];
  function ll(lon,lat){return [(lon+74)*10.2-200,(5.5-lat)*10.5-205.6]}
  var ultimo=0;
  m3Frame=function(t){
    var cv=M3.cv;if(!cv||!cv.isConnected||!S||!S.map3d){M3.on=false;return}
    requestAnimationFrame(m3Frame);
    if(document.hidden)return;
    if(document.body.classList.contains('painel-aberto')){ultimo=t+400;return}
    if(t-ultimo<33)return; /* ~30fps: leve no celular */
    ultimo=t;
    try{
      if(M3.cam){
        var c=M3.cam,k=reduz?1:.14;
        M3.yaw+=(c.yaw-M3.yaw)*k;M3.pit+=(c.pit-M3.pit)*k;M3.zoom+=(c.zoom-M3.zoom)*k;
        M3.px+=(c.px-M3.px)*k;M3.py+=(c.py-M3.py)*k;
        if(Math.abs(c.zoom-M3.zoom)<.01&&Math.abs(c.px-M3.px)<1)M3.cam=null;
      }
    }catch(e){}
    var dpr=Math.min(2,window.devicePixelRatio||1),W=cv.clientWidth,H=cv.clientHeight;if(!W||!H)return;
    if(cv.width!==Math.round(W*dpr)||cv.height!==Math.round(H*dpr)){cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr)}
    var ctx=cv.getContext('2d');ctx.setTransform(dpr,0,0,dpr,0,0);
    var G=m3Geo(),m=S.ufMode||'reg';
    var sc=baseEscala(W,H)*M3.zoom,cx=W/2+M3.px,cy=(H>W?H*.55:H/2)+M3.py;
    var cyw=Math.cos(M3.yaw),syw=Math.sin(M3.yaw),sp=Math.sin(M3.pit),cp=Math.cos(M3.pit);
    function P(x,z,y){var X=x*cyw-z*syw,Z=x*syw+z*cyw;return [cx+X*sc,cy+(-(y*cp)+Z*sp*1.22)*sc]}

    /* mar realista: profundidade, plataforma costeira, reflexo do sol */
    var bg=ctx.createRadialGradient(W*.58,H*.4,30,W/2,H*.52,Math.max(W,H)*.92);
    bg.addColorStop(0,'#1b5a72');bg.addColorStop(.38,'#11455e');bg.addColorStop(.72,'#0a2c42');bg.addColorStop(1,'#04121f');
    ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
    /* brilho quente do fim de tarde sobre a agua */
    var glow=ctx.createRadialGradient(cx+W*.22,cy-H*.18,10,cx+W*.22,cy-H*.18,Math.min(W,H)*.75);
    glow.addColorStop(0,'rgba(255,190,90,.22)');glow.addColorStop(1,'rgba(255,190,90,0)');
    ctx.fillStyle=glow;ctx.fillRect(0,0,W,H);
    /* reflexo do sol no Atlantico: faiscas animadas */
    if(!reduz){
      for(var fi=0;fi<46;fi++){
        var fx=W*.66+((fi*53)%97)/97*W*.3, fy=H*.18+((fi*71)%89)/89*H*.62;
        var fa=.1+.22*Math.abs(Math.sin(t/700+fi*1.7));
        ctx.strokeStyle='rgba(255,220,150,'+fa+')';ctx.lineWidth=1.4;
        ctx.beginPath();ctx.moveTo(fx,fy);ctx.lineTo(fx+5+((fi*7)%9),fy);ctx.stroke();
      }
    }
    /* ondulacao do mar */
    ctx.lineWidth=1.1;
    for(var wi=0;wi<11;wi++){
      ctx.strokeStyle='rgba(150,210,230,'+(.04+.03*(wi%3))+')';
      ctx.beginPath();
      var wy=H*(.08+wi*.085),ph=reduz?0:Math.sin(t/2600+wi)*5;
      for(var wx=-20;wx<=W+20;wx+=22){var yy=wy+Math.sin(wx/80+wi*1.7)*4.5+ph;wx===-20?ctx.moveTo(wx,yy):ctx.lineTo(wx,yy)}
      ctx.stroke();
    }
    /* paises vizinhos: silhuetas discretas, Brasil protagonista */
    VIZINHOS.forEach(function(vz){
      var pts=vz[1].map(function(q){var g=ll(q[0],q[1]);return P(g[0],g[1],0)});
      /* sombra suave no mar */
      ctx.beginPath();pts.forEach(function(q,i){i?ctx.lineTo(q[0]+5,q[1]+8):ctx.moveTo(q[0]+5,q[1]+8)});ctx.closePath();
      ctx.fillStyle='rgba(0,0,0,.35)';ctx.fill();
      /* laterais baixas */
      var ptsT=vz[1].map(function(q){var g=ll(q[0],q[1]);return P(g[0],g[1],2.2)});
      ctx.beginPath();pts.forEach(function(q,i){i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1])});
      for(var bi=ptsT.length-1;bi>=0;bi--)ctx.lineTo(ptsT[bi][0],ptsT[bi][1]);
      ctx.closePath();ctx.fillStyle='#1c2f26';ctx.fill();
      /* topo apagado com gradiente */
      var vg2=ctx.createLinearGradient(0,0,W,H);
      vg2.addColorStop(0,'#3d6b3a');vg2.addColorStop(.55,'#2c552f');vg2.addColorStop(1,'#6b5a34');
      ctx.beginPath();ptsT.forEach(function(q,i){i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1])});ctx.closePath();
      ctx.fillStyle=vg2;ctx.fill();
      ctx.strokeStyle='rgba(220,190,120,.28)';ctx.lineWidth=.9;ctx.stroke();
      /* nome discreto */
      if(M3.zoom<1.7&&!(W<600&&['Guiana','Suriname','Guiana Francesa'].indexOf(vz[0])>=0)){
        var mx=0,my=0;ptsT.forEach(function(q){mx+=q[0];my+=q[1]});mx/=ptsT.length;my/=ptsT.length;
        if(mx>14&&mx<W-14&&my>14&&my<H-40){
          ctx.save();ctx.font='600 8.5px Georgia,serif';ctx.textAlign='center';
          ctx.fillStyle='rgba(225,235,215,.5)';
          ctx.fillText(vz[0].toUpperCase(),mx,my);ctx.restore();
        }
      }
    });
    /* plataforma costeira: halo turquesa sob o Brasil */
    ctx.save();ctx.shadowColor='rgba(70,190,205,.55)';ctx.shadowBlur=26;
    ctx.beginPath();
    Object.keys(G).forEach(function(k){G[k].rings.forEach(function(r){r.forEach(function(p,i){var q=P(p[0],p[1],0);i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1])});ctx.closePath()})});
    ctx.fillStyle='rgba(46,130,150,.5)';ctx.fill();ctx.restore();
    /* espuma na costa */
    ctx.save();ctx.strokeStyle='rgba(225,248,255,.34)';ctx.lineWidth=1.3;
    if(ctx.setLineDash)ctx.setLineDash([5,7]);
    ctx.lineDashOffset=reduz?0:-(t/90)%12;
    ctx.beginPath();
    Object.keys(G).forEach(function(k){G[k].rings.forEach(function(r){r.forEach(function(p,i){var q=P(p[0],p[1],.6);i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1])});ctx.closePath()})});
    ctx.stroke();ctx.restore();
    /* rotulos dos oceanos + rosa dos ventos */
    ctx.save();ctx.fillStyle='rgba(185,225,240,.5)';ctx.font='italic 13px Georgia,serif';ctx.textAlign='center';
    ctx.translate(W*.88,H*.6);ctx.rotate(-.5);ctx.fillText('Oceano Atlântico',0,0);ctx.restore();
    ctx.save();ctx.fillStyle='rgba(185,225,240,.38)';ctx.font='italic 11px Georgia,serif';ctx.textAlign='center';
    ctx.translate(W*.1,H*.34);ctx.rotate(-.35);ctx.fillText('Oceano Pacífico',0,0);ctx.restore();
    ctx.save();ctx.translate(W-42,H-118);ctx.strokeStyle='rgba(227,171,60,.55)';ctx.fillStyle='rgba(227,171,60,.75)';
    ctx.beginPath();ctx.arc(0,0,17,0,6.3);ctx.stroke();ctx.beginPath();ctx.arc(0,0,11,0,6.3);ctx.stroke();
    ctx.beginPath();ctx.moveTo(0,-23);ctx.lineTo(4,0);ctx.lineTo(0,23);ctx.lineTo(-4,0);ctx.closePath();ctx.fill();
    ctx.font='700 10px Georgia,serif';ctx.textAlign='center';ctx.fillText('N',0,-28);ctx.restore();

    var order=S.ufs.filter(function(u){return G[u.sig]}).map(function(u){
      var g=G[u.sig],Z=g.cx*syw+g.cy*cyw;return {u:u,g:g,near:Z};
    }).sort(function(a,b){return a.near-b.near});
    M3.hits=[];var L=[.62,.78];

    /* sombra projetada do continente */
    order.forEach(function(o){
      var g=o.g;ctx.beginPath();
      g.rings.forEach(function(r){r.forEach(function(p,i){var q=P(p[0],p[1],0);i?ctx.lineTo(q[0]+7,q[1]+12):ctx.moveTo(q[0]+7,q[1]+12)});ctx.closePath()});
      ctx.fillStyle='rgba(0,0,0,.42)';ctx.fill();
    });

    order.forEach(function(o){
      var u=o.u,g=o.g;
      var tgt=M3.relief?6+clamp((m==='reg'||m==='gov')?ufVal(u,'dens'):ufVal(u,m),0,100)*.16:4;
      M3.h[u.sig]=(M3.h[u.sig]==null?tgt:M3.h[u.sig]+(tgt-M3.h[u.sig])*(reduz?1:.14));
      var h=M3.h[u.sig],col=corEstado(u,m),sel=S.uf===u.sig,polys=[];
      /* laterais com luz quente */
      g.rings.forEach(function(r){
        var es=[];
        for(var i=0;i<r.length;i++){
          var p=r[i],q=r[(i+1)%r.length],dx=q[0]-p[0],dz=q[1]-p[1],l=Math.hypot(dx,dz)||1;
          var nx=dz/l*r.sgn,nz=-dx/l*r.sgn,rz=nx*syw+nz*cyw;
          if(rz*cp<.02)continue;
          es.push({p:p,q:q,k:.34+.5*Math.max(0,nx*L[0]+nz*L[1]),d:((p[0]+q[0])*syw+(p[1]+q[1])*cyw)/2});
        }
        es.sort(function(a,b){return a.d-b.d});
        es.forEach(function(e){
          var a=P(e.p[0],e.p[1],0),b=P(e.q[0],e.q[1],0),cc=P(e.q[0],e.q[1],h),d=P(e.p[0],e.p[1],h);
          var f=shade(col,e.k);ctx.fillStyle=f;ctx.strokeStyle=f;ctx.lineWidth=.7;
          ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.lineTo(cc[0],cc[1]);ctx.lineTo(d[0],d[1]);ctx.closePath();ctx.fill();ctx.stroke();
          polys.push([a,b,cc,d]);
        });
      });
      /* topo com gradiente de fim de tarde + textura sutil */
      var topo=P(g.cx-70,g.cy-70,h),base=P(g.cx+70,g.cy+70,h);
      var terr=BIOMA[u.reg]||BIOMA.centro;
      var grad=ctx.createLinearGradient(topo[0],topo[1],base[0],base[1]);
      grad.addColorStop(0,shade(terr,sel?1.45:1.28));grad.addColorStop(.55,shade(terr,sel?1.18:1.02));grad.addColorStop(1,shade(terr,.66));
      ctx.beginPath();
      g.rings.forEach(function(r){
        var pl=[];r.forEach(function(p,i){var q=P(p[0],p[1],h);pl.push(q);i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1])});
        ctx.closePath();polys.push(pl);
      });
      ctx.fillStyle=grad;ctx.fill();
      ctx.save();ctx.clip();
      var seed=hash(u.sig);
      for(var s2=0;s2<34;s2++){
        seed=(seed*1664525+1013904223)>>>0;var rx=(seed%1000)/1000;
        seed=(seed*1664525+1013904223)>>>0;var ry=(seed%1000)/1000;
        var pt=P(g.cx+(rx-.5)*90,g.cy+(ry-.5)*90,h);
        ctx.fillStyle=s2%2?'rgba(255,240,200,.07)':'rgba(0,0,0,.10)';
        ctx.beginPath();ctx.arc(pt[0],pt[1],1.6+rx*2.4,0,6.3);ctx.fill();
      }
      ctx.restore();
      /* veu neon translucido: divisao clara, territorio visivel atraves */
      ctx.beginPath();
      g.rings.forEach(function(r){r.forEach(function(p,i){var q=P(p[0],p[1],h);i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1])});ctx.closePath()});
      ctx.fillStyle='rgba('+Math.round(col[0])+','+Math.round(col[1])+','+Math.round(col[2])+','+(sel?.34:.19)+')';ctx.fill();
      /* borda neon luminosa */
      ctx.beginPath();
      g.rings.forEach(function(r){r.forEach(function(p,i){var q=P(p[0],p[1],h);i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1])});ctx.closePath()});
      var neon='rgb('+Math.round(col[0])+','+Math.round(col[1])+','+Math.round(col[2])+')';
      ctx.save();ctx.shadowColor=neon;ctx.shadowBlur=sel?16:8;
      ctx.strokeStyle=sel?'#ffffff':neon;ctx.lineWidth=sel?2.4:1.5;ctx.stroke();ctx.restore()
      /* capital: luz dourada */
      var cap=P(g.gx,g.gy,h+3),pulso=reduz?.8:.65+.35*Math.sin(t/420);
      var gr=ctx.createRadialGradient(cap[0],cap[1],0,cap[0],cap[1],11*pulso);
      gr.addColorStop(0,'rgba(255,224,140,.95)');gr.addColorStop(1,'rgba(255,224,140,0)');
      ctx.fillStyle=gr;ctx.beginPath();ctx.arc(cap[0],cap[1],11*pulso,0,6.3);ctx.fill();
      ctx.fillStyle='#fff3c4';ctx.beginPath();ctx.arc(cap[0],cap[1],sel?2.6:1.8,0,6.3);ctx.fill();
      /* protesto */
      var mood=100;try{mood=ufVal(u,'pop')}catch(e){}
      if(mood<35){
        ctx.fillStyle='rgba(230,60,50,'+(reduz?.35:.3+.18*Math.sin(t/220))+')';
        ctx.beginPath();ctx.arc(cap[0],cap[1],9+3*Math.sin(reduz?0:t/220),0,6.3);ctx.fill();
      }
      if(M3.zoom>=1.3&&typeof m3Build==='function')try{m3Build(ctx,P,u,g,h,t,{cyw:cyw,syw:syw,cp:cp,L:L,sc:sc})}catch(e){}
      g.top=P(g.gx,g.gy,h+9);
      M3.hits.push({sig:u.sig,polys:polys,lab:g.top});
    });

    /* rios e nuvens: leitura de satelite sobre o terreno */
    var RIOS=[[[-70,-4.2],[-66,-3.4],[-62,-3.1],[-58,-2.6],[-54,-2.2],[-50,-1.4],[-46,-2.2],[-43,-2.6]],
      [[-58,-8],[-62,-6],[-66,-4.6],[-70,-4.2]],[[-50,-6],[-52,-3.4],[-54,-2.2]],
      [[-44,-18],[-42,-13],[-40,-10.5],[-38,-9.5],[-36.5,-9]],[[-52,-22],[-55,-25],[-58,-29],[-57,-33]]];
    RIOS.forEach(function(rio){
      ctx.save();ctx.strokeStyle='rgba(90,200,240,.75)';ctx.lineWidth=Math.max(1.2,2.2*M3.zoom);
      ctx.shadowColor='rgba(90,200,240,.8)';ctx.shadowBlur=5;ctx.lineCap='round';ctx.beginPath();
      rio.forEach(function(q,i){var g2=ll(q[0],q[1]),pt2=P(g2[0],g2[1],16);i?ctx.lineTo(pt2[0],pt2[1]):ctx.moveTo(pt2[0],pt2[1])});
      ctx.stroke();ctx.restore();
    });
    if(M3.zoom<1.7)for(var nu=0;nu<7;nu++){
      var nx=((nu*173+(reduz?0:t/90))%(W+180))-90,ny=H*(.12+((nu*37)%60)/100);
      ctx.save();ctx.fillStyle='rgba(255,255,255,.10)';
      for(var nb=0;nb<4;nb++){ctx.beginPath();ctx.ellipse(nx+nb*16-24,ny+((nb*7)%9)-4,26-nb*3,7.5,0,0,6.3);ctx.fill()}
      ctx.restore();
    }
    /* siglas legiveis com medalhao dourado */
    ctx.textAlign='center';ctx.textBaseline='middle';
    order.forEach(function(o){
      var u=o.u,g=o.g;if(!g.top)return;
      var sm=['SE','AL','PB','RN','DF','PE','ES','RJ'].indexOf(u.sig)>=0;
      if(sm&&M3.zoom<1.15&&W<520)return;
      var sel=S.uf===u.sig,r=sel?11:9.5;
      ctx.beginPath();ctx.arc(g.top[0],g.top[1]+1.5,r,0,6.3);ctx.fillStyle='rgba(0,0,0,.45)';ctx.fill();
      var mg=ctx.createRadialGradient(g.top[0]-3,g.top[1]-4,1,g.top[0],g.top[1],r);
      mg.addColorStop(0,'#f6dd8e');mg.addColorStop(1,'#a8791f');
      ctx.beginPath();ctx.arc(g.top[0],g.top[1],r,0,6.3);ctx.fillStyle=mg;ctx.fill();
      ctx.strokeStyle=sel?'#fff3c4':'#3a2410';ctx.lineWidth=sel?2:1.1;ctx.stroke();
      ctx.font='700 '+(sel?8.5:7.5)+'px Georgia,serif';ctx.fillStyle='#2a1a0a';
      ctx.fillText(u.sig,g.top[0],g.top[1]+.5);
    });
    ctx.textBaseline='alphabetic';
    /* legenda discreta */
    ctx.textAlign='left';ctx.font='11px Georgia,serif';ctx.fillStyle='rgba(240,225,190,.72)';
    var ln=(UFLAYERS.find(function(x){return x[0]===m})||[0,m])[1];
    ctx.fillText('Camada: '+ln+' · altura = valor'+(M3.relief?'':' (relevo desligado)'),10,H-132);
    /* vinheta */
    var vg=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*.45,W/2,H/2,Math.max(W,H)*.78);
    vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(2,8,12,.55)');
    ctx.fillStyle=vg;ctx.fillRect(0,0,W,H);
  };
  render();
})();

/* ===== Cidade real em tela cheia + mapa com vizinhos (2026-12-24) =====
   Pedido do Fagner com prints: cidade mais real ocupando a tela toda
   do celular, na escala de uma cidade de verdade com detalhes, sem
   titulo/botoes cortados. Substitui a maquete 5x4 vazia por uma
   cidade densa em retrato (predios, ruas, carros, rio, ponte, gente),
   mantendo lotes clicaveis, posicao importando, custos e efeitos. */
(function(){
  var reduz=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  var TW=64,TH=32,OX=200,OY=148;
  function pt(x,y){return [OX+(x-y)*TW/2,OY+(x+y)*TH/2]}
  function centro(key){var p=key.split(',').map(Number);return pt(p[0]+.5,p[1]+.5)}
  function hash(s){var h=7;for(var i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;return h}
  function rng(seed){var s=seed>>>0;return function(){s=(s*1664525+1013904223)>>>0;return s/4294967296}}
  var CORES=['#3b6ea5','#8a3b3b','#356b4a','#a8791f','#5b4a8a','#c25e7a','#2a7a8a','#d8d2c4'];
  var PALETAS=[['#8fb6c9','#5d8296','#33566e'],['#c9b18f','#9a7d55','#6e5638'],['#a8c6a2','#71916a','#47663f'],
    ['#c98f7a','#9a6350','#6e4234'],['#9aa7c9','#68779c','#44506e'],['#d9c9a8','#b09a6e','#7a683f'],
    ['#7fb6d9','#4a7d9c','#33566e'],['#b8b0a4','#8a8274','#5d564a']];

  function caixa(cx,cy,w,d,h,pal,luz,rand,janelas){
    var t0=[cx,cy-h-d],t1=[cx+w,cy-h],t2=[cx,cy-h+d],t3=[cx-w,cy-h];
    var f2=[cx,cy+d],f1=[cx+w,cy],f3=[cx-w,cy];
    var s='<polygon points="'+t3+' '+t2+' '+f2+' '+f3+'" fill="'+pal[1]+'"/>';
    s+='<polygon points="'+t1+' '+t2+' '+f2+' '+f1+'" fill="'+pal[0]+'"/>';
    s+='<polygon points="'+t0+' '+t1+' '+t2+' '+t3+'" fill="'+pal[2]+'" stroke="rgba(255,214,110,.35)" stroke-width=".7"/>';
    if(janelas!==false){
      var cols=Math.max(1,Math.round(w/9)),rows=Math.max(1,Math.floor(h/11));
      for(var i=0;i<cols;i++)for(var j=0;j<rows;j++){
        if(rand()<.42)continue;
        var wx=cx+3+i*(w-6)/cols,wy=cy-h+5+j*10;
        if(wy>cy-4)continue;
        s+='<rect x="'+wx.toFixed(1)+'" y="'+wy.toFixed(1)+'" width="3.4" height="4.4" fill="#ffd97a" opacity="'+(luz*(0.5+rand()*.5)).toFixed(2)+'"/>';
        var lx=cx-w+3+i*(w-6)/cols;
        if(rand()>.5)s+='<rect x="'+lx.toFixed(1)+'" y="'+(wy+2).toFixed(1)+'" width="3.4" height="4.4" fill="#ffd97a" opacity="'+(luz*.7).toFixed(2)+'"/>';
      }
    }
    return s;
  }
  function arvore(x,y,esc){
    return '<g transform="translate('+x+','+y+') scale('+(esc||1)+')"><rect x="-1.2" y="-6" width="2.4" height="7" fill="#5a3c1c"/>'+
      '<circle cx="0" cy="-11" r="7" fill="#2f7d4a"/><circle cx="-5" cy="-7" r="5" fill="#3c9959"/><circle cx="5" cy="-7" r="5" fill="#27703f"/></g>';
  }
  function pessoa(x,y,cor,esc,extra){
    return '<g transform="translate('+x+','+y+') scale('+(esc||1)+')">'+
      '<ellipse cx="0" cy="1" rx="3.4" ry="1.2" fill="rgba(0,0,0,.4)"/>'+
      '<rect x="-2.6" y="-7.6" width="5.2" height="7.6" rx="2.2" fill="'+cor+'"/>'+
      '<circle cx="0" cy="-10.2" r="2.7" fill="#f0c9a0"/>'+(extra||'')+'</g>';
  }
  function andando(path,cor,dur,esc,extra,ini){
    if(reduz)return '';
    return '<g><g transform="scale('+(esc||1)+')"><ellipse cx="0" cy="1" rx="3.4" ry="1.2" fill="rgba(0,0,0,.4)"/>'+
      '<rect x="-2.6" y="-7.6" width="5.2" height="7.6" rx="2.2" fill="'+cor+'"/><circle cx="0" cy="-10.2" r="2.7" fill="#f0c9a0"/>'+(extra||'')+'</g>'+
      '<animateMotion dur="'+dur+'s" begin="-'+(ini||0)+'s" repeatCount="indefinite" path="'+path+'"/></g>';
  }
  function carro(path,cor,dur,ini){
    if(reduz)return '';
    return '<g><ellipse cx="0" cy="3" rx="11" ry="3" fill="rgba(0,0,0,.4)"/>'+
      '<rect x="-11" y="-5" width="22" height="7" rx="3.4" fill="'+cor+'"/>'+
      '<rect x="-6" y="-9.4" width="12" height="5.4" rx="2.6" fill="#dfe9ee"/>'+
      '<circle cx="-6.4" cy="2.4" r="2.4" fill="#14181c"/><circle cx="6.4" cy="2.4" r="2.4" fill="#14181c"/>'+
      '<circle cx="10.6" cy="-2" r="1.5" fill="#ffe9a8"/>'+
      '<animateMotion dur="'+dur+'s" begin="-'+(ini||0)+'s" repeatCount="indefinite" rotate="auto" path="'+path+'"/></g>';
  }

  var TIPOS_VIS={
    escola:{pal:['#e8c98a','#b8934a','#c7503c'],h:30,ic:'🏫'},
    hospital:{pal:['#f2f5f3','#b9c8c2','#d9534f'],h:52,ic:'🏥'},
    moradia:{pal:['#8fc3e2','#5d8dab','#33566e'],h:58,ic:'🏠'},
    mercado:{pal:['#a5d8b2','#6aa87a','#2f6b45'],h:26,ic:'🛒'},
    parque:{pal:['#58b88a','#35785a','#7fd6a8'],h:8,ic:'🌳'},
    industria:{pal:['#c9a37e','#8a6a48','#6e5638'],h:34,ic:'🏭'}
  };

  function predioLote(tipo,cx,cy,u,mood,crise,rand){
    var T=TIPOS_VIS[tipo],luz=crise?.16:clamp(mood/100,.3,1);
    var vigor=tipo==='escola'?u.edu:tipo==='hospital'?u.sau:tipo==='industria'?u.ind:mood;
    var h=T.h*(0.8+clamp(vigor,0,100)/100*.45);
    var s='';
    if(tipo==='parque'){
      s+='<polygon points="'+(cx-30)+','+cy+' '+cx+','+(cy-15)+' '+(cx+30)+','+cy+' '+cx+','+(cy+15)+'" fill="#2c6b45"/>';
      s+=arvore(cx-14,cy-2,1.15)+arvore(cx+12,cy-6,1.3)+arvore(cx+2,cy+8,1)+arvore(cx-4,cy-12,.9);
      s+='<ellipse cx="'+cx+'" cy="'+(cy+3)+'" rx="9" ry="4" fill="#3f8fb5"/><ellipse cx="'+cx+'" cy="'+(cy+2)+'" rx="5" ry="2.2" fill="#7fc6dd"/>';
      s+='<rect x="'+(cx-20)+'" y="'+(cy+7)+'" width="12" height="3" rx="1.4" fill="#7a5230"/>';
    }else if(tipo==='moradia'){
      s+=caixa(cx-13,cy+4,13,7,h*.72,T.pal,luz,rand);
      s+=caixa(cx+12,cy+2,15,8,h,T.pal,luz,rand);
      s+=arvore(cx-26,cy+10,.9)+arvore(cx+27,cy+8,.85);
    }else if(tipo==='escola'){
      s+=caixa(cx,cy,26,13,h,T.pal,luz,rand);
      s+='<polygon points="'+(cx-30)+','+(cy+13)+' '+cx+','+(cy+1)+' '+(cx+16)+','+(cy+9)+' '+(cx-14)+','+(cy+21)+'" fill="#3c9959" opacity=".85"/>';
      s+='<rect x="'+(cx-1)+'" y="'+(cy-h-26)+'" width="2" height="18" fill="#d8d2c4"/>'+
         '<polygon points="'+(cx+1)+','+(cy-h-26)+' '+(cx+13)+','+(cy-h-22)+' '+(cx+1)+','+(cy-h-18)+'" fill="#2f9e5f"/>';
    }else if(tipo==='hospital'){
      s+=caixa(cx,cy,20,11,h,T.pal,luz,rand);
      s+=caixa(cx-22,cy+8,12,7,h*.45,['#e2eae6','#aebdb6','#8a9a92'],luz,rand);
      var hy=cy-h-2;
      s+='<rect x="'+(cx-2.4)+'" y="'+(hy-9)+'" width="4.8" height="13" fill="#d9534f"/><rect x="'+(cx-6.4)+'" y="'+(hy-5)+'" width="12.8" height="4.8" fill="#d9534f"/>';
    }else if(tipo==='mercado'){
      s+=caixa(cx,cy,27,14,h,T.pal,luz,rand);
      for(var i=0;i<6;i++)
        s+='<polygon points="'+(cx-27+i*9)+','+(cy+2)+' '+(cx-18+i*9)+','+(cy+2)+' '+(cx-14+i*9)+','+(cy+9)+' '+(cx-23+i*9)+','+(cy+9)+'" fill="'+(i%2?'#e8b34b':'#c7503c')+'"/>';
      if(crise)s+='<text x="'+cx+'" y="'+(cy+22)+'" text-anchor="middle" font-size="11" font-weight="700" fill="#ff8a7a">✕ fechado</text>';
    }else if(tipo==='industria'){
      s+=caixa(cx-4,cy,24,13,h,T.pal,luz,rand);
      s+='<rect x="'+(cx+14)+'" y="'+(cy-h-26)+'" width="7" height="34" fill="#7a5a3a"/><rect x="'+(cx+14)+'" y="'+(cy-h-29)+'" width="7" height="4" fill="#c7503c"/>';
      s+='<rect x="'+(cx+24)+'" y="'+(cy-h-18)+'" width="6" height="26" fill="#8a6a48"/>';
      if(!reduz)for(var f=0;f<3;f++)
        s+='<circle cx="'+(cx+17.5)+'" cy="'+(cy-h-32)+'" r="4" fill="rgba(220,225,228,.5)">'+
           '<animate attributeName="cy" values="'+(cy-h-32)+';'+(cy-h-58)+'" dur="'+(3.4+f)+'s" begin="-'+(f*1.3)+'s" repeatCount="indefinite"/>'+
           '<animate attributeName="r" values="3.4;8" dur="'+(3.4+f)+'s" begin="-'+(f*1.3)+'s" repeatCount="indefinite"/>'+
           '<animate attributeName="opacity" values=".55;0" dur="'+(3.4+f)+'s" begin="-'+(f*1.3)+'s" repeatCount="indefinite"/></circle>';
    }
    s+='<text x="'+cx+'" y="'+(cy-h-16)+'" text-anchor="middle" font-size="15" style="pointer-events:none">'+T.ic+'</text>';
    return s;
  }

  function cidadeRealSvg(u){
    var c=(S.cidade&&S.cidade[u.sig])||{lotes:{},sel:null};
    var mood=50;try{mood=ufMood(u)}catch(e){}
    var crise=mood<35,luz=crise?.16:clamp(mood/100,.3,1);
    var rand=rng(hash(u.sig+'cidade'));
    var s='<svg class="cidade-real" viewBox="0 0 400 620" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Cidade de '+u.cap+'" style="width:100%;height:100%;display:block">';
    s+='<defs>'+
      '<linearGradient id="crCeu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a4a5e"/><stop offset=".42" stop-color="#17303e"/><stop offset="1" stop-color="#0a1a24"/></linearGradient>'+
      '<radialGradient id="crSol" cx=".78" cy=".1" r=".55"><stop offset="0" stop-color="rgba(255,196,96,.5)"/><stop offset="1" stop-color="rgba(255,196,96,0)"/></radialGradient>'+
      '<linearGradient id="crRio" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d5a78"/><stop offset="1" stop-color="#0d2f47"/></linearGradient>'+
      '</defs>';
    s+='<rect width="400" height="620" fill="url(#crCeu)"/><rect width="400" height="620" fill="url(#crSol)"/>';
    /* skyline distante */
    var sky='';
    for(var bx=-10;bx<410;bx+=16+rand()*14){
      var bh=34+rand()*86,bw=13+rand()*17;
      sky+='<rect x="'+bx.toFixed(0)+'" y="'+(168-bh).toFixed(0)+'" width="'+bw.toFixed(0)+'" height="'+bh.toFixed(0)+'" fill="rgba(16,36,48,.82)"/>';
      for(var wy=0;wy<bh-12;wy+=11)if(rand()>.55)
        sky+='<rect x="'+(bx+3+rand()*(bw-7)).toFixed(0)+'" y="'+(160-bh+wy).toFixed(0)+'" width="2.6" height="3.6" fill="#ffd97a" opacity="'+(luz*.75).toFixed(2)+'"/>';
    }
    s+=sky;
    /* chao da cidade (plano isometrico estendido, vaza das bordas) */
    var g0=pt(-3.4,-3.4),g1=pt(8.4,-3.4),g2=pt(8.4,7.4),g3=pt(-3.4,7.4);
    s+='<polygon points="'+g0+' '+g1+' '+g2+' '+g3+'" fill="#274435"/>';
    /* quarteiroes e ruas */
    for(var gx=-3;gx<=8;gx++){
      var a=pt(gx,-3.4),b=pt(gx,7.4);
      s+='<line x1="'+a[0]+'" y1="'+a[1]+'" x2="'+b[0]+'" y2="'+b[1]+'" stroke="#3a4650" stroke-width="9"/>';
      s+='<line x1="'+a[0]+'" y1="'+a[1]+'" x2="'+b[0]+'" y2="'+b[1]+'" stroke="rgba(255,230,160,.4)" stroke-width="1" stroke-dasharray="6 7"/>';
    }
    for(var gy=-3;gy<=7;gy++){
      var a2=pt(-3.4,gy),b2=pt(8.4,gy);
      s+='<line x1="'+a2[0]+'" y1="'+a2[1]+'" x2="'+b2[0]+'" y2="'+b2[1]+'" stroke="#3a4650" stroke-width="9"/>';
      s+='<line x1="'+a2[0]+'" y1="'+a2[1]+'" x2="'+b2[0]+'" y2="'+b2[1]+'" stroke="rgba(255,230,160,.4)" stroke-width="1" stroke-dasharray="6 7"/>';
    }
    /* predios decorativos densos ao redor dos lotes jogaveis */
    var itens=[];
    for(var dx=-3;dx<8;dx++)for(var dy=-3;dy<7;dy++){
      var dentro=dx>=0&&dx<5&&dy>=0&&dy<4;
      var n=dentro?0:(rand()<.24?0:1+(rand()<.4?1:0));
      for(var k=0;k<n;k++){
        var px=dx+.22+rand()*.56,py=dy+.22+rand()*.56;
        var cc=pt(px,py);
        if(cc[0]<-40||cc[0]>440||cc[1]<40||cc[1]>560)continue;
        itens.push({z:px+py,html:caixa(cc[0],cc[1],9+rand()*11,5+rand()*5,20+rand()*rand()*86,
          PALETAS[Math.floor(rand()*PALETAS.length)],luz,rand)});
      }
      if(!dentro&&rand()<.4){
        var tc=pt(dx+.5,dy+.5);
        if(tc[0]>-20&&tc[0]<420&&tc[1]>60&&tc[1]<540)
          itens.push({z:dx+dy+.4,html:arvore(tc[0]+(rand()-.5)*26,tc[1]+(rand()-.5)*12,.8+rand()*.6)});
      }
    }
    /* lotes jogaveis integrados */
    var porTipo={};
    for(var y=0;y<4;y++)for(var x=0;x<5;x++){
      var key=x+','+y,l=c.lotes[key],cen=centro(key);
      if(l)(porTipo[l.t]=porTipo[l.t]||[]).push(key);
      var c0=pt(x,y),c1=pt(x+1,y),c2=pt(x+1,y+1),c3=pt(x,y+1);
      var sel=c.sel===key;
      var chao=l?(l.t==='parque'?'#2c6b45':'#43565e'):'rgba(70,110,80,.5)';
      itens.push({z:x+y-.05,html:'<polygon points="'+c0+' '+c1+' '+c2+' '+c3+'" fill="'+chao+'" stroke="'+(sel?'#ffd97a':'rgba(255,214,110,.4)')+'" stroke-width="'+(sel?3:1.1)+'" '+(l?'':'stroke-dasharray="5 4"')+' data-act="cvLot" data-arg="'+u.sig+'|'+key+'" style="cursor:pointer"><title>'+(l?TIPOS_VIS[l.t].ic+' lote '+key:'Lote livre ('+key+')')+'</title></polygon>'+
        (l?'':'<text x="'+cen[0]+'" y="'+(cen[1]+5)+'" text-anchor="middle" font-size="16" fill="rgba(255,240,200,.75)" style="pointer-events:none">+</text>')});
      if(l)itens.push({z:x+y+.5,html:'<g style="pointer-events:none">'+predioLote(l.t,cen[0],cen[1]+8,u,mood,crise,rand)+'</g>'});
    }
    itens.sort(function(a,b){return a.z-b.z});
    itens.forEach(function(it){s+=it.html});

    /* vida: gente nas ruas, criancas, fila, praca, trabalhadores */
    var vida='<g style="pointer-events:none">';
    var rua1='M'+pt(-2,2.02).join(',')+' L'+pt(7,2.02).join(',');
    var rua2='M'+pt(2.02,-2).join(',')+' L'+pt(2.02,6).join(',');
    var nRua=crise?6:mood>65?18:12;
    for(var i=0;i<nRua;i++)
      vida+=andando(i%2?rua2:rua1,crise?'#e0553f':CORES[i%CORES.length],30+i*2.7,.95,'',i*3.1);
    if(porTipo.escola&&porTipo.moradia){
      var a3=centro(porTipo.moradia[0]),b3=centro(porTipo.escola[0]);
      var nKid=clamp(Math.round(u.edu/14),1,7);
      for(var j=0;j<nKid;j++)
        vida+=andando('M'+a3[0]+','+(a3[1]+14)+' L'+b3[0]+','+(b3[1]+16)+' L'+a3[0]+','+(a3[1]+14),
          '#e8b34b',16+j*2.2,.66,'<rect x="2.4" y="-6.8" width="3.4" height="4.8" rx="1" fill="#3b6ea5"/>',j*2.4);
    }
    if(porTipo.hospital){
      var hp=centro(porTipo.hospital[0]);
      var fila=u.sau<45?8:u.sau<60?5:u.sau<72?2:0;
      for(var q=0;q<fila;q++)vida+=pessoa(hp[0]+24+q*8,hp[1]+20+q*2.6,'#d8d2c4',.9);
      if(fila>=4)vida+='<text x="'+(hp[0]+26)+'" y="'+(hp[1]+4)+'" font-size="10.5" font-weight="700" fill="#ff8a7a" stroke="#0a1419" stroke-width="3" paint-order="stroke">fila no hospital</text>';
    }
    var pc=porTipo.parque?centro(porTipo.parque[0]):pt(2.5,2.5);
    var nPraca=crise?11:mood>65?14:mood>45?8:3;
    for(var p2=0;p2<nPraca;p2++){
      var ang=p2*2.4,rr=9+(p2%3)*8;
      vida+=pessoa(pc[0]+Math.cos(ang)*rr,pc[1]+16+Math.sin(ang)*rr*.45,
        crise?'#e0553f':CORES[(p2+2)%CORES.length],.92,
        crise&&p2%3===0?'<rect x="3.4" y="-19" width="9" height="5.6" fill="#fff"/><rect x="3.4" y="-19" width="9" height="2.2" fill="#c0392b"/><rect x="3.8" y="-13.4" width="1.1" height="8" fill="#5a3c1c"/>':'');
    }
    if(crise)vida+='<text x="'+pc[0]+'" y="'+(pc[1]-16)+'" text-anchor="middle" font-size="11.5" font-weight="700" fill="#ff8a7a" stroke="#0a1419" stroke-width="3" paint-order="stroke">protesto na praça</text>';
    if(porTipo.mercado&&!crise){
      var mp=centro(porTipo.mercado[0]);
      var nMer=(S.idx&&S.idx.assist<45)?2:6;
      for(var m2=0;m2<nMer;m2++)vida+=pessoa(mp[0]-18+m2*8,mp[1]+22,CORES[(m2+4)%CORES.length],.9);
      if(S.idx&&S.idx.assist<45)vida+='<text x="'+mp[0]+'" y="'+(mp[1]+38)+'" text-anchor="middle" font-size="10" fill="#ffb37a" stroke="#0a1419" stroke-width="3" paint-order="stroke">comida cara</text>';
    }
    if(porTipo.industria&&porTipo.moradia){
      var ia=centro(porTipo.moradia[porTipo.moradia.length-1]),ib=centro(porTipo.industria[0]);
      for(var w=0;w<5;w++)
        vida+=andando('M'+ia[0]+','+(ia[1]+15)+' L'+ib[0]+','+(ib[1]+18)+' L'+ia[0]+','+(ia[1]+15),'#7a8a96',19+w*3,.95,'',w*3.7);
    }
    var nOld=2;try{nOld=clamp(Math.round(demStats().s65*28),1,6)}catch(e){}
    for(var o=0;o<nOld;o++)
      vida+=pessoa(pc[0]-26+o*9,pc[1]+34,'#8a8f96',.86,'<circle cx="0" cy="-11" r="2.7" fill="#e8e8e8"/>');
    vida+='</g>';
    s+=vida;

    /* avenida + rio + ponte em primeiro plano */
    s+='<path d="M-10,486 L410,442 L410,486 L-10,530 Z" fill="#333f47"/>';
    s+='<path d="M-10,508 L410,464" stroke="rgba(255,230,160,.55)" stroke-width="2" stroke-dasharray="14 12"/>';
    s+='<path d="M0,532 C90,512 190,548 280,528 C340,515 380,524 400,516 L400,620 L0,620 Z" fill="url(#crRio)"/>';
    if(!reduz)for(var on=0;on<7;on++)
      s+='<path d="M'+(on*58)+','+(556+(on%3)*16)+' q16,-6 34,0" stroke="rgba(170,225,245,.4)" stroke-width="1.6" fill="none">'+
         '<animate attributeName="opacity" values=".15;.55;.15" dur="'+(2.6+on*.4)+'s" repeatCount="indefinite"/></path>';
    s+='<path d="M70,560 Q200,512 330,552" stroke="#e3ab3c" stroke-width="7" fill="none"/>';
    s+='<path d="M70,560 Q200,512 330,552" stroke="#8a6a2a" stroke-width="2.4" fill="none"/>';
    for(var pil=0;pil<5;pil++){
      var t2=pil/4,px2=(1-t2)*(1-t2)*70+2*(1-t2)*t2*200+t2*t2*330,
          py2=(1-t2)*(1-t2)*560+2*(1-t2)*t2*512+t2*t2*552;
      s+='<line x1="'+px2.toFixed(0)+'" y1="'+py2.toFixed(0)+'" x2="'+px2.toFixed(0)+'" y2="'+(py2+26).toFixed(0)+'" stroke="rgba(227,171,60,.65)" stroke-width="2.4"/>';
    }
    var av='M-16,502 L416,458',av2='M416,476 L-16,520',ponte='M64,558 Q200,510 336,550';
    s+=carro(av,'#d9534f',13,0)+carro(av,'#4f9bc9',17,6)+carro(av2,'#e3ab3c',15,3)+carro(av2,'#e8e4da',19,9)+carro(ponte,'#7fd6a6',12,4);
    /* vinheta */
    s+='<rect width="400" height="620" fill="none" stroke="rgba(2,8,12,.5)" stroke-width="26" opacity=".35"/>';
    s+='</svg>';
    return s;
  }

  var fxMarca=null;
  try{
    var _bCR=A.cvBuild,_dCR=A.cvDemo,_lCR=A.cvLot;
    A.cvBuild=function(sig){var c=S.cidade&&S.cidade[sig],key=c&&c.sel;var r=_bCR.apply(this,arguments);
      try{if(key&&S.cidade[sig].lotes[key])fxMarca={sig:sig,key:key,txt:'✨ Novo prédio: o bairro reagiu',bom:1,ate:Date.now()+6500}}catch(e){}return r};
    A.cvDemo=function(sig){var c=S.cidade&&S.cidade[sig],key=c&&c.sel;var r=_dCR.apply(this,arguments);
      try{if(key&&!S.cidade[sig].lotes[key])fxMarca={sig:sig,key:key,txt:'Demolido: o bairro sentiu',bom:0,ate:Date.now()+6500}}catch(e){}return r};
    A.cvLot=function(arg){var pp=String(arg).split('|'),c=S.cidade&&S.cidade[pp[0]];
      var de=c&&c.sel,moveu=de&&de!==pp[1]&&c.lotes[de]&&!c.lotes[pp[1]];
      var r=_lCR.apply(this,arguments);
      try{if(moveu&&S.cidade[pp[0]].lotes[pp[1]])fxMarca={sig:pp[0],key:pp[1],txt:'Prédio reorganizado: nova posição, novo efeito',bom:1,ate:Date.now()+6500}}catch(e){}return r};
  }catch(e){}
  function trocarCidade(){
    try{
      if(!S||!S.mesaOpen)return;
      document.querySelectorAll('#cidade-viva svg:not(.cidade-real)').forEach(function(svg){
        var u=ufOf(S.uf||'SP');if(!u)return;
        var tmp=document.createElement('div');tmp.innerHTML=cidadeRealSvg(u);
        var novo=tmp.firstChild;
        if(novo&&svg.parentNode)svg.parentNode.replaceChild(novo,svg);
        if(document.hidden&&novo&&novo.pauseAnimations)novo.pauseAnimations();
      });
    }catch(e){}
  }
  var _renderCR=render;
  render=function(){_renderCR.apply(this,arguments);trocarCidade()};
  render();
})();

/* ===== Pacote satelite aprovado (2026-12-24) =====
   Globo 3D clicavel com negociacao (mesmas acoes da aba Mundo),
   jornal realista com foto de capa e cidade vista de cima tipo
   satelite. Mapa Brasil satelite + estados neon foi aplicado no
   renderizador do relevo. Nenhum sistema removido; saves intactos
   (Mundo e o zoom -1, valores antigos preservados). */
(function(){
  var reduz=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- zoom Mundo (-1) ---------- */
  try{
    var _mzSat=A.mapZoom;
    A.mapZoom=function(v){
      if(+v===-1){S.mapZoom=-1;return}
      _mzSat(v);
    };
  }catch(e){}

  /* ================= GLOBO 3D CLICAVEL ================= */
  var PAISES={chn:[105,35],usa:[-98,39],arg:[-64,-38],nld:[5.3,52],esp:[-3.5,40],
    deu:[10,51],mex:[-102,23],can:[-106,56],ind:[78,21],jpn:[138,37],kor:[127.8,36.5],
    rus:[90,60],chl:[-71,-33],sau:[45,24]};
  var BRASIL_LL=[-52,-14];
  var GL={lon:-52,lat:-14,arrastando:false,marcas:[],ultimo:0,terra:null};
  window.__globo=GL;

  function terraPoligonos(){
    if(GL.terra)return GL.terra;
    var out=[];
    try{
      var byIso={};Object.keys(ISO).forEach(function(k){byIso[ISO[k]]=k});
      Object.keys(WMAP).forEach(function(iso){
        var aneis=WMAP[iso].split('M').filter(Boolean);
        aneis.forEach(function(anel){
          var pts=[],nums=anel.match(/-?\d+\.?\d*/g)||[];
          for(var i=0;i+1<nums.length;i+=2){
            var x=+nums[i],y=+nums[i+1];
            pts.push([x/2-180,79.2-y*.456]);
          }
          if(pts.length>2)out.push({iso:iso,k:byIso[iso]||null,pts:pts});
        });
      });
    }catch(e){}
    GL.terra=out;return out;
  }
  function vec(lon,lat){
    var lo=lon*Math.PI/180,la=lat*Math.PI/180;
    return [Math.cos(la)*Math.sin(lo),Math.sin(la),Math.cos(la)*Math.cos(lo)];
  }
  function projetar(lon,lat,cx,cy,R){
    /* rotacao: centro (GL.lon,GL.lat) vira o meio do disco */
    var lo=(lon-GL.lon)*Math.PI/180,la=lat*Math.PI/180,la0=GL.lat*Math.PI/180;
    var x=Math.cos(la)*Math.sin(lo);
    var y=Math.sin(la)*Math.cos(la0)-Math.cos(la)*Math.cos(lo)*Math.sin(la0);
    var z=Math.sin(la)*Math.sin(la0)+Math.cos(la)*Math.cos(lo)*Math.cos(la0);
    return [cx+x*R,cy-y*R,z];
  }
  function desenharGlobo(cv,t){
    var dpr=Math.min(2,window.devicePixelRatio||1),W=cv.clientWidth,H=cv.clientHeight;
    if(!W||!H)return;
    if(cv.width!==Math.round(W*dpr)||cv.height!==Math.round(H*dpr)){
      cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);
    }
    var ctx=cv.getContext('2d');ctx.setTransform(dpr,0,0,dpr,0,0);
    /* espaco */
    var bg=ctx.createRadialGradient(W/2,H*.44,40,W/2,H/2,Math.max(W,H)*.85);
    bg.addColorStop(0,'#10283c');bg.addColorStop(.6,'#071523');bg.addColorStop(1,'#02070e');
    ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
    for(var st=0;st<70;st++){
      var sx=(st*97.3)%W,sy=(st*57.7)%H;
      ctx.fillStyle='rgba(255,255,255,'+(.25+.5*Math.abs(Math.sin(st*3.1+(reduz?0:t/1400))))+')';
      ctx.fillRect(sx,sy,st%9===0?2:1.2,st%9===0?2:1.2);
    }
    var R=Math.min(W,H)*.42,cx=W/2,cy=H*.47;
    /* atmosfera */
    var atm=ctx.createRadialGradient(cx,cy,R*.92,cx,cy,R*1.22);
    atm.addColorStop(0,'rgba(90,180,255,0)');atm.addColorStop(.72,'rgba(90,180,255,.28)');
    atm.addColorStop(1,'rgba(90,180,255,0)');
    ctx.fillStyle=atm;ctx.beginPath();ctx.arc(cx,cy,R*1.22,0,6.3);ctx.fill();
    /* oceano */
    var oc=ctx.createRadialGradient(cx-R*.45,cy-R*.5,R*.1,cx,cy,R*1.05);
    oc.addColorStop(0,'#2a7aa8');oc.addColorStop(.45,'#17557e');oc.addColorStop(.8,'#0c3355');oc.addColorStop(1,'#06203a');
    ctx.fillStyle=oc;ctx.beginPath();ctx.arc(cx,cy,R,0,6.3);ctx.fill();
    ctx.save();ctx.beginPath();ctx.arc(cx,cy,R,0,6.3);ctx.clip();
    /* grade de coordenadas */
    ctx.strokeStyle='rgba(170,220,255,.14)';ctx.lineWidth=1;
    for(var glon=-180;glon<180;glon+=30){
      ctx.beginPath();var ini=true;
      for(var la2=-84;la2<=84;la2+=4){
        var p=projetar(glon,la2,cx,cy,R);
        if(p[2]<=0){ini=true;continue}
        ini?ctx.moveTo(p[0],p[1]):ctx.lineTo(p[0],p[1]);ini=false;
      }
      ctx.stroke();
    }
    for(var glat=-60;glat<=60;glat+=30){
      ctx.beginPath();ini=true;
      for(var lo2=-180;lo2<=180;lo2+=4){
        var p2=projetar(lo2,glat,cx,cy,R);
        if(p2[2]<=0){ini=true;continue}
        ini?ctx.moveTo(p2[0],p2[1]):ctx.lineTo(p2[0],p2[1]);ini=false;
      }
      ctx.stroke();
    }
    /* continentes (contornos reais do jogo, projetados no globo) */
    terraPoligonos().forEach(function(pol){
      var frente=0,proj=[];
      pol.pts.forEach(function(q){
        var p=projetar(q[0],q[1],cx,cy,R);proj.push(p);if(p[2]>0)frente++;
      });
      if(!frente)return;
      ctx.beginPath();
      var comecou=false;
      proj.forEach(function(p){
        if(p[2]<=-.02){comecou=false;return}
        if(!comecou){ctx.moveTo(p[0],p[1]);comecou=true}else ctx.lineTo(p[0],p[1]);
      });
      ctx.closePath();
      if(pol.iso==='BRA'){
        var gg=ctx.createLinearGradient(cx-R,cy-R,cx+R,cy+R);
        gg.addColorStop(0,'#57c878');gg.addColorStop(.6,'#35a356');gg.addColorStop(1,'#c9a83e');
        ctx.fillStyle=gg;ctx.fill();
        ctx.save();ctx.shadowColor='rgba(255,214,110,.95)';ctx.shadowBlur=12;
        ctx.strokeStyle='#ffd97a';ctx.lineWidth=1.8;ctx.stroke();ctx.restore();
      }else if(pol.k){
        ctx.fillStyle=BCOR[BLOCO[pol.k]];ctx.globalAlpha=.88;ctx.fill();ctx.globalAlpha=1;
        ctx.strokeStyle='rgba(255,255,255,.35)';ctx.lineWidth=.7;ctx.stroke();
      }else{
        ctx.fillStyle='rgba(66,138,88,.95)';ctx.fill();
        ctx.strokeStyle='rgba(160,220,180,.22)';ctx.lineWidth=.6;ctx.stroke();
      }
    });
    /* rotas comerciais em arco: Brasil -> parceiros */
    var vb=vec(BRASIL_LL[0],BRASIL_LL[1]);
    Object.keys(PAISES).forEach(function(k){
      var vp=vec(PAISES[k][0],PAISES[k][1]);
      var dot=Math.max(-1,Math.min(1,vb[0]*vp[0]+vb[1]*vp[1]+vb[2]*vp[2]));
      var ang=Math.acos(dot);if(ang<.01)return;
      ctx.beginPath();var ini2=true;
      for(var s=0;s<=28;s++){
        var f=s/28,a=Math.sin((1-f)*ang)/Math.sin(ang),b=Math.sin(f*ang)/Math.sin(ang);
        var vx=a*vb[0]+b*vp[0],vy=a*vb[1]+b*vp[1],vz=a*vb[2]+b*vp[2];
        var lon=Math.atan2(vx,vz)*180/Math.PI,lat=Math.asin(Math.max(-1,Math.min(1,vy)))*180/Math.PI;
        var lift=1+Math.sin(f*Math.PI)*.16;
        var p=projetar(lon,lat,cx,cy,R*lift);
        if(p[2]<=0){ini2=true;continue}
        ini2?ctx.moveTo(p[0],p[1]):ctx.lineTo(p[0],p[1]);ini2=false;
      }
      ctx.strokeStyle=S.selC===k?'rgba(255,224,140,.95)':'rgba(255,205,100,.42)';
      ctx.lineWidth=S.selC===k?2.2:1.2;ctx.stroke();
    });
    /* nuvens */
    if(!reduz)for(var nu=0;nu<9;nu++){
      var nlon=((nu*47+t/260)%360)-180,nlat=-42+((nu*29)%84);
      var np=projetar(nlon,nlat,cx,cy,R);
      if(np[2]>.25){
        ctx.fillStyle='rgba(255,255,255,.13)';
        ctx.beginPath();ctx.ellipse(np[0],np[1],R*.13,R*.035,-.3,0,6.3);ctx.fill();
        ctx.beginPath();ctx.ellipse(np[0]+R*.07,np[1]+3,R*.09,R*.028,-.3,0,6.3);ctx.fill();
      }
    }
    /* sombra do terminador (noite no lado oposto a luz) */
    var noite=ctx.createRadialGradient(cx-R*.55,cy-R*.55,R*.35,cx+R*.25,cy+R*.25,R*1.25);
    noite.addColorStop(0,'rgba(0,0,10,0)');noite.addColorStop(.62,'rgba(0,0,12,.08)');
    noite.addColorStop(1,'rgba(0,0,16,.45)');
    ctx.fillStyle=noite;ctx.fillRect(cx-R,cy-R,R*2,R*2);
    ctx.restore();
    /* borda do planeta */
    ctx.beginPath();ctx.arc(cx,cy,R,0,6.3);
    ctx.strokeStyle='rgba(140,210,255,.75)';ctx.lineWidth=1.6;ctx.stroke();
    /* marcadores dos parceiros + Brasil */
    GL.marcas=[];
    function marcador(k,ll,rotulo,cor,raio){
      var p=projetar(ll[0],ll[1],cx,cy,R);
      if(p[2]<=.06)return;
      GL.marcas.push({k:k,x:p[0],y:p[1]});
      var sel=S.selC===k;
      if(sel||k==='bra'){
        var pulso=reduz?.8:.65+.35*Math.sin(t/380);
        ctx.beginPath();ctx.arc(p[0],p[1],(raio+7)*pulso,0,6.3);
        ctx.strokeStyle='rgba(255,224,140,.9)';ctx.lineWidth=2;ctx.stroke();
      }
      ctx.beginPath();ctx.arc(p[0],p[1],raio,0,6.3);
      ctx.fillStyle=cor;ctx.fill();
      ctx.strokeStyle='#fff3c4';ctx.lineWidth=1.4;ctx.stroke();
      ctx.font='700 '+(k==='bra'?10:8.5)+'px Georgia,serif';ctx.textAlign='center';
      ctx.fillStyle='#fff';ctx.strokeStyle='rgba(2,10,18,.85)';ctx.lineWidth=3;
      ctx.strokeText(rotulo,p[0],p[1]-raio-4);ctx.fillText(rotulo,p[0],p[1]-raio-4);
    }
    Object.keys(PAISES).forEach(function(k){
      marcador(k,PAISES[k],ISO[k],BCOR[BLOCO[k]],S.selC===k?8:6);
    });
    marcador('bra',BRASIL_LL,'BRASIL','#2f9e5f',8);
  }
  function montarGlobo(cv){
    if(cv.__montado)return;cv.__montado=true;
    var px=0,py=0,movido=0;
    cv.addEventListener('pointerdown',function(e){
      GL.arrastando=true;px=e.clientX;py=e.clientY;movido=0;
      try{cv.setPointerCapture(e.pointerId)}catch(err){}
    });
    cv.addEventListener('pointermove',function(e){
      if(!GL.arrastando)return;
      var dx=e.clientX-px,dy=e.clientY-py;px=e.clientX;py=e.clientY;
      movido+=Math.abs(dx)+Math.abs(dy);
      GL.lon-=dx*.28;GL.lat=clamp(GL.lat+dy*.22,-62,72);
    });
    cv.addEventListener('pointerup',function(e){
      GL.arrastando=false;
      if(movido>7)return;
      var r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
      var melhor=null,bd=40;
      GL.marcas.forEach(function(m){
        var d=Math.hypot(m.x-x,m.y-y);if(d<bd){bd=d;melhor=m}
      });
      if(!melhor)return;
      if(melhor.k==='bra'){A.mapZoom(0);render();return}
      S.selC=melhor.k;
      var ll=PAISES[melhor.k];if(ll){GL.lon=ll[0];GL.lat=clamp(ll[1],-55,65)}
      render();
    });
    cv.addEventListener('pointercancel',function(){GL.arrastando=false});
  }
  function loopGlobo(t){
    requestAnimationFrame(loopGlobo);
    if(document.hidden)return;
    if(document.body.classList.contains('painel-aberto')){GL.ultimo=t+400;return}
    if(t-GL.ultimo<50)return;
    GL.ultimo=t;
    var cvs=document.querySelectorAll('.globo-cv'),cv=null;
    for(var i=0;i<cvs.length;i++){
      var r=cvs[i].getBoundingClientRect();
      if(r.bottom>0&&r.top<innerHeight&&r.width>40)cv=cvs[i];
    }
    if(!cv||!cv.isConnected)return;
    montarGlobo(cv);
    if(!reduz&&!GL.arrastando&&!S.selC)GL.lon+=.083;
    try{desenharGlobo(cv,t)}catch(e){}
  }
  requestAnimationFrame(loopGlobo);

  function globoHtml(){
    var card='';
    try{
      if(S.selC&&CN[S.selC]){var f=tf();card=cardC(f,shares(f))}
    }catch(e){}
    return '<div class="globo-stage" aria-label="Globo 3D: toque num país para negociar">'+
      '<canvas class="globo-cv" role="img" aria-label="Planeta Terra girando, Brasil em destaque"></canvas>'+
      '<div class="globo-dica">🌍 Arraste para girar · toque num país para negociar · toque no Brasil para descer ao mapa</div>'+
      (card?'<div class="globo-card">'+card+'</div>':'')+
      '</div>';
  }
  /* globo na Mesa (tela principal) */
  try{
    var _mesaSat=mesaHtml;
    mesaHtml=function(){
      var h=_mesaSat.apply(this,arguments);
      try{
        if((S.mapZoom||0)===-1&&!S.lupa){
          h=h.replace('<div class="ms-top">',globoHtml()+'<div class="ms-top">');
          h=h.replace('<div class="ms-panel cod">','<div class="ms-panel cod tn-hide">')
             .replace('<div class="ms-panel cod big">','<div class="ms-panel cod big tn-hide">');
        }
      }catch(e){}
      return h;
    };
  }catch(e){}
  /* globo tambem na aba Mapa */
  try{
    var _mapSat=mapSvg;
    mapSvg=function(){
      if((S.mapZoom||0)===-1){
        var rot=[['🌍 Mundo',-1],['🌎 Brasil',0],['🗺️ Estado',1],['🏙️ Cidade',2]];
        var pills='<div class="row" style="gap:6px;margin:4px 0" role="group" aria-label="Nível de zoom do mapa">'+
          rot.map(function(r){return '<button class="'+(r[1]===-1?'on':'')+'" data-act="mapZoom" data-arg="'+r[1]+'">'+r[0]+'</button>'}).join('')+
          '<span class="small mute">globo girando: toque num país para negociar</span></div>';
        return pills+'<div class="globo-aba">'+globoHtml()+'</div>';
      }
      return _mapSat.apply(this,arguments);
    };
  }catch(e){}

  /* ================= JORNAL REALISTA ================= */
  try{
    var _vmSat=viewModal;
    viewModal=function(){
      var h=_vmSat.apply(this,arguments);
      try{
        var m=S&&S.modals&&S.modals[0];
        if(m&&m.kind==='jornal'&&h.indexOf('jornal-real')<0){
          var foto=(window.ARTE&&( /elei|urna|voto|apuração/i.test(m.h||'')?ARTE.eleicao:ARTE.congresso))||'';
          var legenda=/elei|urna|voto|apuração/i.test(m.h||'')
            ?'Eleitores na fila da seção eleitoral: o ano termina com o país de olho nas urnas.'
            :'O Congresso Nacional, em Brasília, no fechamento do ano legislativo.';
          h=h.replace('<div class="paper">','<div class="paper jornal-real">');
          h=h.replace('<small><span>Edição de fim de ano</span>',
            '<small><span>Edição de fim de ano · Ano '+(m.y-2025)+' · nº '+(m.y*7%900+100)+'</span>');
          if(foto)h=h.replace('<div class="col"><b>Coluna a favor</b>',
            '<figure class="jornal-foto"><img src="'+foto+'" alt="Foto de capa do jornal" loading="lazy" onerror="this.parentNode.remove()">'+
            '<figcaption>'+legenda+' <span>Foto: Agência Aurora</span></figcaption></figure>'+
            '<div class="jornal-colunas"><div class="col"><b>Coluna a favor</b>');
          h=h.replace('</div><div style="margin-top:12px"><button class="pri" data-act="close">Virar a página',
            (foto?'</div>':'')+'<div class="jornal-rodape"><span>Impresso em papel reciclado · Aurora</span><span class="jornal-codigo"></span></div>'+
            '</div><div style="margin-top:12px"><button class="pri" data-act="close">Virar a página');
        }
      }catch(e){}
      return h;
    };
  }catch(e){}

  /* ================= CIDADE SATELITE (vista de cima) ================= */
  var satFx=null;
  try{
    var _bSat=A.cvBuild,_dSat=A.cvDemo,_lSat=A.cvLot;
    A.cvBuild=function(sig){var c=S.cidade&&S.cidade[sig],key=c&&c.sel;var r=_bSat.apply(this,arguments);
      try{if(key&&S.cidade[sig].lotes[key])satFx={sig:sig,key:key,txt:'✨ Novo prédio: o bairro reagiu',bom:1,ate:Date.now()+6500}}catch(e){}return r};
    A.cvDemo=function(sig){var c=S.cidade&&S.cidade[sig],key=c&&c.sel;var r=_dSat.apply(this,arguments);
      try{if(key&&!S.cidade[sig].lotes[key])satFx={sig:sig,key:key,txt:'Demolido: o bairro sentiu',bom:0,ate:Date.now()+6500}}catch(e){}return r};
    A.cvLot=function(arg){var pp=String(arg).split('|'),c=S.cidade&&S.cidade[pp[0]];
      var de=c&&c.sel,moveu=de&&de!==pp[1]&&c.lotes[de]&&!c.lotes[pp[1]];
      var r=_lSat.apply(this,arguments);
      try{if(moveu&&S.cidade[pp[0]].lotes[pp[1]])satFx={sig:pp[0],key:pp[1],txt:'Prédio reorganizado: nova posição, novo efeito',bom:1,ate:Date.now()+6500}}catch(e){}return r};
  }catch(e){}

  function hashSat(s){var h=7;for(var i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;return h}
  function rngSat(seed){var s=seed>>>0;return function(){s=(s*1664525+1013904223)>>>0;return s/4294967296}}
  var TELHADOS=['#b5563c','#c97b4a','#8a8f96','#a33f2e','#d9c9a8','#7a8a96','#c2a878','#96503a','#6b7a86','#e0d6c2'];
  var CORES_SAT=['#3b6ea5','#8a3b3b','#356b4a','#a8791f','#5b4a8a','#c25e7a','#2a7a8a','#d8d2c4'];

  function cidadeSatSvg(u){
    var c=(S.cidade&&S.cidade[u.sig])||{lotes:{},sel:null};
    var mood=50;try{mood=ufMood(u)}catch(e){}
    var crise=mood<35,rand=rngSat(hashSat(u.sig+'satelite'));
    var W=400,H=620,LX=44,LY=76,CW=62.4,CH=90; /* lotes 5x4 */
    function centroLote(key){var p=key.split(',').map(Number);return [LX+(p[0]+.5)*CW,LY+(p[1]+.5)*CH]}
    var s='<svg class="cidade-sat" viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Cidade de '+u.cap+' vista de cima, como satélite" style="width:100%;height:100%;display:block">';
    s+='<defs><linearGradient id="satRio" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#14506e"/><stop offset=".5" stop-color="#1d6a8a"/><stop offset="1" stop-color="#0e3d59"/></linearGradient></defs>';
    /* terreno base: quadras verdes e terra */
    s+='<rect width="'+W+'" height="'+H+'" fill="#3d5a38"/>';
    for(var t2=0;t2<90;t2++)
      s+='<ellipse cx="'+(rand()*W).toFixed(0)+'" cy="'+(rand()*H).toFixed(0)+'" rx="'+(14+rand()*36).toFixed(0)+'" ry="'+(8+rand()*18).toFixed(0)+'" fill="'+(rand()<.5?'rgba(70,110,58,.5)':'rgba(120,104,62,.35)')+'"/>';
    /* ruas: grade de avenidas */
    function ruaV(x,larg){return '<rect x="'+(x-larg/2)+'" y="0" width="'+larg+'" height="'+H+'" fill="#3a4046"/>'+
      '<line x1="'+x+'" y1="0" x2="'+x+'" y2="'+H+'" stroke="rgba(255,230,160,.55)" stroke-width="1.6" stroke-dasharray="12 11"/>'}
    function ruaH(y,larg){return '<rect x="0" y="'+(y-larg/2)+'" width="'+W+'" height="'+larg+'" fill="#3a4046"/>'+
      '<line x1="0" y1="'+y+'" x2="'+W+'" y2="'+y+'" stroke="rgba(255,230,160,.55)" stroke-width="1.6" stroke-dasharray="12 11"/>'}
    for(var gx=0;gx<=5;gx++)s+=ruaV(LX+gx*CW-6,gx===0||gx===5?16:11);
    for(var gy=0;gy<=4;gy++)s+=ruaH(LY+gy*CH-7,gy===0||gy===4?16:11);
    s+=ruaH(34,18)+ruaH(478,18);
    /* calcadas claras nas bordas das quadras jogaveis */
    /* telhados decorativos: quadras ao redor e dentro das margens */
    function telhado(x,y,w,h,cor){
      return '<rect x="'+(x+2.4)+'" y="'+(y+3)+'" width="'+w+'" height="'+h+'" fill="rgba(0,0,0,.38)"/>'+
        '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+cor+'" stroke="rgba(0,0,0,.35)" stroke-width=".8"/>'+
        '<line x1="'+x+'" y1="'+(y+h/2)+'" x2="'+(x+w)+'" y2="'+(y+h/2)+'" stroke="rgba(0,0,0,.28)" stroke-width="1.4"/>';
    }
    function quadraDecorativa(x,y,w,h){
      var out='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="#4a6b42"/>';
      var n=3+Math.floor(rand()*4);
      for(var i=0;i<n;i++){
        var tw=11+rand()*17,th=9+rand()*15;
        out+=telhado(x+3+rand()*Math.max(4,w-tw-6),y+3+rand()*Math.max(4,h-th-6),tw,th,
          TELHADOS[Math.floor(rand()*TELHADOS.length)]);
      }
      for(var a=0;a<4;a++)
        out+='<circle cx="'+(x+4+rand()*(w-8)).toFixed(0)+'" cy="'+(y+4+rand()*(h-8)).toFixed(0)+'" r="'+(3.4+rand()*3.4).toFixed(1)+'" fill="'+(rand()<.5?'#2f7d4a':'#3c9959')+'"/>';
      return out;
    }
    /* faixa superior e inferior de quadras */
    for(var qx=0;qx<6;qx++){
      s+=quadraDecorativa(6+qx*66,44,56,24);
      s+=quadraDecorativa(6+qx*66,444,56,26);
    }
    /* laterais */
    for(var qy=0;qy<4;qy++){
      s+=quadraDecorativa(2,LY+qy*CH,30,CH-16);
      s+=quadraDecorativa(W-32,LY+qy*CH,30,CH-16);
    }
    /* lotes jogaveis vistos de cima */
    var porTipo={};
    function loteSat(tipo,cx,cy){
      var x=cx-CW/2+5,y=cy-CH/2+5,w=CW-10,h=CH-10,out='';
      if(tipo==='parque'){
        out+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="#2f7d4a"/>';
        out+='<path d="M'+x+','+(cy)+' L'+(x+w)+','+cy+' M'+cx+','+y+' L'+cx+','+(y+h)+'" stroke="#d9c9a8" stroke-width="4"/>';
        out+='<ellipse cx="'+(cx+12)+'" cy="'+(cy+18)+'" rx="13" ry="8" fill="#3f8fb5"/><ellipse cx="'+(cx+12)+'" cy="'+(cy+17)+'" rx="8" ry="4.6" fill="#7fc6dd"/>';
        for(var a=0;a<9;a++)
          out+='<circle cx="'+(x+6+rand()*(w-12)).toFixed(0)+'" cy="'+(y+6+rand()*(h-12)).toFixed(0)+'" r="'+(4.4+rand()*3.6).toFixed(1)+'" fill="'+(rand()<.5?'#27703f':'#3c9959')+'" stroke="rgba(0,0,0,.25)"/>';
      }else if(tipo==='escola'){
        out+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="#cbb98e"/>';
        out+=telhado(x+4,y+4,w-8,26,'#c7503c');
        out+='<rect x="'+(x+6)+'" y="'+(y+38)+'" width="'+(w-12)+'" height="'+(h-44)+'" fill="#3c9959" stroke="#fff" stroke-width="1.4"/>';
        out+='<line x1="'+cx+'" y1="'+(y+38)+'" x2="'+cx+'" y2="'+(y+h-6)+'" stroke="#fff" stroke-width="1.2"/>';
        out+='<circle cx="'+cx+'" cy="'+(y+38+(h-44)/2)+'" r="7" fill="none" stroke="#fff" stroke-width="1.2"/>';
      }else if(tipo==='hospital'){
        out+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="#9aa7a2"/>';
        out+=telhado(x+5,y+6,w-10,h-30,'#eef2f0');
        out+='<rect x="'+(cx-3.4)+'" y="'+(cy-24)+'" width="6.8" height="20" fill="#d9534f"/><rect x="'+(cx-10)+'" y="'+(cy-17.4)+'" width="20" height="6.8" fill="#d9534f"/>';
        out+='<rect x="'+(x+4)+'" y="'+(y+h-20)+'" width="'+(w-8)+'" height="15" fill="#565e63"/>';
        for(var v=0;v<3;v++)out+='<rect x="'+(x+8+v*15)+'" y="'+(y+h-16)+'" width="9" height="6" rx="2" fill="'+(v?'#d8d2c4':'#d9534f')+'"/>';
      }else if(tipo==='moradia'){
        out+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="#4a6b42"/>';
        for(var c2=0;c2<6;c2++){
          var hx=x+4+(c2%2)*(w/2),hy=y+4+Math.floor(c2/2)*(h/3);
          out+=telhado(hx,hy,w/2-8,h/3-8,TELHADOS[Math.floor(rand()*TELHADOS.length)]);
        }
        for(var a2=0;a2<5;a2++)
          out+='<circle cx="'+(x+5+rand()*(w-10)).toFixed(0)+'" cy="'+(y+5+rand()*(h-10)).toFixed(0)+'" r="3.6" fill="#2f7d4a"/>';
      }else if(tipo==='mercado'){
        out+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="#6b7278"/>';
        out+=telhado(x+4,y+4,w-8,34,'#2f6b45');
        for(var t3=0;t3<6;t3++)
          out+='<rect x="'+(x+4+t3*(w-8)/6)+'" y="'+(y+38)+'" width="'+((w-8)/6)+'" height="8" fill="'+(t3%2?'#e8b34b':'#c7503c')+'"/>';
        for(var v2=0;v2<8;v2++)
          out+='<rect x="'+(x+6+(v2%4)*12)+'" y="'+(y+54+Math.floor(v2/4)*13)+'" width="8.6" height="5.4" rx="1.8" fill="'+TELHADOS[Math.floor(rand()*TELHADOS.length)]+'"/>';
        if(crise)out+='<text x="'+cx+'" y="'+(y+h+1)+'" text-anchor="middle" font-size="10.5" font-weight="700" fill="#ff8a7a" stroke="#0a1419" stroke-width="3" paint-order="stroke">✕ fechado</text>';
      }else if(tipo==='industria'){
        out+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="#7a7264"/>';
        out+=telhado(x+4,y+8,w-18,h-26,'#8a8f96');
        out+='<line x1="'+(x+4)+'" y1="'+(cy-8)+'" x2="'+(x+w-14)+'" y2="'+(cy-8)+'" stroke="rgba(0,0,0,.3)" stroke-width="2"/>';
        out+='<circle cx="'+(x+w-9)+'" cy="'+(y+16)+'" r="5.4" fill="#6e5638" stroke="#c7503c" stroke-width="2.4"/>';
        out+='<circle cx="'+(x+w-9)+'" cy="'+(y+34)+'" r="4.4" fill="#8a6a48" stroke="#c7503c" stroke-width="2"/>';
        if(!reduz)for(var f=0;f<3;f++)
          out+='<circle cx="'+(x+w-9)+'" cy="'+(y+16)+'" r="4" fill="rgba(225,230,233,.55)">'+
            '<animate attributeName="cx" values="'+(x+w-9)+';'+(x+w+8)+'" dur="'+(3.6+f)+'s" begin="-'+(f*1.3)+'s" repeatCount="indefinite"/>'+
            '<animate attributeName="r" values="3.4;8.5" dur="'+(3.6+f)+'s" begin="-'+(f*1.3)+'s" repeatCount="indefinite"/>'+
            '<animate attributeName="opacity" values=".55;0" dur="'+(3.6+f)+'s" begin="-'+(f*1.3)+'s" repeatCount="indefinite"/></circle>';
        for(var cn=0;cn<4;cn++)
          out+='<rect x="'+(x+6+cn*11)+'" y="'+(y+h-15)+'" width="9" height="6" fill="'+['#3b6ea5','#c7503c','#2f6b45','#e8b34b'][cn]+'"/>';
      }
      return out;
    }
    var ICONES={escola:'🏫',hospital:'🏥',moradia:'🏠',mercado:'🛒',parque:'🌳',industria:'🏭'};
    for(var ly=0;ly<4;ly++)for(var lx=0;lx<5;lx++){
      var key=lx+','+ly,l=c.lotes[key],cen=centroLote(key),sel=c.sel===key;
      if(l)(porTipo[l.t]=porTipo[l.t]||[]).push(key);
      s+='<g data-act="cvLot" data-arg="'+u.sig+'|'+key+'" style="cursor:pointer">';
      if(l)s+=loteSat(l.t,cen[0],cen[1]);
      else{
        s+='<rect x="'+(cen[0]-CW/2+5)+'" y="'+(cen[1]-CH/2+5)+'" width="'+(CW-10)+'" height="'+(CH-10)+'" fill="rgba(112,96,58,.72)"/>';
        for(var g2=0;g2<7;g2++)
          s+='<circle cx="'+(cen[0]-CW/2+10+rand()*(CW-20)).toFixed(0)+'" cy="'+(cen[1]-CH/2+10+rand()*(CH-20)).toFixed(0)+'" r="'+(2.6+rand()*3).toFixed(1)+'" fill="rgba(70,110,58,.8)"/>';
        s+='<text x="'+cen[0]+'" y="'+(cen[1]+6)+'" text-anchor="middle" font-size="17" fill="rgba(255,240,200,.85)">+</text>';
      }
      s+='<rect x="'+(cen[0]-CW/2+4)+'" y="'+(cen[1]-CH/2+4)+'" width="'+(CW-8)+'" height="'+(CH-8)+'" fill="none" stroke="'+(sel?'#ffd97a':'rgba(255,214,110,.38)')+'" stroke-width="'+(sel?3.2:1.1)+'" '+(l?'':'stroke-dasharray="5 4"')+'/>';
      if(l)s+='<text x="'+(cen[0]+CW/2-13)+'" y="'+(cen[1]-CH/2+19)+'" font-size="14" style="pointer-events:none">'+ICONES[l.t]+'</text>';
      s+='</g>';
    }
    /* rio + ponte na parte de baixo */
    s+='<path d="M0,540 C80,518 170,552 260,534 C330,520 375,532 400,524 L400,620 L0,620 Z" fill="url(#satRio)"/>';
    if(!reduz)for(var on=0;on<8;on++)
      s+='<path d="M'+(on*52)+','+(566+(on%3)*15)+' q15,-5 32,0" stroke="rgba(170,225,245,.45)" stroke-width="1.7" fill="none">'+
        '<animate attributeName="opacity" values=".15;.6;.15" dur="'+(2.6+on*.4)+'s" repeatCount="indefinite"/></path>';
    s+='<rect x="176" y="492" width="30" height="128" fill="#454d54"/>';
    s+='<line x1="191" y1="492" x2="191" y2="620" stroke="rgba(255,230,160,.6)" stroke-width="1.8" stroke-dasharray="12 11"/>';
    s+='<rect x="172" y="528" width="38" height="6" fill="#e3ab3c"/><rect x="172" y="576" width="38" height="6" fill="#e3ab3c"/>';
    /* vida vista de cima: carros, gente, criancas, fila, praca */
    function carroTopo(path,cor,dur,ini){
      if(reduz)return '';
      return '<g><rect x="-8" y="-3.6" width="16" height="7.2" rx="2.6" fill="'+cor+'" stroke="rgba(0,0,0,.4)"/>'+
        '<rect x="-3.4" y="-2.8" width="6.8" height="5.6" rx="1.6" fill="#dfe9ee"/>'+
        '<animateMotion dur="'+dur+'s" begin="-'+(ini||0)+'s" repeatCount="indefinite" rotate="auto" path="'+path+'"/></g>';
    }
    function pontoAndando(path,cor,dur,ini,r){
      if(reduz)return '';
      return '<g><circle r="'+(r||2.6)+'" fill="'+cor+'" stroke="rgba(0,0,0,.45)" stroke-width=".8"/>'+
        '<animateMotion dur="'+dur+'s" begin="-'+(ini||0)+'s" repeatCount="indefinite" path="'+path+'"/></g>';
    }
    function ponto(x,y,cor,r){
      return '<circle cx="'+x.toFixed(0)+'" cy="'+y.toFixed(0)+'" r="'+(r||2.7)+'" fill="'+cor+'" stroke="rgba(0,0,0,.45)" stroke-width=".8"/>';
    }
    var vida='<g style="pointer-events:none">';
    vida+=carroTopo('M-14,34 L414,34','#d9534f',12,0)+carroTopo('M414,478 L-14,478','#4f9bc9',14,5)+
      carroTopo('M38,-14 L38,520','#e3ab3c',16,3)+carroTopo('M356,520 L356,-14','#e8e4da',15,8)+
      carroTopo('M184,486 L184,626','#7fd6a6',11,2)+carroTopo('M198,626 L198,486','#c25e7a',13,6);
    var nRua=crise?7:mood>65?20:13;
    for(var i=0;i<nRua;i++)
      vida+=pontoAndando(i%2?'M'+(LX+2*CW-6)+',60 L'+(LX+2*CW-6)+',452':'M30,'+(LY+CH-7)+' L372,'+(LY+CH-7),
        crise?'#e0553f':CORES_SAT[i%CORES_SAT.length],34+i*2.4,i*2.9);
    if(porTipo.escola&&porTipo.moradia){
      var a3=centroLote(porTipo.moradia[0]),b3=centroLote(porTipo.escola[0]);
      var nKid=clamp(Math.round(u.edu/14),1,7);
      for(var j=0;j<nKid;j++)
        vida+=pontoAndando('M'+a3[0]+','+(a3[1]+16)+' L'+b3[0]+','+(b3[1]+18)+' L'+a3[0]+','+(a3[1]+16),
          '#ffd97a',17+j*2.2,j*2.3,2.2);
    }
    if(porTipo.hospital){
      var hp=centroLote(porTipo.hospital[0]);
      var fila=u.sau<45?8:u.sau<60?5:u.sau<72?2:0;
      for(var q=0;q<fila;q++)vida+=ponto(hp[0]-22+q*7,hp[1]+CH/2-2,'#e8e2d2');
      if(fila>=4)vida+='<text x="'+hp[0]+'" y="'+(hp[1]+CH/2+13)+'" text-anchor="middle" font-size="10.5" font-weight="700" fill="#ff8a7a" stroke="#0a1419" stroke-width="3" paint-order="stroke">fila no hospital</text>';
    }
    var pc=porTipo.parque?centroLote(porTipo.parque[0]):[200,256];
    var nPraca=crise?12:mood>65?15:mood>45?9:3;
    for(var p2=0;p2<nPraca;p2++){
      var ang=p2*2.4,rr=8+(p2%3)*9;
      vida+=ponto(pc[0]+Math.cos(ang)*rr,pc[1]+Math.sin(ang)*rr*1.25,crise?'#e0553f':CORES_SAT[(p2+2)%CORES_SAT.length]);
    }
    if(crise)vida+='<text x="'+pc[0]+'" y="'+(pc[1]-34)+'" text-anchor="middle" font-size="11.5" font-weight="700" fill="#ff8a7a" stroke="#0a1419" stroke-width="3" paint-order="stroke">protesto na praça</text>';
    if(porTipo.mercado&&!crise){
      var mp=centroLote(porTipo.mercado[0]);
      var nMer=(S.idx&&S.idx.assist<45)?2:6;
      for(var m2=0;m2<nMer;m2++)vida+=ponto(mp[0]-18+m2*8,mp[1]+CH/2-3,CORES_SAT[(m2+4)%CORES_SAT.length]);
      if(S.idx&&S.idx.assist<45)vida+='<text x="'+mp[0]+'" y="'+(mp[1]+CH/2+12)+'" text-anchor="middle" font-size="10" fill="#ffb37a" stroke="#0a1419" stroke-width="3" paint-order="stroke">comida cara</text>';
    }
    if(porTipo.industria&&porTipo.moradia){
      var ia=centroLote(porTipo.moradia[porTipo.moradia.length-1]),ib=centroLote(porTipo.industria[0]);
      for(var w=0;w<5;w++)
        vida+=pontoAndando('M'+ia[0]+','+(ia[1]+18)+' L'+ib[0]+','+(ib[1]+20)+' L'+ia[0]+','+(ia[1]+18),
          '#9fb2bd',20+w*3,w*3.4);
    }
    var nOld=2;try{nOld=clamp(Math.round(demStats().s65*28),1,6)}catch(e){}
    for(var o=0;o<nOld;o++)vida+=ponto(pc[0]-24+o*9,pc[1]+36,'#e8e8e8',2.4);
    vida+='</g>';
    s+=vida;
    /* consequencia evidente */
    if(satFx&&satFx.sig===u.sig&&Date.now()<satFx.ate){
      var fc=centroLote(satFx.key),fcor=satFx.bom?'#7fd6a6':'#ff8a7a';
      s+='<g style="pointer-events:none"><rect x="'+(fc[0]-CW/2+1)+'" y="'+(fc[1]-CH/2+1)+'" width="'+(CW-2)+'" height="'+(CH-2)+'" fill="none" stroke="'+fcor+'" stroke-width="3.4">'+
        (reduz?'':'<animate attributeName="opacity" values="1;.3;1" dur="1.5s" repeatCount="indefinite"/>')+'</rect>'+
        '<text x="'+fc[0]+'" y="'+(fc[1]-CH/2-8)+'" text-anchor="middle" font-size="12" font-weight="700" fill="'+fcor+'" stroke="#0a1419" stroke-width="3.4" paint-order="stroke">'+satFx.txt+'</text></g>';
    }
    /* nuvens de satelite + vinheta */
    if(!reduz)for(var nu2=0;nu2<4;nu2++)
      s+='<g fill="rgba(255,255,255,.12)"><ellipse cx="'+(60+nu2*96)+'" cy="'+(90+nu2*130)+'" rx="52" ry="13"/>'+
        '<ellipse cx="'+(92+nu2*96)+'" cy="'+(98+nu2*130)+'" rx="36" ry="10"/>'+
        '<animateTransform attributeName="transform" type="translate" values="-70 0;70 0;-70 0" dur="'+(46+nu2*9)+'s" repeatCount="indefinite"/></g>';
    s+='<rect width="'+W+'" height="'+H+'" fill="none" stroke="rgba(2,8,12,.55)" stroke-width="30" opacity=".32"/>';
    s+='</svg>';
    return s;
  }
  function trocarCidadeSat(){
    try{
      if(!S||!S.mesaOpen)return;
      document.querySelectorAll('#cidade-viva svg:not(.cidade-sat)').forEach(function(svg){
        var u=ufOf(S.uf||'SP');if(!u)return;
        var tmp=document.createElement('div');tmp.innerHTML=cidadeSatSvg(u);
        var novo=tmp.firstChild;
        if(novo&&svg.parentNode)svg.parentNode.replaceChild(novo,svg);
        if(document.hidden&&novo&&novo.pauseAnimations)novo.pauseAnimations();
      });
    }catch(e){}
  }
  var _renderSat=render;
  render=function(){_renderSat.apply(this,arguments);trocarCidadeSat()};
  render();
})();

/* ===== Correcoes que tiram ponto (2026-12-26, nota 4,3/5) =====
   1) Tempo pausado na leitura: tutorial/metas, escolha do vice e
      modais de decisao, painel aberto e card de negociacao do globo
      nao consomem dias; retoma ao fechar, respeitando a pausa manual.
   2) Um painel por vez: abrir ferramenta/zoom fecha o anterior
      (card do globo, Codice etc. nao persistem por baixo); fechar
      sempre visivel; continuar partida abre limpo, sem painel.
   3) Fileira de zoom cabendo na tela (CSS em style.css).
   4) Card de efeito discreto no canto, some rapido ou ao tocar.
   5) Menu Mais sem duplicados, Noticias direto no topo.
   Bonus visual: veu neon mais translucido, cidade inicial mais
   densa e rotulos das Guianas sem sobreposicao (edicoes pontuais). */
(function(){
  function lendo(){
    try{
      if(!S||S.over)return false;
      if(S.coach!=null)return true;
      if(S.modals&&S.modals.length)return true;
      if(S.mesa&&S.mesa.p)return true;
      if((S.mapZoom||0)===-1&&S.selC)return true;
      return false;
    }catch(e){return false}
  }
  /* 1) relogio nao anda enquanto le; retoma ao fechar a leitura */
  var _advFx=advance, estavaLendo=false;
  advance=function(n){
    /* fluxo natural: so decisao/coach pausa de verdade; painel aberto
       apenas desacelera (1 dia por vez) para dar tempo de agir sem travar */
    try{
      if(S&&(S.coach!=null||(S.modals&&S.modals.length)))return;
      if(S&&((S.mesa&&S.mesa.p)||((S.mapZoom||0)===-1&&S.selC)))n=Math.min(n,1);
    }catch(e){}
    return _advFx.apply(this,arguments)};
  function checarLeitura(){
    try{
      var agora=lendo();
      if(agora&&!estavaLendo){estavaLendo=true}
      else if(!agora&&estavaLendo){
        estavaLendo=false;
        if(S&&!S.over&&!S.userPause&&!S.speed)S.speed=S.lastSp||1;
      }
      var tk=document.getElementById('ms-tk');
      if(tk&&S)tk.textContent=(S.modals&&S.modals.length)?'⏸ O país espera sua decisão'
        :(S.speed?(S.tick||'O tempo está correndo…'):'Pausado · toque em ▶ para o tempo correr');
    }catch(e){}
  }
  setInterval(checarLeitura,300);

  /* 2) um painel por vez */
  function fecharPaineis(exceto){
    try{
      if(!S)return;
      if(exceto!=='panel'&&S.mesa)S.mesa.p=null;
      if(exceto!=='globo')S.selC='';
      if(exceto!=='lupa')S.lupa=null;
      S.tnLay=false;
    }catch(e){}
  }
  try{
    var _mpFx=A.mesa_p;
    A.mesa_p=function(k){
      var abrindo=!(S.mesa&&S.mesa.p===k);
      if(abrindo)fecharPaineis('panel');
      return _mpFx.apply(this,arguments);
    };
    var _mgFx=A.mesa_go;
    if(_mgFx)A.mesa_go=function(t){fecharPaineis('panel');return _mgFx.apply(this,arguments)};
    var _mzFx=A.mapZoom;
    A.mapZoom=function(v){fecharPaineis('nada');var r=_mzFx.apply(this,arguments);try{if(S.mesa)S.mesa.p=null}catch(e){}return r};
    var _suFx=A.selUF;
    A.selUF=function(sig){fecharPaineis('nada');return _suFx.apply(this,arguments)};
    ['elenco','analise','help'].forEach(function(k){
      var f=A[k];if(!f)return;
      A[k]=function(){fecharPaineis('nada');return f.apply(this,arguments)};
    });
    var _scFx=A.selC;
    A.selC=function(c){fecharPaineis('globo');return _scFx.apply(this,arguments)};
    var _lgFx=A.loadGame;
    A.loadGame=function(){
      var r=_lgFx.apply(this,arguments);
      try{fecharPaineis('nada');if(S)S.speed=0}catch(e){}
      return r;
    };
  }catch(e){}
  A.fxFechaPais=function(){try{S.selC=''}catch(e){}};
  /* clique no globo abre o card: fecha painel que estiver por baixo;
     card do globo nao sobrevive fora do zoom Mundo */
  var ultimoPais='';
  function vigiarGlobo(){
    try{
      if(!S)return;
      if(S.selC&&S.selC!==ultimoPais){ultimoPais=S.selC;if(S.mesa)S.mesa.p=null;S.lupa=null}
      if(!S.selC)ultimoPais='';
      if(S.selC&&(S.mapZoom||0)!==-1&&S.mesa&&S.mesa.p!=='mun')S.selC='';
    }catch(e){}
  }
  setInterval(vigiarGlobo,300);

  /* 4) card de efeito discreto: some em ~3,5s ou ao tocar */
  document.addEventListener('click',function(e){
    var el=e.target&&e.target.closest&&e.target.closest('#ms-fx');
    if(el)el.style.display='none';
  },true);
  var fxTextoVisto='';
  setInterval(function(){
    try{
      var el=document.getElementById('ms-fx');
      if(el&&el.style.display!=='none'&&el.textContent&&el.textContent!==fxTextoVisto){
        fxTextoVisto=el.textContent;
        clearTimeout(el._tFx);
        el._tFx=setTimeout(function(){el.style.display='none'},3500);
      }
    }catch(e){}
  },250);

  /* 5) menu Mais limpo + fechar visivel no card do globo */
  try{
    var _mhFx=mesaHtml;
    mesaHtml=function(){
      var h=_mhFx.apply(this,arguments);
      try{
        if(S.mesa&&S.mesa.p==='menu'){
          /* Noticias direto no topo do menu, sem duplicar na grade */
          h=h.replace(/<button data-act="mesa_p" data-arg="tab:povo">Povo<\/button>/,'');
          h=h.replace('<h3>Governar</h3><div class="ms-grid">',
            '<h3>Governar</h3><div class="ms-grid"><button data-act="mesa_p" data-arg="tab:povo">📰 Notícias e povo</button>');
          /* Mundo ja esta na grade Governing: sai o duplicado do Entender */
          h=h.replace('<button data-act="mesa_p" data-arg="mun">Mundo</button>','');
          h=h.replace('<button data-act="mesa_p" data-arg="menu" class="tn-mais">Mais</button>','');
          h=h.replace('O tempo segue correndo enquanto você navega; pause no relógio quando quiser pensar.',
            'O tempo fica pausado enquanto você lê; ao fechar, volta a correr.');
        }
        if(h.indexOf('globo-card')>=0&&h.indexOf('fxFechaPais')<0)
          h=h.replace('<div class="globo-card">',
            '<div class="globo-card"><button class="fx-fecha" data-act="fxFechaPais" aria-label="Fechar negociação">✕ Fechar</button>');
      }catch(e){}
      return h;
    };
  }catch(e){}
  render();
})();

/* ===== Reforma de imersao: Sr. Mister, Historia ludica, Livre total (2026-12-26) =====
   Pedido do Fagner: menos leitura, mais imagem e imersao no enredo.
   - Sai o Seu Pombo, entra o Sr. Mister (rosto 3D aprovado): narrador/
     apresentador que pega o jogador pela mao, falas curtas tipo quadrinho.
   - Modo Historia ludico: abertura com o Sr. Mister, vice historico
     escolhido pelo jogador (Imperador / Visionario / Princesa), cada um
     com personalidade, falas proprias e efeito de jogo distinto;
     ferramentas apresentadas aos poucos conforme os atos avancam.
   - Modo Livre: simulador total, todas as funcoes liberadas do inicio.
   - Um foco por vez: painel/modal/card aberto esconde avisos, metas e
     laterais que competiam com o mapa/globo/cidade.
   Sistemas, saves e ferramentas preservados. */
(function(){
  var reduz=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  function arte(k){try{return (window.ARTE&&ARTE[k])||''}catch(e){return ''}}
  function imgMister(cls,alt){
    var a=arte('mister');if(!a)return '';
    return '<img class="'+(cls||'mr-avatar')+'" src="'+a+'" alt="'+(alt||'Sr. Mister, o narrador')+'" loading="lazy" onerror="this.remove()">';
  }
  function imgVice(k,cls){
    var a=arte('vice_'+k);if(!a)return '';
    return '<img class="'+(cls||'mr-avatar')+'" src="'+a+'" alt="'+VICES_HIST[k].nome+'" loading="lazy" onerror="this.remove()">';
  }

  /* ---------- vices historicos (personalidade + efeito distinto) ---------- */
  var VICES_HIST={
    imperador:{k:'hist_imp',arte:'imperador',nome:'D. Pedro II, o Imperador',curto:'o Imperador',
      lab:'Sábio e institucional',ideo:15,
      bio:'Cinquenta anos de reinado e um caderno de anotações. Acredita em instituições, ciência e paciência.',
      fala:'Governar é plantar árvores cuja sombra não veremos.',
      efeito:'Instituições fortes: elite e credibilidade sobem, escândalo cai.',
      aplica:function(){S.elite=clamp(S.elite+4,0,100);S.cred=clamp((S.cred==null?70:S.cred)+3,0,100);S.scandal=Math.max(0,(S.scandal||0)-3)},
      ano:function(){S.cred=clamp((S.cred==null?70:S.cred)+1,0,100);S.scandal=Math.max(0,(S.scandal||0)-1)},
      ok:['Com método e paciência, o país se firma.','Instituição respeitada é meio caminho andado.'],
      no:['Isso fere a ordem das coisas. Pense no longo prazo.','A pressa é má conselheira de Estado.'],
      mid:['Registrei no caderno. O tempo dirá.','Nem avanço, nem recuo. Observemos.'],
      conselho:'Cuide das instituições e da ciência. O resto vem com o tempo.',
      w:{elite:.6,cred:1,scandal:-.8,pop:.2,'i.educ':.8,'b.educ':1,infl:-.4,debt:-.006}},
    visionario:{k:'hist_vis',arte:'visionario',nome:'JK, o Visionário',curto:'o Visionário',
      lab:'Otimista e desenvolvimentista',ideo:5,
      bio:'Cinquenta anos em cinco. Quer estrada, indústria e cidade nova — e quer para ontem.',
      fala:'O Brasil não pode esperar. Nem nós.',
      efeito:'Desenvolvimento acelerado: popularidade e indústria sobem, caixa sente.',
      aplica:function(){S.pop=clamp(S.pop+3,0,100);S.treasury-=3;try{S.ind=clamp((S.ind||50)+3,0,100)}catch(e){}},
      ano:function(){S.pop=clamp(S.pop+.6,0,100);S.treasury-=.6},
      ok:['É isso! Obra andando, povo acreditando!','Cinquenta anos em cinco, presidente!'],
      no:['Parado não se constrói país. Acelere!','Isso é medo de fazer. Eu conheço esse cheiro.'],
      mid:['Pouco. Dá para sonhar maior.','Andou, mas devagar demais para o meu gosto.'],
      conselho:'Anuncie obra, abra estrada, mostre futuro. O povo segue quem constrói.',
      w:{pop:.8,ind:.6,treasury:-.1,debt:.004,'b.infra':1.6,'i.assist':.3,unemp:-.6}},
    princesa:{k:'hist_pri',arte:'princesa',nome:'Princesa Isabel',curto:'a Princesa',
      lab:'Firme e social',ideo:-25,
      bio:'Assinou a liberdade de um povo inteiro. Não negocia dignidade — nem com a própria coroa.',
      fala:'Há coisas que não se adiam: a dignidade é uma delas.',
      efeito:'Causa social: popularidade, assistência e saúde sobem; a elite torce o nariz.',
      aplica:function(){S.pop=clamp(S.pop+4,0,100);S.elite=clamp(S.elite-2,0,100);try{S.idx.assist=clamp(S.idx.assist+3,0,100);S.idx.saude=clamp(S.idx.saude+2,0,100)}catch(e){}},
      ano:function(){S.pop=clamp(S.pop+.5,0,100);try{S.idx.assist=clamp(S.idx.assist+.7,0,100)}catch(e){}},
      ok:['O povo sentiu. É assim que se governa.','Dignidade não é favor, é dever cumprido.'],
      no:['Isso pesa sobre quem já carrega demais.','Não assino embaixo dessa decisão.'],
      mid:['Um passo pequeno. O povo merece passos maiores.','Registrado. Cobro o próximo.'],
      conselho:'Olhe primeiro para quem tem menos. É lá que o país se decide.',
      w:{pop:.7,elite:-.4,'i.assist':1.2,'i.saude':.8,'b.assist':1.6,'b.saude':1,scandal:-.4}}
  };
  var HIST_POR_K={};
  Object.keys(VICES_HIST).forEach(function(chave){
    var v=VICES_HIST[chave];HIST_POR_K[v.k]=v;
    try{
      if(typeof VICES!=='undefined'&&!VICES.some(function(x){return x.k===v.k}))
        VICES.push({k:v.k,nome:v.nome,lab:v.lab,ideo:v.ideo,foto:1,bio:v.bio,w:v.w,pd:0,ok:v.ok,no:v.no,mid:v.mid});
    }catch(e){}
    try{
      if(typeof ELENCO!=='undefined'&&!ELENCO[v.k])
        ELENCO[v.k]={nome:v.nome,idade:'personagem histórico',papel:'Vice-presidente · '+v.lab,bio:v.bio,fala:v.fala,hist:chave};
    }catch(e){}
  });
  function viceHist(){try{return (S&&S.vice&&HIST_POR_K[S.vice.k])||null}catch(e){return null}}

  /* ---------- Sr. Mister no lugar do Seu Pombo ---------- */
  try{
    if(typeof ELENCO!=='undefined'&&ELENCO.pombo){
      ELENCO.pombo.nome='Sr. Mister';ELENCO.pombo.ap='o narrador';
      ELENCO.pombo.idade='idade que ele não revela';
      ELENCO.pombo.papel='Apresentador e narrador do seu mandato';
      ELENCO.pombo.bio='Elegante, intelectual e misterioso — tranças nagô, blazer casual e um relógio de bolso que marca a hora de todos os séculos. Ele atravessa a História para apresentar o seu governo: anuncia, explica em duas linhas e reage a cada decisão como quem já viu esse filme.';
      ELENCO.pombo.fala='Senhoras e senhores: o mandato vai começar.';
    }
  }catch(e){}
  try{
    var _eloFaceMr=eloFace;
    eloFace=function(k,s){
      if(k==='pombo'){var h=imgMister('mr-avatar');return h?h.replace('class="mr-avatar"','class="mr-avatar" width="'+(s||52)+'" height="'+(s||52)+'"'):_eloFaceMr(k,s)}
      var v=HIST_POR_K[k];
      if(v){var h2=imgVice(v.arte,'mr-avatar');if(h2)return h2.replace('class="mr-avatar"','class="mr-avatar" width="'+(s||52)+'" height="'+(s||52)+'"')}
      return _eloFaceMr(k,s);
    };
  }catch(e){}
  try{ pomboSvg=function(s){var h=imgMister('mr-avatar');return h?h.replace('class="mr-avatar"','class="mr-avatar" width="'+(s||44)+'" height="'+(s||44)+'"'):''}; }catch(e){}
  try{ pomboRosto=function(s){return pomboSvg(s)}; }catch(e){}

  /* falas curtas do Sr. Mister (quadrinho, 1-2 linhas) */
  var MR_FALAS={
    divida:['A dívida cresceu. O relógio dela não para, presidente.','Conta alta hoje, aperto amanhã. Eu já vi esse capítulo.'],
    inflacao:['Preço subindo é o povo pagando a conta no mercado.','Inflação: o imposto que ninguém votou.'],
    caixa:['Caixa cheio, sono tranquilo. Aproveite a cena.','Dinheiro em caixa é liberdade de escolher.'],
    crise:['Calma. Crise também é roteiro — e roteiro a gente reescreve.','Respira. O país já saiu de piores.'],
    vitoria:['Isso! A plateia sentiu. Continue assim.','Belo lance, presidente. A História anotou.'],
    normal:['Tudo calmo por aqui. Aproveite: calmaria também governa.','Sigo de olho no relógio — e no Congresso.']
  };
  function mrQuip(){
    try{
      var pool=MR_FALAS.normal;
      if(S){
        if(S.debt/S.pib>.9)pool=MR_FALAS.divida;
        else if(S.infl>7)pool=MR_FALAS.inflacao;
        else if(S.pop<35||S.scandal>50)pool=MR_FALAS.crise;
        else if(S.treasury>40)pool=MR_FALAS.caixa;
        else if(S.pop>62)pool=MR_FALAS.vitoria;
      }
      return pool[Math.floor(Math.random()*pool.length)];
    }catch(e){return MR_FALAS.normal[0]}
  }
  try{ quip=mrQuip; }catch(e){}
  try{
    pomboPanel=function(txt){
      return '<div class="panel mr-panel">'+imgMister('mr-avatar mr-entra')+
        '<div class="mr-balao"><b>Sr. Mister</b><p>"'+(txt||mrQuip())+'"</p></div>'+
        '<button data-act="analise" class="mr-rel">Relatório</button>'+
        '<button data-act="elenco" class="mr-rel">Elenco</button></div>';
    };
  }catch(e){}

  /* vice historico: card, conselho e reacoes com a voz dele */
  try{
    var _viceCardMr=viceCard;
    viceCard=function(){
      var v=viceHist();
      if(!v)return _viceCardMr.apply(this,arguments);
      return '<div class="panel mr-panel">'+imgVice(v.arte,'mr-avatar')+
        '<div class="mr-balao"><b>'+v.nome+'</b> <span class="mute small">vice · '+v.lab+' · confiança '+f0(S.vice.lea)+'%</span>'+
        '<p>"'+v.conselho+'"</p></div></div>';
    };
  }catch(e){}
  try{
    var _viceAdviceMr=viceAdvice;
    viceAdvice=function(){var v=viceHist();return v?v.conselho:_viceAdviceMr.apply(this,arguments)};
  }catch(e){}

  /* ---------- tela inicial: abertura com o Sr. Mister ---------- */
  var viceEscolhido=null;
  function telaAbertura(){
    var salvo='';
    try{
      var m=(typeof saveMeta==='function')?saveMeta():null;
      if(m)salvo='<div class="panel hi mr-salvo"><b>Jogo salvo</b><p class="small mute" style="margin:4px 0">'+(REGIMES[m.reg]?REGIMES[m.reg].nome:m.reg)+', ano '+m.y+'.</p><button class="pri" data-act="loadGame">Continuar jogo salvo</button></div>';
    }catch(e){}
    return salvo+
    '<div class="mr-abertura">'+imgMister('mr-heroi','Sr. Mister apresenta o Mandato')+
      '<div class="mr-balao mr-balao-heroi"><b>Sr. Mister</b>'+
      '<p>"Senhoras e senhores, o país é seu. Eu apresento, você decide — e a História assiste."</p></div></div>'+
    '<h1 class="title mr-titulo">Como você quer jogar?</h1>'+
    '<button class="card mr-modo" data-act="modo" data-arg="historia"><div class="body">'+
      '<h3>🎬 Modo História</h3><p class="small mute">Um enredo que prende: crise herdada, atos, personagens — e um <b>vice histórico</b> ao seu lado. Eu guio você pela mão, sem textão.</p></div></button>'+
    '<button class="card mr-modo" data-act="modo" data-arg="livre"><div class="body">'+
      '<h3>🏛️ Modo Livre</h3><p class="small mute">Simulador total: <b>todas as funções liberadas</b> desde o início. Cinco regimes, potência completa, sem roteiro.</p></div></button>';
  }
  function telaVice(){
    var cards=Object.keys(VICES_HIST).map(function(chave){
      var v=VICES_HIST[chave];
      return '<button class="card mr-vice-card" data-act="mrVice" data-arg="'+chave+'">'+
        imgVice(v.arte,'mr-vice-img')+
        '<div class="body"><h3>'+v.nome+'</h3><p class="small" style="color:var(--gold);margin:2px 0">'+v.lab+'</p>'+
        '<p class="small mute" style="margin:4px 0">"'+v.fala+'"</p>'+
        '<p class="small" style="margin:4px 0">⚡ '+v.efeito+'</p></div></button>';
    }).join('');
    return '<div class="row" style="padding:8px 0"><button data-act="modo_voltar">← Escolher outro modo</button></div>'+
      '<div class="mr-abertura mr-abertura-menor">'+imgMister('mr-heroi')+
      '<div class="mr-balao mr-balao-heroi"><b>Sr. Mister</b><p>"Todo presidente precisa de um vice. Eu trouxe três séculos para você escolher."</p></div></div>'+
      '<h1 class="title" style="font-size:28px">Quem será seu vice?</h1>'+cards;
  }
  try{
    var _vsMr=viewSetup;
    viewSetup=function(){
      try{
        if(!S&&typeof modoSel!=='undefined'){
          if(modoSel==null)return telaAbertura();
          if(modoSel==='vicehist')return telaVice();
        }
      }catch(e){}
      return _vsMr.apply(this,arguments);
    };
  }catch(e){}

  /* fluxo Historia: perfil -> vice historico -> comeca */
  A.mrVice=function(chave){
    viceEscolhido=chave;modoSel='historia';
    try{cpStart()}catch(e){console.error(e)}
    try{
      if(S){
        S.historia=true;S.livre=false;
        var v=VICES_HIST[chave];
        /* tira a escolha generica de vice: o vice e o historico */
        S.modals=(S.modals||[]).filter(function(m){return !(m.kind==='evento'&&m.ev&&/^Escolha seu/.test(m.ev.t||''))});
        S.vice={k:v.k,lea:75,since:S.year};
        try{v.aplica()}catch(e){}
        try{addLog(v.nome+' ('+v.lab+') é o seu vice-presidente.','e')}catch(e){}
        /* abertura empolgante e curta no lugar do textao do Ato 1 */
        S.modals=S.modals.filter(function(m){return !(m.kind==='texto'&&/ATO 1/.test(m.titulo||''))});
        S.modals.unshift({kind:'texto',ic:'estrela',titulo:'ATO 1 · A POSSE',mrAbertura:1,
          txt:'O padrinho caiu. O caixa está vazio. A cadeira é sua.<br><br><b>Sr. Mister:</b> "Eu apresento, '+v.curto+' aconselha, você decide. Sem textão: uma escolha de cada vez."'});
        S.mrGuia=0;
      }
    }catch(e){console.error(e)}
    render();
  };
  try{
    var _mcMr=A.modo_comecar;
    A.modo_comecar=function(){modoSel='vicehist';render()};
  }catch(e){}
  /* Modo Livre: tudo liberado, marcado no save */
  try{
    var _stMr=A.start;
    A.start=function(){
      var r=_stMr.apply(this,arguments);
      try{if(S&&typeof modoSel!=='undefined'&&modoSel==='livre'){S.livre=true;S.historia=false}}catch(e){}
      return r;
    };
  }catch(e){}

  /* ---------- Historia: ferramentas aos poucos, objetivo curto ---------- */
  function historiaOn(){try{return !!(S&&S.cp&&!S.cp.fim)}catch(e){return false}}
  /* ano em que cada ferramenta da barra abre na Historia */
  var LIBERA={fis:2026,orc:2026,'tab:orc':2026,pol:2026,cong:2026,'tab:cong':2026,'tab:partido':2026,mun:2026,menu:2026}; /* v21: tour ensina, nada trava */
  var NOME_FERR={pol:'Política',cong:'Congresso','tab:cong':'Congresso','tab:partido':'Partido',mun:'Mundo',fis:'Orçamento',orc:'Gabinete','tab:orc':'Gabinete'};
  function ferrLiberada(k){
    if(!historiaOn())return true;
    var ano=LIBERA[k];return ano==null||S.year>=ano;
  }
  try{
    var _mpMr=A.mesa_p;
    A.mesa_p=function(k){
      try{
        if(historiaOn()&&k&&LIBERA[k]!=null&&!ferrLiberada(k)){
          S.toast='Sr. Mister: "'+NOME_FERR[k]+' entra em cena em '+LIBERA[k]+'. Um ato de cada vez, presidente."';
          render();return;
        }
      }catch(e){}
      return _mpMr.apply(this,arguments);
    };
  }catch(e){}
  /* objetivo do ato em uma linha (sem textao) */
  function objetivoHtml(){
    if(!historiaOn())return '';
    var ato=S.year<2029?1:S.year<2032?2:3;
    var foco={2026:'🎯 Ato 1 · Feche o ano com caixa no azul',2027:'🎯 Ato 1 · Popularidade acima de 40%',
      2028:'🎯 Ato 1 · Militares acima de 40 e caixa positivo'}[S.year]||('🎯 Ato '+ato+' · Sobreviva e governe');
    var v=viceHist();
    return '<div class="mr-objetivo" role="status">'+foco+(v?' <span class="mute">· vice: '+v.nome+'</span>':'')+'</div>';
  }

  /* ---------- um foco por vez + Sr. Mister na mesa ---------- */
  function focoUnico(){
    try{
      if(!S){document.body.classList.remove('mr-foco','mr-historia');return}
      var ocupado=!!((S.modals&&S.modals.length)||(S.mesa&&S.mesa.p)||S.selC||S.lupa||S.coach!=null);
      document.body.classList.toggle('mr-foco',ocupado);
      document.body.classList.toggle('mr-historia',historiaOn());
    }catch(e){}
  }
  try{
    var _mhMr=mesaHtml;
    mesaHtml=function(){
      var h=_mhMr.apply(this,arguments);
      try{
        /* objetivo curto da Historia logo abaixo do topo */
        var obj=objetivoHtml();
        if(obj&&h.indexOf('mr-objetivo')<0)
          h=h.replace('<div class="ms-lay">',obj+'<div class="ms-lay">');
        /* ferramentas ainda fechadas na Historia ganham cadeado */
        if(historiaOn()){
          Object.keys(LIBERA).forEach(function(k){
            if(ferrLiberada(k))return;
            var re=new RegExp('(<button[^>]*data-act="mesa_p" data-arg="'+k+'"[^>]*>)([^<]*)(</button>)');
            h=h.replace(re,'$1🔒 $2<small class="mr-ano">'+LIBERA[k]+'</small>$3');
          });
        }
        /* Sr. Mister presente na mesa (avatar tocavel = relatorio) */
        if(h.indexOf('mr-mesa')<0&&!(S.mesa&&S.mesa.p)&&!S.selC)
          h=h.replace('<div class="ms-bar">',
            '<button class="mr-mesa" data-act="analise" aria-label="Sr. Mister: abrir o relatório">'+
            imgMister('mr-avatar')+'<span>Sr. Mister</span></button><div class="ms-bar">');
      }catch(e){}
      return h;
    };
  }catch(e){}

  /* ---------- modais: rosto, falas curtas, sem Pombo ---------- */
  function semPombo(h){
    return h.replace(/Seu Pombo/g,'Sr. Mister')
            .replace(/Relatório do Pombo/g,'Relatório do Sr. Mister')
            .replace(/relatório do Pombo/g,'relatório do Sr. Mister')
            .replace(/conselhos do Pombo/g,'conselhos do Sr. Mister')
            .replace(/painéis do Pombo/g,'painéis do Sr. Mister')
            .replace(/o pombo recomenda/g,'o Sr. Mister recomenda')
            .replace(/Pombo vê tudo/g,'O Sr. Mister vê tudo')
            .replace(/pombo na janela/g,'visita indesejada na janela')
            .replace(/pombo albino/g,'relógio de bolso do Sr. Mister');
  }
  try{
    var _vmMr=viewModal;
    viewModal=function(){
      var h=_vmMr.apply(this,arguments);
      try{
        if(!h)return h;
        h=semPombo(h);
        var m=S&&S.modals&&S.modals[0];
        if(!m)return h;
        /* cenas: quem fala "pombo" agora e o Sr. Mister com rosto */
        if(h.indexOf('cn-l')>=0){
          h=h.replace(/<span class="cn-n2">Sr\. Mister<\/span>/g,'<span class="cn-n2">Sr. Mister · narrador</span>');
        }
        /* evento/texto: cabecalho com o Sr. Mister apresentando */
        if((m.kind==='evento'||m.kind==='texto')&&h.indexOf('mr-cabeca')<0&&h.indexOf('cn-l')<0){
          var v=viceHist();
          var quem=(m.kind==='evento'&&v&&S.cp)?imgVice(v.arte,'mr-avatar')+ '<div class="mr-balao"><b>'+v.nome+'</b><p>"'+v.conselho+'"</p></div>'
            :imgMister('mr-avatar')+'<div class="mr-balao"><b>Sr. Mister</b><p>"'+mrQuip()+'"</p></div>';
          h=h.replace('<div class="body">','<div class="body"><div class="mr-cabeca">'+quem+'</div>');
          h=h.replace('<div class="body gbox">','<div class="body gbox"><div class="mr-cabeca">'+quem+'</div>');
        }
        /* jornal: coluna do Sr. Mister com rosto */
        if(m.kind==='jornal'&&h.indexOf('mr-jornal')<0){
          h=h.replace(/<b>Sr\. Mister:<\/b>/,'<span class="mr-jornal">'+imgMister('mr-avatar mr-mini')+'<b>Sr. Mister:</b></span>');
        }
        /* relatorio: rosto do Sr. Mister */
        if(m.kind==='analise'&&h.indexOf('mr-cabeca')<0){
          h=h.replace(/<svg[\s\S]*?<\/svg>/,imgMister('mr-avatar'));
        }
      }catch(e){}
      return h;
    };
  }catch(e){}
  /* cenas de gabinete: 'pombo' vira Sr. Mister com rosto */
  try{
    var _cnWhoMr=cnWho;
    cnWho=function(w){
      if(w==='pombo')return{n:'Sr. Mister',f:imgMister('mr-avatar'),it:1};
      if(w==='vice'){var v=viceHist();if(v)return{n:v.nome,f:imgVice(v.arte,'mr-avatar')}}
      return _cnWhoMr(w);
    };
  }catch(e){}

  /* ---------- tutorial: Sr. Mister pegando pela mao ---------- */
  try{
    if(typeof COACH!=='undefined'&&COACH.length>=4){
      COACH[0].t='Eu sou o Sr. Mister';
      COACH[0].d='Estes três números são o país: economia, caixa e popularidade. Só isso por enquanto.';
      COACH[1].t='O tempo corre — você manda nele';
      COACH[1].d='▶ acelera, ❚❚ pausa. Decisão importante para o relógio sozinha.';
      COACH[2].t='Este é o seu país';
      COACH[2].d='Toque num estado, gire o globo, entre na cidade. Imagem primeiro, número depois.';
      COACH[3].t='É aqui que você decide';
      COACH[3].d='Poucos botões, um foco por vez. Cada escolha mostra o efeito antes.';
    }
  }catch(e){}
  function coachMister(){
    try{
      var card=document.querySelector('#ms-coach .co-card');
      if(card&&!card.querySelector('.mr-coach')){
        var d=document.createElement('div');d.className='mr-coach';
        d.innerHTML=imgMister('mr-avatar')+'<b>Sr. Mister</b>';
        card.insertBefore(d,card.firstChild);
      }
    }catch(e){}
  }

  /* ---------- efeito anual do vice historico + virada de ato ---------- */
  try{
    var _cyMr=closeYear;
    closeYear=function(){
      var r=_cyMr.apply(this,arguments);
      try{
        var v=viceHist();
        if(v&&historiaOn()&&S&&!S.over)v.ano();
      }catch(e){}
      return r;
    };
  }catch(e){}

  /* toast vira fala do Sr. Mister; foco unico a cada render */
  var _renderMr=render;
  render=function(){
    _renderMr.apply(this,arguments);
    try{
      focoUnico();coachMister();
      /* some com o Pombo de qualquer texto que escapou */
      document.querySelectorAll('#app .panel, #app .modal, #app .ms').forEach(function(el){
        if(el.innerHTML.indexOf('Seu Pombo')>=0&&!el.querySelector('canvas'))
          el.innerHTML=semPombo(el.innerHTML);
      });
    }catch(e){}
  };
  setInterval(focoUnico,400);
  render();
})();

/* ===== Enredo 4 meios x 4 finais, boneco do jogador, razao x emocao (2026-12-26) =====
   Desenho do Fagner: Sr. Mister = razao/lente (avisa, orienta, mostra o peso,
   falas curtas, chama pelo nome com tratamento); vice historico = emocao
   (filosofia propria, conselho bom e ruim guiado por emocao/popularidade);
   jogador no meio decide. Cada decisao importante empurra um dos 4 meios;
   climax no 3o ano cobra do caminho; 4 finais sem final certo, so consequencia.
   Artes: as geradas e aprovadas na conversa, recortadas sem mudar o estilo. */
(function(){
  function arte(k){try{return (window.ARTE&&ARTE[k])||''}catch(e){return ''}}
  function img(k,cls,alt){var a=arte(k);if(!a)return '';
    return '<img class="'+cls+'" src="'+a+'" alt="'+(alt||'')+'" loading="lazy" onerror="this.remove()">';}
  function esc(s){return String(s||'').replace(/[<>"]/g,'')}
  function historia(){try{return !!(S&&S.cp&&!S.cp.fim)}catch(e){return false}}
  function trat(){try{
    var n=(S&&S.prof&&S.prof.nome)||(typeof setup!=='undefined'&&setup.pnome)||'';
    n=String(n).trim().split(/\s+/)[0];
    var gen=(S&&S.prof&&S.prof.gen)||(typeof setup!=='undefined'&&setup.gen)||'o';
    return (gen==='a'?'Presidenta ':'Presidente ')+(n||'');
  }catch(e){return 'Presidente'}}
  var VICE_INFO={
    hist_imp:{nome:'D. Pedro II',curto:'o Imperador',curto:'o Imperador',arte:'vice_imperador',reage:'vice_imp_reage',
      conselho:function(){return S.scandal>35?'A instituição sangra, '+trat()+'. Limpe a casa antes que a casa caia.':
        S.elite<40?'Sem as instituições, sobra só a sua vontade. E vontade passa.':
        'Pense em cinquenta anos, '+trat()+'. O resto é ruído.'}},
    hist_vis:{nome:'JK, o Visionário',curto:'o Visionário',arte:'vice_visionario',reage:'vice_vis_reage',
      conselho:function(){return S.pop<40?'O povo quer ver obra, '+trat()+'! Anuncie algo grande, já!':
        S.treasury>30?'Caixa cheio parado é país parado. Invista, '+trat()+'!':
        'Cinquenta anos em cinco, '+trat()+'. Acelere!'}},
    hist_pri:{nome:'Princesa Isabel',curto:'a Princesa',arte:'vice_princesa',reage:'vice_pri_reage',
      conselho:function(){return S.pop<40?'O povo está cansado, '+trat()+'. Olhe para quem tem menos.':
        (S.idx&&S.idx.assist<45)?'Quem tem fome não espera o próximo ato, '+trat()+'.':
        'Dignidade primeiro, '+trat()+'. O resto se ajeita.'}}
  };
  function vice(){try{return (S&&S.vice&&VICE_INFO[S.vice.k])||null}catch(e){return null}}

  /* ---------- boneco do jogador: cor, sexo e vestimenta ---------- */
  var BONECO=[
    {k:'jog1',gen:'o',n:'Homem negro · terno escuro'},
    {k:'jog2',gen:'a',n:'Mulher branca · terninho claro'},
    {k:'jog3',gen:'o',n:'Homem moreno · casual elegante'},
    {k:'jog4',gen:'a',n:'Mulher morena · vestido verde'},
    {k:'jog5',gen:'a',n:'Mulher negra · faixa presidencial'}
  ];
  try{ if(typeof setup!=='undefined'&&!setup.boneco)setup.boneco='jog1'; }catch(e){}
  A.pickBoneco=function(k){
    var b=BONECO.find(function(x){return x.k===k});if(!b)return;
    setup.boneco=k;setup.gen=b.gen;render();
  };
  function bonecoK(){try{return (S&&S.boneco)||setup.boneco||'jog1'}catch(e){return 'jog1'}}
  function bonecoHtml(cls){return img(bonecoK(),cls||'mr-boneco','Você, '+trat())}
  /* injeta a escolha do boneco na tela de perfil (antes da posse e no livre) */
  try{
    var _vsB=viewSetup;
    viewSetup=function(){
      var h=_vsB.apply(this,arguments);
      try{
        if(!S&&h.indexOf('mr-bonecos')<0&&h.indexOf('Seu perfil')>=0){
          var cards=BONECO.map(function(b){
            var on=setup.boneco===b.k;
            return '<button class="mr-boneco-card'+(on?' on':'')+'" data-act="pickBoneco" data-arg="'+b.k+'" aria-pressed="'+on+'">'+
              img(b.k,'mr-boneco-img',b.n)+'<span>'+b.n+'</span></button>';
          }).join('');
          var box='<div class="panel mr-criacao">'+img('criacao','mr-criacao-img','Criação do seu personagem')+
            '<p class="small" style="margin:8px 0 4px"><b>Seu boneco no jogo</b> — escolha cor, sexo e vestimenta. O Sr. Mister vai te chamar pelo nome.</p>'+
            '<div class="mr-bonecos">'+cards+'</div></div>';
          h=h.replace(/(<h2[^>]*>Seu perfil<\/h2>)/,'$1'+box);
          if(h.indexOf('mr-bonecos')<0)h=box+h;
        }
      }catch(e){}
      return h;
    };
  }catch(e){}
  /* grava o boneco no save ao comecar */
  try{
    var _stB=A.start;
    A.start=function(){var r=_stB.apply(this,arguments);
      try{if(S)S.boneco=setup.boneco||'jog1'}catch(e){}
      return r;};
  }catch(e){}

  /* ---------- enredo: 4 meios ---------- */
  var MEIOS={
    construtor:{n:'O Construtor',ic:'🏗️',d:'obras, cidade e economia'},
    negociador:{n:'O Negociador',ic:'🤝',d:'Congresso, coalizão e acordos'},
    pulso:{n:'O Pulso Firme',ic:'🛡️',d:'ordem, autoridade e decisão dura'},
    visionario:{n:'O Visionário',ic:'🚀',d:'tecnologia, mundo e futuro'}
  };
  function enredo(){
    if(!S)return null;
    if(!S.enredo)S.enredo={meios:{construtor:0,negociador:0,pulso:0,visionario:0},climax:false,final:null,decisoes:0};
    return S.enredo;
  }
  function meioLider(){
    var e=enredo();if(!e)return null;
    var best=null,bv=0;
    Object.keys(MEIOS).forEach(function(k){if(e.meios[k]>bv){bv=e.meios[k];best=k}});
    return bv>0?best:null;
  }
  var RX={
    construtor:/obra|infra|estrada|hospital|escola|constru|invest|subs[íi]dio|ind[úu]stria|gastar|gasto|cidade|moradia|saneamento|ferrovia|porto|energia/i,
    negociador:/negoci|acordo|coaliza|congresso|centr[ãa]o|minist[ée]rio|entrevista|di[áa]logo|pacto|aliad|emenda|base|conversa/i,
    pulso:/ex[ée]rcito|ordem|seguran[çc]a|pol[íi]cia|decreto|s[íi]tio|reprim|prender|duro|cort|corte|ajuste|for[çc]a|militar/i,
    visionario:/tecnolog|ci[êe]ncia|futuro|espa[çc]o|digital|inova|mundo|com[ée]rcio|export|aposta|sat[ée]lite|nuclear|universidade/i
  };
  function empurraMeio(texto,peso){
    if(!S||S.over)return null;
    var e=enredo(),achou=null;
    Object.keys(RX).forEach(function(k){if(RX[k].test(texto)){e.meios[k]+=(peso||1);if(!achou)achou=k}});
    if(achou)e.decisoes++;
    return achou;
  }
  /* caminho se formando: chip curto na mesa (historia) */
  function caminhoHtml(){
    if(!historia())return '';
    var k=meioLider();if(!k)return '';
    var m=MEIOS[k];
    return '<div class="mr-caminho" role="status">'+m.ic+' Seu caminho: <b>'+m.n+'</b> <span class="mute">· '+m.d+'</span></div>';
  }

  /* ---------- palco: razao x emocao ---------- */
  function falaMister(contexto){
    var t=trat();
    if(contexto==='decisao'){
      if(S.treasury<5)return{pose:'mr_avisa',txt:t+', o caixa está quase vazio. Essa assinatura tem peso.'};
      if(S.debt/S.pib>1)return{pose:'mr_preocupa',txt:'Dívida acima do PIB, '+t+'. Cada decisão agora cobra juros.'};
      if(S.scandal>45)return{pose:'mr_avisa',txt:'Escândalo alto, '+t+'. O Congresso está de olho — e eu também.'};
      if(S.pop<35)return{pose:'mr_preocupa',txt:'A rua está impaciente, '+t+'. Escolha pensando no amanhã.'};
      return{pose:'mr_apresenta',txt:'A cadeira é sua, '+t+'. Olhe bem antes de assinar.'};
    }
    return{pose:'mr_apresenta',txt:'Estou aqui, '+t+'.'};
  }
  function palcoHtml(modo){
    var v=vice(),fm=falaMister(modo||'decisao');
    var h='<div class="mr-palco">';
    h+='<div class="mr-ator">'+img(fm.pose,'mr-ator-img','Sr. Mister')+
       '<div class="mr-balao"><b>Sr. Mister</b><p>"'+esc(fm.txt)+'"</p></div></div>';
    h+='<div class="mr-ator mr-ator-voce">'+bonecoHtml('mr-ator-img mr-voce')+
       '<div class="mr-balao mr-balao-voce"><b>'+esc(trat())+'</b><p>Você decide.</p></div></div>';
    if(v)h+='<div class="mr-ator">'+img(v.reage,'mr-ator-img',v.nome)+
       '<div class="mr-balao mr-balao-vice"><b>'+esc(v.nome)+'</b><p>"'+esc(v.conselho())+'"</p></div></div>';
    return h+'</div>';
  }
  /* decisao: palco no topo do modal de evento (historia com vice historico) */
  try{
    var _vmB=viewModal;
    viewModal=function(){
      var h=_vmB.apply(this,arguments);
      try{
        if(!h||!S)return h;
        var m=S.modals&&S.modals[0];
        if(m&&m.kind==='evento'&&historia()&&vice()&&h.indexOf('mr-palco')<0){
          h=h.replace(/<div class="mr-cabeca">[\s\S]*?<\/div><\/div>/,'');
          if(h.indexOf('cn-scroll')>=0)h=h.replace(/(<h2[^>]*>[\s\S]*?<\/h2>)/,'$1'+palcoHtml('decisao'));
          else{h=h.replace('<div class="body">','<div class="body">'+palcoHtml('decisao'));
          h=h.replace('<div class="body gbox">','<div class="body gbox">'+palcoHtml('decisao'));}
        }
        /* final do enredo: cena aprovada em destaque */
        if(m&&m.mrFinal&&h.indexOf('mr-final-img')<0){
          h=h.replace('<div class="body">','<div class="body">'+img(m.mrFinal,'mr-final-img','Cena do final')+palcoFinal(m));
          h=h.replace('<div class="body gbox">','<div class="body gbox">'+img(m.mrFinal,'mr-final-img','Cena do final')+palcoFinal(m));
        }
        if(m&&m.mrClimax&&h.indexOf('mr-palco')<0){
          h=h.replace('<div class="body">','<div class="body mr-crise">'+palcoHtml('decisao'));
          h=h.replace('<div class="body gbox">','<div class="body gbox mr-crise">'+palcoHtml('decisao'));
        }
      }catch(e){}
      return h;
    };
  }catch(e){}
  function palcoFinal(m){
    var v=vice();
    var h='<div class="mr-palco mr-palco-final">';
    h+='<div class="mr-ator">'+img(m.mrPose||'mr_apresenta','mr-ator-img','Sr. Mister')+
       '<div class="mr-balao"><b>Sr. Mister</b><p>"'+esc(m.mrFala||'')+'"</p></div></div>';
    h+='<div class="mr-ator mr-ator-voce">'+bonecoHtml('mr-ator-img mr-voce')+
       '<div class="mr-balao mr-balao-voce"><b>'+esc(trat())+'</b><p>'+esc(m.mrMeio||'')+'</p></div></div>';
    if(v)h+='<div class="mr-ator">'+img(v.reage,'mr-ator-img',v.nome)+
       '<div class="mr-balao mr-balao-vice"><b>'+esc(v.nome)+'</b><p>"'+esc(m.mrVice||v.conselho())+'"</p></div></div>';
    return h+'</div>';
  }

  /* ---------- decisao importante empurra o meio + reacao curta ---------- */
  var falaPalco=null;
  try{
    var _evB=A.evento;
    A.evento=function(i){
      var m=S&&S.modals&&S.modals[0],op=m&&m.ev&&m.ev.op&&m.ev.op[+i];
      var pop0=S?S.pop:0,txt=op?((m.ev.t||'')+' '+(op.t||'')):'';
      var r=_evB.apply(this,arguments);
      try{
        if(op&&historia()){
          var k=empurraMeio(txt,1),d=S.pop-pop0,v=vice();
          falaPalco={ate:Date.now()+6500,
            mister:d>=2?{pose:'mr_comemora',txt:'A plateia sentiu, '+trat()+'. A História anotou.'}:
                   d<=-2?{pose:'mr_preocupa',txt:'Doeu, '+trat()+'. Toda escolha cobra de alguém.'}:
                   {pose:'mr_avisa',txt:'Registrado, '+trat()+'. O caminho se forma decisão a decisão.'},
            vice:v?(d>=0?'O povo sentiu, '+trat()+'. É assim que se governa.':'Isso pesa, '+trat()+'. Eu tentei avisar.'):null,
            meio:k?MEIOS[k].ic+' '+MEIOS[k].n:null};
        }
      }catch(e){}
      return r;
    };
  }catch(e){}
  /* construir na cidade = Construtor */
  try{
    var _cvB=A.cvBuild;
    if(_cvB)A.cvBuild=function(){var r=_cvB.apply(this,arguments);
      try{if(historia())empurraMeio('construir obra na cidade',1)}catch(e){}
      return r;};
  }catch(e){}

  /* ---------- climax no 3o ano: cobra do caminho ---------- */
  var CLIMAX={
    construtor:{t:'O CLÍMAX · A OBRA PARA',txt:'As obras que ergueram seu nome pararam: o caixa não acompanhou o concreto. Empreiteiras cobram, guindastes dormem e a cidade que você construiu pergunta quem paga.',
      op:[{t:'Pagar e terminar, cortando o resto (caixa --, povo +)',f:function(){S.treasury-=15;S.pop+=3;S.elite-=2}},
          {t:'Parar tudo e renegociar (povo --, caixa +)',f:function(){S.pop-=5;S.treasury+=6;S.scandal+=2}},
          {t:'Vender concessões e seguir construindo (elite +, povo -)',f:function(){S.elite+=4;S.pop-=2;S.treasury+=10}}]},
    negociador:{t:'O CLÍMAX · A BASE RACHA',txt:'Você negociou com todo mundo — e todo mundo cobrou ao mesmo tempo. A coalizão racha em público e cada aliado quer ser o primeiro a sair do barco.',
      op:[{t:'Reunir todos e pagar o preço da unidade (escândalo +, base +)',f:function(){S.scandal+=6;S.elite+=3;S.pop-=2}},
          {t:'Romper com metade e governar com o povo (povo +, elite --)',f:function(){S.pop+=4;S.elite-=6}},
          {t:'Ceder o governo a um acordo de bastidor (povo --, estabilidade +)',f:function(){S.pop-=4;S.scandal+=3;S.cred=Math.min(100,(S.cred||70)+4)}}]},
    pulso:{t:'O CLÍMAX · A RUA EXPLODE',txt:'A ordem segurou por anos — até não segurar mais. A rua que você apertou volta maior, e os quartéis perguntam se ainda vale a pena obedecer.',
      op:[{t:'Apertar mais uma vez (militares +, povo ---)',f:function(){S.mil+=6;S.pop-=8;S.scandal+=4}},
          {t:'Abrir diálogo e soltar a corda (povo +, militares -)',f:function(){S.pop+=6;S.mil-=5}},
          {t:'Trocar o comando e pedir desculpas ao país (povo +, elite -)',f:function(){S.pop+=3;S.elite-=3;S.mil-=3}}]},
    visionario:{t:'O CLÍMAX · A APOSTA COBRA',txt:'Sua aposta no futuro chegou à mesa: ou vira o país novo que você prometeu, ou vira a conta que ninguém quer pagar. O mundo inteiro está olhando.',
      op:[{t:'Dobrar a aposta (caixa --, futuro + ou --)',f:function(){S.treasury-=12;if(S.cred>=60){S.pop+=5;S.growthShock=(S.growthShock||0)+1.5}else{S.pop-=5;S.infl+=1.5}}},
          {t:'Recuar e proteger o caixa (elite +, sonho -)',f:function(){S.elite+=3;S.pop-=3;S.treasury+=5}},
          {t:'Chamar o mundo para dividir a aposta (acordos +, soberania -)',f:function(){S.treasury+=10;S.pop-=2;S.elite+=2}}]}
  };
  function disparaClimax(){
    var e=enredo();if(!e||e.climax)return;
    var k=meioLider()||'negociador',c=CLIMAX[k];
    e.climax=true;e.meioClimax=k;
    document.body.classList.add('mr-crise-luz');
    setTimeout(function(){document.body.classList.remove('mr-crise-luz')},4000);
    S.modals.unshift({kind:'evento',mrClimax:1,ev:{ic:'estrela',t:c.t,
      txt:c.txt+'<br><br><b>Sr. Mister:</b> "'+trat()+', este é o capítulo que suas escolhas escreveram. Não há final certo. Há consequência."',
      op:c.op}});
    try{addLog('Clímax do enredo: '+c.t+' (caminho '+MEIOS[k].n+').','bad')}catch(e2){}
  }
  try{
    var _cyB=closeYear;
    closeYear=function(){
      var r=_cyB.apply(this,arguments);
      try{
        if(historia()&&!S.over&&S.year>=2029)disparaClimax();
      }catch(e){}
      return r;
    };
  }catch(e){}

  /* ---------- 4 finais: consequencia calculada, cena aprovada ---------- */
  function calculaFinal(){
    var e=enredo(),k=meioLider();
    var div=S.debt/S.pib,score=S.pop*.5+(S.cred||70)*.2+S.elite*.15+S.mil*.15-S.scandal*.35-Math.max(0,div-.8)*40;
    if(S.over||S.pop<22||S.scandal>70||div>1.6)return'colapso';
    if(score>=52&&S.pop>=48&&div<1.05)return'legado';
    if(S.pop>=42)return'amarga';
    return'honrosa';
  }
  var FINAIS={
    legado:{arte:'fim_legado',pose:'mr_comemora',tit:'FINAL · LEGADO',
      fala:function(){return trat()+', olhe essa multidão. Quatro anos atrás era um país dividido e endividado. Hoje o seu nome está na História — e eu tive a honra de apresentar.'},
      vice:'Eu sabia. Você ouviu o país — e ele respondeu.'},
    amarga:{arte:'fim_amarga',pose:'mr_preocupa',tit:'FINAL · VITÓRIA AMARGA',
      fala:function(){return 'Você venceu, '+trat()+'. Mas olhe o custo na mesa: a conta ficou, a divisão ficou. Vitória também tem preço — e você pagou.'},
      vice:'Vencemos. Só não me peça para sorrir hoje.'},
    honrosa:{arte:'fim_honrosa',pose:'mr_apresenta',tit:'FINAL · QUEDA HONROSA',
      fala:function(){return 'Não foi a vitória, '+trat()+'. Mas desça essa rampa de cabeça erguida: o país que você entrega é melhor do que o que você pegou. Isso também é História.'},
      vice:'Perdemos a eleição. Não perdemos a dignidade.'},
    colapso:{arte:'fim_colapso',pose:'mr_preocupa',tit:'FINAL · COLAPSO',
      fala:function(){return trat()+'... eu avisei em cada capítulo. A cortina fecha agora — não por falta de talento, mas porque toda escolha, um dia, cobra.'},
      vice:'Eu tentei avisar. Não deu.'}
  };
  function mostraFinal(qual){
    var e=enredo();if(!e||e.final)return;
    var f=FINAIS[qual]||FINAIS.honrosa,k=meioLider();
    e.final=qual;
    S.modals.unshift({kind:'texto',ic:'estrela',titulo:f.tit,mrFinal:f.arte,mrPose:f.pose,
      mrFala:f.fala(),mrVice:f.vice,
      mrMeio:k?('Seu caminho foi '+MEIOS[k].ic+' '+MEIOS[k].n+'. Sem final certo: só consequência.'):'',
      txt:'<b>'+f.tit+'</b><br>'+(k?'Seu caminho: <b>'+MEIOS[k].ic+' '+MEIOS[k].n+'</b> ('+MEIOS[k].d+').<br>':'')+
        'Popularidade '+Math.round(S.pop)+'% · dívida '+Math.round(S.debt/S.pib*100)+'% do PIB · escândalo '+Math.round(S.scandal)+'.<br>'+
        '<span class="mute">O Modo História se fecha aqui. Seu governo pode continuar em modo livre.</span>'});
    try{addLog(f.tit+' — enredo concluído pelo caminho '+(k?MEIOS[k].n:'sem meio dominante')+'.','e')}catch(e2){}
    if(qual==='legado')confete();
  }
  function confete(){
    try{
      if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;
      var c=document.createElement('div');c.className='mr-confete';c.setAttribute('aria-hidden','true');
      for(var i=0;i<70;i++){var s=document.createElement('i');
        s.style.left=(Math.random()*100)+'vw';
        s.style.background=['#e3ab3c','#58b88a','#4f9bc9','#d95a43','#fff3c4'][i%5];
        s.style.animationDelay=(Math.random()*.8)+'s';
        s.style.transform='rotate('+(Math.random()*360)+'deg)';
        c.appendChild(s);}
      document.body.appendChild(c);
      setTimeout(function(){c.remove()},4200);
    }catch(e){}
  }
  /* fim da historia (cpFinal) e colapso (endGame) ganham a cena dos 4 finais */
  try{
    var _cpF=cpFinal;
    cpFinal=function(rota){
      var r=_cpF.apply(this,arguments);
      try{
        var q=calculaFinal();
        if(rota==='sitio'&&S.over)q='colapso';
        mostraFinal(q);
      }catch(e){}
      return r;
    };
  }catch(e){}
  try{
    var _egB=endGame;
    endGame=function(t,x){
      var r=_egB.apply(this,arguments);
      try{if(S&&S.cp&&!S.cp.fim)mostraFinal('colapso')}catch(e){}
      return r;
    };
  }catch(e){}

  /* ---------- mesa: caminho + palco de reacao + boneco presente ---------- */
  try{
    var _mhB=mesaHtml;
    mesaHtml=function(){
      var h=_mhB.apply(this,arguments);
      try{
        var cam=caminhoHtml();
        if(cam&&h.indexOf('mr-caminho')<0)h=h.replace('<div class="ms-lay">',cam+'<div class="ms-lay">');
        /* boneco do jogador ao lado do Sr. Mister na mesa */
        if(h.indexOf('mr-mesa-voce')<0&&!(S.mesa&&S.mesa.p)&&!S.selC)
          h=h.replace('<div class="ms-bar">',
            '<div class="mr-mesa-voce" aria-label="'+esc(trat())+'">'+bonecoHtml('mr-avatar mr-voce-avatar')+
            '<span>'+esc(trat())+'</span></div><div class="ms-bar">');
      }catch(e){}
      return h;
    };
  }catch(e){}
  /* reacao curta depois da decisao: um foco, some sozinha */
  function pintaPalco(){
    try{
      var old=document.getElementById('mr-reacao');
      if(!falaPalco||Date.now()>falaPalco.ate||!S||(S.modals&&S.modals.length)){
        if(old)old.remove();return;
      }
      if(old)return;
      var v=vice(),d=document.createElement('div');
      d.id='mr-reacao';d.className='mr-reacao';d.setAttribute('role','status');
      d.innerHTML=img(falaPalco.mister.pose,'mr-ator-img','Sr. Mister')+
        '<div class="mr-balao"><b>Sr. Mister</b><p>"'+esc(falaPalco.mister.txt)+'"</p>'+
        (falaPalco.vice&&v?'<p class="mr-reacao-vice"><b>'+esc(v.nome)+':</b> "'+esc(falaPalco.vice)+'"</p>':'')+
        (falaPalco.meio?'<p class="mr-reacao-meio">'+esc(falaPalco.meio)+'</p>':'')+'</div>'+
        bonecoHtml('mr-ator-img mr-voce');
      d.onclick=function(){falaPalco=null;d.remove()};
      document.body.appendChild(d);
    }catch(e){}
  }
  var _renderB=render;
  render=function(){_renderB.apply(this,arguments);try{if(historia()&&S.coach!=null){S.coach=null;document.body.classList.remove('coaching')}document.body.classList.toggle('mr-modal',!!(S&&S.modals&&S.modals.length));pintaPalco()}catch(e){}};
  setInterval(pintaPalco,500);
  /* abertura da historia com a frase do Fagner */
  try{
    var _mrV=A.mrVice;
    if(_mrV)A.mrVice=function(chave){
      var r=_mrV.apply(this,arguments);
      try{
        if(S){
          S.boneco=setup.boneco||'jog1';enredo();if('coach' in S)S.coach=null;document.body.classList.remove('coaching');
          S.modals=S.modals.filter(function(m){return !(m.kind==='texto'&&/ATO 1/.test(m.titulo||''))});
          S.modals.unshift({kind:'texto',ic:'estrela',titulo:'ATO 1 · A POSSE',mrAbertura:1,
            txt:'<b>Sr. Mister:</b> "Quatro anos. Um país. O que você fizer aqui, fica, '+trat()+'."<br><br>'+
            'O padrinho caiu, o caixa está vazio e o país está dividido. Uma escolha de cada vez, sem textão — eu fico do seu lado.'});
        }
      }catch(e){}
      render();return r;
    };
  }catch(e){}
  render();
})();

/* ===== Melhorias "seu Ze": prender o jogador leigo (2026-12-26) =====
   Desenho do Fagner: decisao ludica narrada pelo Sr. Mister e pelo vice
   (sem placas razao/emocao: subentendido, o jogador aprende sozinho),
   numeros escondidos sob demanda na Historia, criacao curta (boneco
   selecionavel de verdade + nome + vice) e dilema nos primeiros
   30 segundos, consequencia visivel na hora, gancho de fim de mes,
   novos vices (Dandara, Zumbi, Socrates, Hobbes, Rousseau) e nada
   cortado na tela. Modo Livre segue simulador total, com numeros.
   Sistemas, saves e ferramentas preservados. */
(function(){
  function arte(k){try{return (window.ARTE&&ARTE[k])||''}catch(e){return ''}}
  function img(k,cls,alt){var a=arte(k);if(!a)return '';
    return '<img class="'+cls+'" src="'+a+'" alt="'+(alt||'')+'" loading="lazy" onerror="this.remove()">';}
  function esc(s){return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
  function historia(){try{return !!(S&&S.cp&&!S.cp.fim)}catch(e){return false}}
  function nomeCurto(){try{
    var n=(S&&S.prof&&S.prof.nome)||(typeof setup!=='undefined'&&setup.pnome)||'';
    return String(n).trim().split(/\s+/)[0]||'';
  }catch(e){return ''}}
  function trat(){try{
    var gen=(S&&S.prof&&S.prof.gen)||(typeof setup!=='undefined'&&setup.gen)||'o';
    var n=nomeCurto();
    return (gen==='a'?'Presidenta':'Presidente')+(n?' '+n:'');
  }catch(e){return 'Presidente'}}

  /* ================= boneco selecionavel de verdade ================= */
  var PELES=['#f6d7b8','#eec39a','#d9a06b','#b97a4a','#8a5632','#5f3a22'];
  var PELE_N=['bem clara','clara','morena clara','morena','negra','negra escura'];
  function cfgPadrao(){return {gen:'o',pele:3,cabelo:1,roupa:4,extra:0}}
  try{
    if(typeof setup!=='undefined'&&!setup.ze)setup.ze=cfgPadrao();
    if(typeof setup!=='undefined'&&setup.ze)syncSetup();
  }catch(e){}
  function cfg(){try{return (S&&S.bonecoCfg)||setup.ze||cfgPadrao()}catch(e){return cfgPadrao()}}
  function legado(c){
    if(c.gen==='a')return c.pele>=4?'jog5':(c.pele<=1?'jog2':'jog4');
    return c.pele>=4?'jog1':'jog3';
  }
  function syncSetup(){
    try{
      var c=setup.ze;if(!c)return;
      setup.gen=c.gen;setup.boneco=legado(c);
      var i=c.pele;if((i%2===1)!==(c.gen==='a'))i+=6;
      setup.foto={k:i};
    }catch(e){}
  }
  function shade(hex,f){
    var n=parseInt(hex.slice(1),16),r=Math.min(255,((n>>16)&255)*f),g=Math.min(255,((n>>8)&255)*f),b=Math.min(255,(n&255)*f);
    return 'rgb('+(r|0)+','+(g|0)+','+(b|0)+')';
  }
  function bonecoSvg(c,cls){
    c=c||cfg();
    var pele=PELES[c.pele]||PELES[3],peleD=shade(pele,.82),mulher=c.gen==='a';
    var cabeloCor='#241611';
    var roupas=[
      {j:'#1d2733',j2:'#141c26',cam:'#f2ead8',grav:'#7a1f2b'},
      {j:'#e8e0cc',j2:'#cfc2a4',cam:'#ffffff',grav:'#2f5d4a'},
      {j:'#23272e',j2:'#171a1f',cam:'#f5f5f2',grav:null},
      {j:mulher?'#14532d':'#1e4634',j2:mulher?'#0d3a20':'#143325',cam:mulher?'#14532d':'#e9e2cf',grav:mulher?null:'#c9a24a'},
      {j:'#1d2733',j2:'#141c26',cam:'#f2ead8',grav:'#14532d'}
    ];
    var r=roupas[c.roupa]||roupas[0];
    var uid='zb'+Math.floor(Math.random()*1e6);
    var h='<svg class="'+(cls||'ze-boneco-svg')+'" viewBox="0 0 200 250" role="img" aria-label="Seu boneco: '+esc(trat())+'">';
    h+='<defs><radialGradient id="'+uid+'" cx="50%" cy="34%" r="75%">'+
       '<stop offset="0%" stop-color="#3a2c17"/><stop offset="62%" stop-color="#1c150c"/><stop offset="100%" stop-color="#0d0905"/></radialGradient></defs>';
    h+='<rect x="2" y="2" width="196" height="246" rx="18" fill="url(#'+uid+')"/>';
    h+='<circle cx="100" cy="112" r="82" fill="none" stroke="#c9a24a" stroke-width="3" opacity=".85"/>';
    /* cabelo atras (longo / trancas) */
    if(c.cabelo===3||c.cabelo===1){
      if(c.cabelo===3)h+='<path d="M58 62 Q48 150 56 196 L78 196 Q70 120 74 78 Z M142 62 Q152 150 144 196 L122 196 Q130 120 126 78 Z" fill="'+cabeloCor+'"/>';
      else{
        for(var i=0;i<4;i++){
          h+='<rect x="'+(56+i*7)+'" y="66" width="6" height="118" rx="3" fill="'+cabeloCor+'"/>';
          h+='<rect x="'+(138-i*7)+'" y="66" width="6" height="118" rx="3" fill="'+cabeloCor+'"/>';
        }
      }
    }
    /* tronco / vestimenta */
    if(mulher&&c.roupa===3){
      h+='<path d="M52 250 Q56 178 76 158 Q100 172 124 158 Q144 178 148 250 Z" fill="'+r.j+'"/>';
      h+='<path d="M76 158 Q100 176 124 158 L116 150 Q100 160 84 150 Z" fill="'+shade(r.j,1.35)+'"/>';
    }else{
      h+='<path d="M34 250 Q38 186 66 166 L88 156 L100 196 L112 156 L134 166 Q162 186 166 250 Z" fill="'+r.j+'"/>';
      h+='<path d="M82 158 L100 198 L118 158 L108 152 L100 168 L92 152 Z" fill="'+r.cam+'"/>';
      h+='<path d="M66 166 L88 156 L100 196 L84 250 L40 250 Q42 196 66 166Z" fill="'+r.j2+'" opacity=".55"/>';
      h+='<path d="M134 166 L112 156 L100 196 L116 250 L160 250 Q158 196 134 166Z" fill="'+r.j2+'" opacity=".55"/>';
      if(r.grav)h+='<path d="M96 164 L104 164 L102 196 L100 204 L98 196 Z" fill="'+r.grav+'"/>';
      h+='<circle cx="100" cy="216" r="3.4" fill="#c9a24a"/><circle cx="100" cy="234" r="3.4" fill="#c9a24a"/>';
    }
    if(c.roupa===4){
      h+='<path d="M58 172 L142 250 L116 250 L46 186 Z" fill="#1d7a3a"/>';
      h+='<path d="M70 172 L146 242 L132 250 L58 184 Z" fill="#f2c230"/>';
      h+='<circle cx="126" cy="232" r="9" fill="#c9a24a" stroke="#7a5a22" stroke-width="2"/>';
    }
    /* pescoco e rosto */
    h+='<rect x="88" y="126" width="24" height="34" rx="8" fill="'+peleD+'"/>';
    h+='<circle cx="64" cy="94" r="8" fill="'+pele+'"/><circle cx="136" cy="94" r="8" fill="'+pele+'"/>';
    if(c.extra===2&&mulher)h+='<circle cx="64" cy="104" r="3.4" fill="#e3ab3c"/><circle cx="136" cy="104" r="3.4" fill="#e3ab3c"/>';
    h+='<ellipse cx="100" cy="92" rx="37" ry="43" fill="'+pele+'"/>';
    /* barba (cabelo 4 masculino ou extra 2 masculino) */
    if(!mulher&&(c.cabelo===4||c.extra===2))
      h+='<path d="M68 96 Q70 140 100 142 Q130 140 132 96 Q126 128 100 130 Q74 128 68 96Z" fill="'+cabeloCor+'"/>';
    /* olhos, sobrancelhas, nariz, boca */
    h+='<ellipse cx="85" cy="92" rx="5.4" ry="3.6" fill="#fff"/><ellipse cx="115" cy="92" rx="5.4" ry="3.6" fill="#fff"/>';
    h+='<circle cx="85" cy="92" r="2.6" fill="#241611"/><circle cx="115" cy="92" r="2.6" fill="#241611"/>';
    if(mulher)h+='<path d="M79 89 L75 86 M121 89 L125 86" stroke="#241611" stroke-width="2" stroke-linecap="round"/>';
    h+='<path d="M77 82 Q85 78 93 82 M107 82 Q115 78 123 82" stroke="'+cabeloCor+'" stroke-width="3.4" fill="none" stroke-linecap="round"/>';
    h+='<path d="M100 96 Q97 106 100 109 Q103 111 106 109" stroke="'+peleD+'" stroke-width="2.4" fill="none" stroke-linecap="round"/>';
    if(mulher)h+='<path d="M88 119 Q100 128 112 119 Q100 124 88 119Z" fill="#b5503c"/>';
    else h+='<path d="M88 119 Q100 127 112 119" stroke="#7a3b2e" stroke-width="3" fill="none" stroke-linecap="round"/>';
    h+='<ellipse cx="76" cy="108" rx="7" ry="4" fill="#d95a43" opacity=".18"/><ellipse cx="124" cy="108" rx="7" ry="4" fill="#d95a43" opacity=".18"/>';
    if(c.extra===1)
      h+='<g fill="none" stroke="#141414" stroke-width="3"><circle cx="85" cy="92" r="12"/><circle cx="115" cy="92" r="12"/><path d="M97 92 L103 92 M73 90 L64 86 M127 90 L136 86"/></g>';
    /* cabelo (topo) */
    if(c.cabelo===0||c.cabelo===4)
      h+='<path d="M62 88 Q58 44 100 42 Q142 44 138 88 Q132 58 100 56 Q68 58 62 88Z" fill="'+cabeloCor+'"/>';
    if(c.cabelo===4&&mulher)
      h+='<circle cx="100" cy="38" r="15" fill="'+cabeloCor+'"/>';
    if(c.cabelo===1){
      h+='<path d="M60 92 Q54 40 100 38 Q146 40 140 92 Q136 56 100 54 Q64 56 60 92Z" fill="'+cabeloCor+'"/>';
      for(var j=0;j<5;j++)h+='<path d="M'+(72+j*14)+' 46 Q'+(70+j*14)+' 62 '+(72+j*14)+' 74" stroke="#3d281a" stroke-width="3" fill="none"/>';
    }
    if(c.cabelo===2){
      var bolhas=[[68,66,15],[82,50,17],[100,44,18],[118,50,17],[132,66,15],[74,80,12],[126,80,12]];
      bolhas.forEach(function(b){h+='<circle cx="'+b[0]+'" cy="'+b[1]+'" r="'+b[2]+'" fill="'+cabeloCor+'"/>'});
    }
    if(c.cabelo===3)
      h+='<path d="M60 96 Q52 38 100 36 Q148 38 140 96 Q138 58 100 54 Q62 58 60 96Z" fill="'+cabeloCor+'"/>';
    return h+'</svg>';
  }
  function rotulosCfg(c){
    return {
      cabelo:c.gen==='a'?['Curto','Tranças nagô','Cacheado','Longo','Coque']
                         :['Curto','Tranças nagô','Cacheado','Longo','Barba'],
      roupa:c.gen==='a'?['Terninho escuro','Terninho claro','Casual elegante','Vestido verde','Faixa presidencial']
                        :['Terno escuro','Terno claro','Casual elegante','Terno verde','Faixa presidencial'],
      extra:c.gen==='a'?['Nenhum','Óculos','Brincos']:['Nenhum','Óculos','Barba']
    };
  }
  function customizadorHtml(){
    var c=setup.ze||cfgPadrao(),rot=rotulosCfg(c);
    function pills(campo,opcoes){
      return '<div class="pills ze-pills">'+opcoes.map(function(n,i){
        return '<button class="'+(c[campo]===i?'on':'')+'" data-act="zeCfg" data-arg="'+campo+':'+i+'" aria-pressed="'+(c[campo]===i)+'">'+n+'</button>';
      }).join('')+'</div>';
    }
    var peles=PELES.map(function(cor,i){
      return '<button class="ze-pele'+(c.pele===i?' on':'')+'" style="background:'+cor+'" data-act="zeCfg" data-arg="pele:'+i+'" aria-label="Cor da pele '+PELE_N[i]+'" aria-pressed="'+(c.pele===i)+'"></button>';
    }).join('');
    return '<div class="ze-custom">'+
      '<div class="ze-preview">'+bonecoSvg(c,'ze-boneco-grande')+
        '<p class="ze-preview-nome">'+esc(trat())+'</p></div>'+
      '<div class="ze-controles">'+
        '<p class="ze-rot">Quem é você?</p>'+
        '<div class="pills ze-pills">'+
          '<button class="'+(c.gen==='o'?'on':'')+'" data-act="zeCfg" data-arg="gen:o" aria-pressed="'+(c.gen==='o')+'">Homem</button>'+
          '<button class="'+(c.gen==='a'?'on':'')+'" data-act="zeCfg" data-arg="gen:a" aria-pressed="'+(c.gen==='a')+'">Mulher</button></div>'+
        '<p class="ze-rot">Cor da pele</p><div class="ze-peles">'+peles+'</div>'+
        '<p class="ze-rot">Cabelo</p>'+pills('cabelo',rot.cabelo)+
        '<p class="ze-rot">Vestimenta</p>'+pills('roupa',rot.roupa)+
        '<p class="ze-rot">Detalhe</p>'+pills('extra',rot.extra)+
      '</div></div>';
  }
  A.zeCfg=function(arg){
    try{
      var p=String(arg||'').split(':'),campo=p[0],v=p[1];
      if(!setup.ze)setup.ze=cfgPadrao();
      if(campo==='gen')setup.ze.gen=(v==='a'?'a':'o');
      else if(campo in setup.ze)setup.ze[campo]=Math.max(0,parseInt(v,10)||0);
      syncSetup();
    }catch(e){}
  };

  /* ================= vices: os 8, com filosofia propria ================= */
  var V8={
    imperador:{k:'hist_imp',arte:'vice_imperador',reage:'vice_imp_reage',nome:'D. Pedro II, o Imperador',curto:'o Imperador',
      lab:'Sábio e institucional',fala:'Governar é plantar árvores cuja sombra não veremos.',
      efeito:'Instituições fortes: elite e credibilidade sobem, escândalo cai.',
      conselho:function(){return S.scandal>35?'A instituição sangra, '+trat()+'. Limpe a casa antes que a casa caia.':
        S.elite<40?'Sem instituições, sobra só a sua vontade. E vontade passa.':
        'Pense em cinquenta anos, '+trat()+'. O resto é ruído.'},
      voz:{sim:['Com método e paciência, o país se firma.','Instituição respeitada é meio caminho andado.'],
           nao:['Isso fere a ordem das coisas. Pense no longo prazo.','A pressa é má conselheira de Estado.'],
           talvez:['Registrei no caderno. O tempo dirá.','Nem avanço, nem recuo. Observemos.']},
      stance:{integridade:1,impunidade:-1,corta:1,negocia:1,ordem:0,gasta:-1,aposta:0,povo:0,mercado:1,recua:1,outro:0}},
    visionario:{k:'hist_vis',arte:'vice_visionario',reage:'vice_vis_reage',nome:'JK, o Visionário',curto:'o Visionário',
      lab:'Otimista e desenvolvimentista',fala:'O Brasil não pode esperar. Nem nós.',
      efeito:'Desenvolvimento acelerado: popularidade e indústria sobem, caixa sente.',
      conselho:function(){return S.pop<40?'O povo quer ver obra, '+trat()+'! Anuncie algo grande, já!':
        S.treasury>30?'Caixa cheio parado é país parado. Invista, '+trat()+'!':
        'Cinquenta anos em cinco, '+trat()+'. Acelere!'},
      voz:{sim:['É isso! Obra andando, povo acreditando!','Cinquenta anos em cinco, '+''+'presidente!'],
           nao:['Parado não se constrói país. Acelere!','Isso é medo de fazer. Eu conheço esse cheiro.'],
           talvez:['Pouco. Dá para sonhar maior.','Andou, mas devagar demais para o meu gosto.']},
      stance:{integridade:0,impunidade:-1,gasta:1,aposta:1,povo:1,corta:-1,recua:-1,ordem:0,negocia:0,mercado:0,outro:0}},
    princesa:{k:'hist_pri',arte:'vice_princesa',reage:'vice_pri_reage',nome:'Princesa Isabel',curto:'a Princesa',
      lab:'Firme e social',fala:'Há coisas que não se adiam: a dignidade é uma delas.',
      efeito:'Causa social: popularidade, assistência e saúde sobem; a elite torce o nariz.',
      conselho:function(){return S.pop<40?'O povo está cansado, '+trat()+'. Olhe para quem tem menos.':
        (S.idx&&S.idx.assist<45)?'Quem tem fome não espera o próximo ato, '+trat()+'.':
        'Dignidade primeiro, '+trat()+'. O resto se ajeita.'},
      voz:{sim:['O povo sentiu. É assim que se governa.','Dignidade não é favor, é dever cumprido.'],
           nao:['Isso pesa sobre quem já carrega demais.','Não assino embaixo dessa decisão.'],
           talvez:['Um passo pequeno. O povo merece passos maiores.','Registrado. Cobro o próximo.']},
      stance:{integridade:1,impunidade:-1,povo:1,gasta:1,corta:-1,ordem:-1,mercado:-1,negocia:0,aposta:0,recua:-1,outro:0}},
    dandara:{k:'hist_dan',arte:'vice_dandara',reage:'vice_dandara_reage',nome:'Dandara dos Palmares',curto:'Dandara',
      lab:'Liberdade e resistência',fala:'Ninguém nasce para viver de joelhos.',
      efeito:'Resistência popular: popularidade e assistência sobem; elite e quartéis desconfiam.',
      aplica:function(){S.pop=clamp(S.pop+4,0,100);S.elite=clamp(S.elite-3,0,100);S.mil=clamp(S.mil-2,0,100);
        try{S.idx.assist=clamp(S.idx.assist+3,0,100)}catch(e){}},
      ano:function(){S.pop=clamp(S.pop+.5,0,100);try{S.idx.assist=clamp(S.idx.assist+.6,0,100)}catch(e){}},
      conselho:function(){return S.mil>65?'Quartel forte demais, '+trat()+'. Liberdade não pede licença.':
        S.pop<40?'O povo aguenta muito, '+trat()+'. Mas não aguenta para sempre.':
        'Quem resiste junto, governa junto, '+trat()+'.'},
      voz:{sim:['É assim que um povo fica de pé.','Liberdade se defende todo dia. Hoje foi um deles.'],
           nao:['Isso é ajoelhar o povo de novo. Não comigo aqui.','Palmares não negociou a própria liberdade. Nem você devia.'],
           talvez:['Pode ser. Mas quem paga esse preço, '+''+'presidente?','Olho aberto. Resistência também é esperar a hora.']},
      stance:{integridade:1,impunidade:-1,povo:1,gasta:0,corta:-1,ordem:-1,mercado:-1,negocia:-1,aposta:0,recua:-1,outro:0},
      ideo:-55,w:{pop:.8,elite:-.5,mil:-.4,'i.assist':1.2,'b.assist':1.4,scandal:-.2}},
    zumbi:{k:'hist_zum',arte:'vice_zumbi',reage:'vice_zumbi_reage',nome:'Zumbi dos Palmares',curto:'Zumbi',
      lab:'Protetor do povo',fala:'Palmares não se rende. O povo também não.',
      efeito:'Proteção ao povo: popularidade, assistência e segurança sobem; a elite sente.',
      aplica:function(){S.pop=clamp(S.pop+4,0,100);S.elite=clamp(S.elite-2,0,100);
        try{S.idx.assist=clamp(S.idx.assist+2,0,100);S.idx.seg=clamp(S.idx.seg+2,0,100)}catch(e){}},
      ano:function(){S.pop=clamp(S.pop+.5,0,100);try{S.idx.seg=clamp(S.idx.seg+.4,0,100)}catch(e){}},
      conselho:function(){return (S.idx&&S.idx.seg<45)?'O povo está desprotegido, '+trat()+'. Proteja primeiro, discuta depois.':
        S.pop<40?'Um líder se mede por quem ele protege, '+trat()+'.':
        'Nosso povo de pé, '+trat()+'. É só isso que eu peço.'},
      voz:{sim:['Nosso povo protegido. É para isso que serve um líder.','Palmares aprova. O povo respira.'],
           nao:['Isso abandona quem confiou em você.','Protetor que recua vira só mais um no palácio.'],
           talvez:['Seguro por enquanto. Mas vigie as fronteiras.','Pode funcionar. O povo dirá.']},
      stance:{integridade:1,impunidade:-1,povo:1,gasta:1,ordem:0,corta:-1,mercado:-1,negocia:0,aposta:0,recua:-1,outro:0},
      ideo:-40,w:{pop:.8,elite:-.4,'i.assist':1,'i.seg':.8,'b.seg':1,'b.assist':1.2}},
    socrates:{k:'hist_soc',arte:'vice_socrates',reage:'vice_socrates_reage',nome:'Sócrates',curto:'Sócrates',
      lab:'Só faz pergunta',fala:'Só sei que nada sei. E você, sabe o que está fazendo?',
      efeito:'Pergunta certa: escândalo cai e credibilidade sobe; o povo demora a aplaudir.',
      aplica:function(){S.scandal=Math.max(0,(S.scandal||0)-4);S.cred=clamp((S.cred==null?70:S.cred)+3,0,100);S.pop=clamp(S.pop-1,0,100)},
      ano:function(){S.scandal=Math.max(0,(S.scandal||0)-1);S.cred=clamp((S.cred==null?70:S.cred)+1,0,100)},
      conselho:function(){return 'Antes de decidir, '+trat()+': você sabe por que quer isso — ou só quer parecer que sabe?'},
      voz:{sim:['Interessante. E você sabe por que escolheu isso?','Boa pergunta disfarçada de decisão. Continue.'],
           nao:['Tem certeza? Ou só tem pressa de ter certeza?','E se o contrário for verdade, '+''+'presidente?'],
           talvez:['O que é governar bem, afinal? Pense nisso hoje.','Não sei. E admitir isso já é meio caminho.']},
      stance:{integridade:1,impunidade:-1,corta:0,gasta:0,ordem:0,povo:0,mercado:0,negocia:0,aposta:0,recua:0,outro:0},
      ideo:0,w:{cred:1,scandal:-1,pop:.1,elite:.2,'i.educ':.8}},
    hobbes:{k:'hist_hob',arte:'vice_hobbes',reage:'vice_hobbes_reage',nome:'Thomas Hobbes',curto:'Hobbes',
      lab:'Ordem contra o caos',fala:'Sem autoridade, o homem é lobo do homem.',
      efeito:'Ordem firme: militares e elite sobem; a popularidade sente o aperto.',
      aplica:function(){S.mil=clamp(S.mil+5,0,100);S.elite=clamp(S.elite+3,0,100);S.pop=clamp(S.pop-3,0,100)},
      ano:function(){S.mil=clamp(S.mil+1,0,100);S.pop=clamp(S.pop-.3,0,100)},
      conselho:function(){return S.pop<35?'A rua sem medo vira multidão, '+trat()+'. Autoridade primeiro.':
        S.mil<45?'Sem força que sustente a lei, a lei é só papel, '+trat()+'.':
        'Ordem mantida, '+trat()+'. O caos espera qualquer distração.'},
      voz:{sim:['Autoridade exercida. O caos recuou um passo.','É assim que um Estado continua de pé.'],
           nao:['Fraqueza convida o caos a entrar.','Você entregou a coleira ao lobo, presidente.'],
           talvez:['Tolerável. Desde que ninguém confunda com fraqueza.','Observe. O medo também governa — se for o medo certo.']},
      stance:{integridade:0,impunidade:1,ordem:1,corta:1,mercado:0,gasta:-1,povo:-1,negocia:-1,aposta:-1,recua:0,outro:0},
      ideo:55,w:{mil:1,elite:.5,pop:-.4,scandal:-.3,'i.seg':.8,'b.def':1.2}},
    rousseau:{k:'hist_rou',arte:'vice_rousseau',reage:'vice_rousseau_reage',nome:'Jean-Jacques Rousseau',curto:'Rousseau',
      lab:'A vontade do povo',fala:'O povo é o soberano. O resto é contrato.',
      efeito:'Contrato social: popularidade sobe forte; a elite torce o nariz.',
      aplica:function(){S.pop=clamp(S.pop+5,0,100);S.elite=clamp(S.elite-3,0,100);
        try{S.idx.assist=clamp(S.idx.assist+2,0,100)}catch(e){}},
      ano:function(){S.pop=clamp(S.pop+.7,0,100);S.elite=clamp(S.elite-.3,0,100)},
      conselho:function(){return S.pop<40?'O contrato está rasgando, '+trat()+'. Ouça o soberano: o povo.':
        S.elite>65?'Cuidado: quem manda de verdade aqui, '+trat()+'?':
        (S.year%2?'A vontade geral não se representa, '+trat()+' — e cá estou eu, seu vice. A ironia não me escapa.':'A vontade geral está com você, '+trat()+'. Não a desperdice.')},
      voz:{sim:['A vontade do povo falou — e você ouviu.','É o contrato funcionando, presidente.'],
           nao:['Isso governa contra o soberano. O povo percebe.','Assinaram por você, sem você. Isso não é contrato.'],
           talvez:['O povo ainda está decidindo o que quer. Escute mais.','Pode ser a vontade geral. Ou só a sua. Diferença sutil.']},
      stance:{integridade:1,impunidade:-1,povo:1,negocia:1,gasta:1,ordem:-1,corta:-1,mercado:-1,aposta:0,recua:-1,outro:0},
      ideo:-45,w:{pop:1,elite:-.5,'i.assist':1,'b.assist':1.4,scandal:-.2}}
  };
  var V8_POR_K={};
  Object.keys(V8).forEach(function(chave){
    var v=V8[chave];v.chave=chave;V8_POR_K[v.k]=v;
    try{
      if(typeof ELENCO!=='undefined'&&!ELENCO[v.k])
        ELENCO[v.k]={nome:v.nome,idade:'personagem histórico',papel:'Vice-presidente · '+v.lab,
          bio:v.lab+'. '+v.efeito,fala:v.fala,hist:chave};
    }catch(e){}
    try{
      if(typeof VICES!=='undefined'&&v.w&&!VICES.some(function(x){return x.k===v.k}))
        VICES.push({k:v.k,nome:v.nome,lab:v.lab,ideo:v.ideo||0,foto:1,bio:v.lab+'. '+v.efeito,w:v.w,pd:0,
          ok:v.voz.sim,no:v.voz.nao,mid:v.voz.talvez});
    }catch(e){}
  });
  function vice8(){try{return (S&&S.vice&&V8_POR_K[S.vice.k])||null}catch(e){return null}}
  try{
    var _eloZe=eloFace;
    eloFace=function(k,s){
      var v=V8_POR_K[k];
      if(v){var h=img(v.arte,'mr-avatar',v.nome);
        if(h)return h.replace('class="mr-avatar"','class="mr-avatar" width="'+(s||52)+'" height="'+(s||52)+'"');}
      return _eloZe(k,s);
    };
  }catch(e){}
  try{
    var _vcZe=viceCard;
    viceCard=function(){
      var v=vice8();
      if(!v||!v.aplica)return _vcZe.apply(this,arguments);
      return '<div class="panel mr-panel">'+img(v.arte,'mr-avatar',v.nome)+
        '<div class="mr-balao"><b>'+esc(v.nome)+'</b> <span class="mute small">vice · '+esc(v.lab)+' · confiança '+f0(S.vice.lea)+'%</span>'+
        '<p>"'+esc(v.conselho())+'"</p></div></div>';
    };
    var _vaZe=viceAdvice;
    viceAdvice=function(){var v=vice8();return (v&&v.aplica)?v.conselho():_vaZe.apply(this,arguments)};
  }catch(e){}
  /* efeito anual dos novos vices */
  try{
    var _cyZe=closeYear;
    closeYear=function(){
      var r=_cyZe.apply(this,arguments);
      try{var v=vice8();if(v&&v.ano&&historia()&&S&&!S.over)v.ano()}catch(e){}
      return r;
    };
  }catch(e){}

  /* ================= criacao curta + tela de vice (8) ================= */
  function telaPerfilZe(){
    return '<div class="row" style="padding:8px 0"><button data-act="modo_voltar">← Escolher outro modo</button></div>'+
      '<div class="mr-abertura mr-abertura-menor">'+img('mister','mr-heroi','Sr. Mister')+
      '<div class="mr-balao mr-balao-heroi"><b>Sr. Mister</b>'+
      '<p>"Primeiro, quem é você? Monte seu presidente — eu vou te chamar pelo nome."</p></div></div>'+
      '<h1 class="title" style="font-size:28px">Seu presidente</h1>'+
      '<div class="panel ze-criacao">'+customizadorHtml()+
      '<label class="small mute" for="pnome">Seu nome</label>'+
      '<input id="pnome" type="text" maxlength="40" placeholder="Ex.: Zé" value="'+esc(setup.pnome||'')+'" data-in="pnome" autocomplete="off">'+
      '<p class="small mute" style="margin:6px 0 0">Sem nome, eu escolho um pra você. Partido e o resto você aprende governando.</p></div>'+
      '<div style="margin-top:14px"><button class="pri ze-comecar" data-act="modo_comecar">Escolher meu vice ▸</button></div>';
  }
  function telaViceZe(){
    var cards=Object.keys(V8).map(function(chave){
      var v=V8[chave];
      return '<button class="card ze-vice-card" data-act="mrVice" data-arg="'+chave+'">'+
        img(v.arte,'ze-vice-img',v.nome)+
        '<span class="ze-vice-txt"><b>'+esc(v.nome)+'</b>'+
        '<span class="ze-vice-lab">'+esc(v.lab)+'</span>'+
        '<span class="ze-vice-fala">"'+esc(v.fala)+'"</span>'+
        '<span class="ze-vice-efeito">⚡ '+esc(v.efeito)+'</span></span></button>';
    }).join('');
    return '<div class="row" style="padding:8px 0"><button data-act="modo_voltar">← Escolher outro modo</button></div>'+
      '<div class="mr-abertura mr-abertura-menor">'+img('mister','mr-heroi','Sr. Mister')+
      '<div class="mr-balao mr-balao-heroi"><b>Sr. Mister</b>'+
      '<p>"Todo presidente precisa de um vice, '+esc(trat())+'. Eu trouxe oito séculos para você escolher."</p></div></div>'+
      '<h1 class="title" style="font-size:28px">Quem será seu vice?</h1>'+
      '<div class="ze-vices">'+cards+'</div>';
  }
  function perfilLivreZe(){
    var v=null,o=null;
    try{v=VERTS.find(function(x){return x.k===setup.vert})||VERTS[4]}catch(e){}
    try{o=ORIG.find(function(x){return x.k===setup.orig})||ORIG[0]}catch(e){}
    var vert='',orig='';
    try{
      vert='<p class="ze-rot">Vertente política</p><div class="pills ze-pills">'+
        VERTS.map(function(x){return '<button class="'+(setup.vert===x.k?'on':'')+'" data-act="pickVert" data-arg="'+x.k+'">'+x.n+'</button>'}).join('')+'</div>'+
        (v?'<p class="small" style="margin:4px 0 0"><b>'+v.n+'.</b> '+v.a+'<br><span class="mute"><b>Atenção:</b> '+v.r+'</span></p>':'');
      orig='<p class="ze-rot">De onde você veio</p><div class="pills ze-pills">'+
        ORIG.map(function(x){return '<button class="'+(setup.orig===x.k?'on':'')+'" data-act="pickOrig" data-arg="'+x.k+'">'+x.n+'</button>'}).join('')+'</div>'+
        (o?'<p class="small" style="margin:4px 0 0"><b>'+o.n+'.</b> '+o.d+'</p>':'');
    }catch(e){}
    return '<h2>2. Seu perfil</h2><div class="panel ze-criacao">'+customizadorHtml()+
      '<label class="small mute" for="pnome">Seu nome</label>'+
      '<input id="pnome" type="text" maxlength="40" placeholder="Ex.: Maria Silva" value="'+esc(setup.pnome||'')+'" data-in="pnome" autocomplete="off">'+
      vert+orig+'</div>';
  }
  try{
    var _vsZe=viewSetup;
    viewSetup=function(){
      try{
        if(!S&&typeof modoSel!=='undefined'){
          if(modoSel==='perfil')return telaPerfilZe();
          if(modoSel==='vicehist')return telaViceZe();
        }
      }catch(e){}
      var h=_vsZe.apply(this,arguments);
      try{
        if(!S&&typeof modoSel!=='undefined'&&modoSel==='livre'){
          h=h.replace(/<div class="panel mr-criacao">[\s\S]*?<\/div><\/div>/,'');
          h=h.replace(/<h2>2\. Seu perfil<\/h2>[\s\S]*?(?=<h2>3\. Funde seu partido<\/h2>)/,perfilLivreZe());
        }
      }catch(e){}
      return h;
    };
  }catch(e){}
  /* comecar: grava o boneco montado no save */
  try{
    var _stZe=A.start;
    A.start=function(){
      syncSetup();
      var r=_stZe.apply(this,arguments);
      try{if(S){S.bonecoCfg=Object.assign({},setup.ze||cfgPadrao());S.boneco=legado(S.bonecoCfg)}}catch(e){}
      return r;
    };
  }catch(e){}
  try{
    var _lgZe=A.loadGame;
    A.loadGame=function(){
      var r=_lgZe.apply(this,arguments);
      try{
        if(S){
          if(!S.bonecoCfg){
            var mapa={jog1:{gen:'o',pele:5,cabelo:0,roupa:4,extra:0},jog2:{gen:'a',pele:1,cabelo:3,roupa:1,extra:0},
              jog3:{gen:'o',pele:3,cabelo:0,roupa:2,extra:0},jog4:{gen:'a',pele:3,cabelo:3,roupa:3,extra:0},
              jog5:{gen:'a',pele:5,cabelo:2,roupa:4,extra:0}};
            S.bonecoCfg=Object.assign({},mapa[S.boneco]||cfgPadrao());
          }
          setup.ze=Object.assign({},S.bonecoCfg);syncSetup();
        }
      }catch(e){}
      return r;
    };
  }catch(e){}
  /* mrVice: novos vices pelo mesmo fluxo; antigos delegam */
  try{
    var _mrViceZe=A.mrVice;
    A.mrVice=function(chave){
      var v=V8[chave];
      if(!v||!v.aplica){
        var r=_mrViceZe.apply(this,arguments);
        try{if(S){S.bonecoCfg=Object.assign({},setup.ze||cfgPadrao());S.boneco=legado(S.bonecoCfg)}}catch(e){}
        render();return r;
      }
      modoSel='historia';
      try{cpStart()}catch(e){console.error(e)}
      try{
        if(S){
          S.historia=true;S.livre=false;
          S.modals=(S.modals||[]).filter(function(m){return !(m.kind==='evento'&&m.ev&&/^Escolha seu/.test(m.ev.t||''))});
          S.vice={k:v.k,lea:75,since:S.year};
          try{v.aplica()}catch(e){}
          try{addLog(v.nome+' ('+v.lab+') é o seu vice-presidente.','e')}catch(e){}
          if(!S.enredo)S.enredo={meios:{construtor:0,negociador:0,pulso:0,visionario:0},climax:false,final:null,decisoes:0};
          S.bonecoCfg=Object.assign({},setup.ze||cfgPadrao());S.boneco=legado(S.bonecoCfg);
          if('coach' in S)S.coach=null;document.body.classList.remove('coaching');
          S.modals=S.modals.filter(function(m){return !(m.kind==='texto'&&/ATO 1/.test(m.titulo||''))});
          S.modals.unshift({kind:'texto',ic:'estrela',titulo:'ATO 1 · A POSSE',mrAbertura:1,
            txt:'<b>Sr. Mister:</b> "Quatro anos. Um país. O que você fizer aqui, fica, '+esc(trat())+'."<br><br>'+
            'O padrinho caiu, o caixa está vazio e o país está dividido. Uma escolha de cada vez, sem textão — eu fico do seu lado.'});
        }
      }catch(e){console.error(e)}
      render();
    };
  }catch(e){}

  /* ================= decisao ludica narrada (Historia) ================= */
  function classeOp(txt){
    var t=String(txt||'').toLowerCase();
    if(/n[ãa]o (proteger|blindar|acobertar)|investiga|abrir (a )?(cpi|inquérito)|\bcpi\b|dossi[êe]|transpar[êe]ncia|demitir|afastar (o |a )?(ministro|ministra|aliado|padrinho)|entregar.*(pf|pol[íi]cia|justi[çc]a)|quebra de sigilo|negar indulto|sem anistia|presta[çc][ãa]o de contas/.test(t))return 'integridade';
    if(/proteger.*(padrinho|aliado|ministro|ministra)|blindar|acobertar|abafar|engavetar|indult|anistia|arquivar.*(investiga|dossi[êe]|cpi)|n[ãa]o investigar|esconder.*(dossi[êe]|provas)|defender o ministro/.test(t))return 'impunidade';
    if(/gradual|aos poucos|equilibrad/.test(t))return 'negocia';
    if(/ex[ée]rcito|pol[íi]cia|reprim|prender|decreto|for[çc]a|militar|ordem|apertar|s[íi]tio/.test(t))return 'ordem';
    if(/cort|ajuste|economiz|reduz|congel|teto|auster|enxug/.test(t))return 'corta';
    if(/negoci|acordo|convers|di[áa]logo|ceder|reunir|pacto|coaliza/.test(t))return 'negocia';
    if(/aposta|tecnolog|futuro|export|ci[êe]ncia|inova|espa[çc]o|digital|sat[ée]lite|nuclear/.test(t))return 'aposta';
    if(/povo|assist|sa[úu]de|escola|sal[áa]rio|fome|moradia|social|dignidade|fam[íi]lia/.test(t))return 'povo';
    if(/mercado|elite|privat|imposto|juros|banco|empresa|investidor/.test(t))return 'mercado';
    if(/gast|invest|obra|subs[íi]dio|verba|atender|liberar|pagar|aumentar|constru/.test(t))return 'gasta';
    if(/negar|recuar|esperar|ignorar|adiar|manter|n[ãa]o fazer|segurar/.test(t))return 'recua';
    return 'outro';
  }
  var MISTER_OP={
    integridade:['Investiga quem quer que seja, {t}. Dói hoje, protege o mandato amanhã.','Lei igual para amigo e inimigo, {t}. É assim que se dorme tranquilo.','Abre a caixa-preta, {t}. Quem não deve, não teme a luz.'],
    impunidade:['Protege o aliado hoje, {t} — e paga em credibilidade, com juros, amanhã.','Blindar amigo sai caro, {t}. A conta chega com seu nome nela.','Hoje é favor, {t}. Amanhã vira manchete.'],
    corta:['Corta rápido, {t}. O caixa respira — e a rua sente primeiro.','Tesoura na mão, {t}: o mercado aplaude, a feira reclama.','Economiza agora, {t}. Só não corta onde o povo mora.'],
    gasta:['Gasta agora, {t}. Alívio hoje, conta amanhã. Eu anoto as duas.','Abre a torneira, {t}. O povo sente já; o caixa sente depois.','Dinheiro na rua anima, {t}. Dinheiro que falta, cobra.'],
    ordem:['Ordem se impõe, {t}. Mas medo não vira apoio, só silêncio.','Pulso firme acalma a rua hoje, {t}. E amanhã, quem acalma a rua?','Autoridade segura a cena, {t}. Não confunda silêncio com aplauso.'],
    povo:['Cuida de gente, {t}. Custa caixa e compra tempo — os dois valem.','Quem tem menos sente primeiro, {t}. Para o bem e para o mal.','Povo atendido vira escudo, {t}. Povo esquecido vira multidão.'],
    mercado:['Agrada quem tem dinheiro, {t}. Eles aplaudem baixo e cobram alto.','O mercado sorri, {t}. Sorriso de mercado tem prazo de validade.','Confiança de investidor ajuda, {t}. Não governa sozinha.'],
    negocia:['Conversa e cede um pouco, {t}. Demora mais, quebra menos.','Acordo bom é o que os dois lados aguentam, {t}.','Negociar não é fraqueza, {t}. É comprar voto sem escândalo.'],
    aposta:['Aposta no futuro, {t}. Se errar, o futuro cobra com juros.','Futuro não aceita fiado, {t}. Aposte sabendo o preço.','Quem aposta alto, {t}, precisa de caixa para perder.'],
    recua:['Não mexe, {t}. Às vezes é prudência; às vezes é só medo com gravata.','Esperar também é decisão, {t} — e também tem consequência.','Segurar a mão poupa hoje, {t}. O problema não some, só espera.'],
    outro:['Esse caminho tem preço, {t}. Todos têm — escolha quem paga.','Toda assinatura cobra de alguém, {t}. Veja de quem.','Não há caminho grátis, {t}. Há caminho que você aguenta explicar.']
  };
  var _ultMisterOp='',_ultViceOp='',_usadasTela={},_ultReacaoM='',_ultReacaoV='';
  function giraPool(pool,ultimo){
    /* gira em ordem: passa por todas as variantes antes de repetir */
    var ini=pool.indexOf(ultimo);
    for(var k=1;k<=pool.length;k++){
      var cand=pool[(ini+k)%pool.length];
      if(cand!==ultimo&&!_usadasTela[cand])return cand;
    }
    return pool[(ini+1)%pool.length]||pool[0];
  }
  function falaMisterOp(op,i){
    if(!i)_usadasTela={};
    var c=classeOp(op&&op.t);
    var f=giraPool(MISTER_OP[c],_ultMisterOp);
    _ultMisterOp=f;_usadasTela[f]=1;
    return f.replace('{t}',trat());
  }
  var ESP_VICE={
    imperador:{integridade:'A instituição agradece quando a lei vale também para os amigos.',impunidade:'Proteger um aliado da lei corrói a instituição que você jurou guardar.'},
    visionario:{integridade:'Investiga — mas não para a obra por causa disso.',impunidade:'Obra nenhuma vale um padrinho acima da lei.'},
    princesa:{integridade:'Dignidade também é lei igual para todos.',impunidade:'Favor para poderoso é injustiça com nome bonito.'},
    dandara:{integridade:'É isso: nem padrinho fica acima do povo.',impunidade:'Proteger o poderoso é ajoelhar o povo de novo.'},
    zumbi:{integridade:'Quem ameaça o povo não ganha escudo no palácio.',impunidade:'Escudo para padrinho é lança contra o povo.'},
    socrates:{integridade:'Investigar é admitir que queremos saber. Bom começo.',impunidade:'Não investigar também é uma resposta. Qual é a sua?'},
    hobbes:{integridade:'Investigue sem deixar a rua virar tribunal. Ordem até na justiça.',impunidade:'O soberano que se expõe por um aliado convida o caos.'},
    rousseau:{integridade:'O soberano é o povo; padrinho nenhum está acima dele. E eu, vice por representação, sei da ironia.',impunidade:'Proteger um homem contra a vontade geral rompe o contrato.'}
  };
  function falaViceEsp(v,op){
    var c=classeOp(op&&op.t),e=v&&ESP_VICE[v.chave];
    return (e&&e[c])||null;
  }
  function falaViceOp(v,op,i){
    if(!v)return '';
    var esp=falaViceEsp(v,op);if(esp){_ultViceOp=esp;return esp}
    var c=classeOp(op&&op.t),st=(v.stance&&v.stance[c])||0;
    var pool=(st>0?v.voz.sim:(st<0?v.voz.nao:v.voz.talvez)).slice();
    /* nao ecoa o conselho do topo do palco nem repete na mesma tela */
    var topo='';try{topo=v.conselho()}catch(e){}
    pool=pool.filter(function(f){
      var chave=f.replace(/[^A-Za-zÀ-ÿ ]/g,'').trim().slice(0,16);
      return !(chave&&topo.indexOf(chave)>=0);
    });
    if(!pool.length)pool=st>0?v.voz.sim:(st<0?v.voz.nao:v.voz.talvez);
    var f=giraPool(pool,_ultViceOp);
    _ultViceOp=f;_usadasTela[f]=1;
    return f;
  }
  function tituloCurto(t){
    var s=String(t||'').replace(/\s*\([^)]*\)\s*$/,'').replace(/\s+/g,' ').trim();
    if(s.length>74)s=s.slice(0,72).replace(/\s+\S*$/,'')+'…';
    return s;
  }
  function situacaoCurta(m){
    var txt=String((m.ev&&m.ev.txt)||'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
    if(!txt&&m.ev&&m.ev.falas&&m.ev.falas.length)txt=String(m.ev.falas[0][1]||'');
    var frase=txt.split(/(?<=[.!?])\s+/)[0]||txt;
    if(frase.length>170)frase=frase.slice(0,168).replace(/\s+\S*$/,'')+'…';
    return frase;
  }
  function poseMister(){
    try{
      if(S.treasury<5||S.scandal>45)return 'mr_avisa';
      if(S.debt/S.pib>1||S.pop<35)return 'mr_preocupa';
      if(S.pop>62)return 'mr_comemora';
    }catch(e){}
    return 'mr_apresenta';
  }
  function falaMisterTopo(v){
    var t=trat();
    try{
      if(S.treasury<5)return t+', o caixa está quase vazio. Essa assinatura tem peso.';
      if(S.debt/S.pib>1)return 'Dívida acima do PIB, '+t+'. Cada decisão agora cobra juros.';
      if(S.scandal>45)return 'Escândalo alto, '+t+'. O Congresso está de olho — e eu também.';
      if(S.pop<35)return 'A rua está impaciente, '+t+'. Escolha pensando no amanhã.';
    }catch(e){}
    return 'A cadeira é sua, '+t+'. Olhe bem antes de assinar.';
  }
  A.zeDetalhes=function(){
    try{var m=S&&S.modals&&S.modals[0];if(m)m._zeDet=!m._zeDet}catch(e){}
  };
  function detalhesHtml(m,i){
    var h='';
    try{if(typeof pvCompute==='function'&&typeof pvHtml==='function')h+=pvHtml(pvCompute(m)[i])}catch(e){}
    try{if(typeof pvForecast==='function'&&typeof pfHtml==='function')h+=pfHtml(pvForecast(m)[i])}catch(e){}
    return h?'<span class="ze-det">'+h+'</span>':'';
  }
  function decisaoZe(m){
    var v=vice8(),ev=m.ev;
    var palco='<div class="ze-palco">'+
      '<div class="ze-ator">'+img(poseMister(),'ze-ator-img','Sr. Mister')+
        '<div class="mr-balao"><b>Sr. Mister</b><p>"'+esc(falaMisterTopo(v))+'"</p></div></div>'+
      '<div class="ze-ator ze-ator-voce">'+bonecoSvg(cfg(),'ze-ator-img ze-voce-svg')+
        '<div class="mr-balao mr-balao-voce"><b>'+esc(trat())+'</b><p>Você decide.</p></div></div>'+
      (v?'<div class="ze-ator">'+img(v.reage,'ze-ator-img',v.nome)+
        '<div class="mr-balao mr-balao-vice"><b>'+esc(v.nome)+'</b><p>"'+esc(v.conselho())+'"</p></div></div>':'')+
      '</div>';
    var ops=ev.op.map(function(op,i){
      return '<button class="ze-op" data-act="evento" data-arg="'+i+'">'+
        '<span class="ze-op-t"><b class="cn-n">'+(i+1)+'</b> '+esc(tituloCurto(op.t))+'</span>'+
        '<span class="ze-voz ze-voz-m">🎩 <b>Sr. Mister:</b> "'+esc(falaMisterOp(op,i))+'"</span>'+
        (v?'<span class="ze-voz ze-voz-v"><b>'+esc(v.curto)+':</b> "'+esc(falaViceOp(v,op,i))+'"</span>':'')+
        (m._zeDet?detalhesHtml(m,i):'')+
        '</button>';
    }).join('');
    var fila=(S.modals&&S.modals.length>1)?'<p class="ze-fila">Depois desta, mais '+(S.modals.length-1)+' aviso(s) na fila.</p>':'';
    return '<div class="modal ze-modal" role="dialog" aria-modal="true"><div><div class="body ze-body">'+
      '<p class="ze-kicker">🎬 Decisão · '+esc(typeof dateStr==='function'?dateStr(S.day):'')+'</p>'+
      '<h2 class="ze-titulo">'+esc(tituloCurto(ev.t))+'</h2>'+
      (situacaoCurta(m)?'<p class="ze-situ">'+esc(situacaoCurta(m))+'</p>':'')+
      palco+
      '<div class="ze-ops">'+ops+'</div>'+
      '<button class="ze-det-btn" data-act="zeDetalhes" aria-expanded="'+(!!m._zeDet)+'">'+
        (m._zeDet?'Esconder os números':'Ver detalhes (números)')+'</button>'+
      fila+
      '</div></div></div>';
  }
  try{
    var _vmZe=viewModal;
    viewModal=function(){
      try{
        var m=S&&S.modals&&S.modals[0];
        if(m&&m.kind==='evento'&&m.ev&&m.ev.op&&m.ev.op.length&&historia())
          return decisaoZe(m);
      }catch(e){console.error(e)}
      var h=_vmZe.apply(this,arguments);
      try{
        if(h){
          h=h.replace(/Sr\. Mister · razão/g,'Sr. Mister')
             .replace(/ · emoção/g,'')
             .replace(/Relatório do Pombo/g,'Relatório do Sr. Mister');
          /* final: boneco montado no lugar da foto pronta */
          if(h.indexOf('mr-voce')>=0)
            h=h.replace(/<img class="mr-ator-img mr-voce"[^>]*>/,bonecoSvg(cfg(),'ze-ator-img ze-voce-svg'));
        }
      }catch(e){}
      return h;
    };
  }catch(e){}

  /* ================= consequencia visivel + reacao ================= */
  var zeReacao=null,zeGancho=null;
  function meioLiderZe(){
    try{
      if(!S||!S.enredo)return null;
      var nomes={construtor:'🏗️ O Construtor',negociador:'🤝 O Negociador',pulso:'🛡️ O Pulso Firme',visionario:'🚀 O Visionário'};
      var best=null,bv=0;
      Object.keys(nomes).forEach(function(k){if((S.enredo.meios[k]||0)>bv){bv=S.enredo.meios[k];best=k}});
      return bv>0?nomes[best]:null;
    }catch(e){return null}
  }
  try{
    var _evZe=A.evento;
    A.evento=function(i){
      var m=S&&S.modals&&S.modals[0],op=m&&m.ev&&m.ev.op&&m.ev.op[+i];
      var pop0=S?S.pop:0,eraHistoria=historia(),v=vice8();
      var r=_evZe.apply(this,arguments);
      try{
        if(op&&eraHistoria&&S&&!S.over){
          var d=S.pop-pop0,t=trat();
          var _poolM=d>=2?['A plateia sentiu, '+t+'. A História anotou.','Isso, '+t+'! O país ouviu e respondeu.','Belo lance, '+t+'. Anotado no capítulo certo.']:
                     d<=-2?['Doeu, '+t+'. Toda escolha cobra de alguém.','A rua sentiu, '+t+'. Agora é segurar a cena.','Preço alto, '+t+'. Que pelo menos valha a pena.']:
                     ['Registrado, '+t+'. O caminho se forma decisão a decisão.','Feito, '+t+'. O próximo capítulo já começou.','Assinado, '+t+'. Agora o país reage.'];
          var mister={pose:d>=2?'mr_comemora':d<=-2?'mr_preocupa':'mr_avisa',
                      txt:giraPool(_poolM,_ultReacaoM)};_ultReacaoM=mister.txt;
          var viceTxt=null;
          if(v){
            var esp=falaViceEsp(v,op);
            var st=(v.stance&&v.stance[classeOp(op.t)])||0;
            viceTxt=esp?esp:
                    st>0?('Eu disse, '+t+'. '+giraPool(v.voz.sim,_ultReacaoV)):
                    st<0?('Eu avisei, '+t+'. '+giraPool(v.voz.nao,_ultReacaoV)):
                    giraPool(v.voz.talvez,_ultReacaoV);
            _ultReacaoV=viceTxt;
          }
          zeReacao={ate:Date.now()+7000,mister:mister,vice:viceTxt,meio:meioLiderZe()};
          document.body.classList.add('ze-pulso');
          setTimeout(function(){document.body.classList.remove('ze-pulso')},1500);
        }
      }catch(e){}
      return r;
    };
  }catch(e){}

  /* ================= gancho de fim de mes ================= */
  function falaGancho(){
    var t=trat(),v=vice8();
    try{
      var pend=(S.bills||[]).filter(function(b){return b.status==='pend'}).length;
      if(pend&&S.year>=2027)return t+', o Congresso tá se mexendo… mês que vem promete.';
      if(S.treasury<0)return 'Caixa no vermelho, '+t+'. O próximo mês cobra — prepare a resposta.';
      if(S.scandal>40)return 'A imprensa farejou algo, '+t+'. Segura a cortina comigo.';
      if(S.pop<35)return 'A rua tá falando seu nome, '+t+'. Nem sempre é elogio. Mês novo, chance nova.';
      if(v&&(S.pop<45||S.scandal>30)&&Math.random()<.5)return v.curto+' quer uma palavra no mês que vem, '+t+'. Eu já preparei a cadeira.';
    }catch(e){}
    return null;/* mes tranquilo nao interrompe: gancho so quando ha o que temer/esperar */
  }
  var ultimoMes=null;
  function vigiarMes(){
    try{
      if(!S||S.over||!historia()){ultimoMes=null;return}
      var mes=(typeof dayInfo==='function')?dayInfo(Math.min(S.day||0,364)).m:0;
      var chave=S.year+'-'+mes;
      if(ultimoMes===null){ultimoMes=chave;return}
      if(chave!==ultimoMes){
        ultimoMes=chave;
        var _g=falaGancho();if(_g)zeGancho={txt:_g,ate:Date.now()+25000,mostrarAte:0};
      }
    }catch(e){}
  }
  function pintarOverlays(){
    try{
      /* na Historia a reacao e a nossa (sem placas, com o vice certo) */
      if(historia()){
        var antigo=document.getElementById('mr-reacao');
        if(antigo)antigo.remove();
      }
      var ocupado=!!(S&&((S.modals&&S.modals.length)||(S.mesa&&S.mesa.p)||S.selC||S.lupa));
      var el=document.getElementById('ze-overlay');
      var atual=null,tipo=null;
      if(!ocupado&&zeReacao&&Date.now()<zeReacao.ate){atual=zeReacao;tipo='reacao'}
      else if(!ocupado&&zeGancho&&Date.now()<zeGancho.ate){
        if(!zeGancho.mostrarAte)zeGancho.mostrarAte=Date.now()+6000;
        if(Date.now()<zeGancho.mostrarAte){atual=zeGancho;tipo='gancho'}
      }
      if(!atual){
        if(el)el.remove();
        document.body.classList.remove('ze-overlay-on');
        return;
      }
      document.body.classList.add('ze-overlay-on');
      if(el&&el.dataset.tipo===tipo&&el.dataset.txt===(atual.txt||atual.mister.txt))return;
      if(el)el.remove();
      var v=vice8(),d=document.createElement('div');
      d.id='ze-overlay';d.className='ze-overlay ze-'+tipo;d.setAttribute('role','status');
      d.dataset.tipo=tipo;d.dataset.txt=(atual.txt||atual.mister.txt);
      if(tipo==='reacao'){
        d.innerHTML=img(atual.mister.pose,'ze-overlay-img','Sr. Mister')+
          '<div class="mr-balao"><b>Sr. Mister</b><p>"'+esc(atual.mister.txt)+'"</p>'+
          (atual.vice&&v?'<p class="ze-overlay-vice"><b>'+esc(v.nome)+':</b> "'+esc(atual.vice)+'"</p>':'')+
          (atual.meio?'<p class="ze-overlay-meio">Seu caminho: '+esc(atual.meio)+'</p>':'')+'</div>'+
          bonecoSvg(cfg(),'ze-overlay-img ze-voce-svg');
        d.onclick=function(){zeReacao=null;d.remove();document.body.classList.remove('ze-overlay-on')};
      }else{
        d.innerHTML=img('mr_apresenta','ze-overlay-img','Sr. Mister')+
          '<div class="mr-balao"><b>Sr. Mister</b><p>"'+esc(atual.txt)+'"</p>'+
          '<p class="ze-gancho-sub">Toque para seguir governando ▸</p></div>';
        d.onclick=function(){zeGancho=null;d.remove();document.body.classList.remove('ze-overlay-on')};
      }
      document.body.appendChild(d);
    }catch(e){}
  }
  setInterval(function(){vigiarMes();pintarOverlays()},350);

  /* ================= mesa: menu limpo, travas, nada cortado ================= */
  function menuZe(){
    var ano=S.year,hist=historia();
    function trava(arg,anoLibera){
      return (hist&&ano<anoLibera)?' 🔒 '+anoLibera:'';
    }
    return '<h3>Governar</h3><div class="ms-grid">'+
      '<button data-act="mesa_p" data-arg="tab:povo">📰 Notícias e povo</button>'+
      '<button data-act="mesa_p" data-arg="home">Painel do governo</button>'+
      '<button data-act="mesa_p" data-arg="tab:poder">Poder'+trava('tab:poder',2028)+'</button>'+
      '<button data-act="mesa_p" data-arg="tab:graf">Gráficos'+trava('tab:graf',2030)+'</button>'+
      '<button data-act="mesa_p" data-arg="tab:partido">Partido'+trava('tab:partido',2027)+'</button>'+
      '</div><h3>Entender</h3><div class="ms-grid">'+
      '<button data-act="analise">Relatório do Sr. Mister</button>'+
      '<button data-act="elenco">Elenco</button>'+
      '<button data-act="mesa_p" data-arg="cod">Códice</button>'+
      '</div><h3>Jogo</h3><div class="ms-grid">'+
      '<button data-act="help">Ajuda e tutorial</button>'+
      '<button data-act="saveGame">Salvar jogo</button>'+
      '<button data-act="loadGame">Carregar jogo salvo</button>'+
      '<button data-act="vint">'+(S.vint===false?'Mapa antigo':'Relevo 3D')+'</button>'+
      '</div><p class="small mute" style="margin-top:10px">O tempo fica pausado enquanto você lê; ao fechar, volta a correr.</p>';
  }
  try{
    var _mhZe=mesaHtml;
    mesaHtml=function(){
      var h=_mhZe.apply(this,arguments);
      try{
        h=h.replace(/Relatório do Pombo/g,'Relatório do Sr. Mister');
        if(S.mesa&&S.mesa.p==='menu'){
          h=h.replace(/(<div class="ms-panel[^"]*"><div class="h">[\s\S]*?<div class="b">)[\s\S]*?(<\/div><\/div><div class="ms-bar">)/,
            '$1'+menuZe()+'$2');
        }
        /* aviso de Congresso ainda travado nao aparece */
        if(historia()&&S.year<2027)
          h=h.replace(/<button[^>]*>(?:(?!<\/button>)[\s\S])*?esperando votação[\s\S]*?<\/button>/g,'');
        /* boneco montado na pilula da mesa */
        if(h.indexOf('mr-mesa-voce')>=0)
          h=h.replace(/<div class="mr-mesa-voce"[^>]*>[\s\S]*?<\/div>/,
            '<div class="mr-mesa-voce" aria-label="'+esc(trat())+'">'+bonecoSvg(cfg(),'ze-mesa-voce-svg')+
            '<span>'+esc(trat())+'</span></div>');
      }catch(e){}
      return h;
    };
  }catch(e){}
  /* travas da Historia tambem pelo menu (sem furar) */
  try{
    var _mpZe=A.mesa_p;
    A.mesa_p=function(k){
      try{
        var LIB={'tab:poder':2026,'tab:graf':2026,'tab:cong':2026,'tab:partido':2026,pol:2026,cong:2026,mun:2026}; /* v25: nenhum sistema travado */
        var NOMES={'tab:poder':'Poder','tab:graf':'Gráficos','tab:cong':'Congresso','tab:partido':'Partido',pol:'Política',cong:'Congresso',mun:'Mundo'};
        if(historia()&&LIB[k]!=null&&S.year<LIB[k]){
          S.toast='Sr. Mister: "'+NOMES[k]+' entra em cena em '+LIB[k]+'. Um ato de cada vez, '+trat()+'."';
          zeGancho={txt:NOMES[k]+' entra em cena em '+LIB[k]+'. Um ato de cada vez, '+trat()+'.',ate:Date.now()+25000,mostrarAte:0};
          if(S.mesa)S.mesa.p=null;
          render();return;
        }
      }catch(e){}
      return _mpZe.apply(this,arguments);
    };
  }catch(e){}
  /* confete so em vitoria: nada de confete em jornal de noticia ruim */
  try{
    var _jyZe=jornalYear;
    jornalYear=function(){
      var r=_jyZe.apply(this,arguments);
      try{
        var m=S&&S.modals&&S.modals.find(function(x){return x.kind==='jornal'});
        if(m&&/d[íi]vida sobe|crise|queda|desaba|rejei|esc[âa]ndalo|infla[çc][ãa]o dispara|cofre.*vazi|derrota|impeachment/i.test(m.h||''))
          document.querySelectorAll('canvas.fxc').forEach(function(c){c.remove()});
      }catch(e){}
      return r;
    };
    var _confZe=confete;
    confete=function(){
      try{
        var m=S&&S.modals&&S.modals[0];
        if(m&&m.kind==='jornal'&&/d[íi]vida sobe|crise|queda|desaba|rejei|esc[âa]ndalo|infla[çc][ãa]o dispara|cofre.*vazi|derrota|impeachment/i.test(m.h||''))return;
      }catch(e){}
      return _confZe.apply(this,arguments);
    };
  }catch(e){}

  var _renderZe=render;
  render=function(){
    _renderZe.apply(this,arguments);
    try{pintarOverlays()}catch(e){}
  };
  render();
})();

/* ===== Ritmo das informacoes: fila com "Proximo" (2026-12-26) =====
   Pedido do Fagner: informacao nao passa rapido demais nem pula tudo
   junto na tela. Avisos, efeito de decisao, reacao, gancho de mes,
   conquista, boletim/Copom e alerta entram numa FILA e so aparecem
   um de cada vez, quando o jogador aperta "Proximo". Enquanto ha
   informacao esperando leitura, o relogio fica segurado para dar
   tempo de ler e fazer as mudancas/medidas necessarias (o card pode
   ser minimizado para agir; a pilula lembra que ha leitura esperando).
   A UNICA informacao que passa sozinha e a rede social — termometro
   do povo: posts nascem das decisoes, dos grupos afetados e do
   momento do governo. Card discreto e elegante, inteiro (sem corte),
   um por vez, 7s na tela + respiro entre um e outro, some ao tocar,
   sem cobrir personagens nem competir com a fila/modal/painel.
   Vale para Historia e Livre. Decisao/modal segue com prioridade. */
(function(){
  var fila=[];            /* informacoes esperando o "Proximo" */
  var atual=null;         /* informacao na tela agora */
  var minimizado=false;
  var socialFila=[];      /* rede social: passa sozinha, um por vez */
  var socialAtual=null,socialAte=0,socialRespiroAte=0,socialRestante=null;
  var vistos={};          /* dedupe por chave+texto */
  var suprimir={};        /* overlays antigos capturados (nao recriar) */
  var ultimoTick='',ultimoFx='',riscoVisto='',ultimoSocialDia=-999,ultimoDiaVisto=null;

  function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
  function textoDe(html){var d=document.createElement('div');d.innerHTML=html||'';return (d.textContent||'').replace(/\s+/g,' ').trim()}
  function ocupadoModal(){try{return !!(S&&((S.modals&&S.modals.length)||S.coach!=null))}catch(e){return false}}
  function painelAberto(){try{return !!(S&&((S.mesa&&S.mesa.p)||S.selC||S.lupa))}catch(e){return false}}
  function jogando(){try{return !!(S&&S.year&&!S.over)}catch(e){return false}}

  var DUR={reacao:6500,efeito:5200,aviso:5500,alerta:7000,conquista:6000,boletim:5200};
  function enfileirar(tipo,titulo,html,chave){
    try{
      if(!html)return;
      html=String(html).replace(/Seu Pombo/g,'Sr. Mister').replace(/Relatório do Pombo/g,'Relatório do Sr. Mister');
      var txt=textoDe(html);if(!txt)return;
      var k=chave||(tipo+'|'+txt);
      var agora=Date.now();
      if(vistos[k]&&agora-vistos[k]<4000)return;
      /* mesmo texto ja na fila/atual nao duplica (toast + gancho etc.) */
      var dup=(atual&&atual.txt===txt)||fila.some(function(x){return x.txt===txt});
      if(dup)return;
      vistos[k]=agora;
      /* efeito/boletim pendente e substituido pelo mais novo (sem flood) */
      if(tipo==='efeito'||tipo==='boletim'){
        fila=fila.filter(function(x){return x.tipo!==tipo});
      }
      fila.push({tipo:tipo,titulo:titulo,html:html,txt:txt});
      /* sem pilha: no maximo 2 esperando; aviso menor antigo sai de cena
         (continua em Noticias/feed, sob demanda) */
      while(fila.length>2){
        var idx=fila.findIndex(function(x){return x.tipo==='aviso'||x.tipo==='boletim'||x.tipo==='efeito'});
        fila.splice(idx>=0?idx:0,1);
      }
      if(!atual)proximaInfo(true);
      pintar();
    }catch(e){}
  }
  function proximaInfo(primeira){
    atual=fila.shift()||null;
    minimizado=false;
    if(atual)atual.ate=Date.now()+(DUR[atual.tipo]||5500);
    pintar();
  }
  A.ritmoProximo=function(){
    atual=null;
    /* respiro visual entre uma informacao e outra */
    setTimeout(function(){proximaInfo()},260);
    pintar();
  };
  A.ritmoMinimizar=function(){minimizado=true;pintar()};
  A.ritmoExpandir=function(){minimizado=false;pintar()};

  /* fluxo natural (2026-12-27): aviso NUNCA segura o relogio.
     O card aparece, o tempo segue na velocidade escolhida e o card
     sai de cena sozinho; tocar nele dispensa na hora. Quem pausa o
     pais e so a decisao importante (modal), e ao escolher o tempo
     retoma sozinho. Nada de escolher entre pausar e decidir. */

  /* ---------- captura: toast (aviso) ---------- */
  function capturarToast(){
    try{
      if(S&&S.toast){
        var t=S.toast;S.toast='';
        var generico=S.cp&&!S.cp.fim&&/^(Sr\. Mister|Seu Pombo):/.test(t)&&
          !/risco|impeachment|greve|golpe|crise|queda|revolta|urgente/i.test(t);
        if(!generico)enfileirar('aviso','Aviso',esc(t),'toast|'+t);
      }
    }catch(e){}
  }
  /* ---------- captura: efeito da decisao / conquista / overlays ---------- */
  function capturarDom(){
    try{
      var fx=document.getElementById('ms-fx');
      if(fx&&fx.textContent&&fx.innerHTML!==ultimoFx){
        ultimoFx=fx.innerHTML;
        /* ajuste dentro de painel ja mostra numero no painel: nao enfileira.
           Na Historia o efeito em numeros tambem nao vira card separado:
           a reacao do Sr. Mister/vice ja conta a consequencia, e os
           numeros ficam em "Ver detalhes" da decisao. */
        if(!painelAberto()&&!ocupadoModal()&&!(S&&S.cp&&!S.cp.fim))
          enfileirar('efeito','Efeito da sua decisão',fx.innerHTML,'efeito|'+fx.textContent);
      }
      if(fx)fx.style.display='none';
      var toast=document.getElementById('ms-toast');
      if(toast)toast.style.display='none';
      document.querySelectorAll('.ms-cq').forEach(function(el){
        enfileirar('conquista','Conquista',el.innerHTML,'cq|'+el.textContent);
        el.remove();
      });
      ['ze-overlay','mr-reacao'].forEach(function(id){
        var el=document.getElementById(id);if(!el)return;
        /* na Historia a reacao e a do ze-overlay; a antiga duplicava */
        if(id==='mr-reacao'&&S&&S.cp&&!S.cp.fim){el.remove();return}
        var chave=id+'|'+(el.dataset.txt||el.textContent);
        if(!suprimir[chave]){
          suprimir[chave]=Date.now();
          var titulo=id==='ze-overlay'?(el.dataset.tipo==='gancho'?'Sr. Mister':'Reação'):'Reação';
          enfileirar('reacao',titulo,'<div class="ritmo-reacao">'+el.innerHTML+'</div>',chave);
        }
        el.remove();
        document.body.classList.remove('ze-overlay-on');
      });
      /* limpa supressoes velhas */
      var agora=Date.now();
      Object.keys(suprimir).forEach(function(k){if(agora-suprimir[k]>30000)delete suprimir[k]});
    }catch(e){}
  }
  /* ---------- captura: boletim mensal / Copom (linha do relogio) ---------- */
  function capturarTick(){
    try{
      if(!jogando())return;
      var t=S.tick||'';
      if(t&&t!==ultimoTick){
        var primeiro=ultimoTick==='';
        ultimoTick=t;
        if(!primeiro&&/^(Boletim|Copom)/.test(t)){
          if(S.cp&&!S.cp.fim){S._boletimZe=t;/* Historia: boletim nao entra na fila; fica sob demanda em Noticias e povo */}
          else enfileirar('boletim',/^Copom/.test(t)?'Banco Central':'Boletim do mês',esc(t),'tick|'+S.year+'|'+t);
        }
      }
    }catch(e){}
  }
  /* ---------- captura: alerta de estabilidade (uma vez por nivel/ano) ---------- */
  function capturarRisco(){
    try{
      if(!jogando()||typeof riscoHtml!=='function')return;
      var h=riscoHtml();if(!h){riscoVisto='';return}
      var nivel=/Risco de golpe: (\d+)%/.exec(h),rev=/Revolta popular em (\d+)\/100/.exec(h);
      var chave=S.year+'|'+(nivel?Math.floor(+nivel[1]/15):'-')+'|'+(rev?Math.floor(+rev[1]/25):'-');
      if(chave!==riscoVisto){
        riscoVisto=chave;
        enfileirar('alerta','Alerta de estabilidade',h.replace(/^<div[^>]*>|<\/div>$/g,''),'risco|'+chave);
      }
    }catch(e){}
  }

  /* ---------- rede social: termometro do povo ---------- */
  function contextoSocial(m){
    var clima=null,grupo=null;
    try{if(S&&S.grp&&typeof climaAtual==='function')clima=Math.round(climaAtual())}catch(e){}
    try{if(S&&S.grp&&m&&m.g&&S.grp[m.g]!=null)grupo=Math.round(S.grp[m.g])}catch(e){}
    return {pop:S?Math.round(S.pop):null,clima:clima,grupo:grupo};
  }
  function enfileirarSocial(m){
    try{
      if(!m||!m.txt)return;
      m._ritmo=contextoSocial(m);
      socialFila.push(m);
      if(socialFila.length>6)socialFila.shift(); /* feed guarda o resto */
      try{ultimoSocialDia=S.year*365+S.day}catch(e){}
    }catch(e){}
  }
  try{
    var _postRitmo=post,_postNewsRitmo=postNews;
    post=function(){var m=_postRitmo.apply(this,arguments);try{if(m){if(S.live)S.live=S.live.filter(function(x){return x!==m});enfileirarSocial(m)}}catch(e){}return m};
    postNews=function(){var antes=S&&S.live?S.live.length:0;var r=_postNewsRitmo.apply(this,arguments);
      try{if(S&&S.live&&S.live.length){var m=S.live[S.live.length-1];S.live=S.live.filter(function(x){return x!==m});enfileirarSocial(m)}}catch(e){}
      return r};
  }catch(e){}
  /* termometro periodico: se ninguem postou ha ~40 dias de jogo e o
     tempo esta correndo, o povo fala do momento real do governo */
  function termometroPeriodico(){
    try{
      if(!jogando()||!S.feed||!S.speed||ocupadoModal())return;
      var hoje=S.year*365+S.day;
      if(ultimoDiaVisto===null){ultimoDiaVisto=hoje;return}
      if(hoje-ultimoSocialDia<40)return;
      var m=null;
      if(S.scandal>40)m={g:'jor',gn:'Imprensa',c:'#e9f0ec',who:'Portal Capital',reg:'Nacional',s:-1,tag:'Escândalo',
        txt:'Escândalo atrás de escândalo e o governo finge que é normal. O povo está vendo.'};
      else if(S.pop<35)m={g:'vuln',gn:'Famílias vulneráveis',c:'#e08a5a',who:'Dona Cida',reg:'Nacional',s:-1,tag:'Termômetro',
        txt:'Aprovação em '+Math.round(S.pop)+'%. Na fila do mercado ninguém defende mais esse governo.'};
      else if(S.treasury<0)m={g:'fin',gn:'Mercado financeiro',c:'#9fb6c9',who:'Analista de mercado',reg:'Nacional',s:-1,tag:'Termômetro',
        txt:'Caixa no vermelho e a conta só cresce. Quem paga somos nós, com juros.'};
      else if(S.infl>8)m={g:'trab',gn:'Trabalhadores',c:'#7fd6a6',who:'Seu Jorge',reg:'Nacional',s:-1,tag:'Termômetro',
        txt:'Inflação de '+String(S.infl.toFixed(1)).replace('.',',')+'% comendo o salário. O mês acaba antes do dinheiro.'};
      else if(S.pop>=55)m={g:'media',gn:'Classe média',c:'#c9b8e8',who:'Marina R.',reg:'Nacional',s:1,tag:'Termômetro',
        txt:'Aprovação em '+Math.round(S.pop)+'%. Fazia tempo que o país não respirava assim.'};
      else if(S.grp){
        var ks=Object.keys(S.grp).sort(function(a,b){return S.grp[a]-S.grp[b]});
        var pior=ks[0],melhor=ks[ks.length-1];
        var nome=function(k){try{var g=GP.find(function(x){return x.k===k});return g?g.n:k}catch(e){return k}};
        if(S.grp[pior]<42)m={g:pior,gn:nome(pior),c:'#e8c76a',who:'Voz da rua',reg:'Nacional',s:-1,tag:'Termômetro',
          txt:nome(pior)+' são os mais insatisfeitos do país agora. O governo precisa ouvir esse lado.'};
        else m={g:melhor,gn:nome(melhor),c:'#7fd6a6',who:'Voz da rua',reg:'Nacional',s:1,tag:'Termômetro',
          txt:nome(melhor)+' estão contentes com o rumo do país. O clima na rua é de cautela boa.'};
      }
      if(m){m.y=S.year;m.likes=200+Math.round(Math.random()*900);m.re=20+Math.round(Math.random()*160);m.t=Date.now();
        S.feed.unshift(m);if(S.feed.length>60)S.feed.pop();enfileirarSocial(m)}
    }catch(e){}
  }

  /* ---------- pintura: card da fila + pilula + card social ---------- */
  function pintar(){
    try{
      if(atual&&Date.now()>=(atual.ate||0)&&!ocupadoModal()){
        atual=null;
        if(fila.length)setTimeout(function(){if(!atual)proximaInfo()},900);
      }
      var modal=ocupadoModal();
      var card=document.getElementById('ritmo-info');
      var pilula=document.getElementById('ritmo-pilula');
      document.body.classList.toggle('ritmo-esperando',!!(atual||fila.length));
      if(!atual||modal){
        if(card)card.remove();
        if(pilula)pilula.remove();
        document.body.classList.remove('ritmo-info-on');
      }else if(minimizado){
        if(card)card.remove();
        document.body.classList.remove('ritmo-info-on');
        if(!pilula){pilula=document.createElement('button');pilula.id='ritmo-pilula';document.body.appendChild(pilula);
          pilula.onclick=function(){A.ritmoExpandir()}}
        pilula.innerHTML='Informação esperando · ler ▸';
        pilula.setAttribute('aria-label','Ler a informação que está esperando');
      }else{
        if(pilula)pilula.remove();
        document.body.classList.add('ritmo-info-on');
        var restantes=fila.length;
        var chave=atual.tipo+'|'+atual.txt+'|'+restantes;
        if(!card||card.dataset.chave!==chave){
          if(card)card.remove();
          card=document.createElement('div');card.id='ritmo-info';card.dataset.chave=chave;
          card.setAttribute('role','status');
          card.innerHTML='<div class="ritmo-cab"><span>'+esc(atual.titulo)+'</span>'+
            '<span class="ritmo-fila-n">o tempo segue · toque para fechar</span></div>'+
            '<div class="ritmo-corpo">'+atual.html+'</div>';
          document.body.appendChild(card);
          card.title='Toque para fechar';
          card.onclick=function(){A.ritmoProximo()};
        }
      }
      pintarSocial(modal);
      /* relogio segue correndo: nenhum aviso muda a linha do tempo */
    }catch(e){}
  }
  function pintarSocial(modal){
    var el=document.getElementById('ritmo-social');
    var agora=Date.now();
    /* nao compete com modal, painel, coach nem com a fila do Proximo */
    var bloqueado=modal||painelAberto()||!jogando();
    if(socialAtual&&agora>=socialAte){socialAtual=null;socialRespiroAte=agora+1200}
    if(!socialAtual&&!bloqueado&&agora>=socialRespiroAte&&socialFila.length){
      socialAtual=socialFila.shift();
      socialAte=agora+6000; /* 6s: termometro passa, o jogo segue */
    }
    if(bloqueado){
      /* congela o relogio da noticia: volta com o tempo que faltava */
      if(socialAtual&&socialRestante===null)socialRestante=Math.max(2500,socialAte-agora);
      if(el)el.remove();
      document.body.classList.remove('ritmo-social-on');
      return;
    }
    if(socialAtual&&socialRestante!==null){socialAte=agora+socialRestante;socialRestante=null}
    if(!socialAtual){
      if(el)el.remove();
      document.body.classList.remove('ritmo-social-on');
      return;
    }
    document.body.classList.add('ritmo-social-on');
    var m=socialAtual,ctx=m._ritmo||{};
    var chave=(m.who||'')+'|'+m.txt;
    if(el&&el.dataset.chave===chave)return;
    if(el)el.remove();
    el=document.createElement('div');el.id='ritmo-social';el.dataset.chave=chave;
    el.setAttribute('role','status');el.title='Toque para dispensar';
    var ini=String(m.who||'?').replace(/^AD · /,'').split(' ').slice(0,2).map(function(s){return s[0]||''}).join('').toUpperCase();
    var humor=m.s>0?'▲ povo reagindo bem':m.s<0?'▼ povo reagindo mal':'● povo observando';
    var termo='🌡️ '+humor+(ctx.pop!=null?' · aprovação '+ctx.pop+'%':'')+
      (ctx.clima!=null?' · clima nas redes '+ctx.clima+'/100':'')+
      (ctx.grupo!=null&&m.gn?' · '+esc(m.gn)+' '+ctx.grupo+'/100':'');
    el.innerHTML='<div class="ritmo-social-cab"><span class="ritmo-av" style="background:'+esc(m.c||'#c9a24a')+'">'+esc(ini)+'</span>'+
      '<span class="ritmo-quem"><b>'+esc(m.who||'Rede social')+'</b><small>'+esc((m.gn||'')+(m.reg?' · '+m.reg:''))+'</small></span>'+
      (m.tag?'<span class="ritmo-tag">'+esc(m.tag)+'</span>':'')+'</div>'+
      '<p class="ritmo-social-txt">'+esc(m.txt)+'</p>'+
      '<div class="ritmo-termo">'+termo+'</div>'+
      '<div class="ritmo-social-pe">♥ '+(m.likes||0)+' · ↺ '+(m.re||0)+'</div>';
    el.onclick=function(){socialAtual=null;socialRestante=null;socialRespiroAte=Date.now()+1200;el.remove();
      document.body.classList.remove('ritmo-social-on')};
    document.body.appendChild(el);
  }

  /* render: captura toast antes de qualquer tela mostrar/sumir com ele */
  try{
    var _renderRitmo=render;
    render=function(){
      capturarToast();
      var r=_renderRitmo.apply(this,arguments);
      capturarDom();capturarTick();capturarRisco();pintar();
      return r;
    };
  }catch(e){}
  setInterval(function(){
    capturarToast();capturarDom();capturarTick();capturarRisco();
    termometroPeriodico();pintar();
  },220);
  /* drena rede social que ja estava esperando ao carregar */
  try{
    if(S&&S.live&&S.live.length){S.live.slice().forEach(enfileirarSocial);S.live=[]}
  }catch(e){}
  pintar();
})();

/* ===== Correcoes "o que cansa o Ze" (2026-12-27) =====
   Boletim mensal/Copom fora da fila na Historia (sob demanda em
   Noticias e povo); Sr. Mister ensina a agir rumo ao objetivo,
   apontando onde tocar; jornal de fim de ano ludico na Historia
   (capa + fala curta primeiro, colunas sob demanda). Decisao
   cabendo na tela, falas sem repeticao, peso x coracao
   subentendido e criacao/vices mais curtos vao no CSS e nos
   ajustes das camadas anteriores. Livre segue simulador total. */
(function(){
  function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
  function historia(){try{return !!(S&&S.cp&&!S.cp.fim)}catch(e){return false}}
  function trat(){try{
    var gen=(S&&S.prof&&S.prof.gen)||(typeof setup!=='undefined'&&setup.gen)||'o';
    var n=String((S&&S.prof&&S.prof.nome)||(typeof setup!=='undefined'&&setup.pnome)||'').trim().split(/\s+/)[0]||'';
    return (gen==='a'?'Presidenta':'Presidente')+(n?' '+n:'');
  }catch(e){return 'Presidente'}}
  function arte(k){try{return (window.ARTE&&ARTE[k])||''}catch(e){return ''}}

  /* ---------- Sr. Mister ensina a agir rumo ao objetivo ---------- */
  function guia(){
    if(!historia()||!S||S.over)return null;
    var t=trat();
    if(S.year===2026){
      if(S.treasury<=0)return{arg:'fis',alvo:'fis',
        txt:'Quer caixa no azul, '+t+'? Toca aqui: eu te mostro onde cortar um pouco de cada área.'};
      if(S.infl>=8.5)return{arg:'fis',alvo:'fis',
        txt:'Inflação alta come o salário, '+t+'. Toca aqui e segura o gasto um pouco.'};
      return{arg:'fis',alvo:'fis',
        txt:'Caixa no azul por enquanto, '+t+'. Toca aqui pra ver as contas antes de gastar.'};
    }
    if(S.year===2027&&S.pop<40)return{arg:'tab:povo',alvo:'tab:povo',
      txt:'Popularidade acima de 40, '+t+'? Toca aqui e ouve o povo antes de decidir.'};
    if(S.year===2028){
      if(S.mil<40)return{arg:'orc',alvo:'orc',
        txt:'Quartel abaixo de 40, '+t+'. Toca aqui: Gabinete, verba de Defesa.'};
      if(S.treasury<=0)return{arg:'fis',alvo:'fis',
        txt:'Caixa positivo de novo, '+t+'? Toca aqui que eu aponto onde mexer.'};
    }
    if(S.treasury<0)return{arg:'fis',alvo:'fis',
      txt:'Caixa no vermelho, '+t+'. Toca aqui: cortar um pouco hoje evita o tombo amanhã.'};
    if(S.pop<35)return{arg:'tab:povo',alvo:'tab:povo',
      txt:'A rua tá impaciente, '+t+'. Toca aqui e ouve o povo primeiro.'};
    return null;
  }
  A.zeGuia=function(k){
    try{
      if(S&&S.mesa)S.mesa.p=null;
      A.mesa_p(k);
    }catch(e){}
  };
  try{
    var _mhZe3=mesaHtml;
    mesaHtml=function(){
      var h=_mhZe3.apply(this,arguments);
      try{
        /* boletim do mes sob demanda, no topo de Noticias e povo */
        if(historia()&&S&&S._boletimZe&&S.mesa&&(S.mesa.p==='tab:povo'||S.mesa.p==='povo')
           &&h.indexOf('ze-boletim')<0){
          var card='<div class="panel ze-boletim"><b>📋 Boletim do mês</b>'+
            '<p class="small" style="margin:4px 0 0">'+esc(S._boletimZe)+'</p>'+
            '<p class="small mute" style="margin:4px 0 0">Ele não interrompe mais o jogo: fica aqui, quando você quiser ver.</p></div>';
          h=h.replace('<div class="b">','<div class="b">'+card);
        }
        /* guia rumo ao objetivo: a faixa do objetivo vira o toque,
           e o botao certo da barra pulsa */
        var g=(!S.modals||!S.modals.length)&&!(S.mesa&&S.mesa.p)?guia():null;
        if(g&&h.indexOf('mr-objetivo')>=0&&h.indexOf('ze-guia')<0){
          h=h.replace(/<div class="mr-objetivo" role="status">([\s\S]*?)<\/div>/,
            '<button type="button" class="mr-objetivo ze-guia" data-act="zeGuia" data-arg="'+g.arg+'" '+
            'aria-label="'+esc(g.txt)+'">$1'+
            '<span class="ze-guia-txt">🎩 '+esc(g.txt)+' ▸</span></button>');
          var re=new RegExp('(<button[^>]*data-act="mesa_p" data-arg="'+g.alvo.replace(':','\\:')+'"[^>]*?)(>)','g');
          h=h.replace(re,function(m,a,b){
            if(a.indexOf('nw-i')>=0)return m;
            return a.indexOf('class="')>=0
              ?a.replace('class="','class="ze-guia-alvo ')+b
              :a+' class="ze-guia-alvo"'+b;
          });
        }
      }catch(e){}
      return h;
    };
  }catch(e){}

  /* ---------- jornal de fim de ano ludico (Historia) ---------- */
  A.zeJornal=function(){
    try{var m=S&&S.modals&&S.modals[0];if(m)m._zeJornal=!m._zeJornal}catch(e){}
  };
  try{
    var _vmZe3=viewModal;
    viewModal=function(){
      var h=_vmZe3.apply(this,arguments);
      try{
        var m=S&&S.modals&&S.modals[0];
        if(!h||!m||m.kind!=='jornal'||!historia())return h;
        var aberto=!!m._zeJornal;
        h=h.replace('<div class="modal"','<div class="modal ze-jornal'+(aberto?' ze-jornal-aberto':'')+'"');
        if(h.indexOf('ze-jornal-mister')<0){
          var cur=m.cur||{};
          var fala=trat()+', o ano fechou assim: aprovação '+Math.round(cur.pop||0)+
            '%, caixa '+Math.round(cur.tr||0)+' bi. A manchete é essa — o resto é coluna de opinião.';
          var foto=arte('mister');
          var bloco='<div class="ze-jornal-mister">'+
            (foto?'<img src="'+foto+'" alt="Sr. Mister" loading="lazy" onerror="this.remove()">':'')+
            '<p><b>Sr. Mister:</b> "'+esc(fala)+'"</p></div>';
          h=h.replace(/(<p class="sub">[\s\S]*?<\/p>)/,'$1'+bloco);
        }
        if(h.indexOf('ze-jornal-btn')<0){
          var btn='<button type="button" class="ze-jornal-btn" data-act="zeJornal" aria-expanded="'+aberto+'">'+
            (aberto?'Esconder as colunas':'Ler as colunas e os números ▸')+'</button>';
          h=h.replace(/<button class="pri" data-act="close">/,btn+'<button class="pri" data-act="close">');
        }
      }catch(e){}
      return h;
    };
  }catch(e){}
  render();
})();

/* ===== Fluxo natural + decisao rara com peso (2026-12-27) =====
   Pedido do Fagner: o jogo estava travado na escolha entre deixar
   pausado para decidir; tornar natural, bom fluxo, sem excesso de
   decisoes. Decisao comum demais nao pesa: agora ela e rara e
   espacada, e cada cena de escolha e um momento produzido — o
   jogador sabe o peso ANTES de assinar: o que esta em jogo, quem
   sente, quanto dura e se tem volta, na voz do Sr. Mister e do
   vice, com a balanca na cena (sem placa, sem planilha; numeros
   seguem em Ver detalhes). Ao escolher, a consequencia aparece e
   o tempo retoma sozinho na velocidade que estava. */
(function(){
  function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
  function historia(){try{return !!(S&&S.cp&&!S.cp.fim)}catch(e){return false}}
  function trat(){try{
    var gen=(S&&S.prof&&S.prof.gen)||'o';
    var n=String((S&&S.prof&&S.prof.nome)||'').trim().split(/\s+/)[0]||'';
    return (gen==='a'?'Presidenta':'Presidente')+(n?' '+n:'');
  }catch(e){return 'Presidente'}}
  function viceNome(){try{
    var k=S&&S.vice&&S.vice.k;
    if(k&&typeof ELENCO!=='undefined'&&ELENCO[k])return ELENCO[k].nome;
    if(S&&S.vice&&S.vice.nome)return S.vice.nome;
  }catch(e){}return 'Seu vice'}

  /* ---------- agenda espacada: decisao rara ---------- */
  try{
    var _bsFluxo=buildSched;
    buildSched=function(){
      var r=_bsFluxo.apply(this,arguments);
      try{
        if(S&&S.sched&&S.sched.length){
          var max=historia()?3:4, gap=80, out=[], last=-999;
          S.sched.slice().sort(function(a,b){return a.d-b.d}).forEach(function(e){
            if(out.length>=max)return;
            var d=Math.max(e.d,last+gap,55);
            if(d>330)return;
            e.d=d;out.push(e);last=d;
          });
          S.sched=out;
        }
      }catch(e){}
      return r;
    };
  }catch(e){}

  /* ---------- o peso da decisao (auditoria v19) ----------
     Classificacao refeita na origem depois dos playtests da v18:
     o tema nasce do TITULO primeiro (apagao e energia, nao saude
     porque o texto cita vacinas perdidas), temas especificos vem
     antes dos genericos, e o nivel olha o que esta em jogo —
     faccao, arcabouco estourado, epidemia, greve, fome e afins
     sao pesados; golpe, guerra, constituinte e sucessao sao
     historicos. Leve e so o que resolve em semanas sem deixar
     conta: cafe, carnaval, cometa, debate, janela partidaria. */
  var TEMAS=[
    [/apag[aã]o|sem luz|linhas de transmiss|distribuidora|concession[aá]ria de energia|racionamento|reservat[oó]rios|combust[ií]ve|gasolina|petr[oó]leo|pr[eé]-sal/i,'energia','⚡','as famílias sem luz, o comércio parado e quem depende da rede'],
    [/fac[çc][aã]o|pres[ií]dio|ataques? (a|em|orden)|toque de recolher|guerrilha|atentado|bandoleiros|onda de viol[eê]ncia|motim|policiais cruzam|armas de fogo|inc[eê]ndio no arsenal|linha dura|bombas em bancas/i,'ordem','🛡️','a rua, quem vive do bairro e os policiais'],
    [/costumes|direitos civis|a[çc][oõ]es afirmativas|cotas|tortura|anistia|excomung/i,'direitos','✊','quem vive essa pauta na pele — e sua base no Congresso'],
    [/aposentad|previd[eê]ncia|inss|envelhecendo|idosos|b[oô]nus demogr[aá]fico/i,'previdencia','🧓','aposentados, idosos e quem trabalha para sustentar a conta'],
    [/hospitais|sa[uú]de|dengue|epidemia|peste|vacina|pronto-socorro|mortes por falta|surto|doen[çc]a/i,'saude','🏥','pacientes, hospitais e quem espera na fila'],
    [/escola|professor|evas[aã]o escolar|ensino|educa[çc]|universidade|alunos|estudant|gr[eê]mios de estudo|pesquisa derruba|fuga de c[eé]rebros|cientistas/i,'escola','🎓','alunos, professores e as famílias deles'],
    [/seca|enchente|queimada|desmat|floresta|safra|agro|ocupa[çc][oõ]es de terra|reforma agr[aá]ria|clima|fuma[çc]a|reservat/i,'terra','🌧️','as famílias da região atingida e quem vive da terra'],
    [/desemprego|sal[aá]rio|trabalhist|sindicato|centrais|emprego|servidores/i,'trabalho','🧑‍🏭','trabalhadores e quem emprega'],
    [/fronteira|refugiad|migrat|mercosul|china|pequim|washington|eua|uni[aã]o europeia|argentina|venezuela|guiana|exporta|com[eé]rcio exterior|c[uú]pulas|alinhamento|navio estrangeiro|investimentos chineses|terras raras|brics|yuan|nuclear|bomba at[oô]mica|a iea|tratado de n[aã]o prolifera|generais|quartel|for[çc]as armadas|defesa/i,'mundo','🌍','quem vive na fronteira, exportadores e o câmbio'],
    [/impeachment|mo[çc][aã]o de desconfian[çc]a|congresso|senado|c[aâ]mara|deputad|senador|stf|supremo|judici[aá]rio|coaliz|base aliada|emendas|lei or[çc]ament[aá]ria|or[çc]amento est[aá] engavetado|partido|bancada|vota[çc][aã]o|elei[çc][oõ]es|troca partid[aá]ria|c[oô]nsul|chefe de estado|regente|coroa|corte|nobre|dinastia|pretendente|bastardo|sucess[aã]o|ditador|abertura pol[ií]tica|governo forte|fechar o congresso|conselho dos dez|tribuno|gr[eê]mios de of[ií]cio|regente|sucess[aã]o/i,'congresso','🏛️','sua base, a oposição e o próximo voto'],
    [/desinforma|deepfake|fake|imprensa|jornal|dossi[eê]|esc[aâ]ndalo|cpi |inquérito|investiga|opera[çc][aã]o (mira|policial|da pol)|governador|corrup|vazamento|boato|den[uú]ncia|segredos|espio/i,'imprensa','📰','sua imagem e a confiança do país'],
    [/arcabou[çc]o|or[çc]amento|fiscal|d[ií]vida|infla[çc][aã]o|d[oó]lar|c[aâ]mbio|banco|banqueiros|mercado|selic|juros|bolsa|caixa|verba|gasto|big techs|taxar|commodities|milagre econ|nota do pa[ií]s|porto|fome|pre[çc]o do p[aã]o/i,'bolso','💰','o bolso de todo mundo — e o caixa do país']
  ];
  function temaDe(titulo,txt){
    var i;
    for(i=0;i<TEMAS.length;i++)if(TEMAS[i][0].test(titulo))return TEMAS[i];
    for(i=0;i<TEMAS.length;i++)if(TEMAS[i][0].test(txt))return TEMAS[i];
    return [null,'pais','🇧🇷','o país inteiro, começando por quem tem menos'];
  }
  function pesoDe(m){
    var ev=m.ev||{}, titulo=ev.t||'';
    var txt=(titulo+' '+String(ev.txt||'').replace(/<[^>]*>/g,' ')+' '+(ev.op||[]).map(function(o){return o.t}).join(' '));
    var tema=temaDe(titulo,String(ev.txt||'').slice(0,220));
    var historica=/impeachment|autogolpe|golpe|fechar o congresso|declarar guerra|entrar na guerra|guerra com|rei [eé] s[oó] uma crian[çc]a|regente gosta demais|constituinte|constitui[çc][aã]o|regime de exce[çc][aã]o|abertura pol[ií]tica|ditador morre|disputam a sucess[aã]o|sucess[aã]o do regime|pretendente|nuclear|morat[oó]ria|cl[ií]max|noite do planalto|ren[uú]ncia|interven[çc][aã]o federal|pretendente reivindica|tomou o poder/i.test(txt)||!!m.mrClimax;
    var maxBi=0,maxPib=0;((ev.op||[]).forEach(function(o){
      var mm=/([\d]+(?:[.,][\d]+)?)\s*bi\b/g,x;
      while((x=mm.exec(o.t||'')))maxBi=Math.max(maxBi,parseFloat(x[1].replace(',','.')));
      var mp=/([\d]+(?:[.,][\d]+)?)\s*%\s*do pib/gi;
      while((x=mp.exec(o.t||'')))maxPib=Math.max(maxPib,parseFloat(x[1].replace(',','.')));
    }));
    var pesada=historica||maxBi>=8||maxPib>=0.2||/fac[çc][aã]o|apag[aã]o|arcabou[çc]o|estoura o|greve|motim|epidemia|peste|dengue|crise|esc[aâ]ndalo|cpi |inquérito|mo[çc][aã]o de desconfian[çc]a|seca|enchente|queimada|desmatamento recorde|fome|ataques|viol[eê]ncia|guerrilha|atentado|tortura|desemprego|hospitais lotados|fila e atraso|infla[çc][aã]o fora|d[oó]lar dispara|banco .*quebra|corrida|rebaixa a nota|bloqueia o porto|desinforma|deepfake|refugiad|migrat|reforma|privatiz|tarifa|san[çc][aã]o|embargo|fuga de c[eé]rebros|sal[aá]rio .*atras|atrasa o sal[aá]rio|or[çc]amento est[aá] engavetado|emendas secretas|assassinad|revolta|rebela|conspira|veneno|excomung|rompe com|restringe exporta|suspende compras|amea[çc]a|grupos armados|incidente armado|hordas|navio estrangeiro|cibern[eé]tico|opera[çc][aã]o|dossi[eê]|repress|indulto|anistia|queda|colapso|ajuste|plano econ|d[ií]vida em [89]\d|infla[çc][aã]o em [89]|envelhecendo|previd[eê]ncia|ocupa[çc][oõ]es de terra|armas de fogo|a[çc][oõ]es afirmativas|big techs|combust[ií]ve|judici[aá]rio|vaga no stf|linha dura|igreja se levanta|est[aá]tua, hino|bandoleiros|inc[eê]ndio|mortes por falta|stf intima|regente|bastardo|cobi[çc]a|cruzam os bra[çc]os|coaliz[aã]o em choque|pedem elei[çc][oõ]es|censura|pr[eé]-sal|vazamento|alinhamento do brasil|guerra no|plebe sobe|igreja se levanta|se rebela|vaza segredos|d[ií]zimo|tribuno|banqueiros cobram|condiciona o acordo|acordo de seguran[çc]a|brics|investimentos chineses|reconhece a investiga|vendeta|exilado|vende um segredo|derruba a moral|protesto estudantil|doa[çc][aã]o milion[aá]ria/i.test(txt);
    var estrutural=/envelhecendo|previd[eê]ncia|reforma|arcabou[çc]o|constitui|vaga no stf|a[çc][oõ]es afirmativas|cotas|desmat|fuga de c[eé]rebros/i.test(txt);
    var semVolta=/assassinad|tortura|autogolpe|fechar o congresso|guerra|nuclear|impeachment|privatiz|vender a|morat[oó]ria|ren[uú]ncia|indulto|anistiar|repress|demiss|prender os|fechar a fronteira/i.test(txt);
    var base=/costumes|direitos civis|a[çc][oõ]es afirmativas|cotas|armas de fogo|lei or[çc]ament[aá]ria|emendas|coaliz|base aliada|bancada|mo[çc][aã]o/i.test(txt)
      ?'Na base: um lado aplaude, o outro cobra na próxima votação.':null;
    var comum;
    if(historica)comum={nivel:3,rotulo:'Decisão histórica',tema:tema,base:base,
      mister:'Pesa na balança, '+trat()+': isso aqui o país lembra por anos. Quem sente primeiro: '+tema[3]+'.',
      dura:'o mandato inteiro — e depois dele',
      volta:semVolta?'depois de assinar, não tem volta':'dá para corrigir o rumo, mas o preço é alto'};
    else if(pesada)comum={nivel:2,rotulo:'Decisão pesada',tema:tema,base:base,
      mister:'Isso tem peso, '+trat()+'. Quem sente primeiro: '+tema[3]+' — e sente por meses.',
      dura:estrutural?'anos — atravessa o mandato':'meses, talvez o ano todo',
      volta:/arcabou[çc]o/.test(txt)?'cortar tem volta; revogar a regra, quase não':
            semVolta?'depois de assinar, não tem volta':'dá para corrigir o rumo depois, pagando o preço'};
    else comum={nivel:1,rotulo:'Decisão leve',tema:tema,base:base,
      mister:'Leve na balança, '+trat()+': resolve agora e o país segue. Quem sente: '+tema[3]+'.',
      dura:base?'semanas na rua, meses na base':'semanas',
      volta:base?'dá para recuar, mas a base lembra':'tem volta, se precisar'};
    return comum;
  }
  try{window.MandatoPeso=pesoDe}catch(e){}
  function pesoHtml(m){
    var p=pesoDe(m),t=trat();
    var pratos=p.nivel===3?'⚖️ <b>'+p.rotulo+'</b> — a balança pende forte':
               p.nivel===2?'⚖️ <b>'+p.rotulo+'</b> — a balança pende':
                           '⚖️ <b>'+p.rotulo+'</b> — a balança mal se mexe';
    return '<div class="ze-peso ze-peso-'+p.nivel+'" role="status">'+
      '<div class="ze-peso-topo"><span class="ze-peso-tema">'+p.tema[2]+'</span><span>'+pratos+'</span></div>'+
      '<p class="ze-peso-mister">🎩 <b>Sr. Mister:</b> "'+esc(p.mister)+'"</p>'+
      '<p class="ze-peso-linha"><span>⏳ Dura: <b>'+esc(p.dura)+'</b></span><span>↩️ '+esc(p.volta)+'</span></p>'+
      (p.base?'<p class="ze-peso-linha"><span>🏛️ '+esc(p.base)+'</span></p>':'')+
      '</div>';
  }

  /* ---------- cena produzida: peso na entrada, tema no fundo ---------- */
  try{
    var _vmFluxo=viewModal;
    viewModal=function(){
      var h=_vmFluxo.apply(this,arguments);
      try{
        var m=S&&S.modals&&S.modals[0];
        if(!h||!m||m.kind!=='evento'||!m.ev||!m.ev.op||!m.ev.op.length)return h;
        if(/^Escolha seu/.test(m.ev.t||''))return h;
        if(h.indexOf('ze-peso')>=0)return h;
        var p=pesoDe(m);
        h=h.replace('<div class="modal','<div class="modal cena-produzida cena-'+p.tema[1]+' cena-peso'+p.nivel);
        var bloco=pesoHtml(m);
        if(h.indexOf('ze-palco')>=0)h=h.replace('<div class="ze-palco">',bloco+'<div class="ze-palco">');
        else if(h.indexOf('mr-palco')>=0)h=h.replace('<div class="mr-palco">',bloco+'<div class="mr-palco">');
        else if(/<h2[^>]*>[\s\S]*?<\/h2>/.test(h))h=h.replace(/(<h2[^>]*>[\s\S]*?<\/h2>)/,'$1'+bloco);
        else h=h.replace('<div class="body">','<div class="body">'+bloco);
      }catch(e){}
      return h;
    };
  }catch(e){}

  /* ---------- escolheu, o pais volta a andar sozinho ---------- */
  function retomar(){
    try{
      if(S&&!S.over&&(!S.modals||!S.modals.length)&&S.coach==null){
        S.userPause=false;
        if(!S.speed)S.speed=S.lastSp||1;
      }
    }catch(e){}
  }
  ['evento','close'].forEach(function(k){
    try{
      var f=A[k];if(!f)return;
      A[k]=function(){var r=f.apply(this,arguments);retomar();return r};
    }catch(e){}
  });
  render();
})();

/* ===== Virada de ano sem pilha (2026-12-27, v19) =====
   A virada empilhava decisao -> balanco -> jornal -> aviso, com
   as ferramentas inacessiveis atras da fila. Agora, ao fechar o
   ano: balanco, jornal e avisos NAO viram modal em fila — ficam
   guardados sob demanda em Noticias e povo (com botao para abrir
   o jornal quando quiser) e o resumo entra no diario/feed. So a
   primeira decisao importante pausa; as outras decisoes da
   virada sao reagendadas para dias espacados do ano novo, para
   o jogador agir entre uma e outra. Eleicao/apuracao/regime/fim
   seguem imediatos. Nada de card Agir primeiro/Proximo: depois
   de escolher, o tempo retoma sozinho (camada do fluxo). */
(function(){
  function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
  var adiadasPendentes=[]; /* fora do save: opcoes tem funcoes que o JSON apaga */
  function decisao(m){return !!m&&(m.kind==='evento'&&m.ev&&m.ev.op&&m.ev.op.length)}
  function imediato(m){return !!m&&(m.kind==='apuracao'||m.kind==='eleicao'||m.kind==='regime'||m.kind==='fim'||m.kind==='votacao'
    /* beats roteirizados da Historia nunca sao adiados: adiar a Noite
       do Planalto era perder o final da partida (v20) */
    ||(m.ev&&/ATO \d|NOITE DO PLANALTO|O cerco do Congresso|escreve do ex[íi]lio|Greve geral e o general|A tempestade chega/.test(m.ev.t||'')))}
  function desempilharVirada(){
    if(!S||!S.modals||!S.modals.length)return;
    var fica=[],adiadas=[],guardados=[];
    S.modals.forEach(function(m){
      if(imediato(m)||m.kind==='mesa'||m.kind==='glos'||m.tut||m.mrFinal){fica.push(m);return} /* cena de final nunca vira aviso guardado (v20) */
      if(decisao(m)){
        if(!fica.some(decisao)&&!fica.some(imediato))fica.push(m);
        else adiadas.push(m);
        return;
      }
      guardados.push(m);
    });
    if(!adiadas.length&&!guardados.length)return;
    S.modals=fica;
    /* balanco/jornal/avisos: sob demanda, sem bloquear */
    var resumo=S._virada||(S._virada={});resumo.avisos=[];
    guardados.forEach(function(m){
      if(m.kind==='rel')resumo.rel=m;
      else if(m.kind==='jornal')resumo.jornal=m;
      else if(m.kind==='texto'||m.kind==='analise'){
        resumo.avisos=resumo.avisos||[];
        resumo.avisos.push({titulo:m.titulo||'Aviso',txt:String(m.txt||'').replace(/<[^>]*>/g,' ')});
      }
    });
    resumo.ano=S.year-1;
    try{
      var partes=[];
      if(resumo.rel)partes.push('balanço de '+resumo.ano);
      if(resumo.jornal)partes.push('jornal: “'+resumo.jornal.h+'”');
      if(resumo.avisos&&resumo.avisos.length)partes.push(resumo.avisos.length+' aviso(s)');
      if(partes.length&&typeof addLog==='function')
        addLog('Virada de ano sem pilha: '+partes.join(' · ')+' — tudo em Notícias e povo, quando quiser ver.','e');
    }catch(e){}
    /* decisoes extras da virada: dias espacados do ano novo */
    if(adiadas.length){
      var base=Math.max(20,(S.day||0)+20);
      adiadas.forEach(function(m,i){
        var d=Math.min(330,base+i*45);
        adiadasPendentes.push(m);
        (S.sched=S.sched||[]).push({d:d,t:'virada',i:adiadasPendentes.length-1});
      });
    }
  }
  /* entrega a decisao adiada no dia marcado, se a tela estiver livre;
     se estiver ocupada, empurra alguns dias — nunca empilha */
  function entregarAdiadas(){
    try{
      if(!S||S.over||!S.sched)return;
      var hoje=S.sched.filter(function(e){return e.t==='virada'&&e.d<=S.day});
      if(!hoje.length)return;
      if(S.modals&&S.modals.length){
        hoje.forEach(function(e){e.d=Math.min(340,S.day+7)}); /* teto: nao empurrar para alem do ano */
        return;
      }
      var e=hoje[0],m=adiadasPendentes[e.i];
      S.sched=S.sched.filter(function(x){return x!==e});
      if(m&&m.ev&&m.ev.op&&m.ev.op.every(function(o){return typeof o.f==='function'})){
        S.modals.push(m);S.speed=0;render();
      }else if(typeof addLog==='function'){
        addLog('Uma decisão adiada da virada se perdeu ao recarregar o jogo; o país seguiu.','e');
      }
    }catch(err){}
  }
  try{
    var _dsVirada=dayStep;
    dayStep=function(){var r=_dsVirada.apply(this,arguments);entregarAdiadas();return r};
  }catch(e){}
  try{
    var _cyVirada=closeYear;
    closeYear=function(){var r=_cyVirada.apply(this,arguments);try{desempilharVirada()}catch(e){}return r};
  }catch(e){}
  /* abrir o jornal guardado, so quando o jogador pedir */
  A.viradaJornal=function(){
    try{
      var j=S&&S._virada&&S._virada.jornal;
      if(j&&!S.modals.some(function(m){return m.kind==='jornal'})){S.modals.push(j);render()}
    }catch(e){}
  };
  /* balanco + jornal + avisos da virada, sob demanda em Noticias e povo */
  try{
    var _mhVirada=mesaHtml;
    mesaHtml=function(){
      var h=_mhVirada.apply(this,arguments);
      try{
        var v=S&&S._virada;
        if(!v||!S.mesa||(S.mesa.p!=='tab:povo'&&S.mesa.p!=='povo'))return h;
        if(h.indexOf('virada-card')>=0)return h;
        var card='<div class="panel virada-card"><b>🗞️ Virada de ano — '+(v.ano||'')+'</b>';
        if(v.jornal)card+='<p class="small" style="margin:4px 0 0"><b>'+esc(v.jornal.h)+'</b> '+esc(v.jornal.sub||'')+'</p>'+
          '<p style="margin:6px 0 0"><button type="button" data-act="viradaJornal">Ler o jornal do ano ▸</button></p>';
        if(v.rel&&v.rel.rows)card+='<p class="small" style="margin:6px 0 0"><b>'+esc(v.rel.titulo||'Balanço')+':</b> '+
          v.rel.rows.map(function(r){return esc(r[0])+' '+esc(r[1])}).join(' · ')+'</p>';
        (v.avisos||[]).forEach(function(a){
          card+='<p class="small" style="margin:6px 0 0"><b>'+esc(a.titulo)+':</b> '+esc(a.txt)+'</p>';
        });
        card+='<p class="small mute" style="margin:6px 0 0">Nada disso trava o jogo: fica aqui, quando você quiser ver.</p></div>';
        h=h.replace('<div class="b">','<div class="b">'+card);
      }catch(e){}
      return h;
    };
  }catch(e){}
  render();
})();

/* ===== V20: o ciclo fecha, a Historia e vencivel, Colapso nos fins internos (2026-12-27) =====
   Teste ate o fim da v19: nenhuma partida chegou a um dos 4 finais.
   Perder a eleicao de 2030 virava oposicao infinita (atos/final nunca
   apareciam, campanha auto-resolvida nos bastidores), a Historia era
   quase impossivel de vencer so decidindo e o golpe encerrava sem a
   cena de Colapso. Correcoes, so na Historia (Livre intacto):
   1) derrota em 2030 fecha o enredo com final calculado (Queda
      honrosa/Vitoria amarga/Colapso conforme o caminho) - os atos
      2/3 sao a recompensa de se reeleger, nao um limbo;
   2) largada menos punida, plano do Heitor com dentes e dividendo
      anual de governar bem, para o leigo vencer decidindo bem;
   3) golpe/revolta/calote e demais game overs internos caem na
      cena de Colapso com o legado registrado. */
(function(){
  function hist(){try{return !!(S&&S.cp&&!S.cp.fim)}catch(e){return false}}
  function enr(){if(!S.enredo)S.enredo={meios:{construtor:0,negociador:0,pulso:0,visionario:0},climax:false,final:null,decisoes:0};return S.enredo}
  var FINAIS20={
    legado:{arte:'fim_legado',pose:'mr_comemora',tit:'FINAL · LEGADO',fala:'Olhe essa multidão. O seu nome ficou na História — e eu tive a honra de apresentar.',vice:'Eu sabia. Você ouviu o país — e ele respondeu.'},
    amarga:{arte:'fim_amarga',pose:'mr_preocupa',tit:'FINAL · VITÓRIA AMARGA',fala:'Você venceu. Mas olhe o custo na mesa: a conta ficou, a divisão ficou. Vitória também tem preço.',vice:'Vencemos. Só não me peça para sorrir hoje.'},
    honrosa:{arte:'fim_honrosa',pose:'mr_apresenta',tit:'FINAL · QUEDA HONROSA',fala:'Não foi a vitória. Mas desça essa rampa de cabeça erguida: o país que você entrega é melhor do que o que você pegou.',vice:'Perdemos a eleição. Não perdemos a dignidade.'},
    colapso:{arte:'fim_colapso',pose:'mr_preocupa',tit:'FINAL · COLAPSO',fala:'Eu avisei em cada capítulo. A cortina fecha agora — toda escolha, um dia, cobra.',vice:'Eu tentei avisar. Não deu.'}
  };
  function cenaFinal(qual,extra){
    var e=enr();if(e.final)return false;
    var f=FINAIS20[qual]||FINAIS20.honrosa;
    e.final=qual;if(S.cp)S.cp.fim=true;
    var cena={kind:'texto',ic:'estrela',titulo:f.tit,mrFinal:f.arte,mrPose:f.pose,
      mrFala:f.fala,mrVice:f.vice,mrMeio:'Sem final certo: só consequência.',
      txt:'<b>'+f.tit+'</b><br>'+(extra?extra+'<br>':'')+
        'Popularidade '+Math.round(S.pop)+'% · dívida '+Math.round(S.debt/S.pib*100)+'% do PIB · escândalo '+Math.round(S.scandal)+'.<br>'+
        '<span class="mute">O Modo História se fecha aqui.</span>'};
    /* antes do modal de fim: fechar o fim reinicia o jogo, a cena
       do legado precisa ser vista primeiro */
    /* governo caiu: nada de decidir evento pendente antes do legado.
       Fila limpa - cena do Colapso, depois o modal de fim. */
    S.modals=(S.modals||[]).filter(function(m){return m.kind==='fim'});
    S.modals.unshift(cena);
    try{addLog(f.tit+' — enredo concluído.','e')}catch(err){}
    return true;
  }
  /* 1) derrota eleitoral na Historia fecha o enredo (nunca oposicao infinita) */
  try{
    var _ap20=applyPres;
    applyPres=function(pr){
      try{
        if(hist()&&!S.opp&&pr&&pr.win&&pr.win.i!==0){
          var w=pr.win,nome=w.nome,sig=(S.parties[w.i]||{}).sigla||'';
          S.pop=Math.min(S.pop-2,46);clampAll();
          addLog(nome+' ('+sig+') venceu a eleição presidencial. A História se fecha com a entrega da faixa.','bad');
          /* cpFinal calcula o final pelo caminho (honrosa/amarga/colapso)
             e a camada do enredo mostra a cena dos 4 finais */
          cpFinal('const');
          var e=enr();
          if(!e.final)cenaFinal(S.pop<22||S.scandal>70||S.debt/S.pib>1.6?'colapso':(S.pop>=42?'amarga':'honrosa'),
            nome+' ('+sig+') venceu a eleição. Você entrega a faixa.');
          S.over=true;
          render();return;
        }
      }catch(err){console.error(err)}
      return _ap20.apply(this,arguments);
    };
  }catch(e){}
  /* final da Historia encerra a partida: depois da cena final nao
     segue governando como se nada tivesse acabado */
  try{
    var _cf20=cpFinal;
    cpFinal=function(){var r=_cf20.apply(this,arguments);
      try{if(S&&S.enredo&&S.enredo.final){
        /* um final so: a cena dos 4 finais (FINAL \u00b7) substitui o
           modal roteirizado antigo (FINAL:) e nenhum modal de eleicao
           ja decidida sobra atras da cena */
        var cena=(S.modals||[]).filter(function(m){return /^FINAL \u00b7/.test(m.titulo||'')})[0];
        S.modals=(S.modals||[]).filter(function(m){
          return m!==cena&&!(/^FINAL:/.test(m.titulo||'')||m.kind==='analise')});
        /* cena por ultimo: o clique que disparou o final ainda vai
           remover o modal da frente (eleicao/Noite) ao terminar */
        if(cena)S.modals.push(cena);
        S.over=true;render()}}catch(e){}
      return r};
  }catch(e){}
  /* 3) game overs internos caem na cena de Colapso */
  var RX_COLAPSO=/golpe|calote|revolta|popula[çc][ãa]o tomou|deposto|impeachment|guerra civil|extin[çc][ãa]o|destitu[íi]do|revolu[çc][ãa]o|desastre|queda/i;
  try{
    var _eg20=endGame;
    endGame=function(t,x){
      var r=_eg20.apply(this,arguments);
      try{
        if(hist()&&!(S.cp&&S.cp.fin)&&RX_COLAPSO.test(String(t||'')))
          cenaFinal('colapso',String(t||''));
      }catch(err){}
      return r;
    };
  }catch(e){}
  try{
    var _cr20=crises;
    crises=function(){
      var antes=S&&S.over;
      var r=_cr20.apply(this,arguments);
      try{
        if(!antes&&S&&S.over&&hist()&&!(S.cp&&S.cp.fin)){
          var m=(S.modals||[]).filter(function(x){return x.kind==='fim'})[0];
          cenaFinal('colapso',m?m.titulo:'O governo caiu.');
        }
      }catch(err){}
      return r;
    };
  }catch(e){}
  /* 2) Historia vencivel pelo leigo: largada e plano do Heitor */
  try{
    var _mv20=A.mrVice;
    A.mrVice=function(chave){
      var r=_mv20.apply(this,arguments);
      try{
        if(hist()&&S.year===2026&&!S._v20){
          S._v20=1;
          /* crise herdada, mas nao sentenca: da para governar */
          S.pop=46;S.treasury=40;S.debt=820;S.infl=8.4;S.scandal=16;
          S.elite=Math.max(S.elite,50);S.mil=Math.max(S.mil,54);
          S.cred=Math.max(S.cred||70,76);
          clampAll();try{S.cp.s0=cpSnap()}catch(err){}
          (S.modals||[]).forEach(function(m){
            if(m.kind==='evento'&&m.ev&&/apresenta o plano/.test(m.ev.t||'')){
              m.ev.txt=m.ev.txt.replace('caixa quase vazio, inflação em 9,5% e dívida em 88% do PIB',
                'caixa apertado, inflação em 8,4% e dívida em 82% do PIB');
              /* o plano tem dentes: a primeira decisao move o pais de verdade */
              m.ev.op=[
                {t:'Ajuste duro: cortar já, o povo sofre agora e o mercado respira (caixa ++, inflação -, popularidade -)',f:function(){S.treasury+=35;S.infl-=1.6;S.pop-=3;S.elite+=5;S.cred=Math.min(100,(S.cred||70)+6);S.cp.fl.min='duro';cpLog('Você escolheu o ajuste duro.')}},
                {t:'Gradualismo: cortar aos poucos e negociar (equilibrado)',f:function(){S.treasury+=18;S.infl-=.8;S.pop+=1;S.cred=Math.min(100,(S.cred||70)+3);S.cp.fl.min='grad';cpLog('Você escolheu o gradualismo.')}},
                {t:'Gastar para crescer: aposta no crescimento (popularidade +, dívida e inflação +)',f:function(){S.treasury-=6;S.debt+=25;S.infl+=.8;S.pop+=5;S.cp.fl.min='gasto';cpLog('Você escolheu gastar para crescer.')}}];
            }
          });
          render();
        }
      }catch(err){console.error(err)}
      return r;
    };
  }catch(e){}
  /* dividendo anual de governar bem (so Historia, fora da oposicao):
     o plano do Heitor executado pelo ministerio e o povo sentindo a
     melhora - decidir bem precisa aparecer no placar do leigo. */
  try{
    var _cy20=closeYear;
    closeYear=function(){
      var r=_cy20.apply(this,arguments);
      try{
        if(hist()&&!S.opp&&!S.over){
          var plano=(S.cp.fl&&S.cp.fl.min)||'grad';
          var alivio=plano==='duro'?36:plano==='grad'?32:10;
          S.debt=Math.max(0,S.debt-alivio);
          var d=0;
          if(S.scandal<40)d+=0.7;
          if(S.infl<8)d+=0.6;else if(S.infl>=9.5)d-=.5;
          if(S.treasury>0){d+=.5;S.cred=Math.min(100,(S.cred||70)+2)}
          if(S.unemp<8.5)d+=.4;
          S.pop=clamp(S.pop+d,0,100);
          if(d>0)addLog('O povo sentiu o ano: aprovação +' + d.toFixed(1).replace('.',',') + ' com o plano em execução.','good');
          clampAll();render();
        }
      }catch(err){}
      return r;
    };
  }catch(e){}
  render();
})();

/* ===== v21: AUTONOMIA — Agenda + Tomar iniciativa + globo primeiro +
   tutorial do Sr. Mister por todos os sistemas, sem travar nada =====
   Direcao do Fagner (27-29/12/2026): o jogador nao so responde ao
   universo: ele promete na posse, toma iniciativa com capital politico
   escasso, prepara o terreno e o universo cobra (jornal, povo, climax,
   eleicao, final). Os problemas nao vem sempre na mesma ordem: nascem
   das atitudes (promessas, descuido, preparo). Primeira tela = globo,
   poucas telas saltando, tour guiado curto e pulavel, nenhum sistema
   travado esperando ano passar. */
(function(){
  function arte(k){try{return (window.ARTE&&ARTE[k])||''}catch(e){return ''}}
  function imgM(cls){var a=arte('mr_apresenta');return a?'<img class="'+cls+'" src="'+a+'" alt="Sr. Mister" onerror="this.remove()">':''}
  function esc(s){return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
  function hist(){try{return !!(S&&S.cp&&!S.cp.fim)}catch(e){return false}}
  function nomeCurto(){try{var n=(S&&S.prof&&S.prof.nome)||(typeof setup!=='undefined'&&setup.pnome)||'';
    return String(n).trim().split(/\s+/)[0]||''}catch(e){return ''}}
  function trat(){try{var g=(S&&S.prof&&S.prof.gen)||(typeof setup!=='undefined'&&setup.gen)||'o';
    var n=nomeCurto();return (g==='a'?'Presidenta':'Presidente')+(n?' '+n:'')}catch(e){return 'Presidente'}}
  function absD(){return S.year*365+S.day}
  function meio(k,p){try{if(!S.enredo)S.enredo={meios:{construtor:0,negociador:0,pulso:0,visionario:0},climax:false,final:null,decisoes:0};
    S.enredo.meios[k]=(S.enredo.meios[k]||0)+(p||1)}catch(e){}}
  function diario(t){try{if(S.cp)cpLog(t);else addLog(t,'e')}catch(e){try{addLog(t,'e')}catch(_){}}}
  function fala(txt){ /* aviso discreto do Sr. Mister, passa sozinho */
    try{var old=document.getElementById('aut-fala');if(old)old.remove();
      var d=document.createElement('div');d.id='aut-fala';d.setAttribute('role','status');
      d.innerHTML=imgM('aut-fala-img')+'<div><b>Sr. Mister</b><p>'+esc(txt)+'</p></div>';
      d.onclick=function(){d.remove()};document.body.appendChild(d);
      setTimeout(function(){if(d.isConnected)d.remove()},8000);
    }catch(e){}
  }

  /* ---------- catalogo de promessas (frase do povo, indicador real) ---------- */
  var PROM=[
   {k:'hospital',ic:'🏥',frase:'Acabar com a fila do hospital',curta:'Fila do hospital',sente:'quem espera atendimento',meio:'construtor',obra:'hospital',obraNome:'Hospital',
    valor:function(){return S.idx.saude},meta:function(b){return b+5},dir:1,fmt:function(v){return 'saúde '+Math.round(v)},
    tema:/sa[úu]de|hospital|upa|m[ée]dic|vacina|dengue|epidemia|rem[ée]dio|fila/i},
   {k:'comida',ic:'🍽️',frase:'Comida no prato de todo mundo',curta:'Comida no prato',sente:'quem faz a feira contando moeda',meio:'construtor',obra:'mercado',obraNome:'Mercado do Povo',
    valor:function(){return S.idx.assist},meta:function(b){return b+5},dir:1,fmt:function(v){return 'assistência '+Math.round(v)},
    tema:/fome|comida|aux[íi]lio|pobreza|feira|alimento|cesta/i},
   {k:'escola',ic:'🎓',frase:'Escola que ensina de verdade',curta:'Escola de verdade',sente:'aluno, professor e família',meio:'construtor',obra:'escola',obraNome:'Escola',
    valor:function(){return S.idx.educ},meta:function(b){return b+3},dir:1,fmt:function(v){return 'educação '+Math.round(v)},
    tema:/escola|professor|ensino|educa|universidade|aluno/i},
   {k:'casa',ic:'🏠',frase:'Casa para quem não tem',curta:'Casa para quem não tem',sente:'família sem teto',meio:'construtor',obra:'moradia',obraNome:'Conjunto Habitacional',
    valor:function(){return S.idx.infra},meta:function(b){return b+5},dir:1,fmt:function(v){return 'moradia e bairro '+Math.round(v)},
    tema:/moradia|casa|habita|teto|aluguel|sem-terra|ocupa/i},
   {k:'emprego',ic:'💼',frase:'Emprego para o povo',curta:'Emprego para o povo',sente:'quem procura vaga',meio:'visionario',obra:'industria',obraNome:'Distrito Industrial',
    valor:function(){return S.unemp},meta:function(b){return Math.max(4,b-1.2)},dir:-1,fmt:function(v){return 'desemprego '+v.toFixed(1).replace('.',',')+'%'},
    tema:/emprego|desemprego|vaga|trabalh|greve|sindicato|jovem/i},
   {k:'preco',ic:'🛒',frase:'Preço sob controle',curta:'Preço sob controle',sente:'o bolso de todo mês',meio:'pulso',obra:null,
    valor:function(){return S.infl},meta:function(){return 5},dir:-1,fmt:function(v){return 'inflação '+v.toFixed(1).replace('.',',')+'%'},
    tema:/infla|pre[çc]o|d[óo]lar|selic|juros|mercado|diesel|combust/i},
   {k:'conta',ic:'🧾',frase:'Conta do país no azul',curta:'Conta no azul',sente:'o caixa e quem paga imposto',meio:'pulso',obra:null,
    valor:function(){return S.cred},meta:function(b){return Math.min(92,b+9)},dir:1,fmt:function(v){return 'credibilidade '+Math.round(v)},
    tema:/fiscal|d[íi]vida|arcabou|or[çc]amento|caixa|ajuste|credor|rating|nota do pa/i},
   {k:'limpo',ic:'🧹',frase:'Governo limpo',curta:'Governo limpo',sente:'quem cansou de escândalo',meio:'negociador',obra:null,
    valor:function(){return S.scandal},meta:function(){return 8},dir:-1,fmt:function(v){return 'escândalo '+Math.round(v)},
    tema:/esc[âa]ndalo|corrup|cpi|impeachment|ministro.*dinheiro|vaza/i},
   {k:'rua',ic:'🛡️',frase:'Rua segura',curta:'Rua segura',sente:'quem volta do trabalho à noite',meio:'pulso',obra:null,
    valor:function(){return S.idx.seg},meta:function(b){return b+5},dir:1,fmt:function(v){return 'segurança '+Math.round(v)},
    tema:/seguran|pol[íi]cia|crime|fac[çc][ãa]o|pres[íi]dio|motim|viol[êe]ncia/i},
   {k:'mundo',ic:'🌍',frase:'Brasil respeitado lá fora',curta:'Respeito lá fora',sente:'quem produz e exporta',meio:'visionario',obra:null,
    valor:function(){return S.exp||244},meta:function(b){return b*1.15},dir:1,fmt:function(v){return 'exportações '+Math.round(v)+' bi'},
    tema:/com[ée]rcio|export|tarifa|estrangeir|diplom|acordo.*pa[íi]s|mundo/i}
  ];
  var PROMK={};PROM.forEach(function(p){PROMK[p.k]=p});
  function promDe(pr){return PROMK[pr.k]}
  function progresso(pr){
    var p=promDe(pr);if(!p)return 0;
    var v;try{v=p.valor()}catch(e){return 0}
    var den=(pr.meta-pr.base);if(!den)return 0;
    return (v-pr.base)/den;
  }
  function estadoProm(pr){
    if(pr.estado==='cumprida'||pr.estado==='quebrada')return pr.estado;
    var g=progresso(pr);
    if(g>=1)return 'cumprida';
    if(g<=-0.35)return 'travada';
    return 'andando';
  }
  var EST_TXT={andando:'ANDANDO',travada:'TRAVADA',cumprida:'CUMPRIDA ✓',quebrada:'QUEBRADA ✗'};
  function capital(){return (S&&S.capital!=null)?S.capital:0}
  function ganhaCapital(n,porque){
    if(!S||S.capital==null)return;
    var antes=S.capital;S.capital=Math.max(0,Math.min(4,S.capital+n));
    if(S.capital!==antes)diario((n>0?'Capital político +':'Capital político ')+n+(porque?' — '+porque:'')+'. Agora: '+S.capital+'.');
  }
  function assinaAgenda(ks){
    S.agenda=ks.map(function(k){var p=PROMK[k],b=p.valor();
      return {k:k,base:Math.round(b*10)/10,meta:Math.round(p.meta(b)*10)/10,estado:'andando',obra:null,avisos:0}});
    if(S.capital==null)S.capital=3;
    S.agenda.forEach(function(pr){meio(promDe(pr).meio,1)});
    diario(trat()+' assinou a agenda na posse: '+S.agenda.map(function(pr){return '"'+promDe(pr).frase+'"'}).join(', ')+'. O país vai cobrar.');
    try{postNews('Na posse, '+trat()+' prometeu: '+S.agenda.map(function(pr){return promDe(pr).curta.toLowerCase()}).join(', ')+'. Anotado. A gente cobra.',0,'Agenda')}catch(e){}
  }

  /* ---------- primeira tela: o globo ---------- */
  var GLA={lon:-52,lat:-14,terra:null};
  function terraA(){
    if(GLA.terra)return GLA.terra;var out=[];
    try{Object.keys(WMAP).forEach(function(iso){
      WMAP[iso].split('M').filter(Boolean).forEach(function(anel){
        var pts=[],nums=anel.match(/-?\d+\.?\d*/g)||[];
        for(var i=0;i+1<nums.length;i+=2)pts.push([(+nums[i])/2-180,79.2-(+nums[i+1])*.456]);
        if(pts.length>2)out.push({iso:iso,pts:pts});
      });});}catch(e){}
    GLA.terra=out;return out;
  }
  function desenhaAbertura(cv,t){
    var dpr=Math.min(2,window.devicePixelRatio||1),W=cv.clientWidth,H=cv.clientHeight;
    if(!W||!H)return;
    if(cv.width!==Math.round(W*dpr)){cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr)}
    var ctx=cv.getContext('2d');ctx.setTransform(dpr,0,0,dpr,0,0);
    var bg=ctx.createRadialGradient(W/2,H*.4,40,W/2,H/2,Math.max(W,H)*.9);
    bg.addColorStop(0,'#10283c');bg.addColorStop(.6,'#071523');bg.addColorStop(1,'#02070e');
    ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
    for(var st=0;st<90;st++){var sx=(st*97.3)%W,sy=(st*57.7)%H;
      ctx.fillStyle='rgba(255,255,255,'+(.25+.5*Math.abs(Math.sin(st*3.1+t/1400)))+')';
      ctx.fillRect(sx,sy,st%9===0?2:1.2,st%9===0?2:1.2)}
    var R=Math.min(W,H)*.40,cx=W/2,cy=H*.42;
    var atm=ctx.createRadialGradient(cx,cy,R*.92,cx,cy,R*1.25);
    atm.addColorStop(0,'rgba(90,180,255,0)');atm.addColorStop(.72,'rgba(90,180,255,.30)');atm.addColorStop(1,'rgba(90,180,255,0)');
    ctx.fillStyle=atm;ctx.beginPath();ctx.arc(cx,cy,R*1.25,0,6.3);ctx.fill();
    var oc=ctx.createRadialGradient(cx-R*.45,cy-R*.5,R*.1,cx,cy,R*1.05);
    oc.addColorStop(0,'#2a7aa8');oc.addColorStop(.45,'#17557e');oc.addColorStop(.8,'#0c3355');oc.addColorStop(1,'#06203a');
    ctx.fillStyle=oc;ctx.beginPath();ctx.arc(cx,cy,R,0,6.3);ctx.fill();
    ctx.save();ctx.beginPath();ctx.arc(cx,cy,R,0,6.3);ctx.clip();
    function proj(lon,lat){
      var lo=(lon-GLA.lon)*Math.PI/180,la=lat*Math.PI/180,la0=GLA.lat*Math.PI/180;
      var x=Math.cos(la)*Math.sin(lo);
      var y=Math.sin(la)*Math.cos(la0)-Math.cos(la)*Math.cos(lo)*Math.sin(la0);
      var z=Math.sin(la)*Math.sin(la0)+Math.cos(la)*Math.cos(lo)*Math.cos(la0);
      return [cx+x*R,cy-y*R,z];
    }
    ctx.strokeStyle='rgba(170,220,255,.13)';ctx.lineWidth=1;
    for(var gl=-180;gl<180;gl+=30){ctx.beginPath();var ini=true;
      for(var la2=-84;la2<=84;la2+=4){var p=proj(gl,la2);
        if(p[2]<=0){ini=true;continue} ini?ctx.moveTo(p[0],p[1]):ctx.lineTo(p[0],p[1]);ini=false}
      ctx.stroke()}
    terraA().forEach(function(pol){
      var frente=0,pr=[];pol.pts.forEach(function(q){var p=proj(q[0],q[1]);pr.push(p);if(p[2]>0)frente++});
      if(!frente)return;ctx.beginPath();var com=false;
      pr.forEach(function(p){if(p[2]<=-.02){com=false;return}
        if(!com){ctx.moveTo(p[0],p[1]);com=true}else ctx.lineTo(p[0],p[1])});
      ctx.closePath();
      if(pol.iso==='BRA'){var gg=ctx.createLinearGradient(cx-R,cy-R,cx+R,cy+R);
        gg.addColorStop(0,'#57c878');gg.addColorStop(.6,'#35a356');gg.addColorStop(1,'#c9a83e');
        ctx.fillStyle=gg;ctx.fill();ctx.save();ctx.shadowColor='rgba(255,214,110,.95)';ctx.shadowBlur=12;
        ctx.strokeStyle='#ffd97a';ctx.lineWidth=1.8;ctx.stroke();ctx.restore();
      }else{ctx.fillStyle='rgba(66,138,88,.95)';ctx.fill();
        ctx.strokeStyle='rgba(160,220,180,.22)';ctx.lineWidth=.6;ctx.stroke()}
    });
    var noite=ctx.createRadialGradient(cx-R*.55,cy-R*.55,R*.35,cx+R*.25,cy+R*.25,R*1.25);
    noite.addColorStop(0,'rgba(0,0,10,0)');noite.addColorStop(.62,'rgba(0,0,12,.08)');noite.addColorStop(1,'rgba(0,0,16,.45)');
    ctx.fillStyle=noite;ctx.fillRect(cx-R,cy-R,R*2,R*2);
    ctx.restore();
    ctx.beginPath();ctx.arc(cx,cy,R,0,6.3);
    ctx.strokeStyle='rgba(140,210,255,.75)';ctx.lineWidth=1.6;ctx.stroke();
    var pb=proj(-52,-14);
    if(pb[2]>.06){var pulso=.65+.35*Math.sin(t/380);
      ctx.beginPath();ctx.arc(pb[0],pb[1],15*pulso,0,6.3);
      ctx.strokeStyle='rgba(255,224,140,.9)';ctx.lineWidth=2;ctx.stroke();
      ctx.beginPath();ctx.arc(pb[0],pb[1],8,0,6.3);ctx.fillStyle='#2f9e5f';ctx.fill();
      ctx.strokeStyle='#fff3c4';ctx.lineWidth=1.4;ctx.stroke();
      ctx.font='700 10px Georgia,serif';ctx.textAlign='center';
      ctx.fillStyle='#fff';ctx.strokeStyle='rgba(2,10,18,.85)';ctx.lineWidth=3;
      ctx.strokeText('BRASIL',pb[0],pb[1]-12);ctx.fillText('BRASIL',pb[0],pb[1]-12)}
  }
  (function loopA(t){requestAnimationFrame(loopA);
    var cv=document.getElementById('aut-globo');if(!cv||document.hidden)return;
    GLA.lon+=.05;try{desenhaAbertura(cv,t||0)}catch(e){}})(0);

  function telaGlobo(){
    var salvo=null;try{salvo=(typeof saveMeta==='function')?saveMeta():null}catch(e){}
    return '<div class="aut-abertura">'+
      '<canvas id="aut-globo" aria-label="Globo girando, Brasil em destaque"></canvas>'+
      '<div class="aut-ab-top"><div class="aut-kicker">SIMULADOR POLÍTICO</div><h1>MANDATO</h1>'+
      '<p>Quatro anos. Um país. O que você fizer aqui, fica.</p></div>'+
      '<div class="aut-ab-mister">'+imgM('aut-ab-img')+
      '<div class="aut-balao"><b>Sr. Mister</b><p>"Eu apresento, o vice aconselha, você decide — e promete. O país cobra."</p></div></div>'+
      '<div class="aut-ab-botoes">'+
      (salvo?'<button class="aut-btn aut-btn-salvo" data-act="loadGame">▶ Continuar mandato salvo · ano '+salvo.y+'</button>':'')+
      '<button class="aut-btn aut-btn-pri" data-act="modo" data-arg="historia">🎬 Modo História<span>posse, promessas e enredo</span></button>'+
      '<button class="aut-btn" data-act="modo" data-arg="livre">🏛️ Modo Livre<span>simulador completo, tudo aberto</span></button>'+
      '<div class="aut-direitos">© 2026 C.B Book Studio · Mandato é obra de Fagner Filintro</div>'+
      '</div></div>';
  }
  try{
    var _vsAut=viewSetup;
    viewSetup=function(){
      try{if(!S&&typeof modoSel!=='undefined'&&modoSel==null)return telaGlobo()}catch(e){}
      return _vsAut.apply(this,arguments);
    };
  }catch(e){}

  /* ---------- escolha das promessas (uma tela, na posse) ---------- */
  var selAgenda=[],agendaOpcional=false;
  function fechaOverlay(id){var el=document.getElementById(id);if(el)el.remove();
    document.body.classList.remove('aut-overlay')}
  function mostraAgenda(opcional){
    agendaOpcional=!!opcional;selAgenda=[];
    fechaOverlay('aut-agenda');
    document.body.classList.add('aut-overlay');
    var d=document.createElement('div');d.id='aut-agenda';d.className='aut-tela';
    d.setAttribute('role','dialog');d.setAttribute('aria-label','Sua agenda, '+trat());
    document.body.appendChild(d);pintaAgenda();
  }
  function pintaAgenda(){
    var d=document.getElementById('aut-agenda');if(!d)return;
    var cards=PROM.map(function(p){
      var on=selAgenda.indexOf(p.k)>=0;
      var peso=(p.k==='conta'||p.k==='preco')?'pesada':'média';
      return '<button class="aut-card'+(on?' on':'')+'" data-act="aut_prom" data-arg="'+p.k+'" aria-pressed="'+on+'">'+
        '<span class="aut-card-ic">'+p.ic+'</span><b>'+esc(p.frase)+'</b>'+
        '<span class="aut-card-sente">Quem sente primeiro: '+esc(p.sente)+'</span>'+
        '<span class="aut-card-peso">compromisso '+peso+'</span>'+
        (on?'<span class="aut-card-check">✓</span>':'')+'</button>';
    }).join('');
    d.innerHTML='<div class="aut-tela-in">'+
      '<div class="aut-kicker">POSSE · 1º DE JANEIRO</div>'+
      '<h2>Sua agenda, '+esc(trat())+'</h2>'+
      '<p class="aut-sub">O país vai te cobrar pelo que você prometer.</p>'+
      '<div class="aut-mister-linha">'+imgM('aut-mister-img')+
      '<div class="aut-balao"><b>Sr. Mister</b><p>"Escolhe três, '+esc(trat())+'. Promessa boa é a que você pretende pagar. Jornal, povo e eleição vão lembrar."</p></div></div>'+
      '<div class="aut-cards">'+cards+'</div>'+
      '<div class="aut-conta">ESCOLHA 3 PROMESSAS · '+selAgenda.length+' DE 3</div>'+
      '<button class="aut-btn aut-btn-pri aut-assina" data-act="aut_assina" '+(selAgenda.length===3?'':'disabled')+'>Assinar a agenda</button>'+
      (agendaOpcional?'<button class="aut-btn aut-btn-ghost" data-act="aut_sem_agenda">Agora não — governar sem agenda</button>':'')+
      '</div>';
  }
  A.aut_prom=function(k){
    var i=selAgenda.indexOf(k);
    if(i>=0)selAgenda.splice(i,1);
    else if(selAgenda.length<3)selAgenda.push(k);
    else return;
    /* desempenho (29/12/2026): só o cartão tocado muda de estado,
       sem reconstruir a tela inteira das promessas a cada toque */
    var d=document.getElementById('aut-agenda');
    var card=d&&d.querySelector('[data-act="aut_prom"][data-arg="'+k+'"]');
    if(!card){pintaAgenda();return}
    var on=selAgenda.indexOf(k)>=0;
    card.classList.toggle('on',on);
    card.setAttribute('aria-pressed',on);
    var chk=card.querySelector('.aut-card-check');
    if(on&&!chk){chk=document.createElement('span');chk.className='aut-card-check';chk.textContent='✓';card.appendChild(chk)}
    else if(!on&&chk)chk.remove();
    var conta=d.querySelector('.aut-conta');
    if(conta)conta.textContent='ESCOLHA 3 PROMESSAS · '+selAgenda.length+' DE 3';
    var assina=d.querySelector('.aut-assina');
    if(assina)assina.disabled=selAgenda.length!==3;
  };
  A.aut_assina=function(){
    if(selAgenda.length!==3)return;
    assinaAgenda(selAgenda.slice());
    fechaOverlay('aut-agenda');
    depoisDaPosse();
  };
  A.aut_sem_agenda=function(){
    S.agenda=[];if(S.capital==null)S.capital=3;
    fechaOverlay('aut-agenda');depoisDaPosse();
  };

  /* ---------- tour do Sr. Mister por todos os sistemas ---------- */
  var TOUR=[
   {zoom:-1,abre:'globo',olha:'Olhe o planeta: Brasil em destaque, rotas e países para negociar.',hl:'.ms-lay [data-act="mapZoom"][data-arg="-1"]',t:'O globo é o mundo',d:'Este é o planeta. Toque num país para negociar comércio e acordos. Toque no Brasil para descer ao mapa. Nada aqui está travado, {T}.'},
   {zoom:0,abre:'mapa',olha:'Olhe os 27 estados: cada um tem governador, humor e problema próprio.',hl:'.ms-lay [data-act="mapZoom"][data-arg="0"]',t:'O mapa é a federação',d:'27 estados, 27 governadores. Toque num estado para ver o povo, os problemas e as obras de lá. Governador aliado amortece crise; governador esquecido cobra depois.'},
   {zoom:0,abre:'cidade',olha:'Olhe a cidade viva: gente, escola, hospital e os lotes onde você constrói.',hl:'.ms-lay [data-act="mapZoom"][data-arg="2"]',t:'A cidade é onde o povo mora',d:'É neste botão, Cidade. Descendo mais um zoom você entra na cidade: constrói hospital, escola, moradia. Obra com seu nome muda a vida de quem mora ali — e a eleição.'},
   {zoom:0,abre:'orcamento',olha:'Olhe caixa, dívida e para onde o dinheiro vai. Pode rolar para ver tudo.',hl:'.ms-bar [data-act="mesa_p"][data-arg="fis"]',t:'Orçamento e caixa',d:'É neste botão, Orçam. Aqui você decide onde o dinheiro vai. Caixa vazio e dívida alta cobram juros de cada decisão. O plano do Heitor, da Fazenda, chega já já.'},
   {zoom:0,abre:'congresso',olha:'Olhe a base e os partidos: é aqui que lei e PEC passam ou caem.',hl:'.ms-bar [data-act="mesa_p"][data-arg="tab:cong"]',t:'Congresso e coalizão',d:'É neste botão, Congr. Lei e PEC passam pelo Congresso. Base fechada aprova; base rachada derruba — e cobra emenda, ministério, silêncio.'},
   {zoom:0,abre:'gabinete',olha:'Olhe seus ministros: quem segura a pasta e quem é o elo fraco.',hl:'.ms-bar [data-act="mesa_p"][data-arg="tab:orc"]',t:'Gabinete e ministérios',d:'É neste botão, Gabin. Ministro bom faz a pasta andar; ministro fraco trava e vaza. Você pode trocar — a conta vem em relação com o partido dele.'},
   {zoom:0,abre:'agenda',olha:'Estas são as suas três promessas da posse. O país vai cobrar cada uma.',hl:'.aut-selos',t:'Sua agenda fica aqui',d:'Os três selos são suas promessas da posse. Verde andando, vermelho travada. O jornal e o povo vão citar cada uma pelo nome.'},
   {zoom:0,abre:'iniciativa',olha:'Olhe o catálogo e seu capital político. No tutorial é só olhar — gastar fica para o mandato.',hl:'#aut-iniciativa-btn',t:'Tomar iniciativa',d:'Você não só responde: chama o universo. Capital político é escasso — começa com 3, ganha 1 por semestre. Iniciativa boa também cria problema novo.'},
   {zoom:0,abre:'decisoes',olha:'Olhe os indicadores no topo: decisão pesada mexe neles, e a cena mostra o peso antes.',hl:'.ms-top',t:'Decisões têm peso',d:'Problema grave pausa o tempo e mostra o peso antes de assinar: leve, pesada ou histórica, quem sente primeiro e se tem volta. São raras — o resto do tempo, o país anda sozinho.'},
   {zoom:0,abre:'jornal',olha:'Olhe o termômetro do povo: notícias, humor e o que falam do governo.',hl:'.ms-bar [data-act="mesa_p"][data-arg="menu"]',t:'Jornal e rede social',d:'Fica dentro deste botão, Mais, em Notícias e povo. O termômetro do povo passa sozinho, sem travar você. Na virada do ano, o Jornal da República faz a conta das suas promessas.'},
   {zoom:0,abre:'sala',olha:'Você entrou na sala: tempo pausado e todas as ferramentas para arrumar a casa.',hl:'#sala-btn',t:'Sala de Planejamento',d:'Precisa pensar? Toque em Planejamento: o tempo pausa pelo tempo que você quiser, você arruma orçamento, Congresso, agenda e cidade com calma, e sai pelo botão. Sem custo — e nenhuma decisão salta lá dentro.'},
   {zoom:-1,abre:'fim',olha:'',hl:'#aut-tour .aut-btn-pri',t:'Eleição e final',d:'Em 2030 o povo vota no que você fez: promessa cumprida vira voto, quebrada vira munição do adversário. Não há final certo — só consequência. Pronto, {T}: o mandato começa.'}
  ];
  function tourVisto(){try{return !!localStorage.getItem('mandato_tour_v25')}catch(e){return false}}
  function marcaTour(){try{localStorage.setItem('mandato_tour_v25','1')}catch(e){}}
  function depoisDaPosse(){
    if(!S)return;
    S.mapZoom=-1;S.selC='';S.mesaOpen=true;
    if(S.coach!=null)S.coach=null;
    document.body.classList.remove('coaching');
    if(!tourVisto()){S.tour={i:0};S.speed=0;S.userPause=true;render();pintaTour()}
    else comecaMandato();
  }
  function limpaSpot(){
    var sp=document.getElementById('aut-spot');if(sp)sp.remove();
    document.querySelectorAll('.aut-hl').forEach(function(e){e.classList.remove('aut-hl')});
    document.body.style.removeProperty('--aut-tour-h');
  }
  function posicionaSpot(){
    if(!S||!S.tour||S.tour.imerso)return;
    var st=TOUR[S.tour.i];if(!st||!st.hl)return;
    var d=document.getElementById('aut-tour');
    if(d)document.body.style.setProperty('--aut-tour-h',(d.offsetHeight+14)+'px');
    var el=document.querySelector(st.hl);
    var sp=document.getElementById('aut-spot');
    if(!el){if(sp)sp.remove();return}
    try{el.scrollIntoView({block:'nearest',inline:'nearest'})}catch(e){}
    var r=el.getBoundingClientRect();
    if(!r.width||!r.height){if(sp)sp.remove();return}
    if(!sp){sp=document.createElement('div');sp.id='aut-spot';
      sp.innerHTML='<div class="aut-spot-anel"></div><div class="aut-spot-seta" aria-hidden="true">👆</div><div class="aut-spot-rotulo">Toque para abrir</div>';
      /* tocar no brilho FAZ ACONTECER: abre o sistema de verdade
         numa sessao de imersao guiada, tempo parado */
      sp.addEventListener('click',function(ev){ev.preventDefault();ev.stopPropagation();entraImersao()});
      document.body.appendChild(sp);}
    var pad=6,x=Math.max(4,r.left-pad),y=Math.max(4,r.top-pad);
    var w=Math.min(window.innerWidth-8,r.width+pad*2),h=r.height+pad*2;
    var anel=sp.querySelector('.aut-spot-anel');
    anel.style.left=x+'px';anel.style.top=y+'px';anel.style.width=w+'px';anel.style.height=h+'px';
    anel.style.borderRadius=(h>90?18:999)+'px';
    var seta=sp.querySelector('.aut-spot-seta'),rot=sp.querySelector('.aut-spot-rotulo');
    var cx=Math.max(28,Math.min(window.innerWidth-28,x+w/2));
    var abaixo=y+h+34<window.innerHeight-(d?d.offsetHeight+20:180);
    seta.style.left=cx+'px';
    seta.style.top=(abaixo?y+h+2:Math.max(2,y-38))+'px';
    seta.style.transform=abaixo?'translateX(-50%) rotate(180deg)':'translateX(-50%)';
    rot.style.left=cx+'px';
    rot.style.top=(abaixo?y+h+40:Math.max(2,y-66))+'px';
    rot.style.display=(y<76&&!abaixo)?'none':'';
  }
  var _spotResize=false;
  /* ---------- imersao: tocar no brilho abre o sistema ---------- */
  var _imersaoGuard=false;
  function guardaImersao(){
    if(_imersaoGuard)return;_imersaoGuard=true;
    /* dentro da imersao pode olhar e rolar; acao que muda o estado
       fica inerte, sem mensagem de erro */
    document.addEventListener('click',function(ev){
      if(!S||!S.tour||!S.tour.imerso)return;
      if(ev.target.closest&&ev.target.closest('#aut-imersao'))return;
      if(ev.target.closest&&ev.target.closest('button,a,input,select,textarea,[data-act]')){
        ev.preventDefault();ev.stopPropagation();
      }
    },true);
  }
  function bannerImersao(st){
    var b=document.getElementById('aut-imersao');
    if(!b){b=document.createElement('div');b.id='aut-imersao';document.body.appendChild(b)}
    b.innerHTML=imgM('aut-imersao-img')+
      '<div class="aut-imersao-corpo"><b>Sr. Mister</b><p>'+esc(st.olha||st.t)+'</p></div>'+
      '<div class="aut-imersao-btns">'+
      '<button class="aut-btn aut-btn-ghost" data-act="aut_tour_pular">Pular tutorial</button>'+
      '<button class="aut-btn aut-btn-pri" data-act="aut_imersao_continuar">Continuar tutorial ▶</button></div>';
  }
  function folhaAgenda(){
    fechaOverlay('aut-imersao-agenda');
    var d=document.createElement('div');d.id='aut-imersao-agenda';d.className='aut-tela';
    d.setAttribute('role','dialog');d.setAttribute('aria-label','Sua agenda');
    var linhas=(S.agenda||[]).map(function(pr){var p=promDe(pr),e=estadoProm(pr);
      return '<div class="aut-inic"><span class="aut-inic-ic">'+p.ic+'</span>'+
        '<span class="aut-inic-corpo"><b>'+esc(p.frase)+'</b>'+
        '<span>Quem sente primeiro: '+esc(p.sente)+' · meta: '+esc(p.fmt(pr.meta))+'</span></span>'+
        '<span class="aut-selo aut-'+e+'">'+EST_TXT[e]+'</span></div>';}).join('');
    d.innerHTML='<div class="aut-tela-in"><div class="aut-kicker">SUA AGENDA</div>'+
      '<h2>As três promessas</h2><p class="aut-sub">Assinadas na posse, cobradas pelo jornal, pelo povo e pela eleição.</p>'+
      '<div class="aut-inics">'+(linhas||'<p class="aut-nota">Sem agenda definida.</p>')+'</div></div>';
    document.body.appendChild(d);
  }
  function entraImersao(){
    if(!S||!S.tour||S.tour.imerso)return;
    var st=TOUR[S.tour.i];if(!st)return;
    if(st.abre==='fim'){A.aut_tour_next();return}
    guardaImersao();
    S.tour.imerso=true;
    limpaSpot();
    var d=document.getElementById('aut-tour');if(d)d.style.display='none';
    S.speed=0;S.userPause=true;
    try{
      if(st.abre==='globo'){S.mapZoom=-1;if(S.mesa)S.mesa.p=null;render()}
      else if(st.abre==='mapa'){S.mapZoom=0;if(S.mesa)S.mesa.p=null;render()}
      else if(st.abre==='cidade'){if(!S.uf)S.uf='SP';S.mapZoom=2;if(S.mesa)S.mesa.p=null;render()}
      else if(st.abre==='orcamento'){S.mesa=S.mesa||{};S.mesa.p='fis';render()}
      else if(st.abre==='congresso'){S.mesa=S.mesa||{};S.mesa.p='tab:cong';render()}
      else if(st.abre==='gabinete'){S.mesa=S.mesa||{};S.mesa.p='tab:orc';render()}
      else if(st.abre==='agenda'){folhaAgenda()}
      else if(st.abre==='iniciativa'){A.aut_iniciativa()}
      else if(st.abre==='decisoes'){S.mapZoom=0;if(S.mesa)S.mesa.p=null;render()}
      else if(st.abre==='jornal'){S.mesa=S.mesa||{};S.mesa.p='tab:povo';render()}
      else if(st.abre==='sala'){if(A.sala_entrar)A.sala_entrar()}
    }catch(e){}
    S.speed=0;S.userPause=true;
    bannerImersao(st);
  }
  function fechaImersao(){
    var b=document.getElementById('aut-imersao');if(b)b.remove();
    fechaOverlay('aut-imersao-agenda');
    fechaOverlay('aut-iniciativa');
    if(S&&S.sala&&A.sala_sair){try{A.sala_sair()}catch(e){}}
    if(S){if(S.mesa)S.mesa.p=null;S.speed=0;S.userPause=true;
      if(S.tour)S.tour.imerso=false}
    var d=document.getElementById('aut-tour');if(d)d.style.display='';
  }
  A.aut_imersao_continuar=function(){
    if(!S||!S.tour)return;
    fechaImersao();
    A.aut_tour_next();
  };
  function comecaMandato(){
    if(!S)return;
    var prev=S.tour&&S.tour.prev;
    fechaImersao();
    S.tour=null;fechaOverlay('aut-tour');limpaSpot();
    document.body.classList.remove('aut-tour-on');
    if(prev){S.mapZoom=prev.zoom;if(S.mesa)S.mesa.p=prev.p}
    S.userPause=false;S.speed=(S.modals&&S.modals.length)?0:1;S.lastSp=1;
    render();
  }
  function pintaTour(){
    if(!S||!S.tour){fechaOverlay('aut-tour');return}
    var i=S.tour.i,st=TOUR[i];if(!st){comecaMandato();return}
    S.speed=0;S.userPause=true;
    if(st.zoom!=null)S.mapZoom=st.zoom;
    var d=document.getElementById('aut-tour');
    if(!d){d=document.createElement('div');d.id='aut-tour';document.body.appendChild(d)}
    document.body.classList.add('aut-tour-on');
    var dots=TOUR.map(function(_,k){return '<i class="'+(k===i?'on':'')+'"></i>'}).join('');
    d.innerHTML=imgM('aut-tour-img')+
      '<div class="aut-tour-corpo"><div class="aut-kicker">SR. MISTER · '+(i+1)+' DE '+TOUR.length+'</div>'+
      '<b>'+esc(st.t)+'</b><p>'+esc(st.d.replace('{T}',trat()))+'</p>'+
      '<div class="aut-tour-toque">👆 Toque no que brilha para abrir e olhar</div>'+
      '<div class="aut-tour-dots">'+dots+'</div></div>'+
      '<div class="aut-tour-btns">'+
      '<button class="aut-btn aut-btn-ghost" data-act="aut_tour_pular">Pular tutorial</button>'+
      '<button class="aut-btn aut-btn-pri" data-act="aut_tour_next">'+(i===TOUR.length-1?'Começar o mandato ▶':'Entendi, próximo')+'</button></div>';
    d.onclick=function(ev){
      if(ev.target.closest&&ev.target.closest('[data-act="aut_tour_pular"],[data-act="aut_tour_next"]'))return;
      entraImersao();
    };
    document.querySelectorAll('.aut-hl').forEach(function(e){e.classList.remove('aut-hl')});
    if(st.hl){var el=document.querySelector(st.hl);if(el)el.classList.add('aut-hl')}
    if(!_spotResize){_spotResize=true;window.addEventListener('resize',posicionaSpot)}
    requestAnimationFrame(posicionaSpot);
    setTimeout(posicionaSpot,120);setTimeout(posicionaSpot,420);
  }
  A.aut_tour_next=function(){
    if(!S||!S.tour)return;
    if(S.tour.imerso)fechaImersao();
    S.tour.i++;
    if(S.tour.i>=TOUR.length){marcaTour();document.body.classList.remove('aut-tour-on');comecaMandato();return}
    render();pintaTour();
  };
  A.aut_tour_pular=function(){marcaTour();comecaMandato()};
  A.aut_tour_rever=function(){if(!S||S.over)return;
    S.tour={i:0,prev:{zoom:S.mapZoom||0,p:(S.mesa&&S.mesa.p)||null}};
    S.speed=0;S.userPause=true;
    fechaOverlay('aut-iniciativa');render();pintaTour()};

  /* ---------- barra da mesa: selos + capital + iniciativa ---------- */
  function barraHtml(){
    if(!S||S.over)return '';
    var selos='';
    if(S.agenda&&S.agenda.length){
      selos=S.agenda.map(function(pr){var p=promDe(pr),e=estadoProm(pr);
        return '<span class="aut-selo aut-'+e+'" title="'+esc(p.frase)+' — '+EST_TXT[e]+'">'+p.ic+' '+esc(p.curta)+'</span>';
      }).join('');
    }else if(S.agenda){
      selos='<button class="aut-selo aut-sem" data-act="aut_abrir_agenda">📜 Definir agenda</button>';
    }
    var dots='';for(var i=0;i<4;i++)dots+='<i class="'+(i<capital()?'on':'')+'"></i>';
    return '<div id="aut-barra" role="status">'+
      '<div class="aut-selos">'+selos+'</div>'+
      '<button id="aut-iniciativa-btn" data-act="aut_iniciativa">✦ Tomar iniciativa<span class="aut-cap" title="Capital político: '+capital()+' de 4">'+dots+'</span></button>'+
      '</div>';
  }
  A.aut_abrir_agenda=function(){if(S&&!S.over)mostraAgenda(true)};
  try{
    var _mhAut=mesaHtml;
    mesaHtml=function(){
      var h=_mhAut.apply(this,arguments);
      try{
        if(S&&S.agenda!=null&&h.indexOf('aut-barra')<0&&!(S.mesa&&S.mesa.p))
          h=h.replace('<div class="ms-bar">',barraHtml()+'<div class="ms-bar">');
      }catch(e){}
      return h;
    };
  }catch(e){}

  /* ---------- Tomar iniciativa ---------- */
  function agendaTravada(){return (S.agenda||[]).find(function(pr){return estadoProm(pr)==='travada'})}
  function agendaComObra(){return (S.agenda||[]).find(function(pr){var p=promDe(pr);return p.obra&&!pr.obra&&estadoProm(pr)!=='cumprida'})}
  function piorUF(){return (S.ufs||[]).slice().sort(function(a,b){return (a.hum||50)-(b.hum||50)})[0]}
  function piorMinistro(){return (S.mins||[]).filter(function(m){return m.k!=='faz'}).sort(function(a,b){return a.comp-b.comp})[0]}
  var INIC=[
   {k:'obra',ic:'🏗️',t:'Obra da agenda',custo:2,meio:'construtor',
    linha:function(){var pr=agendaComObra();return pr?('Levanta "'+promDe(pr).obraNome+' '+nomeCurto()+'" e empurra a promessa: '+promDe(pr).curta.toLowerCase()+'. Custa 25 bi de caixa.'):'Suas promessas não têm obra — ou já têm.'},
    pode:function(){return !!agendaComObra()&&S.treasury>=-20},
    faz:function(){
      var pr=agendaComObra(),p=promDe(pr);
      S.treasury-=25;pr.obra=p.obraNome+' '+(nomeCurto()||'do Presidente');
      var u=piorUF();if(u){u.hum=clamp((u.hum||50)+4,0,100);u.dev=clamp((u.dev||50)+1,0,100)}
      diario('Obra da agenda lançada: '+pr.obra+(u?' em '+u.nome:'')+' (-25 bi). A placa já tem o nome de '+trat()+'.');
      try{postNews('Começou a obra do '+pr.obra+'. Promessa de posse virando concreto — a gente acompanha.',1,'Obra')}catch(e){}
      agendaPend(90,'inaugura',{prom:pr.k});
      agendaPend(365,'manutencao',{prom:pr.k});
      return 'Obra lançada com seu nome na placa. Inauguração em uns 3 meses — se não atrasar.';
    }},
   {k:'governadores',ic:'🗺️',t:'Chamar os governadores',custo:1,meio:'negociador',
    linha:function(){return 'Alinha a federação no tema fiscal. Crise com estado fica mais barata por um ano — e governador cobra depois.'},
    pode:function(){return true},
    faz:function(){
      (S.ufs||[]).forEach(function(u){u.hum=clamp((u.hum||50)+2,0,100);if(u.gov)u.gov.rel=clamp((u.gov.rel||50)+6,0,100)});
      S.preparo=S.preparo||{};S.preparo.gov={ate:absD()+365,tema:'fiscal'};
      diario(trat()+' chamou os governadores e fechou pacto fiscal com a federação.');
      agendaPend(200,'cobra_gov',{});
      return 'Pacto fechado. Se o Congresso apertar no fiscal, os governadores seguram contigo — você pagou esse preço hoje.';
    }},
   {k:'coalizao',ic:'🤝',t:'Negociar com a coalizão',custo:1,meio:'negociador',
    linha:function(){return 'A base vota junta na próxima decisão pesada. O preço detalhado aparece depois: emenda, ministério, pauta.'},
    pode:function(){return true},
    faz:function(){
      (S.parties||[]).forEach(function(p){if(!p.player&&typeof inCoal==='function'&&inCoal(p))p.rel=clamp(p.rel+6,0,100)});
      S.preparo=S.preparo||{};S.preparo.coal={ate:absD()+365};
      diario(trat()+' negociou com a coalizão: base fechada por um ano.');
      agendaPend(160,'cobra_coal',{});
      return 'Base fechada. Na próxima crise no Congresso, aparece uma saída que só existe porque você preparou o terreno.';
    }},
   {k:'ministro',ic:'🔁',t:'Trocar ministro',custo:1,meio:'pulso',
    linha:function(){var m=piorMinistro();var PASTA={saude:'Saúde',educ:'Educação',assist:'Assistência Social',seg:'Segurança',infra:'Infraestrutura',ind:'Indústria',amb:'Meio Ambiente',def:'Defesa',maq:'Gestão',faz:'Fazenda'};return m?('Tira '+m.nome+' ('+(PASTA[m.k]||m.k)+'), o elo mais fraco do gabinete. A pasta muda de rumo; o partido dele sente.'):'Gabinete sem elo fraco.'},
    pode:function(){var m=piorMinistro();return !!m&&m.comp<82},
    faz:function(){
      var m=piorMinistro(),velho=m.nome,pasta=m.k;
      var partido=(S.parties||[]).filter(function(p){return !p.player&&typeof inCoal==='function'&&inCoal(p)})
        .sort(function(a,b){return b.rel-a.rel})[0];
      if(partido&&typeof swapMinister==='function')swapMinister(pasta,partido.id);
      if(S.idx[pasta]!=null)S.idx[pasta]=clamp(S.idx[pasta]+2,0,100);
      diario(trat()+' trocou o comando de '+pasta+': sai '+velho+'. O jornal leu o sinal.');
      try{postNews('Troca no gabinete: '+velho+' sai. Sinal de rumo novo ou de crise? O tempo diz.',0,'Gabinete')}catch(e){}
      agendaPend(120,'vaza_ministro',{nome:velho});
      return 'Troca feita. A pasta respira — e o ex-ministro sabe onde os corpos estão enterrados.';
    }},
   {k:'pronunciamento',ic:'🎙️',t:'Pronunciamento ao povo',custo:1,meio:'negociador',
    linha:function(){var pr=agendaTravada()||(S.agenda||[])[0];
      return pr?('Você escolhe o tema: "'+promDe(pr).frase+'". O termômetro reage agora; não entregar depois dobra a cobrança.'):'Fala à nação e segura a popularidade.'},
    pode:function(){return true},
    faz:function(){
      var pr=agendaTravada()||(S.agenda||[])[0];
      if(pr&&progresso(pr)>=0){S.pop=clamp(S.pop+2,0,100);
        diario(trat()+' fez pronunciamento sobre "'+promDe(pr).frase+'" e o povo comprou.');
        agendaPend(240,'cobra_fala',{prom:pr.k});
        return 'O povo ouviu e acreditou — por enquanto. A promessa foi repetida em rede nacional.';
      }
      S.pop=clamp(S.pop+0.8,0,100);
      diario(trat()+' fez pronunciamento à nação.');
      if(pr)agendaPend(240,'cobra_fala',{prom:pr.k});
      return 'Fala firme, efeito curto. Sem entrega, a próxima cobrança vem dobrada.';
    }},
   {k:'visitar',ic:'🚁',t:'Visitar uma região',custo:1,meio:'construtor',
    linha:function(){var u=piorUF();return u?('Desce em '+u.nome+', onde o humor está pior. O povo se sente visto — e o problema local aparece na sua frente.'):'Visita o país.'},
    pode:function(){return !!(S.ufs&&S.ufs.length)},
    faz:function(){
      var u=piorUF();u.hum=clamp((u.hum||50)+8,0,100);u.dev=clamp((u.dev||50)+1,0,100);
      if(u.gov)u.gov.rel=clamp((u.gov.rel||50)+8,0,100);
      S.pop=clamp(S.pop+0.8,0,100);
      diario(trat()+' visitou '+u.nome+' e ouviu o povo de perto.');
      try{postNews(trat()+' desceu em '+u.nome+'. Foto bonita. Queremos a obra depois da foto.',1,'Visita')}catch(e){}
      agendaPend(150,'cobra_visita',{sig:u.sig,nome:u.nome});
      return u.nome+' se sentiu vista. Agora espera a entrega — visita sem obra vira piada.';
    }},
   {k:'pais',ic:'🌍',t:'Negociar com um país',custo:2,meio:'visionario',
    linha:function(){return 'Acordo comercial com parceiro grande: exportação e prestígio sobem. Dependência e papo de soberania vêm junto.'},
    pode:function(){return true},
    faz:function(){
      S.exp=(S.exp||244)*1.04;S.cred=clamp(S.cred+2,0,100);S.elite=clamp(S.elite+2,0,100);
      diario(trat()+' fechou acordo comercial lá fora: exportações e prestígio em alta.');
      try{postNews('Acordo fechado lá fora. O Brasil de '+nomeCurto()+' vende mais — e deve favor a parceiro grande.',1,'Mundo')}catch(e){}
      agendaPend(300,'cobra_pais',{});
      return 'Acordo assinado. O mundo respeita — e parceiro grande sempre cobra depois.';
    }},
   {k:'pec',ic:'📜',t:'Mandar PEC da agenda',custo:2,meio:'visionario',
    linha:function(){var pr=(S.agenda||[])[0];
      return 'Põe o Congresso para votar a sua pauta'+(pr?' ("'+promDe(pr).frase+'")':'')+', não a da crise. Se perder, vira manchete de fraqueza.'},
    pode:function(){return true},
    faz:function(){
      var pr=(S.agenda||[])[0],base=(typeof coalSeats==='function')?coalSeats():50;
      var prep=S.preparo&&S.preparo.coal&&S.preparo.coal.ate>=absD();
      var chance=0.35+base/200+(prep?0.2:0);
      if(Math.random()<chance){
        if(pr){var p=promDe(pr);empurraIndicador(p,3)}
        S.cred=clamp(S.cred+3,0,100);S.pop=clamp(S.pop+1.5,0,100);
        diario('PEC da agenda aprovada'+(prep?' com a base que você preparou':'')+': o Congresso votou a pauta de '+trat()+'.');
        try{postNews('PEC de '+trat()+' aprovada. Hoje quem pautou o Congresso foi o Planalto.',1,'Congresso')}catch(e){}
        return 'Aprovada. O Congresso andou na sua pauta — isso é autonomia com consequência.';
      }
      S.pop=clamp(S.pop-2,0,100);S.elite=clamp(S.elite-2,0,100);
      diario('PEC da agenda derrubada no Congresso: capital queimado e manchete de fraqueza.');
      try{postNews('PEC de '+trat()+' caiu no Congresso. Força se mede também na derrota.',-1,'Congresso')}catch(e){}
      return 'Caiu. Capital queimado e o adversário ganhou a manchete. Preparar a coalizão antes muda essa conta.';
    }}
  ];
  function empurraIndicador(p,n){
    try{
      if(p.k==='hospital')S.idx.saude=clamp(S.idx.saude+n,0,100);
      else if(p.k==='comida')S.idx.assist=clamp(S.idx.assist+n,0,100);
      else if(p.k==='escola')S.idx.educ=clamp(S.idx.educ+n,0,100);
      else if(p.k==='casa'){S.idx.infra=clamp(S.idx.infra+n,0,100);if(S.grp)S.grp.vuln=clamp(S.grp.vuln+n,0,100)}
      else if(p.k==='emprego')S.unemp=Math.max(3,S.unemp-n*0.2);
      else if(p.k==='preco')S.infl=Math.max(2,S.infl-n*0.25);
      else if(p.k==='conta')S.cred=clamp(S.cred+n,0,100);
      else if(p.k==='limpo')S.scandal=Math.max(0,S.scandal-n*1.5);
      else if(p.k==='rua')S.idx.seg=clamp(S.idx.seg+n,0,100);
      else if(p.k==='mundo')S.exp=(S.exp||244)*(1+n*0.012);
    }catch(e){}
  }
  function agendaPend(dias,tipo,dados){
    S.autPend=S.autPend||[];
    S.autPend.push({quando:absD()+dias,tipo:tipo,dados:dados||{}});
  }
  A.aut_iniciativa=function(){
    if(!S||S.over)return;
    fechaOverlay('aut-iniciativa');
    document.body.classList.add('aut-overlay');
    var d=document.createElement('div');d.id='aut-iniciativa';d.className='aut-tela';
    d.setAttribute('role','dialog');d.setAttribute('aria-label','Tomar iniciativa');
    var dots='';for(var i=0;i<4;i++)dots+='<i class="'+(i<capital()?'on':'')+'"></i>';
    var chips=(S.agenda||[]).map(function(pr){var p=promDe(pr),e=estadoProm(pr);
      return '<span class="aut-selo aut-'+e+'">'+p.ic+' '+esc(p.curta)+' · '+EST_TXT[e]+'</span>'}).join('');
    var linhas=INIC.map(function(it){
      var pode=false;try{pode=it.pode()}catch(e){}
      var semCap=capital()<it.custo;
      var custoDots='';for(var i=0;i<it.custo;i++)custoDots+='<i class="on"></i>';
      return '<button class="aut-inic" data-act="aut_faz" data-arg="'+it.k+'" '+((!pode||semCap)?'disabled':'')+'>'+
        '<span class="aut-inic-ic">'+it.ic+'</span><span class="aut-inic-corpo"><b>'+esc(it.t)+'</b>'+
        '<span>'+esc(it.linha())+'</span></span>'+
        '<span class="aut-inic-custo"><span class="aut-cap">'+custoDots+'</span><small>'+(semCap?'sem capital':'capital')+(it.k==='obra'?' + caixa':'')+'</small></span></button>';
    }).join('');
    d.innerHTML='<div class="aut-tela-in">'+
      '<div class="aut-kicker">VOCÊ CHAMA O UNIVERSO</div><h2>Tomar iniciativa</h2>'+
      '<div class="aut-mister-linha">'+imgM('aut-mister-img')+
      '<div class="aut-balao"><b>Sr. Mister</b><p>"Você tem força para '+(capital()>=2?'um movimento grande':capital()===1?'um movimento':'nenhum movimento agora')+', '+esc(trat())+'. Usa onde?"</p>'+
      '<div class="aut-cap aut-cap-big">'+dots+'<small>capital político '+capital()+' de 4 · +1 por semestre</small></div></div></div>'+
      (chips?'<div class="aut-selos aut-selos-painel">'+chips+'</div>':'')+
      '<div class="aut-inics">'+linhas+'</div>'+
      '<p class="aut-nota">Iniciativa boa também cria problema novo. É o universo reagindo.</p>'+
      '<div class="aut-row"><button class="aut-btn" data-act="aut_fecha_iniciativa">Voltar ao mapa</button>'+
      '<button class="aut-btn aut-btn-ghost" data-act="aut_tour_rever">🎓 Rever tour do Sr. Mister</button></div>'+
      '</div>';
    document.body.appendChild(d);
  };
  A.aut_fecha_iniciativa=function(){fechaOverlay('aut-iniciativa');render()};
  A.aut_faz=function(k){
    var it=INIC.find(function(x){return x.k===k});if(!it||!S||S.over)return;
    if(capital()<it.custo){fala('Sem capital político para isso agora, '+trat()+'. Ele volta com o semestre — ou cumprindo promessa.');return}
    var pode=false;try{pode=it.pode()}catch(e){}
    if(!pode)return;
    S.capital-=it.custo;meio(it.meio,2);
    var msg=it.faz();
    fechaOverlay('aut-iniciativa');
    render();fala(msg);
    try{saveGame(true)}catch(e){}
  };

  /* ---------- efeitos atrasados: iniciativa boa cria problema novo ---------- */
  function processaPendentes(){
    if(!S||!S.autPend||!S.autPend.length)return;
    var agora=absD(),restam=[];
    S.autPend.forEach(function(p){
      if(p.quando>agora){restam.push(p);return}
      try{execPend(p)}catch(e){}
    });
    S.autPend=restam;
  }
  function execPend(p){
    var d=p.dados||{};
    if(p.tipo==='inaugura'){
      var pr=(S.agenda||[]).find(function(x){return x.k===d.prom});if(!pr)return;
      if(Math.random()<0.3&&!d.atrasou){
        S.treasury-=8;diario('Obra do '+pr.obra+' atrasou e custou +8 bi. A placa com o nome de '+trat()+' virou cobrança.');
        try{postNews('Obra do '+pr.obra+' atrasada. Promessa com nome na placa cobra em dobro.',-1,'Obra')}catch(e){}
        agendaPend(60,'inaugura',{prom:d.prom,atrasou:1});return;
      }
      empurraIndicador(promDe(pr),3);S.pop=clamp(S.pop+2,0,100);
      diario('Inaugurado o '+pr.obra+': fila menor, praça cheia e o nome de '+trat()+' na placa.');
      try{postNews('Inaugurou o '+pr.obra+'. Eu vi a fila andar. Promessa paga tem nome: '+nomeCurto()+'.',1,'Obra')}catch(e){}
      fala('Inaugurou o '+pr.obra+', '+trat()+'. Pegada visível é isso: o povo sabe quem fez.');
    }
    else if(p.tipo==='manutencao'){
      var pr2=(S.agenda||[]).find(function(x){return x.k===d.prom});if(!pr2||!pr2.obra)return;
      S.treasury-=3;diario('Manutenção anual do '+pr2.obra+': -3 bi. Obra entregue continua custando.');
      agendaPend(365,'manutencao',{prom:d.prom});
    }
    else if(p.tipo==='cobra_gov'){
      S.treasury-=6;diario('Governador aliado cobrou o pacto: emenda de 6 bi liberada. Apoio de federação tem preço.');
      fala('O governador cobrou o pacto, '+trat()+'. Seis bilhões em emenda. Federação é isso.');
    }
    else if(p.tipo==='cobra_coal'){
      S.treasury-=7;S.scandal=clamp(S.scandal+2,0,100);
      diario('A coalizão cobrou a negociação: emendas de 7 bi e uma pauta indesejada entrou na fila.');
      fala('A base cobrou, '+trat()+'. Emenda liberada. Quem prepara o terreno também paga o pedágio.');
    }
    else if(p.tipo==='vaza_ministro'){
      if(Math.random()<0.55){S.scandal=clamp(S.scandal+4,0,100);
        diario(d.nome+', ex-ministro, vazou conversa de gabinete. Escândalo +4.');
        try{postNews('Ex-ministro '+d.nome+' vazou conversa do gabinete. Troca de ministro tem eco.',-1,'Gabinete')}catch(e){}
      }else diario(d.nome+', ex-ministro, saiu em silêncio. Raro — e valioso.');
    }
    else if(p.tipo==='cobra_fala'){
      var pr3=(S.agenda||[]).find(function(x){return x.k===d.prom});if(!pr3)return;
      if(progresso(pr3)<0){S.pop=clamp(S.pop-1.5,0,100);
        diario('O pronunciamento sobre "'+promDe(pr3).frase+'" voltou como cobrança: prometeu em rede nacional e não entregou.');
        try{postNews('Ele prometeu "'+promDe(pr3).frase.toLowerCase()+'" na TV. Cadê? #Cobrança',-1,'Agenda')}catch(e){}
      }else{S.pop=clamp(S.pop+1,0,100);
        diario('O pronunciamento sobre "'+promDe(pr3).frase+'" se pagou: entrega acompanhou a fala.');}
    }
    else if(p.tipo==='cobra_visita'){
      var u=(S.ufs||[]).find(function(x){return x.sig===d.sig});
      if(u&&progresso((S.agenda||[])[0]||{k:'hospital',base:0,meta:1})<0){
        u.hum=clamp((u.hum||50)-4,0,100);
        diario(d.nome+' cobrou a visita de '+trat()+': foto houve, obra não.');
        try{postNews(trat()+' visitou '+d.nome+', tirou foto e sumiu. A gente lembra.',-1,'Visita')}catch(e){}
      }else if(u){u.hum=clamp((u.hum||50)+2,0,100);
        diario(d.nome+' virou reduto de '+trat()+' depois da visita e das entregas.');}
    }
    else if(p.tipo==='cobra_pais'){
      S.imp=(S.imp||228)*1.03;S.scandal=clamp(S.scandal+2,0,100);
      diario('O parceiro comercial cobrou o acordo: importações mais caras e oposição falando em soberania.');
      fala('Parceiro grande cobrou, '+trat()+'. Acordo bom também cria dependência.');
    }
  }

  /* ---------- cobrança: virada, jornal, povo, capital por semestre ---------- */
  function avaliaAgenda(anoNovo){
    if(!S||!S.agenda||!S.agenda.length)return null;
    var linhas=[];
    S.agenda.forEach(function(pr){
      var p=promDe(pr),e=estadoProm(pr),g=progresso(pr);
      if(e==='cumprida'&&pr.estado!=='cumprida'){
        pr.estado='cumprida';S.pop=clamp(S.pop+2.5,0,100);ganhaCapital(1,'promessa cumprida: '+p.curta);
        diario('PROMESSA CUMPRIDA: "'+p.frase+'" ('+p.fmt(p.valor())+'). '+trat()+' ganha capital político e o povo defende.');
        try{postNews('Prometeu "'+p.frase.toLowerCase()+'" e entregou. Raro. Anotado a favor de '+nomeCurto()+'.',1,'Agenda')}catch(_){}
      }else if(e==='travada'&&pr.estado!=='quebrada'){
        pr.estado='travada';
        if(anoNovo>=2030&&g<=-0.35){
          pr.estado='quebrada';S.pop=clamp(S.pop-2,0,100);ganhaCapital(-1,'promessa quebrada: '+p.curta);
          diario('PROMESSA QUEBRADA: "'+p.frase+'" ('+p.fmt(p.valor())+', meta '+p.fmt(pr.meta)+'). Confiança custa caro — mas não é o fim.');
          try{postNews('Prometeu "'+p.frase.toLowerCase()+'" na posse. Não entregou. A urna lembra.',-1,'Agenda')}catch(_){}
        }
      }else if(pr.estado!=='cumprida'&&pr.estado!=='quebrada')pr.estado=e;
      linhas.push({pr:pr,p:p,e:pr.estado,g:g});
    });
    return linhas;
  }
  function mancheteAgenda(linhas){
    if(!linhas||!linhas.length)return null;
    var boa=linhas.find(function(l){return l.e==='cumprida'});
    var ruim=linhas.find(function(l){return l.e==='quebrada'||l.e==='travada'});
    if(boa&&ruim)return 'A promessa de "'+boa.p.curta.toLowerCase()+'" saiu. A de "'+ruim.p.curta.toLowerCase()+'", não.';
    if(boa)return trat()+' paga promessa: "'+boa.p.frase+'" vira realidade.';
    if(ruim)return '"'+ruim.p.frase+'": a promessa de '+nomeCurto()+' segue no papel.';
    return 'Agenda de '+nomeCurto()+': três promessas, um país cobrando.';
  }
  try{
    var _cyAut=closeYear;
    closeYear=function(){
      var r=_cyAut.apply(this,arguments);
      try{
        if(S&&S.agenda&&S.agenda.length&&!S.over){
          var linhas=avaliaAgenda(S.year);
          /* jornal da virada cobra a agenda pelo nome */
          if(S._virada&&S._virada.jornal&&linhas){
            var j=S._virada.jornal,m=mancheteAgenda(linhas);
            if(m)j.h=m;
            j.sub='A agenda de '+trat()+' na balança: '+linhas.map(function(l){
              return l.p.curta+' — '+EST_TXT[l.e].toLowerCase()}).join(' · ')+'. '+(j.sub||'');
            j.agendaLinhas=linhas.map(function(l){
              return {frase:l.p.frase,estado:l.e,detalhe:l.p.fmt(l.p.valor())+' · meta '+l.p.fmt(l.pr.meta),obra:l.pr.obra}});
          }
          /* povo cita a promessa travada ou cumprida */
          var foco=linhas&&linhas.find(function(l){return l.e==='travada'||l.e==='quebrada'})||
                   linhas&&linhas.find(function(l){return l.e==='cumprida'});
          if(foco){
            var txt=foco.e==='cumprida'
              ? 'O que ele prometeu na posse, ele fez: "'+foco.p.frase.toLowerCase()+'". Eu vi.'
              : 'Prometeu "'+foco.p.frase.toLowerCase()+'" na posse. Cadê, '+nomeCurto()+'?';
            try{postNews(txt,foco.e==='cumprida'?1:-1,'Agenda')}catch(e){}
          }
          if(S.capital!=null)S._semestreAno=null;
        }
      }catch(e){}
      return r;
    };
  }catch(e){}
  try{
    var _dsAut=dayStep;
    dayStep=function(){
      var r=_dsAut.apply(this,arguments);
      try{
        if(S&&!S.over){
          processaPendentes();
          /* capital político: +1 por semestre, teto 4 */
          if(S.capital!=null&&S.day>=182&&S._semestreAno!==S.year){
            S._semestreAno=S.year;ganhaCapital(1,'novo semestre');
          }
          /* cobrança do povo no meio do ano, sem travar nada */
          if(S.agenda&&S.agenda.length&&S.day===210&&S._cobrancaAno!==S.year){
            S._cobrancaAno=S.year;
            var trav=agendaTravada();
            if(trav)try{postNews('Meio do ano e a promessa "'+promDe(trav).frase.toLowerCase()+'" travada. '+nomeCurto()+', o relógio corre.',-1,'Agenda')}catch(e){}
          }
        }
      }catch(e){}
      return r;
    };
  }catch(e){}

  /* ---------- problemas nascem das atitudes (ordem nao e fixa) ---------- */
  function temaDe(txt){
    var achou=null;
    PROM.forEach(function(p){if(!achou&&p.tema.test(txt))achou=p});
    if(!achou&&/congresso|senado|c[âa]mara|deputad|senador|centr[ãa]o|coaliz|base|emenda|voto/i.test(txt))
      achou={k:'congresso',frase:'Congresso'};
    return achou;
  }
  function descuido(p){
    /* quanto o jogador deixou esse tema apodrecer: 0..3 */
    try{
      if(p.k==='hospital')return Math.max(0,(58-S.idx.saude)/8);
      if(p.k==='escola')return Math.max(0,(58-S.idx.educ)/8);
      if(p.k==='rua')return Math.max(0,(58-S.idx.seg)/8);
      if(p.k==='comida')return Math.max(0,(58-S.idx.assist)/8);
      if(p.k==='casa')return Math.max(0,(42-((S.grp&&S.grp.vuln)||50))/8);
      if(p.k==='emprego')return Math.max(0,(S.unemp-10)/2);
      if(p.k==='preco')return Math.max(0,(S.infl-7)/2.5);
      if(p.k==='conta')return Math.max(0,(S.debt/S.pib-0.95)*4)+Math.max(0,(45-S.cred)/15)+(S.treasury<0?1:0);
      if(p.k==='limpo')return Math.max(0,(S.scandal-28)/14);
      if(p.k==='mundo')return Math.max(0,(S.imp-S.exp)/60);
      if(p.k==='congresso')return Math.max(0,(45-((typeof coalSeats==='function')?coalSeats():50))/12);
    }catch(e){}
    return 0;
  }
  function pesoCausal(ev){
    if(!ev||!S)return 1;
    var txt=(ev.t||'')+' '+(ev.txt||''),tema=temaDe(txt),w=1;
    if(tema){
      w+=descuido(tema)*1.0; /* descuido chama o problema mais cedo e mais pesado */
      var pr=(S.agenda||[]).find(function(x){return x.k===tema.k});
      if(pr){
        var g=progresso(pr);
        if(g<0)w+=1.2;                 /* promessa andando para tras cobra */
        else if(g>=1)w+=0.5;           /* promessa cumprida gera manutencao/cobranca nova */
        else w+=0.4;                   /* tema da agenda aparece na vida do jogador */
      }
      if(tema.k==='congresso'&&S.preparo&&S.preparo.coal&&S.preparo.coal.ate>=absD())w*=0.55;
      if(tema.k==='conta'&&S.preparo&&S.preparo.gov&&S.preparo.gov.ate>=absD())w*=0.7;
    }
    return Math.max(0.15,w);
  }
  function causaDe(ev){
    if(!ev||!S)return null;
    var tema=temaDe((ev.t||'')+' '+(ev.txt||''));if(!tema)return null;
    var pr=(S.agenda||[]).find(function(x){return x.k===tema.k});
    if(pr&&progresso(pr)<0)
      return 'Sr. Mister: "Isso nasceu da sua promessa, '+trat()+': \""'+promDe(pr).frase+'\" está andando para trás. O país percebeu."';
    if(pr&&progresso(pr)>=1)
      return 'Sr. Mister: "Promessa cumprida também cobra, '+trat()+': agora é manter \""'+promDe(pr).curta+'\" de pé."';
    if(descuido(tema)>=1)
      return 'Sr. Mister: "Sem rodeio, '+trat()+': esse problema cresceu no descuido. Agora ele bate na porta."';
    if(tema.k==='congresso'&&S.preparo&&S.preparo.coal&&S.preparo.coal.ate>=absD())
      return 'Sr. Mister: "A base está contigo dessa vez, '+trat()+' — você pagou esse preço quando negociou com a coalizão."';
    return null;
  }
  try{
    var _peAut=pickEvent;
    pickEvent=function(){
      /* sorteia candidatos e escolhe pesando pelo estado que o jogador criou */
      var cands=[],vistos={};
      for(var i=0;i<3;i++){
        var ev;try{ev=_peAut.apply(this,arguments)}catch(e){break}
        if(!ev)break;
        var id=ev.id||ev.t;
        if(!vistos[id]){vistos[id]=1;cands.push(ev)}
      }
      if(!cands.length)return _peAut.apply(this,arguments);
      var tot=0,pesos=cands.map(function(ev){var w=pesoCausal(ev);tot+=w;return w});
      var r=Math.random()*tot,esc2=cands[0];
      for(var j=0;j<cands.length;j++){r-=pesos[j];if(r<=0){esc2=cands[j];break}}
      var causa=causaDe(esc2);
      if(causa&&esc2.txt&&esc2.txt.indexOf('Sr. Mister:')!==0){
        var clone={};Object.keys(esc2).forEach(function(k){clone[k]=esc2[k]});
        clone.txt='<i>'+causa+'</i><br><br>'+esc2.txt;
        return clone;
      }
      return esc2;
    };
  }catch(e){}
  try{
    var _gpAut=genProblems;
    genProblems=function(){
      var lista=_gpAut.apply(this,arguments);
      /* ordem dos problemas do ano segue a gravidade criada pelo jogador */
      return lista.slice().sort(function(a,b){return pesoCausal(b)-pesoCausal(a)});
    };
  }catch(e){}

  /* ---------- preparar o terreno muda a decisao pesada futura ---------- */
  try{
    var _modalAut=modal;
    modal=function(m){
      try{
        if(S&&m&&m.kind==='evento'&&m.ev&&m.ev.op&&!m.ev._autPrep){
          var txt=(m.ev.t||'')+' '+(m.ev.txt||'');
          var prepCoal=S.preparo&&S.preparo.coal&&S.preparo.coal.ate>=absD();
          var prepGov=S.preparo&&S.preparo.gov&&S.preparo.gov.ate>=absD();
          var temaCong=/congresso|senado|c[âa]mara|centr[ãa]o|coaliz|base|arcabou|or[çc]amento|fiscal/i.test(txt);
          if(temaCong&&(prepCoal||prepGov)&&!/CL[ÍI]MAX|ATO \d|NOITE/i.test(m.ev.t||'')){
            m.ev._autPrep=1;
            var quem=prepCoal?'a base que você fechou negociando com a coalizão':'os governadores que você chamou para o pacto';
            m.ev.op.unshift({t:'Segurar com '+quem+' (preparo seu, custo menor)',
              f:function(){S.pop=clamp(S.pop+1,0,100);S.cred=clamp(S.cred+3,0,100);
                (S.parties||[]).forEach(function(p){if(!p.player&&typeof inCoal==='function'&&inCoal(p))p.rel=clamp(p.rel-3,0,100)});
                diario('O preparo pagou: '+trat()+' segurou a crise com '+quem+'. A base cobrou um pouco de relação — barato pelo tamanho do problema.')}});
            if(m.ev.txt.indexOf('preparou o terreno')<0)
              m.ev.txt='<i>Sr. Mister: "Você preparou o terreno, '+trat()+'. Essa saída só existe por causa disso."</i><br><br>'+m.ev.txt;
          }
          /* climax cobra caminho E agenda */
          if(m.ev.mrClimax&&S.agenda&&S.agenda.length&&m.ev.txt.indexOf('Sua agenda')<0){
            var linhas=avaliaAgenda(S.year);
            m.ev.txt+='<br><br><b>Sua agenda na balança:</b> '+linhas.map(function(l){
              return '"'+l.p.frase+'" — '+EST_TXT[l.e].toLowerCase()}).join('; ')+
              '.<br><i>Sr. Mister: "O país não cobra só o caminho, '+trat()+'. Cobra o que você prometeu na posse."</i>';
          }
        }
      }catch(e){}
      return _modalAut.apply(this,arguments);
    };
  }catch(e){}

  /* ---------- eleicao e final pesam a agenda ---------- */
  function pontosAgenda(){
    if(!S||!S.agenda||!S.agenda.length)return 0;
    var pts=0;
    S.agenda.forEach(function(pr){var e=estadoProm(pr),g=progresso(pr);
      if(e==='cumprida')pts+=2.2;else if(e==='quebrada')pts-=2.6;
      else if(e==='travada')pts-=1.2;else pts+=g*0.8});
    return pts;
  }
  try{
    if(typeof facPlayer==='function'){
      var _fpAut=facPlayer;
      facPlayer=function(canRun){
        var v=_fpAut.apply(this,arguments);
        try{return v*(1+pontosAgenda()/220)}catch(e){return v}
      };
    }
  }catch(e){}
  try{
    if(typeof govTermo==='function'){
      var _gtAut=govTermo;
      govTermo=function(){
        var v=_gtAut.apply(this,arguments);
        try{return Math.max(-45,Math.min(50,v+pontosAgenda()))}catch(e){return v}
      };
    }
  }catch(e){}
  try{
    var _vmAut=viewModal;
    viewModal=function(){
      var h=_vmAut.apply(this,arguments);
      try{
        var m=S&&S.modals&&S.modals[0];
        /* jornal da virada: lista da agenda */
        if(m&&m.kind==='jornal'&&m.agendaLinhas&&h.indexOf('aut-jornal-agenda')<0){
          var lista='<div class="aut-jornal-agenda"><b>A AGENDA DE '+esc(trat().toUpperCase())+'</b>'+
            m.agendaLinhas.map(function(l){
              return '<div class="aut-jornal-linha"><span>'+(l.obra?esc(l.obra)+' · ':'')+'"'+esc(l.frase)+'"</span>'+
                '<b class="aut-'+l.estado+'">'+EST_TXT[l.estado]+'</b><small>'+esc(l.detalhe)+'</small></div>';
            }).join('')+'</div>';
          if(h.indexOf('jornal-rodape')>=0)h=h.replace('<div class="jornal-rodape">',lista+'<div class="jornal-rodape">');
          else h=h.replace('</div><div style="margin-top:12px">',lista+'</div><div style="margin-top:12px">');
        }
        /* final: as tres promessas na balanca, antes do veredito */
        if(m&&m.mrFinal&&S.agenda&&S.agenda.length&&h.indexOf('aut-final-agenda')<0){
          var linhas=avaliaAgenda(S.year);
          var bloco='<div class="aut-final-agenda"><b>A balança das promessas de '+esc(trat())+'</b>'+
            linhas.map(function(l){
              return '<div class="aut-jornal-linha"><span>'+l.p.ic+' "'+esc(l.p.frase)+'"'+(l.pr.obra?' · '+esc(l.pr.obra):'')+'</span>'+
                '<b class="aut-'+l.e+'">'+EST_TXT[l.e]+'</b><small>'+esc(l.p.fmt(l.p.valor()))+' · meta '+esc(l.p.fmt(l.pr.meta))+'</small></div>';
            }).join('')+
            '<p class="small mute">Não há final certo. Há o que você prometeu, o que entregou e o que o país lembra.</p></div>';
          var idx=h.lastIndexOf('<button');
          if(idx>0)h=h.slice(0,idx)+bloco+h.slice(idx);else h+=bloco;
        }
      }catch(e){}
      return h;
    };
  }catch(e){}

  /* ---------- inicio da partida: posse -> agenda -> tour -> mandato ---------- */
  try{
    var _mrViceAut=A.mrVice;
    if(_mrViceAut)A.mrVice=function(chave){
      var r=_mrViceAut.apply(this,arguments);
      try{
        if(S&&hist()){
          /* sem pilha de telas: sai o cartao ATO 1; fica so a primeira decisao (Heitor) atras do tour */
          S.modals=S.modals.filter(function(m){return !(m.kind==='texto'&&/ATO 1/.test(m.titulo||''))});
          S.mapZoom=-1;S.mesaOpen=true;S.speed=0;S.userPause=true;
          if(S.agenda==null){render();mostraAgenda(false);return r}
        }
      }catch(e){}
      render();return r;
    };
  }catch(e){}
  try{
    var _startAut=A.start;
    A.start=function(){
      var r=_startAut.apply(this,arguments);
      try{
        if(S&&S.livre&&S.agenda==null){
          S.mapZoom=-1;S.mesaOpen=true;S.speed=0;S.userPause=true;
          render();mostraAgenda(true);return r;
        }
      }catch(e){}
      return r;
    };
  }catch(e){}
  /* tour/agenda sobrevivem a render e a recarregar o save */
  try{
    var _renderAut=render;
    render=function(){
      _renderAut.apply(this,arguments);
      try{
        if(S&&S.tour&&!S.over)pintaTour();
        else if(S&&hist()&&S.agenda==null&&S.year===2026&&!S.over&&!document.getElementById('aut-agenda')){
          S.speed=0;S.userPause=true;mostraAgenda(false);
        }
        if(!S||!S.tour)document.body.classList.remove('aut-tour-on');
      }catch(e){}
    };
  }catch(e){}
  render();
})();

/* ===== v21 respiro: minimo de 90s reais entre cenas de decisao =====
   Decisao do Fagner (29/12/2026): "Faz 90 segundos". Independente da
   velocidade do relogio. O tempo do jogo continua correndo (iniciativa,
   cidade, rede social, Sr. Mister): nao e espera congelada. Excecoes
   estruturais: eleicao/apuracao, final, golpe/colapso. */
(function(){
  function respiraMs(){
    try{var v=+localStorage.getItem('mandato_respira_ms');if(v>0)return v}catch(e){}
    return 90000;
  }
  var ultimaFecha=0,seguradas=[];
  var ESTRUTURAL=/golpe|colapso|impeachment|tomou o poder|apura[çc][ãa]o|elei[çc][ãa]o|NOITE DO PLANALTO/i;
  function ehDecisao(m){
    return !!(m&&m.kind==='evento'&&m.ev&&m.ev.op&&!m.mrFinal&&!ESTRUTURAL.test(m.ev.t||''));
  }
  try{
    var _modalResp=modal;
    modal=function(m){
      try{
        if(ehDecisao(m)&&ultimaFecha&&Date.now()-ultimaFecha<respiraMs()){
          seguradas.push(m); /* segurada sem empilhar na tela */
          return;
        }
      }catch(e){}
      return _modalResp.apply(this,arguments);
    };
    setInterval(function(){
      try{
        if(!S||S.over)return;
        /* guarda: cena que entrou direto na fila (climax, beats) tambem respira */
        if(ultimaFecha&&Date.now()-ultimaFecha<respiraMs()&&S.modals&&S.modals.length&&ehDecisao(S.modals[0])){
          seguradas.unshift(S.modals.shift());render();return;
        }
        if(!seguradas.length)return;
        if(S.modals&&S.modals.length)return;
        if(document.getElementById('aut-agenda')||document.getElementById('aut-iniciativa'))return;
        if(S.tour)return;
        if(Date.now()-ultimaFecha>=respiraMs()){
          var m=seguradas.shift();_modalResp.call(this,m);render();
        }
      }catch(e){}
    },500);
  }catch(e){}
  try{
    var _eventoResp=A.evento;
    A.evento=function(i){
      var r=_eventoResp.apply(this,arguments);
      ultimaFecha=Date.now(); /* respiro conta do fechamento da cena */
      return r;
    };
  }catch(e){}
  window.__respiro={ultima:function(){return ultimaFecha},segurada:function(){return seguradas.length>0},ms:respiraMs,desloca:function(ms){if(ultimaFecha)ultimaFecha+=ms}};
})();

/* ===== v22 Sala de Planejamento: pausa do jogador, sem custo =====
   Ideia do Fagner (29/12/2026): clicar em Planejamento, tempo pausado
   pelo tempo que quiser para arrumar a casa; sair pelo botao e o jogo
   segue com decisoes de 90 em 90 segundos. Tempo na sala nao conta
   como respiro nem dispara decisao na saida. */
(function(){
  function arte(k){try{return (window.ARTE&&ARTE[k])||''}catch(e){return ''}}
  function esc(s){return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
  var salaDesde=0;
  function naSala(){return !!(S&&S.sala)}
  function banner(){
    var b=document.getElementById('sala-banner');
    if(!naSala()||S.over){if(b)b.remove();document.body.classList.remove('na-sala');return}
    document.body.classList.add('na-sala');
    if(!b){b=document.createElement('div');b.id='sala-banner';document.body.appendChild(b)}
    var h='<span>🧭 <b>Sala de Planejamento</b> · tempo pausado</span>'+
      '<button data-act="sala_home">Ferramentas</button>'+
      '<button class="sala-sair" data-act="sala_sair">Sair da sala de planejamento ▶</button>';
    if(b._h!==h){b.innerHTML=h;b._h=h}
  }
  function home(){
    fechaHome();
    var d=document.createElement('div');d.id='sala-home';d.className='aut-tela';
    d.setAttribute('role','dialog');d.setAttribute('aria-label','Sala de Planejamento');
    var a=arte('mr_apresenta');
    var selos=(S.agenda||[]).map(function(pr){
      return '<span class="aut-selo">'+esc(pr.k)+'</span>'}).join('');
    d.innerHTML='<div class="aut-tela-in">'+
      '<div class="aut-kicker">TEMPO PAUSADO · SEM PRESSA</div>'+
      '<h2>Sala de Planejamento</h2>'+
      '<div class="aut-mister-linha">'+(a?'<img class="aut-mister-img" src="'+a+'" alt="Sr. Mister" onerror="this.remove()">':'')+
      '<div class="aut-balao"><b>Sr. Mister</b><p>"A casa é sua, Presidente. Arruma com calma — lá fora, o relógio espera. Nada salta enquanto você estiver aqui."</p></div></div>'+
      '<div class="sala-grid">'+
      '<button class="sala-ferr" data-act="sala_ferr" data-arg="iniciativa">✦<b>Tomar iniciativa</b><span>capital político: '+(S.capital!=null?S.capital:0)+' de 4</span></button>'+
      '<button class="sala-ferr" data-act="sala_ferr" data-arg="agenda">📜<b>Agenda e promessas</b><span>'+((S.agenda&&S.agenda.length)?S.agenda.length+' promessas na mesa':'definir as 3 promessas')+'</span></button>'+
      '<button class="sala-ferr" data-act="sala_ferr" data-arg="orc">🧾<b>Orçamento e caixa</b><span>onde o dinheiro vai</span></button>'+
      '<button class="sala-ferr" data-act="sala_ferr" data-arg="cong">🏛️<b>Congresso e coalizão</b><span>base, leis e PEC</span></button>'+
      '<button class="sala-ferr" data-act="sala_ferr" data-arg="pol">🤝<b>Política e gabinete</b><span>partidos e ministros</span></button>'+
      '<button class="sala-ferr" data-act="sala_ferr" data-arg="fis">📊<b>Fiscal e números</b><span>dívida, juros, arcabouço</span></button>'+
      '<button class="sala-ferr" data-act="sala_ferr" data-arg="cidade">🏙️<b>Cidade e mapa</b><span>obras onde o povo mora</span></button>'+
      '<button class="sala-ferr" data-act="sala_ferr" data-arg="globo">🌍<b>Globo e mundo</b><span>países e comércio</span></button>'+
      '</div>'+
      '<button class="aut-btn aut-btn-pri sala-sair-grande" data-act="sala_sair">Sair da sala de planejamento ▶</button>'+
      '<p class="aut-nota">Entrar e sair quantas vezes quiser. Sem custo, sem punição. Ao sair, o tempo retoma e as decisões seguem de 90 em 90 segundos.</p>'+
      '</div>';
    document.body.appendChild(d);
  }
  function fechaHome(){var d=document.getElementById('sala-home');if(d)d.remove()}
  A.sala_entrar=function(){
    if(!S||S.over||naSala())return;
    S.sala=true;salaDesde=Date.now();
    S.speed=0;S.userPause=true;
    render();banner();home();
  };
  A.sala_home=function(){if(naSala()){render();banner();home()}};
  A.sala_sair=function(){
    if(!S)return;
    /* tempo na sala nao conta como respiro */
    try{
      if(window.__respiro&&salaDesde){
        var ult=window.__respiro.ultima();
        if(ult)window.__respiro.desloca(Date.now()-salaDesde);
      }
    }catch(e){}
    S.sala=false;salaDesde=0;fechaHome();
    document.body.classList.remove('na-sala');
    var b=document.getElementById('sala-banner');if(b)b.remove();
    S.userPause=false;
    S.speed=(S.modals&&S.modals.length)?0:(S.lastSp||1);
    render();
  };
  A.sala_ferr=function(k){
    if(!naSala())return;
    fechaHome();S.speed=0;S.userPause=true;
    try{
      if(k==='iniciativa'){A.aut_iniciativa();banner();return}
      if(k==='agenda'){
        if(S.agenda&&S.agenda.length){A.aut_iniciativa()}
        else A.aut_abrir_agenda();
        banner();return;
      }
      if(k==='orc')A.mesa_go('orc');
      else if(k==='cong')A.mesa_go('cong');
      else if(k==='pol')A.mesa_p('pol');
      else if(k==='fis')A.mesa_p('fis');
      else if(k==='cidade'){S.mapZoom=2;if(S.mesa)S.mesa.p=null}
      else if(k==='globo'){S.mapZoom=-1;if(S.mesa)S.mesa.p=null}
    }catch(e){}
    S.speed=0;S.userPause=true;
    render();banner();
  };
  /* botao Planejamento na barra da mesa, sem poluir */
  try{
    var _mhSala=mesaHtml;
    mesaHtml=function(){
      var h=_mhSala.apply(this,arguments);
      try{
        if(S&&!S.over&&h.indexOf('aut-iniciativa-btn')>=0&&h.indexOf('sala-btn')<0)
          h=h.replace('<button id="aut-iniciativa-btn"',
            '<button id="sala-btn" data-act="sala_entrar" title="Pausar e arrumar a casa com calma">🧭 Planejamento</button><button id="aut-iniciativa-btn"');
      }catch(e){}
      return h;
    };
  }catch(e){}
  /* nada salta dentro da sala; o que vencer espera sem empilhar */
  try{
    var _modalSala=modal;
    modal=function(m){
      try{
        if(naSala()&&m&&m.kind==='evento'){
          S._salaSegura=S._salaSegura||[];
          if(S._salaSegura.indexOf(m)<0)S._salaSegura.push(m);
          return;
        }
      }catch(e){}
      return _modalSala.apply(this,arguments);
    };
    /* ao sair, devolve o que esperava (respiro de 90s segue valendo) */
    var _sair=A.sala_sair;
    A.sala_sair=function(){
      var esperando=(S&&S._salaSegura)||[];
      if(S)S._salaSegura=[];
      var r=_sair.apply(this,arguments);
      esperando.forEach(function(m){modal(m)});
      render();return r;
    };
  }catch(e){}
  /* tempo pausado de verdade enquanto estiver na sala */
  try{
    var _renderSala=render;
    render=function(){
      _renderSala.apply(this,arguments);
      try{
        if(naSala()){S.speed=0;S.userPause=true}
        banner();
      }catch(e){}
    };
  }catch(e){}
  render();
})();

/* ===== Analytics (GoatCounter) — contagem anonima de visitas e marcos =====
   Para ligar: criar conta gratuita em goatcounter.com, escolher o "site
   code" (subdominio) e colar entre as aspas abaixo. Vazio = desligado:
   nenhum script carrega, nenhum dado sai, jogo identico e offline.
   Nenhum dado pessoal, nenhum nome escolhido pelo jogador, sem cookies
   proprios. Eventos sao contados como paginas nomeadas no painel. */
(function(){
  var ANALYTICS_CODE = ''; /* <-- colar aqui o site code do GoatCounter */
  var fila=[],carregado=false,primeiraDecisao=false,modaisVistos=(typeof WeakSet!=='undefined')?new WeakSet():null;
  function ativo(){return /^[a-z0-9][a-z0-9-]*$/i.test(ANALYTICS_CODE)}
  function envia(nome){
    try{
      if(window.goatcounter&&window.goatcounter.count){
        window.goatcounter.count({path:nome,title:nome,event:true,no_session:true});
        return true;
      }
    }catch(e){}
    return false;
  }
  function track(nome){
    if(!ativo()||!nome)return;
    if(carregado&&envia(nome))return;
    fila.push(nome);
  }
  window.__mandatoAnalytics={track:track,enabled:ativo};
  if(!ativo())return;
  try{
    var s=document.createElement('script');
    s.async=true;
    s.src='https://gc.zgo.at/count.js';
    s.setAttribute('data-goatcounter','https://'+ANALYTICS_CODE+'.goatcounter.com/count');
    s.onerror=function(){fila=[]}; /* rede falhou: jogo segue sem analytics */
    document.head.appendChild(s);
    var tentativas=0;
    var t=setInterval(function(){
      tentativas++;
      if(window.goatcounter&&window.goatcounter.count){
        clearInterval(t);carregado=true;
        fila.splice(0).forEach(envia);
      }else if(tentativas>100){clearInterval(t);fila=[]}
    },100);
  }catch(e){return}
  /* marcos do funil: comecou, prometeu, decidiu, eleicao, final, sala */
  try{
    var _modoAn=A.modo;
    A.modo=function(k){
      var r=_modoAn.apply(this,arguments);
      if(k==='historia')track('inicio-historia');
      else if(k==='livre')track('inicio-livre');
      return r;
    };
  }catch(e){}
  try{
    var _assinaAn=A.aut_assina;
    if(_assinaAn)A.aut_assina=function(){
      var r=_assinaAn.apply(this,arguments);
      try{if(S&&S.agenda&&S.agenda.length===3)track('promessas-escolhidas')}catch(e){}
      return r;
    };
  }catch(e){}
  try{
    var _eventoAn=A.evento;
    A.evento=function(i){
      var r=_eventoAn.apply(this,arguments);
      if(!primeiraDecisao){primeiraDecisao=true;track('primeira-decisao')}
      return r;
    };
  }catch(e){}
  try{
    var _salaAn=A.sala_entrar;
    if(_salaAn)A.sala_entrar=function(){
      var antes=!!(S&&S.sala);
      var r=_salaAn.apply(this,arguments);
      if(!antes&&S&&S.sala)track('sala-planejamento');
      return r;
    };
  }catch(e){}
  try{
    var _modalAn=modal;
    modal=function(m){
      try{
        if(m&&!(modaisVistos&&modaisVistos.has(m))){
          if(modaisVistos)modaisVistos.add(m);
          if(m.kind==='apuracao'||m.kind==='eleicao')track('eleicao');
          if(m.mrFinal){
            var tit=String(m.titulo||'');
            if(/LEGADO/.test(tit))track('final-legado');
            else if(/VIT[ÓO]RIA AMARGA/.test(tit))track('final-vitoria-amarga');
            else if(/QUEDA HONROSA/.test(tit))track('final-queda-honrosa');
            else if(/COLAPSO/.test(tit))track('final-colapso');
          }
        }
      }catch(e){}
      return _modalAn.apply(this,arguments);
    };
  }catch(e){}
})();

/* ===== Controles deslizantes de precisão (29/12/2026) =====
   Pedido do Fagner com print da Política Fiscal: rolar o painel com o dedo
   não pode mudar valor sem querer. Regras para TODOS os sliders do jogo:
   - gesto vertical rola a tela (touch-action:pan-y no CSS);
   - tocar na trilha longe do polegar não salta o valor: só arrastar o
     polegar (área de toque generosa) ou usar os botões − / +;
   - botões de passo nas pontas para ajuste fino sem arrastar. */
(function(){
  var THUMB=26, GRAB=30; /* polegar visual / raio de pegada em px */
  function fill(el){
    var mn=+el.min||0, mx=+el.max||100, v=+el.value;
    var p=mx>mn?((v-mn)/(mx-mn)*100):0;
    el.style.setProperty('--fill',Math.max(0,Math.min(100,p))+'%');
  }
  function thumbX(el){
    var r=el.getBoundingClientRect(), mn=+el.min||0, mx=+el.max||100;
    var ratio=mx>mn?((+el.value-mn)/(mx-mn)):0;
    return r.left+THUMB/2+ratio*Math.max(0,r.width-THUMB);
  }
  function passo(el,dir){
    var st=parseFloat(el.step);
    if(!isFinite(st)||st<=0)st=1;
    var mn=+el.min||0, mx=+el.max||100;
    var v=Math.round(((+el.value)+dir*st)/st)*st;
    v=Math.max(mn,Math.min(mx,+v.toFixed(6)));
    if(v===+el.value)return;
    el.value=v; fill(el);
    el.dispatchEvent(new Event('input',{bubbles:true}));
    el.dispatchEvent(new Event('change',{bubbles:true}));
  }
  /* Ajuste no lugar (29/12/2026): Fagner relatou que tocar em +/−
     apagava a tela e mudava — o change chamava render() e o painel
     inteiro era reconstruído (com a animação de abertura de novo).
     Agora o render desse ajuste é suprimido (ver camada de desempenho
     no fim do arquivo) e só mostrador, trilha e totais mudam aqui. */
  function atualizaFis(el){
    var panel=el.closest&&el.closest('.ms-panel.fis');
    if(!panel||typeof project!=='function'||!window.S&&typeof S==='undefined')return;
    try{
      /* valores pendentes dos sliders entram numa projeção temporária,
         para os totais acompanharem também durante o arrasto */
      var budBak=Object.assign({},S.budget), txBak=Object.assign({},S.tx);
      var sliders=panel.querySelectorAll('input[data-range]');
      for(var i=0;i<sliders.length;i++){
        var rg=sliders[i].dataset.range||'';
        if(rg.indexOf('bud:')===0)S.budget[rg.slice(4)]=+sliders[i].value;
        else if(rg.indexOf('tx:')===0)S.tx[rg.slice(3)]=+sliders[i].value;
      }
      var p=project(), prim=primaryPct(), rec=p.rev/S.pib*100;
      var prima=(p.rev-primBi())/S.pib*100, res=(p.rev-p.spend)/S.pib*100;
      var donut=panel.querySelector('.fis-donut');
      if(donut&&typeof fisDonut==='function')donut.innerHTML=fisDonut();
      S.budget=budBak; S.tx=txBak;
      var vals={'Receita':[f1(rec)+'%',''],
        'Despesa primária':[f1(prim)+'%',''],
        'Resultado primário':[(prima>=0?'+':'')+f2(prima)+'%',prima>=-.5?'up':'dn'],
        'Resultado nominal':[(res>=0?'+':'')+f2(res)+'%',res>=-3?'up':'dn']};
      var kps=panel.querySelectorAll('.ms-kp');
      for(var j=0;j<kps.length;j++){
        var rot=kps[j].querySelector('span'), val=kps[j].querySelector('b');
        if(rot&&val&&vals[rot.textContent]){
          val.textContent=vals[rot.textContent][0];
          val.className=vals[rot.textContent][1];
        }
      }
    }catch(e){try{S.budget=budBak;S.tx=txBak}catch(_){}}
  }
  function enhance(el){
    if(el.dataset.ctl)return;
    el.dataset.ctl='1';
    var grabbed=false, blockedUntil=0, valorAntes=null;
    var wrap=document.createElement('div');
    wrap.className='ctl-slider';
    el.parentNode.insertBefore(wrap,el);
    var menos=document.createElement('button');
    menos.type='button'; menos.className='ctl-step'; menos.textContent='−';
    menos.setAttribute('aria-label','Diminuir '+(el.getAttribute('aria-label')||'valor'));
    var mais=document.createElement('button');
    mais.type='button'; mais.className='ctl-step'; mais.textContent='+';
    mais.setAttribute('aria-label','Aumentar '+(el.getAttribute('aria-label')||'valor'));
    wrap.appendChild(menos); wrap.appendChild(el); wrap.appendChild(mais);
    menos.addEventListener('click',function(){grabbed=true;blockedUntil=0;passo(el,-1)});
    mais.addEventListener('click',function(){grabbed=true;blockedUntil=0;passo(el,1)});
    /* só o polegar arrasta: toque na trilha não muda nada (e o gesto
       vertical segue rolando o painel graças ao touch-action:pan-y) */
    el.addEventListener('pointerdown',function(ev){
      grabbed=Math.abs(ev.clientX-thumbX(el))<=GRAB;
      if(!grabbed){valorAntes=el.value;blockedUntil=Date.now()+1200;ev.preventDefault();ev.stopPropagation()}
    },true);
    /* no toque, o navegador pode mudar o valor já no touchstart, antes de
       reconhecer a rolagem: se não pegou o polegar, restaura e engole o
       input/change — rolar continua rolando, valor não muda */
    el.addEventListener('touchstart',function(ev){
      var t=ev.touches&&ev.touches[0];
      if(t&&Math.abs(t.clientX-thumbX(el))>GRAB){grabbed=false;valorAntes=el.value;blockedUntil=Date.now()+1200}
      else grabbed=true;
    },{passive:true,capture:true});
    function engole(ev){
      if(!grabbed&&Date.now()<blockedUntil){
        if(valorAntes!==null)el.value=valorAntes;
        fill(el);ev.stopImmediatePropagation();ev.preventDefault();
      }
    }
    el.addEventListener('input',engole,true);
    el.addEventListener('change',engole,true);
    el.addEventListener('pointerup',function(){setTimeout(function(){grabbed=false},50)},true);
    el.addEventListener('touchend',function(){setTimeout(function(){grabbed=false},50)},{passive:true,capture:true});
    el.addEventListener('input',function(){
      fill(el);
      /* o mostrador ao lado acompanha na hora (o handler antigo procurava
         no pai direto, que agora é o invólucro do controle) */
      var box=wrap.parentElement, out=box?box.querySelector('[data-out]'):null;
      var rg=el.dataset.range||'';
      if(out){
        if(rg.indexOf('bud:')===0)out.textContent=(+el.value).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2})+'% do PIB';
        else if(/^(tx|tc|tp|cap|tgt):/.test(rg))out.textContent=(el.dataset.pre||'')+(+el.value).toLocaleString('pt-BR',{maximumFractionDigits:2})+(el.dataset.suf||'');
        else out.textContent=el.value+(rg==='setupIdeo'?'':'%');
      }
      /* totais da tela fiscal reagem no lugar, sem reconstruir o painel */
      atualizaFis(el);
    });
    /* depois que o handler do jogo grava o valor: se o teto de gastos
       barrou, o controle volta ao valor real; totais conferem no lugar.
       Nenhum render aqui — o painel, a rolagem e o dedo ficam onde estão. */
    el.addEventListener('change',function(){
      /* espera o handler do jogo (no document) gravar o valor primeiro */
      setTimeout(function(){confereAjuste(el,wrap)},0);
    });
    function confereAjuste(el,wrap){
      var rg=el.dataset.range||'';
      try{
        if(rg.indexOf('bud:')===0&&typeof S!=='undefined'&&S&&S.budget){
          var real=S.budget[rg.slice(4)];
          if(Math.abs(real-(+el.value))>.001){
            el.value=real; fill(el);
            var box=wrap.parentElement, out=box?box.querySelector('[data-out]'):null;
            if(out)out.textContent=(+real).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2})+'% do PIB';
          }
          /* barra de composição do orçamento acompanha sem reconstruir */
          var seats=document.querySelectorAll('.seats>div[title]');
          for(var i=0;i<seats.length;i++){
            var m=/^(.*): ([\d.,]+)%$/.exec(seats[i].title);
            if(m&&typeof CATS!=='undefined'){
              var c=CATS.filter(function(x){return x.nome===m[1]})[0];
              if(c){seats[i].style.width=S.budget[c.k]+'%';
                seats[i].title=c.nome+': '+f2(S.budget[c.k])+'%';}
            }
          }
        }
      }catch(e){}
      atualizaFis(el);
    }
    fill(el);
  }
  function scan(root){
    var list=(root||document).querySelectorAll('input[type=range]');
    for(var i=0;i<list.length;i++)enhance(list[i]);
  }
  scan(document);
  var obs=new MutationObserver(function(muts){
    for(var i=0;i<muts.length;i++){
      var added=muts[i].addedNodes;
      for(var j=0;j<added.length;j++){
        var n=added[j];
        if(n.nodeType!==1)continue;
        if(n.matches&&n.matches('input[type=range]'))enhance(n);
        else if(n.querySelectorAll)scan(n);
      }
    }
  });
  obs.observe(document.body,{childList:true,subtree:true});
})();

/* ===== Desempenho: seleção sem reconstruir tudo (29/12/2026) =====
   Auditoria com CPU a 1/4: vice ~1,0-1,2s, promessas 70-150ms e
   decisão ~170ms por toque, porque cada seleção chamava render()
   várias vezes e cada render reconstrói a tela inteira. Correções:
   - renders pedidos no mesmo instante são agrupados num só, executado
     logo em seguida (microtask): o estado final é o mesmo, sem pagar
     3-5 reconstruções por toque;
   - com a tela de promessas aberta, a mesa atrás dela não é
     reconstruída (nada mudou lá);
   - globo/mapa/cidade animados pausam enquanto painel ou decisão
     está aberto (classe no body) e retomam ao fechar.
   As artes embutidas ficam intactas, por decisão do Fagner. */
(function(){
  var renderOrig=render, agendado=false, ajusteSlider=false;
  /* ajustar slider (+/− ou arrasto) não reconstrói a tela: o handler do
     jogo chama render() no fim do change e o painel piscava/apagava a
     cada toque (relato do Fagner). Mostrador e totais já mudam no lugar
     na camada dos controles; aqui só o render desse ajuste é segurado.
     Qualquer outro render (fechar, desfazer, decisão, virada) segue normal. */
  document.addEventListener('change',function(ev){
    var t=ev.target;
    if(t&&t.matches&&t.matches('input[type=range][data-range]')){
      ajusteSlider=true;
      setTimeout(function(){ajusteSlider=false},0);
    }
  },true);
  render=function(){
    if(ajusteSlider)return;
    if(agendado)return;
    agendado=true;
    /* v30: microtask em vez de rAF — o toque nao espera um frame inteiro
       (em celular fraco o frame passa de 250ms e o painel parecia travado);
       renders do mesmo instante continuam agrupados num so */
    (window.queueMicrotask||function(f){setTimeout(f,0)})(function(){
      agendado=false;
      if(document.getElementById('aut-agenda')){
        /* mesa atrás das promessas renderiza no tempo ocioso, para a
           assinatura não herdar o custo da primeira reconstrução */
        if(!render._ocioso){render._ocioso=true;
          setTimeout(function(){render._ocioso=false;
            if(document.getElementById('aut-agenda'))renderOrig()},1200);}
        return;
      }
      renderOrig();
    });
  };
  function marcaPainel(){
    var aberto=!!document.querySelector('.ms-panel,.modal,#aut-agenda,#aut-tour');
    document.body.classList.toggle('painel-aberto',aberto);
  }
  marcaPainel();
  var _mpAgendado=false;
  new MutationObserver(function(){
    if(_mpAgendado)return;_mpAgendado=true;
    (window.queueMicrotask||function(f){setTimeout(f,0)})(function(){_mpAgendado=false;marcaPainel()});
  }).observe(document.body,{childList:true,subtree:true});
  /* toque repetido no mesmo botão antes da próxima pintura não dispara
     a ação duas vezes (a tela nova chega no frame seguinte) */
  document.addEventListener('click',function(ev){
    var b=ev.target.closest&&ev.target.closest('[data-act]');
    if(!b)return;
    if(b.dataset.tocado){ev.stopPropagation();ev.preventDefault();return}
    if(!/^(evento|mrVice|modo|aut_assina|close|end)$/.test(b.dataset.act))return;
    b.dataset.tocado='1';
    setTimeout(function(){delete b.dataset.tocado},400);
  },true);
})();

/* ===== Seleção sem piscar em TODAS as telas (29/12/2026) =====
   Relato do Fagner depois da v28 (sliders fiscais corrigidos):
   "Solucione isso em todos as telas de seleção que apresentou o mesmo
   defeito de escolher e ela piscar".
   Causa raiz: render() fazia $app.innerHTML = tela inteira a cada
   escolha — presidente, vice, decisão, abas, painéis, velocidade,
   listas. Recriar tudo reinicia animação de abertura, zera rolagem,
   perde foco e apaga a tela por um instante: o piscar.
   Correção: o HTML novo é fundido (morph) na árvore existente.
   Nó que continua na tela é o MESMO elemento: só mudam classe,
   atributos e texto do que mudou. Cartão tocado acende no lugar,
   painel não reabre, rolagem e foco ficam onde estão, canvas do
   globo/mapa e controles deslizantes montados sobrevivem.
   Troca legítima de etapa continua trocando de tela — sem apagar
   no meio, porque a fusão é síncrona, antes da pintura. */
(function(){
  var desc=Object.getOwnPropertyDescriptor(Element.prototype,'innerHTML');
  if(!desc||!desc.set)return;

  function chave(el){
    if(el.id)return 'id:'+el.id;
    var a=el.getAttribute&&el.getAttribute('data-act');
    if(a)return 'act:'+a+'|'+(el.getAttribute('data-arg')||'')+'|'+(el.getAttribute('data-arg2')||'');
    var r=el.getAttribute&&el.getAttribute('data-range');
    if(r)return 'range:'+r;
    var n=el.getAttribute&&el.getAttribute('name');
    if(n&&(el.tagName==='INPUT'||el.tagName==='TEXTAREA'||el.tagName==='SELECT'))return 'name:'+n;
    if(el.tagName==='CANVAS')return 'canvas:'+(el.className||'');
    /* contêiner estrutural (barra, painel, palco, cartão): a primeira
       classe é a identidade dele entre renders — sem isso, mudar de
       camada/painel embaralhava o casamento por ordem e a barra era
       recriada (piscava) mesmo sem ter mudado */
    var cls=(el.getAttribute&&el.getAttribute('class')||'').trim().split(/\s+/)[0];
    if(cls)return 'cls:'+el.tagName+':'+cls;
    return null;
  }
  function compativel(velho,novo){
    if(velho.nodeType!==novo.nodeType)return false;
    if(velho.nodeType!==1)return true;
    /* controle deslizante montado (invólucro com −/+) casa com o
       input pelado que o HTML novo traz */
    if(velho.classList&&velho.classList.contains('ctl-slider')&&novo.tagName==='INPUT')return true;
    return velho.tagName===novo.tagName;
  }
  function sincronizaAttrs(velho,novo){
    var i,nome;
    for(i=velho.attributes.length-1;i>=0;i--){
      nome=velho.attributes[i].name;
      if(nome==='data-ctl')continue; /* marca do controle montado */
      if(velho.tagName==='CANVAS'&&(nome==='width'||nome==='height'))continue;
      if(!novo.hasAttribute(nome))velho.removeAttribute(nome);
    }
    for(i=0;i<novo.attributes.length;i++){
      nome=novo.attributes[i].name;
      if(velho.tagName==='CANVAS'&&(nome==='width'||nome==='height'))continue;
      if(velho.getAttribute(nome)!==novo.attributes[i].value)
        velho.setAttribute(nome,novo.attributes[i].value);
    }
    /* estado vivo dos campos: quem está digitando/arrastando não é
       atropelado; os demais acompanham o HTML novo */
    var focado=document.activeElement===velho;
    if(velho.tagName==='INPUT'){
      var tipo=(velho.getAttribute('type')||'text').toLowerCase();
      if(tipo==='checkbox'||tipo==='radio'){if(!focado)velho.checked=novo.checked}
      else if(!focado&&velho.value!==novo.value)velho.value=novo.value;
    }else if((velho.tagName==='TEXTAREA'||velho.tagName==='SELECT')&&!focado){
      if(velho.value!==novo.value)velho.value=novo.value;
    }
  }
  function funde(velho,novo){
    if(velho.nodeType===3||velho.nodeType===8){
      if(velho.nodeValue!==novo.nodeValue)velho.nodeValue=novo.nodeValue;
      return velho;
    }
    if(velho.classList&&velho.classList.contains('ctl-slider')&&novo.tagName==='INPUT'){
      var inp=velho.querySelector('input[type=range]');
      if(inp){sincronizaAttrs(inp,novo);pintaTrilha(inp)}
      return velho;
    }
    sincronizaAttrs(velho,novo);
    /* campo de texto focado: não mexe nos filhos (cursor/seleção) */
    if((velho.tagName==='TEXTAREA')&&document.activeElement===velho)return velho;
    fundeFilhos(velho,novo);
    return velho;
  }
  function pintaTrilha(el){
    var mn=+el.min||0,mx=+el.max||100,v=+el.value;
    var p=mx>mn?((v-mn)/(mx-mn)*100):0;
    el.style.setProperty('--fill',Math.max(0,Math.min(100,p))+'%');
  }
  function fundeFilhos(paiVelho,paiNovo){
    var velhos=Array.prototype.slice.call(paiVelho.childNodes);
    var novos=Array.prototype.slice.call(paiNovo.childNodes);
    var usados=new Set(),porChave={};
    velhos.forEach(function(v){
      if(v.nodeType!==1)return;
      var k=chave(v);if(!k)return;
      (porChave[k]=porChave[k]||[]).push(v);
    });
    var cursor=paiVelho.firstChild;
    novos.forEach(function(novo){
      var achado=null;
      if(novo.nodeType===1){
        var k=chave(novo),fila=k&&porChave[k];
        if(fila)for(var i=0;i<fila.length;i++)
          if(!usados.has(fila[i])&&compativel(fila[i],novo)){achado=fila[i];break}
      }
      if(!achado){
        /* sem chave: casa por ordem com o próximo compatível ainda
           livre, sem atravessar um irmão com chave (evita embaralhar
           listas que mudaram de ordem) */
        var v=cursor;
        while(v){
          if(!usados.has(v)&&compativel(v,novo)&&!(v.nodeType===1&&chave(v))){achado=v;break}
          v=v.nextSibling;
        }
      }
      var no;
      if(achado){usados.add(achado);no=funde(achado,novo)}
      else no=document.importNode(novo,true);
      if(no===cursor)cursor=cursor.nextSibling;
      else paiVelho.insertBefore(no,cursor);
    });
    /* o que sobrou sai — menos canvas vivo injetado (globo/mapa/lupa),
       que a camada dona recoloca no mesmo lugar de qualquer forma */
    velhos.forEach(function(v){
      if(usados.has(v)||v.parentNode!==paiVelho)return;
      if(v.nodeType===1&&v.tagName==='CANVAS'&&(v.classList.contains('m3cv')||v.classList.contains('lpcv')))return;
      paiVelho.removeChild(v);
    });
  }
  function instala(alvo){
    if(!alvo||alvo.__morph)return;
    alvo.__morph=true;
    var ultimo=null;
    Object.defineProperty(alvo,'innerHTML',{
      configurable:true,enumerable:true,
      get:function(){return desc.get.call(alvo)},
      set:function(html){
        html=String(html==null?'':html);
        if(html===ultimo)return;
        ultimo=html;
        if(!alvo.firstChild){desc.set.call(alvo,html);return}
        var foco=document.activeElement,selIni=null,selFim=null;
        if(foco&&alvo.contains(foco)&&('selectionStart' in foco)){
          try{selIni=foco.selectionStart;selFim=foco.selectionEnd}catch(e){}
        }
        var tpl=document.createElement('template');
        tpl.innerHTML=html;
        fundeFilhos(alvo,tpl.content);
        /* se o foco caiu numa movimentação, devolve para o mesmo campo */
        if(foco&&foco.isConnected&&document.activeElement!==foco){
          try{foco.focus({preventScroll:true});
            if(selIni!=null&&foco.setSelectionRange)foco.setSelectionRange(selIni,selFim);
          }catch(e){}
        }
      }
    });
  }
  instala(document.getElementById('app'));
  /* overlays de seleção fora do #app (promessas, iniciativa, tour,
     sala): quando nascem, ganham a mesma fusão — repintar o passo
     do tour ou a agenda não apaga a tela */
  var OVERLAYS={ 'aut-agenda':1,'aut-iniciativa':1,'aut-tour':1,'sala-home':1,'aut-imersao-agenda':1 };
  function varre(no){
    if(no.nodeType!==1)return;
    if(OVERLAYS[no.id])instala(no);
    if(no.querySelectorAll)no.querySelectorAll('#aut-agenda,#aut-iniciativa,#aut-tour,#sala-home,#aut-imersao-agenda')
      .forEach(instala);
  }
  new MutationObserver(function(muts){
    muts.forEach(function(m){m.addedNodes.forEach(varre)});
  }).observe(document.body,{childList:true,subtree:false});
  /* Sala de Planejamento: pedir as ferramentas já estando nelas não
     recria a sala (era apagar e remontar a mesma tela) */
  try{
    var _salaHome=A.sala_home;
    if(_salaHome)A.sala_home=function(){
      if(document.getElementById('sala-home'))return;
      return _salaHome.apply(this,arguments);
    };
  }catch(e){}
})();

/* ===== v30: fluidez, crises causais, preco fiscal, um card por vez =====
   Plano aprovado pelo Nort em 30/12/2026 ("Aplica o plano inteiro (v30)"),
   depois do teste da v29 (4,8/5 nicho): o respiro de 90s reais entre
   decisoes continua, mas o relogio nao atropela o jogador enquanto a
   decisao espera; mesma crise no maximo 2x por mandato e problema novo
   nasce da atitude anterior; caixa negativo cobra preco escalando em
   qualquer vertente, sem punicao por ideologia; Sr. Mister avisa em
   fala curta quando a conta nao fecha; um card por vez na mesa e falas
   sem truncar. Artes intactas, analytics desligado. */
(function(){
  function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
  function trat(){try{
    var gen=(S&&S.prof&&S.prof.gen)||'o';
    var n=String((S&&S.prof&&S.prof.nome)||'').trim().split(/\s+/)[0]||'';
    return (gen==='a'?'Presidenta':'Presidente')+(n?' '+n:'');
  }catch(e){return 'Presidente'}}
  var ESTRUTURAL=/golpe|colapso|impeachment|tomou o poder|apura[çc][ãa]o|elei[çc][ãa]o|NOITE DO PLANALTO|CL[ÍI]MAX|ATO \d|ren[úu]ncia|calote/i;

  /* ---------- 1) respiro x velocidade: o relogio espera a decisao ----------
     Decisao segurada pelo respiro nao entra em S.modals, entao o relogio
     corria a toda velocidade por ate 90s (no 30x, eleicao tendo decidido
     uma vez). Agora, com decisao esperando, o tempo DESACELERA para
     1 dia de jogo a cada 1,5s reais: a cidade e a rede social respiram,
     mas o mandato nao voa sem o jogador. Sem decisao esperando, a
     velocidade escolhida vale inteira. Pular o ano tambem nao fura. */
  function segurada(){try{return !!(window.__respiro&&__respiro.segurada())}catch(e){return false}}
  var ultimoDiaSegurado=0;
  try{
    var _adv30=advance;
    advance=function(n){
      try{
        if(S&&!S.over&&segurada()){
          var agora=Date.now();
          if(agora-ultimoDiaSegurado<1500)return;
          ultimoDiaSegurado=agora;
          return _adv30.call(this,1);
        }
      }catch(e){}
      return _adv30.call(this,n);
    };
  }catch(e){}
  function bloqueiaPulo(nome){
    try{
      var orig=A[nome];
      if(!orig)return;
      A[nome]=function(){
        if(S&&!S.over&&segurada()){
          S.toast='Uma decisão espera por você, '+trat()+'. Sr. Mister: "Primeiro ela — depois o ano corre."';
          render();return;
        }
        return orig.apply(this,arguments);
      };
    }catch(e){}
  }
  bloqueiaPulo('end');bloqueiaPulo('skipEv');
  /* pilula discreta enquanto a decisao espera (some com painel/modal) */
  setInterval(function(){
    try{
      var el=document.getElementById('v30-espera');
      var mostrar=S&&!S.over&&segurada()&&!(S.modals&&S.modals.length)&&
        !(S.mesa&&S.mesa.p)&&!S.sala&&!S.tour;
      if(!mostrar){if(el)el.remove();return}
      if(!el){
        el=document.createElement('div');el.id='v30-espera';el.setAttribute('role','status');
        el.innerHTML='⏳ <b>Uma decisão está a caminho</b> · o país anda devagar até ela chegar';
        document.body.appendChild(el);
      }
    }catch(e){}
  },600);

  /* ---------- 2) crises sem repeticao, nascendo da atitude ----------
     Contador por cena no mandato (persiste no save). Mesma cena no
     maximo 2x por mandato; irmas demograficas (envelhecendo, fila de
     aposentadorias, bonus) somam no maximo 3. Na geracao, candidato
     ligado ao estado que o jogador criou (caixa no vermelho, promessa
     travada/quebrada) pesa mais; cena ja vista pesa menos. */
  function chaveCena(t){
    var s=String(t||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
    if(/envelhecendo|aposentadoria|bonus demografico|natalidade/.test(s))return 'tema:demografia';
    s=s.replace(/\d+/g,'').replace(/[^a-z ]/g,' ').replace(/\s+/g,' ').trim();
    return s.slice(0,60);
  }
  function cenas(){
    if(!S)return {};
    var mandato=S.lastElection||2026;
    if(!S._cenas30||S._cenas30.mandato!==mandato)S._cenas30={mandato:mandato,n:{}};
    return S._cenas30.n;
  }
  function vezes(t){try{return cenas()[chaveCena(t)]||0}catch(e){return 0}}
  function limite(t){return chaveCena(t)==='tema:demografia'?3:2}
  function estourada(t){return vezes(t)>=limite(t)}
  try{
    var _ev30=A.evento;
    A.evento=function(i){
      try{
        var m=S&&S.modals&&S.modals[0];
        if(m&&m.kind==='evento'&&m.ev&&m.ev.t&&!ESTRUTURAL.test(m.ev.t)){
          var n=cenas(),k=chaveCena(m.ev.t);n[k]=(n[k]||0)+1;
        }
      }catch(e){}
      return _ev30.apply(this,arguments);
    };
  }catch(e){}
  var TEMAS30=[
    ['conta',/caixa|arcabou|fiscal|d[íi]vida|juros|mercado|credor|fmi|rebaixa|d[óo]lar|or[çc]amento|contas|rolagem/i],
    ['hospital',/hospital|sa[úu]de|fila|upa|rem[ée]dio|dengue|epidemia/i],
    ['comida',/comida|fome|pre[çc]o|infla[çc][ãa]o|cesta|mercado/i],
    ['emprego',/emprego|desemprego|trabalho|greve|servidor/i],
    ['escola',/escola|educa[çc][ãa]o|ensino|evas[ãa]o|professor/i],
    ['casa',/casa|moradia|habita[çc][ãa]o|ocupa[çc]/i],
    ['rua',/seguran[çc]a|viol[êe]ncia|fac[çc][ãa]o|pol[íi]cia|crime/i],
    ['limpo',/esc[âa]ndalo|corrup[çc][ãa]o|cpi|inquérito|dossi[êe]|vazamento/i],
    ['mundo',/com[ée]rcio|tarifa|san[çc][ãa]o|embargo|guerra|fronteira|exporta/i]
  ];
  function pesoCausal30(ev){
    if(!ev||!S)return 1;
    var txt=(ev.t||'')+' '+(ev.txt||''),w=1;
    var tema=null;
    for(var i=0;i<TEMAS30.length;i++){if(TEMAS30[i][1].test(txt)){tema=TEMAS30[i][0];break}}
    /* gastou sem conta: o fiscal bate na porta */
    if(tema==='conta'&&(S.treasury<0||(S.caixaNeg||0)>=1||(S.cred!=null&&S.cred<45)))w+=3;
    if(tema==='conta'&&S.debt&&S.pib&&S.debt/S.pib>1)w+=1.5;
    /* promessa travada ou quebrada cobra pelo nome */
    if(tema&&S.agenda){
      var pr=S.agenda.find(function(x){return x.k===tema});
      if(pr&&(pr.estado==='travada'||pr.estado==='quebrada'))w+=2.5;
      else if(pr)w+=0.6;
    }
    /* descuido visivel nos indicadores */
    if(tema==='hospital'&&S.idx&&S.idx.saude<52)w+=1.5;
    if(tema==='escola'&&S.idx&&S.idx.educ<52)w+=1.5;
    if(tema==='emprego'&&S.unemp>10.5)w+=1.5;
    if(tema==='rua'&&S.idx&&S.idx.seg<52)w+=1.5;
    if(tema==='comida'&&S.infl>7)w+=1.5;
    /* cena ja vista cede lugar */
    w-=vezes(ev.t)*1.6;
    return Math.max(0.12,w);
  }
  try{
    var _pe30=pickEvent;
    pickEvent=function(){
      var cands=[],vistos={};
      for(var i=0;i<5;i++){
        var ev;try{ev=_pe30.apply(this,arguments)}catch(e){break}
        if(!ev)break;
        var id=ev.id||ev.t;
        if(!vistos[id]){vistos[id]=1;cands.push(ev)}
      }
      if(!cands.length)return _pe30.apply(this,arguments);
      var frescos=cands.filter(function(ev){return !estourada(ev.t)});
      if(frescos.length)cands=frescos;
      var tot=0,pesos=cands.map(function(ev){var w=pesoCausal30(ev);tot+=w;return w});
      var r=Math.random()*tot;
      for(var j=0;j<cands.length;j++){r-=pesos[j];if(r<=0)return cands[j]}
      return cands[0];
    };
  }catch(e){}
  try{
    var _gp30=genProblems;
    genProblems=function(){
      var lista=_gp30.apply(this,arguments)||[];
      var frescos=lista.filter(function(ev){return !ev||estourada(ev.t)===false});
      /* se tudo estourou o limite do mandato, o ano fica sem cena de
         problema: repetir a mesma crise e pior que um ano quieto */
      return frescos.slice().sort(function(a,b){return pesoCausal30(b)-pesoCausal30(a)});
    };
  }catch(e){}
  /* rede final: cena estourada que chegou por outra via (estadual,
     geopolitica, regime) nao entra; sem substituto forcado, o ano
     segue e a proxima geracao traz outra. Estrutural nunca e barrada.
     E cena de SIMULACAO nunca entra: a projecao do fim de ano roda
     endYear num clone e a previa de efeitos roda a opcao num clone;
     o respiro segurava essas cenas falsas e soltava no jogo real —
     era a raiz da crise repetida em sequencia curta. */
  var simulando30=0;
  try{
    var _proj30=projection;
    projection=function(){
      simulando30++;
      try{return _proj30.apply(this,arguments)}
      finally{simulando30--}
    };
  }catch(e){}
  try{
    if(typeof pvCompute==='function'){
      var _pv30=pvCompute;
      pvCompute=function(){
        simulando30++;
        try{return _pv30.apply(this,arguments)}
        finally{simulando30--}
      };
    }
  }catch(e){}
  try{
    var _modal30=modal;
    modal=function(m){
      try{
        if(simulando30>0&&m&&m.kind==='evento')return;
        if(S&&m&&m.kind==='evento'&&m.ev&&m.ev.t&&!ESTRUTURAL.test(m.ev.t)&&estourada(m.ev.t))
          return;
      }catch(e){}
      return _modal30.apply(this,arguments);
    };
  }catch(e){}

  /* ---------- 3) preco fiscal: caixa negativo cobra, escalando ----------
     Mesma regra para qualquer vertente: o que cobra e o numero, nao a
     ideologia. Dentro do ano, caixa no vermelho drena credibilidade
     mes a mes; degraus de gravidade travam a pauta no Congresso,
     apertam o Copom, alimentam o risco de impeachment e, no fundo do
     poco, viram crise de rolagem com escolha de verdade. */
  function nivelFiscal(){
    if(!S)return 0;
    var cn=S.caixaNeg||0,cred=(S.cred==null?70:S.cred),cx=S.treasury;
    if(cn>=3||cred<25||cx<-120)return 3;
    if(cn>=2||cred<40||cx<-60)return 2;
    if(cn>=1||cx<0)return 1;
    return 0;
  }
  var ultimoAvisoCaixa=0,ultimoMesFiscal='';
  var FALAS_CAIXA=[
    'Caixa no vermelho, {T}. Sr. Mister: "A conta não fecha — e cada mês assim encarece o país inteiro."',
    'O caixa sangra, {T}. Sr. Mister: "Não é ideologia, é aritmética. Juros não têm partido."',
    'Conta no vermelho de novo, {T}. Sr. Mister: "O Congresso percebeu. A pauta vai ficar mais cara."',
    'Caixa negativo, {T}. Sr. Mister: "Ou a gente ajusta, ou o mercado ajusta pela gente. E ele não avisa."'
  ];
  function avisaCaixa(){
    var agora=Date.now();
    if(agora-ultimoAvisoCaixa<45000)return; /* no maximo 1 fala a cada 45s reais */
    ultimoAvisoCaixa=agora;
    var fala=FALAS_CAIXA[Math.floor(Math.random()*FALAS_CAIXA.length)].replace('{T}',trat());
    S.toast=fala;
  }
  function criseRolagem(){
    var ano=S.year;
    if(S._criseRolagem===ano)return;
    S._criseRolagem=ano;
    modal({kind:'evento',ev:{ic:'queda',t:'Crise de rolagem: o mercado fecha a torneira',
      txt:'Com o caixa no vermelho há tempo e a credibilidade em '+Math.round(S.cred==null?70:S.cred)+', o Tesouro não conseguiu rolar a dívida no leilão. Bancos pedem juros de emergência e o Congresso fareja fraqueza. Sr. Mister: "Chegamos no fundo do poço, '+trat()+'. Agora a escolha é de verdade."',
      op:[
        {t:'Ajuste de emergência: cortar e arrecadar já (caixa +25 bi, credibilidade +, povo sente)',f:function(){
          S.treasury+=25;S.cred=clamp((S.cred==null?70:S.cred)+9,0,100);S.pop=clamp(S.pop-4,0,100);S.elite=clamp(S.elite+4,0,100);
          addLog('Ajuste de emergência: o mercado reabriu a torneira, o povo sentiu o corte.','bad')}},
        {t:'Empréstimo de emergência caro (caixa +45 bi, dívida sobe, credibilidade cai)',f:function(){
          S.treasury+=45;S.debt+=52;S.cred=clamp((S.cred==null?70:S.cred)-4,0,100);S.elite=clamp(S.elite-3,0,100);
          addLog('Empréstimo de emergência contratado a juros altos. Respira hoje, paga amanhã.','bad')}},
        {t:'Ignorar e empurrar com a barriga',f:function(){
          S.cred=clamp((S.cred==null?70:S.cred)-8,0,100);S.infl=clamp(S.infl+1.5,.5,40);S.scandal=clamp(S.scandal+6,0,100);
          addLog('O governo ignorou a crise de rolagem. O mercado anotou — e o Congresso também.','bad')}}
      ]}});
  }
  try{
    var _ds30=dayStep;
    dayStep=function(){
      var r=_ds30.apply(this,arguments);
      try{
        if(!S||S.over)return r;
        var chave=S.year+'-'+Math.floor((S.day||0)/30);
        if(chave===ultimoMesFiscal)return r;
        ultimoMesFiscal=chave;
        var nivel=nivelFiscal();
        if(S.treasury<0){
          /* dreno mensal de credibilidade, proporcional ao rombo */
          var dreno=Math.min(2.2,0.5+Math.abs(S.treasury)/55+(S.caixaNeg||0)*0.35);
          S.cred=clamp((S.cred==null?70:S.cred)-dreno,0,100);
          S.elite=clamp(S.elite-0.6,0,100);
          avisaCaixa();
        }else if(S.treasury>25&&(S.cred!=null&&S.cred<70)){
          S.cred=clamp(S.cred+0.3,0,100); /* recuperacao lenta, sem apagar o rombo */
        }
        if(nivel>=2&&S.parties){
          /* Congresso cobra: relacao da base esfria enquanto a conta nao fecha */
          S.parties.forEach(function(p){if(!p.player&&typeof inCoal==='function'&&inCoal(p))p.rel=clamp(p.rel-0.8,0,100)});
        }
        if(nivel>=3&&!(S.modals&&S.modals.length))criseRolagem();
      }catch(e){}
      return r;
    };
  }catch(e){}
  /* Congresso trava pauta quando a conta nao fecha */
  try{
    if(typeof voteShare==='function'){
      var _vs30=voteShare;
      voteShare=function(p,b){
        var sh=_vs30.apply(this,arguments);
        try{
          var nivel=nivelFiscal();
          if(nivel>=2&&p&&!p.player&&typeof inCoal==='function'&&inCoal(p))
            sh*=nivel>=3?0.78:0.87;
        }catch(e){}
        return clamp(sh,.02,.97);
      };
    }
  }catch(e){}
  /* risco de impeachment ganha termo fiscal */
  try{
    if(typeof impRisk==='function'){
      var _ir30=impRisk;
      impRisk=function(){
        var r=_ir30.apply(this,arguments);
        try{
          var cred=(S.cred==null?70:S.cred);
          r+=(S.caixaNeg||0)*5+Math.max(0,40-cred)*0.5+(S.treasury<-50?5:0);
        }catch(e){}
        return clamp(r,0,100);
      };
    }
  }catch(e){}
  /* Copom aperta alem da formula quando o caixa sangra anos seguidos */
  try{
    if(typeof copom==='function'){
      var _copom30=copom;
      copom=function(){
        var antes=S?S.selic:null;
        var r=_copom30.apply(this,arguments);
        try{
          if(S&&S.bcAuto&&(S.caixaNeg||0)>=2&&S.selic!=null){
            S.selic=clamp(S.selic+0.25,2,25);
            if(antes!=null&&S.selic>antes)
              S.tick='Copom aperta: Selic em '+String(S.selic.toFixed(2)).replace('.',',')+'%. O caixa no vermelho pesou na decisão.';
          }
        }catch(e){}
        return r;
      };
    }
  }catch(e){}

  /* ---------- 4) um card por vez na mesa ----------
     Prioridade: decisao/painel > aviso/reacao (ritmo-info) > rede
     social > pilha da mesa. Quem perde espera escondido, nao empilha. */
  var st30=document.createElement('style');
  st30.textContent=
    'body.ritmo-info-on #ritmo-social,body.ritmo-info-on #ms-stack,body.ritmo-info-on #aut-fala{display:none!important}'+
    'body.ritmo-social-on #ms-stack,body.ritmo-social-on #aut-fala{display:none!important}'+
    'body.painel-aberto #ritmo-social,body.painel-aberto #ms-stack,body.painel-aberto #aut-fala{display:none!important}'+
    '#ms-stack:has(>.ms-fx)>.live{display:none!important}'+
    '#v30-espera{position:fixed;left:8px;right:8px;bottom:calc(96px + env(safe-area-inset-bottom,0px));'+
    'z-index:58;background:rgba(16,12,7,.88);border:1px solid rgba(201,162,74,.55);border-radius:12px;'+
    'padding:7px 11px;font-size:12.5px;color:#e8d29a;text-align:center;pointer-events:none}'+
    '@media(min-width:900px){#v30-espera{left:auto;right:16px;width:min(420px,92vw)}}'+
    /* falas sem truncar: a cena respira, o titulo quebra em vez de cortar */
    '.cena-produzida .ze-ator .mr-balao p,.ze-ator .mr-balao p{-webkit-line-clamp:4!important}'+
    '.ze-peso-mister{-webkit-line-clamp:4!important}'+
    '.cena-produzida .ze-situ{-webkit-line-clamp:2!important}'+
    '.ze-vice-fala,.ze-vice-efeito{-webkit-line-clamp:2!important}'+
    '@media(max-height:780px){.cena-produzida .ze-titulo{white-space:normal!important;'+
    'overflow:visible!important;text-overflow:clip!important;line-height:1.15}}';
  document.head.appendChild(st30);

  window.__v30={nivelFiscal:nivelFiscal,vezes:vezes,segurada:segurada};
})();

/* ===== V32: denominador nominal + credibilidade com caminho de volta =====
   A linha do tempo 2003->2026 (30/12/2026) provou: sem o denominador
   nominal o Brasil do simulador quebra (divida 188%, 7 game overs),
   porque o PIB do jogo e indice real e a inflacao nunca dilui a
   divida/PIB como na vida real. Com a correcao externa de uma linha
   por ano (divida / 1+inflacao) ele chegava perto do real
   (80% x 83,6%). A v32 traz essa conta para dentro do modelo:
   1) no fechamento do ano, a divida e diluida pela inflacao do ano
      (o crescimento real ja dilui via PIB; juntos, e o denominador
      nominal). Teto de 12% na diluicao: inflacao alta nao vira
      atalho gratis para apagar divida.
   2) credibilidade tem caminho de volta: caixa no azul mes a mes e
      divida/PIB caindo recuperam credibilidade aos poucos, e a Selic
      responde pelo termo de credibilidade que o Copom ja usa.
   O preco fiscal da v30 continua inteiro: caixa negativo drena
   credibilidade, Congresso trava pauta, crise de rolagem e risco de
   impeachment fiscal seguem valendo para qualquer vertente.
   Bastidor apenas: nenhum botao novo, artes intactas. */
(function(){
  try{
    var _ey32=endYear;
    endYear=function(){
      var debtPctAntes=(S&&S.pib)?S.debt/S.pib:null;
      var r=_ey32.apply(this,arguments);
      try{
        if(!S||S.over)return r;
        /* 1) denominador nominal: inflacao dilui a divida/PIB */
        var dil=Math.min(Math.max(S.infl||0,0),12)/100;
        if(dil>0&&S.debt>0)S.debt=S.debt/(1+dil);
        /* 2) ajuste reconhecido: divida/PIB caindo com caixa no azul
              devolve credibilidade (devagar, sem apagar o historico) */
        if((S.caixaNeg||0)===0&&debtPctAntes!=null&&S.pib&&S.debt/S.pib<debtPctAntes-0.005){
          S.cred=clamp((S.cred==null?70:S.cred)+1.75,0,84);
        }
      }catch(e){}
      return r;
    };
  }catch(e){}
  try{
    var _ds32=dayStep;
    var ultimoMes32='';
    dayStep=function(){
      var r=_ds32.apply(this,arguments);
      try{
        if(!S||S.over)return r;
        var chave=S.year+'-'+Math.floor((S.day||0)/30);
        if(chave===ultimoMes32)return r;
        ultimoMes32=chave;
        /* recuperacao mensal: caixa no azul devolve confianca aos
           poucos; caixa folgado devolve um pouco mais rapido.
           Somado a recuperacao da v30, sao ~4-7 pontos por ano de
           ajuste sustentado - saida existe, mas nao e instantanea. */
        if(S.treasury>10&&(S.cred!=null&&S.cred<80)){
          S.cred=clamp(S.cred+(S.treasury>40?0.4:0.2),0,84);
        }
      }catch(e){}
      return r;
    };
  }catch(e){}
  window.__v32={denominadorNominal:true,credRecuperavel:true};
})();

/* ===== V33: calibragem realista (plano aprovado pelo Nort em 30/12/2026,
   "Aplica tudo junto (v33)") =====
   A linha do tempo 2003->2026 na v32 ja fechava sozinha e acertava a
   trajetoria politica, mas cinco forcas da economia estavam com tamanho
   errado: crescimento acumulado +46% (real ~+71%), Selic disparando a
   22-25% (real 13,75%), desemprego fechando 8,9% (real 5,0%), inflacao
   7,7% (real 5,1%) e divida 69,5% (real 83,6%). Cinco calibragens de
   bastidor, sem botao novo, sem leitura a mais, artes intactas:
   1) crescimento com tamanho real: commodities/credito/consumo/obra
      rendem como renderam - ano bom cresce 4-7%, como 2004-2010;
   2) Selic com resposta de Banco Central de verdade: reage a inflacao
      com teto realista (~18% no pior caso, nao 25%) - juro cobra a
      conta, mas nao executa o governo;
   3) desemprego responde ao crescimento com forca parecida com a real,
      nos dois sentidos (cai no boom, dispara na recessao);
   4) choques externos com peso proprio: boom de commodities, crise
      externa e choque sanitario com tamanhos criveis, com respiro
      entre eles - o choque aperta, a resposta continua do presidente;
   5) credibilidade em ondas: cai com deficit sustentado e escandalo,
      recupera em ritmo realista quando o governo ajusta e cumpre, sem
      zerar por tropeco e sem ficar presa no zero.
   E um ajuste de contabilidade: parte da divida brasileira e indexada
   (Selic/IPCA) e nao e diluida pela inflacao - a v32 diluia tudo e a
   divida fechava "boa demais" (69,5% x 83,6% reais). A diluicao liquida
   passa a ser ~55% da inflacao do ano.
   O preco fiscal da v30 continua inteiro para qualquer vertente:
   caixa negativo drena credibilidade, Congresso trava pauta, crise de
   rolagem e impeachment fiscal seguem valendo. */
(function(){
  var CAL33={
    crescimentoBase:0.42,      /* pp/ano a mais no motor de crescimento */
    selicTeto:18,             /* teto realista do Copom */
    diluicaoLiquida:0.55,     /* fracao da inflacao que dilui a divida */
    choqueRespiroAnos:5
  };
  function alvoSelic33(){
    var dp=(S&&S.pib)?S.debt/S.pib:0.76;
    var cred=(S&&S.cred!=null)?S.cred:70;
    return clamp(3.2+(S.infl||4)*1.12+Math.max(0,dp-0.85)*7+Math.max(0,40-cred)*0.045+((S.caixaNeg||0)>=2?0.5:0),2,CAL33.selicTeto);
  }
  /* 2) Copom realista: depois da formula original, puxa a Selic para o
     alvo de BC de verdade e respeita o teto. */
  try{
    var _copom33=copom;
    copom=function(){
      var antes=(S&&S.selic!=null)?S.selic:null;
      var r=_copom33.apply(this,arguments);
      try{
        if(S&&S.bcAuto&&S.selic!=null&&antes!=null){
          /* a reuniao decide a partir do alvo realista, nao da formula
             antiga: passo de no maximo 0,75 em direcao ao alvo */
          var alvo=alvoSelic33();
          S.selic=clamp(antes+clamp(alvo-antes,-0.75,0.75),2,CAL33.selicTeto);
        }
      }catch(e){}
      return r;
    };
  }catch(e){}
  /* 5) credibilidade em ondas, mes a mes */
  try{
    var _ds33=dayStep;
    var ultimoMes33='';
    dayStep=function(){
      var r=_ds33.apply(this,arguments);
      try{
        if(!S||S.over)return r;
        if(S.selic!=null&&S.selic>CAL33.selicTeto&&S.bcAuto)S.selic=CAL33.selicTeto;
        var chave=S.year+'-'+Math.floor((S.day||0)/30);
        if(chave===ultimoMes33)return r;
        ultimoMes33=chave;
        if(S.cred!=null){
          if(S.treasury>0&&S.cred<85)S.cred=clamp(S.cred+0.22,0,88);
          else if(S.cred<22&&S.treasury>-30)S.cred=clamp(S.cred+0.14,0,88);
        }
      }catch(e){}
      return r;
    };
  }catch(e){}
  /* 1) crescimento, 3) desemprego, inflacao, divida indexada, 4) choques */
  try{
    var _ey33=endYear;
    endYear=function(){
      var anoAntes=S?S.year:null;
      var r=_ey33.apply(this,arguments);
      try{
        if(!S||S.over||anoAntes==null)return r;
        /* divida indexada: devolve a parte da diluicao que a v32 fez
           sobre a parcela indexada (Selic/IPCA nao dilui) */
        var dil=Math.min(Math.max(S.infl||0,0),12)/100;
        if(dil>0&&S.debt>0)S.debt=S.debt*(1+dil*(1-CAL33.diluicaoLiquida));
        /* 1) crescimento com tamanho real */
        var tb=(S.pib)?((S.exp||0)-(S.imp||0))/S.pib:0;
        var delta=CAL33.crescimentoBase
          +(((S.idx&&S.idx.infra)||67)-67)*0.010
          +(((S.idx&&S.idx.educ)||67)-67)*0.008
          +clamp(tb*2.2,-0.3,0.55)
          -Math.max(0,(S.selic||14)-16)*0.07;
        if((S.growth||0)<0)delta*=0.35; /* recessao continua recessao */
        delta=clamp(delta,-0.4,1.3);
        S.growth=clamp((S.growth||0)+delta,-7,10);
        S.pib*=1+delta/100;
        /* 3) desemprego responde ao crescimento, nos dois sentidos */
        var alvoUn=clamp(7.1-S.growth*1.12+Math.max(0,(S.infl||4)-8)*0.15,3.5,16);
        S.unemp=clamp(S.unemp+(alvoUn-S.unemp)*0.55,3,25);
        /* inflacao ancorada como na vida real quando o BC trabalha */
        var alvoInfl=clamp(4.1+Math.max(0,S.growth-4)*0.5-Math.max(0,(S.selic||14)-(S.infl||4)-6)*0.12+((S.cred!=null&&S.cred<10)?1.6:((S.cred!=null&&S.cred<30)?1.0:0)),2.5,14);
        S.infl=clamp(S.infl+(alvoInfl-S.infl)*0.22,0.5,40);
        /* aprovacao em ondas: lua de mel passa, desgaste acumula -
           popularidade reverte devagar para a faixa dos 50, como nas
           pesquisas reais (ninguem fica a 75% por anos, nem a 10%) */
        if(S.pop!=null)S.pop=clamp(S.pop+(50-S.pop)*0.10,0,100);
        /* credibilidade no chao cobra na rua: preco, juro e manchete
           desgastam qualquer governo, de qualquer vertente */
        if(S.pop!=null&&S.cred!=null&&S.cred<25&&(S.debt/Math.max(1,S.pib))>0.9)
          S.pop=clamp(S.pop-(25-S.cred)*0.16-Math.max(0,(S.caixaNeg||0)-2)*0.9,0,100);
        /* 5) ano de ajuste reconhecido devolve confianca */
        if(S.cred!=null&&(S.balance||0)>=0&&S.cred<85)S.cred=clamp(S.cred+1.6,0,88);
        /* 4) choque externo com peso proprio, com respiro entre choques */
        if(S._choque33==null)S._choque33=-99;
        if(S.year>=2026&&S.year-S._choque33>=CAL33.choqueRespiroAnos&&Math.random()<0.30){
          S._choque33=S.year;
          var sorte=Math.random();
          if(sorte<0.42){
            S.growthShock=(S.growthShock||0)+1.3;S.treasury+=18;
            addLog('Boom das commodities: preco de minerio e agro dispara no mundo, exportacao e arrecadacao respiram.','good');
            S.toast='Vento a favor la fora: commodities em alta puxam o Brasil.';
          }else if(sorte<0.82){
            S.growthShock=(S.growthShock||0)-1.9;S.infl=clamp(S.infl+0.8,0.5,40);S.cred=clamp((S.cred==null?70:S.cred)-3,0,100);
            addLog('Crise externa: investidores fogem dos emergentes, o cambio sobe e o credito aperta.','bad');
            S.toast='Crise la fora: o mundo espirrou e o Brasil sentiu.';
          }else{
            S.growthShock=(S.growthShock||0)-3.6;S.unemp=clamp(S.unemp+1.4,3,25);S.treasury-=22;
            addLog('Choque sanitario global: hospitais pressionados, comercio e servicos param, o governo gasta para segurar o povo.','bad');
            S.toast='Choque sanitario: o pais inteiro sente, de uma vez.';
          }
        }
        if(typeof clampAll==='function')clampAll();
      }catch(e){}
      return r;
    };
  }catch(e){}
  window.__v33={calibragemRealista:true,cal:CAL33,alvoSelic:alvoSelic33};
})();
