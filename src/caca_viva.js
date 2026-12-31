/* Caca viva: uma malha de 14x20 sobre a arte que ja existe. Coordenadas internas = pixels da arte (492x702).
   uso: const c=CacaViva({idle,fecha,boca}); por quadro: c.passo(dt); c.desenha(g,x,y,largura)
   c.olha(x,y)|c.olha(null) · c.toca(x,y,dx,dy) · c.humor('calma'|'ri'|'mastiga'|'dorme') · c.pula() · c.sacode() · c.pele (canvas 2D: lama, espuma) */
function CacaViva(im){
 const W=492,H=702,cv=document.createElement('canvas');cv.width=W+160;cv.height=H+120;
 const gl=cv.getContext('webgl',{premultipliedAlpha:true,alpha:true,antialias:true,preserveDrawingBuffer:true});if(!gl)return null;
 const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(o);return o;};
 const P=gl.createProgram();
 gl.attachShader(P,sh(gl.VERTEX_SHADER,`attribute vec2 p;uniform vec2 res;uniform vec4 cab;uniform vec4 cor;uniform vec2 ore;uniform vec4 ded;varying vec2 v;
 vec2 gira(vec2 q,vec2 c,float a){q-=c;float s=sin(a),k=cos(a);return c+vec2(q.x*k-q.y*s,q.x*s+q.y*k);}
 void main(){v=p/vec2(492.,702.);vec2 q=p;
  /* orelhas: peso cresce da base para a ponta */
  float l=smoothstep(0.,60.,dot(p-vec2(112.,104.),vec2(-.62,-.78)))*step(p.x,150.),r=smoothstep(0.,60.,dot(p-vec2(330.,72.),vec2(.5,-.86)))*step(300.,p.x);
  q=mix(q,gira(q,vec2(104.,100.),ore.x),l);q=mix(q,gira(q,vec2(338.,72.),ore.y),r);
  /* cabeca: gira no pescoco, com transicao macia */
  float h=1.-smoothstep(300.,430.,p.y);q=mix(q,gira(q,vec2(246.,372.),cab.x)+cab.yz,h);
  /* respiracao: barriga alarga, nao os pes */
  float b=exp(-pow((p.y-500.)/120.,2.));q.x+=(q.x-246.)*cor.x*b;q.y-=cor.x*70.*(1.-smoothstep(420.,640.,p.y));
  /* dedo empurra o pelo */
  vec2 d=p-ded.xy;q+=ded.zw*exp(-dot(d,d)/7000.);
  /* peso do corpo: achata e estica pelos pes */
  q=vec2(246.+(q.x-246.)*cor.y,696.+(q.y-696.)*cor.z);q.x+=(696.-q.y)*cor.w;
  vec2 c=(q+vec2(80.,100.))/res*2.-1.;gl_Position=vec4(c.x,-c.y,0.,1.);}`));
 gl.attachShader(P,sh(gl.FRAGMENT_SHADER,`precision mediump float;varying vec2 v;uniform sampler2D a,f,m,k;uniform vec4 rosto;uniform float molhado;
 float el(vec2 p,vec2 c,vec2 r){return length((p-c)/r);}
 void main(){vec2 p=v*vec2(492.,702.);
  float e=min(el(p,vec2(122.,166.),vec2(24.,36.)),el(p,vec2(360.,134.),vec2(20.,32.)));
  vec2 s=v-rosto.zw/vec2(492.,702.)*(1.-smoothstep(.72,1.,e));
  vec4 o=texture2D(a,s);
  o=mix(o,texture2D(m,v),rosto.y*(1.-smoothstep(.9,1.,el(p,vec2(262.,250.),vec2(125.,100.)))));
  /* palpebra desce de cima para baixo */
  float L=p.x<240.?116.:86.,y=mix(L,L+110.,rosto.x);float ol=min(el(p,vec2(122.,168.),vec2(58.,66.)),el(p,vec2(358.,136.),vec2(54.,64.)));
  o=mix(o,texture2D(f,v),(1.-smoothstep(y-5.,y+5.,p.y))*step(ol,1.)*step(.01,rosto.x));
  o.rgb*=1.-molhado*.28*smoothstep(60.,220.,p.y);
  vec4 q=texture2D(k,v);o.rgb=mix(o.rgb,q.rgb/max(q.a,.001)*o.a,q.a);gl_FragColor=o;}`));
 gl.linkProgram(P);gl.useProgram(P);
 const nx=14,ny=20,vs=[],ix=[];for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++)vs.push(W*i/nx,H*j/ny);
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const n=j*(nx+1)+i;ix.push(n,n+1,n+nx+1,n+1,n+nx+2,n+nx+1);}
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vs),gl.STATIC_DRAW);
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(ix),gl.STATIC_DRAW);
 const lp=gl.getAttribLocation(P,'p');gl.enableVertexAttribArray(lp);gl.vertexAttribPointer(lp,2,gl.FLOAT,false,0,0);
 const U=n=>gl.getUniformLocation(P,n),u={};for(const n of['res','cab','cor','ore','ded','rosto','molhado'])u[n]=U(n);
 gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
 const tex=(i,n,s)=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);for(const[k,v]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,k,v);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,s);gl.uniform1i(U(n),i);};
 const pele=document.createElement('canvas');pele.width=W;pele.height=H;
 tex(0,'a',im.idle);tex(1,'f',im.fecha);tex(2,'m',im.boca);tex(3,'k',pele);
 gl.clearColor(0,0,0,0);
 /* mola: rigidez em Hz, amortecimento 1 = sem balanco */
 const mola=(hz,z)=>({x:0,v:0,a:0,go(dt){const w=6.2832*hz;for(let i=0;i<4;i++){this.v+=((this.a-this.x)*w*w-2*z*w*this.v)*dt/4;this.x+=this.v*dt/4;}return this.x;}});
 const m={gira:mola(1.6,.75),cx:mola(1.8,.8),cy:mola(2,.7),oe:mola(4,.28),od:mola(4,.28),sy:mola(3,.42),inc:mola(1.5,.6),gx:mola(6,1),gy:mola(6,1),fx:mola(5,.5),fy:mola(5,.5),boca:mola(6,1)};
 let t=0,alvo=null,hum='calma',ate=0,pisca=-9,prox=2,orelha=3,dedo=[246,400],toque=-9,treme=-9,suja=false;
 return{pele,m,voz:0,morto(){return gl.isContextLost();},sujou(){suja=true;},molhado:0,
  olha(x,y){alvo=x===null?null:[x,y];},
  humor(h,seg=1e9){hum=h;ate=t+seg;},
  pula(){m.sy.v-=2.6;m.oe.v-=7;m.od.v+=7;},
  sacode(){treme=t;},
  toca(x,y,dx=0,dy=0){const novo=t-toque>.4;toque=t;dedo=[x,y];m.fx.a=Math.max(-26,Math.min(26,dx*2));m.fy.a=Math.max(-20,Math.min(20,dy*2));
   m.gira.a=(x-246)/246*.13;m.cx.a=(x-246)*.05;if(novo){m.sy.v-=.9;(x<246?m.oe:m.od).v+=x<246?-9:9;}},
  passo(dt){t+=dt;if(t>ate)hum='calma';const mexe=t-toque<.45,tr=t-treme<1.1?Math.sin((t-treme)*38)*(1-(t-treme)/1.1):0;
   if(!mexe){m.fx.a=m.fy.a=0;m.cx.a=0;if(alvo){m.gira.a=Math.max(-1,Math.min(1,(alvo[0]-246)/500))*.09;m.cy.a=Math.max(-1,Math.min(1,(alvo[1]-200)/600))*9;}else{m.gira.a=Math.sin(t*.55)*.028+Math.sin(t*.23)*.02;m.cy.a=0;}}
   const g=alvo||[246+Math.sin(t*.4)*160,300];m.gx.a=Math.max(-1,Math.min(1,(g[0]-246)/300))*4;m.gy.a=Math.max(-1,Math.min(1,(g[1]-160)/400))*3.5;
   if(t>prox){pisca=t;prox=t+5+Math.random()*4;}if(t>orelha){(Math.random()<.5?m.oe:m.od).v+=(Math.random()<.5?-1:1)*6;orelha=t+4+Math.random()*5;}
   m.sy.a=0;m.boca.a=hum==='ri'?1:hum==='mastiga'?(Math.sin(t*15)>0?1:0):this.voz;for(const k in m)m[k].go(dt);
   const b=(t-pisca)/.3,p=b<1?(b<.35?b/.35:b<.5?1:1-(b-.5)/.5):0,fecha=hum==='ri'||hum==='dorme'||mexe?1:p;this.f=(this.f||0)+(fecha-(this.f||0))*(b<1&&!mexe&&hum==='calma'?1:1-Math.exp(-dt*22));
   const resp=Math.sin(t*(hum==='dorme'?1.1:1.9))*.016,ri=hum==='ri'?Math.abs(Math.sin(t*9))*.018:0,sy=1+m.sy.x*.16-ri;
   gl.viewport(0,0,cv.width,cv.height);gl.clear(gl.COLOR_BUFFER_BIT);if(suja){gl.activeTexture(gl.TEXTURE3);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,pele);suja=false;}
   gl.uniform2f(u.res,cv.width,cv.height);gl.uniform4f(u.cab,m.gira.x+tr*.09,m.cx.x+tr*16,m.cy.x+(hum==='mastiga'?Math.sin(t*15)*3:0),0);gl.uniform4f(u.cor,resp,1/sy,sy,m.inc.x+tr*.03);
   this.P={sy,inc:m.inc.x+tr*.03,gira:m.gira.x+tr*.09,cx:m.cx.x+tr*16,cy:m.cy.x+(hum==='mastiga'?Math.sin(t*15)*3:0)};/* para vestir os acessorios */
   gl.uniform2f(u.ore,m.oe.x*1.6-tr*.5,m.od.x*1.6-tr*.5);gl.uniform4f(u.ded,dedo[0],dedo[1],m.fx.x,m.fy.x);gl.uniform4f(u.rosto,this.f,Math.max(0,Math.min(1,m.boca.x)),m.gx.x,m.gy.x);gl.uniform1f(u.molhado,this.molhado);
   gl.drawElements(gl.TRIANGLES,ix.length,gl.UNSIGNED_SHORT,0);},
  /* x = centro, y = pes */
  desenha(g,x,y,w){const s=w/W;g.drawImage(cv,x-(246+80)*s,y-(696+100)*s,cv.width*s,cv.height*s);},
  /* tela -> pixel da arte (ignora a deformacao, que e pequena) */
  local(px,py,x,y,w){const s=W/w;return[(px-x)*s+246,(py-y)*s+696];}};}
