p='src/game.js';s=open(p).read()
def cut(a,b,new):
    global s
    i=s.index(a);j=s.index(b);s=s[:i]+new+s[j:]
def rep(a,b):
    global s
    assert a in s,a; s=s.replace(a,b,1)

rep("const confetti=[];",open('things.js').read()+"const confetti=[];")
cut("function nextRound(){","function showCount(){","""const MODES=['cores','numeros','animais','formas','frutas'];
function nextRound(){clearItems();chosen=null;wrong=0;const mode=MODES[round%MODES.length];round++;
 if(mode!=='numeros'){ // escolher entre três
  const set=SETS[mode],trio=shuffle(set.list).slice(0,3);target=pick(trio);goal=0;const tint=pick(COLORS.slice(0,6));
  trio.forEach((v,i)=>addItem(set.make(v,tint),i-1,{val:v,kind:mode}));
  banner(`${set.icon(target)}<span class="word">${target.n.toUpperCase()}</span>`);
  ask(set.ask(target));state='approach';
 }else{ // números
  goal=level===0?2+(Math.random()*2|0):1+(Math.random()*Math.min(2+level,5)|0);level++;count=0;target=null;
  showCount();ask(goal===1?'Pegue uma estrela!':`Pegue ${['','','duas','três','quatro','cinco'][goal]} estrelas!`);spawnStar();
 }}
""")
cut("function collect(it){"," else{burst(it.o.position.x,1.8","""function collect(it){
 lane=0;
 if(it.val){const x=it.o.position.x,z=it.o.position.z;if(it.kind==='cores')burst(x,2.4,z,80,cfm[COLORS.indexOf(it.val)]);burst(x,2.4,z,50);
  scene.remove(it.o);items=items.filter(i=>i!==it);win();say(SETS[it.kind].yes(it.val));state='party';later(3.2,nextRound);}
""")
rep("if(!it.color){","if(!it.val){")
rep("if(t.color===target){","if(t.val===target){")
rep("say(`Esse é o ${t.color.n}. Cadê o ${target.n}?`);","say(`${t.val.f?'Essa é a':'Esse é o'} ${t.val.n}. Cadê ${target.f?'a':'o'} ${target.n}?`);")
rep("if(!it.color)it.o.rotation.y+=dt*2.2;","if(!it.val)it.o.rotation.y+=dt*2.2;")
rep("const hint=wrong>=2&&it.color===target;","const hint=wrong>=2&&it.val===target;")
rep("i.color&&i.color.n","i.val&&i.val.n")
rep("target:target&&target.n","target:target&&target.n,mode:MODES[(round-1)%MODES.length]")

# casinha: segurar, sem o iPhone cancelar o toque
cut("let holdT;const home=$('home');","let myColor=","""let holdT,held=false;const home=$('home');
const letGo=()=>{clearTimeout(holdT);home.classList.remove('holding');};
home.addEventListener('pointerdown',e=>{e.preventDefault();try{home.setPointerCapture(e.pointerId);}catch(_){}held=false;home.classList.add('holding');holdT=setTimeout(()=>{held=true;toMenu();},800);});
home.addEventListener('pointerup',()=>{letGo();if(!held&&state!=='menu'){$('hint').hidden=false;clearTimeout(home.h);home.h=setTimeout(()=>$('hint').hidden=true,2000);}});
home.addEventListener('pointercancel',letGo);
home.addEventListener('contextmenu',e=>e.preventDefault());
home.addEventListener('touchstart',e=>e.preventDefault(),{passive:false});
function toMenu(){state='menu';after=null;chosen=null;clearItems();lane=0;window.speechSynthesis&&speechSynthesis.cancel();$('menu').hidden=false;$('hud').hidden=true;$('hint').hidden=true;banner('',false);home.classList.remove('holding');}
""")
open(p,'w').write(s)
h=open('src/page.html').read()
h=h.replace('<div id="score">⭐ 0</div>','<div id="score">⭐ 0</div><div id="hint" hidden>Segure a casinha</div>')
h=h.replace("#score{top","#hint{position:fixed;top:calc(env(safe-area-inset-top,0px) + 20px);left:74px;background:var(--card);border-radius:14px;padding:8px 12px;font-weight:800}\n.pic{font-size:52px;line-height:1.1}\n#home{touch-action:none}\n#score{top")
h=h.replace("transition:transform 1.2s linear,background 1.2s linear","transition:transform .8s linear,background .8s linear")
h=h.replace("balão da cor pedida ou até as estrelas para contar até cinco, com voz falando cores e números","balão, animal, fruta ou forma pedida, ou até as estrelas para contar até cinco, com voz em português")
h=h.replace("falando cores","falando cores")
open('src/page.html','w').write(h)
