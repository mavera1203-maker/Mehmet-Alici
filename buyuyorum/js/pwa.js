// Mobil uygulama (PWA): ana ekrana ekleme, paylaşma, hakkında ve yapımcı bilgileri
'use strict';
const APP_INFO={name:'BÜYÜYORUZ',full:'BÜYÜYORUZ – Çocuk Gelişim ve Ebeveyn Asistanı',version:'2.0',maker:'Mehmet Alıcı',developer:'Mehmet Alıcı',owner:'Mehmet Alıcı',year:2026,
  url:'https://mavera1203-maker.github.io/Mehmet-Alici/buyuyorum/'};
APP_INFO.copy=`© ${APP_INFO.year} ${APP_INFO.owner}. Tüm hakları saklıdır.`;

const Pwa={
  deferred:null,
  inClaude(){return !!window.claude},
  standalone(){return matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: minimal-ui)').matches||navigator.standalone===true},
  ios(){return /iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)},
  iosSafari(){return this.ios()&&!/CriOS|FxiOS|EdgiOS|OPiOS/.test(navigator.userAgent)},
  canOffer(){return !this.standalone()},
  init(){
    addEventListener('beforeinstallprompt',e=>{e.preventDefault();this.deferred=e;App.refresh()});
    addEventListener('appinstalled',()=>{this.deferred=null;LS.set('by_installed',1);toast('Büyüyoruz ana ekranınıza eklendi');App.refresh()});
    const local=location.protocol==='https:'||location.hostname==='localhost'||location.hostname==='127.0.0.1';
    if('serviceWorker' in navigator&&!this.inClaude()&&local)navigator.serviceWorker.register('./sw.js',{scope:'./'}).catch(()=>{});
  },
  async install(){
    if(this.standalone())return toast('Büyüyoruz zaten ana ekranınızda yüklü.');
    if(this.deferred){const e=this.deferred;this.deferred=null;e.prompt();try{const r=await e.userChoice;if(r.outcome==='accepted')toast('Yükleniyor…');}catch{}App.refresh();return}
    this.guide()},
  guide(){
    const share='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M8 7l4-4 4 4"/><path d="M6 11H5v10h14V11h-1"/></svg>';
    const plusSq='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8v8M8 12h8"/></svg>';
    const dots='<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><circle cx="12" cy="5" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="12" cy="19" r="1.8"/></svg>';
    const step=(n,t,s,i)=>`<div class="istep"><span class="n">${n}</span><div class="sp"><b>${t}</b>${s?`<small>${s}</small>`:''}</div>${i?`<span class="ii">${i}</span>`:''}</div>`;
    let body;
    if(this.inClaude())body=`<p>Ana ekrana ekleme, uygulamanın kendi internet adresinden yapılır. Aşağıdaki adresi telefonunuzun tarayıcısında açın, sonra bu düğmeye tekrar dokunun.</p><div class="linkbox"><code>${esc(APP_INFO.url)}</code><button class="btn sm" data-copy="${esc(APP_INFO.url)}">Kopyala</button></div><p class="small muted">Not: Bu sayfadaki kayıtlarınız Claude hesabınızda saklanır. Telefona eklenen sürüm kayıtları telefonun kendisinde tutar; aktarmak için Ayarlar &gt; Yedek al / Yedekten geri yükle adımlarını kullanın.</p>`;
    else if(this.ios())body=`<div class="iphone"><div class="scr"><div class="bar">${esc(location.host)}</div><div class="tb">${share}</div></div></div>
      ${!this.iosSafari()?'<p class="note">En sorunsuz sonuç için bu sayfayı <b>Safari</b> ile açın. (iOS 16.4 ve sonrasında Chrome’da da paylaş menüsünden eklenebilir.)</p>':''}
      ${step(1,'Paylaş simgesine dokunun','Safari’de ekranın altındaki (iPad’de üstteki) kare ve yukarı ok simgesi.',share)}
      ${step(2,'“Ana Ekrana Ekle”yi seçin','Menüyü biraz aşağı kaydırmanız gerekebilir.',plusSq)}
      ${step(3,'Sağ üstte “Ekle”ye dokunun','“BÜYÜYORUZ” simgesi ana ekranınıza gelir.','')}
      ${step(4,'Simgeden açın','Uygulama tarayıcı çubukları olmadan, tam ekran açılır.','')}`;
    else body=`<p>Tarayıcınız yükleme penceresini henüz sunmadı. Elle eklemek için:</p>
      ${step(1,'Tarayıcı menüsünü açın','Chrome’da sağ üstteki üç nokta.',dots)}
      ${step(2,'“Uygulamayı yükle” ya da “Ana ekrana ekle”yi seçin','Samsung Internet’te: Menü › Sayfayı ekle › Ana ekran.',plusSq)}
      ${step(3,'“Yükle”ye dokunun','Büyüyoruz simgesi uygulama listenize ve ana ekranınıza eklenir.','')}`;
    const s=Sheet.open(`<div class="sh"><h2>Ana ekrana ekle</h2><button class="ib" data-close aria-label="Kapat">${ic('x')}</button></div><div class="sb"><div class="row" style="gap:14px;margin-bottom:14px"><img src="icons/icon-192.png" alt="" width="60" height="60" style="border-radius:14px"><div><b>${esc(APP_INFO.name)}</b><br><small class="muted">Kendi simgesiyle, tam ekran ve internetsiz de açılır.</small></div></div>${body}</div>`);
    s.addEventListener('click',e=>{if(e.target.closest('[data-close]'))return Sheet.close();const c=e.target.closest('[data-copy]');if(c)Pwa.copy(c.dataset.copy)})},
  async share(){
    const data={title:APP_INFO.full,text:'Çocuğunuzun gelişimini takip etmek ve onunla kaliteli zaman geçirmek için Büyüyoruz uygulaması:',url:APP_INFO.url};
    if(navigator.share){try{await navigator.share(data);return}catch(e){if(e?.name==='AbortError')return}}
    const u=encodeURIComponent(APP_INFO.url),t=encodeURIComponent(data.text+' '+APP_INFO.url);
    const s=Sheet.open(`<div class="sh"><h2>Uygulamayı paylaş</h2><button class="ib" data-close aria-label="Kapat">${ic('x')}</button></div><div class="sb">
      <div class="linkbox"><code>${esc(APP_INFO.url)}</code><button class="btn pri sm" data-copy="${esc(APP_INFO.url)}">Bağlantıyı kopyala</button></div>
      <div class="sharegrid"><a class="btn" target="_blank" rel="noopener" href="https://wa.me/?text=${t}">WhatsApp</a><a class="btn" target="_blank" rel="noopener" href="https://t.me/share/url?url=${u}&text=${encodeURIComponent(data.text)}">Telegram</a><a class="btn" target="_blank" rel="noopener" href="mailto:?subject=${encodeURIComponent(APP_INFO.name)}&body=${t}">E-posta</a><a class="btn" href="sms:?&body=${t}">SMS</a><button class="btn" data-copy="${esc(APP_INFO.url)}" data-ig="1">Instagram</button></div>
      <p class="small muted" style="margin-top:10px">Instagram bağlantı paylaşımı için bir web adresi sunmaz: bağlantıyı kopyalayıp hikâyenize “Bağlantı” çıkartması olarak ya da mesaja yapıştırabilirsiniz. Paylaşılan bağlantı yalnızca uygulamayı açar; çocuğunuzun kayıtları paylaşılmaz.</p></div>`);
    s.addEventListener('click',e=>{if(e.target.closest('[data-close]'))return Sheet.close();const c=e.target.closest('[data-copy]');if(c)Pwa.copy(c.dataset.copy,c.dataset.ig?'Bağlantı kopyalandı. Instagram’da yapıştırabilirsiniz.':null)})},
  async copy(txt,msg){let ok=false;try{await navigator.clipboard.writeText(txt);ok=true}catch{}
    if(!ok){try{const ta=document.createElement('textarea');ta.value=txt;ta.setAttribute('readonly','');ta.style.cssText='position:fixed;opacity:0';document.body.appendChild(ta);ta.select();ok=document.execCommand('copy');ta.remove()}catch{}}
    toast(ok?(msg||'Bağlantı kopyalandı'):'Kopyalanamadı; adresi basılı tutarak elle kopyalayın.',3500)},
  banner(){if(!this.canOffer()||this.inClaude()||LS.get('by_inst_hide',0))return '';if(!this.deferred&&!this.ios())return '';
    return `<div class="card instc" style="margin-top:12px"><div class="row" style="gap:12px"><img src="icons/icon-192.png" alt="" width="48" height="48" style="border-radius:12px"><div class="sp"><b>Büyüyoruz’u ana ekrana ekleyin</b><br><small class="muted">Tek dokunuşla, tam ekran ve internetsiz açılsın.</small></div></div><div class="row" style="margin-top:10px"><button class="btn pri sm" data-act="installApp">${ic('download')} Ana ekrana ekle</button><button class="btn ghost sm" data-act="instHide">Şimdi değil</button></div></div>`},
  footer(){return `<footer class="appfoot"><p><b>${esc(APP_INFO.name)}</b> · sürüm ${esc(APP_INFO.version)}</p><p>Yapımcı ve geliştirici: ${esc(APP_INFO.maker)}</p><p>${esc(APP_INFO.copy)}</p><p><button class="btn ghost sm" data-act="go" data-r="about">Hakkında</button></p></footer>`},
};
ACT.installApp=()=>Pwa.install();ACT.shareApp=()=>Pwa.share();ACT.instHide=()=>{LS.set('by_inst_hide',1);App.renderView()};

App.views.about={title:'Hakkında',render(){
  const local=Store.mode==='local';
  return `<div class="row"><button class="ib" data-act="back" aria-label="Geri">${ic('back')}</button><h1 class="sp">Hakkında</h1></div>
  <div class="card" style="margin-top:12px;text-align:center"><img src="icons/icon-192.png" alt="Büyüyoruz simgesi" width="88" height="88" style="border-radius:22px"><h2 style="margin-top:10px">${esc(APP_INFO.full)}</h2><p class="muted">Sürüm ${esc(APP_INFO.version)}</p>
   <p style="margin-top:10px">“Sadece büyümesini takip etme, büyürken yanında ol. Çünkü çocukluk bir kez yaşanır, anıları bir ömür kalır.”</p></div>
  <div class="card" style="margin-top:12px"><dl class="kv"><dt>Yapımcı</dt><dd>${esc(APP_INFO.maker)}</dd><dt>Geliştirici</dt><dd>${esc(APP_INFO.developer)}</dd><dt>Uygulama sahibi</dt><dd>${esc(APP_INFO.owner)}</dd><dt>Telif hakkı</dt><dd>${esc(APP_INFO.copy)}</dd><dt>Adres</dt><dd><a href="${esc(APP_INFO.url)}" target="_blank" rel="noopener">${esc(APP_INFO.url.replace('https://',''))}</a></dd></dl></div>
  <div class="row" style="margin-top:12px">${Pwa.canOffer()?`<button class="btn pri" data-act="installApp">${ic('download')} Ana ekrana ekle</button>`:'<span class="pill g">Ana ekranda yüklü</span>'}<button class="btn" data-act="shareApp">${ic('upload')} Uygulamayı paylaş</button></div>
  <div class="hd"><h2>Verileriniz nerede saklanır?</h2></div><div class="card"><p>${local?'Bu sürümde tüm kayıtlarınız <b>yalnızca bu cihazda</b>, tarayıcının güvenli veritabanında saklanır. Hiçbir sunucuya gönderilmez, üçüncü kişilerle paylaşılmaz. Bağlantıyı paylaştığınızda yalnızca uygulama paylaşılır; kayıtlarınız paylaşılmaz.':'Bu sürümde kayıtlarınız Claude hesabınızdaki uygulama veritabanında saklanır ve yalnızca paylaştığınız aile üyeleri erişebilir.'}</p>
   ${local?'<p style="margin-top:8px">Cihaz değiştirirken ya da tarayıcı verilerini temizlemeden önce <b>Ayarlar › Yedek al</b> ile JSON yedeği alın; yeni cihazda <b>Yedekten geri yükle</b> ile aktarın. Aile ile eşzamanlı paylaşım ve yapay zekâ asistanı bu sürümde çalışmaz; uygulama bunu çalışıyormuş gibi göstermez.</p>':''}
   <p class="small muted" style="margin-top:8px">Sağlık bilgileri genel bilgilendirme amaçlıdır; teşhis ve tedavi için çocuk doktorunuza başvurun. Acil durumda 112’yi arayın.</p></div>
  ${Pwa.footer()}`}};
App.views.about.after=()=>{};

// Profil sayfasına uygulama bölümü ve alt bilgi
{const r0=App.views.profile.render;App.views.profile.render=function(a){return r0.call(this,a)+`<div class="hd"><h2>Uygulama</h2></div><div class="menu-grid">${Pwa.canOffer()?`<button class="tile c-sleep" data-act="installApp"><span class="ic">${ic('download')}</span><b>Ana ekrana ekle</b><small>${Pwa.ios()?'iPhone/iPad adımları':'Telefona yükle'}</small></button>`:''}<button class="tile c-care" data-act="shareApp"><span class="ic">${ic('upload')}</span><b>Paylaş</b><small>WhatsApp, Telegram, Instagram…</small></button><button class="tile c-mem" data-act="go" data-r="about"><span class="ic">${ic('heart')}</span><b>Hakkında</b><small>Yapımcı ve sürüm</small></button></div>${Pwa.footer()}`}}
// Ana ekranda yükleme önerisi
{const r0=App.views.home.render;App.views.home.render=function(a){const h=r0.call(this,a);const b=Pwa.banner();if(!b)return h;const i=h.indexOf('</section>');return i<0?b+h:h.slice(0,i+10)+b+h.slice(i+10)}}
{const n0=App.navOf.bind(App);App.navOf=r=>r==='about'?'profile':n0(r)}
Pwa.init();
{const W0=Welcome;Welcome=function(){return W0()+`<div class="wrap" style="margin-top:16px"><div class="row" style="justify-content:center">${Pwa.canOffer()?`<button class="btn" data-act="installApp">${ic('download')} Ana ekrana ekle</button>`:''}<button class="btn" data-act="shareApp">${ic('upload')} Paylaş</button></div>${Pwa.footer()}</div>`}}
