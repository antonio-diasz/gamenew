const roadTex=canvasTex(1024,1024,(g,w,h)=>{g.fillStyle='#474b52';g.fillRect(0,0,w,h);
 for(const x of[w/6,w/2,5*w/6])for(const o of[-62,62]){const gr=g.createLinearGradient(x+o-34,0,x+o+34,0);gr.addColorStop(0,'rgba(20,22,26,0)');gr.addColorStop(.5,'rgba(20,22,26,.22)');gr.addColorStop(1,'rgba(20,22,26,0)');g.fillStyle=gr;g.fillRect(x+o-34,0,68,h);}
 for(let i=0;i<34000;i++){const v=45+Math.random()*75|0;g.fillStyle=`rgba(${v},${v+2},${v+6},.75)`;g.fillRect(Math.random()*w,Math.random()*h,rnd(1,3.5),rnd(1,3.5));}
 g.fillStyle='#fbfbf3';g.fillRect(26,0,18,h);g.fillRect(w-44,0,18,h);
 g.fillStyle='#ffd23c';[w/3,2*w/3].forEach(x=>g.fillRect(x-9,0,18,h*.55));});
roadTex.wrapS=roadTex.wrapT=THREE.RepeatWrapping;roadTex.repeat.set(1,28);
const ground=(w,l,mat,x,y)=>{const m=mesh(new THREE.PlaneGeometry(w,l),mat,x,y,-l/2+25,scene,false);m.rotation.x=-Math.PI/2;return m;};
ground(9,200,M(0xffffff,{map:roadTex,roughness:.72,metalness:.05,envMapIntensity:.5}),0,0);
const grassTex=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#5fae38';g.fillRect(0,0,w,h);
 for(let i=0;i<160;i++){const x=Math.random()*w,y=Math.random()*h,r=rnd(15,60),gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,pick(['rgba(150,210,70,.35)','rgba(40,120,45,.3)']));gr.addColorStop(1,'rgba(90,170,55,0)');g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2);}
 g.lineWidth=2;for(let i=0;i<9000;i++){g.strokeStyle=pick(['#4a9230','#7cc64a','#57a535','#93d25a']);const x=Math.random()*w,y=Math.random()*h;g.beginPath();g.moveTo(x,y);g.lineTo(x+rnd(-3,3),y-rnd(4,11));g.stroke();}});
grassTex.wrapS=grassTex.wrapT=THREE.RepeatWrapping;grassTex.repeat.set(30,22);
ground(300,220,M(0xffffff,{map:grassTex,roughness:1,envMapIntensity:.3}),0,-.03);

const curbs=[];const cg=new RoundedBoxGeometry(.42,.14,2,2,.05);const cr=M(0xe0322a,{roughness:.45}),cw=M(0xfbfbf6,{roughness:.45});
for(let i=0;i<50;i++)for(const s of[-1,1])curbs.push(mesh(cg,i%2?cr:cw,s*4.72,.05,20-i*2,scene,false));

/* cenário */
const scenery=[];
function leafGeo(r){const geo=new THREE.IcosahedronGeometry(r,4),p=geo.attributes.position,col=[],c=new THREE.Color(),v=new THREE.Vector3();
 for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const n=1+.11*Math.sin(v.x*7/r)*Math.sin(v.y*6/r+1)*Math.sin(v.z*7/r+2)+.05*Math.sin((v.x+v.y+v.z)*13/r);
  v.multiplyScalar(n);p.setXYZ(i,v.x,v.y,v.z);c.setScalar(THREE.MathUtils.clamp(.75+v.y/r*.4+(n-1)*1.5,.35,1.2));col.push(c.r,c.g,c.b);}
 geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));geo.computeVertexNormals();return geo;}
const leaf=leafGeo(1);
const leafMats=[0x3f9e38,0x58b43a,0x2f8a3e,0x7cbc35].map(c=>M(c,{vertexColors:true,roughness:.9,envMapIntensity:.3}));
const trunkM=M(0x7b4c2a,{roughness:.95});
function ball(mat,x,y,z,s,g,sy=1){const m=mesh(leaf,mat,x,y,z,g);m.scale.set(s,s*sy,s);m.rotation.y=rnd(0,6);return m;}
function tree(){const g=new THREE.Group(),mat=pick(leafMats);mesh(new THREE.CylinderGeometry(.16,.3,1.6,10),trunkM,0,.8,0,g);
 if(Math.random()<.35){for(let i=0;i<4;i++){const c=mesh(new THREE.ConeGeometry(1.35-i*.27,1.25,16),mat.clone(),0,1.5+i*.6,0,g);c.material.vertexColors=false;}}
 else{ball(mat,0,2.4,0,1.15,g);ball(mat,.8,2,.25,.75,g);ball(mat,-.75,2.05,-.1,.8,g);ball(mat,.1,3.15,.1,.75,g);}
 const k=rnd(.85,1.2);g.scale.setScalar(k);return g;}
const glassW=M(0x8fd0ff,{roughness:.08,metalness:.65}),trim=M(0xfffdf6),door=M(0x7a4a2c),roofs=[0xb8432f,0x8d3b52,0x3f6f9a].map(c=>M(c,{roughness:.6}));
function house(){const g=new THREE.Group();const wall=M(pick([0xf6c65b,0xef8466,0x86c2e4,0xf4ead6,0xc9a0dd,0x9fd8a8]),{roughness:.85});
 mesh(new RoundedBoxGeometry(3,2.2,3,3,.08),wall,0,1.1,0,g);
 const tri=new THREE.Shape();tri.moveTo(-1.85,0);tri.lineTo(0,1.45);tri.lineTo(1.85,0);tri.lineTo(-1.85,0);
 const roof=new THREE.ExtrudeGeometry(tri,{depth:3.3,bevelEnabled:true,bevelSize:.07,bevelThickness:.07,bevelSegments:2});roof.translate(0,0,-1.65);
 mesh(roof,pick(roofs),0,2.16,0,g);mesh(new THREE.BoxGeometry(.42,.9,.42),pick(roofs),.8,3.2,-.5,g);
 for(const s of[-1,1]){for(const z of[-.7,.7]){mesh(new THREE.BoxGeometry(.08,.82,.74),trim,s*1.5,1.3,z,g);mesh(new THREE.BoxGeometry(.1,.66,.58),glassW,s*1.515,1.3,z,g);mesh(new THREE.BoxGeometry(.13,.66,.06),trim,s*1.52,1.3,z,g);}
  mesh(new THREE.BoxGeometry(.72,.78,.08),trim,s*.9,1.3,1.5,g);mesh(new THREE.BoxGeometry(.56,.62,.1),glassW,s*.9,1.3,1.515,g);}
 mesh(new RoundedBoxGeometry(.68,1.25,.12,2,.05),door,0,.62,1.5,g);mesh(new THREE.SphereGeometry(.05,8,6),M(0xffcf3a,{metalness:1,roughness:.3}),.2,.65,1.59,g);return g;}
function lamp(){const g=new THREE.Group();const m=M(0x3f4a58,{metalness:.8,roughness:.35});
 mesh(new THREE.CylinderGeometry(.06,.11,3.8,12),m,0,1.9,0,g);mesh(new THREE.SphereGeometry(.3,20,14),M(0xfff6cf,{emissive:0xffdf70,emissiveIntensity:.9}),0,3.95,0,g);mesh(new THREE.ConeGeometry(.42,.25,20),m,0,4.3,0,g);return g;}
for(let i=0;i<48;i++){const s=i%2?1:-1;const k=i%11;const isH=k===3||k===8;const o=isH?house():k===5?lamp():tree();
 o.position.set(s*(k===5?6:isH?rnd(9.5,12):rnd(7.2,17)),0,20-(i/48)*130+rnd(-1,1));
 if(isH)o.rotation.y=-s*.5;scene.add(o);scenery.push(o);}
/* cerquinha, arbustos e flores junto à pista */
const flowerM=[0xffffff,0xffd21f,0xff6fae,0xff5340,0xa66bff].map(c=>M(c,{roughness:.6,emissive:c,emissiveIntensity:.15}));
const petal=new THREE.SphereGeometry(.11,8,6),post=new RoundedBoxGeometry(.13,.75,.13,2,.04),rail=new THREE.BoxGeometry(.06,.1,2);
for(let i=0;i<26;i++)for(const s of[-1,1]){const g=new THREE.Group();
 mesh(post,trim,0,.38,0,g);mesh(rail,trim,0,.58,-1,g,false);mesh(rail,trim,0,.32,-1,g,false);
 if((i+(s>0))%3===0)ball(pick(leafMats),s*.7,.25,-.8,.5,g,.75);
 const fm=pick(flowerM);for(let j=0;j<6;j++)mesh(petal,fm,-s*rnd(.25,.75),rnd(.08,.2),rnd(-2.4,0),g,false);
 g.position.set(s*5.75,0,21-i*5);scene.add(g);scenery.push(g);}
/* fileiras de morros e montanhas com neve */
for(const [z,c,n,r] of [[-112,0x66a94a,9,17],[-128,0x549a5c,8,23]])for(let i=0;i<n;i++){const m=mesh(new THREE.SphereGeometry(r,36,18),M(c,{roughness:1,envMapIntensity:.2}),-95+i*190/(n-1)+rnd(-6,6),-r*.62+rnd(-2,2),z+rnd(-4,4),scene,false);m.scale.x=1.35;m.receiveShadow=false;}
const rockM=M(0xffffff,{vertexColors:true,roughness:1,flatShading:true});
for(let i=0;i<9;i++){const h=rnd(22,36),geo=new THREE.ConeGeometry(h*.95,h,18,10),p=geo.attributes.position,col=[];
 for(let j=0;j<p.count;j++){const x=p.getX(j),y=p.getY(j),z=p.getZ(j),k=y>h*.45?1:1+.16*Math.sin(x*1.7+y)*Math.cos(z*1.3+y*.7);p.setXYZ(j,x*k,y,z*k);
  const c=new THREE.Color(y>h*.17+Math.sin(x*2+z)*1.2?0xffffff:0x6d8fb4);col.push(c.r,c.g,c.b);}
 geo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));geo.computeVertexNormals();mesh(geo,rockM,-100+i*25+rnd(-6,6),h/2-6,-150-rnd(0,10),scene,false).receiveShadow=false;}
const puff=canvasTex(256,128,(g)=>{for(const [x,y,r] of [[70,80,42],[115,62,52],[165,70,46],[200,88,30],[120,88,40]]){const gr=g.createRadialGradient(x,y,r*.3,x,y,r);gr.addColorStop(0,'rgba(255,255,255,.96)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.beginPath();g.arc(x,y,r,0,7);g.fill();}});
const clouds=[];for(let i=0;i<9;i++){const c=new THREE.Sprite(new THREE.SpriteMaterial({map:puff,fog:false,depthWrite:false}));const k=rnd(16,30);c.scale.set(k,k/2,1);c.position.set(rnd(-95,95),rnd(24,48),-140);scene.add(c);clouds.push(c);}

