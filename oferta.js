/* Oferta da Oficinix: teste grátis + subscrição mensal.
   Preencher «preco» (ex.: '15 €/mês') e «checkout» (link de compra, ex. Hotmart) quando estiverem definidos.
   Enquanto «checkout» estiver vazio, a app nunca bloqueia: só mostra o aviso do teste. */
window.OX_OFERTA = { dias: 7, preco: '', checkout: '' };
(function(){
  var O = window.OX_OFERTA, K = 'ox_teste_inicio';
  function dia(){ return 864e5 }
  var ini = null;
  try { ini = +localStorage.getItem(K) || 0; if(!ini){ ini = Date.now(); localStorage.setItem(K, String(ini)); } } catch(e){ ini = Date.now(); }
  var resta = Math.ceil(O.dias - (Date.now() - ini) / dia());
  window.OX_TESTE = { resta: resta, acabou: resta <= 0 };
  function pronto(){
    var m = document.querySelector('main'); if(!m) return;
    var b = document.createElement('div');
    b.setAttribute('role','status');
    b.style.cssText = 'margin:8px 12px;padding:10px 14px;border-radius:12px;background:#fff7f1;border:1px solid #fed7aa;color:#7c2d12;font-size:.9rem;display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap';
    var t = document.createElement('span');
    t.textContent = resta > 0 ? ('🎁 Teste grátis: ainda tem ' + resta + (resta === 1 ? ' dia.' : ' dias.')) : '⏰ O teste grátis terminou.';
    b.appendChild(t);
    if(O.checkout){ var a = document.createElement('a'); a.href = O.checkout; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'Subscrever' + (O.preco ? ' · ' + O.preco : ''); a.style.cssText = 'background:#e8590c;color:#fff;padding:7px 14px;border-radius:10px;font-weight:700;text-decoration:none'; b.appendChild(a); }
    m.parentNode.insertBefore(b, m);
    if(resta <= 0 && O.checkout){ var o = document.createElement('div'); o.style.cssText = 'position:fixed;inset:0;z-index:50;background:rgba(20,33,61,.92);color:#fff;display:grid;place-items:center;padding:24px;text-align:center'; o.innerHTML = '<div style="max-width:380px"><h2 style="margin:0 0 8px">O seu teste terminou</h2><p>Para continuar a usar a Oficinix, subscreva o plano mensal. Os seus dados continuam guardados.</p></div>'; var c = a.cloneNode(true); c.style.display = 'inline-block'; o.firstChild.appendChild(c); document.body.appendChild(o); }
  }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', pronto); else pronto();
})();
