const c=document.querySelector('canvas'),g=c.getContext('2d'),R=[15,21,28,36,45,55,66,78,91,105],colors=['#ed3356','#8853d8','#ff9324','#7ec734','#ff526e','#ffc12d','#bd63ec','#ff886b','#99cb39','#12b887'],tau=Math.PI*2
let adFailed=false,S={},muted=false,ac,ad=false,platform=false,live=false,ready=false,z,ox,oy,aim=200,drag=null,fx=[],hot=0,chain=0,ttl=0,buttons=[],lastAd=Date.now()
if(!bridge.managed)try{S=JSON.parse(localStorage.fruit3||'{}')}catch{}
const tr=(a,b)=>S.en?b:a,save=()=>{try{const raw=JSON.stringify(S);if(!bridge.managed)localStorage.fruit3=raw;bridge.write?.(raw)}catch{}}
function day(){let d=new Date().toDateString();if(S.day!==d)Object.assign(S,{day:d,rewards:0,drops:0,joins:0,claimed:false})}
day()
const pick=()=>Math.floor(Math.random()*4)
function reset(){Object.assign(S,{balls:[],score:0,next:pick(),now:pick(),used:false,over:false,delay:0});aim=200;hot=ttl=chain=0;fx=[];save()}
if(!S.balls)reset()
let menu=S.over?'end':S.taught?'':'help'
function sync(){
let run=ready&&!menu&&!ad&&!platform&&!document.hidden
if(!run)drag=null
if(run!==live){live=run;bridge.play?.(run);if(!run)save()}
if(ac)ac[run&&!muted?'resume':'suspend']().catch(()=>{})
}
function panel(m){if(m==='end'){day();adFailed=false;bridge.refresh?.()}menu=m;sync();save()}
function pop(f){if(!ac||muted||S.mute||!live)return
let a=ac.createOscillator(),v=ac.createGain(),t=ac.currentTime
a.frequency.value=f;a.frequency.exponentialRampToValueAtTime(f*.28,t+.095);v.gain.value=.09;v.gain.exponentialRampToValueAtTime(.001,t+.11);a.connect(v).connect(ac.destination);a.start();a.stop(t+.12)}
function advert(reward){
if(ad||!S.over)return;adFailed=false;ad=true;sync();let earned=false
function finish(){if(!ad)return;ad=false
if(!reward){reset();panel('')}
else if(earned){day();S.rewards=(S.rewards||0)+1;lastAd=Date.now();S.used=true;S.over=false;S.balls=S.balls.filter(b=>b.y-R[b.i]>310);hot=0;panel('')}
else {adFailed=true;sync()}}
Promise.resolve().then(()=>bridge.show(reward)).then(ok=>{earned=ok;finish()},finish)}
function drop(){if(S.delay>0||!live)return
day();S.drops++;S.balls.push({x:aim,y:145,i:S.now,u:0,v:40,age:0});S.now=S.next;S.next=pick();S.delay=.48;clamp();pop(260);save()}
function clamp(){let r=R[S.now];aim=Math.max(26+r,Math.min(374-r,aim))}
function step(h){
let B=S.balls
S.delay=Math.max(0,S.delay-h);ttl-=h
for(let b of B){b.age+=h;b.v+=1120*h;b.y+=b.v*h;b.x+=b.u*h;b.u*=.997}
for(let k=0;k<6;k++){
outer:for(let j=0;j<B.length;j++){
let a=B[j],r=R[a.i]
if(a.x<26+r||a.x>374-r){a.x=Math.max(26+r,Math.min(374-r,a.x));a.u*=-.23}
if(a.y>624-r){a.y=624-r;a.v=-Math.max(0,a.v)*.11;a.u*=.96}
for(let l=j+1;l<B.length;l++){
let b=B[l],x=b.x-a.x,y=b.y-a.y,m=R[b.i],d2=x*x+y*y
if(d2>=(m+r)**2)continue
if(a.i===b.i){
let i=a.i+1,X=(a.x+b.x)/2,Y=(a.y+b.y)/2
B.splice(l,1);B.splice(j--,1)
if(i<R.length)B.push({x:X,y:Y,i,u:0,v:-65,age:0})
chain=ttl>0?chain+1:1;ttl=.85;let pts=5*2**i*Math.min(chain,5)
day();S.joins++;S.score+=pts;S.best=Math.max(S.best||0,S.score);S.level=Math.max(S.level||0,i);S.combo=Math.max(S.combo||0,chain)
fx.push({X,Y,pts,t:0});pop(470+i*50);continue outer}
let d=Math.sqrt(d2)||.001,n=x/d,p=y/d,w=m*m/(r*r+m*m),q=r+m-d
a.x-=n*q*w;a.y-=p*q*w;b.x+=n*q*(1-w);b.y+=p*q*(1-w)
let v=Math.min(0,(b.u-a.u)*n+(b.v-a.v)*p),imp=v*(v < -70?1.19:1)
a.u+=imp*n*w;a.v+=imp*p*w;b.u-=imp*n*(1-w);b.v-=imp*p*(1-w)
}}}
hot=B.some(b=>b.age>.85&&b.y-R[b.i]<192)?hot+h:0
if(hot>1.5){S.over=true;panel('end')}
fx=fx.filter(f=>(f.t+=h)<.65)}
const ink='#184945',white='#fffcef'
function box(x,y,w,h,r,col){g.fillStyle=col;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()}
function dot(x,y,r,col,a=r){g.fillStyle=col;g.beginPath();g.ellipse(x,y,r,a,0,0,tau);g.fill()}
function label(s,x,y,size,col=ink){g.font='900 '+size+'px Arial';g.textAlign='center';g.textBaseline='middle';g.fillStyle=col;g.fillText(s,x,y)}
function line(x,y,X,Y,w,col){g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()}
function fruit(i,x,y,r){
g.save();g.translate(x,y);g.scale(r/50,r/50)
dot(0,2,50,'#254e4226')
let a=g.createRadialGradient(-17,-24,2,2,2,52);a.addColorStop(0,['#ff9383','#d8baff','#ffe174','#e3fc72','#ffa98e','#fff690','#ffb9fd','#ffcf98','#edff83','#79f59f'][i]);a.addColorStop(.76,colors[i]);a.addColorStop(1,['#ba1741','#5d359f','#e66613','#58a327','#cb254e','#ed8e10','#9433af','#ed5553','#699423','#07856c'][i]);dot(0,0,49,a)
if(i===9||i===8){for(let j of [-2,-1,1,2]){g.beginPath();g.moveTo(0,-46);g.quadraticCurveTo(j*43,0,0,46);g.strokeStyle='#005f4938';g.lineWidth=6;g.stroke()}}
if(i===1){for(let j=0;j<5;j++){g.rotate(tau/5);dot(0,-34,6,'#673394',11)}}else{
line(0,-40,6,-55,5,'#694631');g.save();g.translate(5,-48);g.rotate(-.43);dot(14,0,17,'#137855',9);dot(14,-3,15,'#68cf49',6);g.restore()}
dot(-27,-26,9,'#ffffffaa',5);dot(-37,-15,3,'#ffffff88')
for(let s of [-1,1]){dot(s*28,14,9,'#ff496a88',5);dot(s*17,3,5,'#352438',7);dot(s*17-1,1,1.8,'white')}
g.beginPath();g.arc(0,9,7,0,Math.PI);g.lineWidth=3.5;g.strokeStyle='#352438';g.stroke();g.restore()}
function btn(x,y,w,h,s,fn,col=white,size=17){box(x,y+4,w,h,15,'#19483c30');box(x,y,w,h,15,col);label(s,x+w/2,y+h/2+1,size,col===ink?white:ink);buttons.push({x,y,w,h,fn})}
function resize(){let d=Math.min(devicePixelRatio,2);c.width=innerWidth*d;c.height=innerHeight*d;c.style.width=innerWidth+'px';c.style.height=innerHeight+'px';z=Math.min(c.width/400,c.height/740);ox=(c.width/z-400)/2;oy=(c.height/z-740)/2;g.setTransform(z,0,0,z,ox*z,oy*z)}
onresize=resize;resize()
function scene(){
let a=g.createLinearGradient(0,0,0,740);a.addColorStop(0,'#79dce1');a.addColorStop(.68,'#fff6bc');a.addColorStop(1,'#93d173');box(-ox,-oy,400+2*ox,740+oy*2,0,a)
for(let j=-Math.ceil(ox/400);j<=Math.ceil(ox/400);j++){
let x=j*400
for(let t of [0,1,2])dot(x+55+t*40,253-25*(t%2),56,'#ffffff85',32)
dot(x+370,525,280,'#9ddd94',180);dot(x+80,621,320,'#68c79a',220)
for(let t=0;t<9;t++){let X=x+t*50;dot(X,640,65,'#37aa83',94+35*Math.cos(t));dot(X,597+24*Math.sin(t),8,'#ffe789')}}
box(-ox,635,400+ox*2,105+oy,0,'#218574')
}
function draw(){
buttons=[];scene()
box(18,16,226,68,22,ink);label(tr('СЧЁТ','SCORE'),73,34,12,'#9fe7cd');label(S.score,73,60,25,white);label(tr('РЕКОРД','BEST'),184,34,12,'#ffe288');label(S.best||0,184,60,23,'#ffe288')
box(252,16,75,68,20,white);label(tr('ДАЛЕЕ','NEXT'),289,31,11);fruit(S.next,289,58,18)
btn(336,24,49,49,'Ⅱ',()=>panel('pause'),white,22)
box(18,166,364,466,23,'#ffffff90');box(26,174,348,450,16,'#f8ffed88')
for(let x=28;x<370;x+=16)line(x,192,x+7,192,3,hot?'#ff2745':'#e68568')
for(let x of [24,376])box(x-10,161,20,13,6,white)
box(12,624,376,24,11,'#aa582f');box(12,621,376,19,9,'#ffbc5f');line(25,626,375,626,3,'#ffdf95')
if(!S.delay&&!S.over){for(let y=202;y<620;y+=13)dot(aim,y,2,'#367b7760');fruit(S.now,aim,136,R[S.now])}
for(let b of S.balls)fruit(b.i,b.x,b.y,R[b.i])
for(let f of fx){g.globalAlpha=1-f.t/.65;for(let j=0;j<9;j++)dot(f.X+Math.cos(j*7)*110*f.t,f.Y+Math.sin(j*7)*110*f.t,4,'#ffcb36');label('+'+f.pts,f.X,f.Y-35-f.t*72,23);g.globalAlpha=1}
if(ttl>0&&chain>1)label('×'+Math.min(chain,5),55,110,24)
btn(23,666,117,49,tr('Задания','Goals'),()=>panel('goals'),'#ffdf79')
for(let i=0;i<10;i++)fruit(i,159+i*24,691,8+i*.55)
if(menu){
buttons=[];box(-ox,-oy,400+ox*2,740+oy*2,0,'#103b4377');box(31,157,338,426,32,white)
let end=menu==='end',help=menu==='help',go=menu==='goals'
label(end?tr('Корзина полна','Basket full'):help?'Fruit Evolution':go?tr('Задания','Goals'):tr('Пауза','Paused'),200,202,27)
let back=()=>{S.taught=true;panel(S.over?'end':'')}
if(help){fruit(2,95,278,28);label('+',142,278,24);fruit(2,190,278,28);label('→',239,278,25);fruit(3,299,278,38)
;tr(['Веди пальцем или мышью.','Отпусти, чтобы бросить фрукт.','Соединяй одинаковые фрукты.','Не заполняй корзину выше линии!'],['Move your finger or mouse.','Release to drop a fruit.','Merge matching fruits.','Keep the pile below the line!']).forEach((s,i)=>label(s,200,348+i*30,16))}
if(go){day();label(tr('Сегодня • 30 бросков и 10 слияний','Today • 30 drops and 10 merges'),200,253,16);label(Math.min(S.drops,30)+'/30     '+Math.min(S.joins,10)+'/10',200,286,21)
if(S.drops>=30&&S.joins>=10&&!S.claimed)btn(86,309,228,42,tr('Забрать +500','Collect +500'),()=>{S.claimed=true;S.score+=500;S.best=Math.max(S.best||0,S.score);save()},'#ffdf79')
else label(S.claimed?tr('Бонус получен','Bonus collected'):tr('Бонус +500 очков','Bonus +500 points'),200,329,16)
label(tr('Достижения','Achievements'),200,381,21)
;[S.best>=1000,S.combo>=3,S.level>=9].forEach((v,i)=>label((v?'✓  ':'○  ')+tr(['1 000 очков','Комбо ×3','Вырастить арбуз'],['1,000 points','Combo ×3','Grow a watermelon'])[i],200,412+i*27,17,v?'#00865f':'#627f76'))}
if(end){fruit(0,200,277,43);label(tr('Счёт  ','Score  ')+S.score,200,351,26)
if(adFailed)label(tr('Видео недоступно','Video unavailable'),200,478,16);if(!S.used&&bridge.reward&&(S.rewards||0)<(bridge.dailyLimit||Infinity))btn(50,395,300,62,tr('Видео • убрать верхний слой','Video • clear top layer'),()=>advert(true),'#ffdf79',16)}
if(!go&&!end){let y=help?463:274;btn(60,y,126,40,S.en?'EN → RU':'RU → EN',()=>{S.en=!S.en;document.documentElement.lang=S.en?'en':'ru';save()},'#caefdf',15);btn(195,y,145,40,tr('Звук ','Sound ')+(S.mute?'×':'✓'),()=>{S.mute=!S.mute;save()},'#caefdf',16)
if(!help){if(bridge.status)label(bridge.status==='cloud'?tr('Профиль • облачное сохранение','Signed in • cloud save'):bridge.status==='profile'?tr('Профиль • локальное сохранение','Signed in • local save'):tr('Гость • на устройстве','Guest • local save'),200,489,14);btn(60,343,280,48,tr('Как играть','How to play'),()=>panel('help'),'#ffdf79');btn(60,412,280,48,tr('Задания','Goals'),()=>panel('goals'),'#caefdf')}}
btn(60,517,280,48,end?tr('Ещё раз','Play again'):help?tr('Играть','Play'):tr('Продолжить','Continue'),end?()=>{if(Date.now()-lastAd>180000&&bridge.ads){lastAd=Date.now();advert(false)}else{reset();panel('')}}:back,ink)}
if(ad&&!bridge.test){box(40,310,320,100,20,ink);label(tr('Реклама…','Ad…'),200,360,22,white)}
if(ad&&bridge.test){box(40,310,320,100,20,ink);label('LOCAL • TEST',200,360,22,white)}
}
const local=['localhost','127.0.0.1',''].includes(location.hostname)
function point(e){return [e.clientX*c.width/innerWidth/z-ox,e.clientY*c.height/innerHeight/z-oy]}
c.onpointerdown=e=>{
if(ad||platform||!ready||!e.isPrimary)return
try{ac??=new AudioContext();if(!menu&&!muted)ac.resume()}catch{}
let [x,y]=point(e),b=buttons.find(b=>x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h)
if(b){b.fn();draw();return}
if(live&&y>85&&y<650&&x>=0&&x<=400){drag=e.pointerId;c.setPointerCapture(drag);aim=x;clamp()}}
c.onpointermove=e=>{if(live&&(drag===e.pointerId||e.pointerType==='mouse')){aim=point(e)[0];clamp()}}
c.onpointerup=e=>{if(drag===e.pointerId){aim=point(e)[0];clamp();drag=null;drop()}}
c.onpointercancel=()=>drag=null
oncontextmenu=()=>false
document.onvisibilitychange=sync;onpagehide=save;onblur=()=>{if(live)panel('pause')}
let prev=0,acc=0
function frame(t){if(live){acc+=Math.min(.06,(t-prev)/1000);while(acc>=1/90&&live){step(1/90);acc-=1/90}}prev=t;draw();requestAnimationFrame(frame)}
async function boot(){
try{
await bridge.init({pause:v=>{platform=v;if(ready)sync()},mute:v=>{muted=v;if(ready)sync()}})
let raw=bridge.read?.()
if(raw){let state=JSON.parse(raw);if(Array.isArray(state.balls)){S=state;day();menu=S.over?'end':S.taught?'':'help'}}
}catch(e){console.warn('Offline mode',e);bridge.reward=bridge.ads=false}
S.en??=bridge.lang!=='ru'
if(S.over)bridge.refresh?.();document.documentElement.lang=S.en?'en':'ru';draw();ready=true;bridge.ready?.();sync();requestAnimationFrame(frame);setInterval(save,2000)}
boot()
