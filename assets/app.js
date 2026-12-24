(function(){
  'use strict';
  var d=document, $=function(s,c){return (c||d).querySelector(s)}, $$=function(s,c){return Array.prototype.slice.call((c||d).querySelectorAll(s))};

  /* шапка */
  var hdr=$('#hdr');
  function onScroll(){ if(hdr) hdr.classList.toggle('is-scrolled', window.scrollY>8); }
  window.addEventListener('scroll', onScroll, {passive:true}); onScroll();

  /* мобильное меню */
  var sheet=$('#sheet'), burger=$('#burger');
  function setSheet(open){
    if(!sheet) return;
    sheet.classList.toggle('open',open);
    sheet.setAttribute('aria-hidden',String(!open));
    burger.setAttribute('aria-expanded',String(open));
    burger.setAttribute('aria-label',open?'Закрыть меню':'Открыть меню');
    d.body.style.overflow=open?'hidden':'';
    if(open) sheet.inert=false; else sheet.inert=true;
  }
  if(sheet){ sheet.inert=true; }
  if(burger) burger.addEventListener('click',function(){ setSheet(!sheet.classList.contains('open')); });
  $$('#sheet a').forEach(function(a){ a.addEventListener('click',function(){ setSheet(false); }); });
  window.addEventListener('resize',function(){ if(window.innerWidth>1180 && sheet && sheet.classList.contains('open')) setSheet(false); });

  /* модальное окно */
  var modal=$('#leadModal');
  $$('[data-open]').forEach(function(b){
    b.addEventListener('click',function(e){
      if(!modal || typeof modal.showModal!=='function') return;
      e.preventDefault(); setSheet(false); modal.showModal();
    });
  });
  if(modal){
    $('.modal__x',modal).addEventListener('click',function(){ modal.close(); });
    modal.addEventListener('click',function(e){ if(e.target===modal) modal.close(); });
  }
  d.addEventListener('keydown',function(e){ if(e.key==='Escape' && sheet && sheet.classList.contains('open')) setSheet(false); });

  /* появление */
  var items=$$('.reveal');
  if('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches){
    var io=new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } }); },{rootMargin:'0px 0px -6% 0px',threshold:.06});
    items.forEach(function(el){ io.observe(el); });
  } else items.forEach(function(el){ el.classList.add('in'); });

  /* до / после */
  $$('.cmp').forEach(function(c){
    var r=$('.cmp__range',c); if(!r) return;
    var sync=function(){ c.style.setProperty('--x', r.value+'%'); };
    r.addEventListener('input',sync); sync();
  });

  /* формы */
  function validPhone(v){ return v.replace(/\D/g,'').length>=10; }
  $$('form.lead').forEach(function(f){
    var phone=$('input[type=tel]',f), consent=$('input[type=checkbox]',f), cl=consent.closest('.consent');
    phone.addEventListener('input',function(){ if(validPhone(phone.value)) phone.removeAttribute('aria-invalid'); });
    consent.addEventListener('change',function(){ cl.classList.toggle('is-invalid',!consent.checked); });
    f.addEventListener('submit',function(e){
      e.preventDefault();
      if(!validPhone(phone.value)){ phone.setAttribute('aria-invalid','true'); phone.focus(); return; }
      if(!consent.checked){ cl.classList.add('is-invalid'); consent.focus(); return; }
      f.hidden=true;
      var ok=f.parentNode.querySelector('.form__ok'); if(ok){ ok.classList.add('show'); ok.focus && ok.focus(); }
    });
    var fi=$('input[type=file]',f), dl=$('.drop__files',f), drop=$('.drop',f);
    if(fi){
      fi.addEventListener('change',function(){
        var files=Array.prototype.slice.call(fi.files||[]);
        dl.hidden=!files.length;
        dl.textContent=files.map(function(x){ return '· '+x.name+' ('+Math.round(x.size/1024)+' КБ)'; }).join('\n');
      });
      ['dragenter','dragover'].forEach(function(ev){ drop.addEventListener(ev,function(e){ e.preventDefault(); drop.classList.add('is-over'); }); });
      ['dragleave','drop'].forEach(function(ev){ drop.addEventListener(ev,function(e){ e.preventDefault(); drop.classList.remove('is-over'); }); });
      drop.addEventListener('drop',function(e){ if(e.dataTransfer && e.dataTransfer.files.length){ fi.files=e.dataTransfer.files; fi.dispatchEvent(new Event('change')); } });
    }
  });

  /* оглавление */
  var toc=$$('.toc a');
  if(toc.length){
    var secs=toc.map(function(a){ return d.getElementById(a.getAttribute('href').slice(1)); });
    var raf=0;
    var upd=function(){ raf=0; var y=window.innerHeight*0.32, cur=-1;
      secs.forEach(function(s,i){ if(s && s.getBoundingClientRect().top<=y) cur=i; });
      toc.forEach(function(a,i){ a.classList.toggle('on',i===cur); }); };
    window.addEventListener('scroll',function(){ if(!raf) raf=requestAnimationFrame(upd); },{passive:true}); upd();
  }

  /* галерея */
  var gal=$('#gal');
  if(gal){
    var step=function(){ var c=$('.wfig',gal); return c? c.getBoundingClientRect().width+24 : 400; };
    $('#galPrev').addEventListener('click',function(){ gal.scrollBy({left:-step(),behavior:'smooth'}); });
    $('#galNext').addEventListener('click',function(){ gal.scrollBy({left:step(),behavior:'smooth'}); });
  }

  /* таймер акции: до конца месяца */
  var tm=$('#timer');
  if(tm){
    var c={d:$('[data-t=d]',tm),h:$('[data-t=h]',tm),m:$('[data-t=m]',tm),s:$('[data-t=s]',tm)};
    var pad=function(v){ return String(v).padStart(2,'0'); };
    var tick=function(){ var n=new Date(), end=new Date(n.getFullYear(),n.getMonth()+1,1), s=Math.max(0,Math.floor((end-n)/1000));
      c.d.textContent=pad(Math.floor(s/86400)); c.h.textContent=pad(Math.floor(s%86400/3600)); c.m.textContent=pad(Math.floor(s%3600/60)); c.s.textContent=pad(s%60); };
    tick(); setInterval(tick,1000);
  }

  /* поиск по каталогу */
  var q=$('#catSearch');
  if(q){
    var groups=$$('.cgroup'), empty=$('#catEmpty');
    q.addEventListener('input',function(){
      var v=q.value.trim().toLowerCase(), any=false;
      groups.forEach(function(g){
        var n=0;
        $$('li',g).forEach(function(li){ var hit=!v || li.textContent.toLowerCase().indexOf(v)>-1; li.hidden=!hit; if(hit) n++; });
        g.hidden=!n; if(n) any=true;
      });
      empty.style.display=any?'none':'block';
    });
  }

  /* фильтр работ */
  var wf=$$('.wfilter button');
  if(wf.length){
    var cards=$$('.wgrid > article');
    wf.forEach(function(b){ b.addEventListener('click',function(){
      wf.forEach(function(x){ x.setAttribute('aria-pressed',String(x===b)); });
      var g=b.getAttribute('data-g');
      cards.forEach(function(c){ c.hidden = g!=='all' && c.getAttribute('data-g')!==g; });
    }); });
  }

  /* уведомление о cookie */
  var ck=$('#ck');
  if(ck){
    var seen=false; try{ seen=localStorage.getItem('anis-cookie')==='1'; }catch(e){}
    ck.hidden=seen;
    /* пока плашка видна, под подвалом есть место, чтобы она не закрывала ссылки */
    var ftr=$('.ftr'), room=function(){
      ftr.style.paddingBottom='';
      if(ck.hidden) return;
      var r=ck.getBoundingClientRect(), bar=parseFloat(getComputedStyle(document.body).paddingBottom)||0;
      ftr.style.paddingBottom=Math.max(parseFloat(getComputedStyle(ftr).paddingBottom)||0, Math.ceil(innerHeight-r.top-bar+16))+'px';
    };
    room(); addEventListener('resize',room);
    $('#ckOk').addEventListener('click',function(){ ck.hidden=true; room(); try{ localStorage.setItem('anis-cookie','1'); }catch(e){} });
  }
})();
