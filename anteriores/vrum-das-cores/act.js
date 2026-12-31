function showCount(){banner(`<span class="num">${goal}</span><span class="pips">${Array.from({length:goal},(_,i)=>`<i class="${i<count?'on':''}">★</i>`).join('')}</span>`);}
function spawnStar(){clearItems();chosen=null;addItem(star(),pick([-1,0,1]),{});state='approach';}
function win(){stars++;$('score').textContent='⭐ '+stars;chime();}
function collect(it){
 lane=0;const x=it.o.position.x,z=it.o.position.z;
 if(!it.val){burst(x,1.8,z,30,cfm[2]);clearItems();count++;showCount();tone(523*Math.pow(1.122,count),.3);say(FEM[count]);idle=0;state='party';
  if(count<goal)later(1.3,spawnStar);else later(1.3,()=>{win();burst(0,4,-6,120);say(L.starsDone(goal));stepDone(3);});return;}
 burst(x,2.4,z,60,it.kind==='cores'?cfm[COLORS.indexOf(it.val)]:undefined);scene.remove(it.o);items=items.filter(i=>i!==it);win();
 const v=it.val;lastThing=v;
 if(actType==='paint'){paint.color.set(v.h);items.forEach(i=>scene.remove(i.o));items=[];say(L.painted(v.n));burst(0,2,0,60,cfm[COLORS.indexOf(v)]);stepDone(3.2);return;}
 clearItems();
 if(actType==='feed'){say([L.ate,L.yes('frutas',v.n)]);hop=1.6;stepDone(3.8);return;}
 say(L.yes(it.kind,v.n));if(it.kind==='animais'){cargo.forEach(c=>car.remove(c));cargo=[];load(it.o);passenger=it.o;}stepDone(3);}

/* atividades: bolhas, semáforo, banho */
let actType=null,bubbles=[],spots=[],light=null,walker=null,hop=0,popped=0,total=0,lightT=0;
const bubbleM=new THREE.MeshPhysicalMaterial({color:0xbfeaff,transparent:true,opacity:.55,roughness:.02,metalness:.1,iridescence:1,iridescenceIOR:1.6,envMapIntensity:2.5,depthWrite:false});
const bubbleG=new THREE.SphereGeometry(.75,32,24);
const mudM=M(0x6b4526,{roughness:1}),mudG=new THREE.SphereGeometry(.22,14,10);
function screenOf(p){const v=p.clone().project(camera);return[Math.round((v.x+1)/2*innerWidth),Math.round((1-v.y)/2*innerHeight)];}
function clearActivities(){bubbles.forEach(b=>scene.remove(b));bubbles=[];spots.forEach(b=>b.parent.remove(b));spots=[];if(light){scene.remove(light);light=null;}if(walker){scene.remove(walker);walker=null;}}
function startBubbles(n){popped=0;total=n;state='bubbles';banner(`${big('🫧')}<span class="word">BOLHAS</span>`);ask(L.bubbles);
 for(let i=0;i<n;i++){const b=new THREE.Mesh(bubbleG,bubbleM);b.position.set((i%3-1)*1.7+rnd(-.3,.3),2+Math.floor(i/3)*1.7+rnd(-.2,.2),-6-rnd(0,1.5));b.userData={y:b.position.y,p:rnd(0,6)};scene.add(b);bubbles.push(b);}}
function startWash(n){popped=0;total=n;state='wash';banner(`${big('🧽')}<span class="word">BANHO</span>`);ask(L.wash);
 const at=[[0,1.2,2.2],[-.55,.8,2.2],[.6,1.05,2.05],[0,1.9,.2],[.5,.6,2.25]];
 for(let i=0;i<n;i++){const m=mesh(mudG,mudM,...at[i],car,false);m.scale.set(1.25,1,.45);spots.push(m);}}
function startLight(){state='party';lightT=0;banner(`<span class="dot" style="background:#e0201b"></span><span class="word">PARE</span>`);
 light=new THREE.Group();model('trafficlight_A',6,light,0,0,0,0);const lamp=new THREE.Mesh(new THREE.SphereGeometry(.55,24,16),new THREE.MeshBasicMaterial({color:0xff2318}));lamp.position.set(-.3,4.9,.7);light.add(lamp);light.userData.lamp=lamp;light.position.set(2.3,0,-9);scene.add(light);
 walker=animal(SETS.animais.list.find(v=>v.n==='pintinho'));walker.remove(walker.children[0]);walker.scale.setScalar(.6);walker.position.set(-4.5,0,-5);scene.add(walker);state='stop';ask(L.stop);}
function nearest(list,x,y){let best=null,d=1e9;for(const o of list){const [a,b]=screenOf(o.getWorldPosition(new THREE.Vector3()));const q=Math.hypot(a-x,b-y);if(q<d){d=q;best=o;}}return best;}
function touchAt(x,y){idle=0;
 if(state==='bubbles'||state==='wash'){const list=state==='bubbles'?bubbles:spots,o=nearest(list,x,y);if(!o)return;const p=o.getWorldPosition(new THREE.Vector3());
  o.parent.remove(o);list.splice(list.indexOf(o),1);popped++;tone(600+popped*90,.18,0,'sine',.25);burst(p.x,p.y,p.z,14,cfm[1]);
  say(NUM[popped]);if(!list.length){const wash=state==='wash';state='party';later(1.1,()=>{win();say(wash?L.clean:L.bubblesDone);if(wash)burst(0,2,1,80);stepDone(3);});}return;}
 if(state==='stop'){boing();say(L.waitRed);return;}
 if(state==='go'){win();clearActivities();banner('',false);stepDone(1);return;}
 steerX(x);}
function tapLane(l){
 if(state!=='approach'&&state!=='wait')return;
 if(chosen)return;const it=items[0];if(!it)return;idle=0;
 if(!it.val){chosen=it;lane=it.lane;tone(330,.12);return;}
 const t=items.find(x=>x.lane===l);if(!t)return;
 if(t.val===target){chosen=t;lane=t.lane;tone(330,.12);}
 else{wrong++;t.shake=1;boing();say(L.wrong(t.kind,t.val.n));}}
function steerX(x){tapLane(x<innerWidth/3?-1:x>innerWidth*2/3?1:0);}
function updateActivities(dt){for(const f of fans)f.rotation.z+=dt*1.4;
 for(const b of bubbles){b.position.y=b.userData.y+Math.sin(T*1.8+b.userData.p)*.25;b.scale.setScalar(1+Math.sin(T*3+b.userData.p)*.05);}
 hop=Math.max(0,hop-dt);if(passenger)passenger.position.y=1.2+Math.abs(Math.sin(hop*9))*.35*(hop>0);
 if(walker){walker.position.x=Math.min(5,walker.position.x+dt*2);walker.position.y=Math.abs(Math.sin(T*9))*.18;}
 if(state==='stop'){lightT+=dt;if(lightT>4){state='go';light.userData.lamp.material.color.set(0x22d94a);light.userData.lamp.position.y=3.9;banner(`<span class="dot" style="background:#17a84a"></span><span class="word">PODE IR</span>`);ask(L.go);chime();}}
 if(['bubbles','wash','go'].includes(state)){idle+=dt;if(idle>9){say(prompt);idle=0;}}}
