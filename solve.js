const shapes=['111/110','1111/1','101/111','111/01/01','1/1/111','1100/0111','01/11/011','1111','11/011','111/01']
const norm=a=>{let x=Math.min(...a.map(p=>p[0])),y=Math.min(...a.map(p=>p[1]));return a.map(([i,j])=>[i-x,j-y]).sort((a,b)=>a[1]-b[1]||a[0]-b[0])}
const rot=a=>norm(a.map(([x,y])=>[-y,x])),flip=a=>norm(a.map(([x,y])=>[-x,y]))
const base=shapes.map(s=>norm(s.split('/').flatMap((r,y)=>[...r].flatMap((v,x)=>+v?[[x,y]]:[]))))
const width=a=>Math.max(...a.map(p=>p[0]))+1,height=a=>a.at(-1)[1]+1
function solver(W){
const rows=Array.from({length:60},()=>[])
base.forEach((a,i)=>{
let seen=new Set
for(let k=0;k<8;k++,a=rot(a)){
if(k===4)a=flip(a)
if(seen.has(a+''))continue
seen.add(a+'')
for(let y=0;y<=50/W-height(a);y++)for(let x=0;x<=W-width(a);x++){
let cells=a.map(([u,v])=>x+u+W*(y+v)).concat(50+i)
let l=0,h=0
for(let b of cells)if(b<32)l|=1<<b;else h|=1<<(b-32)
let r={l,h,i,x,y,a}
for(let b of cells)rows[b].push(r)
}
}
})
return (holes,fixed=[])=>{
let L=0,H=0,ans=[]
for(let b of holes)if(b<32)L|=1<<b;else H|=1<<(b-32)
for(let {i,x,y,a} of fixed){
let r=rows[50+i].find(r=>r.x===x&&r.y===y&&r.a+''===a+'')
if(!r||(L&r.l)||(H&r.h))return null
L|=r.l;H|=r.h
}
function dfs(l,h){
if(l===-1&&h===268435455)return true
let best=9999,list
for(let t=0;t<2;t++){
let free=t?~h&268435455:~l
while(free){
let b=31-Math.clz32(free&-free)+32*t
free&=free-1
let n=0,opts=rows[b]
for(let j=0;j<opts.length;j++){let r=opts[j];if(!(r.l&l)&&!(r.h&h)&&++n>=best)break}
if(!n)return false
if(n<best){best=n;list=opts;if(n===1)break}
}
if(best===1)break
}
for(let r of list)if(!(r.l&l)&&!(r.h&h)&&dfs(l|r.l,h|r.h)){ans.push(r);return true}
return false
}
return dfs(L,H)?ans:null
}
}
const order=[0,1,2,3,4,5,10,11,12,13,14,15,6,7,8,9,16,17,18,19,...Array.from({length:16},(_,i)=>20+i),40,41,42,43,44,45,46,36,37,38,39,47,48,49]
