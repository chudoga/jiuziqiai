var bu=Object.defineProperty;var il=y=>{throw TypeError(y)};var mu=(y,w,x)=>w in y?bu(y,w,{enumerable:!0,configurable:!0,writable:!0,value:x}):y[w]=x;var L=(y,w,x)=>mu(y,typeof w!="symbol"?w+"":w,x),ri=(y,w,x)=>w.has(y)||il("Cannot "+x);var h=(y,w,x)=>(ri(y,w,"read from private field"),x?x.call(y):w.get(y)),N=(y,w,x)=>w.has(y)?il("Cannot add the same private member more than once"):w instanceof WeakSet?w.add(y):w.set(y,x),P=(y,w,x,M)=>(ri(y,w,"write to private field"),M?M.call(y,x):w.set(y,x),x),B=(y,w,x)=>(ri(y,w,"access private method"),x);var ol={},ll;function wu(){var Fo,Rn,Xt,dn,In,On,vn,Ln,Ft,or,Ge,lr,Qt,St,Ct,Pn,Mn,X,li,br,si,fl,hl,Jr,yu,ci,jn,We,sr,nt,pn,Fe,rt,Pe,Ze,Vt,gn,en,Dn,cr,ur,jt,zr,se,dl,vl,pl,ui,Xr,Qr,fi,hi,Vo,jo,zo,Ho,vt,zt,pt,bn,fr,Hr,Ka,Ht,at;if(ll)return ol;ll=1;const y=!1;var w=Array.isArray,x=Array.prototype.indexOf,M=Array.prototype.includes,ze=Array.from,He=Object.keys,st=Object.defineProperty,ee=Object.getOwnPropertyDescriptor,Be=Object.getOwnPropertyDescriptors,Y=Object.prototype,gl=Array.prototype,di=Object.getPrototypeOf,vi=Object.isExtensible;const Bt=()=>{};function bl(e){for(var t=0;t<e.length;t++)e[t]()}function pi(){var e,t,n=new Promise((r,a)=>{e=r,t=a});return{promise:n,resolve:e,reject:t}}const Ee=2,_n=4,mr=8,ra=1<<24,ct=16,bt=32,Lt=64,aa=128,Je=512,ye=1024,ke=2048,mt=4096,Xe=8192,ut=16384,Kt=32768,ia=1<<25,Yt=65536,yr=1<<17,ml=1<<18,tn=1<<19,yl=1<<20,nn=65536,wr=1<<21,kn=1<<22,qt=1<<23,xn=Symbol("$state"),wl=Symbol("legacy props"),_l=Symbol(""),_r=Symbol("attributes"),oa=Symbol("class"),la=Symbol("style"),zn=Symbol("text"),Hn=Symbol("form reset"),kr=new class extends Error{constructor(){super(...arguments);L(this,"name","StaleReactionError");L(this,"message","The reaction that called `getAbortSignal()` was re-run or destroyed")}},Bn=!!((Fo=globalThis.document)!=null&&Fo.contentType)&&globalThis.document.contentType.includes("xml"),Kn=3,Yn=8;function gi(e){return e===this.v}function bi(e,t){return e!=e?t==t:e!==t||e!==null&&typeof e=="object"||typeof e=="function"}function kl(e){return!bi(e,this.v)}function xl(e){throw new Error("https://svelte.dev/e/lifecycle_outside_component")}function El(){throw new Error("https://svelte.dev/e/async_derived_orphan")}function Sl(e){throw new Error("https://svelte.dev/e/effect_in_teardown")}function Cl(){throw new Error("https://svelte.dev/e/effect_in_unowned_derived")}function $l(e){throw new Error("https://svelte.dev/e/effect_orphan")}function Tl(){throw new Error("https://svelte.dev/e/effect_update_depth_exceeded")}function Al(){throw new Error("https://svelte.dev/e/hydration_failed")}function Rl(){throw new Error("https://svelte.dev/e/state_descriptors_fixed")}function Il(){throw new Error("https://svelte.dev/e/state_prototype_fixed")}function Ol(){throw new Error("https://svelte.dev/e/state_unsafe_mutation")}function Ll(){throw new Error("https://svelte.dev/e/svelte_boundary_reset_onerror")}let Pl=!1;const Ml=1,Dl=2,sa="[",mi="[!",yi="[?",wi="]",rn={},me=Symbol("uninitialized"),_i="http://www.w3.org/1999/xhtml",Nl="http://www.w3.org/2000/svg",Ul="http://www.w3.org/1998/Math/MathML",Fl="@attach";let De=null;function En(e){De=e}function Pt(e,t=!1,n){De={p:De,i:!1,c:null,e:null,s:e,x:null,r:U,l:null}}function Mt(e){var t=De,n=t.e;if(n!==null){t.e=null;for(var r of n)ro(r)}return e!==void 0&&(t.x=e),t.i=!0,De=t.p,e!=null?e:{}}function ki(){return!0}let an=[];function xi(){var e=an;an=[],bl(e)}function Dt(e){if(an.length===0&&!Zn){var t=an;queueMicrotask(()=>{t===an&&xi()})}an.push(e)}function Vl(){for(;an.length>0;)xi()}function jl(){console.warn("https://svelte.dev/e/derived_inert")}function qn(e){console.warn("https://svelte.dev/e/hydration_mismatch")}function zl(){console.warn("https://svelte.dev/e/select_multiple_invalid_value")}function Hl(){console.warn("https://svelte.dev/e/svelte_boundary_reset_noop")}let V=!1;function yt(e){V=e}let j;function Oe(e){if(e===null)throw qn(),rn;return j=e}function on(){return Oe(_t(j))}function le(e){if(V){if(_t(j)!==null)throw qn(),rn;j=e}}function ca(e=1){if(V){for(var t=e,n=j;t--;)n=_t(n);j=n}}function ua(e=!0){for(var t=0,n=j;;){if(n.nodeType===Yn){var r=n.data;if(r===wi){if(t===0)return n;t-=1}else(r===sa||r===mi||r[0]==="["&&!isNaN(Number(r.slice(1))))&&(t+=1)}var a=_t(n);e&&n.remove(),n=a}}function Ei(e){if(!e||e.nodeType!==Yn)throw qn(),rn;return e.data}function Nt(e){if(typeof e!="object"||e===null||xn in e)return e;const t=di(e);if(t!==Y&&t!==gl)return e;var n=new Map,r=w(e),a=H(0),o=un,u=l=>{if(un===o)return l();var s=K,c=un;Qe(null),Ji(o);var d=l();return Qe(s),Ji(c),d};return r&&n.set("length",H(e.length)),new Proxy(e,{defineProperty(l,s,c){(!("value"in c)||c.configurable===!1||c.enumerable===!1||c.writable===!1)&&Rl();var d=n.get(s);return d===void 0?u(()=>{var p=H(c.value);return n.set(s,p),p}):A(d,c.value,!0),!0},deleteProperty(l,s){var c=n.get(s);if(c===void 0){if(s in l){const d=u(()=>H(me));n.set(s,d),Xn(a)}}else A(c,me),Xn(a);return!0},get(l,s,c){var b;if(s===xn)return e;var d=n.get(s),p=s in l;if(d===void 0&&(!p||(b=ee(l,s))!=null&&b.writable)&&(d=u(()=>{var m=Nt(p?l[s]:me),S=H(m);return S}),n.set(s,d)),d!==void 0){var v=i(d);return v===me?void 0:v}return Reflect.get(l,s,c)},getOwnPropertyDescriptor(l,s){var c=Reflect.getOwnPropertyDescriptor(l,s);if(c&&"value"in c){var d=n.get(s);d&&(c.value=i(d))}else if(c===void 0){var p=n.get(s),v=p==null?void 0:p.v;if(p!==void 0&&v!==me)return{enumerable:!0,configurable:!0,value:v,writable:!0}}return c},has(l,s){var v;if(s===xn)return!0;var c=n.get(s),d=c!==void 0&&c.v!==me||Reflect.has(l,s);if(c!==void 0||U!==null&&(!d||(v=ee(l,s))!=null&&v.writable)){c===void 0&&(c=u(()=>{var b=d?Nt(l[s]):me,m=H(b);return m}),n.set(s,c));var p=i(c);if(p===me)return!1}return d},set(l,s,c,d){var ve;var p=n.get(s),v=s in l;if(r&&s==="length")for(var b=c;b<p.v;b+=1){var m=n.get(b+"");m!==void 0?A(m,me):b in l&&(m=u(()=>H(me)),n.set(b+"",m))}if(p===void 0)(!v||(ve=ee(l,s))!=null&&ve.writable)&&(p=u(()=>H(void 0)),A(p,Nt(c)),n.set(s,p));else{v=p.v!==me;var S=u(()=>Nt(c));A(p,S)}var F=Reflect.getOwnPropertyDescriptor(l,s);if(F!=null&&F.set&&F.set.call(d,c),!v){if(r&&typeof s=="string"){var T=n.get("length"),re=Number(s);Number.isInteger(re)&&re>=T.v&&A(T,re+1)}Xn(a)}return!0},ownKeys(l){i(a);var s=Reflect.ownKeys(l).filter(p=>{var v=n.get(p);return v===void 0||v.v!==me});for(var[c,d]of n)d.v!==me&&!(c in l)&&s.push(c);return s},setPrototypeOf(){Il()}})}function Si(e){try{if(e!==null&&typeof e=="object"&&xn in e)return e[xn]}catch{}return e}function Bl(e,t){return Object.is(Si(e),Si(t))}var ln,fa,Ci,$i,Ti;function ha(){if(ln===void 0){ln=window,fa=document,Ci=/Firefox/.test(navigator.userAgent);var e=Element.prototype,t=Node.prototype,n=Text.prototype;$i=ee(t,"firstChild").get,Ti=ee(t,"nextSibling").get,vi(e)&&(e[oa]=void 0,e[_r]=null,e[la]=void 0,e.__e=void 0),vi(n)&&(n[zn]=void 0)}}function wt(e=""){return document.createTextNode(e)}function Ke(e){return $i.call(e)}function _t(e){return Ti.call(e)}function de(e,t){if(!V)return Ke(e);var n=Ke(j);if(n===null)n=j.appendChild(wt());else if(t&&n.nodeType!==Kn){var r=wt();return n==null||n.before(r),Oe(r),r}return t&&xr(n),Oe(n),n}function Sn(e,t=!1){if(!V){var n=Ke(e);return n instanceof Comment&&n.data===""?_t(n):n}if(t){if((j==null?void 0:j.nodeType)!==Kn){var r=wt();return j==null||j.before(r),Oe(r),r}xr(j)}return j}function ue(e,t=1,n=!1){let r=V?j:e;for(var a;t--;)a=r,r=_t(r);if(!V)return r;if(n){if((r==null?void 0:r.nodeType)!==Kn){var o=wt();return r===null?a==null||a.after(o):r.before(o),Oe(o),o}xr(r)}return Oe(r),r}function Kl(e){e.textContent=""}function da(e,t,n){return document.createElementNS(t!=null?t:_i,e,void 0)}function xr(e){if(e.nodeValue.length<65536)return;let t=e.nextSibling;for(;t!==null&&t.nodeType===Kn;)t.remove(),e.nodeValue+=t.nodeValue,t=e.nextSibling}function Ai(e){var t=U;if(t===null)return K.f|=qt,e;if((t.f&Kt)===0&&(t.f&_n)===0)throw e;Gt(e,t)}function Gt(e,t){for(;t!==null;){if((t.f&aa)!==0){if((t.f&Kt)===0)throw e;try{t.b.error(e);return}catch(n){e=n}}t=t.parent}throw e}const Yl=-7169;function ge(e,t){e.f=e.f&Yl|t}function va(e){(e.f&Je)!==0||e.deps===null?ge(e,ye):ge(e,mt)}function Ri(e){if(e!==null)for(const t of e)(t.f&Ee)===0||(t.f&nn)===0||(t.f^=nn,Ri(t.deps))}function Ii(e,t,n){(e.f&ke)!==0?t.add(e):(e.f&mt)!==0&&n.add(e),Ri(e.deps),ge(e,ye)}function Oi(e,t,n){if(e==null)return t(void 0),Bt;const r=tr(()=>e.subscribe(t,n));return r.unsubscribe?()=>r.unsubscribe():r}const Cn=[];function ql(e,t=Bt){let n=null;const r=new Set;function a(l){if(bi(e,l)&&(e=l,n)){const s=!Cn.length;for(const c of r)c[1](),Cn.push(c,e);if(s){for(let c=0;c<Cn.length;c+=2)Cn[c][0](Cn[c+1]);Cn.length=0}}}function o(l){a(l(e))}function u(l,s=Bt){const c=[l,s];return r.add(c),r.size===1&&(n=t(a,o)||Bt),l(e),()=>{r.delete(c),r.size===0&&n&&(n(),n=null)}}return{set:a,update:o,subscribe:u}}function Gn(e){let t;return Oi(e,n=>t=n)(),t}let pa=Symbol("unmounted");function Li(e,t,n){var o;const r=(o=n[t])!=null?o:n[t]={store:null,source:Bi(void 0),unsubscribe:Bt};if(r.store!==e&&!(pa in n))if(r.unsubscribe(),r.store=e!=null?e:null,e==null)r.source.v=void 0,r.unsubscribe=Bt;else{var a=!0;r.unsubscribe=Oi(e,u=>{a?r.source.v=u:A(r.source,u)}),a=!1}return e&&pa in n?Gn(e):i(r.source)}function Gl(){const e={};function t(){Ir(()=>{for(var n in e)e[n].unsubscribe();st(e,pa,{enumerable:!1,value:!0})})}return[e,t]}let ga=null,$n=null,I=null,Wn=null,Se=null,ba=null,Zn=!1,ma=!1,Tn=null,Er=null;var Pi=0;let Wl=1;const jr=class jr{constructor(){N(this,X);L(this,"id",Wl++);N(this,Rn,!1);L(this,"linked",!0);N(this,Xt,null);N(this,dn,null);L(this,"async_deriveds",new Map);L(this,"current",new Map);L(this,"previous",new Map);L(this,"unblocked",new Set);N(this,In,new Set);N(this,On,new Set);N(this,vn,new Set);N(this,Ln,0);N(this,Ft,new Map);N(this,or,null);N(this,Ge,[]);N(this,lr,[]);N(this,Qt,new Set);N(this,St,new Set);N(this,Ct,new Map);N(this,Pn,new Set);L(this,"is_fork",!1);N(this,Mn,!1)}skip_effect(t){h(this,Ct).has(t)||h(this,Ct).set(t,{d:[],m:[]}),h(this,Pn).delete(t)}unskip_effect(t,n=r=>this.schedule(r)){var r=h(this,Ct).get(t);if(r){h(this,Ct).delete(t);for(var a of r.d)ge(a,ke),n(a);for(a of r.m)ge(a,mt),n(a)}h(this,Pn).add(t)}capture(t,n,r=!1){t.v!==me&&!this.previous.has(t)&&this.previous.set(t,t.v),(t.f&qt)===0&&(this.current.set(t,[n,r]),Se==null||Se.set(t,n)),this.is_fork||(t.v=n)}activate(){I=this}deactivate(){I=null,Se=null}flush(){try{ma=!0,I=this,B(this,X,br).call(this)}finally{Pi=0,ba=null,Tn=null,Er=null,ma=!1,I=null,Se=null,sn.clear()}}discard(){for(const t of h(this,On))t(this);h(this,On).clear(),h(this,vn).clear(),B(this,X,jn).call(this)}register_created_effect(t){h(this,lr).push(t)}increment(t,n){var r;if(P(this,Ln,h(this,Ln)+1),t){let a=(r=h(this,Ft).get(n))!=null?r:0;h(this,Ft).set(n,a+1)}}decrement(t,n){var r;if(P(this,Ln,h(this,Ln)-1),t){let a=(r=h(this,Ft).get(n))!=null?r:0;a===1?h(this,Ft).delete(n):h(this,Ft).set(n,a-1)}h(this,Mn)||(P(this,Mn,!0),Dt(()=>{P(this,Mn,!1),this.linked&&this.flush()}))}transfer_effects(t,n){for(const r of t)h(this,Qt).add(r);for(const r of n)h(this,St).add(r);t.clear(),n.clear()}oncommit(t){h(this,In).add(t)}ondiscard(t){h(this,On).add(t)}on_fork_commit(t){h(this,vn).add(t)}run_fork_commit_callbacks(){for(const t of h(this,vn))t(this);h(this,vn).clear()}settled(){var t;return((t=h(this,or))!=null?t:P(this,or,pi())).promise}static ensure(){var t;if(I===null){const n=I=new jr;B(t=n,X,ci).call(t),!ma&&!Zn&&Dt(()=>{h(n,Rn)||n.flush()})}return I}apply(){{Se=null;return}}schedule(t){var a;if(ba=t,(a=t.b)!=null&&a.is_pending&&(t.f&(_n|mr|ra))!==0&&(t.f&Kt)===0){t.b.defer_effect(t);return}for(var n=t;n.parent!==null;){n=n.parent;var r=n.f;if(Tn!==null&&n===U&&(K===null||(K.f&Ee)===0))return;if((r&(Lt|bt))!==0){if((r&ye)===0)return;n.f^=ye}}h(this,Ge).push(n)}};Rn=new WeakMap,Xt=new WeakMap,dn=new WeakMap,In=new WeakMap,On=new WeakMap,vn=new WeakMap,Ln=new WeakMap,Ft=new WeakMap,or=new WeakMap,Ge=new WeakMap,lr=new WeakMap,Qt=new WeakMap,St=new WeakMap,Ct=new WeakMap,Pn=new WeakMap,Mn=new WeakMap,X=new WeakSet,li=function(){if(this.is_fork)return!0;for(const r of h(this,Ft).keys()){for(var t=r,n=!1;t.parent!==null;){if(h(this,Ct).has(t)){n=!0;break}t=t.parent}if(!n)return!0}return!1},br=function(){var s,c,d,p;if(P(this,Rn,!0),Pi++>1e3&&(B(this,X,jn).call(this),Zl()),!B(this,X,li).call(this)){for(const v of h(this,Qt))h(this,St).delete(v),ge(v,ke),this.schedule(v);for(const v of h(this,St))ge(v,mt),this.schedule(v)}const t=h(this,Ge);P(this,Ge,[]),this.apply();var n=Tn=[],r=[],a=Er=[];for(const v of t)try{B(this,X,si).call(this,v,n,r)}catch(b){throw Ui(v),b}if(I=null,a.length>0){var o=jr.ensure();for(const v of a)o.schedule(v)}if(Tn=null,Er=null,B(this,X,li).call(this)){B(this,X,Jr).call(this,r),B(this,X,Jr).call(this,n);for(const[v,b]of h(this,Ct))Ni(v,b);a.length>0&&B(s=I,X,br).call(s);return}const u=B(this,X,fl).call(this);if(u){B(c=u,X,hl).call(c,this);return}h(this,Qt).clear(),h(this,St).clear();for(const v of h(this,In))v(this);h(this,In).clear(),Wn=this,Mi(r),Mi(n),Wn=null,(d=h(this,or))==null||d.resolve();var l=I;if(this.linked&&h(this,Ln)===0&&B(this,X,jn).call(this),h(this,Ge).length>0){l===null&&(l=this,B(this,X,ci).call(this));const v=l;h(v,Ge).push(...h(this,Ge).filter(b=>!h(v,Ge).includes(b)))}l!==null&&B(p=l,X,br).call(p)},si=function(t,n,r){t.f^=ye;for(var a=t.first;a!==null;){var o=a.f,u=(o&(bt|Lt))!==0,l=u&&(o&ye)!==0,s=l||(o&Xe)!==0||h(this,Ct).has(a);if(!s&&a.fn!==null){u?a.f^=ye:(o&_n)!==0?n.push(a):Qn(a)&&((o&ct)!==0&&h(this,St).add(a),An(a));var c=a.first;if(c!==null){a=c;continue}}for(;a!==null;){var d=a.next;if(d!==null){a=d;break}a=a.parent}}},fl=function(){for(var t=h(this,Xt);t!==null;){if(!t.is_fork){for(const[n,[,r]]of this.current)if(t.current.has(n)&&!r)return t}t=h(t,Xt)}return null},hl=function(t){var r;for(const[a,o]of t.current)!this.previous.has(a)&&t.previous.has(a)&&this.previous.set(a,t.previous.get(a)),this.current.set(a,o);for(const[a,o]of t.async_deriveds){const u=this.async_deriveds.get(a);u&&o.promise.then(u.resolve)}const n=a=>{var o=a.reactions;if(o!==null)for(const s of o){var u=s.f;if((u&Ee)!==0)n(s);else{var l=s;u&(kn|ct)&&!this.async_deriveds.has(l)&&(h(this,St).delete(l),ge(l,ke),this.schedule(l))}}};for(const a of this.current.keys())n(a);this.oncommit(()=>t.discard()),B(r=t,X,jn).call(r),I=this,B(this,X,br).call(this)},Jr=function(t){for(var n=0;n<t.length;n+=1)Ii(t[n],h(this,Qt),h(this,St))},yu=function(){var d;B(this,X,jn).call(this);for(let p=ga;p!==null;p=h(p,dn)){var t=p.id<this.id,n=[];for(const[v,[b,m]]of this.current){if(p.current.has(v)){var r=p.current.get(v)[0];if(t&&b!==r)p.current.set(v,[b,m]);else continue}n.push(v)}if(t)for(const[v,b]of this.async_deriveds){const m=p.async_deriveds.get(v);m&&b.promise.then(m.resolve)}if(h(p,Rn)){var a=[...p.current.keys()].filter(v=>!this.current.has(v));if(a.length===0)t&&p.discard();else if(n.length>0){if(t)for(const v of h(this,Pn))p.unskip_effect(v,b=>{var m;(b.f&(ct|kn))!==0?p.schedule(b):B(m=p,X,Jr).call(m,[b])});p.activate();var o=new Set,u=new Map;for(var l of n)Di(l,a,o,u);u=new Map;var s=[...p.current.keys()].filter(v=>this.current.has(v)?this.current.get(v)[0]!==v.v:!0);if(s.length>0)for(const v of h(this,lr))(v.f&(ut|Xe|yr))===0&&ya(v,s,u)&&((v.f&(kn|ct))!==0?(ge(v,ke),p.schedule(v)):h(p,Qt).add(v));if(h(p,Ge).length>0){p.apply();for(var c of h(p,Ge))B(d=p,X,si).call(d,c,[],[]);P(p,Ge,[])}p.deactivate()}}}},ci=function(){$n===null?ga=$n=this:(P($n,dn,this),P(this,Xt,$n)),$n=this},jn=function(){var t=h(this,Xt),n=h(this,dn);t===null?ga=n:P(t,dn,n),n===null?$n=t:P(n,Xt,t),this.linked=!1};let Wt=jr;function ie(e){var t=Zn;Zn=!0;try{for(var n;;){if(Vl(),I===null)return n;I.flush()}}finally{Zn=t}}function Zl(){try{Tl()}catch(e){Gt(e,ba)}}let ft=null;function Mi(e){var t=e.length;if(t!==0){for(var n=0;n<t;){var r=e[n++];if((r.f&(ut|Xe))===0&&Qn(r)&&(ft=new Set,An(r),r.deps===null&&r.first===null&&r.nodes===null&&r.teardown===null&&r.ac===null&&lo(r),(ft==null?void 0:ft.size)>0)){sn.clear();for(const a of ft){if((a.f&(ut|Xe))!==0)continue;const o=[a];let u=a.parent;for(;u!==null;)ft.has(u)&&(ft.delete(u),o.push(u)),u=u.parent;for(let l=o.length-1;l>=0;l--){const s=o[l];(s.f&(ut|Xe))===0&&An(s)}}ft.clear()}}ft=null}}function Di(e,t,n,r){if(!n.has(e)&&(n.add(e),e.reactions!==null))for(const a of e.reactions){const o=a.f;(o&Ee)!==0?Di(a,t,n,r):(o&(kn|ct))!==0&&(o&ke)===0&&ya(a,t,r)&&(ge(a,ke),wa(a))}}function ya(e,t,n){const r=n.get(e);if(r!==void 0)return r;if(e.deps!==null)for(const a of e.deps){if(M.call(t,a))return!0;if((a.f&Ee)!==0&&ya(a,t,n))return n.set(a,!0),!0}return n.set(e,!1),!1}function wa(e){I.schedule(e)}function Ni(e,t){if(!((e.f&bt)!==0&&(e.f&ye)!==0)){(e.f&ke)!==0?t.d.push(e):(e.f&mt)!==0&&t.m.push(e),ge(e,ye);for(var n=e.first;n!==null;)Ni(n,t),n=n.next}}function Ui(e){ge(e,ye);for(var t=e.first;t!==null;)Ui(t),t=t.next}function Jl(e){let t=0,n=Jn(0),r;return()=>{xa()&&(i(n),Or(()=>(t===0&&(r=tr(()=>e(()=>Xn(n)))),t+=1,()=>{Dt(()=>{t-=1,t===0&&(r==null||r(),r=void 0,Xn(n))})})))}}var Xl=Yt|tn;function Ql(e,t,n,r){new es(e,t,n,r)}class es{constructor(t,n,r,a){N(this,se);L(this,"parent");L(this,"is_pending",!1);L(this,"transform_error");N(this,We);N(this,sr,V?j:null);N(this,nt);N(this,pn);N(this,Fe);N(this,rt,null);N(this,Pe,null);N(this,Ze,null);N(this,Vt,null);N(this,gn,0);N(this,en,0);N(this,Dn,!1);N(this,cr,new Set);N(this,ur,new Set);N(this,jt,null);N(this,zr,Jl(()=>(P(this,jt,Jn(h(this,gn))),()=>{P(this,jt,null)})));var o,u;P(this,We,t),P(this,nt,n),P(this,pn,l=>{var s=U;s.b=this,s.f|=aa,r(l)}),this.parent=U.b,this.transform_error=(u=a!=null?a:(o=this.parent)==null?void 0:o.transform_error)!=null?u:(l=>l),P(this,Fe,nr(()=>{if(V){const l=h(this,sr);on();const s=l.data===mi;if(l.data.startsWith(yi)){const d=JSON.parse(l.data.slice(yi.length));B(this,se,vl).call(this,d)}else s?B(this,se,pl).call(this):B(this,se,dl).call(this)}else B(this,se,ui).call(this)},Xl)),V&&P(this,We,j)}defer_effect(t){Ii(t,h(this,cr),h(this,ur))}is_rendered(){return!this.is_pending&&(!this.parent||this.parent.is_rendered())}has_pending_snippet(){return!!h(this,nt).pending}update_pending_count(t,n){B(this,se,fi).call(this,t,n),P(this,gn,h(this,gn)+t),!(!h(this,jt)||h(this,Dn))&&(P(this,Dn,!0),Dt(()=>{P(this,Dn,!1),h(this,jt)&&Tr(h(this,jt),h(this,gn))}))}get_effect_pending(){return h(this,zr).call(this),i(h(this,jt))}error(t){if(!h(this,nt).onerror&&!h(this,nt).failed)throw t;I!=null&&I.is_fork?(h(this,rt)&&I.skip_effect(h(this,rt)),h(this,Pe)&&I.skip_effect(h(this,Pe)),h(this,Ze)&&I.skip_effect(h(this,Ze)),I.on_fork_commit(()=>{B(this,se,hi).call(this,t)})):B(this,se,hi).call(this,t)}}We=new WeakMap,sr=new WeakMap,nt=new WeakMap,pn=new WeakMap,Fe=new WeakMap,rt=new WeakMap,Pe=new WeakMap,Ze=new WeakMap,Vt=new WeakMap,gn=new WeakMap,en=new WeakMap,Dn=new WeakMap,cr=new WeakMap,ur=new WeakMap,jt=new WeakMap,zr=new WeakMap,se=new WeakSet,dl=function(){try{P(this,rt,xt(()=>h(this,pn).call(this,h(this,We))))}catch(t){this.error(t)}},vl=function(t){const n=h(this,nt).failed;n&&P(this,Ze,xt(()=>{n(h(this,We),()=>t,()=>()=>{})}))},pl=function(){const t=h(this,nt).pending;t&&(this.is_pending=!0,P(this,Pe,xt(()=>t(h(this,We)))),Dt(()=>{var n=P(this,Vt,document.createDocumentFragment()),r=wt();n.append(r),P(this,rt,B(this,se,Qr).call(this,()=>xt(()=>h(this,pn).call(this,r)))),h(this,en)===0&&(h(this,We).before(n),P(this,Vt,null),rr(h(this,Pe),()=>{P(this,Pe,null)}),B(this,se,Xr).call(this,I))}))},ui=function(){try{if(this.is_pending=this.has_pending_snippet(),P(this,en,0),P(this,gn,0),P(this,rt,xt(()=>{h(this,pn).call(this,h(this,We))})),h(this,en)>0){var t=P(this,Vt,document.createDocumentFragment());uo(h(this,rt),t);const n=h(this,nt).pending;P(this,Pe,xt(()=>n(h(this,We))))}else B(this,se,Xr).call(this,I)}catch(n){this.error(n)}},Xr=function(t){this.is_pending=!1,t.transfer_effects(h(this,cr),h(this,ur))},Qr=function(t){var n=U,r=K,a=De;kt(h(this,Fe)),Qe(h(this,Fe)),En(h(this,Fe).ctx);try{return Wt.ensure(),t()}catch(o){return Ai(o),null}finally{kt(n),Qe(r),En(a)}},fi=function(t,n){var r;if(!this.has_pending_snippet()){this.parent&&B(r=this.parent,se,fi).call(r,t,n);return}P(this,en,h(this,en)+t),h(this,en)===0&&(B(this,se,Xr).call(this,n),h(this,Pe)&&rr(h(this,Pe),()=>{P(this,Pe,null)}),h(this,Vt)&&(h(this,We).before(h(this,Vt)),P(this,Vt,null)))},hi=function(t){h(this,rt)&&(Ce(h(this,rt)),P(this,rt,null)),h(this,Pe)&&(Ce(h(this,Pe)),P(this,Pe,null)),h(this,Ze)&&(Ce(h(this,Ze)),P(this,Ze,null)),V&&(Oe(h(this,sr)),ca(),Oe(ua()));var n=h(this,nt).onerror;let r=h(this,nt).failed;var a=!1,o=!1;const u=()=>{if(a){Hl();return}a=!0,o&&Ll(),h(this,Ze)!==null&&rr(h(this,Ze),()=>{P(this,Ze,null)}),B(this,se,Qr).call(this,()=>{B(this,se,ui).call(this)})},l=s=>{try{o=!0,n==null||n(s,u),o=!1}catch(c){Gt(c,h(this,Fe)&&h(this,Fe).parent)}r&&P(this,Ze,B(this,se,Qr).call(this,()=>{try{return xt(()=>{var c=U;c.b=this,c.f|=aa,r(h(this,We),()=>s,()=>u)})}catch(c){return Gt(c,h(this,Fe).parent),null}}))};Dt(()=>{var s;try{s=this.transform_error(t)}catch(c){Gt(c,h(this,Fe)&&h(this,Fe).parent);return}s!==null&&typeof s=="object"&&typeof s.then=="function"?s.then(l,c=>Gt(c,h(this,Fe)&&h(this,Fe).parent)):l(s)})};function Fi(e,t,n,r){const a=_a;var o=e.filter(v=>!v.settled);if(n.length===0&&o.length===0){r(t.map(a));return}var u=U,l=ts(),s=o.length===1?o[0].promise:o.length>1?Promise.all(o.map(v=>v.promise)):null;function c(v){if((u.f&ut)===0){l();try{r(v)}catch(b){Gt(b,u)}Sr()}}var d=Vi();if(n.length===0){s.then(()=>c(t.map(a))).finally(d);return}function p(){Promise.all(n.map(v=>ns(v))).then(v=>c([...t.map(a),...v])).catch(v=>Gt(v,u)).finally(d)}s?s.then(()=>{l(),p(),Sr()}):p()}function ts(){var e=U,t=K,n=De,r=I;return function(o=!0){kt(e),Qe(t),En(n),o&&(e.f&ut)===0&&(r==null||r.activate(),r==null||r.apply())}}function Sr(e=!0){kt(null),Qe(null),En(null),e&&(I==null||I.deactivate())}function Vi(){var e=U,t=e.b,n=I,r=t.is_rendered();return t.update_pending_count(1,n),n.increment(r,e),()=>{t.update_pending_count(-1,n),n.decrement(r,e)}}function _a(e){var t=Ee|ke;return U!==null&&(U.f|=tn),{ctx:De,deps:null,effects:null,equals:gi,f:t,fn:e,reactions:null,rv:0,v:me,wv:0,parent:U,ac:null}}const Cr=Symbol("obsolete");function ns(e,t,n){let r=U;r===null&&El();var a=void 0,o=Jn(me),u=!K,l=new Set;return vs(()=>{var b;var s=U,c=pi();a=c.promise;try{Promise.resolve(e()).then(c.resolve,m=>{m!==kr&&c.reject(m)}).finally(Sr)}catch(m){c.reject(m),Sr()}var d=I;if(u){if((s.f&Kt)!==0)var p=Vi();if(r.b.is_rendered())(b=d.async_deriveds.get(s))==null||b.reject(Cr);else for(const m of l.values())m.reject(Cr);l.add(c),d.async_deriveds.set(s,c)}const v=(m,S=void 0)=>{p==null||p(),l.delete(c),S!==Cr&&(d.activate(),S?(o.f|=qt,Tr(o,S)):((o.f&qt)!==0&&(o.f^=qt),Tr(o,m)),d.deactivate())};c.promise.then(v,m=>v(null,m||"unknown"))}),Ir(()=>{for(const s of l)s.reject(Cr)}),new Promise(s=>{function c(d){function p(){d===a?s(o):c(a)}d.then(p,p)}c(a)})}function Le(e){const t=_a(e);return Wi(t),t}function rs(e){var t=e.effects;if(t!==null){e.effects=null;for(var n=0;n<t.length;n+=1)Ce(t[n])}}function ka(e){var t,n=U,r=e.parent;if(!Ut&&r!==null&&e.v!==me&&(r.f&(ut|Xe))!==0)return jl(),e.v;kt(r);try{e.f&=~nn,rs(e),t=eo(e)}finally{kt(n)}return t}function ji(e){var t=ka(e);if(!e.equals(t)&&(e.wv=Xi(),(!(I!=null&&I.is_fork)||e.deps===null)&&(I!==null?(I.capture(e,t,!0),Wn==null||Wn.capture(e,t,!0)):e.v=t,e.deps===null))){ge(e,ye);return}Ut||(Se!==null?(xa()||I!=null&&I.is_fork)&&Se.set(e,t):va(e))}function as(e){var t,n;if(e.effects!==null)for(const r of e.effects)(r.teardown||r.ac)&&((t=r.teardown)==null||t.call(r),(n=r.ac)==null||n.abort(kr),r.fn!==null&&(r.teardown=Bt),r.ac=null,er(r,0),Sa(r))}function zi(e){if(e.effects!==null)for(const t of e.effects)t.teardown&&t.fn!==null&&An(t)}let $r=new Set;const sn=new Map;let Hi=!1;function Jn(e,t){var n={f:0,v:e,reactions:null,equals:gi,rv:0,wv:0};return n}function H(e,t){const n=Jn(e);return Wi(n),n}function Bi(e,t=!1,n=!0){const r=Jn(e);return t||(r.equals=kl),r}function A(e,t,n=!1){K!==null&&(!ht||(K.f&yr)!==0)&&ki()&&(K.f&(Ee|ct|kn|yr))!==0&&(et===null||!M.call(et,e))&&Ol();let r=n?Nt(t):t;return Tr(e,r,Er)}function Tr(e,t,n=null){if(!e.equals(t)){sn.set(e,Ut?t:e.v);var r=Wt.ensure();if(r.capture(e,t),(e.f&Ee)!==0){const a=e;(e.f&ke)!==0&&ka(a),Se===null&&va(a)}e.wv=Xi(),Ki(e,ke,n),U!==null&&(U.f&ye)!==0&&(U.f&(bt|Lt))===0&&(tt===null?ss([e]):tt.push(e)),!r.is_fork&&$r.size>0&&!Hi&&is()}return t}function is(){Hi=!1;for(const e of $r){(e.f&ye)!==0&&ge(e,mt);let t;try{t=Qn(e)}catch{t=!0}t&&An(e)}$r.clear()}function Xn(e){A(e,e.v+1)}function Ki(e,t,n){var r=e.reactions;if(r!==null)for(var a=r.length,o=0;o<a;o++){var u=r[o],l=u.f,s=(l&ke)===0;if(s&&ge(u,t),(l&yr)!==0)$r.add(u);else if((l&Ee)!==0){var c=u;Se==null||Se.delete(c),(l&nn)===0&&(l&Je&&(U===null||(U.f&wr)===0)&&(u.f|=nn),Ki(c,mt,n))}else if(s){var d=u;(l&ct)!==0&&ft!==null&&ft.add(d),n!==null?n.push(d):wa(d)}}}function os(e,t){if(t){const n=document.body;e.autofocus=!0,Dt(()=>{document.activeElement===n&&e.focus()})}}let Yi=!1;function qi(){Yi||(Yi=!0,document.addEventListener("reset",e=>{Promise.resolve().then(()=>{var t;if(!e.defaultPrevented)for(const n of e.target.elements)(t=n[Hn])==null||t.call(n)})},{capture:!0}))}function Ar(e){var t=K,n=U;Qe(null),kt(null);try{return e()}finally{Qe(t),kt(n)}}function ls(e,t,n,r=n){e.addEventListener(t,()=>Ar(n));const a=e[Hn];a?e[Hn]=()=>{a(),r(!0)}:e[Hn]=()=>r(!0),qi()}let Rr=!1,Ut=!1;function Gi(e){Ut=e}let K=null,ht=!1;function Qe(e){K=e}let U=null;function kt(e){U=e}let et=null;function Wi(e){K!==null&&(et===null?et=[e]:et.push(e))}let Ne=null,Ye=0,tt=null;function ss(e){tt=e}let Zi=1,cn=0,un=cn;function Ji(e){un=e}function Xi(){return++Zi}function Qn(e){var t=e.f;if((t&ke)!==0)return!0;if(t&Ee&&(e.f&=~nn),(t&mt)!==0){for(var n=e.deps,r=n.length,a=0;a<r;a++){var o=n[a];if(Qn(o)&&ji(o),o.wv>e.wv)return!0}(t&Je)!==0&&Se===null&&ge(e,ye)}return!1}function Qi(e,t,n=!0){var r=e.reactions;if(r!==null&&!(et!==null&&M.call(et,e)))for(var a=0;a<r.length;a++){var o=r[a];(o.f&Ee)!==0?Qi(o,t,!1):t===o&&(n?ge(o,ke):(o.f&ye)!==0&&ge(o,mt),wa(o))}}function eo(e){var S,F;var t=Ne,n=Ye,r=tt,a=K,o=et,u=De,l=ht,s=un,c=e.f;Ne=null,Ye=0,tt=null,K=(c&(bt|Lt))===0?e:null,et=null,En(e.ctx),ht=!1,un=++cn,e.ac!==null&&(Ar(()=>{e.ac.abort(kr)}),e.ac=null);try{e.f|=wr;var d=e.fn,p=d();e.f|=Kt;var v=e.deps,b=I==null?void 0:I.is_fork;if(Ne!==null){var m;if(b||er(e,Ye),v!==null&&Ye>0)for(v.length=Ye+Ne.length,m=0;m<Ne.length;m++)v[Ye+m]=Ne[m];else e.deps=v=Ne;if(xa()&&(e.f&Je)!==0)for(m=Ye;m<v.length;m++)((F=(S=v[m]).reactions)!=null?F:S.reactions=[]).push(e)}else!b&&v!==null&&Ye<v.length&&(er(e,Ye),v.length=Ye);if(ki()&&tt!==null&&!ht&&v!==null&&(e.f&(Ee|mt|ke))===0)for(m=0;m<tt.length;m++)Qi(tt[m],e);if(a!==null&&a!==e){if(cn++,a.deps!==null)for(let T=0;T<n;T+=1)a.deps[T].rv=cn;if(t!==null)for(const T of t)T.rv=cn;tt!==null&&(r===null?r=tt:r.push(...tt))}return(e.f&qt)!==0&&(e.f^=qt),p}catch(T){return Ai(T)}finally{e.f^=wr,Ne=t,Ye=n,tt=r,K=a,et=o,En(u),ht=l,un=s}}function cs(e,t){let n=t.reactions;if(n!==null){var r=x.call(n,e);if(r!==-1){var a=n.length-1;a===0?n=t.reactions=null:(n[r]=n[a],n.pop())}}if(n===null&&(t.f&Ee)!==0&&(Ne===null||!M.call(Ne,t))){var o=t;(o.f&Je)!==0&&(o.f^=Je,o.f&=~nn),o.v!==me&&va(o),as(o),er(o,0)}}function er(e,t){var n=e.deps;if(n!==null)for(var r=t;r<n.length;r++)cs(e,n[r])}function An(e){var t=e.f;if((t&ut)===0){ge(e,ye);var n=U,r=Rr;U=e,Rr=!0;try{(t&(ct|ra))!==0?ps(e):Sa(e),io(e);var a=eo(e);e.teardown=typeof a=="function"?a:null,e.wv=Zi;var o;y&&Pl&&(e.f&ke)!==0&&e.deps}finally{Rr=r,U=n}}}async function fn(){await Promise.resolve(),ie()}function i(e){var d;var t=e.f,n=(t&Ee)!==0;if(K!==null&&!ht){var r=U!==null&&(U.f&ut)!==0;if(!r&&(et===null||!M.call(et,e))){var a=K.deps;if((K.f&wr)!==0)e.rv<cn&&(e.rv=cn,Ne===null&&a!==null&&a[Ye]===e?Ye++:Ne===null?Ne=[e]:Ne.push(e));else{((d=K.deps)!=null?d:K.deps=[]).push(e);var o=e.reactions;o===null?e.reactions=[K]:M.call(o,K)||o.push(K)}}}if(Ut&&sn.has(e))return sn.get(e);if(n){var u=e;if(Ut){var l=u.v;return((u.f&ye)===0&&u.reactions!==null||no(u))&&(l=ka(u)),sn.set(u,l),l}var s=(u.f&Je)===0&&!ht&&K!==null&&(Rr||(K.f&Je)!==0),c=(u.f&Kt)===0;Qn(u)&&(s&&(u.f|=Je),ji(u)),s&&!c&&(zi(u),to(u))}if(Se!=null&&Se.has(e))return Se.get(e);if((e.f&qt)!==0)throw e.v;return e.v}function to(e){var t;if(e.f|=Je,e.deps!==null)for(const n of e.deps)((t=n.reactions)!=null?t:n.reactions=[]).push(e),(n.f&Ee)!==0&&(n.f&Je)===0&&(zi(n),to(n))}function no(e){if(e.v===me)return!0;if(e.deps===null)return!1;for(const t of e.deps)if(sn.has(t)||(t.f&Ee)!==0&&no(t))return!0;return!1}function tr(e){var t=ht;try{return ht=!0,e()}finally{ht=t}}function us(e){U===null&&(K===null&&$l(),Cl()),Ut&&Sl()}function fs(e,t){var n=t.last;n===null?t.last=t.first=e:(n.next=e,e.prev=n,t.last=e)}function dt(e,t){var u;var n=U;n!==null&&(n.f&Xe)!==0&&(e|=Xe);var r={ctx:De,deps:null,nodes:null,f:e|ke|Je,first:null,fn:t,last:null,next:null,parent:n,b:n&&n.b,prev:null,teardown:null,wv:0,ac:null};I==null||I.register_created_effect(r);var a=r;if((e&_n)!==0)Tn!==null?Tn.push(r):Wt.ensure().schedule(r);else if(t!==null){try{An(r)}catch(l){throw Ce(r),l}a.deps===null&&a.teardown===null&&a.nodes===null&&a.first===a.last&&(a.f&tn)===0&&(a=a.first,(e&ct)!==0&&(e&Yt)!==0&&a!==null&&(a.f|=Yt))}if(a!==null&&(a.parent=n,n!==null&&fs(a,n),K!==null&&(K.f&Ee)!==0&&(e&Lt)===0)){var o=K;((u=o.effects)!=null?u:o.effects=[]).push(a)}return r}function xa(){return K!==null&&!ht}function Ir(e){const t=dt(mr,null);return ge(t,ye),t.teardown=e,t}function Ue(e){var a;us();var t=U.f,n=!K&&(t&bt)!==0&&(t&Kt)===0;if(n){var r=De;((a=r.e)!=null?a:r.e=[]).push(e)}else return ro(e)}function ro(e){return dt(_n|yl,e)}function hs(e){Wt.ensure();const t=dt(Lt|tn,e);return()=>{Ce(t)}}function ds(e){Wt.ensure();const t=dt(Lt|tn,e);return(n={})=>new Promise(r=>{n.outro?rr(t,()=>{Ce(t),r(void 0)}):(Ce(t),r(void 0))})}function Ea(e){return dt(_n,e)}function vs(e){return dt(kn|tn,e)}function Or(e,t=0){return dt(mr|t,e)}function Te(e,t=[],n=[],r=[]){Fi(r,t,n,a=>{dt(mr,()=>e(...a.map(i)))})}function nr(e,t=0){var n=dt(ct|t,e);return n}function ao(e,t=0){var n=dt(ra|t,e);return n}function xt(e){return dt(bt|tn,e)}function io(e){var t=e.teardown;if(t!==null){const n=Ut,r=K;Gi(!0),Qe(null);try{t.call(null)}finally{Gi(n),Qe(r)}}}function Sa(e,t=!1){var n=e.first;for(e.first=e.last=null;n!==null;){const a=n.ac;a!==null&&Ar(()=>{a.abort(kr)});var r=n.next;(n.f&Lt)!==0?n.parent=null:Ce(n,t),n=r}}function ps(e){for(var t=e.first;t!==null;){var n=t.next;(t.f&bt)===0&&Ce(t),t=n}}function Ce(e,t=!0){var n=!1;(t||(e.f&ml)!==0)&&e.nodes!==null&&e.nodes.end!==null&&(oo(e.nodes.start,e.nodes.end),n=!0),ge(e,ia),Sa(e,t&&!n),er(e,0);var r=e.nodes&&e.nodes.t;if(r!==null)for(const o of r)o.stop();io(e),e.f^=ia,e.f|=ut;var a=e.parent;a!==null&&a.first!==null&&lo(e),e.next=e.prev=e.teardown=e.ctx=e.deps=e.fn=e.nodes=e.ac=e.b=null}function oo(e,t){for(;e!==null;){var n=e===t?null:_t(e);e.remove(),e=n}}function lo(e){var t=e.parent,n=e.prev,r=e.next;n!==null&&(n.next=r),r!==null&&(r.prev=n),t!==null&&(t.first===e&&(t.first=r),t.last===e&&(t.last=n))}function rr(e,t,n=!0){var r=[];so(e,r,!0);var a=()=>{n&&Ce(e),t&&t()},o=r.length;if(o>0){var u=()=>--o||a();for(var l of r)l.out(u)}else a()}function so(e,t,n){if((e.f&Xe)===0){e.f^=Xe;var r=e.nodes&&e.nodes.t;if(r!==null)for(const l of r)(l.is_global||n)&&t.push(l);for(var a=e.first;a!==null;){var o=a.next;if((a.f&Lt)===0){var u=(a.f&Yt)!==0||(a.f&bt)!==0&&(e.f&ct)!==0;so(a,t,u?n:!1)}a=o}}}function gs(e){co(e,!0)}function co(e,t){if((e.f&Xe)!==0){e.f^=Xe,(e.f&ye)===0&&(ge(e,ke),Wt.ensure().schedule(e));for(var n=e.first;n!==null;){var r=n.next,a=(n.f&Yt)!==0||(n.f&bt)!==0;co(n,a?t:!1),n=r}var o=e.nodes&&e.nodes.t;if(o!==null)for(const u of o)(u.is_global||t)&&u.in()}}function uo(e,t){if(e.nodes)for(var n=e.nodes.start,r=e.nodes.end;n!==null;){var a=n===r?null:_t(n);t.append(n),n=a}}function fo(e){const t={get:n=>Gn(t.store)[n],set:(n,r)=>{typeof n=="string"?Object.assign(Gn(t.store),{[n]:r}):Object.assign(Gn(t.store),n),t.store.set(Gn(t.store))},store:ql(e)};return t}globalThis.$altcha=globalThis.$altcha||{algorithms:new Map,defaults:fo({}),i18n:fo({}),instances:new Set,plugins:new Set};const bs={ariaLinkLabel:"Altcha (official website)",cancel:"Cancel",enterCode:"Enter code",enterCodeAria:"Enter code you hear. Press Space to play audio.",enterCodeFromImage:"To proceed, please enter the code from the image below.",error:"Verification failed. Try again later.",expired:"Verification expired. Try again.",footer:'Protected by <a href="https://altcha.org/" tabindex="-1" target="_blank" aria-label="Altcha (official website)">ALTCHA</a>',getAudioChallenge:"Get an audio challenge",label:"I'm not a robot",loading:"Loading...",reload:"Reload",verify:"Verify",verificationRequired:"Verification required!",verified:"Verified",verifying:"Verifying...",waitAlert:"Verifying... please wait."};globalThis.$altcha.i18n.set("en",bs);const ms="5";typeof window!="undefined"&&((zo=(jo=(Vo=window.__svelte)!=null?Vo:window.__svelte={}).v)!=null?zo:jo.v=new Set).add(ms);const hn=Symbol("events"),ho=new Set,Ca=new Set;function vo(e,t,n,r={}){function a(o){if(r.capture||$a.call(t,o),!o.cancelBubble)return Ar(()=>n==null?void 0:n.call(this,o))}return e.startsWith("pointer")||e.startsWith("touch")||e==="wheel"?Dt(()=>{t.addEventListener(e,a,r)}):t.addEventListener(e,a,r),a}function we(e,t,n,r,a){var o={capture:r,passive:a},u=vo(e,t,n,o);(t===document.body||t===window||t===document||t instanceof HTMLMediaElement)&&Ir(()=>{t.removeEventListener(e,u,o)})}function Lr(e,t,n){var r;((r=t[hn])!=null?r:t[hn]={})[e]=n}function Pr(e){for(var t=0;t<e.length;t++)ho.add(e[t]);for(var n of Ca)n(e)}let po=null;function $a(e){var F,T;var t=this,n=t.ownerDocument,r=e.type,a=((F=e.composedPath)==null?void 0:F.call(e))||[],o=a[0]||e.target;po=e;var u=0,l=po===e&&e[hn];if(l){var s=a.indexOf(l);if(s!==-1&&(t===document||t===window)){e[hn]=t;return}var c=a.indexOf(t);if(c===-1)return;s<=c&&(u=s)}if(o=a[u]||e.target,o!==t){st(e,"currentTarget",{configurable:!0,get(){return o||n}});var d=K,p=U;Qe(null),kt(null);try{for(var v,b=[];o!==null;){var m=o.assignedSlot||o.parentNode||o.host||null;try{var S=(T=o[hn])==null?void 0:T[r];S!=null&&(!o.disabled||e.target===o)&&S.call(o,e)}catch(re){v?b.push(re):v=re}if(e.cancelBubble||m===t||m===null)break;o=m}if(v){for(let re of b)queueMicrotask(()=>{throw re});throw v}}finally{e[hn]=t,delete e.currentTarget,Qe(d),kt(p)}}}const Ta=((Ho=globalThis==null?void 0:globalThis.window)==null?void 0:Ho.trustedTypes)&&globalThis.window.trustedTypes.createPolicy("svelte-trusted-html",{createHTML:e=>e});function ys(e){var t;return(t=Ta==null?void 0:Ta.createHTML(e))!=null?t:e}function go(e){var t=da("template");return t.innerHTML=ys(e.replaceAll("<!>","<!---->")),t.content}function qe(e,t){var n=U;n.nodes===null&&(n.nodes={start:e,end:t,a:null,t:null})}function fe(e,t){var n=(t&Ml)!==0,r=(t&Dl)!==0,a,o=!e.startsWith("<!>");return()=>{if(V)return qe(j,null),j;a===void 0&&(a=go(o?e:"<!>"+e),n||(a=Ke(a)));var u=r||Ci?document.importNode(a,!0):a.cloneNode(!0);if(n){var l=Ke(u),s=u.lastChild;qe(l,s)}else qe(u,u);return u}}function ws(e,t,n="svg"){var r=!e.startsWith("<!>"),a=`<${n}>${r?e:"<!>"+e}</${n}>`,o;return()=>{if(V)return qe(j,null),j;if(!o){var u=go(a),l=Ke(u);o=Ke(l)}var s=o.cloneNode(!0);return qe(s,s),s}}function Aa(e,t){return ws(e,t,"svg")}function Mr(e=""){if(!V){var t=wt(e+"");return qe(t,t),t}var n=j;return n.nodeType!==Kn?(n.before(n=wt()),Oe(n)):xr(n),qe(n,n),n}function bo(){if(V)return qe(j,null),j;var e=document.createDocumentFragment(),t=document.createComment(""),n=wt();return e.append(t,n),qe(t,n),e}function q(e,t){if(V){var n=U;((n.f&Kt)===0||n.nodes.end===null)&&(n.nodes.end=j),on();return}e!==null&&e.before(t)}function _s(e){return e.endsWith("capture")&&e!=="gotpointercapture"&&e!=="lostpointercapture"}const ks=["beforeinput","click","change","dblclick","contextmenu","focusin","focusout","input","keydown","keyup","mousedown","mousemove","mouseout","mouseover","mouseup","pointerdown","pointermove","pointerout","pointerover","pointerup","touchend","touchmove","touchstart"];function xs(e){return ks.includes(e)}const Es={formnovalidate:"formNoValidate",ismap:"isMap",nomodule:"noModule",playsinline:"playsInline",readonly:"readOnly",defaultvalue:"defaultValue",defaultchecked:"defaultChecked",srcobject:"srcObject",novalidate:"noValidate",allowfullscreen:"allowFullscreen",disablepictureinpicture:"disablePictureInPicture",disableremoteplayback:"disableRemotePlayback"};function Ss(e){var t;return e=e.toLowerCase(),(t=Es[e])!=null?t:e}const Cs=["touchstart","touchmove"];function $s(e){return Cs.includes(e)}function Et(e,t){var r;var n=t==null?"":typeof t=="object"?`${t}`:t;n!==((r=e[zn])!=null?r:e[zn]=e.nodeValue)&&(e[zn]=n,e.nodeValue=`${n}`)}function mo(e,t){return yo(e,t)}function Ts(e,t){var u;ha(),t.intro=(u=t.intro)!=null?u:!1;const n=t.target,r=V,a=j;try{for(var o=Ke(n);o&&(o.nodeType!==Yn||o.data!==sa);)o=_t(o);if(!o)throw rn;yt(!0),Oe(o);const l=yo(e,{...t,anchor:o});return yt(!1),l}catch(l){if(l instanceof Error&&l.message.split(`
`).some(s=>s.startsWith("https://svelte.dev/e/")))throw l;return l!==rn&&console.warn("Failed to hydrate: ",l),t.recover===!1&&Al(),ha(),Kl(n),yt(!1),mo(e,t)}finally{yt(r),Oe(a)}}const Dr=new Map;function yo(e,{target:t,anchor:n,props:r={},events:a,context:o,intro:u=!0,transformError:l}){ha();var s=void 0,c=ds(()=>{var d=n!=null?n:t.appendChild(wt());Ql(d,{pending:()=>{}},b=>{Pt({});var m=De;if(o&&(m.c=o),a&&(r.$$events=a),V&&qe(b,null),s=e(b,r)||{},V&&(U.nodes.end=j,j===null||j.nodeType!==Yn||j.data!==wi))throw qn(),rn;Mt()},l);var p=new Set,v=b=>{for(var m=0;m<b.length;m++){var S=b[m];if(!p.has(S)){p.add(S);var F=$s(S);for(const ve of[t,document]){var T=Dr.get(ve);T===void 0&&(T=new Map,Dr.set(ve,T));var re=T.get(S);re===void 0?(ve.addEventListener(S,$a,{passive:F}),T.set(S,1)):T.set(S,re+1)}}}};return v(ze(ho)),Ca.add(v),()=>{var F;for(var b of p)for(const T of[t,document]){var m=Dr.get(T),S=m.get(b);--S==0?(T.removeEventListener(b,$a),m.delete(b),m.size===0&&Dr.delete(T)):m.set(b,S)}Ca.delete(v),d!==n&&((F=d.parentNode)==null||F.removeChild(d))}});return Ra.set(s,c),s}let Ra=new WeakMap;function As(e,t){const n=Ra.get(e);return n?(Ra.delete(e),n(t)):Promise.resolve()}class Nr{constructor(t,n=!0){L(this,"anchor");N(this,vt,new Map);N(this,zt,new Map);N(this,pt,new Map);N(this,bn,new Set);N(this,fr,!0);N(this,Hr,t=>{if(h(this,vt).has(t)){var n=h(this,vt).get(t),r=h(this,zt).get(n);if(r)gs(r),h(this,bn).delete(n);else{var a=h(this,pt).get(n);a&&(h(this,zt).set(n,a.effect),h(this,pt).delete(n),a.fragment.lastChild.remove(),this.anchor.before(a.fragment),r=a.effect)}for(const[o,u]of h(this,vt)){if(h(this,vt).delete(o),o===t)break;const l=h(this,pt).get(u);l&&(Ce(l.effect),h(this,pt).delete(u))}for(const[o,u]of h(this,zt)){if(o===n||h(this,bn).has(o))continue;const l=()=>{if(Array.from(h(this,vt).values()).includes(o)){var c=document.createDocumentFragment();uo(u,c),c.append(wt()),h(this,pt).set(o,{effect:u,fragment:c})}else Ce(u);h(this,bn).delete(o),h(this,zt).delete(o)};h(this,fr)||!r?(h(this,bn).add(o),rr(u,l,!1)):l()}}});N(this,Ka,t=>{h(this,vt).delete(t);const n=Array.from(h(this,vt).values());for(const[r,a]of h(this,pt))n.includes(r)||(Ce(a.effect),h(this,pt).delete(r))});this.anchor=t,P(this,fr,n)}ensure(t,n){var r=I;n&&!h(this,zt).has(t)&&!h(this,pt).has(t)&&h(this,zt).set(t,xt(()=>n(this.anchor))),h(this,vt).set(r,t),V&&(this.anchor=j),h(this,Hr).call(this,r)}}vt=new WeakMap,zt=new WeakMap,pt=new WeakMap,bn=new WeakMap,fr=new WeakMap,Hr=new WeakMap,Ka=new WeakMap;function Rs(e,t,...n){var r=new Nr(e);nr(()=>{var o;const a=(o=t())!=null?o:null;r.ensure(a,a&&(u=>a(u,...n)))},Yt)}function Ia(e){De===null&&xl(),Ue(()=>{const t=tr(e);if(typeof t=="function")return t})}function _e(e,t,n=!1){var r;V&&(r=j,on());var a=new Nr(e),o=n?Yt:0;function u(l,s){if(V){var c=Ei(r);if(l!==parseInt(c.substring(1))){var d=ua();Oe(d),a.anchor=d,yt(!1),a.ensure(l,s),yt(!0);return}}a.ensure(l,s)}nr(()=>{var l=!1;t((s,c=0)=>{l=!0,u(c,s)}),l||u(-1,null)},o)}const Is=Symbol("NaN");function Os(e,t,n){V&&on();var r=new Nr(e);nr(()=>{var a=t();a!==a&&(a=Is),r.ensure(a,n)})}function wo(e,t,n=!1,r=!1,a=!1,o=!1){var u=e,l="";if(n){var s=e;V&&(u=Oe(Ke(s)))}Te(()=>{var S;var c=U;if(l===(l=(S=t())!=null?S:"")){V&&on();return}if(n&&!V){c.nodes=null,s.innerHTML=l,l!==""&&qe(Ke(s),s.lastChild);return}if(c.nodes!==null&&(oo(c.nodes.start,c.nodes.end),c.nodes=null),l!==""){if(V){j.data;for(var d=on(),p=d;d!==null&&(d.nodeType!==Yn||d.data!=="");)p=d,d=_t(d);if(d===null)throw qn(),rn;qe(j,p),u=Oe(d);return}var v=r?Nl:a?Ul:void 0,b=da(r?"svg":a?"math":"template",v);b.innerHTML=l;var m=r||a?b:b.content;if(qe(Ke(m),m.lastChild),r||a)for(;Ke(m);)u.before(Ke(m));else u.before(m)}})}function Ls(e,t,n){var r;V&&(r=j,on());var a=new Nr(e);nr(()=>{var d;var o=(d=t())!=null?d:null;if(V){var u=Ei(r),l=u===sa,s=o!==null;if(l!==s){var c=ua();Oe(c),a.anchor=c,yt(!1),a.ensure(o,o&&(p=>n(p,o))),yt(!0);return}}a.ensure(o,o&&(p=>n(p,o)))},Yt)}function Ps(e,t){var n=void 0,r;ao(()=>{n!==(n=t())&&(r&&(Ce(r),r=null),n&&(r=xt(()=>{Ea(()=>n(e))})))})}function _o(e){var t,n,r="";if(typeof e=="string"||typeof e=="number")r+=e;else if(typeof e=="object")if(Array.isArray(e)){var a=e.length;for(t=0;t<a;t++)e[t]&&(n=_o(e[t]))&&(r&&(r+=" "),r+=n)}else for(n in e)e[n]&&(r&&(r+=" "),r+=n);return r}function Ms(){for(var e,t,n=0,r="",a=arguments.length;n<a;n++)(e=arguments[n])&&(t=_o(e))&&(r&&(r+=" "),r+=t);return r}function Ds(e){return typeof e=="object"?Ms(e):e!=null?e:""}const ko=[...` 	
\r\f \v\uFEFF`];function Ns(e,t,n){var r=e==null?"":""+e;if(n){for(var a of Object.keys(n))if(n[a])r=r?r+" "+a:a;else if(r.length)for(var o=a.length,u=0;(u=r.indexOf(a,u))>=0;){var l=u+o;(u===0||ko.includes(r[u-1]))&&(l===r.length||ko.includes(r[l]))?r=(u===0?"":r.substring(0,u))+r.substring(l+1):u=l}}return r===""?null:r}function xo(e,t=!1){var n=t?" !important;":";",r="";for(var a of Object.keys(e)){var o=e[a];o!=null&&o!==""&&(r+=" "+a+": "+o+n)}return r}function Oa(e){return e[0]!=="-"||e[1]!=="-"?e.toLowerCase():e}function Us(e,t){if(t){var n="",r,a;if(Array.isArray(t)?(r=t[0],a=t[1]):r=t,e){e=String(e).replaceAll(/\s*\/\*.*?\*\/\s*/g,"").trim();var o=!1,u=0,l=!1,s=[];r&&s.push(...Object.keys(r).map(Oa)),a&&s.push(...Object.keys(a).map(Oa));var c=0,d=-1;const S=e.length;for(var p=0;p<S;p++){var v=e[p];if(l?v==="/"&&e[p-1]==="*"&&(l=!1):o?o===v&&(o=!1):v==="/"&&e[p+1]==="*"?l=!0:v==='"'||v==="'"?o=v:v==="("?u++:v===")"&&u--,!l&&o===!1&&u===0){if(v===":"&&d===-1)d=p;else if(v===";"||p===S-1){if(d!==-1){var b=Oa(e.substring(c,d).trim());if(!s.includes(b)){v!==";"&&p++;var m=e.substring(c,p).trim();n+=" "+m+";"}}c=p+1,d=-1}}}}return r&&(n+=xo(r)),a&&(n+=xo(a,!0)),n=n.trim(),n===""?null:n}return e==null?null:String(e)}function Fs(e,t,n,r,a,o){var u=e[oa];if(V||u!==n||u===void 0){var l=Ns(n,r,o);(!V||l!==e.getAttribute("class"))&&(l==null?e.removeAttribute("class"):t?e.className=l:e.setAttribute("class",l)),e[oa]=n}else if(o&&a!==o)for(var s in o){var c=!!o[s];(a==null||c!==!!a[s])&&e.classList.toggle(s,c)}return o}function La(e,t={},n,r){for(var a in n){var o=n[a];t[a]!==o&&(n[a]==null?e.style.removeProperty(a):e.style.setProperty(a,o,r))}}function Vs(e,t,n,r){var a=e[la];if(V||a!==t){var o=Us(t,r);(!V||o!==e.getAttribute("style"))&&(o==null?e.removeAttribute("style"):e.style.cssText=o),e[la]=t}else r&&(Array.isArray(r)?(La(e,n==null?void 0:n[0],r[0]),La(e,n==null?void 0:n[1],r[1],"important")):La(e,n,r));return r}function Pa(e,t,n=!1){if(e.multiple){if(t==null)return;if(!w(t))return zl();for(var r of e.options)r.selected=t.includes(Eo(r));return}for(r of e.options){var a=Eo(r);if(Bl(a,t)){r.selected=!0;return}}(!n||t!==void 0)&&(e.selectedIndex=-1)}function js(e){var t=new MutationObserver(()=>{Pa(e,e.__value)});t.observe(e,{childList:!0,subtree:!0,attributes:!0,attributeFilter:["value"]}),Ir(()=>{t.disconnect()})}function Eo(e){return"__value"in e?e.__value:e.value}const ar=Symbol("class"),ir=Symbol("style"),So=Symbol("is custom element"),Co=Symbol("is html"),zs=Bn?"link":"LINK",Hs=Bn?"input":"INPUT",Bs=Bn?"option":"OPTION",Ks=Bn?"select":"SELECT",Ys=Bn?"progress":"PROGRESS";function Ma(e){if(V){var t=!1,n=()=>{if(!t){if(t=!0,e.hasAttribute("value")){var r=e.value;te(e,"value",null),e.value=r}if(e.hasAttribute("checked")){var a=e.checked;te(e,"checked",null),e.checked=a}}};e[Hn]=n,Dt(n),qi()}}function qs(e,t){var n=Da(e);n.value===(n.value=t!=null?t:void 0)||e.value===t&&(t!==0||e.nodeName!==Ys)||(e.value=t!=null?t:"")}function Gs(e,t){t?e.hasAttribute("selected")||e.setAttribute("selected",""):e.removeAttribute("selected")}function te(e,t,n,r){var a=Da(e);V&&(a[t]=e.getAttribute(t),t==="src"||t==="srcset"||t==="href"&&e.nodeName===zs)||a[t]!==(a[t]=n)&&(t==="loading"&&(e[_l]=n),n==null?e.removeAttribute(t):typeof n!="string"&&To(e).includes(t)?e[t]=n:e.setAttribute(t,n))}function Ws(e,t,n,r,a=!1,o=!1){var $t;if(V&&a&&e.nodeName===Hs){var u=e,l=u.type==="checkbox"?"defaultChecked":"defaultValue";l in n||Ma(u)}var s=Da(e),c=s[So],d=!s[Co];let p=V&&c;p&&yt(!1);var v=t||{},b=e.nodeName===Bs;for(var m in t)m in n||(n[m]=null);n.class?n.class=Ds(n.class):n[ar]&&(n.class=null),n[ir]&&(($t=n.style)!=null||(n.style=null));var S=To(e);for(const R in n){let G=n[R];if(b&&R==="value"&&G==null){e.value=e.__value="",v[R]=G;continue}if(R==="class"){var F=e.namespaceURI==="http://www.w3.org/1999/xhtml";Fs(e,F,G,r,t==null?void 0:t[ar],n[ar]),v[R]=G,v[ar]=n[ar];continue}if(R==="style"){Vs(e,G,t==null?void 0:t[ir],n[ir]),v[R]=G,v[ir]=n[ir];continue}var T=v[R];if(!(G===T&&!(G===void 0&&e.hasAttribute(R)))){v[R]=G;var re=R[0]+R[1];if(re!=="$$")if(re==="on"){const be={},Q="$$"+R;let Z=R.slice(2);var ve=xs(Z);if(_s(Z)&&(Z=Z.slice(0,-7),be.capture=!0),!ve&&T){if(G!=null)continue;e.removeEventListener(Z,v[Q],be),v[Q]=null}if(ve)Lr(Z,e,G),Pr([Z]);else if(G!=null){let Tt=function(Me){v[R].call(this,Me)};v[Q]=vo(Z,e,Tt,be)}}else if(R==="style")te(e,R,G);else if(R==="autofocus")os(e,!!G);else if(!c&&(R==="__value"||R==="value"&&G!=null))e.value=e.__value=G;else if(R==="selected"&&b)Gs(e,G);else{var W=R;d||(W=Ss(W));var Ae=W==="defaultValue"||W==="defaultChecked";if(G==null&&!c&&!Ae)if(s[R]=null,W==="value"||W==="checked"){let be=e;const Q=t===void 0;if(W==="value"){let Z=be.defaultValue;be.removeAttribute(W),be.defaultValue=Z,be.value=be.__value=Q?Z:null}else{let Z=be.defaultChecked;be.removeAttribute(W),be.defaultChecked=Z,be.checked=Q?Z:!1}}else e.removeAttribute(R);else Ae||S.includes(W)&&(c||typeof G!="string")?(e[W]=G,W in s&&(s[W]=me)):typeof G!="function"&&te(e,W,G)}}}return p&&yt(!0),v}function Ur(e,t,n=[],r=[],a=[],o,u=!1,l=!1){Fi(a,n,r,s=>{var c=void 0,d={},p=e.nodeName===Ks,v=!1;if(ao(()=>{var m=t(...s.map(i)),S=Ws(e,c,m,o,u,l);v&&p&&"value"in m&&Pa(e,m.value);for(let T of Object.getOwnPropertySymbols(d))m[T]||Ce(d[T]);for(let T of Object.getOwnPropertySymbols(m)){var F=m[T];T.description===Fl&&(!c||F!==c[T])&&(d[T]&&Ce(d[T]),d[T]=xt(()=>Ps(e,()=>F))),S[T]=F}c=S}),p){var b=e;Ea(()=>{Pa(b,c.value,!0),js(b)})}v=!0})}function Da(e){var t;return(t=e[_r])!=null?t:e[_r]={[So]:e.nodeName.includes("-"),[Co]:e.namespaceURI===_i}}var $o=new Map;function To(e){var t=e.getAttribute("is")||e.nodeName,n=$o.get(t);if(n)return n;$o.set(t,n=[]);for(var r,a=e,o=Element.prototype;o!==a;){r=Be(a);for(var u in r)r[u].set&&u!=="innerHTML"&&u!=="textContent"&&u!=="innerText"&&n.push(u);a=di(a)}return n}function Zs(e,t,n=t){var r=new WeakSet;ls(e,"input",async a=>{var o=a?e.defaultValue:e.value;if(o=Na(e)?Ua(o):o,n(o),I!==null&&r.add(I),await fn(),o!==(o=t())){var u=e.selectionStart,l=e.selectionEnd,s=e.value.length;if(e.value=o!=null?o:"",l!==null){var c=e.value.length;u===l&&l===s&&c>s?(e.selectionStart=c,e.selectionEnd=c):(e.selectionStart=u,e.selectionEnd=Math.min(l,c))}}}),(V&&e.defaultValue!==e.value||tr(t)==null&&e.value)&&(n(Na(e)?Ua(e.value):e.value),I!==null&&r.add(I)),Or(()=>{var a=t();if(e===document.activeElement){var o=I;if(r.has(o))return}Na(e)&&a===Ua(e.value)||e.type==="date"&&!a&&!e.value||a!==e.value&&(e.value=a!=null?a:"")})}function Na(e){var t=e.type;return t==="number"||t==="range"}function Ua(e){return e===""?null:+e}function Fa(e,t){return e===t||(e==null?void 0:e[xn])===t}function Zt(e={},t,n,r){var a=De.r,o=U;return Ea(()=>{var u,l;return Or(()=>{u=l,l=[],tr(()=>{Fa(n(...l),e)||(t(e,...l),u&&Fa(n(...u),e)&&t(null,...u))})}),()=>{let s=o;for(;s!==a&&s.parent!==null&&s.parent.f&ia;)s=s.parent;const c=()=>{l&&Fa(n(...l),e)&&t(null,...l)},d=s.teardown;s.teardown=()=>{c(),d==null||d()}}}),e}const Js={get(e,t){if(!e.exclude.includes(t))return e.props[t]},set(e,t){return!1},getOwnPropertyDescriptor(e,t){if(!e.exclude.includes(t)&&t in e.props)return{enumerable:!0,configurable:!0,value:e.props[t]}},has(e,t){return e.exclude.includes(t)?!1:t in e.props},ownKeys(e){return Reflect.ownKeys(e.props).filter(t=>!e.exclude.includes(t))}};function Fr(e,t,n){return new Proxy({props:e,exclude:t},Js)}function he(e,t,n,r){var a=r,o=!0,u=()=>(o&&(o=!1,a=r),a),l;l=e[t],l===void 0&&r!==void 0&&(l=u());var s;s=()=>{var v=e[t];return v===void 0?u():(o=!0,v)};var c=!1,d=_a(()=>(c=!1,s())),p=U;return(function(v,b){if(arguments.length>0){const m=b?i(d):v;return A(d,m),c=!0,a!==void 0&&(a=m),v}return Ut&&c||(p.f&ut)!==0?d.v:i(d)})}function Xs(e){return new Qs(e)}class Qs{constructor(t){N(this,Ht);N(this,at);var o,u;var n=new Map,r=(l,s)=>{var c=Bi(s,!1,!1);return n.set(l,c),c};const a=new Proxy({...t.props||{},$$events:{}},{get(l,s){var c;return i((c=n.get(s))!=null?c:r(s,Reflect.get(l,s)))},has(l,s){var c;return s===wl?!0:(i((c=n.get(s))!=null?c:r(s,Reflect.get(l,s))),Reflect.has(l,s))},set(l,s,c){var d;return A((d=n.get(s))!=null?d:r(s,c),c),Reflect.set(l,s,c)}});P(this,at,(t.hydrate?Ts:mo)(t.component,{target:t.target,anchor:t.anchor,props:a,context:t.context,intro:(o=t.intro)!=null?o:!1,recover:t.recover,transformError:t.transformError})),(!((u=t==null?void 0:t.props)!=null&&u.$$host)||t.sync===!1)&&ie(),P(this,Ht,a.$$events);for(const l of Object.keys(h(this,at)))l==="$set"||l==="$destroy"||l==="$on"||st(this,l,{get(){return h(this,at)[l]},set(s){h(this,at)[l]=s},enumerable:!0});h(this,at).$set=l=>{Object.assign(a,l)},h(this,at).$destroy=()=>{As(h(this,at))}}$set(t){h(this,at).$set(t)}$on(t,n){h(this,Ht)[t]=h(this,Ht)[t]||[];const r=(...a)=>n.call(this,...a);return h(this,Ht)[t].push(r),()=>{h(this,Ht)[t]=h(this,Ht)[t].filter(a=>a!==r)}}$destroy(){h(this,at).$destroy()}}Ht=new WeakMap,at=new WeakMap;let Ao=class{};typeof HTMLElement=="function"&&(Ao=class extends HTMLElement{constructor(t,n,r){super();L(this,"$$ctor");L(this,"$$s");L(this,"$$c");L(this,"$$cn",!1);L(this,"$$d",{});L(this,"$$r",!1);L(this,"$$p_d",{});L(this,"$$l",{});L(this,"$$l_u",new Map);L(this,"$$me");L(this,"$$shadowRoot",null);this.$$ctor=t,this.$$s=n,r&&(this.$$shadowRoot=this.attachShadow(r))}addEventListener(t,n,r){if(this.$$l[t]=this.$$l[t]||[],this.$$l[t].push(n),this.$$c){const a=this.$$c.$on(t,n);this.$$l_u.set(n,a)}super.addEventListener(t,n,r)}removeEventListener(t,n,r){if(super.removeEventListener(t,n,r),this.$$c){const a=this.$$l_u.get(n);a&&(a(),this.$$l_u.delete(n))}}async connectedCallback(){if(this.$$cn=!0,!this.$$c){let t=function(a){return o=>{const u=da("slot");a!=="default"&&(u.name=a),q(o,u)}};if(await Promise.resolve(),!this.$$cn||this.$$c)return;const n={},r=ec(this);for(const a of this.$$s)a in r&&(a==="default"&&!this.$$d.children?(this.$$d.children=t(a),n.default=!0):n[a]=t(a));for(const a of this.attributes){const o=this.$$g_p(a.name);o in this.$$d||(this.$$d[o]=Vr(o,a.value,this.$$p_d,"toProp"))}for(const a in this.$$p_d)!(a in this.$$d)&&this[a]!==void 0&&(this.$$d[a]=this[a],delete this[a]);this.$$c=Xs({component:this.$$ctor,target:this.$$shadowRoot||this,props:{...this.$$d,$$slots:n,$$host:this}}),this.$$me=hs(()=>{Or(()=>{var a;this.$$r=!0;for(const o of He(this.$$c)){if(!((a=this.$$p_d[o])!=null&&a.reflect))continue;this.$$d[o]=this.$$c[o];const u=Vr(o,this.$$d[o],this.$$p_d,"toAttribute");u==null?this.removeAttribute(this.$$p_d[o].attribute||o):this.setAttribute(this.$$p_d[o].attribute||o,u)}this.$$r=!1})});for(const a in this.$$l)for(const o of this.$$l[a]){const u=this.$$c.$on(a,o);this.$$l_u.set(o,u)}this.$$l={}}}attributeChangedCallback(t,n,r){var a;this.$$r||(t=this.$$g_p(t),this.$$d[t]=Vr(t,r,this.$$p_d,"toProp"),(a=this.$$c)==null||a.$set({[t]:this.$$d[t]}))}disconnectedCallback(){this.$$cn=!1,Promise.resolve().then(()=>{!this.$$cn&&this.$$c&&(this.$$c.$destroy(),this.$$me(),this.$$c=void 0)})}$$g_p(t){return He(this.$$p_d).find(n=>this.$$p_d[n].attribute===t||!this.$$p_d[n].attribute&&n.toLowerCase()===t)||t}});function Vr(e,t,n,r){var o;const a=(o=n[e])==null?void 0:o.type;if(t=a==="Boolean"&&typeof t!="boolean"?t!=null:t,!r||!n[e])return t;if(r==="toAttribute")switch(a){case"Object":case"Array":return t==null?null:JSON.stringify(t);case"Boolean":return t?"":null;case"Number":return t==null?null:t;default:return t}else switch(a){case"Object":case"Array":return t&&JSON.parse(t);case"Boolean":return t;case"Number":return t!=null?+t:t;default:return t}}function ec(e){const t={};return e.childNodes.forEach(n=>{t[n.slot||"default"]=!0}),t}function Jt(e,t,n,r,a,o){let u=class extends Ao{constructor(){super(e,n,a),this.$$p_d=t}static get observedAttributes(){return He(t).map(l=>(t[l].attribute||l).toLowerCase())}};return He(t).forEach(l=>{st(u.prototype,l,{get(){return this.$$c&&l in this.$$c?this.$$c[l]:this.$$d[l]},set(s){var p;s=Vr(l,s,t),this.$$d[l]=s;var c=this.$$c;if(c){var d=(p=ee(c,l))==null?void 0:p.get;d?c[l]=s:c.$set({[l]:s})}}})}),r.forEach(l=>{st(u.prototype,l,{get(){var s;return(s=this.$$c)==null?void 0:s[l]}})}),e.element=u,u}var tc=fe('<div class="altcha-checkbox"><input/> <svg aria-hidden="true" width="12" height="9" viewBox="0 0 12 9"><polyline points="1 5 4 8 11 1"></polyline></svg> <div class="altcha-spinner altcha-checkbox-spinner" aria-hidden="true"></div></div>');function Ro(e,t){Pt(t,!0);let n=he(t,"loading"),r=Fr(t,["$$slots","$$events","$$legacy","$$host","loading"]),a;function o(){a==null||a.click()}var u={get loading(){return n()},set loading(d){n(d),ie()}},l=tc(),s=de(l);Ur(s,()=>({type:"checkbox",...r}),void 0,void 0,void 0,void 0,!0),Zt(s,d=>a=d,()=>a);var c=ue(s,2);return ca(2),le(l),Te(()=>te(l,"data-loading",n())),Lr("click",c,o),q(e,l),Mt(u)}Pr(["click"]),Jt(Ro,{loading:{}},[],[],{mode:"open"});var nc=fe('<div class="altcha-checkbox-native"><input/> <div class="altcha-spinner altcha-checkbox-native-spinner"></div></div>');function Io(e,t){Pt(t,!0);let n=he(t,"loading"),r=Fr(t,["$$slots","$$events","$$legacy","$$host","loading"]);var a={get loading(){return n()},set loading(l){n(l),ie()}},o=nc(),u=de(o);return Ur(u,()=>({type:"checkbox",...r}),void 0,void 0,void 0,void 0,!0),ca(2),le(o),Te(()=>te(o,"data-loading",n())),q(e,o),Mt(a)}Jt(Io,{loading:{}},[],[],{mode:"open"});var rc=fe('<div><a target="_blank" class="altcha-logo" aria-hidden="true" tabindex="-1"><svg width="22" height="22" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M2.33955 16.4279C5.88954 20.6586 12.1971 21.2105 16.4279 17.6604C18.4699 15.947 19.6548 13.5911 19.9352 11.1365L17.9886 10.4279C17.8738 12.5624 16.909 14.6459 15.1423 16.1284C11.7577 18.9684 6.71167 18.5269 3.87164 15.1423C1.03163 11.7577 1.4731 6.71166 4.8577 3.87164C8.24231 1.03162 13.2883 1.4731 16.1284 4.8577C16.9767 5.86872 17.5322 7.02798 17.804 8.2324L19.9522 9.01429C19.7622 7.07737 19.0059 5.17558 17.6604 3.57212C14.1104 -0.658624 7.80283 -1.21043 3.57212 2.33956C-0.658625 5.88958 -1.21046 12.1971 2.33955 16.4279Z" fill="currentColor"></path><path d="M3.57212 2.33956C1.65755 3.94607 0.496389 6.11731 0.12782 8.40523L2.04639 9.13961C2.26047 7.15832 3.21057 5.25375 4.8577 3.87164C8.24231 1.03162 13.2883 1.4731 16.1284 4.8577L13.8302 6.78606L19.9633 9.13364C19.7929 7.15555 19.0335 5.20847 17.6604 3.57212C14.1104 -0.658624 7.80283 -1.21043 3.57212 2.33956Z" fill="currentColor"></path><path d="M7 10H5C5 12.7614 7.23858 15 10 15C12.7614 15 15 12.7614 15 10H13C13 11.6569 11.6569 13 10 13C8.3431 13 7 11.6569 7 10Z" fill="currentColor"></path></svg></a></div>');function Va(e,t){Pt(t,!0);let n=he(t,"strings");const r="https://altcha.org/";var a={get strings(){return n()},set strings(l){n(l),ie()}},o=rc(),u=de(o);return te(u,"href",r),le(o),Te(()=>te(u,"aria-label",n().ariaLinkLabel)),q(e,o),Mt(a)}Jt(Va,{strings:{}},[],[],{mode:"open"});var ac=fe('<div class="altcha-footer"><p></p> <!></div>');function ja(e,t){Pt(t,!0);let n=he(t,"logo"),r=he(t,"strings");var a={get logo(){return n()},set logo(c){n(c),ie()},get strings(){return r()},set strings(c){r(c),ie()}},o=ac(),u=de(o);wo(u,()=>r().footer,!0),le(u);var l=ue(u,2);{var s=c=>{Va(c,{get strings(){return r()}})};_e(l,c=>{n()&&c(s)})}return le(o),q(e,o),Mt(a)}Jt(ja,{logo:{},strings:{}},[],[],{mode:"open"});var ic=fe('<div class="altcha-switch"><input/>  <div class="altcha-switch-toggle"><div class="altcha-spinner altcha-switch-spinner"></div></div></div>');function Oo(e,t){Pt(t,!0);let n=he(t,"loading"),r=Fr(t,["$$slots","$$events","$$legacy","$$host","loading"]),a;function o(){a==null||a.click()}var u={get loading(){return n()},set loading(d){n(d),ie()}},l=ic(),s=de(l);Ur(s,()=>({type:"checkbox",...r}),void 0,void 0,void 0,void 0,!0),Zt(s,d=>a=d,()=>a);var c=ue(s,2);return le(l),Te(()=>te(l,"data-loading",n())),Lr("click",c,o),q(e,l),Mt(u)}Pr(["click"]),Jt(Oo,{loading:{}},[],[],{mode:"open"});var $e=(e=>(e.ERROR="error",e.LOADING="loading",e.PLAYING="playing",e.PAUSED="paused",e.READY="ready",e))($e||{}),J=(e=>(e.CODE="code",e.ERROR="error",e.VERIFIED="verified",e.VERIFYING="verifying",e.UNVERIFIED="unverified",e.EXPIRED="expired",e))(J||{}),oc=fe('<div class="altcha-code-challenge-title"> </div>'),lc=fe('<div class="altcha-spinner"></div>'),sc=Aa('<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M12.8659 3.00017L22.3922 19.5002C22.6684 19.9785 22.5045 20.5901 22.0262 20.8662C21.8742 20.954 21.7017 21.0002 21.5262 21.0002H2.47363C1.92135 21.0002 1.47363 20.5525 1.47363 20.0002C1.47363 19.8246 1.51984 19.6522 1.60761 19.5002L11.1339 3.00017C11.41 2.52187 12.0216 2.358 12.4999 2.63414C12.6519 2.72191 12.7782 2.84815 12.8659 3.00017ZM10.9999 16.0002V18.0002H12.9999V16.0002H10.9999ZM10.9999 9.00017V14.0002H12.9999V9.00017H10.9999Z"></path></svg>'),cc=Aa('<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M15 7C15 6.44772 15.4477 6 16 6C16.5523 6 17 6.44772 17 7V17C17 17.5523 16.5523 18 16 18C15.4477 18 15 17.5523 15 17V7ZM7 7C7 6.44772 7.44772 6 8 6C8.55228 6 9 6.44772 9 7V17C9 17.5523 8.55228 18 8 18C7.44772 18 7 17.5523 7 17V7Z"></path></svg>'),uc=Aa('<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M4 12H7C8.10457 12 9 12.8954 9 14V19C9 20.1046 8.10457 21 7 21H4C2.89543 21 2 20.1046 2 19V12C2 6.47715 6.47715 2 12 2C17.5228 2 22 6.47715 22 12V19C22 20.1046 21.1046 21 20 21H17C15.8954 21 15 20.1046 15 19V14C15 12.8954 15.8954 12 17 12H20C20 7.58172 16.4183 4 12 4C7.58172 4 4 7.58172 4 12Z"></path></svg>'),fc=fe('<button type="button" class="altcha-button altcha-button-secondary"><!></button>'),hc=fe('<audio hidden="" autoplay=""></audio>'),dc=fe('<div class="altcha-code-challenge"><form data-code-challenge="true"><!> <div class="altcha-code-challenge-text"> </div> <img class="altcha-code-challenge-image" alt=""/> <div class="altcha-code-challenge-row"><input type="text" class="altcha-input" autocomplete="off" name="" required=""/> <!> <button type="button" class="altcha-button altcha-button-secondary"><svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M2 12C2 17.5228 6.47715 22 12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2V4C16.4183 4 20 7.58172 20 12C20 16.4183 16.4183 20 12 20C7.58172 20 4 16.4183 4 12C4 9.25022 5.38734 6.82447 7.50024 5.38451L7.5 8H9.5V2L3.5 2V4L5.99918 3.99989C3.57075 5.82434 2 8.72873 2 12Z"></path></svg></button></div> <div class="altcha-code-challenge-buttons"><button type="submit" class="altcha-button"> </button> <button type="button" class="altcha-button altcha-button-secondary"> </button></div></form> <!></div>');function Lo(e,t){Pt(t,!0);let n=he(t,"audioUrl"),r=he(t,"codeChallenge"),a=he(t,"config"),o=he(t,"imageUrl"),u=he(t,"onCancel"),l=he(t,"onReload"),s=he(t,"onSubmit"),c=he(t,"strings"),d=H(void 0),p=H(void 0),v=H(void 0),b=H(!1),m=H(""),S=H(!1);Ia(()=>(a().disableAutoFocus||fn().then(()=>{var C;(C=i(v))==null||C.focus()}),()=>{i(p)&&(i(p).pause(),A(p,void 0))}));function F(){A(d,$e.PAUSED,!0)}function T(C){A(d,$e.ERROR,!0)}function re(){A(d,$e.READY,!0)}function ve(){A(d,$e.LOADING,!0)}function W(){A(d,$e.PLAYING,!0)}function Ae(){A(d,$e.PAUSED,!0)}function $t(C){var ne;C.code==="Space"?(C.preventDefault(),C.stopPropagation(),G()):C.code==="Escape"&&(C.preventDefault(),C.stopPropagation(),(ne=u())==null||ne())}function R(C){var ne;C.preventDefault(),C.stopPropagation(),(ne=s())==null||ne(i(m))}function G(){i(p)?i(d)===$e.LOADING||(i(p).paused?(n()&&i(p).src!==n()&&(i(p).src=n()),i(p).currentTime=0,i(p).play()):i(p).pause()):(A(S,!0),requestAnimationFrame(()=>{i(p)&&n()&&(i(p).src=n(),i(p).play())}))}var be={get audioUrl(){return n()},set audioUrl(C){n(C),ie()},get codeChallenge(){return r()},set codeChallenge(C){r(C),ie()},get config(){return a()},set config(C){a(C),ie()},get imageUrl(){return o()},set imageUrl(C){o(C),ie()},get onCancel(){return u()},set onCancel(C){u(C),ie()},get onReload(){return l()},set onReload(C){l(C),ie()},get onSubmit(){return s()},set onSubmit(C){s(C),ie()},get strings(){return c()},set strings(C){c(C),ie()}},Q=dc(),Z=de(Q),Tt=de(Z);{var Me=C=>{var ne=oc(),wn=de(ne,!0);le(ne),Te(()=>Et(wn,c().verificationRequired)),q(C,ne)};_e(Tt,C=>{a().codeChallengeDisplay!=="standard"&&C(Me)})}var Ve=ue(Tt,2),pe=de(Ve,!0);le(Ve);var At=ue(Ve,2),$=ue(At,2),ae=de($);Ma(ae),ae.disabled=i(b),Zt(ae,C=>A(v,C),()=>i(v));var Re=ue(ae,2);{var _=C=>{var ne=fc(),wn=de(ne);{var qa=je=>{var Rt=lc();q(je,Rt)},pr=je=>{var Rt=sc();q(je,Rt)},Ga=je=>{var Rt=cc();q(je,Rt)},Wa=je=>{var Rt=uc();q(je,Rt)};_e(wn,je=>{i(d)===$e.LOADING?je(qa):i(d)===$e.ERROR?je(pr,1):i(d)===$e.PLAYING?je(Ga,2):je(Wa,-1)})}le(ne),Te(()=>{te(ne,"title",c().getAudioChallenge),ne.disabled=i(d)===$e.LOADING||i(d)===$e.ERROR,te(ne,"aria-label",i(d)===$e.LOADING?c().loading:c().getAudioChallenge)}),we("click",ne,()=>G(),!0),q(C,ne)};_e(Re,C=>{r().audio&&C(_)})}var mn=ue(Re,2);le($);var Br=ue($,2),it=de(Br),Ya=de(it,!0);le(it);var yn=ue(it,2),hr=de(yn,!0);le(yn),le(Br),le(Z);var dr=ue(Z,2);{var vr=C=>{var ne=hc();Zt(ne,wn=>A(p,wn),()=>i(p)),we("error",ne,T),we("loadstart",ne,ve),we("canplay",ne,re),we("pause",ne,Ae),we("playing",ne,W),we("ended",ne,F),q(C,ne)};_e(dr,C=>{i(S)&&C(vr)})}return le(Q),Te(()=>{Et(pe,c().enterCodeFromImage),te(At,"src",o()),te(ae,"minlength",r().length||1),te(ae,"maxlength",r().length),te(ae,"placeholder",c().enterCode),te(ae,"aria-label",i(d)===$e.LOADING?c().loading:i(d)===$e.PLAYING?"":c().enterCodeAria),te(ae,"aria-live",i(d)?"assertive":"polite"),te(ae,"aria-busy",i(d)===$e.LOADING),te(mn,"title",c().reload),te(mn,"aria-label",c().reload),te(it,"aria-label",c().verify),Et(Ya,c().verify),te(yn,"aria-label",c().cancel),Et(hr,c().cancel)}),we("submit",Z,R,!0),Lr("keydown",ae,$t),Zs(ae,()=>i(m),C=>A(m,C)),we("click",mn,()=>{var C;return(C=l())==null?void 0:C()},!0),we("click",yn,()=>{var C;return(C=u())==null?void 0:C()},!0),q(e,Q),Mt(be)}Pr(["keydown"]),Jt(Lo,{audioUrl:{},codeChallenge:{},config:{},imageUrl:{},onCancel:{},onReload:{},onSubmit:{},strings:{}},[],[],{mode:"open"});var vc=fe('<div class="altcha-popover-backdrop" data-backdrop=""></div>'),pc=fe('<div class="altcha-popover-arrow"></div>'),gc=fe('<div role="button" class="altcha-popover-close">&times;</div>'),bc=fe('<!> <div><!> <!> <div class="altcha-popover-content"><!></div></div>',1);function za(e,t){Pt(t,!0);let n=he(t,"anchor"),r=he(t,"children"),a=he(t,"display",7,"standard"),o=he(t,"backdrop",7,!1),u=he(t,"onClickOutside"),l=he(t,"onClickOutsideDelay",7,600),s=he(t,"onClose"),c=he(t,"placement",7,"auto"),d=he(t,"updateUISignal"),p=he(t,"variant",7,"neutral"),v=Fr(t,["$$slots","$$events","$$legacy","$$host","anchor","children","display","backdrop","onClickOutside","onClickOutsideDelay","onClose","placement","updateUISignal","variant"]),b=H(void 0),m=H(void 0),S=H(!1),F=H(0);Ue(()=>{c()!=="auto"&&A(S,c()==="top")}),Ue(()=>{d()&&Ae()}),Ia(()=>{const $=a()==="bottomsheet"||a()==="overlay";return $&&(i(m)&&document.body.append(i(m)),i(b)&&document.body.append(i(b))),Ae(),fn().then(()=>{A(F,Date.now(),!0)}),()=>{$&&(i(m)&&document.body.removeChild(i(m)),i(b)&&document.body.removeChild(i(b)))}});function T(){var $;($=s())==null||$()}function re($){var Re,_;const ae=$.target;!((Re=i(b))!=null&&Re.contains(ae))&&(!l()||i(F)+l()<Date.now())&&((_=u())==null||_())}function ve(){Ae()}function W(){Ae()}function Ae(){if(n()&&c()==="auto"&&i(b)){const $=n().getBoundingClientRect(),Re=document.documentElement.clientHeight-($.top+$.height)<i(b).clientHeight;i(S)!==Re&&A(S,Re)}}var $t={get anchor(){return n()},set anchor($){n($),ie()},get children(){return r()},set children($){r($),ie()},get display(){return a()},set display($="standard"){a($),ie()},get backdrop(){return o()},set backdrop($=!1){o($),ie()},get onClickOutside(){return u()},set onClickOutside($){u($),ie()},get onClickOutsideDelay(){return l()},set onClickOutsideDelay($=600){l($),ie()},get onClose(){return s()},set onClose($){s($),ie()},get placement(){return c()},set placement($="auto"){c($),ie()},get updateUISignal(){return d()},set updateUISignal($){d($),ie()},get variant(){return p()},set variant($="neutral"){p($),ie()}},R=bc();we("click",ln,re,!0),we("resize",ln,ve),we("scroll",ln,W);var G=Sn(R);{var be=$=>{var ae=vc();Zt(ae,Re=>A(m,Re),()=>i(m)),q($,ae)};_e(G,$=>{o()&&$(be)})}var Q=ue(G,2);Ur(Q,()=>{var $;return{...v,class:`altcha-popover ${($=t.class||"")!=null?$:""}`,"data-popover":!0,"data-variant":p(),"data-top":i(S),"data-display":a()}});var Z=de(Q);{var Tt=$=>{var ae=pc();q($,ae)};_e(Z,$=>{a()==="standard"&&$(Tt)})}var Me=ue(Z,2);{var Ve=$=>{var ae=gc();we("click",ae,T,!0),q($,ae)};_e(Me,$=>{a()!=="standard"&&$(Ve)})}var pe=ue(Me,2),At=de(pe);return Rs(At,()=>{var $;return($=r())!=null?$:Bt}),le(pe),le(Q),Zt(Q,$=>A(b,$),()=>i(b)),q(e,R),Mt($t)}Jt(za,{anchor:{},children:{},display:{},backdrop:{},onClickOutside:{},onClickOutsideDelay:{},onClose:{},placement:{},updateUISignal:{},variant:{}},[],[],{mode:"open"});function mc(e){return Array.from(new Uint8Array(e)).map(t=>t.toString(16).padStart(2,"0")).join("")}function yc(e,t="altcha-css",n){var r,a,o;if(typeof document!="undefined"&&document&&!document.getElementById(t)){const u=document.createElement("style");u.id=t,u.textContent=e;const l=(o=(r=document.currentScript)==null?void 0:r.nonce)!=null?o:(a=document.querySelector('meta[name="csp-nonce"]'))==null?void 0:a.content;l&&(u.nonce=l),document.head.appendChild(u)}}async function Po(e){var v;const{challenge:t,concurrency:n=navigator.hardwareConcurrency,controller:r=new AbortController,createWorker:a,onOutOfMemory:o=b=>b>1?Math.floor(b/2):0,counterMode:u,timeout:l=9e4}=e,s=Math.min(16,Math.max(1,n)),c=[],d=()=>{for(const b of c)b.terminate()};for(let b=0;b<s;b++)c.push(await a(t.parameters.algorithm));let p=null;try{p=await Promise.race(c.map((b,m)=>(r.signal.addEventListener("abort",()=>{b.postMessage({type:"abort"})}),new Promise((S,F)=>{b.addEventListener("error",T=>{F(T)}),b.addEventListener("message",T=>{if(T.data){for(const re of c)re!==b&&re.postMessage({type:"abort"});if(T.data.error)return F(new Error(T.data.error))}S(T.data)}),b.postMessage({challenge:t,counterMode:u,counterStart:m,counterStep:s,timeout:l,type:"work"})}))))}catch(b){if(b instanceof Error&&!!((v=b==null?void 0:b.message)!=null&&v.includes("Out of memory"))&&o){d();const S=o(s);if(S)return Po({...e,challenge:t,controller:r,concurrency:S,createWorker:a})}throw b}finally{d()}return r.signal.aborted?null:p||null}class wc{constructor(t={}){L(this,"TAG_CODES",{INPUT:1,TEXTAREA:2,SELECT:3,BUTTON:4,A:5,DETAILS:6,SUMMARY:7,IFRAME:8,VIDEO:9,AUDIO:10});L(this,"maxSamples");L(this,"sampleInterval");L(this,"target");L(this,"focusStartTime",0);L(this,"focusInteraction",0);L(this,"focusInteractionTimer",null);L(this,"lastPointerSample",0);L(this,"lastTouchSample",0);L(this,"lastScrollSample",0);L(this,"pendingPointer",null);L(this,"pendingTouch",null);L(this,"focus",[]);L(this,"pointer",[]);L(this,"scroll",[]);L(this,"touch",[]);L(this,"onFocus",t=>{var a;if(this.focusInteraction===2)return;const n=t.target;if(!(n instanceof Element))return;const r=performance.now();this.focusStartTime===0&&(this.focusStartTime=r),this.focus.push([Math.round(r-this.focusStartTime),n.tabIndex,(a=this.TAG_CODES[n.tagName])!=null?a:0,this.focusInteraction?1:0]),this.evict(this.focus)});L(this,"onInteraction",t=>{this.focusInteraction="keyCode"in t?1:2,this.focusInteractionTimer&&clearTimeout(this.focusInteractionTimer),this.focusInteractionTimer=setTimeout(()=>{this.focusInteraction=0},100)});L(this,"onPointer",t=>{if(t.pointerType==="touch")return;const n=t.timeStamp||performance.now();this.pendingPointer=[Math.round(t.clientX),Math.round(t.clientY),Math.round(n)],n-this.lastPointerSample>=this.sampleInterval&&(this.pointer.push(this.pendingPointer),this.lastPointerSample=n,this.pendingPointer=null,this.evict(this.pointer))});L(this,"onScroll",()=>{const t=performance.now();t-this.lastScrollSample<this.sampleInterval||(this.scroll.push([Math.round(window.scrollY),Math.round(t)]),this.lastScrollSample=t,this.evict(this.scroll))});L(this,"onTouchMove",t=>{const n=t.timeStamp||performance.now(),r=t.touches[0];r&&(this.pendingTouch=[Math.round(r.clientX),Math.round(r.clientY),Math.round(n),Math.round(r.force*1e3)/1e3,Math.round(r.radiusX||0),Math.round(r.radiusY||0)],n-this.lastTouchSample>=this.sampleInterval&&(this.touch.push(this.pendingTouch),this.lastTouchSample=n,this.pendingTouch=null,this.evict(this.touch)))});const{maxSamples:n=60,sampleInterval:r=50,target:a=window}=t;this.maxSamples=n,this.sampleInterval=r,this.target=a,this.attach()}destroy(){const t={capture:!0};this.target.removeEventListener("focusin",this.onFocus,t),this.target.removeEventListener("keydown",this.onInteraction,t),this.target.removeEventListener("pointerdown",this.onInteraction,t),this.target.removeEventListener("pointermove",this.onPointer,t),this.target.removeEventListener("scroll",this.onScroll,t),this.target.removeEventListener("touchmove",this.onTouchMove,t)}export(){return{focus:this.focus,maxTouchPoints:navigator.maxTouchPoints||0,pointer:this.pointer,scroll:this.scroll,time:Date.now(),touch:this.touch}}attach(){const t={passive:!0,capture:!0};this.target.addEventListener("focusin",this.onFocus,t),this.target.addEventListener("keydown",this.onInteraction,t),this.target.addEventListener("pointerdown",this.onInteraction,t),this.target.addEventListener("pointermove",this.onPointer,t),this.target.addEventListener("scroll",this.onScroll,t),this.target.addEventListener("touchmove",this.onTouchMove,t)}evict(t){t.length>this.maxSamples&&t.splice(0,t.length-this.maxSamples)}}var _c=fe('<div class="altcha-overlay-backdrop" data-backdrop=""></div>'),kc=fe('<div class="altcha-overlay-content"></div>'),xc=fe('<div role="button" class="altcha-overlay-close">&times;</div> <!>',1),Ec=fe('<div class="altcha-floating-arrow"></div>'),Sc=fe('<input type="hidden"/>'),Cc=fe('<div class="altcha-error">Secure context (HTTPS) required.</div>'),$c=fe('<div class="altcha-error"> </div>'),Tc=fe('<div class="altcha-error"> </div>'),Ac=fe("<!> <!>",1),Rc=fe('<!> <div class="altcha"><!> <div class="altcha-main"><div><div class="altcha-checkbox-wrap"><!> <label><!></label></div> <!></div> <!> <!> <!></div> <!></div>',1);function Ic(e,t){Pt(t,!0);const n=()=>Li(d,"$altchaDefaults",a),r=()=>Li(m,"$altchaI18nStore",a),[a,o]=Gl(),u='input[type="text"]:not([data-no-spamfilter]), textarea:not([data-no-spamfilter])',l='input[type="submit"], button[type="submit"], button:not([type="button"]):not([type="reset"])',s=["ar","fa","he","ur"],{isSecureContext:c}=globalThis,{store:d}=globalThis.$altcha.defaults,p=navigator.hardwareConcurrency||2,v=navigator.deviceMemory||0,b=v&&v<=4?Math.min(4,p):p,m=globalThis.$altcha.i18n.store,S=t.$$host,F=(f,g)=>{fn().then(()=>{S==null||S.dispatchEvent(new CustomEvent(f,{detail:g}))})};let T=null,re=H(Nt(new URL(location.origin))),ve=H(!1),W=H(null),Ae=H(null),$t=H(null),R=H(Nt(J.UNVERIFIED)),G=H(void 0),be=H(void 0),Q=H(null),Z=H(void 0),Tt=H(null),Me=H(null),Ve=H(null),pe=H(null),At=H(Nt([])),$=H(0),ae=H(Nt({})),Re=H(!0);const _=Le(()=>({fetch:(f,g)=>fetch(f,g),audioChallengeLanguage:"",auto:"off",barPlacement:"bottom",challenge:"",codeChallenge:null,codeChallengeDisplay:"standard",credentials:null,debug:!1,disableAutoFocus:!1,display:"standard",floatingAnchor:"",floatingOffset:8,floatingPersist:!1,floatingPlacement:"auto",hideFooter:!1,hideLogo:!1,humanInteractionSignature:!0,language:"",mockError:!1,minDuration:500,overlayContent:"",name:"altcha",popoverPlacement:"auto",retryOnOutOfMemoryError:!0,setCookie:null,serverVerificationFields:!1,serverVerificationTimeZone:!1,test:!1,timeout:9e4,type:"checkbox",validationMessage:"",verifyFunction:null,verifyUrl:"",workers:b,...n(),...i(ae)})),mn=Le(()=>`altcha-checkbox-${t.id||Math.floor(Math.random()*1e12).toString(16)}`),Br=Le(()=>Pc(i(_).type)),it=Le(()=>i(_).auto),Ya=Le(()=>i(R)===J.VERIFYING),yn=Le(()=>!i(_).hideFooter),hr=Le(()=>!i(_).hideLogo&&i(_).display!=="bar"),dr=Le(()=>Mc(r(),[i(_).language,document.documentElement.lang,...navigator.languages])),vr=Le(()=>s.includes(i(dr).language)?"rtl":void 0),C=Le(()=>({...i(dr).strings})),ne=Le(()=>{var f,g,E;return(g=(f=i(W))==null?void 0:f.audio)!=null&&g.match(/^(https?:)?\//)?Kr(i(W).audio,i(re),{language:i(_).audioChallengeLanguage||i(dr).language}).toString():(E=i(W))==null?void 0:E.audio}),wn=Le(()=>{var f,g,E;return(g=(f=i(W))==null?void 0:f.image)!=null&&g.match(/^(https?:)?\//)?Kr(i(W).image,i(re)):(E=i(W))==null?void 0:E.image});Ue(()=>{gr({auto:t.auto,challenge:t.challenge,display:t.display,language:t.language,name:t.name,type:t.type,workers:t.workers})}),Ue(()=>{t.theme?S==null||S.setAttribute("theme",t.theme):S==null||S.removeAttribute("theme")}),Ue(()=>{if(t.configuration)try{gr(JSON.parse(t.configuration))}catch{oe("unable to parse the `configuration` attribute (JSON expected)")}}),Ue(()=>{i($t)!==i(_).display&&Yr(i(_).display)}),Ue(()=>{i(ve)&&i(R)===J.VERIFYING&&A(ve,!1)}),Ue(()=>{!i(ve)&&i(R)===J.VERIFIED&&A(ve,!0)}),Ue(()=>{if(!i(ve)){const f=Za();f&&f.checked&&(f.checked=!1)}}),Ue(()=>{var f;i(R)===J.VERIFIED&&((f=Za())==null||f.setCustomValidity(""))}),Ue(()=>{if(i(it)==="onload"){const f=setTimeout(()=>{Nn()},1);return()=>{f&&clearTimeout(f)}}}),Ue(()=>{i(Me)&&oe("error:",i(Me))}),Ue(()=>{i(pe)&&i(_).setCookie&&Wc(i(pe),i(_).setCookie)}),Ia(()=>{var f,g,E,k;return oe("mounted","3.2.2"),S&&globalThis.$altcha.instances.add(S),A(Q,(f=i(Z))==null?void 0:f.closest("form"),!0),(g=i(Q))==null||g.addEventListener("reset",Yo),(E=i(Q))==null||E.addEventListener("submit",qo,{capture:!0}),(k=i(Q))==null||k.addEventListener("focusin",Ko),qa(),i(_).humanInteractionSignature&&(oe("human interaction signature enabled"),T=new wc),F("load"),c||oe("secure context (HTTPS) required"),()=>{var D,O,z;Ga(),S&&globalThis.$altcha.instances.delete(S),i(Ve)&&clearTimeout(i(Ve)),(D=i(Q))==null||D.removeEventListener("reset",Yo),(O=i(Q))==null||O.removeEventListener("submit",qo,{capture:!0}),(z=i(Q))==null||z.removeEventListener("focusin",Ko),T==null||T.destroy()}});function qa(){A(At,[...globalThis.$altcha.plugins].map(f=>new f(S)),!0),oe("activating plugins",i(At).map(f=>f.constructor.name));for(const f of i(At))f.activate()}async function pr(f,...g){let E;for(const k of i(At))E=await k[f].call(k,...g);return E}function Ga(){for(const f of i(At))f.destroy()}function Wa(f){const[g,E]=f.salt.split("?"),k={};if(E)try{Object.assign(k,Object.fromEntries(new URLSearchParams(E).entries()))}catch{}const D={codeChallenge:f.codeChallenge,parameters:{algorithm:f.algorithm,cost:1,data:k,expiresAt:k!=null&&k.expires?parseInt(k.expires,10):void 0,keyLength:f.algorithm==="SHA-512"?64:f.algorithm==="SHA-384"?48:32,nonce:mc(new TextEncoder().encode(f.salt)),keyPrefix:f.challenge,salt:""},signature:f.signature};return Object.defineProperties(D,{_originalSalt:{enumerable:!1,value:f.salt,writable:!1},_version:{enumerable:!1,value:1,writable:!1}}),D}function je(f,g){return{algorithm:f.parameters.algorithm,challenge:f.parameters.keyPrefix,number:g.counter,salt:"_originalSalt"in f?f._originalSalt:f.parameters.nonce,signature:f.signature,took:g.time||0}}async function Rt(f){await new Promise(g=>setTimeout(g,f))}async function Bo(f=i(_).challenge,g){const E=await pr("onFetchChallenge",f);let k=null;if(E!==void 0)return E;if(typeof f=="string")if(f.startsWith("{")){oe("parsing JSON challenge");try{k=JSON.parse(f)}catch{throw new Error("Unable to parse JSON challenge.")}}else{oe("fetching challenge from",(g==null?void 0:g.method)||"GET",f),A(re,new URL(f,location.origin),!0);const D=await i(_).fetch(f,{credentials:i(_).credentials||void 0,...g});await Wo(D);const O=D.headers.get("x-altcha-config");O&&Yc(O);const z=await D.json();if(z&&"his"in z&&z.his){if(oe("requested HIS"),!T)throw new Error("Server requested HIS data but collector is disabled.");return Bo(Kr(z.his.url,i(re)),{body:JSON.stringify({his:T.export()}),headers:{"content-type":"application/json"},method:"POST"})}z&&"hisResult"in z&&z.hisResult&&oe("HIS result",z.hisResult),k=z}else if(f&&typeof f=="object")try{k=JSON.parse(JSON.stringify(f))}catch{throw new Error("Unable to parse JSON challenge.")}if(Oc(k)&&(k=Wa(k)),!Lc(k))throw new Error("Challenge validation failed.");return k}function Oc(f){return typeof f=="object"&&"challenge"in f}function Lc(f){return!!f&&typeof f=="object"&&"parameters"in f&&!!f.parameters&&typeof f.parameters=="object"&&"algorithm"in f.parameters&&"nonce"in f.parameters&&"salt"in f.parameters&&"keyPrefix"in f.parameters}function Za(){return document.getElementById(i(mn))}function Pc(f){switch(f){case"checkbox":return Ro;case"switch":return Oo;default:return Io}}function Mc(f,g){const E=Object.keys(f).map(D=>D.toLowerCase());let k=g.reduce((D,O)=>(O=O.toLowerCase(),D||(f[O]?O:null)||E.find(z=>O.split("-")[0]===z.split("-")[0])||null),null);return f[k||""]||(k="en"),{language:k,strings:f[k]}}function Dc(f){switch(f){case"bar":return i(_).barPlacement||"bottom";case"floating":return i(_).floatingPlacement||"auto";default:return}}function Nc(f){var E;return[...((E=i(Q))==null?void 0:E.querySelectorAll(u))||[]].reduce((k,D)=>{const O=D.name,z=D.value;return O&&z&&(k[O]=/\n/.test(z)?z.replace(/\r?\n/g,`\r
`):z),k},{})}function Uc(){try{return Intl.DateTimeFormat().resolvedOptions().timeZone}catch{}}function Kr(f,g,E){const k=new URL(f,g);if(k.search||(k.search=g.search),E)for(const D in E)E[D]!==void 0&&E[D]!==null&&k.searchParams.set(D,E[D]);return k.toString()}function Fc(f){!i(ve)&&f.currentTarget.checked?(f.preventDefault(),f.currentTarget.checked=!1,i(R)!==J.VERIFYING&&Nn()):f.currentTarget.checked||(f.preventDefault(),ot())}function Vc(f){i(R)===J.VERIFYING?f.currentTarget.setCustomValidity(i(C).waitAlert):i(_).validationMessage&&f.currentTarget.setCustomValidity(i(_).validationMessage)}function jc(){Yr(i(_).display),ot()}function zc(){qr()}function Hc(f){const g=f.target;i(_).display==="floating"&&g&&!(S!=null&&S.contains(g))&&!g.hasAttribute("data-backdrop")&&!g.closest("[data-popover]")&&i(R)!==J.VERIFIED&&!i(_).floatingPersist&&Ja()}function Ko(f){i(it)==="onfocus"&&i(R)===J.UNVERIFIED&&Nn()}function Yo(){Yr(i(_).display),ot()}function qo(f){const g=f.target;(g==null?void 0:g.getAttribute("data-code-challenge"))!=="true"&&i(it)==="onsubmit"&&i(R)===J.UNVERIFIED&&(f.preventDefault(),f.stopPropagation(),A(Tt,f.submitter,!0),Xa(),Nn().then(E=>{E&&!i(W)&&fn().then(()=>{Go(i(Tt))})}))}function Bc(f){f.persisted&&(Yr(i(_).display),ot())}function Kc(){qr()}function Yc(f){var g,E;try{const k=JSON.parse(f);k&&typeof k=="object"&&gr({serverVerificationFields:(g=k==null?void 0:k.sentinel)==null?void 0:g.fields,serverVerificationTimeZone:(E=k==null?void 0:k.sentinel)==null?void 0:E.timeZone,verifyUrl:k.verifyurl,...k})}catch(k){oe("unable to configure from x-altcha-config header",k)}}function qc(f=20){var xe;if(!i(Z))return;const g=i(_).floatingPlacement;if(!i(be)&&(A(be,(i(_).floatingAnchor instanceof HTMLElement?i(_).floatingAnchor:i(_).floatingAnchor?document.querySelector(i(_).floatingAnchor):(xe=i(Q))==null?void 0:xe.querySelector(l))||i(Q),!0),!i(be))){oe("unable to find floating anchor element");return}const E=parseInt(i(_).floatingOffset,10)||12,k=i(be).getBoundingClientRect(),D=i(Z).getBoundingClientRect(),O=document.documentElement.clientHeight,z=document.documentElement.clientWidth,Ie=!g||g==="auto"?k.bottom+D.height+E+f>O:g==="top",ce=Math.max(f,Math.min(z-f-D.width,k.left+k.width/2-D.width/2));if(i(Z).style.setProperty("--altcha-floating-left",`${ce}px`),i(Z).style.setProperty("--altcha-floating-top",Ie?`${k.top-(D.height+E)}px`:`${k.bottom+E}px`),i(Z).setAttribute("data-floating-position",Ie?"top":"bottom"),i(G)){const Ot=i(G).getBoundingClientRect();i(G).style.left=k.left-ce+k.width/2-Ot.width/2+"px"}}async function Gc(f,g){const E=await pr("onRequestServerVerification",f,g);if(E!==void 0)return E;if(oe("requesting server verification from",i(_).verifyUrl),!i(_).verifyUrl)throw new Error("Parameter verifyUrl must be set for server verification.");const k=await i(_).fetch(Kr(i(_).verifyUrl,i(re)),{body:JSON.stringify({code:g,fields:i(_).serverVerificationFields?Nc():void 0,payload:f,timeZone:i(_).serverVerificationTimeZone?Uc():void 0}),credentials:i(_).credentials||void 0,headers:{"Content-Type":"application/json"},method:"POST"});await Wo(k);const D=await k.json();return D&&typeof D=="object"&&"payload"in D&&D.payload&&F("serververification",D),D}function Go(f){var g;i(Q)&&"requestSubmit"in i(Q)?i(Q).requestSubmit(f):(g=i(Q))!=null&&g.reportValidity()&&(f?f.click():i(Q).submit())}function Wc(f,g={}){const{domain:E,name:k=i(_).name,maxAge:D,path:O,sameSite:z,secure:Ie}=g;let ce=`${encodeURIComponent(k)}=${encodeURIComponent(f)}`;E&&(ce+=`; Domain=${E}`),D!=null&&(ce+=`; Max-Age=${D}`),O&&(ce+=`; Path=${O}`),z&&(ce+=`; SameSite=${z}`),Ie&&(ce+="; Secure"),document.cookie=ce}function Yr(f){switch(f){case"bar":case"floating":case"overlay":Ja(),(!i(it)||i(it)==="off")&&(i(ae).auto="onsubmit");break;case"standard":Xa()}i($t)!==f&&A($t,f,!0)}function Zc(f){i(Ve)&&clearTimeout(i(Ve));const g=()=>{i(R)!==J.UNVERIFIED?(A(ve,!1),lt(J.EXPIRED)):ot(),F("expired")},E=f*1e3-Date.now();E>=1?A(Ve,setTimeout(g,E),!0):g()}async function Wo(f){var E;if(f.status>=400){if((E=f.headers.get("content-type"))!=null&&E.includes("/json")){let k;try{k=await f.json()}catch{}if(k&&"error"in k)throw new Error(`Server responded with ${f.status} - ${k.error}`)}throw new Error(`Server responded with ${f.status}.`)}const g=f.headers.get("content-type");if(!g||!g.includes("/json"))throw new Error(`Server responded with invalid content-type. Expected application/json, received ${g}.`)}async function Zo(f){var E;if(!i(pe)){lt(J.ERROR,"Cannot verify code challenge without PoW payload.");return}lt(J.VERIFYING);let g=null;if(i(_).verifyUrl)g=await Gc(i(pe),f);else if(i(_).verifyFunction)g=await i(_).verifyFunction(i(pe),f);else{lt(J.ERROR,"Parameter verifyUrl is required for code challenge verification.");return}g!=null&&g.payload&&(A(pe,g.payload,!0),oe("server payload",i(pe))),(g==null?void 0:g.verified)===!0?(oe("verified"),lt(J.VERIFIED),F("verified",{payload:i(pe)}),i(it)==="onsubmit"&&fn().then(()=>{Go(i(Tt))})):lt(J.ERROR,(g==null?void 0:g.reason)||"Verification failed."),i(_).disableAutoFocus||(E=Za())==null||E.focus()}function gr(f){Object.assign(i(ae),{...Object.fromEntries(Object.entries(f).filter(([g,E])=>E!==void 0))})}function Jc(){return{...i(_)}}function Xc(){return i(R)}function Ja(){A(Re,!1)}function oe(...f){(i(_).debug||f.some(g=>g instanceof Error))&&console[f[0]instanceof Error?"error":"log"]("ALTCHA",`[name=${i(_).name}]`,...f)}function ot(f=J.UNVERIFIED,g=null){A(ve,!1),A(Me,g,!0),A(pe,null),i(Ae)&&i(Ae).abort(),i(Ve)&&(clearTimeout(i(Ve)),A(Ve,null)),lt(f)}function lt(f,g=null){A(R,f,!0),A(Me,g,!0),F("statechange",{payload:i(pe),state:i(R)})}function Xa(){A(Re,!0),fn().then(()=>{qr()})}function qr(){if(i(_).display==="floating")return qc();A($,i($)+1)}async function Nn(f={}){var xe,Ot;const{concurrency:g=Math.max(1,i(_).workers),controller:E=new AbortController,minDuration:k=i(_).minDuration}=f,D=performance.now();let O=null,z=null,Ie=!1;const ce=await pr("onVerify",f);if(ce!==void 0)return ce;ot(J.VERIFYING),A(Ae,E,!0);try{if(!c)throw new Error("Secure context (HTTPS) required.");if(i(_).mockError)throw new Error("Mock error.");if(i(_).test)return oe("running test mode with null challenge"),await Rt(Math.max(0,k-(performance.now()-D))),(xe=i(Ae))!=null&&xe.signal.aborted?(ot(),null):(A(pe,btoa(JSON.stringify({challenge:null,solution:null,test:!0})),!0),oe("verified"),lt(J.VERIFIED),F("verified",{payload:i(pe)}),{payload:i(pe)});if(O=await Bo(),!O)throw new Error("Failed to fetch challenge.");oe("challenge",O),"configuration"in O&&(oe("re-configuring from challenge",O.configuration),gr(O.configuration)),O.parameters.expiresAt&&Zc(O.parameters.expiresAt),Ie="_version"in O&&O._version===1;const gt=globalThis.$altcha.algorithms.get(O.parameters.algorithm);if(!gt)throw new Error(`Unsupported algorithm ${O.parameters.algorithm}.`);if(z=await Po({challenge:O,concurrency:g,controller:E,createWorker:gt,counterMode:Ie?"string":"uint32",onOutOfMemory:rl=>{if(oe("out of memory error received"),F("outofmemory"),i(_).retryOnOutOfMemoryError&&rl>1){const al=Math.floor(rl/2);return oe(`retrying with ${al} workers...`),al}},timeout:i(_).timeout}),(Ot=i(Ae))!=null&&Ot.signal.aborted)return ot(),null;if(!z)throw new Error("Failed to find solution.");oe("solution",z),await Rt(Math.max(0,k-(performance.now()-D))),A(W,O.codeChallenge||i(_).codeChallenge||null,!0),Ie?A(pe,btoa(JSON.stringify(je(O,z))),!0):A(pe,btoa(JSON.stringify({challenge:{parameters:O.parameters,signature:O.signature},solution:z})),!0),i(W)?(oe("requesting code verification"),lt(J.CODE),F("codechallenge",{codeChallenge:i(W)})):i(_).verifyUrl?await Zo():(oe("verified"),lt(J.VERIFIED),F("verified",{payload:i(pe)}))}catch(gt){return oe("verification failed",gt),lt(J.ERROR,String(gt)),null}finally{A(Ae,null)}return{challenge:O,payload:i(pe),solution:z}}var Qc={configure:gr,getConfiguration:Jc,getState:Xc,hide:Ja,log:oe,reset:ot,setState:lt,show:Xa,updateUI:qr,verify:Nn},Jo=Rc();we("scroll",fa,zc),we("click",fa,Hc),we("pageshow",ln,Bc),we("resize",ln,Kc);var Xo=Sn(Jo);{var eu=f=>{var g=_c();q(f,g)};_e(Xo,f=>{i(_).display==="overlay"&&i(Re)&&f(eu)})}var It=ue(Xo,2),Qo=de(It);{var tu=f=>{var g=xc(),E=Sn(g),k=ue(E,2);{var D=O=>{var z=kc();wo(z,()=>{var Ie;return(Ie=document.querySelector(i(_).overlayContent))==null?void 0:Ie.innerHTML},!0),le(z),q(O,z)};_e(k,O=>{i(_).overlayContent&&O(D)})}we("click",E,jc,!0),q(f,g)};_e(Qo,f=>{i(_).display==="overlay"&&i(Re)&&f(tu)})}var Qa=ue(Qo,2),ei=de(Qa),ti=de(ei),el=de(ti);{let f=Le(()=>i(_).display==="standard"&&i(it)!=="onsubmit"||i(R)===J.VERIFYING);Ls(el,()=>i(Br),(g,E)=>{E(g,{get id(){return i(mn)},name:"",get required(){return i(f)},get loading(){return i(Ya)},get checked(){return i(ve)},onchange:Fc,oninvalid:Vc})})}var ni=ue(el,2),nu=de(ni);{var ru=f=>{var g=Mr();Te(()=>Et(g,i(C).verificationRequired)),q(f,g)},au=f=>{var g=Mr();Te(()=>Et(g,i(C).verifying)),q(f,g)},iu=f=>{var g=Mr();Te(()=>Et(g,i(C).verified)),q(f,g)},ou=f=>{var g=Mr();Te(()=>Et(g,i(C).label)),q(f,g)};_e(nu,f=>{i(R)===J.CODE&&i(W)?f(ru):i(R)===J.VERIFYING?f(au,1):i(R)===J.VERIFIED?f(iu,2):f(ou,-1)})}le(ni),le(ti);var lu=ue(ti,2);{var su=f=>{Va(f,{get strings(){return i(C)}})};_e(lu,f=>{i(hr)&&f(su)})}le(ei);var tl=ue(ei,2);{var cu=f=>{{let g=Le(()=>i(_).display==="bar"&&i(hr));ja(f,{get logo(){return i(g)},get strings(){return i(C)}})}};_e(tl,f=>{i(yn)&&f(cu)})}var nl=ue(tl,2);{var uu=f=>{var g=Ec();Zt(g,E=>A(G,E),()=>i(G)),q(f,g)};_e(nl,f=>{i(_).display==="floating"&&f(uu)})}var fu=ue(nl,2);{var hu=f=>{var g=Sc();Ma(g),Te(()=>{te(g,"name",i(_).name),qs(g,i(pe))}),q(f,g)};_e(fu,f=>{i(_).setCookie||f(hu)})}le(Qa);var du=ue(Qa,2);{var vu=f=>{za(f,{get anchor(){return i(Z)},onClickOutside:()=>{c&&ot()},get placement(){return i(_).popoverPlacement},role:"alert",variant:"error",get dir(){return i(vr)},get updateUISignal(){return i($)},children:(g,E)=>{var k=bo(),D=Sn(k);{var O=ce=>{var xe=Cc();q(ce,xe)},z=ce=>{var xe=$c(),Ot=de(xe,!0);le(xe),Te(()=>Et(Ot,i(C).expired)),q(ce,xe)},Ie=ce=>{var xe=Tc(),Ot=de(xe,!0);le(xe),Te(()=>{te(xe,"title",i(Me)),Et(Ot,i(C).error)}),q(ce,xe)};_e(D,ce=>{!i(Me)&&!c?ce(O):!i(Me)&&i(R)===J.EXPIRED?ce(z,1):ce(Ie,-1)})}q(g,k)},$$slots:{default:!0}})},pu=f=>{var g=bo(),E=Sn(g);Os(E,()=>i(W),k=>{{let D=Le(()=>i(_).codeChallengeDisplay!=="standard");za(k,{get anchor(){return i(Z)},get backdrop(){return i(D)},get display(){return i(_).codeChallengeDisplay},onClose:()=>{ot()},get placement(){return i(_).popoverPlacement},role:"dialog",get"aria-label"(){return i(C).verificationRequired},get dir(){return i(vr)},get updateUISignal(){return i($)},children:(O,z)=>{var Ie=Ac(),ce=Sn(Ie);Lo(ce,{get audioUrl(){return i(ne)},get imageUrl(){return i(wn)},onCancel:()=>ot(),onReload:()=>Nn(),onSubmit:gt=>Zo(gt),get codeChallenge(){return i(W)},get config(){return i(_)},get strings(){return i(C)}});var xe=ue(ce,2);{var Ot=gt=>{ja(gt,{get logo(){return i(hr)},get strings(){return i(C)}})};_e(xe,gt=>{i(yn)&&i(_).codeChallengeDisplay!=="standard"&&gt(Ot)})}q(O,Ie)},$$slots:{default:!0}})}}),q(f,g)};_e(du,f=>{i(Me)||i(R)===J.EXPIRED||!c?f(vu):i(W)&&i(R)===J.CODE&&f(pu,1)})}le(It),Zt(It,f=>A(Z,f),()=>i(Z)),Te(f=>{te(It,"data-state",i(R)),te(It,"data-display",i(_).display||void 0),te(It,"data-placement",f),te(It,"data-visible",i(Re)||void 0),te(It,"dir",i(vr)),te(ni,"for",i(mn)),It.dir=It.dir},[()=>Dc(i(_).display)]),q(e,Jo);var gu=Mt(Qc);return o(),gu}typeof window!="undefined"&&window.customElements&&!customElements.get("altcha-widget")&&customElements.define("altcha-widget",Jt(Ic,{auto:{type:"String"},challenge:{type:"String"},configuration:{type:"String"},display:{type:"String"},language:{type:"String"},name:{type:"String"},theme:{type:"String"},type:{type:"String"},workers:{type:"Number"}},[],["configure","getConfiguration","getState","hide","log","reset","setState","show","updateUI","verify"]));const Mo=`(function() {
  "use strict";
  function bufferStartsWith(buffer, prefix) {
    if (prefix.length > buffer.length) {
      return false;
    }
    for (let i = 0; i < prefix.length; i++) {
      if (buffer[i] !== prefix[i]) {
        return false;
      }
    }
    return true;
  }
  function bufferToHex(buffer) {
    return Array.from(new Uint8Array(buffer)).map((b) => b.toString(16).padStart(2, "0")).join("");
  }
  function concatBuffers(a, b) {
    const out = new Uint8Array(a.length + b.length);
    out.set(a, 0);
    out.set(b, a.length);
    return out;
  }
  function hexToBuffer(hex) {
    if (hex.length % 2 !== 0) {
      throw new Error(\`Hex string must have an even length. Got: \${hex}\`);
    }
    const buffer = new ArrayBuffer(hex.length / 2);
    const view = new DataView(buffer);
    for (let i = 0; i < hex.length; i += 2) {
      const byteString = hex.substring(i, i + 2);
      const byteValue = parseInt(byteString, 16);
      view.setUint8(i / 2, byteValue);
    }
    return new Uint8Array(buffer);
  }
  async function delay(ms) {
    await new Promise((resolve) => setTimeout(resolve, ms));
  }
  function timeDuration(start) {
    return Math.floor((performance.now() - start) * 10) / 10;
  }
  class PasswordBuffer {
    constructor(nonce, mode = "uint32") {
      this.nonce = nonce;
      this.mode = mode;
      this.buffer = new Uint8Array(this.nonce.length + this.COUNTER_BYTES);
      this.buffer.set(this.nonce, 0);
      this.dataView = new DataView(this.buffer.buffer);
    }
    nonce;
    mode;
    COUNTER_BYTES = 4;
    buffer;
    dataView;
    encoder = new TextEncoder();
    /**
     * Appends the counter to the nonce buffer.
     * In 'string' mode, encodes the counter as a UTF-8 string.
     * In 'uint32' mode, writes the counter as a big-endian 32-bit integer.
     */
    setCounter(n) {
      if (this.mode === "string") {
        return concatBuffers(this.nonce, this.encoder.encode(n.toString()));
      }
      this.dataView.setUint32(this.nonce.length, n, false);
      return this.buffer;
    }
  }
  async function solveChallenge(options) {
    const {
      challenge,
      controller,
      counterMode = "uint32",
      counterStart = 0,
      counterStep = 1,
      deriveKey: deriveKey2,
      timeout = 9e4
    } = options;
    const { nonce, keyPrefix, salt } = challenge.parameters;
    const nonceBuf = hexToBuffer(nonce);
    const saltBuf = hexToBuffer(salt);
    const keyPrefixBuf = keyPrefix.length % 2 === 0 ? hexToBuffer(keyPrefix) : null;
    const password = new PasswordBuffer(nonceBuf, counterMode);
    const start = performance.now();
    let counter = counterStart;
    let iterations = 0;
    let derivedKeyHex = "";
    let lastYield = start;
    while (true) {
      if (controller?.signal.aborted || timeout && iterations % 10 === 0 && performance.now() - start > timeout) {
        return null;
      }
      const { derivedKey } = await deriveKey2(
        challenge.parameters,
        saltBuf,
        password.setCounter(counter)
      );
      if (iterations % 10 === 0 && performance.now() - lastYield > 200) {
        await delay(0);
        lastYield = performance.now();
      }
      if (keyPrefixBuf ? bufferStartsWith(derivedKey, keyPrefixBuf) : bufferToHex(derivedKey).startsWith(keyPrefix)) {
        derivedKeyHex = bufferToHex(derivedKey);
        break;
      }
      counter = counter + counterStep;
      iterations = iterations + 1;
    }
    return {
      counter,
      derivedKey: derivedKeyHex,
      time: timeDuration(start)
    };
  }
  function handler(options) {
    const { deriveKey: deriveKey2 } = options;
    let controller = void 0;
    self.onmessage = async (message) => {
      const { challenge, counterMode, counterStart, counterStep, timeout, type } = message.data;
      if (type === "abort") {
        controller?.abort();
      } else if (type === "work") {
        controller = new AbortController();
        let solution;
        try {
          solution = await solveChallenge({
            challenge,
            controller,
            counterStart,
            counterStep,
            deriveKey: deriveKey2,
            counterMode,
            timeout
          });
        } catch (err) {
          return self.postMessage({ error: err });
        }
        self.postMessage(solution);
      }
    };
  }
  function getDigest(algorithm) {
    switch (algorithm) {
      case "PBKDF2/SHA-512":
        return "SHA-512";
      case "PBKDF2/SHA-384":
        return "SHA-384";
      case "PBKDF2/SHA-256":
      default:
        return "SHA-256";
    }
  }
  async function deriveKey(parameters, salt, password) {
    const { algorithm, cost, keyLength = 32 } = parameters;
    const passwordKey = await crypto.subtle.importKey(
      "raw",
      password,
      { name: "PBKDF2" },
      false,
      ["deriveKey"]
    );
    const derivedKey = await crypto.subtle.deriveKey(
      {
        name: "PBKDF2",
        salt,
        iterations: cost,
        hash: getDigest(algorithm)
      },
      passwordKey,
      { name: "AES-GCM", length: keyLength * 8 },
      true,
      ["encrypt"]
    );
    return {
      derivedKey: new Uint8Array(await crypto.subtle.exportKey("raw", derivedKey))
    };
  }
  handler({
    deriveKey
  });
})();
`,Do=typeof self!="undefined"&&self.Blob&&new Blob(["(self.URL || self.webkitURL).revokeObjectURL(self.location.href);",Mo],{type:"text/javascript;charset=utf-8"});function Ha(e){let t;try{if(t=Do&&(self.URL||self.webkitURL).createObjectURL(Do),!t)throw"";const n=new Worker(t,{name:e==null?void 0:e.name});return n.addEventListener("error",()=>{(self.URL||self.webkitURL).revokeObjectURL(t)}),n}catch{return new Worker("data:text/javascript;charset=utf-8,"+encodeURIComponent(Mo),{name:e==null?void 0:e.name})}}const No=`(function() {
  "use strict";
  function bufferStartsWith(buffer, prefix) {
    if (prefix.length > buffer.length) {
      return false;
    }
    for (let i = 0; i < prefix.length; i++) {
      if (buffer[i] !== prefix[i]) {
        return false;
      }
    }
    return true;
  }
  function bufferToHex(buffer) {
    return Array.from(new Uint8Array(buffer)).map((b) => b.toString(16).padStart(2, "0")).join("");
  }
  function concatBuffers(a, b) {
    const out = new Uint8Array(a.length + b.length);
    out.set(a, 0);
    out.set(b, a.length);
    return out;
  }
  function hexToBuffer(hex) {
    if (hex.length % 2 !== 0) {
      throw new Error(\`Hex string must have an even length. Got: \${hex}\`);
    }
    const buffer = new ArrayBuffer(hex.length / 2);
    const view = new DataView(buffer);
    for (let i = 0; i < hex.length; i += 2) {
      const byteString = hex.substring(i, i + 2);
      const byteValue = parseInt(byteString, 16);
      view.setUint8(i / 2, byteValue);
    }
    return new Uint8Array(buffer);
  }
  async function delay(ms) {
    await new Promise((resolve) => setTimeout(resolve, ms));
  }
  function timeDuration(start) {
    return Math.floor((performance.now() - start) * 10) / 10;
  }
  class PasswordBuffer {
    constructor(nonce, mode = "uint32") {
      this.nonce = nonce;
      this.mode = mode;
      this.buffer = new Uint8Array(this.nonce.length + this.COUNTER_BYTES);
      this.buffer.set(this.nonce, 0);
      this.dataView = new DataView(this.buffer.buffer);
    }
    nonce;
    mode;
    COUNTER_BYTES = 4;
    buffer;
    dataView;
    encoder = new TextEncoder();
    /**
     * Appends the counter to the nonce buffer.
     * In 'string' mode, encodes the counter as a UTF-8 string.
     * In 'uint32' mode, writes the counter as a big-endian 32-bit integer.
     */
    setCounter(n) {
      if (this.mode === "string") {
        return concatBuffers(this.nonce, this.encoder.encode(n.toString()));
      }
      this.dataView.setUint32(this.nonce.length, n, false);
      return this.buffer;
    }
  }
  async function solveChallenge(options) {
    const {
      challenge,
      controller,
      counterMode = "uint32",
      counterStart = 0,
      counterStep = 1,
      deriveKey: deriveKey2,
      timeout = 9e4
    } = options;
    const { nonce, keyPrefix, salt } = challenge.parameters;
    const nonceBuf = hexToBuffer(nonce);
    const saltBuf = hexToBuffer(salt);
    const keyPrefixBuf = keyPrefix.length % 2 === 0 ? hexToBuffer(keyPrefix) : null;
    const password = new PasswordBuffer(nonceBuf, counterMode);
    const start = performance.now();
    let counter = counterStart;
    let iterations = 0;
    let derivedKeyHex = "";
    let lastYield = start;
    while (true) {
      if (controller?.signal.aborted || timeout && iterations % 10 === 0 && performance.now() - start > timeout) {
        return null;
      }
      const { derivedKey } = await deriveKey2(
        challenge.parameters,
        saltBuf,
        password.setCounter(counter)
      );
      if (iterations % 10 === 0 && performance.now() - lastYield > 200) {
        await delay(0);
        lastYield = performance.now();
      }
      if (keyPrefixBuf ? bufferStartsWith(derivedKey, keyPrefixBuf) : bufferToHex(derivedKey).startsWith(keyPrefix)) {
        derivedKeyHex = bufferToHex(derivedKey);
        break;
      }
      counter = counter + counterStep;
      iterations = iterations + 1;
    }
    return {
      counter,
      derivedKey: derivedKeyHex,
      time: timeDuration(start)
    };
  }
  function handler(options) {
    const { deriveKey: deriveKey2 } = options;
    let controller = void 0;
    self.onmessage = async (message) => {
      const { challenge, counterMode, counterStart, counterStep, timeout, type } = message.data;
      if (type === "abort") {
        controller?.abort();
      } else if (type === "work") {
        controller = new AbortController();
        let solution;
        try {
          solution = await solveChallenge({
            challenge,
            controller,
            counterStart,
            counterStep,
            deriveKey: deriveKey2,
            counterMode,
            timeout
          });
        } catch (err) {
          return self.postMessage({ error: err });
        }
        self.postMessage(solution);
      }
    };
  }
  async function deriveKey(parameters, salt, password) {
    const { algorithm, keyLength = 32 } = parameters;
    const iterations = Math.max(1, parameters.cost);
    let data = void 0;
    let derivedKey = void 0;
    for (let i = 0; i < iterations; i++) {
      if (i === 0) {
        data = concatBuffers(salt, password);
      } else {
        data = derivedKey;
      }
      derivedKey = new Uint8Array(
        (await crypto.subtle.digest(algorithm, data)).slice(0, keyLength)
      );
    }
    return {
      parameters: {},
      derivedKey
    };
  }
  handler({
    deriveKey
  });
})();
`,Uo=typeof self!="undefined"&&self.Blob&&new Blob(["(self.URL || self.webkitURL).revokeObjectURL(self.location.href);",No],{type:"text/javascript;charset=utf-8"});function Ba(e){let t;try{if(t=Uo&&(self.URL||self.webkitURL).createObjectURL(Uo),!t)throw"";const n=new Worker(t,{name:e==null?void 0:e.name});return n.addEventListener("error",()=>{(self.URL||self.webkitURL).revokeObjectURL(t)}),n}catch{return new Worker("data:text/javascript;charset=utf-8,"+encodeURIComponent(No),{name:e==null?void 0:e.name})}}return yc(`:root {
  --altcha-border-color: var(--altcha-color-neutral);
  --altcha-border-width: 1px;
  --altcha-border-radius: 6px;
  --altcha-color-base: light-dark(oklch(100% 0.00011 271.152), oklch(20.904% 0.00002 271.152));
  --altcha-color-base-content: light-dark(
  	oklch(20.904% 0.00002 271.152),
  	oklch(100% 0.00011 271.152)
  );
  --altcha-color-error: oklch(51.284% 0.20527 28.678);
  --altcha-color-error-content: oklch(100% 0.00011 271.152);
  --altcha-color-neutral: light-dark(oklch(83.591% 0.0001 271.152), oklch(46.04% 0.00005 271.152));
  --altcha-color-neutral-content: light-dark(
  	oklch(46.76% 0.00005 271.152),
  	oklch(100% 0.00011 271.152)
  );
  --altcha-color-primary: oklch(40.279% 0.2449 268.131);
  --altcha-color-primary-content: oklch(100% 0.00011 271.152);
  --altcha-color-success: oklch(55.748% 0.18968 142.511);
  --altcha-color-success-content: oklch(100% 0.00011 271.152);
  --altcha-checkbox-border-color: light-dark(
  	oklch(66.494% 0.00233 15.434),
  	oklch(51.028% 0.00006 271.152)
  );
  --altcha-checkbox-border-radius: 5px;
  --altcha-checkbox-border-width: var(--altcha-border-width);
  --altcha-checkbox-outline: 2px solid var(--altcha-checkbox-outline-color);
  --altcha-checkbox-outline-color: -webkit-focus-ring-color;
  --altcha-checkbox-outline-offset: 2px;
  --altcha-checkbox-size: 22px;
  --altcha-checkbox-transition-duration: var(--altcha-transition-duration);
  --altcha-input-background-color: var(--altcha-color-base);
  --altcha-input-border-radius: 3px;
  --altcha-input-border-width: 1px;
  --altcha-input-color: var(--altcha-color-base-content);
  --altcha-max-width: 320px;
  --altcha-padding: 0.75rem;
  --altcha-popover-arrow-size: 6px;
  --altcha-popover-color: var(--altcha-border-color);
  --altcha-shadow: drop-shadow(3px 3px 6px oklch(0% 0 0 / 0.2));
  --altcha-spinner-color: var(--altcha-color-base-content);
  --altcha-switch-background-color: var(--altcha-color-neutral);
  --altcha-switch-border-radius: calc(infinity * 1px);
  --altcha-switch-height: var(--altcha-checkbox-size);
  --altcha-switch-padding: 0.25rem;
  --altcha-switch-width: calc(var(--altcha-checkbox-size) * 1.75);
  --altcha-switch-toggle-border-radius: 100%;
  --altcha-switch-toggle-color: var(--altcha-color-neutral-content);
  --altcha-switch-toggle-size: calc(
  	var(--altcha-switch-height) - calc(var(--altcha-switch-padding) * 2)
  );
  --altcha-transition-duration: 0.6s;
  --altcha-z-index: 99999999;
  --altcha-z-index-popover: 999999999;
}

@supports (-moz-appearance: none) {
  :root {
    --altcha-checkbox-outline-color: var(--altcha-color-primary);
  }
}
.altcha {
  all: revert-layer;
  display: none;
  font-family: inherit;
  font-size: inherit;
  position: relative;
}
.altcha[data-visible] {
  display: block;
}
.altcha-popover, .altcha-popover * {
  all: revert-layer;
  box-sizing: border-box;
  font-family: inherit;
  font-size: inherit;
  line-height: 1.25;
}
.altcha * {
  all: revert-layer;
  box-sizing: border-box;
  font-family: inherit;
  font-size: inherit;
  line-height: 1.25;
}
.altcha a, .altcha-popover a {
  color: currentColor;
  text-decoration: none;
}
.altcha a:hover, .altcha-popover a:hover {
  color: currentColor;
}
.altcha-main {
  align-items: start;
  background-color: var(--altcha-color-base);
  border: var(--altcha-border-width, 1px) solid var(--altcha-border-color);
  border-radius: var(--altcha-border-radius, 0);
  color: var(--altcha-color-base-content);
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  justify-content: space-between;
  padding: var(--altcha-padding);
  max-width: var(--altcha-max-width, 100%);
}
.altcha-main > * {
  display: flex;
  width: 100%;
}
.altcha-main > *:first-child {
  flex-grow: 1;
}
.altcha-checkbox-wrap {
  align-items: center;
  display: flex;
  flex-direction: row;
  flex-grow: 1;
  gap: 0.5rem;
}
.altcha-checkbox-wrap > * {
  display: flex;
}
.altcha-logo {
  opacity: 0.7;
}
.altcha-footer {
  align-items: center;
  display: flex;
  flex-grow: 1;
  gap: 0.5rem;
  justify-content: flex-end;
  font-size: 0.7rem;
  opacity: 0.7;
}
.altcha-footer p {
  margin: 0;
  padding: 0;
}
.altcha-error {
  font-size: 0.85rem;
}
.altcha-button {
  align-items: center;
  background: var(--altcha-color-primary);
  border: var(--altcha-input-border-width) solid var(--altcha-color-primary);
  border-radius: var(--altcha-input-border-radius);
  color: var(--altcha-color-primary-content);
  cursor: pointer;
  display: flex;
  font-size: 0.9rem;
  gap: 0.5rem;
  padding: 0.35rem;
}
.altcha-button:focus {
  border-color: var(--altcha-color-primary);
  outline: var(--altcha-checkbox-outline);
  outline-offset: var(--altcha-checkbox-outline-offset);
}
.altcha-button > .altcha-spinner, .altcha-button > svg {
  height: 20px;
  width: 20px;
}
.altcha-button-secondary {
  background: transparent;
  border-color: var(--altcha-color-neutral);
  color: var(--altcha-color-neutral-content);
}
.altcha-input {
  background: var(--altcha-input-background-color);
  border: var(--altcha-input-border-width) solid var(--altcha-color-neutral);
  border-radius: var(--altcha-input-border-radius);
  color: var(--altcha-input-color);
  flex-grow: 1;
  font-size: 1rem;
  min-width: 0;
  padding: 0.25rem;
  width: auto;
}
.altcha-input:focus {
  border-color: var(--altcha-color-primary);
  outline: var(--altcha-checkbox-outline);
  outline-offset: var(--altcha-checkbox-outline-offset);
}
.altcha-spinner {
  animation: altcha-rotate 0.6s linear infinite;
  border-radius: 100%;
  border: var(--altcha-checkbox-border-width) solid var(--altcha-spinner-color);
  border-bottom-color: transparent;
  border-right-color: transparent;
  opacity: 0.7;
}
.altcha-popover {
  background-color: var(--altcha-color-base);
  border: var(--altcha-border-width) solid var(--altcha-border-color);
  border-radius: var(--altcha-border-radius);
  color: var(--altcha-color-base-content);
  filter: var(--altcha-shadow);
  position: absolute;
  left: calc(var(--altcha-padding) / 2);
  max-width: calc(var(--altcha-max-width) - var(--altcha-padding));
  top: calc(var(--altcha-padding) + var(--altcha-checkbox-size) + var(--altcha-popover-arrow-size));
  z-index: var(--altcha-z-index-popover);
}
.altcha-popover-arrow {
  border: var(--altcha-popover-arrow-size) solid transparent;
  border-bottom-color: var(--altcha-popover-color);
  content: "";
  height: 0;
  left: calc(var(--altcha-checkbox-size) / 2);
  position: absolute;
  top: calc(var(--altcha-popover-arrow-size) * -2);
  width: 0;
}
.altcha-popover-content {
  max-height: 100dvh;
  overflow: auto;
  padding: var(--altcha-padding);
}
.altcha-popover[data-top=true][data-display=standard] {
  bottom: calc(100% - (var(--altcha-padding) - var(--altcha-popover-arrow-size)));
  top: auto;
}
.altcha-popover[data-top=true][data-display=standard] .altcha-popover-arrow {
  border-bottom-color: transparent;
  border-top-color: var(--altcha-popover-color);
  bottom: calc(var(--altcha-popover-arrow-size) * -2);
  top: auto;
}
.altcha-popover[data-variant=error] {
  --altcha-popover-color: var(--altcha-color-error);
  background-color: var(--altcha-color-error);
  border-color: var(--altcha-color-error);
  color: var(--altcha-color-error-content);
}
.altcha-popover[data-variant=error] .altcha-popover-content {
  padding: calc(var(--altcha-padding) / 1.5) var(--altcha-padding);
}
.altcha-popover[data-display=overlay] {
  animation: altcha-overlay-slidein 0.5s forwards;
  left: 50%;
  position: fixed;
  top: 45%;
  transform: translate(-50%, -50%);
  width: var(--altcha-max-width);
  z-index: var(--altcha-z-index);
}
.altcha-popover[data-display=bottomsheet] {
  animation: altcha-bottomsheet-slideup 0.5s forwards;
  border-bottom-left-radius: 0;
  border-bottom-right-radius: 0;
  border-bottom: 0;
  bottom: -100%;
  left: 50%;
  position: fixed;
  top: auto;
  transform: translate(-50%, 0);
  width: var(--altcha-max-width);
  z-index: var(--altcha-z-index);
}
.altcha-popover[data-display=bottomsheet] .altcha-popover-content {
  padding-bottom: calc(var(--altcha-padding) * 2);
}
.altcha-popover-backdrop {
  background: var(--altcha-color-base-content);
  bottom: 0;
  left: 0;
  opacity: 0.1;
  position: fixed;
  right: 0;
  top: 0;
  transition: opacity 0.5s;
  z-index: var(--altcha-z-index);
}
.altcha-popover-close {
  color: var(--altcha-color-base-content);
  cursor: pointer;
  display: inline-block;
  font-size: 1rem;
  height: 1.25rem;
  line-height: 0.95;
  position: absolute;
  right: 0;
  text-align: center;
  text-shadow: 0 0 1px var(--altcha-color-base);
  top: -1.5rem;
  width: 1.25rem;
  z-index: var(--altcha-z-index);
}
[dir=rtl] .altcha-popover {
  left: auto;
  right: calc(var(--altcha-padding) / 2);
}
[dir=rtl] .altcha-popover-arrow {
  left: auto;
  right: calc(var(--altcha-checkbox-size) / 2);
}
[dir=rtl] .altcha-popover-close {
  left: 0;
  right: auto;
}
.altcha-popover[data-display=bottomsheet] .altcha-footer, .altcha-popover[data-display=overlay] .altcha-footer {
  align-items: center;
  justify-content: center;
  padding-top: 1rem;
  gap: 0.5rem;
}
.altcha-popover[data-display=bottomsheet] .altcha-footer svg, .altcha-popover[data-display=overlay] .altcha-footer svg {
  height: 18px;
  width: 18px;
  vertical-align: middle;
}
.altcha-code-challenge > form {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}
.altcha-code-challenge-title {
  font-weight: 600;
}
.altcha-code-challenge-text {
  font-size: 0.85rem;
}
.altcha-code-challenge-image {
  background: white;
  border: var(--altcha-input-border-width) solid var(--altcha-color-neutral);
  border-radius: var(--altcha-input-border-radius);
  object-fit: contain;
  height: 50px;
}
.altcha-code-challenge-row {
  display: flex;
  gap: 0.5rem;
}
.altcha-code-challenge-buttons {
  align-items: center;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  margin-top: var(--altcha-padding);
  justify-content: space-between;
}
.altcha-code-challenge-buttons button {
  justify-content: center;
  width: 100%;
}
.altcha-checkbox {
  cursor: pointer;
  height: var(--altcha-checkbox-size);
  position: relative;
  width: var(--altcha-checkbox-size);
}
.altcha-checkbox input {
  appearance: none;
  background: var(--altcha-input-background-color);
  border: var(--altcha-checkbox-border-width, 2px) solid var(--altcha-checkbox-border-color);
  border-radius: var(--altcha-checkbox-border-radius);
  cursor: pointer;
  height: var(--altcha-checkbox-size);
  left: 0;
  margin: 0;
  padding: 0;
  position: absolute;
  top: 0;
  width: var(--altcha-checkbox-size);
}
@supports (hanging-punctuation: first) and (font: -apple-system-body) and (-webkit-appearance: none) {
  .altcha-checkbox input {
    /* Safari-only: fixes focus outline */
  }
  .altcha-checkbox input:focus {
    outline-width: 2px;
    outline-style: solid;
  }
}
.altcha-checkbox input:before {
  border-radius: var(--altcha-checkbox-border-radius);
  content: "";
  width: 100%;
  height: 100%;
  background: var(--altcha-color-neutral);
  display: block;
  transform: scale(0);
}
.altcha-checkbox input:checked {
  background-color: var(--altcha-color-success);
  border-color: var(--altcha-color-success);
}
.altcha-checkbox input:checked::before {
  background-color: var(--altcha-color-success);
  opacity: 0;
  transform: scale(2.2);
  transition: all var(--altcha-checkbox-transition-duration) ease;
  transition-delay: 0.1s;
}
.altcha-checkbox svg {
  --altcha-radio-svg-size: calc(var(--altcha-checkbox-size) * 0.5);
  --altcha-radio-svg-offset: calc(var(--altcha-checkbox-size) * 0.25);
  fill: none;
  left: var(--altcha-radio-svg-offset);
  height: var(--altcha-radio-svg-size);
  opacity: 0;
  position: absolute;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-dasharray: 16px;
  stroke-dashoffset: 16px;
  top: var(--altcha-radio-svg-offset);
  transform: translate3d(0, 0, 0);
  width: var(--altcha-radio-svg-size);
}
.altcha-checkbox input:checked + svg {
  color: var(--altcha-color-success-content);
  opacity: 1;
  stroke-dashoffset: 0;
  transition: all var(--altcha-checkbox-transition-duration) ease;
  transition-delay: 0.1s;
}
.altcha-checkbox-spinner {
  display: none;
  left: 0;
  height: var(--altcha-checkbox-size);
  position: absolute;
  top: 0;
  width: var(--altcha-checkbox-size);
}
.altcha-checkbox[data-loading=true] input {
  appearance: none;
  opacity: 0;
  pointer-events: none;
}
.altcha-checkbox[data-loading=true] .altcha-checkbox-spinner {
  display: block;
}
.altcha-checkbox-native {
  height: var(--altcha-checkbox-size);
  position: relative;
  width: var(--altcha-checkbox-size);
}
.altcha-checkbox-native input {
  height: var(--altcha-checkbox-size);
  margin: 0;
  width: var(--altcha-checkbox-size);
}
.altcha-checkbox-native-spinner {
  display: none;
  left: 0;
  height: var(--altcha-checkbox-size);
  position: absolute;
  top: 0;
  width: var(--altcha-checkbox-size);
}
.altcha-checkbox-native[data-loading=true] input {
  appearance: none;
  opacity: 0;
  pointer-events: none;
}
.altcha-checkbox-native[data-loading=true] .altcha-checkbox-native-spinner {
  display: block;
}
.altcha-switch {
  align-items: center;
  border-radius: var(--altcha-switch-border-radius);
  background-color: var(--altcha-switch-background-color);
  display: flex;
  height: var(--altcha-switch-height);
  padding: var(--altcha-switch-padding);
  position: relative;
  width: var(--altcha-switch-width);
}
.altcha-switch:focus-within {
  outline: var(--altcha-checkbox-outline);
  outline-offset: var(--altcha-checkbox-outline-offset);
}
.altcha-switch input {
  appearance: none;
  cursor: pointer;
  height: 100%;
  left: 0;
  opacity: 0;
  position: absolute;
  top: 0;
  width: 100%;
}
.altcha-switch-toggle {
  align-items: center;
  background-color: var(--altcha-switch-toggle-color);
  border-radius: var(--altcha-switch-toggle-border-radius);
  cursor: pointer;
  display: flex;
  height: var(--altcha-switch-toggle-size);
  justify-content: center;
  left: var(--altcha-switch-padding);
  position: absolute;
  transition: width 150ms ease-out, left 150ms ease-out;
  width: var(--altcha-switch-toggle-size);
}
.altcha-switch-spinner {
  display: none;
  height: var(--altcha-switch-toggle-size);
  width: var(--altcha-switch-toggle-size);
}
.altcha-switch[data-loading=true] {
  pointer-events: none;
}
.altcha-switch[data-loading=true] .altcha-switch-spinner {
  display: block;
}
.altcha-switch[data-loading=true] .altcha-switch-toggle {
  background-color: transparent;
  left: calc(50% - var(--altcha-switch-toggle-size) / 2);
}
[data-state=verified] .altcha-switch {
  --altcha-switch-background-color: var(--altcha-color-success);
}
[data-state=verified] .altcha-switch-toggle {
  background-color: var(--altcha-color-success-content);
  left: calc(100% - var(--altcha-switch-height) + var(--altcha-switch-padding));
}
[dir=rtl] .altcha-switch-toggle {
  left: calc(100% - var(--altcha-switch-height) + var(--altcha-switch-padding));
}
[dir=rtl][data-state=verified] .altcha-switch-toggle {
  left: var(--altcha-switch-padding);
}
.altcha-floating-arrow {
  border: 6px solid transparent;
  border-bottom-color: var(--altcha-border-color);
  content: "";
  height: 0;
  left: 12px;
  position: absolute;
  top: -12px;
  width: 0;
}
.altcha-overlay-backdrop {
  bottom: 0;
  left: 0;
  position: fixed;
  right: 0;
  top: 0;
  transition: opacity var(--altcha-transition-duration);
  z-index: var(--altcha-z-index);
}
.altcha-overlay-close {
  display: inline-block;
  color: currentColor;
  cursor: pointer;
  font-size: 1rem;
  height: 1rem;
  line-height: 0.85;
  position: absolute;
  right: 0;
  text-align: center;
  text-shadow: 0 0 1px var(--altcha-color-base);
  top: -1.5rem;
  width: 1rem;
  z-index: var(--altcha-z-index);
}
.altcha[data-display=overlay] {
  animation: altcha-overlay-slidein var(--altcha-transition-duration) forwards;
  filter: var(--altcha-shadow);
  left: 50%;
  opacity: 0;
  position: fixed;
  top: 45%;
  transform: translate(-50%, -50%);
  z-index: var(--altcha-z-index);
}
.altcha[data-display=overlay] .altcha-main {
  width: var(--altcha-max-width);
}
.altcha[data-display=floating] {
  display: none;
  filter: var(--altcha-shadow);
  left: var(--altcha-floating-left, -100%);
  position: fixed;
  top: var(--altcha-floating-top, -100%);
  z-index: var(--altcha-z-index);
}
.altcha[data-display=floating] .altcha-main {
  width: var(--altcha-max-width);
}
.altcha[data-display=floating][data-floating-position=top] .altcha-floating-arrow {
  border-bottom-color: transparent;
  border-top-color: var(--altcha-border-color);
  bottom: -12px;
  top: auto;
}
.altcha[data-display=floating][data-visible] {
  display: flex;
}
.altcha[data-display=bar] {
  bottom: -100%;
  filter: var(--altcha-shadow);
  left: 0;
  position: fixed;
  right: 0;
  transition: bottom var(--altcha-transition-duration), top var(--altcha-transition-duration);
  z-index: var(--altcha-z-index);
}
.altcha[data-display=bar] .altcha-main {
  align-items: center;
  border-radius: 0;
  border-width: var(--altcha-border-width) 0 0 0;
  flex-direction: row;
  max-width: 100% !important;
}
.altcha[data-display=bar] .altcha-main > * {
  width: auto;
}
.altcha[data-display=bar][data-placement=top] {
  bottom: auto;
  top: -100%;
}
.altcha[data-display=bar][data-placement=top] .altcha-main {
  border-width: 0 0 var(--altcha-border-width) 0;
}
.altcha[data-display=bar][data-placement=bottom]:not([data-state=unverified]) {
  bottom: 0;
}
.altcha[data-display=bar][data-placement=top]:not([data-state=unverified]) {
  top: 0;
}
.altcha[data-display=invisible] {
  display: none;
}

@keyframes altcha-rotate {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}
@keyframes altcha-bottomsheet-slideup {
  100% {
    bottom: 0;
  }
}
@keyframes altcha-overlay-slidein {
  100% {
    opacity: 1;
    top: 50%;
  }
}`),$altcha.algorithms.set("SHA-256",()=>new Ba),$altcha.algorithms.set("SHA-384",()=>new Ba),$altcha.algorithms.set("SHA-512",()=>new Ba),$altcha.algorithms.set("PBKDF2/SHA-256",()=>new Ha),$altcha.algorithms.set("PBKDF2/SHA-384",()=>new Ha),$altcha.algorithms.set("PBKDF2/SHA-512",()=>new Ha),ol}wu();const ea=()=>{};function _u(y,w){return y!=y?w==w:y!==w||y!==null&&typeof y=="object"||typeof y=="function"}function ku(y,w,x){if(y==null)return w(void 0),ea;const M=Eu(()=>y.subscribe(w,x));return M.unsubscribe?()=>M.unsubscribe():M}const Un=[];function xu(y,w=ea){let x=null;const M=new Set;function ze(ee){if(_u(y,ee)&&(y=ee,x)){const Be=!Un.length;for(const Y of M)Y[1](),Un.push(Y,y);if(Be){for(let Y=0;Y<Un.length;Y+=2)Un[Y][0](Un[Y+1]);Un.length=0}}}function He(ee){ze(ee(y))}function st(ee,Be=ea){const Y=[ee,Be];return M.add(Y),M.size===1&&(x=w(ze,He)||ea),ee(y),()=>{M.delete(Y),M.size===0&&x&&(x(),x=null)}}return{set:ze,update:He,subscribe:st}}function Gr(y){let w;return ku(y,x=>w=x)(),w}let ai=!1;function Eu(y){var w=ai;try{return ai=!0,y()}finally{ai=w}}function sl(y){const w={get:x=>Gr(w.store)[x],set:(x,M)=>{typeof x=="string"?Object.assign(Gr(w.store),{[x]:M}):Object.assign(Gr(w.store),x),w.store.set(Gr(w.store))},store:xu(y)};return w}globalThis.$altcha=globalThis.$altcha||{algorithms:new Map,defaults:sl({}),i18n:sl({}),instances:new Set,plugins:new Set};const Su={ariaLinkLabel:"Altcha (官方网站)",enterCode:"输入代码",enterCodeAria:"输入您听到的代码。按空格键播放音频。",error:"验证失败。稍后再试。",expired:"验证已过期。请重试。",footer:'由 <a href="https://altcha.org/" tabindex="-1" target="_blank" aria-label="Altcha (官方网站)">ALTCHA</a> 保护',getAudioChallenge:"获取音频挑战",label:"我不是机器人",loading:"加载中...",reload:"重新加载",verify:"验证",verificationRequired:"需要验证！",verified:"已验证",verifying:"正在验证...",waitAlert:"正在验证... 请稍等。",cancel:"取消",enterCodeFromImage:"为继续操作，请输入下图中显示的验证码。"};globalThis.$altcha.i18n.set("zh-cn",Su);const ta=()=>{};function Cu(y,w){return y!=y?w==w:y!==w||y!==null&&typeof y=="object"||typeof y=="function"}function $u(y,w,x){if(y==null)return w(void 0),ta;const M=Au(()=>y.subscribe(w,x));return M.unsubscribe?()=>M.unsubscribe():M}const Fn=[];function Tu(y,w=ta){let x=null;const M=new Set;function ze(ee){if(Cu(y,ee)&&(y=ee,x)){const Be=!Fn.length;for(const Y of M)Y[1](),Fn.push(Y,y);if(Be){for(let Y=0;Y<Fn.length;Y+=2)Fn[Y][0](Fn[Y+1]);Fn.length=0}}}function He(ee){ze(ee(y))}function st(ee,Be=ta){const Y=[ee,Be];return M.add(Y),M.size===1&&(x=w(ze,He)||ta),ee(y),()=>{M.delete(Y),M.size===0&&x&&(x(),x=null)}}return{set:ze,update:He,subscribe:st}}function Wr(y){let w;return $u(y,x=>w=x)(),w}let ii=!1;function Au(y){var w=ii;try{return ii=!0,y()}finally{ii=w}}function cl(y){const w={get:x=>Wr(w.store)[x],set:(x,M)=>{typeof x=="string"?Object.assign(Wr(w.store),{[x]:M}):Object.assign(Wr(w.store),x),w.store.set(Wr(w.store))},store:Tu(y)};return w}globalThis.$altcha=globalThis.$altcha||{algorithms:new Map,defaults:cl({}),i18n:cl({}),instances:new Set,plugins:new Set};const Ru={ariaLinkLabel:"Altcha (官方網站)",enterCode:"輸入代碼",enterCodeAria:"輸入您聽到的代碼。按空格鍵播放音頻。",error:"驗證失敗。稍後再試。",expired:"驗證已過期。請重試。",footer:'由 <a href="https://altcha.org/" tabindex="-1" target="_blank" aria-label="Altcha (官方網站)">ALTCHA</a> 保護',getAudioChallenge:"獲取音頻挑戰",label:"我不是機器人",loading:"載入中...",reload:"重新載入",verify:"驗證",verificationRequired:"需要驗證！",verified:"已驗證",verifying:"正在驗證...",waitAlert:"正在驗證... 請稍等。",cancel:"取消",enterCodeFromImage:"若要繼續，請輸入下方的圖片驗證碼。"};globalThis.$altcha.i18n.set("zh-tw",Ru);const na=()=>{};function Iu(y,w){return y!=y?w==w:y!==w||y!==null&&typeof y=="object"||typeof y=="function"}function Ou(y,w,x){if(y==null)return w(void 0),na;const M=Pu(()=>y.subscribe(w,x));return M.unsubscribe?()=>M.unsubscribe():M}const Vn=[];function Lu(y,w=na){let x=null;const M=new Set;function ze(ee){if(Iu(y,ee)&&(y=ee,x)){const Be=!Vn.length;for(const Y of M)Y[1](),Vn.push(Y,y);if(Be){for(let Y=0;Y<Vn.length;Y+=2)Vn[Y][0](Vn[Y+1]);Vn.length=0}}}function He(ee){ze(ee(y))}function st(ee,Be=na){const Y=[ee,Be];return M.add(Y),M.size===1&&(x=w(ze,He)||na),ee(y),()=>{M.delete(Y),M.size===0&&x&&(x(),x=null)}}return{set:ze,update:He,subscribe:st}}function Zr(y){let w;return Ou(y,x=>w=x)(),w}let oi=!1;function Pu(y){var w=oi;try{return oi=!0,y()}finally{oi=w}}function ul(y){const w={get:x=>Zr(w.store)[x],set:(x,M)=>{typeof x=="string"?Object.assign(Zr(w.store),{[x]:M}):Object.assign(Zr(w.store),x),w.store.set(Zr(w.store))},store:Lu(y)};return w}globalThis.$altcha=globalThis.$altcha||{algorithms:new Map,defaults:ul({}),i18n:ul({}),instances:new Set,plugins:new Set};const Mu={ariaLinkLabel:"Altcha (trang web chính thức)",enterCode:"Nhập mã",enterCodeAria:"Nhập mã bạn nghe được. Nhấn Phím cách để phát âm thanh.",error:"Xác minh thất bại. Vui lòng thử lại sau.",expired:"Xác minh đã hết hạn. Vui lòng thử lại.",footer:'Được bảo vệ bởi <a href="https://altcha.org/" tabindex="-1" target="_blank" aria-label="Altcha (trang web chính thức)">ALTCHA</a>',getAudioChallenge:"Nhận thử thách âm thanh",label:"Tôi không phải là robot",loading:"Đang tải...",reload:"Tải lại",verify:"Xác minh",verificationRequired:"Yêu cầu xác minh!",verified:"Đã xác minh",verifying:"Đang xác minh...",waitAlert:"Đang xác minh... vui lòng chờ.",cancel:"Hủy bỏ",enterCodeFromImage:"Để tiếp tục, vui lòng nhập mã từ hình ảnh bên dưới."};globalThis.$altcha.i18n.set("vi",Mu);
