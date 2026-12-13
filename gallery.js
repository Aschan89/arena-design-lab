'use strict';
const el = id => document.getElementById(id);
const set = (id,value) => { el(id).textContent = value; };
const pad = n => String(n).padStart(2,'0');
const detail = el('detail'), pan = el('pan'), large = el('large'), shot = el('shot');
const buttons = document.querySelectorAll('[data-device]');
const defaultDevice = matchMedia('(max-width: 650px), (pointer: coarse) and (max-width: 1000px)').matches ? 'mobile' : 'desktop';
let items = [], current, device;

el('rules').onclick = () => el('brief').showModal();
el('index').onclick = () => el('browse').showModal();
for (const modal of document.querySelectorAll('dialog')) {
  modal.querySelector('.dismiss').onclick = () => modal.close();
  modal.onclick = event => {
    const {left,right,top,bottom} = modal.getBoundingClientRect();
    if (event.target === modal && (event.clientX<left || event.clientX>right || event.clientY<top || event.clientY>bottom)) modal.close();
  };
}

function select(n,screen=device) {
  const pos = (n+items.length)%items.length;
  const route = '#' + pad(pos+1) + '/' + screen;
  if (location.hash !== route) location.hash = route;
  else render();
}

function render() {
  const match = location.hash.match(/^#(\d{1,2})(?:\/(desktop|mobile))?$/);
  current = match && +match[1]>0 && +match[1]<=items.length ? Number(match[1])-1 : 0;
  device = match?.[2] || defaultDevice;
  const item = items[current];
  for (const id of ['title','mode','summary','style','ui']) set(id,item[id]);
  document.title = item.title + ' · Arena Studies';
  set('number','Concept ' + pad(current+1));
  set('position',pad(current+1)+' / '+pad(items.length));
  shot.alt = item.title + ', ' + device + ' concept. ' + item.summary;
  shot.src = item[device];
  buttons.forEach(b => b.setAttribute('aria-pressed',String(b.dataset.device===device)));
  document.querySelectorAll('.thumb').forEach(b=>b.setAttribute('aria-current',String(+b.dataset.i===current)));
  if (detail.open) showLarge();
}
shot.onload = () => shot.closest('.viewer').classList.toggle('portrait',shot.naturalHeight>shot.naturalWidth);
function makeThumb(item,i,full) {
  const thumb = document.createElement('button');
  thumb.className = 'thumb';
  thumb.dataset.i = i;
  thumb.title = item.title;
  thumb.setAttribute('aria-label',pad(i+1)+' '+item.title);
  const number = document.createElement('span');
  number.textContent = pad(i+1);
  const image = new Image();
  image.src = item.desktop;
  image.alt = '';
  thumb.append(image,number);
  if (full) {
    const title = document.createElement('b');
    title.textContent = item.title;
    thumb.append(title);
  }
  thumb.onclick = () => {
    if (full) el('browse').close();
    select(i);
    if (el('gallery').getBoundingClientRect().top < 0) window.scrollTo(0,0);
  };
  return thumb;
}
function resetZoom() {
  pan.classList.remove('zoomed');
  set('zoom','Zoom in');
  pan.scrollTo(0,0);
}
function showLarge() {
  resetZoom();
  set('caption', items[current].title + ' · ' + (device==='desktop' ? 'Desktop' : 'Mobile'));
  set('other',device==='desktop' ? 'Mobile' : 'Desktop');
  large.alt = shot.alt;
  large.src = items[current][device];
}
function toggleZoom(event) {
  if (pan.classList.contains('zoomed')) return resetZoom();
  if (!large.naturalWidth) return;
  const w = pan.clientWidth, h = pan.clientHeight, ratio = large.naturalWidth/large.naturalHeight;
  const visible = Math.min(w,h*ratio);
  const x = event.target===large ? (event.offsetX-w/2)/visible + .5 : .5;
  const y = event.target===large ? (event.offsetY-h/2)*ratio/visible + .5 : .5;
  const width = Math.max(visible*2,Math.min(large.naturalWidth,visible*4));
  pan.style.setProperty('--zoom-width',width+'px');
  pan.classList.add('zoomed');
  set('zoom','Fit');
  pan.scrollTo(x*width - w/2, y*width/ratio - h/2);
}
el('frame').onclick = el('expand').onclick = () => { detail.showModal(); showLarge(); };
el('zoom').onclick = large.onclick = toggleZoom;
el('other').onclick = () => select(current,device==='desktop'?'mobile':'desktop');
document.querySelector('.prev').onclick = () => select(current-1);
document.querySelector('.next').onclick = () => select(current+1);
buttons.forEach(b => b.onclick = () => select(current,b.dataset.device));
document.addEventListener('keydown',e => {
  if (!items.length || e.altKey || e.ctrlKey || e.metaKey || el('brief').open || el('browse').open) return;
  if (e.key==='ArrowLeft' || e.key==='ArrowRight') {
    if (detail.open && pan.classList.contains('zoomed')) return;
    e.preventDefault();
    select(current + (e.key==='ArrowLeft' ? -1 : 1));
  }
  if (e.key.toLowerCase()==='d') select(current,'desktop');
  if (e.key.toLowerCase()==='m') select(current,'mobile');
});

async function start() {
  const offline = JSON.parse(el('offline').textContent);
  if (location.protocol==='file:' && offline.length) items = offline;
  else {
    try {
      items = (await Promise.all(['a.json','b.json'].map(async file => {
        const response = await fetch('./'+file);
        if (!response.ok) throw Error('Could not load '+file);
        return response.json();
      }))).flat();
    } catch (error) {
      if (!offline.length) throw error;
      items = offline;
    }
  }
  if (!items.length) throw Error('No designs');
  items.forEach((item,i)=>{
    el('reel').append(makeThumb(item,i,false));
    el('catalog').append(makeThumb(item,i,true));
  });
  render();
  window.addEventListener('hashchange',render);
  el('status').hidden = true;
  el('index').disabled = false;
  el('gallery').hidden = false;
}
start().catch(error=>{
  console.error(error);
  set('status','Could not load the gallery. Please reload the page or open the complete, extracted folder.');
});
