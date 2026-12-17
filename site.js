'use strict';
const $ = selector => document.querySelector(selector);
const sky = $('#sky');
const clip = $('#clip');
const format = sky.canPlayType('video/mp4; codecs="avc1.640028"') ? '.mp4' : '.webm';
const screenBox = $('#screen');
const play = $('#play');
const seek = $('#seek');
const elapsed = $('#elapsed');
const duration = $('#duration');
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const dataSaver = navigator.connection?.saveData;
let animated = !reduce.matches && !dataSaver;
const orb = $('#orb-film');
const orbButton = $('#orb-play');
let visibleOrb = false;
let runOrb = animated;
let runDemo = animated;
let index = 0;
let visibleSky = false;
let visibleDemo = false;

const demos = [
  ['cinema','Cinema','“How long until we get there?”','Watch the speedometer sweep around the Galaxy. Your next turn and music stay in view while AURA answers.'],
  ['phone','Phone','“What’s on today?”','A morning meeting and dinner plans appear on a timeline. Open the app menu to see what else you can do.'],
  ['voice','Home','“Dim the den lamp to 60%.”','AURA checks the connected light and confirms the change in the conversation.'],
  ['answer','Energy','“How much power did we use?”','AURA compares household demand with rooftop solar on a chart and explains the evening peak.'],
  ['car','Navigation','“When do I turn?”','Follow the route to Harbour Road, check the next turn and see an incoming call on the dashboard.'],
  ['approval','Approvals','“What will this delete?”','Read the impact before you decide. For an irreversible change, AURA waits for you to hold the confirmation button.'],
  ['setup','Connections','“Can I connect my apps?”','Search for a calendar or find Zapier. You choose which services to sign in to and what to share.'],
  ['board','Activity','“What ran today?”','See which models handled your requests, when tasks ran and how long the replies took.'],
  ['core','Listening','“Did you hear me?”','Watch the Galaxy change shape as AURA listens, thinks and speaks.'],
  ['themes','Appearance','“Can I change the look?”','Preview the Aurora, Bonsai and Black hole cores in the same space where you talk to AURA.']
];
const context = {
  cinema:'In Cinema, open Widgets and tap the core to move the speedometer onto it.',
  phone:'Uses a connected calendar on the phone.',
  voice:'Requires a compatible light connected to AURA.',
  answer:'Uses readings from a home energy meter and solar inverter.',
  car:'Uses a compatible car display with a route in progress.',
  approval:'The example shows a request to remove old backups.',
  setup:'You sign in with the service and choose what to share.',
  board:'The activity view reflects the models and tools in use.',
  core:'The same core responds to different stages of a conversation.',
  themes:'You can try a look before applying it.'
};
document.querySelectorAll('[data-scene]').forEach(link => {
  link.addEventListener('click', () => {
    const i = demos.findIndex(([key])=>key===link.dataset.scene);
    if (i>=0) choose(i);
  });
});
const pad = n => String(n).padStart(2,'0');
function icon(button, playing, label) {
  button.setAttribute('aria-label', (playing ? 'Pause ' : 'Play ') + label);
  button.querySelector('use').setAttribute('href',playing ? '#pause' : '#triangle');
}
function playback() {
  const pageOpen = !document.hidden && !$('#detail').open;
  document.documentElement.classList.toggle('still', !animated);
  if (visibleSky && animated && pageOpen) {
    if (!sky.hasAttribute('src')) sky.src = (matchMedia('(max-width: 760px)').matches ? 'media/compact' : 'media/spiral') + format + '?v=2';
    sky.play().catch(error => {
      if (error.name !== 'AbortError') {
        animated = false;
        icon($('#motion'),false,'animation');
      }
    });
  } else sky.pause();
  icon($('#motion'),animated,'animation');
  if (runDemo && visibleDemo && pageOpen) {
    if (!clip.hasAttribute('src')) clip.src = 'media/' + demos[index][0] + format + '?v=3';
    clip.play().catch(error => {
      if (error.name !== 'AbortError') icon(play,false,'demo');
    });
  } else clip.pause();
  if (runOrb && visibleOrb && pageOpen) {
    if (!orb.hasAttribute('src')) orb.src = 'media/orb' + format;
    orb.play().catch(error => {
      if (error.name !== 'AbortError') icon(orbButton,false,'phone preview');
    });
  } else orb.pause();
}
// Let the browser size this row to the longest translation at the current width.
const descriptions = $('.descriptions');
for (const [file,,heading,description] of demos) {
  const sample = $('#description').cloneNode(true);
  sample.removeAttribute('id');
  sample.removeAttribute('aria-live');
  sample.setAttribute('aria-hidden','true');
  sample.querySelector('h3').textContent = heading;
  sample.querySelector('p').textContent = description;
  sample.querySelector('.needs').textContent = context[file];
  descriptions.append(sample);
}
function choose(i) {
  index = (i + demos.length) % demos.length;
  const [file,,heading,description] = demos[index];
  $('#number').textContent = pad(index+1)+' / '+demos.length;
  $('#description h3').textContent = heading;
  $('#description p').textContent = description;
  $('#description .needs').textContent = context[file];
  Array.from($('.chooser').children).forEach((tab,j) => tab.setAttribute('aria-pressed', j===index));
  clip.pause();
  clip.removeAttribute('src');
  clip.poster = 'media/'+file+'.jpg?v=3';
  clip.load();
  refreshTime(0,0);
  screenBox.classList.toggle('portrait',file==='phone');
  playback();
}
demos.forEach(([,name],i) => {
  const tab = document.createElement('button');
  tab.textContent = name;
  tab.onclick = () => choose(i);
  $('.chooser').append(tab);
});
$('.prev').onclick = () => choose(index-1);
$('.next').onclick = () => choose(index+1);
$('.show').addEventListener('keydown',event=>{
  if (event.altKey || event.ctrlKey || event.metaKey || event.target === seek || !['ArrowLeft','ArrowRight'].includes(event.key)) return;
  event.preventDefault();
  choose(index+(event.key==='ArrowRight'?1:-1));
  if (event.target.closest('.chooser')) $('.chooser').children[index].focus();
});
let touch;
screenBox.ontouchstart = event => {
  touch = event.touches.length === 1 && event.target === clip ? event.touches[0] : null;
};
screenBox.ontouchcancel = () => { touch = null; };
screenBox.ontouchend = event => {
  if (!touch) return;
  const dx = event.changedTouches[0].clientX - touch.clientX;
  const dy = event.changedTouches[0].clientY - touch.clientY;
  if (Math.abs(dx)>60 && Math.abs(dx)>2*Math.abs(dy)) choose(index+(dx<0?1:-1));
  touch = null;
};
orbButton.onclick = () => { runOrb = orb.paused; playback(); };
orb.onplay = () => icon(orbButton,true,'phone preview');
orb.onpause = () => icon(orbButton,false,'phone preview');
play.onclick = () => { runDemo = clip.paused; playback(); };
clip.onplay = () => icon(play,true,'demo');
clip.onpause = () => icon(play,false,'demo');
function timeLabel(seconds) {
  return Math.floor(seconds / 60) + ':' + pad(Math.floor(seconds % 60));
}
function refreshTime(at, end) {
  const ready = Number.isFinite(end) && end > 0;
  seek.disabled = !ready;
  seek.max = ready ? end : 1;
  seek.value = ready ? at : 0;
  seek.style.setProperty('--played', (ready ? 100*at/end : 0) + '%');
  elapsed.textContent = timeLabel(at);
  duration.textContent = ready ? ' / ' + timeLabel(end) : '';
  seek.setAttribute('aria-valuetext',ready ? timeLabel(at)+' of '+timeLabel(end) : 'Press play to load the recording');
}
clip.onloadedmetadata = clip.ontimeupdate = () => refreshTime(clip.currentTime,clip.duration);
seek.oninput = () => {
  if (!Number.isFinite(clip.duration)) return;
  clip.currentTime = Math.min(seek.valueAsNumber, clip.duration);
  refreshTime(clip.currentTime,clip.duration);
};
const full = $('#full');
function fullLabel() {
  full.setAttribute('aria-label', document.fullscreenElement || screenBox.classList.contains('expanded') ? 'Exit fullscreen' : 'View fullscreen');
}
full.onclick = async () => {
  if (document.fullscreenElement) return document.exitFullscreen();
  if (!screenBox.classList.contains('expanded') && screenBox.requestFullscreen) {
    try { await screenBox.requestFullscreen(); return; } catch {}
  }
  screenBox.classList.toggle('expanded');
  fullLabel();
};
document.addEventListener('fullscreenchange',fullLabel);
document.addEventListener('keydown',e=>{
  if (e.key==='Escape') { screenBox.classList.remove('expanded'); fullLabel(); }
});
$('#motion').onclick = () => {
  motionAllowed = animated = !animated;
  if (!animated) { running = false; film.pause(); }
  runOrb = runDemo = animated; playback();
};
reduce.addEventListener('change',()=>{ animated = !reduce.matches && !dataSaver; runOrb = runDemo = animated; playback(); });
document.addEventListener('visibilitychange',playback);
const watch = new IntersectionObserver(entries => {
  for (const item of entries) {
    if (item.target === sky) visibleSky = item.isIntersecting;
    else if (item.target === orb) visibleOrb = item.isIntersecting;
    else if (item.target === screenBox) visibleDemo = item.isIntersecting;
    else if (item.isIntersecting) {
      item.target.classList.add('enter');
      watch.unobserve(item.target);
    }
  }
  playback();
});
[sky,screenBox,orb,...document.querySelectorAll('.chapter')].forEach(el=>watch.observe(el));
choose(0);
window.addEventListener('hashchange', () => {
  if (location.hash === '#cinema' && index !== 0) choose(0);
});

const designs = ['Galaxy','Black hole','Bonsai','Aurora','Reactor','Geode','Möbius','Ferrofluid','Orrery','Storm','Hourglass','Ink','Medusa','Mycelium','Lantern','Chladni plate','Forge','Mercury'];
const detail = $('#detail');
const dock = $('#dock');
const inspector = $('#inspector');
const film = $('#core-film');
const motion = $('#core-play');
const gallery = $('#gallery');
const phases = [...$('#phases').children];
const timings = [0,1.5,3.1,4.3,185/30];
const slug = name => name.toLowerCase().replace('ö','o').replace(' ','-');
let selected = 0;
let running = false;
let seekTo = null;
let inView = false;
let motionAllowed = animated;
let heldPhase = null;
function updatePlayLabel() {
  const playing = !film.paused && running;
  const label = playing ? 'Pause' : heldPhase !== null || film.currentTime>0 ? 'Resume' : 'Play';
  motion.querySelector('span').textContent = label;
  motion.querySelector('use').setAttribute('href',playing ? '#pause' : '#triangle');
  motion.setAttribute('aria-label',label+' core preview');
}
function stopFilm() {
  running = false;
  seekTo = null;
  film.pause();
  film.removeAttribute('src');
  film.load();
  inspector.classList.remove('started');
  updatePlayLabel();
}
function markPhase() {
  const at = seekTo ?? film.currentTime;
  const phase = timings.findLastIndex(t=>at>=t);
  const active = heldPhase ?? (phase===4 ? 0 : Math.max(phase,0));
  phases.forEach((button,i)=>button.setAttribute('aria-pressed',i===active));
}
function playCore() {
  if ((!detail.open && !inView) || document.hidden || (!running && seekTo === null)) return;
  if (!film.hasAttribute('src')) film.src = 'cores/'+slug(designs[selected])+format+'?v=3';
  if (running) film.play().catch(error=>{
    if (error.name !== 'AbortError') {
      running = false;
      updatePlayLabel();
    }
  });
}
function selectCore(i, play = motionAllowed && animated) {
  selected = (i+designs.length)%designs.length;
  const name = designs[selected];
  Array.from(gallery.children).forEach((button,j)=>{
    button.setAttribute('aria-pressed',j===selected);
    button.tabIndex = j===selected ? 0 : -1;
  });
  stopFilm();
  const still = gallery.children[selected].querySelector('img').cloneNode();
  still.id = 'large';
  still.loading = 'eager';
  $('#large').replaceWith(still);
  $('#chosen').textContent = name;
  $('#core-count').textContent = pad(selected+1)+' / '+designs.length;
  phases.forEach((button,j)=>button.setAttribute('aria-pressed',j===0));
  if (heldPhase !== null) showMoment(heldPhase);
  else {
    running = play;
    playCore();
  }
}
designs.forEach((name,i)=>{
  const item = document.createElement('button');
  const art = new Image(288,288);
  art.src = 'cores/'+slug(name)+'.webp?v=3';
  art.loading = 'lazy';
  art.alt = '';
  item.append(art,name);
  item.setAttribute('aria-controls','inspector');
  item.onclick = () => selectCore(i);
  gallery.append(item);
});
selectCore(0);
new IntersectionObserver(([entry])=>{
  inView = entry.isIntersecting;
  if (detail.open) return;
  if (inView) playCore();
  else film.pause();
}).observe(dock);
function showMoment(i) {
  heldPhase = i;
  seekTo = timings[i] + .43;
  running = false;
  film.pause();
  updatePlayLabel();
  markPhase();
  playCore();
  if (film.readyState>=1) moveToMoment();
  else if (film.hasAttribute('src')) film.load();
}
function moveToMoment() {
  if (seekTo === null) return;
  film.currentTime = seekTo;
  markPhase();
  seekTo = null;
}
film.onloadedmetadata = moveToMoment;
film.onplaying = film.onseeked = () => {
  if (film.readyState>=2) inspector.classList.add('started');
  markPhase();
};
film.ontimeupdate = markPhase;
film.onplay = film.onpause = updatePlayLabel;
film.onerror = () => {
  running = false;
  inspector.classList.remove('started');
  updatePlayLabel();
};
phases.forEach((button,i)=>button.onclick=()=>showMoment(i));
motion.onclick = () => {
  motionAllowed = running = film.paused;
  if (running) {
    heldPhase = null;
    if (film.ended) film.currentTime = 0;
    playCore();
  } else film.pause();
  updatePlayLabel();
};
$('#earlier').onclick=()=>selectCore(selected-1);
$('#later').onclick=()=>selectCore(selected+1);
$('#cores').addEventListener('keydown',event=>{
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  const tile = gallery.contains(event.target);
  let delta = {ArrowRight:1,ArrowLeft:-1}[event.key];
  if (tile && ['ArrowDown','ArrowUp'].includes(event.key)) {
    const columns = getComputedStyle(gallery).gridTemplateColumns.split(' ').length;
    delta = event.key==='ArrowDown' ? columns : -columns;
    if (selected+delta<0 || selected+delta>=designs.length) return;
  }
  if (!delta) return;
  event.preventDefault();
  const phase = phases.indexOf(event.target);
  if (phase>=0) {
    const i = (phase+delta+phases.length)%phases.length;
    phases[i].focus();
    showMoment(i);
  } else {
    selectCore(selected+delta);
    if (tile) gallery.children[selected].focus();
  }
});
// Keep a single selection and player in both views. Older browsers may
// pause playback when reparenting, so resume from the same position.
function placeViewer(parent) {
  if (parent.moveBefore) parent.moveBefore(inspector,null);
  else parent.append(inspector);
}
$('#preview').onclick = () => {
  dock.style.height = dock.offsetHeight+'px';
  placeViewer(detail);
  detail.showModal();
  $('#close').focus({preventScroll:true});
  playback();
  if (!film.hasAttribute('src') && animated && motionAllowed) running = true;
  playCore();
};
detail.onclick = event => {
  if (event.target!==detail) return;
  const rect=detail.getBoundingClientRect();
  if (event.clientX<rect.left || event.clientX>rect.right || event.clientY<rect.top || event.clientY>rect.bottom) detail.close();
};
detail.onclose = () => {
  placeViewer(dock);
  dock.style.height = '';
  $('#preview').focus({preventScroll:true});
  playback();
  if (inView) playCore();
  else film.pause();
};
document.addEventListener('visibilitychange',()=>{
  if (document.hidden) film.pause();
  else playCore();
});
reduce.addEventListener('change',()=>{
  motionAllowed = animated;
  if (reduce.matches) {
    running = false;
    film.pause();
  }
});
$('#close').onclick = () => detail.close();

// Paint a still sky behind the film once per viewport size.
const dust = $('#dust');
function paint() {
  const w = dust.clientWidth, h = dust.clientHeight;
  const dpr = Math.min(devicePixelRatio,2,2400/w);
  const ctx = dust.getContext('2d');
  if (!ctx) return;
  dust.width = w*dpr;
  dust.height = h*dpr;
  ctx.scale(dpr,dpr);
  let seed = 59271;
  const random = () => (seed=seed*16807%2147483647) / 2147483647;
  const count = Math.min(12500,w*h/120);
  ctx.globalCompositeOperation = 'lighter';
  const small = w<=760;
  const x = w*(small ? .5 : .73), y = h*(small ? .31 : .49);
  const size = Math.min(1200,small?w*1.16:w*.72);
  for (let i=0;i<count;i++) {
    const u = random()*w, v = random()*h;
    const field = (v-y + (u-x)*.39)/size;
    const fraction = Math.exp(-45*field*field);
    const r = Math.pow(random(),6);
    ctx.globalAlpha = (.065+.38*r)*(.34+random()+fraction*.42);
    ctx.fillStyle = i%4===0?'#ffd6c4':'#ccd2ff';
    ctx.fillRect(u,v,.4+r,.4+r);
    if (r>.985 && i%3===0) {
      ctx.globalAlpha = .25;
      const flare = ctx.createRadialGradient(u,v,0,u,v,9);
      flare.addColorStop(0,'#d5c5fe');
      flare.addColorStop(1,'transparent');
      ctx.fillStyle=flare;
      ctx.fillRect(u-9,v-9,18,18);
      ctx.fillStyle='#faf6ff';
      ctx.fillRect(u-4,v,9,1);
      ctx.fillRect(u,v-4,1,9);
    }
  }
  ctx.translate(x,y);
  ctx.rotate(-.39);
  for (let i=0;i<1150;i++) {
    const a=(random()+random()-1)*.68;
    const b=(random()+random()+random()-1.5)*.16;
    const u=a*size, v=(b+.04*Math.sin(11*a))*size;
    const r=(.016+random()*.115)*size;
    const gas=ctx.createRadialGradient(u,v,0,u,v,r);
    gas.addColorStop(0,a<0?'#d872aa':'#807be1');
    gas.addColorStop(1,'transparent');
    ctx.globalAlpha=.002+random()*.009;
    ctx.fillStyle=gas;
    ctx.fillRect(u-r,v-r,2*r,2*r);
  }
}
paint();
let timer;
window.addEventListener('resize',()=>{
  clearTimeout(timer);
  timer=setTimeout(paint,180);
});

const share = $('#share');
const shareUrl = $('link[rel="canonical"]').href;
const help = $('.share-help');
let shareTimer;
share.hidden = false;
share.onclick = async () => {
  clearTimeout(shareTimer);
  $('#share span').textContent = 'Share';
  $('#share-state').textContent = '';
  help.hidden = true;
  if (navigator.share) {
    try {
      await navigator.share({title:document.title, url:shareUrl});
      return;
    } catch (error) {
      if (error.name === 'AbortError') return;
    }
  }
  try {
    await navigator.clipboard.writeText(shareUrl);
    $('#share span').textContent = 'Copied';
    $('#share-state').textContent = 'Link copied';
    shareTimer = setTimeout(() => {
      $('#share span').textContent = 'Share';
      $('#share-state').textContent = '';
    },2200);
  } catch {
    help.hidden = false;
    const field = help.querySelector('input');
    field.value = shareUrl;
    field.focus();
    field.select();
  }
};
