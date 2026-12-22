var CONSENT={"title": "Consentimento de medição", "text": "Você aceita cookies de medição? O site funciona igual se recusar.", "yes": "Aceitar", "no": "Recusar"};
(function(){
'use strict';
/* Medición preparada y apagada: completar solo con un ID real (GTM-XXXXXXX). */
var GTM_ID = '';
window.dataLayer = window.dataLayer || [];
function track(name, data){ var o={event:name}; for(var k in (data||{})) o[k]=data[k]; window.dataLayer.push(o); }
function each(sel, fn){ Array.prototype.forEach.call(document.querySelectorAll(sel), fn); }
var store = { get:function(k){ try{return window.localStorage.getItem(k)}catch(e){return null} }, set:function(k,v){ try{window.localStorage.setItem(k,v);return true}catch(e){return false} }, del:function(k){ try{window.localStorage.removeItem(k)}catch(e){} } };
var framed; try{ framed = window.self !== window.top; }catch(e){ framed = true; }

var mb = document.querySelector('.menu-btn'), menu = document.getElementById('menu');
if(mb && menu){
  mb.addEventListener('click', function(){ var o = mb.getAttribute('aria-expanded')!=='true'; mb.setAttribute('aria-expanded', String(o)); menu.classList.toggle('open', o); });
  document.addEventListener('keydown', function(e){ if(e.key==='Escape' && menu.classList.contains('open')){ menu.classList.remove('open'); mb.setAttribute('aria-expanded','false'); mb.focus(); } });
}
each('[data-cta]', function(a){ a.addEventListener('click', function(){ track('cta_click', {cta_position:a.getAttribute('data-cta')}); }); });
each('[data-contact]', function(a){ a.addEventListener('click', function(){ track('contact_click', {cta_position:a.getAttribute('data-contact')}); }); });

/* La impresión no se puede abrir dentro de una vista previa enmarcada: ahí se explica en vez de ofrecer el botón. */
each('[data-print-btn]', function(b){ b.hidden = framed; });
each('[data-print-note]', function(n){ n.hidden = !framed; });

var form = document.getElementById('demo-form');
if(form){
  var btn = form.querySelector('button[type=submit]'), status = form.querySelector('.status'); btn.disabled = false;
  form.addEventListener('submit', function(e){
    e.preventDefault(); var first=null;
    each('#demo-form input, #demo-form textarea', function(f){
      var v=f.value.trim(), msg='';
      if(!v) msg=form.getAttribute('data-req'); else if(f.type==='email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) msg=form.getAttribute('data-mail');
      document.getElementById(f.id+'-err').textContent=msg; f.setAttribute('aria-invalid', msg?'true':'false'); if(msg && !first) first=f;
    });
    if(first){ status.textContent=form.getAttribute('data-fix'); status.className='status bad'; first.focus(); return; }
    form.reset(); status.textContent=form.getAttribute('data-ok'); status.className='status ok'; track('form_demo_submit');
  });
}

if(GTM_ID){
  var load=function(){ track('gtm.js',{'gtm.start':Date.now()}); var s=document.createElement('script'); s.async=true; s.src='https://www.googletagmanager.com/gtm.js?id='+encodeURIComponent(GTM_ID); document.head.appendChild(s); };
  var c=store.get('consent');
  if(c==='yes') load(); else if(c!=='no'){
    var d=document.createElement('div'); d.className='consent'; d.setAttribute('role','region'); d.setAttribute('aria-label', CONSENT.title);
    d.innerHTML='<p></p><button type="button" class="btn btn-sm" data-v="yes"></button><button type="button" class="btn btn-sm btn-alt" data-v="no"></button>';
    d.querySelector('p').textContent=CONSENT.text; d.querySelector('[data-v=yes]').textContent=CONSENT.yes; d.querySelector('[data-v=no]').textContent=CONSENT.no;
    d.addEventListener('click', function(e){ var v=e.target.getAttribute && e.target.getAttribute('data-v'); if(!v) return; store.set('consent',v); d.remove(); if(v==='yes') load(); });
    document.body.appendChild(d);
  }
}

var cf=document.getElementById('calc');
if(cf){
  var QUOTA=1000, brl=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}), $=function(i){return document.getElementById(i)};
  cf.querySelector('button').disabled=false;
  var parse={
    msgs:function(v){ if(!v) return [null,'Informe o número de mensagens.']; if(!/^(\d+|\d{1,3}(\.\d{3})+)$/.test(v)) return [null,'Use um número inteiro igual ou maior que zero.']; return [Number(v.replace(/\./g,'')),'']; },
    preco:function(v){ v=v.replace(/^R\$\s*/,''); if(!v) return [null,'Informe o preço que você paga por mensagem.']; if(!/^\d+([.,]\d+)?$/.test(v)) return [null,'Use um valor igual ou maior que zero, como em uma fatura.']; return [Number(v.replace(',','.')),'']; },
    reducao:function(v){ v=v.replace(/\s*%$/,''); if(!v) return [0,'']; if(!/^\d+([.,]\d+)?$/.test(v)||Number(v.replace(',','.'))>100) return [null,'Use um valor de 0 a 100, ou deixe vazio.']; return [Number(v.replace(',','.')),'']; }
  };
  var clear=function(msg){ ['r-atual','r-cen','r-dif'].forEach(function(i){$(i).textContent='–'}); $('r-note').textContent=msg; };
  cf.addEventListener('input',function(){ clear('Toque em «Calcular estimativa» para atualizar.'); });
  cf.addEventListener('submit',function(e){
    e.preventDefault(); var val={}, first=null;
    ['msgs','preco','reducao'].forEach(function(id){ var f=$(id), r=parse[id](f.value.trim()); val[id]=r[0]; $(id+'-err').textContent=r[1]; f.setAttribute('aria-invalid',r[1]?'true':'false'); if(r[1]&&!first) first=f; });
    if(first){ clear('Revise os campos marcados.'); first.focus(); return; }
    var atual=Math.max(0,val.msgs-QUOTA)*val.preco, cen=Math.max(0,val.msgs*(1-val.reducao/100)-QUOTA)*val.preco;
    if(!isFinite(atual)||!isFinite(cen)){ clear('Os valores são grandes demais. Revise os campos.'); return; }
    $('r-atual').textContent=brl.format(atual); $('r-cen').textContent=brl.format(cen); $('r-dif').textContent=brl.format(atual-cen);
    $('r-note').textContent=(val.msgs<=QUOTA?'Dentro da cota de 1.000 mensagens: custo estimado zero nesta conta. ':'')+(val.reducao?'':'Sem redução informada, o cenário é igual ao atual. ')+'Custo estimado, sujeito aos preços vigentes.';
    track('calculator_used');
  });
}

})();
