let mission=null,step=0,cargo=[],passenger=null,lastThing=null,colorNow=null;const done=new Set();
function clearCargo(){cargo.forEach(c=>car.remove(c));cargo=[];passenger=null;$('letter').hidden=true;}
function showMap(line){state='map';after=null;clearItems();clearActivities();clearCargo();banner('',false);lane=0;$('map').hidden=false;
 buildPlaces();const nx=PLACES.find(p=>!done.has(p.id));$('adult').textContent='Para os pais: '+nx.tip;prompt=line;say(line);idle=0;}
function startMission(pl){if(state!=='map')return;audioInit();mission=pl;step=0;state='drive';say([]);$('places').innerHTML='';
 driveTo(pl,()=>{$('map').hidden=true;setTheme(pl.id);state='party';prompt=L.intro[pl.id];say(prompt);later(3,runStep);});}
const big=t=>`<span class="pic">${t}</span>`;
function word(icon,t){banner(`${icon}<span class="word">${t.toUpperCase()}</span>`);}
function choose(kind,name,icon){const set=SETS[kind];target=set.list.find(v=>v.n===name);
 const trio=shuffle([target,...shuffle(set.list.filter(v=>v!==target)).slice(0,2)]),tint=pick(COLORS.slice(0,6));
 trio.forEach((v,i)=>addItem(set.make(v,tint),i-1,{val:v,kind}));word(icon||set.icon(target),name);state='approach';}
function runStep(){clearItems();clearActivities();chosen=null;wrong=0;$('letter').hidden=true;round++;target=null;
 if(step>=MISSIONS[mission.id].length)return endMission();
 const [type,a,b]=MISSIONS[mission.id][step];
 if(type==='find'){choose(a,a&&b);ask(L.find(a,b));}
 if(type==='paint'){choose('cores',a);actType='paint';ask(L.paint(a));}
 if(type==='feed'){if(!passenger){passenger=animal(SETS.animais.list.find(v=>v.n===a));load(passenger);}actType='feed';choose('frutas',b);ask(L.hungry(a,b));}
 if(type==='stars'){goal=a;count=0;showCount();ask(L.stars(a));spawnStar();}
 if(type==='bubbles')startBubbles(a);
 if(type==='light')startLight();
 if(type==='wash')startWash(a);}
function stepDone(sec=2.6){step++;state='party';actType=null;later(sec,()=>{banner('',false);state='party';later(1.2,runStep);});}
function showLetter(l,text){$('letter').innerHTML=`<i>${l}</i>${text}`;$('letter').hidden=false;}
function load(o){o.remove(o.children[0]);o.scale.setScalar(.36);o.rotation.set(0,Math.PI,0);o.position.set(0,1.2,.35);car.add(o);cargo.push(o);}
function endMission(){done.add(mission.id);const th=lastThing||{n:'carro'},l=th.n[0].toUpperCase(),my=$('initial').value;
 state='party';chime();burst(0,4,-6,140);showLetter(l,`de ${th.n}`);say(lastThing?L.letter(l,th.n):[]);
 const go=()=>{$('letter').hidden=true;if(done.size>=3){clearItems();clearCargo();banner('',false);state='map';$('places').innerHTML='';$('sleep').hidden=false;say(L.sleep);}else showMap(L.next);};
 later(3.5,()=>{if(my){showLetter(my,'do seu nome');say(L.name(my));later(3.5,go);}else go();});}
for(const l of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ')$('initial').add(new Option(l,l));
try{$('initial').value=localStorage.getItem('vrum-letra')||'';}catch(e){}
$('initial').onchange=()=>{try{localStorage.setItem('vrum-letra',$('initial').value);}catch(e){}};

