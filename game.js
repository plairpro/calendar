const $=s=>document.querySelector(s),board=$('#board'),tray=$('#tray'),dlg=$('dialog'),solve=solver(10)
const ru=(navigator.language||'').toLowerCase().split('-')[0]==='ru'
const t=(r,e)=>ru?r:e
document.documentElement.lang=ru?'ru':'en'
document.title=t('Вечный календарь','Perpetual Calendar')
document.querySelector('h1').textContent=document.title
for(const [id,r,en] of [['sound','Звук','Sound'],['help','Правила','How to play'],['prev','Предыдущий день','Previous day'],['next','Следующий день','Next day']])document.getElementById(id).setAttribute('aria-label',t(r,en))
for(const [id,r,en] of [['undo','Назад','Undo'],['reset','Сбросить','Reset'],['rotate','Повернуть','Rotate'],['mirror','Отразить','Flip'],['hint','Подсказка','Hint']])document.getElementById(id).textContent=t(r,en)
const labels=(ru?'ЯНВ ФЕВ МАР АПР МАЙ ИЮН ИЮЛ АВГ СЕН ОКТ НОЯ ДЕК':'JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC').split(' ').concat(Array.from({length:31},(_,i)=>i+1),(ru?'ПН ВТ СР ЧТ ПТ СБ ВС':'MON TUE WED THU FRI SAT SUN').split(' '))
const icons={help:'M22 12a10 10 0 1 1-20 0a10 10 0 1 1 20 0M9 9a3 3 0 1 1 5 2.3Q12 12.5 12 14M12 17v.4',prev:'M15 5l-7 7 7 7',next:'M9 5l7 7-7 7',undo:'M9 5L3 11l6 6M4 11h10q7 0 7 8',reset:'M4 10a8.5 8.5 0 1 1 1 7M4 4v6h6',rotate:'M19 11a7 7 0 0 0-13-4L4 10m0-6v6h6M10 14h9v8h-9z',mirror:'M12 2v3m0 3v3m0 3v3m0 3v2M8 5L2 19h6zM16 5l6 14h-6z',hint:'M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9zM10 21h4'}
const icon=d=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"/></svg>'
for(let k in icons)$('#'+k).insertAdjacentHTML('afterbegin',icon(icons[k]))
let audio,muted=false
function soundIcon(){$('#sound').innerHTML=icon('M3 9h4l5-4v14l-5-4H3z'+(muted?'M16 9l6 6m0-6l-6 6':'M16 8q4 4 0 8M19 5q7 7 0 14'))}
soundIcon()
const music=new Audio('https://plairpro.github.io/signal/space-riddle.mp3')
music.loop=true;music.volume=.15;music.preload='none'
function syncMusic(){if(muted||document.hidden){music.pause();return}music.play().catch(()=>{})}
document.addEventListener('pointerdown',syncMusic,{capture:true})
document.addEventListener('keydown',syncMusic,{capture:true})
document.addEventListener('visibilitychange',syncMusic)
syncMusic()
function clickSound(freq=410,t=0){
if(muted||document.hidden)return
try{audio??=new AudioContext();audio.resume();let o=audio.createOscillator(),g=audio.createGain(),now=audio.currentTime+t
o.frequency.value=freq;g.gain.setValueAtTime(.063,now);g.gain.exponentialRampToValueAtTime(.0001,now+.18);o.connect(g).connect(audio.destination);o.start(now);o.stop(now+.2)}catch{}
}
$('#sound').onclick=()=>{muted=!muted;soundIcon();syncMusic();clickSound()}
const colors=['#ff916d','#77d8bc','#b39aff','#f8c46b','#75bbfc','#ee89b0','#96ce75','#65d4e5','#f5847d','#9eabff']
let uid=0
function piece(i,a,s,x,y){
let el=document.createElement('div'),id='g'+uid++,w=width(a),h=height(a)
el.className='piece';el.dataset.i=i
el.style.width=w*s+'px';el.style.height=h*s+'px'
if(x!=null){el.classList.add('on');el.style.left=x*s+'px';el.style.top=y*s+'px'}
let edges=new Map()
for(let [u,v] of a){
let corners=[[u,v],[u+1,v],[u+1,v+1],[u,v+1]]
corners.forEach((p,j)=>{let q=corners[(j+1)%4];if(!edges.delete(q+'-'+p))edges.set(p+'-'+q,[p,q])})
}
let map=new Map([...edges.values()].map(([p,q])=>[p+'',q])),p=edges.values().next().value[0],pts=[]
do{pts.push(p.map(n=>n*100));p=map.get(p+'')}while(p+''!==pts[0].map(n=>n/100)+'')
let path=''
pts.forEach(([x,y],j)=>{
let [a,b]=pts[(j+pts.length-1)%pts.length],[c,d]=pts[(j+1)%pts.length]
let ux=(x-a)/100,uy=(y-b)/100,vx=(c-x)/100,vy=(d-y)/100
if(ux===vx&&uy===vy)return
let r=ux*vy-uy*vx>0?16:6
x-=4*(uy+vy);y+=4*(ux+vx)
path+=(path?'L':'M')+[x-r*ux,y-r*uy]+'Q'+[x,y,x+r*vx,y+r*vy]
})
el.innerHTML='<svg viewBox="0 0 '+w*100+' '+h*100+'"><defs><linearGradient id="'+id+'" x2=".28" y2="1"><stop stop-color="#fff" stop-opacity=".18"/><stop offset="1" stop-opacity=".09"/></linearGradient><path id="p'+id+'" d="'+path+'Z"/></defs><g fill="'+colors[i]+'"><use href="#p'+id+'" y="6"/><use href="#p'+id+'" y="6" fill="#121027" opacity=".38"/><use href="#p'+id+'" stroke="#ffffff70" stroke-width="2"/><use href="#p'+id+'" fill="url(#'+id+')"/></g></svg>'
return el
}
let date=new Date(),holes,state,sel=-1,historyStack=[],drag,timer
const key=()=> 'eternal-v1-'+date.toDateString(),placed=p=>p.x!=null,blank=()=>base.map((a,i)=>({i,a}))
function load(){
holes=[order[date.getMonth()],order[11+date.getDate()],order[43+(date.getDay()+6)%7]]
$('#date').textContent=date.toLocaleDateString(ru?'ru-RU':'en-US',{weekday:'long',day:'numeric',month:'long'}).replace(/^./,s=>s.toUpperCase())
$('#date').title=date.getFullYear()+t(' · Выбрать дату',' · Choose date')
sel=-1;historyStack=[];state=blank()
try{state=JSON.parse(localStorage.getItem(key()))||state}catch{}
render()
}
function render(){
let s=board.clientWidth/10,u=parseFloat(getComputedStyle(tray).getPropertyValue('font-size'))
board.replaceChildren();tray.replaceChildren()
for(let b=0;b<50;b++){
let cell=document.createElement('div'),v=labels[order.indexOf(b)]
cell.className='cell'+(typeof v==='string'?' word':'')+(holes.includes(b)?' target':'')
cell.textContent=v;board.append(cell)
}
for(let p of state){
let slot=document.createElement('div');slot.className='slot';tray.append(slot)
if(!placed(p))slot.dataset.i=p.i
}
u=tray.firstChild.clientHeight/3.15
for(let {i,a,x,y} of state){
let slot=tray.children[i],size=x==null?Math.min(u,(slot.clientWidth-9)/width(a),(slot.clientHeight-3)/height(a)):s
let el=piece(i,a,size,x,y)
if(sel===i){el.classList.add('selected');el.querySelector('use:nth-last-child(2)').setAttribute('stroke','white');el.querySelector('use:nth-last-child(2)').setAttribute('stroke-width',4)}
if(x!=null)board.append(el);else slot.append(el)
}
$('#undo').disabled=!historyStack.length;$('#rotate').disabled=$('#mirror').disabled=sel<0
$("footer").textContent=sel<0?t('Закройте все клетки, кроме золотых','Cover every cell except the gold ones'):t('Коснитесь поля или перетащите фигуру','Tap the board or drag the piece')
let won=state.every(placed);$("main").classList.toggle("won",won);$("#hint").disabled=won;if(won){tray.insertAdjacentHTML("beforeend",'<div id="victory">'+t('Дата собрана!','Date complete!')+'<button>'+t('Следующий день','Next day')+'</button></div>');$("#victory button").onclick=()=>shift(1)}
try{localStorage.setItem(key(),JSON.stringify(state))}catch{}
}
function msg(t){clearTimeout(timer);$('#msg').textContent=t;timer=setTimeout(()=>$('#msg').textContent='',2400)}
function change(next,select=-1){
historyStack.push(state);state=next;sel=select;render()
if(state.every(placed)){clickSound(590);clickSound(790,.12);clickSound(990,.24);sel=-1;render();board.animate([{transform:'scale(1)'},{transform:'scale(1.02)'},{transform:'scale(1)'}],460)}
else clickSound(placed(state[select]||{})?500:370)
}
function update(p,select=p.i){change(state.map(v=>v.i===p.i?p:v),select)}
function fits({i,x,y,a}){
let taken=new Set(holes)
for(let p of state)if(p.i!==i&&placed(p))for(let [dx,dy] of p.a)taken.add(p.x+dx+10*(p.y+dy))
return a.every(([u,v])=>x+u>=0&&x+u<10&&y+v>=0&&y+v<5&&!taken.has(x+u+10*(y+v)))
}
function transform(fn){
if(sel<0)return
let p=state[sel],q={...p,a:fn(p.a)}
if(placed(p)&&!fits(q)){
let alt=q.a.map(([u,v])=>({...q,x:p.x-u,y:p.y-v})).find(fits)
if(!alt){msg(t('Сначала переместите фигуру с поля','Move the piece off the board first'));return}
q=alt
}
update(q)
}
function candidate(e){
let r=board.getBoundingClientRect(),s=r.width/10,p=state[drag.i]
let left=e.clientX-drag.dx*s,top=e.clientY-drag.dy*s-drag.lift
let x=Math.round((left-r.left)/s),y=Math.round((top-r.top)/s)
return {left,top,q:{...p,a:drag.a||p.a,x,y}}
}
document.addEventListener('pointerdown',e=>{
if(dlg.open||drag||e.button!==0)return
let el=e.target.closest('[data-i]')
if(!el){
if(board.contains(e.target)&&sel>=0){
let r=board.getBoundingClientRect(),s=r.width/10,x=Math.floor((e.clientX-r.left)/s),y=Math.floor((e.clientY-r.top)/s),p=state[sel]
let q=p.a.map(([u,v])=>({...p,x:x-u,y:y-v})).find(fits)
if(q)update(q,-1);else msg(t('Здесь фигура не помещается','The piece does not fit here'))
}
return
}
let i=+el.dataset.i,p=state[i],node=el.closest('.piece')||el.firstChild,r=node.getBoundingClientRect()
let dx=(e.clientX-r.left)*width(p.a)/r.width,dy=(e.clientY-r.top)*height(p.a)/r.height
if(!p.a.some(([x,y])=>x===Math.floor(dx)&&y===Math.floor(dy))){
if(placed(p))return
let [x,y]=p.a[0];dx=x+.5;dy=y+.5
}
drag={i,node,id:e.pointerId,x:e.clientX,y:e.clientY,dx,dy,lift:e.pointerType==='touch'?36:0}
document.body.setPointerCapture(e.pointerId)
})
document.addEventListener('pointermove',e=>{
if(!drag||drag.id!==e.pointerId)return
let d=drag,p=state[d.i],s=board.getBoundingClientRect().width/10
d.last={clientX:e.clientX,clientY:e.clientY}
if(!d.el){
if(Math.hypot(e.clientX-d.x,e.clientY-d.y)<5)return
d.el=piece(p.i,p.a,s);d.el.id='moving';document.body.append(d.el);d.node.style.opacity='.2'
}
let {q,left,top}=candidate(e)
d.el.style.left=left+'px';d.el.style.top=top+'px'
d.ghost?.remove()
if(fits(q)){d.ghost=piece(p.i,p.a,s,q.x,q.y);d.ghost.classList.add('ghost');board.append(d.ghost)}
})
document.addEventListener('keydown',e=>{
if(e.code!=='Space'||!drag?.el||e.repeat||dlg.open)return
e.preventDefault()
let d=drag,p=state[d.i],a=d.a||p.a,s=board.getBoundingClientRect().width/10
let next=rot(a),shiftX=Math.min(...a.map(([x,y])=>-y)),oldDx=d.dx
d.dx=1-d.dy-shiftX;d.dy=oldDx;d.a=next
d.el.remove();d.el=piece(p.i,next,s);d.el.id='moving';document.body.append(d.el)
let {q,left,top}=candidate(d.last)
d.el.style.left=left+'px';d.el.style.top=top+'px'
d.ghost?.remove();d.ghost=null
if(fits(q)){d.ghost=piece(p.i,next,s,q.x,q.y);d.ghost.classList.add('ghost');board.append(d.ghost)}
clickSound(370)
})
function done(e){
if(!drag||drag.id!==e.pointerId)return
let d=drag,p=state[d.i],{q}=candidate(e);drag=null
d.el?.remove();d.ghost?.remove();d.node.style.opacity=''
if(e.type!=='pointerup')return
if(!d.el){if(sel===p.i)transform(rot);else{sel=p.i;render();clickSound(320)}}
else if(fits(q))update(q,-1)
else if(placed(p)&&e.clientY>board.getBoundingClientRect().bottom+15)update({i:p.i,a:d.a||p.a})
else{sel=p.i;render()}
}
for(let ev of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(ev,done)
$('#rotate').onclick=()=>transform(rot);$('#mirror').onclick=()=>transform(flip)
$('#undo').onclick=()=>{if(historyStack.length){state=historyStack.pop();sel=-1;render();clickSound(280)}}
$('#reset').onclick=()=>change(blank())
$('#hint').onclick=()=>{
if(state.every(placed))return
let a=solve(holes,state.filter(placed))
if(!a){msg(t('Нет решения. Отмените один или несколько ходов','No solution from here. Undo one or more moves'));return}
let {i,x,y,a:shape}=a.find(r=>r.i===sel)||a.at(-1)
update({i,x,y,a:shape},-1)
}
function shift(n){date.setDate(date.getDate()+n);load()}
$('#prev').onclick=()=>shift(-1);$('#next').onclick=()=>shift(1)
function popup(html){dlg.innerHTML=html;dlg.showModal()}
$('#help').onclick=()=>popup(t(
 '<h2>Как играть</h2>Оставьте открытыми только три золотые клетки.<p>Перетащите фигуру на поле. Повторное нажатие поворачивает её. При перетаскивании можно нажать пробел. Чтобы снять фигуру, потяните её вниз за край поля.</p>Подсказка ставит одну фигуру.<p><button onclick="this.closest(\'dialog\').close()">Понятно</button></p>',
 '<h2>How to play</h2>Leave only the three gold cells uncovered.<p>Drag a piece onto the board. Tap it again to rotate, or press Space while dragging. To remove a piece, drag it below the board.</p>A hint places one piece.<p><button onclick="this.closest(\'dialog\').close()">Got it</button></p>'
))
$('#date').onclick=()=>{
popup('<h2>'+t('Выберите дату','Choose a date')+'</h2><form><input type="date" required min="0001-01-01" max="9999-12-31"><button type="button" id="today">'+t('Сегодня','Today')+'</button><button>'+t('Выбрать','Choose')+'</button></form>')
let input=$('input');input.value=[String(date.getFullYear()).padStart(4,'0'),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-')
$('#today').onclick=()=>{date=new Date();dlg.close();load()}
$('form').onsubmit=e=>{e.preventDefault();date=new Date(input.value+'T12:00:00');dlg.close();load()}
}
dlg.onclick=e=>{if(e.target===dlg)dlg.close()}
window.onresize=()=>{if(!drag)render()}
load()
