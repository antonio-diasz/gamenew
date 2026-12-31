// carroceria "esculpida": seções arredondadas ao longo do comprimento, com curvas suaves
function loft(keys,mat,exp=.42,taper=0,parent=body){
 const at=(t,i)=>{let k=0;while(k<keys.length-2&&t>keys[k+1][0])k++;const p0=keys[Math.max(k-1,0)],p1=keys[k],p2=keys[k+1],p3=keys[Math.min(k+2,keys.length-1)];
  const u=(t-p1[0])/(p2[0]-p1[0]),m1=(p2[i]-p0[i])/2,m2=(p3[i]-p1[i])/2,u2=u*u,u3=u2*u;
  return (2*u3-3*u2+1)*p1[i]+(u3-2*u2+u)*m1+(-2*u3+3*u2)*p2[i]+(u3-u2)*m2;};
 const N=90,R=64,pos=[],idx=[],a0=keys[0][0],a1=keys[keys.length-1][0];
 for(let i=0;i<=N;i++){const z=a0+(a1-a0)*i/N,w=Math.max(.001,at(z,1)),lo=at(z,2),hi=Math.max(lo+.001,at(z,3)),cy=(lo+hi)/2,hh=(hi-lo)/2;
  for(let j=0;j<=R;j++){const a=j/R*Math.PI*2,c=Math.cos(a),s=Math.sin(a),x=Math.sign(c)*Math.abs(c)**exp,y=Math.sign(s)*Math.abs(s)**exp;
   pos.push(x*w*(1-taper*Math.max(0,y)),cy+y*hh,z);}}
 for(let i=0;i<N;i++)for(let j=0;j<R;j++){const a=i*(R+1)+j,b=a+R+1;idx.push(a,a+1,b,b,a+1,b+1);}
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setIndex(idx);geo.computeVertexNormals();
 return mesh(geo,mat,0,0,0,parent);}
paint.metalness=.45;paint.roughness=.26;paint.envMapIntensity=1.6;paint.side=glass.side=THREE.DoubleSide;
{ // [z, meia largura, base, topo]  (frente = z negativo)
 loft([[-2.2,.05,.55,.62],[-2.12,.62,.4,.76],[-1.75,.93,.32,.9],[-1.2,.98,.34,.99],[-.6,.93,.3,1.04],[.4,.93,.3,1.1],[1.2,1.0,.34,1.16],[1.8,.95,.36,1.14],[2.1,.82,.42,1.05],[2.2,.05,.68,.76]],paint,.5,.08);
 loft([[-.95,.05,.96,1.02],[-.65,.6,.92,1.3],[-.2,.74,.92,1.66],[.35,.76,.92,1.74],[.85,.72,.92,1.62],[1.3,.62,.95,1.33],[1.55,.05,1.08,1.14]],glass,.55,.24);
 loft([[-.28,.03,1.62,1.64],[-.05,.5,1.6,1.73],[.35,.58,1.63,1.785],[.75,.53,1.6,1.73],[.98,.03,1.6,1.62]],paint,.55,.1);
 for(const x of[-1,1]){
  for(const z of[-1.32,1.32]){const f=mesh(new THREE.TorusGeometry(.49,.085,14,36,Math.PI),paint,x*.955,.41,z,body);f.rotation.y=Math.PI/2;
   const d=mesh(new THREE.CircleGeometry(.47,32,0,Math.PI),black,x*.952,.41,z,body);d.rotation.y=x*Math.PI/2;}
  mesh(new RoundedBoxGeometry(.12,.17,1.75,3,.05),black,x*.93,.36,0,body);
  mesh(new RoundedBoxGeometry(.3,.17,.22,4,.08),paint,x*1.02,1.19,-.55,body);
  mesh(new THREE.BoxGeometry(.03,.045,.22),chrome,x*.945,.93,.3,body);
 }
 const tail=M(0xff2a20,{emissive:0xd8140a,emissiveIntensity:1.1,roughness:.2});
 const head=M(0xffffff,{emissive:0xfff2c0,emissiveIntensity:1,roughness:.1});
 for(const x of[-1,1]){
  mesh(new RoundedBoxGeometry(.52,.15,.14,4,.065),tail,x*.5,.92,2.13,body);
  const h=mesh(new THREE.SphereGeometry(.17,24,16),head,x*.55,.69,-2.07,body);h.scale.set(1.35,.7,.7);
  mesh(new THREE.CylinderGeometry(.1,.1,.25,20),chrome,x*.48,.44,2.14,body).rotation.x=Math.PI/2;
  mesh(new THREE.CylinderGeometry(.07,.07,.26,20),black,x*.48,.44,2.15,body).rotation.x=Math.PI/2;
  mesh(new THREE.BoxGeometry(.08,.2,.12),black,x*.6,1.2,1.82,body);
 }
 mesh(new RoundedBoxGeometry(1.7,.08,.36,3,.035),paint,0,1.33,1.85,body);
 mesh(new RoundedBoxGeometry(1.45,.22,.2,3,.09),black,0,.48,2.08,body);
 mesh(new RoundedBoxGeometry(.9,.2,.12,3,.05),black,0,.47,-2.12,body);
 const plate=canvasTex(256,96,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);g.fillStyle='#1746a2';g.fillRect(0,0,w,22);g.fillStyle='#111';g.font='bold 54px Arial';g.textAlign='center';g.fillText('VRUM',w/2,78);});
 mesh(new THREE.PlaneGeometry(.6,.23),new THREE.MeshBasicMaterial({map:plate}),0,.66,2.215,body);
 const blob=canvasTex(128,256,(g)=>{g.filter='blur(14px)';g.fillStyle='rgba(0,0,0,.55)';g.beginPath();g.roundRect(24,26,80,204,30);g.fill();});
 const sh=mesh(new THREE.PlaneGeometry(2.8,5.2),new THREE.MeshBasicMaterial({map:blob,transparent:true,depthWrite:false}),0,.015,0,car,false);sh.rotation.x=-Math.PI/2;sh.receiveShadow=false;
 for(const x of[-.92,.92])for(const z of[-1.32,1.32]){const w=new THREE.Group();w.position.set(x,.42,z);car.add(w);
  mesh(new THREE.TorusGeometry(.29,.135,20,44),rubber,0,0,0,w).rotation.y=Math.PI/2;
  mesh(new THREE.CylinderGeometry(.27,.27,.22,32),black,0,0,0,w).rotation.z=Math.PI/2;
  const o=Math.sign(x)*.13;
  mesh(new THREE.TorusGeometry(.235,.03,12,40),chrome,o,0,0,w).rotation.y=Math.PI/2;
  for(let i=0;i<10;i++){const a=i*Math.PI/5;const sp=mesh(new THREE.BoxGeometry(.04,.22,.04),chrome,o,Math.cos(a)*.11,Math.sin(a)*.11,w);sp.rotation.x=a;}
  mesh(new THREE.SphereGeometry(.07,18,12),chrome,o,0,0,w);wheels.push(w);}
}

