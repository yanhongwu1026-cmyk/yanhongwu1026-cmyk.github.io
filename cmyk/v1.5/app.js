'use strict';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s)), art=k=>'cmyk/v1.5/art/'+k+'.webp', num=i=>String(i+1).padStart(2,'0');
const reduced=matchMedia('(prefers-reduced-motion: reduce)'), mobile=matchMedia('(max-width:760px)');
let lang='en';const t=(e,z)=>lang==='zh'?z:e, bi=x=>x?.[lang]??x?.en??x;
function localLabels(){
 $('#full').title=t('Hold to print','长按播放四色套印')
 const labels={
  '#solo':['Solo','单色印刷'],'#mix':['Mix','混色印刷'],'#full':['Full colour','全彩印刷'],
  '#switchProof':proof?['Return to the first portrait','返回第一幅肖像']:['View the second portrait','查看第二幅肖像'],
  '#lang':['Switch to Chinese','Switch to English'],
  '#sample':['Choose a cover to separate','选择分色封面'],
  '#play':['Run print sequence','播放四色套印'],
  '#pin':['Open staff ID','打开工牌'],
  '#zoomPhoto':['Enlarge original photograph','放大形象照'],
  '#replay':['Replay illustration','重播插画动画'],
  '#staff':['Staff ID','工牌'],'#photo':['Portrait','形象照'],
  '#album':['The Other Curriculum','另一份课表'],
  '#cover a[href="#colophon"]':['Colophon','版权页'],
  '#paper':proof?['Unfold the butterfly','展开纸蝴蝶']:['Fold the proof','将校样折成蝴蝶'],
  '.newTeam svg':['Paper butterfly','纸蝴蝶'],
  '.close:not([data-en])':['Close','关闭']
 }
 for(const [key,pair] of Object.entries(labels))$$(key).forEach(b=>b.setAttribute('aria-label',t(...pair)))
 for(const key of ['#play','#replay'])$(key).title=t(...labels[key])
 const zhStamps=['戏剧','山水画','舞蹈鉴赏','艺术导论','中国古典舞','服装色彩搭配','室内设计','烹饪']
 $$('.stamp').forEach((b,i)=>{b.setAttribute('aria-label',t(stampNames[i],zhStamps[i]));b.firstChild.alt=t(stampNames[i],zhStamps[i])})
}
function translate(){localLabels();document.documentElement.lang=lang;$$('[data-en]').forEach(el=>el.innerHTML=el.dataset[lang]);$('#lang').textContent=t('EN / 中文','中文 / EN')}
const books=[
['Around the World in One Coconut','coconut','When coconut lattes take off, who buys the rest of the coconut?','生椰拿铁火了，剩下的椰子谁来买？','Joint production','联合生产'],
['One Storey Higher','one-storey-higher','Should developers invest in yesterday’s homes to sell tomorrow’s?','为了卖出明天的新房，开发商该投资昨天的旧房吗？','Real estate','房地产经济学'],
['The Blockbuster Paradox','antibiotic','How do you finance a drug that should rarely be used?','一种本该尽量少用的药，如何为它融资？','Corporate finance','公司金融'],
['The Currency of the Sea','sea','What’s the exchange rate between two fish?','两条鱼之间的汇率是多少？','Fisheries policy','渔业政策'],
['The Human Sensor','human-sensor','Can risk management make risks harder to see?','风险管理会让风险更难被看见吗？','Information economics','信息经济学'],
['Management, Apparently.','management','When does management begin?','管理从什么时候开始？','Before the promotion','晋升之前']];
const url=i=>'https://yanhongwu1026-cmyk.github.io/'+books[i][1]+'/';
const channels=['Cyan','Magenta','Yellow','Black'],led=['#00b6ff','#ff0c8b','#ffed00','#e4e4dc'], data=[];
let mix=false,mask=15,sample=4,delay,hold,held=false;
function homeLabels(){
$('.worktop strong').innerHTML='<small>01</small>'+t('Markets & Firm Value','市场机制与企业价值')
$('.second').innerHTML='<strong><small>02</small>'+t('Institutions & Behaviour','制度设计与行为反应')+'</strong><strong><b class="bar"></b>'+t('Special Issue','独立特刊')+'</strong>'
$$('.caption').forEach((el,i)=>{el.textContent=t(books[i][2],books[i][3]);$$('.meta')[i].innerHTML=t(books[i][4],books[i][5])+'<span>'+books[i][0]+'</span>'})
}
const coverage=[["53.8","59.9","63.1","42.3"],["47.9","13.7","34.4","4.3"],["31.4","90.7","87.4","42.7"],["41.3","33.7","25.0","21.0"],["50.3","56.1","4.0","8.4"],["14.8","21.4","94.2","13.9"]]
function separate(img,i){
let plates=coverage[i].map((rate,j)=>{
let src=art('sep'+(4*i+j)),layer=new Image()
layer.className='layer'+(mask&(1<<j)?'':' off');layer.alt='';layer.fetchPriority=i===sample?'auto':'low';layer.src=src;img.before(layer)
return [src,rate]
})
data[i]=plates;if(i===sample&&$('#plates button'))display(i)
}
function display(i){
sample=i;$('#sample').value=i;
if(!data[i])return;
data[i].forEach(([src,rate],j)=>{let e=$$('.meter p')[j];e.style.setProperty('--fill',rate+'%');e.lastChild.textContent=rate+'%';$$('#plates img')[j].src=src})
}
// One shared press clock. The base proof remains in place under the travelling impression.
let pressRAF=0, runId=0, printing=false
const recentInks=[]
function baseProof(m){
  $$('.print').forEach(el=>{
    el.classList.toggle('split',m!==15)
    el.classList.toggle('blank',!m)
    el.querySelectorAll(':scope > .layer').forEach((ly,j)=>ly.classList.toggle('off',!(m&(1<<j))))
  })
}
function lamps(m){
  mask=m
  $('#drawer span').innerHTML=Array.from('CMYK').map((v,i)=>'<b style="color:'+(m&(1<<i)?led[i]:'#888')+'">'+v+'</b>').join('')
  const meters=$$('.meter p')
  $$('#plates button').forEach((b,j)=>{
    const lit=!!(m&(1<<j))&&(printing||mix||m!==15)
    b.classList.toggle('lit',lit);b.setAttribute('aria-pressed',lit)
    meters[j].classList.toggle('dry',!(m&(1<<j)))
  })
  $('#full').classList.toggle('ready',m===15&&!printing)
  $('#play').classList.toggle('running',printing)
  $('#stories footer span:last-child').textContent=
    (printing?'Printing　 /　 ':m===15?'Full colour　 /　 ':m?'In register　 /　 ':'NO INK　 /　 ')+
    (m?Array.from('CMYK').filter((v,j)=>m&(1<<j)).join(''):'Paper only.')
}
function discardProof(){
  $$('.press-pass,.press-line').forEach(el=>el.remove())
  $$('.print .feeding').forEach(el=>{
    el.classList.remove('feeding')
    el.style.removeProperty('clip-path')
    el.style.removeProperty('transform')
    el.style.removeProperty('opacity')
  })
}
function cancelRun(){
  runId++
  cancelAnimationFrame(pressRAF)
  if(printing||pressRAF){
    baseProof(mask);discardProof();printing=false;pressRAF=0;lamps(mask)
  }
}
function impression(m,prev,master){
  const proofs=$$('.print').map(el=>{
    const line=document.createElement('span'),moving=[]
    const added=m^prev
    let pass
    line.className='press-line'
    if(master){
      pass=el.querySelector('.whole')
      pass.classList.add('feeding')
    }else if(m>prev&&(prev&m)===prev&&(added&(added-1))===0){
      // Feed one existing plate over the previous ink. No image loads or copies between passes.
      const channel=Math.log2(added)
      pass=el.querySelectorAll(':scope > .layer')[channel]
      pass.classList.add('feeding')
      pass.style.opacity=1
      moving.push([pass,channel])
    }else{
      pass=document.createElement('span')
      pass.className='press-pass'
      pass.setAttribute('aria-hidden','true')
      el.append(pass)
      el.querySelectorAll(':scope > .layer').forEach((img,i)=>{
        if(!(m&(1<<i)))return
        const layer=img.cloneNode()
        layer.className='fresh-ink'
        pass.append(layer)
        if(prev===15||!(prev&(1<<i)))moving.push([layer,i])
      })
    }
    if(!master)el.append(line)
    return {pass,line,moving}
  })
  const offsets=[[-3.5,1],[3,-1.7],[.2,3.2],[-1.4,-2]]
  return p=>{
    // Mostly constant feed speed, with an eased pickup and stop.
    const smooth=p*p*(3-2*p),feed=.69*p+.31*smooth
    const drift=(1-smooth)**2
    for(const {pass,line,moving} of proofs){
      if(master){pass.style.opacity=smooth;continue}
      pass.style.clipPath=`inset(0 0 ${100*(1-feed)}% 0)`
      line.style.transform=`translateY(${100*feed}%)`
      line.style.opacity=Math.min(1,p*10,10*(1-p))
      for(const [ink,i] of moving)ink.style.transform=`translate3d(${offsets[i][0]*drift}px,${offsets[i][1]*drift}px,0)`
    }
  }
}
function feedPress(steps,auto){
  cancelRun()
  if(reduced.matches){inks(steps.at(-1)[0]);return}
  const id=runId
  let start,step=-1,paint,previous=mask,elapsed=0
  printing=auto
  function next(now){
    if(id!==runId)return
    start??=now
    const ms=Math.max(0,now-start)
    if(ms>=steps.at(-1)[1]){
      mask=steps.at(-1)[0];cancelRun();return
    }
    let s=steps.findIndex(item=>item[1]>ms)
    if(step!==s){
      if(s>0){
        previous=steps[s-1][0];elapsed=steps[s-1][1]
        baseProof(previous)
        if(previous===15)$$('.print').forEach(el=>el.classList.add('split'))
      }
      discardProof()
      step=s
      lamps(steps[s][0])
      paint=impression(mask,previous,steps[s][2])
    }
    paint((ms-elapsed)/(steps[s][1]-elapsed))
    pressRAF=requestAnimationFrame(next)
  }
  next(performance.now())
}
function inks(m){
  cancelRun();baseProof(m);lamps(m)
}
function chooseInk(i){
  const bit=1<<i,m=mix?mask^bit:mask===bit?15:bit
  if((m&bit)&&(mix||m!==15)){
    const prior=recentInks.indexOf(i)
    if(prior>=0)recentInks.splice(prior,1)
    recentInks.push(i)
  }
  feedPress(m===15?[[15,440],[15,620,true]]:[[m,460]],false)
}
function mode(v){
  cancelRun()
  mix=v
  for(const [key,on] of [['mix',mix],['solo',!mix]]){
    const el=$('#'+key);el.classList.toggle('down',on);el.setAttribute('aria-pressed',on)
  }
  if(!v&&mask!==15){
    const j=[...recentInks].reverse().find(i=>mask&(1<<i))
    const m=!mask?15:j==null?mask&-mask:1<<j
    if(m!==mask)return feedPress([[m,420,m===15]],false)
  }
  lamps(mask)
}
function play(){
  recentInks.length=0
  feedPress([[0,300],[1,800],[3,1300],[7,1800],[15,2300],[15,2600,true]],true)
}
books.forEach(([name],i)=>{
let link=document.createElement('a');link.href=url(i);link.target='_blank';link.rel='noopener';link.innerHTML=`<span class="print"><img class="whole" alt="${name}"></span><div><span class="meta"></span><span class="caption"></span></div>`
$$('.gallery')[Math.floor(i/3)].append(link)
$('#sample').add(new Option(num(i)+' / '+name.replace('Around the World in One Coconut','One Coconut').replace('Management, Apparently.','Management').replace('The Blockbuster Paradox','Blockbuster'),i))
let img=link.querySelector('img')
img.fetchPriority='high';img.src=art('poster'+(i+1));separate(img,i)
link.onpointerenter=()=>{clearTimeout(delay);delay=setTimeout(()=>display(i),240)};link.onpointerleave=()=>clearTimeout(delay);link.onfocus=()=>display(i);link.onclick=()=>{cancelRun();display(i)}
})
channels.forEach((name,i)=>{
let bt=document.createElement('button');bt.innerHTML=`<img alt=""><span><b>${name==='Black'?'K':name[0]}</b>${name}</span>`
bt.style.setProperty('--led',led[i]);bt.onclick=()=>chooseInk(i)
$('#plates').append(bt);
$('.meter').insertAdjacentHTML('beforeend',`<p style="--led:${led[i]}"><b>${'CMYK'[i]}</b><span></span><output></output></p>`)
})
$('#sample').onchange=e=>display(+e.target.value);display(4);inks(15);mode(false)
function warmPlates(){
  const plates=$$('.print > .layer')
  function decodeBatch(){
    for(const item of plates.splice(0,4))item.decode().catch(()=>{})
    if(plates.length)requestAnimationFrame(decodeBatch)
  }
  decodeBatch()
}
if(document.readyState==='complete')warmPlates()
else window.addEventListener('load',warmPlates,{once:true})
$('#solo').onclick=()=>mode(false);$('#mix').onclick=()=>mode(true)
const fullKey=$('#full')
fullKey.title='Hold to print'
function releaseKey(){
  clearTimeout(hold);fullKey.classList.remove('holding')
}
function holdKey(){
  releaseKey();held=false;fullKey.classList.add('holding')
  hold=setTimeout(()=>{held=true;releaseKey();play()},800)
}
fullKey.onpointerdown=e=>{if(e.button===0)holdKey()}
fullKey.onkeydown=e=>{if(e.key===' '&&!e.repeat)holdKey()}
fullKey.onkeyup=releaseKey
;['pointercancel','pointerup','pointerleave','blur'].forEach(k=>fullKey.addEventListener(k,releaseKey))
fullKey.oncontextmenu=e=>e.preventDefault()
fullKey.onclick=()=>{
  releaseKey()
  if(!held){recentInks.length=0;inks(15)}
  held=false
}
$('#play').onclick=play
reduced.addEventListener('change',()=>{if(reduced.matches){if(printing)inks(15);else cancelRun()}})
;['grid','list'].forEach((id,i)=>$('#'+id).onclick=()=>{$('#works').classList.toggle('index',!!i);$('#grid').classList.toggle('on',!i);$('#list').classList.toggle('on',!!i);$('#grid').setAttribute('aria-pressed',!i);$('#list').setAttribute('aria-pressed',!!i)})
// Use the original outlined lettering for the first impression and every replay.
const frontPage=(()=>{
  const cover=$('#cover'),heading=$('#cover h1'),word=$('.word'),dot=$('#cover h1 a img')
  const canvas=(w,h)=>{
    const el=document.createElement('canvas')
    el.width=w;el.height=h;el.setAttribute('aria-hidden','true')
    return el
  }
  const ramp=(n,a,b)=>{
    const x=Math.max(0,Math.min(1,(n-a)/(b-a)))
    return x*x*(3-2*x)
  }
  let opening=[],introRAF=0,arrivalRAF=0
  function clearOpening(){
    cancelAnimationFrame(introRAF);introRAF=0
    opening.forEach(a=>a.cancel());opening=[]
    $$('#cover .startInk,#cover .trace').forEach(node=>node.remove())
    $('#press').classList.remove('charging')
    cover.classList.remove('primed')
  }
  function printName(){
    clearOpening()
    if(reduced.matches||scrollY>3||!word.naturalWidth||!dot.naturalWidth)return
    const cue=(el,frames,delay,duration)=>{
      opening.push(el.animate(frames,{duration,delay,easing:'cubic-bezier(.32,.02,.22,1)',fill:'both'}))
    }
    cue(word,[{opacity:0},{opacity:1}],95,515)
    cue($('#cover p'),[{opacity:0},{opacity:1}],360,465)
    const offsets=['translate(-.56%,.1%)','translate(.54%,-.32%)','translate(.04%,1.25%)']
    ;['#00adeb','#e60078','#ffe300'].forEach((colour,i)=>{
      const layer=document.createElement('span')
      layer.className='startInk'
      layer.style.backgroundColor=colour
      word.before(layer)
      cue(layer,[{opacity:0,transform:offsets[i]},{opacity:.84,transform:offsets[i],offset:.32},
        {opacity:.76,transform:'none',offset:.92},{opacity:0,transform:'none'}],56+i*26,680)
    })
    // Reveal the actual four arcs of the g along their common curve, not a rectangular wipe.
    const trace=canvas(460,174),ctx=trace.getContext('2d')
    trace.className='trace flourish'
    trace.style.cssText=`left:${-.15+96.6*1400/2600}%;top:${100*490/664}%;width:${96.6*460/2600}%;height:${100*174/664}%`
    heading.append(trace)
    const tail=new Path2D('M 0 6 L 232 6 Q 270 6 288 15 Q 352 51 330 97 Q 389 68 425 0 H 460 V174 H0Z')
    const curve=new Path2D('M 274 8 C 161 5 61 40 60 99 C 59 182 322 180 415 23 L445 -35')
    const screen=canvas(200,200),dots=screen.getContext('2d')
    screen.className='trace screen-in'
    dot.after(screen)
    $('#press').classList.add('charging')
    let start
    function tick(now){
      start??=now
      const t=now-start
      if(t>=1230||scrollY>3||reduced.matches){clearOpening();return}
      ctx.clearRect(0,0,460,174)
      ctx.fillStyle='#fff';ctx.fill(tail)
      ctx.save()
      ctx.globalCompositeOperation='destination-out'
      ctx.lineWidth=68;ctx.lineCap='round'
      const progress=ramp(t,458,1015)
      if(progress){ctx.setLineDash([675*progress,999]);ctx.stroke(curve)}
      ctx.restore()
      trace.style.opacity=1-ramp(t,900,1000)
      dots.fillStyle='#fff';dots.fillRect(0,0,200,200)
      dots.save()
      dots.globalCompositeOperation='destination-out'
      if(t>760){
        dots.beginPath()
        for(let y=0;y<=200;y+=10)for(let x=0;x<=200;x+=10){
          const phase=t-1.6*Math.hypot(x-100,y-100)
          const radius=7.25*ramp(phase,760,1020)
          dots.moveTo(x+radius,y);dots.arc(x,y,radius,0,Math.PI*2)
        }
        dots.fill()
      }
      dots.restore()
      introRAF=requestAnimationFrame(tick)
    }
    tick(performance.now())
  }
  // Restore the original V1.1 scroll response, independently of the V1.2 opening.
  let last=-1,small,quiet
  function move(y){
    if(y>3&&(introRAF||cover.classList.contains('primed')))clearOpening()
    const H=cover.offsetHeight,f=Math.min(1,Math.max(0,y/H)),nav=$('nav')
    if(last===f&&small===mobile.matches&&quiet===reduced.matches)return
    last=f;small=mobile.matches;quiet=reduced.matches
    nav.classList.toggle('compact',f>.98)
    nav.style.setProperty('--mini',24.8*f+'rem')
    nav.style.setProperty('--vis',f*f)
    $('.mini').tabIndex=f||mobile.matches?0:-1
    heading.style.transform=reduced.matches?'none':`translateY(${y<H?y*.37:0}px) scale(${1-.45*f})`
    heading.style.opacity=reduced.matches?1:1-f*f
    $('#cover p').style.opacity=reduced.matches?1:1-f
  }
  // A name click only reprints the masthead. The user's current plate mix stays intact.
  function replay(nativeLink=false){
    cancelAnimationFrame(arrivalRAF)
    clearOpening()
    if(!nativeLink)window.scrollTo({top:0,behavior:reduced.matches?'instant':'smooth'})
    const until=performance.now()+3500
    function arrived(){
      if(scrollY<1){mast();printName();return}
      if(performance.now()<until)arrivalRAF=requestAnimationFrame(arrived)
    }
    arrivalRAF=requestAnimationFrame(arrived)
  }
  function nameLabels(){
    $('#colophon .dot').setAttribute('aria-label',t('Play moiré animation','播放摩尔纹呼吸'))
    const label=t('Yanhong Wu · Replay opening','吴彦泓 · 重播开场动画')
    $('#replayName').setAttribute('aria-label',label)
    $('.mini').title=t('Return to cover and replay opening','返回封面并重播开场动画')
    $('.mini').setAttribute('aria-label',t('Yanhong Wu · Return to cover and replay opening','吴彦泓 · 返回封面并重播开场动画'))
  }
  function init(){
    nameLabels()
    $('#lang').addEventListener('click',nameLabels)
    $('#replayName').onclick=()=>replay()
    $('.mini').addEventListener('click',e=>{
      if(e.altKey||e.metaKey||e.ctrlKey||e.shiftKey||e.defaultPrevented)return
      replay(true)
    })
    const debut=(!location.hash||location.hash==='#cover')&&!reduced.matches&&scrollY<3&&performance.getEntriesByType('navigation')[0]?.type!=='back_forward'
    if(debut)cover.classList.add('primed')
    const fallback=setTimeout(clearOpening,1600)
    Promise.all([word.decode(),dot.decode()]).then(()=>{
      clearTimeout(fallback)
      if(cover.classList.contains('primed'))printName()
      mast()
    }).catch(clearOpening)
    reduced.addEventListener('change',()=>{clearOpening();mast()})
  }
  return {move,init,replay}
})()
function mast(){
  const y=window.scrollY,index=['stories','portrait','field','archive','colophon'].filter(id=>$('#'+id).getBoundingClientRect().top<=innerHeight*.35).length-1
  const inStories=$('#stories').getBoundingClientRect().bottom>innerHeight*.57&&y<$('#portrait').offsetTop
  frontPage.move(y)
  $('#dock').classList.toggle('available',inStories)
  if((!mobile.matches||!inStories)&&$('#dock').classList.contains('open')){
    $('#dock').classList.remove('open');$('#drawer').setAttribute('aria-expanded','false')
  }
  $$('#menu a:not(.mini)').forEach((a,i)=>a.classList.toggle('active',i===Math.max(0,index)))
}
let frame
onscroll=()=>{if(!frame)frame=requestAnimationFrame(()=>{mast();frame=null})}

// WebKit can recompute vw/svh without invalidating existing rem descendants.
// Resolve the original CSS formula once per real change of print scale.
const ruler=document.createElement('div')
ruler.className='folioRuler'
ruler.setAttribute('aria-hidden','true')
document.body.append(ruler)
let lastUnit
function syncUnit(){
 const unit=getComputedStyle(ruler).width
 if(unit!==lastUnit && parseFloat(unit)>0){
   lastUnit=unit
   document.documentElement.style.fontSize=unit
 }
}
syncUnit()
new ResizeObserver(()=>{syncUnit();mast()}).observe(ruler)
window.addEventListener('resize',()=>{syncUnit();mast()})
window.addEventListener('pageshow',()=>{syncUnit();mast()})

$('#drawer').onclick=()=>{let on=$('#dock').classList.toggle('open');$('#drawer').setAttribute('aria-expanded',on)}
document.addEventListener('click',e=>{if(!e.target.closest('#dock')&&$('#dock').classList.contains('open'))$('#drawer').click()})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#dock').classList.contains('open')&&!document.querySelector('dialog[open]')){$('#drawer').click();$('#drawer').focus({preventScroll:true})}})
new IntersectionObserver(([e],o)=>{if(e.isIntersecting){$('#portrait').classList.add('signed');o.disconnect()}},{threshold:.12}).observe($('#portrait'))
let proof=0,turning=false
const proofPage=$('#portrait'),original=$('.fig:not(.fly)'),after=$('.fig.fly'),paper=$('#fold')
const butterfly=after.cloneNode(true)
butterfly.className='fig landing'
butterfly.setAttribute('aria-hidden','true')
after.after(butterfly)
function fold(){
  warmSection('#portrait')
  if(turning)return
  proofPage.classList.add('proofReady')
  const reverse=!!proof,btn=$('#switchProof')
  function finish(){
    proof=reverse?0:1
    proofPage.classList.toggle('butterfly',!!proof)
    btn.textContent=proof?'A.P.　02/02　⟵':'A.P.　01/02　⟶'
    $('#paper').setAttribute('aria-label',proof?t('Unfold the butterfly','展开纸蝴蝶'):t('Fold the proof','将校样折成蝴蝶'))
    btn.setAttribute('aria-label',proof?t('Return to the first portrait','返回第一幅肖像'):t('View the second portrait','查看第二幅肖像'))
    turning=false
  }
  if(reduced.matches){finish();return}
  turning=true
  const f=after.getBoundingClientRect(),p=paper.getBoundingClientRect()
  // Match the centre of the printed butterfly in the original second proof.
  const dx=f.x+f.width*.157-p.x-p.width/2,dy=f.y+f.height*.505-p.y-p.height/2
  const flight=(x,y,a,s)=>`translate3d(${dx*x}px,${dy*x-p.height*y}px,0) rotate(${a}deg) scale(${s})`
  const list=[],total=2530
  function stage(el,frames,start,end,curve='ease-in-out'){
    const a=el.animate(frames,{duration:end-start,delay:reverse?total-end:start,direction:reverse?'reverse':'normal',fill:'both',easing:curve})
    list.push(a)
    return a
  }
  stage(original,[{opacity:1},{opacity:0}],265,962)
  stage(paper,[
    {opacity:0,transform:'none'},
    {opacity:1,transform:'rotate(3deg)',offset:.13},
    {opacity:1,transform:flight(.07,.14,-12,.88),offset:.33},
    {opacity:1,transform:flight(.31,.52,9,.71),offset:.57},
    {opacity:1,transform:flight(.78,.29,-12,.63),offset:.76},
    {opacity:.92,transform:flight(.97,.08,5,.59),offset:.90},
    {opacity:0,transform:flight(1,0,0,.57)}
  ],0,1580,'cubic-bezier(.36,.04,.35,1)')
  ;[...paper.children].forEach((wing,i)=>stage(wing,[0,14,75,28,62,17,47,18].map((a,n)=>({
    transform:'rotateY('+a*(i?1:-1)+'deg)',
    clipPath:n<2?'polygon(0 0,100% 0,100% 100%,0 100%)':i?'polygon(0 57%,100% 12%,80% 77%,0 100%)':'polygon(0 12%,100% 57%,100% 100%,20% 77%)'
  })),20,1540))
  stage(butterfly,[{opacity:0,transform:'translate(.6%,-1%) rotate(-5deg)'},{opacity:1,transform:'none',offset:.25},{opacity:1,offset:.985},{opacity:0}],1330,total,'linear')
  const reveal=stage(after,[{opacity:0},{opacity:1}],1670,total,'cubic-bezier(.36,.08,.27,1)')
  ;(reverse?list[1]:reveal).onfinish=()=>{finish();list.forEach(a=>a.cancel())}
}

$('#switchProof').onclick=$('#paper').onclick=fold;
const staff=$('#staff');
function pop(d){if(!d.open)d.showModal();d.scrollTop=0}
function badgeMotion(reverse=false){
let box=$('.cardbox'),b=box.getBoundingClientRect(),a=$('#pin').getBoundingClientRect()
return box.animate([{transform:`translate(${a.x-b.x+(a.width-b.width)/2}px,${a.y-b.y+(a.height-b.height)/2}px) scale(.09) rotate(-4deg)`,opacity:0},{transform:'translateY(-1%) scale(1.015) rotate(.8deg)',opacity:1,offset:.79},{transform:'none',opacity:1}],{direction:reverse?'reverse':'normal',duration:reduced.matches?1:reverse?360:600,easing:'cubic-bezier(.25,.75,.33,1)'})
}
$('#view').onclick=$('#pin').onclick=()=>{warmSection('#staff');warmSection('#photo');face(false);pop(staff);if(!reduced.matches)badgeMotion()}
function face(on){
 $('.badge').classList.toggle('turned',on)
 $('.face:not(.verso)').inert=on
 $('.verso').inert=!on
 $('#flip').setAttribute('aria-pressed',on)
}
$('#flip').onclick=()=>face(!$('.badge').classList.contains('turned'))
$('#zoomPhoto').onclick=()=>pop($('#photo'))
$$('dialog').forEach(d=>{
const close=()=>{
 if(d===staff&&!reduced.matches){
  if(d.dataset.closing)return
  d.dataset.closing='1'
  badgeMotion(true).onfinish=()=>{delete d.dataset.closing;d.close()}
 }else{
  d.close()
  if(d.id==='record')restoreCourse()
 }
}
d.querySelector('.close').onclick=close;d.oncancel=e=>{e.preventDefault();close()}
d.onclick=e=>{if(e.target===d&&e.detail&&(d.id==='staff'||d.id==='photo'||e.clientX<d.getBoundingClientRect().left||e.clientX>d.getBoundingClientRect().right||e.clientY<d.getBoundingClientRect().top||e.clientY>d.getBoundingClientRect().bottom))close()}
})

const notes=fieldCopy
let current=-1,reading=false,ticket=0,animations=[]
const local=pair=>t(...pair)
const fieldName=i=>i<4?t('Professional <em>Experience</em>','实习经历'):t('Public <em>Interest</em>','公益项目')
function directory(){
  $('#directory').innerHTML=notes.map((n,i)=>
   (i===0||i===4?`<div class="category"><h3>${fieldName(i)}</h3><span class="tiny">${i?'05 — 09':'01 — 04'}</span></div>`:'')+
   (i===5?`<div class="seriesLine tiny">06 – 08　 /　 ${t('Faculty-led Fieldwork','教师带队课程实践')}</div>`:'')+
   `<div class="noteRow ${i>4&&i<8?'visitRow':''} ${current===i?'sel':''}"><button><small class="tiny">${num(i)}</small><b>${local(n.name)}</b><span>${local(n.field)}</span><span>${n.year||''}</span></button><button class="toRead" aria-label="${t('Read ','阅读')+local(n.name)}">↗</button></div>`).join('')
  $$('.noteRow').forEach((r,i)=>{r.firstChild.onclick=()=>select(i);r.lastChild.onclick=()=>select(i,true)})
}
const paragraphs=text=>text.split('\n').map(p=>'<p>'+p+'</p>').join('')
function noteBody(i,open=false){
 const n=notes[i],last=i===8,series=i>4&&!last
 const following=last?0:i+1
 let info=`<div class="readingTop tiny"><button id="back">⟵　${t('Back to index','返回目录')}</button><span>${num(i)}　/　09</span></div>`
 if(series){
   info+=`<div class="readingMeta"><span>${fieldName(i)}</span><span>06 – 08　 /　 ${t('Chengdu','成都')}</span></div>
   <h3 class="visits">${t('Faculty-led <em>Fieldwork</em>','教师带队课程实践')}</h3>
   <p class="dek">${t('Every few weeks, our classroom moved elsewhere in Chengdu.','每隔几周，我们的课堂就搬到成都的另一个地方。')}</p>
   <div class="visitsList">`+notes.slice(5,8).map((v,j)=>`<button class="visit" aria-pressed="${j+5===i}"><small class="tiny">${num(j+5)}</small><span><strong>${local(v.name)}</strong><span>${local(v.cv)}</span></span></button>`).join('')+'</div>'
 }else if(last){
   info+=`<div class="readingMeta"><span>${local(n.field)}</span><span>Fahlo</span></div><h3 class="sea"><em>${local(n.title)}</em></h3><div class="seaText">${paragraphs(local(n.body))}</div>`
 }else{
   info+=`<div class="readingMeta"><span>${fieldName(i)}</span><span>${t(i<4?campus[i][0]:'Nov 2026 · Chengdu, China',n.date)}</span></div>
   <h3>${local(n.name)}</h3><div class="unit">${local(n.unit)}</div>
   <p class="cv">${local(n.cv).replace(/小红书|[0-9]+ (?:份|篇)/g,'<span class="together">$&</span>')}</p>
   <button class="question" aria-controls="journal" aria-expanded="${open}">
    <span class="tiny"><span class="flashed">${t('Field note','手记')}　${num(i)}</span><span class="openLabel">${t('Read note','展开手记')}　＋</span><span class="closeLabel">${t('Close note','收起手记')}　−</span></span>
    <em>${local(n.question)}</em></button>
   <div id="journal" ${open?'':'inert'}><div><h4>${local(n.title)}</h4>${paragraphs(local(n.body))}</div></div>`
 }
 reader.innerHTML=info+`<button class="next"><span class="tiny">${last?t('INDEX','目录'):t('NEXT','下一篇')+'　 /　 '+num(following)}</span>${last?t('All notes','全部笔记'):local(notes[following].name)}　⟶</button>`
 $('#back').onclick=backToIndex
 const go=j=>{select(j,true,true);if(!mobile.matches&&Math.abs(field.getBoundingClientRect().top-$('nav').offsetHeight)>12)field.scrollIntoView()}
 $$('.visit').forEach((btn,j)=>btn.onclick=()=>{if(j+5!==i)go(j+5);else $('#replay').click()})
 $('.next').onclick=()=>last?backToIndex():go(following)
 const q=$('#reading .question')
 if(q)q.onclick=()=>{
   open=!open
   q.setAttribute('aria-expanded',String(open))
   $('#journal').inert=!open
   if(open&&q.getBoundingClientRect().bottom>innerHeight*.59)q.scrollIntoView({block:'start',behavior:reduced.matches?'instant':'smooth'})
 }
}

function action(el,frames,time,delay=0,easing='cubic-bezier(.3,.12,.22,1)'){
  const a=el.animate(frames,{duration:time,delay,fill:'backwards',easing})
  animations.push(a)
  return a
}
// Each small contour pivots around its own joint, hinge, or paper edge.
// Coordinates in the 1100 x 1318 engraving are normalised to the sheet.
function emerge(i,delay=0){
  if(i===8){
    action(inkbox,[
      {clipPath:'polygon(9% 8%,82% 2%,87% 92%,14% 96%)',transform:'translate(-5%,6%) rotate(-6deg) scale(.74)'},
      {clipPath:'polygon(4% 3%,91% 0%,95% 98%,7% 99%)',transform:'translate(-2%,1%) rotate(-3deg) scale(.91)',offset:.48},
      {clipPath:'polygon(0% 0%,100% 0%,100% 100%,0% 100%)',transform:'translate(1%,-1%) rotate(1deg) scale(1.012)',offset:.83},
      {clipPath:'polygon(0% 0%,100% 0%,100% 100%,0% 100%)',transform:'none'}
    ],1680,delay,'cubic-bezier(.33,.04,.25,1)')
    return
  }
  const span=[1020,1100,965,1070,990,945,1210,1050,1220][i]
  const starts=[
    'translate(-4%,1%) scale(.72)','translate(-3%,0) scale(.78)','translate(0,1%) scale(.80)',
    'translate(-2%,2%) scale(.73)','translate(-2%,0) scale(.76)','translate(-6%,4%) scale(.82)',
    'translate(-6%,6%) scale(.82)','translate(-3%,3%) scale(.86)','translate(-4%,6%) scale(.72)'
  ]
  const contours=[
    // Paw, back leg
    [['58 54,67 58,70 62,83 77,79 81,67 77,67 70,49 58,49 53','53% 55%','rotate(23deg)','rotate(-6deg)'],
     ['7 48,16 50,26 72,14 74,7 55','11% 51%','rotate(-16deg)','rotate(4deg)']],
    // Report curling out of the rollers
    [['50 56,69 53,75 61,99 58,99 80,57 79','51% 56%','scale(.58,.12) skewX(16deg)','scale(.93,.86)']],
    // Car at the viewfinder
    [['54 52,58 48,64 46,76 45.7,90 49,99 51,99 64,73 66,71 61,54 59','55% 55%','scale(.34) translateY(-7%)','scale(.84)']],
    // Receipt curling beneath the ledger
    [['69 56,78 56,84 58,97 64,93 74,59 74,58 63,72 62','74% 56%','scale(.58,.05) rotate(-22deg)','scale(.93,.82) rotate(-4deg)']],
    // Receiver lifted from its cradle
    [['8 19,73 19,74 32,69 41,52 41,49 37,34 37,32 42,10 43','70% 32%','translateY(5.3%) rotate(-1deg)','translateY(-1%) rotate(2deg)']],
    // Food-bank voucher
    [['51 34,49 19,92 15,95 33,67 35','52% 31%','scale(.09,.6) rotate(-47deg)','scale(.88,.95) rotate(4deg)']],
    // Bloom
    [['48 33,47 19,80 13,99 33,95 54,75 57,66 51,56 48,60 41','56% 43%','scale(.32) rotate(-34deg)','scale(.96) rotate(4deg)']],
    // Lid of the suitcase
    [['14 13,77 14,75 49,35 56,16 52','45% 52%','perspective(700px) rotateX(-78deg)','perspective(700px) rotateX(9deg)']],
  ]
  const pieces=contours[i]
  const cut=points=>points.split(',').map(pair=>pair.split(' ').join('% ')+'%').join(',')
  const holes=pieces.map(([points])=>{const path=cut(points);return path+','+path.split(',')[0]+',0% 0%'}).join(',')
  const mask='polygon(evenodd,0% 0%,100% 0%,100% 100%,0% 100%,0% 0%,'+holes+')'
  const base=action(ink,[{clipPath:mask},{clipPath:mask}],span,delay)
  const parts=pieces.map(([points,origin,initial,accent])=>{
    const piece=ink.cloneNode()
    piece.removeAttribute('id');piece.className='piece';piece.alt=''
    Object.assign(piece.style,{clipPath:'polygon('+cut(points)+')',transformOrigin:origin})
    inkbox.append(piece)
    action(piece,[{transform:initial},{transform:accent,offset:.68},{transform:'none'}],span,delay,'cubic-bezier(.36,.04,.23,1)')
    return piece
  })
  base.onfinish=()=>parts.forEach(p=>p.remove())
  action(inkbox,[{transform:starts[i]},{transform:'none'}],span,delay,ease)
}

const field=$('#field'), holder=$('#plate'), film=$('#film'), inkbox=$('#inkbox'), ink=$('#ink'), directoryBox=$('#directory'), reader=$('#reading'), fieldTitle=$('#fieldTitle')
function nearChapter(selector, callback){
 const observer=new IntersectionObserver(entries=>{
   if(entries.some(entry=>entry.isIntersecting)){observer.disconnect();callback()}
 },{rootMargin:'65% 0px'})
 observer.observe($(selector))
}
const engravings=notes.map((_,i)=>art('ink'+i))
const printCache=[]
nearChapter('#field',()=>engravings.forEach(src=>{
 const sheet=new Image()
 sheet.fetchPriority='low'
 sheet.src=src
 printCache.push(sheet)
}))
function warmSection(selector){
 $$(selector+' img[loading="lazy"]').forEach(node=>{node.loading='eager'})
}
nearChapter('#portrait',()=>{warmSection('#portrait');warmSection('#staff')})
nearChapter('#archive',()=>warmSection('#archive'))
const ease='cubic-bezier(.37,.02,.18,1)'
function stopNotes(){
  ticket++
  animations.forEach(a=>a.cancel())
  animations=[]
  directoryBox.inert=false;reader.inert=false
  $$('.spent,.transfer,.piece').forEach(el=>el.remove())
}
function backToIndex(){
  stopNotes()
  reading=false
  reader.hidden=true
  directoryBox.hidden=false
  if(!reduced.matches)action(directoryBox,[{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],320)
  const linked=$$('.noteRow')[current].firstChild
  current=-1
  fieldTitle.hidden=false
  holder.classList.add('proofBlank')
  holder.querySelector('.serial').textContent='00'
  inkbox.hidden=true
  $('#current').textContent='INDEX'
  $('#replay').hidden=true
  linked.parentNode.classList.remove('sel')
  linked.focus({preventScroll:true})
  if(mobile.matches)directoryBox.scrollIntoView({block:'start'})
  else if(field.getBoundingClientRect().top<0)field.scrollIntoView({block:'start'})
}
function transferStroke(label){
  const a=label.getBoundingClientRect(),b=holder.getBoundingClientRect(),base=$('.fieldbody').getBoundingClientRect()
  const streak=document.createElement('div')
  streak.className='transfer'
  const w=a.width*1.05,h=a.height*.58
  Object.assign(streak.style,{width:w+'px',height:h+'px',left:a.x-base.x-a.width*.025+'px',top:a.y-base.y+a.height*.32+'px'})
  $('.fieldbody').append(streak)
  const x=b.left+b.width*.54-a.x-a.width/2,y=b.top+b.height*.47-a.y-a.height*.61
  action(streak,[
    {opacity:0,transform:'scaleX(.6)'},
    {opacity:1,transform:'scaleX(1)',offset:.12},
    {opacity:.96,transform:`translate3d(${x*.4}px,${y*.39-18}px,0) rotate(-6deg) scale(1.08,1.6)`,offset:.52},
    {opacity:.7,transform:`translate3d(${x*.84}px,${y*.9}px,0) rotate(-6deg) scale(1.15,3)`,offset:.8},
    {opacity:0,transform:`translate3d(${x}px,${y}px,0) rotate(-5deg) scale(1.15,4)`}
  ],970,190,'cubic-bezier(.42,0,.26,1)').onfinish=()=>streak.remove()
}
function select(i,direct=false,next=false,replay=false){
  const start=getComputedStyle(holder).transform, wasTitle=!fieldTitle.hidden
  stopNotes()
  const req=ticket, row=$$('.noteRow')[i], animate=!reduced.matches
  const landing=next?510:direct?360:880
  const duration=next?770:direct?560:1090
  const focusAllowed=field.contains(document.activeElement)
  // Withdraw the old impression as a complete sheet. Never cross-fade the engravings.
  if(!wasTitle&&animate&&ink.src){
    const spent=document.createElement('div')
    spent.className='spent'
    const copy=film.cloneNode(),drawing=ink.cloneNode(),label=$('.serial').cloneNode(true)
    copy.removeAttribute('id');drawing.removeAttribute('id')
    spent.setAttribute('aria-hidden','true')
    spent.append(copy,label,drawing)
    holder.before(spent)
    action(spent,[{transform:start,opacity:1},{transform:'perspective(950px) translate3d(-9%,-3%,0) rotate(-7deg) rotateY(12deg) scale(.96)',opacity:1,offset:.48},{transform:'perspective(950px) translate3d(-35%,4%,0) rotate(-15deg) rotateY(42deg) scale(.76)',opacity:0}],landing*.85,0,ease).onfinish=()=>spent.remove()
  }
  current=i
  $$('.noteRow').forEach(e=>e.classList.toggle('sel',e===row))
  if(!next)$('#current').textContent='NOTE '+num(i)
  holder.querySelector('.serial').textContent=num(i)
  if(mobile.matches&&!replay)field.scrollIntoView({block:'start',behavior:animate?'smooth':'instant'})
  holder.classList.remove('proofBlank')
  if(wasTitle&&animate){
    const titleFade=action(fieldTitle,[{opacity:1,transform:'none'},{opacity:0,transform:'translate3d(-3%,0,0)'}],landing*.53,landing*.14,ease)
    titleFade.effect.updateTiming({fill:'both'})
    titleFade.onfinish=()=>{if(req===ticket)fieldTitle.hidden=true;titleFade.cancel()}
  }else fieldTitle.hidden=true
  if(animate){
    if(!direct)transferStroke(row.querySelector('b'))
    const wait=wasTitle?120:landing*.73
    const initial=wasTitle?start:'perspective(1050px) translate3d(19%,-7%,0) rotateY(-35deg) rotate(8deg) scale(.76,.4)'
    action(holder,[
      {transform:initial,opacity:wasTitle?1:0},
      {transform:'perspective(1050px) translate3d(6%,-3%,0) rotateY(-10deg) rotate(3deg) scale(.94,.89)',opacity:1,offset:.5},
      {transform:'perspective(1050px) translate3d(0,.45%,0) rotate(-.4deg) scale(1)',opacity:1,offset:.86},
      {transform:'none',opacity:1}
    ],duration,wait,ease)
    action($('.glint'),[{opacity:0,transform:'translateX(-100%)'},{opacity:.64,offset:.42},{opacity:0,transform:'translateX(115%)'}],duration,wait)
  }
  ink.src=engravings[i];ink.alt=i===8?t('An orca and a beaded bracelet','虎鲸与串珠手环'):local(notes[i].name);inkbox.hidden=false
  $('#replay').hidden=false
  if(animate){
    action(inkbox,[{opacity:0},{opacity:1}],direct?425:590,landing,ease)
    emerge(i,landing)
  }
  if(replay)return
  function reveal(){
    if(ticket!==req)return
    $('#current').textContent='NOTE '+num(i)
    reading=true;directoryBox.hidden=true;reader.hidden=false
    noteBody(i)
    if(animate)action(reader,[{opacity:0,transform:'translate3d(0,12px,0)'},{opacity:1,transform:'none'}],direct?510:645,0,'cubic-bezier(.25,.4,.2,1)')
    if(focusAllowed&&(field.contains(document.activeElement)||document.activeElement===document.body))$('#back').focus({preventScroll:true})
  }
  if(animate&&(!direct||next)){
    const leaving=next?reader:directoryBox
    const fade=action(leaving,[{opacity:1},{opacity:0,transform:'translate3d(0,-6px,0)'}],next?320:370,next?135:445,ease)
    fade.effect.updateTiming({fill:'both'})
    fade.onfinish=()=>{reveal();fade.cancel()}
  }else reveal()
}
$('#replay').onclick=()=>{
  if(reduced.matches||current<0||!fieldTitle.hidden||holder.getAnimations().length)return
  if(reading){stopNotes();emerge(current)}
  else select(current,false,false,true)
}

let tabIndex=0,pageIndex=0,target=null;
const sections=[['Academic Record','学业档案','Education & honours','教育与荣誉'],['Selected Coursework','课程作业','Papers & projects','论文与项目'],['Credentials','证书','Certificates & training','证书与培训'],['Other Records','其他记录','Campus & skills','校园与技能']]
const stampNames=['Theatre','Chinese Landscape Painting','Dance Appreciation','Introduction to Art','Classical Chinese Dance','Fashion & Colour','Interior Design','Cooking']
const other=[['Currency and Finance Museum','货币金融博物馆','Campus',campus[4][2],'我参与组织招新和周年宣传，负责讲解工作。一篇公众号推文获得三千多次阅读，团队支持了十场线下活动。'],['Class Branch Secretary','团支书','Campus',campus[5][2],'我组织了 15 场班级活动，包括学习活动、团员发展与团队建设。'],['Skills & Languages','技能与语言','Tools','Python · Stata · MATLAB · Coze<br>Wind · Bloomberg Terminal<br>Mandarin Chinese · English · Spanish','Python · Stata · MATLAB · Coze<br>Wind · 彭博终端<br>中文 · 英语 · 西班牙语'],['The Other Curriculum','另一份课表','Private collection']]
function entry(head,title,html){$('.entry').innerHTML=`<span class="tiny">${head}</span><h2 id="recordTitle">${title}</h2>${html}`;pop($('#record'))}
let courseFocus=-1
function restoreCourse(){
 const j=courseFocus
 courseFocus=-1
 if(j>=0&&tabIndex===1&&pageIndex===Math.floor(j/3)&&(!document.activeElement||document.activeElement===document.body||document.activeElement.closest('#record')))
  requestAnimationFrame(()=>{if(!document.querySelector('dialog[open]')&&(document.activeElement===document.body||document.activeElement?.closest('#record')))$$('.recordRow')[j%3]?.focus({preventScroll:true})})
}
function item(type,j){
if(type===1){
 courseFocus=j;const obj=courses[j]
 entry(t('COURSEWORK','课程作业')+'　/　'+num(j)+' – '+courses.length,bi(obj.title),
 `<div class="credit">${bi(obj.course)}　/　${bi(obj.period)}<br>${bi(obj.role)}</div><p class="standfirst">${bi(obj.summary)}</p>`
 +obj.blocks.map(([h,s])=>`<h3>${bi(h)}</h3><p>${bi(s)}</p>`).join('')+
 `<div class="browse"><button class="prev" ${j===0?'disabled':''}>←　${t('Previous','上一篇')}</button><button class="swap">${t('中文','English')}</button><button class="forward" ${j===courses.length-1?'disabled':''}>${t('Next','下一篇')}　→</button></div>`)
 const move=k=>{if(k<0||k>=courses.length)return;archive(1,Math.floor(k/3));item(1,k);$('#record .close').focus({preventScroll:true})}
 $('.browse .prev').onclick=()=>move(j-1)
 $('.browse .forward').onclick=()=>move(j+1)
 $('.browse .swap').onclick=()=>{$('#lang').click();move(j)}
}

else if(type===2){let c=credentials[j];entry(t('CREDENTIALS','证书')+'　/　'+num(j),t(c.title,c.zhTitle),`<div class="tiny">${t(c.issuer,c.zhIssuer)}</div><p>${t(c.description,c.zhDescription)}</p>`)}
else if(j===3)album()
else entry(t('OTHER RECORDS','其他记录')+'　/　'+num(j),t(other[j][0],other[j][1]),'<p>'+t(other[j][3],other[j][4])+'</p>')
}
function academic(){
entry(t('Academic record','学业档案'),t('Finance, undergraduate','金融学本科'),'<p>'+t('Southwestern University of Finance and Economics','西南财经大学')+'</p><button id="toNotes">87.98 / 100　 ·　 '+t('View the coursework','查看课程作业')+' ↗</button><h3>'+t('Selected grades','部分课程成绩')+'</h3>'+marks.filter(a=>Number(a.grade)>=95).map(x=>`<p>${bi(x.title)}　${x.grade}</p>`).join(''))
$('#toNotes').onclick=()=>{courseFocus=-1;$('#record').close();archive(1);$('.recordRow').focus({preventScroll:true})}
}
const titleArt=$('#titleArt'), optic=$('#optic'), lensButton=$('#magnified');
let lensKey='', lastScan=null, nextPoint=null, scanFrame=0, heldPointer=null, showDetail=false
const clamp=(value,a,b)=>Math.min(b,Math.max(a,value))
function inspect(title,desc,fn,x,y,free=false,thumb=-1){
  target=fn
  const key=[desc,title,thumb].join('/')
  if(key!==lensKey){
    lensKey=key
    lensButton.innerHTML=thumb>=0 ? `<img src="${art('poster'+(thumb+1))}" alt=""><span>${title}</span>` : `<small>${desc}</small><span>${title}</span>`
    if(!reduced.matches)lensButton.animate([{opacity:.7},{opacity:1}],{duration:125})
  }
  if(!free) {lastScan=null;nextPoint=null}
  const xx=clamp(x,mobile.matches?14:8,mobile.matches?86:92)
  const yy=clamp(y,mobile.matches?33:28,mobile.matches?66:65)
  optic.style.transition=free?'none':''
  optic.style.transform=`translate3d(calc(${xx/100*titleArt.clientWidth}px - 50%),calc(${yy/100*titleArt.clientHeight}px - 50%),0)`
  optic.dataset.x=x;optic.dataset.y=y
  optic.style.setProperty('--turn',(clamp((xx-71)*2.05,0,44)-(mobile.matches?0:clamp(12+(yy-42)*.48,10,22)))+'deg')
}
new ResizeObserver(()=>{
  if(optic.dataset.x){
    const x=clamp(+optic.dataset.x,mobile.matches?14:8,mobile.matches?86:92)
    const y=clamp(+optic.dataset.y,mobile.matches?33:28,mobile.matches?66:65)
    optic.style.transform=`translate3d(calc(${x/100*titleArt.clientWidth}px - 50%),calc(${y/100*titleArt.clientHeight}px - 50%),0)`
  }
}).observe(titleArt)
$('#microtext').textContent=('SWUFE　/　 FINANCE　 ACADEMIC RECORD　/　YONGHUI SUPERSTORES　/　 QUANTITATIVE　 170　　CREDENTIALS　/　 THE OTHER CURRICULUM　　').repeat(4)
function inspectPlate(n,x,y){
  const s=sections[n]
  inspect(t(s[0],s[1]),'PLATE / '+num(n),()=>n===0&&tabIndex===0?academic():archive(n),x,y,true)
}
function scan(x,y){
  lastScan=[x,y]
  // Only the small proof strip below the lettering contains project covers.
  if(y>=90){
    const i=clamp(Math.floor(x*6/100),0,5)
    inspect(books[i][0],'Cover '+num(i),()=>window.open(url(i),'_blank','noopener'),x,y,true,i)
  }else if(x>=87){
    inspect(t('The Other Curriculum','另一份课表'),t('Off the CV','私人收藏'),album,x,y,true)
  }else if(y<31){
    inspectPlate(x<23?0:x<48?1:x<69?2:3,x,y)
  }else if(tabIndex){
    const rowCount=Math.min(3,[[],courses,credentials,other][tabIndex].length-3*pageIndex)
    const row=clamp(Math.floor(x*rowCount/87),0,rowCount-1),j=pageIndex*3+row
    const title=$$('.recordRow')[row].children[1].textContent
    inspect(title.length>34?title.slice(0,32)+'…':title,'NO. '+num(j),()=>item(tabIndex,j),x,y,true)
  }else if(x<21){
    inspect(t('Academic Record','学业档案'),'SWUFE',academic,x,y,true)
  }else if(x<46){
    inspect(t('Selected Coursework','课程作业'),t('Behind 87.98','87.98 的背后'),()=>archive(1),x,y,true)
  }else if(x<68&&y<61){
    inspectPlate(2,x,y)
  }else if(x<68){
    const i=x<57?0:1
    inspect(i?'IELTS Academic':'GRE General Test',t('Credentials','证书'),()=>item(2,i),x,y,true)
  }else inspectPlate(3,x,y)
}
function flushScan(){
  scanFrame=0
  if(!nextPoint)return
  const r=titleArt.getBoundingClientRect()
  const x=clamp((nextPoint.x-r.left)*100/r.width,0,99.99),y=clamp((nextPoint.y-r.top)*100/r.height,0,100)
  nextPoint=null
  if(!lastScan||Math.abs(lastScan[0]-x)>.08||Math.abs(lastScan[1]-y)>.3)scan(x,y)
}
function track(e){
  nextPoint={x:e.clientX,y:e.clientY}
  if(!scanFrame)scanFrame=requestAnimationFrame(flushScan)
}
titleArt.onpointermove=e=>{
  if(heldPointer){
    const d=Math.hypot(e.clientX-heldPointer.x,e.clientY-heldPointer.y)
    if(d<5&&!heldPointer.moved)return
    heldPointer.moved=true
    track(e)
  }else if(e.pointerType==='mouse'){
    if(!lastScan&&lensButton.contains(e.target)&&!e.movementX&&!e.movementY)return
    track(e)
  }
}
titleArt.onpointerdown=e=>{
  if(e.button!==0)return
  const onButton=lensButton.contains(e.target)
  heldPointer={x:e.clientX,y:e.clientY,moved:false,onButton}
  showDetail=onButton
  if(!onButton){titleArt.setPointerCapture(e.pointerId);track(e)}else lensButton.setPointerCapture(e.pointerId)
}
titleArt.onpointerup=e=>{
  if(!heldPointer)return
  const tap=!heldPointer.moved&&!heldPointer.onButton
  showDetail=!heldPointer.moved
  heldPointer=null
  if(tap&&e.pointerType==='mouse'){if(scanFrame)cancelAnimationFrame(scanFrame);flushScan();target?.()}
}
titleArt.onpointercancel=()=>{heldPointer=null;nextPoint=null;showDetail=false}
lensButton.onclick=e=>{if(!e.detail||showDetail)target?.()}
lensButton.onkeydown=e=>{
  if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return
  e.preventDefault()
  const x=lastScan?.[0]??+optic.dataset.x, y=lastScan?.[1]??+optic.dataset.y
  scan(clamp(x+(e.key==='ArrowLeft'?-12:e.key==='ArrowRight'?12:0),4,96),clamp(y+(e.key==='ArrowUp'?-24:e.key==='ArrowDown'?24:0),12,96))
}

function archive(section=0,page=0){
tabIndex=section;pageIndex=page;$('#num').textContent=num(section)
let s=sections[section],rows=[[],courses,credentials,other][section],n=rows.length
$('#tabs').innerHTML=sections.map(([en,zh,a,b],i)=>i===section?'':`<button data-tab="${i}" class="tabslink"><span class="tiny">${num(i)}</span><span>${t(en,zh)}<small>${t(a,b)}</small></span></button>`).join('')
$$('.tabslink').forEach(el=>{
let id=+el.dataset.tab;el.onclick=()=>{archive(id);$('#records .recordRow,#acad')?.focus({preventScroll:true})};el.onfocus=el.onpointerenter=()=>inspect(t(sections[id][0],sections[id][1]),'PLATE / '+num(id),el.onclick,[16,37,62,81][id],48)
})
let begin=page*3,end=Math.min(n,begin+3)
let intro=`<div class="recordsIntro"><h3><span class="tiny">${num(section)}</span>${t(s[0],s[1])}</h3><p>${section?t(s[2],s[3]):t('<em>Finance, undergraduate</em>Southwestern University of Finance and Economics','<em>金融学本科</em>西南财经大学')}</p>`
if(!section){
$('#records').innerHTML=intro+`</div><div id="stats"><button id="average"><span class="tiny">${t('Average','平均成绩')}</span><strong>87.98<small> / 100</small></strong><span>GPA　3.60 / 5.00</span></button><button><span class="tiny">GRE</span><strong>321</strong><span>${t("Quantitative","数学推理")} <b class="acid">170 / 170</b></span></button><button><span class="tiny">IELTS</span><strong>7.0</strong><span>${t("Academic","学术类")}</span></button></div>`
inspect(t('Selected Coursework','课程作业'),t('Behind 87.98','87.98 的背后'),()=>archive(1),36,48)
$$('#stats button').forEach((b,i)=>{
b.onclick=()=>i?item(2,i-1):archive(1)
b.onpointerenter=b.onfocus=()=>inspect([t('Selected Coursework','课程作业'),t('GRE General Test','GRE 普通考试'),t('IELTS Academic','雅思学术类考试')][i],i?t('Credentials','证书'):t('Behind 87.98','87.98 的背后'),b.onclick,[48,61,73][i],48)
})
$('.recordsIntro p').innerHTML=`<button id="acad">${$('.recordsIntro p').innerHTML}</button>`
$('#acad').onclick=academic;$('#acad').onpointerenter=$('#acad').onfocus=()=>inspect('SWUFE',t('Academic record','学业档案'),academic,22,52)
}else{
let names=[]
let list=rows.slice(begin,end).map((v,j)=>{
let title=section===1?bi(v.short):section===2?t(v.title,v.zhTitle):t(v[0],v[1]),sub=section===1?bi(v.course).split(' · ')[0]:section===2?t(v.type,v.zhType):t(v[2],['校园经历','校园经历','技能','私人收藏'][begin+j]);names.push(title)
return `<button class="recordRow"><span class="tiny">${num(begin+j)}</span><span>${title}</span><small>${sub}</small></button>`
}).join('')
$('#records').innerHTML=intro+`<div class="pager"><span class="tiny">${num(begin)} — ${num(end-1)}　 /　 ${num(n-1)}</span><button aria-label="${t('Previous page','上一页')}">⟵</button><button aria-label="${t('Next page','下一页')}">⟶</button></div></div><div>${list}</div>`
$$('.pager button').forEach((b,i)=>b.onclick=()=>{
  archive(section,(page+(i?1:-1)+Math.ceil(n/3))%Math.ceil(n/3))
  $$('.pager button')[i].focus({preventScroll:true})
})
$$('.recordRow').forEach((b,j)=>{
b.onclick=()=>item(section,begin+j)
b.onfocus=b.onpointerenter=()=>inspect(names[j].slice(0,34)+(names[j].length>34?'…':''),'NO. '+num(begin+j),b.onclick,[40,58,73][j],40)
if(!j)b.onfocus()
})
}
}
let stampBox=$('#stamps')
stampBox.innerHTML=stampNames.map((n,i)=>`<button class="stamp" aria-label="${n}"><img loading="lazy" decoding="async" src="${art('stamp'+i)}" alt="${n}"><img loading="lazy" decoding="async" src="${art('rain'+i)}" alt=""></button>`).join('')+'<div id="cancel">CHENGDU<span>2023–2027</span>SWUFE</div><div id="lens2" hidden><div class="rim"></div></div>'
nearChapter('#archive',()=>warmSection('#album'))
function album(){warmSection('#album');pop($('#album'));clearLens()}
$$('.albumLink').forEach(b=>b.onclick=album)
function stampLens(x,y){
let area=stampBox.getBoundingClientRect(),m=$('#lens2');m.hidden=false;m.style.left=x-area.left+'px';m.style.top=y-area.top+'px'
let rad=m.offsetWidth*.48
$$('.stamp').forEach(b=>{let z=b.getBoundingClientRect();b.style.setProperty('--x',x-z.left+'px');b.style.setProperty('--y',y-z.top+'px');b.style.setProperty('--rad',rad+'px')})
}
function clearLens(){cancelAnimationFrame(stampFrame);$('#lens2').hidden=true;$$('.stamp').forEach(b=>b.style.setProperty('--rad','0px'))}
let stampFrame=0
stampBox.onpointermove=e=>{
  cancelAnimationFrame(stampFrame)
  stampFrame=requestAnimationFrame(()=>stampLens(e.clientX,e.clientY))
}
stampBox.onpointerleave=e=>{if(e.pointerType==='mouse')clearLens()}
$$('.stamp').forEach(b=>b.onfocus=b.onclick=()=>{let r=b.getBoundingClientRect();stampLens(r.x+r.width/2,r.y+r.height/2)})
const mark=$('.dot')
function register(x=0,y=0){
  mark.style.setProperty('--x',x+'%');mark.style.setProperty('--y',y+'%')
}
mark.onpointermove=e=>{
  if(reduced.matches||mark.getAttribute('aria-pressed')==='true'||e.pointerType!=='mouse')return
  const r=mark.getBoundingClientRect()
  register(((e.clientX-r.x)/r.width-.5)*6,((e.clientY-r.y)/r.height-.5)*6)
}
mark.onpointerleave=()=>register()
const colophonMotion=(()=>{
const {sin,cos,exp,atan2,hypot,sqrt,PI}=Math,TAU=2*PI
const bound=x=>Math.max(0,Math.min(1,x))
const smooth=x=>{x=bound(x);return x*x*(3-2*x)}
const step=(a,b,x)=>smooth((x-a)/(b-a))
const ease=x=>.5-.5*cos(PI*bound(x))
const mix=(a,b,t)=>a+(b-a)*t
const inks=['#02b4eb','#f30077','#ffe300','#1b1920']
function clock(t){
 const f=ease(t/3.9)*(1-ease((t-7.1)/4.9))
 const open=f*(1-.062*sin(PI*bound((t-3.9)/3.2))**2)
 return {open,unfold:step(.095,.84,f),intensity:step(.1,.93,f),alpha:step(.004,.133,f)}
}
// Each existing dot owns a 3 by 3 screen cell. Measure its centre and ink coverage.
function buildGrid(bytes){
 const cells=[]
 for(let r=-11;r<=11;r++)for(let col=-12;col<=12;col++){
  const y=174.35+16.06*r-.013*r*col,x=187.85-.49*r+16.78*col
  let cx=0,cy=0,weight=0,coverage=[0,0,0,0]
  for(let py=Math.round(y)-8;py<Math.round(y)+8;py++)for(let px=Math.round(x)-8;px<Math.round(x)+8;px++){
   if(px<0||py<0||px>=384||py>=364)continue
   const p=4*(py*384+px),C=bound((248-bytes[p])/241),M=bound((245-bytes[p+1])/238),Y=bound((234-bytes[p+2])/230)
   const K=Math.min(C,M,Y)**1.35,w=Math.max(C,M,Y)
   coverage[0]+=C-.56*K;coverage[1]+=M-.56*K;coverage[2]+=Y-.56*K;coverage[3]+=K*.93
   cx+=(px+.5)*w;cy+=(py+.5)*w;weight+=w
  }
  const X=((weight>14?cx/weight:x)/384-.5)*2,Y=((weight>14?cy/weight:y)/364-.5)*2
  const radii=coverage.map(v=>v<2?0:Math.sqrt(v/PI)/187*step(1.033,.976,hypot(X,Y)))
  for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++){
   const a=(col*3+u-.66)/34.2,b=(r*3+v-1.39)/34.2,d=hypot(a,b)
   if(d>1.05&&hypot(X,Y)>1.03)continue
   cells.push({X,Y,radii,core:!u&&!v,ang:atan2(b,a),d,fall:step(1.045,.805,d),pull:exp(-d*d*12),loss:exp(-1.1*d)})
  }
 }
 return cells
}
function render(ctx,cells,t,amt,ratio){
 const w=ctx.canvas.width
 const {open,unfold,intensity:z}=amt
 ctx.resetTransform();ctx.globalCompositeOperation="source-over";ctx.fillStyle="#fff";ctx.fillRect(0,0,w,w)
 const rad=w*.5*mix(ratio,.93,open)
 ctx.translate(w/2,w/2);ctx.scale(rad,rad)
 ctx.globalCompositeOperation='multiply'
 const bend=z*(.97+.18*cos(t*.76)),spin=(t-5)*.052
 for(let j of [2,0,1,3]){
  const angle=spin+[.028,-.022,.095,-.077][j]*(.9+.31*sin(t*.62))+.035+.072*sin(.95*t+j)
  const tilt=.48+.106*j,base=[3.63,-.47,1.47,.72][j]
  ctx.fillStyle=inks[j];ctx.beginPath();let batch=0
  for(const p of cells){
   const d=p.d, theta=p.ang+angle*z+bend*(tilt*sin(d*5.5-.68+sin(.7*t)*.37)*p.loss-.7*exp(-d*d*10))
   const wave=d*(1+.048*z*sin(8*d+theta+.9*t))
   const x=mix(p.X,wave*cos(theta),unfold)-.185*z*p.pull+.018*z*sin(t*.64)
   const y=mix(p.Y,wave*sin(theta),unfold)+.125*z*exp(-d*d*8)+.011*z
   const hue=cos(theta+.59*sin(5.5*d+.56*t)+.24-base)
   let q=j===3?.55*exp(-d*d*18)+.0515*(1+sin(18.4*d-2*theta+.79*t)) : .283+.23*hue+.102*sin(13*d+.89*t+j*.65)+.075*exp(-d*d*6)
   const target=Math.max(0,q)/34.2*p.fall
   const r=p.core?mix(p.radii[j],target,unfold):target*unfold
   if(r*rad<.16)continue
   ctx.moveTo(x+r,y);ctx.arc(x,y,r,0,TAU)
   if(++batch===165){ctx.fill();ctx.beginPath();batch=0}
  }
  ctx.fill()
 }
 ctx.resetTransform()
}
const stage=$('#dotStage'), artboard=$('#moire'),ctx=artboard.getContext('2d',{alpha:false})
const source=$('#cover h1 a img'),period=$('#colophon .dot')
let cells,ratio,scaleLimit,handle=0,start=-1,elapsed=0,hiddenAt=null
function prepare(){
 if(cells)return
 const c=document.createElement('canvas')
 c.width=384;c.height=364
 const q=c.getContext('2d')
 q.drawImage(source,0,0,384,364)
 cells=buildGrid(q.getImageData(0,0,384,364).data)
}
// Leave a margin around the actual typeset blocks. The desktop artwork can
// extend into blank paper between the columns, never through the type.
const blocks=$$('#colophon .endtop > *, #colophon .endnotes > div, #colophon footer')
function layout(){
 const box=stage.getBoundingClientRect(), page=$('#colophon').getBoundingClientRect()
 const x=box.left+box.width/2,y=box.top+box.height/2
 const margin=Math.max(10,Math.min(24,box.width*.019))
 let r=Math.min(box.width*.485,page.height*.432,y-page.top,page.bottom-y)
 if(mobile.matches)r=Math.min(r,box.height/2)
 for(const b of blocks){
   const rect=b.getBoundingClientRect()
   const dx=Math.max(0,rect.left-x,x-rect.right),dy=Math.max(0,rect.top-y,y-rect.bottom)
   r=Math.min(r,Math.hypot(dx,dy))
 }
 const room=Math.max(1,Math.floor(2*(r-margin)))
 period.style.setProperty('--safe',room*.76+'px')
 artboard.style.width=room+'px'
 // Use the resting width, even during a transform or an orientation change.
 ratio=parseFloat(getComputedStyle(period).width)/room
 scaleLimit=.93/ratio
 const res=Math.min(1500,Math.ceil(room*Math.max(1.35,devicePixelRatio)))
 if(artboard.width!==res)artboard.width=artboard.height=res
 if(start>=0)paint()
}
function paint(){
 const state=clock(elapsed)
 if(reduced.matches){state.open=.36;state.intensity=state.unfold=1;state.alpha=step(0,1.1,elapsed)*step(12,10.4,elapsed)}
 if(state.alpha>0)render(ctx,cells,reduced.matches?6.95:elapsed,state,ratio)
 period.style.transform='scale('+mix(1,scaleLimit,state.open)+')'
 period.style.opacity=state.alpha===1?0:1
 artboard.style.opacity=state.alpha
}
function reset(){
 cancelAnimationFrame(handle);start=-1;elapsed=0;hiddenAt=null
 period.style.transform='';period.style.opacity='';artboard.style.opacity='0'
 period.setAttribute('aria-pressed','false');register()
}
function frame(now){
 elapsed=Math.max(0,(now-start)/1000)
 if(elapsed>=12){reset();return}
 if(!reduced.matches||elapsed<1.2||elapsed>10.35||artboard.style.opacity!=='1')paint()
 handle=requestAnimationFrame(frame)
}
function begin(){
 if(start>=0||!source.complete||!source.naturalWidth)return
 layout();prepare();register()
 start=performance.now();elapsed=0;hiddenAt=null
 period.setAttribute('aria-pressed','true')
 handle=requestAnimationFrame(frame)
}
period.onclick=begin
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&start>=0)reset()})
document.addEventListener('visibilitychange',()=>{
 if(start<0)return
 if(document.hidden){hiddenAt=performance.now();cancelAnimationFrame(handle)}
 else if(hiddenAt!==null){start+=performance.now()-hiddenAt;hiddenAt=null;handle=requestAnimationFrame(frame)}
})
const observer=new ResizeObserver(layout)
;[stage,...blocks].forEach(el=>observer.observe(el))
new IntersectionObserver(([entry])=>{if(!entry.isIntersecting&&start>=0)reset()}).observe(stage)
reduced.addEventListener('change',reset)
document.fonts.ready.then(layout)
layout()
return {reset}
})()
// Keep the same chapter or paragraph under the masthead while the translation reflows.
function readingPosition(){
 const edge=$('nav').getBoundingClientRect().height
 const section=$$('main>section').reverse().find(el=>el.getBoundingClientRect().top<=edge+3)
 if(!section)return ()=>mast()
 let ref=section
 const selector='#directory .noteRow, #reading .readingTop, #reading .question, #journal:not([inert]) p, #reading .next, #records, #tabs, .gallery a'
 let index=-1
 $$(selector).forEach((el,i)=>{
   if(!section.contains(el)||!el.offsetWidth||el.getBoundingClientRect().top>edge+2)return
   ref=el;index=i
 })
 const y=ref.getBoundingClientRect().top
 return ()=>{
  const node=index<0?section:$$(selector)[index]
  if(node&&node.offsetWidth&&section.contains(node)){
   const offset=node.getBoundingClientRect().top-y
   if(Math.abs(offset)>.6)window.scrollBy({top:offset,behavior:'instant'})
  }
  mast()
 }
}
$('#lang').onclick=()=>{
const restore=readingPosition()
if(current>=0){
 stopNotes();fieldTitle.hidden=true;directoryBox.hidden=true;reader.hidden=false;reading=true
 $('#current').textContent='NOTE '+num(current)
}
lang=t('zh','en');translate();
if(reading)ink.alt=current===8?t('An orca and a beaded bracelet','虎鲸与串珠手环'):local(notes[current].name);
homeLabels();directory();if(reading)noteBody(current,$("#reading .question")?.getAttribute("aria-expanded")==="true");archive(tabIndex,pageIndex);restore()}
translate();homeLabels();directory();archive();mast()


frontPage.init()
$('#reprint').onclick=()=>{
  colophonMotion.reset();$('#grid').click();inks(15);mode(false);display(4)
  frontPage.replay()
}

// Keep historical bookmarks useful without creating another public homepage.
function priorBookmark(){
 const [section, detail='']=location.hash.slice(1).split('/')
 const projects=new Map([['idea-coconut-lab',0],['lab-coconut',0],['idea-blockbuster-paradox',2],['lab-antibiotic',2],['idea-currency-sea',3],['idea-human-sensor',4]])
 const notesById=['sui','foodbank','sunshine','huahua','fahlo']
 const course=section==='research'&&(detail==='tab-courses'||detail.startsWith('course-'))
 const note=section==='public-interest'?notesById.indexOf(detail):-1
 const project=section==='research'?projects.get(detail):undefined
 if(project!==undefined){location.replace(url(project));return}
 const routes=new Map([['home','cover'],['world','cover'],['about','portrait'],['research',course?'archive':'stories'],['achievements','archive'],['credential','archive'],['public-interest','field']])
 const id=routes.get(section)
 if(!id)return
 if(course)archive(1)
 if(section==='credential')archive(2)
 if(note>=0)select(4+note,true)
 requestAnimationFrame(()=>{document.getElementById(id).scrollIntoView({block:'start',behavior:'instant'});mast()})
}
priorBookmark()
window.addEventListener('hashchange',priorBookmark)
