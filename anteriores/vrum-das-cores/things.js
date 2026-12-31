/* ---------- o que se aprende: cores, animais, formas, frutas ---------- */
const soft=(c,o={})=>M(c,{roughness:.4,...o});
function stand(tint){const g=new THREE.Group();const r=mesh(new THREE.TorusGeometry(1.15,.09,8,40),new THREE.MeshBasicMaterial({color:tint}),0,.06,0,g,false);r.rotation.x=Math.PI/2;return g;}
const sph=(g,c,r,x,y,z,sx=1,sy=1,sz=1)=>{const m=mesh(new THREE.SphereGeometry(r,28,20),soft(c),x,y,z,g);m.scale.set(sx,sy,sz);return m;};
const cone=(g,c,r,h,x,y,z,rz=0,seg=16)=>{const m=mesh(new THREE.ConeGeometry(r,h,seg),soft(c),x,y,z,g);m.rotation.z=rz;return m;};
function eyes(g,y,z,dx,r=.13){for(const s of[-1,1]){sph(g,0xffffff,r*1.5,s*dx,y,z);sph(g,0x14161c,r,s*dx,y,z+r*1.15);sph(g,0xffffff,r*.3,s*dx+.04,y+.05,z+r*2.05);}}
function animal(v){const g=stand(0xffffff),Y=1.9;
 if(v.n==='cachorro'){sph(g,0xc98a4b,1,0,Y,0);for(const s of[-1,1])sph(g,0x6e4224,.45,s*.95,Y+.1,0,.6,1.5,.6);sph(g,0xf4dcb8,.5,0,Y-.35,.75,1.2,.85,.8);sph(g,0x1c1412,.18,0,Y-.15,1.2);sph(g,0xff6f8a,.17,0,Y-.65,1.02,1,1.3,.5);eyes(g,Y+.25,.82,.36);}
 if(v.n==='gato'){sph(g,0x9aa3b2,1,0,Y,0);for(const s of[-1,1]){cone(g,0x9aa3b2,.4,.75,s*.62,Y+.95,0,-s*.35);cone(g,0xffa6bb,.22,.45,s*.6,Y+.92,.22,-s*.35);for(const d of[-.1,.1])mesh(new THREE.BoxGeometry(.75,.03,.03),soft(0xffffff),s*.8,Y-.3+d,.9,g).rotation.z=s*d;}sph(g,0xffffff,.4,0,Y-.38,.75,1.3,.8,.8);sph(g,0xff6f8a,.12,0,Y-.2,1.1);eyes(g,Y+.22,.84,.36);}
 if(v.n==='porco'){sph(g,0xffa9bd,1,0,Y,0);for(const s of[-1,1])cone(g,0xff86a3,.36,.6,s*.66,Y+.9,0,-s*.55);const n=mesh(new THREE.CylinderGeometry(.42,.42,.3,28),soft(0xff86a3),0,Y-.25,1,g);n.rotation.x=Math.PI/2;for(const s of[-1,1])sph(g,0x8a3550,.09,s*.15,Y-.25,1.16,.8,1.2,.4);eyes(g,Y+.32,.82,.38);}
 if(v.n==='sapo'){sph(g,0x4fbb46,1,0,Y,0,1.15,.85,1);for(const s of[-1,1])sph(g,0x4fbb46,.42,s*.55,Y+.75,.25);eyes(g,Y+.8,.55,.55,.16);const m=mesh(new THREE.TorusGeometry(.5,.055,8,30,Math.PI),soft(0x1d5c20),0,Y,1.0,g);m.rotation.z=Math.PI;for(const s of[-1,1])sph(g,0xff8fa3,.14,s*.72,Y-.15,.82,1,.7,.4);}
 if(v.n==='pintinho'){sph(g,0xffd629,1,0,Y,0);cone(g,0xff8a1c,.25,.5,0,Y-.15,1.15,0,4).rotation.x=Math.PI/2;for(const s of[-1,1])sph(g,0xf5b400,.42,s*.95,Y-.2,0,.5,1,.8);for(const s of[-1,0,1])cone(g,0xf5b400,.09,.4,s*.14,Y+1.1,0,-s*.5);eyes(g,Y+.22,.84,.33);}
 return g;}
function solid(shape,c){const geo=new THREE.ExtrudeGeometry(shape,{depth:.45,bevelEnabled:true,bevelSize:.1,bevelThickness:.12,bevelSegments:5,curveSegments:32});geo.center();const g=stand(c);mesh(geo,soft(c,{roughness:.28,emissive:c,emissiveIntensity:.18}),0,1.95,0,g);return g;}
function outline(n){const s=new THREE.Shape();
 if(n==='círculo')s.absarc(0,0,1.05,0,Math.PI*2);
 if(n==='quadrado'){s.moveTo(-.95,-.95);s.lineTo(.95,-.95);s.lineTo(.95,.95);s.lineTo(-.95,.95);}
 if(n==='triângulo'){s.moveTo(-1.2,-.85);s.lineTo(1.2,-.85);s.lineTo(0,1.25);}
 if(n==='coração'){s.moveTo(0,-1.1);s.bezierCurveTo(-.4,-.7,-1.25,-.2,-1.2,.45);s.bezierCurveTo(-1.15,1.2,-.25,1.25,0,.55);s.bezierCurveTo(.25,1.25,1.15,1.2,1.2,.45);s.bezierCurveTo(1.25,-.2,.4,-.7,0,-1.1);}
 return s;}
function fruit(v){const g=stand(0xffffff),Y=1.9,stem=(y)=>mesh(new THREE.CylinderGeometry(.06,.08,.45,10),soft(0x6b4226),0,y,0,g),leafy=(x,y)=>sph(g,0x3fa63a,.3,x,y,0,1.4,.45,.6);
 if(v.n==='maçã'){sph(g,0xe3261f,.7,-.33,Y,0,1,1.2,1);sph(g,0xe3261f,.7,.33,Y,0,1,1.2,1);stem(Y+.95);leafy(.4,Y+1.05);}
 if(v.n==='laranja'){sph(g,0xff8c12,1,0,Y,0);stem(Y+1.02);leafy(.4,Y+1.05);}
 if(v.n==='banana'){const curve=new THREE.QuadraticBezierCurve3(new THREE.Vector3(-1.15,Y+.55,0),new THREE.Vector3(0,Y-1.05,0),new THREE.Vector3(1.15,Y+.55,0));mesh(new THREE.TubeGeometry(curve,40,.34,18),soft(0xffd81f),0,0,0,g);for(const s of[-1,1]){sph(g,0xe8bd10,.34,s*1.15,Y+.55,0);sph(g,0x5a4018,.14,s*1.3,Y+.85,0);}}
 if(v.n==='uva'){[[-.55,.55],[0,.6],[.55,.55],[-.3,.1],[.3,.1],[-.55,.2],[.55,.2],[0,-.35],[0,.2],[-.25,-.2],[.25,-.2],[0,-.75]].forEach(([x,y],i)=>sph(g,0x8a35c9,.37,x,Y+y,(i%3)*.12));stem(Y+1.05);leafy(.35,Y+1.05);}
 if(v.n==='melancia'){const half=(r,d,c,z)=>{const s=new THREE.Shape();s.absarc(0,0,r,Math.PI,Math.PI*2);const geo=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:40});geo.translate(0,0,-d/2);mesh(geo,soft(c),0,Y+.55,z,g);};half(1.35,.4,0x1f8a3a,0);half(1.2,.44,0xf2f7d8,0);half(1.08,.48,0xf0384a,0);for(const [x,y] of[[-.6,-.25],[-.2,-.55],[.3,-.5],[.65,-.2],[.05,-.2]])sph(g,0x20130f,.07,x,Y+.55+y,.25,.8,1.3,.6);}
 return g;}
const pic=t=>`<span class="pic">${t}</span>`;
const SETS={
 cores:{list:COLORS,make:v=>balloon(v),icon:v=>`<span class="dot" style="background:${css(v.h)}"></span>`,ask:v=>`Pegue o balão ${v.n}!`,yes:v=>`Muito bem! ${v.n}!`},
 animais:{list:[{n:'cachorro',e:'🐶',s:'au, au'},{n:'gato',e:'🐱',s:'miau'},{n:'porco',e:'🐷',s:'óinc, óinc'},{n:'sapo',e:'🐸',s:'croac, croac'},{n:'pintinho',e:'🐥',s:'piu, piu'}],make:v=>animal(v),icon:v=>pic(v.e),ask:v=>`Cadê o ${v.n}?`,yes:v=>`Muito bem! O ${v.n} faz ${v.s}!`},
 formas:{list:[{n:'círculo',e:'●'},{n:'quadrado',e:'■'},{n:'triângulo',e:'▲'},{n:'coração',e:'♥'}],make:(v,t)=>solid(outline(v.n),t.h),icon:v=>pic(v.e),ask:v=>`Pegue o ${v.n}!`,yes:v=>`Muito bem! ${v.n}!`},
 frutas:{list:[{n:'maçã',e:'🍎',f:1},{n:'banana',e:'🍌',f:1},{n:'laranja',e:'🍊',f:1},{n:'uva',e:'🍇',f:1},{n:'melancia',e:'🍉',f:1}],make:v=>fruit(v),icon:v=>pic(v.e),ask:v=>`Cadê a ${v.n}?`,yes:v=>`Hum, que delícia! ${v.n}!`}};

