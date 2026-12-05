/* Contas da Oficinix (Firebase Auth, email + palavra-passe). */
(function(){
  var cfg = window.OX_FIREBASE, ready = !!(cfg && cfg.apiKey) || !!window.OX_ADAPTER, auth = null, boot = null;
  var V = '10.12.2', B = 'https://cdn.jsdelivr.net/npm/firebase@' + V + '/';
  var lidos = {}; function load(src){ return lidos[src] || (lidos[src] = new Promise(function(ok, ko){ var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = function(){ ko({code:'rede'}) }; document.head.appendChild(s); }).catch(function(e){ delete lidos[src]; throw e })) }
  var OX = window.OX = { ready: ready };
  OX.init = function(){
    if(!ready) return Promise.resolve(null);
    if(!boot) boot = load(B + 'firebase-app-compat.js').then(function(){ return load(B + 'firebase-auth-compat.js') }).then(function(){
      firebase.initializeApp(cfg); auth = firebase.auth(); auth.languageCode = 'pt'; return auth; });
    return boot;
  };
  OX.nuvem = function(uid){
    if(window.OX_ADAPTER) return Promise.resolve(window.OX_ADAPTER);
    return OX.init().then(function(){ return load(B + 'firebase-firestore-compat.js') }).then(function(){
      var db = firebase.firestore(), ref = db.collection('oficinix').doc(uid);
      try{ db.enablePersistence({synchronizeTabs:true}).catch(function(){}) }catch(e){}
      return {
        get: function(){ return ref.get().then(function(s){ return s.exists ? s.data() : null }) },
        set: function(o){ return ref.set(o) },
        watch: function(fn){ return ref.onSnapshot(function(s){ if(s.exists && !s.metadata.hasPendingWrites) fn(s.data()) }) },
        putFoto: function(id, img){ return ref.collection('fotos').doc(id).set({img: img}) },
        getFoto: function(id){ return ref.collection('fotos').doc(id).get().then(function(s){ return s.exists ? s.data().img : null }) }
      };
    });
  };
  OX.db = function(){ if(window.OX_DB) return Promise.resolve(window.OX_DB); return OX.init().then(function(){ return load(B + 'firebase-firestore-compat.js') }).then(function(){ return firebase.firestore() }) };
  OX.user = function(){ if(window.OX_ADAPTER) return Promise.resolve({uid:'teste'}); return OX.init().then(function(a){ return a ? new Promise(function(r){ var off = a.onAuthStateChanged(function(u){ off(); r(u) }) }) : null }) };
  OX.entrar = function(e, p){ return OX.init().then(function(a){ return a.signInWithEmailAndPassword(e, p) }) };
  OX.criar = function(e, p, nome){ return OX.init().then(function(a){ return a.createUserWithEmailAndPassword(e, p) }).then(function(c){ return c.user.updateProfile({displayName: nome || ''}).then(function(){ return c }) }); };
  OX.reset = function(e){ return OX.init().then(function(a){ return a.sendPasswordResetEmail(e) }) };
  OX.sair = function(){ return OX.init().then(function(a){ return a ? a.signOut() : null }) };
  OX.erro = function(e){
    var m = { 'auth/invalid-email':'O email não é válido.', 'auth/user-not-found':'Não existe conta com esse email.', 'auth/wrong-password':'Palavra-passe errada.', 'auth/invalid-credential':'Email ou palavra-passe errados.', 'auth/email-already-in-use':'Já existe uma conta com esse email. Experimente entrar.', 'auth/weak-password':'A palavra-passe é fraca: use pelo menos 8 caracteres.', 'auth/too-many-requests':'Demasiadas tentativas. Aguarde um pouco e tente de novo.', 'auth/network-request-failed':'Sem ligação à internet.', 'rede':'Sem ligação à internet.' };
    return m[e && e.code] || 'Não foi possível concluir. Tente de novo.';
  };
})();
