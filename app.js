
// ===== Utilidades =====
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const rnd=(a,b)=>a+Math.random()*(b-a);
const pick=a=>a[Math.floor(Math.random()*a.length)];
const f0=n=>Math.round(n).toLocaleString('pt-BR');
const f1=n=>(Math.round(n*10)/10).toLocaleString('pt-BR',{minimumFractionDigits:1,maximumFractionDigits:1});
const sg=(n,d=1)=>(n>=0?'+':'')+(d?f1(n):f0(n));

// ===== Regimes =====
const REGIMES={
  parlamentarismo:{nome:'Parlamentarismo',lema:'Governa quem tem maioria.',desc:'Você é o primeiro-ministro. Precisa de uma coalizão de 51 cadeiras. Eleições a cada 4 anos e voto de desconfiança.',elec:4,need:51,decree:false,veto:true,
    regras:['Eleição de NPCs a cada 4 anos','Coalizão precisa de 51+ cadeiras','Sem maioria: voto de desconfiança e eleição antecipada']},
  ditadura:{nome:'Ditadura',lema:'Ordem acima de tudo.',desc:'Sem eleições. Decretos passam sempre, mas o povo e os militares podem derrubá-lo.',elec:0,need:51,decree:true,veto:false,
    regras:['Decretos sempre passam (custam popularidade)','Sem eleições','Risco de golpe se os militares ficarem insatisfeitos','Revolta se a popularidade desabar']},
  monarquia:{nome:'Monarquia',lema:'O trono é a lei.',desc:'Você é o monarca. O Conselho de Nobres vota, mas você pode decretar ao custo da lealdade da elite. A sucessão pesa.',elec:0,need:51,decree:true,veto:true,
    regras:['Decreto real custa lealdade da nobreza','O monarca envelhece: sucessão com herdeiro de qualidade aleatória','Sem eleições']},
  aristocracia:{nome:'Aristocracia',lema:'Poucas famílias, muito poder.',desc:'As grandes casas dominam o Senado. Projetos exigem 60% das cadeiras. A cada 4 anos, as casas redistribuem o poder por riqueza.',elec:4,need:60,decree:false,veto:true,
    regras:['Aprovação com 60% das cadeiras','Redistribuição das casas a cada 4 anos','Elite insatisfeita derruba o governo']}
};

// ===== Estatais =====
const mkCompanies=()=>[
  {id:'petro',nome:'PetroAurora',setor:'Petróleo e gás',valor:140,lucro:9,priv:false},
  {id:'ferro',nome:'Ferrovia Nacional',setor:'Transporte',valor:60,lucro:2,priv:false},
  {id:'banco',nome:'Banco do Povo',setor:'Finanças',valor:90,lucro:6,priv:false},
  {id:'energ',nome:'Energia Aurora',setor:'Energia elétrica',valor:110,lucro:7,priv:false},
  {id:'vale',nome:'Mineradora Vale-Ouro',setor:'Mineração',valor:80,lucro:6,priv:false}
];

// ===== Regiões =====
const mkRegions=()=>[
  {id:'norte',sau:52,edu:55,beta:0.35,hum:0,nome:'Norte',pop:.09,pibS:.07,ind:20,min:85,agro:30,dev:35,nota:'Floresta, ferro e ouro. Pouca estrada.',
   d:'M60,40 L220,30 L250,110 L200,170 L90,160 L40,100 Z',lx:135,ly:100},
  {id:'nordeste',sau:55,edu:56,beta:0.15,hum:0,nome:'Nordeste',pop:.27,pibS:.14,ind:30,min:40,agro:55,dev:38,nota:'Costa de petróleo, sertão seco e muita gente.',
   d:'M220,30 L340,60 L360,140 L300,190 L250,170 L200,170 L250,110 Z',lx:295,ly:115},
  {id:'centro',sau:62,edu:62,beta:0.1,hum:0,nome:'Centro-Oeste',pop:.08,pibS:.10,ind:25,min:45,agro:90,dev:50,nota:'Celeiro do país e sede da capital.',
   d:'M90,160 L200,170 L250,170 L240,250 L130,260 L70,220 Z',lx:150,ly:222},
  {id:'sudeste',sau:72,edu:70,beta:-0.12,hum:0,nome:'Sudeste',pop:.42,pibS:.55,ind:85,min:55,agro:40,dev:72,nota:'Fábricas, portos, bancos e a maior população.',
   d:'M240,250 L250,170 L300,190 L340,250 L320,320 L250,310 Z',lx:290,ly:258},
  {id:'sul',sau:70,edu:68,beta:-0.15,hum:0,nome:'Sul',pop:.14,pibS:.14,ind:60,min:10,agro:80,dev:66,nota:'Indústria média e agricultura familiar forte.',
   d:'M130,260 L240,250 L250,310 L220,390 L150,380 L110,320 Z',lx:178,ly:322}
];

// ===== Partidos =====
const RIVAIS=[
  {id:'pta',nome:'Partido Trabalhista de Aurora',sigla:'PTA',cor:'#d9534f',ideo:-70,seats:24,ganancia:30,forma:'estrela',lema:'Estado forte, povo protegido.'},
  {id:'fv',nome:'Frente Verde',sigla:'FV',cor:'#4cae7a',ideo:-30,seats:14,ganancia:25,forma:'folha',lema:'Floresta de pé, futuro de pé.'},
  {id:'cd',nome:'Centrão Democrático',sigla:'CD',cor:'#d8a63a',ideo:5,seats:22,ganancia:85,forma:'faixa',lema:'Governo é quem governa.'},
  {id:'al',nome:'Aliança Liberal',sigla:'AL',cor:'#4f9bc9',ideo:60,seats:18,ganancia:55,forma:'circulo',lema:'Menos imposto, mais mercado.'},
  {id:'mon',nome:'Movimento Ordem e Nação',sigla:'MON',cor:'#8a8f98',ideo:85,seats:10,ganancia:40,forma:'bloco',lema:'Ordem, disciplina, pátria.'}
];
const DEMANDAS=[
  {t:'um ministério',custo:12,efeito:()=>{}},
  {t:'obras na base eleitoral (emendas)',custo:14,efeito:()=>{S.ind=clamp(S.ind+.3,0,100)}},
  {t:'perdão de dívidas de aliados',custo:10,efeito:()=>{S.scandal=clamp(S.scandal+4,0,100)}},
  {t:'cargos em estatais',custo:12,efeito:()=>{S.scandal=clamp(S.scandal+3,0,100)}},
  {t:'redução de impostos para o setor deles',custo:10,efeito:()=>{S.elite=clamp(S.elite+2,0,100)}},
  {t:'verba para a campanha do partido',custo:16,efeito:()=>{}}
];

// ===== Projetos de lei =====
const LEIS=[
  {id:'trib',nome:'Reforma tributária progressiva',ideo:-50,desc:'Sobe o imposto sobre os mais ricos. Arrecada mais e desagrada a elite.',
   ef:()=>{taxShift(5);S.elite-=7;S.pop+=2}},
  {id:'priv',nome:'Privatização da Ferrovia Nacional',ideo:60,desc:'Vende a ferrovia. Caixa agora, menos receita depois.',
   ef:()=>{const c=S.companies.find(c=>c.id==='ferro');if(c&&!c.priv)privatizar('ferro',true);else{S.treasury+=10}}},
  {id:'piso',nome:'Piso nacional do salário',ideo:-60,desc:'Aumenta renda e consumo. Pressiona preços e empregos.',
   ef:()=>{S.pop+=6;S.infl+=1;S.unemp+=.5;S.elite-=4}},
  {id:'seg',nome:'Lei de Segurança Máxima',ideo:55,desc:'Endurece penas e dá poder às forças de segurança.',
   ef:()=>{S.idx.seg+=9;S.mil+=8;S.pop-=2}},
  {id:'subs',nome:'Subsídio à indústria nacional',ideo:10,desc:'Gasta 25 bi para fortalecer as fábricas.',
   ef:()=>{S.ind=clamp(S.ind+6,0,100);S.treasury-=25;S.elite+=3}},
  {id:'roy',nome:'Mais royalties da mineração',ideo:-30,desc:'O Estado fica com fatia maior das minas.',
   ef:()=>{S.royalty+=.1;S.elite-=4}},
  {id:'bc',nome:'Fim da autonomia do Banco Central',ideo:-45,desc:'O governo volta a mandar nos juros. Pode baixar a Selic, mas o mercado e a inflação reagem.',
   ef:()=>{S.bcAuto=false;S.elite-=6;S.cred=clamp((S.cred??70)-6,0,100);S.pop+=1}},
  {id:'amb',nome:'Marco ambiental',ideo:-40,desc:'Limita a mineração predatória e protege biomas.',
   ef:()=>{S.idx.amb+=10;S.ind-=1.5;S.pop+=3;S.mining=Math.min(S.mining,70)}},
  {id:'anis',nome:'Anistia fiscal',ideo:45,desc:'Perdoa dívidas de grandes empresas. Entra caixa, sai moral.',
   ef:()=>{S.treasury+=30;S.scandal+=6;S.pop-=3;S.elite+=3}},
  {id:'edu',nome:'Educação em tempo integral',ideo:-20,desc:'Gasta 20 bi. Efeito lento e duradouro.',
   ef:()=>{S.idx.educ+=9;S.treasury-=20;S.pop+=3}},
  {id:'emp',nome:'Corte de impostos às empresas',ideo:70,desc:'Reduz a carga de 4 pontos. A elite agradece.',
   ef:()=>{taxShift(-4);S.elite+=7}},
  {id:'voto',nome:'Reforma política: voto distrital',ideo:0,desc:'Mexe nas regras eleitorais e reduz o clima de escândalo.',
   ef:()=>{S.scandal=Math.max(0,S.scandal-12);S.pop+=2}}
];

// ===== Políticas públicas =====
const POLS=[
  {k:'saude',nome:'Saúde',d:'Hospitais e vacinas. Popularidade e produtividade.'},
  {k:'educ',nome:'Educação',d:'Cresce devagar, mas sustenta o PIB e a indústria.'},
  {k:'seg',nome:'Segurança',d:'Polícia e forças armadas. Agrada militares.'},
  {k:'infra',nome:'Infraestrutura',d:'Estradas, portos e energia. Puxa PIB e regiões.'},
  {k:'ind',nome:'Política industrial',d:'Crédito e incentivo a fábricas.'},
  {k:'amb',nome:'Meio ambiente',d:'Reduz o desgaste da mineração.'},
  {k:'social',nome:'Assistência social',d:'Renda mínima. Popularidade alta, custo alto.'}
];
const NIVEIS=['Cortado','Baixo','Médio','Alto'];

// ===== Eventos =====
const EVENTOS=[
  {id:'seca',ic:'sol',t:'Seca no Nordeste',txt:'O sertão rachou. Famílias deixam as cidades e a safra quebrou.',
   op:[{t:'Socorrer com carros-pipa e crédito (-15 bi)',f:()=>{S.treasury-=15;S.pop+=3;reg('nordeste').dev+=2}},
       {t:'Esperar a chuva voltar',f:()=>{S.pop-=6;S.growthShock-=.6;reg('nordeste').dev-=4}}]},
  {id:'boom',ic:'moeda',t:'Boom das commodities',txt:'O preço do minério dispara no mercado mundial.',
   op:[{t:'Aumentar a extração em 15 pontos',f:()=>{S.mining=clamp(S.mining+15,0,100);S.growthShock+=.8}},
       {t:'Poupar a receita extra (+25 bi)',f:()=>{S.treasury+=25;S.elite+=2}}]},
  {id:'greve',ic:'punho',t:'Greve geral',txt:'Sindicatos param fábricas e transportes exigindo reajuste.',
   op:[{t:'Negociar reajuste',f:()=>{S.infl+=1;S.pop+=3;S.elite-=3;ideoAct(-2,'Negociou com os sindicatos')}},
       {t:'Reprimir com a polícia',f:()=>{S.mil+=6;S.pop-=8;S.scandal+=4;ideoAct(3,'Reprimiu a greve geral',6)}}]},
  {id:'crise',ic:'queda',t:'Crise financeira externa',txt:'Investidores fogem dos emergentes. O câmbio sobe.',
   op:[{t:'Cortar gastos',f:()=>{S.pop-=4;S.growthShock-=.6;S.debt-=12;ideoAct(3,'Cortou gastos na crise')}},
       {t:'Imprimir moeda',f:()=>{S.infl+=3;S.pop+=2;S.treasury+=20}}]},
  {id:'oleo',ic:'gota',t:'Petróleo no pré-sal',txt:'Uma jazida enorme foi descoberta no litoral do Nordeste.',
   op:[{t:'Explorar pela estatal (-20 bi)',f:()=>{S.treasury-=20;const c=S.companies.find(c=>c.id==='petro');if(c&&!c.priv)c.lucro+=6;else S.treasury+=5}},
       {t:'Leiloar para empresas privadas (+40 bi)',f:()=>{S.treasury+=40;S.elite+=4;S.pop-=2;ideoAct(3,'Leiloou o pré-sal')}}]},
  {id:'escand',ic:'papel',t:'Escândalo vaza na imprensa',txt:'Um ministro foi flagrado com dinheiro suspeito.',
   op:[{t:'Demitir e abrir investigação',f:()=>{S.pop+=2;S.elite-=2;S.scandal=Math.max(0,S.scandal-8)}},
       {t:'Abafar o caso',f:()=>{S.scandal+=12;S.elite+=2}}]},
  {id:'pand',ic:'cruz',t:'Surto de doença infecciosa',txt:'Hospitais lotados e fronteiras pressionadas.',
   op:[{t:'Investir pesado na saúde (-30 bi)',f:()=>{S.treasury-=30;S.idx.saude+=10;S.pop+=2}},
       {t:'Minimizar o problema',f:()=>{S.pop-=6;S.growthShock-=1}}]},
  {id:'prot',ic:'livro',t:'Protesto estudantil',txt:'Universidades paradas pedem mais verbas.',
   op:[{t:'Liberar verbas (-15 bi)',f:()=>{S.treasury-=15;S.idx.educ+=6;S.pop+=3;ideoAct(-2,'Atendeu os estudantes')}},
       {t:'Ignorar os protestos',f:()=>{S.pop-=3}}]}
];
// ===== Orçamento e demografia (calibrados no Brasil) =====
// Fontes: despesa primária do Governo Central 2025 = 18,8% do PIB, receita líquida 18,3% (Tesouro Nacional);
// RGPS ~8,1%, pessoal ~3,2%, BPC ~1,0%, abono e seguro-desemprego ~0,7%, investimento ~0,7%.
// Saúde, educação, defesa e Bolsa Família são aproximações. Pirâmide: Censo 2022 (0-14: 19,8%, 15-64: 69,3%, 65+: 10,9%).
const NEU=67;
const CATS=[
  {k:'previd',nome:'Previdência (aposentadorias e pensões)',base:8.1,max:14,cor:'#e3ab3c',idx:null,real:'Real: cerca de 8,1% do PIB (INSS/RGPS). Cresce sozinha quando há mais idosos.',corte:'Idosos empobrecem, a mortalidade de 65+ sobe e o voto grisalho se revolta.'},
  {k:'pessoal',nome:'Servidores da União',base:3.2,max:6,cor:'#4f9bc9',idx:'maq',real:'Real: cerca de 3,2% do PIB.',corte:'A máquina pública piora, greves e queda de eficiência.'},
  {k:'assist',nome:'Assistência e trabalho',base:2.9,max:6,cor:'#58b88a',idx:'assist',real:'BPC, Bolsa Família, seguro-desemprego e abono. Real: perto de 3% do PIB.',corte:'Mais pobreza, mais mortalidade infantil e de idosos.'},
  {k:'saude',nome:'Saúde (SUS)',base:1.7,max:5,cor:'#d9534f',idx:'saude',real:'Real: perto de 1,7% do PIB na União.',corte:'Hospitais lotados, mais mortes e menos produtividade.'},
  {k:'educ',nome:'Educação',base:.9,max:4,cor:'#a86fd0',idx:'educ',real:'Verba federal do MEC, fora o pessoal. Aproximação: 0,9% do PIB.',corte:'Menos escolaridade, menos crescimento no longo prazo.'},
  {k:'def',nome:'Defesa',base:.4,max:3,cor:'#8a8f98',idx:'def',real:'Fora inativos e pessoal. Aproximação: 0,4% do PIB.',corte:'Militares ficam insatisfeitos e o risco de golpe sobe.'},
  {k:'seg',nome:'Segurança e justiça',base:.15,max:2,cor:'#d8a63a',idx:'seg',real:'Aproximação: 0,15% do PIB.',corte:'Violência sobe e mata principalmente jovens.'},
  {k:'infra',nome:'Infraestrutura',base:.6,max:3,cor:'#2bb3a8',idx:'infra',real:'Investimento federal real: cerca de 0,7% do PIB.',corte:'Logística pior, PIB e regiões estagnam.'},
  {k:'ind',nome:'Indústria, ciência e agro',base:.7,max:3,cor:'#e07a3a',idx:'ind',real:'Aproximação: 0,7% do PIB.',corte:'A indústria encolhe mais rápido.'},
  {k:'amb',nome:'Meio ambiente',base:.1,max:1.5,cor:'#7fb04c',idx:'amb',real:'Aproximação: 0,1% do PIB.',corte:'A mineração causa mais dano e o povo reclama.'}
];
const AGES=['0-4','5-9','10-14','15-19','20-24','25-29','30-34','35-39','40-44','45-49','50-54','55-59','60-64','65-69','70-74','75-79','80-84','85+'];
const BR22=[12.0,13.4,14.8,15.0,15.0,15.7,16.9,16.9,15.8,13.5,11.9,10.6,9.4,7.8,5.8,4.2,2.6,1.8];
const SEXR=[1.065,1.055,1.045,1.025,1.015,1.005,.985,.965,.945,.925,.905,.875,.835,.795,.735,.675,.595,.495];
const QX=[.0030,.0002,.0003,.0011,.0016,.0017,.0019,.0023,.0030,.0043,.0064,.0095,.0140,.0210,.0330,.0520,.0850,.1500];
const ASFR=[0,0,0,.040,.074,.082,.068,.041,.013,.001,0,0,0,0,0,0,0,0];
const W_SAUDE=[1.4,.5,.5,.6,.6,.6,.7,.8,1.0,1.2,1.5,1.9,2.4,3.2,4.2,5.2,6.0,7.0];
const W_EDUC=[.3,1,1,.9,.25,0,0,0,0,0,0,0,0,0,0,0,0,0];
const W_PREV=[0,0,0,0,0,0,0,0,0,0,0,.1,.4,1,1,1,1,1];
const IDXKEYS=['saude','educ','assist','seg','infra','ind','amb','def','maq'];

function wsum(w){let s=0;for(let i=0;i<18;i++)s+=(S.dem.m[i]+S.dem.f[i])*w[i];return s}
function grp(a,b){let s=0;for(let i=a;i<=b;i++)s+=S.dem.m[i]+S.dem.f[i];return s}
function initDemography(){
  const m=[],f=[];BR22.forEach((v,i)=>{const r=SEXR[i];m.push(v*r/(1+r));f.push(v/(1+r))});
  S.dem={m,f};
  let d=0;for(let i=0;i<18;i++)d+=m[i]*QX[i]*1.22+f[i]*QX[i]*.8;
  S.kMort=1.40/d;
  let b=0;for(let i=3;i<10;i++)b+=f[i]*ASFR[i];
  S.kFert=2.55/b;S.fertTrend=1;S.epi=1;S.wfg=.5;S.births=2.55;S.deaths=1.40;S.excess=0;
  // o retrato do Censo 2022 avança 4 anos até 2026, com serviços neutros
  S.warm=true;S.noHist=true;for(let i=0;i<4;i++)demStep();S.warm=false;S.noHist=false;
  const tot=grp(0,17);
  S.d0={tot,pc:S.pib/tot,prev:wsum(W_PREV),saude:wsum(W_SAUDE),educ:wsum(W_EDUC),p65:grp(13,17),kids:grp(0,2)};
  S.excess=0;S.epi=1;
  S.demHist=[tot];S.s65Hist=[grp(13,17)/tot*100];S.s60Hist=[grp(12,17)/tot*100];
}
function demStats(){
  const tot=grp(0,17),kids=grp(0,2),wa=grp(3,12),old=grp(13,17);
  let c=0,med=0;
  for(let i=0;i<18;i++){const v=S.dem.m[i]+S.dem.f[i];if(c+v>=tot/2){med=i*5+((tot/2-c)/v)*5;break}c+=v}
  return{tot,kids,wa,old,s65:old/tot,s60:grp(12,17)/tot,dep:(kids+old)/wa,med,e0:lifeExp()};
}
function need(k){
  const c=CATS.find(c=>c.k===k);let x=c.base;
  const tot=grp(0,17);const pcRel=Math.max(.5,(S.pib/tot)/S.d0.pc);
  if(k==='previd')x=c.base*(wsum(W_PREV)/S.d0.prev)*(1-S.reform.prev)/Math.pow(pcRel,.6);
  else if(k==='saude')x=c.base*(wsum(W_SAUDE)/S.d0.saude)/Math.pow(pcRel,.3);
  else if(k==='educ')x=c.base*(wsum(W_EDUC)/S.d0.educ)/Math.pow(pcRel,.3);
  else if(k==='assist')x=c.base*(.55+.3*grp(13,17)/S.d0.p65+.15*grp(0,2)/S.d0.kids)*(1+Math.max(0,S.unemp-8)*.04)/Math.pow(pcRel,.4);
  else if(k==='pessoal')x=c.base*(1-S.reform.adm);
  return Math.max(.01,x);
}
const ratioOf=k=>S.warm?1:clamp(S.budget[k]/need(k),0,2.2);
function mortMods(){
  const sa=clamp(1+(NEU-S.idx.saude)*.011,.65,2.2),infr=1+(NEU-S.idx.infra)*.003;
  const eld=1+Math.max(0,1-ratioOf('previd'))*.8,poor=1+Math.max(0,1-ratioOf('assist'))*.5;
  const vio=clamp(1+(NEU-S.idx.seg)*.008,.8,1.7);
  return QX.map((q,i)=>{let m=sa*infr*S.epi;if(i===0)m*=poor;if(i>=13)m*=eld*poor;if(i>=3&&i<=7)m*=vio;return m});
}
function lifeExp(){
  const mm=mortMods();let l=1,e=0;
  for(let i=0;i<18;i++){const q=Math.min(.95,QX[i]*S.kMort*mm[i]*1.01);
    if(i<17){const p=Math.pow(1-q,5);e+=5*l*(1+p)/2;l*=p}else e+=l/q}
  return e;
}
function fertMult(){return clamp(1+(NEU-S.idx.educ)*.002,.9,1.2)*S.fertTrend*S.reform.natal}
function tfr(){return ASFR.reduce((a,b)=>a+b,0)*5*S.kFert*fertMult()}
function demStep(){
  const mm=mortMods();const m=S.dem.m,f=S.dem.f;let deaths=0,base=0;
  const waBefore=grp(3,12);
  for(let i=0;i<18;i++){
    const qm=QX[i]*1.22*S.kMort,qf=QX[i]*.8*S.kMort;
    base+=m[i]*qm+f[i]*qf;
    const dm=m[i]*Math.min(.6,qm*mm[i]),df=f[i]*Math.min(.6,qf*mm[i]);
    m[i]-=dm;f[i]-=df;deaths+=dm+df;
  }
  let births=0;const fm=fertMult();
  for(let i=3;i<10;i++)births+=f[i]*ASFR[i]*S.kFert*fm;
  const nm=m.slice(),nf=f.slice();
  for(let i=0;i<17;i++){const om=m[i]/5,of=f[i]/5;nm[i]-=om;nf[i]-=of;nm[i+1]+=om;nf[i+1]+=of}
  nm[0]+=births*.512;nf[0]+=births*.488;
  if(S.reform.imig){const a=S.reform.imig/1000/8;[4,5,6,7].forEach(i=>{nm[i]+=a;nf[i]+=a})}
  S.dem.m=nm;S.dem.f=nf;
  S.births=births;S.deaths=deaths;S.excess=Math.max(0,deaths-base);
  S.fertTrend=Math.max(.6,S.fertTrend*.993);
  S.epi=1+(S.epi-1)*.3;
  S.wfg=(grp(3,12)/waBefore-1)*100;
  if(!S.noHist){const st=demStats();S.demHist.push(st.tot);S.s65Hist.push(st.s65*100);S.s60Hist.push(st.s60*100)}
}
function updateIdx(){
  CATS.forEach(c=>{if(!c.idx)return;const t=100*(1-Math.exp(-1.1*ratioOf(c.k)*effOf(c.k)));S.idx[c.idx]+=(t-S.idx[c.idx])*.22});
}
function primaryPct(){return CATS.reduce((a,c)=>a+S.budget[c.k],0)}
function setBudget(k,v){
  v=clamp(Math.round(v*20)/20,0,CATS.find(c=>c.k===k).max);
  const old=S.budget[k];
  if(S.teto&&primaryPct()-old+v>S.teto+.001){S.toast=`Teto de gastos: despesa primária limitada a ${f1(S.teto)}% do PIB.`;return}
  S.budget[k]=v;
}
// ===== Estado e motor =====
let S=null;
const reg=id=>S.regions.find(r=>r.id===id);
const partyById=id=>S.parties.find(p=>p.id===id);
const R=()=>REGIMES[S.regime];
const addLog=(t,c='')=>{S.log.unshift({y:S.year,t,c});if(S.log.length>80)S.log.pop()};
const inCoal=p=>S.coalition.includes(p.id);
const coalSeats=()=>S.parties.filter(inCoal).reduce((a,p)=>a+p.seats,0);
const policyTarget=[10,40,65,85];

function newGame(regime,pt){
  const player={id:'p0',nome:pt.nome,sigla:pt.sigla,cor:pt.cor,ideo:pt.ideo,seats:12,ganancia:0,forma:pt.forma,lema:'Fundado em 2026.',rel:100,bought:false,noise:{},dem:0,player:true};
  const rivals=RIVAIS.map(r=>({...r,rel:clamp(62-Math.abs(r.ideo-pt.ideo)*.3,15,60),bought:false,noise:{},dem:Math.floor(Math.random()*DEMANDAS.length)}));
  S={year:2026,regime,party:player,parties:[player,...rivals],companies:mkCompanies(),regions:mkRegions(),
    treasury:80,funds:40,pib:1000,growth:2,growthShock:0,debt:760,infl:4,unemp:8,ind:40,tariff:12,mining:40,reserves:100,royalty:.15,
    pop:55,elite:50,mil:50,scandal:0,lowPop:0,camp:0,
    budget:{},idx:{},floors:{saude:1.6,educ:.8},reform:{prev:0,adm:0,natal:1,imig:0},term:0,teto:0,cool:{},pecDraft:'',pec:null,pecYear:0,toast:'',
    bills:[],coalition:[],log:[],recent:[],lastElection:2026,monarch:{age:48,q:50},hist:[{y:2026,r:regime}],pibHist:[1000],popHist:[55],
    modals:[],over:false,exp:0,imp:0,tab:'mapa',mapMode:'pop',sel:null,decrees:0};
  CATS.forEach(c=>S.budget[c.k]=c.base);IDXKEYS.forEach(k=>S.idx[k]=NEU);
  initTrade();trade();initTax();initIdeo();trade();initGroups();S.revolta=0;S.repr=0;initUFs();initTime();initBC();initSTF();
  initDemography();initCabinet();
  if(pt.plat.includes('estado'))S.budget.assist+=.3;
  if(pt.plat.includes('mercado')){S.elite+=8;taxShift(-3)}
  if(pt.plat.includes('ambiente'))S.idx.amb=NEU+8;
  if(pt.plat.includes('ordem')){S.idx.seg=NEU+6;S.mil+=6}
  if(pt.plat.includes('educ'))S.idx.educ=NEU+8;
  if(regime==='ditadura'){S.mil=72;S.pop=42;S.elite=55}
  if(regime==='monarquia'){S.elite=62;S.pop=50}
  if(regime==='aristocracia'){S.elite=72;S.pop=42;taxShift(-5)}
  S.pop=clamp(S.pop,0,100);
  trade();autoCoalition();drawBills();S.revPrev=project().rev/1.02;initSeries();
  addLog(`Você assume o governo de Aurora sob o regime ${R().nome.toLowerCase()}. Seu partido, o ${player.sigla}, tem 12 das 100 cadeiras.`,'e');
}
function autoCoalition(){
  const pl=S.parties[0];S.coalition=[pl.id];
  const rest=S.parties.slice(1).sort((a,b)=>Math.abs(a.ideo-pl.ideo)-Math.abs(b.ideo-pl.ideo));
  for(const p of rest){if(coalSeats()>=51)break;S.coalition.push(p.id)}
}
function drawBills(){
  const pool=LEIS.filter(l=>!S.recent.includes(l.id));
  const a=[];while(a.length<2&&pool.length){const l=pool.splice(Math.floor(Math.random()*pool.length),1)[0];a.push(l)}
  S.bills=a.map(l=>({id:l.id,status:'pend'}));
  S.recent=[...S.recent,...a.map(l=>l.id)].slice(-6);
  S.parties.forEach(p=>{p.bought=false;S.bills.forEach(b=>{p.noise[b.id]=rnd(-9,9)})});
}
const lawOf=id=>LEIS.find(l=>l.id===id);
function score(p,b){
  if(p.player)return 100;
  const ideo=b.ideo!==undefined?b.ideo:lawOf(b.id).ideo;
  const pen=b.pec&&S.pec?(S.pec.provs.length-1)*3:0;
  return 55-Math.abs(ideo-p.ideo)*.45+(p.rel-50)*.3+(inCoal(p)?12+(R().disc||0):0)+0+(p.noise[b.id]||0)-pen;
}
// Bancada não é interruptor: cada partido entrega uma fração dos votos conforme
// pauta, relação e disciplina. Quem está na base (ministérios, emendas, acordo)
// entrega a maior parte mesmo discordando da pauta; só rompe de verdade se a
// relação apodreceu ou a pauta é ideologicamente tóxica para ele. Comprar voto
// ajuda pouco e sai caro em escândalo: governar com a base rende mais.
function voteShare(p,b){
  if(p.player)return 1;
  const ideo=b.ideo!==undefined?b.ideo:lawOf(b.id).ideo;
  const dist=Math.abs(ideo-p.ideo);
  let sh=1/(1+Math.exp(-(score(p,b)-50)/11));
  if(inCoal(p)){
    let piso=.66+(p.rel-50)*.004+((R().disc||0)*.004);
    if(dist>95)piso-=.22;else if(dist>75)piso-=.12;
    if(p.rel<25)piso-=.25;else if(p.rel<35)piso-=.12;
    sh=Math.max(sh,clamp(piso,.12,.9));
  }
  if(p.bought)sh=Math.min(.85,sh+.18);
  return clamp(sh,.02,.97);
}
const forecast=b=>{let y=0,v=0;S.parties.forEach(p=>{const sh=voteShare(p,b);y+=p.seats*sh;v+=p.seats*p.seats*sh*(1-sh)});return{y:Math.round(y),u:Math.round(Math.sqrt(v)/2.5)}};
function clampAll(){
  ['pop','elite','mil','scandal'].forEach(k=>S[k]=clamp(S[k],0,100));
  Object.keys(S.idx).forEach(k=>S.idx[k]=clamp(S.idx[k],0,100));
  S.infl=clamp(S.infl,.5,40);S.unemp=clamp(S.unemp,3,25);S.ind=clamp(S.ind,0,100);S.funds=Math.max(0,S.funds);
  S.regions.forEach(r=>{r.dev=clamp(r.dev,0,100);r.ind=clamp(r.ind,0,100)});
}
function modal(m){S.modals.push(m)}

// ===== Ações do jogador =====
function privatizar(id,silent){
  const c=S.companies.find(c=>c.id===id);if(!c||c.priv)return;
  c.priv=true;S.treasury+=c.valor;S.elite+=3;S.pop-=(id==='energ'||id==='banco')?4:2;
  addLog(`${c.nome} foi privatizada por ${f0(c.valor)} bi.`,silent?'':'e');if(!silent)reactPriv(c,true);if(!silent)ideoAct((id==='energ'||id==='banco')?5:4,'Privatizou '+c.nome);clampAll();
}
function estatizar(id){
  const c=S.companies.find(c=>c.id===id);if(!c||!c.priv)return;
  const cost=Math.round(c.valor*1.3);if(S.treasury<cost)return;
  S.treasury-=cost;c.priv=false;S.elite-=4;S.pop+=2;addLog(`${c.nome} voltou ao Estado por ${f0(cost)} bi.`);reactPriv(c,false);ideoAct(-4,'Estatizou '+c.nome);clampAll();
}
function buy(pid){
  const p=partyById(pid);const cost=Math.round(p.seats*(1.1+p.ganancia/50));
  if(S.funds<cost||p.bought)return;
  S.funds-=cost;p.bought=true;S.scandal+=p.seats*.3;p.rel=clamp(p.rel+3,0,100);
  addLog(`Você pagou ${f0(cost)} bi do caixa partidário ao ${p.sigla} por parte dos ${p.seats} votos — e o esquema pode vazar.`,'bad');ideoAct(-Math.sign(S.party.ideo)*1,'Fisiologismo: comprou votos');clampAll();
}
function demand(pid){
  const p=partyById(pid);const d=DEMANDAS[p.dem];
  if(S.treasury<d.custo)return;
  S.treasury-=d.custo;p.rel=clamp(p.rel+22,0,100);d.efeito();
  addLog(`Você atendeu o ${p.sigla}: ${d.t} (${d.custo} bi).`);
  p.dem=(p.dem+1+Math.floor(Math.random()*3))%DEMANDAS.length;clampAll();
}
function leaveBill(b,l,txt){b.status=txt}
function vote(id){
  const b=S.bills.find(b=>b.id===id);if(!b||b.status!=='pend')return;
  const l=lawOf(id);let y=0;const votos=[];
  S.parties.forEach(p=>{const sh=voteShare(p,b),del=Math.round(p.seats*sh);y+=del;votos.push([p,sh>=.5,del])});
  b.yes=y;b.votos=votos;
  if(y>=R().need){b.status='aprovado';addLog(`"${l.nome}" foi aprovado com ${y} votos. Aguarda sua decisão.`,'good')}
  else{b.status='rejeitado';addLog(`"${l.nome}" foi rejeitado: ${y} votos, faltaram ${R().need-y}.`,'bad');S.pop-=0}
  S.parties.forEach(p=>p.bought=p.bought);
}
function sign(id){
  const b=S.bills.find(b=>b.id===id);if(!b||b.status!=='aprovado')return;
  const _d=numSnap();lawOf(id).ef();stfChallenge(id,numDiff(_d));reactLaw(lawOf(id),true);b.status='sancionado';addLog(`Você sancionou "${lawOf(id).nome}".`,'good');ideoAct(clamp(lawOf(id).ideo*.05,-4,4),'Sancionou "'+lawOf(id).nome+'"');clampAll();
}
function veto(id){
  const b=S.bills.find(b=>b.id===id);if(!b||b.status!=='aprovado')return;
  if(b.yes>=(R().ovr||67)&&R().veto){lawOf(id).ef();b.status='sancionado';addLog(`Veto derrubado: "${lawOf(id).nome}" virou lei com ${b.yes} votos.`,'bad');S.pop-=1;
    b.votos.forEach(([p,ok])=>{if(ok)p.rel=clamp(p.rel-6,0,100)})}
  else{reactLaw(lawOf(id),false);b.status='vetado';addLog(`Você vetou "${lawOf(id).nome}".`);ideoAct(-clamp(lawOf(id).ideo*.03,-2.5,2.5),'Vetou "'+lawOf(id).nome+'"');b.votos.forEach(([p,ok])=>{if(ok)p.rel=clamp(p.rel-5,0,100)})}
  clampAll();
}
function decree(id){
  if(S.rg&&S.rg.regen>0){S.toast='Durante a regência decide o Conselho, não o rei.';return}
  const b=S.bills.find(b=>b.id===id);if(!b||!(b.status==='pend'||b.status==='rejeitado'))return;
  if(S.regime==='ditadura'){S.pop-=2.5;S.mil+=1}
  else if(S.regime==='monarquia'){S.elite-=6}
  else return;
  lawOf(id).ef();b.status='sancionado';S.decrees++;addLog(`Decreto: "${lawOf(id).nome}" entrou em vigor sem votação.`,'bad');ideoAct(clamp(lawOf(id).ideo*.05,-4,4),'Decretou "'+lawOf(id).nome+'"',8);clampAll();
}
function toggleCoal(pid){
  if(pid==='p0')return;
  const i=S.coalition.indexOf(pid);
  if(i>=0)S.coalition.splice(i,1);
  else{const p=partyById(pid);if(p.rel<30){addLog(`O ${p.sigla} recusou entrar na base: relação muito baixa.`,'bad');return}S.coalition.push(pid)}
}
function diverge(){if(S.treasury<20)return;S.treasury-=20;S.funds+=18;S.scandal+=8;addLog('Você desviou 20 bi do Tesouro por contratos superfaturados e abasteceu o caixa partidário com 18 bi.','bad');clampAll()}
function campaign(){if(S.funds<15)return;S.funds-=15;S.camp++;addLog('Campanha de rua financiada (15 bi). Vale na próxima eleição.')}
function amortize(){if(S.treasury<20||S.debt<20)return;S.treasury-=20;S.debt-=20}
function canChange(){return{legal:coalSeats()>=67||S.elite>=70||S.pop>=70,force:S.mil>=55}}
function changeRegime(key,how){
  if(key===S.regime)return;const c=canChange();
  if(how==='legal'&&!c.legal)return;if(how==='force'&&!c.force)return;
  const old=R().nome;
  if(how==='force'){S.pop-=12;S.elite-=8;S.mil+=5;S.auth=clamp(S.auth+15,0,100)}
  applyRegime(key);
  addLog(`${how==='force'?'Imposição':'Reforma constitucional'}: de ${old} para ${REGIMES[key].nome}.`,'e');
  modal({kind:'regime',key,titulo:`Novo regime: ${REGIMES[key].nome}`,txt:`${how==='force'?'Com apoio dos militares, você impôs a mudança. O custo político foi alto.':'A reforma foi aprovada pelas vias legais.'} ${REGIMES[key].desc}`});
}
function applyRegime(key){
  S.regime=key;S.lastElection=S.year;S.hist.push({y:S.year,r:key});
  if(key==='ditadura'){S.mil+=8;S.pop-=6;S.decrees=0}
  if(key==='parlamentarismo'){S.pop+=5;S.elite-=3}
  if(key==='monarquia'){S.monarch={age:rnd(35,55)|0,q:rnd(30,80)|0};S.elite+=8}
  if(key==='aristocracia'){S.elite+=10;S.pop-=5}
  clampAll();autoCoalition();
}
function setVal(k,v){S[k]=+v;if(k==='tariff'||k==='mining')trade()}
// ===== Fim de ano =====
const elecYears=()=>R().elec?(S.term||R().elec):0;
function endYear(){
  if(S.over||S.modals.length)return;
  const prev={pib:S.pib,pop:S.pop,debt:S.debt,treasury:S.treasury,unemp:S.unemp,infl:S.infl,tot:demStats().tot};
  S.bills.filter(b=>b.status==='pend'||b.status==='aprovado').forEach(b=>{addLog(`"${lawOf(b.id).nome}" caducou sem decisão.`)});
  trade();const stk=tradeYear();
  const priv=S.companies.filter(c=>c.priv).length;
  const rat={};CATS.forEach(c=>rat[c.k]=ratioOf(c.k));
  const profits=S.companies.filter(c=>!c.priv).reduce((a,c)=>a+c.lucro,0)*.35*(1+S.idx.infra/200);
  const miningRev=S.mining*S.reserves/100*1.5;
  const taxRev=taxCalc().netBi, tarRev=0, roy=miningRev*S.royalty;
  const rev=taxRev+tarRev+roy+profits;
  const negAntes=Math.max(0,-S.treasury);
  const rate=.05+Math.max(0,S.debt/S.pib-.8)*.08+Math.max(0,S.infl-6)*.004+credPrem()+(S.selic-SELIC0)*.005+Math.min(.03,negAntes/S.pib*.25);
  const interest=S.debt*rate;
  const spend=S.pib*primaryPct()/100+interest+stk.cost+fedCost();
  const balance=rev-spend;
  S.treasury+=balance;
  if(S.treasury<0){
    // Caixa negativo não é grátis: vira dívida com ágio, corrói credibilidade,
    // pressiona inflação/Copom e piora a cada ano seguido no vermelho.
    const over=-S.treasury;S.caixaNeg=(S.caixaNeg||0)+1;
    const agio=over*(.03+.015*Math.min(4,S.caixaNeg));
    S.debt+=over+agio;S.treasury=0;
    S.cred=clamp((S.cred??70)-Math.min(9,1.5+over/18+S.caixaNeg*1.2),0,100);
    S.elite-=Math.min(5,1+over/25+S.caixaNeg*.7);
    S.infl+=Math.min(1,.25+over/160)+(S.debt/S.pib>1?.5:0);
    addLog(`Caixa no vermelho (${f0(over)} bi, ${S.caixaNeg}º ano seguido): o rombo virou dívida com ágio de ${f0(agio)} bi e o mercado cobrou credibilidade.`,'bad');
  }else{if(S.caixaNeg>0){S.cred=clamp((S.cred??70)+1.5,0,100);addLog('Caixa de volta ao azul: o mercado respira e a credibilidade se recupera um pouco.','good')}S.caixaNeg=0;S.infl-=.3}
  S.rev=rev;S.spend=spend;S.balance=balance;S.interest=interest;S.rates=rate;
  Object.keys(S.floors).forEach(k=>{if(S.floors[k]>0&&S.budget[k]<S.floors[k]-.001){S.scandal+=5;S.elite-=1.5;addLog(`Piso constitucional violado: ${CATS.find(c=>c.k===k).nome}.`,'bad')}});
  const primBiYear=S.pib*primaryPct()/100;arcEvaluate(rev,primBiYear,(rev-primBiYear)/S.pib*100);
  updateIdx();demStep();secYear();ideoYear();groupsYear(rat);statesYear(rat);
  const tb=(S.exp-S.imp)/S.pib*3,fx=taxFx(),bcx=bcEffects();
  let g=2.2+(S.idx.infra-NEU)*.035+(S.idx.educ-NEU)*.03+(S.idx.maq-NEU)*.012+(S.idx.saude-NEU)*.01+(S.ind-40)*.02-fx.gpen
    -Math.max(0,S.debt/S.pib-.9)*4-Math.max(0,S.infl-8)*.18+S.growthShock+priv*.12+tb+stk.dg+(S.mining-40)*.01*S.reserves/100+.6*(S.wfg-.4)-clamp((70-S.cred)*.008,-.2,.5)+bcx.dg+rnd(-.6,.6);
  S.growth=clamp(g,-6,9);S.growthShock=0;S.pib*=1+S.growth/100;
  S.ind+=(S.idx.ind-NEU)*.05+tarDev()*.06+(S.idx.infra-NEU)*.03+(S.idx.educ-NEU)*.02-.8;
  S.regions.forEach(r=>{r.dev+=(S.idx.infra-NEU)*.03+(S.idx.educ-NEU)*.02+rnd(-.4,.4);r.ind+=(S.ind-40)*.02});
  S.unemp+=((9+fx.unemp-S.growth*.9+(50-S.ind)*.03)-S.unemp)*.6;
  S.infl+=(4+fx.infl+stk.infl+tarDev()*.03+(S.growth>5?.8:0)+bcx.di-S.infl)*.25;
  S.reserves=Math.max(0,S.reserves-S.mining*.06);
  const W={previd:4.5,saude:4,educ:2,assist:3,seg:1.5,infra:1,pessoal:1.5};let eff=0;for(const k in W)eff+=W[k]*(clamp(rat[k],0,1.4)-1);
  const d=S.growth*1.1-(S.unemp-8)*.7-(S.infl-5)*.7-2.9+eff-S.excess*25
    +fx.pop-S.scandal*.04-Math.max(0,S.mining-60)*.025*clamp((100-S.idx.amb)/33,.3,3);
  S.pop+=d*.45;
  S.elite+=fx.elite+stk.elite+priv*.1-(S.royalty-.15)*5+(50-S.elite)*.04;
  S.mil+=(rat.def-1)*3.5+(rat.seg-1)*1.5-.4+(S.regime==='ditadura'?-.4:0);
  S.funds+=2+S.elite*.08;
  S.scandal*=.94;
  S.monarch.age++;
  S.year++;clampAll();trade();S.snap=polSnap();S.undo=[];
  S.pibHist.push(S.pib);S.popHist.push(S.pop);
  S.parties.forEach(p=>{if(!p.player){p.rel=clamp(p.rel-(inCoal(p)?2:3),0,100);if(inCoal(p)&&p.rel<22){S.coalition=S.coalition.filter(x=>x!==p.id);addLog(`O ${p.sigla} deixou a base aliada.`,'bad')}}});
  const minMsgs=ministersYear(rat);
  const st=demStats();recordSeries(rev,primBiYear);
  const rep={kind:'rel',titulo:`Ano ${S.year-1} encerrado`,rows:[
    ['PIB',`${f0(S.pib)} bi`,S.growth],['Saldo do governo',`${sg(balance,0)} bi`,balance],['Popularidade',`${f0(S.pop)}%`,S.pop-prev.pop],
    ['Desemprego',`${f1(S.unemp)}%`,-(S.unemp-prev.unemp)],['Inflação',`${f1(S.infl)}%`,-(S.infl-prev.infl)],['Dívida',`${f0(S.debt)} bi`,-(S.debt-prev.debt)],
    ['População',`${f1(st.tot)} mi`,st.tot-prev.tot],['Mortes por falta de serviços',`${f0(S.excess*1000)} mil`,-S.excess*100]]};
  modal(rep);
  if(minMsgs.length)modal({kind:'texto',ic:'papel',titulo:'Mudança no gabinete',txt:minMsgs.join(' ')});
  genProblems().forEach(ev=>modal({kind:'evento',ev}));
  // eventos
  // escândalo
  if(S.scandal>35&&Math.random()<(S.scandal-30)/100){
    S.pop-=8;S.scandal*=.5;S.camp=Math.max(0,S.camp-1);clampAll();
    addLog('Operação da Polícia Federal prendeu aliados do governo.','bad');
    modal({kind:'texto',ic:'papel',titulo:'Operação da Polícia Federal',txt:'Mandados de busca em gabinetes e prisões de operadores do esquema. A popularidade caiu 8 pontos e o escândalo vai pesar na próxima eleição.'});
  }
  // eleições
  const rg=R();
  if(S.regime==='parlamentarismo'&&coalSeats()<51){
    if(Math.random()<.6){govFall(`a coalizão ficou com só ${coalSeats()} cadeiras e o Parlamento aprovou um voto de desconfiança`)}
    else addLog(`Sua coalizão tem apenas ${coalSeats()} cadeiras. Corre risco de voto de desconfiança.`,'bad');
  }
  if(S.regime==='monarquia'&&S.monarch.age>=70&&Math.random()<(S.monarch.age-68)*.1)succession();
  crises();
  if(!S.over){S.pop=clamp(S.pop,0,100);drawBills();
    if(S.year>=2046&&!S.won){S.won=true;modal({kind:'fim',titulo:'Fim de duas décadas no poder'})}}
  clampAll();
}
function succession(){
  const q=rnd(20,90)|0;const old=S.monarch.age;
  S.monarch={age:rnd(25,45)|0,q};
  const eff=(q-50)*.2;S.pop+=eff;S.elite+=eff;clampAll();
  addLog(`O monarca morreu aos ${old} anos. Herdeiro de qualidade ${q}.`,q>=50?'good':'bad');
  modal({kind:'texto',ic:'coroa',titulo:'O rei morreu. Viva o rei!',txt:`O herdeiro sobe ao trono com ${S.monarch.age} anos. ${q>=60?'É popular entre a nobreza e o povo.':q<=40?'É visto como fraco e a corte murmura.':'Assume sem grandes surpresas.'}`});
}
function election(early){
  const rg=R();const prevSeats={};S.parties.forEach(p=>prevSeats[p.id]=p.seats);
  const aris=S.regime==='aristocracia';
  const gov=S.parties[0];const popW=popRegional();
  const w=S.parties.map(p=>{
    let x=14+p.seats*.3+rnd(-3,3);
    if(p.player){x+=((aris?S.elite:popW)-50)*.35-S.scandal*.15+S.camp*3}
    else{
      const dist=Math.abs(p.ideo-gov.ideo)/100;
      x+=(50-(aris?S.elite:popW))*.12*dist+(inCoal(p)?-1:1)*1.5;
      if(aris&&p.ideo>0)x+=S.elite/10;
    }
    return Math.max(2,x);
  });
  const sum=w.reduce((a,b)=>a+b,0);
  let seats=w.map(x=>Math.floor(x/sum*100));
  let rest=100-seats.reduce((a,b)=>a+b,0);
  const order=w.map((x,i)=>[x/sum*100-Math.floor(x/sum*100),i]).sort((a,b)=>b[0]-a[0]);
  for(let i=0;rest>0;i++,rest--)seats[order[i%order.length][1]]++;
  S.parties.forEach((p,i)=>p.seats=seats[i]);
  S.lastElection=S.year;S.camp=0;
  autoFixCoalition();
  addLog(`Eleição ${aris?'das casas':''}: seu partido ficou com ${S.parties[0].seats} cadeiras.`,'e');
  modal({kind:'eleicao',titulo:aris?'Redistribuição das casas':early?'Eleição antecipada':'Eleição geral',prev:prevSeats});
}
function autoFixCoalition(){
  S.coalition=S.coalition.filter(id=>partyById(id));
  if(!S.coalition.includes('p0'))S.coalition.unshift('p0');
  if(coalSeats()<51){
    const pl=S.parties[0];
    const rest=S.parties.slice(1).filter(p=>!inCoal(p)&&p.rel>=30).sort((a,b)=>Math.abs(a.ideo-pl.ideo)-Math.abs(b.ideo-pl.ideo));
    for(const p of rest){if(coalSeats()>=51)break;S.coalition.push(p.id)}
  }
}
function crises(){
  if(S.over)return;
  S.lowPop=S.pop<18?S.lowPop+1:0;
  const gameOver=(t,x)=>{S.over=true;addLog(t,'bad');modal({kind:'fim',over:true,titulo:t,txt:x})};
  if(S.debt/S.pib>1.8)return gameOver('Calote da dívida','Credores cortaram o país do mercado. O governo caiu em meio a saques e colapso da moeda.');
  const clima=S.grp?climaAtual():50;
  if(S.pop<30||clima<38)S.revolta=(S.revolta||0)+Math.max(0,30-S.pop)*1.1+Math.max(0,42-clima)*.9+(S.unemp>12?4:0)+(S.infl>12?4:0);else S.revolta=Math.max(0,(S.revolta||0)-12);
  S.revolta=clamp(S.revolta,0,140);
  if(S.revolta>=100){
    if(S.mil>=62&&(S.repr||0)<2){S.repr=(S.repr||0)+1;S.revolta=45;S.pop=clamp(S.pop-5,0,100);S.auth=clamp((S.auth||50)+10,0,100);ideoAct(6,'Reprimiu protestos com o Exército');S.toast='Multidões tomaram as ruas. O Exército reprimiu os protestos, com mortos e feridos. A ordem voltou, mas o custo político foi enorme.';addLog('Protestos foram reprimidos pelo Exército: a revolta cai, mas o povo não esquece.','bad');if(S.feed)postNews('Protestos reprimidos com violência: mortos e feridos em várias capitais.',-1,'Notícia')}
    else return gameOver('A população tomou o poder','As multidões cercaram o palácio e os quartéis se recusaram a reprimir. Um governo popular provisório assumiu e convocou uma constituinte. Seu mandato acabou nas ruas.');
  }
  const rk=riscos();
  if(Math.random()*100<rk.golpe*.6&&!(S.regime==='ditadura'&&S.mil>=15&&Math.random()<.5)){
    return gameOver(S.regime==='ditadura'?'Golpe de palácio':'Golpe militar','Os generais cercaram o palácio e o Congresso de madrugada. Você foi destituído e preso, e uma junta assumiu o poder. O jogo acabou para você.');
  }
  if(S.regime==='ditadura'&&S.mil<15)return gameOver('Golpe de palácio','Os generais prenderam você de madrugada. Um novo ditador assume.');
  if(S.regime==='aristocracia'&&S.elite<18)return gameOver('Deposto pelas casas','As grandes famílias retiraram seu mandato no Senado.');
  if(S.lowPop>=3&&S.mil<35)return gameOver('Deposto pelo povo','Com as ruas tomadas e sem apoio militar, você fugiu do país.');
  if(S.lowPop>=2&&S.regime!=='parlamentarismo'&&S.regime!=='presidencialismo'){
    applyRegime('parlamentarismo');S.pop=35;addLog('Revolução popular derrubou o regime e instaurou o parlamentarismo.','bad');
    modal({kind:'regime',key:'parlamentarismo',titulo:'Revolução popular',txt:'Greves, marchas e quartéis divididos forçaram uma constituinte. O país vira parlamentarista e você disputa a primeira eleição.'});election(true);return;
  }
  if(S.regime==='monarquia'&&S.elite<20){
    applyRegime('aristocracia');addLog('A nobreza limitou o rei: nasce a aristocracia.','bad');
    modal({kind:'regime',key:'aristocracia',titulo:'Revolta dos nobres',txt:'Os duques e condes se uniram, tomaram o conselho e transformaram a coroa em figura decorativa.'});
  }
}
// ===== Problemas gerados pelos dados =====
const f2=n=>(Math.round(n*100)/100).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});
function draftPEC(txt){S.pecDraft=txt;S.tab='cong'}
const PROBLEMAS=[
 {id:'arc',cond:()=>S.arc.on&&primBi()>S.spendLimit*1.005,build:()=>{const m=minOf('faz');return{ic:'moeda',t:'Fazenda: o orçamento estoura o arcabouço',
  txt:`${m.nome} avisa que o limite de despesa deste ano é ${f0(S.spendLimit)} bi (${f2(limitPct())}% do PIB) e o orçamento prevê ${f0(primBi())} bi. Passar do limite derruba a credibilidade, encarece os juros e dá base para processo por responsabilidade fiscal.`,
  op:[{t:'Cortar o excesso de todas as áreas, proporcionalmente',f:()=>{const fct=S.spendLimit/primBi();CATS.forEach(c=>{S.budget[c.k]=Math.round(S.budget[c.k]*fct*20)/20});S.pop-=2;S.elite+=1}},
      {t:'Estourar o limite mesmo assim',f:()=>{}},
      {t:'Propor PEC para revogar o arcabouço',f:()=>draftPEC('Revogar o arcabouço fiscal')}]}}},
 {id:'previd',cond:()=>ratioOf('previd')<.93,build:()=>{const st=demStats(),n=need('previd');return{ic:'moeda',t:'Fila e atraso nas aposentadorias',
  txt:`Os idosos (65+) já são ${f1(st.s65*100)}% da população. A previdência exigiria ${f1(n)}% do PIB, mas você paga ${f1(S.budget.previd)}%. Benefícios estão sendo cortados e atrasados.`,
  op:[{t:`Pagar tudo (${f1(n)}% do PIB)`,f:()=>{setBudget('previd',n)}},
      {t:'Propor PEC para elevar a idade mínima',f:()=>draftPEC('Elevar a idade mínima de aposentadoria e endurecer as regras da previdência')},
      {t:'Deixar a fila crescer',f:()=>{S.pop-=4}}]}}},
 {id:'saude',cond:()=>S.idx.saude<50,build:()=>({ic:'cruz',t:'Hospitais lotados',
  txt:`O índice de saúde caiu para ${f0(S.idx.saude)}. Faltam leitos e remédios, e a mortalidade já está ${f0((mortMods()[15]-1)*100)}% acima do normal entre idosos.`,
  op:[{t:'Verba emergencial (+0,3% do PIB na saúde)',f:()=>{setBudget('saude',S.budget.saude+.3)}},
      {t:'Contratar organizações sociais (saúde +6, elite +3)',f:()=>{S.idx.saude+=6;S.elite+=3;S.pop-=2}},
      {t:'Segurar os gastos',f:()=>{S.pop-=4;S.epi=1.08}}]})},
 {id:'educ',cond:()=>S.idx.educ<50,build:()=>({ic:'livro',t:'Evasão escolar em alta',
  txt:`A educação está com índice ${f0(S.idx.educ)}. Escolas sem professor e jovens largando os estudos pressionam desemprego e criminalidade.`,
  op:[{t:'Reforçar a educação (+0,2% do PIB)',f:()=>{setBudget('educ',S.budget.educ+.2)}},
      {t:'Programa de bolsa para ficar na escola (-15 bi)',f:()=>{S.treasury-=15;S.idx.educ+=5;S.pop+=2}},
      {t:'Ignorar',f:()=>{S.pop-=3;S.unemp+=.4}}]})},
 {id:'idoso',cond:()=>{const s=demStats().s65;return s>.125&&!(S.cool.idoso2&&s<.14)},build:()=>{const st=demStats();return{ic:'queda',t:'O país está envelhecendo',
  txt:`Os idosos chegaram a ${f1(st.s65*100)}% da população e a idade mediana é ${f1(st.med)} anos. A taxa de fecundidade está em ${f2(tfr())} filhos por mulher. Haverá menos gente trabalhando para sustentar mais aposentados.`,
  op:[{t:'Incentivar a natalidade (-12 bi, fecundidade +10%)',f:()=>{S.treasury-=12;S.reform.natal=Math.min(1.4,S.reform.natal+.1)}},
      {t:'Atrair 120 mil imigrantes jovens por ano',f:()=>{S.reform.imig+=120;S.pop-=3;S.elite+=2}},
      {t:'Esperar para ver',f:()=>{}}]}}},
 {id:'jovem',cond:()=>S.unemp>11.5,build:()=>({ic:'punho',t:'Desemprego entre os jovens',
  txt:`O desemprego chegou a ${f1(S.unemp)}%. Jovens sem trabalho lotam as ruas e pressionam o governo.`,
  op:[{t:'Programa Jovem Aprendiz (-20 bi)',f:()=>{S.treasury-=20;S.unemp-=1;S.pop+=2}},
      {t:'Cortar encargos de contratação (carga -2)',f:()=>{S.tx.folha=clamp(S.tx.folha-2,0,40);S.elite+=2}},
      {t:'Ignorar',f:()=>{S.pop-=4;S.scandal+=3}}]})},
 {id:'infl',cond:()=>S.infl>9,build:()=>({ic:'queda',t:'Inflação fora de controle',
  txt:`Os preços sobem ${f1(S.infl)}% ao ano e o povo sente no mercado.`,
  op:[{t:'Subir os juros',f:()=>{S.infl=Math.max(1,S.infl-2.2);S.growthShock-=.8;S.elite+=2}},
      {t:'Tabelar preços',f:()=>{S.infl-=1.5;S.ind-=2;S.pop+=1;S.elite-=3}},
      {t:'Deixar correr',f:()=>{S.pop-=3}}]})},
 {id:'divida',cond:()=>S.debt/S.pib>.95,build:()=>({ic:'queda',t:'Agência rebaixa a nota do país',
  txt:`A dívida chegou a ${f0(S.debt/S.pib*100)}% do PIB e o custo de rolagem sobe.`,
  op:[{t:'Ajuste fiscal: cortar infraestrutura e servidores em 10%',f:()=>{setBudget('infra',S.budget.infra*.9);setBudget('pessoal',S.budget.pessoal*.9);S.pop-=3;S.elite+=3}},
      {t:'Vender uma estatal',f:()=>{const c=S.companies.find(c=>!c.priv);if(c)privatizar(c.id);else S.pop-=2}},
      {t:'Ignorar o mercado',f:()=>{S.infl+=1}}]})},
 {id:'mortes',cond:()=>S.excess>.06,build:()=>({ic:'cruz',t:'Mortes por falta de serviços',
  txt:`Estima-se que ${f0(S.excess*1000)} mil pessoas morreram a mais no ano por falta de saúde, renda ou segurança. Jornais cobram o governo.`,
  op:[{t:'Plano emergencial de saúde (-30 bi, saúde +10)',f:()=>{S.treasury-=30;S.idx.saude+=10;S.pop+=2}},
      {t:'Criticar os números',f:()=>{S.pop-=3;S.scandal+=3}}]})},
 {id:'violencia',cond:()=>S.idx.seg<48,build:()=>({ic:'punho',t:'Onda de violência',
  txt:`O índice de segurança caiu para ${f0(S.idx.seg)}. Homicídios entre jovens de 15 a 34 anos disparam.`,
  op:[{t:'Reforçar a polícia (+0,1% do PIB)',f:()=>{setBudget('seg',S.budget.seg+.1)}},
      {t:'Intervenção militar nas ruas',f:()=>{S.mil+=5;S.pop-=2;S.idx.seg+=5}},
      {t:'Esperar',f:()=>{S.pop-=3}}]})},
 {id:'bonus',cond:()=>{const st=demStats();return st.wa/st.tot>.69&&S.wfg>.3&&S.year<2036},build:()=>({ic:'moeda',t:'Janela do bônus demográfico',
  txt:`Há muita gente em idade de trabalhar e poucos dependentes. Essa janela não dura para sempre.`,
  op:[{t:'Investir em educação técnica e indústria (+0,2% em cada)',f:()=>{setBudget('educ',S.budget.educ+.2);setBudget('ind',S.budget.ind+.2);S.growthShock+=.6}},
      {t:'Poupar o dinheiro (+25 bi)',f:()=>{S.treasury+=25}}]})},
 {id:'greve',cond:()=>ratioOf('pessoal')<.8,build:()=>({ic:'punho',t:'Greve dos servidores',
  txt:`Salários defasados e serviços sem gente. Escolas, hospitais e fiscais cruzam os braços.`,
  op:[{t:'Dar reajuste (+0,2% do PIB)',f:()=>{setBudget('pessoal',S.budget.pessoal+.2)}},
      {t:'Propor reforma administrativa (PEC)',f:()=>draftPEC('Reforma administrativa do funcionalismo público')},
      {t:'Cortar o ponto dos grevistas',f:()=>{S.pop-=3;S.mil+=2}}]})},
 {id:'piso',cond:()=>Object.keys(S.floors).some(k=>S.floors[k]>0&&S.budget[k]<S.floors[k]),build:()=>{const k=Object.keys(S.floors).find(k=>S.floors[k]>0&&S.budget[k]<S.floors[k]);const n=CATS.find(c=>c.k===k).nome;return{ic:'papel',t:'STF intima o governo',
  txt:`${n} está abaixo do piso constitucional de ${f1(S.floors[k])}% do PIB. O Supremo exige que a verba volte ao mínimo.`,
  op:[{t:'Cumprir a decisão',f:()=>{S.budget[k]=S.floors[k]}},
      {t:'Propor PEC para revogar o piso',f:()=>draftPEC(`Revogar o piso constitucional da ${k==='saude'?'saúde':'educação'}`)},
      {t:'Desafiar o Supremo',f:()=>{S.scandal+=10;S.elite-=3}}]}}}
];
function genProblems(){
  const out=[];
  for(const p of PROBLEMAS){
    if(out.length>=2)break;
    if(S.cool[p.id]&&S.year-S.cool[p.id]<4)continue;
    let ok=false;try{ok=p.cond()}catch(e){}
    if(ok){S.cool[p.id]=S.year;out.push(p.build())}
  }
  return out.concat(genRequests(3-out.length));
}

// ===== PEC: análise de texto livre =====
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
const UPRE=/aument|elev|ampli|endurec|subir|criar|cria|instit|expand|reforc/,DOWN=/reduz|diminu|baix|cort|isen|acab|extin|revog|fim d|elimin|retir/;
function dirOf(t){const u=t.search(UPRE),d=t.search(DOWN);if(u<0&&d<0)return 0;if(u<0)return -1;if(d<0)return 1;return u<d?1:-1}
function analisarPEC(txt){
  const t=norm(txt),P=[],has=r=>r.test(t),dir=dirOf(t);
  const add=(tt,ideo,nota,ef)=>P.push({t:tt,ideo,nota,ef});
  if(has(/aposentad|previdenc|idade minima/)){
    const gen=has(/antecip|reduz\w* a idade|baix\w* a idade|diminu\w* a idade|ampli\w* (os )?benef|aument\w* (os )?benef/),hard=has(/elev\w* a idade|aument\w* a idade|endurec|reform/);
    if(!gen||hard)add('Elevar a idade mínima e endurecer regras de aposentadoria',45,'Reduz a demanda da previdência em cerca de 12%. Impopular entre idosos e trabalhadores.',()=>{S.reform.prev=Math.min(.35,S.reform.prev+.12);S.pop-=6;S.elite+=4});
    else add('Antecipar aposentadorias e ampliar benefícios',-45,'Aumenta a demanda da previdência em cerca de 10%. Popular, mas caro.',()=>{S.reform.prev=Math.max(-.25,S.reform.prev-.10);S.pop+=5;S.elite-=3});
  }
  if(has(/imposto|tribut|aliquota|carga/)){
    if(has(/rico|fortuna|progressiv|lucro|dividendo/))add('Tributar grandes fortunas e lucros (imposto sobre fortunas de 0,5% e dividendos +5 pontos)',-65,'Arrecada mais e a elite reage mal.',()=>{S.tx.igf=clamp(S.tx.igf+.5,0,2);S.tx.div=clamp(S.tx.div+5,0,35);S.tx.minHigh=clamp(S.tx.minHigh+3,0,20);S.elite-=8;S.pop+=2});
    else if(dir>0)add('Aumentar a carga tributária (+4 pontos)',-40,'Mais receita, menos crescimento e menos apoio da elite.',()=>{taxShift(4);S.pop-=2;S.elite-=6});
    else if(dir===0)add('Reforma tributária simplificadora',10,'Sem mexer na carga total, simplifica impostos e dá um pequeno ganho de crescimento.',()=>{S.growthShock+=.4;S.elite+=2});
    else add('Reduzir a carga tributária (-4 pontos)',50,'Menos receita, mais apoio da elite e crescimento.',()=>{taxShift(-4);S.elite+=5;S.pop+=2});
  }
  if(has(/teto de gasto|limite de gasto|ancora fiscal|limitar (os )?gastos/)){
    if(has(/revog|extin|fim do teto|acabar/))add('Revogar o teto de gastos',-40,'Libera o orçamento, mas o mercado desconfia.',()=>{S.teto=0;S.elite-=3});
    else add('Criar um teto para a despesa primária',55,'Trava os gastos federais no nível atual. Agrada o mercado, impede aumentos.',()=>{S.teto=Math.round(primaryPct()*10)/10;S.elite+=4;S.pop-=2});
  }
  if(has(/piso|minimo constitucional|vincula/)&&has(/saude|educa/)){
    const k=has(/saude/)?'saude':'educ';const num=t.match(/(\d+(?:[.,]\d+)?) ?%/);
    if(has(/revog|extin|acab|elimin|fim d/))add(`Revogar o piso constitucional da ${k==='saude'?'saúde':'educação'}`,40,'Libera cortes na área. Efeito imediato nas contas.',()=>{S.floors[k]=0;S.pop-=2});
    else{const v=num?clamp(parseFloat(num[1].replace(',','.')),0.1,6):+(S.floors[k]||S.budget[k])+.3;
      add(`Fixar piso de ${f1(v)}% do PIB para ${k==='saude'?'saúde':'educação'}`,-30,'Obriga governos futuros a gastar ao menos esse valor.',()=>{S.floors[k]=v;if(S.budget[k]<v)S.budget[k]=v})}
  }else if(has(/saude|sus/)&&dir>0)add('Ampliar o SUS (+0,3% do PIB)',-35,'Aumenta a verba da saúde de imediato.',()=>setBudget('saude',S.budget.saude+.3));
  else if(has(/educa|escola|ensino/)&&dir>0)add('Ampliar a educação (+0,2% do PIB)',-30,'Aumenta a verba da educação de imediato.',()=>setBudget('educ',S.budget.educ+.2));
  if(has(/mandato/)&&has(/(\d+) ?anos?/)){const n=clamp(+t.match(/(\d+) ?anos?/)[1],2,8);
    add(`Mandatos de ${n} anos`,n>4?25:-15,'Muda o intervalo entre as eleições.',()=>{S.term=n});}
  if(has(/reeleic/)&&has(/proib|vedar|fim|acab|sem|extin/))add('Proibir a reeleição',-20,'Reduz o clima de escândalo e agrada o povo.',()=>{S.scandal=Math.max(0,S.scandal-6);S.pop+=3});
  const alvo=has(/presidencial/)?'presidencialismo':has(/parlament/)?'parlamentarismo':has(/monarqu/)?'monarquia':has(/ditadur|regime militar|governo militar/)?'ditadura':has(/aristocr/)?'aristocracia':null;
  if(alvo&&alvo!==S.regime&&has(/regime|adot|instit|mud|troc|convert|implant|transform|sistema|passar/))
    add(`Mudar o regime para ${REGIMES[alvo].nome}`,{presidencialismo:0,parlamentarismo:0,monarquia:70,ditadura:90,aristocracia:80}[alvo],'Redefine as regras do poder.',()=>{applyRegime(alvo);addLog(`PEC mudou o regime para ${REGIMES[alvo].nome}.`,'e');modal({kind:'regime',key:alvo,titulo:`Novo regime: ${REGIMES[alvo].nome}`,txt:`A emenda constitucional foi promulgada. ${REGIMES[alvo].desc}`})});
  if(has(/servidor|funcionalismo|reforma administrativa/))add('Reforma administrativa do funcionalismo',40,'Reduz a demanda de gasto com pessoal em 15%. Gera protestos.',()=>{S.reform.adm=Math.min(.3,S.reform.adm+.15);S.pop-=2;S.elite+=3});
  [['petro','petro'],['ferro','ferrovia'],['banco','banco do povo'],['energ','energia'],['vale','vale|miner']].forEach(([id,rx])=>{
    if(new RegExp(rx).test(t)&&has(/privatiz|vend/))add(`Privatizar a empresa (${S.companies.find(c=>c.id===id).nome})`,60,'Entra caixa agora e some o lucro futuro.',()=>privatizar(id));
    else if(new RegExp(rx).test(t)&&has(/estatiz|nacionaliz|reestatiz/))add(`Reestatizar (${S.companies.find(c=>c.id===id).nome})`,-55,'Custa 30% a mais que o valor de venda.',()=>estatizar(id));
  });
  if(has(/natalid|incentiv.*filh|licenca.*(matern|patern)|auxilio.*(filh|bebe)/))add('Política de incentivo à natalidade',-10,'Aumenta a fecundidade em 10% e custa 12 bi.',()=>{S.treasury-=12;S.reform.natal=Math.min(1.4,S.reform.natal+.1);S.pop+=2});
  if(has(/imigra/)){
    if(has(/restring|proib|bloque|fech/))add('Restringir a imigração',55,'Zera a entrada anual de imigrantes.',()=>{S.reform.imig=0;S.pop+=1});
    else add('Abrir a imigração (+120 mil jovens por ano)',-25,'Rejuvenesce a população e aumenta a força de trabalho.',()=>{S.reform.imig+=120;S.pop-=2});
  }
  if(has(/banco central|autonomia/))add('Autonomia do Banco Central',50,'Derruba a inflação e agrada o mercado.',()=>{S.infl=Math.max(1,S.infl-1.5);S.elite+=4});
  if(has(/meio ambiente|desmat|amazon|mineracao/)&&has(/proib|limit|prote|restring|conserv/))add('Limitar a mineração e proteger biomas',-40,'Teto de 50% na extração e mais proteção ambiental.',()=>{S.mining=Math.min(S.mining,50);S.idx.amb+=8;S.ind-=1;S.pop+=2});
  if(has(/arcabouco|regra fiscal/)){
    if(has(/revog|extin|acab|elimin|fim d|suspen/))add('Revogar o arcabouço fiscal',-45,'Sem regra de despesa o gasto fica livre, mas o mercado perde a âncora.',()=>{S.arc.on=false;S.elite-=2;S.pop+=1});
    else add('Instituir (ou restabelecer) o arcabouço fiscal',50,'Limita o crescimento real da despesa a 70% do da receita, entre 0,6% e 2,5% ao ano.',()=>{S.arc.on=true;S.cred=clamp(S.cred+8,0,100);S.elite+=3});
  }
  const ideo=P.length?P.reduce((a,p)=>a+p.ideo,0)/P.length:0;
  return{txt,provs:P,ideo,status:'analisada',r1:null,r2:null,pec:true};
}
function pecBill(n){return{id:'pec'+n,ideo:S.pec.ideo,pec:true}}
function pecNoise(){S.parties.forEach(p=>{p.noise.pec1=rnd(-9,9);p.noise.pec2=rnd(-9,9)})}
function pecAnalyze(){
  const txt=(S.pecDraft||'').trim();if(txt.length<8){S.toast='Descreva a PEC com pelo menos uma frase.';return}
  if(S.pecYear===S.year){S.toast='Só dá para tramitar uma PEC por ano.';return}
  S.pec=analisarPEC(txt);pecNoise();
}
function pecEnact(){
  S.pec.provs.forEach(p=>p.ef());S.pec.status='promulgada';S.pecYear=S.year;ideoPEC(S.pec);
  addLog(`PEC promulgada: ${S.pec.provs.map(p=>p.t).join('; ')}.`,'good');clampAll();
}
function pecVote(){
  const e=S.pec;if(!e||e.status!=='analisada'||!e.provs.length||S.pecYear===S.year)return;
  const count=n=>{let y=0;S.parties.forEach(p=>{y+=Math.round(p.seats*voteShare(p,pecBill(n)))});return y};
  e.r1=count(1);S.pecYear=S.year;
  if(e.r1<60){e.status='rejeitada';addLog(`PEC rejeitada na Câmara: ${e.r1} votos, eram necessários 60.`,'bad');return}
  e.r2=count(2);
  if(e.r2<60){e.status='rejeitada';addLog(`PEC rejeitada no Senado: ${e.r2} votos, eram necessários 60.`,'bad');return}
  pecEnact();
}
function pecDecree(){
  const e=S.pec;if(!e||e.status!=='rejeitada')return;
  if(S.regime==='ditadura'){S.pop-=5;S.mil+=2}else if(S.regime==='monarquia'){S.elite-=8;S.pop-=2}else return;
  pecEnact();e.status='decretada';
}
// ===== Secretários, arcabouço fiscal, projeção e comparação com o Brasil real =====
const NOMES=[['Marcos Tavares','m'],['Helena Duarte','f'],['Ricardo Albuquerque','m'],['Patrícia Lemos','f'],['Otávio Brandão','m'],['Luciana Farias','f'],['Gustavo Peixoto','m'],['Renata Siqueira','f'],['Fábio Carneiro','m'],['Mônica Teixeira','f'],['Eduardo Vasconcelos','m'],['Cláudia Nogueira','f'],['Alberto Furtado','m'],['Simone Barreto','f'],['Paulo Medeiros','m'],['Vera Magalhães','f'],['Rodrigo Pontes','m'],['Telma Cavalcanti','f'],['Bruno Aragão','m'],['Sônia Valadares','f']];
const CARGO_BASE={previd:'da Previdência',pessoal:'de Gestão e Servidores',assist:'de Assistência Social',saude:'de Saúde',educ:'de Educação',def:'de Defesa',seg:'de Segurança',infra:'de Infraestrutura',ind:'de Indústria e Ciência',amb:'do Meio Ambiente',faz:'da Fazenda'};
const PARTIDO_INI={previd:'cd',pessoal:'cd',assist:'pta',saude:'fv',educ:'pta',def:'mon',seg:'mon',infra:'al',ind:'al',amb:'fv',faz:'al'};
const ARCTARGET=[.25,.5,1,1];
const cargoOf=m=>`${m.g==='f'?'Secretária':'Secretário'} ${CARGO_BASE[m.k]}`;
function newMinister(k,party){
  const used=(S.mins||[]).map(m=>m.nome);
  const pool=NOMES.filter(n=>!used.includes(n[0]));const n=pick(pool.length?pool:NOMES);
  return{k,nome:n[0],g:n[1],party,comp:rnd(45,92)|0,satisf:58,lastReq:-9};
}
function initCabinet(){
  S.mins=[];Object.keys(PARTIDO_INI).forEach(k=>S.mins.push(newMinister(k,PARTIDO_INI[k])));
  S.arc={on:true};S.cred=70;S.arcSlow=false;S.arcViol=0;
  S.prevPrimary=S.pib*primaryPct()/100;S.revPrev=0;S.spendLimit=S.prevPrimary*1.014;
}
const minOf=k=>S.mins.find(m=>m.k===k);
const effOf=k=>{const m=minOf(k);return m?.9+.2*m.comp/100:1};
const reqPct=k=>{const m=minOf(k);return need(k)*(1+clamp((72-m.comp)/160,0,.25))};
const credPrem=()=>clamp((70-S.cred)*.0004,-.006,.015);
const limitPct=()=>S.spendLimit/S.pib*100;
const primBi=()=>S.pib*primaryPct()/100;

function arcEvaluate(rev,prim,resultPct){
  const msgs=[];
  if(S.arc.on){
    const over=prim-S.spendLimit;
    if(over>S.spendLimit*.005){
      const pct=over/S.spendLimit*100;
      S.cred=clamp(S.cred-Math.min(10,1.5+pct*2.5),0,100);S.elite-=1.5;S.scandal+=3;S.arcViol++;
      msgs.push(`Arcabouço fiscal estourado em ${f0(over)} bi (${f1(pct)}% acima do limite). Credibilidade cai.`);
    }else S.cred=clamp(S.cred+2,0,100);
    const tgt=ARCTARGET[clamp(S.year-2026,0,3)];
    if(resultPct<tgt-.25){S.cred=clamp(S.cred-3,0,100);S.arcSlow=true;msgs.push(`Meta de resultado primário (${f2(tgt)}% do PIB) descumprida: no próximo ano o limite de despesa cresce só 50% da receita.`)}
    else if(resultPct>tgt+.25)S.arcSlow=false;
    const rg=S.revPrev>0?(rev/S.revPrev-1)*100:2;
    const g=clamp((S.arcSlow?.5:.7)*rg,.6,2.5);
    S.spendLimit=prim*(1+g/100);
  }else{
    S.cred=clamp(S.cred+(50-S.cred)*.05,0,100);S.spendLimit=prim*1.025;
  }
  S.prevPrimary=prim;S.revPrev=rev;
  msgs.forEach(t=>addLog(t,'bad'));
}
function ministersYear(rat){
  const msgs=[];
  S.mins.forEach(m=>{
    if(m.k==='faz'){m.satisf=clamp(m.satisf+(S.cred-60)*.08-(S.arcViol>0&&S.year%1===0?0:0),0,100)}
    else{const r=rat[m.k]??1;m.satisf=clamp(m.satisf+(clamp(r,0,1.3)-.97)*20-(m.satisf-60)*.05,0,100)}
    const p=partyById(m.party);if(p&&!p.player)p.rel=clamp(p.rel+(m.satisf-50)*.03,0,100);
  });
  S.mins.forEach((m,i)=>{
    if(m.satisf<18){
      const old=m,np=newMinister(m.k,m.party);S.mins[i]=np;
      const p=partyById(m.party);if(p&&!p.player)p.rel=clamp(p.rel-8,0,100);
      S.scandal+=3;if(m.k==='faz')S.cred=clamp(S.cred-8,0,100);
      addLog(`${cargoOf(old)} ${old.nome} pediu demissão em protesto. ${np.nome} assumiu.`,'bad');
      msgs.push(`${cargoOf(old)} ${old.nome} saiu batendo a porta. ${np.nome}, do mesmo partido, assume a pasta.`);
    }
  });
  return msgs;
}
function swapMinister(k,party){
  const m=minOf(k);if(!m||party===m.party)return;
  const po=partyById(m.party),pn=partyById(party);
  if(po&&!po.player)po.rel=clamp(po.rel-5,0,100);
  if(pn&&!pn.player)pn.rel=clamp(pn.rel+9,0,100);
  const i=S.mins.indexOf(m);S.mins[i]=newMinister(k,party);
  addLog(`${S.mins[i].nome} assumiu ${cargoOf(S.mins[i]).toLowerCase()} por indicação do ${pn.sigla}.`);
}

// ===== Projeção: "se nada mudar" =====
let _fc=null;
function getForecast(y=10){
  const key=[S.year,S.reform.prev,S.reform.natal,S.reform.imig,S.reform.adm,y].join('|');
  if(_fc&&_fc.key===key)return _fc.v;
  const sv={m:S.dem.m.slice(),f:S.dem.f.slice(),ft:S.fertTrend,epi:S.epi,b:S.births,d:S.deaths,e:S.excess,w:S.wfg,pib:S.pib,nh:S.noHist};
  S.noHist=true;
  for(let i=0;i<y;i++){demStep();S.pib*=1.02}
  const st=demStats(),needs={};CATS.forEach(c=>needs[c.k]=need(c.k));
  S.dem.m=sv.m;S.dem.f=sv.f;S.fertTrend=sv.ft;S.epi=sv.epi;S.births=sv.b;S.deaths=sv.d;S.excess=sv.e;S.wfg=sv.w;S.pib=sv.pib;S.noHist=sv.nh;
  const v={st,needs,year:S.year+y};_fc={key,v};return v;
}

// ===== Brasil real (referência) =====
// IBGE Projeção da População 2024: pico de 220,4 mi em 2041, 199,2 mi em 2070; fecundidade 1,57 (2023) e 1,44 em 2040;
// 60+: 15,6% (2023) e 37,8% (2070); expectativa de vida 76,6 (2024) e acima de 80 em 2042. Interpolação linear entre marcos.
const interp=(pts,x)=>{if(x<=pts[0][0])return pts[0][1];for(let i=1;i<pts.length;i++){if(x<=pts[i][0]){const[a,va]=pts[i-1],[b,vb]=pts[i];return va+(vb-va)*(x-a)/(b-a)}}return pts[pts.length-1][1]};
const brPop=y=>interp([[2022,203.1],[2041,220.4],[2070,199.2]],y);
const brS60=y=>interp([[2023,15.6],[2070,37.8]],y);
const brTfr=y=>interp([[2023,1.57],[2040,1.44]],y);
const brE0=y=>interp([[2024,76.6],[2042,80]],y);
// ===== Gabinete, comparação com o Brasil e projeção =====
const IC={previd:'moeda',pessoal:'papel',assist:'moeda',saude:'cruz',educ:'livro',def:'punho',seg:'punho',infra:'queda',ind:'moeda',amb:'sol'};
function genRequests(n){
  if(n<=0)return [];
  const c=[];
  CATS.forEach(cat=>{const m=minOf(cat.k);if(!m||S.year-m.lastReq<3)return;
    const req=reqPct(cat.k),gap=req-S.budget[cat.k],nd=need(cat.k);
    if(gap>.06*nd&&gap*S.pib/100>4)c.push({m,cat,req,gap,urg:gap/nd})});
  c.sort((a,b)=>b.urg-a.urg);
  return c.slice(0,n).map(buildRequest);
}
function buildRequest({m,cat,req,gap}){
  const k=cat.k,nd=need(k),fc=getForecast(10),b0=S.budget[k],bi=gap*S.pib/100;
  const done=fn=>()=>{m.lastReq=S.year;fn()};
  const donor=CATS.filter(d=>['infra','ind','def','seg','amb','pessoal'].includes(d.k)&&d.k!==k&&S.budget[d.k]>=gap+.1).sort((a,b)=>S.budget[b.k]-S.budget[a.k])[0];
  const over=Math.max(0,primBi()+bi-S.spendLimit);
  const op=[
    {t:`Atender o pedido (+${f0(bi)} bi${S.arc.on&&over>0?`, estoura o arcabouço em ${f0(over)} bi`:''})`,f:done(()=>{setBudget(k,req);m.satisf=clamp(m.satisf+10,0,100)})},
    {t:`Meio-termo (+${f0(bi/2)} bi)`,f:done(()=>{setBudget(k,b0+gap/2);m.satisf=clamp(m.satisf+2,0,100)})}];
  if(donor)op.push({t:`Remanejar de ${donor.nome} (gasto total igual)`,f:done(()=>{
    setBudget(k,req);S.budget[donor.k]=Math.max(0,Math.round((S.budget[donor.k]-gap)*20)/20);m.satisf=clamp(m.satisf+8,0,100);
    const dm=minOf(donor.k);if(dm){dm.satisf=clamp(dm.satisf-9,0,100);const p=partyById(dm.party);if(p&&!p.player)p.rel=clamp(p.rel-3,0,100)}})});
  op.push({t:'Negar o pedido',f:done(()=>{m.satisf=clamp(m.satisf-12,0,100);const p=partyById(m.party);if(p&&!p.player)p.rel=clamp(p.rel-4,0,100)})});
  return{ic:IC[k],t:`${cargoOf(m)} pede reforço`,
    txt:`${m.nome} (${partyById(m.party).sigla}) apresenta um estudo técnico: hoje a pasta exigiria ${f2(nd)}% do PIB e você paga ${f2(b0)}%. Se nada mudar, em ${fc.year} serão ${f2(fc.needs[k])}%. O pedido é de ${f2(req)}% do PIB (+${f0(bi)} bi por ano).${m.comp<60?' Os números dele costumam vir inflados.':''}`,op};
}
function cmpChart(a,b,ca){
  const w=300,h=64,all=a.concat(b),mn=Math.min(...all),mx=Math.max(...all),rg=(mx-mn)||1,n=Math.max(a.length,2);
  const pt=(arr)=>arr.map((v,i)=>`${i/(n-1)*(w-8)+4},${h-4-((v-mn)/rg)*(h-8)}`).join(' ');
  const la=a[a.length-1];
  return `<svg viewBox="0 0 ${w} ${h}" width="100%" height="${h}" preserveAspectRatio="none" aria-hidden="true"><polyline points="${pt(b)}" fill="none" stroke="#e9f0ec" stroke-width="1.5" stroke-dasharray="4 3"/><polyline points="${pt(a)}" fill="none" stroke="${ca}" stroke-width="2.2"/></svg>`;
}
function povoCompare(){
  const n=S.demHist.length;const yrs=[...Array(n)].map((_,i)=>S.year-(n-1)+i);
  const bp=yrs.map(brPop),b60=yrs.map(brS60);
  return `<h2>Aurora × Brasil real</h2>
  <div class="panel"><p class="small mute" style="margin:0">População (milhões). Linha cheia: Aurora. Tracejada: Brasil, projeção do IBGE.</p>${cmpChart(S.demHist,bp,'#4f9bc9')}
  <p class="small mute" style="margin:8px 0 0">Idosos de 60 anos ou mais (% da população)</p>${cmpChart(S.s60Hist,b60,'#e3ab3c')}
  <p class="small mute" style="margin:8px 0 0">Referência do Brasil: pico de 220,4 mi em 2041 e 60+ de 15,6% (2023) para 37,8% (2070), com linha reta entre os marcos do IBGE.</p></div>`;
}
function povoFlow(){
  const st=demStats(),fc=getForecast(10);
  return `<h2>Fluxo do ano e projeção</h2><div class="panel small">
   <p><b class="up">+${f0(S.births*1000)} mil</b> nasceram · <b class="dn">-${f0(S.deaths*1000)} mil</b> morreram${S.reform.imig?` · <b class="up">+${f0(S.reform.imig)} mil</b> imigrantes`:''}. Quem tinha 4 anos passou para o grupo seguinte e os de 64 viraram idosos.</p>
   <p>Se nada mudar, em <b>${fc.year}</b> Aurora terá <b>${f1(fc.st.tot)} mi</b> de habitantes, <b>${f1(fc.st.s65*100)}%</b> com 65 anos ou mais e idade mediana de ${f1(fc.st.med)}. A previdência passará a exigir <b>${f2(fc.needs.previd)}%</b> do PIB (hoje ${f2(need('previd'))}%) e a saúde <b>${f2(fc.needs.saude)}%</b> (hoje ${f2(need('saude'))}%), e a educação cairá para ${f2(fc.needs.educ)}%.</p></div>`;
}
function viewGab(){
  const p=project(),prim=primaryPct(),jur=p.interest/S.pib*100,resto=Math.max(0,100-prim-jur);
  const pv=privBase(),segs=CATS.map(c=>({n:c.nome,v:S.budget[c.k],c:c.cor})).concat([{n:'Juros reais da dívida',v:jur,c:'#6b7580'}]).concat(SECT.map(s=>({n:s.n+' (privado)',v:resto*S.sec[s.k]/pv,c:s.c})));
  const resultado=(p.rev-p.spend)/S.pib*100,prima=(p.rev-primBi())/S.pib*100;
  const faz=minOf('faz'),over=primBi()-S.spendLimit,tgt=ARCTARGET[clamp(S.year-2026,0,3)];
  const st=demStats();
  const rows=[['Despesa primária da União','18,8% do PIB (2025)',f2(prim)+'%'],['Receita líquida','18,3% do PIB (2025)',f2(p.rev/S.pib*100)+'%'],['Resultado primário','-0,48% do PIB (2025)',(prima>=0?'+':'')+f2(prima)+'%'],
    ['Dívida bruta','78,7% do PIB (dez/2025)',f0(S.debt/S.pib*100)+'%'],[`População em ${S.year}`,f1(brPop(S.year))+' mi',f1(st.tot)+' mi'],['Idosos de 60+',f1(brS60(S.year))+'%',f1(grp(12,17)/st.tot*100)+'%'],
    ['Fecundidade',f2(brTfr(S.year)),f2(tfr())],['Expectativa de vida',f1(brE0(S.year))+' anos',f1(st.e0)+' anos']];
  return `<h2>Gabinete e orçamento</h2>
  <p class="small mute">Cada área tem um secretário, de um partido, que estuda a demanda e pede verba. O que sobra do PIB, depois do governo e dos juros, fica com o setor privado, repartido entre os setores reais do IBGE (veja a aba Economia). Tudo em valores reais.</p>
  <div class="seats" style="height:30px">${segs.map(s=>`<div style="width:${s.v}%;background:${s.c}" title="${s.n}: ${f2(s.v)}%"></div>`).join('')}</div>
  <div class="grid2 small" style="margin:6px 0">${segs.map(s=>`<div class="row" style="gap:6px;flex-wrap:nowrap"><span style="width:10px;height:10px;background:${s.c};border-radius:2px;flex:none"></span><span class="mute" style="flex:1">${s.n}</span><b class="mono">${f2(s.v)}%</b></div>`).join('')}</div>
  <div class="panel hi"><div class="grid2 mono small">
    <div>Despesa primária<br><b style="font-size:17px">${f2(prim)}%</b></div><div>Juros reais<br><b style="font-size:17px">${f2(jur)}%</b></div>
    <div>Receita<br><b style="font-size:17px">${f2(p.rev/S.pib*100)}%</b></div><div>Resultado nominal<br><b class="${resultado>=0?'up':'dn'}" style="font-size:17px">${resultado>=0?'+':''}${f2(resultado)}%</b></div></div>
   ${S.teto?`<p class="small" style="margin:8px 0 0"><span class="chip y">Teto de gastos: ${f1(S.teto)}% do PIB</span></p>`:''}
   ${undoBar()}</div>
  <h2>Arcabouço fiscal</h2>
  <div class="panel ${S.arc.on&&over>S.spendLimit*.005?'hi':''}"><div class="row" style="justify-content:space-between"><b>${cargoOf(faz)} ${faz.nome}</b><span class="chip ${S.arc.on?'g':'r'}">${S.arc.on?'Em vigor':'Revogado'}</span></div>
   ${meter('Confiança dele',faz.satisf,faz.satisf<35?'r':'g')}
   <p class="small mute">Regra inspirada na brasileira: a despesa real só pode crescer 70% do crescimento da receita, entre 0,6% e 2,5% ao ano, e o resultado primário tem meta. Mantendo a despesa como % do PIB, ela cresce mais que o limite com o tempo. Só uma PEC revoga a regra.</p>
   <div class="grid2 mono small"><div>Limite de despesa<br><b style="font-size:16px">${f0(S.spendLimit)} bi</b> (${f2(limitPct())}% do PIB)</div><div>Orçamento atual<br><b class="${S.arc.on&&over>S.spendLimit*.005?'dn':'up'}" style="font-size:16px">${f0(primBi())} bi</b> (${over>0?'+':''}${f0(over)} bi)</div>
    <div>Meta primária ${S.year}<br><b style="font-size:16px">${f2(tgt)}%</b></div><div>Previsto<br><b class="${prima>=tgt-.25?'up':'dn'}" style="font-size:16px">${prima>=0?'+':''}${f2(prima)}%</b></div></div>
   ${meter('Credibilidade do país',S.cred,S.cred<45?'r':'g')}
   <p class="small mute" style="margin:0">Juros ${S.cred<70?'+':''}${f2((70-S.cred)*.04)} ponto percentual por causa da credibilidade.${S.arcSlow?' Limite reduzido a 50% da receita por descumprir a meta.':''}</p></div>
  <h2>Secretários</h2>
  ${CATS.map(c=>{const m=minOf(c.k),v=S.budget[c.k],n=need(c.k),r=ratioOf(c.k),rq=reqPct(c.k),fl=S.floors[c.k],ix=c.idx?S.idx[c.idx]:null,fc=getForecast(10),pa=partyById(m.party);
   return `<div class="panel"><div class="party">${badge(pa,34)}<div><b>${m.nome}</b><div class="small mute">${cargoOf(m)} · ${pa.sigla} · competência ${m.comp}</div>${meter('Satisfação',m.satisf,m.satisf<30?'r':'g')}</div></div>
   <div class="row" style="justify-content:space-between;margin-top:8px"><b>${c.nome}</b><b class="mono" data-out>${f2(v)}% do PIB</b></div>
   <input type="range" min="0" max="${c.max}" step="0.05" value="${v}" data-range="bud:${c.k}" aria-label="${c.nome}">
   <div class="small mono mute">${f0(v*S.pib/100)} bi · estudo técnico ${f2(n)}% · pedido dele ${f2(rq)}% · em ${fc.year}: ${f2(fc.needs[c.k])}%</div>
   <div class="row" style="margin:6px 0">${ratioChip(r)}${fl?`<span class="chip ${v<fl?'r':''}">Piso constitucional ${f1(fl)}%</span>`:''}</div>
   ${ix!==null?meter('Qualidade do serviço',ix,ix<45?'r':'g'):''}
   <p class="small mute" style="margin:4px 0">${c.real}</p>
   ${r<.9?`<p class="small dn" style="margin:4px 0">${c.corte}</p>`:''}
   <div class="row"><button data-act="budNeed" data-arg="${c.k}">Seguir o estudo técnico</button><button class="bad" data-act="budZero" data-arg="${c.k}">Zerar</button>
   <select data-sel="swap:${c.k}" aria-label="Trocar secretário por indicação de partido"><option value="">Trocar secretário</option>${S.parties.filter(q=>q.id!==m.party).map(q=>`<option value="${q.id}">Indicação do ${q.sigla}</option>`).join('')}</select></div></div>`}).join('')}
  <h2>Brasil real × Aurora</h2>
  <div class="panel small"><div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse"><thead><tr class="mute" style="text-align:left"><th style="padding:4px 6px 4px 0"></th><th style="padding:4px 6px">Brasil</th><th style="padding:4px 0 4px 6px">Aurora</th></tr></thead><tbody>
   ${rows.map(([a,b,c])=>`<tr style="border-top:1px solid var(--line)"><td style="padding:6px 6px 6px 0">${a}</td><td class="mono" style="padding:6px">${b}</td><td class="mono" style="padding:6px 0 6px 6px;color:var(--gold)">${c}</td></tr>`).join('')}</tbody></table></div>
   <p class="mute" style="margin:8px 0 0">Fontes: Tesouro Nacional (2025), Banco Central (dívida), IBGE (Censo 2022 e Projeção 2024). Projeções do IBGE em linha reta entre os marcos publicados. Saúde, educação, defesa e Bolsa Família são aproximações.</p></div>`;
}
// ===== Séries, gráficos, diagrama de causas e mapa interativo =====
const lerp=(a,b,t)=>Math.round(a+(b-a)*t);
function initSeries(){
  const st=demStats(),p=project();
  S.ser={years:[S.year],pib:[S.pib],growth:[S.growth],debt:[S.debt/S.pib*100],rev:[p.rev/S.pib*100],spend:[primaryPct()],jur:[p.interest/S.pib*100],
    infl:[S.infl],unemp:[S.unemp],pop:[S.pop],elite:[S.elite],mil:[S.mil],cred:[S.cred],excess:[0],births:[S.births*1000],deaths:[S.deaths*1000],
    tot:[st.tot],s65:[st.s65*100],bud:{}};
  CATS.forEach(c=>S.ser.bud[c.k]=[S.budget[c.k]]);S.cy=-1;recSec();
}
function recordSeries(rev,prim){
  const po=S.pib/(1+S.growth/100),st=demStats(),s=S.ser;
  s.years.push(S.year);s.pib.push(S.pib);s.growth.push(S.growth);s.debt.push(S.debt/S.pib*100);
  s.rev.push(rev/po*100);s.spend.push(prim/po*100);s.jur.push(S.interest/po*100);
  s.infl.push(S.infl);s.unemp.push(S.unemp);s.pop.push(S.pop);s.elite.push(S.elite);s.mil.push(S.mil);s.cred.push(S.cred);
  s.excess.push(S.excess*1000);s.births.push(S.births*1000);s.deaths.push(S.deaths*1000);s.tot.push(st.tot);s.s65.push(st.s65*100);
  CATS.forEach(c=>s.bud[c.k].push(S.budget[c.k]));
  regionsYear();recSec();
}
// ----- regiões -----
function regionsYear(){
  S.regions.forEach(r=>{
    r.sau+=(S.idx.saude-NEU)*.05+rnd(-.3,.3);r.edu+=(S.idx.educ-NEU)*.05+rnd(-.3,.3);
    r.sau=clamp(r.sau,0,100);r.edu=clamp(r.edu,0,100);r.hum*=.5;
  });
}
const popRegional=()=>S.regions.reduce((a,r)=>a+r.pop*clamp(S.pop+r.hum+(r.dev-50)*.15+ideoFit(r),0,100),0);
function regDemo(r){
  const w=i=>Math.exp(r.beta*(8.5-i)/8.5);let X=0;
  for(let i=0;i<18;i++)X+=(S.dem.m[i]+S.dem.f[i])*w(i);
  const c=grp(0,17)*r.pop/X;
  const m=S.dem.m.map((v,i)=>v*w(i)*c),f=S.dem.f.map((v,i)=>v*w(i)*c);
  const tot=m.reduce((a,b)=>a+b,0)+f.reduce((a,b)=>a+b,0);
  let o=0;for(let i=13;i<18;i++)o+=m[i]+f[i];
  return{m,f,tot,s65:o/tot};
}
function miniPyramid(d){
  const mx=Math.max(...d.m,...d.f)*1.05,sc=70/mx,rh=5.4;let b='';
  for(let i=0;i<18;i++){const y=104-(i+1)*rh;
    b+=`<rect x="${80-d.m[i]*sc}" y="${y}" width="${d.m[i]*sc}" height="${rh-.8}" fill="${i>=13?'#7fb6dc':'#4f9bc9'}"/><rect x="${80}" y="${y}" width="${d.f[i]*sc}" height="${rh-.8}" fill="${i>=13?'#f0c46b':'#e3ab3c'}"/>`}
  return `<svg viewBox="0 0 160 112" width="100%" role="img" aria-label="Pirâmide da região">${b}<text x="2" y="110" font-size="8" fill="#93a9a8" font-family="IBM Plex Mono,monospace">0-4</text><text x="158" y="10" text-anchor="end" font-size="8" fill="#93a9a8" font-family="IBM Plex Mono,monospace">85+</text></svg>`;
}
const LAYERS=[['pop','Humor'],['dens','População'],['dev','Riqueza'],['ind','Indústria'],['min','Minérios'],['sau','Saúde'],['edu','Educação']];
function regionVal(r){
  const m=S.mapMode;
  if(m==='pop')return clamp(S.pop+(r.dev-50)*.25+r.hum+(r.sau-60)*.1+ideoFit(r)*2,0,100);
  if(m==='dens')return r.pop/.42*100;
  if(m==='dev')return r.dev;if(m==='ind')return r.ind;if(m==='min')return r.min*S.reserves/100;
  if(m==='sau')return r.sau;return r.edu;
}
function regColor(v){
  const t=clamp(v/100,0,1),m=S.mapMode;
  if(m==='pop'||m==='sau')return `hsl(${Math.round(t*115)} 42% ${32+t*8}%)`;
  if(m==='dens')return `rgb(${lerp(24,79,t)},${lerp(52,155,t)},${lerp(62,201,t)})`;
  if(m==='edu')return `rgb(${lerp(24,168,t)},${lerp(52,111,t)},${lerp(62,208,t)})`;
  return `rgb(${lerp(24,227,t)},${lerp(52,171,t)},${lerp(62,60,t)})`;
}
function investRegion(id,kind){
  const r=reg(id),cost={infra:15,ind:20,saude:18,educ:14}[kind];if(S.treasury<cost)return;
  S.treasury-=cost;
  if(kind==='infra'){r.dev+=7;S.idx.infra+=1.5}
  else if(kind==='ind'){r.ind+=8;r.dev+=2;S.ind+=.8}
  else if(kind==='saude'){r.sau+=9;S.idx.saude+=1}
  else{r.edu+=9;S.idx.educ+=1}
  reactObra(r,kind);
  addLog(`Investimento de ${cost} bi em ${{infra:'infraestrutura',ind:'indústria',saude:'hospitais',educ:'escolas'}[kind]} no ${r.nome}.`);clampAll();
}
function comicio(id){const r=reg(id);if(S.funds<8)return;S.funds-=8;r.hum+=8;addLog(`Comício no ${r.nome} (-8 do caixa partidário).`)}
function mapSvg(){
  const lab=LAYERS.find(l=>l[0]===S.mapMode)[1];let regs='',labels='';
  S.regions.forEach(r=>{
    const v=regionVal(r),alert=S.mapMode==='pop'&&v<35;
    regs+=`<path class="region${S.sel===r.id?' sel':''}${alert?' alert':''}" data-act="selReg" data-arg="${r.id}" d="${r.d}" fill="${regColor(v)}" tabindex="0" role="button" aria-label="${r.nome}: ${lab} ${f0(v)}"><title>${r.nome}: ${lab} ${f0(v)}</title></path>`;
    labels+=`<text x="${r.lx}" y="${r.ly}" text-anchor="middle" fill="#f4f7f4" font-family="Big Shoulders Display,Arial Narrow,sans-serif" font-weight="800" font-size="15" letter-spacing="1" style="pointer-events:none;text-transform:uppercase">${r.nome}</text><text x="${r.lx}" y="${r.ly+15}" text-anchor="middle" fill="#f4f7f4" font-family="IBM Plex Mono,monospace" font-size="12" style="pointer-events:none">${S.mapMode==='dens'?f1(grp(0,17)*r.pop)+' mi':f0(v)}</text>`;
  });
  let grid='';for(let i=0;i<=8;i++)grid+=`<path d="M${i*50},0V420M0,${i*52.5}H400" stroke="#1b3340" stroke-width=".6"/>`;
  const mine=(x,y)=>`<path d="M${x},${y} l6,-10 6,10z M${x+8},${y} l5,-8 5,8z" fill="#0c171d" opacity=".75"/>`;
  const rig=(x,y)=>`<g stroke="#0c171d" stroke-width="2" opacity=".8" fill="none"><path d="M${x},${y} l4,-14 4,14 M${x-2},${y-6}h12 M${x-4},${y}h16"/></g>`;
  const fab=(x,y)=>`<g fill="#0c171d" opacity=".75"><rect x="${x}" y="${y}" width="22" height="9"/><rect x="${x+3}" y="${y-8}" width="4" height="8"/><rect x="${x+12}" y="${y-5}" width="4" height="5"/></g>`;
  const trigo=(x,y)=>`<g stroke="#0c171d" stroke-width="1.5" opacity=".75"><path d="M${x},${y}v-9M${x+5},${y}v-9M${x+10},${y}v-9"/><circle cx="${x}" cy="${y-10}" r="1.6"/><circle cx="${x+5}" cy="${y-10}" r="1.6"/><circle cx="${x+10}" cy="${y-10}" r="1.6"/></g>`;
  const ship=(x,y)=>`<g fill="#e9f0ec" opacity=".85"><path d="M${x},${y} h18 l-3,5 h-12z"/><rect x="${x+6}" y="${y-5}" width="5" height="5"/></g>`;
  const mono="font-family=\"IBM Plex Mono,monospace\"";
  return `<div class="mapwrap"><svg viewBox="0 0 400 420" role="img" aria-label="Mapa da República de Aurora">
    <defs><marker id="mk" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0,0 L7,3.5 L0,7z" fill="#e9f0ec"/></marker></defs>
    <rect width="400" height="420" fill="#0a1419"/>${grid}
    <g fill="none" stroke="#173340" stroke-width="1.4"><path d="M0,60 q20,-8 40,0 t40,0"/><path d="M300,380 q20,-8 40,0 t40,0"/><path d="M10,330 q20,-8 40,0 t40,0"/></g>
    ${regs}
    <path d="M150,60 Q190,120 190,215 Q230,260 290,258" fill="none" stroke="#0c171d" stroke-width="2" stroke-dasharray="4 4" opacity=".55" style="pointer-events:none"/>
    <path d="M190,215 Q170,290 178,322" fill="none" stroke="#0c171d" stroke-width="2" stroke-dasharray="4 4" opacity=".55" style="pointer-events:none"/>
    <g style="pointer-events:none">${mine(80,75)}${mine(150,60)}${rig(335,100)}${rig(345,125)}${fab(262,282)}${fab(300,296)}${trigo(110,215)}${trigo(210,238)}${trigo(130,350)}${trigo(195,365)}${ship(322,330)}${ship(350,205)}${ship(236,396)}</g>
    <g style="pointer-events:none" stroke="#e9f0ec" stroke-width="1.6" fill="none" stroke-dasharray="3 3" marker-end="url(#mk)"><path d="M352,160 L392,150"/><path d="M386,236 L360,232" /></g>
    <text x="392" y="140" text-anchor="end" font-size="9" fill="#e9f0ec" ${mono} style="pointer-events:none">EXP ${f0(S.exp)} bi</text>
    <text x="392" y="250" text-anchor="end" font-size="9" fill="#e9f0ec" ${mono} style="pointer-events:none">IMP ${f0(S.imp)} bi</text>
    ${labels}
    <g style="pointer-events:none"><polygon points="190,203 193,211 202,211 195,216 198,225 190,220 182,225 185,216 178,211 187,211" fill="#e3ab3c" stroke="#0c171d" stroke-width="1"/><text x="190" y="238" text-anchor="middle" font-size="9" fill="#f4f7f4" ${mono}>CAPITAL</text></g>
    <g transform="translate(36,372)" style="pointer-events:none" stroke="#93a9a8" fill="none"><circle r="16"/><path d="M0,-16V16M-16,0H16"/><path d="M0,-16l4,8h-8z" fill="#e3ab3c" stroke="none"/><text y="-20" text-anchor="middle" font-size="9" fill="#93a9a8" stroke="none" ${mono}>N</text></g>
    </svg></div>`;
}
function viewMapa(){
  const r=S.sel?reg(S.sel):null,dm=r?regDemo(r):null;
  const sorted=S.regions.slice().sort((a,b)=>regionVal(b)-regionVal(a));
  return `<div class="hero">${scene(S.regime)}</div>
  <p class="mute small" style="margin:0"><b style="color:var(--gold)">${R().lema}</b> ${R().desc}</p>
  <h2>Mapa de Aurora</h2>
  <div class="pills">${LAYERS.map(([k,n])=>`<button class="${S.mapMode===k?'on':''}" data-act="mapMode" data-arg="${k}">${n}</button>`).join('')}</div>
  ${mapSvg()}
  <div class="panel small" style="margin-top:8px">${sorted.map(x=>{const v=regionVal(x);return `<button data-act="selReg" data-arg="${x.id}" style="display:grid;grid-template-columns:96px 1fr 40px;gap:8px;align-items:center;width:100%;border:none;background:${S.sel===x.id?'var(--surf)':'transparent'};padding:6px;min-height:34px"><span style="text-align:left">${x.nome}</span><span class="bar"><span style="display:block;height:100%;width:${clamp(v,0,100)}%;background:${regColor(v)}"></span></span><b class="mono">${f0(v)}</b></button>`}).join('')}
   <p class="mute" style="margin:6px 0 0">Camada: ${LAYERS.find(l=>l[0]===S.mapMode)[1]}. Regiões vermelhas pulsando estão com humor abaixo de 35 e podem se revoltar.</p></div>
  ${r?`<div class="panel hi"><h3 style="margin-top:0">${r.nome}</h3><p class="small mute">${r.nota}</p>
    <div class="grid2"><div>${miniPyramid(dm)}<p class="small mute" style="margin:0">Pirâmide da região</p></div>
     <div class="small mono"><p style="margin:0">População <b>${f1(dm.tot)} mi</b></p><p style="margin:0">Idosos 65+ <b>${f1(dm.s65*100)}%</b></p><p style="margin:0">Humor <b>${f0(regionVal({...r,}) )}</b></p><p style="margin:0">${f0(r.pibS*100)}% do PIB</p></div></div>
    ${meter('Riqueza',r.dev)}${meter('Indústria',r.ind,'b')}${meter('Minérios',r.min*S.reserves/100,'r')}${meter('Agro',r.agro,'g')}${meter('Saúde local',r.sau,'g')}${meter('Educação local',r.edu,'b')}
    <div class="row" style="margin-top:6px"><button data-act="invest" data-arg="${r.id}" data-arg2="infra" ${S.treasury<15?'disabled':''}>Estradas (-15 bi)</button><button data-act="invest" data-arg="${r.id}" data-arg2="ind" ${S.treasury<20?'disabled':''}>Fábricas (-20 bi)</button><button data-act="invest" data-arg="${r.id}" data-arg2="saude" ${S.treasury<18?'disabled':''}>Hospitais (-18 bi)</button><button data-act="invest" data-arg="${r.id}" data-arg2="educ" ${S.treasury<14?'disabled':''}>Escolas (-14 bi)</button><button data-act="comicio" data-arg="${r.id}" ${S.funds<8?'disabled':''}>Comício (-8 caixa)</button></div></div>`
   :`<p class="small mute">Toque numa região para ver a pirâmide local e investir. Os comícios elevam o humor e pesam na eleição.</p>`}
  <h2>Apoios</h2><div class="panel">${meter('Povo',S.pop,'g')}${meter('Elite',S.elite,'b')}${meter('Militares',S.mil,'')}${meter('Escândalo',S.scandal,'r')}</div>`;
}
// ----- gráficos -----
const GC={gold:'#e3ab3c',blue:'#4f9bc9',green:'#58b88a',red:'#d95a43',mute:'#93a9a8',white:'#e9f0ec',purple:'#a86fd0'};
const curY=()=>{const n=S.ser.years.length;return S.cy<0||S.cy>=n?n-1:S.cy};
function chartFrame(o,body,legend){
  return `<div class="panel"><div class="row" style="justify-content:space-between"><b>${o.title}</b><span class="small mute">${o.sub||''}</span></div>${body}<div class="small mono" style="display:flex;gap:4px 12px;flex-wrap:wrap">${legend}</div>${o.note?`<p class="small mute" style="margin:6px 0 0">${o.note}</p>`:''}</div>`;
}
function chartGeom(o,all){
  const n=S.ser.years.length,w=360,h=o.h||140,L=38,Rr=8,T=8,B=20,pw=w-L-Rr,ph=h-T-B;
  let mn=o.min!==undefined?o.min:Math.min(...all),mx=o.max!==undefined?o.max:Math.max(...all);
  if(mn===mx){mn-=1;mx+=1}const pad=(mx-mn)*.08;if(o.min===undefined)mn-=pad;if(o.max===undefined)mx+=pad;
  return{n,w,h,L,T,B,pw,ph,mn,mx,X:i=>L+(n===1?pw/2:i/(n-1)*pw),Y:v=>T+ph-(v-mn)/(mx-mn)*ph};
}
function chartAxes(g,o){
  const yrs=S.ser.years;let a='';
  [0,.5,1].forEach(t=>{const v=g.mn+(g.mx-g.mn)*t,y=g.Y(v);a+=`<line x1="${g.L}" x2="${g.w-8}" y1="${y}" y2="${y}" stroke="#2b4650" stroke-width=".7"/><text x="${g.L-4}" y="${y+3}" text-anchor="end" font-size="9" fill="#93a9a8" font-family="IBM Plex Mono,monospace">${o.fmt(v)}</text>`});
  a+=`<text x="${g.L}" y="${g.h-6}" font-size="9" fill="#93a9a8" font-family="IBM Plex Mono,monospace">${yrs[0]}</text><text x="${g.w-8}" y="${g.h-6}" text-anchor="end" font-size="9" fill="#93a9a8" font-family="IBM Plex Mono,monospace">${yrs[yrs.length-1]}</text>`;
  (o.ref||[]).forEach(r=>{if(r.v>=g.mn&&r.v<=g.mx)a+=`<line x1="${g.L}" x2="${g.w-8}" y1="${g.Y(r.v)}" y2="${g.Y(r.v)}" stroke="${GC.red}" stroke-width="1" stroke-dasharray="4 3"/><text x="${g.w-10}" y="${g.Y(r.v)-3}" text-anchor="end" font-size="9" fill="${GC.red}" font-family="IBM Plex Mono,monospace">${r.n}</text>`});
  return a;
}
function chartHits(g){
  const cy=curY(),step=g.n>1?g.pw/(g.n-1):g.pw;let h=`<line x1="${g.X(cy)}" x2="${g.X(cy)}" y1="${g.T}" y2="${g.T+g.ph}" stroke="#e9f0ec" stroke-width="1" opacity=".7"/>`;
  for(let i=0;i<g.n;i++)h+=`<rect x="${g.X(i)-step/2}" y="${g.T}" width="${step}" height="${g.ph}" fill="transparent" data-act="cy" data-arg="${i}" style="cursor:pointer"/>`;
  return h;
}
function lineChart(o){
  const all=[];o.series.forEach(s=>all.push(...s.d));const g=chartGeom(o,all),cy=curY();
  let body='';
  o.series.forEach(s=>{
    if(o.bars){const base=g.Y(Math.max(g.mn,0)),bw=Math.max(3,g.pw/g.n*.7);s.d.forEach((v,i)=>{const y=g.Y(v);body+=`<rect x="${g.X(i)-bw/2}" y="${Math.min(y,base)}" width="${bw}" height="${Math.abs(base-y)||1}" fill="${v<0?GC.red:s.c}" opacity="${i===cy?1:.75}"/>`})}
    else{body+=`<polyline points="${s.d.map((v,i)=>`${g.X(i)},${g.Y(v)}`).join(' ')}" fill="none" stroke="${s.c}" stroke-width="2.2" ${s.dash?'stroke-dasharray="4 3"':''}/><circle cx="${g.X(cy)}" cy="${g.Y(s.d[cy])}" r="3.5" fill="${s.c}"/>`}
  });
  const svg=`<svg viewBox="0 0 ${g.w} ${g.h}" width="100%" role="img" aria-label="${o.title}">${chartAxes(g,o)}${body}${chartHits(g)}</svg>`;
  return chartFrame(o,svg,o.series.map(s=>`<span style="color:${s.c}">■ ${s.n} ${o.fmt(s.d[cy])}</span>`).join(''));
}
function stackChart(o){
  const s=S.ser,n=s.years.length,cy=curY();
  const tot=s.years.map((_,i)=>CATS.reduce((a,c)=>a+s.bud[c.k][i],0));
  const g=chartGeom({...o,min:0,max:Math.max(...tot)*1.08},tot),bw=Math.max(4,g.pw/n*.72);let body='';
  for(let i=0;i<n;i++){let acc=0;CATS.forEach(c=>{const v=s.bud[c.k][i];const y1=g.Y(acc+v),y0=g.Y(acc);body+=`<rect x="${g.X(i)-bw/2}" y="${y1}" width="${bw}" height="${Math.max(0,y0-y1)}" fill="${c.cor}" opacity="${i===cy?1:.82}"/>`;acc+=v})}
  const svg=`<svg viewBox="0 0 ${g.w} ${g.h}" width="100%" role="img" aria-label="${o.title}">${chartAxes(g,o)}${body}${chartHits(g)}</svg>`;
  return chartFrame(o,svg,CATS.map(c=>`<span style="color:${c.cor}">■ ${c.nome.split(' (')[0]} ${f2(s.bud[c.k][cy])}%</span>`).join(''));
}
function viewGraf(){
  const s=S.ser,n=s.years.length,cy=curY(),pc=v=>f1(v)+'%',bi=v=>f0(v);
  return `<h2>Como tudo se liga</h2>${fluxo()}
  <h2>Gráficos</h2>
  <div class="panel row" style="justify-content:space-between"><span>Ano selecionado: <b class="mono" style="color:var(--gold)">${s.years[cy]}</b></span>
   <span class="row"><button data-act="cyStep" data-arg="-1" ${cy<=0?'disabled':''} aria-label="Ano anterior">◀</button><button data-act="cyStep" data-arg="1" ${cy>=n-1?'disabled':''} aria-label="Próximo ano">▶</button><button data-act="cyLast">Hoje</button></span></div>
  <p class="small mute" style="margin:0 0 6px">Toque em qualquer gráfico para ver os valores daquele ano em todos eles.</p>
  ${lineChart({title:'PIB',sub:'bilhões, valores reais',fmt:bi,series:[{n:'PIB',c:GC.gold,d:s.pib}]})}
  ${lineChart({title:'Crescimento do PIB',sub:'% ao ano',fmt:pc,bars:true,series:[{n:'Crescimento',c:GC.green,d:s.growth}],h:110})}
  ${lineChart({title:'Receita, despesa e juros',sub:'% do PIB',fmt:pc,series:[{n:'Receita',c:GC.green,d:s.rev},{n:'Despesa primária',c:GC.gold,d:s.spend},{n:'Juros',c:GC.mute,d:s.jur,dash:1}],note:'Quando a receita fica abaixo da despesa mais os juros, a dívida cresce.'})}
  ${lineChart({title:'Dívida bruta',sub:'% do PIB',fmt:v=>f0(v)+'%',series:[{n:'Dívida',c:GC.red,d:s.debt}],ref:[{v:100,n:'100%'}],note:'Brasil, dez/2025: 78,7%.'})}
  ${stackChart({title:'Para onde vai o orçamento',sub:'% do PIB, por área',fmt:v=>f1(v)+'%',h:150})}
  ${chartsSetores()}
  ${lineChart({title:'Credibilidade do país',sub:'0 a 100',fmt:v=>f0(v),min:0,max:100,series:[{n:'Credibilidade',c:GC.blue,d:s.cred}],ref:[{v:45,n:'alerta'}]})}
  ${lineChart({title:'Inflação e desemprego',sub:'%',fmt:pc,series:[{n:'Inflação',c:GC.red,d:s.infl},{n:'Desemprego',c:GC.blue,d:s.unemp}]})}
  ${lineChart({title:'Apoios',sub:'0 a 100',fmt:v=>f0(v),min:0,max:100,series:[{n:'Povo',c:GC.green,d:s.pop},{n:'Elite',c:GC.blue,d:s.elite},{n:'Militares',c:GC.mute,d:s.mil}],ref:[{v:20,n:'risco'}]})}
  ${lineChart({title:'Nascimentos e mortes',sub:'mil por ano',fmt:v=>f0(v),series:[{n:'Nascimentos',c:GC.green,d:s.births},{n:'Mortes',c:GC.red,d:s.deaths}],note:'Quando as mortes passam dos nascimentos, a população começa a encolher.'})}
  ${lineChart({title:'Mortes por falta de serviços',sub:'mil por ano',fmt:v=>f0(v),bars:true,min:0,series:[{n:'Excesso',c:GC.red,d:s.excess}],h:110,note:'Mortes acima do esperado por cortes em saúde, assistência, previdência e segurança.'})}
  ${lineChart({title:'Idosos (65+)',sub:'% da população',fmt:pc,series:[{n:'Idosos',c:GC.gold,d:s.s65}]})}`;
}
function fluxo(){
  const st=demStats(),over=primBi()-S.spendLimit,rp=ratioOf('previd');
  const lvl=(g,w)=>g?'#58b88a':w?'#e3ab3c':'#d95a43';
  const N={
    dem:{c:[0,0],t:'Demografia',v:`${f1(st.s65*100)}% idosos`,col:st.s65>.13?'#e3ab3c':'#58b88a',go:'povo'},
    dman:{c:[1,0],t:'Demandas',v:`Previd. ${f2(need('previd'))}%`,col:lvl(rp>=.97,rp>=.8),go:'orc'},
    orc:{c:[2,0],t:'Orçamento',v:`${f2(primaryPct())}% do PIB`,col:lvl(over<=S.spendLimit*.005,over<S.spendLimit*.03),go:'orc'},
    serv:{c:[0,1],t:'Serviços',v:`Saúde ${f0(S.idx.saude)}`,col:lvl(S.idx.saude>55&&S.idx.educ>55,S.idx.saude>45),go:'orc'},
    eco:{c:[1,1],t:'Economia',v:`PIB ${sg(S.growth)}%`,col:lvl(S.growth>1.5,S.growth>0),go:'eco'},
    arc:{c:[2,1],t:'Arcabouço',v:`Cred. ${f0(S.cred)}`,col:lvl(S.cred>60,S.cred>40),go:'orc'},
    povo:{c:[0,2],t:'Mortes evitáveis',v:`${f0(S.excess*1000)} mil`,col:lvl(S.excess<.02,S.excess<.08),go:'povo'},
    pop:{c:[1,2],t:'Popularidade',v:`${f0(S.pop)}%`,col:lvl(S.pop>50,S.pop>30),go:'mapa'},
    cong:{c:[2,2],t:'Congresso',v:`Base ${coalSeats()}`,col:lvl(coalSeats()>=R().need,coalSeats()>=R().need-10),go:'cong'}
  };
  const cx=k=>60+N[k].c[0]*130,cy=k=>34+N[k].c[1]*104;
  const E=[['dem','dman','envelhece'],['dem','eco','mão de obra'],['dman','orc','pedidos'],['orc','serv','verba'],['orc','arc','limite'],['serv','povo','mortes'],['serv','eco','produção'],['eco','arc','receita'],['povo','pop','revolta'],['eco','pop','emprego'],['pop','cong','votos'],['cong','arc','PEC']];
  const ept=(a,b)=>{const dx=cx(b)-cx(a),dy=cy(b)-cy(a),t=Math.min(54/Math.abs(dx||1e-9),24/Math.abs(dy||1e-9));return[cx(a)+dx*t,cy(a)+dy*t]};
  let edges='';
  E.forEach(([a,b,l])=>{const p=ept(a,b),q=ept(b,a);edges+=`<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" stroke="#6f8a90" stroke-width="1.4" marker-end="url(#ah)"/><text x="${(p[0]+q[0])/2}" y="${(p[1]+q[1])/2+3}" text-anchor="middle" font-size="8.5" fill="#93a9a8" paint-order="stroke" stroke="#0c171d" stroke-width="3" font-family="IBM Plex Mono,monospace">${l}</text>`});
  let nodes='';
  Object.keys(N).forEach(k=>{const n=N[k],x=cx(k)-52,y=cy(k)-24;
    nodes+=`<g data-act="tab" data-arg="${n.go}" style="cursor:pointer" role="button" tabindex="0" aria-label="${n.t}: ${n.v}"><rect x="${x}" y="${y}" width="104" height="48" rx="7" fill="#12232b" stroke="${n.col}" stroke-width="2.2"/><text x="${cx(k)}" y="${y+19}" text-anchor="middle" font-size="12" fill="#e9f0ec" font-family="Big Shoulders Display,Arial Narrow,sans-serif" font-weight="800" letter-spacing=".5" style="text-transform:uppercase">${n.t}</text><text x="${cx(k)}" y="${y+36}" text-anchor="middle" font-size="11" fill="${n.col}" font-family="IBM Plex Mono,monospace">${n.v}</text></g>`});
  return `<div class="panel"><svg viewBox="0 0 380 270" width="100%" role="img" aria-label="Diagrama de causas e efeitos"><defs><marker id="ah" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8z" fill="#6f8a90"/></marker></defs>${edges}${nodes}</svg>
   <p class="small mute" style="margin:6px 0 0">Cada caixa mostra o valor de agora e a cor da saúde daquele ponto: verde está bem, amarelo pede atenção, vermelho está em crise. Toque numa caixa para ir à tela dela. Quem envelhece pede mais verba, a verba é limitada pelo arcabouço, os serviços definem mortes e produção, e isso volta como popularidade e votos.</p></div>`;
}
// ===== Setores do PIB (IBGE), tributos detalhados e desfazer =====
// Ótica da produção, Contas Nacionais 2025: agro 6,1% · indústria ~20% · serviços ~59,7% · impostos líquidos 14,2% do PIB.
// Os subsetores são aproximações da estrutura do Sistema de Contas Nacionais (IBGE); os totais batem com o IBGE.
const SECT=[
 {k:'agro',n:'Agropecuária',g:'agro',b:6.1,c:'#7fb069'},
 {k:'extr',n:'Indústrias extrativas',g:'ind',b:3.0,c:'#a67c52'},
 {k:'transf',n:'Indústria de transformação',g:'ind',b:10.9,c:'#d98c3f'},
 {k:'siup',n:'Eletricidade, gás e água',g:'ind',b:2.6,c:'#e6c15a'},
 {k:'constr',n:'Construção',g:'ind',b:3.5,c:'#b5653a'},
 {k:'com',n:'Comércio',g:'com',b:11.5,c:'#4f9bc9'},
 {k:'transp',n:'Transporte e armazenagem',g:'serv',b:4.6,c:'#5fb3b3'},
 {k:'info',n:'Informação e comunicação',g:'serv',b:4.3,c:'#8a7fd1'},
 {k:'fin',n:'Finanças e seguros',g:'fin',b:6.1,c:'#c06aa8'},
 {k:'imob',n:'Atividades imobiliárias',g:'serv',b:8.6,c:'#7d8fa3'},
 {k:'outros',n:'Escritórios e demais serviços',g:'serv',b:9.6,c:'#58b88a'}
];
const PUB0=15.0,TAXL0=14.2,PRIV0=70.8,PUB_B0=6.35,OUT=2.3,TRF=.2;
const GRP={ind:'Indústria',com:'Comércio (mercado)',serv:'Serviços e escritórios',fin:'Finanças',agro:'Agropecuária'};
const GHINT={ind:'IPI, PIS/Cofins e contribuições sobre a produção industrial, extrativa, energia e construção.',
 com:'PIS/Cofins sobre vendas no varejo e no atacado. Mais imposto encarece o consumo e puxa a inflação.',
 serv:'Tributos sobre escritórios, TI, transporte, imóveis e outros serviços (PIS/Cofins e equivalentes).',
 fin:'IOF e PIS/Cofins do setor financeiro, bancos e seguradoras.',
 agro:'O agro paga pouco no Brasil real, por isenções. Subir encarece alimentos.'};
// padrões = Brasil 2026 (Lei 15.270/2025: isenção até R$ 5 mil, mínimo para altas rendas, 10% sobre dividendos)
const TXD={ind:12,com:11.3,serv:4,fin:17.7,agro:1.6,corp:34,folha:20,exempt:5,top:27.5,minHigh:10,div:10,igf:0};
const TXR={ind:[0,40,.5],com:[0,40,.5],serv:[0,25,.5],fin:[0,45,.5],agro:[0,20,.5],corp:[0,60,1],folha:[0,40,1],exempt:[2,12,.5],top:[15,50,.5],minHigh:[0,20,1],div:[0,35,1],igf:[0,2,.25]};

function initTax(){
  S.tx={...TXD};S.sec={};SECT.forEach(s=>S.sec[s.k]=s.b);S.sec.pub=PUB0;S.sec.imp=TAXL0;
  S.taxBase=taxCalc().tax;S.undo=[];S.snap=polSnap();S.secPrev={...S.sec};
}
const evas=(r,d)=>1-clamp((r/d-1.5)*.12,0,.6);
const groupBase=g=>SECT.filter(s=>s.g===g).reduce((a,s)=>a+S.sec[s.k],0);
const privBase=()=>SECT.reduce((a,s)=>a+S.sec[s.k],0);
const pubBud=()=>S.budget.pessoal+S.budget.saude+S.budget.educ+S.budget.def+S.budget.seg;

function taxCalc(){
  const t=S.tx,P=S.pib,it=[];
  const add=(id,n,pct)=>it.push({id,n,pct,bi:pct*P/100});
  const gr=g=>groupBase(g)*t[g]/100*evas(t[g],TXD[g]);
  add('ind','Indústria (IPI, PIS/Cofins)',gr('ind'));
  add('com','Comércio (PIS/Cofins)',gr('com'));
  add('serv','Serviços e escritórios',gr('serv'));
  add('fin','Finanças (IOF e outros)',gr('fin'));
  add('agro','Agropecuária',gr('agro'));
  const wageF=clamp((1-S.unemp/100)/.92,.6,1.15)*(1+(S.growth-2)*.008);
  add('folha','Previdência (folha de salários)',5.8*(t.folha/20)*evas(t.folha,20)*wageF);
  add('irw','IR de pessoas físicas (salários)',Math.max(.25,2.0*Math.pow(t.top/27.5,.8)*(1-.10*(t.exempt-5)))*(1+(S.growth-2)*.01));
  add('irmin','Imposto mínimo de altas rendas',.2*(t.minHigh/10));
  add('div','Dividendos distribuídos',.3*(t.div/10)*(1-clamp((t.div-10)*.012,0,.45)));
  add('igf','Imposto sobre grandes fortunas',.45*t.igf*(1-t.igf*.15));
  add('corp','Lucro das empresas (IRPJ e CSLL)',3.5*(t.corp/34)*evas(t.corp,34)*(privBase()/PRIV0)*(1+(S.growth-2)*.04));
  add('ii','Imposto de importação',S.tr&&S.tr.ii!=null?S.tr.ii/P*100:.7);
  add('out','Demais receitas (concessões, taxas, outras)',OUT);
  const tax=it.reduce((a,x)=>a+x.pct,0);
  const shared=tax-it.find(x=>x.id==='ii').pct;
  const transf=TRF*shared;
  return{items:it,tax,transf,netPct:tax-transf,netBi:(tax-transf)*P/100,grossBi:tax*P/100,transfBi:transf*P/100,
    get:id=>it.find(x=>x.id===id)};
}
function taxFx(){
  const t=S.tx,T=taxCalc().tax,d=T-S.taxBase;
  return{
    gpen:Math.max(0,d-2)*.2+t.igf*.25+Math.max(0,t.corp-40)*.03,
    ppen:Math.max(0,d-1.2)*.55,
    elite:(1.6-d)*.2-(t.corp-34)*.04-(t.div-10)*.06-(t.minHigh-10)*.03-t.igf*4-(t.top-27.5)*.04-(t.folha-20)*.03,
    pop:(t.exempt-5)*.5-(t.com-11.3)*.08-(t.serv-4)*.05-Math.max(0,d-1.2)*.55,
    infl:(t.com-11.3)*.04+(t.ind-12)*.02+(t.serv-4)*.02+(t.agro-1.6)*.03,
    unemp:(t.folha-20)*.04+(t.corp-34)*.01
  };
}
function taxShift(pts){
  const k=1+pts/25;
  ['ind','com','serv','fin','agro','corp','top'].forEach(x=>{S.tx[x]=clamp(Math.round(S.tx[x]*k*2)/2,TXR[x][0],TXR[x][1])});
}

// ----- composição do PIB: para onde cada setor tende com as políticas -----
function secTarget(){
  const t=S.tx,rate=S.rates||.05,i=S.idx,ex=t.exempt-5,w={};
  const comF=1-(t.com-11.3)*.012-(S.unemp-8)*.01+ex*.01-tarDev()*.002;
  w.agro=(1+(i.infra-NEU)*.004-(t.agro-1.6)*.01)*(.8+.2*clamp(i.amb/NEU,0,1.3));
  w.extr=clamp(S.mining/40,0,2.5)*(.5+.5*S.reserves/100)*(1-(t.ind-12)*.008);
  w.transf=Math.pow(Math.max(.2,S.ind/40),.9)*(1+tarDev()*.004)*(1-(t.ind-12)*.012)*(1+(i.ind-NEU)*.004);
  w.siup=(1+(i.infra-NEU)*.004)*(1-(t.ind-12)*.004);
  w.constr=(1+(i.infra-NEU)*.006)*(1-(rate-.05)*4);
  w.com=comF;
  w.transp=(1+(i.infra-NEU)*.005)*(1+(comF-1)*.5);
  w.info=(1+(i.educ-NEU)*.004)*(1-(t.serv-4)*.008);
  w.fin=(1+(rate-.05)*3)*(1-(t.fin-17.7)*.008);
  w.imob=1-(rate-.05)*2;
  w.outros=(1-(t.serv-4)*.015+ex*.01)*(1+(i.educ-NEU)*.002);
  const pub=clamp(PUB0+(pubBud()-PUB_B0),6,30);
  const imp=clamp(TAXL0+(taxCalc().tax-S.taxBase)*.8,8,26);
  let sum=0;SECT.forEach(s=>{w[s.k]=s.b*clamp(w[s.k],.25,2.5);sum+=w[s.k]});
  const sc=(100-imp-pub)/sum,out={pub,imp};
  SECT.forEach(s=>out[s.k]=w[s.k]*sc);
  return out;
}
function secYear(){
  S.secPrev={...S.sec};const t=secTarget();
  Object.keys(S.sec).forEach(k=>S.sec[k]+=(t[k]-S.sec[k])*.5);
}
function recSec(){
  const s=S.ser,c=taxCalc();
  if(!s.sec){s.sec={};Object.keys(S.sec).forEach(k=>s.sec[k]=[]);s.taxi={cons:[],irpf:[],folha:[],corp:[],outros:[]}}
  Object.keys(S.sec).forEach(k=>s.sec[k].push(S.sec[k]));
  const g=id=>c.get(id).pct;
  s.taxi.cons.push(g('ind')+g('com')+g('serv')+g('fin')+g('agro'));
  s.taxi.irpf.push(g('irw')+g('irmin')+g('div')+g('igf'));
  s.taxi.folha.push(g('folha'));s.taxi.corp.push(g('corp'));s.taxi.outros.push(g('ii')+g('out'));
}

// ----- desfazer -----
const polSnap=()=>JSON.parse(JSON.stringify({budget:S.budget,tx:S.tx,mining:S.mining,tariff:S.tariff,royalty:S.royalty,tr:S.tr?{tc:S.tr.tc,tp:S.tr.tp,cap:S.tr.cap,tgt:S.tr.tgt}:null}));
function pushUndo(){S.undo=S.undo||[];S.undo.push(polSnap());if(S.undo.length>60)S.undo.shift()}
function enforceTeto(){
  if(!S.teto)return;const p=primaryPct();
  if(p>S.teto){const k=S.teto/p;CATS.forEach(c=>S.budget[c.k]=Math.floor(S.budget[c.k]*k*20)/20)}
}
function polApply(s){
  const c=JSON.parse(JSON.stringify(s));
  S.budget=c.budget;S.tx=c.tx;S.mining=c.mining;S.tariff=c.tariff;S.royalty=c.royalty;if(c.tr&&S.tr){S.tr.tc=c.tr.tc;S.tr.tp=c.tr.tp;S.tr.cap=c.tr.cap;S.tr.tgt=c.tr.tgt}enforceTeto();trade();
}
function undoLast(){if(S.undo&&S.undo.length)polApply(S.undo.pop())}
function undoYear(){if(S.snap){pushUndo();polApply(S.snap)}}
function resetReal(){pushUndo();CATS.forEach(c=>S.budget[c.k]=c.base);S.tx={...TXD};S.tariff=12;if(S.tr){CT.forEach(c=>S.tr.tc[c.k]=0);MROWS.forEach(r=>S.tr.tp[r.k]=0);CMK.forEach(k=>{S.tr.cap[k]=100;S.tr.tgt[k]=Math.round(CM[k].nc*12*10)/10})}enforceTeto();trade()}
function undoBar(){
  const n=(S.undo||[]).length;
  return `<div class="row" style="margin:6px 0"><button data-act="undo" ${n?'':'disabled'}>↩ Desfazer${n?` (${n})`:''}</button><button data-act="undoYear">⟲ Início do ano</button><button data-act="resetReal">Padrão do Brasil real</button></div>
  <p class="small mute" style="margin:0 0 6px">Vale para orçamento, tributos, tarifa e mineração do ano. Privatizações e dinheiro já gasto não voltam.</p>`;
}

// ----- telas -----
function txCtl(k,label,hint,rev,o={}){
  const[mn,mx,st]=TXR[k],v=S.tx[k],pre=o.pre||'',suf=o.suf===undefined?'%':o.suf;
  const fmt=x=>pre+(+x).toLocaleString('pt-BR',{maximumFractionDigits:2})+suf;
  return `<div style="margin:12px 0 4px"><div class="row" style="justify-content:space-between"><span>${label}</span><b class="mono" data-out>${fmt(v)}</b></div>
  <input type="range" min="${mn}" max="${mx}" step="${st}" value="${v}" data-range="tx:${k}" data-pre="${pre}" data-suf="${suf}" aria-label="${label}">
  <div class="small mute">${rev?`<span class="mono" style="color:var(--gold)">${rev}</span> · `:''}${hint}</div></div>`;
}
function viewSetores(){
  const tg=secTarget(),cur=S.sec;
  const rows=SECT.map(s=>({n:s.n,c:s.c,real:s.b,k:s.k})).concat([{n:'Administração, saúde e educação públicas',c:'#9aa7b0',real:PUB0,k:'pub'},{n:'Impostos sobre produtos',c:'#5d6670',real:TAXL0,k:'imp'}]);
  return `<h2>Como o PIB se divide</h2>
  <div class="panel"><p class="small mute" style="margin-top:0">Ótica da produção, como o IBGE mede: o valor que cada setor adiciona, mais os impostos sobre produtos, soma 100% do PIB de ${f0(S.pib)} bi.</p>
  <div class="seats" style="height:30px">${rows.map(r=>`<div style="width:${cur[r.k]}%;background:${r.c}" title="${r.n}: ${f1(cur[r.k])}%"></div>`).join('')}</div>
  <div style="overflow-x:auto"><table class="small" style="width:100%;border-collapse:collapse"><thead><tr class="mute" style="text-align:left"><th style="padding:4px 4px 4px 0">Setor</th><th style="padding:4px">Brasil</th><th style="padding:4px">Aurora</th><th style="padding:4px 0 4px 4px">Rumo</th></tr></thead><tbody>
  ${rows.map(r=>{const d=tg[r.k]-cur[r.k];return `<tr style="border-top:1px solid var(--line)"><td style="padding:6px 4px 6px 0"><span style="display:inline-block;width:10px;height:10px;background:${r.c};border-radius:2px;margin-right:6px"></span>${r.n}</td><td class="mono" style="padding:6px 4px">${f1(r.real)}%</td><td class="mono" style="padding:6px 4px;color:var(--gold)">${f1(cur[r.k])}% <span class="mute">· ${f0(cur[r.k]*S.pib/100)}</span></td><td class="mono ${d>=0?'up':'dn'}" style="padding:6px 0 6px 4px">${Math.abs(d)<.05?'=':(d>0?'▲':'▼')+f1(Math.abs(d))}</td></tr>`}).join('')}</tbody></table></div>
  <p class="small mute" style="margin:8px 0 0">Os setores se movem com juros, tarifa, tributos, infraestrutura, educação, mineração e política industrial, metade do caminho a cada ano. A fatia pública acompanha o orçamento federal de pessoal, saúde, educação, defesa e segurança. Os impostos sobre produtos acompanham a carga tributária. Pela ótica da demanda, o PIB real é 63,8% consumo das famílias, 18,9% governo, 16,5% investimento e saldo externo perto de zero.</p>
  <p class="small mute" style="margin:6px 0 0">Fonte: IBGE, Contas Nacionais 2025 (agro 6,1%, indústria 20%, serviços 59,7%, impostos 14,2%). Os subsetores são estimativas aproximadas.</p></div>`;
}
function viewTributos(){
  const c=taxCalc(),g=id=>c.get(id),r2=id=>`${f2(g(id).pct)}% do PIB · ${f0(g(id).bi)} bi`;
  const fx=taxFx();
  const real=[['Previdência (folha)','5,8%',g('folha').pct],['Consumo e produção (PIS/Cofins, IPI, IOF)','6,1%',g('ind').pct+g('com').pct+g('serv').pct+g('fin').pct+g('agro').pct],['IR de pessoas físicas','2,5%',g('irw').pct+g('irmin').pct+g('div').pct+g('igf').pct],['Lucro das empresas (IRPJ/CSLL)','3,5%',g('corp').pct],['Importação','0,7%',g('ii').pct]];
  return `<h2>Tributos</h2>
  <div class="panel">${undoBar()}
   <div class="grid2 mono small"><div>Receita bruta<br><b style="font-size:17px">${f1(c.tax)}%</b> <span class="mute">Brasil ~22,7%</span></div><div>Repassada a estados e municípios<br><b style="font-size:17px">-${f1(c.transf)}%</b> <span class="mute">Brasil ~4,4%</span></div></div>
   <p class="small" style="margin:8px 0 0">Efeito sobre o governo neste ano: crescimento <b class="${fx.gpen>.05?'dn':'up'}">${fx.gpen>.05?'-'+f1(fx.gpen):'sem freio'}</b> · popularidade <b class="${fx.pop>=0?'up':'dn'}">${sg(fx.pop,1)}</b> · elite <b class="${fx.elite>=0?'up':'dn'}">${sg(fx.elite,1)}</b> · inflação <b class="${fx.infl<=0?'up':'dn'}">${sg(fx.infl,1)}</b> pp.</p></div>
  <h3>Empresas por setor</h3>
  <div class="panel"><p class="small mute" style="margin:0">Alíquota efetiva sobre o valor que o setor produz. A arrecadação depende do tamanho do setor.</p>
  ${['ind','com','serv','fin','agro'].map(k=>txCtl(k,`${GRP[k]} <span class="small mute">(${f1(groupBase(k))}% do PIB)</span>`,GHINT[k],r2(k))).join('')}
  ${txCtl('corp','Lucro das empresas (IRPJ e CSLL)','Alíquota nominal brasileira: 34%. Mais alta afasta investimento e a elite reage mal.',r2('corp'))}
  ${txCtl('folha','Contribuição previdenciária sobre a folha','Sustenta a Previdência. Mais cara, encarece contratar e eleva o desemprego.',r2('folha'))}</div>
  <h3>Pessoas físicas</h3>
  <div class="panel"><p class="small mute" style="margin:0">Desde 2026 quem ganha até R$ 5 mil por mês não paga imposto de renda (Lei 15.270/2025), compensado por um mínimo para altas rendas e 10% sobre dividendos.</p>
  ${txCtl('exempt','Isenção do imposto de renda (renda mensal)','Subir a isenção libera renda para o consumo e dá popularidade, mas custa arrecadação.',r2('irw'),{pre:'R$ ',suf:' mil'})}
  ${txCtl('top','Alíquota máxima do IR (acima de R$ 5 mil)','Brasil: 27,5%. Recai sobre quem tem renda alta e média alta.','')}
  ${txCtl('minHigh','Imposto mínimo sobre rendas acima de R$ 600 mil por ano','Brasil: até 10% (acima de R$ 1,2 milhão por ano).',r2('irmin'))}
  ${txCtl('div','Retenção sobre dividendos','Brasil: 10% sobre o que passa de R$ 50 mil por mês por empresa. Acima de 10% a evasão cresce.',r2('div'))}
  ${txCtl('igf','Imposto sobre grandes fortunas','Não existe no Brasil real. Rende pouco, afasta capital e enfurece a elite.',r2('igf'),{suf:'% ao ano'})}</div>
  <h3>De onde vem a receita</h3>
  <div class="panel small"><div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse"><thead><tr class="mute" style="text-align:left"><th style="padding:4px 4px 4px 0">Tributo</th><th style="padding:4px">% PIB</th><th style="padding:4px 0 4px 4px">Bilhões</th></tr></thead><tbody>
  ${c.items.map(x=>`<tr style="border-top:1px solid var(--line)"><td style="padding:5px 4px 5px 0">${x.n}</td><td class="mono" style="padding:5px 4px">${f2(x.pct)}</td><td class="mono" style="padding:5px 0 5px 4px">${f0(x.bi)}</td></tr>`).join('')}
  <tr style="border-top:1px solid var(--gold)"><td style="padding:5px 4px 5px 0"><b>Receita bruta de tributos</b></td><td class="mono" style="padding:5px 4px"><b>${f2(c.tax)}</b></td><td class="mono" style="padding:5px 0 5px 4px"><b>${f0(c.grossBi)}</b></td></tr>
  <tr><td style="padding:5px 4px 5px 0">Repasse a estados e municípios</td><td class="mono dn" style="padding:5px 4px">-${f2(c.transf)}</td><td class="mono dn" style="padding:5px 0 5px 4px">-${f0(c.transfBi)}</td></tr></tbody></table></div>
  <p class="mute" style="margin:8px 0 4px">Comparação com o Brasil real (% do PIB, 2025):</p>
  ${real.map(([n,b,a])=>`<div class="row" style="justify-content:space-between;border-top:1px solid var(--line);padding:4px 0"><span>${n}</span><span class="mono">${b} · <b style="color:var(--gold)">${f1(a)}%</b></span></div>`).join('')}
  <p class="mute" style="margin:8px 0 0">Fontes: Receita Federal (arrecadação de 2025: R$ 2,89 tri, Previdência R$ 738 bi, PIS/Cofins R$ 582 bi, IOF R$ 86 bi) e Tesouro Nacional (receita líquida de 18,3% do PIB). A divisão entre IR, CSLL e IPI é estimada.</p></div>`;
}
function chartsSetores(){
  const s=S.ser;if(!s.sec)return'';
  const sum=(ks)=>s.years.map((_,i)=>ks.reduce((a,k)=>a+s.sec[k][i],0));
  const pc=v=>f1(v)+'%';
  return lineChart({title:'Setores do PIB',sub:'% do PIB, ótica da produção',fmt:pc,series:[
    {n:'Serviços privados',c:'#58b88a',d:sum(['com','transp','info','fin','imob','outros'])},{n:'Indústria',c:'#d98c3f',d:sum(['extr','transf','siup','constr'])},
    {n:'Setor público',c:'#9aa7b0',d:s.sec.pub},{n:'Impostos',c:'#5d6670',d:s.sec.imp,dash:1},{n:'Agro',c:'#7fb069',d:s.sec.agro}],note:'Brasil 2025: serviços privados 44,7%, indústria 20%, setor público 15%, impostos 14,2%, agro 6,1%.'})
  +lineChart({title:'Receita por tipo de tributo',sub:'% do PIB, antes do repasse',fmt:pc,series:[
    {n:'Folha',c:'#4f9bc9',d:s.taxi.folha},{n:'Consumo',c:'#e3ab3c',d:s.taxi.cons},{n:'Empresas',c:'#d95a43',d:s.taxi.corp},{n:'IR pessoas',c:'#58b88a',d:s.taxi.irpf},{n:'Outras',c:'#93a9a8',d:s.taxi.outros,dash:1}]});
}
// ===== Ideologia revelada, eixo autoritário e dilemas políticos =====
// O que o partido diz ser (S.decl) é diferente do que ele faz. A posição real (S.party.ideo) anda conforme as decisões do presidente.
const AUTHBASE={presidencialismo:30,parlamentarismo:25,ditadura:80,monarquia:55,aristocracia:50};
const LEAN={norte:-10,nordeste:-30,centro:35,sudeste:5,sul:30};
const ideoFit=r=>(45-Math.abs(S.party.ideo-(LEAN[r.id]||0)))*.05;
const authLabel=a=>a<35?'Democrático':a<65?'Mão forte':'Autoritário';
function initIdeo(){S.decl=S.party.ideo;S.auth=AUTHBASE[S.regime]||30;S.ideoLog=[];S.base=100}
function ideoAct(dx,why,da=0){
  if(!S||!S.party||(!dx&&!da))return;
  const before=ideoLabel(S.party.ideo);
  S.party.ideo=clamp(S.party.ideo+dx,-100,100);S.auth=clamp(S.auth+da,0,100);
  S.ideoLog.unshift({y:S.year,t:why,dx,da});if(S.ideoLog.length>40)S.ideoLog.pop();
  const after=ideoLabel(S.party.ideo);
  if(after!==before){
    const dir=dx>0?'para a direita':'para a esquerda';
    addLog(`Pelas suas decisões, o ${S.party.sigla} migrou ${dir}: agora é ${after.toLowerCase()}.`,'e');
    modal({kind:'texto',ic:'papel',titulo:'Seu partido mudou de lado',txt:`Você declarou um partido de ${ideoLabel(S.decl).toLowerCase()}, mas as suas decisões ("${why}" e outras) empurraram o ${S.party.sigla} ${dir}. Hoje ele é ${after.toLowerCase()}. Aliados, eleitores e rivais já perceberam.`});
  }
}
function ideoYear(){
  const a=S.snap;if(!a)return;const t=S.tx,t0=a.tx,b=S.budget,b0=a.budget,d=k=>t[k]-t0[k];
  const L=d('igf')*5+d('div')*.25+d('minHigh')*.2+d('top')*.3+d('corp')*.12+d('exempt')*1.2-d('com')*.06-d('serv')*.06;
  if(Math.abs(L)>.3)ideoAct(-clamp(L*.8,-5,5),L>0?'Tributação mais progressiva':'Alívio tributário aos mais ricos e às empresas');
  const soc=(b.previd+b.assist+b.saude+b.educ)-(b0.previd+b0.assist+b0.saude+b0.educ);
  if(Math.abs(soc)>.12)ideoAct(-clamp(soc*7,-4,4),soc>0?'Mais gasto social':'Cortes no gasto social');
  const seg=(b.seg+b.def)-(b0.seg+b0.def);
  if(Math.abs(seg)>.05)ideoAct(clamp(seg*12,-3,3),seg>0?'Mais verba para segurança e defesa':'Menos verba para segurança e defesa',clamp(seg*20,-4,4));
  // regime puxa o eixo autoritário
  S.auth=clamp(S.auth+((AUTHBASE[S.regime]||30)-S.auth)*.08,0,100);
  // fidelidade à base: quem votou numa ideologia e vê outra
  const gap=Math.abs(S.party.ideo-S.decl);S.base=clamp(100-gap*1.1,0,100);
  if(gap>25)S.pop-=Math.min(1.5,(gap-25)*.03);
  S.parties.forEach(p=>{if(!p.player)p.rel=clamp(p.rel+clamp((45-Math.abs(p.ideo-S.party.ideo))*.04,-1.8,1.8),0,100)});
  S.elite+=S.party.ideo*.01;
}
function ideoPEC(e){
  ideoAct(clamp(e.ideo*.06,-5,5),'PEC promulgada');
  const n=e.provs.filter(p=>/mandato|reelei|regime|decreto|militar|censura/i.test(p.t)).length;
  if(n)S.auth=clamp(S.auth+n*4,0,100);
}
function viewIdeologia(){
  const p=S.party,x=v=>20+(v+100)*1.8;
  const svg=`<svg viewBox="0 0 400 56" role="img" aria-label="Posição declarada e real do partido"><defs><linearGradient id="gi" x1="0" x2="1"><stop offset="0" stop-color="#d95a43"/><stop offset=".5" stop-color="#93a9a8"/><stop offset="1" stop-color="#4f9bc9"/></linearGradient></defs>
   <rect x="20" y="22" width="360" height="6" rx="3" fill="url(#gi)" opacity=".55"/>
   <circle cx="${x(S.decl)}" cy="25" r="8" fill="none" stroke="#e9f0ec" stroke-width="2" stroke-dasharray="3 2"/>
   <circle cx="${x(p.ideo)}" cy="25" r="7" fill="${p.cor}" stroke="#fff" stroke-width="2"/>
   <text x="20" y="52" fill="#93a9a8" font-size="11" font-family="IBM Plex Mono,monospace">esquerda</text><text x="380" y="52" fill="#93a9a8" font-size="11" text-anchor="end" font-family="IBM Plex Mono,monospace">direita</text></svg>`;
  return `<h2>Posição real do partido</h2><div class="panel">${svg}
   <p style="margin:6px 0">Você declarou: <b>${ideoLabel(S.decl)}</b>. Pelo que faz, hoje o ${p.sigla} é <b style="color:var(--gold)">${ideoLabel(p.ideo)}</b> <span class="mono mute">(${p.ideo>S.decl?'+':''}${f0(p.ideo-S.decl)} pontos)</span>.</p>
   ${meter('Fidelidade da base',S.base,S.base<55?'r':'g')}${meter('Mão forte',S.auth,S.auth>65?'r':'')}
   <p class="small mute" style="margin:0">Eixo de poder: <b>${authLabel(S.auth)}</b>. Privatizar, cortar imposto de ricos e endurecer a segurança empurram para a direita. Gasto social, imposto sobre fortunas e estatização, para a esquerda. Decretos, repressão e mudanças de regra eleitoral aumentam a mão forte. Se a distância da sua promessa passar de 25 pontos, sua base cobra e a popularidade cai.</p>
   ${S.ideoLog.length?`<p class="small mute" style="margin:8px 0 2px">Últimas decisões que mexeram na posição:</p>${S.ideoLog.slice(0,6).map(l=>`<div class="row small" style="justify-content:space-between;border-top:1px solid var(--line);padding:3px 0"><span><span class="mono mute">${l.y}</span> ${l.t}</span><b class="mono ${l.dx>0?'':'up'}" style="color:${l.dx>0?'#4f9bc9':l.dx<0?'#d95a43':'var(--mute)'}">${l.dx?(l.dx>0?'direita ':'esquerda ')+Math.abs(l.dx).toFixed(1):''}${l.da?` · força ${sg(l.da,0)}`:''}</b></div>`).join('')}`:''}</div>`;
}

// ----- dilemas políticos adicionais (condicionais) -----
const pubCo=()=>S.companies.filter(c=>!c.priv);
const EVENTOS2=[
 {id:'caminh',ic:'punho',t:'Greve dos caminhoneiros',txt:'Estradas bloqueadas, prateleiras vazias e o diesel nas alturas. Os motoristas exigem tabela de frete e preço do combustível.',cond:()=>S.infl>5||S.idx.infra<60,
  op:[{t:'Subsidiar o diesel (-20 bi)',f:()=>{S.treasury-=20;S.infl-=.6;S.pop+=3;ideoAct(-2,'Subsidiou o diesel')}},
      {t:'Negociar tabela de frete',f:()=>{S.infl+=.8;S.pop+=2;S.elite-=2}},
      {t:'Mandar a tropa desobstruir as estradas',f:()=>{S.mil+=5;S.pop-=7;ideoAct(3,'Mandou tropas contra a greve',7)}}]},
 {id:'rating',ic:'queda',t:'Agência rebaixa a nota do país',txt:'O mercado vê risco fiscal. Os juros sobem e investidores pedem sinais.',cond:()=>S.debt/S.pib>.85||S.cred<50,
  op:[{t:'Anunciar ajuste fiscal duro',f:()=>{S.cred=clamp(S.cred+8,0,100);S.pop-=3;S.debt-=10;ideoAct(3,'Ajuste fiscal sob pressão do mercado')}},
      {t:'Culpar o mercado e manter o rumo',f:()=>{S.cred=clamp(S.cred-5,0,100);S.pop+=1;ideoAct(-1,'Enfrentou o mercado')}},
      {t:'Propor reforma administrativa',f:()=>{S.cred=clamp(S.cred+5,0,100);S.reform.adm=Math.min(1,(S.reform.adm||0)+1);S.elite+=2;S.pop-=2;ideoAct(3,'Reforma administrativa')}}]},
 {id:'fmi',ic:'moeda',t:'Credores exigem privatizações',txt:'Para renegociar a dívida, os credores pedem a venda de estatais.',cond:()=>S.debt/S.pib>1&&pubCo().length>0,
  op:[{t:'Privatizar uma estatal',f:()=>{const c=pick(pubCo());privatizar(c.id,true);S.cred=clamp(S.cred+6,0,100);ideoAct(5,'Privatizou por exigência dos credores')}},
      {t:'Recusar e renegociar sozinho',f:()=>{S.cred=clamp(S.cred-6,0,100);S.pop+=2;ideoAct(-2,'Recusou imposição dos credores')}}]},
 {id:'cpi',ic:'papel',t:'Pedido de CPI e de impeachment',txt:'A oposição reúne assinaturas contra seu governo e cobra explicações sobre o escândalo.',cond:()=>S.scandal>20,w:2.5,
  op:[{t:'Negociar com o Centrão (-15 bi em emendas)',f:()=>{S.treasury-=15;S.scandal=Math.max(0,S.scandal-12);S.parties.forEach(p=>{if(p.id==='cd')p.rel=clamp(p.rel+15,0,100)});ideoAct(-Math.sign(S.party.ideo)*2,'Aliança fisiológica com o Centrão')}},
      {t:'Enfrentar e abrir os documentos',f:()=>{S.scandal=Math.max(0,S.scandal-18);S.pop-=2;S.elite-=2}},
      {t:'Atacar a imprensa e a oposição',f:()=>{S.scandal+=4;S.mil+=2;ideoAct(2,'Atacou imprensa e oposição',8)}}]},
 {id:'stf',ic:'livro',t:'Conflito com o Judiciário',txt:'A corte derrubou uma medida do governo e o clima esquentou entre os poderes.',cond:()=>S.regime==='parlamentarismo'||S.regime==='presidencialismo'||S.regime==='aristocracia',
  op:[{t:'Acatar a decisão',f:()=>{S.pop+=1;ideoAct(0,'Respeitou o Judiciário',-3)}},
      {t:'Atacar o Judiciário em público',f:()=>{S.pop-=2;S.mil+=2;ideoAct(2,'Atacou o Judiciário',8)}},
      {t:'Propor ampliar a corte',f:()=>{S.scandal+=6;S.elite-=3;ideoAct(0,'Tentou ampliar a corte',12)}}]},
 {id:'pm',ic:'punho',t:'Motim de policiais por salário',txt:'Policiais cruzam os braços e a criminalidade sobe. Os sindicatos pedem reajuste.',cond:()=>ratioOf('seg')<.95,
  op:[{t:'Dar o reajuste (-12 bi)',f:()=>{S.treasury-=12;S.idx.seg+=4;S.mil+=3}},
      {t:'Anistiar os amotinados e endurecer as regras',f:()=>{S.mil+=5;S.pop-=2;ideoAct(3,'Anistiou amotinados e endureceu',5)}},
      {t:'Prender os líderes',f:()=>{S.mil-=4;S.pop-=3;ideoAct(2,'Prendeu líderes de motim',8)}}]},
 {id:'terra',ic:'sol',t:'Ocupações de terra e bancada rural',txt:'Movimentos sem-terra ocupam fazendas e a bancada ruralista exige reação.',cond:()=>true,
  op:[{t:'Acelerar a reforma agrária (-14 bi)',f:()=>{S.treasury-=14;S.elite-=4;S.pop+=3;reg('nordeste').dev+=2;ideoAct(-4,'Reforma agrária')}},
      {t:'Reintegração de posse e apoio ao agro',f:()=>{S.elite+=4;S.pop-=3;S.mil+=2;ideoAct(4,'Apoiou os ruralistas',3)}},
      {t:'Mediar e adiar',f:()=>{S.pop-=1}}]},
 {id:'desmat',ic:'gota',t:'Desmatamento recorde e pressão externa',txt:'Imagens de satélite mostram floresta no chão. Compradores europeus ameaçam barreiras.',cond:()=>S.mining>55||S.idx.amb<NEU-5,
  op:[{t:'Reforçar a fiscalização (-10 bi)',f:()=>{S.treasury-=10;S.idx.amb+=7;S.ind-=.6;S.pop+=2;ideoAct(-2,'Reforçou a fiscalização ambiental');if(typeof tradeNudge==='function')tradeNudge('esp',-2)}},
      {t:'Ignorar as críticas',f:()=>{S.pop-=1;S.elite+=2;ideoAct(2,'Ignorou o desmatamento');if(typeof tradeNudge==='function')tradeNudge('esp',4)}}]},
 {id:'costumes',ic:'livro',t:'Pauta de costumes no Congresso',txt:'A bancada conservadora e os movimentos de direitos civis pedem que o governo escolha um lado.',cond:()=>true,
  op:[{t:'Apoiar a bancada conservadora',f:()=>{S.parties.forEach(p=>{if(p.ideo>40)p.rel=clamp(p.rel+8,0,100);if(p.ideo<-40)p.rel=clamp(p.rel-8,0,100)});S.pop-=1;ideoAct(4,'Apoiou a pauta de costumes conservadora')}},
      {t:'Defender os direitos civis',f:()=>{S.parties.forEach(p=>{if(p.ideo<-40)p.rel=clamp(p.rel+8,0,100);if(p.ideo>40)p.rel=clamp(p.rel-8,0,100)});S.pop+=1;ideoAct(-4,'Defendeu os direitos civis')}},
      {t:'Evitar o tema',f:()=>{S.pop-=1}}]},
 {id:'armas',ic:'cruz',t:'Debate sobre armas de fogo',txt:'Lobby de caçadores e atiradores contra associações de vítimas de violência.',cond:()=>true,
  op:[{t:'Flexibilizar o acesso a armas',f:()=>{S.mil+=2;S.idx.seg-=3;S.pop-=1;ideoAct(3,'Flexibilizou armas',3)}},
      {t:'Restringir e fiscalizar',f:()=>{S.idx.seg+=3;S.pop+=1;ideoAct(-3,'Restringiu armas')}}]},
 {id:'fake',ic:'papel',t:'Onda de desinformação nas redes',txt:'Boatos virais atacam o governo e as instituições. Plataformas dizem que não podem agir sozinhas.',cond:()=>S.year>2026,
  op:[{t:'Regular as plataformas',f:()=>{S.pop+=1;S.elite-=2;ideoAct(-1,'Regulou plataformas',3);if(typeof tradeNudge==='function')tradeNudge('usa',3)}},
      {t:'Criar um órgão de checagem oficial',f:()=>{S.scandal+=3;ideoAct(0,'Criou checagem oficial',6)}},
      {t:'Deixar como está',f:()=>{S.pop-=2}}]},
 {id:'trab',ic:'punho',t:'Reforma trabalhista em pauta',txt:'Empresários querem flexibilizar contratos. Centrais sindicais prometem greve geral.',cond:()=>true,
  op:[{t:'Flexibilizar as regras',f:()=>{S.unemp-=.6;S.pop-=3;S.elite+=4;S.tx.folha=clamp(S.tx.folha-1,0,40);ideoAct(5,'Reforma trabalhista flexibilizadora')}},
      {t:'Fortalecer sindicatos e proteção',f:()=>{S.unemp+=.4;S.pop+=3;S.elite-=4;ideoAct(-5,'Fortaleceu a proteção ao trabalho')}}]},
 {id:'refugio',ic:'cruz',t:'Crise migratória na fronteira',txt:'Milhares de refugiados cruzam a fronteira do Norte. A população local está dividida.',cond:()=>true,
  op:[{t:'Acolher com abrigo e documentos (-10 bi)',f:()=>{S.treasury-=10;S.reform.imig=Math.min(300,S.reform.imig+40);S.pop-=1;ideoAct(-3,'Acolheu refugiados')}},
      {t:'Fechar a fronteira',f:()=>{S.mil+=3;S.pop+=1;ideoAct(3,'Fechou a fronteira',3)}}]},
 {id:'combust',ic:'gota',t:'Preço dos combustíveis',txt:'A gasolina sobe com o petróleo. A estatal pode segurar o preço ou seguir o mercado.',cond:()=>S.companies.some(c=>c.id==='petro'),
  op:[{t:'Congelar o preço na estatal',f:()=>{S.infl-=.5;S.pop+=2;const c=S.companies.find(c=>c.id==='petro');if(c&&!c.priv)c.lucro=Math.max(0,c.lucro-3);ideoAct(-2,'Segurou preços na estatal')}},
      {t:'Seguir o preço do mercado',f:()=>{S.infl+=.5;S.pop-=2;S.elite+=2;ideoAct(2,'Alinhou preços ao mercado')}}]},
 {id:'cotas',ic:'livro',t:'Ações afirmativas em revisão',txt:'Um projeto quer rever as cotas em universidades e concursos.',cond:()=>true,
  op:[{t:'Manter e ampliar as cotas',f:()=>{S.idx.educ+=1;S.pop+=1;ideoAct(-3,'Ampliou cotas')}},
      {t:'Rever e restringir',f:()=>{S.elite+=2;S.pop-=2;ideoAct(3,'Restringiu cotas')}}]},
 {id:'bigtech',ic:'moeda',t:'Regulação e taxação das big techs',txt:'Gigantes da tecnologia lucram em Aurora e pagam pouco. Os EUA avisam que reagiriam.',cond:()=>S.year>2026,
  op:[{t:'Taxar as plataformas',f:()=>{S.treasury+=14;S.elite-=2;S.pop+=2;ideoAct(-2,'Taxou big techs');if(typeof tradeNudge==='function')tradeNudge('usa',6)}},
      {t:'Atrair seus investimentos com isenções',f:()=>{S.ind+=.4;S.elite+=2;ideoAct(2,'Isentou big techs');if(typeof tradeNudge==='function')tradeNudge('usa',-3)}}]},
 {id:'goveapoio',ic:'coroa',t:'Pressão por um governo forte',txt:'Generais e empresários, preocupados com a desordem, sugerem fechar o Congresso "por um tempo".',cond:()=>(S.regime==='parlamentarismo'||S.regime==='presidencialismo')&&S.auth>=55&&S.mil>=45,w:4,
  op:[{t:'Aceitar um pacote de segurança sem fechar nada',f:()=>{S.mil+=8;S.pop-=3;ideoAct(3,'Aceitou o pacote de mão forte',10)}},
      {t:'Fechar o Congresso: autogolpe',f:()=>{S.pop-=10;S.elite-=4;S.mil+=6;applyRegime('ditadura');S.auth=clamp(S.auth+15,0,100);ideoAct(8,'Autogolpe',0);modal({kind:'regime',key:'ditadura',titulo:'Autogolpe',txt:'Você fechou o Congresso com apoio dos quartéis. Agora governa por decreto, sem freios institucionais.'})}},
      {t:'Recusar e reafirmar a democracia',f:()=>{S.mil-=8;S.pop+=3;ideoAct(0,'Recusou aventura autoritária',-6)}}]},
 {id:'abertura',ic:'livro',t:'Clamor por abertura política',txt:'Estudantes, igrejas e empresários pedem eleições livres e fim do regime de exceção.',cond:()=>S.regime==='ditadura'&&(S.auth<55||S.pop>60),w:3,
  op:[{t:'Convocar constituinte e voltar à democracia presidencialista',f:()=>{applyRegime('presidencialismo');S.pop+=8;S.mil-=8;S.auth=clamp(S.auth-25,0,100);modal({kind:'regime',key:'presidencialismo',titulo:'Abertura política',txt:'O regime de exceção terminou. Uma constituinte reorganiza o país e você disputa a primeira eleição.'});election(true)}},
      {t:'Manter a ordem e adiar',f:()=>{S.pop-=5;S.mil+=3;ideoAct(2,'Adiou a abertura política',6)}}]},
 {id:'conspira',ic:'coroa',t:'Conspiração na corte',txt:'Nobres influentes articulam para tirar poder da coroa.',cond:()=>S.regime==='monarquia'||S.regime==='aristocracia',
  op:[{t:'Comprar a lealdade dos nobres (-15 bi)',f:()=>{S.treasury-=15;S.elite+=6;S.scandal+=3}},
      {t:'Prender os conspiradores',f:()=>{S.elite-=6;S.mil+=4;S.pop-=2;ideoAct(1,'Prendeu nobres conspiradores',8)}},
      {t:'Ceder poderes ao conselho',f:()=>{S.elite+=4;S.pop+=2;ideoAct(0,'Cedeu poderes',-8)}}]},
 {id:'china',ic:'moeda',t:'Oferta de investimentos chineses',txt:'Empresas da China propõem portos, ferrovias e energia em troca de contratos de longo prazo.',cond:()=>S.year>2026,
  op:[{t:'Aceitar (+30 bi)',f:()=>{S.treasury+=30;S.idx.infra+=3;S.elite+=1;if(typeof tradeNudge==='function'){tradeNudge('chn',-3);tradeNudge('usa',4)}}},
      {t:'Recusar e buscar parceiros ocidentais',f:()=>{S.pop+=1;if(typeof tradeNudge==='function'){tradeNudge('usa',-3);tradeNudge('chn',3)}}}]}
];
function pickEvent(){
  S.evSeen=S.evSeen||{};const pool=[];
  EVENTOS.forEach(e=>pool.push([e,1]));
  EVENTOS2.forEach(e=>{if((S.year-(S.evSeen[e.id]??-9))>=4&&(!e.cond||e.cond()))pool.push([e,e.w||1.2])});
  let tot=pool.reduce((a,x)=>a+x[1],0),r=Math.random()*tot,ev=pool[0][0];
  for(const[e,w]of pool){r-=w;if(r<=0){ev=e;break}}
  S.evSeen[ev.id]=S.year;return ev;
}
// ===== Comércio exterior, estoques e riquezas do solo =====
// Base: Brasil 2025 (MDIC/Comex Stat: exportações US$ 348,7 bi, importações US$ 280,4 bi; Banco Central: serviços -US$ 52,9 bi).
// Valores por produto e país são estimativas calibradas para fechar nesses totais; tarifas dos outros países são médias aproximadas.
const PIBUS=2280,KB=1000/PIBUS;
const CT=[
 {k:'chn',n:'China',c:'#d95a43',ret:.5,t0:7,cm:1,rel:62},{k:'usa',n:'Estados Unidos',c:'#4f9bc9',ret:.7,t0:12,cm:1,rel:50},
 {k:'arg',n:'Argentina',c:'#8ec5e6',ret:.2,t0:1,cm:0,rel:60},{k:'nld',n:'Países Baixos',c:'#e3ab3c',ret:.15,t0:2.5,cm:.8,rel:65},
 {k:'esp',n:'Espanha',c:'#c06aa8',ret:.15,t0:2.5,cm:.8,rel:65},{k:'deu',n:'Alemanha',c:'#8a7fd1',ret:.15,t0:2.5,cm:.8,rel:65},
 {k:'mex',n:'México',c:'#58b88a',ret:.3,t0:8,cm:1,rel:55},{k:'can',n:'Canadá',c:'#e6836b',ret:.3,t0:5,cm:1,rel:60},
 {k:'ind',n:'Índia',c:'#d98c3f',ret:.5,t0:18,cm:1,rel:55},{k:'jpn',n:'Japão',c:'#a67c52',ret:.2,t0:4,cm:1,rel:62},
 {k:'kor',n:'Coreia do Sul',c:'#5fb3b3',ret:.2,t0:5,cm:1,rel:58},{k:'rus',n:'Rússia',c:'#93a9a8',ret:.4,t0:8,cm:1,rel:45},
 {k:'chl',n:'Chile',c:'#7fb069',ret:.1,t0:1,cm:.3,rel:65},{k:'sau',n:'Arábia Saudita',c:'#b5653a',ret:.1,t0:5,cm:1,rel:55},
 {k:'rw',n:'Demais países',c:'#6b7580',ret:.15,t0:8,cm:1,rel:55}];
const CK=CT.map(c=>c.k),CN=Object.fromEntries(CT.map(c=>[c.k,c]));
const XT={chn:100.1,usa:37.7,arg:18.1,nld:11.7,esp:8.8,mex:7.7,can:7.3,ind:6.9,deu:6.0,rus:1.5,jpn:5.0,kor:4.5,chl:6.0,sau:3.5};
const MT={chn:70.9,usa:45.2,deu:14.4,arg:12.9,rus:9.4,ind:7.0,mex:6.0,esp:3.0,can:3.0,nld:2.0,jpn:6.0,kor:6.5,chl:3.0,sau:2.5};
const GX=348.7,GM=280.4;
// Produtos físicos com estoque (Mt, ano 2025): P produção, M importação, C consumo interno, X exportação, S estoque final, px US$/t
const CM={
 soja:{n:'Soja em grão',P:169,M:.3,C:61,X:108,S:5.5,px:425,sec:'agro',w:.02,pass:.6,el:.8,tm:0},
 milho:{n:'Milho',P:135,M:1,C:95,X:40,S:12,px:215,sec:'agro',w:.015,pass:.6,el:.9,tm:.5},
 trigo:{n:'Trigo',P:7.5,M:6.2,C:12.8,X:.8,S:2,px:290,sec:'agro',w:.02,pass:1,el:1,tm:.4},
 cafe:{n:'Café',P:3.65,M:.1,C:1.35,X:2.4,S:.6,px:6200,sec:'agro',w:.02,pass:.5,el:.6,tm:1},
 acucar:{n:'Açúcar',P:42,M:0,C:11,X:31,S:3,px:410,sec:'agro',w:.015,pass:.5,el:.9,tm:1},
 bovina:{n:'Carne bovina',P:11.7,M:.1,C:8.2,X:3.5,S:0,px:4750,sec:'agro',w:.05,pass:.5,el:1.1,tm:1,nostock:1},
 frango:{n:'Carne de frango',P:15.5,M:0,C:10.2,X:5.3,S:0,px:1900,sec:'agro',w:.03,pass:.5,el:1.1,tm:1,nostock:1},
 algod:{n:'Algodão',P:3.55,M:.1,C:.65,X:3,S:.35,px:1300,sec:'agro',w:0,pass:.6,el:1,tm:.5},
 petro:{n:'Petróleo cru',P:188,M:8,C:98,X:98,S:14,px:450,sec:'extr',w:0,pass:.5,el:.8,tm:0},
 deriv:{n:'Diesel e derivados',P:87,M:25,C:103,X:9,S:9,px:650,sec:'transf',w:.08,pass:.8,el:1,tm:.1},
 ferro:{n:'Minério de ferro',P:436,M:0,C:20,X:416,S:30,px:78,sec:'extr',w:0,pass:.5,el:.7,tm:0},
 fert:{n:'Fertilizantes',P:8.5,M:41.5,C:49.5,X:.5,S:8.5,px:410,sec:'transf',w:0,pass:1,el:1,tm:0},
 aco:{n:'Aço',P:33,M:6.2,C:27.2,X:12,S:3,px:650,pxm:900,sec:'transf',w:0,pass:.7,el:1.5,tm:.9},
 celul:{n:'Celulose',P:26,M:0,C:7,X:19,S:2,px:480,sec:'agro',w:0,pass:.5,el:.8,tm:1}
};
Object.keys(CM).forEach(k=>{const d=CM[k];d.nc=d.S/(d.C+d.X);d.k=k;d.pm=d.pxm||d.px;d.vx=d.X*d.px/1000;d.vm=d.M*d.pm/1000});
const CMK=Object.keys(CM);
// Linhas sem controle de estoque. t: 1 primário, 2 secundário. sec: setor que dá escala. el: elasticidade à tarifa.
const NSX=[
 {k:'farelo',n:'Farelo e óleo de soja',t:1,v:9.2,sec:'agro',el:.9},{k:'ouro',n:'Ouro',t:1,v:7.5,sec:'extr',el:.5},
 {k:'metais',n:'Alumina, cobre, nióbio e outros metais',t:1,v:11,sec:'extr',el:.8},{k:'suco',n:'Suco de laranja',t:1,v:2.3,sec:'agro',el:.9},
 {k:'fumo',n:'Fumo',t:1,v:1.9,sec:'agro',el:.9},{k:'madeira',n:'Madeira e móveis',t:2,v:5,sec:'transf',el:1.5},
 {k:'aliproc',n:'Alimentos processados',t:2,v:12,sec:'transf',el:1.4},{k:'avioes',n:'Aviões e aeronaves',t:2,v:3.5,sec:'transf',el:1},
 {k:'veic',n:'Veículos e autopeças',t:2,v:12,sec:'transf',el:2},{k:'maq',n:'Máquinas e equipamentos',t:2,v:9.5,sec:'transf',el:2},
 {k:'quim',n:'Químicos e plásticos',t:2,v:9,sec:'transf',el:1.8},{k:'couro',n:'Couros, calçados e têxteis',t:2,v:3.8,sec:'transf',el:2},
 {k:'papel',n:'Papel e embalagens',t:2,v:3,sec:'transf',el:1.5},{k:'demaisx',n:'Demais produtos industriais',t:2,v:0,sec:'transf',el:1.8}];
const NSM=[
 {k:'gas',n:'Gás natural e GNL',t:1,v:6.5,tm:0,eps:.6},{k:'carvao',n:'Carvão e coque',t:1,v:3,tm:0,eps:.5},
 {k:'farma',n:'Medicamentos e farmacêuticos',t:2,v:14.6,tm:.4,eps:.6},{k:'semic',n:'Semicondutores e eletrônicos',t:2,v:14.2,tm:.1,eps:.9},
 {k:'telecom',n:'Telecom e informática',t:2,v:14,tm:.5,eps:1},{k:'veicm',n:'Veículos e autopeças',t:2,v:26,tm:2.6,eps:1.4},
 {k:'maqm',n:'Máquinas e equipamentos',t:2,v:38,tm:.8,eps:1.2},{k:'quimm',n:'Químicos orgânicos e inorgânicos',t:2,v:30,tm:.7,eps:1},
 {k:'alimm',n:'Alimentos e bebidas',t:1,v:7,tm:1.2,eps:1.2},{k:'metm',n:'Metais não ferrosos e obras de ferro',t:2,v:8,tm:1,eps:1.2},
 {k:'demaism',n:'Demais manufaturados',t:2,v:0,tm:1.6,eps:1.4}];
// serviços (terciário): receitas e despesas em US$ bi. Saldo real de 2025 (BCB): -52,9.
const SVX=[{k:'sv_viag',n:'Turismo de estrangeiros',v:7},{k:'sv_transp',n:'Transportes',v:8},{k:'sv_ti',n:'Telecom, TI e informação',v:8},
 {k:'sv_emp',n:'Consultoria e serviços empresariais',v:11},{k:'sv_fin',n:'Serviços financeiros e seguros',v:3},{k:'sv_pi',n:'Propriedade intelectual',v:1.5},
 {k:'sv_man',n:'Manutenção e reparos',v:3},{k:'sv_out',n:'Outros serviços',v:6.7}];
const SVM=[{k:'sm_viag',n:'Viagens de brasileiros ao exterior',v:19},{k:'sm_transp',n:'Fretes e transportes',v:19},{k:'sm_alug',n:'Aluguel de equipamentos (plataformas de petróleo)',v:17},
 {k:'sm_ti',n:'Telecom, TI e informação',v:12},{k:'sm_pi',n:'Royalties e propriedade intelectual',v:9},{k:'sm_emp',n:'Serviços empresariais',v:13},
 {k:'sm_fin',n:'Serviços financeiros e seguros',v:5},{k:'sm_out',n:'Governo e outros serviços',v:7.1}];
// afinidade entre produto e país (pesos relativos; o ajuste proporcional fecha os totais reais por país)
const SXW={soja:{chn:90,esp:3,nld:2,ind:.5,kor:.3,jpn:.2,rw:5},milho:{jpn:8,kor:8,esp:10,nld:4,sau:2,chn:3,rw:60},trigo:{rw:100},
 cafe:{usa:16,deu:14,esp:4,nld:3,jpn:6,can:3,kor:2,chn:2,rus:3,rw:45},acucar:{chn:12,ind:6,sau:4,esp:1,rw:70},bovina:{chn:45,usa:12,chl:5,rw:38},
 frango:{chn:6,jpn:12,sau:14,mex:4,nld:5,esp:1,rw:58},algod:{chn:12,ind:1,rw:80},petro:{chn:45,usa:15,ind:8,nld:8,esp:4,kor:2,chl:3,rw:15},
 deriv:{usa:14,nld:12,chl:5,mex:3,arg:4,esp:4,rw:55},ferro:{chn:70,jpn:6,kor:3,nld:6,deu:3,rw:12},celul:{chn:38,usa:18,nld:8,esp:3,deu:3,rw:30},
 aco:{usa:40,mex:8,arg:6,can:4,chn:1,kor:1,rw:40},farelo:{esp:12,nld:10,deu:6,chn:10,ind:6,rw:55},ouro:{can:20,nld:8,usa:5,rw:60},
 metais:{chn:40,can:10,nld:8,deu:5,usa:5,rw:28},suco:{nld:28,usa:20,deu:8,esp:6,jpn:6,rw:30},fumo:{chn:12,nld:5,deu:3,usa:3,ind:1,rw:70},
 madeira:{usa:25,can:3,nld:4,deu:3,esp:3,mex:4,arg:5,chn:6,rw:47},aliproc:{chn:14,usa:10,arg:5,sau:8,nld:5,deu:3,jpn:4,rw:51},
 avioes:{usa:45,can:6,nld:5,deu:3,esp:3,rw:38},veic:{arg:38,mex:8,usa:12,chl:8,deu:2,can:2,rw:30},maq:{usa:20,arg:15,mex:8,chl:5,can:4,deu:4,rw:40},
 quim:{usa:14,arg:14,chn:12,nld:5,deu:4,mex:5,ind:8,rw:38},couro:{usa:18,arg:8,nld:4,deu:5,esp:4,chn:10,rw:51},
 papel:{arg:18,chl:8,mex:5,usa:10,rw:55},demaisx:{usa:10,arg:12,chn:6,mex:6,can:3,nld:4,esp:3,deu:4,ind:2,jpn:2,kor:2,rus:1,chl:6,sau:2,rw:37}};
const SMW={petro:{usa:30,arg:25,sau:5,rw:40},deriv:{usa:40,rus:20,ind:5,arg:5,nld:2,rw:28},gas:{usa:45,arg:20,rw:35},carvao:{usa:30,can:10,rus:10,rw:50},
 fert:{rus:25,chn:12,can:15,usa:4,sau:4,rw:40},trigo:{arg:85,usa:5,can:5,rw:5},aco:{chn:55,kor:8,ind:3,deu:4,rw:30},
 soja:{arg:40,rw:60},milho:{arg:40,rw:60},cafe:{rw:100},bovina:{arg:40,rw:60},algod:{usa:30,arg:10,rw:60},acucar:{rw:100},frango:{arg:20,rw:80},celul:{rw:100},ferro:{rw:100},
 farma:{usa:14,deu:18,chn:10,ind:8,rw:50},semic:{chn:55,usa:8,kor:8,jpn:3,rw:26},telecom:{chn:60,usa:6,mex:3,kor:4,rw:27},
 veicm:{arg:22,deu:12,chn:18,mex:8,usa:10,jpn:6,kor:5,ind:4,rw:15},maqm:{chn:28,deu:14,usa:18,jpn:5,ind:3,kor:3,mex:3,esp:1,rw:25},
 quimm:{usa:18,chn:18,deu:12,ind:6,esp:2,arg:4,rw:40},alimm:{arg:18,chl:12,esp:8,nld:3,rw:59},metm:{chn:40,usa:8,ind:5,kor:3,deu:3,can:5,rw:36},
 demaism:{chn:38,usa:8,deu:5,ind:5,mex:3,arg:6,jpn:2,kor:2,rw:31}};
// tarifas médias que cada país aplica aos produtos do Brasil. EUA: 25% adicional desde jul/2026 sobre cerca de 3 mil itens, aço e alumínio 50%,
// isentos carne bovina, café, suco, petróleo bruto e aviões. União Europeia: acordo Mercosul-UE em vigor desde mai/2026.
const USX={petro:0,cafe:0,bovina:0,suco:0,avioes:0,ouro:0,celul:10,soja:5,ferro:3,aco:50,metais:50,milho:8,acucar:25,algod:8,deriv:8,farelo:10};
const TFAC=p=>({ferro:.3,petro:.3,ouro:.2,metais:.5,deriv:.5,soja:.8,farelo:1,milho:1.3,cafe:.8,acucar:1.8,bovina:1.6,frango:1.6,celul:.3,algod:1,trigo:1,aco:1,suco:1.2,fumo:1.2}[p]??1);
// riquezas do solo (ordem de grandeza; fontes: USGS, ANP, Embrapa)
const SOLO=[
 ['Nióbio','~90% da produção mundial','Araxá e Catalão. Insumo de aços especiais',1],['Minério de ferro','Cerca de 15 a 19% das reservas mundiais','Carajás e Quadrilátero Ferrífero. 2º maior exportador',1],
 ['Petróleo (pré-sal)','~14 bi de barris provados; produção perto de 4 mi de barris por dia','Santos e Campos. Brasil exporta cru e importa derivados',1],
 ['Bauxita e alumina','Cerca de 9% das reservas mundiais','Pará e Minas Gerais',1],['Manganês','Cerca de 10 a 15% das reservas','Pará e Mato Grosso do Sul',1],
 ['Terras raras','2ª maior reserva do mundo','Pouco explorada. Insumo de ímãs, baterias e defesa',0],['Grafite e lítio','Reservas relevantes e em expansão','Minas e Bahia. Minerais da transição energética',0],
 ['Água doce','~12% da água doce do planeta','Amazônia, Pantanal e aquíferos',0],['Terra arável e clima','Maior produtor de soja, café, açúcar e suco de laranja','Solo e chuva são o ativo do agro',1]];
const FALTAS=[['Potássio','~95% importado'],['Fertilizantes (NPK)','~85% importado'],['Trigo','~50% importado'],['Diesel e derivados','~25% do consumo importado'],
 ['Semicondutores','~100% importado'],['Insumos farmacêuticos','~90% importado'],['Carvão metalúrgico','~100% importado']];

// ---- calibração: ajuste proporcional (IPF) para fechar totais por país ----
function ipf(rows,seeds,col){
  const tot=rows.reduce((a,r)=>a+r.v,0),T={};let s0=0;CK.forEach(c=>{if(c!=='rw'){T[c]=col[c];s0+=col[c]}});T.rw=Math.max(1,tot-s0);
  const A={};rows.forEach(r=>{A[r.k]={};let s=0;CK.forEach(c=>{const v=((seeds[r.k]||{})[c]||0)+.3;A[r.k][c]=v;s+=v});CK.forEach(c=>A[r.k][c]*=r.v/s)});
  for(let it=0;it<60;it++){
    CK.forEach(c=>{let s=0;rows.forEach(r=>s+=A[r.k][c]);if(s>0)rows.forEach(r=>A[r.k][c]*=T[c]/s)});
    rows.forEach(r=>{let s=0;CK.forEach(c=>s+=A[r.k][c]);if(s>0)CK.forEach(c=>A[r.k][c]*=r.v/s)});
  }
  return A;
}
const XROWS=[],MROWS=[];
(function(){
  CMK.forEach(k=>{if(CM[k].X>0)XROWS.push({k,n:CM[k].n,t:1,v:CM[k].vx,cm:1,el:CM[k].el,sec:CM[k].sec});if(CM[k].M>0)MROWS.push({k,n:CM[k].n,t:CM[k].sec==='transf'?2:1,v:CM[k].vm,cm:1,tm:CM[k].tm,eps:1})});
  let s=XROWS.reduce((a,r)=>a+r.v,0)+NSX.reduce((a,r)=>a+r.v,0);NSX.find(r=>r.k==='demaisx').v=GX-s;
  NSX.forEach(r=>XROWS.push({...r}));
  let m=MROWS.reduce((a,r)=>a+r.v,0)+NSM.reduce((a,r)=>a+r.v,0);NSM.find(r=>r.k==='demaism').v=GM-m;
  NSM.forEach(r=>MROWS.push({...r,eps:r.eps}));
})();
const XROW=Object.fromEntries(XROWS.map(r=>[r.k,r])),MROW=Object.fromEntries(MROWS.map(r=>[r.k,r]));
const X0=ipf(XROWS,SXW,XT),M0=ipf(MROWS,SMW,MT);
// tarifas deles por país e produto
const TH0={};CT.forEach(c=>{TH0[c.k]={};XROWS.forEach(r=>{TH0[c.k][r.k]=c.k==='usa'?(USX[r.k]??25):+(c.t0*TFAC(r.k)).toFixed(1)})});
// multiplicador médio da nossa tarifa para o padrão ser a tarifa geral
const IMN=(()=>{let a=0,b=0;MROWS.forEach(r=>CK.forEach(c=>{const f=M0[r.k][c];a+=f*(r.tm??1)*CN[c].cm;b+=f}));return b/a})();

// ---- estado ----
function initTrade(){
  const tr=S.tr={c:{},th:{},rel:{},tc:{},tp:{},cap:{},tgt:{},px:{},wd:1,v:0,wx:{},dipl:{},hist:[]};
  CMK.forEach(k=>{const d=CM[k];tr.c[k]={P:d.P,S:d.S,pd:1,pub:0};tr.cap[k]=100;tr.tgt[k]=Math.round(d.nc*12*10)/10;tr.px[k]=1});
  CT.forEach(c=>{tr.th[c.k]=0;tr.rel[c.k]=c.rel;tr.tc[c.k]=0});
  MROWS.forEach(r=>tr.tp[r.k]=0);
  NSX.forEach(r=>tr.px[r.k]=1);
  S.tr._rid=-1;const f=tradeFlow();tr.avgEff0=f.avgEff;tr.avgEff=f.avgEff;tr.ii=f.ii;tr.net=f.expBi-f.impBi;
}
let _rid=0;
const tf=()=>{if(!S.tr)return null;if(S.tr._rid!==_rid||!S.tr.cur){S.tr.cur=tradeFlow();S.tr._rid=_rid}return S.tr.cur};
const tarDev=()=>S.tr&&S.tr.avgEff!=null?S.tr.avgEff-S.tr.avgEff0:0;
function secRatio(s){if(!S.sec)return 1;const b=SECT.filter(x=>x.g===s||x.k===s);const base=s==='agro'?6.1:s==='extr'?3.0:10.9+2.6+3.5+11.5+0;
  if(s==='agro')return S.sec.agro*S.pib/(6.1*1000);if(s==='extr')return S.sec.extr*S.pib/(3.0*1000);return S.sec.transf*S.pib/(10.9*1000)}
const ourTar=(c,p)=>{const r=MROW[p],tr=S.tr;return clamp(S.tariff*(r.tm??1)*IMN*CN[c].cm+tr.tc[c]+tr.tp[p],0,100)};
const ourTar0=(c,p)=>{const r=MROW[p];return 12*(r.tm??1)*IMN*CN[c].cm};
const theirTar=(c,p)=>clamp(TH0[c][p]+S.tr.th[c],0,100);
const relF=c=>1+(S.tr.rel[c]-CN[c].rel)/400;

// ---- fluxos do ano com as regras atuais ----
function tradeFlow(){
  const tr=S.tr,pibR=S.pib/1000,popF=(S.dem?demStats().tot:207.1)/207.1,out={X:{},M:{},cm:{},svx:{},svm:{},cty:{}};
  CK.forEach(c=>out.cty[c]={exp:0,imp:0,thW:0,ourW:0,our0W:0});
  const ar=secRatio('agro'),tr_=secRatio('transf');
  // ----- exportações -----
  XROWS.forEach(r=>{
    const row={tot:0,c:{},lost:0};let wsum=0,fsum=0;const w={};
    CK.forEach(c=>{const t0=TH0[c][r.k],t=theirTar(c,r.k),f=Math.pow((1+t/100)/(1+t0/100),-(r.el||1))*relF(c);w[c]=X0[r.k][c]*f;wsum+=w[c];fsum+=X0[r.k][c]});
    const mf=wsum/fsum;row.mf=mf;
    let total;
    if(r.cm){
      const d=CM[r.k],st=tr.c[r.k],px=tr.px[r.k];
      const Rl=d.sec==='extr'?clamp(S.mining/40,0,2.5)*(.5+.5*S.reserves/100)*Math.pow(pibR,.3):null;
      const P=Rl!==null?d.P*Rl:st.P;
      const C0=d.C*Math.pow(pibR,.4)*popF*(1-.25*(st.pd-1))*(d.nostock?1:1);
      const Stg=tr.tgt[r.k]/12*(C0+d.X);
      const Xw=d.X*mf*Math.pow(px,-.3)*tr.wd;
      const Xcap=tr.cap[r.k]/100*P;
      const Mf=importF(r.k);
      const Mstruct=d.M*.5*Mf.f,Mmax=d.M*1.35*Mf.f*Math.pow(pibR,.5)+.02;
      const surplus=st.S+P+d.M*Mf.f-C0-Stg;
      const X=Math.max(0,d.nostock?Math.min(Xw,Xcap,P-C0+0):Math.min(Xw,Xcap,Math.max(0,surplus)));
      const need=C0+Stg-st.S-P+X;
      const M=d.M>0?clamp(need,Mstruct,Mmax):Math.max(0,Math.min(need,Mmax));
      const supply=st.S+P+M-X;let Ce,Se,unmet;
      if(supply>=C0){Ce=C0;Se=supply-C0;unmet=0}else{Ce=Math.max(.01,supply);Se=0;unmet=C0-supply}
      const cover=Se/(Ce+X),pp=clamp((d.nc-cover)*7,-.25,.9)*(d.nostock?0:1)+unmet/C0*3;
      const impSh=M/Math.max(.01,Ce),pd=Math.pow(px,d.pass)*(1+pp)*(1+Mf.eff/100*impSh);
      const pubEnd=d.nostock?0:Math.max(0,Se-d.nc*(Ce+X));
      out.cm[r.k]={P,C0,Ce,X,Xw,Xcap,M,Mstruct,Mmax,S0:st.S,Se,cover,pp,pd,unmet,pub:pubEnd,cost:(pubEnd-st.pub)*px*d.px/1000*KB,lost:Math.max(0,Math.min(Xw,P)-X)*px*d.px/1000,px,Stg};
      total=X*px*d.px/1000;
    }else{
      const A=(r.sec==='extr'?secRatio('extr'):r.sec==='agro'?ar:tr_)*(r.sec==='transf'?1:1)*tr.px[r.k];
      total=r.v*A*mf;
    }
    let ws=0;CK.forEach(c=>ws+=w[c]);
    CK.forEach(c=>{const v=ws>0?total*w[c]/ws:0;row.c[c]=v;out.cty[c].exp+=v;out.cty[c].thW+=v*theirTar(c,r.k)});
    row.tot=total;out.X[r.k]=row;
  });
  // ----- importações -----
  MROWS.forEach(r=>{
    const row={tot:0,c:{}},w={};let ws=0,w0=0;
    CK.forEach(c=>{const e=ourTar(c,r.k),e0=ourTar0(c,r.k);const f=Math.pow((1+e/100)/(1+e0/100),-(r.eps||1));w[c]=M0[r.k][c]*f;ws+=w[c];w0+=M0[r.k][c]});
    // substituição parcial entre fornecedores
    const lost=w0-ws;if(lost>0)CK.forEach(c=>w[c]+=lost*.45*w[c]/ws);ws=CK.reduce((a,c)=>a+w[c],0);
    let total;
    if(r.cm){const cmv=out.cm[r.k];total=cmv.M*tr.px[r.k]*CM[r.k].pm/1000}
    else total=r.v*Math.pow(pibR,1.1)*(ws/w0)*(MROWbase(r.k));
    row.base=total;
    CK.forEach(c=>{const v=ws>0?total*(r.cm?w[c]/ws:w[c]/ws):0;row.c[c]=v;out.cty[c].imp+=v});
    row.tot=total;out.M[r.k]=row;
  });
  // normaliza importações não físicas: já embutido (ws/w0 aplica tarifa; sem renormalização)
  // ----- serviços -----
  const idx=S.idx,gTr=Object.values(out.X).reduce((a,r)=>a+r.tot,0)+Object.values(out.M).reduce((a,r)=>a+r.tot,0);
  const dX={sv_viag:(1+(idx.infra-NEU)*.004+(idx.seg-NEU)*.004)*Math.pow(pibR,.5),sv_transp:Math.pow(tr_,.5)*Math.pow(pibR,.3),sv_ti:(1+(idx.educ-NEU)*.006)*Math.pow(pibR,.8),
    sv_emp:Math.pow(pibR,.8),sv_fin:Math.pow(pibR,.8)*Math.pow((S.cred||70)/70,.3),sv_pi:Math.pow(pibR,.5),sv_man:tr_,sv_out:Math.pow(pibR,.7)};
  const dM={sm_viag:Math.pow(pibR,1.3)*(1-(S.unemp-8)*.01),sm_transp:Math.pow(gTr/(GX+GM),.9),sm_alug:secRatio('extr')*Math.pow(pibR,.2),sm_ti:Math.pow(pibR,1.2),sm_pi:pibR,sm_emp:pibR,sm_fin:pibR,sm_out:Math.pow(pibR,.8)};
  let sx=0,sm=0;
  SVX.forEach(r=>{const v=r.v*dX[r.k];out.svx[r.k]=v;sx+=v});SVM.forEach(r=>{const v=r.v*dM[r.k];out.svm[r.k]=v;sm+=v});
  // totais
  let gx=0,gm=0,ii=0,sumE=0,sumE0=0;
  Object.keys(out.X).forEach(k=>gx+=out.X[k].tot);
  MROWS.forEach(r=>{gm+=out.M[r.k].tot;CK.forEach(c=>{const v=out.M[r.k].c[c];const e=ourTar(c,r.k);ii+=v*e/100*.46;sumE+=v*e;sumE0+=v*ourTar0(c,r.k);out.cty[c].ourW+=v*e;out.cty[c].our0W+=v*ourTar0(c,r.k)})});
  CK.forEach(c=>{const o=out.cty[c];o.thAvg=o.exp>0?o.thW/o.exp:0;o.ourAvg=o.imp>0?o.ourW/o.imp:0;o.our0=o.imp>0?o.our0W/o.imp:0});
  Object.assign(out,{gx,gm,sx,sm,ii:ii*KB,avgEff:gm>0?sumE/gm:0,expBi:(gx+sx)*KB,impBi:(gm+sm)*KB});
  return out;
}
function MROWbase(k){return 1}
function importF(k){
  const r=MROW[k];if(!r)return{f:1,eff:0};
  let a=0,b=0,e=0,w=0;CK.forEach(c=>{const m=M0[k][c];const f=Math.pow((1+ourTar(c,k)/100)/(1+ourTar0(c,k)/100),-1.1);a+=m*f;b+=m;e+=m*ourTar(c,k);w+=m});
  return{f:a/b,eff:e/w};
}
function trade(){
  if(!S.tr){S.exp=244;S.imp=228;return}
  S.tr._rid=-1;const f=tf();S.exp=f.expBi;S.imp=f.impBi;S.tr.ii=f.ii;S.tr.avgEff=f.avgEff;
}

// ---- virada do ano: estoques, preços, safra, retaliação ----
function tradeYear(){
  const tr=S.tr,res={cost:0,infl:0,dg:0,elite:0};
  S.tr._rid=-1;const f=tf();
  let lost=0,inflx=0;
  CMK.forEach(k=>{
    const d=CM[k],o=f.cm[k],st=tr.c[k];
    res.cost+=o.cost;lost+=o.lost*KB;inflx+=d.w*(o.pd-1)*100;
    st.S=o.Se;st.pd=o.pd;st.pub=o.pub;st.unmet=o.unmet;
  });
  res.infl=inflx*.15;res.elite=-clamp(lost*.25,0,5);
  if(res.cost>0.5)addLog(`Compras de estoque regulador: ${f1(res.cost)} bi.`);else if(res.cost<-.5)addLog(`Venda de estoque regulador: ${f1(-res.cost)} bi entraram no caixa.`);
  const net=f.expBi-f.impBi;res.dg=((net-(tr.net||net))/S.pib)*100*.35;tr.net=net;
  tr.real=f;tr.hist.push({y:S.year,x:f.gx+f.sx,m:f.gm+f.sm});
  // retaliação e diplomacia
  const msgs=[];
  CT.forEach(c=>{
    const o=f.cty[c.k],dev=o.ourAvg-o.our0;
    let th=tr.th[c.k];
    th+=c.ret*Math.max(0,dev)*.6-c.ret*.3*Math.max(0,-dev)-th*(tr.rel[c.k]>70?.2:.12);
    const old=tr.th[c.k];tr.th[c.k]=clamp(th,-5,60);
    tr.rel[c.k]=clamp(tr.rel[c.k]-Math.max(0,dev)*.35+Math.max(0,-dev)*.15+(c.rel-tr.rel[c.k])*.08,0,100);
    if(tr.th[c.k]-old>=4)msgs.push(`${c.n} subiu em ${f1(tr.th[c.k]-old)} pontos as tarifas sobre os produtos de Aurora em resposta às suas tarifas.`);
  });
  msgs.forEach(t=>addLog(t,'bad'));
  // próxima safra e preços internacionais
  const ar=secRatio('agro'),wxN=clamp(1+(Math.random()+Math.random()+Math.random()-1.5)*.14+(S.wxEv||0),.7,1.2);S.wxEv=0;
  const fert=tr.c.fert,fertF=1-.12*clamp((fert.unmet||0)/CM.fert.C*6,0,1);
  tr.wx.agro=wxN;
  CMK.forEach(k=>{const d=CM[k];if(d.sec==='agro'){tr.c[k].P=d.P*ar*wxN*fertF*(1+(Math.random()-.5)*.04)}});
  const SG={soja:.12,milho:.14,trigo:.12,cafe:.22,acucar:.18,bovina:.08,frango:.07,algod:.14,petro:.2,deriv:.18,ferro:.18,fert:.16,aco:.12,celul:.12};
  CMK.forEach(k=>{const e=(Math.random()+Math.random()+Math.random()-1.5)*(SG[k]||.1)*1.4;tr.px[k]=clamp(1+(tr.px[k]-1)*.55+e,.55,1.9)});
  NSX.forEach(r=>{tr.px[r.k]=clamp(1+(tr.px[r.k]-1)*.6+(Math.random()-.5)*.08,.7,1.4)});
  tr.wd=clamp(1+(tr.wd-1)*.6+(Math.random()-.4)*.05,.8,1.2);
  if(wxN<.9)addLog(`Clima ruim: a próxima safra deve vir ${f0((1-wxN)*100)}% abaixo do normal.`,'bad');else if(wxN>1.08)addLog('Clima favorável: a próxima safra promete ser grande.','good');
  S.tr._rid=-1;trade();
  return res;
}
function tradeNudge(c,dpp){const tr=S.tr;if(!tr)return;tr.th[c]=clamp(tr.th[c]+dpp,-5,60);tr.rel[c]=clamp(tr.rel[c]-dpp*.6,0,100);trade()}
function negociar(c){
  const tr=S.tr;if(S.treasury<5||tr.dipl[c]===S.year)return;
  S.treasury-=5;tr.dipl[c]=S.year;
  const p=clamp(.25+tr.rel[c]/150+((S.cred||60)-50)/400,.1,.85);
  if(Math.random()<p){const d=Math.max(3,tr.th[c]*.4);tr.th[c]=Math.max(-5,tr.th[c]-d);tr.tc[c]=Math.max(-20,tr.tc[c]-2);tr.rel[c]=clamp(tr.rel[c]+8,0,100);
    addLog(`Negociação com ${CN[c].n} deu certo: tarifas deles caem ${f1(d)} pontos e as nossas, 2.`,'good')}
  else{tr.rel[c]=clamp(tr.rel[c]-2,0,100);addLog(`A negociação com ${CN[c].n} não avançou (-5 bi gastos em diplomacia).`,'bad')}
  trade();
}
EVENTOS2.push(
 {id:'tarifaco',ic:'queda',t:'Tarifaço de um grande parceiro',txt:'O governo dos Estados Unidos anuncia uma tarifa adicional de 20% sobre uma lista de produtos de Aurora, alegando práticas comerciais desleais.',cond:()=>S.tr&&S.tr.rel.usa<62&&S.tr.th.usa<30,w:2,
  op:[{t:'Negociar com concessões (-8 bi)',f:()=>{S.treasury-=8;tradeNudge('usa',6);S.tr.tc.usa=Math.max(-20,S.tr.tc.usa-3);trade()}},
      {t:'Retaliar na mesma moeda',f:()=>{tradeNudge('usa',20);S.tr.tc.usa+=10;S.pop+=2;S.elite-=2;trade();ideoAct(-1,'Retaliou o tarifaço')}},
      {t:'Diversificar os mercados e esperar',f:()=>{tradeNudge('usa',20);S.pop-=1;CK.forEach(c=>{if(c!=='usa')S.tr.rel[c]=clamp(S.tr.rel[c]+3,0,100)});trade()}}]},
 {id:'acordo',ic:'moeda',t:'Acordo comercial na mesa',txt:'Um bloco de países propõe um acordo de livre comércio: tarifas mútuas caem, em troca de regras ambientais e de compras públicas.',cond:()=>S.tr&&S.year>2026,
  op:[{t:'Assinar o acordo',f:()=>{['nld','esp','deu'].forEach(c=>{S.tr.th[c]=Math.max(-5,S.tr.th[c]-2);S.tr.tc[c]-=3;S.tr.rel[c]=clamp(S.tr.rel[c]+6,0,100)});S.elite-=1;trade();ideoAct(1,'Assinou acordo de livre comércio')}},
      {t:'Recusar e proteger a indústria',f:()=>{S.ind+=.3;S.pop+=1;S.tr.rel.nld=clamp(S.tr.rel.nld-4,0,100);trade();ideoAct(-1,'Recusou acordo de livre comércio')}}]},
 {id:'quebra',ic:'sol',t:'Quebra de safra anunciada',txt:'Estiagem e geadas ameaçam a safra do ano que vem. Os estoques serão decisivos.',cond:()=>S.tr&&S.year>2026,
  op:[{t:'Segurar exportações e reforçar estoques',f:()=>{S.wxEv=-.14;['soja','milho','trigo','cafe'].forEach(k=>{S.tr.cap[k]=80;S.tr.tgt[k]=Math.round(CM[k].nc*12*1.5*10)/10});S.elite-=2;trade()}},
      {t:'Deixar o mercado decidir',f:()=>{S.wxEv=-.14}}]}
);
// ===== Tela "Mundo": países, produtos, estoques e solo =====
function setRange(a,k,v){
  if(a==='tx')S.tx[k]=v;else if(a==='tc'){S.tr.tc[k]=v;trade()}else if(a==='tp'){S.tr.tp[k]=v;trade()}
  else if(a==='cap'){S.tr.cap[k]=v;trade()}else if(a==='tgt'){S.tr.tgt[k]=v;trade()}
}
const usd=v=>f1(v),pxA=p=>p>1.04?'<b class="up">▲</b>':p<.96?'<b class="dn">▼</b>':'<span class="mute">=</span>';
function rng(id,label,val,mn,mx,st,suf,hint,pre=''){
  const fmt=x=>pre+(+x).toLocaleString('pt-BR',{maximumFractionDigits:2})+suf;
  return `<div style="margin:10px 0 4px"><div class="row" style="justify-content:space-between"><span>${label}</span><b class="mono" data-out>${fmt(val)}</b></div>
  <input type="range" min="${mn}" max="${mx}" step="${st}" value="${val}" data-range="${id}" data-pre="${pre}" data-suf="${suf}" aria-label="${label}">${hint?`<div class="small mute">${hint}</div>`:''}</div>`;
}
const topC=(row)=>{let b=null,m=-1;CK.forEach(c=>{if(row.c[c]>m){m=row.c[c];b=c}});return b};
function viewMundo(){
  const f=tf();S.mtab=S.mtab||'resumo';
  const tabs=[['resumo','Resumo'],['paises','Países'],['vendemos','Vendemos'],['compramos','Compramos'],['estoques','Estoques'],['solo','Solo']];
  const body={resumo:mResumo,paises:mPaises,vendemos:mVendemos,compramos:mCompramos,estoques:mEstoques,solo:mSolo}[S.mtab](f);
  return `<h2>Mundo</h2><p class="small mute">Comércio exterior de Aurora, calibrado no Brasil de 2025. Valores em US$ bilhões, na escala do Brasil real (PIB de cerca de US$ 2,3 tri).</p>
  <div class="pills">${tabs.map(([k,n])=>`<button class="${S.mtab===k?'on':''}" data-act="mtab" data-arg="${k}">${n}</button>`).join('')}</div>${body}`;
}
function bars(items,max){
  return items.map(([n,v,c,sub])=>`<div class="row" style="flex-wrap:nowrap;gap:6px;margin:3px 0"><span style="width:104px;font-size:12.5px;flex:none">${n}</span><div class="bar" style="flex:1"><div style="width:${clamp(v/max*100,0,100)}%;background:${c}"></div></div><b class="mono small" style="width:56px;text-align:right">${usd(v)}</b></div>`).join('');
}
function mResumo(f){
  const sv=f.sx-f.sm,gb=f.gx-f.gm,tot=f.gx+f.sx;
  const prim=XROWS.filter(r=>r.t===1).reduce((a,r)=>a+f.X[r.k].tot,0),sec=XROWS.filter(r=>r.t===2).reduce((a,r)=>a+f.X[r.k].tot,0);
  const kp=(l,v,r,c='')=>`<div class="kpi"><span>${l}</span><b class="${c}">${v}</b><i class="mute">Brasil ${r}</i></div>`;
  const alerts=CT.filter(c=>S.tr.th[c.k]>4||S.tr.rel[c.k]<38).map(c=>`<span class="chip r">${c.n}: tarifas +${f1(Math.max(0,S.tr.th[c.k]))} pts · relação ${f0(S.tr.rel[c.k])}</span>`).join(' ');
  const ex=CT.map(c=>[c.n,f.cty[c.k].exp,c.c]).sort((a,b)=>b[1]-a[1]).slice(0,6),im=CT.map(c=>[c.n,f.cty[c.k].imp,c.c]).sort((a,b)=>b[1]-a[1]).slice(0,6);
  return `<div class="kpis" style="grid-template-columns:repeat(auto-fit,minmax(120px,1fr))">
   ${kp('Exportação de bens',usd(f.gx),'348,7')}${kp('Importação de bens',usd(f.gm),'280,4')}${kp('Saldo de bens',sg(gb,1),'+68,3',gb>=0?'up':'dn')}
   ${kp('Serviços (saldo)',sg(sv,1),'-52,9',sv>=0?'up':'dn')}</div>
  <div class="panel"><p class="small mute" style="margin:0 0 6px">De onde vem o que vendemos</p>
   <div class="seats" style="height:22px"><div style="width:${prim/tot*100}%;background:#a67c52" title="Primário"></div><div style="width:${sec/tot*100}%;background:#d98c3f" title="Secundário"></div><div style="width:${f.sx/tot*100}%;background:#58b88a" title="Serviços"></div></div>
   <div class="grid2 small mono"><div><span style="color:#a67c52">■</span> Primário (agro, minério, petróleo) ${usd(prim)} · ${f0(prim/tot*100)}%</div><div><span style="color:#d98c3f">■</span> Indústria ${usd(sec)} · ${f0(sec/tot*100)}%</div><div><span style="color:#58b88a">■</span> Serviços ${usd(f.sx)} · ${f0(f.sx/tot*100)}%</div></div></div>
  ${alerts?`<div class="panel hi small"><b>Atenção:</b> ${alerts}</div>`:''}
  <div class="panel"><p class="small mute" style="margin:0 0 4px">Quem mais compra de nós</p>${bars(ex,Math.max(1,ex[0][1])).replace(/background:#/g,'background:#')}
   <p class="small mute" style="margin:10px 0 4px">De quem mais compramos</p>${bars(im,Math.max(1,im[0][1]))}</div>
  <div class="panel small"><p style="margin:0">As tarifas que cada país põe nos nossos produtos e as que nós pomos nos deles ficam em <b>Países</b>. A lista de tudo que vendemos e compramos está em <b>Vendemos</b> e <b>Compramos</b>. A produção, o consumo interno, as exportações e os estoques de cada produto físico estão em <b>Estoques</b>.</p>
   <p class="mute" style="margin:8px 0 0">Bens: MDIC/Comex Stat 2025 (exportações US$ 348,7 bi, importações US$ 280,4 bi). Serviços: Banco Central 2025 (déficit de US$ 52,9 bi). A conta corrente real foi de -US$ 68,8 bi (3% do PIB), com remessas de lucros e juros de US$ 81 bi que o jogo não modela. A divisão por produto e país é estimada para fechar esses totais.</p></div>`;
}
function mPaises(f){
  const sel=S.selC||'chn',c=CN[sel],o=f.cty[sel],tr=S.tr;
  const list=CT.map(x=>{const q=f.cty[x.k];return `<button class="${sel===x.k?'on':''}" data-act="selC" data-arg="${x.k}" style="display:grid;grid-template-columns:10px 1fr 52px 52px 46px 46px;gap:6px;width:100%;text-align:left;align-items:center;padding:7px 8px;min-height:36px;margin:2px 0;${sel===x.k?'border-color:var(--gold)':''}"><span style="width:10px;height:10px;border-radius:2px;background:${x.c}"></span><span>${x.n}</span><span class="mono small">${usd(q.exp)}</span><span class="mono small">${usd(q.imp)}</span><span class="mono small ${tr.th[x.k]>4?'dn':''}">${f0(q.thAvg)}%</span><span class="mono small">${f0(q.ourAvg)}%</span></button>`}).join('');
  const ex=XROWS.map(r=>[r,f.X[r.k].c[sel]]).sort((a,b)=>b[1]-a[1]).slice(0,6),im=MROWS.map(r=>[r,f.M[r.k].c[sel]]).sort((a,b)=>b[1]-a[1]).slice(0,6);
  const tbl=(rows,tarFn)=>`<table class="small" style="width:100%;border-collapse:collapse">${rows.map(([r,v])=>`<tr style="border-top:1px solid var(--line)"><td style="padding:4px 4px 4px 0">${r.n}</td><td class="mono" style="padding:4px">${usd(v)}</td><td class="mono" style="padding:4px 0 4px 4px;color:var(--gold)">${f0(tarFn(r.k))}%</td></tr>`).join('')}</table>`;
  const done=tr.dipl[sel]===S.year,p=clamp(.25+tr.rel[sel]/150+((S.cred||60)-50)/400,.1,.85);
  return `<div class="panel"><div style="display:grid;grid-template-columns:10px 1fr 52px 52px 46px 46px;gap:6px;font-size:11px" class="mute"><span></span><span>País</span><span>Vendemos</span><span>Compramos</span><span>Tarifa deles</span><span>Nossa</span></div>${list}</div>
  <div class="panel hi"><div class="row" style="justify-content:space-between"><h3 style="margin:0;color:var(--gold)">${c.n}</h3><span class="chip ${o.exp>o.imp?'g':'r'}">Saldo ${sg(o.exp-o.imp,1)}</span></div>
   ${meter('Relação',tr.rel[sel],tr.rel[sel]<40?'r':'g')}
   <div class="grid2 mono small"><div>Vendemos<br><b style="font-size:16px">${usd(o.exp)}</b></div><div>Compramos<br><b style="font-size:16px">${usd(o.imp)}</b></div>
    <div>Tarifa média deles<br><b style="font-size:16px" class="${tr.th[sel]>4?'dn':''}">${f1(o.thAvg)}%</b> <span class="mute">${tr.th[sel]?`(${sg(tr.th[sel],1)} pts de retaliação)`:''}</span></div><div>Nossa tarifa média<br><b style="font-size:16px">${f1(o.ourAvg)}%</b></div></div>
   ${rng('tc:'+sel,`Nossa tarifa sobre produtos de ${c.n}`,tr.tc[sel],-20,60,1,' pts','Soma-se à tarifa geral e à tarifa de cada produto. Subir protege a indústria e arrecada, mas eles tendem a responder com tarifas sobre os nossos produtos.')}
   <div class="row" style="margin-top:6px"><button data-act="negociar" data-arg="${sel}" ${S.treasury<5||done?'disabled':''}>${done?'Já negociado neste ano':`Negociar redução mútua (-5 bi · ${f0(p*100)}% de chance)`}</button></div>
   <p class="small mute" style="margin:6px 0 0">${sel==='usa'?'Em 2026 os EUA aplicam 25% adicional sobre cerca de 3 mil itens e 50% sobre aço e alumínio, com isenção para carne bovina, café, suco de laranja, petróleo bruto e aviões.':['nld','esp','deu'].includes(sel)?'O acordo Mercosul-UE vigora provisoriamente desde maio de 2026. A maior parte das nossas exportações para a UE entra sem tarifa.':sel==='arg'?'Mercosul: comércio sem tarifa de importação nos dois sentidos, salvo exceções.':sel==='chn'?'Maior parceiro do Brasil: compra soja, minério, petróleo e carne e nos vende eletrônicos, máquinas e insumos.':'Tarifas aproximadas, em média sobre os produtos.'}</p></div>
  <div class="panel small"><p class="mute" style="margin:0 0 4px">O que vendemos a ${c.n} (US$ bi · tarifa deles)</p>${tbl(ex,k=>theirTar(sel,k))}
   <p class="mute" style="margin:10px 0 4px">O que compramos de ${c.n} (US$ bi · nossa tarifa)</p>${tbl(im,k=>ourTar(sel,k))}</div>`;
}
function mVendemos(f){
  const tot=f.gx+f.sx;
  const row=(n,v,px,extra)=>`<div class="row" style="justify-content:space-between;border-top:1px solid var(--line);padding:5px 0;flex-wrap:nowrap"><span>${n}${extra?`<span class="small mute"> · ${extra}</span>`:''}</span><span class="mono small" style="white-space:nowrap">${usd(v)} <span class="mute">${f1(v/tot*100)}%</span> ${px}</span></div>`;
  const grp=(t,label)=>`<h3>${label}</h3><div class="panel">${XROWS.filter(r=>r.t===t).sort((a,b)=>f.X[b.k].tot-f.X[a.k].tot).map(r=>row(r.n,f.X[r.k].tot,pxA(S.tr.px[r.k]||1),CN[topC(f.X[r.k])].n)).join('')}</div>`;
  return `<p class="small mute">O que Aurora produz e vende ao mundo. A seta mostra o preço internacional neste ano. Mais produção exige o setor maior (veja Economia) e mercado aberto: tarifas dos compradores reduzem o volume.</p>
   ${grp(1,'Primários: agro, minério e petróleo')}${grp(2,'Secundários: indústria')}
   <h3>Terciários: serviços</h3><div class="panel">${SVX.map(r=>row(r.n,f.svx[r.k],'')).join('')}<p class="small mute" style="margin:6px 0 0">Serviços não pagam tarifa. Crescem com infraestrutura, segurança, educação e o tamanho da economia.</p></div>`;
}
function mCompramos(f){
  const tot=f.gm+f.sm,tr=S.tr;
  const row=r=>{const v=f.M[r.k].tot,top=topC(f.M[r.k]);let e=0,w=0;CK.forEach(c=>{e+=f.M[r.k].c[c]*ourTar(c,r.k);w+=f.M[r.k].c[c]});e=w>0?e/w:0;
   return `<div style="border-top:1px solid var(--line);padding:5px 0"><div class="row" style="justify-content:space-between;flex-wrap:nowrap"><span>${r.n}<span class="small mute"> · ${CN[top].n}</span></span><span class="mono small" style="white-space:nowrap">${usd(v)} <span class="mute">${f1(v/tot*100)}%</span> · tarifa ${f0(e)}%</span></div>
   ${rng('tp:'+r.k,'Tarifa extra sobre este produto',tr.tp[r.k],-20,50,1,' pts','')}</div>`};
  const grp=(t,label,fn)=>`<h3>${label}</h3><div class="panel">${MROWS.filter(fn).sort((a,b)=>f.M[b.k].tot-f.M[a.k].tot).map(row).join('')}</div>`;
  return `<p class="small mute">Tudo o que Aurora compra do mundo. Cada produto tem sua tarifa própria (somada à geral e à do país de origem). Proteger um produto ajuda quem o fabrica aqui e encarece para quem consome.</p>
   ${grp(1,'Insumos, energia e alimentos',r=>r.t===1)}${grp(2,'Industrializados',r=>r.t===2)}
   <h3>Serviços importados</h3><div class="panel">${SVM.map(r=>`<div class="row small" style="justify-content:space-between;border-top:1px solid var(--line);padding:5px 0"><span>${r.n}</span><span class="mono">${usd(f.svm[r.k])} <span class="mute">${f1(f.svm[r.k]/tot*100)}%</span></span></div>`).join('')}</div>`;
}
function mEstoques(f){
  const tr=S.tr;let cost=0;CMK.forEach(k=>cost+=f.cm[k].cost);
  const card=k=>{
    const d=CM[k],o=f.cm[k],dep=o.M/Math.max(.01,o.Ce)*100,stat=o.unmet>0.02*o.C0?['r','Falta no mercado']:o.pd>1.12?['y','Pressão de preço']:o.cover>d.nc*2?['y','Excesso de estoque']:['g','Equilibrado'];
    return `<div class="panel"><div class="row" style="justify-content:space-between"><b>${d.n}</b><span class="chip ${stat[0]}">${stat[1]}</span></div>
    <div class="grid2 mono small" style="margin:6px 0"><div>Produção<br><b>${f1(o.P)} Mt</b></div><div>Consumo interno<br><b>${f1(o.Ce)} Mt</b></div><div>Exportação<br><b>${f1(o.X)} Mt</b></div><div>Importação<br><b>${f1(o.M)} Mt</b></div></div>
    <div class="grid2 mono small"><div>Estoque inicial<br><b>${f1(o.S0)} Mt</b></div><div>Estoque final previsto<br><b class="${o.Se<o.Ce*.03?'dn':''}">${f1(o.Se)} Mt</b></div>
     <div>Cobertura<br><b>${f1(o.cover*12)} meses</b> <span class="mute">normal ${f1(d.nc*12)}</span></div><div>Preço interno<br><b class="${o.pd>1.08?'dn':o.pd<.95?'up':''}">${sg((o.pd-1)*100,0)}%</b> <span class="mute">mundo ${pxA(o.px)}</span></div></div>
    ${dep>8?`<p class="small mute" style="margin:6px 0 0">Dependência externa: <b>${f0(dep)}%</b> do consumo vem de fora.</p>`:''}
    ${rng('cap:'+k,'Teto de exportação (% da produção)',tr.cap[k],0,100,5,'%',o.lost>.3?`Hoje o teto corta cerca de US$ ${f1(o.lost)} bi de vendas ao exterior.`:'Em 100% o mercado exporta livremente.')}
    ${d.nostock?'':rng('tgt:'+k,'Estoque regulador (meses de demanda)',tr.tgt[k],0,24,.5,' meses',Math.abs(o.cost)>.05?`${o.cost>0?'Compra':'Venda'} de estoque público este ano: ${f1(Math.abs(o.cost))} bi.`:'O governo compra para formar estoque e vende para segurar preços.')}</div>`};
  const grp=(l,ks)=>`<h3>${l}</h3>${ks.map(card).join('')}`;
  return `<p class="small mute">Para cada produto físico: quanto o país produz, quanto consome, quanto vende lá fora, quanto importa e quanto guarda. Produção + importação + estoque inicial = consumo + exportação + estoque final. Se você limita a exportação, sobra mais para o mercado interno e o preço cai, mas o produtor vende menos. Se segura estoque, gasta caixa agora e protege o país de quebras de safra.</p>
   <div class="panel hi"><div class="row" style="justify-content:space-between"><span>Custo líquido dos estoques neste ano</span><b class="mono ${cost>0?'dn':'up'}">${sg(-cost,1)} bi</b></div></div>
   ${grp('Grãos e alimentos',['soja','milho','trigo','cafe','acucar','algod','bovina','frango'])}${grp('Energia, minério e indústria',['petro','deriv','ferro','fert','aco','celul'])}
   <p class="mute small">Produção e consumo de 2025 (CONAB, ANP, IBRAM e associações setoriais, valores aproximados). A produção agrícola muda com o clima, a fertilização e o tamanho do setor.</p>`;
}
function mSolo(f){
  const yrs=S.mining>0?S.reserves/(S.mining*.06):Infinity;
  return `<div class="panel">${meter('Reservas minerais',S.reserves,S.reserves<35?'r':'g')}
   ${rng('mining','Ritmo de extração',S.mining,0,100,1,'%','Mais extração rende exportação e royalties agora, esgota as jazidas e pesa no meio ambiente.')}
   <p class="small mute" style="margin:6px 0 0">${isFinite(yrs)?`Neste ritmo, as reservas duram cerca de ${f0(yrs)} anos.`:'Sem extração, as reservas ficam intactas.'} Minério de ferro e petróleo são os dois maiores produtos de exportação primária.</p></div>
  <h3>No que somos ricos</h3><div class="panel small">${SOLO.map(([n,a,b,x])=>`<div style="border-top:1px solid var(--line);padding:6px 0"><div class="row" style="justify-content:space-between"><b>${n}</b><span class="chip ${x?'g':''}">${x?'explorado':'pouco explorado'}</span></div><div>${a}</div><div class="mute">${b}</div></div>`).join('')}
   <p class="mute" style="margin:6px 0 0">Ordens de grandeza (USGS, ANP, Embrapa). Terras raras, grafite e lítio são fronteiras de exploração.</p></div>
  <h3>O que nos falta e importamos</h3><div class="panel small">${FALTAS.map(([n,a])=>`<div class="row" style="justify-content:space-between;border-top:1px solid var(--line);padding:5px 0"><span>${n}</span><b class="mono">${a}</b></div>`).join('')}
   <p class="mute" style="margin:6px 0 0">Quanto mais dependente, mais um choque de preço ou uma tarifa vira inflação, falta de produto e queda de safra.</p></div>`;
}
// ===== Grupos sociais, redes sociais e propaganda =====
// Cada decisão pesa mais sobre alguns grupos. Eles reclamam ou elogiam nas redes, e o humor deles mexe na popularidade e nas regiões.
const GP=[
 {k:'apos',n:'Aposentados',s:.13,c:'#e3ab3c',names:['Seu Raimundo','Dona Lourdes','Seu Antônio','Dona Neide'],reg:[.09,.27,.08,.42,.14]},
 {k:'trab',n:'Trabalhadores',s:.34,c:'#4f9bc9',names:['Wesley Motorista','Jéssica (app)','Ivan Metalúrgico','Tião Caminhoneiro'],reg:[.07,.25,.07,.45,.16]},
 {k:'media',n:'Classe média',s:.16,c:'#8a7fd1',names:['Prof. Marina','Daniel Contador','Cláudia Dentista','Rafael Engenheiro'],reg:[.04,.14,.1,.55,.17]},
 {k:'emp',n:'Empresários e indústria',s:.05,c:'#d98c3f',names:['Indústria Rocha','Marcelo Metalúrgica','Carla Confecções','Ana Empreende'],reg:[.03,.1,.1,.55,.22]},
 {k:'agro',n:'Produtores rurais',s:.06,c:'#7fb069',names:['Seu Osmar','Fernanda Agro','Tio Chico','Sítio Boa Safra'],reg:[.12,.15,.4,.08,.25]},
 {k:'com',n:'Comerciantes',s:.07,c:'#5fb3b3',names:['Marcelo Padaria','Lojinha da Bia','Carlos Mercadinho','Dona Zefa Feira'],reg:[.09,.27,.08,.42,.14]},
 {k:'serv',n:'Servidores públicos',s:.06,c:'#9aa7b0',names:['Enf. Joana','Téc. Paulo','Prof. Renata','Analista Beto'],reg:[.05,.2,.25,.35,.15]},
 {k:'jov',n:'Jovens e estudantes',s:.1,c:'#c06aa8',names:['Lucas','Bia','Gabi','Thiago'],reg:[.09,.27,.08,.42,.14]},
 {k:'vuln',n:'Famílias de baixa renda',s:.14,c:'#58b88a',names:['Dani','Rosângela','Patrícia','Cris'],reg:[.15,.5,.05,.25,.05]},
 {k:'amb',n:'Ambientalistas e povos tradicionais',s:.02,c:'#2bb3a8',names:['Cacique Tupã','Coletivo Floresta','Marina Ribeirinha'],reg:[.55,.1,.1,.2,.05]},
 {k:'fin',n:'Mercado financeiro',s:.01,c:'#6b7580',names:['Dr. Mercado','Camila Investe','Jota Opina'],reg:[0,0,.05,.9,.05]},
 {k:'mil',n:'Militares e segurança',s:.01,c:'#8a8f98',names:['Sgt. Almeida','Cap. Duarte'],reg:[.09,.27,.08,.42,.14]}];
const GK=Object.fromEntries(GP.map(g=>[g.k,g]));
const RIDS=['norte','nordeste','centro','sudeste','sul'];
// textos: n = quando o grupo está insatisfeito, p = quando está satisfeito
const TX={
 infl:{n:'Tudo subiu de novo: mercado, luz, transporte. O dinheiro não chega ao fim do mês. #CustoDeVida',p:'Os preços deram uma trégua. Dá para planejar o mês sem susto.'},
 unemp:{n:'Faz meses que procuro emprego e só encontro porta fechada. Cadê as vagas em {r}?',p:'As vagas voltaram: tem gente contratando em {r}.'},
 growth:{n:'A economia parou, o crédito sumiu e ninguém no governo parece enxergar.',p:'A economia está andando: mais vendas e mais contratações.'},
 previd:{n:'O benefício não acompanha o custo de vida e ainda atrasa. Trabalhei a vida toda para isso?',p:'Benefício em dia e com reajuste. Nisso o governo acertou.'},
 saude:{n:'Fila de horas na UPA de {r} e falta de remédio. A saúde está abandonada. #SaúdeEmCrise',p:'Marquei consulta e fui atendido logo. A saúde em {r} melhorou.'},
 educ:{n:'Escola de {r} sem material e com sala lotada. Assim ninguém aprende. #EducaçãoImporta',p:'Tem material novo e aula integral em {r}. Dá esperança.'},
 assist:{n:'Cortaram o auxílio de quem não tem nada. Tem família passando necessidade em {r}.',p:'O auxílio ajudou a fechar o mês aqui em {r}. Só quem precisa sabe.'},
 food:{n:'Arroz, feijão e carne pela hora da morte. A feira ficou impossível.',p:'Comida mais barata no mercado. Faz diferença na mesa.'},
 tax_top:{n:'Imposto altíssimo sobre quem trabalha e produz. A classe média paga a conta.',p:'Alívio no imposto de renda: sobrou dinheiro no fim do mês.'},
 tax_corp:{n:'Imposto sobre o lucro está sufocando as empresas. Vou segurar o investimento.',p:'Imposto menor sobre o lucro: dá para reinvestir e contratar.'},
 tax_com:{n:'Imposto sobre vendas encareceu tudo e o cliente sumiu da loja.',p:'Imposto menor no comércio e a loja voltou a vender.'},
 tax_serv:{n:'Mais imposto sobre serviços: escritório pequeno repassa ao cliente e perde contrato.',p:'Imposto menor sobre serviços ajuda escritório pequeno a contratar.'},
 tax_folha:{n:'Contratar ficou caríssimo com os encargos sobre a folha.',p:'Encargo menor sobre a folha: abri vagas esta semana.'},
 tax_ind:{n:'Imposto sobre a produção está inviabilizando a fábrica.',p:'Alívio de imposto na indústria: vamos investir em máquina nova.'},
 tax_agro:{n:'Imposto no campo subiu e a margem do produtor sumiu. #AgroNaoPaga',p:'Menos imposto no campo, mais colheita. Agradecemos.'},
 tax_fin:{n:'Imposto sobre finanças encarece o crédito e o seguro. Quem paga é o consumidor.',p:'Alívio tributário no setor financeiro: espero crédito mais barato.'},
 tax_div:{n:'Taxar dividendos vai espantar o investimento do país.',p:'Dividendos menos taxados: o investidor volta a olhar para Aurora.'},
 tax_igf:{n:'Imposto sobre fortunas só espanta capital. O dinheiro vai embora.',p:'Sem imposto sobre fortunas, o capital fica no país.'},
 exempt:{n:'Voltaram a cobrar imposto de renda de quem ganha pouco. O salário já não chega.',p:'Meu salário ficou livre do imposto de renda. Sobrou no fim do mês!'},
 tarif:{n:'Tarifa de importação alta: o importado ficou caro e minha fábrica depende de peça de fora.',p:'A tarifa protege a fábrica daqui: finalmente competimos com o importado.'},
 export_cap:{n:'Proibiram a gente de vender lá fora e o preço aqui desabou. Estamos perdendo dinheiro!',p:'Podemos exportar sem trava: o preço lá fora está bom.'},
 th_agro:{n:'Outros países subiram a tarifa sobre o nosso produto. O comprador sumiu e o preço caiu.',p:'Mercados abertos lá fora: o pedido de exportação só cresce.'},
 th_ind:{n:'A tarifa lá fora derrubou nossas exportações industriais. Pedido cancelado.',p:'Tarifas menores no exterior: a exportação industrial está em alta.'},
 price:{n:'O preço internacional despencou. A saca vale menos que o custo.',p:'Preço da commodity em alta: ano bom para quem produz.'},
 fert:{n:'Fertilizante caro ou em falta. Sem adubo, não há safra boa.',p:'Fertilizante acessível: dá para planejar a safra.'},
 infra:{n:'Estrada cheia de buraco em {r}. Perdemos tempo, pneu e metade da carga.',p:'Estrada nova em {r} encurtou a viagem. Obra boa a gente reconhece.'},
 cred:{n:'Sem confiança no país, os juros sobem e o investidor foge.',p:'A confiança no país voltou: juros em queda e dinheiro entrando.'},
 debt:{n:'A dívida pública está fora de controle e o risco do país só aumenta.',p:'Dívida sob controle: o risco do país cai.'},
 mining:{n:'Mineração acelerada: o rio mudou de cor e as comunidades de {r} pagam a conta.',p:'Extração moderada protege as comunidades e o ambiente.'},
 amb:{n:'Desmatamento e queimadas: o governo abandonou a fiscalização. #Amazônia',p:'A fiscalização ambiental voltou a funcionar. A floresta agradece.'},
 pessoal:{n:'Servidor sem reajuste e serviço público sucateado.',p:'Reajuste e concurso: o serviço público respira.'},
 reforma:{n:'A reforma administrativa ameaça a estabilidade e o serviço público.',p:'A gestão pública está mais eficiente.'},
 climate:{n:'A estiagem castigou a lavoura. A safra veio muito abaixo.',p:'O clima ajudou: safra grande à vista.'},
 seg:{n:'Assalto na esquina de novo em {r}. Polícia sem viatura e sem efetivo.',p:'Mais policiamento em {r}: dá para voltar a andar à noite.'},
 mil:{n:'Os quartéis estão insatisfeitos com o rumo do governo. O clima está pesado.',p:'As Forças Armadas estão em ordem e com moral alta.'},
 priv:{n:'Privatizaram a {c}! A conta vai subir e o emprego é o primeiro a ir.',p:'Privatização da {c}: o investimento privado deve melhorar o serviço.'},
 estat:{n:'Estatizar a {c} custou caro ao contribuinte e o mercado não gostou.',p:'A {c} voltou ao Estado: preço justo e emprego garantido.'},
 obra:{n:'Obra anunciada em {r} e nada saiu do papel.',p:'Obra nova em {r}! Já dá para ver os imóveis do bairro valorizando.'},
 escand:{n:'Mais um escândalo de verbas e de votos comprados. Ninguém é punido. #CPI',p:'Pelo menos o governo abriu os documentos. Transparência é isso.'},
 estoque:{n:'Governo vai gastar caixa com estoque enquanto falta dinheiro para o essencial.',p:'Estoque público protege a mesa do brasileiro... digo, do aurorense, de choques de preço.'},
 lei:{n:'Essa nova lei só serve a quem já está bem de vida.',p:'Essa lei era um pedido antigo da população. Finalmente saiu.'}
};
// ----- grupos: alvo de satisfação a partir dos dados do jogo -----
function foodPd(){if(!S.tr)return 1;const ks=['soja','milho','trigo','bovina','frango','acucar','cafe'];return ks.reduce((a,k)=>a+(S.tr.c[k].pd||1),0)/ks.length}
function thDev(f,flt){let a=0,w=0;XROWS.forEach(r=>{if(!flt(r))return;CK.forEach(c=>{const v=f.X[r.k].c[c];a+=v*(theirTar(c,r.k)-TH0[c][r.k]);w+=v})});return w>0?a/w:0}
function grpTargets(rat){
  const t=S.tx,i=S.idx,b=S.budget,f=tf(),R=k=>rat[k]??1,O={};
  const fd=foodPd(),infl=S.infl,un=S.unemp,gr=S.growth;
  let lost=0,aPx=1,aw=0;
  if(f){CMK.forEach(k=>{lost+=f.cm[k].lost*KB});CMK.filter(k=>CM[k].sec==='agro').forEach(k=>{aPx+=(S.tr.px[k]-1)*CM[k].vx;aw+=CM[k].vx});aPx=1+(aPx-1)/Math.max(1,aw);aPx*=Math.pow(S.cambio||1,.6)}
  const thA=f?thDev(f,r=>r.t===1&&r.sec==='agro'):0,thI=f?thDev(f,r=>r.t===2):0;
  const fertPd=S.tr?S.tr.c.fert.pd:1,wx=S.tr&&S.tr.wx.agro?S.tr.wx.agro:1;
  O.apos=[['previd',(R('previd')-1)*120],['saude',(R('saude')-1)*30],['infl',-(infl-5)*3],['food',-(fd-1)*30]];
  O.trab=[['unemp',-(un-8)*4],['growth',(gr-2)*3],['infl',-(infl-5)*3],['exempt',(t.exempt-5)*3],['saude',(R('saude')-1)*25]];
  O.media=[['tax_top',-(t.top-27.5)*.8],['tax_serv',-(t.serv-4)*.6],['tax_com',-(t.com-11.3)*.4],['educ',(i.educ-NEU)*.3],['saude',(R('saude')-1)*20],['exempt',(t.exempt-5)*2],['infl',-(infl-5)*2.5]];
  O.emp=[['tax_corp',-(t.corp-34)*.9],['tax_ind',-(t.ind-12)*1],['tax_folha',-(t.folha-20)*.8],['tax_div',-(t.div-10)*.5],['tax_igf',-t.igf*20],['growth',(gr-2)*3],['cred',((S.cred||70)-70)*.3],['tarif',tarDev()*.5],['th_ind',-thI*.6]];
  O.agro=[['export_cap',-lost*2],['th_agro',-thA*.9],['price',(aPx-1)*40],['fert',-(fertPd-1)*30],['tax_agro',-(t.agro-1.6)*2],['infra',(i.infra-NEU)*.5],['climate',(wx-1)*60]];
  O.com=[['tax_com',-(t.com-11.3)*1.2],['unemp',-(un-8)*1.5],['growth',(gr-2)*2.5],['infl',-(infl-5)*1.5]];
  O.serv=[['pessoal',(b.pessoal-3.2)*30],['infl',-(infl-5)*2],['reforma',-(S.reform.adm||0)*10]];
  O.jov=[['educ',(R('educ')-1)*100],['unemp',-(un-8)*2.5],['growth',(gr-2)*1.5]];
  O.vuln=[['assist',(R('assist')-1)*120],['saude',(R('saude')-1)*50],['food',-(fd-1)*60],['infl',-(infl-5)*3],['unemp',-(un-8)*2]];
  O.amb=[['amb',(i.amb-NEU)*1.2],['mining',-Math.max(0,S.mining-40)*.5]];
  O.fin=[['cred',((S.cred||70)-70)*.5],['debt',-(S.debt/S.pib-.8)*80],['tax_fin',-(t.fin-17.7)*1],['tax_div',-(t.div-10)*.4],['tax_igf',-t.igf*15]];
  O.mil=[['seg',(R('seg')-1)*80+(R('def')-1)*40],['mil',(S.mil-50)*.4]];
  return O;
}
const REGN={norte:'o Norte',nordeste:'o Nordeste',centro:'o Centro-Oeste',sudeste:'o Sudeste',sul:'o Sul'};
function pickReg(reason,g,sign){
  const rs=S.regions;
  if(reason==='saude'||reason==='educ'||reason==='infra'){const key=reason==='saude'?'sau':reason==='educ'?'edu':'dev';
    return rs.slice().sort((a,b)=>sign<0?a[key]-b[key]:b[key]-a[key])[0]}
  let r=Math.random(),acc=0;for(let j=0;j<5;j++){acc+=g.reg[j];if(r<=acc)return rs.find(x=>x.id===RIDS[j])}
  return rs[3];
}
// ----- publicar mensagens -----
function post(gk,reason,sign,o={}){
  if(!S.feed)return;
  const g=GK[gk]||{k:'jor',n:'Imprensa',c:'#e9f0ec',names:['Aurora Hoje'],s:.05,reg:[.2,.2,.2,.2,.2]};
  const r=o.r||pickReg(reason,g,sign),tpl=(TX[reason]||TX.lei)[sign<0?'n':'p'];
  const txt=(o.txt||tpl).replace('{r}',r.nome).replace('{c}',o.c||'estatal');
  const sat=S.grp?S.grp[gk]??50:50;
  const m={y:S.year,g:gk,gn:g.n,c:g.c,who:o.who||pick(g.names),reg:r.nome,txt,s:sign,reason,likes:Math.round(rnd(30,500)*(.6+g.s*3)*(1+Math.abs(sat-50)/50)),re:Math.round(rnd(3,90)*(.6+g.s*3)),ad:o.ad||0,tag:o.tag||''};
  S.feed.unshift(m);if(S.feed.length>60)S.feed.pop();
  m.t=Date.now();(S.live=S.live||[]).push(m);if(S.live.length>3)S.live.shift();
  if(S.grp&&o.hit)S.grp[gk]=clamp(S.grp[gk]+sign*o.hit,0,100);
  const rr=S.regions.find(x=>x.nome===r.nome);if(rr&&o.hit)rr.hum+=sign*o.hit*.12;
  return m;
}
function postNews(txt,sign=0,tag='Notícia'){
  if(!S.feed)return;
  const m={y:S.year,g:'jor',gn:'Imprensa',c:'#e9f0ec',who:pick(['Aurora Hoje','Portal Capital','Jornal do Povo','Rádio Sertão']),reg:'Nacional',txt,s:sign,reason:'news',likes:Math.round(rnd(200,1800)),re:Math.round(rnd(20,260)),ad:0,tag};
  m.t=Date.now();S.feed.unshift(m);if(S.feed.length>60)S.feed.pop();(S.live=S.live||[]).push(m);if(S.live.length>3)S.live.shift();
}
function cool(key,max=2){S.fcool=S.fcool||{};const n=S.fcool[key]||0;if(n>=max)return false;S.fcool[key]=n+1;return true}
// ----- reações imediatas às decisões do jogador -----
function reactRange(a,k,old,v){
  if(!S.feed||old===v)return;const up=v>old,key=a+k;if(!cool(key,2))return;
  const bad=x=>up?-1:1,good=x=>up?1:-1;
  if(a==='tx'){
    const M={exempt:[['trab','exempt',up?1:-1],['media','exempt',up?1:-1]],top:[['media','tax_top',bad()]],corp:[['emp','tax_corp',bad()]],com:[['com','tax_com',bad()],['vuln','food',bad()]],serv:[['media','tax_serv',bad()]],
      ind:[['emp','tax_ind',bad()]],agro:[['agro','tax_agro',bad()]],fin:[['fin','tax_fin',bad()]],folha:[['emp','tax_folha',bad()]],div:[['fin','tax_div',bad()]],igf:[['fin','tax_igf',bad()],['vuln','lei',up?1:-1]],minHigh:[['media','lei',up?1:-1]]}[k];
    if(M)M.forEach(([g,r,s],j)=>post(g,r,s,{hit:1.5,txt:(k==='igf'&&g==='vuln'||k==='minHigh')?(up?'Finalmente os mais ricos vão contribuir um pouco mais. Era justo.':'Aliviaram o imposto dos mais ricos e o povo continua pagando a conta.'):undefined}));
  }else if(a==='tc'||a==='tp'){
    const nm=a==='tc'?CN[k].n:(MROW[k]?MROW[k].n:k);
    if(up){post('emp','tarif',1,{hit:1.2,txt:`Tarifa mais alta sobre ${nm.toLowerCase()}: a indústria daqui respira, mas o insumo importado encarece.`});
      post('agro','th_agro',-1,{hit:1,txt:`Se aumentarmos a tarifa sobre ${nm.toLowerCase()}, a retaliação vem em cima do nosso produto. Quem exporta paga primeiro.`})}
    else{post('com','growth',1,{hit:1,txt:`Tarifa menor sobre ${nm.toLowerCase()}: o produto importado fica mais barato nas prateleiras.`});
      post('emp','tarif',-1,{hit:1.2,txt:`Tarifa menor sobre ${nm.toLowerCase()}: a indústria nacional fica exposta à concorrência.`})}
  }else if(a==='cap'){
    const nm=CM[k].n.toLowerCase(),agro=CM[k].sec==='agro';
    if(!up){post(agro?'agro':'emp','export_cap',-1,{hit:2,txt:`Teto de exportação de ${nm}: querem segurar a venda lá fora e quem produz perde a renda do ano.`});
      post('vuln','food',1,{hit:1,txt:`Com menos ${nm} indo para fora, o preço aqui dentro deve cair. Era hora.`})}
    else post(agro?'agro':'emp','price',1,{hit:1,txt:`Liberaram a exportação de ${nm}: vender para fora volta a valer a pena.`});
  }else if(a==='tgt'){
    const nm=CM[k].n.toLowerCase();
    postNews(up?`Governo anuncia estoque regulador de ${nm}: formar reserva custa caixa agora, mas protege contra quebra de safra.`:`Governo reduz o estoque regulador de ${nm} e libera o produto no mercado.`,0,'Notícia');
    if(up)post('agro','price',1,{hit:.8,txt:`Compras públicas de ${nm} sustentam o preço para o produtor.`});
  }else if(a==='mining'){
    if(up)post('amb','mining',-1,{hit:1.5});else post('amb','mining',1,{hit:1.2});
  }
}
function reactBudget(k,old,v){
  if(!S.feed||Math.abs(v-old)<.1||!cool('b'+k,2))return;const s=v>old?1:-1;
  const M={previd:['apos'],assist:['vuln'],saude:['apos','vuln'],educ:['jov','media'],seg:['mil'],pessoal:['serv'],infra:['agro','trab'],amb:['amb'],def:['mil']}[k];
  if(!M)return;const reason={previd:'previd',assist:'assist',saude:'saude',educ:'educ',seg:'seg',pessoal:'pessoal',infra:'infra',amb:'amb',def:'mil'}[k];
  M.forEach(g=>post(g,reason,s,{hit:1.5}));
}
function reactPriv(c,priv){
  if(!S.feed||!cool('priv'+c.id,1))return;
  post('trab','priv',priv?-1:1,{hit:2,c:c.nome});post('emp','priv',priv?1:-1,{hit:1.5,c:c.nome});
  if(!priv)post('fin','estat',-1,{hit:1,c:c.nome});
}
function reactObra(r,kind){
  if(!S.feed)return;r.val=(r.val||50)+3;
  post(kind==='saude'?'serv':kind==='educ'?'jov':kind==='ind'?'trab':'agro',kind==='infra'?'infra':'obra',1,{r,hit:2,txt:kind==='saude'?`Hospital novo em ${r.nome}! Já dá para ver os imóveis do bairro valorizando.`:kind==='educ'?`Escola nova em ${r.nome} com laboratório. O bairro inteiro valorizou.`:kind==='ind'?`Polo industrial anunciado em ${r.nome}: vai gerar muito emprego e o aluguel já subiu.`:undefined});
  const grp=pick(['com','media','vuln']);post(grp,'obra',1,{r,hit:.5,txt:`Com a obra em ${r.nome}, o movimento no comércio da região melhorou.`});
}
function reactEvent(ev,opt,dpop){
  if(!S.feed)return;
  const s=dpop>.4?1:dpop<-.4?-1:0;
  postNews(`${ev.t}: o governo decidiu "${opt.t.replace(/\s*\(.*\)$/,'')}".`,s,'Notícia');
  if(s)post(pick(['trab','media','vuln','apos']),'lei',s,{hit:.8,txt:s>0?`Finalmente uma decisão que olha para o povo no caso "${ev.t.toLowerCase()}".`:`Decisão equivocada no caso "${ev.t.toLowerCase()}". Quem paga somos nós.`});
}
function reactLaw(l,signed){
  if(!S.feed)return;const left=l.ideo<-15,right=l.ideo>15;
  if(signed){post(left?'trab':right?'emp':'media','lei',1,{hit:1.2,txt:`Lei "${l.nome}" sancionada. Era o que precisávamos.`});
    post(left?'emp':right?'vuln':'fin','lei',-1,{hit:1,txt:`Lei "${l.nome}" vai pesar para o nosso lado. Vamos perder com isso.`})}
  else{post(left?'vuln':right?'emp':'media','lei',-1,{hit:1,txt:`O veto à lei "${l.nome}" frustra quem esperava a mudança.`})}
}
// ----- virada do ano -----
function initGroups(){
  S.grp={};S.grpPrev={};S.grpWhy={};GP.forEach(g=>{S.grp[g.k]=50;S.grpPrev[g.k]=50;S.grpWhy[g.k]=[]});
  S.feed=[];S.live=[];S.fcool={};S.mood=50;S.ad=null;S.regions.forEach(r=>r.val=50);
}
const climaAtual=()=>GP.reduce((a,g)=>a+g.s*S.grp[g.k],0)/GP.reduce((a,g)=>a+g.s,0);
function groupsYear(rat){
  S.fcool={};
  const O=grpTargets(rat);
  GP.forEach(g=>{
    const comps=O[g.k],tgt=clamp(50+comps.reduce((a,c)=>a+c[1],0),4,96);
    S.grpPrev[g.k]=S.grp[g.k];
    S.grp[g.k]=clamp(S.grp[g.k]+(tgt-S.grp[g.k])*.55+rnd(-1.5,1.5),0,100);
    S.grpWhy[g.k]=comps.filter(c=>Math.abs(c[1])>.8).sort((a,b)=>Math.abs(b[1])-Math.abs(a[1])).slice(0,3);
  });
  const clima=climaAtual();S.mood=clima;
  // humor por região e efeitos sobre o país
  S.regions.forEach((r,ri)=>{
    let num=0,den=0;GP.forEach(g=>{const w=g.s*g.reg[ri];num+=w*S.grp[g.k];den+=w});
    r.mood=den>0?num/den:50;r.hum+=(r.mood-50)*.12;r.val=(r.val||50)+(r.dev-50)*.02;
  });
  S.pop+=(clima-50)*.04;
  S.elite+=((S.grp.emp+S.grp.agro+S.grp.fin)/3-50)*.03;
  S.mil+=(S.grp.mil-50)*.02;
  // mensagens do ano: os grupos mais agitados falam
  const rank=GP.map(g=>({g,d:Math.abs(S.grp[g.k]-50)+Math.abs(S.grp[g.k]-S.grpPrev[g.k])*.8})).sort((a,b)=>b.d-a.d);
  rank.slice(0,5).forEach((x,j)=>{
    const why=S.grpWhy[x.g.k];if(!why.length)return;
    const w=why[0],sign=w[1]<0?-1:1;
    post(x.g.k,w[0],sign,{});
    if(j<2&&why[1])post(x.g.k,why[1][0],why[1][1]<0?-1:1,{});
  });
  const worst=rank.filter(x=>S.grp[x.g.k]<45).sort((a,b)=>S.grp[a.g.k]-S.grp[b.g.k])[0],best=GP.slice().sort((a,b)=>S.grp[b.k]-S.grp[a.k])[0];
  postNews(`Pesquisa de fim de ano: clima de ${clima>=55?'otimismo':clima>=45?'cautela':'insatisfação'} no país. ${worst?`${worst.g.n} são o grupo mais descontente.`:'Nenhum grupo está em crise aberta.'} ${best.n} lideram a satisfação.`,clima>=50?1:-1,'Pesquisa');
  if(worst&&S.grp[worst.g.k]<30&&S.grpWhy[worst.g.k][0]){S.pop-=1;addLog(`A indignação de ${worst.g.n.toLowerCase()} viralizou nas redes e pesou na popularidade.`,'bad')}
  // anúncios
  if(S.ad&&S.ad.y===S.year)adResult(rat);
  if(S.pop<55){
    const opp=S.parties.slice(1).filter(p=>!inCoal(p)).sort((a,b)=>Math.abs(b.ideo-S.party.ideo)-Math.abs(a.ideo-S.party.ideo))[0];
    const w=GP.map(g=>({g,c:S.grpWhy[g.k][0]})).filter(x=>x.c&&x.c[1]<0).sort((a,b)=>a.c[1]-b.c[1])[0];
    if(opp&&w){const m=post(w.g.k,w.c[0],-1,{who:`AD · ${opp.sigla}`,ad:1,tag:'Anúncio'});if(m){m.txt=`"O governo falhou: ${m.txt}" Vote ${opp.sigla}.`;S.pop-=.4}}
  }
}
// ----- propaganda do governo -----
const ADT=[['saude','Saúde','saude'],['educ','Educação','educ'],['previd','Previdência','previd'],['assist','Assistência','assist'],['seg','Segurança','seg'],['infra','Infraestrutura','infra']];
function adRun(k){
  if(S.treasury<10||(S.ad&&S.ad.y===S.year))return;
  S.treasury-=10;S.ad={y:S.year,k};addLog(`Campanha publicitária do governo sobre ${ADT.find(a=>a[0]===k)[1].toLowerCase()} (-10 bi).`);
  const a=ADT.find(x=>x[0]===k);postNews(`Governo lança campanha de propaganda sobre ${a[1].toLowerCase()}.`,0,'Anúncio');
}
function adResult(rat){
  const k=S.ad.k,r=rat[k]??1,a=ADT.find(x=>x[0]===k),truth=r>=.98;
  const grp={saude:'apos',educ:'jov',previd:'apos',assist:'vuln',seg:'mil',infra:'agro'}[k];
  const m=post(grp,a[2],1,{who:'AD · Governo de Aurora',ad:1,tag:'Anúncio'});
  if(truth){S.pop+=1.2;S.grp[grp]=clamp(S.grp[grp]+3,0,100)}
  else{S.pop-=1.5;S.scandal+=3;post(pick(['media','jov','trab']),a[2],-1,{txt:`Propaganda do governo sobre ${a[1].toLowerCase()} não bate com a realidade que a gente vive. É enganação.`,hit:1.5});addLog(`A propaganda sobre ${a[1].toLowerCase()} foi desmentida pelas redes e virou escândalo.`,'bad')}
  S.ad=null;
}
// ----- telas -----
function postHtml(m){
  const ini=(m.who||'?').replace(/^AD · /,'').split(' ').slice(0,2).map(s=>s[0]).join('').toUpperCase();
  return `<div class="post${m.ad?' ad':''}"><div class="av" style="background:${m.c}">${ini}</div><div style="min-width:0;flex:1"><div class="row small" style="gap:6px"><b>${m.who}</b><span class="mute">${m.ad?'':m.gn+' · '}${m.reg} · ${m.y}</span>${m.tag?`<span class="chip ${m.ad?'y':''}" style="padding:0 7px">${m.tag}</span>`:''}</div><div>${m.txt}</div><div class="small mute mono" style="margin-top:3px">♥ ${m.likes} · ↺ ${m.re}</div></div></div>`;
}
function liveHtml(){
  if(!S||!S.live)return '';const now=Date.now();S.live=S.live.filter(m=>now-m.t<9000);if(!S.live.length||S.tab==='povo'&&false)return '';
  return `<div class="live" aria-live="polite">${S.live.map(m=>`<div style="animation-delay:-${((now-m.t)/1000).toFixed(1)}s">${postHtml(m)}</div>`).join('')}</div>`;
}
function viewRedes(){
  const clima=climaAtual();
  const rows=GP.map(g=>{const v=S.grp[g.k],d=v-S.grpPrev[g.k],w=(S.grpWhy[g.k]||[])[0];
    return `<div style="border-top:1px solid var(--line);padding:5px 0"><div class="row" style="justify-content:space-between;flex-wrap:nowrap"><span><span style="color:${g.c}">■</span> ${g.n} <span class="mute small">${f0(g.s*100)}%</span></span><span class="mono small">${f0(v)} <i class="${d>=0?'up':'dn'}">${Math.abs(d)<.5?'':(d>0?'▲':'▼')+f0(Math.abs(d))}</i></span></div>
    <div class="bar ${v<40?'r':v>60?'g':''}" style="margin:3px 0"><div style="width:${v}%"></div></div>${w?`<div class="small mute">${w[1]<0?'Reclamam de':'Gostam de'}: ${REASONS[w[0]]||w[0]}</div>`:''}</div>`}).join('');
  const reg=S.regions.map(r=>`<div class="row small" style="justify-content:space-between;border-top:1px solid var(--line);padding:3px 0"><span>${r.nome}</span><span class="mono">humor ${f0(r.mood??50)} · imóveis ${f0(r.val||50)}</span></div>`).join('');
  const a=S.ad&&S.ad.y===S.year;
  return `<h2>Redes e opinião</h2>
  <div class="panel"><div class="row" style="justify-content:space-between"><span>Clima nas redes</span><b class="mono" style="color:var(--gold)">${f0(clima)} / 100</b></div><div class="bar ${clima<45?'r':clima>58?'g':''}"><div style="width:${clima}%"></div></div>
   <p class="small mute" style="margin:6px 0 0">Cada decisão pesa mais sobre alguns grupos. Eles reclamam ou elogiam nas redes e isso mexe na popularidade, no humor das regiões, no apoio da elite e até em greves e protestos.</p></div>
  <div class="panel"><p class="small mute" style="margin:0 0 4px">Quem está contente e quem está bravo</p>${rows}</div>
  <div class="panel small"><p class="mute" style="margin:0 0 4px">Humor e valorização por região</p>${reg}</div>
  <div class="panel"><p class="small mute" style="margin:0 0 6px">Propaganda do governo (-10 bi). Se a realidade não bater com o anúncio, a internet desmente e vira escândalo.</p>
   <div class="pills">${ADT.map(([k,n])=>`<button data-act="adRun" data-arg="${k}" ${S.treasury<10||a?'disabled':''}>${n}</button>`).join('')}</div>${a?'<p class="small up" style="margin:0">Campanha ativa neste ano.</p>':''}</div>
  <h3>Feed</h3><div class="panel feed">${S.feed.length?S.feed.slice(0,16).map(postHtml).join(''):'<p class="small mute" style="margin:0">As mensagens aparecem quando você governa e ao fim de cada ano.</p>'}</div>`;
}
const REASONS={infl:'inflação',unemp:'desemprego',growth:'crescimento',previd:'previdência',saude:'saúde',educ:'educação',assist:'assistência',food:'preço dos alimentos',tax_top:'imposto de renda',tax_corp:'imposto sobre o lucro',tax_com:'imposto sobre vendas',tax_serv:'imposto sobre serviços',tax_folha:'encargos sobre a folha',tax_ind:'imposto sobre a indústria',tax_agro:'imposto no campo',tax_fin:'imposto sobre finanças',tax_div:'dividendos',tax_igf:'imposto sobre fortunas',exempt:'isenção do imposto de renda',tarif:'tarifas de importação',export_cap:'teto de exportação',th_agro:'tarifas no exterior sobre o agro',th_ind:'tarifas no exterior sobre a indústria',price:'preço internacional',fert:'fertilizantes',infra:'infraestrutura',cred:'confiança no país',debt:'dívida pública',mining:'mineração',amb:'meio ambiente',pessoal:'salário do servidor',reforma:'reforma administrativa',climate:'clima na safra',seg:'segurança',mil:'rumo político'};

function riscos(){
  let golpe=0;
  if(S.mil<40)golpe+=(40-S.mil)*1.8;
  if(S.pop<30)golpe+=(30-S.pop)*.5;
  golpe+=Math.max(0,S.scandal-40)*.3;
  if(S.regime==='ditadura')golpe*=1.3;
  if(S.mil<20)golpe+=25;
  golpe=clamp(golpe,0,90);
  const rev=clamp((S.revolta||0)*.8+(S.pop<25?(25-S.pop)*1.5:0),0,95);
  return {golpe,rev};
}
function riscoHtml(){
  if(!S||S.over)return '';const r=riscos();if(r.golpe<12&&r.rev<25)return '';
  const q=[];
  if(r.golpe>=12)q.push(`<b class="dn">Risco de golpe: ${f0(r.golpe*.6)}% ao ano.</b> Militares com ${f0(S.mil)}/100 de apoio${S.scandal>40?' e escândalos pesando':''}. Verba de defesa e segurança, agrados e menos escândalo ajudam.`);
  if(r.rev>=25)q.push(`<b class="dn">Revolta popular em ${f0(Math.min(100,S.revolta||0))}/100.</b> Aos 100 as ruas tomam o poder${S.mil>=62&&(S.repr||0)<2?' ou o Exército reprime (com custo alto)':' e os quartéis não vão segurar'}. Melhore a vida das famílias e o clima nas redes.`);
  return `<div class="panel hi small" role="alert"><b>Alerta de estabilidade</b><br>${q.join('<br>')}</div>`;
}
// Mapa real: limites estaduais do IBGE simplificados (fonte: shapefile IBGE via geodata-br-states)
const UFMAP={"AC":{"d":"M73.2,159.6L75.1,160.4L75.0,160.9L72.5,162.4L71.1,164.3L67.1,165.5L66.7,166.3L64.4,167.9L64.0,169.0L62.4,168.3L60.7,168.4L58.6,171.6L55.5,173.2L53.8,173.6L53.4,172.0L51.8,172.3L46.6,171.3L43.4,171.8L41.4,171.2L37.6,172.8L36.3,172.4L35.3,171.4L34.4,172.0L34.4,159.7L35.3,159.1L34.6,157.0L35.0,157.0L35.7,155.5L34.7,155.7L30.6,159.6L28.9,160.2L28.4,161.2L18.3,161.5L18.8,159.4L17.6,158.9L17.5,156.7L12.7,155.4L8.0,155.4L10.2,153.1L10.8,150.9L9.7,150.0L8.6,147.7L7.2,147.1L7.1,145.5L6.2,145.5L4.7,144.2L3.8,140.9L2.3,139.5L2.4,139.1L3.0,139.2L3.2,138.2L0.2,136.0L0.8,135.0L0.3,133.8L1.3,134.1L3.0,133.3L2.0,131.2L14.4,135.9L40.2,139.0L54.5,151.6L66.0,156.9L73.2,159.6Z","x":35.2,"y":154.2},"AL":{"d":"M395.4,150.1L393.3,153.7L384.0,164.4L382.8,166.8L382.1,165.8L381.0,165.9L380.4,164.2L378.3,163.7L376.6,161.3L374.2,160.5L372.3,159.1L370.7,158.8L369.3,157.7L368.6,157.8L366.2,156.0L364.3,155.4L364.0,154.5L365.5,152.9L366.6,152.6L368.9,149.5L369.5,151.0L371.6,150.7L371.8,151.3L373.4,152.0L374.2,153.6L374.6,153.3L374.9,153.9L375.5,153.6L377.1,155.1L377.9,153.9L379.7,153.9L380.6,154.6L382.3,153.3L384.5,152.8L384.1,152.1L385.5,151.3L385.5,150.6L387.8,149.5L388.9,149.5L389.3,150.2L392.2,149.1L395.4,150.1Z","x":378.9,"y":156.5},"AM":{"d":"M67.9,35.4L68.4,37.0L69.7,37.3L70.3,38.5L70.4,44.4L72.7,43.7L78.2,48.9L80.5,48.7L80.7,48.2L81.8,48.2L82.7,46.9L85.6,46.1L86.6,47.4L85.6,49.1L86.1,49.8L87.3,49.2L88.3,46.9L89.7,47.0L90.0,44.8L90.6,44.5L91.4,44.9L92.0,43.7L92.9,43.7L93.5,42.9L94.2,43.8L97.7,40.6L98.2,40.9L97.7,42.0L98.3,42.3L98.7,41.2L100.8,39.7L101.2,36.4L101.8,35.9L105.2,35.5L105.7,34.5L107.7,34.3L108.2,33.4L109.1,34.1L110.5,33.9L111.4,35.4L113.6,35.5L115.0,36.3L114.8,38.7L113.9,40.0L115.6,41.6L117.6,46.5L117.5,48.4L116.7,49.4L116.7,51.3L117.6,52.7L117.8,55.7L119.6,58.5L119.6,59.8L120.2,60.1L119.0,62.0L119.1,63.5L118.0,64.3L117.2,63.8L116.9,64.6L122.0,68.6L123.2,71.3L125.8,71.7L127.5,73.2L126.8,71.7L126.0,71.3L126.8,67.8L126.4,66.5L127.6,63.6L130.0,62.5L130.1,61.9L133.1,62.5L134.7,64.6L134.8,65.7L135.7,66.0L137.1,65.8L137.6,64.7L139.3,64.2L138.4,62.0L139.4,58.9L142.1,53.9L153.7,53.9L154.0,60.2L155.4,61.2L155.7,63.8L158.4,65.9L158.5,67.4L159.6,68.6L160.3,68.5L161.2,69.5L162.7,68.2L163.3,71.3L165.8,72.4L166.1,73.4L166.9,73.1L167.6,74.0L168.9,74.2L169.0,74.7L171.4,74.7L172.4,75.6L172.7,76.7L174.6,77.8L175.7,77.9L175.4,79.4L176.3,79.9L177.8,79.1L179.0,79.5L182.2,77.9L181.0,79.7L179.3,80.5L178.5,82.1L179.1,82.4L160.3,124.3L158.0,126.9L158.4,129.1L160.7,131.5L161.5,133.8L160.7,134.9L160.8,136.6L158.9,138.9L159.9,141.5L159.6,144.0L158.6,145.7L158.9,146.8L158.4,147.9L159.5,148.1L158.9,148.7L126.4,148.9L125.1,147.8L124.4,148.4L123.8,148.2L123.6,149.5L122.3,149.8L121.8,149.0L120.9,149.0L120.2,146.8L119.4,146.6L119.3,147.3L118.7,147.0L118.4,144.7L117.4,144.1L116.8,144.6L115.1,142.4L115.1,141.5L113.5,140.4L105.6,140.2L104.0,144.0L103.1,143.6L102.4,144.0L102.0,145.7L102.6,146.5L101.9,146.7L101.5,148.1L100.3,148.4L100.3,150.6L98.6,151.0L98.5,150.3L95.6,151.2L93.2,151.0L92.4,151.5L92.2,153.8L90.6,155.6L89.7,155.5L89.1,153.8L87.7,154.6L87.1,154.4L87.2,155.9L85.5,155.4L83.5,157.2L81.7,155.4L77.3,155.3L77.4,156.3L76.3,157.7L73.5,159.0L73.2,159.6L67.9,157.3L66.0,156.9L54.5,151.6L40.2,139.0L14.4,135.9L2.0,131.2L3.6,127.6L6.6,125.8L8.0,125.6L8.8,124.8L9.1,123.9L7.6,121.1L7.8,119.9L10.6,116.0L10.6,114.0L11.6,112.0L11.4,110.8L12.1,110.2L14.0,109.6L16.4,107.8L16.6,107.1L19.1,106.2L21.6,104.0L24.2,103.5L24.4,104.2L25.1,103.5L25.5,103.7L25.4,103.3L27.3,103.4L27.7,102.7L28.4,102.6L28.5,103.1L30.6,102.6L30.6,102.2L31.1,102.7L32.5,100.5L33.8,100.7L34.1,99.9L34.4,100.6L35.1,100.0L35.6,100.7L36.2,100.0L37.2,100.6L37.4,100.1L37.7,101.7L38.1,101.5L38.7,102.4L39.6,101.4L40.4,102.3L41.1,101.8L46.8,71.0L46.9,68.5L46.6,67.1L44.5,64.5L45.1,63.4L44.6,62.0L41.5,60.1L40.1,58.6L40.3,50.8L42.7,50.6L44.0,49.6L44.7,50.0L46.0,48.9L47.2,50.2L49.7,49.8L49.0,49.0L49.5,47.4L48.2,45.5L43.9,45.4L43.7,44.8L42.3,45.3L42.3,38.6L45.3,37.8L46.9,38.6L59.5,38.5L58.4,37.5L58.9,36.1L59.6,35.8L61.7,37.4L63.4,35.3L64.9,35.4L67.1,33.1L67.8,33.5L67.9,35.4Z","x":92.9,"y":92.3},"AP":{"d":"M243.3,49.3L240.1,50.1L238.6,53.4L237.4,54.8L234.8,55.9L233.2,57.6L231.9,57.9L227.3,64.6L227.0,67.8L225.9,68.8L224.4,68.9L224.1,68.4L223.4,69.6L222.9,69.5L222.7,68.7L219.6,67.7L219.8,65.8L219.3,65.4L218.4,65.6L218.6,62.8L217.4,62.8L216.8,61.5L216.9,59.8L215.2,58.2L214.4,58.1L212.0,52.7L212.7,49.5L209.6,46.9L209.1,44.8L209.7,44.5L209.4,43.6L208.3,43.9L208.2,42.5L207.1,42.6L207.2,41.9L205.1,42.0L203.5,40.7L202.7,41.0L202.1,39.4L201.6,39.6L200.4,38.4L196.0,38.0L195.9,36.0L195.3,35.0L195.8,33.5L194.6,31.2L196.0,30.7L196.6,31.0L196.8,32.2L197.4,32.1L199.1,33.5L201.6,33.8L204.1,33.1L204.2,32.6L205.9,31.7L206.4,32.0L206.1,32.4L208.1,33.0L210.3,32.0L211.4,32.9L210.9,33.7L214.7,33.7L218.3,30.3L218.2,29.0L220.0,26.1L220.5,23.4L222.0,22.0L224.7,17.0L227.5,14.2L228.9,10.1L231.5,12.7L232.3,15.3L233.3,15.8L233.2,20.5L233.7,23.7L235.7,29.0L235.6,30.5L236.1,30.3L236.5,31.0L237.1,34.2L239.7,33.6L241.9,37.7L243.3,37.9L245.1,38.9L245.4,44.1L243.3,49.3Z","x":219.1,"y":40.8},"BA":{"d":"M353.1,146.4L353.9,148.0L355.8,148.3L356.7,149.0L358.2,148.8L359.2,149.6L359.6,150.8L360.9,149.2L361.6,149.6L361.1,150.5L361.7,151.2L363.4,151.3L363.2,152.5L364.3,155.4L366.4,156.3L366.0,157.4L366.5,157.8L366.0,158.5L366.8,159.6L366.4,160.7L368.1,161.5L369.1,165.0L367.8,166.1L368.3,168.8L366.6,169.5L365.9,168.8L364.3,169.1L364.1,171.2L365.4,172.2L365.8,173.8L366.7,174.1L366.3,175.0L366.6,176.2L367.8,176.5L368.3,177.4L369.7,178.0L370.0,177.5L371.3,177.8L373.1,176.7L370.3,182.5L365.9,189.2L362.9,192.5L361.4,193.2L360.5,193.0L360.7,192.2L360.1,192.3L359.7,193.3L356.6,196.0L357.4,197.7L356.9,198.9L357.3,199.9L356.6,200.0L356.3,200.8L357.0,202.8L355.6,210.9L356.9,221.1L357.7,223.0L356.0,227.2L356.1,228.4L354.8,232.4L355.1,233.9L354.1,236.7L354.3,241.0L354.9,242.2L353.5,244.1L351.7,244.9L350.3,246.3L350.6,246.5L349.4,249.1L343.8,245.3L343.4,244.6L344.3,243.9L343.8,242.7L339.7,239.2L340.5,237.9L340.2,235.6L341.1,233.8L343.2,233.9L343.4,232.9L342.5,232.7L343.2,230.5L344.4,230.6L345.0,228.9L345.4,229.3L346.1,227.8L346.9,227.5L347.5,225.7L346.9,224.5L346.0,224.5L345.2,223.4L344.3,223.5L343.7,222.4L342.2,222.6L341.4,221.9L340.3,222.4L338.9,221.0L338.2,221.5L337.7,220.8L337.1,221.3L336.3,220.8L334.4,222.1L332.5,221.8L332.2,219.2L327.7,215.1L324.8,215.9L323.9,214.9L323.0,215.3L321.2,214.6L321.3,214.2L318.3,212.8L316.1,210.9L313.7,210.3L311.1,211.1L310.1,212.1L309.6,211.4L306.5,210.4L307.6,207.1L303.2,205.9L299.6,207.1L296.9,208.7L296.8,209.6L294.3,211.4L293.1,211.3L290.5,213.5L289.4,213.4L287.8,215.2L285.5,215.5L284.2,216.8L283.8,216.0L284.5,215.7L285.3,213.6L284.4,212.2L285.2,209.2L284.8,207.9L285.6,207.9L285.9,207.2L284.4,205.5L282.3,204.5L282.9,203.6L282.3,202.9L282.6,201.9L282.1,201.4L282.7,201.0L282.3,200.2L283.3,199.2L282.6,198.9L282.5,197.5L284.6,195.9L282.3,196.7L281.8,196.2L281.7,194.0L283.8,192.2L281.9,192.5L282.1,188.7L283.4,187.6L282.4,187.7L282.4,187.0L281.4,186.1L280.9,182.9L283.2,181.5L281.2,181.1L281.8,178.6L284.1,178.7L280.1,177.4L278.7,175.1L280.2,174.0L280.9,172.0L282.1,171.1L282.4,169.5L283.0,169.1L282.8,168.4L286.7,166.1L286.7,165.4L287.6,165.2L288.1,164.3L287.8,163.2L289.0,162.7L291.1,166.2L290.6,166.9L290.8,168.2L292.6,170.2L294.4,170.4L295.9,171.3L298.6,169.5L298.6,168.7L299.5,168.1L300.2,168.4L302.0,167.3L302.7,168.1L304.0,168.2L305.1,165.8L306.2,166.0L307.7,162.4L308.5,162.4L308.8,161.6L308.3,160.6L308.9,159.9L307.5,159.0L306.9,156.8L310.6,153.8L312.7,155.5L314.3,155.0L315.8,155.3L316.1,156.5L317.9,157.5L318.4,156.6L320.7,156.2L322.5,154.4L327.3,153.6L328.5,151.2L330.3,150.6L332.0,148.0L334.7,147.9L334.6,148.5L335.7,149.4L336.7,149.3L337.9,152.1L339.3,152.7L338.1,155.8L339.7,156.1L341.8,154.8L342.6,154.8L343.5,151.7L344.7,152.2L346.5,151.6L347.3,150.4L347.1,149.3L349.3,148.8L349.2,147.5L352.1,146.2L353.1,146.4Z","x":326.2,"y":193.3},"CE":{"d":"M374.0,107.3L370.1,108.3L367.4,114.3L365.6,116.1L365.9,116.8L364.7,119.0L363.3,120.5L361.9,120.5L360.5,122.5L360.3,123.7L361.1,123.9L359.6,126.9L360.2,127.8L358.6,129.1L358.6,130.0L359.6,130.6L359.4,132.1L361.0,133.2L359.7,136.0L356.8,138.0L356.6,138.9L356.1,138.6L355.3,139.1L354.9,137.7L351.4,136.1L351.6,135.0L350.6,135.1L349.0,133.6L344.8,134.1L343.2,133.2L341.6,133.9L340.7,133.4L341.1,131.3L341.9,130.1L341.7,128.6L342.3,128.0L338.6,126.4L338.0,125.0L338.1,122.9L336.8,120.1L337.2,119.2L336.5,116.2L336.9,115.5L336.6,111.0L334.5,109.6L333.3,107.7L333.8,106.8L333.3,106.5L334.1,105.6L333.4,104.6L335.0,100.4L334.4,99.9L334.7,99.0L333.3,99.0L333.6,98.0L332.8,96.8L333.4,95.6L332.4,95.3L332.1,94.1L332.8,93.3L331.6,92.0L333.3,89.0L332.6,87.3L340.0,86.5L341.0,85.9L346.6,86.6L353.7,90.4L359.6,95.2L361.6,95.5L366.3,101.2L368.8,102.8L370.5,105.1L373.3,106.0L374.0,107.3Z","x":350.7,"y":113.8},"DF":{"d":"M269.5,219.2L270.6,219.2L270.6,219.7L271.6,220.2L271.0,224.2L271.7,225.0L261.8,225.0L261.7,222.8L262.5,221.8L262.2,221.2L262.6,219.2L269.5,219.2Z","x":266.9,"y":221.8},"ES":{"d":"M340.8,244.3L343.8,245.3L349.5,249.0L348.6,252.9L349.1,259.8L348.0,262.7L346.0,263.9L344.6,265.9L344.0,268.7L343.6,269.5L343.1,269.4L343.3,269.9L341.8,273.1L340.7,273.3L340.8,274.1L339.7,275.3L339.4,274.9L338.3,275.5L336.3,280.1L334.9,279.2L333.9,279.5L330.1,278.8L328.4,278.0L328.6,275.6L326.9,274.4L327.6,273.2L327.2,272.9L327.8,271.0L327.2,269.9L328.2,268.6L332.0,268.4L332.7,265.9L334.0,265.3L334.2,263.0L335.5,261.9L335.4,261.1L336.4,260.9L336.8,259.2L336.4,257.5L335.2,256.5L335.7,255.7L333.4,254.4L333.5,253.8L334.9,254.3L336.7,254.0L336.5,252.7L335.3,252.1L335.7,250.3L334.0,250.1L334.3,248.7L335.3,247.2L337.0,246.6L338.2,247.1L337.1,245.2L337.8,245.0L338.9,245.7L340.8,244.3Z","x":343.6,"y":266.1},"GO":{"d":"M242.7,186.8L241.9,188.1L242.3,188.4L241.2,189.7L241.3,191.3L245.2,192.7L250.7,195.9L251.0,193.7L253.2,190.8L253.7,192.0L254.7,192.6L256.0,191.0L257.2,192.9L258.5,193.6L258.7,196.3L259.5,194.4L260.1,196.1L263.1,194.6L262.9,196.2L264.0,195.5L265.0,196.3L266.4,196.3L267.9,197.9L268.5,196.9L268.0,195.2L268.4,194.1L269.1,194.3L269.1,194.9L269.9,195.0L270.5,196.0L270.9,195.4L271.9,195.8L272.5,195.0L275.0,194.4L277.3,192.7L280.4,192.7L280.7,191.2L281.3,191.6L281.3,192.9L283.8,192.2L281.7,194.0L282.1,196.7L284.6,195.9L282.5,197.5L282.6,198.9L283.3,199.2L282.3,200.2L282.7,201.0L282.1,201.4L282.6,201.9L282.3,202.9L282.9,203.6L282.3,204.5L284.4,205.5L285.9,207.3L285.6,207.9L284.8,207.9L285.2,209.2L284.9,211.8L284.1,213.3L282.1,213.2L281.7,212.0L279.9,210.9L279.2,211.7L279.9,214.5L278.5,214.9L276.5,214.1L275.6,214.6L275.9,215.2L275.4,216.4L276.5,217.4L275.3,219.8L276.3,220.5L276.7,223.3L273.9,224.1L273.4,223.7L271.6,224.9L270.9,223.2L271.6,221.8L271.6,220.2L270.6,219.7L270.6,219.2L262.6,219.2L262.2,221.2L262.5,221.8L261.7,222.8L261.8,225.0L271.7,225.1L271.2,225.9L271.5,227.1L270.1,229.8L272.3,231.5L272.8,234.0L273.5,234.8L271.2,236.7L270.3,238.6L269.6,238.4L269.3,239.7L270.2,240.6L271.4,240.5L272.1,241.4L271.0,243.7L271.9,246.1L269.4,247.9L269.0,247.6L268.4,249.0L265.1,250.7L264.8,250.1L262.0,248.9L261.4,249.5L258.9,248.9L256.3,249.4L255.1,248.7L253.7,249.8L252.4,249.8L251.9,250.9L250.5,252.2L249.0,250.6L247.9,251.8L246.5,252.2L244.1,251.7L243.5,252.5L241.2,252.8L239.1,255.3L238.7,257.1L237.4,257.4L236.0,258.9L235.4,260.4L235.7,261.2L233.8,260.2L233.2,259.2L229.8,257.7L227.4,257.4L224.5,255.6L223.1,255.4L222.1,254.4L220.5,254.1L219.3,252.7L214.6,252.2L214.1,251.1L216.2,249.1L212.7,248.7L212.3,246.3L213.0,245.3L211.2,242.2L211.2,240.5L211.5,238.1L213.2,235.7L213.6,233.5L215.9,232.3L216.6,231.2L216.4,230.7L217.5,230.1L217.8,229.4L216.9,228.6L217.0,227.7L218.3,227.2L218.6,226.0L220.6,225.2L221.3,223.4L223.8,223.3L224.4,222.5L225.1,222.6L226.4,220.7L226.2,219.6L226.7,219.8L227.0,219.1L227.5,215.9L228.6,214.7L230.7,213.7L231.6,214.4L233.2,213.1L234.5,209.0L234.3,206.6L234.9,204.7L235.8,204.4L235.4,200.7L236.1,200.3L236.5,198.6L238.1,196.3L238.0,193.7L238.9,192.8L239.4,190.0L241.0,187.9L242.7,186.8Z","x":251.4,"y":222.1},"MA":{"d":"M286.6,67.6L285.9,69.6L286.5,69.3L286.4,70.1L287.1,68.8L286.6,70.1L287.0,70.7L286.6,70.1L287.3,70.0L287.7,68.5L288.3,68.6L287.6,69.6L288.1,70.0L287.7,70.8L288.3,70.8L287.5,71.0L288.0,70.9L287.8,71.5L288.8,71.0L289.3,69.8L289.0,70.7L289.5,70.0L289.3,70.7L289.8,70.5L289.4,71.1L290.1,70.2L289.9,71.5L291.0,70.2L290.2,71.7L290.6,72.6L290.2,72.7L290.7,72.8L290.6,71.8L290.9,71.5L291.0,72.2L291.4,70.9L291.8,70.9L291.5,70.4L292.1,70.7L292.2,71.6L291.2,72.2L291.6,72.3L291.1,73.2L291.7,72.1L292.1,72.3L291.1,74.5L291.5,74.3L291.6,74.9L292.0,73.4L292.6,73.7L293.6,72.0L294.1,72.9L294.1,70.9L294.2,72.5L294.4,71.6L294.4,72.6L295.7,72.1L295.7,72.6L297.0,71.5L296.9,72.3L296.3,72.2L296.7,72.3L296.2,73.6L297.0,73.2L297.2,74.1L297.4,73.2L297.8,73.6L298.2,72.9L297.9,73.7L298.4,73.1L298.8,73.7L298.7,74.1L297.4,74.2L297.3,75.0L297.5,74.6L298.2,74.9L296.7,75.8L298.2,75.6L298.6,74.9L298.3,75.8L298.7,74.7L299.3,75.0L298.8,76.1L300.0,75.9L299.2,76.6L300.0,76.4L300.4,77.0L300.3,79.1L301.3,79.9L301.7,81.2L301.2,82.0L302.0,82.9L305.1,81.8L305.1,82.3L304.1,82.6L305.6,82.5L305.5,83.6L307.1,81.4L307.9,81.5L308.1,80.6L309.3,79.9L310.5,81.5L311.7,81.0L313.6,81.5L318.1,83.3L318.6,84.4L318.5,83.5L320.8,85.1L323.4,84.6L325.2,84.9L325.4,85.6L325.5,85.1L327.5,85.2L327.1,86.8L327.8,87.7L326.3,90.1L324.4,91.0L324.7,91.3L323.6,92.7L320.6,92.9L318.8,95.2L318.3,97.7L315.6,101.1L315.9,102.6L317.1,103.7L316.0,105.7L316.0,106.9L317.0,108.4L317.6,111.0L317.3,112.7L314.5,115.7L314.8,120.2L316.9,122.1L317.3,123.1L316.3,126.6L315.3,127.6L313.0,127.6L311.2,128.4L308.2,126.9L305.0,127.6L304.6,128.2L304.2,128.0L304.3,128.6L302.7,130.1L302.2,131.3L299.6,132.5L298.3,134.2L297.0,133.9L295.9,135.0L291.7,136.2L290.5,137.1L287.4,147.0L285.6,148.7L285.0,150.3L286.1,154.6L287.2,156.1L286.6,157.0L286.2,162.7L285.5,164.3L284.9,164.3L284.7,163.4L283.3,163.8L281.2,163.3L280.3,162.0L279.8,159.5L278.4,158.7L279.5,156.9L279.3,156.1L278.2,155.2L277.2,155.4L275.6,151.7L274.1,151.7L274.9,149.8L275.7,149.5L275.7,146.7L276.8,144.7L279.8,143.4L280.0,140.4L278.3,139.5L274.4,141.1L269.7,134.7L268.8,134.7L269.9,133.9L269.7,133.1L268.2,133.3L267.2,132.1L268.2,131.6L269.4,129.8L271.0,122.4L269.7,114.6L267.2,113.1L266.2,113.0L265.8,111.8L262.8,111.8L260.9,110.9L259.3,111.1L258.5,112.6L257.7,112.3L256.9,112.8L266.7,104.8L267.9,105.0L268.6,104.4L270.0,101.9L271.0,101.2L271.6,99.1L273.9,97.2L274.4,94.0L275.3,93.1L275.4,92.1L276.7,91.4L277.7,89.7L277.4,89.4L278.1,89.1L278.1,86.9L279.1,86.4L278.2,84.9L279.8,84.1L280.0,83.3L280.7,83.2L280.8,81.5L280.2,81.5L280.6,80.1L281.1,80.3L282.2,79.3L282.9,75.9L281.7,75.2L283.4,74.2L283.3,72.1L284.0,70.6L283.5,69.5L284.4,68.5L284.6,69.0L285.1,67.6L285.5,69.6L286.6,67.6Z","x":292.3,"y":106.1},"MG":{"d":"M303.2,206.0L307.6,207.1L306.6,209.0L306.8,210.6L309.6,211.4L310.1,212.1L311.1,211.1L313.7,210.3L316.1,210.9L318.3,212.8L321.3,214.2L321.2,214.6L323.0,215.3L323.9,214.9L324.8,215.9L327.7,215.1L332.2,219.2L332.5,221.8L334.4,222.1L336.3,220.8L337.1,221.3L337.7,220.8L338.2,221.5L338.9,221.0L340.3,222.4L341.4,221.9L342.2,222.6L343.7,222.4L344.3,223.5L345.2,223.4L346.0,224.5L346.9,224.5L347.5,225.7L346.9,227.5L346.1,227.8L345.4,229.3L345.0,228.9L344.4,230.6L343.2,230.5L342.5,232.7L343.4,232.9L343.2,233.9L341.2,233.7L340.2,235.6L340.5,237.9L339.7,239.2L343.8,242.7L344.3,243.9L343.4,244.6L343.8,245.3L340.7,244.3L338.9,245.7L337.8,245.0L337.1,245.2L338.2,247.1L337.0,246.6L335.3,247.2L334.3,248.7L334.0,250.1L335.7,250.3L335.3,252.1L336.5,252.7L336.7,254.0L334.9,254.3L333.5,253.8L333.4,254.4L335.7,255.7L335.1,256.2L336.6,257.9L336.4,260.8L336.2,261.2L335.4,261.1L335.5,261.9L334.2,263.0L334.0,265.3L332.7,265.9L332.0,268.4L328.2,268.6L327.2,269.9L327.8,271.0L327.2,272.9L327.6,273.2L325.9,276.3L324.2,276.7L324.9,277.3L323.6,278.8L323.8,279.5L322.7,281.8L323.1,282.1L321.9,283.4L323.0,284.4L316.7,287.0L314.8,288.4L314.1,288.6L314.2,287.7L313.0,287.5L309.8,288.3L307.7,288.1L302.9,290.2L300.7,290.1L298.6,291.4L294.2,292.5L291.1,294.3L290.3,293.6L289.7,294.3L289.2,294.3L289.3,293.7L288.4,294.2L288.4,293.5L287.9,293.5L288.1,294.3L286.8,294.9L287.9,295.5L287.2,296.4L286.1,296.6L285.9,296.0L283.6,297.1L283.5,296.4L281.5,296.9L281.1,296.5L281.6,295.4L280.1,294.8L281.0,294.4L280.8,293.1L278.4,291.9L277.6,290.6L278.1,289.3L278.9,288.8L277.6,288.2L278.8,287.5L278.0,285.7L278.7,284.0L279.7,283.4L279.8,281.9L278.7,281.6L278.2,280.7L277.8,281.2L277.2,280.7L274.7,281.4L273.3,276.7L272.4,275.7L273.8,273.2L273.2,271.9L271.8,271.1L272.2,268.2L270.3,267.0L270.0,266.0L268.3,267.0L267.6,266.2L266.1,266.3L265.7,267.8L264.9,266.8L264.4,267.7L263.5,267.9L262.2,266.7L262.2,267.9L256.2,268.1L255.5,271.1L254.8,270.6L254.5,268.2L253.8,268.1L253.2,269.3L252.1,269.6L251.3,267.5L251.9,266.1L249.9,266.2L248.8,265.5L245.4,265.8L240.8,265.1L239.5,264.1L234.1,267.3L233.6,263.6L234.2,262.1L234.9,262.0L234.5,261.0L235.9,261.1L235.4,260.4L236.0,258.9L237.4,257.4L238.7,257.1L239.1,255.3L241.2,252.8L243.5,252.5L244.1,251.7L246.5,252.2L247.9,251.8L249.0,250.6L250.5,252.2L251.9,250.9L252.4,249.8L253.7,249.8L255.1,248.7L256.3,249.4L258.9,248.9L261.4,249.5L262.0,248.9L264.8,250.1L265.1,250.7L268.4,249.0L269.0,247.6L269.4,247.9L271.9,246.1L271.0,243.7L272.1,241.4L271.4,240.5L269.7,240.5L269.3,239.0L269.6,238.4L270.3,238.6L271.2,236.7L273.5,234.8L272.8,234.0L272.3,231.5L270.1,229.8L271.5,227.1L271.2,225.9L271.8,224.7L272.6,224.6L273.4,223.7L273.9,224.1L276.8,223.1L276.3,220.5L275.3,219.8L276.5,217.4L275.4,216.4L275.9,215.2L275.6,214.5L276.5,214.1L278.5,214.9L279.8,214.6L279.2,211.7L280.1,210.9L281.7,212.0L282.1,213.2L284.9,213.0L285.2,214.4L283.8,216.0L284.4,216.7L285.5,215.5L287.8,215.2L289.4,213.4L290.5,213.5L293.1,211.3L294.3,211.4L296.8,209.6L296.9,208.7L299.6,207.1L303.2,206.0Z","x":292.5,"y":251.7},"MS":{"d":"M182.2,236.8L183.8,237.9L186.8,238.5L188.1,240.0L190.4,240.7L192.1,241.8L194.8,241.5L197.6,239.9L198.7,240.1L200.1,241.9L202.7,241.5L203.2,240.1L206.6,237.4L206.6,241.9L205.0,242.3L204.1,244.7L208.8,245.9L209.3,245.3L213.0,245.8L212.3,246.3L213.0,249.1L214.4,248.6L216.2,249.1L214.1,251.1L214.6,252.2L219.3,252.7L220.5,254.1L222.1,254.4L223.1,255.4L224.5,255.6L227.4,257.4L229.8,257.7L233.2,259.2L234.7,260.8L234.9,262.0L234.2,262.1L233.6,263.6L234.1,267.3L233.5,268.9L230.6,270.1L228.0,273.2L227.8,276.3L225.2,278.4L225.3,280.5L224.2,282.2L222.9,282.6L223.1,284.4L218.9,289.7L213.8,292.6L211.7,295.1L207.6,297.4L206.3,301.3L203.8,302.7L202.5,307.9L200.6,309.1L199.1,307.4L196.7,306.4L192.8,308.3L192.3,308.0L191.1,308.5L189.1,308.0L189.0,305.4L187.9,304.5L187.7,303.0L188.2,301.9L187.7,301.3L188.1,300.0L187.3,299.5L186.6,296.4L187.1,294.3L184.7,290.4L181.1,290.3L179.5,289.2L179.2,288.2L178.1,288.4L176.7,290.2L176.0,289.7L174.6,290.6L173.1,289.8L169.2,289.9L167.1,289.3L166.8,288.4L164.8,289.0L162.8,287.9L163.7,286.2L163.2,285.8L164.0,284.2L163.2,282.4L164.3,280.5L163.6,279.9L164.4,279.2L164.2,277.4L164.7,276.3L163.6,275.9L164.3,275.1L163.2,274.7L164.2,274.2L163.7,273.4L163.0,273.8L162.9,271.1L162.0,270.3L161.9,269.1L161.2,269.2L161.6,268.5L161.1,268.2L163.3,266.7L163.8,266.9L164.3,266.1L161.5,263.9L165.0,256.3L166.0,256.1L165.7,254.9L165.2,254.9L167.4,248.0L168.4,247.9L167.2,246.8L164.9,240.8L165.8,240.7L166.1,242.5L168.4,244.4L169.2,243.6L172.6,242.6L173.2,241.1L174.3,240.6L174.8,239.1L175.7,238.2L176.6,238.5L178.1,238.0L178.7,238.4L182.2,236.8Z","x":194.0,"y":270.8},"MT":{"d":"M167.0,148.0L167.0,148.5L168.7,148.8L169.1,149.8L171.1,150.4L172.6,152.1L172.4,153.0L174.9,153.6L175.5,155.3L176.4,154.9L242.0,159.9L240.3,162.9L240.0,165.3L238.1,168.5L238.1,172.7L236.8,176.6L236.7,177.7L237.6,178.2L236.9,179.8L237.8,181.3L237.3,184.6L237.7,184.9L238.0,187.0L237.1,189.0L237.7,189.4L237.9,191.1L238.3,190.9L239.2,191.8L238.0,193.7L238.1,196.3L236.5,198.6L236.1,200.3L235.4,200.7L235.8,204.4L234.9,204.7L234.3,206.6L234.5,209.0L233.2,213.1L231.6,214.4L230.7,213.7L228.6,214.7L227.5,215.9L227.0,219.1L226.7,219.8L226.2,219.6L226.4,220.7L225.1,222.6L224.4,222.5L223.8,223.3L221.3,223.4L220.6,225.2L218.6,226.0L218.3,227.2L217.0,227.7L216.9,228.6L217.8,229.4L217.4,230.3L216.4,230.7L216.6,231.2L215.9,232.3L213.6,233.5L213.2,235.7L211.5,238.1L211.2,242.2L212.0,243.0L213.0,245.8L209.3,245.3L208.8,245.9L204.1,244.7L205.0,242.3L206.6,241.9L206.6,237.4L203.2,240.1L202.7,241.5L200.1,241.9L198.7,240.1L197.6,239.9L194.8,241.5L192.1,241.8L190.4,240.7L188.1,240.0L186.8,238.5L183.8,237.9L182.0,236.7L178.7,238.4L178.1,238.0L176.6,238.5L175.7,238.2L174.8,239.1L174.3,240.6L173.2,241.1L172.6,242.6L169.2,243.6L168.4,244.4L166.1,242.5L165.6,240.5L165.4,240.9L164.0,239.7L162.4,240.1L158.8,236.9L158.0,234.3L158.1,231.9L159.5,229.6L159.6,227.3L158.5,227.9L140.7,227.3L140.1,219.0L136.7,215.1L140.0,215.0L139.7,210.0L139.2,209.9L137.5,205.5L138.6,203.4L137.5,202.0L137.7,201.4L135.2,200.2L136.1,199.0L138.5,197.8L139.6,193.9L141.7,191.8L141.8,189.0L143.2,187.6L144.0,187.5L144.8,186.1L143.6,185.1L142.6,181.6L141.4,180.8L141.3,178.2L143.2,176.4L143.3,175.6L142.7,173.3L140.5,173.2L139.4,172.6L139.0,173.2L137.8,171.9L126.7,171.9L127.1,169.9L127.5,169.9L127.6,165.9L126.2,163.2L127.1,160.2L126.5,158.6L127.5,157.6L125.9,153.9L127.0,153.6L126.7,152.0L127.5,150.2L126.4,148.9L158.6,148.9L159.5,148.1L158.4,147.9L159.9,141.9L158.9,138.9L160.8,136.6L160.7,134.9L161.4,133.7L163.1,135.7L164.6,140.3L166.5,142.8L166.0,144.9L167.0,148.0Z","x":183.8,"y":194.8},"PA":{"d":"M193.8,29.5L195.8,33.5L195.3,35.0L195.9,36.0L196.0,38.0L200.4,38.4L201.6,39.6L202.1,39.4L202.7,41.0L203.5,40.7L205.1,42.0L207.2,41.9L207.1,42.6L208.2,42.5L208.3,43.9L209.4,43.6L209.7,44.5L209.1,44.8L209.6,46.9L212.7,49.5L212.0,52.7L214.4,58.1L215.2,58.2L216.9,59.8L216.8,61.5L217.4,62.8L218.6,62.8L218.4,65.6L219.3,65.4L219.8,65.8L219.6,67.7L222.7,68.7L222.9,69.5L223.4,69.6L224.1,68.4L224.4,68.9L225.9,68.8L227.0,67.8L227.3,64.6L231.9,57.9L233.2,57.6L234.8,55.9L237.4,54.8L238.6,53.4L239.8,50.3L242.7,49.2L243.3,49.3L243.9,50.6L243.7,53.1L246.9,53.3L247.6,52.8L250.4,56.5L255.2,59.0L260.4,59.3L260.7,60.5L259.8,61.9L264.6,63.6L264.7,64.0L265.7,62.4L266.2,62.8L266.2,63.8L266.6,62.4L267.0,63.3L267.0,62.6L267.6,62.3L268.4,64.0L268.9,62.7L269.5,63.2L270.5,62.9L270.7,63.5L271.5,62.9L271.8,63.4L272.6,63.3L272.3,64.1L273.2,63.7L273.1,64.8L273.9,63.6L274.2,65.1L274.4,64.3L275.2,64.1L275.5,65.8L276.3,64.4L276.6,66.1L277.2,65.2L277.4,66.3L277.6,65.3L278.1,65.7L278.5,64.9L278.8,65.6L278.1,66.9L279.0,66.9L279.4,66.1L279.5,66.9L279.8,65.9L280.6,65.6L279.9,66.9L280.2,67.7L280.8,67.3L280.6,67.8L281.0,67.0L281.9,68.0L281.8,67.3L282.1,67.6L282.3,66.3L282.9,65.9L282.4,67.1L282.8,66.9L282.9,67.7L282.2,68.9L283.2,67.1L283.2,68.8L283.3,68.0L283.5,68.6L283.4,67.9L284.2,67.3L283.4,70.0L284.0,70.6L283.3,72.1L283.4,74.2L281.7,75.2L282.9,75.9L282.2,79.3L281.1,80.3L280.6,80.1L280.2,81.5L280.8,81.5L280.7,83.2L280.0,83.3L279.8,84.1L278.2,84.9L279.1,86.4L278.1,86.9L278.1,89.1L277.4,89.4L277.7,89.7L276.7,91.4L275.4,92.1L275.3,93.1L274.4,94.0L273.9,97.2L271.6,99.1L271.0,101.2L270.0,101.9L268.6,104.4L267.9,105.0L266.7,104.8L256.9,112.8L258.6,113.5L260.7,113.2L261.6,114.6L263.2,115.4L262.9,116.5L261.6,117.0L262.3,119.0L261.2,119.6L261.5,120.8L260.2,121.4L260.8,123.5L259.5,123.3L258.4,124.3L257.9,126.5L254.3,127.8L252.3,129.3L252.6,132.5L250.5,135.8L251.1,137.2L252.9,138.5L252.3,142.4L251.6,144.5L250.6,145.3L248.4,149.4L246.9,150.1L243.9,154.1L242.0,159.9L176.4,154.9L175.5,155.3L174.9,153.6L172.4,153.0L172.6,152.1L171.0,150.2L169.1,149.8L168.7,148.8L167.0,148.5L166.0,144.9L166.5,142.8L164.6,140.3L163.9,137.1L162.2,134.2L161.1,133.4L161.0,132.0L158.1,128.4L158.1,126.6L160.3,124.3L179.1,82.4L178.5,82.1L179.3,80.5L181.0,79.7L182.2,78.0L180.9,78.2L179.0,79.5L177.8,79.1L176.3,79.9L175.4,79.4L175.7,77.9L174.6,77.8L172.7,76.7L172.4,75.6L171.4,74.7L169.0,74.7L168.9,74.2L167.6,74.0L166.9,73.1L166.1,73.4L165.8,72.4L163.3,71.3L162.7,68.2L161.2,69.5L158.5,67.4L158.4,65.9L155.7,63.8L155.5,61.3L154.0,60.2L153.7,43.8L154.5,44.4L155.3,44.1L155.8,43.0L157.8,43.3L158.2,42.3L157.7,41.3L158.9,41.2L159.6,39.9L161.2,40.3L161.5,40.9L162.8,40.9L163.0,39.2L165.1,38.5L167.4,38.9L168.6,36.7L169.9,35.7L170.7,36.3L172.1,35.4L172.9,36.6L173.8,36.4L175.1,37.2L175.9,36.4L177.3,36.7L178.6,36.1L183.4,37.4L184.2,36.8L184.2,35.2L182.6,33.7L182.8,33.3L181.8,32.9L182.3,31.8L183.0,32.1L183.4,30.1L186.1,31.4L189.5,31.3L190.1,30.3L193.8,29.5Z","x":223.2,"y":84.7},"PB":{"d":"M374.2,119.9L374.8,120.1L375.0,121.2L372.7,123.2L372.5,125.0L371.7,125.4L371.7,127.0L373.7,126.9L374.2,128.2L376.6,127.0L377.0,127.9L378.3,127.3L379.3,128.4L379.0,129.4L379.5,129.9L381.6,128.1L381.1,127.0L381.5,125.8L382.3,126.1L381.4,124.3L381.7,123.3L382.4,123.4L382.8,122.7L383.8,122.6L384.2,124.2L386.0,123.8L387.0,124.7L390.3,124.3L395.2,125.4L397.2,124.7L397.6,127.7L399.0,131.7L398.7,135.8L397.3,135.7L396.1,134.2L394.4,134.0L392.6,135.1L392.1,134.7L391.5,136.9L386.8,138.6L384.6,138.1L384.2,138.8L382.5,138.6L382.2,139.7L381.1,139.5L380.5,140.0L380.4,141.7L376.7,143.7L375.0,142.3L374.6,140.1L373.0,140.3L374.1,138.7L375.0,138.3L374.8,136.2L376.8,135.1L376.3,134.1L374.2,133.0L371.5,133.9L371.2,135.0L369.4,135.8L368.8,137.0L367.9,136.9L366.7,138.2L366.0,137.9L365.6,138.8L364.8,138.3L363.5,138.8L362.8,137.2L360.4,138.0L359.1,136.5L361.0,133.2L359.4,132.1L359.6,130.6L358.6,129.5L360.2,127.8L359.6,126.9L361.1,123.9L360.3,123.7L361.7,123.0L361.5,123.8L363.5,124.9L365.2,125.1L368.9,122.6L369.0,121.6L371.9,121.1L374.2,119.9Z","x":377.5,"y":131.3},"PE":{"d":"M344.1,133.8L349.1,133.7L350.6,135.1L351.6,135.0L351.4,136.1L354.9,137.7L355.3,139.1L356.1,138.6L356.6,138.9L356.8,138.0L359.1,136.6L360.4,138.0L362.8,137.2L363.5,138.8L364.8,138.3L365.6,138.8L366.0,137.9L366.7,138.2L367.9,136.9L368.8,137.0L369.4,135.8L371.2,135.0L371.5,133.9L374.2,133.0L376.3,134.1L376.8,135.1L374.8,136.2L375.0,138.3L374.1,138.7L373.0,140.3L374.6,140.1L375.0,142.3L376.7,143.7L380.4,141.7L380.5,140.0L381.1,139.5L382.2,139.7L382.5,138.6L384.2,138.8L384.6,138.1L386.8,138.6L391.5,136.9L391.8,134.9L392.6,135.1L394.4,134.0L396.2,134.3L397.3,135.7L398.7,135.9L398.8,139.7L397.6,144.3L396.4,145.4L396.7,145.9L397.1,145.4L396.9,146.5L395.4,150.1L392.2,149.1L389.3,150.2L388.9,149.5L387.8,149.5L385.5,150.6L385.5,151.3L384.1,152.1L384.5,152.8L382.3,153.3L380.8,154.6L379.7,153.9L377.9,153.9L377.1,155.1L375.5,153.6L374.9,153.9L374.6,153.3L374.2,153.6L373.4,152.0L371.8,151.3L371.6,150.7L369.5,151.0L368.9,149.5L366.6,152.6L365.5,152.9L364.0,154.5L363.2,152.5L363.4,151.3L362.9,151.0L362.2,151.5L361.3,150.9L361.5,149.5L360.6,149.3L359.9,150.9L358.2,148.8L356.7,149.0L355.8,148.3L353.9,148.0L353.3,146.5L352.3,146.2L349.2,147.5L349.3,148.8L347.1,149.3L347.3,150.4L346.5,151.6L344.7,152.2L343.5,151.7L342.6,154.8L341.8,154.8L339.7,156.1L338.1,155.8L339.3,152.7L337.7,151.9L336.7,149.3L335.7,149.4L334.6,148.5L334.7,147.9L332.2,148.0L333.7,147.3L335.9,144.8L336.6,145.2L337.0,144.3L337.5,144.6L338.1,143.2L340.1,142.0L340.5,138.9L339.2,138.1L339.7,137.0L338.9,134.9L340.5,134.2L340.7,133.4L342.0,133.9L343.4,133.2L344.1,133.8Z","x":365.1,"y":144.4},"PI":{"d":"M328.2,86.0L329.8,87.1L332.6,87.3L333.3,88.2L333.3,89.0L331.6,92.0L332.8,93.3L332.1,94.1L332.4,95.3L333.4,95.6L332.8,96.8L333.6,98.0L333.3,99.0L334.7,99.0L334.4,99.9L335.0,100.4L333.4,104.6L334.1,105.6L333.3,106.5L333.8,106.8L333.3,107.7L334.5,109.6L336.6,111.0L336.9,115.5L336.5,116.2L337.2,119.2L336.8,120.1L338.1,122.9L338.0,125.0L338.6,126.4L342.3,128.0L341.7,128.6L341.9,130.1L341.1,131.3L340.5,134.2L338.8,135.1L339.7,137.0L339.2,138.1L340.5,138.9L340.1,142.0L338.1,143.2L337.7,144.4L337.0,144.3L336.6,145.2L335.9,144.8L333.7,147.3L332.0,148.0L330.3,150.6L328.5,151.2L327.3,153.6L322.5,154.4L320.7,156.2L318.4,156.6L317.9,157.5L316.1,156.5L315.8,155.3L314.3,155.0L312.7,155.5L310.6,153.8L306.9,156.8L307.5,159.0L308.9,159.9L308.3,160.6L308.8,161.6L308.5,162.4L307.7,162.4L306.2,166.0L305.1,165.8L304.0,168.2L302.7,168.1L302.0,167.3L300.2,168.4L299.5,168.1L298.6,168.7L298.6,169.5L295.9,171.3L294.4,170.4L292.6,170.2L290.8,168.2L290.6,166.9L291.1,166.2L289.2,162.8L287.8,163.2L287.1,164.3L285.5,164.3L285.4,163.8L286.3,162.4L286.6,157.0L287.2,156.1L286.1,154.6L285.0,150.3L285.6,148.7L287.4,147.0L287.7,144.9L289.2,142.2L290.2,137.6L291.7,136.2L295.9,135.0L297.0,133.9L298.3,134.2L299.6,132.5L302.2,131.3L304.8,127.6L308.2,126.9L311.2,128.4L313.0,127.6L315.3,127.6L316.3,126.6L317.3,123.1L316.9,122.1L314.8,120.2L314.5,115.7L317.3,112.7L317.6,111.0L317.0,108.4L316.0,106.9L316.0,105.7L317.1,103.7L315.9,102.6L315.6,101.1L318.3,97.7L318.8,95.2L320.6,92.9L323.6,92.7L324.7,91.3L324.4,91.0L325.7,90.6L327.5,88.4L327.2,85.7L327.6,85.4L328.2,86.0Z","x":315.5,"y":129.7},"PR":{"d":"M263.6,322.1L262.5,323.8L261.4,324.0L261.6,324.8L260.2,325.6L258.6,329.1L252.7,329.4L248.8,331.9L244.9,329.5L244.6,330.0L244.5,329.5L243.0,330.0L242.5,329.6L242.4,330.2L241.7,329.7L240.9,330.3L241.0,330.8L238.5,329.4L238.7,329.9L237.8,330.1L237.0,331.9L235.4,331.9L235.1,332.4L234.8,331.8L234.7,332.3L233.3,331.8L231.6,332.8L231.0,333.8L231.8,335.8L230.1,336.3L229.9,336.9L228.9,335.5L225.2,335.7L222.0,334.0L217.8,333.7L216.4,333.0L212.8,333.5L210.9,332.0L208.1,332.5L207.2,332.0L206.2,330.6L206.3,329.8L205.2,329.1L205.4,327.2L204.7,325.4L204.0,325.7L202.8,324.8L202.5,325.4L202.4,324.1L201.5,324.6L201.8,325.0L200.6,324.7L199.6,325.2L199.1,326.2L197.5,325.1L197.3,323.7L199.2,320.6L199.1,318.4L200.9,312.2L200.1,309.8L202.5,307.9L203.8,302.7L206.2,301.4L207.6,297.4L214.0,293.4L216.7,294.0L218.0,293.4L218.8,294.1L221.4,293.9L221.6,294.5L222.3,294.2L222.8,292.8L225.3,294.0L226.6,294.0L226.8,294.4L231.4,294.4L232.6,295.3L235.2,295.8L236.1,297.3L236.8,297.5L237.5,296.8L241.9,297.4L244.5,296.9L245.2,298.4L247.5,299.6L248.1,302.1L248.7,302.4L248.0,303.3L248.2,304.6L248.9,305.3L248.2,306.8L251.0,309.8L250.8,310.7L251.6,311.6L252.4,312.0L251.2,314.2L251.3,315.5L253.8,315.6L254.4,315.0L254.9,315.6L258.7,315.4L259.5,316.2L258.9,317.2L258.7,319.4L259.4,319.8L260.4,318.7L261.3,319.5L262.1,318.7L263.0,320.4L262.7,321.1L263.5,321.5L264.4,321.2L263.6,322.1Z","x":231.9,"y":316.4},"RJ":{"d":"M327.5,274.7L328.6,275.6L328.6,278.2L333.1,279.4L334.9,279.2L336.3,280.1L335.1,282.4L335.8,283.3L336.1,287.1L333.8,288.8L328.9,290.6L326.0,293.1L325.8,294.9L326.4,295.5L327.1,295.3L325.5,296.8L325.6,297.9L322.0,297.2L315.0,297.7L314.1,297.3L315.2,295.2L314.6,294.5L312.6,295.8L313.9,297.0L313.6,297.8L311.4,297.6L312.5,298.0L309.9,298.7L305.5,299.0L305.6,298.4L306.5,298.6L306.2,298.1L309.7,298.6L307.6,297.1L306.7,296.9L304.9,297.7L304.9,297.3L304.0,298.2L302.9,298.5L302.8,297.9L301.7,298.2L302.3,297.5L301.7,297.1L300.9,297.5L301.0,298.1L298.3,298.8L298.1,300.4L298.8,299.9L299.0,300.2L298.3,300.6L299.1,300.4L298.7,301.0L299.6,300.3L299.4,300.7L300.2,301.0L299.4,301.7L297.7,301.7L296.4,300.5L297.3,297.7L300.3,296.3L300.6,296.7L302.6,296.2L303.7,294.5L303.0,293.8L301.4,293.4L300.2,294.1L298.9,293.8L297.2,291.5L298.6,291.4L300.9,290.1L302.9,290.2L307.7,288.1L309.8,288.3L313.0,287.5L314.2,287.7L314.1,288.6L314.8,288.4L316.7,287.0L323.0,284.4L321.9,283.4L323.1,282.1L322.7,281.8L323.8,279.5L323.6,278.8L324.9,277.3L324.2,276.7L325.9,276.3L326.4,274.8L327.5,274.7Z","x":314.3,"y":290.3},"RN":{"d":"M397.3,124.7L395.2,125.4L390.3,124.3L387.0,124.7L386.0,123.8L384.2,124.2L383.8,122.6L382.8,122.7L382.4,123.4L381.7,123.3L381.4,124.3L382.3,126.1L381.5,125.8L381.1,127.0L381.6,128.1L379.5,129.9L379.0,129.4L379.3,128.4L378.3,127.3L377.0,127.9L376.6,127.0L374.2,128.2L373.7,126.9L371.7,127.0L371.7,125.4L372.5,125.0L372.9,123.0L374.9,121.4L374.8,120.1L374.0,119.9L371.9,121.1L369.0,121.6L368.9,122.6L365.2,125.1L363.5,124.9L361.5,123.8L361.7,123.0L360.7,123.3L360.5,122.9L361.9,120.5L363.3,120.5L364.7,119.0L365.9,116.8L365.6,116.1L367.4,114.3L370.1,108.3L374.0,107.3L374.9,108.4L377.0,108.3L379.7,110.1L385.4,110.1L387.0,109.5L392.0,110.8L394.3,114.1L396.0,121.5L397.3,124.7Z","x":377.9,"y":120.1},"RO":{"d":"M113.3,140.3L115.1,141.5L115.1,142.4L116.8,144.6L117.4,144.1L118.4,144.7L118.7,146.9L119.3,147.3L119.4,146.6L120.2,146.8L120.9,149.0L123.1,149.7L123.8,148.2L124.4,148.4L125.1,147.8L127.5,150.2L126.7,152.0L127.0,153.6L125.9,153.9L127.5,157.6L126.5,158.6L127.1,160.2L126.2,163.2L127.6,165.9L127.5,169.9L127.1,169.9L126.7,171.9L137.8,171.9L139.0,173.2L139.4,172.6L140.5,173.2L142.7,173.3L143.3,176.2L141.3,178.2L141.4,180.8L142.6,181.6L143.6,185.1L144.8,186.1L144.0,187.5L143.2,187.6L141.8,189.0L141.7,191.8L139.6,193.9L138.5,197.8L136.1,199.0L135.3,200.3L133.5,199.5L133.1,198.7L132.3,198.8L132.2,198.1L130.3,198.6L129.3,198.0L127.5,198.8L126.4,198.1L123.8,198.8L123.2,197.5L121.0,195.7L120.4,194.2L120.2,194.6L120.0,194.2L119.4,194.6L117.9,194.4L117.5,193.7L115.9,193.4L115.5,192.6L114.2,193.1L113.1,191.5L111.9,191.3L111.3,189.7L110.3,189.0L109.0,189.7L107.5,188.5L104.0,187.0L103.0,187.2L102.2,188.1L100.4,187.5L100.1,187.9L99.4,187.3L98.9,187.8L98.8,187.3L97.5,187.2L96.6,186.2L96.6,184.9L94.7,184.5L94.5,183.4L94.1,184.2L93.8,183.4L93.3,183.8L93.2,182.6L91.3,182.5L90.7,179.5L89.8,180.0L89.0,179.4L89.4,177.6L88.5,177.2L88.2,175.8L88.6,175.4L88.1,175.2L88.4,174.1L87.9,173.6L89.1,171.9L88.8,170.7L87.9,169.9L88.1,168.8L87.4,168.0L87.2,166.6L88.7,163.8L88.2,161.0L88.7,159.9L87.9,158.5L87.1,158.1L85.9,159.9L84.8,159.2L84.4,159.5L84.6,158.9L84.0,159.3L83.8,158.8L83.5,159.4L82.6,158.9L81.6,159.5L79.9,159.3L77.1,160.5L75.5,160.6L73.2,159.6L73.5,159.0L76.3,157.7L77.4,156.3L77.3,155.3L81.7,155.4L83.5,157.2L85.5,155.4L87.2,155.9L87.1,154.4L87.7,154.6L89.1,153.8L89.7,155.5L90.6,155.6L92.2,153.8L92.4,151.5L93.2,151.0L95.6,151.2L98.5,150.3L98.6,151.0L100.3,150.6L100.3,148.4L101.5,148.1L101.9,146.7L102.6,146.5L102.0,145.7L102.4,144.0L103.1,143.6L104.0,144.0L105.6,140.2L113.3,140.3Z","x":108.4,"y":170.2},"RR":{"d":"M153.7,43.8L153.7,53.9L142.1,53.9L139.4,58.9L138.4,62.0L139.3,64.2L137.6,64.7L137.1,65.8L135.7,66.0L134.8,65.7L134.7,64.6L133.1,62.5L130.1,61.9L130.0,62.5L127.6,63.6L126.4,66.5L126.8,67.8L126.0,71.3L126.8,71.7L127.5,73.2L125.8,71.7L123.2,71.3L122.0,68.6L116.9,64.6L117.2,63.8L118.0,64.3L119.1,63.5L119.0,62.0L120.2,60.1L119.6,59.8L119.6,58.5L117.8,55.7L117.6,52.7L116.7,51.3L116.7,49.4L117.5,48.4L117.3,45.2L116.7,45.2L115.6,41.6L113.9,40.0L114.8,38.7L115.0,36.3L113.6,35.5L111.4,35.4L110.5,33.9L108.3,33.6L107.8,31.1L104.3,31.6L101.2,30.4L101.9,27.6L99.4,24.0L99.2,20.9L99.9,19.3L98.8,17.8L96.8,16.9L93.5,12.9L93.4,12.0L94.7,12.1L96.1,13.6L100.1,13.4L102.1,16.1L103.3,15.2L105.0,15.7L105.1,14.5L106.9,16.4L107.5,16.1L107.6,14.9L109.9,15.2L109.7,16.4L110.9,16.9L111.1,17.9L112.4,18.8L113.6,17.4L114.6,18.1L114.7,16.7L114.1,15.8L114.5,14.4L116.5,14.5L116.5,13.5L117.4,12.8L120.7,13.9L122.3,12.8L122.8,13.6L124.4,12.1L126.6,12.0L127.1,10.4L129.4,9.9L129.0,9.1L130.8,9.6L132.4,9.2L133.3,7.2L134.8,6.8L136.5,5.0L135.1,1.9L138.1,2.3L140.3,1.3L141.1,1.6L141.5,2.7L142.5,3.3L142.6,4.5L142.2,7.3L140.8,9.4L144.6,9.8L145.8,10.8L145.3,12.8L146.4,13.3L146.1,13.9L147.4,15.3L146.6,15.9L146.6,16.8L145.7,17.2L145.9,17.8L143.9,19.1L144.5,19.9L144.1,20.7L144.5,21.4L143.4,23.0L142.6,26.4L142.6,28.5L143.5,31.9L145.3,32.8L145.0,37.1L145.9,37.0L145.6,38.2L147.2,38.6L150.1,42.1L153.5,42.8L153.7,43.8Z","x":124.6,"y":34.4},"RS":{"d":"M247.2,364.3L244.1,368.9L240.9,376.6L236.4,383.0L231.5,387.8L225.1,391.9L223.1,394.2L223.8,391.7L222.8,390.1L225.4,390.9L226.1,390.3L225.3,390.2L227.3,389.9L229.1,387.8L229.7,388.4L229.7,386.9L230.3,387.4L231.4,386.9L232.3,385.4L232.4,382.5L233.0,382.9L234.3,382.3L234.4,380.7L236.6,379.9L237.1,379.2L236.9,375.2L237.9,375.4L237.9,374.8L238.2,375.5L237.6,376.0L238.4,376.4L238.8,374.2L238.2,373.4L237.6,373.4L237.4,374.4L234.9,374.8L234.8,375.9L233.5,375.4L233.8,374.2L232.4,374.1L231.6,373.3L231.8,372.9L231.2,372.6L231.8,371.8L231.1,372.0L231.1,371.3L231.1,374.5L232.0,374.5L232.3,375.4L233.1,375.2L232.5,376.6L232.7,375.9L232.1,375.6L231.1,377.2L231.2,379.9L230.7,379.5L231.1,379.4L230.9,378.1L230.3,378.1L230.3,380.5L229.0,381.1L229.6,382.7L227.8,383.3L227.8,384.6L224.6,385.2L224.0,386.2L223.6,389.1L221.6,389.7L221.4,391.0L222.8,391.9L221.7,391.9L221.4,392.9L221.9,392.7L221.7,393.2L222.9,392.5L221.9,392.6L222.6,391.9L223.3,392.8L222.3,393.5L223.1,393.0L223.1,394.2L222.3,394.3L220.8,396.1L217.5,404.0L215.8,406.0L209.7,410.7L208.3,409.6L208.6,408.3L209.0,408.8L209.3,408.1L208.9,405.5L209.4,404.3L210.5,403.4L211.1,404.0L212.1,402.5L212.5,400.6L213.0,401.1L213.9,400.1L213.9,400.9L215.1,401.9L216.3,401.4L218.0,397.8L216.8,395.6L217.6,393.8L216.0,394.5L216.5,394.5L215.6,395.9L216.6,396.4L214.3,397.4L212.9,399.2L209.8,398.5L207.2,396.3L206.2,393.1L203.9,391.5L202.5,391.6L198.9,388.7L197.6,386.6L195.1,386.5L193.3,384.6L192.6,385.3L190.9,384.6L189.8,382.2L187.5,380.1L186.7,380.4L186.6,381.3L186.0,381.2L184.4,382.6L183.1,382.7L183.0,379.6L175.0,372.4L172.3,372.2L170.8,374.4L167.7,374.3L167.3,373.5L166.5,373.4L168.3,372.5L169.6,371.3L170.0,369.6L171.8,368.9L175.1,365.7L177.2,362.1L178.9,361.6L180.2,358.7L181.3,358.5L183.2,356.6L183.1,355.7L184.4,355.4L184.5,354.2L186.3,354.8L186.6,353.9L185.5,352.9L187.2,351.6L187.7,352.1L188.4,351.2L188.8,351.4L189.6,350.7L189.5,350.2L191.4,348.9L192.0,349.3L192.3,348.7L193.0,348.9L192.6,348.0L194.0,348.0L195.3,345.5L195.7,346.0L196.6,345.9L196.7,345.2L197.1,345.6L197.6,344.6L198.2,345.2L199.4,344.1L200.0,344.8L200.1,344.1L200.7,344.6L201.8,342.5L202.8,343.0L204.8,341.2L206.2,341.9L207.0,341.6L207.2,342.2L208.0,341.7L208.7,342.0L208.6,341.3L209.5,341.4L209.9,340.8L210.8,341.3L210.6,342.2L212.1,341.3L213.0,341.5L213.4,340.7L213.3,341.4L213.8,341.3L214.0,342.2L214.2,341.6L214.5,342.0L215.2,341.6L216.9,342.8L217.1,342.4L219.0,342.7L219.4,342.1L220.1,343.1L220.9,343.2L220.8,342.6L221.3,342.6L221.1,343.0L221.8,343.3L222.2,342.7L222.9,343.5L224.4,343.9L223.8,344.1L225.0,345.3L225.3,344.9L226.0,345.4L226.0,345.0L227.7,345.0L228.3,346.0L229.1,345.7L229.7,346.7L230.2,346.4L231.6,348.0L233.2,348.6L233.9,349.9L234.8,350.0L235.4,351.7L236.2,351.8L237.9,354.5L240.6,354.8L240.8,355.2L241.8,354.9L242.7,355.6L243.0,354.9L243.3,355.4L244.6,355.0L244.8,355.4L245.8,355.0L245.9,355.6L246.7,355.2L247.4,356.9L246.4,356.8L245.5,358.2L244.9,358.0L244.6,360.1L245.1,360.6L244.2,361.6L244.9,361.4L244.7,362.1L242.5,363.5L243.9,364.5L243.1,363.6L244.7,362.9L247.2,364.3Z","x":211.9,"y":372.7},"SC":{"d":"M258.2,329.1L258.6,329.1L258.7,331.1L259.6,331.7L257.6,336.6L257.8,337.4L258.7,337.6L258.1,338.8L258.3,339.9L258.9,339.9L258.5,341.2L259.9,341.4L259.7,342.1L259.2,341.8L258.4,342.2L258.6,343.2L259.3,343.4L259.0,344.4L258.4,344.4L260.4,343.9L261.0,344.6L259.5,347.4L259.7,348.1L258.5,348.9L258.5,350.7L256.9,356.0L251.5,359.6L247.2,364.3L244.7,362.9L243.1,363.6L243.9,364.5L242.5,363.5L244.7,362.1L244.9,361.4L244.2,361.6L245.1,360.6L244.6,360.1L244.9,358.0L245.5,358.2L246.4,356.8L247.4,356.9L246.7,355.2L245.9,355.6L245.8,355.0L244.8,355.4L244.6,355.0L243.3,355.4L243.0,354.9L242.7,355.6L241.8,354.9L240.8,355.2L240.6,354.8L237.9,354.5L236.2,351.8L235.4,351.7L234.8,350.0L233.9,349.9L233.2,348.6L231.6,348.0L230.2,346.4L229.7,346.7L229.1,345.7L228.3,346.0L227.7,345.0L226.0,345.0L226.0,345.4L225.3,344.9L225.0,345.3L223.8,344.1L224.4,343.9L222.9,343.5L222.2,342.7L221.8,343.3L221.1,343.0L221.3,342.6L220.8,342.6L220.9,343.2L220.1,343.1L219.4,342.1L219.0,342.7L217.1,342.4L216.9,342.8L215.2,341.6L214.5,342.0L214.2,341.6L214.0,342.2L213.8,341.3L213.3,341.4L213.4,340.7L213.0,341.5L212.1,341.3L210.6,342.2L210.8,341.3L209.9,340.8L209.5,341.4L208.6,341.3L208.7,342.0L205.3,341.6L205.8,340.9L205.6,340.3L206.0,340.5L205.8,340.1L206.9,339.3L206.0,336.1L207.2,332.0L208.7,332.6L210.9,332.0L212.8,333.5L216.4,333.0L217.8,333.7L222.0,334.0L225.2,335.7L229.0,335.5L229.9,336.9L230.1,336.3L231.8,335.8L231.1,333.8L231.6,332.8L233.3,331.8L234.7,332.3L234.8,331.8L235.1,332.4L235.4,331.9L237.0,331.9L237.9,330.0L238.7,329.9L238.4,329.4L241.0,330.8L240.9,330.3L241.7,329.7L242.4,330.2L242.5,329.6L243.0,330.1L244.5,329.5L244.6,330.0L244.9,329.5L248.8,331.9L252.7,329.4L258.2,329.1Z","x":234.1,"y":344.9},"SE":{"d":"M382.8,166.8L378.1,169.3L373.2,176.7L371.3,177.8L370.0,177.5L369.7,178.0L368.3,177.4L367.8,176.5L366.6,176.2L366.3,175.0L366.7,174.1L365.8,173.8L365.4,172.2L364.1,171.2L363.9,170.2L364.4,169.0L365.9,168.8L366.6,169.5L368.3,168.8L367.8,166.1L369.1,165.0L368.1,161.5L366.4,160.7L366.8,159.6L366.1,159.1L366.0,158.3L366.5,157.8L366.0,157.1L366.4,156.5L367.5,156.7L368.6,157.8L369.3,157.7L370.7,158.8L372.3,159.1L374.2,160.5L376.6,161.3L377.4,162.9L379.4,164.3L380.4,164.2L381.0,165.9L382.1,165.8L382.8,166.8Z","x":371.9,"y":166.9},"SP":{"d":"M239.5,264.1L240.8,265.1L243.2,265.1L244.1,265.7L248.8,265.5L249.9,266.2L251.8,266.1L251.3,267.5L252.0,269.4L252.7,269.7L253.8,268.1L254.4,268.1L254.8,270.5L255.5,271.1L256.2,268.1L260.5,267.6L262.0,268.0L262.2,266.7L263.6,268.0L264.4,267.7L264.9,266.8L265.7,267.8L266.1,266.3L267.6,266.2L268.3,267.0L270.0,266.0L270.3,267.0L272.2,268.2L271.8,271.1L273.2,271.9L273.8,273.2L272.4,275.7L273.3,276.6L274.7,281.4L277.2,280.7L277.8,281.2L278.2,280.7L278.7,281.6L279.8,281.9L279.7,283.4L278.7,284.0L277.9,285.7L278.7,287.5L277.6,288.2L278.9,288.9L278.1,289.3L277.6,290.6L278.2,291.8L280.8,293.1L281.0,294.4L280.1,294.7L281.6,295.4L281.4,296.9L283.5,296.4L283.6,297.1L285.9,296.0L286.1,296.6L287.1,296.4L287.9,295.4L286.8,294.9L288.1,294.3L287.9,293.5L288.4,293.5L288.4,294.3L289.3,293.7L289.2,294.3L289.7,294.3L290.3,293.6L291.1,294.3L293.7,292.7L297.1,291.7L297.9,292.0L298.8,293.8L300.2,294.1L301.4,293.4L303.2,293.9L303.7,294.5L302.6,296.2L300.6,296.7L300.3,296.3L297.3,297.7L297.0,299.6L296.3,300.3L298.0,301.8L296.8,302.0L296.1,301.4L294.6,302.3L295.0,302.8L294.3,303.4L293.5,303.1L293.0,304.0L291.0,304.5L290.9,306.6L285.8,306.0L283.7,306.7L283.1,308.3L282.1,308.9L281.1,308.1L280.9,308.8L276.6,310.6L274.9,311.8L274.7,312.7L266.7,318.2L265.5,319.5L265.6,320.6L263.6,322.1L264.4,321.2L263.5,321.5L262.7,321.1L263.0,320.4L262.1,318.7L261.3,319.5L260.4,318.7L259.4,319.8L258.7,319.4L258.9,317.2L259.5,316.2L258.7,315.4L254.9,315.6L254.4,315.0L253.8,315.6L251.3,315.5L251.2,314.2L252.4,312.0L251.6,311.6L250.8,310.7L251.0,309.8L248.2,306.8L248.9,305.3L248.2,304.6L248.0,303.3L248.7,302.4L248.1,302.1L247.5,299.6L245.2,298.4L244.4,296.8L241.9,297.4L237.5,296.8L236.8,297.5L236.1,297.3L235.2,295.8L232.6,295.3L231.4,294.4L226.8,294.4L226.6,294.0L225.3,294.0L222.8,292.8L222.3,294.2L221.6,294.5L221.4,293.9L218.8,294.1L218.0,293.4L216.8,294.0L214.5,293.4L212.8,294.3L212.7,293.9L213.8,292.6L218.9,289.7L220.1,288.5L220.9,286.8L223.4,284.0L222.9,282.6L224.2,282.2L225.3,280.6L225.2,278.4L227.8,276.3L228.0,273.2L230.5,270.2L232.9,269.5L234.4,266.8L239.5,264.1Z","x":260.7,"y":292.8},"TO":{"d":"M261.0,110.9L262.8,111.8L265.8,111.8L266.2,113.0L269.2,114.0L269.9,115.0L271.0,122.4L269.4,129.8L268.2,131.6L267.2,132.1L268.2,133.3L269.3,132.9L269.9,133.4L268.8,134.7L269.7,134.7L274.4,141.1L278.7,139.5L280.1,140.7L279.8,143.4L276.8,144.7L275.7,146.7L275.7,149.5L274.9,149.8L274.1,151.7L275.6,151.7L277.2,155.4L278.2,155.2L279.3,156.1L279.5,156.9L278.4,158.7L279.8,159.5L280.3,162.0L281.2,163.3L283.3,163.8L284.7,163.4L284.9,164.3L287.1,164.3L288.0,163.3L288.1,164.3L287.6,165.2L286.7,165.4L286.7,166.1L282.8,168.4L283.0,169.1L282.4,169.5L282.1,171.1L280.9,172.0L280.2,174.0L278.7,175.1L280.1,177.4L284.1,178.6L281.8,178.6L281.2,181.1L283.2,181.5L280.9,182.9L281.4,186.1L282.4,187.0L282.4,187.7L283.4,187.6L282.1,188.7L281.9,192.5L283.8,192.2L281.3,192.9L281.3,191.6L280.7,191.2L280.4,192.7L277.3,192.7L275.0,194.4L272.5,195.0L271.9,195.8L270.9,195.4L270.5,196.0L269.9,195.0L269.1,194.9L269.1,194.3L268.4,194.1L268.0,195.2L268.5,196.9L267.9,197.9L266.4,196.3L265.0,196.3L264.0,195.5L262.9,196.2L263.1,194.6L260.1,196.1L259.5,194.4L258.7,196.3L258.5,193.6L257.2,192.9L255.9,191.0L254.7,192.6L253.7,192.0L253.2,190.8L252.0,191.8L250.8,194.1L250.7,195.9L245.2,192.7L241.3,191.3L241.2,189.7L242.3,188.4L242.1,187.6L242.8,186.7L240.5,188.3L239.1,191.6L237.9,191.1L237.7,189.4L237.1,189.0L238.0,187.0L237.7,184.9L237.3,184.6L237.8,181.3L236.9,179.8L237.6,178.2L237.0,178.1L236.7,176.9L238.1,172.7L238.1,168.5L240.0,165.3L240.3,162.9L243.2,157.3L243.9,154.1L246.9,150.1L248.4,149.4L251.6,144.4L252.9,138.5L251.1,137.2L250.5,135.8L252.6,132.5L252.3,129.3L254.3,127.8L257.7,126.7L258.1,124.9L259.4,123.3L260.8,123.5L260.2,121.4L261.5,120.8L261.2,119.6L262.3,118.9L261.6,117.0L262.9,116.5L263.3,115.6L261.6,114.6L260.7,113.2L258.6,113.5L256.9,112.8L257.7,112.3L258.5,112.6L259.3,111.1L261.0,110.9Z","x":263.6,"y":158.6},"_H":411.2};
// ===== Federação: 27 estados reais, governadores, competências e mapa real =====
// Dados aproximados (IBGE 2022/2021, Atlas Brasil, Anuário de Segurança, STN). Índices 0-100 são estimativas qualitativas.
// Governadores e candidatos são fictícios. Cidades e características dos estados são reais.
const UFD={
 AC:{n:'Acre',cap:'Rio Branco',r:'norte',pop:.83,pib:.2,sau:50,edu:56,seg:47,infra:30,ind:8,agro:28,min:5,fisc:40,lean:20,cid:['Rio Branco','Cruzeiro do Sul','Sena Madureira'],f:'Floresta preservada, castanha e fronteira com o Peru.',w:'Isolado por estradas precárias e economia dependente do setor público.'},
 AL:{n:'Alagoas',cap:'Maceió',r:'nordeste',pop:3.1,pib:.7,sau:46,edu:48,seg:42,infra:46,ind:28,agro:35,min:20,fisc:30,lean:-10,cid:['Maceió','Arapiraca','Marechal Deodoro'],f:'Cana e açúcar, turismo no litoral e polo cloroquímico.',w:'Indicadores sociais entre os piores do país e afundamento de bairros pela mineração de sal-gema em Maceió.'},
 AP:{n:'Amapá',cap:'Macapá',r:'norte',pop:.73,pib:.2,sau:45,edu:48,seg:26,infra:28,ind:10,agro:10,min:50,fisc:40,lean:0,cid:['Macapá','Santana','Laranjal do Jari'],f:'Manganês, floresta e posição estratégica na foz do Amazonas.',w:'Sem ligação rodoviária com o resto do país, apagões e violência alta.'},
 AM:{n:'Amazonas',cap:'Manaus',r:'norte',pop:3.9,pib:1.5,sau:48,edu:54,seg:42,infra:32,ind:70,agro:12,min:30,fisc:60,lean:10,cid:['Manaus','Parintins','Itacoatiara'],f:'Zona Franca de Manaus, polo industrial e a maior floresta do mundo.',w:'Logística só por rio ou avião e pressão por desmatamento e queimadas.'},
 BA:{n:'Bahia',cap:'Salvador',r:'nordeste',pop:14.1,pib:4,sau:52,edu:52,seg:23,infra:52,ind:50,agro:70,min:45,fisc:60,lean:-45,cid:['Salvador','Feira de Santana','Camaçari','Vitória da Conquista'],f:'Polo petroquímico de Camaçari, agro no Oeste, cacau e turismo.',w:'Violência alta e grande desigualdade entre o litoral e o sertão.'},
 CE:{n:'Ceará',cap:'Fortaleza',r:'nordeste',pop:8.8,pib:2.4,sau:58,edu:78,seg:41,infra:56,ind:44,agro:25,min:15,fisc:70,lean:-40,cid:['Fortaleza','Juazeiro do Norte','Sobral'],f:'Modelo reconhecido de alfabetização, porto do Pecém e energia eólica.',w:'Seca no sertão e facções criminosas nas periferias.'},
 DF:{n:'Distrito Federal',cap:'Brasília',r:'centro',pop:2.8,pib:3.8,sau:78,edu:70,seg:71,infra:75,ind:15,agro:5,min:0,fisc:55,lean:30,cid:['Brasília','Taguatinga','Ceilândia'],f:'Maior renda per capita, serviço público e capital federal.',w:'Economia dependente do dinheiro federal e desigualdade entre o Plano Piloto e as cidades-satélites.'},
 ES:{n:'Espírito Santo',cap:'Vitória',r:'sudeste',pop:3.8,pib:2.2,sau:66,edu:68,seg:58,infra:64,ind:52,agro:35,min:70,fisc:85,lean:15,cid:['Vitória','Vila Velha','Serra','Linhares'],f:'Portos, minério e petróleo, com contas públicas em ordem.',w:'Depende de poucas commodities e sofre com crime organizado no litoral.'},
 GO:{n:'Goiás',cap:'Goiânia',r:'centro',pop:7.1,pib:3,sau:62,edu:72,seg:58,infra:62,ind:45,agro:80,min:50,fisc:40,lean:40,cid:['Goiânia','Anápolis','Rio Verde','Aparecida de Goiânia'],f:'Soja, milho e carne, polo farmacêutico de Anápolis.',w:'Dívida pública alta, regime de recuperação fiscal e violência no entorno de Brasília.'},
 MA:{n:'Maranhão',cap:'São Luís',r:'nordeste',pop:6.8,pib:1.3,sau:45,edu:50,seg:50,infra:46,ind:32,agro:65,min:20,fisc:50,lean:-40,cid:['São Luís','Imperatriz','Caxias'],f:'Porto de Itaqui, Alcântara e a nova fronteira do agro no Sul do estado.',w:'Um dos menores IDH do país e poucos empregos formais.'},
 MT:{n:'Mato Grosso',cap:'Cuiabá',r:'centro',pop:3.6,pib:2.5,sau:60,edu:64,seg:53,infra:54,ind:25,agro:100,min:25,fisc:85,lean:50,cid:['Cuiabá','Sinop','Rondonópolis','Sorriso'],f:'Maior produtor de soja, milho, algodão e gado do país.',w:'Desmatamento no limite da Amazônia e dependência total do preço das commodities.'},
 MS:{n:'Mato Grosso do Sul',cap:'Campo Grande',r:'centro',pop:2.8,pib:1.5,sau:63,edu:63,seg:55,infra:56,ind:32,agro:88,min:40,fisc:65,lean:45,cid:['Campo Grande','Dourados','Três Lagoas'],f:'Celulose em Três Lagoas, pecuária e soja.',w:'Conflitos de terra com indígenas e fronteira aberta ao tráfico.'},
 MG:{n:'Minas Gerais',cap:'Belo Horizonte',r:'sudeste',pop:20.5,pib:9,sau:68,edu:70,seg:73,infra:62,ind:66,agro:70,min:95,fisc:25,lean:5,cid:['Belo Horizonte','Uberlândia','Contagem','Juiz de Fora'],f:'Mineração, café, indústria e a segunda maior população.',w:'Dívida com a União, rompimentos de barragens (Mariana e Brumadinho) e estradas ruins.'},
 PA:{n:'Pará',cap:'Belém',r:'norte',pop:8.1,pib:2.5,sau:46,edu:50,seg:41,infra:40,ind:36,agro:65,min:100,fisc:60,lean:5,cid:['Belém','Parauapebas','Santarém','Marabá'],f:'Carajás, o maior polo de minério de ferro do país, hidrelétrica de Tucuruí e agro.',w:'Desmatamento, conflitos de terra e muito território sem serviço público.'},
 PB:{n:'Paraíba',cap:'João Pessoa',r:'nordeste',pop:4,pib:.9,sau:54,edu:58,seg:50,infra:50,ind:32,agro:25,min:15,fisc:55,lean:-35,cid:['João Pessoa','Campina Grande','Patos'],f:'Polo tecnológico de Campina Grande e turismo no litoral.',w:'Semiárido sujeito à seca e pouca indústria.'},
 PR:{n:'Paraná',cap:'Curitiba',r:'sul',pop:11.4,pib:6.9,sau:70,edu:72,seg:63,infra:72,ind:68,agro:85,min:10,fisc:70,lean:35,cid:['Curitiba','Londrina','Maringá','Foz do Iguaçu'],f:'Agroindústria forte, Itaipu e indústria automotiva.',w:'Pedágios caros nas rodovias e pressão logística no Porto de Paranaguá.'},
 PE:{n:'Pernambuco',cap:'Recife',r:'nordeste',pop:9.1,pib:2.8,sau:55,edu:62,seg:42,infra:56,ind:48,agro:30,min:10,fisc:55,lean:-35,cid:['Recife','Caruaru','Petrolina','Ipojuca'],f:'Porto de Suape, polo médico e fruticultura irrigada de Petrolina.',w:'Violência e grande desigualdade no Recife.'},
 PI:{n:'Piauí',cap:'Teresina',r:'nordeste',pop:3.3,pib:.7,sau:54,edu:60,seg:63,infra:42,ind:18,agro:55,min:10,fisc:60,lean:-50,cid:['Teresina','Parnaíba','Picos'],f:'Energia solar e eólica e fronteira agrícola do Cerrado.',w:'Baixa renda, poucas indústrias e economia pequena.'},
 RJ:{n:'Rio de Janeiro',cap:'Rio de Janeiro',r:'sudeste',pop:16,pib:9.4,sau:66,edu:62,seg:57,infra:66,ind:55,agro:10,min:90,fisc:30,lean:25,cid:['Rio de Janeiro','Niterói','Duque de Caxias','Campos dos Goytacazes'],f:'Maior produtor de petróleo do país, turismo mundial e portos.',w:'Milícias e facções, crise fiscal e dependência dos royalties do petróleo.'},
 RN:{n:'Rio Grande do Norte',cap:'Natal',r:'nordeste',pop:3.3,pib:.9,sau:56,edu:55,seg:37,infra:50,ind:28,agro:28,min:45,fisc:35,lean:-30,cid:['Natal','Mossoró','Parnamirim'],f:'Maior produtor de energia eólica, sal e fruticultura.',w:'Crise de segurança, contas apertadas e seca.'},
 RS:{n:'Rio Grande do Sul',cap:'Porto Alegre',r:'sul',pop:10.9,pib:6.6,sau:72,edu:66,seg:66,infra:66,ind:72,agro:80,min:15,fisc:35,lean:30,cid:['Porto Alegre','Caxias do Sul','Pelotas','Santa Maria'],f:'Indústria metalmecânica, agro forte e boa educação.',w:'Enchentes extremas, dívida alta e população envelhecida.'},
 RO:{n:'Rondônia',cap:'Porto Velho',r:'norte',pop:1.6,pib:.7,sau:52,edu:58,seg:55,infra:40,ind:18,agro:62,min:45,fisc:45,lean:50,cid:['Porto Velho','Ji-Paraná','Ariquemes'],f:'Pecuária, soja e hidrelétricas do rio Madeira.',w:'Desmatamento e estradas ruins.'},
 RR:{n:'Roraima',cap:'Boa Vista',r:'norte',pop:.64,pib:.2,sau:55,edu:56,seg:45,infra:32,ind:8,agro:25,min:25,fisc:40,lean:55,cid:['Boa Vista','Rorainópolis','Caracaraí'],f:'Fronteira com a Venezuela e agro em expansão.',w:'Pressão migratória, terras indígenas em conflito e pouca população.'},
 SC:{n:'Santa Catarina',cap:'Florianópolis',r:'sul',pop:7.6,pib:4.5,sau:76,edu:74,seg:79,infra:72,ind:78,agro:68,min:15,fisc:75,lean:55,cid:['Florianópolis','Joinville','Blumenau','Chapecó'],f:'Indústria diversificada, tecnologia, boa gestão e alta renda.',w:'Rodovias saturadas e vulnerabilidade a enchentes no Vale do Itajaí.'},
 SP:{n:'São Paulo',cap:'São Paulo',r:'sudeste',pop:44.4,pib:31,sau:74,edu:74,seg:82,infra:85,ind:85,agro:55,min:30,fisc:80,lean:20,cid:['São Paulo','Campinas','Santos','Ribeirão Preto'],f:'Quase um terço do PIB: indústria, finanças, Porto de Santos e agro.',w:'Desigualdade enorme, congestionamento e dependência de poucos polos.'},
 SE:{n:'Sergipe',cap:'Aracaju',r:'nordeste',pop:2.2,pib:.6,sau:53,edu:52,seg:29,infra:50,ind:26,agro:25,min:40,fisc:45,lean:-25,cid:['Aracaju','Nossa Senhora do Socorro','Lagarto'],f:'Petróleo e gás, fertilizantes e turismo em Aracaju.',w:'O menor estado do país, com economia pequena e violência alta.'},
 TO:{n:'Tocantins',cap:'Palmas',r:'norte',pop:1.5,pib:.6,sau:56,edu:62,seg:57,infra:42,ind:14,agro:72,min:10,fisc:50,lean:30,cid:['Palmas','Araguaína','Gurupi'],f:'Soja do Matopiba e a capital planejada mais nova do país.',w:'Pouca população e dependência do agro e do dinheiro da União.'}
};
const UFK=Object.keys(UFD);
const REGCOR={norte:'#2f8f6b',nordeste:'#d98c3f',centro:'#c9b04a',sudeste:'#4f9bc9',sul:'#8a7fd1'};
const REGNOME={norte:'Norte',nordeste:'Nordeste',centro:'Centro-Oeste',sudeste:'Sudeste',sul:'Sul'};
const COMP=[['saude','Saúde','sau',1.4],['educ','Ensino médio e fundamental','edu',1.6],['seg','Segurança pública','seg',1.2],['infra','Estradas e infraestrutura','infra',.8]];
const NOMES1=['Ana','Carlos','Marcos','Juliana','Roberto','Patrícia','Fábio','Luciana','Edson','Márcia','Raimundo','Cláudia','Sérgio','Helena','Wilson','Tereza','Otávio','Simone','Ernesto','Beatriz','Valdir','Rosana','Mauro','Denise','Adalberto','Neuza','Humberto','Lúcia','Gilberto','Célia','Josué','Vera'];
const NOMES2=['Albuquerque','Pimentel','Cavalcanti','Bezerra','Magalhães','Tavares','Farias','Nogueira','Ribeiro','Carvalho','Moura','Lacerda','Siqueira','Brandão','Teixeira','Cordeiro','Paiva','Veloso','Machado','Furtado','Queiroz','Medeiros','Barros','Sampaio','Guedes','Amaral','Dantas','Fontes','Vasconcelos','Rangel'];
function mkNome(){return pick(NOMES1)+' '+pick(NOMES2)}
function govParty(lean,noise=26){
  let best=null,bd=1e9;
  S.parties.forEach(p=>{const d=Math.abs(p.ideo-(lean+rnd(-noise,noise)))+(p.player?18:0);if(d<bd){bd=d;best=p}});
  return best;
}
function mkGov(party,lean){
  const p=party||govParty(lean);
  return {nome:mkNome(),party:p.id,comp:Math.round(rnd(35,82)),car:Math.round(rnd(30,85)),prob:Math.round(rnd(25,85)),aprov:Math.round(rnd(42,70)),terms:1,since:S.year,rel:50};
}
function mkUFs(){
  const tp=UFK.reduce((a,k)=>a+UFD[k].pop,0),tb=UFK.reduce((a,k)=>a+UFD[k].pib,0);
  const regPibS={},regPibT={};
  UFK.forEach(k=>{const d=UFD[k];regPibT[d.r]=(regPibT[d.r]||0)+d.pib});
  const us=UFK.map(k=>{
    const d=UFD[k];
    const u={sig:k,nome:d.n,cap:d.cap,reg:d.r,pop:d.pop,popS:d.pop/tp,pibS:d.pib/tb,sau:d.sau,edu:d.edu,seg:d.seg,infra:d.infra,ind:d.ind,agro:d.agro,min:d.min,fisc:d.fisc,lean:d.lean,
      cid:d.cid,f:d.f,w:d.w,fed:{saude:0,educ:0,seg:0,infra:0},hum:0,val:50};
    const pc=(d.pib/tb)/(d.pop/tp);u.dev=clamp(50+34*Math.log(pc),8,98);
    return u;
  });
  // normaliza para bater com os valores iniciais das regiões do jogo
  S.regions.forEach(r=>{
    const mine=us.filter(u=>u.reg===r.id),wp=mine.reduce((a,u)=>a+u.pop,0);
    [['sau','sau'],['edu','edu'],['dev','dev']].forEach(([a,b])=>{
      const avg=mine.reduce((s,u)=>s+u[a]*u.pop,0)/wp;mine.forEach(u=>u[a]=clamp(u[a]+(r[b]-avg),3,98));
    });
    const wb=mine.reduce((a,u)=>a+u.pibS,0);
    [['ind','ind'],['min','min'],['agro','agro']].forEach(([a,b])=>{
      const avg=mine.reduce((s,u)=>s+u[a]*u.pibS,0)/wb;mine.forEach(u=>u[a]=clamp(u[a]+(r[b]-avg),0,100));
    });
  });
  us.forEach(u=>{u.gov=mkGov(null,u.lean)});
  return us;
}
const ufOf=sig=>S.ufs.find(u=>u.sig===sig);
const regOfU=u=>S.regions.find(r=>r.id===u.reg);
const partyOf=id=>S.parties.find(p=>p.id===id)||S.parties[0];
function govRel(u){
  const g=u.gov,p=partyOf(g.party);
  return clamp(g.rel+(p.player?18:inCoal(p)?8:0)-Math.abs(p.ideo-S.party.ideo)*.12,0,100);
}
const coopU=u=>.75+govRel(u)/222;
function ufMood(u){
  const r=regOfU(u);
  return clamp(S.pop+r.hum+u.hum+(u.dev-50)*.2+(u.sau-60)*.1+(u.seg-50)*.08+(45-Math.abs(S.party.ideo-u.lean))*.1+(u.gov.aprov-50)*.1,0,100);
}
const ideoFitU=u=>(45-Math.abs(S.party.ideo-u.lean))*.05;
// agrega os estados nas 5 regiões do modelo geral
function aggUF(){
  S.regions.forEach(r=>{
    const m=S.ufs.filter(u=>u.reg===r.id),wp=m.reduce((a,u)=>a+u.pop,0),wb=m.reduce((a,u)=>a+u.pibS,0);
    r.sau=m.reduce((s,u)=>s+u.sau*u.pop,0)/wp;r.edu=m.reduce((s,u)=>s+u.edu*u.pop,0)/wp;r.dev=m.reduce((s,u)=>s+u.dev*u.pop,0)/wp;
    r.ind=m.reduce((s,u)=>s+u.ind*u.pibS,0)/wb;r.min=m.reduce((s,u)=>s+u.min*u.pibS,0)/wb;r.agro=m.reduce((s,u)=>s+u.agro*u.pibS,0)/wb;
  });
}
function initUFs(){S.ufs=mkUFs();S.uf=null;S.ufMode='reg';aggUF()}
// ----- competências federalizadas: custo anual -----
const fedCostU=(u,k)=>{const c=COMP.find(x=>x[0]===k);return u.popS*c[3]*S.pib/100};
function fedCost(){let t=0;(S.ufs||[]).forEach(u=>COMP.forEach(c=>{if(u.fed[c[0]])t+=fedCostU(u,c[0])}));return t}
const fedCount=()=>(S.ufs||[]).reduce((a,u)=>a+COMP.filter(c=>u.fed[c[0]]).length,0);
const fedEff=()=>clamp(1-fedCount()*.012,.5,1);
function fedTake(sig,k){
  const u=ufOf(sig),c=COMP.find(x=>x[0]===k);if(!u||u.fed[k])return;
  const cost=Math.round(fedCostU(u,k)*.4*10)/10+2;
  if(S.treasury<cost){S.toast='Caixa insuficiente para a transição.';return}
  S.treasury-=cost;u.fed[k]=1;
  const g=u.gov,p=partyOf(g.party),idx=u[c[2]];
  g.rel=clamp(g.rel-22,0,100);if(inCoal(p)&&!p.player)p.rel=clamp(p.rel-3,0,100);
  u.hum+=(50-idx)*.15;S.pop-=.15;
  addLog(`A União assumiu ${c[1].toLowerCase()} em ${u.nome} (-${f1(cost)} bi de transição). ${g.nome} reagiu mal.`,'e');
  if(S.feed)post(pick(['serv','media','trab']),k==='seg'?'seg':k==='saude'?'saude':k==='educ'?'educ':'infra',idx<50?1:-1,{r:u,hit:1,txt:idx<50?`Federalização em ${u.nome}: o governador falhou e a União assumiu ${c[1].toLowerCase()}. Pelo menos agora alguém responde.`:`A União tomou ${c[1].toLowerCase()} de ${u.nome}, que estava funcionando. Isso é invasão do governo federal. #Federalismo`});
  aggUF();
}
function fedGive(sig,k){
  const u=ufOf(sig);if(!u||!u.fed[k])return;
  u.fed[k]=0;u.gov.rel=clamp(u.gov.rel+8,0,100);addLog(`${COMP.find(x=>x[0]===k)[1]} voltou ao governo de ${u.nome}.`);aggUF();
}
function agrado(sig){
  const u=ufOf(sig),cost=6;if(!u||S.treasury<cost)return;
  S.treasury-=cost;u.gov.rel=clamp(u.gov.rel+12,0,100);u.gov.aprov=clamp(u.gov.aprov+1.5,0,100);
  const p=partyOf(u.gov.party);if(!p.player)p.rel=clamp(p.rel+1.5,0,100);
  addLog(`Você negociou convênios e repasses com ${u.gov.nome}, governador(a) de ${u.nome} (-${cost} bi).`);
}
// ----- investimentos federais no estado -----
function investUF(sig,kind){
  const u=ufOf(sig),cost={infra:15,ind:20,saude:18,educ:14}[kind];if(!u||S.treasury<cost)return;
  S.treasury-=cost;
  const sc=clamp(.6*Math.sqrt(.037/u.pibS),.5,3)*coopU(u);
  if(kind==='infra'){u.infra+=6*sc;u.dev+=5*sc;S.idx.infra+=.8}
  else if(kind==='ind'){u.ind+=7*sc;u.dev+=3*sc;S.ind+=.5}
  else if(kind==='saude'){u.sau+=8*sc;S.idx.saude+=.5}
  else{u.edu+=8*sc;S.idx.educ+=.5}
  ['sau','edu','infra','ind','dev'].forEach(k=>u[k]=clamp(u[k],0,100));
  const opp=!partyOf(u.gov.party).player&&!inCoal(partyOf(u.gov.party));
  u.gov.aprov=clamp(u.gov.aprov+(opp?2.2:1.2)*sc,0,100);u.gov.rel=clamp(u.gov.rel+3,0,100);u.hum+=2*sc;
  reactObra(u,kind);
  addLog(`Investimento federal de ${cost} bi em ${{infra:'estradas e portos',ind:'indústria',saude:'hospitais',educ:'escolas'}[kind]} em ${u.nome}${coopU(u)<.9?' (o governador atrapalhou a execução)':''}.`);
  aggUF();clampAll();
}
function comicioUF(sig){
  const u=ufOf(sig);if(!u||S.funds<8)return;S.funds-=8;u.hum+=8;S.camp=(S.camp||0)+.1;addLog(`Comício em ${u.nome} (-8 do caixa partidário).`);
}
// ----- ano: estados evoluem, governadores prestam contas -----
function statesYear(rat){
  const us=S.ufs;const evs=[];
  us.forEach(u=>{
    const g=u.gov,p=partyOf(g.party),opp=!p.player&&!inCoal(p);
    u.fisc=clamp(u.fisc+(S.growth-2)*.9+(g.comp-50)*.04+(S.tx.com-11.3)*.4+(S.infl>8?-1:0)+rnd(-2.5,2.5)+(u.fisc<30?1.5:0)-(S.treasury<5?.8:0),0,100);
    let dsum=0;
    COMP.forEach(([k,nm,f])=>{
      let d;
      if(u.fed[k])d=((clamp(rat[k]??1,0,1.5)-1)*10+(S.idx[k]-NEU)*.05+.4)*fedEff();
      else d=(g.comp-50)*.05+(u.fisc-50)*.035+(S.idx[k]-NEU)*.025+(opp?-.2:.1)+rnd(-1.1,1.1);
      u[f]=clamp(u[f]+d*.6,3,98);dsum+=d;
    });
    u.dev=clamp(u.dev+(S.growth-2)*.1+(u.infra-55)*.01+(u.edu-55)*.01+rnd(-.3,.3),5,98);
    u.ind=clamp(u.ind+(S.ind-40)*.01+(u.infra-55)*.01+(u.edu-55)*.01+rnd(-.3,.3),0,100);
    u.hum*=.5;
    g.aprov=clamp(g.aprov+dsum*.25+(u.fisc-50)*.025+(S.growth-2)*.8-(S.infl-5)*.35+rnd(-3,3)-Math.max(0,50-g.prob)*.02,0,100);
    g.rel=clamp(g.rel+(opp?-2:1.5)+(S.pop-50)*.03+(50-g.rel)*.05,0,100);
    g.prob=clamp(g.prob+rnd(-1.5,1.2),0,100);
  });
  aggUF();
}
// eventos regionais (modais de decisão)
const STE=[
 {id:'pm',p:u=>(u.seg<45?.12:u.fisc<35?.07:.01),mk:u=>({ic:'punho',t:`Greve da Polícia Militar em ${u.nome}`,txt:`Os policiais cruzaram os braços em ${u.cid[0]}. O governador ${u.gov.nome} não consegue pagar o reajuste e a criminalidade dispara.`,
   op:[{t:'Enviar as Forças Armadas (GLO) e assumir a segurança (-6 bi)',f:()=>{S.treasury-=6;u.seg+=6;u.gov.rel=clamp(u.gov.rel-10,0,100);S.mil+=2;u.hum+=3;ideoAct(3,'Decretou GLO em '+u.nome,5)}},
       {t:'Deixar o governador negociar',f:()=>{u.seg-=7;u.hum-=8;u.gov.aprov=clamp(u.gov.aprov-6,0,100);S.pop-=.5}}]})},
 {id:'fisc',p:u=>(u.fisc<35?.18:u.fisc<50?.04:0),mk:u=>({ic:'queda',t:`${u.nome} atrasa o salário dos servidores`,txt:`Com as contas estaduais no vermelho, ${u.gov.nome} pede socorro à União. Escolas e hospitais de ${u.cid[0]} reduzem o atendimento.`,
   op:[{t:'Socorro federal de 12 bi com contrapartidas',f:()=>{S.treasury-=12;u.fisc=clamp(u.fisc+16,0,100);u.gov.rel=clamp(u.gov.rel+10,0,100);S.elite+=1;ideoAct(2,'Socorreu estado endividado')}},
       {t:'Recusar e exigir ajuste fiscal',f:()=>{u.fisc=clamp(u.fisc+3,0,100);u.sau-=4;u.edu-=3;u.hum-=10;u.gov.rel=clamp(u.gov.rel-8,0,100);S.pop-=.4}}]})},
 {id:'enche',p:u=>((u.reg==='sul'||u.reg==='sudeste')&&u.infra<66?.07:u.reg==='norte'&&u.infra<40?.05:0),mk:u=>({ic:'gota',t:`Enchentes em ${u.nome}`,txt:`Chuvas históricas alagaram ${u.cid[0]} e cidades vizinhas. Milhares estão desabrigados e estradas foram destruídas.`,
   op:[{t:'Calamidade pública e socorro federal (-20 bi)',f:()=>{S.treasury-=20;u.hum+=6;u.infra+=2;u.gov.rel=clamp(u.gov.rel+8,0,100);S.pop+=.8}},
       {t:'Deixar o estado agir com os próprios recursos',f:()=>{u.hum-=12;u.dev-=3;u.infra-=4;S.pop-=1.2;u.fisc=clamp(u.fisc-8,0,100)}}]})},
 {id:'seca',p:u=>(u.reg==='nordeste'&&u.agro<60?.08:0),mk:u=>({ic:'sol',t:`Seca no sertão de ${u.nome}`,txt:`O açude secou e a lavoura de subsistência morreu. Famílias dependem de carro-pipa em cidades como ${u.cid[u.cid.length-1]}.`,
   op:[{t:'Carros-pipa, crédito emergencial e frente de trabalho (-14 bi)',f:()=>{S.treasury-=14;u.hum+=5;u.gov.rel=clamp(u.gov.rel+6,0,100);S.pop+=.5}},
       {t:'Esperar a chuva voltar',f:()=>{u.hum-=9;u.dev-=2;S.pop-=.8}}]})},
 {id:'fogo',p:u=>(['AM','PA','MT','RO','TO','MS','AC'].includes(u.sig)?.09:0),mk:u=>({ic:'gota',t:`Queimadas em ${u.nome}`,txt:`A fumaça cobre ${u.cid[0]} e o mundo acompanha pelas imagens de satélite. Madeireiros e garimpeiros avançam sobre a floresta.`,
   op:[{t:'Operação federal de combate ao fogo e fiscalização (-8 bi)',f:()=>{S.treasury-=8;S.idx.amb+=3;u.gov.rel=clamp(u.gov.rel-5,0,100);S.pop+=.3;S.elite-=1;ideoAct(-2,'Combateu queimadas')}},
       {t:'Ignorar e manter a calma',f:()=>{S.idx.amb-=4;S.pop-=.6;S.cred=clamp(S.cred-2,0,100);S.elite+=.5;ideoAct(2,'Deixou a floresta queimar',3)}}]})},
 {id:'faccao',p:u=>(u.seg<40?.1:0),mk:u=>({ic:'papel',t:`Facção domina presídios em ${u.nome}`,txt:`Ataques a ônibus e delegacias abalam ${u.cid[0]}. A população está com medo e ${u.gov.nome} pede ajuda federal.`,
   op:[{t:'Intervir: enviar a Polícia Federal e a Força Nacional (-10 bi)',f:()=>{S.treasury-=10;u.seg+=8;u.gov.rel=clamp(u.gov.rel-12,0,100);S.mil+=2;S.pop+=.5}},
       {t:'Tratar como problema estadual',f:()=>{u.seg-=6;u.hum-=8;S.pop-=.7;u.gov.aprov=clamp(u.gov.aprov-5,0,100)}}]})},
 {id:'apagao',p:u=>(['AP','AM','RR','AC'].includes(u.sig)&&u.infra<45?.09:0),mk:u=>({ic:'papel',t:`Apagão em ${u.nome}`,txt:`Dias sem luz em ${u.cid[0]}. Comércio parado, vacinas perdidas e protestos nas ruas.`,
   op:[{t:'Intervir na distribuidora e reforçar a rede (-9 bi)',f:()=>{S.treasury-=9;u.infra+=5;u.hum+=4;S.pop+=.3}},
       {t:'Cobrar da concessionária e esperar',f:()=>{u.infra-=2;u.hum-=9;u.gov.aprov=clamp(u.gov.aprov-5,0,100);S.pop-=.5}}]})},
 {id:'esc',p:u=>(u.gov.prob<40?.1:0),mk:u=>({ic:'papel',t:`Operação mira o governador de ${u.nome}`,txt:`A Polícia Federal cumpriu mandados contra ${u.gov.nome}, suspeito de desviar verbas da saúde. ${partyOf(u.gov.party).sigla} pede calma.`,
   op:[{t:'Cobrar o afastamento do governador',f:()=>{u.gov.aprov=clamp(u.gov.aprov-14,0,100);u.gov.rel=clamp(u.gov.rel-18,0,100);S.pop+=.5;S.scandal=Math.max(0,S.scandal-2)}},
       {t:'Defender o aliado e atacar o vazamento',f:()=>{u.gov.rel=clamp(u.gov.rel+8,0,100);S.scandal+=5;S.pop-=.8}}]})}
];
// ----- mapa real -----
const UFLAYERS=[['reg','Regiões'],['pop','Humor'],['dens','População'],['dev','Riqueza'],['ind','Indústria'],['agro','Agro'],['min','Minérios'],['sau','Saúde'],['edu','Educação'],['seg','Segurança'],['infra','Infraestrutura'],['fisc','Finanças'],['gov','Governador']];
function ufVal(u,m){
  if(m==='pop')return ufMood(u);
  if(m==='dens')return clamp(Math.log10(u.pop/.6)/Math.log10(44.4/.6)*100,0,100);
  if(m==='min')return u.min*S.reserves/100;
  if(m==='reg'||m==='gov')return 50;
  return u[m];
}
function ufColor(u,m){
  if(m==='reg')return REGCOR[u.reg];
  if(m==='gov')return partyOf(u.gov.party).cor;
  const v=ufVal(u,m),t=clamp(v/100,0,1);
  if(m==='pop'||m==='sau'||m==='seg'||m==='fisc'||m==='infra')return `hsl(${Math.round(t*115)} 42% ${30+t*10}%)`;
  if(m==='dens')return `rgb(${lerp(24,79,t)},${lerp(52,155,t)},${lerp(62,201,t)})`;
  if(m==='edu')return `rgb(${lerp(24,168,t)},${lerp(52,111,t)},${lerp(62,208,t)})`;
  return `rgb(${lerp(24,227,t)},${lerp(52,171,t)},${lerp(62,60,t)})`;
}
function mapSvg(){
  const m=S.ufMode||'reg',H=UFMAP._H;let paths='',labels='';
  S.ufs.forEach(u=>{
    const g=UFMAP[u.sig],v=ufVal(u,m),alert=m==='pop'&&v<35,sel=S.uf===u.sig;
    paths+=`<path class="region${sel?' sel':''}${alert?' alert':''}" data-act="selUF" data-arg="${u.sig}" d="${g.d}" fill="${ufColor(u,m)}" stroke="${sel?'#e3ab3c':'#0a1419'}" stroke-width="${sel?2.2:.9}" tabindex="0" role="button" aria-label="${u.nome}"><title>${u.nome} (${u.sig}): ${m==='reg'?REGNOME[u.reg]:m==='gov'?partyOf(u.gov.party).sigla:f0(v)}</title></path>`;
    const small=['SE','AL','PB','RN','DF','PE','ES','RJ'].includes(u.sig);
    labels+=`<text x="${g.x}" y="${g.y+3}" text-anchor="middle" fill="#f4f7f4" font-family="IBM Plex Mono,monospace" font-weight="700" font-size="${small?8:10}" style="pointer-events:none;paint-order:stroke;stroke:#0a1419;stroke-width:2.2px">${u.sig}</text>`;
    if(m!=='reg'&&m!=='gov'&&!small)labels+=`<text x="${g.x}" y="${g.y+13}" text-anchor="middle" fill="#f4f7f4" font-family="IBM Plex Mono,monospace" font-size="8" style="pointer-events:none;paint-order:stroke;stroke:#0a1419;stroke-width:2px">${f0(v)}</text>`;
  });
  const dc=UFMAP.DF;
  return `<div class="mapwrap"><svg viewBox="0 0 400 ${H}" role="img" aria-label="Mapa do Brasil por estados"><rect width="400" height="${H}" fill="#0a1419"/>${paths}${labels}
   <g style="pointer-events:none"><polygon points="${dc.x-1},${dc.y-9} ${dc.x+1},${dc.y-4} ${dc.x+6},${dc.y-4} ${dc.x+2},${dc.y-1} ${dc.x+3},${dc.y+4} ${dc.x-1},${dc.y+1} ${dc.x-5},${dc.y+4} ${dc.x-4},${dc.y-1} ${dc.x-8},${dc.y-4} ${dc.x-3},${dc.y-4}" fill="#e3ab3c" stroke="#0a1419" stroke-width=".6" transform="translate(0,-4)"/></g>
   <g transform="translate(38,${H-40})" style="pointer-events:none" stroke="#93a9a8" fill="none"><circle r="15"/><path d="M0,-15V15M-15,0H15"/><path d="M0,-15l4,8h-8z" fill="#e3ab3c" stroke="none"/><text y="-19" text-anchor="middle" font-size="9" fill="#93a9a8" stroke="none" font-family="IBM Plex Mono,monospace">N</text></g>
   </svg></div>`;
}
function ufChip(u,m){
  const v=ufVal(u,m),txt=m==='reg'?({norte:'N',nordeste:'NE',centro:'CO',sudeste:'SE',sul:'S'})[u.reg]:m==='gov'?partyOf(u.gov.party).sigla:f0(v);
  return `<button data-act="selUF" data-arg="${u.sig}" style="display:flex;justify-content:space-between;align-items:center;gap:4px;border:1px solid ${S.uf===u.sig?'var(--gold)':'var(--line)'};border-left:4px solid ${REGCOR[u.reg]};background:${S.uf===u.sig?'var(--surf)':'transparent'};padding:4px 7px;min-height:30px;font-size:13px;border-radius:6px"><b>${u.sig}</b><span class="mono mute">${txt}</span></button>`;
}
function compRow(u,[k,nm,f]){
  const fed=u.fed[k],c=fedCostU(u,k);
  return `<div style="border-top:1px solid var(--line);padding:6px 0"><div class="row" style="justify-content:space-between;flex-wrap:nowrap;gap:8px"><span>${nm}<span class="mute small"> · índice ${f0(u[f])}</span></span>
   <span class="small ${fed?'up':'mute'}">${fed?'União':'Governador'}</span></div>
   <div class="small mute">${fed?`Custo anual para a União: ${f1(c)} bi.`:`Gestão local: competência ${f0(u.gov.comp)}, finanças ${f0(u.fisc)}.`}</div>
   <div class="row" style="margin-top:4px">${fed?`<button data-act="fedGive" data-arg="${u.sig}" data-arg2="${k}">Devolver ao estado</button>`:`<button data-act="fedTake" data-arg="${u.sig}" data-arg2="${k}" ${S.treasury<fedCostU(u,k)*.4+2?'disabled':''}>Assumir (${f1(fedCostU(u,k)*.4+2)} bi + ${f1(c)} bi/ano)</button>`}</div></div>`;
}
function ufCard(u){
  const g=u.gov,p=partyOf(g.party),r=regOfU(u),dm=regDemo(r),rel=govRel(u);
  const opp=!p.player&&!inCoal(p);
  return `<div class="panel hi"><div class="row" style="justify-content:space-between;align-items:flex-start;flex-wrap:nowrap"><div><h3 style="margin:0">${u.nome} <span class="mono mute">${u.sig}</span></h3>
    <span class="small mute">Capital ${u.cap} · ${REGNOME[u.reg]} · ${f1(u.pop)} mi hab. · ${f1(u.pibS*100)}% do PIB</span></div><button data-act="selUF" data-arg="">Fechar</button></div>
   <p class="small" style="margin:8px 0 2px"><b class="up">Pontos fortes.</b> ${u.f}</p><p class="small" style="margin:0 0 6px"><b class="dn">Pontos fracos.</b> ${u.w}</p>
   <p class="small mute" style="margin:0">Cidades: ${u.cid.join(', ')}.</p>
   <h3>Governo do estado</h3>
   <div class="row" style="gap:10px;flex-wrap:nowrap">${badge(p,36)}<div class="small"><b>${g.nome}</b><br><span class="mute">${p.sigla} · ${opp?'oposição':p.player?'seu partido':'aliado'} · no cargo desde ${g.since}${g.terms>1?' (reeleito)':''}</span></div></div>
   ${meter('Aprovação',g.aprov,'g')}${meter('Relação com você',rel,'b')}${meter('Competência',g.comp,'')}${meter('Probidade',g.prob,'')}
   <div class="row" style="margin:6px 0"><button data-act="agrado" data-arg="${u.sig}" ${S.treasury<6?'disabled':''}>Negociar convênios (-6 bi)</button></div>
   <p class="small mute" style="margin:0">Governadores aliados executam melhor suas obras e entregam votos. Os de oposição crescem quando você investe no estado deles, mas sem você a obra não sai.</p>
   <h3>Índices do estado</h3>${meter('Humor do povo',ufMood(u),'g')}${meter('Saúde',u.sau,'g')}${meter('Educação',u.edu,'b')}${meter('Segurança',u.seg,'')}${meter('Infraestrutura',u.infra,'b')}${meter('Riqueza',u.dev,'')}${meter('Indústria',u.ind,'b')}${meter('Agro',u.agro,'g')}${meter('Minérios',u.min*S.reserves/100,'r')}${meter('Contas do estado',u.fisc,'g')}
   <h3>Quem cuida de quê</h3><p class="small mute" style="margin:0 0 4px">A saúde, a educação básica, a polícia e as estradas estaduais são do governador. A União pode assumir, e isso custa caixa, desgasta o governador e sobrecarrega a máquina federal (${f0((1-fedEff())*100)}% de perda de eficiência hoje).</p>
   ${COMP.map(c=>compRow(u,c)).join('')}
   <h3>Investir e fazer política</h3>
   <div class="row"><button data-act="invest" data-arg="${u.sig}" data-arg2="infra" ${S.treasury<15?'disabled':''}>Estradas (-15 bi)</button><button data-act="invest" data-arg="${u.sig}" data-arg2="ind" ${S.treasury<20?'disabled':''}>Fábricas (-20 bi)</button><button data-act="invest" data-arg="${u.sig}" data-arg2="saude" ${S.treasury<18?'disabled':''}>Hospitais (-18 bi)</button><button data-act="invest" data-arg="${u.sig}" data-arg2="educ" ${S.treasury<14?'disabled':''}>Escolas (-14 bi)</button><button data-act="comicio" data-arg="${u.sig}" ${S.funds<8?'disabled':''}>Comício (-8 do partido)</button></div>
   <div class="grid2" style="margin-top:8px"><div>${miniPyramid(dm)}<p class="small mute" style="margin:0">Pirâmide da região ${REGNOME[u.reg]}</p></div></div></div>`;
}
function viewMapa(){
  const m=S.ufMode||'reg',u=S.uf?ufOf(S.uf):null;
  const list=S.ufs.slice().sort((a,b)=>m==='reg'?(a.reg<b.reg?-1:a.reg>b.reg?1:a.sig<b.sig?-1:1):m==='gov'?(a.gov.party<b.gov.party?-1:1):ufVal(b,m)-ufVal(a,m));
  const gov={};S.ufs.forEach(x=>gov[x.gov.party]=(gov[x.gov.party]||0)+1);
  return `<div class="hero">${scene(S.regime)}</div>
  <p class="mute small" style="margin:0"><b style="color:var(--gold)">${R().lema}</b> ${R().desc}</p>
  <h2>Mapa de Aurora</h2><p class="small mute" style="margin:0 0 6px">O território de Aurora segue o mapa real do Brasil: 27 unidades da federação, cada uma com governador, forças e problemas.</p>
  <div class="pills">${UFLAYERS.map(([k,n])=>`<button class="${m===k?'on':''}" data-act="ufMode" data-arg="${k}">${n}</button>`).join('')}</div>
  ${mapSvg()}
  ${m==='reg'?`<div class="row small" style="gap:10px;margin:6px 0">${Object.keys(REGCOR).map(k=>`<span><span style="color:${REGCOR[k]}">■</span> ${REGNOME[k]}</span>`).join('')}</div>`:''}
  ${m==='gov'?`<div class="row small" style="gap:10px;margin:6px 0">${S.parties.filter(p=>gov[p.id]).map(p=>`<span><span style="color:${p.cor}">■</span> ${p.sigla} (${gov[p.id]})</span>`).join('')}</div>`:''}
  <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:5px;margin:8px 0">${list.map(x=>ufChip(x,m)).join('')}</div>
  ${u?ufCard(u):`<p class="small mute">Toque num estado para ver o governador, os pontos fortes e fracos e decidir o que a União faz lá. Estados em vermelho pulsando, na camada Humor, estão abaixo de 35 e podem explodir em protestos.</p>`}
  <h2>Apoios</h2><div class="panel">${meter('Povo',S.pop,'g')}${meter('Elite',S.elite,'b')}${meter('Militares',S.mil,'')}${meter('Escândalo',S.scandal,'r')}</div>`;
}

function regionsYear(){S.regions.forEach(r=>{r.hum*=.5})}
// ===== Eleições com apuração: votos por estado, cadeiras por D'Hondt, governadores competitivos =====
function dhondt(votes,n){
  const s=votes.map(()=>0);
  for(let i=0;i<n;i++){let b=0,bv=-1;votes.forEach((v,j)=>{const q=v/(s[j]+1);if(q>bv){bv=q;b=j}});s[b]++}
  return s;
}
function apportion(total){
  const us=S.ufs,tp=us.reduce((a,u)=>a+u.pop,0);let rest=total-us.length;
  const q=us.map(u=>u.pop/tp*rest),fl=q.map(Math.floor),seats=us.map((u,i)=>1+fl[i]);
  rest-=fl.reduce((a,b)=>a+b,0);
  q.map((x,i)=>[x-Math.floor(x),i]).sort((a,b)=>b[0]-a[0]).slice(0,rest).forEach(([,i])=>seats[i]++);
  return seats;
}
// Termômetro do governo para a urna: aprovação pesa mais, economia e
// escândalo completam. É o que transforma governo em voto — partido pequeno
// com presidente bem avaliado não termina em último.
function govTermo(){
  const eco=clamp((S.growth||0)*1.6-(S.unemp-8)*1.1-(S.infl-5)*.9,-14,14);
  return clamp((S.pop-40)*1.05+eco-(S.scandal||0)*.35,-40,45); // aprovação de 47% já é governo forte na urna
}
function runElection(aris){
  const gov=S.parties[0],seatsPer=apportion(100),res={aris,ufs:{},seats:S.parties.map(()=>0),gov:{}};
  const termo=aris?0:govTermo();
  S.ufs.forEach((u,ui)=>{
    const mood=aris?S.elite:ufMood(u),voters=u.pop*.72*.81;
    const w=S.parties.map(p=>{
      // estrutura partidária conta menos que o governo do momento
      let x=15+p.seats*.14+rnd(-2.2,2.2)-Math.abs(p.ideo-u.lean)*.05;
      if(p.player)x+=(mood-50)*.18+(termo>=0?termo*.42:termo*.3)+(S.camp||0)*3+(aris?0:2.5); // incumbente tem palanque e máquina
      else{const dist=Math.abs(p.ideo-gov.ideo)/100;
        // oposição capitaliza governo mal avaliado; governo bem avaliado encolhe a oposição
        x+=(50-mood)*.08*dist-termo*.13*(0.4+dist)+(inCoal(p)?-1.2:1.2);
        if(aris&&p.ideo>0)x+=S.elite/10;if(aris)x+=(p.mono||0)*3}
      if(u.gov.party===p.id)x+=4+(u.gov.aprov-50)*.12;
      return Math.max(p.player&&!aris?9:2,x); // máquina e palanque garantem um piso ao incumbente
    });
    const sum=w.reduce((a,b)=>a+b,0),votes=w.map(x=>voters*x/sum),seats=dhondt(votes,seatsPer[ui]);
    res.ufs[u.sig]={voters,votes,seats,n:seatsPer[ui],o:Math.round(rnd(0,42)),bias:w.map(()=>rnd(-.18,.18)),w};
    seats.forEach((s,i)=>res.seats[i]+=s);
  });
  // governadores
  S.ufs.forEach(u=>{
    const r=res.ufs[u.sig],inc=u.gov,canRun=inc.terms<2&&Math.random()<.92,cands=[];
    if(canRun)cands.push({nome:inc.nome,party:inc.party,inc:true,comp:inc.comp,car:inc.car,prob:inc.prob});
    const order=r.w.map((x,i)=>[x,i]).sort((a,b)=>b[0]-a[0]).map(a=>a[1]);
    for(const i of order){
      if(cands.length>=4)break;const p=S.parties[i];
      if(canRun&&p.id===inc.party)continue;
      cands.push({nome:mkNome(),party:p.id,inc:false,comp:Math.round(rnd(35,82)),car:Math.round(rnd(30,85)),prob:Math.round(rnd(25,85))});
    }
    cands.forEach(c=>{
      const pi=S.parties.findIndex(p=>p.id===c.party);
      c.sc=r.w[pi]*(.7+c.car/160)*(c.inc?1+(inc.aprov-50)/160:1)*(1+rnd(-.12,.12));
    });
    const tot=cands.reduce((a,c)=>a+c.sc,0);cands.forEach(c=>c.s1=c.sc/tot);
    cands.sort((a,b)=>b.s1-a.s1);
    let runoff=false,win=cands[0];
    if(cands[0].s1<.5&&cands.length>1){
      runoff=true;const a=cands[0],b=cands[1];
      const pa=partyOf(a.party).ideo,pb=partyOf(b.party).ideo;let sa=a.s1,sb=b.s1;
      cands.slice(2).forEach(c=>{const pc=partyOf(c.party).ideo,wa=Math.exp(-Math.abs(pc-pa)/40),wb=Math.exp(-Math.abs(pc-pb)/40);sa+=c.s1*.85*wa/(wa+wb);sb+=c.s1*.85*wb/(wa+wb)});
      sa*=1+rnd(-.05,.05);const t2=sa+sb;a.s2=sa/t2;b.s2=sb/t2;
      win=a.s2>=b.s2?a:b;
    }
    res.gov[u.sig]={cands,runoff,win};
  });
  return res;
}
function applyGovResults(res){
  S.ufs.forEach(u=>{
    const g=res.gov[u.sig],w=g.win,old=u.gov;
    if(w.inc){old.terms++;old.aprov=clamp(old.aprov+4,0,100);old.rel=clamp(old.rel+0,0,100)}
    else{
      const p=partyOf(w.party);
      u.gov={nome:w.nome,party:w.party,comp:w.comp,car:w.car,prob:w.prob,aprov:Math.round(rnd(55,75)),terms:1,since:S.year,rel:50+(p.player?10:0)};
    }
  });
}
function election(early){
  const aris=S.regime==='aristocracia',prev={};S.parties.forEach(p=>prev[p.id]=p.seats);
  const res=runElection(aris);
  S.parties.forEach((p,i)=>p.seats=res.seats[i]);
  applyGovResults(res);
  S.lastElection=S.year;S.camp=0;autoFixCoalition();
  const mine=S.ufs.filter(u=>u.gov.party==='p0').length;
  addLog(`Eleição ${aris?'das casas':''}: seu partido ficou com ${S.parties[0].seats} cadeiras e ${mine} governo${mine===1?'':'s'} estadua${mine===1?'l':'is'}.`,'e');
  modal({kind:'apuracao',titulo:aris?'Redistribuição das casas':early?'Eleição antecipada':'Eleição geral',prev,res,t:0,tab:'leg',fast:false});
}
// ----- apuração: contagem parcial por estado -----
const apF=(m,r)=>m.t>=100?1:clamp((m.t-r.o)/(100-r.o),0,1);
function apCounted(m,u){
  const r=m.res.ufs[u.sig],f=apF(m,r);
  return {f,v:r.votes.map((x,i)=>x*f*(1+r.bias[i]*(1-f)))};
}
function apurHtml(m){
  const P=S.parties,res=m.res;let counted=0,tv=0;const seats=P.map(()=>0);const rows=[];let done=0;
  const lead={};
  S.ufs.forEach(u=>{
    const r=res.ufs[u.sig],c=apCounted(m,u);counted+=r.voters*c.f;tv+=r.voters;
    let sd=c.v.map(()=>0);
    if(c.f>0.02){sd=dhondt(c.v,r.n);sd.forEach((s,i)=>seats[i]+=s)}
    if(c.f>=1)done++;
    let b=-1,bv=0;c.v.forEach((x,i)=>{if(x>bv){bv=x;b=i}});lead[u.sig]=c.f>0.02?P[b].cor:'#26373f';
    rows.push({u,c,sd,b});
  });
  const pct=counted/tv*100,fin=m.t>=100;
  const head=`<h2 style="margin-top:0">${m.titulo}</h2>
   <div class="row" style="justify-content:space-between"><span class="small mute">Apuração${fin?' concluída':''}</span><b class="mono" style="color:var(--gold);font-size:20px">${pct.toFixed(1).replace('.',',')}%</b></div>
   <div class="bar"><div style="width:${pct}%"></div></div>
   <div class="pills" style="margin-top:8px"><button class="${m.tab==='leg'?'on':''}" data-act="apTab" data-arg="leg">Congresso</button><button class="${m.tab==='gov'?'on':''}" data-act="apTab" data-arg="gov">Governadores</button></div>`;
  const mini=`<svg viewBox="0 0 400 ${UFMAP._H}" width="100%" style="max-height:230px;background:#0a1419;border-radius:8px">${S.ufs.map(u=>`<path d="${UFMAP[u.sig].d}" fill="${lead[u.sig]}" stroke="#0a1419" stroke-width=".9"/>`).join('')}</svg>`;
  let body='';
  if(m.tab==='leg'){
    const maxS=Math.max(...seats,1);
    body=`${mini}<p class="small mute" style="margin:4px 0">Cada estado vira de cor quando a apuração mostra um partido na frente. Estados menores e urbanos terminam primeiro.</p>
    ${P.map((p,i)=>`<div class="row" style="margin:4px 0;flex-wrap:nowrap">${badge(p,22)}<b style="width:44px">${p.sigla}</b><div class="bar" style="flex:1"><div style="width:${seats[i]/maxS*100}%;background:${p.cor}"></div></div><span class="mono small" style="width:70px;text-align:right">${seats[i]}${fin?` (${m.prev[p.id]>seats[i]?'↓':m.prev[p.id]<seats[i]?'↑':'='}${Math.abs(seats[i]-m.prev[p.id])})`:''}</span></div>`).join('')}
    ${fin?`<p style="margin:8px 0 0">Sua coalizão fica com <b class="${coalSeats()>=51?'up':'dn'}">${coalSeats()}</b> de 100 cadeiras. ${coalSeats()>=51?'Maioria garantida.':'Sem maioria: risco de voto de desconfiança.'}</p>`:`<p class="small mute" style="margin:8px 0 0">Projeção parcial: pode mudar quando as urnas do interior chegarem.</p>`}
    <div class="small apsc" style="margin-top:8px;max-height:210px;overflow:auto;border-top:1px solid var(--line)">${rows.slice().sort((a,b)=>b.c.f-a.c.f).map(x=>`<div class="row" style="justify-content:space-between;border-bottom:1px solid var(--line);padding:3px 0;flex-wrap:nowrap"><span><b>${x.u.sig}</b> <span class="mute">${Math.round(x.c.f*100)}%</span></span><span class="mono mute" style="text-align:right">${x.c.f<.02?'aguardando':P.map((p,i)=>x.sd[i]?`<span style="color:${p.cor}">${p.sigla} ${x.sd[i]}</span>`:'').filter(Boolean).join(' · ')}</span></div>`).join('')}</div>`;
  }else{
    const mine=[];
    body=`<p class="small mute" style="margin:0 0 4px">Disputa em 27 estados. Quem não passa de 50% vai ao segundo turno.</p><div class="apsc" style="max-height:380px;overflow:auto">${rows.map(x=>{
      const g=res.gov[x.u.sig],f=x.c.f,two=g.runoff;
      const sorted=g.cands.map(c=>({c,s:c.s1*(1+(Math.sin(c.nome.length+x.u.sig.charCodeAt(0))*.12)*(1-f))})).sort((a,b)=>b.s-a.s);
      const st=sorted.reduce((a,b)=>a+b.s,0);
      return `<div style="border-top:1px solid var(--line);padding:5px 0"><div class="row" style="justify-content:space-between"><b>${x.u.nome}</b><span class="small mute">${Math.round(f*100)}% apurado</span></div>${f<.02?'<span class="small mute">aguardando urnas</span>':sorted.map(o=>{const p=partyOf(o.c.party),w=(fin||f>=1)&&g.win===o.c;
        return `<div class="row small" style="flex-wrap:nowrap;margin:2px 0"><span style="width:108px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${w?'✔ ':''}${o.c.nome}</span><span style="width:34px;color:${p.cor}">${p.sigla}</span><div class="bar" style="flex:1"><div style="width:${o.s/st*100}%;background:${p.cor}"></div></div><span class="mono" style="width:42px;text-align:right">${f1(o.s/st*100)}%</span></div>`}).join('')}
       ${(fin||f>=1)?`<div class="small ${g.win.inc?'':'mute'}">${two?'Segundo turno. ':''}${g.win.inc?'Reeleito(a).':'Novo governador: '+g.win.nome+' ('+partyOf(g.win.party).sigla+').'}</div>`:''}</div>`}).join('')}</div>`;
  }
  const foot=fin?`<div style="margin-top:12px"><button class="pri" data-act="close">Concluir</button></div>`:`<div class="row" style="margin-top:12px"><button data-act="apFast">${m.fast?'Ritmo normal':'Acelerar'}</button><button class="pri" data-act="apSkip">Ver resultado final</button></div>`;
  return head+body+foot;
}
setInterval(()=>{
  if(typeof S==='undefined'||!S||!S.modals||!S.modals.length)return;
  const m=S.modals[0];if(m.kind!=='apuracao'||m.t>=100)return;
  m.t=Math.min(100,m.t+(m.fast?6:2.2));
  const el=document.getElementById('apur');if(el){const st=[...el.querySelectorAll('.apsc')].map(x=>x.scrollTop);el.innerHTML=apurHtml(m);el.querySelectorAll('.apsc').forEach((x,i)=>x.scrollTop=st[i]||0);if(m.t>=100&&S.feed)postNews(`Eleição apurada: ${S.parties[0].sigla} elege ${S.parties[0].seats} cadeiras.`,0,'Eleição')}
},550);
// ===== Ilustrações SVG =====
function scene(key){
  const wrap=(g,a,b,body)=>`<svg viewBox="0 0 400 170" role="img" aria-label="Ilustração do regime"><defs><linearGradient id="g${key}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="400" height="170" fill="url(#g${key})"/>${body}</svg>`;
  if(key==='parlamentarismo'){
    let cols='';for(let i=0;i<9;i++)cols+=`<rect x="${118+i*20}" y="104" width="8" height="34" fill="#8fa39d"/>`;
    return wrap(0,'#143040','#e3ab3c',`<circle cx="320" cy="112" r="28" fill="#f6d27a"/>
      <rect y="138" width="400" height="32" fill="#0c171d"/>
      <path d="M165,86 Q200,22 235,86Z" fill="#b4c2bc"/><rect x="196" y="26" width="8" height="16" fill="#8fa39d"/><path d="M200,26 V8" stroke="#e9f0ec" stroke-width="2"/><path d="M200,8 h16 v8 h-16z" fill="#4f9bc9"/>
      <polygon points="100,104 200,84 300,104" fill="#e9f0ec"/><rect x="110" y="104" width="180" height="34" fill="#cfd8d2"/>${cols}
      <rect x="94" y="138" width="212" height="7" fill="#aab8b2"/><rect x="84" y="145" width="232" height="6" fill="#8fa39d"/>
      <g fill="#0c171d" opacity=".7"><circle cx="40" cy="146" r="7"/><circle cx="60" cy="148" r="6"/><circle cx="350" cy="146" r="7"/><circle cx="370" cy="148" r="6"/></g>`);
  }
  if(key==='ditadura'){
    let win='';for(let r=0;r<3;r++)for(let c=0;c<9;c++)win+=`<rect x="${104+c*22}" y="${84+r*16}" width="10" height="8" fill="${(r+c)%3?'#46535c':'#e3ab3c'}"/>`;
    return wrap(0,'#1b1214','#d95a43',`<polygon points="70,0 110,0 70,150" fill="#fff" opacity=".07"/><polygon points="330,0 290,0 330,150" fill="#fff" opacity=".07"/>
      <rect y="140" width="400" height="30" fill="#0c0f12"/>
      <rect x="62" y="50" width="30" height="90" fill="#20282e"/><rect x="308" y="50" width="30" height="90" fill="#20282e"/>
      <rect x="92" y="70" width="216" height="70" fill="#2b343b"/>${win}
      <rect x="170" y="116" width="60" height="24" fill="#0c0f12"/><rect x="150" y="104" width="100" height="6" fill="#46535c"/>
      <rect x="168" y="14" width="64" height="52" fill="#d95a43"/><polygon points="200,22 204,34 217,34 207,41 211,53 200,45 189,53 193,41 183,34 196,34" fill="#e3ab3c"/>
      <rect x="168" y="12" width="64" height="3" fill="#0c0f12"/>
      <g fill="#0c0f12"><rect x="12" y="150" width="34" height="8"/><rect x="22" y="144" width="14" height="6"/><rect x="36" y="146" width="22" height="3"/><rect x="350" y="150" width="34" height="8"/><rect x="360" y="144" width="14" height="6"/></g>`);
  }
  if(key==='monarquia'){
    let cren='';for(let i=0;i<8;i++)cren+=`<rect x="${160+i*10}" y="62" width="6" height="8" fill="#6f7f99"/>`;
    return wrap(0,'#1a2646','#8e6bbf',`<g fill="#f6e7b4" opacity=".8"><circle cx="40" cy="30" r="1.5"/><circle cx="90" cy="18" r="1"/><circle cx="330" cy="26" r="1.5"/><circle cx="280" cy="48" r="1"/><circle cx="360" cy="70" r="1"/></g>
      <circle cx="330" cy="50" r="18" fill="#f6e7b4"/>
      <path d="M0,150 Q100,118 200,140 T400,128 V170 H0Z" fill="#1b3a30"/>
      <rect x="160" y="70" width="80" height="72" fill="#7d8aa6"/>${cren}
      <rect x="116" y="58" width="32" height="84" fill="#8b98b3"/><polygon points="112,58 152,58 132,24" fill="#8e3b3b"/>
      <rect x="252" y="58" width="32" height="84" fill="#8b98b3"/><polygon points="248,58 288,58 268,24" fill="#8e3b3b"/>
      <path d="M186,142 V112 a14,14 0 0 1 28,0 V142Z" fill="#0f1830"/>
      <g fill="#e3ab3c"><rect x="130" y="84" width="4" height="10"/><rect x="266" y="84" width="4" height="10"/></g>
      <path d="M200,70 V40" stroke="#e9f0ec" stroke-width="2"/><path d="M200,40 h26 v16 l-6,-4 -7,4 -6,-4 -7,4z" fill="#d95a43"/>
      <polygon points="206,48 208,44 211,47 214,44 216,48" fill="#e3ab3c"/>`);
  }
  let cols='';for(let i=0;i<6;i++)cols+=`<rect x="${138+i*24}" y="94" width="9" height="42" fill="#fff6dc"/>`;
  let vin='';for(let i=0;i<8;i++)vin+=`<path d="M${i*54-30},170 L${i*54+20},138" stroke="#2c5a3a" stroke-width="3" opacity=".7"/>`;
  return wrap(0,'#1e3a2b','#e0cc8c',`<circle cx="60" cy="40" r="22" fill="#f6e7b4" opacity=".8"/>
    <rect y="136" width="400" height="34" fill="#1b3a24"/>${vin}
    <rect x="70" y="100" width="64" height="36" fill="#d9cdb0"/><rect x="266" y="100" width="64" height="36" fill="#d9cdb0"/>
    <polygon points="64,100 102,82 140,100" fill="#8e5b3b"/><polygon points="260,100 298,82 336,100" fill="#8e5b3b"/>
    <rect x="130" y="94" width="140" height="42" fill="#efe3c2"/>${cols}
    <polygon points="126,94 200,66 274,94" fill="#fff6dc"/><circle cx="200" cy="84" r="6" fill="#e3ab3c"/>
    <rect x="120" y="136" width="160" height="6" fill="#d9cdb0"/>
    <g fill="#14301f"><circle cx="30" cy="124" r="18"/><rect x="28" y="134" width="4" height="12" fill="#3b2a1b"/><circle cx="372" cy="124" r="18"/><rect x="370" y="134" width="4" height="12" fill="#3b2a1b"/></g>`);
}
function glyph(n,s=48){
  const st='fill="none" stroke="#e3ab3c" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"';
  const m={
    sol:'<circle cx="24" cy="24" r="8"/><path d="M24 6v6M24 36v6M6 24h6M36 24h6M11 11l4 4M33 33l4 4M37 11l-4 4M15 33l-4 4"/>',
    moeda:'<circle cx="24" cy="24" r="15"/><circle cx="24" cy="24" r="9"/><path d="M24 18v12"/>',
    punho:'<rect x="14" y="20" width="22" height="18" rx="4"/><path d="M14 20v-6M20 20v-8M26 20v-8M32 20v-6M36 28h4v6"/>',
    queda:'<path d="M6 10l14 14 8-6 14 18M42 36v-9M42 36h-9"/>',
    gota:'<path d="M24 6c9 14 14 20 14 26a14 14 0 1 1-28 0c0-6 5-12 14-26z"/>',
    papel:'<rect x="12" y="6" width="24" height="36" rx="2"/><path d="M18 16h12M18 24h12M18 32h8"/>',
    cruz:'<path d="M19 6h10v13h13v10H29v13H19V29H6V19h13z"/>',
    livro:'<path d="M24 12c-5-4-12-4-18-2v28c6-2 13-2 18 2 5-4 12-4 18-2V10c-6-2-13-2-18 2zM24 12v28"/>',
    coroa:'<path d="M8 36V16l9 8 7-14 7 14 9-8v20z"/>'
  };
  return `<svg viewBox="0 0 48 48" width="${s}" height="${s}" ${st} aria-hidden="true">${m[n]||''}</svg>`;
}
function badge(p,s=40){
  const f={estrela:'<polygon points="20,7 24,16 34,16 26,22 29,32 20,26 11,32 14,22 6,16 16,16"/>',
    folha:'<path d="M10 30C10 16 20 9 31 9c0 12-6 21-18 21zM10 30l12-12" stroke="#0c171d" stroke-width="2" fill="none"/>',
    faixa:'<rect x="8" y="10" width="24" height="5"/><rect x="8" y="18" width="24" height="5"/><rect x="8" y="26" width="24" height="5"/>',
    circulo:'<circle cx="20" cy="20" r="9" fill="none" stroke="#0c171d" stroke-width="4"/>',
    bloco:'<rect x="9" y="9" width="22" height="22"/><rect x="15" y="15" width="10" height="10" fill="'+p.cor+'"/>'}[p.forma]||'';
  return `<svg viewBox="0 0 40 40" width="${s}" height="${s}" role="img" aria-label="${p.sigla}"><circle cx="20" cy="20" r="19" fill="${p.cor}"/><g fill="#0c171d" opacity=".85">${f}</g></svg>`;
}

// ===== Mapa =====
function spark(arr,color='#e3ab3c',w=300,h=46){
  const mn=Math.min(...arr),mx=Math.max(...arr),rg=(mx-mn)||1;
  const pts=arr.map((v,i)=>`${(i/(Math.max(arr.length-1,1)))*(w-8)+4},${h-4-((v-mn)/rg)*(h-8)}`);
  const last=pts[pts.length-1].split(',');
  return `<svg viewBox="0 0 ${w} ${h}" width="100%" height="${h}" preserveAspectRatio="none" aria-hidden="true"><polyline points="${pts.join(' ')}" fill="none" stroke="${color}" stroke-width="2"/><circle cx="${last[0]}" cy="${last[1]}" r="3.5" fill="${color}"/></svg>`;
}
// ===== Interface =====
const $app=document.getElementById('app');
const ideoLabel=v=>v<=-85?'Extrema-esquerda':v>=85?'Extrema-direita':v<=-60?'Esquerda':v<=-20?'Centro-esquerda':v<20?'Centro':v<60?'Centro-direita':'Direita';
const meter=(l,v,c='')=>`<div class="meter"><span>${l}</span><div class="bar ${c}"><div style="width:${clamp(v,0,100)}%"></div></div><b class="mono">${f0(v)}</b></div>`;
const dl=(v,good=true)=>`<i class="${(v>=0)===good?'up':'dn'}">${sg(v)}</i>`;
const SW=['#d9534f','#e3ab3c','#4cae7a','#4f9bc9','#a86fd0','#e8e8e8'];
const FORMAS=['estrela','folha','faixa','circulo','bloco'];
const PLATS=[['estado','Estado forte'],['mercado','Livre mercado'],['ambiente','Meio ambiente'],['ordem','Ordem e segurança'],['educ','Educação']];
let setup={regime:null,nome:'Partido Novo Horizonte',sigla:'PNH',cor:SW[3],ideo:0,forma:'estrela',plat:['educ','ambiente']};

function project(){
  const profits=S.companies.filter(c=>!c.priv).reduce((a,c)=>a+c.lucro,0)*.35*(1+S.idx.infra/200);
  const rev=taxCalc().netBi+S.mining*S.reserves/100*1.5*S.royalty+profits;
  const rate=.05+Math.max(0,S.debt/S.pib-.8)*.08+Math.max(0,S.infl-6)*.004+credPrem()+(S.selic-SELIC0)*.005+Math.min(.03,Math.max(0,-S.treasury)/S.pib*.25);
  const interest=S.debt*rate;
  const spend=S.pib*primaryPct()/100+interest+fedCost();
  return{rev,spend,bal:rev-spend,rate,interest};
}
function viewSetup(){
  const rk=Object.keys(REGIMES);
  return `<div class="top" style="position:static;border:0"><div class="brand">MANDATO</div></div>
  <h1 class="title">Governe a<br>República de Aurora</h1>
  <p class="mute">Escolha o regime, funde seu partido e enfrente quatro rivais. Cada decisão mexe na economia, no Congresso e no apoio do povo, dos militares e da elite.</p>
  <h2>1. Regime de governo</h2>
  <div class="cards">${rk.map(k=>`<button class="card${setup.regime===k?' on':''}" data-act="pickRegime" data-arg="${k}">${scene(k)}<div class="body"><h3>${REGIMES[k].nome}</h3><p class="small mute">${REGIMES[k].desc}</p><p class="small">${REGIMES[k].regras.map(r=>`<span class="tag">${r}</span>`).join('')}</p></div></button>`).join('')}</div>
  <h2>2. Funde seu partido</h2>
  <div class="panel party"><div>${badge({cor:setup.cor,sigla:setup.sigla,forma:setup.forma},44)}</div>
   <div><label class="small mute" for="pn">Nome do partido</label><input id="pn" type="text" maxlength="40" value="${setup.nome}" data-in="nome">
   <label class="small mute" for="ps">Sigla</label><input id="ps" type="text" maxlength="4" value="${setup.sigla}" data-in="sigla"></div></div>
  <div class="panel"><p class="small mute">Cor e emblema</p>
   <div class="swatches">${SW.map(c=>`<button class="swatch${setup.cor===c?' on':''}" style="background:${c}" data-act="setupSet" data-arg="cor" data-arg2="${c}" aria-label="Cor ${c}"></button>`).join('')}</div>
   <div class="pills">${FORMAS.map(f=>`<button class="${setup.forma===f?'on':''}" data-act="setupSet" data-arg="forma" data-arg2="${f}">${f}</button>`).join('')}</div></div>
  <div class="panel"><p class="small mute">Posição ideológica: <b style="color:var(--gold)">${ideoLabel(setup.ideo)}</b></p>
   <input type="range" min="-100" max="100" step="5" value="${setup.ideo}" data-range="setupIdeo" aria-label="Ideologia"><div class="row small mute" style="justify-content:space-between"><span>Esquerda</span><span>Direita</span></div></div>
  <div class="panel"><p class="small mute">Duas bandeiras (cada uma dá um bônus inicial)</p>
   <div class="pills">${PLATS.map(([k,n])=>`<button class="${setup.plat.includes(k)?'on':''}" data-act="setupPlat" data-arg="${k}">${n}</button>`).join('')}</div></div>
  <div style="margin-top:14px"><button class="pri" style="width:100%;font-size:17px;padding:14px" data-act="start" ${setup.regime&&setup.plat.length===2&&setup.nome.trim()&&setup.sigla.trim()?'':'disabled'}>Assumir o governo</button>
  <p class="small mute">${!setup.regime?'Escolha um regime.':setup.plat.length!==2?'Escolha exatamente duas bandeiras.':''}</p></div>`;
}
function topbar(){
  const p=project();
  return `<div class="top"><div class="t1"><span class="brand">MANDATO</span><span><span class="chip y">${S.year}</span> <span class="chip">${R().nome}</span></span></div>
  <div class="kpis">
   <div class="kpi"><span>PIB</span><b>${f0(S.pib)}</b><i class="${S.growth>=0?'up':'dn'}">${sg(S.growth)}% a.a.</i></div>
   <div class="kpi"><span>Caixa</span><b>${f0(S.treasury)}</b><i class="${p.bal>=0?'up':'dn'}">${sg(p.bal,0)}/ano</i></div>
   <div class="kpi"><span>Dívida/PIB</span><b>${f0(S.debt/S.pib*100)}%</b><i class="mute">${f0(S.debt)} bi</i></div>
   <div class="kpi"><span>Inflação</span><b>${f1(S.infl)}%</b><i class="mute">Desemp. ${f1(S.unemp)}%</i></div>
   <div class="kpi"><span>Popular.</span><b>${f0(S.pop)}%</b><i class="mute">${f1(demStats().tot)} mi hab.</i></div></div></div>`;
}
function viewEco(){
  const p=project();const tr=S.exp-S.imp;
  return `<h2>Orçamento do ano</h2>
  <div class="panel"><div class="grid2"><div><span class="small mute">Receita</span><div class="mono" style="font-size:20px">${f0(p.rev)} bi</div></div><div><span class="small mute">Despesa</span><div class="mono" style="font-size:20px">${f0(p.spend)} bi</div></div></div>
  <p class="${p.bal>=0?'up':'dn'} mono" style="margin:6px 0 0">Saldo previsto ${sg(p.bal,0)} bi · juros da dívida ${f1(p.rate*100)}%</p>
  <div class="row" style="margin-top:8px"><button data-act="amort" ${S.treasury<20||S.debt<20?'disabled':''}>Amortizar dívida (-20 bi)</button></div></div>
  ${viewSetores()}${viewTributos()}
  <h2>Comércio exterior</h2>
  <div class="panel">
   <div class="row" style="justify-content:space-between"><span>Tarifa geral de importação</span><b class="mono" data-out>${S.tariff}%</b></div>
   <input type="range" min="0" max="40" value="${S.tariff}" data-range="tariff" aria-label="Tarifa"><p class="small mute">Protege a indústria e arrecada, mas encarece produtos e provoca retaliação.</p>
   <div class="grid2 mono small"><div>Exportações ${f0(S.exp)} bi</div><div>Importações ${f0(S.imp)} bi</div><div class="${tr>=0?'up':'dn'}">Balança ${sg(tr,0)} bi</div></div></div>
  <h2>Mineração</h2>
  <div class="panel"><div class="row" style="justify-content:space-between"><span>Ritmo de extração</span><b class="mono" data-out>${S.mining}%</b></div>
   <input type="range" min="0" max="100" value="${S.mining}" data-range="mining" aria-label="Mineração">
   ${meter('Reservas',S.reserves,'r')}<p class="small mute">Extrair mais gera exportação e royalties agora, esgota as jazidas e ataca o meio ambiente. Royalties: ${f0(S.royalty*100)}% da receita mineral.</p></div>
  <h2>Estatais</h2>
  ${S.companies.map(c=>`<div class="panel"><div class="row" style="justify-content:space-between"><div><b>${c.nome}</b><div class="small mute">${c.setor} · lucro ${c.lucro} bi/ano</div></div>
   ${c.priv?`<span class="chip y">Privada</span><button class="bad" data-act="estat" data-arg="${c.id}" ${S.treasury<Math.round(c.valor*1.3)?'disabled':''}>Estatizar (-${Math.round(c.valor*1.3)} bi)</button>`
   :`<span class="chip g">Estatal</span><button data-act="priv" data-arg="${c.id}">Privatizar (+${c.valor} bi)</button>`}</div></div>`).join('')}
  <h2>Evolução</h2><div class="panel"><p class="small mute" style="margin:0">PIB</p>${spark(S.pibHist)}<p class="small mute" style="margin:6px 0 0">Popularidade</p>${spark(S.popHist,'#58b88a')}</div>`;
}
function seatBar(){
  return `<div class="seats">${S.parties.map(p=>`<div style="width:${p.seats}%;background:${p.cor}" title="${p.sigla} ${p.seats}">${p.seats>=6?p.sigla:''}</div>`).join('')}</div>`;
}
function viewCong(){
  const rg=R();const cs=coalSeats();
  const nome={presidencialismo:'Congresso Nacional',parlamentarismo:'Parlamento',ditadura:'Congresso de fachada',monarquia:'Conselho de Nobres',aristocracia:'Senado das Casas'}[S.regime];
  const c=canChange();
  return `<h2>${nome}</h2>${seatBar()}
  <p class="small"><b class="${cs>=rg.need?'up':'dn'}">Base aliada: ${cs} cadeiras</b> <span class="mute">· necessário: ${rg.need} de 100${govNote()}</span></p>
  <h2>Projetos desta sessão</h2>
  ${S.bills.map(b=>{const l=lawOf(b.id);const fc=forecast(b);const st={pend:'Em pauta',aprovado:'Aprovado',rejeitado:'Rejeitado',sancionado:'Virou lei',vetado:'Vetado',mp:'Medida provisória'}[b.status];
   const cls={pend:'y',aprovado:'g',rejeitado:'r',sancionado:'g',vetado:'r',mp:'y'}[b.status];
   return `<div class="panel ${b.status==='aprovado'?'hi':''}"><div class="row" style="justify-content:space-between"><b>${l.nome}</b><span class="chip ${cls}">${st}</span></div>
   <p class="small mute">${l.desc}</p>${b.status==='pend'&&typeof legendHtml==='function'?legendHtml(l.ef):''}<p class="small"><span class="tag">${ideoLabel(l.ideo)}</span>${b.status==='pend'||b.status==='rejeitado'?`<span class="mono">Previsão: <span class="up">${fc.y} sim</span> · ${fc.u} indecisos · <span class="dn">${100-fc.y-fc.u} não</span></span>`:`<span class="mono">${b.yes} votos a favor</span>`}</p>
   <div class="row">${b.status==='pend'?`<button class="pri" data-act="vote" data-arg="${b.id}">Pôr em votação</button>${billExtra(b)}`:''}
    ${b.status==='aprovado'?`<button class="ok" data-act="sign" data-arg="${b.id}">Sancionar</button><button class="bad" data-act="veto" data-arg="${b.id}">Vetar${b.yes>=(rg.ovr||67)&&rg.veto?' (derrubável)':''}</button>`:''}
    ${rg.decree&&(b.status==='pend'||b.status==='rejeitado')?`<button class="bad" data-act="decree" data-arg="${b.id}">${S.regime==='ditadura'?'Decretar (-pop.)':'Decreto real (-elite)'}</button>`:''}</div></div>`}).join('')}
  <h2>Bancadas</h2>
  ${S.parties.map(p=>{const d=DEMANDAS[p.dem];const cost=Math.round(p.seats*(1.1+p.ganancia/50));
   return `<div class="panel"><div class="party">${badge(p)}<div><div class="row" style="justify-content:space-between"><b>${p.sigla} <span class="mute small" style="font-weight:400">${p.seats} cadeiras</span></b>
   ${p.player?'<span class="chip y">Seu partido</span>':`<button class="${inCoal(p)?'ok':''}" style="padding:4px 10px;min-height:32px" data-act="coal" data-arg="${p.id}">${inCoal(p)?'Na base':'Fora da base'}</button>`}</div>
   <div class="small mute">${p.nome} · ${ideoLabel(p.ideo)}</div>
   ${p.player?'':`${meter('Relação',p.rel,p.rel<30?'r':'g')}<p class="small">Exige: ${d.t}.</p>
   <div class="row"><button data-act="demand" data-arg="${p.id}" ${S.treasury<d.custo?'disabled':''}>Atender (-${d.custo} bi)</button>
   <button class="bad" data-act="buy" data-arg="${p.id}" ${S.funds<cost||p.bought?'disabled':''}>${p.bought?'Comprado':`Comprar votos (-${cost} caixa)`}</button></div>`}</div></div></div>`}).join('')}
  ${pecBlock()}
  <h2>Mudar de regime</h2><div class="panel"><p class="small mute">Legal: coalizão de 67 cadeiras, elite acima de 70 ou povo acima de 70. Pela força: militares acima de 55 (custa popularidade e elite). Hoje: <b class="${c.legal?'up':'dn'}">via legal ${c.legal?'liberada':'bloqueada'}</b>, <b class="${c.force?'up':'dn'}">força ${c.force?'liberada':'bloqueada'}</b>.</p>
   ${Object.keys(REGIMES).filter(k=>k!==S.regime).map(k=>`<div class="row" style="margin:6px 0"><b style="min-width:120px">${REGIMES[k].nome}</b><button data-act="regime" data-arg="${k}" data-arg2="legal" ${c.legal?'':'disabled'}>Reforma</button><button class="bad" data-act="regime" data-arg="${k}" data-arg2="force" ${c.force?'':'disabled'}>Impor</button></div>`).join('')}</div>`;
}
function viewPartido(){
  const p=S.parties[0];const rg=R();
  const nextE=elecYears()?S.lastElection+elecYears():null;
  const axis=`<svg viewBox="0 0 400 70" role="img" aria-label="Posição dos partidos"><line x1="20" y1="40" x2="380" y2="40" stroke="#2b4650" stroke-width="2"/><text x="20" y="64" fill="#93a9a8" font-size="11" font-family="IBM Plex Mono,monospace">esquerda</text><text x="380" y="64" fill="#93a9a8" font-size="11" text-anchor="end" font-family="IBM Plex Mono,monospace">direita</text>${S.parties.map(q=>`<g transform="translate(${200+q.ideo*1.8},${q.player?22:40})"><circle r="${6+q.seats/5}" cy="${q.player?0:0}" fill="${q.cor}" opacity=".9" stroke="${q.player?'#fff':'none'}" stroke-width="2"/><text y="${q.player?-13:-12}" fill="#e9f0ec" font-size="10" text-anchor="middle" font-family="IBM Plex Mono,monospace">${q.sigla}</text></g>`).join('')}</svg>`;
  return `<h2>Seu partido</h2><div class="panel"><div class="party">${badge(p,44)}<div><b style="font-size:17px">${p.nome}</b><div class="small mute">${p.sigla} · ${ideoLabel(p.ideo)} · ${p.seats} cadeiras</div></div></div>
   <div class="grid2" style="margin-top:8px"><div class="kpi"><span>Caixa partidário</span><b>${f0(S.funds)} bi</b></div><div class="kpi"><span>Próxima eleição</span><b>${nextE?nextE:'Sem eleições'}</b></div></div>
   ${meter('Escândalo',S.scandal,'r')}
   <div class="row" style="margin-top:8px"><button data-act="campaign" ${S.funds<15?'disabled':''}>Campanha de rua (-15 caixa) ${S.camp?`· ${S.camp}x`:''}</button><button class="bad" data-act="diverge" ${S.treasury<20?'disabled':''}>Desviar do Tesouro (+18 caixa)</button></div>
   <p class="small mute">O caixa compra votos no Congresso. Desviar dinheiro público alimenta o escândalo, que derruba popularidade e arrisca uma operação policial.</p>
   ${rg.elec?`<div class="row"><button data-act="early">Convocar eleição antecipada</button></div>`:''}</div>
  ${viewIdeologia()}
  <h2>Mapa ideológico</h2><div class="panel">${axis}</div>
  <h2>Cadeiras</h2>${seatBar()}
  <div class="panel small">${S.parties.map(q=>`<div class="row" style="margin:3px 0">${badge(q,22)}<b>${q.sigla}</b><span class="mute" style="flex:1">${q.lema}</span><span class="mono">${q.seats}</span></div>`).join('')}</div>
  ${S.regime==='monarquia'?`<h2>Coroa</h2><div class="panel">Monarca com <b>${S.monarch.age}</b> anos · qualidade ${S.monarch.q}. ${S.monarch.age>=65?'Risco de sucessão.':''}</div>`:''}`;
}
function viewLog(){
  return `<h2>Diário de governo</h2><div class="log">${S.log.map(l=>`<p class="${l.c}"><span class="mono mute">${l.y}</span> ${l.t}</p>`).join('')}</div>`;
}
function viewModal(){
  const m=S.modals[0];if(!m)return '';
  let body='';
  if(m.kind==='rel')body=`<h2 style="margin-top:0">${m.titulo}</h2>${m.rows.map(([a,b,d])=>`<div class="row" style="justify-content:space-between;border-bottom:1px solid var(--line);padding:5px 0"><span>${a}</span><span class="mono">${b} ${dl(d,true)}</span></div>`).join('')}<div style="margin-top:12px"><button class="pri" data-act="close">Continuar</button></div>`;
  if(m.kind==='evento')body=`<div class="row" style="gap:12px">${glyph(m.ev.ic,54)}<h2 style="margin:0">${m.ev.t}</h2></div><p style="margin-top:10px">${m.ev.txt}</p>${m.ev.op.map((o,i)=>`<button style="width:100%;text-align:left;margin:4px 0" data-act="evento" data-arg="${i}">${o.t}${typeof legendHtml==='function'?legendHtml(o.f):''}</button>`).join('')}`;
  if(m.kind==='texto')body=`<div class="row" style="gap:12px">${glyph(m.ic,54)}<h2 style="margin:0">${m.titulo}</h2></div><p style="margin-top:10px">${m.txt}</p><button class="pri" data-act="close">Entendido</button>`;
  if(m.kind==='regime')body=`<div class="hero" style="margin-top:0">${scene(m.key)}</div><h2 style="margin-top:0">${m.titulo}</h2><p>${m.txt}</p><button class="pri" data-act="close">Continuar</button>`;
  if(m.kind==='eleicao')body=`<h2 style="margin-top:0">${m.titulo}</h2><p class="small mute">Resultado das urnas, cadeiras antes e depois.</p>${S.parties.map(p=>`<div class="row" style="margin:4px 0">${badge(p,24)}<b style="width:44px">${p.sigla}</b><div class="bar" style="flex:1"><div style="width:${p.seats}%;background:${p.cor}"></div></div><span class="mono small">${m.prev[p.id]} → ${p.seats}</span></div>`).join('')}<p class="${coalSeats()>=51?'up':'dn'}">Sua base: ${coalSeats()} cadeiras.</p><button class="pri" data-act="close">Continuar</button>`;
  if(m.kind==='apuracao')body=`<div id="apur">${apurHtml(m)}</div>`;
  if(m.kind==='fim'){
    const sc=Math.round(clamp(S.pib/1000*35,0,60)+S.pop*.3+Math.max(0,20-S.debt/S.pib*10)+(S.over?-20:15));
    const nota=sc>=80?'Estadista':sc>=60?'Governante competente':sc>=40?'Mediano':'Desastre nacional';
    body=`<h2 style="margin-top:0">${m.titulo}</h2>${m.txt?`<p>${m.txt}</p>`:''}<div class="panel"><div class="row" style="justify-content:space-between"><span>Legado</span><b class="mono" style="font-size:22px;color:var(--gold)">${sc} · ${nota}</b></div><p class="small mute">PIB ${f0(S.pib)} bi · popularidade ${f0(S.pop)}% · dívida ${f0(S.debt/S.pib*100)}% do PIB</p><p class="small">Regimes: ${S.hist.map(h=>`${REGIMES[h.r].nome} (${h.y})`).join(' → ')}</p></div><div class="row">${S.over?'':'<button class="pri" data-act="close">Continuar governando</button>'}<button data-act="restart">Novo jogo</button></div>`;
  }
  return `<div class="modal" role="dialog" aria-modal="true"><div><div class="body">${body}</div></div></div>`;
}
function viewMain(){
  const tabs=[['mapa','Mapa'],['eco','Economia'],['mundo','Mundo'],['poder','Poder'],['orc','Gabinete'],['povo','Povo'],['graf','Gráficos'],['cong','Congresso'],['partido','Partido']];
  const v={mapa:viewMapa,eco:viewEco,mundo:viewMundo,poder:viewPoder,orc:viewGab,povo:viewPovo,graf:viewGraf,cong:viewCong,partido:()=>viewPartido()+viewLog()}[S.tab]();
  return `${topbar()}${S.toast?`<div class="panel hi small" role="status">${S.toast}</div>`:''}${riscoHtml()}${v}${liveHtml()}<button class="pri endyear" data-act="end" ${S.over?'disabled':''}>Pular para o fim do ano</button>
  <nav class="bottom" aria-label="Seções"><div>${tabs.map(([k,n])=>`<button class="${S.tab===k?'on':''}" data-act="tab" data-arg="${k}">${n}</button>`).join('')}</div></nav>${viewModal()}`;
}
function render(){
  _rid++;const y=window.scrollY;
  $app.innerHTML=S?viewMain():viewSetup();
  if(S)S.toast='';
  window.scrollTo(0,y);
}
// ===== Telas novas: Orçamento, Povo, PEC =====
function ratioChip(r){
  const p=Math.round(r*100);
  if(r>1.15)return `<span class="chip g">Acima da demanda (${p}%)</span>`;
  if(r>=.97)return `<span class="chip g">Demanda atendida</span>`;
  if(r>=.8)return `<span class="chip y">Abaixo da demanda (${p}%)</span>`;
  return `<span class="chip r">Muito abaixo (${p}%)</span>`;
}
function viewOrc(){
  const p=project();const prim=primaryPct();const jur=p.interest/S.pib*100;const resto=Math.max(0,100-prim-jur);
  const segs=CATS.map(c=>({n:c.nome,v:S.budget[c.k],c:c.cor})).concat([{n:'Juros reais da dívida',v:jur,c:'#6b7580'},{n:'Resto da economia (setor privado)',v:resto,c:'#1d3a45'}]);
  const resultado=(p.rev-p.spend)/S.pib*100;
  return `<h2>Orçamento: 100% do PIB</h2>
  <p class="small mute">Cada barra define quanto do PIB vai para uma área, de 0% até o máximo. O que o governo não gasta fica com o setor privado. Tudo em valores reais, sem inflação.</p>
  <div class="seats" style="height:30px">${segs.map(s=>`<div style="width:${s.v}%;background:${s.c}" title="${s.n}: ${f2(s.v)}%"></div>`).join('')}</div>
  <div class="grid2 small" style="margin:6px 0">${segs.map(s=>`<div class="row" style="gap:6px;flex-wrap:nowrap"><span style="width:10px;height:10px;background:${s.c};border-radius:2px;flex:none"></span><span class="mute" style="flex:1">${s.n}</span><b class="mono">${f2(s.v)}%</b></div>`).join('')}</div>
  <div class="panel hi"><div class="grid2 mono small">
    <div>Despesa primária<br><b style="font-size:17px">${f2(prim)}%</b></div><div>Juros reais<br><b style="font-size:17px">${f2(jur)}%</b></div>
    <div>Receita<br><b style="font-size:17px">${f2(p.rev/S.pib*100)}%</b></div><div>Resultado nominal<br><b class="${resultado>=0?'up':'dn'}" style="font-size:17px">${resultado>=0?'+':''}${f2(resultado)}%</b></div></div>
   ${S.teto?`<p class="small" style="margin:8px 0 0"><span class="chip y">Teto de gastos: ${f1(S.teto)}% do PIB</span></p>`:''}
   <p class="small mute" style="margin:8px 0 0">Referência real: o Governo Central gastou 18,8% do PIB (primário) e arrecadou 18,3% em 2025, segundo o Tesouro Nacional.</p>
   <div class="row" style="margin-top:8px"><button data-act="budBase">Voltar ao padrão do Brasil</button></div></div>
  ${CATS.map(c=>{const v=S.budget[c.k],n=need(c.k),r=ratioOf(c.k),fl=S.floors[c.k];const ix=c.idx?S.idx[c.idx]:null;
   return `<div class="panel"><div class="row" style="justify-content:space-between"><b>${c.nome}</b><b class="mono" data-out>${f2(v)}% do PIB</b></div>
   <input type="range" min="0" max="${c.max}" step="0.05" value="${v}" data-range="bud:${c.k}" aria-label="${c.nome}">
   <div class="small mono mute">${f0(v*S.pib/100)} bi · demanda ${f2(n)}% (${f0(n*S.pib/100)} bi)</div>
   <div class="row" style="margin:6px 0">${ratioChip(r)}${fl?`<span class="chip ${v<fl?'r':''}">Piso constitucional ${f1(fl)}%</span>`:''}</div>
   ${ix!==null?meter('Qualidade do serviço',ix,ix<45?'r':'g'):''}
   <p class="small mute" style="margin:4px 0">${c.real}</p>
   ${r<.9?`<p class="small dn" style="margin:4px 0">${c.corte}</p>`:''}
   <div class="row"><button data-act="budNeed" data-arg="${c.k}">Atender a demanda</button><button class="bad" data-act="budZero" data-arg="${c.k}">Zerar</button></div></div>`}).join('')}`;
}
function pyramid(){
  const H=390,cx=200,gap=18,rh=(H-46)/18;
  const refM=BR22.map((v,i)=>v*SEXR[i]/(1+SEXR[i])),refF=BR22.map((v,i)=>v/(1+SEXR[i]));
  const mx=Math.max(...refM,...refF,...S.dem.m,...S.dem.f)*1.05,sc=(200-gap-16)/mx;
  let bars='',lab='',ptsM=[],ptsF=[];
  for(let i=0;i<18;i++){
    const y=H-24-(i+1)*rh,m=S.dem.m[i],f=S.dem.f[i],old=i>=13;
    bars+=`<rect x="${cx-gap-m*sc}" y="${y+1}" width="${m*sc}" height="${rh-2}" fill="${old?'#7fb6dc':'#4f9bc9'}"/><rect x="${cx+gap}" y="${y+1}" width="${f*sc}" height="${rh-2}" fill="${old?'#f0c46b':'#e3ab3c'}"/>`;
    lab+=`<text x="${cx}" y="${y+rh*.68}" text-anchor="middle" font-size="9.5" fill="#93a9a8" font-family="IBM Plex Mono,monospace">${AGES[i]}</text>`;
    ptsM.push(`${cx-gap-refM[i]*sc},${y+rh/2}`);ptsF.push(`${cx+gap+refF[i]*sc},${y+rh/2}`);
  }
  return `<svg viewBox="0 0 400 ${H}" role="img" aria-label="Pirâmide etária">
   <text x="${cx-gap-6}" y="14" text-anchor="end" font-size="12" fill="#4f9bc9" font-family="Big Shoulders Display,sans-serif" font-weight="800" letter-spacing="1">HOMENS</text>
   <text x="${cx+gap+6}" y="14" font-size="12" fill="#e3ab3c" font-family="Big Shoulders Display,sans-serif" font-weight="800" letter-spacing="1">MULHERES</text>
   ${bars}${lab}
   <polyline points="${ptsM.join(' ')}" fill="none" stroke="#e9f0ec" stroke-width="1.5" stroke-dasharray="3 3"/><polyline points="${ptsF.join(' ')}" fill="none" stroke="#e9f0ec" stroke-width="1.5" stroke-dasharray="3 3"/>
   <text x="200" y="${H-6}" text-anchor="middle" font-size="10" fill="#93a9a8" font-family="IBM Plex Mono,monospace">linha tracejada: Brasil, Censo 2022 · barras: Aurora hoje (milhões)</text></svg>`;
}
function viewPovo(){
  const st=demStats();const n=need('previd');
  const kp=(l,v,sub,c='')=>`<div class="kpi"><span>${l}</span><b class="${c}">${v}</b><i class="mute">${sub}</i></div>`;
  return `${viewRedes()}<h2>Povo de Aurora</h2>
  <div class="panel">${pyramid()}</div>
  <div class="kpis" style="grid-template-columns:repeat(auto-fit,minmax(130px,1fr))">
   ${kp('População',f1(st.tot)+' mi',sg(st.tot-S.demHist[Math.max(0,S.demHist.length-2)])+' no ano')}
   ${kp('Nascimentos',f0(S.births*1000)+' mil','Fecundidade '+f2(tfr()))}
   ${kp('Mortes',f0(S.deaths*1000)+' mil','no último ano')}
   ${kp('Por falta de serviços',f0(S.excess*1000)+' mil','mortes evitáveis',S.excess>.01?'dn':'up')}
   ${kp('Expectativa de vida',f1(st.e0)+' anos','Brasil: 76,4')}
   ${kp('Idade mediana',f1(st.med)+' anos','')}
   ${kp('Idosos (65+)',f1(st.s65*100)+'%','Brasil 2022: 10,9%')}
   ${kp('Razão de dependência',f1(st.dep*100)+'%','crianças e idosos por 100 em idade ativa')}
  </div>
  <h2>Reflexos no governo</h2>
  <div class="panel small">
   <p>A previdência exige hoje <b>${f2(n)}%</b> do PIB, contra 8,10% no começo. Você paga ${f2(S.budget.previd)}%.</p>
   <p>Força de trabalho (15 a 64 anos): <b class="${S.wfg>=0?'up':'dn'}">${sg(S.wfg)}% ao ano</b>. ${S.wfg<0?'A população em idade ativa está encolhendo e isso freia o PIB.':'Ainda cresce e ajuda o PIB.'}</p>
   <p class="mute">Com menos nascimentos e mais gente vivendo mais, a pirâmide estreita na base e alarga no topo. Saúde, previdência e assistência ficam mais caras, e educação mais barata.</p></div>
  <h2>Decisões demográficas</h2>
  <div class="panel"><div class="row"><button data-act="natal" ${S.treasury<12||S.reform.natal>=1.4?'disabled':''}>Incentivar natalidade (-12 bi)</button><button data-act="imig" ${S.reform.imig>=300?'disabled':''}>Atrair +60 mil imigrantes/ano</button></div>
   <p class="small mute">Fecundidade extra: ${sg((S.reform.natal-1)*100,0)}% · Imigração: ${f0(S.reform.imig)} mil por ano. Os efeitos aparecem em décadas.</p></div>
  ${povoFlow()}${povoCompare()}`;
}
const PEC_EX=['Elevar a idade mínima de aposentadoria','Fixar piso de 2% do PIB para a saúde','Criar teto de gastos para a despesa primária','Mandatos de 6 anos e fim da reeleição','Reforma administrativa do funcionalismo','Adotar o parlamentarismo','Tributar grandes fortunas','Abrir a imigração para jovens','Privatizar a Ferrovia Nacional'];
function pecBlock(){
  const e=S.pec;const done=S.pecYear===S.year;
  let a='';
  if(e){
    const f1v=forecast(pecBill(1)),f2v=forecast(pecBill(2));
    a=`<div class="panel hi"><h3 style="margin-top:0">Análise do texto</h3>
     ${e.provs.length?e.provs.map(p=>`<p class="small"><b>${p.t}</b> <span class="tag">${ideoLabel(p.ideo)}</span><br><span class="mute">${p.nota}</span>${typeof legendHtml==='function'?legendHtml(p.ef):''}</p>`).join(''):`<p class="small dn">Não identifiquei nenhuma mudança concreta. Descreva uma ação, como "elevar a idade mínima de aposentadoria", "piso de 2% do PIB para a saúde" ou "adotar o parlamentarismo".</p>`}
     ${e.provs.length?`<p class="small mono">Previsão: Câmara <b class="${f1v.y>=60?'up':'dn'}">${f1v.y} sim</b> (${f1v.u} indecisos) · Senado <b class="${f2v.y>=60?'up':'dn'}">${f2v.y} sim</b> (${f2v.u} indecisos). Mínimo: 60 de 100 em cada casa.${e.provs.length>1?' Emendas com várias mudanças perdem votos.':''}</p>`:''}
     ${e.status==='analisada'?`<div class="row"><button class="pri" data-act="pecVote" ${!e.provs.length||done?'disabled':''}>Protocolar e votar</button></div>${done?'<p class="small mute">Só uma PEC por ano.</p>':''}`:''}
     ${e.r1!==null?`<p class="small mono">Câmara: ${e.r1} votos ${e.r1>=60?'(aprovada)':'(rejeitada)'}${e.r2!==null?` · Senado: ${e.r2} votos ${e.r2>=60?'(aprovada)':'(rejeitada)'}`:''}</p>`:''}
     ${e.status==='promulgada'||e.status==='decretada'?`<p class="up"><b>PEC ${e.status}.</b> As mudanças já estão valendo.</p>`:''}
     ${e.status==='rejeitada'?`<p class="dn"><b>PEC rejeitada.</b></p>${(S.regime==='ditadura'||S.regime==='monarquia')?`<button class="bad" data-act="pecDecree">${S.regime==='ditadura'?'Impor por decreto (-popularidade)':'Impor por decreto real (-elite)'}</button>`:''}`:''}</div>`;
  }
  return `<h2>Emenda à Constituição (PEC)</h2>
  <div class="panel"><p class="small mute">Escreva sua ideia com suas palavras. O jogo lê o texto, mostra o que ela muda, estima o apoio de cada partido e leva a votação na Câmara e no Senado. Você compra votos e atende exigências como em qualquer projeto.</p>
   <label class="small mute" for="pectxt">Texto da PEC</label>
   <textarea id="pectxt" data-in="pec" rows="3" maxlength="400" placeholder="Ex.: Elevar a idade mínima de aposentadoria para 65 anos">${S.pecDraft}</textarea>
   <div class="pills">${PEC_EX.map((t,i)=>`<button data-act="pecEx" data-arg="${i}">${t}</button>`).join('')}</div>
   <div class="row"><button class="pri" data-act="pecAnalyze">Analisar PEC</button></div></div>${a}`;
}
// ===== Controles =====
const A={
  pickRegime:k=>{setup.regime=k},
  setupSet:(k,v)=>{setup[k]=v},
  setupPlat:k=>{const i=setup.plat.indexOf(k);if(i>=0)setup.plat.splice(i,1);else if(setup.plat.length<2)setup.plat.push(k);else{setup.plat.shift();setup.plat.push(k)}},
  start:()=>{newGame(setup.regime,{...setup,nome:setup.nome.trim(),sigla:setup.sigla.trim().toUpperCase()});window.scrollTo(0,0)},
  tab:k=>{S.tab=k;window.scrollTo(0,0)},
  mapMode:k=>{S.mapMode=k},
  selReg:k=>{S.sel=k},apTab:k=>{S.modals[0].tab=k},apSkip:()=>{S.modals[0].t=100;if(S.feed)postNews(`Eleição apurada: ${S.parties[0].sigla} elege ${S.parties[0].seats} cadeiras.`,0,'Eleição')},apFast:()=>{S.modals[0].fast=!S.modals[0].fast},selUF:k=>{S.uf=k||null},ufMode:k=>{S.ufMode=k},fedTake:(k,t)=>fedTake(k,t),fedGive:(k,t)=>fedGive(k,t),agrado:k=>agrado(k),
  cy:i=>{S.cy=+i},cyStep:d=>{const n=S.ser.years.length;S.cy=clamp(curY()+(+d),0,n-1)},cyLast:()=>{S.cy=-1},comicio:k=>comicioUF(k),
  invest:(k,t)=>investUF(k,t),
  amort:amortize,priv:k=>privatizar(k),estat:k=>estatizar(k),
  budNeed:k=>{pushUndo();setBudget(k,need(k))},budZero:k=>{pushUndo();setBudget(k,0)},budBase:resetReal,undo:undoLast,mtab:k=>{S.mtab=k},selC:k=>{S.selC=k},negociar:c=>negociar(c),undoYear,resetReal,
  pecAnalyze,pecVote,pecDecree,pecEx:i=>{S.pecDraft=PEC_EX[+i];S.pec=null},
  natal:()=>{if(S.treasury<12||S.reform.natal>=1.4)return;S.treasury-=12;S.reform.natal=Math.min(1.4,S.reform.natal+.1)},
  imig:()=>{S.reform.imig=Math.min(300,S.reform.imig+60);S.pop-=1.5},
  vote:k=>vote(k),sign:k=>sign(k),veto:k=>veto(k),decree:k=>decree(k),
  coal:k=>toggleCoal(k),demand:k=>demand(k),buy:k=>buy(k),
  campaign,diverge,
  early:()=>{if(S.modals.length)return;S.pop-=2;addLog('Você convocou eleição antecipada.','e');election(true)},
  regime:(k,h)=>changeRegime(k,h),
  end:endYear,
  close:()=>{const m=S.modals.shift();if(m&&m.kind==='fim'&&S.over)A.restart()},
  evento:i=>{const m=S.modals.shift();if(!m||m.kind!=='evento')return;const o=m.ev.op[+i],p0=S.pop;o.f();reactEvent(m.ev,o,S.pop-p0);addLog(`${m.ev.t}: ${o.t}.`,'e');clampAll()},
  restart:()=>{S=null;setup.regime=null;window.scrollTo(0,0)}
};
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-act]');if(!b||b.disabled)return;
  const fn=A[b.dataset.act];if(!fn)return;
  fn(b.dataset.arg,b.dataset.arg2);render();
});
document.addEventListener('keydown',e=>{
  if((e.key==='Enter'||e.key===' ')&&e.target.matches&&e.target.matches('path[data-act]')){e.preventDefault();e.target.dispatchEvent(new MouseEvent('click',{bubbles:true}))}
});
document.addEventListener('input',e=>{
  const t=e.target;
  if(t.dataset.in==='pec'){S.pecDraft=t.value;return}
  if(t.dataset.in){let v=t.value;if(t.dataset.in==='sigla'){v=v.toUpperCase();t.value=v}setup[t.dataset.in]=v;return}
  if(t.dataset.range&&/^(tx|tc|tp|cap|tgt):/.test(t.dataset.range)){const o=t.parentElement.querySelector('[data-out]');if(o)o.textContent=(t.dataset.pre||'')+(+t.value).toLocaleString('pt-BR',{maximumFractionDigits:2})+(t.dataset.suf||'');return}
  if(t.dataset.range&&t.dataset.range.startsWith('bud:')){const o=t.parentElement.querySelector('[data-out]');if(o)o.textContent=(+t.value).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2})+'% do PIB';return}
  if(t.dataset.range){const out=t.parentElement.querySelectorAll('[data-out]');
    const all=[...t.parentElement.querySelectorAll('input[data-range]')];const i=all.indexOf(t);
    if(out[i])out[i].textContent=(t.value+(t.dataset.range==='setupIdeo'?'':'%'))}
});
document.addEventListener('change',e=>{
  const t=e.target;
  if(t.dataset.sel){const[a,k]=t.dataset.sel.split(':');if(a==='swap'&&t.value)swapMinister(k,t.value);render();return}
  if(!t.dataset.range)return;
  if(/^(tx|tc|tp|cap|tgt):/.test(t.dataset.range)){pushUndo();const[ra,rk]=t.dataset.range.split(':');const old=ra==='tx'?S.tx[rk]:S.tr[ra][rk];setRange(ra,rk,+t.value);reactRange(ra,rk,old,+t.value)}
  else if(t.dataset.range.startsWith('bud:')){pushUndo();const bk=t.dataset.range.slice(4),old=S.budget[bk];setBudget(bk,+t.value);reactBudget(bk,old,S.budget[bk])}
  else if(t.dataset.range==='setupIdeo')setup.ideo=+t.value;else{pushUndo();const old=S[t.dataset.range];setVal(t.dataset.range,t.value);if(t.dataset.range==='mining')reactRange('mining','',old,+t.value)}
  render();
});
render();
// ===== Tempo corrido: dia a dia, mudança gradual e opção de pular o ano =====
const MESES=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
const MDAYS=[31,28,31,30,31,30,31,31,30,31,30,31],MSTART=MDAYS.reduce((a,d,i)=>{a.push((a[i]||0)+d);return a},[0]);
function dayInfo(day){let m=0;while(m<11&&day>=MSTART[m+1])m++;return{m,d:day-MSTART[m]+1}}
const dateStr=day=>{const x=dayInfo(clamp(day,0,364));return `${x.d} de ${MESES[x.m]} de ${S.year}`};
function seedRng(seed){let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296}}
function withSeed(seed,fn){const o=Math.random;Math.random=seedRng(seed);try{return fn()}finally{Math.random=o}}
// ----- projeção do fim do ano (simulação "a seco" de endYear num clone, com a mesma semente) -----
const PJ={k:null,v:null};
function pjKey(){
  // chave com o estado que de fato move o fim do ano, nos valores exatos:
  // arredondar caixa/população fazia a previsão nascer de uma base velha
  return JSON.stringify([S.year,S.seed,S.budget,S.tx,S.tariff,S.mining,S.royalty,S.tr&&[S.tr.tc,S.tr.tp,S.tr.cap,S.tr.tgt],
    S.companies.map(c=>[c.priv?1:0,Math.round(c.lucro*10)]),S.treasury,S.debt,S.pib,S.idx,S.ind,S.pop,S.elite,S.mil,
    S.scandal,S.cred,S.infl,S.unemp,S.growth,S.growthShock,S.funds,S.coalition,S.parties.map(p=>[p.seats,Math.round(p.rel),p.bought?1:0]),
    S.mins&&Object.keys(S.mins).map(k=>[S.mins[k].party,Math.round(S.mins[k].comp),Math.round(S.mins[k].satisf)]),
    S.arc,S.spendLimit,S.revPrev,S.reform,S.excess,S.reserves,S.exp,S.imp,S.cambio,S.wfg,S.caixaNeg||0,
    S.ufs.map(u=>[u.fed.saude,u.fed.educ,u.fed.seg,u.fed.infra,u.gov.party,Math.round(u.gov.aprov),Math.round(u.gov.rel)]),
    S.selic,S.bcAuto,S.regime,S.floors]);
}
function projection(){
  const k=pjKey();if(PJ.k===k&&PJ.v)return PJ.v;
  const orig=S;
  const c=JSON.parse(JSON.stringify(orig,(key,v)=>(key==='feed'||key==='live'||key==='log'||key==='undo'||key==='modals')?undefined:v));
  c.feed=null;c.live=[];c.log=[];c.undo=[];c.modals=[];c.sched=[];
  const keys=['pib','treasury','debt','infl','unemp','pop','growth','elite','mil','scandal'];
  let P=null;
  _rid++;S=c;
  try{withSeed(c.seed,()=>endYear());P={};keys.forEach(x=>P[x]=c[x]);P.year=c.year;P.bal=c.balance;P.rev=c.rev;P.spend=c.spend}
  catch(e){P=null}
  finally{S=orig;_rid++}
  if(!P){P={};keys.forEach(x=>P[x]=orig[x])}
  PJ.k=k;PJ.v=P;return P;
}
// valor mostrado: parte do valor atual e vai ao valor projetado do fim do ano
function dv(k){
  const P=projection(),f=S.day/365;let v=S[k]+(P[k]-S[k])*f;
  const dif=P[k]-S[k];
  if(Math.abs(dif)>0&&f<1){const h=Math.sin((S.day+1)*12.9898+k.length*78.233)*43758.5453;v+=((h-Math.floor(h))-.5)*Math.abs(dif)*.25*Math.sin(f*Math.PI)}
  return v;
}
// ----- agenda de acontecimentos do ano -----
function buildSched(){
  const q=[];
  if(Math.random()<.6)q.push({d:Math.floor(rnd(25,335)),t:'nat'});
  if(Math.random()<.2)q.push({d:Math.floor(rnd(25,335)),t:'nat'});
  const cand=[];S.ufs.forEach(u=>STE.forEach(e=>{const p=e.p(u);if(p>0)cand.push([u,e,p])}));
  let n=0;cand.sort(()=>Math.random()-.5).forEach(([u,e,p])=>{if(n<2&&Math.random()<p*1.6){n++;q.push({d:Math.floor(rnd(25,335)),t:'st',sig:u.sig,id:e.id})}});
  S.sched=q;
}
function initTime(){S.day=0;S.seed=Math.floor(Math.random()*2147483647);S.speed=0;S.dl={};S.tick='';buildSched()}
function closeYear(){
  withSeed(S.seed,()=>endYear());
  if(S.over)return;
  stfYear();
  S.day=0;S.seed=Math.floor(Math.random()*2147483647);S.dl={};PJ.k=null;buildSched();
}
// ----- um dia passa -----
function dailyPost(){
  if(!S.feed||!S.grp)return;
  if(Math.random()<.5){
    const u=pick(S.ufs),ks=[['sau','saude'],['edu','educ'],['seg','seg'],['infra','infra']].sort((a,b)=>Math.abs(u[b[0]]-55)-Math.abs(u[a[0]]-55))[0];
    if(S.dl['u'+u.sig]&&S.day-S.dl['u'+u.sig]<40)return;S.dl['u'+u.sig]=S.day;
    post(pick(['media','trab','vuln','com']),ks[1],u[ks[0]]<52?-1:1,{r:u,hit:.3});return;
  }
  const rank=GP.map(g=>({g,d:Math.abs(S.grp[g.k]-50)})).sort((a,b)=>b.d-a.d),g=rank[Math.floor(Math.random()*Math.min(4,rank.length))].g;
  const why=(S.grpWhy[g.k]||[])[0];if(!why)return;
  if(S.dl[g.k]&&S.day-S.dl[g.k]<25)return;S.dl[g.k]=S.day;
  post(g.k,why[0],why[1]<0?-1:1,{});
}
function monthBulletin(m){
  const infl=dv('infl'),un=dv('unemp'),tr=dv('treasury'),pop=dv('pop');
  S.tick=`Boletim de ${MESES[m]}: IPCA ${f1(infl/12*(1+Math.sin(m*2.1)*.25))}% no mês · desemprego ${f1(un)}% · caixa ${f0(tr)} bi · aprovação ${f0(pop)}%`;
}
function dayStep(){
  S.day++;const D=S.day,x=dayInfo(D);
  if(x.d===1)monthBulletin(x.m);
  if(Math.random()<.045)dailyPost();
  (S.sched||[]).filter(e=>e.d===D).forEach(e=>{
    if(e.t==='nat'){modal({kind:'evento',ev:pickEvent()})}
    else{const u=ufOf(e.sig),ev=STE.find(z=>z.id===e.id);if(u&&ev&&ev.p(u)>0)modal({kind:'evento',ev:ev.mk(u)})}
  });
  if(COPOM.includes(D))copom();
  if(D===277&&elecYears()&&S.year-S.lastElection>=elecYears())election(false);
  if((D===152||D===304)&&typeof stfSession==='function')stfSession();
  if(S.day>=365)closeYear();
}
function advance(n){
  const y=S.year;
  for(let i=0;i<n;i++){if(S.modals.length||S.over)break;dayStep();if(S.year!==y||S.day===0)break}
  const stop=S.modals.length||S.over||S.year!==y;
  if(stop){S.speed=0;render()}else updUI();
}
function skipYear(){
  const y=S.year;S.speed=0;
  for(let i=0;i<400;i++){if(S.modals.length||S.over||S.year!==y)break;dayStep()}
}
function updUI(){
  const t=document.querySelector('.top');if(t)t.outerHTML=topbar();
  const lv=document.querySelector('.live');const h=liveHtml();
  if(lv){if(h)lv.outerHTML=h;else lv.remove()}else if(h){const b=document.querySelector('.endyear');if(b)b.insertAdjacentHTML('beforebegin',h)}
}
A.speed=k=>{S.speed=+k};
A.end=skipYear;
A.stepDay=n=>{advance(+n)};
setInterval(()=>{
  if(!S||S.over||!S.speed||S.modals.length)return;
  advance(S.speed===1?1:S.speed===2?7:30);
},250);
// ----- interface -----
function clockHtml(){
  const sp=[[0,'❚❚'],[1,'▶'],[2,'▶▶'],[3,'▶▶▶']];
  return `<div id="clock" style="margin:6px 0 4px"><div class="row" style="justify-content:space-between;flex-wrap:nowrap;gap:8px"><b class="mono" style="font-size:14px;color:var(--gold)">${dateStr(S.day)}</b>
   <span class="row" style="gap:4px;flex-wrap:nowrap">${sp.map(([k,g])=>`<button data-act="speed" data-arg="${k}" aria-label="${['Pausar','1 dia por vez','1 semana por vez','1 mês por vez'][k]}" style="min-width:36px;min-height:30px;padding:2px 6px;font-size:11px;${S.speed===k?'background:var(--gold);color:#1a1405;border-color:var(--gold)':''}">${g}</button>`).join('')}</span></div>
   <div class="bar" style="margin:5px 0 2px;height:5px"><div style="width:${S.day/3.65}%"></div></div>
   ${S.tick?`<div class="small mute" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${S.tick}</div>`:`<div class="small mute">Dia ${S.day} de 365 · aperte ▶ para o tempo correr ou pule para o fim do ano</div>`}</div>`;
}
function topbar(){
  const p=project(),pib=dv('pib'),tr=dv('treasury'),debt=dv('debt'),infl=dv('infl'),un=dv('unemp'),pop=dv('pop');
  return `<div class="top"><div class="t1"><span class="brand">MANDATO</span><span><span class="chip y">${S.year}</span> <span class="chip">${R().nome}</span></span></div>
  ${clockHtml()}
  <div class="kpis">
   <div class="kpi"><span>PIB</span><b>${f0(pib)}</b><i class="${S.growth>=0?'up':'dn'}">${sg(S.growth)}% a.a.</i></div>
   <div class="kpi"><span>Caixa</span><b>${f0(tr)}</b><i class="${p.bal>=0?'up':'dn'}">${sg(p.bal,0)}/ano</i></div>
   <div class="kpi"><span>Dívida/PIB</span><b>${f0(debt/pib*100)}%</b><i class="mute">${f0(debt)} bi</i></div>
   <div class="kpi"><span>Inflação</span><b>${f1(infl)}%</b><i class="mute">Desemp. ${f1(un)}%</i></div>
   <div class="kpi"><span>Popular.</span><b>${f0(pop)}%</b><i class="mute">${f1(demStats().tot)} mi hab.</i></div></div></div>`;
}
// ===== Banco Central, câmbio e Supremo Tribunal Federal =====
// Selic inicial de 14,25% (aproximação do patamar de 2026; o Focus projeta ~13,75% para o fim do ano). Meta de inflação: 3%.
const SELIC0=14.25,COPOM=[27,76,125,167,209,258,307,342];
function initBC(){S.selic=SELIC0;S.cambio=1;S.bcAuto=true;S.bcLog=[]}
const bcTarget=()=>{
  const infl=dv('infl'),g=dv('growth'),dp=dv('debt')/dv('pib');
  return 9+1.5*(infl-3)+.4*(g-2)+(dp-.7)*5.5+(70-(S.cred??70))*.05+Math.min(2.5,Math.max(0,-dv('treasury'))/Math.max(1,dv('pib'))*14)+((S.caixaNeg||0)*.35);
};
const cambioR=()=>5.4*(S.cambio||1);
function copom(){
  const m=dayInfo(S.day).m;
  if(!S.bcAuto){S.tick=`Copom de ${MESES[m]}: Selic mantida em ${f1(S.selic).replace(',',',')}% por determinação do governo.`;return}
  const t=bcTarget(),gap=t-S.selic;
  const step=Math.abs(gap)<.2?0:clamp(Math.round(gap/.25)*.25,-.75,.75);
  S.selic=clamp(S.selic+step,2,25);
  const nm=(S.selic).toFixed(2).replace('.',',');
  S.tick=`Copom de ${MESES[m]}: ${step<0?'corta':step>0?'sobe':'mantém'} a Selic ${step?'em '+Math.abs(step).toFixed(2).replace('.',',')+' ponto para':'em'} ${nm}%.`;
  S.bcLog.unshift(`${MESES[m]} de ${S.year}: Selic ${nm}%`);if(S.bcLog.length>8)S.bcLog.pop();
  if(S.feed&&step)postNews(`Copom ${step<0?'corta':'sobe'} a Selic para ${nm}%. ${step<0?'Crédito deve ficar mais barato.':'Crédito deve encarecer.'}`,step<0?1:-1,'Mercado');
}
function bcEffects(){
  const dev=S.selic-SELIC0,t=9+1.5*(S.infl-3)+.4*(S.growth-2)+(S.debt/S.pib-.7)*8+(70-(S.cred??70))*.05;
  let dg=-dev*.10,di=-dev*.08;
  if(!S.bcAuto){
    const gap=t-S.selic;
    if(gap>2){S.cred=clamp((S.cred??70)-gap*.5,0,100);di+=gap*.12;S.elite-=gap*.25;if(S.feed)post('fin','cred',-1,{hit:2,txt:'Juros artificialmente baixos: o governo manda no Banco Central e a inflação vai pagar essa conta.'})}
    else if(gap<-2){dg-=(-gap-2)*.12;S.cred=clamp((S.cred??70)+.5,0,100)}
  }
  const cx0=S.cambio||1,tb=(S.exp-S.imp)/S.pib;
  const cx=clamp(cx0+(-(S.selic-SELIC0)*.006)+(S.debt/S.pib-.76)*.3+(70-(S.cred??70))*.003-tb*.4+rnd(-.04,.04)+(1-cx0)*.12,.7,1.9);
  S.cambio=cx;const pct=(cx/cx0-1)*100;
  di+=pct*.12;dg+=(cx-1)*.5;S.debt*=1+pct*.0004;
  return{dg,di};
}
function pressionarBC(){
  if(!S.bcAuto||S.pressY===S.year)return;S.pressY=S.year;
  S.cred=clamp((S.cred??70)-2,0,100);S.elite-=1.5;S.pop+=.5;
  if(Math.random()<.4){S.selic=clamp(S.selic-.5,2,25);addLog('Você pressionou o Banco Central e o Copom cortou a Selic em 0,50 ponto fora do script.','e')}
  else addLog('Você pressionou o Banco Central em público. O Copom ignorou e o mercado desconfiou.','bad');
  if(S.feed)post('fin','cred',-1,{hit:1.5,txt:'O governo pressionou o Banco Central a baixar juros. Péssimo sinal para a independência da instituição.'});
}
function viewBC(){
  const t=bcTarget(),infl=dv('infl'),real=S.selic-infl;
  return `<h2>Banco Central e câmbio</h2><div class="panel">
   <div class="grid2"><div class="kpi"><span>Selic</span><b>${S.selic.toFixed(2).replace('.',',')}%</b><i class="mute">juro real ${f1(real)}%</i></div><div class="kpi"><span>Dólar (aprox.)</span><b>R$ ${cambioR().toFixed(2).replace('.',',')}</b><i class="${S.cambio>1.05?'dn':S.cambio<.95?'up':'mute'}">${sg((S.cambio-1)*100)}% vs. base</i></div></div>
   <p class="small mute" style="margin:6px 0">Meta de inflação 3%. Hoje a inflação é ${f1(infl)}% e o Banco Central ${S.bcAuto?'é <b>autônomo</b>: o Copom decide sozinho (8 reuniões por ano). Juro de equilíbrio calculado: '+t.toFixed(1).replace('.',',')+'%.':'<b>obedece ao governo</b>. Você fixa a Selic, mas juros baixos demais com inflação alta derrubam a confiança e disparam o dólar.'}</p>
   ${S.bcAuto?`<div class="row"><button class="bad" data-act="pressBC" ${S.pressY===S.year?'disabled':''}>Pressionar por corte de juros</button></div><p class="small mute" style="margin:6px 0 0">Selic alta segura a inflação e o dólar, mas encarece a dívida (hoje cerca de ${f1(S.debt*(S.selic-SELIC0)*.005)} bi a mais ou a menos por ano) e freia o crescimento.</p>`
    :rng('selic','Selic',S.selic,2,25,.25,'%','Baixar estimula o crescimento e barateia a dívida, mas pressiona inflação e câmbio.')}
   ${S.bcLog.length?`<p class="small mute" style="margin:8px 0 0">${S.bcLog.slice(0,4).join(' · ')}</p>`:''}</div>`;
}
// ----- STF -----
const STFN=['Antônia Veloso','Renato Cavalcanti','Heloísa Prado','Mário Brandão','Cecília Guedes','Joaquim Barros','Lúcia Amaral','Paulo Rangel','Eliana Furtado','Sebastião Moura','Teresa Queiroz','Gustavo Lacerda','Adriana Pimentel','Augusto Sampaio'];
function initSTF(){
  const ids=[-62,-48,-35,-22,-8,0,10,22,38,52,64];
  S.stf={min:ids.map((x,i)=>({nome:STFN[i],ideo:x+Math.round(rnd(-6,6)),age:Math.round(rnd(54,73)),by:pick(['governo anterior','dois governos atrás','indicação antiga'])})),q:[],hist:[],hostil:0};
}
const stfAvg=()=>S.stf.min.reduce((a,m)=>a+m.ideo,0)/S.stf.min.length;
function numSnap(){
  const o={};['pop','elite','mil','scandal','treasury','infl','unemp','ind','royalty','mining','cred'].forEach(k=>o[k]=S[k]??0);
  Object.keys(S.idx).forEach(k=>o['i.'+k]=S.idx[k]);Object.keys(S.tx).forEach(k=>o['t.'+k]=S.tx[k]);Object.keys(S.budget).forEach(k=>o['b.'+k]=S.budget[k]);
  return o;
}
function numDiff(a){const b=numSnap(),d={};Object.keys(b).forEach(k=>{const x=b[k]-(a[k]??0);if(Math.abs(x)>1e-9)d[k]=x});return d}
function numRevert(d){
  Object.keys(d).forEach(k=>{
    if(k.startsWith('i.'))S.idx[k.slice(2)]-=d[k];else if(k.startsWith('t.'))S.tx[k.slice(2)]-=d[k];else if(k.startsWith('b.'))S.budget[k.slice(2)]=Math.max(0,S.budget[k.slice(2)]-d[k]);else S[k]-=d[k];
  });clampAll();
}
function stfChallenge(id,delta){
  const l=lawOf(id);if(!l||!S.stf)return;
  const p=.12+Math.abs(l.ideo)/260+(S.scandal>40?.08:0)+(S.stf.hostil||0)*.04;
  if(Math.random()<p){S.stf.q.push({id,nome:l.nome,ideo:l.ideo,delta,y:S.year});addLog(`Partidos de oposição acionaram o STF contra "${l.nome}".`,'e')}
}
function stfVotes(c){
  return S.stf.min.map(m=>{const pStrike=clamp((Math.abs(m.ideo-c.ideo)-30)/70,0,1)+(S.stf.hostil||0)*.02;return Math.random()<pStrike});
}
function stfSession(){
  const q=S.stf.q;S.stf.q=[];
  q.forEach(c=>{
    const v=stfVotes(c),n=v.filter(Boolean).length,struck=n>=6;
    S.stf.hist.unshift({y:S.year,nome:c.nome,struck,n});if(S.stf.hist.length>8)S.stf.hist.pop();
    if(struck){
      numRevert(c.delta);S.pop-=(c.ideo<0?-1:1)*0;
      const b=S.bills.find(b=>b.id===c.id);if(b)b.status='vetado';
      modal({kind:'texto',ic:'papel',titulo:'STF derruba a lei',txt:`Por ${n} votos a ${11-n}, o Supremo declarou inconstitucional "${c.nome}". Os efeitos da lei foram revertidos. ${c.ideo<0?'A direita comemora':'A esquerda comemora'} e você perde força política.`});
      S.elite+=c.ideo<0?1:-1;S.pop-=.5;if(S.feed)postNews(`STF derruba "${c.nome}" por ${n} votos a ${11-n}.`,-1,'STF');
    }else{
      modal({kind:'texto',ic:'papel',titulo:'STF valida a lei',txt:`O Supremo rejeitou a ação contra "${c.nome}" por ${11-n} votos a ${n}. A lei segue valendo.`});
      S.pop+=.3;
    }
  });
  if(S.scandal>45&&Math.random()<.5&&!S.modals.length){
    modal({kind:'evento',ev:{ic:'papel',t:'STF abre inquérito sobre aliados do governo',txt:'O Supremo mandou investigar o esquema de verbas e votos comprados. Os ministros esperam sua reação.',
      op:[{t:'Colaborar e entregar documentos',f:()=>{S.scandal=Math.max(0,S.scandal-10);S.pop+=1;S.elite-=2;S.stf.hostil=Math.max(0,(S.stf.hostil||0)-1)}},
          {t:'Atacar o tribunal e acusar ativismo',f:()=>{S.scandal+=4;S.stf.hostil=(S.stf.hostil||0)+2;S.pop-=1;ideoAct(2,'Atacou o STF',4)}}]}});
  }
}
function stfYear(){
  S.stf.min.forEach(m=>m.age++);
  const v=S.stf.min.findIndex(m=>m.age>=75||Math.random()<.03);
  if(v<0)return;
  const out=S.stf.min[v];
  modal({kind:'evento',ev:{ic:'livro',t:`Vaga no STF: ${out.nome} deixa o Supremo`,txt:`Você indica o novo ministro. O Senado precisa aprovar. Ministro hoje no ${ideoLabel(out.ideo).toLowerCase()}. O tribunal tem média ${ideoLabel(stfAvg()).toLowerCase()}.`,
    op:[{t:'Jurista progressista (esquerda)',f:()=>stfNom(v,-48,'progressista')},{t:'Jurista de centro, técnico',f:()=>stfNom(v,0,'técnico')},{t:'Jurista conservador (direita)',f:()=>stfNom(v,48,'conservador')},{t:'Aliado fiel ao seu partido',f:()=>stfNom(v,S.party.ideo,'aliado',1)}]}});
}
function stfNom(i,ideo,tipo,aliado){
  const rej=clamp(.45-coalSeats()/200+(aliado?.18:0)+S.scandal/300,.05,.7);
  if(Math.random()<rej){S.pop-=.5;S.cred=clamp((S.cred??70)-1,0,100);addLog(`O Senado rejeitou seu indicado ${tipo} ao STF. A vaga segue aberta e o indicado do próximo governo decide.`,'bad');S.stf.min[i]={nome:pick(STFN)+' (interino)',ideo:Math.round(rnd(-30,30)),age:68,by:'indicação interina'};return}
  S.stf.min[i]={nome:pick(STFN),ideo:Math.round(ideo+rnd(-8,8)),age:Math.round(rnd(50,62)),by:'seu governo'};
  if(aliado){S.scandal+=3;S.elite-=1}
  addLog(`Seu indicado ${tipo} foi aprovado pelo Senado e assumiu uma cadeira no STF.`,'e');
}
function viewSTF(){
  const st=S.stf,avg=stfAvg();
  return `<h2>Supremo Tribunal Federal</h2><div class="panel">
   <p class="small mute" style="margin:0 0 6px">Onze ministros julgam se suas leis são constitucionais. Quanto mais radical a lei e mais distante do tribunal, maior a chance de cair. Os efeitos da lei derrubada são desfeitos. A média do tribunal é <b>${ideoLabel(avg)}</b>.</p>
   ${st.min.map(m=>`<div class="row small" style="flex-wrap:nowrap;margin:2px 0"><span style="width:118px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${m.nome}</span><div class="bar" style="flex:1;position:relative"><div style="position:absolute;left:${(m.ideo+100)/2-1.5}%;width:3px;height:100%;background:${m.ideo<0?'#d9534f':'#4f9bc9'};border-radius:2px"></div></div><span class="mono mute" style="width:30px;text-align:right">${m.age}a</span></div>`).join('')}
   ${st.q.length?`<p class="small" style="margin:8px 0 0"><b class="dn">Em julgamento:</b> ${st.q.map(c=>c.nome).join('; ')}. Sessões em junho e outubro.</p>`:''}
   ${st.hist.length?`<p class="small mute" style="margin:6px 0 0">Últimas decisões: ${st.hist.slice(0,4).map(h=>`${h.nome} (${h.struck?'derrubada':'validada'})`).join(' · ')}</p>`:''}</div>`;
}
const _ve=viewEco;viewEco=()=>viewBC()+_ve();
const _vc=viewCong;viewCong=()=>_vc()+viewSTF();
A.pressBC=pressionarBC;
// ===== Catálogo de propostas: leis e PECs por área e vertente política; salvar e carregar =====
const AREAS={eco:'Economia e tributos',trab:'Trabalho e renda',prev:'Previdência e assistência',saude:'Saúde',educ:'Educação',seg:'Segurança e justiça',amb:'Meio ambiente e clima',agro:'Agro e terra',infra:'Infraestrutura e energia',pol:'Política e instituições',dir:'Direitos e costumes',ext:'Defesa e exterior',tec:'Ciência e tecnologia',fed:'Federação e cidades'};
const VERT={prog:'Progressista',socdem:'Social-democrata',desenv:'Desenvolvimentista',liberal:'Liberal',conserv:'Conservador',nacion:'Nacionalista',eco:'Ecologista',tecno:'Tecnocrata',popul:'Populista',autor:'Autoritário'};
const ufIn=(f,fn)=>S.ufs.filter(f).forEach(fn);
const poor=u=>u.reg==='norte'||u.reg==='nordeste';
// ----- projetos de lei (maioria simples) -----
const L2=[
 // economia e tributos
 {id:'ir7',nome:'Isenção do Imposto de Renda até R$ 7 mil',desc:'Amplia a faixa de isenção do IR. Alivia a classe média e tira receita do governo.',ideo:-35,area:'eco',tags:['socdem','popul'],ef:()=>{S.tx.exempt=clamp(S.tx.exempt+2,0,12);S.pop+=3;S.elite-=1}},
 {id:'seletivo',nome:'Imposto seletivo sobre cigarro, álcool e bebidas açucaradas',desc:'Taxa produtos que fazem mal à saúde. Arrecada mais, melhora a saúde pública e irrita a indústria.',ideo:-10,area:'eco',tags:['socdem','tecno'],ef:()=>{S.tx.com=clamp(S.tx.com+.6,0,20);S.idx.saude+=2;S.pop-=1;S.elite-=2}},
 {id:'cashback',nome:'Cashback de impostos para famílias de baixa renda',desc:'Devolve parte dos impostos do consumo aos mais pobres. Reduz a regressividade e custa caixa.',ideo:-40,area:'eco',tags:['socdem','popul'],ef:()=>{setBudget('assist',S.budget.assist+.2);S.pop+=3;S.elite-=1}},
 {id:'zfverde',nome:'Zona Franca Verde e incentivos ao Norte e Nordeste',desc:'Isenções para fábricas na Amazônia e no Nordeste. Gera emprego regional e custa 15 bi.',ideo:-5,area:'eco',tags:['desenv','nacion'],ef:()=>{S.treasury-=15;ufIn(poor,u=>{u.ind=clamp(u.ind+3,0,100);u.dev=clamp(u.dev+1.5,0,100);u.hum+=2});aggUF();S.pop+=1}},
 {id:'simples',nome:'Ampliação do Simples Nacional',desc:'Sobe o limite de faturamento do Simples. Pequenas empresas pagam menos e contratam.',ideo:20,area:'eco',tags:['liberal','popul'],ef:()=>{S.tx.com=clamp(S.tx.com-.5,0,20);S.tx.serv=clamp(S.tx.serv-.4,0,15);S.growthShock+=.2;S.pop+=1.5}},
 {id:'cripto',nome:'Marco regulatório de criptoativos e fintechs',desc:'Cria regras claras para o mercado digital. Atrai capital e exige fiscalização.',ideo:25,area:'eco',tags:['liberal','tecno'],ef:()=>{S.cred=clamp((S.cred??70)+2,0,100);S.elite+=2;S.growthShock+=.15}},
 {id:'antitruste',nome:'Lei antitruste mais dura',desc:'Limita fusões e abuso de poder econômico. Baixa preços, assusta grandes grupos.',ideo:-15,area:'eco',tags:['socdem','tecno'],ef:()=>{S.elite-=3;S.pop+=1.5;S.infl=Math.max(0,S.infl-.2)}},
 {id:'evasao',nome:'Combate à evasão fiscal e aos paraísos fiscais',desc:'Cruza dados bancários e pune remessas ilegais. Entra receita extra e a elite reclama.',ideo:-20,area:'eco',tags:['socdem','tecno'],ef:()=>{S.treasury+=14;S.elite-=3;S.scandal=Math.max(0,S.scandal-2)}},
 {id:'desonera',nome:'Desoneração da folha para setores que mais empregam',desc:'Corta encargos de setores intensivos em mão de obra. Segura emprego e tira receita da previdência.',ideo:30,area:'eco',tags:['liberal','desenv'],ef:()=>{S.tx.folha=clamp(S.tx.folha-3,5,40);S.elite+=3;S.pop+=1}},
 {id:'subcomb',nome:'Subsídio ao diesel e ao gás de cozinha',desc:'Segura o preço dos combustíveis por um ano. Alivia a inflação e custa 20 bi.',ideo:-20,area:'eco',tags:['popul','desenv'],ef:()=>{S.treasury-=20;S.infl=Math.max(0,S.infl-.6);S.pop+=3;S.cred=clamp((S.cred??70)-1,0,100)}},
 {id:'ancora',nome:'Lei de responsabilidade fiscal reforçada',desc:'Endurece as metas fiscais da União, dos estados e dos municípios. O mercado aplaude.',ideo:50,area:'eco',tags:['liberal','tecno'],ef:()=>{S.cred=clamp((S.cred??70)+5,0,100);S.elite+=4;S.pop-=2;ufIn(u=>true,u=>{u.fisc=clamp(u.fisc+2,0,100)})}},
 // trabalho e renda
 {id:'smreal',nome:'Valorização real do salário mínimo',desc:'O mínimo cresce acima da inflação. Renda e consumo sobem e a previdência fica mais cara.',ideo:-45,area:'trab',tags:['socdem','popul'],ef:()=>{S.pop+=4;S.infl+=.3;S.reform.prev=Math.max(-.25,S.reform.prev-.03);S.elite-=2}},
 {id:'refT2',nome:'Nova reforma trabalhista: mais flexibilização',desc:'Facilita contratos por hora e negociação individual. Gera vagas e reduz proteção.',ideo:55,area:'trab',tags:['liberal'],ef:()=>{S.unemp=Math.max(2,S.unemp-.4);S.pop-=3;S.elite+=4}},
 {id:'escala',nome:'Fim da escala 6x1 e jornada de 40 horas',desc:'Reduz a jornada sem cortar salário. O trabalhador agradece e as empresas pagam a conta.',ideo:-50,area:'trab',tags:['prog','socdem'],ef:()=>{S.pop+=5;S.elite-=5;S.unemp+=.2;S.growthShock-=.2}},
 {id:'apps',nome:'Regulação dos motoristas e entregadores de aplicativo',desc:'Garante renda mínima e previdência. Encarece as plataformas.',ideo:-20,area:'trab',tags:['socdem','prog'],ef:()=>{S.pop+=2;S.elite-=2;S.infl+=.1}},
 {id:'primeiro',nome:'Programa Primeiro Emprego',desc:'Subsidia a contratação de jovens. Baixa o desemprego jovem e custa 8 bi.',ideo:10,area:'trab',tags:['tecno','popul'],ef:()=>{S.treasury-=8;S.unemp=Math.max(2,S.unemp-.3);S.pop+=1.5}},
 {id:'sindical',nome:'Volta da contribuição sindical obrigatória',desc:'Devolve o imposto aos sindicatos. Fortalece a organização dos trabalhadores e irrita as empresas.',ideo:-45,area:'trab',tags:['socdem','prog'],ef:()=>{S.elite-=3;S.pop+=1;S.funds+=4}},
 // previdência e assistência
 {id:'bpc',nome:'Ampliação do Bolsa Família e do BPC',desc:'Mais famílias e idosos no programa. Reduz a pobreza e pesa no orçamento.',ideo:-50,area:'prev',tags:['socdem','popul'],ef:()=>{setBudget('assist',S.budget.assist+.3);S.pop+=4;S.elite-=2}},
 {id:'capitaliza',nome:'Previdência complementar obrigatória por capitalização',desc:'Cria contas individuais para os novos trabalhadores. Alivia o INSS no longo prazo e gera transição cara.',ideo:60,area:'prev',tags:['liberal'],ef:()=>{S.reform.prev=Math.min(.35,S.reform.prev+.08);S.pop-=3;S.elite+=5;S.treasury-=10}},
 {id:'rural',nome:'Aposentadoria rural e regras de transição suavizadas',desc:'Amortece reformas anteriores. Popular no campo e caro.',ideo:-35,area:'prev',tags:['socdem','popul'],ef:()=>{S.reform.prev=Math.max(-.25,S.reform.prev-.05);S.pop+=3;S.elite-=2}},
 {id:'tarifa0',nome:'Tarifa zero no transporte público das capitais',desc:'A União banca o transporte. Alivia a renda dos pobres e custa 18 bi.',ideo:-55,area:'prev',tags:['prog','socdem'],ef:()=>{S.treasury-=18;S.pop+=4;ufIn(u=>true,u=>{u.hum+=1.5})}},
 // saúde
 {id:'maismed',nome:'Mais Médicos para o interior',desc:'Leva profissionais a cidades sem atendimento. Melhora a saúde no interior, custa 10 bi.',ideo:-25,area:'saude',tags:['socdem','desenv'],ef:()=>{S.treasury-=10;S.idx.saude+=5;ufIn(u=>u.sau<60,u=>{u.sau=clamp(u.sau+3,0,100)});aggUF();S.pop+=2}},
 {id:'oss',nome:'Parcerias com organizações sociais na saúde',desc:'Entrega a gestão de hospitais ao setor privado sem fins lucrativos. Mais eficiência, menos controle público.',ideo:40,area:'saude',tags:['liberal','tecno'],ef:()=>{S.idx.saude+=3;S.treasury+=8;S.pop-=1.5;S.elite+=2}},
 {id:'vacina',nome:'Vacinação ampliada e produção nacional de vacinas',desc:'Investe em fábricas e campanhas. Protege contra surtos e custa 12 bi.',ideo:-15,area:'saude',tags:['socdem','tecno','nacion'],ef:()=>{S.treasury-=12;S.idx.saude+=5;S.pop+=1.5;S.ind+=.4}},
 {id:'planos',nome:'Teto de reajuste dos planos de saúde',desc:'Limita o aumento das mensalidades. Alivia as famílias e pressiona o setor.',ideo:-30,area:'saude',tags:['socdem','popul'],ef:()=>{S.elite-=2;S.pop+=2.5}},
 {id:'drogas',nome:'Descriminalização do porte de drogas para uso pessoal',desc:'Trata usuário como caso de saúde, não de polícia. Alivia presídios e divide o país.',ideo:-45,area:'saude',tags:['prog'],ef:()=>{S.idx.saude+=2;S.pop-=1.5;S.mil-=2;S.elite-=1}},
 // educação
 {id:'cotas',nome:'Renovação das cotas raciais e sociais nas universidades',desc:'Mantém a reserva de vagas. Amplia o acesso e gera polêmica.',ideo:-40,area:'educ',tags:['prog','socdem'],ef:()=>{S.idx.educ+=2;S.pop+=1;S.elite-=2}},
 {id:'civmil',nome:'Escolas cívico-militares',desc:'Leva a disciplina militar a escolas públicas. Agrada os militares e divide educadores.',ideo:50,area:'educ',tags:['conserv','autor'],ef:()=>{S.idx.educ+=1.5;S.mil+=3;S.pop-=1;S.treasury-=6}},
 {id:'alfab',nome:'Pacto nacional de alfabetização na idade certa',desc:'Metas, formação de professores e material para o 2º ano. Efeito duradouro.',ideo:-5,area:'educ',tags:['tecno','socdem'],ef:()=>{S.treasury-=8;S.idx.educ+=5;ufIn(u=>u.edu<62,u=>{u.edu=clamp(u.edu+3,0,100)});aggUF();S.pop+=1.5}},
 {id:'fies',nome:'Reforma do Fies e do Prouni',desc:'Refinancia dívidas estudantis e amplia bolsas em faculdades privadas.',ideo:-15,area:'educ',tags:['socdem','popul'],ef:()=>{S.treasury-=9;S.idx.educ+=2;S.pop+=2}},
 {id:'homeschool',nome:'Regulamentação do ensino domiciliar',desc:'Permite educação em casa com avaliações. Pauta cara aos conservadores.',ideo:60,area:'educ',tags:['conserv','liberal'],ef:()=>{S.pop-=.5;S.elite+=1;S.idx.educ-=1}},
 {id:'vouchers',nome:'Vale-escola: financiamento por aluno',desc:'O dinheiro segue o estudante para escola pública ou privada. Defendido por liberais, contestado pela esquerda.',ideo:55,area:'educ',tags:['liberal'],ef:()=>{S.idx.educ+=1;S.pop-=2;S.elite+=3}},
 // segurança e justiça
 {id:'anticrime',nome:'Pacote anticrime: penas mais duras',desc:'Endurece penas e regime de cumprimento. Agrada quem quer ordem e lota presídios.',ideo:60,area:'seg',tags:['conserv','autor'],ef:()=>{S.idx.seg+=6;S.mil+=4;S.pop+=.5;S.elite+=1}},
 {id:'cameras',nome:'Câmeras corporais em todas as polícias',desc:'Registra abordagens e reduz abusos. Custa 6 bi e desagrada a tropa.',ideo:-25,area:'seg',tags:['socdem','prog'],ef:()=>{S.treasury-=6;S.idx.seg+=2;S.mil-=2;S.pop+=1}},
 {id:'armas',nome:'Flexibilização do acesso a armas de fogo',desc:'Facilita a compra por cidadãos. Defendida por conservadores, preocupa a segurança.',ideo:65,area:'seg',tags:['conserv','liberal'],ef:()=>{S.idx.seg-=3;S.mil+=2;S.pop-=1;S.elite+=1}},
 {id:'desarma',nome:'Estatuto do Desarmamento mais rígido',desc:'Restringe a posse e o porte. Menos armas circulando e menos votos no interior.',ideo:-55,area:'seg',tags:['prog','socdem'],ef:()=>{S.idx.seg+=3;S.pop+=.5;S.elite-=1}},
 {id:'custodia',nome:'Audiência de custódia e mutirão carcerário',desc:'Libera presos provisórios sem julgamento. Desafoga presídios e gera críticas.',ideo:-40,area:'seg',tags:['prog'],ef:()=>{S.idx.seg-=1;S.pop-=1;S.treasury+=4}},
 {id:'lavagem',nome:'Lei contra o crime organizado e a lavagem de dinheiro',desc:'Dá poder para asfixiar financeiramente as facções.',ideo:20,area:'seg',tags:['tecno','conserv'],ef:()=>{S.idx.seg+=4;S.scandal=Math.max(0,S.scandal-4);S.elite-=1;ufIn(u=>u.seg<45,u=>{u.seg=clamp(u.seg+3,0,100)});aggUF()}},
 {id:'pffront',nome:'Polícia Federal de fronteira',desc:'Cria força permanente nas fronteiras para frear tráfico e contrabando. Custa 8 bi.',ideo:35,area:'seg',tags:['conserv','nacion'],ef:()=>{S.treasury-=8;S.idx.seg+=3;S.mil+=2}},
 // meio ambiente
 {id:'carbono',nome:'Mercado regulado de carbono',desc:'Empresas compram e vendem créditos de emissão. Gera receita e incentivo à floresta.',ideo:10,area:'amb',tags:['eco','liberal','tecno'],ef:()=>{S.idx.amb+=4;S.treasury+=6;S.elite+=1}},
 {id:'renov',nome:'Programa de transição energética',desc:'Subsidia energia eólica, solar e hidrogênio verde. Custa 14 bi e abre mercado externo.',ideo:-15,area:'amb',tags:['eco','desenv'],ef:()=>{S.treasury-=14;S.idx.amb+=5;S.idx.infra+=2;S.ind+=.6;S.cred=clamp((S.cred??70)+1,0,100)}},
 {id:'licenc',nome:'Licenciamento ambiental flexível',desc:'Acelera obras e projetos reduzindo exigências. Move o PIB e piora o meio ambiente.',ideo:55,area:'amb',tags:['liberal','desenv','conserv'],ef:()=>{S.idx.amb-=8;S.mining=clamp(S.mining+6,0,100);S.ind+=1;S.elite+=3;S.pop-=1}},
 {id:'moratoria',nome:'Moratória do desmatamento na cadeia da soja e da carne',desc:'Compradores só aceitam produto sem floresta derrubada. Ganha reputação e perde margem.',ideo:-35,area:'amb',tags:['eco','prog'],ef:()=>{S.idx.amb+=6;S.elite-=3;S.pop+=1;S.cred=clamp((S.cred??70)+1,0,100)}},
 // agro e terra
 {id:'agrariaL',nome:'Reforma agrária e assentamentos',desc:'Desapropria terras improdutivas. Reduz a concentração de terra e irrita os produtores.',ideo:-60,area:'agro',tags:['prog','socdem'],ef:()=>{S.elite-=6;S.pop+=2;S.treasury-=10;ufIn(u=>u.agro>50,u=>{u.hum-=3;u.gov.rel=clamp(u.gov.rel-3,0,100)})}},
 {id:'marcotemp',nome:'Marco temporal para terras indígenas',desc:'Só reconhece terras ocupadas em 1988. Abre espaço ao agro e fere povos tradicionais.',ideo:55,area:'agro',tags:['conserv','liberal'],ef:()=>{S.elite+=3;S.idx.amb-=5;S.pop-=1.5}},
 {id:'demarca',nome:'Demarcação de terras indígenas',desc:'Conclui processos pendentes. Protege floresta e povos, e enfrenta a bancada ruralista.',ideo:-50,area:'agro',tags:['eco','prog'],ef:()=>{S.idx.amb+=6;S.elite-=3;S.pop+=.5;ufIn(u=>u.agro>60,u=>{u.gov.rel=clamp(u.gov.rel-2,0,100)})}},
 {id:'planosafra',nome:'Plano Safra ampliado com crédito subsidiado',desc:'Mais crédito barato para produtores. Custa 20 bi.',ideo:15,area:'agro',tags:['desenv','liberal'],ef:()=>{S.treasury-=20;S.elite+=3;ufIn(u=>u.agro>60,u=>{u.dev=clamp(u.dev+.8,0,100);u.hum+=1.5});aggUF()}},
 {id:'seguroR',nome:'Seguro rural e fundo contra secas',desc:'Protege quem planta de quebras de safra. Evita colapso do campo em anos ruins.',ideo:-5,area:'agro',tags:['tecno','socdem'],ef:()=>{S.treasury-=9;S.pop+=1;S.elite+=1;S.wxEv=(S.wxEv||0)+.03}},
 // infraestrutura e energia
 {id:'ppp',nome:'Programa de concessões e PPPs em rodovias e portos',desc:'Passa obras e gestão à iniciativa privada. Melhora a logística sem gastar caixa agora.',ideo:45,area:'infra',tags:['liberal','tecno'],ef:()=>{S.idx.infra+=6;S.elite+=3;S.pop-=.5}},
 {id:'pac',nome:'PAC: obras federais em todas as regiões',desc:'Grande pacote de obras de rodovias, saneamento e habitação. Custa 25 bi.',ideo:-20,area:'infra',tags:['desenv','socdem'],ef:()=>{S.treasury-=25;S.idx.infra+=8;S.ind+=.5;S.pop+=2;ufIn(u=>u.infra<55,u=>{u.infra=clamp(u.infra+4,0,100);u.hum+=2});aggUF()}},
 {id:'nuclear',nome:'Programa nuclear civil: conclusão de Angra 3 e novas usinas',desc:'Energia firme e sem carbono. Obras caras e longas.',ideo:15,area:'infra',tags:['desenv','nacion','tecno'],ef:()=>{S.treasury-=15;S.idx.infra+=3;S.ind+=.4}},
 {id:'sanea',nome:'Universalização do saneamento básico',desc:'Metas de água e esgoto com participação privada. Beneficia a saúde de longo prazo.',ideo:25,area:'infra',tags:['liberal','socdem','tecno'],ef:()=>{S.idx.infra+=4;S.idx.saude+=3;S.treasury-=6;S.pop+=1}},
 {id:'tarenerg',nome:'Redução da tarifa de energia com subsídio',desc:'Barateia a conta de luz. Alivia a inflação e custa 12 bi.',ideo:-15,area:'infra',tags:['popul','desenv'],ef:()=>{S.treasury-=12;S.infl=Math.max(0,S.infl-.4);S.pop+=2.5}},
 // política e instituições
 {id:'fundoeleit',nome:'Fim do fundo eleitoral',desc:'Partidos se financiam sozinhos. O povo gosta, os partidos perdem dinheiro.',ideo:30,area:'pol',tags:['liberal','popul'],ef:()=>{S.pop+=2.5;S.funds=Math.max(0,S.funds-12);S.parties.forEach(p=>{if(!p.player)p.rel=clamp(p.rel-3,0,100)})}},
 {id:'fichal',nome:'Endurecimento da Ficha Limpa',desc:'Barra candidatos condenados por mais tempo. Reduz o clima de escândalo.',ideo:-5,area:'pol',tags:['tecno','republic'],ef:()=>{S.scandal=Math.max(0,S.scandal-8);S.pop+=2;S.parties.forEach(p=>{if(!p.player)p.rel=clamp(p.rel-2,0,100)})}},
 {id:'foro',nome:'Fim do foro privilegiado',desc:'Autoridades passam a ser julgadas na primeira instância. Agrada o povo e assusta o Congresso.',ideo:-5,area:'pol',tags:['popul','tecno'],ef:()=>{S.scandal=Math.max(0,S.scandal-6);S.pop+=3;S.parties.forEach(p=>{if(!p.player)p.rel=clamp(p.rel-3,0,100)})}},
 {id:'transpar',nome:'Transparência radical das emendas parlamentares',desc:'Publica quem pediu cada verba. Fecha caminhos de corrupção e complica negociações.',ideo:-5,area:'pol',tags:['tecno','republic'],ef:()=>{S.scandal=Math.max(0,S.scandal-8);S.pop+=1.5;S.parties.forEach(p=>{if(!p.player)p.rel=clamp(p.rel-3,0,100)})}},
 {id:'votofac',nome:'Fim do voto obrigatório',desc:'Vota só quem quiser. Reduz o comparecimento e muda o perfil do eleitorado.',ideo:40,area:'pol',tags:['liberal'],ef:()=>{S.pop-=.5;S.elite+=2}},
 {id:'mandatostf',nome:'Mandato fixo de 11 anos para ministros do STF',desc:'Acaba com a vitaliciedade e renova o tribunal com regularidade.',ideo:0,area:'pol',tags:['tecno','republic'],ef:()=>{if(S.stf){S.stf.hostil=0;S.stf.min.forEach(m=>{if(m.age>=70)m.age=75})}S.pop+=.5}},
 // direitos e costumes
 {id:'aborto',nome:'Descriminalização do aborto até 12 semanas',desc:'Tira a interrupção da gestação do Código Penal no início da gravidez. Um dos temas mais divisivos do país.',ideo:-75,area:'dir',tags:['prog'],ef:()=>{S.idx.saude+=2;S.pop-=3;S.elite-=3}},
 {id:'igualsal',nome:'Igualdade salarial entre homens e mulheres',desc:'Multa empresas que pagam menos a mulheres na mesma função.',ideo:-35,area:'dir',tags:['prog','socdem'],ef:()=>{S.pop+=2.5;S.elite-=2}},
 {id:'igualrac',nome:'Estatuto da igualdade racial ampliado',desc:'Metas de contratação e combate ao racismo institucional.',ideo:-45,area:'dir',tags:['prog'],ef:()=>{S.pop+=1.5;S.elite-=2}},
 {id:'escolasp',nome:'Escola sem partido',desc:'Proíbe o que chamam de doutrinação em sala. Apoia conservadores e inquieta professores.',ideo:60,area:'dir',tags:['conserv'],ef:()=>{S.pop-=1;S.elite+=1;S.idx.educ-=1}},
 {id:'liberdadeR',nome:'Estatuto da liberdade religiosa e de consciência',desc:'Protege cultos e objeção de consciência. Pauta de evangélicos e católicos.',ideo:40,area:'dir',tags:['conserv'],ef:()=>{S.pop+=.5;S.elite+=1}},
 // defesa e exterior
 {id:'defesaR',nome:'Reequipamento das Forças Armadas',desc:'Modernização de navios, caças e blindados. Agrada os quartéis e custa caro.',ideo:45,area:'ext',tags:['nacion','conserv'],ef:()=>{setBudget('def',S.budget.def+.2);S.mil+=6;S.ind+=.4}},
 {id:'servmil',nome:'Serviço militar obrigatório ampliado',desc:'Aumenta o contingente e a disciplina. Gera custo e desgaste entre jovens.',ideo:55,area:'ext',tags:['autor','nacion'],ef:()=>{S.mil+=4;S.pop-=2;S.treasury-=5}},
 {id:'mercosulUE',nome:'Acordo comercial Mercosul-União Europeia',desc:'Reduz tarifas dos dois lados. Abre mercados ao agro e expõe a indústria.',ideo:20,area:'ext',tags:['liberal'],ef:()=>{S.tariff=Math.max(0,S.tariff-2);S.elite+=3;S.ind-=.5}},
 {id:'protec',nome:'Proteção tarifária à indústria nacional',desc:'Sobe a tarifa de importação para defender fábricas locais. Pode atrair retaliação.',ideo:-10,area:'ext',tags:['nacion','desenv'],ef:()=>{S.tariff=Math.min(40,S.tariff+4);S.ind+=1.2;S.infl+=.2;S.elite-=1}},
 {id:'abertura',nome:'Abertura comercial unilateral',desc:'Corta tarifas de importação sem esperar acordo. Preços caem e a indústria sofre.',ideo:60,area:'ext',tags:['liberal'],ef:()=>{S.tariff=Math.max(0,S.tariff-5);S.elite+=4;S.ind-=1.5;S.infl=Math.max(0,S.infl-.3)}},
 // ciência e tecnologia
 {id:'iaMarco',nome:'Marco legal da inteligência artificial',desc:'Regras de uso, transparência e responsabilidade. Equilibra inovação e direitos.',ideo:5,area:'tec',tags:['tecno','socdem'],ef:()=>{S.cred=clamp((S.cred??70)+1,0,100);S.ind+=.3;S.elite+=1}},
 {id:'bigtechs',nome:'Regulação das big techs e das redes sociais',desc:'Obriga plataformas a combater desinformação. Divide opinião sobre liberdade de expressão.',ideo:-25,area:'tec',tags:['socdem','prog'],ef:()=>{S.elite-=3;S.scandal=Math.max(0,S.scandal-2);S.pop+=.5}},
 {id:'banda',nome:'Internet banda larga em escolas e no campo',desc:'Conecta escolas e propriedades rurais. Custa 10 bi.',ideo:-10,area:'tec',tags:['desenv','socdem'],ef:()=>{S.treasury-=10;S.idx.infra+=3;S.idx.educ+=2;S.pop+=1}},
 {id:'semicond',nome:'Política nacional de semicondutores',desc:'Atrai fábricas de chips e forma engenheiros. Custa 12 bi.',ideo:5,area:'tec',tags:['desenv','nacion','tecno'],ef:()=>{S.treasury-=12;S.ind+=1.5;S.idx.maq+=3}},
 // federação e cidades
 {id:'propag',nome:'Renegociação das dívidas dos estados',desc:'Alonga as dívidas com a União em troca de ajuste. Socorre governadores endividados.',ideo:0,area:'fed',tags:['tecno'],ef:()=>{S.treasury-=8;ufIn(u=>u.fisc<50,u=>{u.fisc=clamp(u.fisc+10,0,100);u.gov.rel=clamp(u.gov.rel+5,0,100)})}},
 {id:'fpe',nome:'Reforma do Fundo de Participação dos Estados',desc:'Redistribui mais verba para os estados pobres. Ricos reclamam.',ideo:-25,area:'fed',tags:['socdem','desenv'],ef:()=>{ufIn(poor,u=>{u.fisc=clamp(u.fisc+6,0,100);u.gov.rel=clamp(u.gov.rel+3,0,100)});ufIn(u=>!poor(u)&&u.pibS>.04,u=>{u.fisc=clamp(u.fisc-4,0,100);u.gov.rel=clamp(u.gov.rel-4,0,100)})}},
 {id:'metropoles',nome:'Fundo das regiões metropolitanas',desc:'Financia transporte e saneamento integrados nas grandes cidades. Custa 15 bi.',ideo:-10,area:'fed',tags:['socdem','tecno'],ef:()=>{S.treasury-=15;ufIn(u=>u.pop>6,u=>{u.infra=clamp(u.infra+3,0,100);u.hum+=2});aggUF();S.pop+=1.5}}
];
const OLDAREA={trib:['eco',['socdem','prog']],priv:['eco',['liberal']],piso:['trab',['socdem','popul']],seg:['seg',['conserv','autor']],subs:['eco',['desenv','nacion']],roy:['amb',['nacion','socdem']],bc:['eco',['socdem','popul']],amb:['amb',['eco','prog']],anis:['eco',['liberal','popul']],edu:['educ',['socdem']],emp:['eco',['liberal']],voto:['pol',['tecno']]};
L2.forEach(l=>{l.tags=(l.tags||[]).map(t=>t==='republic'?'tecno':t)});
LEIS.forEach(l=>{const o=OLDAREA[l.id];if(o){l.area=o[0];l.tags=o[1]}});
LEIS.push(...L2);
// ----- sorteio de projetos: partidos propõem a pauta conforme sua ideologia -----
function drawBills(){
  S.sent=0;
  const cur=new Set(S.recent),ps=S.parties.filter(p=>!p.player),a=[],usedArea=new Set();
  for(let k=0;k<40&&a.length<3;k++){
    const p=ps[Math.floor(Math.random()*ps.length)];
    const pool=LEIS.filter(l=>!cur.has(l.id)&&!a.some(x=>x.l.id===l.id)&&Math.abs(l.ideo-p.ideo)<=55&&!usedArea.has(l.area));
    if(!pool.length)continue;
    const l=pool[Math.floor(Math.random()*pool.length)];a.push({l,by:p.id});usedArea.add(l.area);
  }
  S.bills=a.map(x=>({id:x.l.id,status:'pend',by:x.by}));
  S.recent=[...S.recent,...a.map(x=>x.l.id)].slice(-20);
  S.parties.forEach(p=>{p.bought=false;S.bills.forEach(b=>{p.noise[b.id]=rnd(-9,9)})});
}
function proposeBill(id){
  if((S.sent||0)>=3){S.toast='O governo só pode enviar 3 projetos por ano.';return}
  if(S.bills.some(b=>b.id===id))return;
  S.bills.push({id,status:'pend',by:'p0'});S.parties.forEach(p=>{p.noise[id]=rnd(-9,9)});
  S.sent=(S.sent||0)+1;S.recent=[...S.recent,id].slice(-20);addLog(`Seu governo enviou ao Congresso: "${lawOf(id).nome}".`,'e');
}
// ----- PECs (emendas constitucionais) por tema -----
const PECCAT=[
 {id:'iva',nome:'Reforma tributária do consumo: IVA único',ex:'Criar um IVA único e unificar impostos sobre o consumo',rx:/\biva\b|imposto unico|unificar impostos/,ideo:10,area:'eco',tags:['tecno','liberal'],nota:'Simplifica a tributação do consumo e dá ganho de crescimento.',ef:()=>{S.growthShock+=.6;S.tx.com=clamp(S.tx.com-.5,0,20);S.elite+=2;S.cred=clamp((S.cred??70)+2,0,100)}},
 {id:'segpub',nome:'PEC da Segurança Pública: sistema único',ex:'Criar o sistema único de segurança pública e unificar o comando das policias',rx:/seguranca publica|\bsusp\b|policia unica|unificar (as )?policias/,ideo:30,area:'seg',tags:['conserv','tecno'],nota:'A União ganha comando sobre as polícias e os governadores perdem autonomia.',ef:()=>{S.idx.seg+=6;ufIn(u=>true,u=>{u.gov.rel=clamp(u.gov.rel-4,0,100);u.seg=clamp(u.seg+3,0,100)});aggUF();S.mil+=2}},
 {id:'distrital',nome:'Voto distrital misto',ex:'Adotar o voto distrital misto nas eleições',rx:/distrital/,ideo:10,area:'pol',tags:['tecno','liberal'],nota:'Aproxima eleitores de seus representantes e enfraquece partidos pequenos.',ef:()=>{S.scandal=Math.max(0,S.scandal-3);S.pop+=1}},
 {id:'mand_stf',nome:'Mandato de 11 anos para ministros do STF',ex:'Instituir mandato fixo de 11 anos para ministros do STF',rx:/mandato.*(stf|supremo)|(stf|supremo).*mandato/,ideo:0,area:'pol',tags:['tecno'],nota:'Renova o tribunal com regularidade e reduz o peso das indicações vitalícias.',ef:()=>{if(S.stf){S.stf.hostil=0;S.stf.min.forEach(m=>{if(m.age>=70)m.age=75})}S.pop+=.5}},
 {id:'lim_stf',nome:'Limitar decisões individuais de ministros do STF',ex:'Limitar as decisões monocráticas do STF',rx:/monocratic|limitar.*(stf|supremo)|poder do (stf|supremo)/,ideo:35,area:'pol',tags:['conserv','autor'],nota:'Reduz o poder do tribunal de barrar suas políticas.',ef:()=>{if(S.stf)S.stf.hostil=Math.max(0,(S.stf.hostil||0)-1);S.elite+=1;S.pop-=.5}},
 {id:'amp_stf',nome:'Ampliar o STF de 11 para 15 ministros',ex:'Ampliar o STF para 15 ministros',rx:/ampliar.*(stf|supremo)|aumentar.*(numero de )?ministros|novos ministros/,ideo:55,area:'pol',tags:['autor','popul'],nota:'Você nomeia quatro ministros alinhados, mas isso é visto como aparelhamento do tribunal.',ef:()=>{if(S.stf){for(let i=0;i<4;i++)S.stf.min.push({nome:pick(STFN)+' (nomeado)',ideo:Math.round(S.party.ideo+rnd(-12,12)),age:Math.round(rnd(48,58)),by:'seu governo'})}S.cred=clamp((S.cred??70)-4,0,100);S.pop-=2;S.scandal+=3}},
 {id:'plebi',nome:'Democracia direta: plebiscitos e iniciativa popular',ex:'Instituir plebiscitos e iniciativa popular de leis',rx:/plebiscit|referend|democracia direta|iniciativa popular/,ideo:-5,area:'pol',tags:['popul','prog'],nota:'Dá poder ao eleitor e tira poder dos partidos.',ef:()=>{S.pop+=2;S.elite-=1;S.parties.forEach(p=>{if(!p.player)p.rel=clamp(p.rel-2,0,100)})}},
 {id:'votofac2',nome:'Voto facultativo',ex:'Instituir o voto facultativo',rx:/voto facultativ|fim do voto obrigat/,ideo:35,area:'pol',tags:['liberal'],nota:'Reduz o comparecimento.',ef:()=>{S.pop-=.5;S.elite+=2}},
 {id:'barreira',nome:'Cláusula de barreira e fim das coligações',ex:'Instituir cláusula de barreira e fidelidade partidária',rx:/clausula de barreira|fim das coligac|fidelidade partidaria/,ideo:15,area:'pol',tags:['tecno'],nota:'Enxuga os partidos e reduz a barganha, mas também reduz a pluralidade.',ef:()=>{S.scandal=Math.max(0,S.scandal-3);S.pop+=1;S.parties.forEach(p=>{if(!p.player&&p.seats<12)p.rel=clamp(p.rel-6,0,100)})}},
 {id:'emendas',nome:'Fim das emendas de relator e do orçamento secreto',ex:'Extinguir as emendas de relator e o orçamento secreto',rx:/orcamento secreto|emendas? de relator|emendas? impositiv/,ideo:-10,area:'pol',tags:['tecno','popul'],nota:'Corta uma das moedas de troca do Congresso. O clima de escândalo cai e as bancadas ficam hostis.',ef:()=>{S.scandal=Math.max(0,S.scandal-10);S.pop+=2;S.parties.forEach(p=>{if(!p.player)p.rel=clamp(p.rel-5,0,100)})}},
 {id:'supersal',nome:'Fim dos supersalários e penduricalhos',ex:'Acabar com os supersalários e penduricalhos no serviço público',rx:/supersalari|teto salarial|penduricalh/,ideo:10,area:'pol',tags:['tecno','popul'],nota:'Impõe o teto remuneratório a todas as carreiras.',ef:()=>{S.reform.adm=Math.min(.3,S.reform.adm+.04);S.pop+=2;S.scandal=Math.max(0,S.scandal-2);S.elite-=1}},
 {id:'segunda',nome:'Prisão após condenação em segunda instância',ex:'Permitir a prisão após condenação em segunda instância',rx:/segunda instancia|prisao apos/,ideo:40,area:'seg',tags:['conserv','popul'],nota:'Acelera punições e reduz a impunidade de quem tem recursos.',ef:()=>{S.idx.seg+=3;S.scandal=Math.max(0,S.scandal-4);S.pop+=1}},
 {id:'maiorid',nome:'Redução da maioridade penal para 16 anos',ex:'Reduzir a maioridade penal para 16 anos',rx:/maioridade penal/,ideo:65,area:'seg',tags:['conserv','autor'],nota:'Muito popular, muito contestada por especialistas.',ef:()=>{S.idx.seg+=2;S.mil+=2;S.pop+=2;S.elite-=1}},
 {id:'pena_morte',nome:'Prisão perpétua e pena de morte para crimes hediondos',ex:'Instituir prisão perpétua e pena de morte para crimes hediondos',rx:/pena de morte|prisao perpetua|perpetua/,ideo:85,area:'seg',tags:['autor'],nota:'Choca o mercado externo e agrada parte do eleitorado.',ef:()=>{S.cred=clamp((S.cred??70)-3,0,100);S.mil+=4;S.pop+=1;S.elite-=3}},
 {id:'fundeb',nome:'Fundeb permanente e ampliado',ex:'Tornar o Fundeb permanente e ampliar a verba da educação básica',rx:/fundeb|educacao basica/,ideo:-20,area:'educ',tags:['socdem'],nota:'Garante financiamento estável para escolas.',ef:()=>{setBudget('educ',S.budget.educ+.2);S.floors.educ=Math.max(S.floors.educ||0,S.budget.educ);S.pop+=1.5}},
 {id:'rbu',nome:'Renda básica universal',ex:'Instituir a renda básica universal',rx:/renda basica|renda universal|\brbu\b/,ideo:-70,area:'prev',tags:['prog','socdem','popul'],nota:'Pagamento a todos os cidadãos. Reduz a pobreza e é muito caro.',ef:()=>{setBudget('assist',S.budget.assist+1.2);S.pop+=6;S.elite-=4;S.infl+=.4}},
 {id:'ir_neg',nome:'Imposto de renda negativo no lugar dos programas sociais',ex:'Criar imposto de renda negativo e substituir programas sociais',rx:/imposto de renda negativ|imposto negativ|renda negativa/,ideo:30,area:'prev',tags:['liberal','tecno'],nota:'Versão liberal da renda mínima: menos burocracia e menos intervenção.',ef:()=>{setBudget('assist',S.budget.assist+.3);S.reform.adm=Math.min(.3,S.reform.adm+.05);S.elite+=2;S.pop+=1}},
 {id:'priv_esp',nome:'Fim de aposentadorias especiais e privilégios',ex:'Acabar com aposentadorias especiais e privilégios de categorias',rx:/aposentadorias? especia|privilegios/,ideo:20,area:'prev',tags:['tecno','liberal'],nota:'Iguala regras e economiza com o tempo. Gera protestos de categorias.',ef:()=>{S.reform.prev=Math.min(.35,S.reform.prev+.05);S.mil-=3;S.pop-=1.5;S.elite+=1}},
 {id:'def2',nome:'Piso constitucional de 2% do PIB para a defesa',ex:'Fixar piso de 2% do PIB para a defesa',rx:/piso.*defesa|defesa.*(piso|2 ?%)/,ideo:55,area:'ext',tags:['nacion','conserv'],nota:'Vincula verba às Forças Armadas.',ef:()=>{S.floors.def=2;if(S.budget.def<2)setBudget('def',2);S.mil+=8;S.pop-=1}},
 {id:'div_est',nome:'Federalização das dívidas dos estados',ex:'Federalizar as dívidas dos estados',rx:/divida dos estados|dividas estaduais|federalizar.*divida/,ideo:0,area:'fed',tags:['tecno'],nota:'A União assume parte dos passivos dos governadores em troca de ajuste.',ef:()=>{S.treasury-=15;ufIn(u=>true,u=>{u.fisc=clamp(u.fisc+8,0,100);u.gov.rel=clamp(u.gov.rel+4,0,100)});S.debt+=10}},
 {id:'fpm',nome:'Mais recursos para os municípios (FPM)',ex:'Ampliar o FPM e os repasses aos municípios',rx:/\bfpm\b|municipalis|repasses? aos municipios|recursos.*municipios/,ideo:-10,area:'fed',tags:['socdem','popul'],nota:'Fortalece prefeitos e cidades pequenas.',ef:()=>{S.treasury-=10;ufIn(u=>true,u=>{u.dev=clamp(u.dev+.5,0,100);u.hum+=1});aggUF();S.pop+=1}},
 {id:'estado_min',nome:'Estado mínimo: privatizar tudo e cortar despesas',ex:'Reduzir o tamanho do Estado e privatizar todas as estatais',rx:/estado minimo|privatizar tudo|reduzir o tamanho do estado/,ideo:85,area:'eco',tags:['liberal','autor'],nota:'Venda de todas as estatais e corte de despesas. Entra caixa, vem um choque social.',ef:()=>{S.companies.forEach(c=>{if(!c.priv)privatizar(c.id,true)});ufIn(u=>true,u=>{});Object.keys(S.budget).forEach(k=>{if(k!=='previd')setBudget(k,S.budget[k]*.92)});S.pop-=8;S.elite+=8}},
 {id:'nacion_set',nome:'Nacionalização de setores estratégicos',ex:'Nacionalizar setores estratégicos como energia, bancos e minério',rx:/nacionaliz.*(setores|estrategic|tudo)|controle estatal/,ideo:-80,area:'eco',tags:['nacion','desenv','prog'],nota:'O Estado reassume empresas. Custa caro e assusta investidores.',ef:()=>{S.companies.forEach(c=>{if(c.priv)estatizar(c.id)});S.elite-=8;S.cred=clamp((S.cred??70)-5,0,100)}},
 {id:'clima2',nome:'Meta constitucional de desmatamento zero e neutralidade de carbono',ex:'Fixar meta de desmatamento zero e neutralidade de carbono',rx:/desmatamento zero|zerar o desmatamento|neutralidade de carbono|meta climatica/,ideo:-35,area:'amb',tags:['eco','prog'],nota:'Obriga políticas ambientais de longo prazo e limita a mineração.',ef:()=>{S.idx.amb+=10;S.mining=Math.min(S.mining,40);S.elite-=3;S.pop+=1;S.cred=clamp((S.cred??70)+2,0,100)}},
 {id:'propriedade',nome:'Propriedade rural e marco temporal na Constituição',ex:'Constitucionalizar a propriedade rural e o marco temporal',rx:/propriedade rural|propriedade privada|marco temporal/,ideo:55,area:'agro',tags:['conserv','liberal'],nota:'Dá segurança a produtores e reduz proteção a terras indígenas.',ef:()=>{S.elite+=4;S.idx.amb-=6;S.pop-=1.5}},
 {id:'digital',nome:'Direitos digitais e proteção de dados na Constituição',ex:'Incluir direitos digitais e proteção de dados na Constituição',rx:/direitos digitais|dados pessoais|inteligencia artificial/,ideo:-5,area:'tec',tags:['tecno','socdem'],nota:'Protege privacidade e liberdade na rede.',ef:()=>{S.pop+=.8;S.elite-=1;S.cred=clamp((S.cred??70)+1,0,100)}},
 {id:'vida',nome:'Direito à vida desde a concepção',ex:'Garantir o direito à vida desde a concepção',rx:/vida desde a concepcao|proibir (o )?aborto/,ideo:75,area:'dir',tags:['conserv'],nota:'Proíbe o aborto em qualquer caso. Pauta conservadora central.',ef:()=>{S.pop-=1;S.elite+=1;S.mil+=1}},
 {id:'casamento',nome:'Casamento igualitário na Constituição',ex:'Incluir o casamento igualitário na Constituição',rx:/casamento igualitario|casamento homoafetivo|uniao homoafetiva/,ideo:-50,area:'dir',tags:['prog'],nota:'Consagra direitos já reconhecidos pelo STF.',ef:()=>{S.pop-=.5;S.elite-=1}},
 {id:'jornada',nome:'Jornada de 36 horas semanais e fim da escala 6x1',ex:'Reduzir a jornada de trabalho para 36 horas e acabar com a escala 6x1',rx:/jornada|escala 6x1|40 horas|36 horas/,ideo:-50,area:'trab',tags:['prog','socdem'],nota:'Reduz a carga horária sem corte de salário.',ef:()=>{S.pop+=5;S.elite-=5;S.unemp+=.3;S.growthShock-=.3}},
 {id:'fiscal2',nome:'Regra de ouro e meta de superávit na Constituição',ex:'Constitucionalizar uma meta de superávit primário',rx:/superavit|regra de ouro/,ideo:50,area:'eco',tags:['liberal','tecno'],nota:'Obriga governos a poupar. O mercado gosta.',ef:()=>{S.arc.on=true;S.cred=clamp((S.cred??70)+6,0,100);S.elite+=4;S.pop-=2}},
 {id:'reforma_pol',nome:'Parlamentarismo com voto distrital: reforma política ampla',ex:'Reforma política: voto distrital e fim das coligações',rx:/reforma politica ampla/,ideo:5,area:'pol',tags:['tecno'],nota:'Reorganiza o sistema político.',ef:()=>{S.scandal=Math.max(0,S.scandal-6);S.pop+=2}}
];
PECCAT.forEach(p=>{p.tags=p.tags.map(t=>t==='republic'?'tecno':t)});
const _analisar=analisarPEC;
analisarPEC=function(txt){
  const r=_analisar(txt),t=norm(txt);
  PECCAT.forEach(p=>{if(p.rx.test(t)&&!r.provs.some(x=>x.t===p.nome))r.provs.push({t:p.nome,ideo:p.ideo,nota:p.nota,ef:p.ef,area:p.area})});
  r.ideo=r.provs.length?r.provs.reduce((a,p)=>a+p.ideo,0)/r.provs.length:0;
  return r;
};
// ----- interface do catálogo -----
function filtros(){
  const fa=S.fArea||'',ft=S.fTag||'';
  return `<div class="pills"><button class="${!fa?'on':''}" data-act="fArea" data-arg="">Todas as áreas</button>${Object.keys(AREAS).map(k=>`<button class="${fa===k?'on':''}" data-act="fArea" data-arg="${k}">${AREAS[k]}</button>`).join('')}</div>
  <div class="pills"><button class="${!ft?'on':''}" data-act="fTag" data-arg="">Todas as vertentes</button>${Object.keys(VERT).map(k=>`<button class="${ft===k?'on':''}" data-act="fTag" data-arg="${k}">${VERT[k]}</button>`).join('')}</div>`;
}
const okF=x=>(!S.fArea||x.area===S.fArea)&&(!S.fTag||(x.tags||[]).includes(S.fTag));
const chips=x=>`<span class="tag">${AREAS[x.area]||''}</span> ${(x.tags||[]).map(t=>`<span class="tag">${VERT[t]}</span>`).join(' ')} <span class="tag">${ideoLabel(x.ideo)}</span>`;
function sendBills(){
  const cur=new Set(S.bills.map(b=>b.id)),list=LEIS.filter(l=>l.area&&okF(l)&&!cur.has(l.id)&&!S.recent.slice(-4).includes(l.id)).slice(0,60);
  const sh=list.sort(()=>0).slice(0,8);
  return `<h2>Enviar projeto ao Congresso</h2><div class="panel"><p class="small mute" style="margin:0 0 6px">Governo também propõe. Escolha a área e a vertente e envie até 3 projetos por ano (${S.sent||0}/3). Os partidos votam conforme a ideologia de cada um.</p>${filtros()}
   ${sh.length?sh.map(l=>`<div style="border-top:1px solid var(--line);padding:6px 0"><b>${l.nome}</b><p class="small mute" style="margin:2px 0">${l.desc}</p><p class="small" style="margin:2px 0">${chips(l)}</p><button data-act="propose" data-arg="${l.id}" ${(S.sent||0)>=3?'disabled':''}>Enviar ao Congresso</button></div>`).join(''):'<p class="small mute">Nenhum projeto disponível com esse filtro agora.</p>'}</div>`;
}
function pecCat(){
  const list=PECCAT.filter(okF).slice(0,10);
  return `<p class="small mute" style="margin:8px 0 4px">Ou escolha uma proposta pronta no catálogo e analise:</p>${filtros()}
   ${list.map(p=>`<div style="border-top:1px solid var(--line);padding:6px 0"><b>${p.nome}</b><p class="small mute" style="margin:2px 0">${p.nota}</p><p class="small" style="margin:2px 0">${chips(p)}</p><button data-act="pecUse" data-arg="${p.id}">Usar este texto</button></div>`).join('')||'<p class="small mute">Nenhuma PEC com esse filtro.</p>'}`;
}
A.fArea=k=>{S.fArea=k||''};A.fTag=k=>{S.fTag=k||''};A.propose=id=>proposeBill(id);
A.pecUse=id=>{const p=PECCAT.find(x=>x.id===id);if(p){S.pecDraft=p.ex;pecAnalyze()}};
// ----- salvar e carregar -----
const SAVEKEY='mandato_save_v7';
function saveGame(auto){
  try{
    const c=JSON.stringify(S,(k,v)=>(k==='pec'||k==='modals'||k==='live'||k==='undo')?undefined:v);
    localStorage.setItem(SAVEKEY,c);localStorage.setItem(SAVEKEY+'_meta',JSON.stringify({y:S.year,reg:S.regime,t:Date.now()}));
    if(!auto)S.toast='Jogo salvo neste aparelho.';return true;
  }catch(e){if(!auto)S.toast='Não foi possível salvar neste navegador.';return false}
}
function loadGame(){
  try{
    const c=localStorage.getItem(SAVEKEY);if(!c)return false;
    S=JSON.parse(c);S.modals=[];S.live=[];S.undo=[];S.pec=null;S.speed=0;PJ.k=null;_rid++;
    if(!S.ufs)return false;return true;
  }catch(e){return false}
}
const saveMeta=()=>{try{const m=localStorage.getItem(SAVEKEY+'_meta');return m?JSON.parse(m):null}catch(e){return null}};
A.saveGame=()=>{saveGame(false)};
A.loadGame=()=>{if(!loadGame()&&S)S.toast='Nenhum jogo salvo encontrado.';else if(S)S.toast='Jogo carregado.'};
const _vs=viewSetup;
viewSetup=()=>{const m=saveMeta();return `${m?`<div class="panel hi"><b>Jogo salvo</b><p class="small mute" style="margin:4px 0">${REGIMES[m.reg]?REGIMES[m.reg].nome:m.reg}, ano ${m.y}.</p><button class="pri" data-act="loadGame">Continuar jogo salvo</button></div>`:''}${_vs()}`};
const _vp=viewPartido;
viewPartido=()=>`<div class="panel"><div class="row"><button data-act="saveGame">Salvar jogo</button><button data-act="loadGame">Carregar jogo salvo</button></div><p class="small mute" style="margin:6px 0 0">O jogo salva sozinho a cada virada de ano, neste aparelho. Salvar não guarda uma PEC em tramitação.</p></div>${_vp()}`;

const _pb=pecBlock;pecBlock=()=>_pb()+pecCat();
const _vc2=viewCong;viewCong=()=>_vc2()+sendBills();
PEC_EX.push('Autorizar armas nucleares','Declarar terras raras bens estratégicos da União','Fixar piso de 2% do PIB para ciência e tecnologia','Instituir a renda básica universal','Acabar com o orçamento secreto','Voto distrital misto');
// ===== Poder: ciência, defesa, bomba atômica e geopolítica =====
const BR={nuc:'Nuclear',esp:'Espaço',dig:'Digital',bio:'Biotecnologia',min:'Minerais críticos',def:'Defesa',ene:'Energia'};
const TECH=[
 {id:'nuc1',b:'nuc',n:'Enriquecimento civil a 5%, em escala',c:40,req:[],d:'Centrífugas nacionais para o combustível das usinas. Corta a dependência externa.',ef:()=>{S.idx.infra+=2}},
 {id:'nuc2',b:'nuc',n:'Reator de propulsão naval',c:80,req:['nuc1'],d:'Reator compacto para submarinos. Permite o submarino nuclear, que é lícito sob o TNP.',ef:()=>{S.mil+=2}},
 {id:'nuc3',b:'nuc',n:'Enriquecimento a 20% e reatores de pesquisa',c:90,req:['nuc1'],d:'Produz radiofármacos e combustível de pesquisa. Também é um degrau técnico para o enriquecimento militar.',ef:()=>{S.idx.saude+=2;PW().nuc.susp+=6}},
 {id:'nuc4',b:'nuc',n:'Enriquecimento de alto teor',c:160,req:['nuc3'],d:'Capacidade de enriquecer acima de 90%. Países com isso viram "estado limiar" e chamam a atenção dos inspetores.',ef:()=>{PW().nuc.susp+=18}},
 {id:'nuc5',b:'nuc',n:'Engenharia de artefato nuclear',c:220,req:['nuc4'],d:'Física e engenharia de um dispositivo. Só se faz em segredo ou fora do TNP.',ef:()=>{PW().nuc.susp+=15}},
 {id:'nuc6',b:'nuc',n:'Míssil balístico de alcance continental',c:250,req:['esp1','nuc5'],d:'De pouco adianta ter uma ogiva sem como entregá-la.',ef:()=>{PW().nuc.susp+=8}},
 {id:'smr',b:'ene',n:'Reatores modulares pequenos (SMR)',c:120,req:['nuc1'],d:'Energia firme e sem carbono, perto de onde se consome.',ef:()=>{S.idx.infra+=3;S.ind+=.5}},
 {id:'h2',b:'ene',n:'Hidrogênio verde e amônia',c:80,req:[],d:'Abre exportação de energia limpa e fertilizante.',ef:()=>{S.ind+=.6;S.idx.amb+=2}},
 {id:'pre',b:'ene',n:'Pré-sal em águas ultraprofundas',c:70,req:[],d:'Reduz o custo do barril e amplia a produção de petróleo.',ef:()=>{S.treasury+=8;S.ind+=.3}},
 {id:'esp1',b:'esp',n:'Veículo lançador nacional',c:70,req:[],d:'Foguete para colocar satélites em órbita, a partir de Alcântara.',ef:()=>{S.ind+=.3;S.pop+=.5}},
 {id:'esp2',b:'esp',n:'Satélites de observação e comunicação',c:60,req:[],d:'Monitoramento da Amazônia e comunicação segura. Útil ao agro e à defesa.',ef:()=>{S.idx.amb+=2;S.idx.infra+=1}},
 {id:'dig1',b:'dig',n:'Supercomputação e nuvem soberana',c:50,req:[],d:'Dados do Estado em território nacional.',ef:()=>{S.idx.maq+=2}},
 {id:'dig2',b:'dig',n:'Inteligência artificial nacional',c:90,req:['dig1'],d:'Modelos próprios e menos dependência das big techs.',ef:()=>{S.idx.maq+=3;S.growthShock+=.15}},
 {id:'dig3',b:'dig',n:'Fábricas de semicondutores',c:140,req:['dig1'],d:'Chips no Brasil. Reduz a conta de importação de eletrônicos.',ef:()=>{S.ind+=1.5;S.idx.maq+=3}},
 {id:'cyber',b:'dig',n:'Guerra e defesa cibernética',c:70,req:['dig1'],d:'Protege bancos, energia e eleições de ataques.',ef:()=>{S.mil+=1}},
 {id:'bio1',b:'bio',n:'Biotecnologia agrícola',c:50,req:[],d:'Sementes e manejo mais produtivos.',ef:()=>{S.growthShock+=.2;S.elite+=1}},
 {id:'bio2',b:'bio',n:'Vacinas de RNA e biofármacos',c:70,req:[],d:'Autonomia sanitária e menos importação de remédios.',ef:()=>{S.idx.saude+=4;S.pop+=1}},
 {id:'bio3',b:'bio',n:'Bioeconomia amazônica',c:90,req:['bio1'],d:'Renda com a floresta em pé.',ef:()=>{S.idx.amb+=4;S.pop+=.5}},
 {id:'min1',b:'min',n:'Processamento de terras raras',c:80,req:[],d:'Separação e refino dos óxidos. Sem isso você vende pedra, não minério nobre.',ef:()=>{S.ind+=.3}},
 {id:'min2',b:'min',n:'Ímãs permanentes',c:120,req:['min1'],d:'O produto final que a China domina. Valor muito mais alto por tonelada.',ef:()=>{S.ind+=.8}},
 {id:'min3',b:'min',n:'Baterias de lítio e grafite',c:100,req:['min1'],d:'Cadeia dos veículos elétricos.',ef:()=>{S.ind+=.8}},
 {id:'def1',b:'def',n:'Drones e sistemas não tripulados',c:60,req:[],d:'Vigilância e ataque de baixo custo.',ef:()=>{S.mil+=1}},
 {id:'def3',b:'def',n:'Defesa antiaérea e antimísseis',c:110,req:['dig1'],d:'Proteção de cidades e instalações estratégicas.',ef:()=>{S.mil+=1}},
 {id:'def2',b:'def',n:'Caça de 5ª geração',c:180,req:['dig2'],d:'Aeronave furtiva desenvolvida com parceiros.',ef:()=>{S.mil+=2}}
];
const TK=Object.fromEntries(TECH.map(t=>[t.id,t]));
const PROGS=[
 {id:'gripen',n:'Caças Gripen F-39',cost:18,yrs:6,pre:5,det:4,req:null},
 {id:'prosub',n:'PROSUB: submarinos convencionais',cost:30,yrs:8,pre:4,det:5,req:null},
 {id:'fron',n:'Vigilância de fronteiras (SISFRON)',cost:10,yrs:5,pre:4,det:2,req:null},
 {id:'blind',n:'Blindados e artilharia de foguetes',cost:14,yrs:5,pre:4,det:3,req:null},
 {id:'drones',n:'Esquadrão de drones',cost:8,yrs:4,pre:3,det:3,req:'def1'},
 {id:'antiaer',n:'Defesa antiaérea e antimísseis',cost:12,yrs:5,pre:3,det:5,req:'def3'},
 {id:'cyber',n:'Comando de defesa cibernética',cost:6,yrs:3,pre:2,det:2,req:'cyber'},
 {id:'sat',n:'Satélites militares',cost:10,yrs:5,pre:3,det:3,req:'esp2'},
 {id:'f5',n:'Caça de 5ª geração',cost:40,yrs:9,pre:6,det:7,req:'def2'},
 {id:'subnuc',n:'Submarino de propulsão nuclear',cost:50,yrs:12,pre:5,det:9,req:'nuc2'}
];
const PK=Object.fromEntries(PROGS.map(p=>[p.id,p]));
const WEST=['usa','deu','esp','nld','can','jpn','kor'],EAST=['chn','rus','ind','sau'];
const HOT={ven:['Venezuela e o Essequibo',40],arg:['Argentina e o Mercosul',15],eua:['Estados Unidos: pressão comercial',35],chn:['China: dependência e minerais',30],rus:['Rússia e Ucrânia: fertilizantes',35],ue:['União Europeia: Amazônia',30],atl:['Atlântico Sul e pré-sal',18],viz:['Bolívia, Paraguai e fronteiras',22]};
function initPW(){
  S.pw={ct:.3,tech:{},cur:null,pts:0,bank:0,prog:{},done:{},pre:40,det:30,sanc:0,gx:0,
   nuc:{legal:false,npt:true,sec:false,prog:0,susp:0,warh:0,tested:false,disc:false,study:false,miss:false},
   geo:{tens:Object.fromEntries(Object.keys(HOT).map(k=>[k,HOT[k][1]])),stance:'neutro',vis:{},wars:0,ch:0}};
  S.pw.mins=null;
}
const PW=()=>{if(!S.pw)initPW();if(typeof initMins==='function'&&!S.pw.mins)initMins();return S.pw};
const ht=id=>!!(S.pw&&S.pw.tech[id]);
const rel=c=>S.tr&&S.tr.rel?S.tr.rel[c]:55;
const relAll=(l,d)=>{if(S.tr&&S.tr.rel)l.forEach(c=>{S.tr.rel[c]=clamp(S.tr.rel[c]+d,0,100)})};
const tens=(k,d)=>{const g=PW().geo.tens;g[k]=clamp(g[k]+d,0,100)};
const luck=p=>Math.random()<clamp(p,.05,.95);
const nucLegal=()=>PW().nuc.legal||S.regime==='ditadura';
// ----- ciência -----
function rpYear(){const p=PW();return (S.budget.ind*10+p.ct*40)*(.55+S.idx.educ/110)*(1+(ht('dig1')?.12:0)+(ht('dig2')?.2:0)+(ht('min1')?.0:0))}
function canTech(t){return !ht(t.id)&&t.req.every(ht)}
A.pwCt=d=>{const p=PW();p.ct=clamp(Math.round((p.ct+(+d))*10)/10,0,1.5)};
A.research=id=>{const p=PW(),t=TK[id];if(!t||!canTech(t))return;if(p.cur&&p.cur!==id)p.bank+=p.pts;p.cur=id;p.pts=Math.min(p.bank,t.c*.9);p.bank=Math.max(0,p.bank-p.pts)};
function sciYear(){
  const p=PW();let rp=rpYear();S.treasury-=S.pib*p.ct/100;
  if(!p.cur){p.bank=Math.min(p.bank+rp,rp*2);return}
  p.pts+=rp;const t=TK[p.cur];
  if(p.pts>=t.c){p.bank+=p.pts-t.c;p.tech[t.id]=true;p.cur=null;p.pts=0;t.ef();addLog(`Avanço científico: ${t.n}.`,'g');if(S.feed)postNews(`Cientistas brasileiros concluem: ${t.n}.`,1,'Notícia');
    modal({kind:'evento',ev:{ic:'livro',t:'Avanço científico: '+t.n,txt:t.d+' Escolha o próximo projeto na aba Poder, em Ciência.',op:[{t:'Seguir',f:()=>{}}]}})}
}
// ----- defesa -----
A.progBuy=id=>{const p=PW(),g=PK[id];if(!g||p.prog[id]||p.done[id])return;if(g.req&&!ht(g.req)){S.toast='Falta tecnologia para esse programa.';return}p.prog[id]=g.yrs;addLog(`Programa iniciado: ${g.n}.`)};
function defYear(){
  const p=PW();let bonus=0,dBonus=0;
  Object.keys(p.prog).forEach(id=>{const g=PK[id];S.treasury-=g.cost/g.yrs;p.prog[id]--;if(p.prog[id]<=0){delete p.prog[id];p.done[id]=true;addLog(`Programa concluído: ${g.n}.`,'g');S.mil+=2}});
  Object.keys(p.done).forEach(id=>{bonus+=PK[id].pre;dBonus+=PK[id].det});
  const tg=clamp(22+(S.budget.def-.4)*38+bonus+(S.mil-50)*.15,0,100);
  p.pre=clamp(p.pre+(tg-p.pre)*.25,0,100);
  const n=p.nuc,miss=ht('nuc6')?35:22;
  p.det=clamp(p.pre*.5+dBonus+(n.warh>0?miss+Math.min(13,n.warh*1.5):0)+(n.sec&&n.prog>=100&&!n.warh?8:0),0,100);
}
// ----- bomba atômica: barreiras reais e etapas -----
function barriers(){
  const n=PW().nuc;
  return [
   ['Constituição de 1988','O art. 21, XXIII, só admite atividade nuclear para fins pacíficos e com aprovação do Congresso. Para armas é preciso mudar a Constituição.',nucLegal()?100:0],
   ['Tratado de Tlatelolco (ratificado em 1994)','Proíbe armas nucleares em toda a América Latina e Caribe. Sair dele fere a tradição diplomática do país.',n.tested||n.warh?100:0],
   ['Tratado de Não Proliferação (adesão em 1998)','Quem fabrica arma nuclear viola o TNP. Denunciar o tratado exige aviso de três meses ao Conselho de Segurança da ONU e vira alvo de sanções.',n.npt?0:100],
   ['ABACC e Acordo Quadripartite (1991)','Brasil e Argentina se inspecionam mutuamente, com a AIEA. Romper isso provoca corrida armamentista com a Argentina.',n.sec||n.warh?100:0],
   ['Cadeia de suprimentos nuclear','As usinas e os radiofármacos dependem de tecnologia e insumos de países que fiscalizam as exportações nucleares. Uma sanção afeta Angra e a medicina nuclear.',clamp(PW().sanc,0,100)],
   ['Capacidade técnica',`O Brasil enriquece urânio em Resende, mas faltam alto teor, projeto do artefato e sítio de teste. O poço de Cachimbo foi lacrado em 1990. Progresso técnico: ${['nuc1','nuc3','nuc4','nuc5'].filter(ht).length} de 4.`,['nuc1','nuc3','nuc4','nuc5'].filter(ht).length*25],
   ['Meio de entrega','Sem míssil ou submarino adequado, a arma não serve como dissuasão. O programa espacial e o submarino nuclear ajudam.',(ht('nuc6')?60:0)+(PW().done.subnuc?30:0)+(ht('esp1')?10:0)],
   ['Custo e comércio','Programa, teste e sanções custam caro. China, EUA, UE e Índia compram quase 60% das nossas exportações e dispõem de poder para retaliar.',clamp(S.cred??70,0,100)>60?0:50],
   ['Opinião pública','A sociedade brasileira é majoritariamente contrária a armas nucleares e a tradição do Itamaraty é de desarmamento.',clamp(S.pop,0,100)>60?0:30]
  ];
}
A.nucStudy=()=>{const n=PW().nuc;if(n.study)return;n.study=true;S.treasury-=1;if(S.mil<70)S.mil+=2;S.pop-=.5;S.elite-=.5;n.susp+=3;addLog('Governo abre estudo reservado sobre opções nucleares.')};
A.nucSecret=()=>{const p=PW(),n=p.nuc;if(n.sec||!ht('nuc4')){S.toast='É preciso dominar o enriquecimento de alto teor.';return}n.sec=true;addLog('Programa nuclear militar iniciado em sigilo.','bad');n.susp+=10};
A.nucStop=()=>{const n=PW().nuc;n.sec=false;n.susp=Math.max(0,n.susp-15);S.cred=clamp((S.cred??70)+2,0,100);addLog('Programa nuclear militar suspenso.')};
A.nucNPT=()=>{const n=PW().nuc;if(!n.npt)return;modal({kind:'evento',ev:{ic:'papel',t:'Denunciar o Tratado de Não Proliferação?',txt:'O artigo X do TNP exige aviso de três meses ao Conselho de Segurança da ONU. As potências nucleares reagem com sanções, a Argentina vê o gesto como ameaça e os inspetores deixam de acompanhar seu programa.',
  op:[{t:'Denunciar o tratado (sanções pesadas)',f:()=>{n.npt=false;n.disc=true;PW().sanc=clamp(PW().sanc+40,0,100);S.cred=clamp((S.cred??70)-12,0,100);tens('arg',25);tens('eua',20);tens('ue',15);relAll(WEST,-12);S.mil+=5;S.pop+=1;ideoAct(8,'Denunciou o TNP',10)}},{t:'Recuar',f:()=>{}}]}})};
A.nucTest=()=>{const p=PW(),n=p.nuc;if(n.prog<100||n.tested)return;modal({kind:'evento',ev:{ic:'sol',t:'Realizar o primeiro teste nuclear?',txt:'O mundo todo vai saber. Sanções, ruptura com a Argentina, ira da ONU e isolamento comercial. Em troca, o Brasil entra no clube nuclear e a dissuasão muda de patamar.',
  op:[{t:'Detonar o teste',f:()=>{n.tested=true;n.warh=2;n.disc=true;n.sec=false;n.npt=false;p.sanc=clamp(p.sanc+60,0,100);S.cred=clamp((S.cred??70)-18,0,100);tens('arg',35);tens('eua',25);tens('chn',15);tens('ue',20);relAll(WEST,-20);relAll(['chn','ind','rus'],-6);S.mil+=12;S.pop+=3;S.elite-=6;ideoAct(12,'Fez o Brasil testar a bomba',12);addLog('O Brasil realizou um teste nuclear e entrou para o clube das potências nucleares.','bad')}},{t:'Manter a ambiguidade',f:()=>{n.susp+=4}}]}})};
A.nucArsenal=()=>{const n=PW().nuc;if(!n.tested||S.treasury<3)return;S.treasury-=3;n.warh+=2;n.susp+=2;PW().sanc=clamp(PW().sanc+3,0,100)};
function nucYear(){
  const p=PW(),n=p.nuc;
  if(n.sec){S.treasury-=6;n.prog=Math.min(100,n.prog+(ht('nuc5')?12:3));n.susp=clamp(n.susp+6,0,100);
    if(!n.disc&&luck(.05+n.susp/220+(n.npt?.04:0))){n.disc=true;p.sanc=clamp(p.sanc+35,0,100);S.cred=clamp((S.cred??70)-10,0,100);tens('arg',20);tens('eua',15);relAll(WEST,-8);if(!nucLegal())S.scandal+=12;
      modal({kind:'evento',ev:{ic:'sol',t:'Inteligência estrangeira revela o programa nuclear militar',txt:'Relatórios da AIEA e satélites apontam atividades fora do escopo civil. Washington, Bruxelas e Buenos Aires exigem explicações e ameaçam sanções.',
       op:[{t:'Negar e abrir as instalações às inspeções (suspende o programa)',f:()=>{n.sec=false;n.disc=false;n.susp=Math.max(0,n.susp-25);p.sanc=clamp(p.sanc-15,0,100);S.cred=clamp((S.cred??70)+3,0,100)}},{t:'Manter o programa e enfrentar as sanções',f:()=>{S.mil+=3;S.pop+=1;tens('eua',10)}}]}})}}
  else n.susp=Math.max(0,n.susp-3);
  if(n.warh>0&&n.sec)n.sec=false;
  // sanções: tarifas sobre os mercados ocidentais, crédito e crescimento
  if(p.sanc>1){WEST.forEach(c=>{if(typeof tradeNudge==='function')tradeNudge(c,p.sanc/45)});S.cred=clamp((S.cred??70)-p.sanc/30,0,100);p.sanc=Math.max(n.warh>0?25:0,p.sanc*.92)}
  S.mil=clamp(S.mil,0,100);
}
// ----- geopolítica -----
A.stance=k=>{const g=PW().geo;if(g.ch===S.year||g.stance===k)return;g.stance=k;g.ch=S.year;addLog('Nova postura internacional: '+({neutro:'não alinhamento',oc:'aproximação com o Ocidente',brics:'aproximação com os BRICS'}[k])+'.')};
A.visita=c=>{const g=PW().geo;if(g.vis[c]===S.year||S.treasury<.5)return;g.vis[c]=S.year;S.treasury-=.5;if(S.tr)S.tr.rel[c]=clamp(S.tr.rel[c]+5,0,100)};
function geoYear(){
  const g=PW().geo;
  if(S.tr){
    if(g.stance==='oc'){relAll(WEST,1.6);relAll(['chn','rus'],-1.2)}
    else if(g.stance==='brics'){relAll(EAST,1.6);relAll(['usa','deu','esp','nld'],-1.4)}
  }
  Object.keys(g.tens).forEach(k=>{const b=HOT[k][1];g.tens[k]=clamp(g.tens[k]+(b-g.tens[k])*.12+rnd(-4,4)-(PW().det-50)*.03,0,100)});
  if(S.tr)CT.forEach(c=>{if(S.tr.rel[c.k]<35)tens(c.k==='usa'?'eua':c.k==='chn'?'chn':c.k==='rus'?'rus':c.k==='arg'?'arg':'ue',1.5)});
  g.vis={};
  // incidente armado quando a tensão estoura e a dissuasão é fraca
  const hot=Object.keys(g.tens).filter(k=>g.tens[k]>80&&['ven','arg','viz','atl'].includes(k));
  if(hot.length&&luck(.25+(60-PW().det)/200)){const k=hot[0];
    modal({kind:'evento',ev:{ic:'punho',t:`Incidente armado: ${HOT[k][0]}`,txt:`A tensão explodiu em escaramuças. Prontidão ${f0(PW().pre)} de 100 e dissuasão ${f0(PW().det)}.`,
     op:[{t:'Responder com a força',f:()=>{const win=luck(.35+PW().det/130);g.wars++;if(win){S.pop+=4;S.mil+=4;tens(k,-35);addLog('Vitória no incidente armado.','g')}else{S.pop-=7;S.treasury-=12;S.mil-=5;S.elite-=3;tens(k,-15);addLog('Derrota no incidente armado.','bad')}}},
       {t:'Buscar mediação da ONU e de vizinhos',f:()=>{S.pop-=1;tens(k,-18);S.cred=clamp((S.cred??70)+1,0,100)}}]}})}
}
function essOk(){return luck(.3+PW().det/160+(S.cred??70)/400)}
const GEV=[
 {id:'ven',w:()=>PW().geo.tens.ven/25,mk:()=>({ic:'punho',t:'Venezuela ameaça a Guiana pelo Essequibo',txt:'Tropas se movem perto da fronteira com Roraima. A região é rica em petróleo e a Guiana pede apoio.',op:[
   {t:'Reforçar a fronteira com o Exército (-5 bi)',f:()=>{S.treasury-=5;S.mil+=3;tens('ven',-8);tens('eua',-3)}},
   {t:'Mediar pela ONU e pela Celac',f:()=>{if(essOk()){tens('ven',-14);S.cred=clamp((S.cred??70)+2,0,100)}else{tens('ven',4);S.pop-=1}}},
   {t:'Apoiar a Guiana e se alinhar a Washington',f:()=>{relAll(['usa'],6);tens('ven',10);S.elite+=1}}]})},
 {id:'tarifa',w:()=>PW().geo.tens.eua/25,mk:()=>({ic:'queda',t:'Washington impõe tarifaço ao Brasil',txt:'A Casa Branca anuncia tarifa extra sobre produtos brasileiros, com pretexto político. Exportadores de carne, aço e suco entram em pânico.',op:[
   {t:'Negociar concessões e abrir o mercado',f:()=>{relAll(['usa'],8);if(typeof tradeNudge==='function')tradeNudge('usa',-3);S.elite+=2;S.pop-=1.5;tens('eua',-10)}},
   {t:'Retaliar com reciprocidade',f:()=>{if(typeof tradeNudge==='function')tradeNudge('usa',5);S.pop+=1.5;tens('eua',12);S.elite-=2}},
   {t:'Buscar novos mercados na Ásia e Europa',f:()=>{relAll(EAST,3);S.treasury-=2;S.pop+=.5;tens('eua',4)}}]})},
 {id:'ree',w:()=>PW().geo.tens.chn/25,mk:()=>({ic:'gota',t:'China restringe exportação de terras raras',txt:'Pequim limita a venda de ímãs permanentes e óxidos. Fábricas de motores, eólicas e celulares de Aurora ficam sem insumos.',op:[
   {t:'Acelerar nosso processamento (-8 bi)',f:()=>{S.treasury-=8;PW().bank+=25;S.ind+=.4;tens('chn',-4)}},
   {t:'Fechar contrato de longo prazo com a China',f:()=>{relAll(['chn'],8);tens('chn',-10);relAll(['usa'],-3)}},
   {t:'Aproximar-se de EUA e Japão para diversificar',f:()=>{relAll(['usa','jpn','kor'],6);relAll(['chn'],-6);tens('chn',8)}}]})},
 {id:'fert',w:()=>PW().geo.tens.rus/25,mk:()=>({ic:'gota',t:'Guerra no Leste Europeu dispara o preço dos fertilizantes',txt:'O Brasil importa cerca de 85% dos fertilizantes. A Rússia oferece contratos com desconto, mas sob pressão ocidental.',op:[
   {t:'Comprar da Rússia e manter a neutralidade',f:()=>{relAll(['rus'],8);relAll(WEST,-3);S.elite+=1;tens('rus',-6);tens('eua',5)}},
   {t:'Alinhar-se ao Ocidente (suprimento mais caro)',f:()=>{relAll(WEST,5);relAll(['rus'],-8);S.pop-=1.5;S.infl+=.3}},
   {t:'Subsidiar fertilizantes nacionais (-10 bi)',f:()=>{S.treasury-=10;S.ind+=.5;S.elite+=1.5}}]})},
 {id:'ue',w:()=>PW().geo.tens.ue/25,mk:()=>({ic:'papel',t:'União Europeia condiciona o acordo com o Mercosul',txt:'Bruxelas exige metas de desmatamento e reciprocidade verde. O agro reclama de protecionismo disfarçado.',op:[
   {t:'Aceitar metas ambientais',f:()=>{relAll(['deu','esp','nld'],8);S.idx.amb+=3;S.elite-=2;tens('ue',-12)}},
   {t:'Recusar e denunciar o protecionismo',f:()=>{relAll(['deu','esp','nld'],-6);S.pop+=1;S.elite+=1.5;tens('ue',10)}}]})},
 {id:'atl',w:()=>1+(PW().geo.tens.atl>40?2:0),mk:()=>({ic:'sol',t:'Navio estrangeiro explora o pré-sal sem licença',txt:'A Marinha detecta uma embarcação em águas da Amazônia Azul. Ela se afasta sozinha ou o governo manda interceptar.',op:[
   {t:'Interceptar com a Marinha',f:()=>{if(luck(.3+PW().pre/150)){S.mil+=3;S.pop+=1.5;tens('atl',-10)}else{S.pop-=1;tens('atl',8)}}},
   {t:'Protesto diplomático',f:()=>{tens('atl',3);S.cred=clamp((S.cred??70)+1,0,100)}}]})},
 {id:'cib',w:()=>1.2,mk:()=>({ic:'queda',t:'Ataque cibernético atinge bancos e ministérios',txt:'Hackers estatais derrubam sistemas do governo e vazam dados.',op:[{t:ht('cyber')?'Acionar o nosso comando de defesa cibernética':'Pedir ajuda a empresas privadas e aliados (-4 bi)',f:()=>{if(ht('cyber')){S.pop+=1;S.mil+=1}else{S.treasury-=4;S.pop-=1.5;S.scandal+=3}}}]})},
 {id:'fr',w:()=>PW().geo.tens.viz/25,mk:()=>({ic:'punho',t:'Grupos armados avançam sobre a fronteira',txt:'Facções ligadas ao tráfico de cocaína e garimpo ilegal cruzam o limite com países vizinhos.',op:[
   {t:'Operação conjunta das Forças Armadas (-6 bi)',f:()=>{S.treasury-=6;S.idx.seg+=3;S.mil+=2;tens('viz',-12)}},
   {t:'Cooperar com os vizinhos e a Polícia Federal',f:()=>{tens('viz',-6);S.cred=clamp((S.cred??70)+1,0,100)}}]})},
 {id:'itaipu',w:()=>1,mk:()=>({ic:'moeda',t:'Paraguai exige rever a tarifa de Itaipu',txt:'Assunção quer vender mais energia no mercado livre. A conta de luz brasileira pode subir.',op:[
   {t:'Ceder em parte',f:()=>{S.treasury-=4;S.infl+=.2;tens('viz',-8)}},{t:'Manter o tratado',f:()=>{tens('viz',8);S.pop+=.3}}]})},
 {id:'brics',w:()=>.9,mk:()=>({ic:'coroa',t:'Cúpulas disputam o alinhamento do Brasil',txt:'Os convites chegam de todos os lados: o G7 e os BRICS querem seu voto numa resolução importante.',op:[
   {t:'Votar com os BRICS',f:()=>{relAll(EAST,5);relAll(WEST,-3)}},{t:'Votar com o Ocidente',f:()=>{relAll(WEST,5);relAll(EAST,-3)}},{t:'Abster-se e defender o multilateralismo',f:()=>{S.cred=clamp((S.cred??70)+2,0,100)}}]})},
 {id:'arg',w:()=>PW().geo.tens.arg/20,mk:()=>({ic:'papel',t:'Argentina rompe com regras do Mercosul',txt:'Buenos Aires fecha acordo próprio com os EUA e ameaça sair do bloco.',op:[
   {t:'Flexibilizar o bloco',f:()=>{relAll(['arg'],8);tens('arg',-10);S.ind-=.2}},{t:'Endurecer e manter a união aduaneira',f:()=>{relAll(['arg'],-6);tens('arg',8);S.elite+=1}}]})},
 {id:'gen',w:()=>(S.mil>70&&!PW().nuc.study?1.6:0),mk:()=>({ic:'sol',t:'Generais defendem uma bomba atômica brasileira',txt:'Oficiais argumentam que só a dissuasão nuclear protege a Amazônia, o pré-sal e o assento no Conselho de Segurança. Lembram que Índia e Paquistão fizeram o mesmo.',op:[
   {t:'Autorizar estudo reservado (opções nucleares)',f:()=>{A.nucStudy()}},{t:'Reafirmar o compromisso pacífico da Constituição',f:()=>{S.cred=clamp((S.cred??70)+3,0,100);S.mil-=3;S.pop+=.5}}]})},
 {id:'nsg',w:()=>(PW().nuc.susp>30?1.5:0),mk:()=>({ic:'papel',t:'AIEA pede acesso às instalações nucleares',txt:'Inspetores querem visitar Resende e Aramar, o centro do programa naval. Recusar parece confissão.',op:[
   {t:'Autorizar a inspeção plena',f:()=>{PW().nuc.susp=Math.max(0,PW().nuc.susp-12);S.cred=clamp((S.cred??70)+2,0,100)}},{t:'Limitar o acesso por segurança nacional',f:()=>{PW().nuc.susp+=6;S.mil+=1;tens('eua',6)}}]})}
];
function pickGeo(){
  const pool=GEV.map(e=>[e,Math.max(0,e.w())]).filter(x=>x[1]>0),s=pool.reduce((a,x)=>a+x[1],0);let r=Math.random()*s;
  for(const [e,w] of pool){r-=w;if(r<=0)return e}
  return pool[0]&&pool[0][0];
}
// ----- integração ao ciclo do jogo -----
const _bs=buildSched;
buildSched=function(){_bs();const n=Math.random()<.65?1:Math.random()<.3?2:0;for(let i=0;i<n;i++)S.sched.push({d:Math.floor(rnd(25,335)),t:'geo'})};
const _ds=dayStep;
dayStep=function(){
  const D=S.day+1,y=S.year;
  (S.sched||[]).filter(e=>e.d===D&&e.t==='geo').forEach(()=>{const e=pickGeo();if(e)modal({kind:'evento',ev:e.mk()})});
  _ds();
};
const _ey=endYear;
endYear=function(){
  const r=_ey.apply(this,arguments);
  if(S.over)return r;
  sciYear();defYear();nucYear();geoYear();if(typeof minYear==='function')minYear();
  return r;
};
const _cy=closeYear;
closeYear=function(){const r=_cy.apply(this,arguments);if(!S.over)saveGame(true);return r};
const _pk=pjKey;
pjKey=function(){const p=S.pw;return _pk()+(p?JSON.stringify([p.ct,p.cur,Object.keys(p.prog),p.nuc.sec,p.geo.stance,p.mins&&p.mins.cfg]):'')};
const _ng=newGame;
newGame=function(){const r=_ng.apply(this,arguments);initPW();if(typeof initMins==='function')initMins();return r};
// ===== Minerais críticos (terras raras etc.), negociação e a aba Poder =====
// Referência: USGS Mineral Commodity Summaries 2024 (reservas e produção do Brasil, valores arredondados). Preços aproximados.
const MN=[
 {k:'ree',n:'Terras raras',u:'kt de óxidos',res:21000,base:2,p0:10,px:60000,strat:3,note:'Brasil tem a 2ª maior reserva do mundo (cerca de 21 Mt), e produz quase nada. A China refina cerca de 90% do mundo. O valor mora no processamento: concentrado, óxido e ímã.',stage:()=>ht('min2')?[2,'ímãs permanentes',4]:ht('min1')?[1,'óxidos separados',1]:[0,'concentrado bruto',.25]},
 {k:'nb',n:'Nióbio',u:'kt',res:16000,base:90,p0:92,px:45000,strat:2,note:'O Brasil responde por cerca de 90% da oferta mundial (CBMM, Araxá). Vai em ligas de aço e baterias.',stage:()=>[1,'ferronióbio',1]},
 {k:'li',n:'Lítio',u:'kt',res:390,base:15,p0:30,px:13000,strat:3,note:'Vale do Jequitinhonha. Matéria-prima de baterias.',stage:()=>ht('min3')?[2,'carbonato e baterias',1.8]:[1,'concentrado',1]},
 {k:'gr',n:'Grafite',u:'kt',res:74000,base:90,p0:80,px:900,strat:2,note:'Ânodo das baterias de íons de lítio. Terceira reserva do mundo.',stage:()=>ht('min3')?[2,'grafite esférico',2.5]:[1,'flocos',1]},
 {k:'ni',n:'Níquel',u:'kt',res:16000,base:90,p0:85,px:17000,strat:2,note:'Aço inoxidável e baterias.',stage:()=>[1,'concentrado e ferroníquel',1]},
 {k:'cu',n:'Cobre',u:'kt',res:11000,base:400,p0:85,px:9500,strat:2,note:'Cabos, motores e a eletrificação do mundo.',stage:()=>[1,'concentrado',1]},
 {k:'u',n:'Urânio',u:'kt de U',res:277,base:.5,p0:60,px:80000,strat:3,note:'Sétima maior reserva do mundo (cerca de 277 mil t), mal prospectada. A venda precisa de salvaguardas da AIEA.',stage:()=>ht('nuc1')?[2,'combustível enriquecido',1.5]:[1,'yellowcake',1]}
];
const MK=Object.fromEntries(MN.map(m=>[m.k,m]));
const CBUY={ree:['chn','usa','jpn','kor','deu','ind'],nb:['chn','usa','jpn','kor','deu'],li:['chn','kor','deu','usa'],gr:['chn','kor','jpn'],ni:['chn','usa','deu'],cu:['chn','jpn','kor','ind'],u:['usa','kor','ind','rus','can']};
const FV={
 invest:['Fábrica da empresa no país','Investimento direto: uma fábrica ou refinaria. +capacidade e +indústria.',m=>{const x=PW().mins[m];x.cap=Math.min(3,x.cap+1);S.ind+=1;S.pop+=.5}],
 tech:['Transferência de tecnologia','Engenheiros e licenças. Ganha pontos de pesquisa.',m=>{PW().bank+=45}],
 tarifa:['Corte de tarifas sobre nossos produtos','O parceiro abre o mercado para a indústria e o agro.',(m,c)=>{if(typeof tradeNudge==='function')tradeNudge(c,-4)}],
 apoio:['Apoio diplomático','Voto em fóruns e apoio em disputas.',(m,c)=>{relAll([c],5);S.cred=clamp((S.cred??70)+2,0,100);tens('ven',-3);tens('atl',-3)}],
 credito:['Empréstimo em condições favoráveis','Entra caixa agora e a dívida sobe.',()=>{S.treasury+=10;S.debt+=10}],
 arms:['Equipamento militar com desconto','Sobe a prontidão e o respeito dos quartéis.',()=>{PW().pre=clamp(PW().pre+7,0,100);S.mil+=2}],
 nuke:['Cooperação nuclear civil e combustível','Tecnologia de reatores e inspeções compartilhadas.',()=>{PW().bank+=35;PW().nuc.susp=Math.max(0,PW().nuc.susp-2)}],
 votos:['Apoio ao assento no Conselho de Segurança','Prestígio internacional.',(m,c)=>{S.cred=clamp((S.cred??70)+3,0,100);S.pop+=1;relAll([c],4)}]
};
const FOF={chn:['invest','credito','tech','tarifa'],usa:['apoio','arms','tarifa','tech'],deu:['invest','tech','tarifa'],jpn:['invest','tech','credito'],kor:['invest','tech','nuke'],ind:['votos','tarifa','arms'],rus:['arms','nuke'],can:['invest','nuke'],sau:['invest','credito']};
function initMins(){
  const m={cfg:0,off:[],con:[],stock:{},st:{},nid:1};
  MN.forEach(x=>{m.st[x.k]={pct:x.p0,rs:x.k==='u'?60:10,stock:x.k==='ree'?.1:0,res:x.res,px:1,cap:0,emb:false}});
  S.pw.mins=m;genOffers();
}
const outCap=x=>x.base*(1+.35*PW().mins.st[x.k].cap);
const outNow=x=>outCap(x)*PW().mins.st[x.k].pct/100;
const spotPx=x=>{const s=PW().mins.st[x.k],g=x.stage()[2];return x.px*s.px*g};
function genOffers(){
  const M=PW().mins;M.off=[];
  const ks=MN.map(x=>x.k).filter(k=>M.st[k].res>0);
  for(let i=0;i<3;i++){
    const w=ks.map(k=>k==='ree'?3:k==='li'?2:k==='u'?(PW().nuc.susp<55?1:0):1),tot=w.reduce((a,b)=>a+b,0);let r=Math.random()*tot,k=ks[0];
    for(let j=0;j<ks.length;j++){r-=w[j];if(r<=0){k=ks[j];break}}
    const x=MK[k],c=pick(CBUY[k]);
    const sc=1+(M.st[k].emb?.2:0)+(M.st[k].stock<outCap(x)*.2?.05:0)+(PW().geo.tens.chn-30)/300*(c==='chn'?-1:1);
    const mult=clamp((c==='chn'?.88:c==='usa'?1.08:1)*sc*rnd(.92,1.1),.7,1.5);
    const q=Math.max(.01,Math.round(outCap(x)*rnd(.08,.25)*1000)/1000);
    M.off.push({id:M.nid++,c,m:k,q,yrs:Math.floor(rnd(3,6)),mult:Math.round(mult*100)/100,fav:pick(FOF[c]||['invest']),ct:0});
  }
}
A.minPct=(k,d)=>{const s=PW().mins.st[k];s.pct=clamp(s.pct+(+d),0,100);PW().mins.cfg++};
A.minRs=(k,d)=>{const s=PW().mins.st[k];s.rs=clamp(s.rs+(+d),0,90);PW().mins.cfg++};
A.minCap=k=>{const s=PW().mins.st[k];if(s.cap>=3||S.treasury<6)return;S.treasury-=6;s.cap++;S.idx.amb-=.5;PW().mins.cfg++};
A.minEmb=k=>{const s=PW().mins.st[k];s.emb=!s.emb;PW().mins.cfg++;if(s.emb&&MK[k].strat>=3){tens('chn',4);relAll(['usa','jpn','kor','deu'],-1.5)}};
A.minSell=k=>{const x=MK[k],s=PW().mins.st[k];if(s.stock<=0)return;const q=s.stock/2,v=q*spotPx(x)*1.1/1e6*KB;s.stock-=q;S.treasury+=v;addLog(`Venda de estoque de ${x.n}: ${f1(q)} ${x.u}, +${f1(v)} bi.`)};
A.offAcc=(id,mode)=>{
  const M=PW().mins,i=M.off.findIndex(o=>o.id==+id);if(i<0)return;const o=M.off[i];M.off.splice(i,1);
  M.con.push({id:o.id,c:o.c,m:o.m,q:o.q,left:o.yrs,mult:mode==='fav'?o.mult*.75:o.mult,fav:mode==='fav'?o.fav:null});
  if(mode==='fav'){FV[o.fav][2](o.m,o.c)}
  if(MK[o.m].strat>=2){if(EAST.includes(o.c))relAll(['usa'],-1.2);else if(WEST.includes(o.c))relAll(['chn'],-1.2)}
  relAll([o.c],3);addLog(`Contrato fechado: ${CN[o.c].n} compra ${o.q} ${MK[o.m].u} de ${MK[o.m].n} por ano durante ${o.yrs} anos.`);
};
A.offCnt=id=>{
  const M=PW().mins,i=M.off.findIndex(o=>o.id==+id);if(i<0)return;const o=M.off[i];
  if(luck(.4+rel(o.c)/220+(M.st[o.m].emb?.12:0)+(M.st[o.m].stock>outCap(MK[o.m])?.05:0)))o.mult=Math.round(o.mult*1.15*100)/100;
  else{M.off.splice(i,1);relAll([o.c],-3);S.toast=`${CN[o.c].n} retirou a oferta.`}
};
A.offNo=id=>{const M=PW().mins;M.off=M.off.filter(o=>o.id!=+id)};
A.conEnd=id=>{const M=PW().mins;M.con=M.con.filter(c=>c.id!=+id);S.pop-=.2};
function minYear(){
  const M=PW().mins,g=PW().geo;let rev=0,amb=0;
  MN.forEach(x=>{
    const s=M.st[x.k];
    s.px=clamp(s.px*(1+rnd(-.07,.07))+(1-s.px)*.1+(x.k==='ree'?(g.tens.chn-30)/1200:0),.5,2.2);
    let o=Math.min(outNow(x),s.res);s.res=Math.max(0,s.res-o);
    const rsv=o*s.rs/100;let free=o-rsv;s.stock+=rsv;
    // contratos têm prioridade
    M.con.filter(c=>c.m===x.k).forEach(c=>{
      const need=c.q;let take=Math.min(need,free);free-=take;if(take<need){const d=Math.min(need-take,s.stock);s.stock-=d;take+=d}
      if(take<need-.0001){relAll([c.c],-4);addLog(`Não entregamos o contrato de ${x.n} com ${CN[c.c].n}.`,'bad')}
      const v=take*spotPx(x)*c.mult/1e6;rev+=v;if(c.fav)rev-=0;
    });
    if(!s.emb)rev+=free*spotPx(x)/1e6;else s.stock+=free;
    // só o que passa do ponto de partida entra como receita nova
    rev-=x.base*x.p0/100*x.px/1e6*(x.k==='ree'?.25:1);
    amb+=Math.max(0,(s.pct-x.p0)/100)*x.strat;
  });
  M.con.forEach(c=>c.left--);M.con=M.con.filter(c=>c.left>0);
  S.treasury+=rev*KB;S.idx.amb-=amb*.35;S.ind+=Math.max(0,rev*KB)*.02;
  M.stock&&0;
  genOffers();
}
// ----- interface -----
const PTAB=[['ciencia','Ciência'],['defesa','Defesa'],['nuclear','Nuclear'],['geo','Geopolítica'],['minerais','Minerais']];
function viewPoder(){
  PW();S.ptab=S.ptab||'ciencia';
  const body={ciencia:pCiencia,defesa:pDefesa,nuclear:pNuclear,geo:pGeo,minerais:pMin}[S.ptab]();
  return `<h2>Poder do Estado</h2><div class="pills">${PTAB.map(([k,n])=>`<button class="${S.ptab===k?'on':''}" data-act="ptab" data-arg="${k}">${n}</button>`).join('')}</div>${body}`;
}
A.ptab=k=>{S.ptab=k};
const bar=(v,c='var(--gold)')=>`<div class="bar" style="margin:3px 0"><div style="width:${clamp(v,0,100)}%;background:${c}"></div></div>`;
const kp=(l,v,s='')=>`<div class="kpi"><span>${l}</span><b>${v}</b><i class="mute">${s}</i></div>`;
function pCiencia(){
  const p=PW(),rp=rpYear(),cur=p.cur?TK[p.cur]:null;
  return `<div class="kpis" style="grid-template-columns:repeat(auto-fit,minmax(120px,1fr))">${kp('Pesquisa por ano',f1(rp)+' pts','orçamento + fundo')}${kp('Investimento extra',f1(p.ct)+'% PIB','Brasil real: cerca de 1,2% público e privado')}${kp('Reserva de pontos',f0(p.bank),'usada no próximo projeto')}</div>
  <div class="panel"><div class="row" style="justify-content:space-between"><span>Fundo nacional de ciência e tecnologia</span><span class="row" style="gap:4px"><button data-act="pwCt" data-arg="-0.1">−</button><b class="mono">${f1(p.ct)}%</b><button data-act="pwCt" data-arg="0.1">+</button></span></div>
   <p class="small mute" style="margin:6px 0 0">Custa ${f1(S.pib*p.ct/100)} bi por ano. O ritmo também depende do orçamento de Indústria, ciência e agro e da qualidade da educação.</p></div>
  ${cur?`<div class="panel hi"><b>Em pesquisa: ${cur.n}</b>${bar(p.pts/cur.c*100)}<p class="small mute" style="margin:2px 0">${f0(p.pts)} de ${cur.c} pontos. ${cur.d}</p></div>`:'<div class="panel hi small">Nenhum projeto em andamento. A reserva acumula por até dois anos.</div>'}
  ${Object.keys(BR).map(b=>`<h3 style="margin:14px 0 4px">${BR[b]}</h3>${TECH.filter(t=>t.b===b).map(t=>{
    const done=ht(t.id),can=canTech(t),miss=t.req.filter(r=>!ht(r)).map(r=>TK[r].n).join(', ');
    return `<div class="panel" style="padding:8px 10px"><div class="row" style="justify-content:space-between;flex-wrap:nowrap"><b>${done?'✓ ':''}${t.n}</b><span class="tag">${t.c} pts</span></div><p class="small mute" style="margin:2px 0">${t.d}</p>${done?'':can?`<button data-act="research" data-arg="${t.id}" ${p.cur===t.id?'disabled':''}>${p.cur===t.id?'Pesquisando':'Pesquisar'}</button>`:`<span class="small dn">Requer: ${miss}</span>`}</div>`}).join('')}`).join('')}`;
}
function pDefesa(){
  const p=PW(),n=p.nuc,a=p.pre*(S.budget.def>=.6?1:.9),mr=p.pre+(p.done.prosub?8:0)+(p.done.subnuc?8:0),af=p.pre+(p.done.gripen?9:0)+(p.done.f5?9:0);
  return `<div class="kpis" style="grid-template-columns:repeat(auto-fit,minmax(120px,1fr))">${kp('Prontidão',f0(p.pre)+'/100','meta segue o orçamento')}${kp('Dissuasão',f0(p.det)+'/100',n.warh?'inclui arsenal nuclear':'só convencional')}${kp('Orçamento',f1(S.budget.def)+'% PIB','ajuste em Gabinete')}${kp('Lealdade militar',f0(S.mil)+'%','')}</div>
  <div class="panel small"><div class="row" style="justify-content:space-between"><span>Exército</span><b class="mono">${f0(clamp(a,0,100))}</b></div>${bar(a,'#8a7fd1')}<div class="row" style="justify-content:space-between"><span>Marinha</span><b class="mono">${f0(clamp(mr,0,100))}</b></div>${bar(mr,'#4f9bc9')}<div class="row" style="justify-content:space-between"><span>Força Aérea</span><b class="mono">${f0(clamp(af,0,100))}</b></div>${bar(af,'#58b88a')}
   <p class="mute" style="margin:6px 0 0">Referência: o Brasil gasta pouco mais de 1% do PIB com defesa, a maior parte com pessoal e inativos. Sem verba, a prontidão cai e o país fica exposto a incidentes de fronteira.</p></div>
  <h3 style="margin:14px 0 4px">Programas</h3>${PROGS.map(g=>{
   const run=p.prog[g.id],done=p.done[g.id],can=!g.req||ht(g.req);
   return `<div class="panel" style="padding:8px 10px"><div class="row" style="justify-content:space-between;flex-wrap:nowrap"><b>${done?'✓ ':''}${g.n}</b><span class="tag">${g.cost} bi em ${g.yrs} anos</span></div>
    <p class="small mute" style="margin:2px 0">Prontidão +${g.pre} · Dissuasão +${g.det}${g.req?` · Exige: ${TK[g.req].n}`:''}</p>${done?'<span class="small up">Concluído</span>':run?`<span class="small">Em andamento: ${run} anos restantes</span>`:`<button data-act="progBuy" data-arg="${g.id}" ${can?'':'disabled'}>Iniciar programa</button>`}</div>`}).join('')}`;
}
function pNuclear(){
  const p=PW(),n=p.nuc,b=barriers(),conf=b.filter(x=>x[2]>=100).length;
  const st=n.warh>0?'Potência nuclear':n.prog>=100?'Artefato pronto, sem teste':n.sec?'Programa militar sigiloso':n.study?'Estudo reservado':'Programa civil e naval';
  return `<div class="kpis" style="grid-template-columns:repeat(auto-fit,minmax(120px,1fr))">${kp('Situação',st)}${kp('Suspeita externa',f0(n.susp)+'/100','AIEA e inteligência')}${kp('Sanções',f0(p.sanc)+'/100',p.sanc?'tarifas e crédito':'nenhuma')}${kp('Ogivas',n.warh,n.tested?'testadas':'nenhuma')}</div>
  <div class="panel hi small"><b>Por que o Brasil não tem bomba</b><p class="mute" style="margin:4px 0 0">Nos anos 1980 os militares tocaram um "programa paralelo" (Aramar e o poço de Cachimbo). Ele foi revelado e encerrado em 1990, e o país se amarrou a tratados: Constituição de 1988, Tlatelolco, ABACC com a Argentina, AIEA e o TNP em 1998. Hoje o Brasil enriquece urânio e constrói reatores, mas só para fins pacíficos. A tabela mostra o que ainda separa o jogo dessa porta (barreira em verde = já superada neste governo): ${conf} de ${b.length}.</p></div>
  ${b.map(x=>`<div class="panel" style="padding:8px 10px"><div class="row" style="justify-content:space-between;flex-wrap:nowrap"><b>${x[0]}</b><span class="tag ${x[2]>=100?'':''}">${x[2]>=100?'superada':'barreira'}</span></div>${bar(x[2],x[2]>=100?'var(--green,#58b88a)':'#d9534f')}<p class="small mute" style="margin:2px 0">${x[1]}</p></div>`).join('')}
  <div class="panel"><b>Ações</b><div class="row" style="margin-top:6px">
   ${!n.study?'<button data-act="nucStudy">Abrir estudo reservado (-1 bi)</button>':''}
   ${!n.sec&&!n.warh?`<button class="bad" data-act="nucSecret" ${ht('nuc4')?'':'disabled'}>Iniciar programa militar sigiloso (-6 bi/ano)</button>`:''}
   ${n.sec?'<button data-act="nucStop">Suspender o programa</button>':''}
   ${n.npt&&(n.sec||n.warh||nucLegal())?'<button class="bad" data-act="nucNPT">Denunciar o TNP</button>':''}
   ${n.sec&&n.prog>=100&&!n.tested?'<button class="bad" data-act="nucTest">Realizar teste nuclear</button>':''}
   ${n.tested?'<button data-act="nucArsenal">Ampliar arsenal (+2 ogivas, -3 bi)</button>':''}</div>
   <p class="small mute" style="margin:6px 0 0">Progresso do artefato: ${f0(n.prog)}%. Pesquise Enriquecimento de alto teor e Engenharia de artefato na aba Ciência. ${nucLegal()?'A Constituição já permite.':'Sem mudar a Constituição, o programa é clandestino e um vazamento vira escândalo. Em ditadura, a regra pesa menos.'}</p></div>`;
}
function pGeo(){
  const g=PW().geo,ST=[['neutro','Não alinhado'],['oc','Ocidente'],['brics','BRICS']];
  return `<div class="panel"><b>Postura internacional</b><div class="pills">${ST.map(([k,n])=>`<button class="${g.stance===k?'on':''}" data-act="stance" data-arg="${k}" ${g.ch===S.year&&g.stance!==k?'disabled':''}>${n}</button>`).join('')}</div><p class="small mute" style="margin:2px 0 0">Aproximar-se de um bloco melhora as relações com ele a cada ano e piora com o rival. Só dá para mudar uma vez por ano. Conflitos armados até agora: ${g.wars}.</p></div>
  <h3 style="margin:12px 0 4px">Focos de tensão</h3><div class="panel">${Object.keys(HOT).map(k=>`<div class="small"><div class="row" style="justify-content:space-between"><span>${HOT[k][0]}</span><b class="mono">${f0(g.tens[k])}</b></div>${bar(g.tens[k],g.tens[k]>70?'#d9534f':g.tens[k]>45?'#e3ab3c':'#58b88a')}</div>`).join('')}<p class="small mute" style="margin:6px 0 0">Dissuasão ${f0(PW().det)}/100. Acima de 80, um foco regional pode virar incidente armado.</p></div>
  <h3 style="margin:12px 0 4px">Relações com os países</h3><div class="panel">${CT.filter(c=>c.k!=='rw').map(c=>{const r=rel(c.k);return `<div class="small"><div class="row" style="justify-content:space-between;flex-wrap:nowrap"><span>${c.n}</span><span class="row" style="gap:6px"><b class="mono">${f0(r)}</b><button style="padding:1px 8px;min-height:26px;font-size:11px" data-act="visita" data-arg="${c.k}" ${g.vis[c.k]===S.year?'disabled':''}>Visita (-0,5 bi)</button></span></div>${bar(r,c.c)}</div>`}).join('')}</div>`;
}
const offTxt=o=>{const x=MK[o.m],f=FV[o.fav];return `<div class="panel" style="padding:8px 10px"><b>${CN[o.c].n} quer ${o.q} ${x.u}/ano de ${x.n}</b><p class="small mute" style="margin:2px 0">${o.yrs} anos · ${f1(o.mult*100)}% do preço de mercado · alternativa a dinheiro: <b>${f[0]}</b> (${f[1]}), pagando 75% do preço.</p>
  <div class="row"><button class="pri" data-act="offAcc" data-arg="${o.id}" data-arg2="cash">Aceitar em dinheiro</button><button data-act="offAcc" data-arg="${o.id}" data-arg2="fav">Aceitar com favor</button><button data-act="offCnt" data-arg="${o.id}">Pedir mais</button><button data-act="offNo" data-arg="${o.id}">Recusar</button></div></div>`};
function pMin(){
  const M=PW().mins;
  return `<div class="panel hi small">Terras raras e outros minerais críticos movem a geopolítica. Você decide quanto extrair, quanto guardar como reserva estratégica, o que vender no mercado e o que negociar com cada país, em dinheiro ou em favores. Só as variações em relação ao ponto de partida entram como nova receita.</div>
  <h3 style="margin:12px 0 4px">Propostas dos países</h3>${M.off.length?M.off.map(offTxt).join(''):'<p class="small mute">Nenhuma proposta agora. Novas surgem a cada virada de ano.</p>'}
  ${M.con.length?`<h3 style="margin:12px 0 4px">Contratos ativos</h3>${M.con.map(c=>`<div class="panel small" style="padding:8px 10px"><b>${CN[c.c].n}: ${c.q} ${MK[c.m].u}/ano de ${MK[c.m].n}</b> · ${c.left} anos · ${f1(c.mult*100)}% do mercado${c.fav?` · favor: ${FV[c.fav][0]}`:''} <button style="padding:1px 8px;min-height:26px;font-size:11px" data-act="conEnd" data-arg="${c.id}">Romper</button></div>`).join('')}`:''}
  <h3 style="margin:12px 0 4px">Minas e reservas</h3>${MN.map(x=>{
   const s=M.st[x.k],o=outNow(x),stg=x.stage();
   return `<div class="panel" style="padding:8px 10px"><div class="row" style="justify-content:space-between;flex-wrap:nowrap"><b>${x.n}</b><span class="tag">${stg[1]}</span></div><p class="small mute" style="margin:2px 0">${x.note}</p>
    <div class="grid2 small mono"><div>Reserva ${f0(s.res)} ${x.u.split(' ')[0]}</div><div>Estoque ${f1(s.stock)}</div><div>Produção ${f1(o)} de ${f1(outCap(x))}</div><div>Preço ${f0(spotPx(x)).replace(/\./g,'.')} US$/t</div></div>${bar(s.pct)}
    <div class="row" style="gap:4px"><span class="small">Produção ${f0(s.pct)}%</span><button data-act="minPct" data-arg="${x.k}" data-arg2="-10">−10</button><button data-act="minPct" data-arg="${x.k}" data-arg2="10">+10</button>
    <span class="small">Reserva ${f0(s.rs)}%</span><button data-act="minRs" data-arg="${x.k}" data-arg2="-10">−</button><button data-act="minRs" data-arg="${x.k}" data-arg2="10">+</button></div>
    <div class="row" style="gap:4px;margin-top:4px"><button data-act="minCap" data-arg="${x.k}" ${s.cap>=3?'disabled':''}>Ampliar capacidade (-6 bi) ${s.cap}/3</button><button data-act="minSell" data-arg="${x.k}">Vender metade do estoque</button><button class="${s.emb?'bad':''}" data-act="minEmb" data-arg="${x.k}">${s.emb?'Liberar exportação':'Suspender exportação'}</button></div></div>`}).join('')}`;
}
// ----- leis e PECs ligadas ao tema -----
LEIS.push(
 {id:'mincrit',nome:'Política nacional de minerais críticos e estratégicos',desc:'Cria reserva estratégica, incentivo ao processamento e controle de exportação de terras raras, lítio e grafite.',ideo:-5,area:'ext',tags:['nacion','desenv','tecno'],ef:()=>{const M=PW().mins;['ree','li','gr'].forEach(k=>{M.st[k].rs=Math.max(M.st[k].rs,30)});PW().bank+=30;S.ind+=.6;S.elite-=1}},
 {id:'mineradora',nome:'Mineradora estatal de minerais estratégicos',desc:'Uma empresa pública explora terras raras e urânio. O Estado controla a oferta e assusta mineradoras.',ideo:-45,area:'ext',tags:['nacion','prog'],ef:()=>{PW().mins.st.ree.cap=Math.min(3,PW().mins.st.ree.cap+1);S.treasury-=8;S.elite-=4;S.pop+=1}},
 {id:'espacial',nome:'Programa Espacial Brasileiro: Alcântara aberta ao mercado',desc:'Licencia lançamentos comerciais e financia satélites nacionais.',ideo:20,area:'tec',tags:['desenv','nacion','tecno'],ef:()=>{PW().bank+=25;S.ind+=.4;S.treasury-=4}},
 {id:'ctfundo',nome:'Fundo Nacional de Desenvolvimento Científico sem contingenciamento',desc:'Blinda a verba de pesquisa contra cortes. Ciência avança, o caixa perde margem.',ideo:-15,area:'tec',tags:['socdem','tecno'],ef:()=>{PW().ct=Math.max(PW().ct,.8);S.elite+=.5;S.pop+=.5}},
 {id:'inteleg',nome:'Reforma da inteligência e da contrainteligência',desc:'Moderniza a ABIN e a defesa contra espionagem estrangeira e ataques cibernéticos.',ideo:20,area:'ext',tags:['tecno','conserv'],ef:()=>{PW().pre=clamp(PW().pre+4,0,100);S.scandal+=1;S.mil+=1}},
 {id:'bomba',nome:'Estudo sobre dissuasão nuclear',desc:'Autoriza estudar a opção nuclear militar. A tradição pacifista do país reage e a Argentina observa.',ideo:70,area:'ext',tags:['autor','nacion','conserv'],ef:()=>{A.nucStudy();tens('arg',8);S.cred=clamp((S.cred??70)-3,0,100)}}
);
PECCAT.push(
 {id:'nuc_perm',nome:'Autorizar armas nucleares: revoga a vedação do art. 21, XXIII',ex:'Autorizar o desenvolvimento de armas nucleares e a bomba atômica brasileira',rx:/armas nucleares|bomba atomic|bomba nuclear|dissuasao nuclear/,ideo:75,area:'ext',tags:['nacion','autor','conserv'],nota:'Muda a Constituição para tirar a trava legal. O TNP e a Argentina continuam no caminho.',ef:()=>{PW().nuc.legal=true;S.pop-=1.5;tens('arg',10);S.cred=clamp((S.cred??70)-4,0,100)}},
 {id:'ct_piso',nome:'Piso constitucional de 2% do PIB para ciência e tecnologia',ex:'Fixar um piso de 2% do PIB para ciência e tecnologia',rx:/ciencia e tecnologia|pesquisa cientifica|\bc&t\b|\bcti\b/,ideo:-15,area:'tec',tags:['socdem','tecno','desenv'],nota:'Blinda a pesquisa do contingenciamento. Pontos de pesquisa sobem.',ef:()=>{PW().ct=Math.max(PW().ct,1);S.pop+=.5}},
 {id:'min_nac',nome:'Terras raras e minerais críticos como bens estratégicos da União',ex:'Declarar terras raras e minerais críticos bens estratégicos da União',rx:/terras raras|minerais criticos|minerais estrategicos/,ideo:-40,area:'ext',tags:['nacion','desenv'],nota:'Controle público sobre a oferta, reserva estratégica e preferência por parceiros que processem aqui.',ef:()=>{const M=PW().mins;['ree','li','gr','u'].forEach(k=>{M.st[k].rs=Math.max(M.st[k].rs,40)});S.elite-=3;PW().bank+=20}},
 {id:'seg_nuc',nome:'Constitucionalizar o uso exclusivamente pacífico da energia nuclear',ex:'Reforçar na Constituição o uso exclusivamente pacífico da energia nuclear',rx:/uso pacifico|exclusivamente pacific/,ideo:-30,area:'ext',tags:['prog','socdem'],nota:'Fecha a porta para armas nucleares e melhora a imagem do país.',ef:()=>{PW().nuc.legal=false;PW().nuc.susp=Math.max(0,PW().nuc.susp-10);S.cred=clamp((S.cred??70)+3,0,100)}}
);
// ===== Regimes fiéis ao modo de governo real: presidencialismo, parlamentarismo, monarquia, ditadura e aristocracia =====
(function(){
  const old={...REGIMES};Object.keys(REGIMES).forEach(k=>delete REGIMES[k]);
  Object.assign(REGIMES,{presidencialismo:{nome:'Presidencialismo',lema:'O voto elege, a coalizão governa.',
    desc:'Você é o presidente, chefe de Estado e de governo. É eleito pelo voto direto em dois turnos, com mandato de 4 anos e uma reeleição. O Congresso é independente: você veta, edita medidas provisórias e negocia a base com ministérios e emendas. Não cai por voto de desconfiança, mas o Congresso pode abrir impeachment.',
    elec:4,need:51,decree:false,veto:true,ovr:51,disc:0,regras:['Eleição direta em 2 turnos','Mandato de 4 anos, uma reeleição','Veto e medida provisória','Base por ministérios e emendas','Impeachment pelo Congresso']}},old);
  const P=REGIMES.parlamentarismo;
  Object.assign(P,{desc:'Você é o primeiro-ministro e governa enquanto tiver a confiança da maioria do Parlamento. Não há veto: quem aprova as leis é a sua coalizão e o chefe de Estado só promulga. Pode pedir questão de confiança, tentar dissolver o Parlamento e antecipar eleições, mas cai se perder a maioria.',veto:false,disc:8,
    regras:['Governa quem tem maioria','Sem veto: a base aprova e o chefe de Estado promulga','Questão de confiança e dissolução','Voto de desconfiança derruba o governo','Eleição pode ser antecipada']});
  Object.assign(REGIMES.monarquia,{desc:'Você é o monarca. O trono é hereditário e a Coroa depende da legitimidade da dinastia e da lealdade da nobreza. O Conselho de Nobres vota, mas você pode decretar. Se morrer deixando um herdeiro menor, o poder passa a um Conselho de Regência.',
    regras:['Trono hereditário e sucessão','Legitimidade da dinastia','Decreto real custa lealdade da nobreza','Regência se o herdeiro for menor','Títulos, casamentos e Conselho de Nobres']});
  Object.assign(REGIMES.ditadura,{desc:'Sem eleições. Decretos sempre passam, mas a legitimidade vem do desempenho e da ordem, e o regime vive de censura, polícia política e do apoio dos quartéis. Pode cair por golpe de palácio, por revolta ou por pressão por abertura.',
    regras:['Sem eleições: decretos passam sempre','Legitimidade pelo desempenho e pela ordem','Censura e polícia política','Golpe de palácio e revolta','Pressão por abertura']});
  Object.assign(REGIMES.aristocracia,{desc:'As grandes casas dominam o Senado. Projetos exigem 60% das cadeiras. Você governa negociando monopólios e privilégios com as famílias, e a cada 4 anos as casas redistribuem o poder por riqueza.',
    regras:['Aprovação com 60% das cadeiras','Monopólios e privilégios às casas','Redistribuição a cada 4 anos por riqueza','Elite insatisfeita depõe o governo']});
})();
function initRG(){S.rg={t:1,max:2,mps:[],leg:S.regime==='monarquia'?72:S.regime==='ditadura'?48:60,regen:0,cens:false,guarda:60,acts:{},tit:0}}
const RG=()=>S.rg||(initRG(),S.rg);
const onceY=k=>{const a=RG().acts;if(a[k]===S.year)return false;a[k]=S.year;return true};
const luck2=p=>Math.random()<clamp(p,.03,.97);
function endGame(t,x){S.over=true;addLog(t,'bad');modal({kind:'fim',over:true,titulo:t,txt:x})}
// ilustração
const _sceneP=scene;
scene=function(k){
  if(k!=='presidencialismo')return _sceneP(k);
  return `<svg viewBox="0 0 400 170" role="img" aria-label="Ilustração do presidencialismo"><defs><linearGradient id="gpres" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#17324a"/><stop offset="1" stop-color="#4f9bc9"/></linearGradient></defs>
   <rect width="400" height="170" fill="url(#gpres)"/><circle cx="330" cy="40" r="20" fill="#f6d27a"/><rect y="140" width="400" height="30" fill="#0c171d"/>
   <rect x="70" y="112" width="260" height="28" fill="#cfd8d2"/><rect x="90" y="100" width="220" height="12" fill="#e9f0ec"/>
   <rect x="150" y="30" width="22" height="70" fill="#aab8b2"/><rect x="228" y="30" width="22" height="70" fill="#aab8b2"/><rect x="150" y="60" width="100" height="5" fill="#8fa39d"/>
   <path d="M96,100 a28,16 0 0 1 56,0z" fill="#e9f0ec"/><path d="M248,100 a28,16 0 0 0 56,0z" transform="translate(0,-16) scale(1,-1) translate(0,-184)" fill="#e9f0ec"/>
   <path d="M200,30 V10" stroke="#e9f0ec" stroke-width="2"/><path d="M200,10 h22 v10 h-22z" fill="#58b88a"/><path d="M205,15 l6,-3 l6,3 l-6,3z" fill="#e3ab3c"/>
   <path d="M120,140 L200,114 L280,140z" fill="#aab8b2"/></svg>`;
};
const _ngR=newGame;
newGame=function(){const r=_ngR.apply(this,arguments);initRG();return r};
const _arR=applyRegime;
applyRegime=function(key){_arR(key);const old=S.rg||{};initRG();S.rg.acts=old.acts||{};S.rg.leg=key==='monarquia'?72:key==='ditadura'?45:60;if(key==='ditadura')S.rg.guarda=55};
const _pkR=pjKey;
pjKey=function(){return _pkR()+(S.rg?JSON.stringify([S.rg.cens,S.rg.mps.length,S.rg.regen,S.rg.guarda|0]):'')};
// ----- textos de interface -----
function govNote(){
  if(S.regime==='presidencialismo')return '. Sem maioria o Congresso trava a sua pauta e a oposição pode abrir impeachment.';
  if(S.regime==='parlamentarismo')return '. Abaixo disso, risco de voto de desconfiança.';
  if(S.regime==='aristocracia')return '. As casas pedem monopólios em troca de votos.';
  return '';
}
function billExtra(b){
  if(S.regime==='presidencialismo')return `<button class="bad" data-act="mp" data-arg="${b.id}" ${RG().mps.length>=2?'disabled':''}>Medida provisória</button>`;
  if(S.regime==='parlamentarismo')return `<button class="bad" data-act="confianca" data-arg="${b.id}">Questão de confiança</button>`;
  return '';
}
// ----- presidencialismo: eleição direta em dois turnos -----
function runPres(res){
  const g=RG(),canRun=g.t<g.max,tot=S.ufs.reduce((a,u)=>a+res.ufs[u.sig].voters,0);
  const car=S.parties.map((p,i)=>i===0?60:Math.round(rnd(38,82)));
  const fac=S.parties.map((p,i)=>i===0?facPlayer(canRun):(.88+rnd(0,.24)));
  const nm=S.parties.map((p,i)=>i===0?(canRun?(S.prof?S.prof.nome:'Você'):'Seu sucessor'):mkNome());
  const nat=S.parties.map(()=>0),sUF={};
  S.ufs.forEach(u=>{const r=res.ufs[u.sig],w=r.w.map((x,i)=>x*fac[i]*(.7+car[i]/160)),sum=w.reduce((a,b)=>a+b,0);sUF[u.sig]=w.map(x=>x/sum);w.forEach((x,i)=>nat[i]+=r.voters*x/sum)});
  const cands=S.parties.map((p,i)=>({i,nome:nm[i],s1:nat[i]/tot,s2:null})).sort((a,b)=>b.s1-a.s1);
  let runoff=false,win=cands[0];
  if(cands[0].s1<.5){
    runoff=true;const a=cands[0],b=cands[1],pa=S.parties[a.i].ideo,pb=S.parties[b.i].ideo;let sa=a.s1,sb=b.s1;
    cands.slice(2).forEach(c=>{const pc=S.parties[c.i].ideo,wa=Math.exp(-Math.abs(pc-pa)/40),wb=Math.exp(-Math.abs(pc-pb)/40);sa+=c.s1*.85*wa/(wa+wb);sb+=c.s1*.85*wb/(wa+wb)});
    const t2m=1+govTermo()/260;if(a.i===0)sa*=t2m;if(b.i===0)sb*=t2m;
    const t2=sa+sb;a.s2=sa/t2;b.s2=sb/t2;win=a.s2>=b.s2?a:b;
  }
  return {cands,runoff,win,canRun,sUF,done:false};
}
const _reR=runElection;
runElection=function(aris){const res=_reR(aris);if(S.regime==='presidencialismo')res.pres=runPres(res);return res};
const _elR=election;
election=function(early){_elR(early);const m=S.modals[S.modals.length-1];if(S.regime==='presidencialismo'&&m&&m.kind==='apuracao'&&m.res.pres){m.tab='pres';m.titulo='Eleição presidencial e geral'}};
function applyPres(pr){
  const g=RG(),w=pr.win,me=w.i===0;
  if(me&&pr.canRun){g.t++;addLog(`Você foi reeleito presidente${pr.runoff?' no segundo turno':' no primeiro turno'}.`,'good');S.pop=clamp(S.pop+3,0,100)}
  else if(me){g.t=1;addLog('Seu sucessor venceu a eleição presidencial. Seu grupo segue no Planalto.','good');S.pop=clamp(S.pop+2,0,100)}
  else if(pr.canRun)endGame('Derrotado nas urnas',`${w.nome} (${S.parties[w.i].sigla}) venceu a eleição presidencial${pr.runoff?' no segundo turno':''}. Você entrega a faixa e volta para a oposição.`);
  else endGame('Fim do mandato',`O limite de dois mandatos terminou o seu governo e ${w.nome} (${S.parties[w.i].sigla}) venceu a sucessão. É o fim do seu tempo no Planalto.`);
}
const _clR=A.close;
A.close=()=>{const m=S.modals[0];if(m&&m.kind==='apuracao'&&m.res&&m.res.pres&&!m.res.pres.done){m.res.pres.done=true;applyPres(m.res.pres)}_clR()};
const _ahR=apurHtml;
apurHtml=function(m){
  if(!m.res.pres)return _ahR(m);
  const pr=m.res.pres,P=S.parties,f=clamp(m.t/100,0,1),fin=m.t>=100;
  const tab=(k,n)=>`<button class="${m.tab===k?'on':''}" data-act="apTab" data-arg="${k}">${n}</button>`;
  const pills=`<div class="pills" style="margin-top:8px">${tab('pres','Presidente')}${tab('leg','Congresso')}${tab('gov','Governadores')}</div>`;
  if(m.tab!=='pres')return _ahR(m).replace(/<div class="pills"[\s\S]*?<\/div>/,pills);
  const lead={};S.ufs.forEach(u=>{const r=m.res.ufs[u.sig],ff=apF(m,r),s=pr.sUF[u.sig];let b=0;s.forEach((x,i)=>{if(x>s[b])b=i});lead[u.sig]=ff>.02?P[b].cor:'#26373f'});
  const mini=`<svg viewBox="0 0 400 ${UFMAP._H}" width="100%" style="max-height:230px;background:#0a1419;border-radius:8px">${S.ufs.map(u=>`<path d="${UFMAP[u.sig].d}" fill="${lead[u.sig]}" stroke="#0a1419" stroke-width=".9"/>`).join('')}</svg>`;
  const vals=pr.cands.map(c=>({c,v:c.s1*(1+Math.sin(c.i*2.3+1)*.14*(1-f))}));const st=vals.reduce((a,x)=>a+x.v,0);
  let html=`<h2 style="margin-top:0">${m.titulo}</h2><div class="row" style="justify-content:space-between"><span class="small mute">Apuração${fin?' concluída':''}</span><b class="mono" style="color:var(--gold);font-size:20px">${(f*100).toFixed(1).replace('.',',')}%</b></div><div class="bar"><div style="width:${f*100}%"></div></div>${pills}${mini}
   <p class="small mute" style="margin:4px 0">Primeiro turno. Quem passa de 50% dos votos válidos vence sem segundo turno.</p>`;
  html+=vals.map(({c,v})=>{const p=P[c.i],pc=v/st*100;return `<div class="row" style="margin:4px 0;flex-wrap:nowrap">${badge(p,22)}<span style="width:112px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" class="small">${c.nome}</span><b class="small" style="width:40px">${p.sigla}</b><div class="bar" style="flex:1"><div style="width:${pc}%;background:${p.cor}"></div></div><span class="mono small" style="width:46px;text-align:right">${pc.toFixed(1).replace('.',',')}%</span></div>`}).join('');
  if(fin){const w=pr.win;html+=pr.runoff?`<div class="panel hi small"><b>Segundo turno:</b> ${pr.cands[0].nome} ${(pr.cands[0].s2*100).toFixed(1).replace('.',',')}% × ${pr.cands[1].nome} ${(pr.cands[1].s2*100).toFixed(1).replace('.',',')}%. Vence <b>${w.nome}</b> (${P[w.i].sigla}).</div>`:`<div class="panel hi small">Eleito no primeiro turno: <b>${w.nome}</b> (${P[w.i].sigla}).</div>`}
  html+=fin?`<div style="margin-top:12px"><button class="pri" data-act="close">Concluir</button></div>`:`<div class="row" style="margin-top:12px"><button data-act="apFast">${m.fast?'Ritmo normal':'Acelerar'}</button><button class="pri" data-act="apSkip">Ver resultado final</button></div>`;
  return html;
};
// ----- presidencialismo: medidas provisórias e impeachment -----
A.mp=id=>{
  const b=S.bills.find(x=>x.id===id),g=RG();if(!b||b.status!=='pend'||S.regime!=='presidencialismo')return;
  if(g.mps.length>=2){S.toast='Limite de duas medidas provisórias por ano.';return}
  const l=lawOf(id),s=numSnap();l.ef();const d=numDiff(s);g.mps.push({id,d});b.status='mp';S.scandal+=1;
  addLog(`Medida provisória: "${l.nome}" entrou em vigor. O Congresso tem até o fim do ano para convertê-la em lei.`,'e');ideoAct(clamp(l.ideo*.03,-3,3),'Editou MP',4);clampAll();
};
function mpYear(){
  const g=RG();if(S.regime!=='presidencialismo'||!g.mps.length)return;
  g.mps.forEach(m=>{
    const l=lawOf(m.id);let y=0;S.parties.forEach(p=>{y+=Math.round(p.seats*voteShare(p,{id:m.id,ideo:l.ideo}))});
    if(y>=R().need){addLog(`O Congresso converteu a MP "${l.nome}" em lei (${y} votos).`,'good')}
    else{numRevert(m.d);S.pop-=1.5;addLog(`A MP "${l.nome}" perdeu a eficácia: o Congresso não a votou (${y} votos). Os efeitos foram desfeitos.`,'bad')}
  });
  g.mps=[];
}
function impRisk(){const opp=100-coalSeats();return clamp((S.pop<45?(45-S.pop)*1.3:0)+S.scandal*.9+Math.max(0,opp-30)*.9+((S.grp?climaAtual():50)<40?10:0),0,100)}
function impVote(mod){
  let y=0;S.parties.forEach(p=>{if(p.player)return;const f=inCoal(p)?(p.rel<25?.55:.05):(p.rel<35?1:p.rel<55?.65:.3);y+=p.seats*f});
  y*=rnd(.9,1.1)*(mod||1);
  if(y>=67)endGame('Impeachment',`A Câmara autorizou o processo e o Senado condenou o presidente por crime de responsabilidade (${f0(y)} votos a favor). Você perde o mandato e os direitos políticos.`);
  else{S.pop=clamp(S.pop+2,0,100);S.scandal*=.7;addLog(`O pedido de impeachment foi arquivado: só ${f0(y)} votos, abaixo de 67.`,'good')}
}
function impYear(){
  if(S.regime!=='presidencialismo'||S.over)return;
  const r=impRisk();
  if(r>=45&&luck2((r-35)/120))modal({kind:'evento',ev:{ic:'papel',t:'A Câmara aceita pedido de impeachment',txt:`Com a popularidade em ${f0(S.pop)}% e a oposição com ${100-coalSeats()} cadeiras, o presidente da Câmara abre o processo por crime de responsabilidade. São necessários 2/3 em cada casa para afastá-lo.`,op:[
    {t:'Negociar ministérios e emendas com o Centrão (-15 bi)',f:()=>{S.treasury=Math.max(0,S.treasury-15);S.parties.forEach(p=>{if(!p.player)p.rel=clamp(p.rel+14,0,100)});S.pop=clamp(S.pop-1,0,100);impVote(1)}},
    {t:'Mobilizar a rua e recorrer ao Supremo',f:()=>{S.pop+=1;impVote(S.pop>40?.88:1.05)}},
    {t:'Renunciar antes da votação',f:()=>endGame('Renúncia','Para evitar o impeachment e a perda dos direitos políticos, você renuncia. O vice assume.')}]}});
}
A.emendas=()=>{if(!onceY('emen')||S.treasury<8)return;S.treasury-=8;S.parties.forEach(p=>{if(!p.player&&inCoal(p))p.rel=clamp(p.rel+10,0,100)});addLog('Você liberou emendas parlamentares aos aliados (8 bi). É o instrumento constitucional de governabilidade: a base agradece e vota mais junto.','e')};
A.rede=()=>{if(!onceY('rede'))return;S.pop+=1.2;S.scandal=Math.max(0,S.scandal-1.5);addLog('Pronunciamento em rede nacional.')};
// ----- parlamentarismo -----
function govFall(why){
  S.pop-=5;addLog(`O governo caiu: ${why}.`,'bad');
  modal({kind:'texto',ic:'papel',titulo:'O governo caiu',txt:`${why}. O Parlamento é dissolvido e há eleição imediata.`});election(true);
}
const _vtP=vote;
vote=function(id){_vtP(id);if(S.regime==='parlamentarismo'){const b=S.bills.find(x=>x.id===id);if(b&&b.status==='aprovado'){sign(id);addLog('O chefe de Estado promulgou a lei.')}}};
A.confianca=id=>{
  const b=S.bills.find(x=>x.id===id);if(!b||b.status!=='pend'||S.regime!=='parlamentarismo')return;
  _vtP(id);const nb=S.bills.find(x=>x.id===id);
  if(nb.status==='rejeitado')govFall('o Parlamento negou a questão de confiança');
  else{sign(id);S.pop+=.5;S.parties.forEach(p=>{if(inCoal(p)&&!p.player)p.rel=clamp(p.rel+2,0,100)});addLog('Questão de confiança vencida: a base se reaproxima do governo.','good')}
};
A.dissolver=()=>{
  if(S.regime!=='parlamentarismo')return;
  if(S.year-S.lastElection<1){S.toast='O chefe de Estado só aceita dissolver depois de um ano de legislatura.';return}
  if(!onceY('diss'))return;
  if(luck2(.6)){addLog('O chefe de Estado dissolveu o Parlamento a seu pedido.','e');S.pop-=1;election(true)}
  else{S.toast='O chefe de Estado recusou a dissolução e o episódio desgastou o governo.';S.pop-=2}
};
// ----- monarquia -----
const _sucR=succession;
succession=function(){
  _sucR();const g=RG();
  if(Math.random()<.4){S.monarch.age=Math.floor(rnd(6,17));g.regen=18-S.monarch.age;S.elite+=4;
    addLog(`O herdeiro tem só ${S.monarch.age} anos: um Conselho de Regência governa por ${g.regen} anos.`,'bad');
    modal({kind:'texto',ic:'coroa',titulo:'Regência',txt:`O novo rei é menor de idade. Durante ${g.regen} anos o Conselho de Nobres governa em seu nome, o decreto real fica suspenso e a nobreza cresce em influência.`})}
  g.leg=clamp(g.leg+(S.monarch.q-50)*.2,0,100);
};
A.titulo=()=>{if(S.regime!=='monarquia'||!onceY('tit'))return;const g=RG();g.tit++;S.treasury+=10;S.elite-=2;g.leg=clamp(g.leg-1,0,100);S.scandal+=2;addLog('O rei vendeu um título de nobreza (+10 bi).','e')};
A.casamento=c=>{if(S.regime!=='monarquia'||!onceY('cas')||S.treasury<3)return;S.treasury-=3;if(S.tr)S.tr.rel[c]=clamp(S.tr.rel[c]+12,0,100);RG().leg=clamp(RG().leg+3,0,100);S.cred=clamp((S.cred??70)+1,0,100);addLog(`Casamento dinástico com a casa real de ${CN[c].n}.`,'e')};
A.conselho=()=>{if(S.regime!=='monarquia'||!onceY('cons'))return;S.elite+=4;S.pop-=.8;RG().leg=clamp(RG().leg+1,0,100);addLog('O rei convocou o Conselho de Nobres para consulta.')};
// ----- ditadura -----
A.censura=()=>{if(S.regime!=='ditadura')return;RG().cens=!RG().cens;addLog(RG().cens?'A censura prévia à imprensa foi imposta.':'A censura foi suspensa.','e')};
A.policia=()=>{if(S.regime!=='ditadura'||!onceY('pol')||S.treasury<6)return;S.treasury-=6;S.revolta=Math.max(0,(S.revolta||0)-25);S.scandal+=4;S.cred=clamp((S.cred??70)-3,0,100);S.mil+=2;S.pop-=1;addLog('A polícia política desarticulou a oposição (6 bi).','bad')};
A.plebiscito=()=>{if(S.regime!=='ditadura'||!onceY('plb'))return;const g=RG();g.leg=clamp(g.leg+15,0,100);S.cred=clamp((S.cred??70)-4,0,100);S.pop-=1;addLog('Plebiscito de fachada: o regime "confirmou" o mandato.','bad')};
A.guarda=()=>{if(S.regime!=='ditadura'||!onceY('gua')||S.treasury<5)return;S.treasury-=5;const g=RG();g.guarda=clamp(g.guarda+18,0,100);S.mil-=1;addLog('A guarda palaciana foi reforçada (5 bi).')};
// ----- aristocracia -----
A.mono=pid=>{
  const p=partyById(pid);if(!p||p.player||S.regime!=='aristocracia'||(p.mono||0)>=2)return;
  p.mono=(p.mono||0)+1;p.rel=clamp(p.rel+15,0,100);S.funds+=6;S.ind-=.4;S.pop-=1;S.scandal+=2;addLog(`A casa ${p.sigla} recebeu um monopólio comercial.`,'bad');clampAll();
};
// ----- virada de ano e crises por regime -----
function regYear(){
  const g=RG();
  if(S.regime==='monarquia'){
    g.leg=clamp(g.leg+(S.monarch.q-50)*.03+(S.pop-50)*.03+(S.elite-50)*.03-S.scandal*.04-(g.regen>0?2:0),0,100);
    if(g.regen>0){g.regen--;S.elite=clamp(S.elite+1,0,100)}
  }else if(S.regime==='ditadura'){
    g.leg=clamp(g.leg+(S.growth-2)*1.2+(S.mil-50)*.02+(S.pop-50)*.03-1-(g.cens?1:0),0,100);
    if(g.cens){S.scandal*=.8;S.cred=clamp((S.cred??70)-2,0,100);if(S.pop<35)S.revolta=(S.revolta||0)+6}
    g.guarda=clamp(g.guarda-4-(S.pop<35?4:0)+(S.mil-50)*.05,0,100);
  }
}
const _eyR=endYear;
endYear=function(){mpYear();const r=_eyR.apply(this,arguments);if(!S.over)regYear();return r};
const _crR=crises;
crises=function(){
  if(S.over)return;const g=RG();
  impYear();
  if(!S.over&&S.regime==='monarquia'){
    if(g.leg<8)return endGame('Guerra civil sucessória','Um pretendente tomou as armas, parte da nobreza e do exército aderiu e a dinastia perdeu o trono.');
    if(g.leg<22&&luck2(.4))modal({kind:'evento',ev:{ic:'coroa',t:'Um pretendente reivindica a coroa',txt:`A legitimidade da dinastia está em ${f0(g.leg)}%. Um primo distante, apoiado por parte da nobreza, diz ser o herdeiro legítimo.`,op:[
      {t:'Esmagar a conspiração com a guarda real (-6 bi)',f:()=>{S.treasury-=6;S.mil+=4;S.pop-=3;g.leg=clamp(g.leg+6,0,100)}},
      {t:'Comprar o apoio dos nobres com concessões',f:()=>{S.elite+=8;S.treasury-=10;g.leg=clamp(g.leg+8,0,100);S.scandal+=3}}]}});
  }
  if(!S.over&&S.regime==='ditadura'){
    if(g.leg<30)S.revolta=(S.revolta||0)+(30-g.leg)*.5;
    if(g.guarda<25&&luck2(.3))return endGame('Golpe de palácio','A guarda do palácio se voltou contra você de madrugada. Os generais instalaram um novo chefe.');
  }
  if(!S.over)_crR();
};
// ----- mudança de regime: plebiscito entre democracias -----
const _chR=changeRegime;
changeRegime=function(key,how){
  const dem=['parlamentarismo','presidencialismo'];
  if(key!==S.regime&&how==='legal'&&dem.includes(key)&&dem.includes(S.regime)){
    const ok=luck2(.3+S.pop/200);
    if(!ok){S.pop-=2;addLog('O plebiscito sobre o sistema de governo foi derrotado: o regime continua.','bad');S.toast='O eleitor rejeitou a mudança de sistema no plebiscito.';return}
    addLog('O plebiscito aprovou a mudança do sistema de governo.','good');
  }
  _chR(key,how);
};
// ----- painel do regime -----
function viewRegime(){
  const g=RG(),rg=R(),m=(l,v,c)=>meter(l,v,c);
  const bt=(a,t,arg,dis,cls)=>`<button class="${cls||''}" data-act="${a}" ${arg!==undefined?`data-arg="${arg}"`:''} ${dis?'disabled':''}>${t}</button>`;
  let body='';
  if(S.regime==='presidencialismo'){
    const nxt=S.lastElection+4,risk=impRisk();
    body=`<p class="small">Mandato ${g.t} de ${g.max>9?'ilimitado':g.max} · próxima eleição em ${nxt}. ${g.t>=g.max?'<b class="dn">Você não pode concorrer de novo: um sucessor do seu partido disputa.</b>':'Você pode se candidatar à reeleição.'}</p>
     ${m('Risco de impeachment',risk,risk>55?'r':'g')}<p class="small mute">Cresce com impopularidade, escândalos e oposição grande. Para afastar o presidente, a Câmara e o Senado precisam de 2/3.</p>
     <p class="small">Medidas provisórias ativas: ${g.mps.length} de 2. Elas valem na hora, mas o Congresso precisa convertê-las em lei até o fim do ano, ou os efeitos são desfeitos.</p>
     <div class="row">${bt('emendas','Liberar emendas (-8 bi)',undefined,S.treasury<8||g.acts.emen===S.year)}${bt('rede','Pronunciamento em rede nacional',undefined,g.acts.rede===S.year)}</div>`;
  }else if(S.regime==='parlamentarismo'){
    const cs=coalSeats();
    body=`<p class="small">Você governa enquanto tiver a confiança da maioria. Seu chefe de Estado é cerimonial: promulga as leis, não veta.</p>${m('Maioria da coalizão',cs,cs>=51?'g':'r')}
     <p class="small mute">Abaixo de 51 cadeiras, o Parlamento pode aprovar um voto de desconfiança e derrubar o governo. Na pauta, use a <b>questão de confiança</b>: se perder, o governo cai.</p>
     <div class="row">${bt('dissolver','Pedir dissolução do Parlamento',undefined,g.acts.diss===S.year)}</div>`;
  }else if(S.regime==='monarquia'){
    body=`<p class="small">Monarca com ${S.monarch.age} anos, qualidade ${S.monarch.q}. ${g.regen>0?`<b class="dn">Regência por mais ${g.regen} anos: decretos suspensos.</b>`:''}</p>${m('Legitimidade da dinastia',g.leg,g.leg<30?'r':'g')}${m('Lealdade da nobreza',S.elite,S.elite<30?'r':'g')}
     <p class="small mute">Se a legitimidade cair, pretendentes reivindicam o trono. Se a nobreza se rebelar, a monarquia vira aristocracia.</p>
     <div class="row">${bt('titulo','Vender título de nobreza (+10 bi)',undefined,g.acts.tit===S.year)}${bt('conselho','Convocar o Conselho de Nobres',undefined,g.acts.cons===S.year)}</div>
     <p class="small mute" style="margin:8px 0 2px">Casamento dinástico (-3 bi, melhora a relação):</p><div class="row">${['esp','nld','jpn','deu'].map(c=>bt('casamento',CN[c].n,c,g.acts.cas===S.year||S.treasury<3)).join('')}</div>`;
  }else if(S.regime==='ditadura'){
    body=`<p class="small">Sem eleições e sem freios, o regime se sustenta pelos quartéis e pela ordem.</p>${m('Legitimidade (desempenho e ordem)',g.leg,g.leg<30?'r':'g')}${m('Lealdade dos quartéis',S.mil,S.mil<35?'r':'g')}${m('Lealdade da guarda palaciana',g.guarda,g.guarda<30?'r':'g')}
     <p class="small mute">Censura: <b>${g.cens?'ligada':'desligada'}</b>. Ela reduz escândalos e custa credibilidade; com povo furioso, alimenta a revolta.</p>
     <div class="row">${bt('censura',g.cens?'Suspender a censura':'Impor censura',undefined,false,g.cens?'':'bad')}${bt('policia','Polícia política (-6 bi)',undefined,g.acts.pol===S.year||S.treasury<6,'bad')}${bt('plebiscito','Plebiscito de fachada',undefined,g.acts.plb===S.year)}${bt('guarda','Reforçar a guarda (-5 bi)',undefined,g.acts.gua===S.year||S.treasury<5)}</div>`;
  }else if(S.regime==='aristocracia'){
    body=`<p class="small">O Senado das Casas só aprova com 60% das cadeiras. Cada casa quer privilégios. Monopólios compram lealdade, mas pesam no povo, na economia e na imagem.</p><div class="row">${S.parties.filter(p=>!p.player).map(p=>bt('mono',`Monopólio à casa ${p.sigla} (${p.mono||0}/2)`,p.id,(p.mono||0)>=2)).join('')}</div>`;
  }
  return `<div class="panel hi"><div class="row" style="justify-content:space-between"><b>${rg.nome}</b><span class="small mute">${rg.lema}</span></div><p class="small mute" style="margin:6px 0">${rg.regras.map(r=>`<span class="tag">${r}</span>`).join('')}</p>${body}</div>`;
}
const _vcR=viewCong;viewCong=()=>viewRegime()+_vcR();
PECCAT.push({id:'reeleicao_ilim',nome:'Reeleição ilimitada do chefe de governo',ex:'Instituir reeleição ilimitada para o presidente',rx:/reeleicao ilimitada|sem limite de (mandatos|reeleic)|reeleger indefinidamente/,ideo:60,area:'pol',tags:['autor','popul'],nota:'Retira o limite de mandatos. A elite política e a oposição veem risco para a democracia.',ef:()=>{RG().max=99;S.scandal+=4;S.pop-=1;S.cred=clamp((S.cred??70)-3,0,100)}},
 {id:'fim_reeleicao',nome:'Mandato único sem reeleição',ex:'Instituir mandato único de 5 anos sem reeleição',rx:/mandato unico/,ideo:-5,area:'pol',tags:['tecno','popul'],nota:'Todo chefe de governo cumpre um só mandato.',ef:()=>{RG().max=1;S.term=5;S.scandal=Math.max(0,S.scandal-4);S.pop+=2}});
PEC_EX.push('Instituir o presidencialismo','Instituir reeleição ilimitada para o presidente');
render();
const WMAP={"AFG":"M482.4,96.4L484.5,97.2L486.0,96.9L486.4,96.0L489.1,95.0L489.5,93.2L491.2,92.8L491.5,92.0L496.3,93.4L497.7,92.7L498.4,93.1L499.0,92.2L500.2,92.2L501.6,90.2L502.7,90.7L502.9,93.3L503.7,94.0L506.5,92.4L510.0,92.6L510.3,93.2L505.8,94.1L503.7,94.5L502.5,95.5L503.2,97.5L502.2,98.4L501.8,100.0L499.9,100.0L500.6,101.4L499.4,101.9L498.5,103.3L498.6,104.6L497.9,105.2L495.6,105.3L495.4,105.9L493.9,105.9L492.8,107.1L492.7,108.9L490.1,109.8L488.7,109.7L488.3,110.1L485.1,110.2L481.7,109.1L483.6,107.1L483.4,105.7L481.9,105.3L481.1,102.2L481.9,101.0L481.1,100.7L482.4,96.4Z","AGO":"M392.7,186.7L394.9,191.5L396.9,191.0L398.0,191.3L398.8,189.5L400.2,189.0L401.2,189.0L401.0,189.8L403.5,189.8L403.8,194.6L404.4,195.4L404.3,198.0L407.8,197.7L408.0,202.0L403.9,202.0L403.8,208.9L406.4,212.0L402.8,212.9L397.9,212.6L396.5,211.5L388.1,211.8L386.9,210.8L383.5,211.5L383.3,210.2L384.4,205.3L385.5,202.5L387.3,200.1L387.5,198.5L385.8,193.8L386.5,192.5L385.5,189.0L384.5,187.6L386.8,186.7L392.7,186.7ZM384.9,186.3L384.4,186.5L383.8,184.9L385.2,183.6L386.0,184.3L384.9,185.3L384.9,186.3Z","ALB":"M401.2,82.9L400.9,83.7L402.0,85.7L400.3,87.8L398.8,86.4L398.6,85.4L399.1,83.2L398.6,82.2L399.5,81.1L401.0,82.1L401.2,82.9Z","ARE":"M463.2,121.2L463.6,121.7L468.0,121.5L472.1,117.3L472.8,119.7L471.8,119.7L472.0,121.5L471.1,121.9L470.0,125.0L464.0,123.9L463.2,121.2Z","ARG":"M229.0,293.9L222.7,293.2L222.7,288.3L224.5,291.0L227.1,292.3L229.9,292.8L229.0,293.9ZM230.1,221.9L231.2,223.5L232.0,221.7L234.3,221.8L238.3,225.8L239.9,226.2L244.4,228.6L244.7,229.6L242.8,232.9L247.0,233.8L248.6,233.5L250.4,231.8L250.7,229.9L251.7,229.5L252.7,230.7L252.7,232.4L249.7,234.5L244.7,239.6L243.0,248.8L245.5,250.6L245.3,252.1L246.5,253.1L246.4,254.1L244.5,256.9L241.5,258.1L235.3,258.3L235.7,262.3L234.5,263.1L232.5,263.4L230.5,262.6L229.8,263.2L230.0,265.3L231.4,266.0L232.5,265.3L233.1,266.4L231.2,267.1L229.6,268.5L228.9,271.8L227.0,271.8L225.4,272.9L224.8,274.6L226.8,276.2L228.7,276.6L228.0,278.6L225.7,279.8L224.4,282.3L222.5,283.2L221.7,284.2L222.4,286.5L223.7,287.7L216.2,287.0L215.3,285.7L215.4,284.1L214.0,284.2L213.3,283.4L213.2,281.1L214.7,280.2L215.3,278.8L215.1,277.7L216.9,273.0L216.7,271.7L217.6,271.3L217.3,270.5L216.4,270.0L217.1,269.1L216.2,268.3L215.7,265.8L216.5,265.3L216.2,262.7L217.2,258.5L218.4,257.7L217.8,253.6L219.3,252.2L219.2,250.4L220.4,248.2L220.4,246.2L219.9,245.9L218.9,242.1L220.2,239.9L220.0,237.8L220.7,235.8L223.4,232.4L222.8,231.5L223.2,230.8L223.2,227.2L225.3,226.1L225.8,223.3L227.5,221.4L230.1,221.9Z","ARM":"M447.2,84.6L449.9,84.2L451.1,85.2L450.7,85.7L451.8,86.5L451.2,87.2L453.0,88.1L453.0,89.6L452.3,89.7L451.5,88.1L447.3,86.4L447.2,84.6Z","ATF":"M497.9,279.6L501.1,280.6L500.6,282.0L497.5,282.1L497.9,279.6Z","AUS":"M650.8,262.6L652.7,263.3L656.6,262.8L656.7,265.4L656.0,266.1L655.8,267.9L655.1,267.3L653.7,268.8L652.1,268.6L649.4,263.4L649.5,262.4L650.8,262.6ZM647.1,203.8L647.8,205.5L649.1,204.7L650.7,206.5L651.0,209.3L651.8,210.7L652.8,215.1L657.7,218.2L657.4,218.8L658.6,220.1L659.4,222.5L660.2,222.0L661.0,222.9L661.5,222.6L661.8,224.9L665.7,228.8L666.3,230.6L666.2,233.2L667.1,235.0L665.8,242.7L664.9,244.7L663.4,245.7L660.7,251.5L660.0,255.3L658.8,256.0L656.6,256.1L652.6,258.8L649.8,257.4L650.1,256.3L647.2,258.3L641.3,256.6L640.0,255.2L639.1,252.5L638.2,251.6L636.2,251.3L636.9,250.3L636.4,248.7L635.4,250.2L633.7,250.6L635.8,247.0L635.6,245.4L632.7,248.0L632.0,249.8L630.4,248.9L630.5,247.7L628.2,245.3L628.5,244.8L622.7,242.4L619.1,242.6L614.2,244.1L612.3,243.9L608.4,245.6L607.3,247.6L599.8,247.8L596.0,250.1L593.3,250.1L590.1,248.3L590.1,247.0L591.4,246.2L591.6,243.9L589.2,235.9L588.3,235.0L588.1,233.3L586.7,230.7L587.6,231.6L586.9,229.6L588.5,231.1L588.4,230.0L586.8,226.9L587.7,224.0L587.5,222.8L588.3,221.2L588.5,222.9L589.3,221.4L593.4,218.9L594.9,219.0L598.5,217.3L601.7,216.7L604.5,213.5L604.6,211.4L606.0,209.6L606.9,211.5L607.7,211.0L607.0,210.0L607.6,208.9L608.5,209.4L608.8,207.8L610.3,205.8L611.3,205.5L611.4,204.8L612.3,205.1L612.3,204.6L614.1,204.0L616.7,206.2L619.2,206.5L618.8,205.3L620.7,203.0L620.4,202.4L621.2,201.2L622.4,200.4L625.2,200.2L625.1,199.1L623.6,198.4L624.7,198.1L627.1,199.5L630.6,200.5L633.0,199.7L633.9,200.8L632.6,202.8L631.9,202.9L632.2,203.7L630.9,205.9L631.0,206.5L636.6,210.5L638.2,211.0L638.5,211.7L640.4,212.4L641.8,211.7L643.4,206.6L643.0,203.7L644.3,197.9L645.0,197.1L645.6,198.2L645.7,199.5L647.0,201.8L647.1,203.8Z","AUT":"M394.0,69.3L393.8,70.2L392.7,70.2L393.1,70.7L392.0,72.4L389.3,73.0L384.8,72.2L384.3,71.5L382.1,72.3L379.9,71.9L379.0,71.5L379.2,70.6L379.8,70.5L380.8,71.1L381.1,70.5L384.3,70.2L385.9,70.7L385.8,68.9L387.2,67.7L388.7,68.4L390.5,67.3L393.9,68.3L394.0,69.3Z","AZE":"M450.0,87.5L451.5,88.1L452.3,89.7L450.9,89.4L449.9,88.4L449.6,87.6L450.0,87.5ZM454.7,84.3L455.6,84.5L457.2,83.0L459.2,85.7L460.8,86.4L459.1,86.6L458.4,89.0L457.7,89.5L457.8,90.6L456.0,89.6L456.7,88.5L456.1,87.9L455.4,88.0L453.0,89.6L453.0,88.1L451.2,87.2L451.8,86.5L449.9,84.2L450.4,83.9L453.0,84.6L453.3,84.4L452.3,83.2L452.8,82.9L454.7,84.3Z","BDI":"M418.7,183.7L418.0,180.1L419.3,180.3L419.9,179.0L420.9,179.2L421.1,180.0L421.5,181.2L419.5,183.6L418.7,183.7Z","BEL":"M366.6,62.3L369.9,62.0L372.3,63.5L371.3,66.2L369.6,65.2L368.6,65.4L366.2,63.5L365.3,63.5L365.0,62.7L366.6,62.3Z","BEN":"M365.4,160.3L363.7,160.6L363.2,159.1L363.3,154.1L362.9,152.6L361.5,151.2L361.8,150.0L364.3,148.0L365.7,147.3L367.2,148.6L367.6,150.6L367.4,152.0L365.8,154.0L365.4,155.4L365.4,160.3Z","BFA":"M354.3,153.0L353.0,152.4L351.3,153.0L350.4,152.6L349.2,151.4L349.6,148.4L351.1,146.6L352.0,144.6L353.0,144.9L356.0,142.3L359.0,141.1L360.7,141.5L360.9,143.5L362.0,144.9L362.0,146.0L364.4,146.5L364.3,148.0L361.8,150.0L354.1,150.1L354.3,153.0Z","BGD":"M545.3,126.0L545.3,127.6L544.6,127.2L544.7,129.0L542.8,124.4L541.0,124.3L541.2,125.2L540.5,126.4L538.1,126.0L537.1,122.5L537.4,121.2L536.2,120.6L537.9,119.0L536.4,117.9L537.1,116.4L539.7,117.5L539.8,119.0L544.8,119.6L543.8,121.5L542.9,121.6L542.3,122.8L543.4,123.9L543.7,122.6L544.3,122.5L545.3,126.0Z","BGR":"M405.3,77.8L405.9,78.6L411.1,78.9L414.5,77.9L417.1,78.9L415.3,81.4L416.0,82.6L414.3,82.3L412.2,83.0L412.2,84.1L410.4,84.3L409.0,83.5L405.9,84.0L405.8,82.6L404.8,81.9L406.0,80.0L405.0,79.0L404.8,78.2L405.3,77.8Z","BHS":"M204.9,122.3L204.4,122.4L203.2,120.5L203.6,119.1L204.2,119.2L204.9,122.3ZM204.4,116.1L202.2,116.5L202.0,115.7L203.0,115.5L204.3,115.6L204.4,116.1ZM206.0,116.1L205.7,117.7L205.3,116.2L204.4,115.1L206.0,116.1Z","BIH":"M398.0,76.4L398.7,76.4L398.2,77.3L399.2,78.2L398.9,79.2L397.4,80.0L397.1,81.2L393.8,79.0L391.5,76.5L391.9,75.6L392.6,76.1L394.0,75.6L398.0,76.4Z","BLR":"M407.0,56.7L408.9,56.7L411.1,55.9L411.5,54.7L413.2,54.0L413.0,53.0L416.4,51.8L418.5,52.4L418.7,52.9L421.7,53.2L421.5,54.8L423.5,57.0L425.4,57.9L422.6,58.5L423.1,59.3L423.6,60.6L421.9,60.8L421.2,61.3L421.1,62.3L410.7,61.1L407.1,61.8L406.4,59.8L407.6,59.4L407.0,56.7Z","BLZ":"M181.7,135.2L183.4,133.7L183.8,134.0L183.6,135.9L183.3,138.0L182.1,139.4L181.5,139.4L181.7,135.2Z","BOL":"M234.3,221.8L232.0,221.7L231.2,223.5L230.1,221.9L227.5,221.4L225.8,223.3L224.3,223.6L222.5,218.2L223.1,216.1L222.1,215.2L220.8,212.1L222.1,209.8L221.2,208.0L221.7,207.2L221.3,206.4L222.1,205.3L222.7,201.2L220.9,197.7L223.5,197.9L226.7,195.5L229.3,195.1L229.2,199.1L231.4,201.0L233.6,201.4L236.6,203.2L239.0,203.9L239.5,206.7L238.9,206.7L239.7,209.3L243.5,209.3L243.4,211.5L244.5,212.1L245.0,213.4L244.1,216.1L244.3,217.3L243.7,217.8L243.6,217.1L241.8,216.0L236.4,216.6L234.6,222.3L234.3,221.8Z","BRA":"M244.7,239.6L249.7,234.5L252.7,232.4L252.7,230.7L251.7,229.5L250.7,229.9L251.4,226.1L249.2,226.0L248.4,222.5L247.1,221.9L246.2,222.4L244.1,221.9L244.3,219.0L243.7,217.8L244.3,217.3L244.1,216.1L245.0,213.4L244.5,212.1L243.4,211.5L243.5,209.3L239.7,209.3L238.9,206.7L239.5,206.7L239.0,203.9L236.6,203.2L233.6,201.4L231.4,201.0L229.2,199.1L229.3,195.1L226.7,195.5L223.5,197.9L218.9,197.8L219.0,194.5L217.4,195.8L215.6,195.8L214.9,194.6L213.5,194.5L214.0,193.5L212.0,190.3L212.6,189.0L213.8,188.3L213.6,187.2L214.2,185.4L218.4,183.2L220.2,183.3L221.2,176.4L220.8,175.1L220.0,174.3L220.0,172.7L221.5,172.6L221.6,171.8L220.4,171.5L220.4,170.2L224.3,170.2L224.9,169.5L225.9,171.5L226.2,171.2L227.3,172.3L228.9,172.2L233.3,169.1L233.2,168.7L231.5,168.5L231.3,165.7L230.4,165.1L233.8,165.7L238.1,164.1L238.8,163.2L238.5,162.6L239.6,162.5L240.0,163.0L239.8,164.0L240.9,165.3L240.1,167.9L240.7,170.0L242.9,171.2L245.3,169.7L248.0,170.0L248.1,168.5L249.8,168.4L251.8,169.3L252.4,168.7L253.2,169.4L254.1,169.3L256.7,164.9L257.4,164.8L259.0,169.8L260.1,170.1L260.1,171.6L258.6,173.4L259.2,174.1L262.8,174.4L262.8,176.6L264.4,175.2L270.2,177.3L271.2,178.6L270.8,179.8L273.2,179.1L277.1,180.2L280.0,180.2L283.0,182.0L285.6,184.4L288.8,185.1L289.5,185.8L290.5,189.9L289.7,193.5L285.9,197.9L283.2,202.3L282.7,202.3L282.1,203.9L282.2,208.0L281.5,212.8L280.8,213.6L280.5,216.5L278.5,219.4L278.1,221.6L276.5,222.5L276.0,223.8L270.7,224.7L267.1,226.3L264.7,228.0L263.0,230.2L263.1,233.0L262.2,236.2L260.8,237.4L258.6,241.3L255.5,244.0L254.6,246.1L253.3,247.3L252.7,246.1L253.6,245.1L252.4,243.6L246.0,239.4L244.7,239.6Z","BRN":"M588.4,164.1L590.9,162.1L590.7,164.5L589.7,164.5L589.3,165.2L588.4,164.1Z","BTN":"M543.4,113.5L544.2,114.2L544.1,115.6L539.5,115.8L537.7,115.0L539.0,113.0L540.0,112.4L543.4,113.5Z","BWA":"M411.3,214.2L414.6,218.2L415.4,218.5L416.0,220.6L417.6,221.0L418.9,221.9L414.2,225.2L413.0,227.4L411.9,227.6L411.3,229.3L410.1,229.8L406.6,228.8L405.6,229.3L403.2,232.0L401.8,232.2L401.5,230.1L399.8,227.8L399.8,221.4L401.8,221.3L401.8,213.6L406.4,212.8L407.2,213.7L410.2,212.3L411.3,214.2Z","CAF":"M390.6,157.8L395.9,156.8L397.8,155.2L397.6,154.4L400.1,154.3L402.0,153.3L403.4,150.9L405.7,149.7L407.1,152.0L406.9,154.4L410.2,156.9L410.2,157.6L412.4,159.7L412.9,161.0L414.7,162.5L411.3,162.5L410.3,163.2L408.8,162.8L406.6,163.9L405.7,163.7L404.8,165.2L401.9,164.5L398.9,163.0L397.1,164.8L396.9,166.3L394.3,165.8L392.0,169.0L391.7,167.4L389.0,163.6L389.1,160.4L390.6,157.8Z","CAN":"M232.7,72.7L236.0,72.9L234.3,74.0L231.7,73.1L231.2,72.3L232.0,71.7L232.7,72.7ZM236.4,67.2L232.8,66.5L231.0,65.5L231.7,65.3L234.3,65.9L236.4,67.2ZM113.0,68.5L112.0,68.8L108.7,67.8L105.9,65.6L103.9,65.2L103.3,63.5L108.5,64.6L110.2,66.4L112.2,67.3L113.0,68.5ZM247.7,63.7L246.4,65.6L247.7,64.9L249.1,65.4L248.4,66.1L250.1,66.7L251.1,66.2L253.0,66.8L252.4,68.4L253.8,68.1L254.7,70.6L253.9,72.5L251.6,72.2L252.1,70.4L251.5,70.1L249.2,72.0L248.0,71.9L249.4,70.9L247.5,70.4L241.5,70.4L241.2,69.8L242.4,69.0L241.5,68.4L243.2,67.1L245.3,63.7L248.3,61.7L249.2,61.8L247.7,63.7ZM94.6,56.4L96.5,56.3L95.9,58.7L97.6,60.5L96.8,60.5L95.6,59.5L93.5,56.8L93.6,56.2L94.6,56.4ZM201.5,38.8L200.7,39.9L199.8,39.7L199.4,38.9L200.1,38.3L201.5,38.8ZM196.2,37.6L193.9,38.8L192.5,38.7L192.0,38.1L193.5,37.1L196.2,37.2L196.2,37.6ZM189.7,31.2L190.0,32.1L191.1,31.8L196.7,33.8L196.9,34.8L198.4,34.7L199.8,35.4L198.0,36.1L194.9,35.5L193.8,34.6L189.0,36.8L188.3,35.6L185.6,35.8L187.3,34.7L188.2,31.0L189.7,31.2ZM208.3,27.9L206.0,28.0L205.5,27.0L206.4,25.8L208.2,25.5L209.8,26.1L209.8,27.0L208.3,27.9ZM168.7,23.7L167.5,24.4L164.8,23.8L163.1,24.0L160.4,23.0L162.2,22.4L163.6,21.4L166.9,22.4L168.7,23.7ZM178.9,22.8L178.9,25.1L181.6,23.4L184.0,24.7L183.4,26.4L185.3,27.8L188.8,24.4L189.0,22.0L194.8,22.5L197.4,23.6L197.6,24.6L196.1,25.8L197.5,27.0L197.2,28.0L193.3,29.5L190.5,29.9L188.5,29.2L185.4,33.1L183.0,34.6L180.2,34.7L178.6,35.6L178.5,37.0L176.1,37.3L171.5,41.5L170.7,43.2L170.6,45.8L173.6,46.1L175.4,49.8L178.2,49.4L181.9,50.3L185.4,52.2L190.0,53.7L195.5,54.0L195.1,55.9L195.7,58.1L197.2,60.5L200.2,62.6L201.7,61.9L202.8,59.6L201.8,56.2L200.3,55.1L203.5,54.1L205.8,52.5L206.9,51.0L206.8,49.6L205.4,47.7L203.0,46.1L205.3,43.8L203.8,38.4L205.2,37.9L210.7,38.7L212.3,38.2L216.6,40.2L217.3,41.0L220.8,41.2L221.4,45.7L223.3,46.1L224.7,47.4L227.6,46.2L230.8,42.7L237.2,50.1L236.4,51.4L240.9,53.9L245.3,55.2L246.1,57.0L247.7,57.3L248.5,58.1L248.6,60.6L245.7,62.1L242.5,62.9L239.9,64.7L227.2,64.7L225.5,66.3L223.0,67.2L217.8,72.1L219.5,71.8L222.7,68.9L226.9,67.1L229.9,66.9L231.7,68.0L229.8,69.4L231.1,73.4L233.7,74.5L237.0,74.2L239.0,71.7L239.1,73.3L240.4,74.1L237.9,75.5L233.5,76.8L229.3,79.2L227.8,79.1L227.7,77.2L231.1,75.5L225.7,75.8L224.4,74.6L224.4,71.6L223.5,71.0L222.2,71.3L221.5,70.8L220.0,72.4L218.7,75.1L217.2,75.5L217.0,76.1L210.3,76.1L206.4,79.1L202.6,79.1L201.7,79.4L202.1,80.7L194.6,83.3L193.8,82.4L195.7,79.2L194.9,75.3L192.8,74.3L193.1,73.9L191.7,72.8L190.8,73.0L190.2,72.0L183.2,68.9L181.5,69.5L178.3,69.0L176.7,69.3L171.3,68.1L170.4,66.5L169.7,66.6L169.7,67.4L114.1,67.4L108.8,64.3L105.1,63.4L104.0,61.5L104.3,60.2L101.7,59.2L101.4,57.5L99.0,55.9L98.9,54.8L100.0,53.7L100.0,52.4L96.6,51.0L93.3,46.9L89.0,43.9L85.1,45.9L81.9,43.5L78.0,42.8L78.0,22.4L87.0,24.1L91.2,22.5L94.1,22.8L100.4,21.3L101.8,22.2L103.3,21.7L103.7,20.7L105.1,20.9L108.5,22.9L111.2,21.4L111.4,23.0L113.9,22.7L114.6,22.1L117.1,22.2L124.8,23.9L129.5,24.1L132.2,25.2L129.4,26.3L133.0,26.8L140.1,26.1L142.2,27.4L144.4,26.3L142.4,25.4L143.7,24.7L147.7,24.3L151.3,26.0L153.6,25.9L157.1,26.9L163.1,26.6L162.9,25.2L164.7,24.8L167.8,25.6L167.7,27.6L169.0,25.9L170.6,25.9L171.5,23.8L167.1,21.5L167.2,19.1L169.6,17.6L172.2,17.9L174.2,18.9L177.0,21.3L175.2,22.4L178.9,22.8ZM131.7,15.0L130.7,16.0L135.1,15.3L137.9,16.4L140.2,15.3L142.0,16.0L143.6,18.2L144.6,17.2L143.2,15.0L145.0,14.7L149.2,15.9L151.1,19.6L158.0,21.7L157.8,22.6L154.5,22.8L155.8,23.7L155.1,24.5L145.8,23.7L142.0,24.4L133.4,24.9L132.3,23.9L129.6,23.3L127.8,23.5L125.3,21.8L135.2,20.9L131.3,20.4L124.2,20.6L123.1,19.8L127.8,18.9L121.2,18.4L124.3,15.9L129.6,14.5L131.7,15.0ZM151.0,14.3L149.2,15.7L146.1,14.2L146.8,13.9L151.0,14.3ZM207.3,15.0L207.5,15.6L200.4,15.6L198.2,14.5L198.3,13.7L199.3,13.6L203.9,13.8L207.3,15.0ZM186.9,14.9L188.5,16.2L190.3,14.5L195.4,13.6L198.8,15.8L198.5,17.3L202.5,16.6L204.4,15.8L211.5,17.9L211.8,18.8L215.5,18.4L217.6,19.7L222.4,20.6L224.2,21.5L226.1,23.5L222.4,24.5L230.3,26.4L233.2,28.4L236.3,28.6L235.7,30.1L232.2,32.6L226.6,29.6L224.0,29.9L223.7,31.1L229.4,34.0L230.7,36.1L230.0,37.7L222.4,35.3L227.3,38.5L227.7,39.3L218.0,37.2L215.5,36.1L216.2,35.5L210.3,33.3L210.4,33.9L204.6,34.3L202.9,33.5L204.2,31.9L212.1,31.6L211.4,30.8L214.7,27.6L214.1,26.7L210.3,24.9L206.3,24.1L207.5,23.6L205.4,22.2L202.1,21.4L201.0,22.0L197.4,22.3L182.6,20.8L181.0,20.1L183.1,19.1L180.2,19.1L179.6,16.9L181.1,14.9L183.2,14.0L188.3,13.5L186.9,14.9ZM159.3,13.4L161.7,13.8L165.2,13.6L165.8,14.2L163.9,15.2L166.9,16.2L166.6,18.1L163.3,19.0L161.4,18.8L155.0,16.3L155.0,15.6L159.1,15.9L156.9,14.4L159.3,13.4ZM173.6,15.7L171.5,17.3L169.2,17.3L167.9,15.3L168.0,14.3L169.0,13.3L171.0,12.8L179.0,13.4L176.0,15.3L173.6,15.7ZM119.1,18.7L113.8,19.8L112.8,18.8L108.1,17.7L112.1,13.7L110.2,12.4L116.9,12.1L124.9,12.6L129.0,14.2L121.6,16.3L119.1,17.8L119.1,18.7ZM172.8,10.9L171.7,11.8L168.8,11.6L166.4,11.0L167.4,10.0L170.3,9.5L172.8,10.9ZM163.0,7.1L164.5,8.1L164.6,9.3L163.7,10.9L158.2,10.7L158.3,9.5L155.0,9.6L154.9,8.0L163.0,7.1ZM143.6,8.3L144.4,9.0L148.2,8.8L148.6,9.8L147.4,10.9L132.5,12.2L132.3,11.5L136.4,10.5L127.4,10.8L124.6,10.4L127.3,8.3L129.2,7.7L134.8,8.4L138.4,9.7L141.9,9.8L139.0,7.8L140.8,7.0L142.9,7.2L143.6,8.3ZM170.6,6.3L172.9,7.0L176.8,7.0L178.5,7.7L178.1,8.5L181.6,9.5L187.2,9.8L197.7,9.3L199.9,10.1L200.3,11.0L199.1,11.6L196.1,12.1L183.7,12.2L175.2,11.2L174.2,9.0L172.2,8.0L165.8,7.1L166.5,6.2L170.6,6.3ZM127.6,5.1L127.3,6.8L125.8,7.5L117.0,8.9L114.3,8.4L121.8,5.4L127.6,5.1ZM172.3,5.4L167.7,5.3L167.1,4.7L171.2,4.7L172.3,5.4ZM139.6,5.0L135.9,5.6L132.9,4.9L134.6,4.2L140.3,4.4L139.6,5.0ZM140.7,3.0L138.2,3.5L134.9,3.2L137.0,2.5L140.7,3.0ZM168.3,4.2L165.4,4.7L163.8,4.2L162.7,2.5L166.5,2.7L168.9,3.4L168.3,4.2ZM159.9,3.6L160.7,4.5L157.4,4.3L154.1,3.6L149.6,3.5L151.6,2.9L149.2,2.4L149.0,1.5L152.9,1.8L158.3,2.6L159.9,3.6ZM186.0,0.7L188.4,1.4L181.9,3.7L178.4,3.9L174.2,3.6L172.1,2.7L172.1,1.9L173.7,1.3L170.1,1.4L167.8,0.6L166.6,-0.3L169.4,-2.0L171.4,-2.1L170.5,-2.6L175.2,-2.7L177.7,-1.6L184.4,-0.7L186.0,0.7ZM223.0,-6.8L232.6,-6.3L236.3,-5.7L236.2,-5.1L224.7,-3.3L229.0,-3.3L221.1,-1.3L217.6,0.4L206.2,1.5L208.9,1.7L207.6,2.1L209.2,3.2L200.5,6.1L200.8,6.6L204.2,6.5L204.2,7.0L198.9,8.3L193.7,7.7L187.8,8.0L181.0,7.7L180.8,6.6L184.5,6.1L183.5,4.6L190.0,5.4L187.3,4.0L184.1,3.5L185.7,2.7L189.2,2.2L189.8,1.4L187.0,0.6L186.1,-0.5L193.2,-0.2L196.3,-1.0L184.8,-1.1L181.3,-1.9L177.3,-3.4L176.8,-4.1L186.1,-5.0L189.0,-5.8L193.6,-5.0L195.2,-6.2L201.4,-6.8L223.0,-6.8Z","CHE":"M379.2,70.6L379.0,71.5L380.9,72.0L380.7,72.9L378.4,73.0L377.9,73.8L376.6,73.6L374.5,74.4L373.0,73.0L372.0,73.3L372.1,72.3L373.5,71.1L373.5,70.6L376.6,70.4L377.0,69.9L379.2,70.6Z","CHL":"M222.7,288.3L222.7,293.2L226.1,293.3L225.4,294.1L223.7,294.8L221.5,294.6L215.5,292.4L210.7,288.8L217.8,291.5L219.5,289.0L221.3,288.1L222.7,288.3ZM223.6,220.6L224.3,223.6L225.8,223.3L226.0,223.9L225.3,226.1L223.2,227.2L223.2,230.8L222.8,231.5L223.4,232.4L220.7,235.8L220.0,237.8L220.2,239.9L218.9,242.1L219.9,245.9L220.4,246.2L220.4,248.2L219.2,250.4L219.3,252.2L217.8,253.6L218.4,257.7L217.2,258.5L216.2,262.7L216.5,265.3L215.7,265.8L216.2,268.3L217.1,269.1L216.4,270.0L217.3,270.5L217.6,271.3L216.7,271.7L216.9,273.0L215.1,277.7L215.3,278.8L214.7,280.2L213.2,281.1L213.3,283.4L214.0,284.2L215.4,284.1L215.3,285.7L216.2,287.0L222.9,287.6L220.1,288.1L218.3,288.9L218.0,290.9L217.1,291.0L214.9,290.3L210.1,287.5L209.5,286.2L210.0,284.9L209.0,283.4L208.8,279.7L209.6,277.6L211.7,276.0L208.7,275.3L210.6,273.4L211.3,269.8L213.5,270.6L214.6,266.1L213.2,265.5L212.6,268.2L211.3,267.9L212.6,260.7L213.6,259.3L212.8,254.7L213.7,254.6L217.1,244.4L216.7,241.1L217.3,239.3L217.0,236.7L218.2,234.0L219.8,220.4L219.3,213.8L220.3,213.2L220.8,212.1L221.8,213.6L222.1,215.2L223.1,216.1L222.5,218.2L223.6,220.6Z","CHN":"M580.7,133.3L579.0,134.4L577.3,133.7L577.3,131.8L578.2,130.8L580.4,130.2L581.6,130.3L582.0,131.1L580.7,133.3ZM615.3,65.7L618.8,66.4L621.2,68.0L622.0,70.0L625.0,70.0L630.1,68.5L626.2,75.8L623.8,75.4L622.1,76.2L622.6,78.0L622.3,80.6L621.3,80.6L621.3,81.7L620.0,80.5L619.2,81.7L616.1,82.6L616.4,83.8L614.7,83.7L613.7,83.0L612.4,84.5L608.5,87.1L602.1,89.4L603.2,88.3L602.8,87.5L604.3,86.0L603.3,84.9L599.3,87.2L598.0,88.6L596.1,88.7L595.1,89.7L596.1,91.2L597.8,91.5L597.8,92.5L599.4,93.1L601.6,91.6L604.7,92.5L605.0,93.6L602.2,94.2L599.3,96.5L598.3,98.0L600.5,99.2L601.2,101.4L603.8,105.0L603.8,106.6L602.5,107.2L603.0,108.4L604.2,109.1L603.4,112.6L602.3,112.7L597.3,120.5L591.8,124.4L589.5,124.6L588.3,125.6L587.6,124.9L586.5,126.0L581.6,127.4L580.9,129.7L579.8,129.8L579.3,128.2L579.7,127.4L574.1,126.5L573.1,125.6L573.5,124.4L571.6,124.0L570.7,123.1L569.0,124.3L565.4,124.5L563.3,125.4L563.6,127.9L562.5,127.8L562.3,126.4L560.8,127.0L558.5,125.8L559.1,124.0L557.8,123.6L557.3,121.6L555.2,122.0L555.4,119.4L557.3,117.6L557.4,114.1L555.8,112.3L552.5,112.1L553.2,111.2L552.2,109.9L550.8,110.8L549.1,110.3L545.0,113.3L543.4,113.5L541.5,112.9L540.0,112.4L537.6,114.6L537.5,112.9L536.2,113.3L531.6,112.6L528.5,111.2L527.8,110.2L524.7,108.4L523.1,107.8L522.2,108.3L519.4,106.8L517.5,105.4L516.9,103.0L518.4,103.3L518.4,102.2L517.6,101.1L517.8,99.3L515.7,96.8L512.4,95.9L511.8,94.2L510.0,92.6L509.7,90.5L507.9,90.2L507.4,88.2L507.9,87.7L507.6,87.2L510.9,85.7L513.1,86.0L513.8,84.6L516.4,84.4L517.1,83.5L520.2,82.3L520.4,80.6L521.7,80.0L519.9,76.3L524.9,74.9L526.4,71.0L530.3,71.7L531.4,70.8L531.5,68.6L533.2,68.4L535.5,66.7L536.0,68.3L537.7,69.4L540.6,70.2L541.9,72.0L541.2,74.5L541.9,75.5L547.0,76.1L550.6,77.7L552.7,81.0L561.7,81.2L566.6,82.8L569.0,82.8L569.9,83.5L572.3,82.3L580.8,80.7L583.7,78.8L582.7,77.3L583.7,75.9L586.9,76.5L592.0,74.5L594.8,72.5L599.3,72.4L599.5,71.6L596.1,69.4L594.6,70.2L591.5,70.2L591.0,69.3L593.4,65.5L595.8,66.3L598.6,64.9L598.6,64.0L601.5,60.9L601.5,59.7L600.4,59.2L602.0,58.1L607.1,57.7L611.9,59.1L615.3,65.7Z","CIV":"M354.3,163.1L350.7,162.7L344.6,164.4L344.9,161.5L342.8,159.9L343.4,155.8L344.3,155.3L343.4,152.6L344.2,151.5L346.3,151.9L347.6,151.0L347.9,152.0L349.2,151.4L351.3,153.0L353.0,152.4L354.3,153.0L354.9,156.0L353.5,160.3L354.3,163.1Z","CMR":"M386.2,169.0L379.3,168.9L379.6,167.2L377.0,164.1L377.0,163.5L378.5,159.9L380.2,158.6L382.1,159.5L383.5,158.7L387.1,150.4L388.8,148.8L389.2,147.6L388.4,146.8L388.4,146.1L389.0,146.0L389.8,147.3L389.8,150.2L390.9,152.2L388.3,152.1L387.9,153.2L390.0,154.8L390.9,157.2L389.1,160.4L389.0,163.6L391.7,167.4L392.0,169.0L391.9,170.2L388.7,169.1L386.2,169.0Z","COD":"M421.7,166.3L421.5,168.8L422.3,169.1L419.8,172.6L419.2,176.8L418.0,180.1L418.6,181.1L418.8,186.8L421.5,192.0L418.0,192.2L416.9,193.8L417.3,194.8L416.7,199.6L418.7,200.8L419.2,200.4L419.4,202.7L417.9,202.7L416.3,200.6L414.8,200.3L414.3,199.1L413.1,199.8L411.5,199.5L410.8,198.5L408.6,198.4L408.5,197.7L404.3,198.0L404.4,195.4L403.8,194.6L403.5,189.8L401.0,189.8L401.2,189.0L400.2,189.0L398.8,189.5L398.0,191.3L396.9,191.0L394.9,191.5L392.7,186.7L386.8,186.7L384.6,187.2L384.4,186.5L385.3,184.8L386.5,184.5L387.2,183.7L388.3,183.7L389.2,184.7L392.0,181.6L391.9,179.8L392.8,177.7L395.3,174.8L395.8,170.1L396.8,167.6L397.1,164.8L397.9,163.7L398.9,163.0L401.9,164.5L404.8,165.2L405.7,163.7L406.6,163.9L408.8,162.8L409.6,163.3L411.3,162.5L414.7,162.5L416.0,164.3L416.9,164.6L419.4,163.9L421.7,166.3Z","COG":"M386.0,184.3L385.2,183.6L383.8,184.9L382.2,182.6L383.7,181.4L383.0,179.9L385.0,179.1L385.2,178.1L386.2,179.2L388.0,179.3L388.6,178.3L388.6,175.1L387.7,173.8L388.6,171.3L388.1,170.9L386.6,171.1L386.2,169.0L388.7,169.1L391.9,170.2L392.0,169.0L394.3,165.8L396.9,166.3L395.0,175.5L392.8,177.7L391.9,179.8L392.0,181.6L389.2,184.7L388.3,183.7L386.0,184.3Z","COL":"M209.3,174.2L207.4,173.0L205.2,173.1L204.7,172.1L202.3,170.9L202.0,170.2L202.8,170.1L203.1,168.2L204.1,168.1L205.7,165.5L205.0,165.0L205.4,163.8L204.9,161.8L205.4,161.2L205.0,159.4L204.2,158.2L204.5,157.2L205.1,157.3L205.5,156.7L205.1,155.4L206.3,155.1L208.7,153.4L209.0,150.8L210.2,149.8L213.2,149.5L216.5,146.9L217.7,147.6L217.3,148.3L216.1,148.7L214.2,151.2L213.4,154.0L214.4,154.2L215.3,156.5L215.1,157.8L216.1,158.7L219.8,158.8L221.2,160.7L224.6,160.3L225.3,160.7L224.4,164.1L225.4,166.7L224.4,167.8L225.6,169.0L226.2,171.2L225.9,171.5L224.9,169.5L224.3,170.2L220.4,170.2L220.4,171.5L221.6,171.8L221.5,172.6L220.0,172.7L220.0,174.3L220.8,175.1L221.2,176.4L220.2,183.3L218.6,182.0L219.9,179.8L218.4,178.8L213.9,178.9L212.7,176.7L209.8,174.0L209.3,174.2Z","CRI":"M194.1,156.0L193.0,155.6L192.7,154.2L190.7,153.0L190.0,152.0L189.8,153.1L188.7,152.3L188.7,150.5L188.1,150.2L188.6,149.8L190.7,149.8L192.2,150.6L192.7,150.1L194.9,153.1L194.1,153.3L194.6,154.5L194.1,156.0Z","CUB":"M195.5,123.5L198.8,123.7L201.4,125.2L203.3,125.0L207.0,127.8L208.8,128.2L208.7,128.8L210.1,128.9L211.6,129.8L210.1,130.6L204.5,130.7L205.8,129.5L203.7,128.8L202.6,127.0L196.4,125.7L195.7,125.2L196.4,124.7L194.4,124.6L191.9,126.3L190.1,126.3L192.4,124.4L195.5,123.5Z","-99":"M457.9,153.4L455.6,156.5L453.9,156.5L447.4,153.9L445.1,150.9L446.3,149.0L448.2,151.2L457.9,149.1L457.9,153.4Z","CYP":"M427.9,97.7L426.0,98.8L425.0,98.5L424.5,97.6L426.4,97.4L427.9,97.7Z","CZE":"M393.9,68.3L390.5,67.3L388.7,68.4L385.0,66.2L384.5,64.6L386.7,63.6L388.6,62.8L390.0,62.8L391.0,63.5L392.5,63.7L392.4,64.3L393.4,64.7L393.7,64.2L395.1,64.4L395.3,65.1L396.8,65.2L397.7,66.3L393.9,68.3Z","DEU":"M379.8,54.4L379.9,55.2L381.9,55.7L381.9,56.5L385.0,55.5L388.2,57.0L388.7,58.2L388.1,58.7L390.0,62.8L388.6,62.8L384.5,64.6L385.0,66.2L387.2,67.7L385.8,68.9L385.9,70.7L384.3,70.2L381.1,70.5L380.8,71.1L377.0,69.9L376.6,70.4L374.9,70.4L375.2,68.8L376.2,67.4L372.4,66.4L372.0,61.2L373.2,61.2L373.7,60.4L374.2,58.4L373.8,57.6L375.9,57.1L376.2,57.5L377.6,56.5L377.1,54.4L379.8,54.4Z","DJI":"M446.2,146.3L446.6,147.9L445.4,148.4L446.3,149.0L445.6,150.2L444.6,149.9L443.5,149.9L443.3,148.6L444.7,146.6L445.6,146.8L446.2,146.3Z","DNK":"M385.4,53.0L384.2,54.8L382.1,53.6L381.8,52.7L384.7,51.9L385.4,53.0ZM381.8,51.2L379.3,53.3L379.8,54.4L378.6,54.7L377.1,54.4L376.2,53.2L376.5,50.4L377.1,49.8L378.8,49.6L381.2,48.4L380.5,50.2L380.7,50.8L381.8,51.2Z","DOM":"M216.6,131.1L218.4,130.7L220.1,131.2L220.5,132.0L221.6,131.9L221.5,132.6L223.4,133.5L222.6,134.3L220.1,133.9L219.0,134.4L218.7,133.9L217.2,135.7L216.7,135.3L216.1,133.4L216.6,133.1L216.6,131.1Z","DZA":"M384.0,122.9L371.4,131.3L366.3,132.5L366.3,131.1L364.1,130.1L363.6,129.1L342.6,114.4L342.7,111.2L345.9,109.6L349.5,108.7L350.3,107.6L352.6,106.7L352.7,105.1L354.8,104.1L357.4,103.8L357.8,102.9L355.7,97.5L361.0,95.0L366.3,93.9L370.6,94.1L372.5,93.2L376.8,93.6L376.3,98.6L375.0,99.8L375.2,101.4L378.1,104.1L379.6,109.9L379.4,116.3L378.6,117.2L380.6,120.9L381.5,120.5L383.1,121.5L384.0,122.9Z","ECU":"M199.4,181.3L200.5,179.7L200.0,178.7L199.3,179.8L198.1,178.8L198.5,178.2L198.1,176.2L198.8,175.9L200.0,173.1L199.8,172.2L202.3,170.9L204.7,172.1L205.2,173.1L206.8,173.4L207.4,173.0L209.3,174.2L209.5,175.9L208.9,177.3L206.7,179.6L204.3,180.4L202.7,183.8L201.6,184.7L200.8,183.6L199.1,183.5L199.4,181.3Z","EGY":"M429.8,109.8L427.8,113.8L424.6,109.2L428.2,117.1L431.4,121.9L431.1,123.7L433.7,126.1L410.0,126.1L410.0,110.4L409.4,108.6L409.9,107.3L409.6,106.3L410.3,105.3L413.0,105.2L417.8,106.8L420.2,105.5L422.0,105.3L423.4,105.6L423.9,106.7L424.4,106.0L427.5,106.6L428.5,106.0L429.8,109.8Z","ERI":"M444.7,146.6L441.8,143.2L440.1,142.3L438.2,141.9L437.0,142.4L435.8,141.4L435.2,143.0L432.9,142.6L433.7,137.1L435.8,136.0L436.8,134.8L438.5,139.3L446.2,146.3L445.6,146.8L444.7,146.6Z","ESP":"M341.9,82.9L342.0,81.3L341.2,80.4L344.0,78.8L356.2,79.5L357.0,80.4L360.7,81.3L361.4,80.9L363.7,81.9L366.0,81.6L366.1,82.8L364.2,84.3L361.6,84.8L360.2,86.7L359.4,88.5L360.2,89.7L359.1,90.7L358.6,92.1L357.1,92.5L355.7,94.2L353.2,94.2L351.3,94.2L349.2,95.8L348.3,95.6L347.0,93.6L345.1,93.3L344.9,92.5L345.9,91.1L345.3,90.5L345.8,89.1L345.0,87.8L345.9,87.6L346.3,84.5L347.2,84.0L346.7,82.9L344.0,83.1L343.5,82.0L341.9,82.9Z","EST":"M408.6,48.3L408.9,47.0L408.1,47.3L406.9,46.5L406.7,45.2L411.7,44.3L416.0,44.6L416.3,45.0L414.8,46.3L415.4,48.3L414.6,49.0L412.9,49.0L410.3,47.9L408.6,48.3Z","ETH":"M435.8,141.4L437.0,142.4L438.2,141.9L440.1,142.3L443.2,144.7L444.7,146.6L443.3,148.6L443.5,149.9L445.6,150.2L445.1,150.9L447.4,153.9L453.9,156.5L455.6,156.5L449.9,163.0L447.3,163.1L445.5,164.7L444.3,164.7L443.7,165.4L442.3,165.4L441.5,164.7L439.7,165.6L439.1,166.5L436.2,166.1L433.7,164.2L432.3,164.2L431.6,163.5L431.6,162.3L430.6,161.9L429.4,159.6L427.1,157.1L425.9,157.0L426.6,155.8L427.7,155.7L428.5,150.8L429.5,150.2L430.5,147.6L431.7,146.6L432.9,142.6L435.2,143.0L435.8,141.4Z","FIN":"M417.2,23.8L416.9,25.3L420.0,26.7L418.1,28.4L420.4,30.9L419.1,32.7L420.9,34.3L420.1,35.8L423.0,37.2L422.3,38.4L416.1,42.4L405.7,43.8L404.6,42.6L402.6,41.9L403.1,39.8L402.1,37.8L403.1,36.5L410.8,32.4L410.6,31.4L407.8,30.4L407.1,29.6L407.1,26.2L401.3,23.7L402.5,23.1L404.7,24.3L409.5,24.7L411.4,23.7L412.4,22.1L415.5,21.4L418.0,22.2L417.2,23.8Z","FJI":"M716.7,211.6L717.4,212.2L717.1,213.4L714.8,213.4L714.6,212.4L715.3,211.7L716.7,211.6ZM718.7,210.4L717.5,210.9L717.2,210.1L718.8,209.5L720.0,208.8L720.0,209.9L718.7,210.4Z","FLK":"M237.6,286.6L240.0,285.3L241.7,285.9L242.9,285.0L244.5,286.0L243.9,286.7L241.2,287.4L240.3,286.6L238.6,287.6L237.6,286.6Z","FRA":"M379.1,82.3L378.5,84.0L377.6,83.5L377.1,82.1L378.8,80.4L379.1,82.3ZM367.2,64.4L368.6,65.4L369.6,65.2L373.3,67.0L376.2,67.4L375.2,68.8L374.9,70.4L373.5,70.6L373.5,71.1L372.1,72.3L372.0,73.3L373.0,73.0L373.7,73.9L374.2,75.4L373.5,76.0L374.0,77.7L375.1,78.0L374.9,78.9L373.1,80.2L369.1,79.6L366.2,80.3L366.0,81.6L363.7,81.9L361.4,80.9L360.7,81.3L357.0,80.4L356.2,79.5L357.2,78.2L357.6,73.9L354.1,70.5L351.0,69.7L350.8,68.1L353.4,67.6L356.8,68.2L356.1,65.7L358.0,66.6L362.7,64.9L363.3,63.2L365.0,62.7L365.3,63.5L366.2,63.5L367.2,64.4Z","GAB":"M382.2,182.6L378.8,178.6L377.7,175.6L379.0,171.7L382.6,171.6L382.6,169.0L385.9,168.9L386.0,169.9L386.6,171.1L388.1,170.9L388.6,171.3L387.7,173.8L388.6,175.1L388.6,178.3L388.0,179.3L386.2,179.2L385.2,178.1L385.0,179.1L383.0,179.9L383.7,181.4L382.2,182.6Z","GBR":"M348.7,55.3L347.6,56.8L344.9,56.4L345.3,55.2L344.9,54.1L346.5,54.0L348.7,55.3ZM354.0,46.4L351.9,48.8L356.1,48.5L355.6,50.3L353.8,52.2L355.8,52.4L357.8,55.2L359.1,55.5L360.9,58.8L363.4,59.3L363.1,60.7L362.1,61.3L362.9,62.4L361.1,63.6L355.0,64.1L354.1,63.7L352.8,64.7L350.9,64.5L349.5,65.3L348.4,64.9L351.4,62.6L353.2,62.1L350.0,61.8L349.5,60.9L351.6,60.2L350.5,59.0L350.8,57.6L353.8,57.8L354.1,56.6L352.7,55.2L350.3,54.8L349.8,54.2L350.6,53.2L349.9,52.6L348.8,53.7L348.7,51.6L347.7,50.5L348.4,48.2L350.0,46.5L354.0,46.4Z","GEO":"M443.1,83.6L443.4,82.7L442.9,81.2L440.6,80.2L440.2,79.2L444.8,80.0L447.9,81.4L449.1,81.1L450.9,81.5L452.8,82.9L452.3,83.2L453.3,84.4L453.0,84.6L450.4,83.9L447.2,84.6L445.2,83.5L443.1,83.6Z","GHA":"M362.1,161.0L356.1,163.7L354.3,163.1L353.5,160.3L354.9,156.0L354.1,150.1L357.6,150.0L360.0,150.0L361.4,155.8L361.1,158.9L362.1,161.0Z","GIN":"M343.1,157.2L341.6,158.0L340.5,155.3L339.0,155.8L338.8,153.8L337.8,152.1L335.1,152.5L333.5,154.6L329.7,149.9L330.6,148.9L332.5,148.2L332.6,146.6L335.0,147.1L337.0,146.9L337.1,147.7L337.9,147.4L339.7,148.2L341.7,147.2L343.2,149.1L342.8,150.4L343.4,150.5L343.9,151.7L343.4,152.6L344.3,155.3L343.4,155.8L343.1,157.2Z","GMB":"M326.3,145.3L326.6,144.4L328.8,144.3L329.2,143.8L330.6,144.3L331.9,143.9L332.3,144.6L331.4,145.0L329.7,144.5L328.1,145.4L326.3,145.3Z","GNB":"M329.7,149.9L327.8,148.9L326.6,147.0L328.9,146.5L332.6,146.6L332.5,148.2L330.6,148.9L329.7,149.9Z","GNQ":"M379.0,171.7L378.6,171.4L379.3,168.9L382.6,169.0L382.6,171.6L379.0,171.7Z","GRC":"M407.4,96.3L408.5,97.0L412.6,97.2L412.3,97.8L409.4,98.0L407.0,97.2L407.4,96.3ZM413.2,83.6L412.1,85.2L409.9,84.9L407.4,85.5L408.8,86.7L406.7,87.0L405.6,85.9L405.3,86.4L406.7,88.7L405.9,89.2L408.1,90.8L408.1,92.1L406.2,91.5L406.8,92.6L405.5,92.8L406.3,94.7L405.0,94.8L403.3,93.8L402.2,90.6L400.4,88.4L401.3,86.0L402.0,85.1L405.5,84.1L409.0,83.5L410.4,84.3L412.2,84.1L412.2,83.0L413.2,83.6Z","GRL":"M266.5,-5.7L273.2,-7.0L280.2,-6.9L282.8,-7.7L305.8,-7.7L318.3,-5.9L314.6,-5.1L296.2,-4.8L297.2,-4.4L304.3,-4.6L310.3,-3.9L314.2,-4.6L315.9,-3.8L313.7,-2.5L328.5,-4.2L334.5,-3.7L335.6,-2.8L326.3,-0.8L319.9,-0.4L324.5,-0.3L320.6,2.7L320.7,5.1L323.1,6.6L316.6,7.3L320.3,8.5L320.8,10.3L318.7,10.5L321.3,12.4L316.8,12.6L319.1,13.4L318.5,14.2L312.9,14.6L315.4,16.0L315.4,17.0L311.4,16.1L310.4,16.7L313.1,17.2L315.7,18.5L316.5,20.3L312.9,20.7L308.9,18.6L309.6,20.1L307.3,21.2L315.3,21.5L304.5,25.1L296.4,25.8L294.4,26.7L291.6,29.0L287.3,30.5L280.4,31.6L278.7,33.0L278.6,34.5L277.6,35.9L274.4,37.6L275.2,39.3L273.2,43.3L270.4,43.4L267.5,41.6L263.5,41.6L261.5,40.4L260.2,38.3L256.7,35.6L255.7,34.2L255.4,32.2L252.7,30.2L253.4,28.6L252.1,27.9L254.0,25.3L257.0,24.5L258.3,21.9L253.1,23.3L250.6,22.6L250.5,21.1L251.3,20.0L257.2,20.5L252.0,18.4L250.0,18.7L248.3,18.1L250.6,16.1L245.4,11.5L242.8,10.7L242.8,9.7L237.5,8.5L223.0,8.6L217.2,6.5L226.5,5.7L217.9,5.1L213.4,4.3L213.7,3.4L228.6,1.3L229.4,0.5L224.0,-0.3L225.7,-1.1L235.5,-2.9L234.7,-3.8L245.6,-4.8L251.7,-4.8L253.9,-4.1L259.2,-5.3L271.0,-3.6L266.2,-4.8L266.5,-5.7Z","GTM":"M179.8,144.1L176.6,143.2L175.5,142.3L175.5,140.8L176.5,139.0L179.1,139.0L179.1,138.2L177.1,136.4L178.0,136.4L178.0,135.2L179.9,135.2L181.7,135.2L181.5,139.4L183.5,139.7L181.7,141.2L181.7,142.0L179.8,144.1Z","GUF":"M254.9,168.5L253.2,169.4L252.9,168.8L251.8,169.3L251.0,168.9L252.0,166.0L251.0,163.3L252.1,161.4L254.2,162.2L256.7,164.9L254.9,168.5Z","GUY":"M240.5,155.7L243.0,157.9L243.1,159.1L243.8,159.1L245.7,160.9L245.4,162.9L244.2,163.5L243.9,165.1L244.8,166.7L245.4,166.7L246.9,169.8L245.3,169.7L242.9,171.2L240.7,170.0L240.1,167.9L240.9,165.3L239.8,164.0L240.0,163.0L239.6,162.5L238.5,162.6L237.2,161.0L237.7,159.4L239.4,158.6L238.7,157.8L238.9,157.0L240.5,155.7Z","HND":"M185.4,145.7L184.4,144.8L184.3,143.7L183.0,143.8L181.3,142.6L181.7,141.2L184.2,139.4L190.0,139.1L193.7,141.3L191.1,142.1L190.2,141.8L188.4,143.8L187.8,143.4L186.5,144.0L186.5,145.1L185.4,145.7Z","HRV":"M397.7,74.1L398.8,75.6L398.0,76.4L394.0,75.6L392.6,76.1L391.9,75.6L391.5,76.5L395.3,80.4L397.1,81.2L396.9,81.6L392.0,79.3L390.3,77.7L390.8,77.6L389.8,75.9L388.5,75.6L387.9,76.5L387.4,75.0L389.2,74.7L390.7,75.1L391.5,73.4L393.1,72.8L395.3,74.0L396.9,74.4L397.7,74.1Z","HTI":"M213.6,130.6L216.6,131.1L216.6,133.1L216.1,133.4L216.6,134.7L213.1,134.3L212.2,134.7L211.1,134.0L211.3,133.3L214.6,133.8L215.3,133.3L214.4,132.4L214.4,131.6L213.2,131.2L213.6,130.6Z","HUN":"M392.4,72.1L393.1,70.7L392.7,70.2L393.8,70.2L394.0,69.3L395.7,70.1L401.6,68.2L403.7,68.9L405.3,69.2L405.4,69.8L404.2,70.3L402.0,73.2L396.9,74.4L395.3,74.0L392.4,72.1Z","IDN":"M601.4,196.2L600.6,196.2L597.9,194.7L599.8,194.3L601.6,195.6L601.4,196.2ZM608.9,196.0L606.9,196.2L608.0,194.1L609.9,193.2L610.2,194.3L608.9,196.0ZM595.8,191.5L596.5,192.1L597.8,191.9L598.3,192.8L594.6,193.6L593.5,193.5L594.2,192.3L595.3,192.3L595.8,191.5ZM605.8,191.5L605.5,192.7L602.5,193.3L599.8,193.1L599.8,192.3L601.4,191.8L602.7,192.5L604.0,192.3L605.8,191.5ZM577.2,188.6L581.1,188.9L581.5,188.0L585.2,189.0L586.0,190.4L589.0,190.8L591.4,192.1L589.1,192.9L586.9,192.1L581.2,191.6L578.9,190.7L576.6,190.8L572.9,189.9L572.6,189.0L570.7,188.8L572.1,186.7L574.5,186.9L577.0,187.9L577.2,188.6ZM629.4,187.4L628.4,188.9L628.6,186.5L629.0,185.8L629.4,187.4ZM614.5,181.4L613.7,182.2L612.4,181.8L612.0,180.8L614.0,180.7L614.5,181.4ZM620.9,180.6L621.7,182.3L620.0,181.4L617.2,181.4L615.8,181.3L616.3,180.1L618.7,180.0L620.9,180.6ZM628.3,176.4L628.8,179.9L630.9,181.2L632.6,178.9L634.9,177.6L636.7,177.6L642.0,179.6L642.1,193.7L640.3,192.0L638.3,191.5L637.8,192.1L635.2,192.2L636.1,190.4L637.3,189.8L636.8,187.5L635.9,185.6L632.0,183.8L630.3,183.6L627.3,181.6L626.7,182.7L626.0,182.9L625.5,181.1L624.0,180.0L627.6,179.3L627.4,178.7L624.5,178.7L623.7,177.4L621.9,177.0L621.0,176.0L624.8,174.7L628.0,175.6L628.3,176.4ZM610.5,170.8L608.9,173.0L607.4,173.4L605.4,173.0L600.4,173.4L600.1,175.0L601.9,177.0L603.0,176.0L606.7,175.3L606.5,176.3L605.6,175.9L604.8,177.2L603.0,178.1L604.9,180.8L604.5,181.6L606.3,184.1L606.3,185.5L605.3,186.2L604.5,185.4L605.4,183.6L603.5,184.5L603.0,183.9L603.2,183.0L601.8,181.7L601.9,179.6L600.6,180.3L600.9,185.9L599.6,186.2L598.7,185.6L599.3,183.6L599.0,181.5L598.2,181.5L597.5,180.0L600.1,172.7L601.8,171.1L605.9,172.0L608.2,171.9L610.1,170.3L610.5,170.8ZM617.4,171.5L617.3,173.4L616.2,173.1L615.9,174.5L616.8,175.6L616.2,175.9L615.4,174.5L614.8,171.7L615.2,170.0L615.9,169.2L616.0,170.4L617.2,170.6L617.4,171.5ZM595.8,169.9L598.0,172.0L595.6,172.2L595.0,173.7L595.0,175.7L593.1,177.1L592.3,182.6L592.0,181.9L589.7,182.8L588.9,181.5L586.5,180.7L584.1,181.5L583.4,180.4L580.4,180.3L580.1,177.4L579.1,176.8L578.2,174.9L578.1,171.0L579.3,169.6L579.7,171.0L581.0,172.2L583.6,171.9L585.7,170.7L587.6,171.3L589.2,170.8L591.7,164.6L595.8,164.9L594.6,166.9L596.1,168.9L595.8,169.9ZM571.6,186.6L569.4,186.7L565.2,183.1L562.8,180.0L560.3,175.3L558.5,173.5L557.2,169.9L555.4,168.6L554.4,166.7L550.8,163.1L550.6,162.0L555.0,162.5L561.3,169.3L563.3,169.4L566.2,172.7L567.7,173.7L566.9,175.5L568.7,176.3L569.8,179.0L571.2,179.2L572.2,180.6L571.6,186.6Z","IND":"M515.7,96.8L517.8,99.3L517.6,101.1L518.4,102.2L518.4,103.3L516.9,103.0L517.5,105.4L522.2,108.3L521.0,109.3L520.2,111.3L526.6,114.4L529.4,114.7L530.5,115.8L536.1,116.5L536.2,113.3L537.5,112.9L537.7,115.0L539.5,115.8L544.1,115.6L544.2,114.2L543.4,113.5L545.0,113.3L549.1,110.3L550.8,110.8L552.2,109.9L553.2,111.2L552.5,112.1L554.7,112.5L554.8,113.3L554.1,113.7L554.3,115.0L552.8,114.6L550.2,116.1L550.3,117.4L548.2,122.1L546.7,121.6L546.3,125.5L545.3,126.0L544.3,122.5L543.7,122.6L543.4,123.9L542.3,122.8L542.9,121.6L543.8,121.5L544.8,119.6L539.8,119.0L539.7,117.5L537.1,116.4L536.4,117.9L537.9,119.0L536.6,119.9L536.2,120.6L537.4,121.2L537.1,122.5L538.1,126.0L537.8,126.8L534.0,127.2L534.1,128.8L533.0,130.1L530.1,131.6L524.4,136.9L524.4,137.9L520.6,139.3L520.1,141.0L520.6,145.6L519.7,147.7L519.7,151.4L518.7,151.5L517.8,153.2L518.4,153.9L516.6,154.5L515.1,156.6L513.2,154.6L511.5,149.3L509.7,146.2L508.9,142.1L507.1,139.2L505.3,127.5L502.4,128.8L500.9,128.5L498.3,125.9L499.3,125.1L498.7,124.3L496.4,122.4L497.7,121.0L502.1,121.0L501.7,119.1L500.6,118.0L500.3,116.3L499.0,115.3L501.2,113.1L503.6,113.2L508.8,106.6L508.8,105.0L510.5,103.8L508.9,102.7L507.5,99.3L508.5,98.4L511.5,98.9L513.7,98.6L515.7,96.8Z","IRL":"M347.6,56.8L347.9,58.4L346.4,60.3L342.9,61.6L340.0,61.3L341.7,59.0L340.6,56.8L344.9,54.1L345.3,55.2L344.9,56.4L347.6,56.8Z","IRN":"M467.8,93.0L469.6,92.6L471.0,91.4L473.2,91.0L478.5,92.6L480.8,94.5L482.2,94.6L482.4,96.4L481.1,100.7L481.9,101.0L481.1,102.2L481.9,105.3L483.4,105.7L483.6,107.1L481.7,109.1L483.5,111.5L485.5,112.5L485.5,114.4L486.5,114.7L486.6,115.7L483.7,116.9L483.0,119.4L474.8,118.0L473.9,115.3L473.0,114.9L469.4,116.3L467.0,115.6L465.0,114.0L463.0,113.3L460.2,108.4L459.2,108.7L457.9,108.0L457.1,108.9L456.0,107.7L456.0,106.6L455.4,106.6L455.7,105.0L454.7,103.3L452.2,102.1L450.8,100.1L451.3,98.4L452.3,97.6L452.2,96.4L450.8,95.7L448.5,91.4L448.8,90.7L448.2,88.2L449.6,87.6L450.9,89.4L452.3,89.7L456.1,87.9L456.7,88.5L456.0,89.6L457.8,90.6L458.4,92.2L460.3,92.7L461.7,93.8L464.5,94.1L467.7,93.6L467.8,93.0Z","IRQ":"M450.8,95.7L452.2,96.4L452.3,97.6L451.3,98.4L450.8,100.1L452.2,102.1L454.7,103.3L455.7,105.0L455.4,106.6L456.0,106.6L456.0,107.7L457.1,108.9L454.6,108.6L453.1,110.7L449.4,110.5L443.8,106.1L438.4,104.0L437.6,101.4L442.0,99.1L442.8,96.5L442.6,94.9L444.7,93.0L447.9,92.9L448.6,93.5L449.5,93.1L450.8,95.7Z","ISL":"M331.0,29.4L330.5,30.9L332.8,32.3L330.2,34.0L322.7,35.9L314.5,34.9L316.4,33.9L312.1,32.8L315.6,32.4L315.5,31.8L311.3,31.3L312.7,29.9L315.7,29.5L318.8,31.0L321.9,29.8L324.4,30.4L327.7,29.3L331.0,29.4Z","ISR":"M431.4,102.8L431.1,103.5L430.4,103.2L429.9,104.6L430.5,104.9L429.9,105.8L430.8,105.5L430.8,106.3L429.8,109.8L428.5,106.0L429.1,105.3L430.2,102.0L431.6,101.6L431.4,102.8Z","ITA":"M391.0,90.8L390.2,94.3L387.7,93.3L384.9,92.1L385.1,91.0L391.0,90.8ZM378.4,84.3L379.6,85.9L379.3,88.7L378.4,88.6L377.6,89.3L376.9,88.8L376.3,84.9L377.4,85.0L378.4,84.3ZM384.8,72.2L387.6,72.8L387.4,73.9L387.9,74.8L386.3,74.5L384.7,75.3L384.5,77.0L385.2,78.1L387.1,79.2L388.1,81.0L390.3,82.7L391.9,82.7L392.3,83.2L391.8,83.6L395.0,85.0L397.0,86.6L396.6,87.4L395.5,86.4L393.7,86.0L392.9,87.4L394.3,88.2L394.1,89.3L393.3,89.5L392.2,91.3L391.4,91.5L392.2,89.2L390.8,86.9L390.0,86.6L389.4,85.6L387.3,84.4L385.8,84.2L382.4,81.8L381.0,80.6L380.4,78.4L377.8,77.5L374.9,78.9L375.1,78.0L374.0,77.7L373.5,76.0L374.2,75.4L373.7,73.9L374.5,74.4L376.6,73.6L377.9,73.8L378.4,73.0L380.7,72.9L380.9,72.0L382.1,72.3L384.3,71.5L384.8,72.2Z","JAM":"M204.9,133.7L206.2,133.9L207.6,135.0L205.6,135.4L203.3,134.3L203.6,133.8L204.9,133.7Z","JOR":"M431.1,103.5L431.4,102.8L433.7,103.7L437.6,101.4L438.4,104.0L434.0,105.4L436.0,107.6L435.0,108.7L433.5,109.0L432.1,110.4L429.9,110.1L431.1,103.5Z","JPN":"M629.3,99.7L629.5,100.4L628.4,101.7L627.6,101.0L626.6,101.5L626.0,102.8L624.7,102.2L624.7,101.2L625.8,99.9L627.0,100.1L627.8,99.2L629.3,99.7ZM642.0,93.2L641.2,94.9L641.5,96.0L640.5,97.5L638.0,98.5L634.4,98.7L631.6,101.2L630.2,100.3L630.2,98.7L626.7,99.2L624.3,100.2L622.0,100.2L624.0,101.8L622.7,105.5L621.4,106.5L620.4,105.6L620.9,103.7L619.6,103.0L618.8,101.5L620.7,100.9L625.2,96.9L629.2,96.2L631.4,96.7L633.4,92.8L634.8,93.9L638.9,90.8L640.1,88.2L639.8,85.7L640.6,84.4L642.7,84.0L643.8,87.0L643.8,88.7L641.9,90.9L642.0,93.2ZM647.8,77.9L649.2,78.3L650.6,77.4L651.1,79.9L648.1,80.5L646.4,82.6L643.2,81.1L642.1,83.5L639.9,83.5L639.6,81.4L640.6,79.7L642.8,79.6L643.9,74.9L646.3,77.2L647.8,77.9Z","KAZ":"M501.9,82.0L498.1,83.9L497.3,85.5L496.5,85.5L496.0,84.5L493.4,84.4L493.0,82.6L492.0,82.6L492.2,80.4L489.8,78.9L484.0,79.3L482.1,77.4L477.0,74.8L471.9,76.1L471.9,84.1L470.9,84.2L469.5,82.5L468.2,81.9L465.9,82.4L465.0,83.1L465.4,81.6L465.0,80.9L462.7,80.1L460.6,76.9L462.6,77.1L462.6,75.6L466.1,75.5L466.4,73.4L466.1,72.1L462.4,71.6L458.2,73.0L457.2,72.7L457.4,71.6L456.1,70.1L454.6,70.2L452.9,68.7L454.1,67.1L453.5,66.6L455.1,64.2L457.2,65.5L457.4,63.9L461.5,61.5L464.7,61.5L471.4,63.9L473.6,62.9L476.7,62.9L479.3,64.0L479.9,63.4L482.7,63.5L483.2,62.5L479.9,61.0L481.9,59.9L481.5,59.3L483.4,58.7L482.0,57.3L482.9,56.5L490.4,55.8L496.3,54.4L498.1,53.5L501.7,54.0L502.4,56.2L504.4,55.7L507.0,56.4L506.9,57.6L508.8,57.5L513.8,55.5L513.1,56.1L515.6,57.8L520.1,63.3L521.1,62.2L523.9,63.5L526.8,62.9L531.1,65.9L533.7,65.6L534.7,66.9L533.2,68.4L531.5,68.6L531.4,70.8L530.3,71.7L526.4,71.0L524.9,74.9L519.9,76.3L521.7,80.0L520.4,80.6L520.5,81.8L518.3,80.7L511.3,80.7L508.4,79.8L507.3,80.2L507.0,81.5L503.7,80.8L502.4,81.1L501.9,82.0Z","KEN":"M442.0,175.8L443.2,177.6L440.5,179.5L439.2,183.4L438.4,184.1L435.5,181.9L435.4,180.6L427.8,176.0L427.8,173.7L430.1,169.8L429.0,166.2L428.0,164.7L430.6,161.9L431.6,162.3L431.6,163.5L432.3,164.2L433.7,164.2L436.2,166.1L439.1,166.5L439.7,165.6L441.5,164.7L442.3,165.4L443.7,165.4L442.0,167.9L442.0,175.8Z","KGZ":"M501.9,82.0L502.4,81.1L503.7,80.8L507.0,81.5L507.3,80.2L508.4,79.8L511.3,80.7L518.3,80.7L520.5,81.8L520.2,82.3L517.1,83.5L516.4,84.4L513.8,84.6L513.1,86.0L510.9,85.7L507.6,87.2L507.9,87.7L507.4,88.2L503.6,88.5L501.1,87.8L498.9,88.0L499.1,86.7L501.3,87.1L502.0,86.4L503.5,86.6L506.1,85.1L503.7,83.9L502.3,84.5L500.8,83.7L502.5,82.2L501.9,82.0Z","KHM":"M567.0,150.8L565.2,147.4L564.7,144.8L566.0,143.0L568.6,142.6L572.1,143.7L573.0,142.2L574.8,143.0L575.2,144.5L575.0,147.1L571.6,148.8L572.5,150.1L570.4,150.2L568.7,151.1L567.0,150.8Z","KOR":"M616.7,90.0L618.9,93.9L618.9,96.5L618.2,97.6L613.0,99.2L613.1,96.3L612.2,94.1L613.7,93.7L612.3,91.8L613.4,91.7L614.1,90.7L616.4,90.5L616.7,90.0Z","CS-KM":"M401.5,82.5L401.2,82.9L400.1,81.3L401.3,80.0L401.9,80.2L403.6,81.1L403.2,82.1L401.5,82.5Z","KWT":"M455.9,108.7L456.8,111.8L455.4,111.9L454.9,110.9L453.1,110.7L454.6,108.6L455.9,108.7Z","LAO":"M570.4,142.9L571.1,141.9L571.2,140.1L569.6,138.2L569.4,136.0L567.9,134.3L566.4,134.1L566.0,134.9L564.2,134.5L562.1,135.8L562.6,131.6L561.2,131.5L561.1,130.2L560.2,129.5L562.4,127.3L562.5,127.8L563.6,127.9L563.3,125.4L564.3,125.1L566.4,128.8L568.9,128.8L569.6,130.7L567.8,132.0L570.2,133.3L574.6,139.3L575.1,140.9L574.8,143.0L573.0,142.2L572.1,143.7L570.4,142.9Z","LBN":"M431.6,101.6L430.3,102.0L432.0,98.7L432.9,98.7L433.2,99.6L432.1,100.4L431.6,101.6Z","LBR":"M344.6,164.4L342.0,163.4L337.1,159.2L339.5,155.6L340.5,155.3L341.3,156.7L341.2,157.6L342.1,158.0L342.6,157.1L343.1,157.2L342.8,159.9L344.9,161.5L344.6,164.4Z","LBY":"M389.7,124.2L388.3,125.0L387.2,123.8L384.0,122.9L383.1,121.5L381.5,120.5L380.6,120.9L378.6,117.2L379.4,116.3L379.7,111.0L379.0,108.0L379.9,107.5L379.9,105.7L382.9,103.5L383.0,101.9L390.5,103.8L391.4,105.7L398.2,108.1L400.1,106.6L399.6,104.9L401.7,102.8L405.8,103.0L406.5,103.9L409.8,104.6L410.3,105.3L409.6,106.3L409.9,107.3L409.4,108.6L410.0,110.4L410.0,130.4L407.7,130.4L407.7,131.3L391.7,123.0L389.7,124.2Z","LKA":"M523.6,157.6L523.3,159.8L520.7,160.9L519.7,159.2L519.4,156.1L520.3,152.6L521.7,153.8L523.6,157.6Z","LSO":"M418.0,236.9L418.7,237.5L417.7,239.3L415.5,240.5L414.0,238.9L416.1,236.6L417.1,236.2L418.0,236.9Z","LTU":"M405.5,55.8L405.5,54.7L402.5,53.9L402.1,52.1L404.4,51.4L409.7,51.4L410.0,51.8L413.0,53.0L413.2,54.0L411.5,54.7L411.1,55.9L408.9,56.7L407.0,56.7L405.5,55.8Z","LUX":"M372.1,64.9L372.4,66.4L371.8,66.4L371.3,66.2L371.6,65.0L372.1,64.9Z","LVA":"M402.1,52.1L402.2,50.5L403.2,49.1L405.0,48.4L406.6,50.0L408.2,49.9L408.6,48.3L410.3,47.9L415.5,49.5L416.4,51.8L413.0,53.0L409.7,51.4L404.4,51.4L402.1,52.1Z","MAR":"M349.6,96.2L350.8,97.1L355.7,97.5L357.8,102.9L357.4,103.8L354.8,104.1L352.7,105.1L352.6,106.7L350.3,107.6L349.5,108.7L345.9,109.6L342.7,111.2L342.4,115.0L340.5,115.5L337.2,115.5L335.0,120.1L332.2,122.4L331.6,125.4L330.5,127.2L326.0,127.3L326.1,126.3L327.5,124.6L328.0,122.3L329.8,120.6L331.1,116.8L332.5,116.0L334.8,113.0L336.6,112.7L340.9,108.8L340.4,106.1L341.4,103.1L342.7,101.7L346.2,99.8L348.1,96.2L349.6,96.2Z","MDA":"M413.2,69.1L415.0,68.5L418.2,69.9L418.1,70.6L420.0,73.0L418.3,73.1L417.7,73.0L416.5,75.0L416.3,72.2L413.2,69.1Z","MDG":"M459.1,201.0L461.0,207.0L460.4,208.7L459.7,207.4L459.3,208.1L459.5,210.6L459.0,211.1L458.9,212.9L454.2,228.1L450.8,229.6L448.1,228.2L446.7,223.4L446.9,220.3L447.8,219.9L448.7,217.5L448.9,216.2L447.9,211.8L448.9,209.2L452.6,208.2L455.4,205.6L456.0,204.5L455.7,203.6L456.6,203.9L458.4,200.1L459.1,201.0Z","MEX":"M165.7,117.7L164.6,121.1L164.6,126.3L165.6,129.1L168.2,133.0L170.3,133.6L171.1,134.5L177.2,132.9L178.5,132.0L179.4,128.3L182.9,127.2L185.9,127.1L186.4,127.5L186.3,128.6L184.8,131.2L185.1,131.6L184.3,134.2L183.0,133.7L182.3,135.0L178.0,135.2L178.0,136.4L177.1,136.4L179.1,138.2L179.1,139.0L176.5,139.0L175.5,140.8L175.5,142.3L172.2,139.3L170.6,138.7L166.9,139.9L158.3,136.6L156.2,135.0L153.0,134.1L150.0,131.9L148.5,129.5L149.2,129.3L149.5,128.1L148.6,125.5L143.2,119.2L141.5,118.3L141.4,116.4L140.4,115.9L139.2,114.9L138.7,113.3L137.6,113.2L135.5,111.0L133.7,106.2L130.4,104.8L130.1,105.7L130.7,108.3L136.8,116.0L138.7,121.1L139.7,121.2L141.2,123.1L139.9,124.3L139.4,123.0L135.6,120.1L135.4,117.4L131.1,114.9L129.9,113.6L130.9,113.6L131.7,111.8L129.0,109.7L125.7,103.2L130.6,102.8L130.4,103.2L138.0,105.8L143.5,105.8L143.5,104.9L147.0,104.9L149.9,107.3L151.1,109.6L152.1,110.3L153.8,110.9L155.0,109.2L156.7,109.2L158.1,110.0L161.0,114.0L162.0,116.6L165.7,117.7Z","MKD":"M401.2,82.9L404.8,81.9L405.8,82.6L405.9,84.0L402.0,85.1L401.2,84.6L401.2,82.9Z","MLI":"M335.7,142.1L336.3,141.7L336.7,140.5L338.7,141.0L340.6,140.7L340.9,140.2L348.9,140.2L349.4,138.7L347.1,119.7L350.2,119.6L363.6,129.1L364.1,130.1L366.3,131.1L366.3,132.5L368.5,132.3L368.5,137.3L367.4,138.7L367.3,140.1L362.8,140.6L362.0,141.4L357.9,141.4L356.0,142.3L353.8,144.5L353.0,144.9L352.0,144.6L351.1,146.6L349.6,148.4L349.2,151.4L347.9,152.0L347.6,151.0L346.3,151.9L343.9,151.7L343.4,150.5L342.8,150.4L343.2,149.1L341.7,147.2L339.7,148.2L337.9,147.4L337.1,147.7L336.9,145.3L336.1,144.7L335.7,142.1Z","MMR":"M559.1,130.0L557.9,131.0L556.5,131.1L555.6,133.4L554.8,133.8L557.8,138.7L557.1,140.6L556.4,141.0L558.2,143.9L559.2,148.1L557.1,152.3L556.9,150.7L557.5,149.0L556.9,147.8L557.0,145.4L556.2,144.3L555.2,138.9L554.3,137.1L550.7,139.8L548.4,139.0L549.1,136.4L548.6,134.3L547.1,131.8L547.3,131.0L546.2,130.7L544.7,129.0L544.6,127.2L545.3,127.6L545.3,126.0L546.3,125.5L546.7,121.6L548.2,122.1L550.3,117.4L550.2,116.1L552.8,114.6L554.3,115.0L554.1,113.7L554.8,113.3L554.7,112.5L555.8,112.3L557.4,114.1L557.3,117.6L555.4,119.4L555.2,122.0L557.3,121.6L557.8,123.6L559.1,124.0L558.5,125.8L560.8,127.0L562.3,126.4L562.4,127.3L559.1,130.0Z","MNE":"M399.6,81.5L399.5,81.1L398.6,82.2L398.7,82.9L396.9,81.6L398.1,79.5L400.7,80.7L399.6,81.5Z","MNG":"M535.5,66.7L537.6,66.4L544.5,63.5L548.3,64.2L549.6,65.2L554.5,65.8L556.5,64.3L555.7,63.0L557.7,60.8L564.1,62.5L564.5,64.1L567.4,65.0L571.8,64.3L573.8,64.6L577.0,66.8L581.3,67.1L585.8,66.2L588.7,64.7L591.0,65.6L593.4,65.5L591.0,69.3L591.5,70.2L594.6,70.2L596.1,69.4L599.5,71.6L599.3,72.4L594.8,72.5L592.0,74.5L586.9,76.5L583.7,75.9L582.7,77.3L583.7,78.8L580.8,80.7L572.3,82.3L569.9,83.5L569.0,82.8L566.6,82.8L561.7,81.2L552.7,81.0L550.6,77.7L547.0,76.1L541.9,75.5L541.2,74.5L541.9,72.0L540.6,70.2L537.7,69.4L536.0,68.3L535.5,66.7Z","MOZ":"M429.1,199.0L433.0,199.4L434.9,199.1L435.7,198.4L439.0,197.6L440.6,196.3L441.6,205.9L440.2,208.9L438.9,210.3L434.8,212.1L429.6,216.9L429.4,218.5L430.8,222.0L431.1,221.9L430.7,225.1L431.2,225.4L430.1,227.1L425.1,229.8L425.3,230.8L425.8,230.9L425.7,232.0L424.1,232.0L423.5,229.3L423.9,226.9L422.4,222.3L425.3,218.1L425.7,210.2L422.3,208.4L420.7,208.4L420.4,206.1L426.4,204.3L428.9,205.7L428.8,209.1L430.1,210.4L430.7,208.9L431.5,208.5L431.4,205.7L430.5,204.1L429.1,203.4L428.6,200.6L429.1,199.0Z","MRT":"M335.7,142.1L333.1,139.0L330.8,137.8L327.8,138.1L327.1,138.8L327.7,134.5L327.4,130.2L325.9,128.3L326.3,127.5L334.1,127.5L333.8,124.4L334.3,123.3L336.1,123.1L336.1,117.5L342.6,117.6L342.6,114.4L350.2,119.6L347.1,119.7L349.4,138.7L348.9,140.2L340.9,140.2L340.6,140.7L338.7,141.0L336.7,140.5L336.3,141.7L335.7,142.1Z","MWI":"M429.1,199.0L428.6,200.6L429.1,203.4L430.5,204.1L431.4,205.7L431.5,208.5L430.7,208.9L430.1,210.4L428.8,209.1L428.9,205.7L427.6,205.3L425.4,203.7L426.6,200.9L426.2,199.1L427.0,196.8L426.5,194.9L425.5,194.0L427.5,194.4L428.6,196.0L429.1,199.0Z","MYS":"M562.2,160.4L562.3,161.5L563.6,161.3L564.3,160.4L565.9,161.9L566.8,163.4L567.0,167.8L568.5,170.4L568.5,171.1L567.0,171.2L562.8,167.9L560.4,162.4L560.6,160.8L560.2,159.9L560.5,159.5L562.2,160.4ZM597.2,164.2L595.8,164.9L591.7,164.6L589.2,170.8L587.6,171.3L585.7,170.7L583.6,171.9L581.0,172.2L579.7,171.0L579.3,169.6L580.8,170.3L582.3,169.9L582.7,168.0L583.6,167.6L586.0,167.2L588.4,164.1L589.3,165.2L589.7,164.5L590.7,164.5L590.9,162.1L593.5,158.9L594.3,158.9L595.3,160.0L595.4,160.9L598.4,162.2L598.2,163.0L596.9,163.1L597.2,164.2Z","NAM":"M392.7,236.0L390.4,232.8L388.8,225.8L388.5,222.0L386.7,219.3L385.2,215.3L383.6,213.2L383.5,211.5L386.9,210.8L388.1,211.8L396.5,211.5L397.9,212.6L402.8,212.9L406.4,212.0L408.1,211.5L410.2,212.1L407.2,213.7L406.4,212.8L401.8,213.6L401.8,221.3L399.8,221.4L399.8,235.8L396.9,237.1L394.8,236.5L393.6,235.0L392.7,236.0Z","NCL":"M691.6,219.7L694.2,222.1L693.5,222.6L689.7,219.9L688.1,217.6L688.9,217.7L691.6,219.7Z","NER":"M364.3,148.0L364.4,146.5L362.0,146.0L362.0,144.9L360.9,143.5L360.7,141.5L362.0,141.4L362.8,140.6L367.3,140.1L367.4,138.7L368.5,137.3L368.5,132.3L371.4,131.3L384.0,122.9L387.2,123.8L388.3,125.0L389.7,124.2L390.2,127.6L391.8,129.6L390.5,137.8L387.9,139.8L387.1,142.7L387.9,143.5L387.9,144.9L389.2,144.9L388.4,146.8L386.2,144.4L384.6,145.6L382.0,144.8L378.0,146.0L375.6,144.9L373.6,145.4L370.9,143.8L368.2,144.5L367.2,148.6L365.7,147.3L364.3,148.0Z","NGA":"M377.0,163.5L373.4,164.7L371.8,164.6L368.7,160.3L365.4,160.3L365.4,155.4L365.8,154.0L367.4,152.0L367.4,146.6L368.7,144.0L370.9,143.8L373.6,145.4L375.6,144.9L378.0,146.0L379.0,146.0L380.2,145.0L382.0,144.8L384.6,145.6L386.2,144.4L389.2,147.6L388.8,148.8L387.1,150.4L383.5,158.7L382.1,159.5L380.2,158.6L378.5,159.9L377.0,163.5Z","NIC":"M188.6,149.8L184.7,145.8L186.5,145.1L186.5,144.0L187.8,143.4L188.4,143.8L190.2,141.8L191.5,141.9L193.7,141.3L192.3,149.2L192.7,150.1L192.2,150.6L190.7,149.8L188.6,149.8Z","NLD":"M372.1,57.6L373.8,57.6L374.2,58.4L373.2,61.2L372.0,61.2L372.3,63.5L371.2,63.0L369.9,62.0L366.6,62.3L367.7,61.7L369.4,58.5L372.1,57.6Z","NOR":"M416.3,19.2L422.6,20.8L420.0,21.3L422.2,22.7L417.2,23.8L418.0,22.2L415.5,21.4L412.4,22.1L411.4,23.7L409.5,24.7L404.7,24.3L402.5,23.1L400.1,23.8L399.8,25.2L396.0,24.9L395.5,26.1L393.5,26.1L387.1,33.1L387.8,33.8L387.1,34.7L385.2,34.6L383.9,36.7L384.0,39.6L385.3,40.7L384.6,43.2L382.1,46.0L380.7,44.6L376.8,47.1L374.1,47.7L371.3,46.5L370.0,39.2L371.8,37.8L377.1,36.0L381.1,33.7L389.5,26.5L398.4,22.1L402.8,21.2L406.0,21.3L409.1,19.5L416.3,19.2ZM409.4,4.7L405.0,5.6L401.5,5.0L402.8,4.5L401.6,3.8L405.8,3.4L406.6,4.2L409.4,4.7ZM396.5,0.6L403.1,2.3L398.1,3.1L396.9,4.7L395.2,5.1L394.2,6.9L391.8,7.0L387.5,5.7L389.3,4.9L386.3,4.3L382.4,2.5L380.9,0.8L386.3,-0.0L387.4,0.7L390.3,0.7L391.0,-0.0L394.0,-0.1L396.5,0.6ZM410.9,-0.9L414.8,-0.1L411.8,1.0L406.0,1.3L396.9,0.3L394.7,-0.7L400.9,-1.3L403.8,-0.8L405.8,-1.4L410.9,-0.9Z","NPL":"M536.2,113.3L536.1,116.5L534.5,116.5L530.5,115.8L529.4,114.7L526.6,114.4L520.2,111.3L521.0,109.3L523.1,107.8L531.6,112.6L536.2,113.3Z","NZL":"M706.0,262.9L706.5,263.8L707.9,262.9L708.5,263.8L708.5,264.7L705.4,268.2L706.2,269.2L704.6,269.3L702.9,270.1L701.2,273.7L698.7,275.3L696.8,275.3L695.5,274.5L693.4,274.4L693.0,273.6L694.1,272.0L696.6,269.8L701.0,267.5L703.9,264.2L704.2,262.9L705.6,261.9L706.0,262.9ZM709.2,252.5L710.7,254.8L710.7,253.3L711.6,253.9L711.9,255.6L713.5,256.3L714.9,256.4L716.0,255.6L717.0,255.9L715.9,259.1L714.4,259.0L713.9,259.7L714.1,260.6L712.0,263.7L710.5,264.5L710.1,264.0L709.3,263.7L710.5,261.9L709.8,260.7L707.6,259.8L707.7,259.0L709.1,258.3L709.4,255.2L708.6,253.3L705.3,249.0L706.0,248.8L707.1,250.0L708.7,250.6L709.2,252.5Z","OMN":"M477.7,128.0L477.0,129.5L476.1,129.4L475.7,129.9L475.4,132.7L473.2,133.5L472.6,135.1L471.3,135.0L469.6,137.1L468.5,136.9L466.2,137.7L464.0,132.6L470.0,130.4L471.3,126.1L470.5,123.7L471.1,121.9L472.0,121.5L471.8,119.7L472.8,119.7L474.8,122.0L477.5,122.7L479.6,124.9L478.6,127.3L477.7,128.0Z","PAK":"M510.3,93.2L511.8,94.2L512.4,95.9L515.7,96.8L513.7,98.6L511.5,98.9L508.5,98.4L507.5,99.3L508.9,102.7L510.5,103.8L508.8,105.0L508.8,106.6L503.6,113.2L501.2,113.1L499.0,115.3L500.3,116.3L500.6,118.0L501.7,119.1L502.1,121.0L497.7,121.0L496.4,122.4L494.9,121.9L494.3,120.3L492.7,118.6L483.0,119.4L483.7,116.9L486.6,115.7L486.5,114.7L485.5,114.4L485.5,112.5L483.5,111.5L481.7,109.1L485.1,110.2L490.1,109.8L492.7,108.9L492.8,107.1L493.9,105.9L495.4,105.9L495.6,105.3L497.9,105.2L498.6,104.6L498.5,103.3L499.4,101.9L500.6,101.4L499.9,100.0L501.8,100.0L502.2,98.4L503.2,97.5L502.5,95.5L503.7,94.5L510.3,93.2Z","PAN":"M204.2,158.2L203.1,156.4L203.6,155.8L201.8,154.4L199.2,155.9L199.0,156.3L200.0,157.5L198.2,158.2L197.9,156.9L197.0,157.2L196.6,156.3L194.4,155.9L194.3,156.4L194.3,155.2L194.1,153.3L194.9,153.1L195.6,154.4L196.6,154.3L197.1,154.8L200.9,153.0L203.0,153.4L205.3,155.1L205.5,156.7L205.1,157.3L204.5,157.2L204.2,158.2Z","PER":"M220.8,212.1L220.3,213.2L219.3,213.8L217.2,212.6L217.1,211.7L208.0,205.8L207.2,204.0L207.5,203.3L200.5,189.6L197.5,187.3L198.1,186.3L197.2,184.2L197.8,182.7L199.4,181.3L199.1,183.5L200.8,183.6L201.6,184.7L202.7,183.8L204.3,180.4L206.7,179.6L208.9,177.3L209.5,175.9L209.3,174.2L209.8,174.0L212.7,176.7L213.9,178.9L218.4,178.8L219.9,179.8L218.6,182.0L220.2,183.3L218.4,183.2L214.2,185.4L213.6,187.2L213.8,188.3L212.6,189.0L212.0,190.3L214.0,193.5L213.5,194.5L214.9,194.6L215.6,195.8L217.4,195.8L219.0,194.5L218.9,197.8L220.9,197.7L222.7,201.2L222.1,205.3L221.3,206.4L221.7,207.2L221.2,208.0L222.1,209.8L220.8,212.1Z","PHL":"M612.8,155.6L613.1,158.3L612.4,160.3L611.7,158.1L610.7,159.2L611.4,160.8L610.8,161.8L608.4,160.5L607.9,158.9L608.5,157.9L607.2,156.9L606.6,157.8L605.7,157.7L604.2,158.9L603.8,158.3L604.6,156.4L607.0,155.0L607.7,156.0L609.2,155.4L609.5,154.4L610.9,154.4L610.8,152.7L612.4,153.7L612.8,155.6ZM608.0,151.6L606.0,154.3L604.8,152.8L605.7,151.6L605.9,150.3L607.0,150.1L606.7,151.6L608.2,149.5L608.0,151.6ZM597.0,153.7L594.3,155.7L598.0,151.4L599.0,149.2L599.4,151.0L597.0,153.7ZM603.8,148.1L606.2,148.7L606.2,149.6L605.3,150.6L604.0,151.2L603.8,148.1ZM611.0,147.5L611.6,149.9L610.0,149.3L610.6,151.4L609.6,151.9L609.5,150.4L608.9,150.2L608.6,148.9L609.8,149.1L609.8,148.3L608.5,146.6L610.5,146.7L611.0,147.5ZM603.1,145.5L602.5,147.4L600.6,144.6L602.4,144.7L603.1,145.5ZM602.6,133.7L603.9,134.3L604.5,133.7L604.3,135.2L605.0,136.8L604.5,138.6L603.3,139.3L603.0,141.0L603.5,142.8L605.4,142.7L607.9,144.0L608.2,146.7L606.6,145.6L605.9,144.5L605.3,145.2L604.1,143.9L602.3,144.3L601.3,143.8L602.0,142.3L601.4,141.8L601.1,142.6L600.1,141.4L599.8,138.3L600.6,139.1L601.4,133.7L602.6,133.7Z","PNG":"M671.8,188.7L671.2,189.0L670.3,188.1L669.5,186.7L669.3,184.9L672.0,188.1L671.8,188.7ZM664.0,185.8L660.5,187.6L659.4,187.6L656.6,186.4L656.8,185.7L659.7,185.9L660.0,184.8L660.5,185.9L661.6,185.8L663.3,184.3L663.1,183.0L664.3,182.9L664.6,184.5L664.0,185.8ZM654.4,190.0L656.2,191.4L657.5,193.7L658.6,193.6L658.5,194.6L660.1,195.0L659.5,195.4L661.6,196.3L661.4,196.9L660.1,197.1L659.6,196.5L655.8,195.9L653.1,193.4L652.1,191.5L649.5,190.5L647.8,191.1L646.6,191.8L646.8,193.4L645.3,194.2L642.1,193.7L642.0,179.6L649.2,182.3L651.7,184.5L652.0,185.8L655.3,187.1L655.8,188.3L653.9,188.5L654.4,190.0ZM666.3,183.7L665.7,184.3L664.8,182.2L661.3,179.9L661.9,179.3L664.5,181.0L666.0,182.6L666.3,183.7Z","POL":"M390.0,62.8L388.1,58.7L388.7,58.2L388.2,57.0L395.2,54.7L397.2,55.0L397.4,55.6L406.5,56.0L407.6,58.5L407.6,59.4L406.4,59.8L407.1,61.8L408.1,63.7L405.0,66.4L405.6,67.3L403.2,66.4L399.7,66.9L398.6,66.1L397.8,66.4L396.8,65.2L395.3,65.1L395.1,64.4L393.7,64.2L393.4,64.7L392.4,64.3L392.5,63.7L390.0,62.8Z","PRI":"M227.4,133.7L228.8,134.3L228.3,134.8L226.8,134.8L225.6,134.9L225.5,134.0L227.4,133.7Z","PRK":"M621.3,81.7L621.6,82.1L620.8,82.0L619.3,83.5L619.4,85.0L615.1,87.5L614.8,88.7L616.7,90.0L616.4,90.5L614.1,90.7L613.4,91.7L611.4,91.4L610.6,92.0L609.4,91.1L610.4,89.9L610.8,88.3L608.5,87.1L612.4,84.5L613.7,83.0L614.7,83.7L616.4,83.8L616.1,82.6L619.2,81.7L620.0,80.5L621.3,81.7Z","PRT":"M341.9,82.9L343.5,82.0L344.0,83.1L346.7,82.9L347.2,84.0L346.3,84.5L345.9,87.6L345.0,87.8L345.8,89.1L345.3,90.5L345.9,91.1L345.7,91.7L344.9,92.5L345.1,93.3L344.3,93.8L342.2,93.8L342.3,90.7L341.4,90.5L340.9,89.7L342.5,85.3L341.9,82.9Z","PRY":"M234.6,222.3L236.4,216.6L241.8,216.0L243.6,217.1L244.3,219.0L244.1,221.9L246.2,222.4L247.1,221.9L248.4,222.5L249.2,226.0L249.9,226.1L250.7,225.7L251.4,226.1L250.4,231.8L248.6,233.5L244.8,233.5L242.8,232.9L244.7,229.6L244.4,228.6L239.9,226.2L238.3,225.8L234.6,222.3Z","QAT":"M461.6,120.1L461.5,118.5L462.0,117.4L462.6,117.1L463.2,117.8L462.8,120.4L461.6,120.1Z","ROU":"M405.4,69.8L406.3,69.4L409.7,70.1L412.4,69.1L413.8,69.3L416.3,72.2L416.5,75.0L419.2,75.4L419.3,76.0L417.7,76.3L417.1,78.9L414.5,77.9L411.1,78.9L405.9,78.6L404.9,77.4L405.4,77.0L404.9,76.7L404.3,77.2L403.1,76.6L403.0,75.7L401.7,75.2L400.4,73.6L402.0,73.2L404.2,70.3L405.4,69.8Z","RUS":"M647.3,63.6L649.3,67.4L646.3,66.7L645.1,69.9L647.1,72.1L647.0,73.6L645.5,72.3L644.2,74.0L643.8,67.7L644.3,66.1L644.4,63.1L643.2,61.0L643.4,58.0L645.2,57.0L644.4,56.0L645.3,55.7L647.3,63.6ZM405.5,55.8L399.3,55.6L399.8,54.6L402.5,53.9L405.5,54.7L405.5,55.8ZM10.0,29.2L11.3,29.7L10.9,28.1L16.3,28.4L20.2,30.5L18.2,31.4L14.9,31.7L14.9,33.8L14.1,34.2L12.2,34.2L8.0,32.8L7.6,31.8L3.3,31.8L2.2,31.0L2.6,30.2L0.2,30.7L1.1,31.7L0.0,32.7L0.0,24.0L10.1,27.8L10.0,29.2ZM720.0,19.9L717.8,20.0L717.5,19.4L720.0,18.4L720.0,19.9ZM2.6,19.8L0.0,19.9L0.0,18.4L2.0,18.4L4.8,19.0L2.6,19.8ZM647.2,14.8L640.1,14.5L641.6,13.6L644.1,13.4L647.0,14.2L647.2,14.8ZM661.5,10.7L659.2,11.5L652.2,10.5L652.7,9.8L661.5,10.7ZM650.2,9.6L648.6,11.3L641.2,11.2L637.9,11.7L633.9,10.3L635.0,8.8L637.7,8.4L642.9,8.5L650.2,9.6ZM475.1,20.2L467.4,20.1L466.8,19.1L463.2,18.5L462.9,17.4L465.0,16.9L464.9,15.7L468.9,13.9L467.0,13.6L471.8,11.7L471.3,10.7L482.3,8.1L496.3,6.7L497.7,7.5L496.4,8.2L483.2,10.3L477.0,12.4L470.8,16.6L471.2,18.4L475.1,20.2ZM573.9,6.6L574.5,7.7L576.3,7.1L582.2,7.2L588.3,9.0L587.8,10.2L578.8,12.7L584.2,13.5L586.0,13.1L587.1,14.5L587.9,13.9L591.1,13.6L597.6,13.9L598.0,15.0L606.4,15.3L606.5,13.6L614.0,14.0L617.2,15.1L618.1,16.5L616.9,17.4L619.4,19.1L622.6,20.0L624.5,17.7L627.7,18.7L631.1,18.1L635.0,18.8L636.5,18.2L639.7,18.5L638.3,16.5L640.9,15.5L659.0,17.0L660.7,18.2L665.9,19.9L674.0,19.5L678.0,19.9L679.7,20.8L679.4,22.3L681.9,23.0L684.6,22.5L695.7,22.6L699.2,24.6L701.6,23.9L700.0,22.5L700.9,21.5L711.4,22.0L717.2,23.0L720.0,24.0L720.0,32.7L717.4,33.6L714.8,33.5L718.7,37.0L719.0,37.9L718.5,38.5L714.7,38.0L707.4,39.9L701.4,42.7L700.7,43.7L697.8,42.2L692.6,43.9L691.7,43.1L689.8,44.1L687.1,43.8L686.4,45.2L684.0,47.3L684.1,48.2L686.4,48.7L686.1,51.8L684.3,51.9L683.4,53.7L684.2,54.7L680.7,55.8L680.0,58.3L677.1,58.8L676.5,61.0L673.6,63.0L670.9,53.5L671.8,50.5L673.5,49.2L673.6,48.2L676.7,47.7L683.7,42.7L687.3,41.0L688.9,37.9L686.5,38.1L685.3,39.9L680.2,42.3L678.6,39.6L673.4,40.4L668.4,44.0L670.1,45.3L662.5,46.1L662.7,44.6L659.6,44.2L657.1,45.3L651.0,44.9L644.4,45.6L630.3,54.9L633.4,55.2L634.4,56.6L636.3,57.1L637.6,56.0L639.8,56.1L642.7,58.5L642.8,60.4L641.2,62.5L640.1,68.6L637.1,71.7L636.4,73.2L629.7,79.6L627.1,80.8L625.8,80.9L624.6,79.8L621.9,81.4L621.6,82.1L621.3,80.6L622.3,80.6L622.6,78.0L622.1,76.2L623.8,75.4L626.2,75.8L630.1,68.5L625.0,70.0L622.0,70.0L621.2,68.0L618.8,66.4L615.3,65.7L611.9,59.1L607.1,57.7L602.0,58.1L600.4,59.2L601.5,59.7L601.5,60.9L598.6,64.0L598.6,64.9L595.8,66.3L593.4,65.5L591.0,65.6L588.7,64.7L585.8,66.2L581.3,67.1L577.0,66.8L573.8,64.6L571.8,64.3L567.4,65.0L564.5,64.1L564.1,62.5L557.7,60.8L555.7,63.0L556.5,64.3L554.5,65.8L549.6,65.2L548.3,64.2L544.5,63.5L537.6,66.4L534.7,66.9L533.7,65.6L531.1,65.9L526.8,62.9L523.9,63.5L521.1,62.2L520.1,63.3L515.6,57.8L513.1,56.1L513.8,55.5L508.8,57.5L506.9,57.6L507.0,56.4L504.4,55.7L502.4,56.2L501.7,54.0L498.1,53.5L496.3,54.4L490.4,55.8L482.9,56.5L482.0,57.3L483.4,58.7L481.5,59.3L481.9,59.9L479.9,61.0L483.2,62.5L482.7,63.5L479.9,63.4L479.3,64.0L476.7,62.9L473.6,62.9L471.4,63.9L464.7,61.5L461.5,61.5L457.4,63.9L457.2,65.5L455.1,64.2L453.5,66.6L454.1,67.1L452.9,68.7L454.6,70.2L456.1,70.1L457.4,71.6L457.2,72.7L458.2,73.0L457.3,74.3L455.4,74.7L453.4,76.9L455.2,79.0L455.0,80.5L457.2,83.0L455.6,84.5L451.6,82.4L450.9,81.5L449.1,81.1L447.9,81.4L444.8,80.0L439.9,79.5L437.4,77.7L435.1,76.8L433.4,75.6L434.8,75.2L436.5,73.4L435.3,72.5L438.3,71.6L438.2,71.2L436.4,71.5L436.5,70.6L439.5,69.8L439.8,69.1L439.3,67.9L440.1,66.1L436.0,65.4L434.8,64.4L433.3,64.7L430.7,64.0L430.0,62.6L428.4,62.5L428.3,61.8L428.8,61.4L427.5,60.1L423.6,60.6L422.6,58.5L425.4,57.9L423.5,57.0L421.5,54.8L421.7,53.2L418.7,52.9L418.5,52.4L416.4,51.8L415.5,49.5L414.6,49.0L415.4,48.3L414.8,46.3L416.3,45.0L416.0,44.6L418.2,43.4L416.1,42.4L422.3,38.4L423.0,37.2L420.1,35.8L420.9,34.3L419.1,32.7L420.4,30.9L418.1,28.4L420.0,26.7L416.9,25.3L417.2,23.8L424.3,21.9L427.6,23.3L433.0,23.8L440.6,26.2L442.1,27.3L442.3,28.7L440.0,29.9L436.8,30.4L427.8,28.8L426.4,29.1L429.6,30.7L429.9,33.9L434.0,35.1L434.3,34.1L433.1,33.1L434.4,32.3L439.2,33.7L440.9,33.1L439.5,31.5L444.2,29.4L447.9,30.3L449.1,28.8L447.4,27.5L448.4,26.2L446.9,24.8L452.5,25.5L453.6,26.8L451.1,27.0L451.1,28.2L452.7,29.0L455.8,28.5L456.3,27.1L467.4,24.2L468.9,24.3L467.0,25.6L469.5,25.9L470.9,25.1L474.6,25.1L477.6,24.2L479.9,25.5L482.2,24.0L480.1,22.8L481.1,22.1L487.0,22.7L497.0,25.9L498.4,24.7L496.3,23.1L493.9,22.9L494.5,21.9L493.4,19.5L497.1,17.5L498.4,15.6L499.9,15.1L505.2,15.7L505.6,16.9L503.7,18.7L504.9,19.4L505.6,20.9L505.1,23.9L507.3,25.2L506.5,26.7L502.6,29.7L504.8,30.1L505.6,29.3L507.8,28.7L508.4,27.6L510.1,26.6L508.9,25.4L509.9,23.9L507.7,23.8L507.2,22.5L508.8,20.4L506.2,18.6L509.8,17.1L509.3,15.6L510.3,15.5L511.4,16.7L510.6,18.8L512.7,19.2L511.8,17.7L515.2,16.8L519.3,16.7L523.0,17.9L521.2,16.1L521.0,13.8L533.6,13.2L532.0,12.0L534.3,10.6L536.6,10.6L540.5,9.5L545.8,9.2L546.5,8.6L551.7,8.4L553.4,8.9L557.8,7.7L561.5,7.8L562.1,6.8L564.0,5.9L568.7,5.0L572.1,5.7L569.4,6.2L573.9,6.6ZM570.2,3.7L558.9,4.5L562.5,1.7L564.2,1.4L570.7,2.8L570.2,3.7ZM462.3,-1.2L455.2,-0.0L453.0,-0.5L454.1,-1.2L449.7,-1.3L456.6,-1.7L457.0,-1.1L460.1,-2.0L463.0,-1.5L462.3,-1.2ZM559.9,2.4L555.5,2.7L549.9,2.1L546.6,1.2L545.1,-0.3L542.4,-0.7L547.6,-2.2L551.9,-2.7L560.4,0.5L559.9,2.4Z","RWA":"M420.8,176.4L421.6,177.6L421.5,178.9L419.9,179.0L419.3,180.3L418.0,180.1L418.6,177.4L420.8,176.4Z","ESH":"M342.4,115.0L342.7,113.8L342.6,117.6L336.1,117.5L336.1,123.1L334.3,123.3L333.8,124.4L334.1,127.5L326.3,127.5L325.9,128.3L326.0,127.3L330.5,127.2L331.6,125.4L332.2,122.4L335.0,120.1L337.2,115.5L340.5,115.5L342.4,115.0Z","SAU":"M445.6,138.4L441.9,131.6L439.6,129.7L438.3,127.6L438.1,124.8L437.0,122.4L435.0,121.1L433.9,118.3L430.3,112.9L429.3,112.9L429.7,111.0L429.9,110.1L432.1,110.4L433.5,109.0L435.0,108.7L436.0,107.6L434.0,105.4L438.4,104.0L443.8,106.1L449.4,110.5L453.1,110.7L454.9,110.9L455.4,111.9L456.8,111.8L457.6,113.7L460.3,115.9L460.5,118.2L461.6,120.1L462.8,120.4L464.0,123.9L470.0,125.0L470.4,124.5L471.3,126.1L470.0,130.4L464.0,132.6L458.2,133.4L456.4,134.4L454.9,136.7L454.0,137.1L453.5,136.3L447.6,136.3L446.8,135.7L446.2,136.8L446.4,137.7L445.6,138.4Z","SDN":"M427.9,153.3L427.4,151.5L426.4,150.6L426.4,147.4L425.5,147.3L425.3,147.8L424.1,147.9L424.8,149.8L422.7,152.6L421.7,152.8L420.0,151.5L417.9,153.5L414.2,153.0L413.5,153.3L411.6,151.3L410.1,151.6L409.1,154.5L407.8,155.2L406.9,154.4L407.1,152.0L406.0,150.6L405.8,149.2L405.0,148.5L404.6,146.4L403.9,146.5L404.6,144.8L404.4,143.9L405.0,143.3L404.6,142.8L406.0,139.8L407.8,140.0L407.7,130.4L410.0,130.4L410.0,126.1L433.7,126.1L435.0,133.4L436.8,134.8L435.8,136.0L433.7,137.1L432.5,144.4L429.5,150.2L428.5,150.8L427.9,153.3Z","SSD":"M427.9,153.3L427.7,155.7L426.6,155.8L425.9,157.0L427.1,157.1L428.2,158.2L430.6,161.9L426.8,165.7L423.8,166.2L422.5,165.7L421.7,166.3L419.4,163.9L416.9,164.6L416.0,164.3L414.4,161.8L412.9,161.0L412.4,159.7L410.2,157.6L410.2,156.9L407.8,155.2L409.1,154.5L410.1,151.6L411.6,151.3L413.5,153.3L414.2,153.0L417.9,153.5L420.0,151.5L421.7,152.8L422.7,152.6L424.8,149.8L424.1,147.9L425.3,147.8L425.5,147.3L426.4,147.4L426.4,150.6L427.4,151.5L427.9,153.3Z","SEN":"M326.6,144.4L324.7,141.9L325.6,141.5L327.8,138.1L330.8,137.8L333.1,139.0L335.7,142.1L336.1,144.7L337.1,146.2L337.0,146.9L335.0,147.1L333.6,146.6L328.9,146.5L326.6,147.0L326.3,145.3L328.1,145.4L329.7,144.5L331.4,145.0L332.3,144.6L331.9,143.9L330.6,144.3L329.8,143.7L326.6,144.4Z","SLB":"M684.2,196.7L684.8,197.4L683.4,197.4L682.6,196.1L684.2,196.7ZM681.7,195.4L679.7,195.2L679.4,194.0L680.7,194.3L681.7,195.4ZM683.4,194.8L683.1,195.2L681.2,192.0L681.8,192.0L683.4,194.8ZM679.8,192.0L676.4,190.0L677.6,190.3L679.8,192.0ZM675.1,189.9L673.0,188.6L673.1,188.3L675.1,189.9Z","SLE":"M337.1,159.2L334.1,157.0L333.5,154.6L335.1,152.5L337.8,152.1L338.8,153.8L339.0,155.8L339.5,155.6L337.1,159.2Z","SLV":"M184.4,144.8L184.2,145.3L183.0,145.3L180.4,144.5L179.9,143.7L180.8,142.7L181.9,142.7L183.0,143.8L184.3,143.7L184.4,144.8Z","SOM":"M459.5,148.7L462.2,147.8L462.1,150.8L460.1,156.3L457.2,162.3L453.1,167.7L446.3,173.3L443.6,177.1L443.2,177.6L442.0,175.8L442.0,167.9L444.3,164.7L445.5,164.7L447.3,163.1L449.9,163.0L457.9,153.4L457.9,149.1L459.5,148.7Z","SRB":"M401.7,75.2L403.0,75.7L403.1,76.6L404.3,77.2L404.9,76.7L405.4,77.0L404.8,78.2L406.0,80.0L404.8,81.9L403.2,82.1L403.6,81.1L402.3,80.3L401.6,79.8L400.5,80.8L398.4,79.3L399.2,78.2L398.2,77.3L398.7,76.4L398.0,76.4L398.8,75.6L397.7,74.1L400.4,73.6L401.7,75.2Z","SUR":"M245.7,160.9L248.1,161.4L249.9,160.8L252.1,161.4L251.0,163.3L252.0,166.0L251.0,168.9L248.1,168.5L248.0,170.0L246.9,169.8L245.4,166.7L244.8,166.7L243.9,165.1L244.2,163.5L245.4,162.9L245.7,160.9Z","SVK":"M397.7,66.3L398.6,66.1L399.7,66.9L403.2,66.4L405.1,67.2L403.7,68.9L401.6,68.2L398.3,69.3L395.7,70.1L394.0,69.3L393.8,68.5L394.2,67.8L395.8,67.6L396.3,66.8L397.7,66.3Z","SVN":"M387.6,72.8L389.3,73.0L392.7,72.1L393.1,72.8L391.5,73.4L391.3,74.3L390.6,74.5L390.7,75.1L387.4,75.0L387.9,74.8L387.4,73.9L387.6,72.8Z","SWE":"M404.4,31.0L402.4,32.6L402.7,33.9L395.7,37.5L394.2,40.6L397.6,43.3L395.7,45.8L393.7,46.3L392.9,49.9L391.8,51.9L389.3,51.7L388.2,53.5L385.9,53.6L385.3,51.5L382.1,46.0L384.6,43.2L385.3,40.7L384.0,39.6L383.9,36.7L385.2,34.6L387.1,34.7L387.8,33.8L387.1,33.1L393.5,26.1L395.5,26.1L396.0,24.9L399.8,25.2L400.1,23.8L401.3,23.7L404.0,24.7L407.1,26.2L407.1,29.6L407.8,30.4L404.4,31.0ZM394.1,49.2L392.9,51.8L392.7,51.0L394.1,49.2ZM398.7,47.9L397.6,48.6L397.9,49.2L396.2,50.2L396.2,48.8L397.3,48.0L398.7,47.9Z","SWZ":"M424.1,232.0L423.7,233.0L422.6,233.2L421.4,232.1L421.9,230.5L422.7,229.7L423.7,230.1L424.1,232.0Z","SYR":"M437.6,101.4L433.7,103.7L431.4,102.8L432.1,100.4L433.2,99.6L432.9,98.7L432.0,98.6L431.8,96.9L433.4,95.1L433.5,93.9L434.1,94.3L436.3,93.7L439.0,94.1L441.3,93.3L444.7,93.0L442.6,94.9L442.8,96.5L442.0,99.1L437.6,101.4Z","TCD":"M389.0,146.0L389.2,144.9L387.9,144.9L387.9,143.5L387.1,142.7L387.9,139.8L390.5,137.8L391.8,129.6L390.2,127.6L389.7,124.2L391.7,123.0L407.7,131.3L407.8,140.0L406.0,139.8L404.6,142.8L405.0,143.3L404.4,143.9L404.6,144.8L403.9,146.5L404.6,146.4L405.0,148.5L405.8,149.2L405.7,149.7L403.4,150.9L402.0,153.3L400.1,154.3L397.6,154.4L397.8,155.2L395.9,156.8L390.6,157.8L390.9,157.2L390.0,154.8L387.9,153.2L388.3,152.1L390.9,152.2L389.8,150.2L389.8,147.3L389.0,146.0Z","TGO":"M363.7,160.6L362.1,161.0L361.1,158.9L361.4,155.8L360.9,155.0L360.7,151.8L359.9,150.6L360.0,150.0L361.8,150.0L361.5,151.2L362.9,152.6L363.7,160.6Z","THA":"M565.2,147.4L563.4,146.4L561.7,146.5L562.0,144.8L560.2,144.8L560.0,147.2L558.3,152.3L558.4,153.8L559.7,153.9L560.9,157.8L564.3,160.4L563.6,161.3L562.3,161.5L562.2,160.4L560.5,159.5L560.2,159.9L557.0,155.7L556.7,157.0L556.3,155.8L557.1,152.3L559.2,148.1L558.2,143.9L556.4,141.0L557.1,140.6L557.8,138.7L554.8,133.8L555.6,133.4L556.5,131.1L557.9,131.0L560.2,129.5L561.1,130.2L561.2,131.5L562.6,131.6L562.1,135.8L564.2,134.5L566.0,134.9L566.4,134.1L567.9,134.3L569.4,136.0L569.6,138.2L571.2,140.1L571.1,141.9L570.4,142.9L568.6,142.6L566.0,143.0L564.7,144.8L565.2,147.4Z","TJK":"M502.0,86.4L501.3,87.1L499.1,86.7L498.9,88.0L501.1,87.8L503.6,88.5L507.4,88.2L507.9,90.2L509.7,90.5L510.0,92.6L506.5,92.4L503.7,94.0L502.9,93.3L502.7,90.7L501.6,90.2L500.2,92.2L499.0,92.2L498.4,93.1L497.7,92.7L496.3,93.4L495.7,93.2L496.8,91.0L496.4,89.3L494.9,88.8L495.4,87.9L497.1,88.0L498.7,85.4L501.3,84.9L500.9,85.9L501.2,86.5L502.0,86.4Z","TKM":"M482.4,96.4L482.2,94.6L480.8,94.5L478.5,92.6L474.7,91.2L471.0,91.4L469.6,92.6L467.8,93.0L467.8,89.2L466.2,88.5L466.7,87.0L465.4,86.9L465.8,85.1L467.7,85.6L469.5,84.9L467.4,82.3L465.8,82.9L465.6,84.5L465.0,83.1L465.9,82.4L468.2,81.9L469.5,82.5L470.9,84.2L474.2,84.1L473.9,83.0L477.3,81.0L480.0,82.1L480.2,83.9L480.9,84.3L483.8,84.6L484.7,86.8L488.3,89.4L493.1,91.4L493.0,92.7L491.5,92.0L491.2,92.8L489.5,93.2L489.1,95.0L486.4,96.0L486.0,96.9L484.5,97.2L482.4,96.4Z","TLS":"M609.9,193.2L611.9,192.2L614.7,192.2L610.2,194.3L609.9,193.2Z","TTO":"M236.6,150.5L238.2,150.3L238.1,151.9L236.5,152.2L236.1,152.0L236.6,150.5Z","TUN":"M379.0,108.0L378.1,104.1L375.2,101.4L375.0,99.8L376.3,98.6L376.8,93.6L379.0,92.7L380.4,93.0L380.4,94.1L382.1,93.3L381.2,94.8L381.2,95.8L381.9,96.3L381.6,98.2L380.3,99.3L380.7,100.5L381.7,100.5L383.0,101.9L382.9,103.5L379.9,105.7L379.9,107.5L379.0,108.0Z","TUR":"M433.8,84.1L436.7,84.9L440.7,84.8L443.1,83.6L445.2,83.5L447.2,84.6L447.3,86.4L449.6,87.6L448.2,88.2L448.8,90.7L448.5,91.4L449.5,93.1L448.6,93.5L445.6,92.6L439.0,94.1L436.3,93.7L434.1,94.3L433.5,93.9L433.4,95.1L432.3,96.0L431.6,95.1L432.3,94.2L429.4,93.9L428.1,95.2L425.0,95.4L423.4,94.3L421.2,94.2L420.8,95.1L419.4,95.3L417.5,94.2L415.3,94.2L414.1,92.1L412.6,90.9L413.6,89.2L412.3,88.1L414.6,86.0L417.6,86.0L418.5,84.3L422.3,84.6L424.7,83.2L427.0,82.6L430.3,82.5L433.8,84.1ZM414.4,85.5L412.7,86.6L412.1,85.6L413.2,83.6L412.2,83.0L414.3,82.3L416.0,82.6L416.2,83.4L418.0,84.1L417.6,84.7L415.2,84.8L414.4,85.5Z","TWN":"M603.6,120.9L601.5,126.2L600.2,122.7L603.0,118.9L603.9,119.6L603.6,120.9Z","TZA":"M427.8,176.0L435.4,180.6L435.5,181.9L438.4,184.1L437.5,186.8L437.6,188.0L438.9,188.8L438.4,192.4L439.9,195.9L440.6,196.3L439.0,197.6L433.0,199.4L429.1,199.0L427.9,195.0L427.5,194.4L421.5,192.0L420.4,189.3L419.2,188.1L418.7,183.7L419.5,183.6L421.5,181.2L420.9,179.2L421.5,178.9L421.6,177.6L420.8,176.4L427.8,176.0Z","UGA":"M423.7,176.1L421.5,176.1L419.6,177.1L419.2,176.8L419.8,172.6L422.3,169.1L421.5,168.8L421.7,166.3L422.5,165.7L423.8,166.2L426.8,165.7L428.0,164.7L430.1,169.8L427.8,173.7L427.8,176.0L423.7,176.1Z","UKR":"M423.6,60.6L427.5,60.1L428.8,61.4L428.3,61.8L428.4,62.5L430.0,62.6L430.7,64.0L433.3,64.7L434.8,64.4L436.0,65.4L440.1,66.1L439.3,67.9L439.8,69.1L439.5,69.8L437.5,69.9L436.5,70.6L436.4,71.5L429.9,73.3L430.0,74.7L431.0,75.2L433.1,75.1L432.7,75.8L427.8,77.5L426.7,77.0L427.1,76.0L424.9,75.4L427.2,74.2L423.5,73.2L423.4,72.4L421.5,72.6L419.2,75.4L416.5,75.0L417.9,73.4L418.1,72.8L420.0,73.0L418.1,70.6L418.2,69.9L417.3,69.3L415.0,68.5L409.7,70.1L406.3,69.4L405.4,69.8L404.2,68.6L405.1,67.2L405.6,67.3L405.0,66.4L406.9,64.5L407.8,64.3L408.1,63.7L407.1,61.8L410.7,61.1L421.1,62.3L421.2,61.3L421.9,60.8L423.6,60.6Z","URY":"M244.7,239.6L246.0,239.4L248.1,241.1L248.8,241.0L252.4,243.6L253.6,245.1L252.7,246.1L253.3,247.3L252.4,248.7L250.1,249.9L244.4,248.8L243.1,247.6L244.7,239.6Z","USA":"M48.9,132.4L48.1,132.5L47.9,131.1L48.3,129.9L50.4,131.5L48.9,132.4ZM170.4,66.5L171.3,68.1L176.7,69.3L178.3,69.0L181.5,69.5L183.2,68.9L190.2,72.0L190.8,73.0L191.7,72.8L193.1,73.9L192.8,74.3L194.9,75.3L195.7,79.2L193.8,82.4L194.6,83.3L202.1,80.7L201.7,79.4L202.6,79.1L206.4,79.1L210.3,76.1L217.0,76.1L217.2,75.5L218.7,75.1L220.0,72.4L221.5,70.8L222.2,71.3L223.5,71.0L224.4,71.6L224.4,74.6L226.1,76.5L219.8,78.9L218.4,80.7L218.3,81.9L219.0,83.0L219.8,83.1L219.6,82.3L220.2,82.8L220.1,83.4L212.6,84.9L215.5,84.5L216.1,84.9L213.3,85.6L212.1,85.3L211.5,85.9L212.1,86.0L211.6,87.6L210.2,89.3L208.9,88.0L209.9,90.4L208.1,93.0L208.6,91.4L207.5,90.6L207.3,88.8L206.9,89.7L207.3,91.1L206.0,90.8L207.4,91.5L207.5,93.6L208.1,93.7L208.5,96.6L207.3,98.2L202.9,100.3L199.4,103.2L197.3,105.6L197.0,107.1L199.9,115.5L199.7,117.8L198.6,119.4L197.7,119.1L196.6,117.7L194.3,113.3L194.7,111.8L192.6,108.8L191.8,108.5L189.8,109.5L187.2,107.8L180.8,108.3L181.6,110.2L181.2,110.5L178.2,110.5L176.7,109.4L175.0,109.7L173.5,109.2L170.6,109.8L165.7,113.4L165.2,115.9L165.7,117.7L164.9,117.7L162.0,116.6L161.0,114.0L158.1,110.0L156.7,109.2L155.0,109.2L153.8,110.9L152.1,110.3L151.1,109.6L149.9,107.3L147.0,104.9L143.5,104.9L143.5,105.8L138.0,105.8L130.4,103.2L130.6,102.8L125.7,103.2L125.4,102.1L123.0,99.9L118.8,98.7L118.5,97.5L116.6,95.3L115.0,91.8L112.5,89.2L112.3,87.5L111.2,86.3L111.6,82.6L110.9,80.9L112.2,74.9L110.9,68.7L113.8,69.5L114.8,71.5L115.3,71.0L114.3,67.4L169.7,67.4L169.7,66.6L170.4,66.5ZM54.0,49.7L52.0,50.6L51.0,50.0L50.7,49.0L52.5,48.2L54.9,48.0L55.7,48.7L54.0,49.7ZM28.8,43.7L27.6,44.0L25.1,43.0L28.7,42.8L28.8,43.7ZM16.5,35.3L22.6,36.3L20.9,37.0L18.7,36.1L16.9,36.3L16.4,36.1L16.5,35.3ZM49.9,19.2L51.3,20.2L52.2,19.8L55.6,19.9L55.5,20.4L58.5,20.8L60.6,20.6L70.2,21.8L72.8,21.4L78.0,22.4L78.0,42.8L81.9,43.5L85.1,45.9L89.0,43.9L93.3,46.9L96.6,51.0L100.0,52.4L100.0,53.7L98.9,54.8L96.1,53.3L95.5,51.4L92.9,49.6L91.8,47.6L86.7,47.4L84.4,46.7L80.3,44.5L74.9,43.3L72.1,43.5L65.8,41.6L63.6,42.0L64.0,43.5L56.6,45.3L56.3,44.0L57.2,41.9L59.3,41.2L58.8,40.7L52.0,44.9L53.4,45.9L51.5,47.5L47.4,49.1L46.9,50.0L43.8,51.2L43.1,52.2L40.8,53.1L39.4,52.9L33.9,55.0L30.4,55.6L30.1,55.3L36.4,52.4L38.9,52.2L42.6,50.0L44.6,48.8L44.9,47.1L45.9,45.8L43.6,46.5L43.0,46.1L41.9,46.9L40.6,45.8L40.0,46.6L39.3,45.5L36.1,46.4L36.3,44.3L35.0,43.5L32.4,43.9L29.3,42.4L29.3,41.1L27.8,40.2L30.9,36.6L33.9,36.8L35.5,35.8L36.9,36.0L38.5,35.3L38.1,34.3L37.0,33.9L38.4,33.1L34.5,34.0L32.9,33.6L30.1,33.8L27.1,33.3L23.8,31.2L31.1,29.2L32.7,29.2L32.4,30.3L36.6,30.2L35.0,28.8L29.2,26.0L26.5,25.3L27.6,24.2L31.1,24.1L33.7,23.1L34.1,22.0L36.2,21.0L41.9,19.8L43.8,19.9L46.8,18.8L49.9,19.2Z","UZB":"M493.0,92.7L493.1,91.4L488.3,89.4L484.7,86.8L483.8,84.6L480.9,84.3L480.2,83.9L480.0,82.1L477.3,81.0L473.9,83.0L474.2,84.1L471.9,84.1L471.9,76.1L477.0,74.8L482.1,77.4L484.0,79.3L489.8,78.9L492.2,80.4L492.0,82.6L493.0,82.6L493.4,84.4L496.0,84.5L496.5,85.5L497.3,85.5L498.1,83.9L501.9,82.0L502.5,82.2L500.8,83.7L502.3,84.5L503.7,83.9L506.1,85.1L503.5,86.6L501.2,86.5L501.3,84.9L498.7,85.4L497.1,88.0L495.4,87.9L494.9,88.8L496.4,89.3L496.8,91.0L495.7,93.2L493.0,92.7Z","VEN":"M217.3,148.3L217.3,148.8L216.1,149.1L216.7,151.2L215.9,152.5L216.6,154.2L217.5,154.0L217.9,152.5L217.3,151.7L217.2,150.1L219.7,149.2L219.4,148.2L220.1,147.5L220.8,149.0L222.2,149.0L223.5,150.2L223.6,151.0L227.5,150.8L228.7,151.7L230.2,152.0L231.3,151.3L231.4,150.8L236.2,150.6L234.5,151.3L235.2,152.3L236.8,152.4L238.3,153.5L238.7,155.3L240.5,155.7L238.9,157.0L238.7,157.8L239.4,158.6L237.7,159.4L237.2,161.0L238.8,163.2L238.1,164.1L233.8,165.7L232.2,165.2L230.4,165.1L231.3,165.7L231.5,168.5L233.2,168.7L233.3,169.1L228.9,172.2L227.3,172.3L226.2,171.2L225.6,169.0L224.4,167.8L225.4,166.7L224.4,164.1L225.3,160.7L224.6,160.3L221.2,160.7L219.8,158.8L216.1,158.7L215.1,157.8L215.1,155.6L214.4,154.2L213.4,154.0L214.2,151.2L216.1,148.7L217.3,148.3Z","VNM":"M576.1,127.1L573.4,128.9L571.8,131.0L571.3,132.5L574.7,137.6L576.5,139.0L577.8,140.7L578.7,144.7L578.4,148.6L570.3,155.2L569.6,153.8L570.2,152.4L568.7,151.1L570.4,150.2L572.5,150.1L571.6,148.8L575.0,147.1L575.2,144.5L574.8,143.0L575.1,140.9L574.6,139.3L570.2,133.3L567.8,132.0L569.6,130.7L568.9,128.8L566.4,128.8L564.3,125.1L569.0,124.3L570.7,123.1L571.6,124.0L573.5,124.4L573.1,125.6L574.1,126.5L576.1,127.1Z","VUT":"M695.7,209.7L695.0,210.0L694.4,209.0L694.4,208.5L695.7,209.7ZM694.2,206.4L694.5,208.1L693.6,208.0L693.3,205.7L694.2,206.4Z","PSE":"M431.1,103.5L430.8,105.5L429.9,105.8L429.9,105.2L430.5,104.9L429.9,104.6L430.4,103.2L431.1,103.5Z","YEM":"M466.2,137.7L464.8,138.3L464.3,140.0L459.1,141.9L457.4,143.5L455.9,143.5L454.7,144.4L451.3,145.0L450.0,146.3L447.0,146.4L445.8,141.7L445.2,140.8L445.6,140.7L445.6,138.4L446.4,137.7L446.2,136.8L446.8,135.7L447.6,136.3L453.5,136.3L454.0,137.1L454.9,136.7L456.4,134.4L458.2,133.4L464.0,132.6L466.2,137.7Z","ZAF":"M423.0,237.5L420.1,241.6L414.9,246.1L411.8,247.1L411.6,247.7L405.1,247.5L399.2,249.6L396.8,248.1L395.9,244.8L396.5,244.4L396.4,242.7L392.7,236.0L393.6,235.0L394.8,236.5L396.9,237.1L399.8,235.8L399.8,227.8L400.3,228.1L401.5,230.1L401.8,232.2L403.2,232.0L406.6,228.8L408.4,229.7L411.3,229.3L411.9,227.6L413.0,227.4L414.2,225.2L418.9,221.9L422.4,222.3L423.9,226.9L423.7,230.1L422.1,229.9L421.4,232.1L422.6,233.2L423.7,233.0L424.1,232.0L425.7,232.0L424.9,235.4L423.0,237.5Z","ZMB":"M425.5,194.0L426.5,194.9L427.0,196.8L426.2,199.1L426.6,200.9L425.4,203.7L426.4,204.3L420.4,206.1L420.5,207.6L417.9,208.8L414.1,212.9L410.5,212.5L409.4,211.6L406.4,212.0L403.8,208.9L403.9,202.0L408.0,202.0L408.2,200.4L407.8,197.7L408.5,197.7L408.6,198.4L410.8,198.5L411.5,199.5L413.1,199.8L414.3,199.1L414.8,200.3L416.3,200.6L417.9,202.7L419.4,202.7L419.2,200.4L418.7,200.8L416.7,199.6L417.3,194.8L416.9,193.8L417.5,192.4L420.7,191.8L425.5,194.0Z","ZWE":"M422.4,222.3L418.9,221.9L417.6,221.0L416.0,220.6L415.4,218.5L414.6,218.2L412.3,215.9L410.5,212.5L414.1,212.9L416.9,209.7L419.0,207.9L420.5,207.6L420.7,208.4L422.3,208.4L425.7,210.2L425.3,218.1L422.4,222.3Z"};
const WCEN={"ARG":[229.7,254.2],"BRA":[246.1,194.9],"CAN":[178.8,51.1],"CHL":[217.1,256.9],"CHN":[571.7,92.7],"DEU":[381.2,62.9],"ESP":[351.0,86.4],"IND":[526.9,121.7],"JPN":[631.9,96.4],"KOR":[615.2,94.0],"MEX":[154.0,122.1],"NLD":[371.2,60.5],"RUS":[542.6,44.9],"SAU":[447.4,122.0],"USA":[179.5,90.7]};
