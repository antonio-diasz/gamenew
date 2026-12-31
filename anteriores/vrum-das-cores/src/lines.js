export const NUM=['','Um!','Dois!','Três!','Quatro!','Cinco!'];
export const FEM=['','Uma!','Duas!','Três!','Quatro!','Cinco!'];
export const NAMES={cores:['vermelho','azul','amarelo','verde','laranja','roxo','rosa'],animais:['vaca','cachorro','gato','porco','sapo','pintinho'],formas:['círculo','quadrado','triângulo','coração'],frutas:['maçã','banana','laranja','uva','melancia']};
export const SOUND={vaca:'muuu',cachorro:'au, au',gato:'miau',porco:'óinc, óinc',sapo:'croac, croac',pintinho:'piu, piu'};
const FEMN=new Set(['vaca','maçã','banana','laranja','uva','melancia']);
export const art=(kind,n)=>kind!=='cores'&&kind!=='formas'&&FEMN.has(n)?'a':'o';
export const L={
 find:(k,n)=>k==='cores'?`Cadê o balão ${n}? Toca nele!`:k==='animais'?`Cadê ${art(k,n)} ${n}? Toca ${art(k,n)==='a'?'nela':'nele'}!`:k==='formas'?`Cadê o ${n}? Você consegue!`:`Cadê a ${n}?`,
 wrong:(k,n)=>k==='cores'?`Esse é o ${n}. Vamos procurar de novo?`:`${art(k,n)==='a'?'Essa é a':'Esse é o'} ${n}. Vamos procurar de novo?`,
 yes:(k,n)=>k==='animais'?`Isso! ${art(k,n)==='a'?'A':'O'} ${n} faz ${SOUND[n]}!`:k==='frutas'?`Hum, que delícia! ${n}!`:`Muito bem! ${n}!`,
 hungry:(a,f)=>`${art('animais',a)==='a'?'A':'O'} ${a} está com fome. Dá a ${f} pra ${art('animais',a)==='a'?'ela':'ele'}!`,
 ate:'Nham, nham, nham! Que gostoso!',
 stars:n=>n===1?'Pega uma estrela!':`Vamos pegar ${['','','duas','três','quatro','cinco'][n]} estrelas?`,
 starsDone:n=>`${['','Uma estrela','Duas estrelas','Três estrelas','Quatro estrelas','Cinco estrelas'][n]}! Parabéns!`,
 bubbles:'Olha as bolhas! Estoura, estoura!',bubblesDone:'Você estourou todas! Que legal!',
 wash:'O carrinho se sujou! Vamos dar banho?',clean:'Que carro limpinho! Brilhando!',
 paint:c=>`Vamos pintar o carro de ${c}? Toca no ${c}!`,painted:c=>`Uau! Agora o carro é ${c}!`,
 stop:'Sinal vermelho. Para, carrinho!',waitRed:'Espera um pouquinho.',go:'Ficou verde! Pode ir!',
 car:c=>`Carro ${c}!`,
 hello:'Oi! Vamos passear? Toca num lugar!',next:'Conseguimos! Para onde vamos agora?',sleep:'O carrinho vai dormir. Tchau, carrinho! Agora vamos brincar lá fora?',
 letter:(l,n)=>`${l}, de ${n}!`,name:l=>`Olha, o ${l} do seu nome!`,
 intro:{fazenda:'Chegamos na fazenda! Os bichinhos estão esperando.',garagem:'Chegamos na garagem das cores!',feira:'Chegamos na feira! Que cheirinho de fruta!',ponte:'Chegamos na ponte das formas!',ceu:'Olha o céu! Vamos pegar estrelas!'}};
export const MISSIONS={
 fazenda:[['find','animais','vaca'],['feed','vaca','maçã'],['light'],['wash',5],['find','animais','pintinho'],['bubbles',3]],
 garagem:[['paint','azul'],['bubbles',5],['find','cores','vermelho'],['wash',4],['light'],['paint','amarelo']],
 feira:[['find','frutas','banana'],['stars',3],['feed','porco','melancia'],['light'],['find','frutas','uva'],['bubbles',4]],
 ponte:[['find','formas','círculo'],['light'],['find','formas','triângulo'],['bubbles',3],['stars',4],['find','formas','coração']],
 ceu:[['stars',5],['bubbles',5],['find','animais','gato'],['paint','verde'],['feed','cachorro','laranja'],['wash',3]]};
export function allLines(){const s=new Set(Object.values(L.intro));
 for(const [k,v] of Object.entries(NAMES))for(const n of v){s.add(L.find(k,n));s.add(L.wrong(k,n));s.add(L.yes(k,n));s.add(L.letter(n[0].toUpperCase(),n));}
 for(const m of Object.values(MISSIONS))for(const x of m){if(x[0]==='paint'){s.add(L.paint(x[1]));s.add(L.painted(x[1]));}if(x[0]==='feed')s.add(L.hungry(x[1],x[2]));if(x[0]==='stars'){s.add(L.stars(x[1]));s.add(L.starsDone(x[1]));}}
 for(const c of NAMES.cores)s.add(L.car(c));
 for(const c of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ')s.add(L.name(c));
 [...NUM,...FEM].filter(Boolean).forEach(x=>s.add(x));
 for(const k of['wash','clean','ate','bubbles','bubblesDone','stop','waitRed','go','hello','next','sleep'])s.add(L[k]);
 return [...s];}
