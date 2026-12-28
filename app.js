'use strict'
  // Two cubic edges define each fold. Vary thread spacing and highlights across its depth.
  function drawSilk(ctx,width,portrait,a, b, hue, phase, density) {
    const gradient = ctx.createLinearGradient(a[0], a[1], a[6], a[7])
    const colors = hue ? ['#4c405b','#ecae97','#fef0ea','#b17d7b','#f4bdab','#5e4358'] :
      ['#292b4d','#635a79','#d4c3ce','#434364','#92839a','#272948']
    colors.forEach((value,i) => gradient.addColorStop([0,.25,.38,.54,.75,1][i],value))
    ctx.strokeStyle = gradient
    ctx.lineWidth = 1.15 / width
    ctx.beginPath()
    ctx.moveTo(a[0], a[1])
    ctx.bezierCurveTo(...a.slice(2))
    ctx.lineTo(b[6], b[7])
    ctx.bezierCurveTo(b[4],b[5],b[2],b[3],b[0],b[1])
    ctx.closePath()
    ctx.globalAlpha = .26
    ctx.fillStyle = gradient
    ctx.fill()
    const threads = portrait ? 54 : 86
    const line = new Array(8)
    for (let j = 0; j <= threads; j++) {
      const t = j/threads
      const spread = t*t*(3-2*t)
      for (let k=0;k<8;k++) line[k] = a[k] + (b[k]-a[k])*spread
      const twist = Math.sin(t*Math.PI)*Math.sin(phase+t*4)*density
      line[3] += twist
      line[5] -= twist
      ctx.globalAlpha = .28 + .58*Math.pow(.5+.5*Math.cos(t*18+phase),2)
      ctx.beginPath()
      ctx.moveTo(line[0],line[1])
      ctx.bezierCurveTo(line[2],line[3],line[4],line[5],line[6],line[7])
      ctx.stroke()
    }
    ctx.globalAlpha = 1
  }

const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const fit = value => Math.max(0, Math.min(1, value))

function mountDuet(stage) {
  const canvas = stage.querySelector('canvas')
  const ctx = canvas.getContext('2d')
  const stills = stage.querySelector('.stills')
  const [lesson,finale] = stills.querySelectorAll('img')
  const knot = stage.querySelector('.knot')
  const views = document.querySelectorAll('[data-view]')
  const caption = document.querySelector('.caption')
  const captions = ['Сначала учимся держать ритм. Потом соединяем шаги в танец.', 'На паркете всё решает то, как пара слышит музыку.']
  let width, height, portrait, travel, start, progress = 0, target = 0
  let frame = 0, held = null, suppress = false
  let loaded = false

  const silk = (...args) => drawSilk(ctx,width,portrait,...args)

  function photo(img,x,y,w,isLesson,emphasis) {
    const ratio = img.naturalHeight / img.naturalWidth
    ctx.save()
    ctx.translate(x,y)
    ctx.scale(w,w*ratio)
    ctx.beginPath()
    if (isLesson) {
      ctx.moveTo(.01,.29)
      ctx.bezierCurveTo(.26,-.15,.62,.045,.995,.075)
      ctx.bezierCurveTo(.85,.38,1,.68,.78,.96)
      ctx.bezierCurveTo(.5,.83,.28,1.05,.035,.76)
      ctx.bezierCurveTo(.14,.55,.09,.43,.01,.29)
    } else {
      ctx.moveTo(.005,.09)
      ctx.bezierCurveTo(.35,-.126,.52,.11,.986,.05)
      const hem = portrait ? .95 : .91-.22*emphasis
      ctx.bezierCurveTo(.87,.41,1.09,.58,.86,hem-.06)
      ctx.bezierCurveTo(.52,hem-.15,.34,hem+.09,.04,hem)
      ctx.bezierCurveTo(.2,hem-.22,-.05,.49,.005,.09)
    }
    ctx.closePath()
    ctx.clip()
    ctx.drawImage(img,0,0,1,1)
    ctx.fillStyle = '#202340'
    ctx.globalAlpha = .05 + .29*(1-emphasis)
    ctx.fillRect(0,0,1,1)
    ctx.restore()
  }

  function paint(value) {
    progress = value
    const p = fit(value)
    const mid = start + travel*value
    const y = portrait ? .691 : .225
    knot.style.left = (mid*100)+'%'
    knot.style.top = (y*width)+'px'
    if (!loaded || !ctx) return
    ctx.setTransform(canvas.width,0,0,canvas.width,0,0)
    ctx.clearRect(0,0,1,height/width+.004)
    const sweep = p * Math.PI
    const x1 = portrait ? .254+.2*p : .463+.169*p
    const w1 = portrait ? .733-.203*p : .438-.148*p
    const y1 = portrait ? .251 : .018+.035*p
    const x2 = portrait ? .016 : .154+.02*p
    const w2 = portrait ? .44+.16*p : .25+.118*p
    const y2 = portrait ? .669-.155*p : .17-.011*p
    const low1 = y1 + w1*391/541
    const low2 = portrait ? y2 + w2*601/641 : .372+.005*p
    const bend = portrait ? .17 : .075
    const lift = bend * Math.sin(sweep)
    silk([-.03,y2+.18,.18,y2-.19,mid-.08,y+lift,mid,y],
         [-.03,y2+.03,.17,y2+.34,mid-.14,y-.21,mid,y],0,sweep,.057)
    silk([mid,y,mid+.06,y-.09,1,.42+lift,1.03,y1+.05],
         [mid,y,mid+.27,y+.23,1,y1-.21,1.03,y1+.18],1,-sweep,.043)
    silk([x2-.03,low2,mid-.15,y+.18,mid-.06,y-.11,x1+.12,y1+.138],
         [x2+.01,low2,mid+.09,low2-.1,mid-.09,y+.08,x1+.14,y1+.103],0,sweep,.023)
    photo(finale,x2,y2,w2,false,p)
    photo(lesson,x1,y1,w1,true,1-p)
    if (portrait) {
      silk([-.045,low2-.11,.14,low2+.22,mid+.04,y+.17,mid,y],
           [-.045,low2-.015,.22,low2+.06,mid+.24,y+.28,mid,y],1,sweep,.043)
    } else {
      silk([-.045,low2-.02,x2+.18,low2+.113,mid-.03,y+.016,mid,y],
           [-.045,low2-.167,x2+.026,low2+.159,mid+.009,y+.13+lift*.28,mid,y],1,sweep,.022)
    }
    silk([mid,y,mid+.085,low1+.071,x1+w1-.09,low1-.11,1.035,y1+.125],
         [mid,y,mid+.19,low1+.01+lift,x1+w1+.02,low1+.105,1.035,y1+.02],0,sweep,.037)
  }

  function resize() {
    width = stage.clientWidth
    height = stage.clientHeight
    if (!width || !height) return
    portrait = height > width
    start = portrait ? .548 : .436
    travel = portrait ? .181 : .15
    const scale = Math.min(devicePixelRatio, 2200/Math.max(width,height),2)
    canvas.width = Math.round(width*scale)
    canvas.height = Math.round(height*scale)
    paint(progress)
  }
  function change(to, velocity=0) {
    target = to
    cancelAnimationFrame(frame)
    knot.setAttribute('aria-label', to ? 'Приблизить тренировку' : 'Приблизить выступление')
    views.forEach((button,i) => button.setAttribute('aria-pressed',String(i===to)))
    if (caption) caption.textContent = captions[to]
    if (reduced.matches || !ctx || !loaded) {
      if (!loaded) [lesson,finale].forEach((img,i) => img.style.opacity = i===to ? 1 : .5)
      paint(to)
      return
    }
    const from = progress
    const begin = performance.now()
    const speed = Math.max(-7, Math.min(7,velocity))
    function turn(now) {
      const t = Math.max(0,(now-begin)/1000)
      const delta = (from-to + (speed+13*(from-to))*t)*Math.exp(-13*t)
      if (t > .68 || reduced.matches) return paint(to)
      paint(to+delta)
      frame = requestAnimationFrame(turn)
    }
    frame = requestAnimationFrame(turn)
  }

  views.forEach((button,i) => button.onclick = () => change(i))
  knot.onclick = event => {
    if (!event.detail || !suppress) change(1-target)
    suppress = false
  }
  stage.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0) return
    cancelAnimationFrame(frame)
    suppress = false
    held = {id:e.pointerId,x:e.clientX,origin:progress,last:e.clientX,at:e.timeStamp,speed:0,button:knot.contains(e.target)}
    ;(held.button ? knot : stage).setPointerCapture(e.pointerId)
  })
  stage.addEventListener('pointermove', e => {
    if (held?.id !== e.pointerId) return
    const dx = e.clientX-held.x
    if (Math.abs(dx)<4 && !suppress) return
    suppress = true
    const d = width*travel
    held.speed = (e.clientX-held.last)/d*1000/Math.max(8,e.timeStamp-held.at)
    held.last = e.clientX
    held.at = e.timeStamp
    const next = held.origin+dx/d
    paint(fit(next)+.12*Math.tanh(next-fit(next)))
  })
  function release(e) {
    if (held?.id !== e.pointerId) return
    const contact = held
    held = null
    if (e.type !== 'pointerup') return change(target)
    if (!suppress) {
      if (contact.button) return
      const left = e.clientX-stage.getBoundingClientRect().left < width*(start+travel*progress)
      return change(left ? 1 : 0)
    }
    const speed = e.timeStamp-contact.at > 50 ? 0 : contact.speed
    change(Math.abs(speed)>2.7 ? Number(speed>0) : Number(progress>.5),speed)
  }
  for (const type of ['pointerup','pointercancel','lostpointercapture']) stage.addEventListener(type,release)
  resize()
  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(stage)
  else window.addEventListener('resize',resize)
  function ready() {
    if (!ctx || !lesson.naturalWidth || !finale.naturalWidth) return
    loaded = true
    stills.style.opacity = "0"
    resize()
  }
  lesson.onload = finale.onload = ready
  ready()
}
document.querySelectorAll('[data-duet]').forEach(mountDuet)


const menu = document.querySelector('[data-menu]')
const sections = document.querySelector('#sections')
menu.addEventListener('click',()=>{
  sections.showModal()
  sections.scrollTop=0
  menu.setAttribute('aria-expanded','true')
})
sections.addEventListener('close',()=>menu.setAttribute('aria-expanded','false'))
document.querySelectorAll('dialog').forEach(dialog=>{
  dialog.querySelector('[data-close]').onclick = ()=>dialog.close()
  dialog.addEventListener('click',event=>{
    if (event.target!==dialog) return
    const box=dialog.getBoundingClientRect()
    if(event.clientX<box.left || event.clientX>box.right || event.clientY<box.top || event.clientY>box.bottom) dialog.close()
  })
})
window.addEventListener('pagehide',()=>document.querySelectorAll('dialog[open]').forEach(dialog=>dialog.close()))

// On the secondary pages the same weave follows a local interaction.
function mountSilk(canvas) {
  const ctx=canvas.getContext('2d')
  if(!ctx) return
  const area=canvas.parentElement
  const stage=area.closest('.prelude, .portraits, .screen') || area
  let phase=0, frame, last=0
  function paint(value) {
    phase=value
    const w=canvas.clientWidth,h=canvas.clientHeight
    if(!w||!h) return
    const scale=Math.min(devicePixelRatio,1800/Math.max(w,h),2)
    if(canvas.width!==Math.round(w*scale)||canvas.height!==Math.round(h*scale)) {
      canvas.width=Math.round(w*scale)
      canvas.height=Math.round(h*scale)
    }
    ctx.setTransform(canvas.width,0,0,canvas.height,0,0)
    ctx.clearRect(0,0,1,1)
    const p=Math.sin(phase*Math.PI)
    const threads=(a,b,tone)=>drawSilk(ctx,Math.min(w,h*2),true,a,b,tone,phase*3,.062)
    if(area.classList.contains('tail')){
      threads([-.01,.2,.4,1.15,.66,-.16,1.01,.71],[-.01,.67,.4,-.23+p*.2,.75,1.09,1.01,.28],0)
      threads([-.01,.59,.22,-.09,.73,.93+p*.08,1.01,.55],[-.01,.42,.45,.86+p*.16,.71,-.03,1.01,.35],1)
    }else{
      threads([-.02,.72,.37,-.42,.66,.97,1.02,.37],[0,.55,.42,1.41,.63,.04+p*.14,1.02,.64],0)
      threads([-.01,.49,.15,.87,.71,.02,1.03,.86],[-.01,.73,.44,.03+p*.16,.66,1.53,1.03,.31],1)
    }
  }
  function change(goal) {
    if(reduced.matches) return
    const origin=phase,begin=performance.now()
    cancelAnimationFrame(frame)
    function play(now) {
      const t=fit((now-begin)/470)
      paint(origin+(goal-origin)*(1-Math.pow(1-t,3)))
      if(t<1 && !reduced.matches) frame=requestAnimationFrame(play)
    }
    frame=requestAnimationFrame(play)
  }
  stage.addEventListener('pointermove',ev=>{
    if(reduced.matches || ev.pointerType!=='mouse' || ev.timeStamp-last<40) return
    last=ev.timeStamp
    const rect=stage.getBoundingClientRect()
    change((ev.clientX-rect.left)/rect.width)
  })
  stage.addEventListener('pointerleave',()=>change(0))
  canvas.addEventListener('unfold',()=>change(Math.round(phase)+1))
  if('ResizeObserver' in window)new ResizeObserver(()=>paint(phase)).observe(area)
  else window.addEventListener('resize',()=>paint(phase))
  paint(0)
}
document.querySelectorAll('[data-silk]').forEach(mountSilk)

for(const studio of document.querySelectorAll('[data-studio]')) {
  const buttons=[...studio.querySelectorAll('[data-person]')]
  const photos=studio.querySelectorAll('[data-portrait]')
  const bios=studio.querySelectorAll('[data-bio]')
  function select(index) {
    if(!photos[index].hidden) return
    buttons.forEach((button,i)=>{
      button.setAttribute('aria-expanded',String(i===index))
      photos[i].hidden=bios[i].hidden=i!==index
    })
    studio.querySelector('canvas').dispatchEvent(new Event('unfold'))
  }
  buttons.forEach((btn,i)=>{
    btn.addEventListener('click',()=>select(i))
    btn.addEventListener('keydown',event=>{
      const delta={ArrowDown:1,ArrowUp:-1}[event.key]
      if(!delta)return
      event.preventDefault()
      const next=(i+delta+buttons.length)%buttons.length
      select(next)
      buttons[next].focus()
    })
  })
}
const category=document.getElementById('category')
if(category) {
  const list=[...document.querySelectorAll('[data-kind]')]
  function filterArchive() {
    list.forEach(row=>row.hidden=category.value!=='' && row.dataset.kind!==category.value)
    document.querySelector('[data-total]').textContent='Материалов — '+list.filter(row=>!row.hidden).length
  }
  category.onchange=filterArchive
  window.addEventListener('pageshow',filterArchive)
}

function startAlbum(box) {
  const photos=[...document.querySelectorAll('[data-photo]')]
  const holder=box.querySelector('[data-image]')
  const stage=box.querySelector('.screen')
  const expand=box.querySelector('[data-expand]')
  let index=0,contact
  function show(next) {
    index=(next+photos.length)%photos.length
    const image=photos[index].querySelector('img').cloneNode()
    image.loading='eager'
    image.draggable=false
    holder.replaceChildren(image)
    box.querySelector('.turns p').textContent=(index+1)+' / '+photos.length+' · '+image.alt
    stage.querySelector('canvas').dispatchEvent(new Event('unfold'))
  }
  photos.forEach((photo,i)=>photo.onclick=()=>{
    box.showModal()
    show(i)
    box.querySelector('[data-close]').focus()
  })
  box.querySelector('[data-next]').onclick=()=>show(index+1)
  box.querySelector('[data-prev]').onclick=()=>show(index-1)
  box.addEventListener('keydown',e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft') {
      e.preventDefault()
      show(index+(e.key==='ArrowRight'?1:-1))
    }
  })
  // Native fullscreen uses the stage wrapper. The dialog remains on top.
  if(document.fullscreenEnabled && document.documentElement.requestFullscreen) {
    expand.hidden=false
    const sync=()=>expand.textContent=document.fullscreenElement?'Свернуть':'На весь экран'
    document.addEventListener('fullscreenchange',sync)
    expand.onclick=async()=>{
      try{
        if(document.fullscreenElement) await document.exitFullscreen()
        else await document.documentElement.requestFullscreen()
      }catch{ expand.hidden=true }
      sync()
    }
    box.addEventListener('close',()=>{
      if(document.fullscreenElement) document.exitFullscreen().catch(()=>{})
    })
  }
  stage.addEventListener('pointerdown',e=>{
    if(e.button!==0 || !e.isPrimary) return
    contact={id:e.pointerId,x:e.clientX,y:e.clientY,t:e.timeStamp}
    stage.setPointerCapture(e.pointerId)
  })
  stage.addEventListener('pointermove',e=>{
    if(e.pointerId!==contact?.id) return
    holder.style.transform='translateX('+(e.clientX-contact.x)+'px)'
  })
  function end(e) {
    if(e.pointerId!==contact?.id) return
    const dx=e.clientX-contact.x
    const dy=e.clientY-contact.y
    const dt=e.timeStamp-contact.t
    contact=null
    holder.style.transform=''
    if(e.type==='pointerup' && Math.abs(dx)>Math.abs(dy) &&
      (Math.abs(dx)>stage.clientWidth*.16 || (Math.abs(dx)>28 && Math.abs(dx)/dt>.35))) {
      show(index+(dx<0?1:-1))
    } else if(!reduced.matches && holder.animate) {
      holder.animate([{transform:'translateX('+dx+'px)'},{transform:'translateX(0)'}],{duration:170,easing:'ease-out'})
    }
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])stage.addEventListener(name,end)
}
const lightbox=document.querySelector('[data-lightbox]')
if(lightbox)startAlbum(lightbox)

