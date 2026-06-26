
(function(){
  const PASS='midktop';
  const gate=()=>document.getElementById('passwordGate');
  document.addEventListener('DOMContentLoaded',()=>{
    const g=gate();
    const form=document.getElementById('passwordForm');
    const input=document.getElementById('passwordInput');
    const err=document.getElementById('passwordError');
    if(!g||!form||!input)return;
    if(sessionStorage.getItem('midkflex_access')==='ok'){
      g.classList.add('hidden');
      document.body.classList.remove('locked');
      return;
    }
    document.body.classList.add('locked');
    setTimeout(()=>input.focus(),80);
    form.addEventListener('submit',(e)=>{
      e.preventDefault();
      if(input.value===PASS){
        sessionStorage.setItem('midkflex_access','ok');
        g.classList.add('hidden');
        document.body.classList.remove('locked');
      }else{
        err.textContent='Mot de passe incorrect.';
        input.value='';
        input.focus();
      }
    });
  });
})();

let catalogue=[];
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
const cats=()=>[...new Set(catalogue.map(f=>f.category||'Film'))].sort((a,b)=>a.localeCompare(b,'fr'));
function esc(s=''){return String(s).replace(/[&<>'"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]))}
function filmUrl(id){return `/film.html?id=${encodeURIComponent(id)}`}
function catUrl(c){return `/category.html?cat=${encodeURIComponent(c)}`}
function card(f){return `<a class="card" href="${filmUrl(f.id)}"><div class="poster"><img src="${esc(f.poster)}" alt="${esc(f.title)}" loading="lazy" referrerpolicy="no-referrer"></div>${f.recent?'<span class="badge">Récent</span>':''}<span class="playok">PLAY</span><div class="info"><div class="meta"><span>${esc(f.year||'')}</span>${f.category?`<span>· ${esc(f.category)}</span>`:''}</div><div class="title">${esc(f.title)}</div></div></a>`}
function buildNav(){const nav=$('#nav'); if(!nav)return; nav.innerHTML='<a href="/">Accueil</a><a href="/#catalogue">Catalogue</a>'+cats().slice(0,9).map(c=>`<a href="${catUrl(c)}">${esc(c)}</a>`).join(''); const btn=$('#menuBtn'); if(btn) btn.onclick=()=>nav.classList.toggle('open')}
function renderHome(){const grid=$('#grid'); if(!grid)return; const recent=$('#recentRail'); const sel=$('#categorySelect'); const search=$('#search'); const count=$('#count'); cats().forEach(c=>sel.insertAdjacentHTML('beforeend',`<option>${esc(c)}</option>`)); function apply(){const q=(search.value||'').toLowerCase().trim(); const c=sel.value; const list=catalogue.filter(f=>(c==='all'||f.category===c)&&(!q||f.title.toLowerCase().includes(q)||String(f.year||'').includes(q)||String(f.category||'').toLowerCase().includes(q))); grid.innerHTML=list.map(card).join('')||'<p class="notice">Aucun résultat.</p>'; count.textContent=`${list.length} film(s) affiché(s) · mode soutenance actif`;} recent.innerHTML=catalogue.filter(f=>f.recent).slice(0,18).map(card).join(''); search.oninput=apply; sel.onchange=apply; apply();}
function renderFilm(){const root=$('#filmPage'); if(!root)return; const id=new URLSearchParams(location.search).get('id'); const f=catalogue.find(x=>x.id===id)||catalogue[0]; if(!f){root.innerHTML='<p class="notice">Film introuvable.</p>';return} document.title=`${f.title} - MIDK Flex`; const demoVideo='https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4'; const player=f.iframe?`<div class="player"><iframe src="${esc(f.iframe)}" allowfullscreen webkitallowfullscreen referrerpolicy="origin"></iframe></div>`:`<div class="player"><video controls preload="metadata" poster="${esc(f.poster)}"><source src="${demoVideo}" type="video/mp4">Votre navigateur ne supporte pas la vidéo HTML5.</video></div>`; root.innerHTML=`<section class="filmLayout"><div>${player}<div class="notice">${f.iframe?'Lecteur intégré depuis les liens iframe fournis.':'Mode soutenance : lecteur vidéo de démonstration activé pour garantir une lecture sans erreur.'}</div></div><aside class="filmSide"><img src="${esc(f.poster)}" alt="${esc(f.title)}" referrerpolicy="no-referrer"><h1>${esc(f.title)}</h1><p><b>${esc(f.year||'')}</b> · ${esc(f.category||'Film')}</p><p>${esc(f.synopsis||'Synopsis non fourni dans le fichier source.')}</p><div class="btns"><a class="btn primary" href="${esc(f.source)}" target="_blank" rel="noopener noreferrer">Ouvrir source</a><a class="btn" href="/">Accueil</a></div></aside></section><section class="section"><div class="sectionHead"><h2>Films similaires</h2><a href="${catUrl(f.category||'Film')}">${esc(f.category||'Film')}</a></div><div class="rail">${catalogue.filter(x=>x.id!==f.id&&x.category===f.category).slice(0,12).map(card).join('')}</div></section>`}
function renderCategory(){const grid=$('#categoryGrid'); if(!grid)return; const c=new URLSearchParams(location.search).get('cat')||'Film'; $('#categoryTitle').textContent=c; document.title=`${c} - MIDK Flex`; const list=catalogue.filter(f=>f.category===c); grid.innerHTML=list.map(card).join('')||'<p class="notice">Aucun film dans cette catégorie.</p>'}
fetch('/data/catalogue.json').then(r=>r.json()).then(data=>{catalogue=data;buildNav();renderHome();renderFilm();renderCategory();}).catch(()=>{document.body.insertAdjacentHTML('beforeend','<p class="notice">Erreur chargement catalogue.</p>')});
