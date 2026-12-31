/* ---------- mundo: lugares, missões, carga, letras ---------- */
const PLACES=[
 {id:'fazenda',n:'Fazenda',e:'🐮',x:25,y:16,kind:'animais',intro:'Fazenda! Os bichinhos querem passear.',tip:'Brinquem de imitar o som de um bicho.'},
 {id:'garagem',n:'Garagem',e:'🎈',x:72,y:34,kind:'cores',intro:'Garagem das cores!',tip:'Achem juntos algo vermelho na sala.'},
 {id:'feira',n:'Feira',e:'🍌',x:28,y:55,kind:'frutas',intro:'Feira! Vamos encher o carro.',tip:'Contem três frutas na cozinha.'},
 {id:'ponte',n:'Ponte',e:'🔺',x:73,y:74,kind:'formas',intro:'A ponte! Vamos achar as formas.',tip:'Procurem algo redondo em casa.'},
 {id:'ceu',n:'Estrelas',e:'⭐',x:29,y:90,kind:'numeros',intro:'Vamos contar estrelas!',tip:'Contem os dedinhos juntos.'}];
const PLURAL={'maçã':'maçãs',banana:'bananas',laranja:'laranjas',uva:'uvas',melancia:'melancias'};
let mission=null,step=0,fruitGoal=null,cargo=[];const done=new Set();
function clearCargo(){cargo.forEach(c=>car.remove(c));cargo=[];$('letter').hidden=true;}
function showMap(line){state='map';after=null;clearItems();clearCargo();banner('',false);lane=0;$('map').hidden=false;
 $('places').innerHTML='';for(const pl of PLACES){const b=document.createElement('button');b.className='place'+(done.has(pl.id)?' ok':'');b.style.left=pl.x+'%';b.style.top=pl.y+'%';b.innerHTML=`${pl.e}<span>${pl.n}</span>`;b.onclick=()=>startMission(pl);$('places').appendChild(b);}
 const next=PLACES.find(p=>!done.has(p.id));$('adult').textContent='Para os pais: '+next.tip;prompt=line;say(line);idle=0;}
function startMission(pl){if(state!=='map')return;audioInit();mission=pl;step=0;count=0;target=null;$('map').hidden=true;setTheme(pl.id);
 fruitGoal=pick(SETS.frutas.list);state='party';say(pl.intro);later(2.4,nextRound);}
function nextRound(){clearItems();chosen=null;wrong=0;$('letter').hidden=true;round++;const kind=mission.kind;
 if(kind==='numeros'){goal=2+(Math.random()*2|0);count=0;target=null;showCount();ask(`Pegue ${goal===2?'duas':'três'} estrelas!`);spawnStar();return;}
 const set=SETS[kind];target=kind==='frutas'?fruitGoal:pick(set.list.filter(v=>v!==target));
 const trio=shuffle([target,...shuffle(set.list.filter(v=>v!==target)).slice(0,2)]),tint=pick(COLORS.slice(0,6));
 trio.forEach((v,i)=>addItem(set.make(v,tint),i-1,{val:v,kind}));
 banner(`${set.icon(target)}<span class="word">${target.n.toUpperCase()}</span>`);
 ask(kind==='animais'?`O ${target.n} quer passear! Cadê o ${target.n}?`:kind==='formas'?`Falta o ${target.n}. Você acha?`:kind==='frutas'?`Pegue a ${target.n}!`:`Cadê o balão ${target.n}?`);
 state='approach';}
function showLetter(L,text){$('letter').innerHTML=`<i>${L}</i>${text}`;$('letter').hidden=false;}
function load(o){o.remove(o.children[0]);o.scale.setScalar(.34);o.rotation.set(0,Math.PI,0);o.position.set((cargo.length-1)*.5,1.35,.35);car.add(o);cargo.push(o);}
function got(it){step++;const v=it.val,k=it.kind;state='party';
 let line=SETS[k].yes(v);
 if(k==='animais'||k==='frutas')load(it.o);
 if(k==='frutas')line=step===1?`Uma ${v.n}!`:`${step===2?'Duas':'Três'} ${PLURAL[v.n]}!`;
 if(step>=3){win();const L=v.n[0].toUpperCase();showLetter(L,`de ${v.n}`);line+=` ${L}, de ${v.n}.`;}else chime();
 say(line);later(step>=3?4.5:2.8,step>=3?endMission:nextRound);}
function endMission(){done.add(mission.id);$('letter').hidden=true;
 const L=$('initial').value;
 const go=()=>{$('letter').hidden=true;if(done.size>=3){clearItems();clearCargo();banner('',false);state='map';$('sleep').hidden=false;say('O carro vai dormir. Tchau, carro!');}else showMap('Muito bem! Para onde vamos agora?');};
 if(L){state='party';showLetter(L,'do seu nome');say(`Olha, o ${L} do seu nome!`);later(3.5,go);}else go();}
for(const L of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ')$('initial').add(new Option(L,L));
try{$('initial').value=localStorage.getItem('vrum-letra')||'';}catch(e){}
$('initial').onchange=()=>{try{localStorage.setItem('vrum-letra',$('initial').value);}catch(e){}};

/* cada lugar tem a sua paisagem */
const themed=[];
function prop(theme,side,i){const g=new THREE.Group();
 if(theme==='fazenda'){if(i%3===0){mesh(new RoundedBoxGeometry(3,2.4,3.6,2,.1),soft(0xc8362c),0,1.2,0,g);mesh(new THREE.ConeGeometry(2.7,1.5,4),soft(0xf4f0e6),0,3.1,0,g).rotation.y=Math.PI/4;mesh(new THREE.BoxGeometry(.1,1.5,1.3),soft(0xf4f0e6),-side*1.52,.75,0,g);}
  else{const h=mesh(new THREE.CylinderGeometry(.75,.75,1.1,24),soft(0xf0c64a,{roughness:1}),0,.75,0,g);h.rotation.x=Math.PI/2;}}
 if(theme==='feira'){mesh(new THREE.BoxGeometry(1.4,.9,2.4),soft(0xa9743f),0,.45,0,g);for(const z of[-1.1,1.1])mesh(new THREE.CylinderGeometry(.06,.06,2.4,8),soft(0x6b4226),0,1.2,z,g);
  for(let k=0;k<6;k++)mesh(new THREE.BoxGeometry(1.9,.14,.45),soft(k%2?0xffffff:[0xe0322a,0x17a84a,0xff7417][i%3]),0,2.45,-1.13+k*.45,g);
  for(let k=0;k<9;k++)sph(g,[0xe3261f,0xffd81f,0xff8c12][k%3],.24,-side*(.1+(k%2)*.35),1.05,-1+k*.25);}
 if(theme==='garagem'){if(i%2){for(let k=0;k<3;k++)mesh(new THREE.TorusGeometry(.55,.24,12,28),rubber,0,.25+k*.46,0,g).rotation.x=Math.PI/2;}
  else{mesh(new THREE.ConeGeometry(.4,1.1,20),soft(0xff6a13),0,.65,0,g);mesh(new THREE.CylinderGeometry(.17,.24,.2,20),soft(0xffffff),0,.68,0,g);mesh(new THREE.BoxGeometry(.9,.1,.9),soft(0xff6a13),0,.05,0,g);}}
 if(theme==='ponte'){mesh(new THREE.BoxGeometry(.3,2,.3),soft(0xd9523a),0,1,0,g);mesh(new THREE.BoxGeometry(.18,.18,7),soft(0xd9523a),0,1.9,-3.5,g);mesh(new THREE.BoxGeometry(1.2,.35,7),soft(0xb9bec6),0,-.1,-3.5,g);}
 if(theme==='ceu'){const st=new THREE.Mesh(new THREE.OctahedronGeometry(.45),M(0xffd84a,{emissive:0xffb400,emissiveIntensity:.8}));st.position.y=rnd(2,5);g.add(st);}
 bake(g);g.position.set(side*(theme==='ponte'?5.6:theme==='feira'||theme==='garagem'?7:8),0,0);return g;}
for(const pl of PLACES)for(let i=0;i<(pl.id==='ponte'?20:14);i++){const side=i%2?1:-1,o=prop(pl.id,side,i);o.position.z=20-(pl.id==='ponte'?(i>>1)*7:i*9.2);o.userData={theme:pl.id,span:pl.id==='ponte'?70:130};o.visible=false;scene.add(o);themed.push(o);}
const groundM=scene.children.find(o=>o.material&&o.material.map===grassTex).material;
function setTheme(id){for(const o of themed)o.visible=o.userData.theme===id;
 const water=id==='ponte';for(const o of scenery)o.visible=!water&&!(o.userData.big&&id!=='fazenda'&&id!=='ceu');
 groundM.map=water?null:grassTex;groundM.color.set({fazenda:0xffffff,garagem:0xbfc8c4,feira:0xffe3a0,ponte:0x2f93e8,ceu:0x8f9fe8}[id]);groundM.roughness=water?.15:1;groundM.needsUpdate=true;}

