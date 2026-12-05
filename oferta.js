/* Oferta da Oficinix: teste grátis de 7 dias + subscrição mensal por MB WAY, confirmada por WhatsApp.
   O preço e os números preenchem-se em admin.html. Enquanto faltarem, a app nunca bloqueia. */
(function(){
  var DIAS = 7, DIA = 864e5, K = 'ox_teste_inicio', C = 'ox_sub';
  var demo = /[?&]demo/.test(location.search);
  function ler(k){ try { return JSON.parse(localStorage.getItem(k)) } catch(e){ return null } }
  function gravar(k, v){ try { localStorage.setItem(k, JSON.stringify(v)) } catch(e){} }
  var ini = ler(K); if(!ini){ ini = Date.now(); gravar(K, ini) }
  var E = ler(C) || {}, uid = null, db = null;
  if(demo) E = { oferta: E.oferta };
  function el(tag, css, txt){ var x = document.createElement(tag); if(css) x.style.cssText = css; if(txt) x.textContent = txt; return x }
  var BT = 'border:0;border-radius:10px;padding:10px 16px;font-weight:700;cursor:pointer;text-decoration:none;display:inline-block;';
  function pagar(){
    var o = E.oferta, f = el('div','position:fixed;inset:0;z-index:60;background:rgba(20,33,61,.94);color:#fff;display:grid;place-items:center;padding:20px;overflow:auto;text-align:center');
    var c = el('div','max-width:380px'); f.appendChild(c);
    c.appendChild(el('h2','margin:0 0 8px','💳 Subscrição Oficinix'));
    c.appendChild(el('p','', o.preco + ' · 30 dias. Os seus dados continuam guardados.'));
    c.appendChild(el('p','margin:14px 0 4px','1️⃣ Envie por MB WAY para'));
    c.appendChild(el('p','font-size:1.7rem;font-weight:800;margin:0;user-select:all', o.mbway));
    c.appendChild(el('p','margin:14px 0 8px','2️⃣ Envie o comprovativo por WhatsApp'));
    var n = String(o.whats).replace(/\D/g,''); if(n.length === 9) n = '351' + n;
    var w = el('a', BT + 'background:#25d366;color:#fff', '💬 Enviar comprovativo');
    w.target = '_blank'; w.rel = 'noopener';
    w.href = 'https://wa.me/' + n + '?text=' + encodeURIComponent('Olá! Paguei a subscrição Oficinix (' + o.preco + ') por MB WAY.' + (E.email ? ' A minha conta: ' + E.email : ''));
    w.onclick = function(){ if(db && uid) db.collection('oxsubs').doc(uid).update({ pedido: firebase.firestore.FieldValue.serverTimestamp() }).catch(function(){}) };
    c.appendChild(w);
    c.appendChild(el('p','font-size:.85rem;opacity:.85','A ativação é feita depois de confirmado o pagamento.'));
    if(!acabou()){ var x = el('button', BT, 'Fechar'); x.onclick = function(){ f.remove() }; c.appendChild(x) }
    else if(uid){ var s = el('button', BT, 'Terminar sessão'); s.onclick = function(){ OX.sair().then(function(){ location.href = 'index.html' }) }; c.appendChild(s) }
    f.id = 'ox-pagar'; var v = document.getElementById('ox-pagar'); if(v) v.remove(); document.body.appendChild(f);
  }
  function configurada(){ var o = E.oferta; return !!(o && o.preco && o.mbway && o.whats) }
  function resta(){ var o = E.oferta, n = o && o.dias != null ? +o.dias : DIAS; return Math.ceil(n - (Date.now() - (E.criado || ini)) / DIA) }
  function ativa(){ return !!(E.adm || E.vital) || (E.ate || 0) > Date.now() }
  function acabou(){ return configurada() && !ativa() && resta() <= 0 }
  function pintar(){
    var m = document.querySelector('main'); if(!m) return;
    ['ox-faixa','ox-pagar'].forEach(function(i){ var v = document.getElementById(i); if(v) v.remove() });
    var r = resta(), d = Math.ceil(((E.ate || 0) - Date.now()) / DIA);
    var av = E.oferta && E.oferta.aviso, va = document.getElementById('ox-aviso'); if(va) va.remove();
    if(av){ var q = el('div','margin:8px 12px;padding:10px 14px;border-radius:12px;background:#eef4ff;border:1px solid #bfd3ff;color:#14213d;font-size:.9rem', '📣 ' + av); q.id = 'ox-aviso'; m.parentNode.insertBefore(q, m) }
    var vb = document.getElementById('ox-bloq'); if(vb) vb.remove();
    if(E.bloq && !E.adm){ var z = el('div','position:fixed;inset:0;z-index:70;background:#14213d;color:#fff;display:grid;place-items:center;padding:24px;text-align:center'); z.id = 'ox-bloq'; var zc = el('div','max-width:360px'); z.appendChild(zc); zc.appendChild(el('h2','', '🚫 Acesso suspenso')); zc.appendChild(el('p','', 'Contacte a Oficinix para reativar a sua conta.'));
      var zs = el('button', BT, 'Terminar sessão'); zs.onclick = function(){ OX.sair().then(function(){ location.href = 'index.html' }) }; zc.appendChild(zs); document.body.appendChild(z); return }
    if(E.adm || E.vital || (ativa() && d > 5)) return;
    var b = el('div','margin:8px 12px;padding:10px 14px;border-radius:12px;background:#fff7f1;border:1px solid #fed7aa;color:#7c2d12;font-size:.9rem;display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap');
    b.id = 'ox-faixa';
    b.appendChild(el('span','', ativa() ? '⏳ A subscrição termina em ' + d + (d === 1 ? ' dia.' : ' dias.') : r > 0 ? '🎁 Teste grátis: ainda tem ' + r + (r === 1 ? ' dia.' : ' dias.') : '⏰ O teste grátis terminou.'));
    if(configurada()){ var a = el('button', BT + 'background:#e8590c;color:#fff', 'Subscrever · ' + E.oferta.preco); a.onclick = pagar; b.appendChild(a) }
    m.parentNode.insertBefore(b, m);
    if(acabou()) pagar();
  }
  function guardar(){ if(!demo) gravar(C, E); pintar() }
  function ligar(){
    if(!(window.OX && OX.ready)) return;
    (demo ? Promise.resolve(null) : OX.user()).then(function(u){
      return OX.db().then(function(d){
        db = d;
        d.collection('oxconfig').doc('oferta').onSnapshot(function(s){ E.oferta = s.exists ? s.data() : null; guardar() }, function(){});
        if(!u) return;
        uid = u.uid; if(E.uid !== uid) E = { oferta: E.oferta, uid: uid }; E.email = u.email || '';
        // contas administradoras: acesso vitalício
        d.collection('admins').doc(uid).onSnapshot(function(s){ if(!s.exists && s.metadata && s.metadata.fromCache) return; E.adm = s.exists; guardar() }, function(){});
        var ref = d.collection('oxsubs').doc(uid);
        ref.onSnapshot(function(s){
          if(!s.exists){ if(!s.metadata || !s.metadata.fromCache) ref.set({ email: E.email, nome: u.displayName || '', criado: firebase.firestore.FieldValue.serverTimestamp() }).catch(function(){}); return }
          var x = s.data(); E.ate = x.ate || 0; E.vital = !!x.vital; E.bloq = !!x.bloq; if(x.criado && x.criado.toMillis) E.criado = x.criado.toMillis(); guardar();
        }, function(){});
      });
    }).catch(function(){});
  }
  function arrancar(){ pintar(); ligar() }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arrancar); else arrancar();
})();
