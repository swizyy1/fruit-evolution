const FULL_LAUNCH=false,GAME_ID=''
function loadSDK(url){return new Promise((ok,no)=>{const el=document.createElement('script');el.src=url;el.onload=ok;el.onerror=no;document.head.append(el);setTimeout(()=>no(Error('SDK timeout')),9000)})}
const offline=location.protocol==='file:'||['localhost','127.0.0.1'].includes(location.hostname)
const bridge={
 appId:'54952454',managed:true,lang:'ru',status:'guest',
 async init(h){
 const params=new URLSearchParams(location.search)
 this.lang=(params.get('vk_language')||navigator.language).startsWith('ru')?'ru':'en'
 let id='guest',api=window.vkBridge,cloud=false
 const send=(name,data={})=>api.send('VKWebApp'+name,data)
 const timed=(p,ms=3500)=>new Promise((resolve,reject)=>{
 const t=setTimeout(()=>reject(Error('Bridge timeout')),ms)
 p.then(v=>{clearTimeout(t);resolve(v)},e=>{clearTimeout(t);reject(e)})})
 const key='fruit_v1'
 let remote
 if(!offline&&api&&(params.has('vk_app_id')||window.parent!==window||api.isWebView?.()))try{
 api.subscribe(({detail})=>{
 if(detail.type==='VKWebAppViewHide')h.pause(true)
 if(detail.type==='VKWebAppViewRestore')h.pause(false)
 })
 await timed(send('Init'))
 this.dailyLimit=5;this.ads=false
 const check=async reward=>(await timed(send('CheckNativeAds',{ad_format:reward?'reward':'interstitial'}))).result===true
 let seq=0
 this.refresh=async()=>{
 const tag=++seq
 this.reward=this.ads=false
 const available=async r=>{try{return await check(r)}catch{return false}}
 await Promise.all([true,false].map(async r=>{
 const ok=await available(r)
 if(tag===seq)this[r?'reward':'ads']=ok
 }))
 }
 this.show=async reward=>{
 if(!(reward?this.reward:this.ads))return false
 ++seq
 this.reward=this.ads=false
 try{
 const reply=await timed(send('ShowNativeAds',{ad_format:reward?'reward':'interstitial'}),90000)
 return reply.result===true
 }catch{return false}
 }
 const profile=await timed(send('GetUserInfo'))
 if(profile.id){
 id=String(profile.id);this.status='profile'
 const response=await timed(send('StorageGet',{keys:[key]}))
 const value=response.keys.find(v=>v.key===key)?.value
 if(value)remote=unpack(value)
 cloud=true;this.status='cloud'
 }
 }catch{}
 const slot='fe_vk_'+(params.get('vk_app_id')||this.appId)+'_'+(params.get('vk_client')||'web')+'_'+id
 let cache
 try{cache=JSON.parse(localStorage.getItem(slot))}catch{}
 let selected=remote&&(!cache||remote.at>cache.at)?remote:cache
 let previous=selected?.raw,dirty=selected&&selected!==remote,stamp=selected?.at||0,busy=false,last=0
 this.read=()=>previous
 this.write=raw=>{
 if(raw!==previous){
 previous=raw;stamp=Date.now();dirty=true
 try{localStorage.setItem(slot,JSON.stringify({raw,at:stamp}))}catch{}
 }
 if(!cloud||!dirty||busy||Date.now()-last<10000&&live)return
 let value=pack(raw,stamp)
 if(value.length>2200){this.status='profile';return}
 busy=true;last=Date.now()
 timed(send('StorageSet',{key,value})).then(res=>{
 if(res.result&&previous===raw)dirty=false
 this.status=res.result?'cloud':'profile'
 },()=>this.status='profile').finally(()=>{busy=false;if(previous!==raw)this.write(previous)})
 }
 function pack(raw,at){
 let state=JSON.parse(raw)
 state.balls=state.balls.map(b=>[b.i,Math.round(b.x),Math.round(b.y),Math.round(b.u),Math.round(b.v),Math.min(9999,Math.round(b.age*10))].map(v=>(v+20000).toString(36).padStart(3,'0')).join('')).join('')
 return JSON.stringify({at,state})
 }
 function unpack(value){
 let {at,state}=JSON.parse(value)
 if(typeof state.balls!=='string'||state.balls.length%18)throw Error('save')
 state.balls=(state.balls.match(/.{18}/g)||[]).map(row=>{
 let [i,x,y,u,v,t]=row.match(/.{3}/g).map(a=>parseInt(a,36)-20000)
 if(!R[i]||![x,y,u,v,t].every(Number.isFinite))throw Error('fruit')
 return {i,x,y,u,v,age:t/10}
 })
 return {at,raw:JSON.stringify(state)}
 }
 }}


