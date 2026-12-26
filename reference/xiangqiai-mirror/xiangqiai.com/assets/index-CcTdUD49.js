import{b as $e}from"model-DWAOGI8q.js";import"shared-fQC-rvCI.js";import"guide-common-C089pd0-.js";import"app-CRm3F0a7.js";import"common-Dyq-b-pL.js";import"board-DnhAgRxR.js";import"board-libs-wmebE2Cb.js";const Te=`
:root{--bg:#f3eee6;--panel:#fffdf9;--text:#2a2622;--muted:#7b7166;--line:#e4dacb;--hover:#f3ece2;--accent:#a8432f;--accent-bg:#f6e4dc;--on-accent:#fff;
--board:#ecd09a;--grid:#6b4a2b;--piece:#fff6e4;--piece-edge:#8a6a45;--red:#b8281d;--black:#222;--mark:#2f7de1;--tag:#efe5d6;--shade:rgba(0,0,0,.35);color-scheme:light dark}
@media (prefers-color-scheme:dark){:root{--bg:#1c1a18;--panel:#252220;--text:#ece5da;--muted:#a59b8f;--line:#3a352f;--hover:#2f2b28;--accent:#e2836f;--accent-bg:#3e2b25;--on-accent:#1c1a18;
--board:#c9a66b;--grid:#4a3420;--piece:#f6ecd6;--piece-edge:#6d5233;--mark:#59a0ff;--tag:#35302b;--shade:rgba(0,0,0,.6)}}
*{box-sizing:border-box}
html,body{height:100%}
body{margin:0;background:var(--bg);color:var(--text);line-height:1.6;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Hiragino Sans GB","Microsoft YaHei","Noto Sans CJK SC",sans-serif}
button,input{font:inherit;color:inherit}
.app{--fs:15px;--board-k:1;font-size:var(--fs);height:100vh;height:100dvh}
/* 变着树：标题与按钮固定在上，只有树本身滚动（当前行不会被标题挡住） */
.tree-pane{grid-area:tree;display:flex;flex-direction:column;min-height:0;overflow:hidden;background:var(--panel)}
.tree-pane .tree{flex:1 1 auto;min-height:0;overflow:auto}
.board-pane{grid-area:board;padding:12px 16px 8px;display:flex;flex-direction:column;align-items:center;gap:6px;min-width:0}
.moves-pane{grid-area:moves;overflow:auto;background:var(--panel);padding:8px 16px 24px}
.tabs{display:none}
.board{width:100%;display:flex;justify-content:center}
/* 前一条给不认识 min() 的老 WebView 兜底 */
.board svg{display:block;height:auto;max-width:100%;width:100%}
.board svg{width:calc(var(--bw) * var(--board-k))}

.app[data-layout="three"]{display:grid;grid-template-columns:minmax(240px,1fr) auto minmax(280px,1fr);grid-template-rows:minmax(0,1fr);grid-template-areas:"tree board moves"}
/* 横放的手机上棋盘一栏窄，按钮会折行：这一栏自己滚，整页不滚 */
.app[data-layout="three"] .board-pane{min-height:0;overflow-y:auto}
.app[data-layout="three"] .board{--bw:min(560px,calc((100vh - 170px) * .9))}
/* 三栏时棋盘调大也不超过一屏（下面的按钮还要露出来） */
.app[data-layout="three"] .board svg{width:min(calc(var(--bw) * var(--board-k)),calc((100vh - 110px) * .9))}
.app[data-layout="three"] .tree-pane{border-right:1px solid var(--line)}
.app[data-layout="three"] .moves-pane{border-left:1px solid var(--line)}
.app[data-layout="two"]{display:grid;grid-template-columns:minmax(260px,1fr) minmax(360px,1.1fr);grid-template-rows:auto minmax(0,1fr);grid-template-areas:"tree board" "tree moves"}
.app[data-layout="two"] .board{--bw:min(100%,47vh)}
.app[data-layout="two"] .tree-pane{border-right:1px solid var(--line)}
.app[data-layout="two"] .moves-pane{border-top:1px solid var(--line)}
.app[data-layout="one"]{display:flex;flex-direction:column}
.app[data-layout="one"] .board-pane{order:1;flex:none;padding:8px 8px 4px}
.app[data-layout="one"] .board{--bw:min(100%,42vh)}
/* 矮屏手机：棋盘再小一些、注释条最多两行，给变着树 / 着法留出地方 */
@media (max-height:700px){.app[data-layout="one"] .board{--bw:min(100%,32vh)}.app[data-layout="one"] .note{max-height:3.2em}}
.app[data-layout="one"] .tabs{order:2;display:flex;flex:none;border-bottom:1px solid var(--line);background:var(--panel)}
.app[data-layout="one"] .tree-pane{order:3}
.app[data-layout="one"] .moves-pane{order:4}
.app[data-layout="one"] .tree-pane,.app[data-layout="one"] .moves-pane{flex:1 1 auto;min-height:0}
.app[data-layout="one"].tab-tree .moves-pane,.app[data-layout="one"].tab-moves .tree-pane{display:none}
.app[data-layout="side"]{display:grid;grid-template-columns:auto minmax(0,1fr);grid-template-rows:auto minmax(0,1fr);grid-template-areas:"board tabs" "board panes"}
.app[data-layout="side"] .board-pane{min-height:0;max-width:55vw;overflow-y:auto;border-right:1px solid var(--line)}
.app[data-layout="side"] .board{--bw:min(50vw,calc((100vh - 110px) * .9))}
.app[data-layout="side"] .tabs{grid-area:tabs;display:flex;border-bottom:1px solid var(--line);background:var(--panel)}
.app[data-layout="side"] .tree-pane,.app[data-layout="side"] .moves-pane{grid-area:panes;min-height:0}
.app[data-layout="side"].tab-tree .moves-pane,.app[data-layout="side"].tab-moves .tree-pane{display:none}
.app[data-layout="three"] .board-pane,.app[data-layout="side"] .board-pane{scrollbar-width:thin}
/* 单栏 / 横屏时变着树上方的按钮不跟着大字变大，给树多留几行 */
.app[data-layout="one"] .row-btns button,.app[data-layout="side"] .row-btns button{font-size:12px}
.tabs button{flex:1;border:0;background:none;padding:8px 0;cursor:pointer;color:var(--muted);border-bottom:2px solid transparent}
.tabs button[aria-selected="true"]{color:var(--text);border-bottom-color:var(--accent);font-weight:600}

.nav,.tools{display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:6px}
.nav button,.tools button{border:1px solid var(--line);background:var(--panel);border-radius:8px;cursor:pointer;min-height:34px}
.nav button{width:42px;padding:0;display:inline-flex;align-items:center;justify-content:center}
.nav svg{width:20px;height:20px;fill:currentColor}
.tools button{padding:2px 10px;font-size:13px}
@media (max-width:420px){.tools{gap:4px}.tools button{padding:2px 7px;font-size:12px}}
/* 320 宽的手机：播放一排六个按钮加步数要挤在一行 */
@media (max-width:360px){.nav{gap:4px}.nav button{width:36px}.counter{min-width:56px}}
.tools button[aria-pressed="true"]{background:var(--accent);border-color:var(--accent);color:var(--on-accent)}
/* 编辑分数：棋盘下面一行，当前这一步的分数 */
.score-edit{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:6px;margin:6px 0 0;padding:8px;border:1px solid var(--line);border-radius:10px;background:var(--panel)}
.score-edit[hidden]{display:none}
.se-label{flex:1 1 100%;text-align:center;font-size:13px;color:var(--muted)}
.se-input{width:9em;min-height:32px;padding:2px 8px;border:1px solid var(--line);border-radius:8px;background:var(--bg);color:var(--text);font:inherit;font-size:14px}
.score-edit button{border:1px solid var(--line);background:var(--panel);color:var(--text);border-radius:8px;cursor:pointer;min-height:32px;padding:2px 10px;font-size:13px}
.score-edit button:disabled,.se-input:disabled{opacity:.5;cursor:default}
.score-edit .se-save{background:var(--accent);border-color:var(--accent);color:var(--on-accent)}
button:focus-visible,.mv:focus-visible,.trow:focus-visible{outline:2px solid var(--mark);outline-offset:1px}
/* 触屏点过的元素会一直停在 :hover，悬停底色只给有鼠标的设备 */
@media (hover:hover){.nav button:hover,.tools button:not([aria-pressed="true"]):hover,.trow:not(.cur):hover,.mv:not(.cur):hover{background:var(--hover)}}
.counter{min-width:72px;text-align:center;color:var(--muted);font-variant-numeric:tabular-nums}
/* 当前这步的注释：只在单栏的「变着树」页显示（其它情况着法列表里就有） */
.note{display:none;width:100%;max-width:520px;max-height:4.8em;overflow:auto;font-size:.87em;color:var(--muted);white-space:pre-wrap;word-wrap:break-word;overflow-wrap:break-word;padding:2px 4px}
.app[data-layout="one"].tab-tree .note:not([hidden]),.app[data-layout="side"].tab-tree .note:not([hidden]){display:block}

.pane-head{flex:none;padding:10px 12px 6px;border-bottom:1px solid var(--line)}
.pane-head h1{font-size:1.07em;margin:0 0 4px;line-height:1.4;overflow-wrap:anywhere}
.row-btns{display:flex;justify-content:space-between;gap:6px}
.row-btns button{flex:0 1 auto;min-width:min(8em,48%);max-width:calc(50% - 3px);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.row-btns button{border:1px solid var(--line);background:none;border-radius:6px;padding:0 8px;font-size:12px;font-size:max(12px,.8em);cursor:pointer;color:var(--muted)}
.tree{padding:4px 4px 24px}
.trow{display:flex;align-items:flex-start;gap:2px;padding:3px 8px 3px calc(4px + var(--d,0) * 18px);border-radius:6px;cursor:pointer}
.trow.cur{background:var(--accent-bg)}
.tog{flex:none;width:1.4em;min-width:20px;height:1.5em;border:0;background:none;padding:0;cursor:pointer;color:var(--muted);font-size:11px;font-size:max(11px,.73em)}
.tog.leaf{visibility:hidden}
.lab{flex:1;min-width:0;overflow-wrap:anywhere}
.tag{display:inline-block;padding:0 6px;margin-right:6px;border-radius:4px;background:var(--tag);font-size:.8em;font-weight:600}
.trow.cur .tag{background:var(--accent);color:var(--on-accent)}
.where,.ev,.meta,.sep{color:var(--muted);font-size:.87em}
.sc{margin-left:1px;color:var(--muted);font-size:.8em;white-space:nowrap}
.meta{white-space:nowrap}
.where{margin-right:6px}
.chg{margin-right:4px}
.mn{white-space:nowrap}
.end{color:var(--accent);font-size:.87em}
.sep{padding:0 1px}

.line-head{padding:4px 0 8px;border-bottom:1px solid var(--line);margin-bottom:8px;overflow-wrap:anywhere}
.line-head .up{border:0;background:none;color:var(--accent);cursor:pointer;padding:0;font-size:.87em}
.info{margin-bottom:8px}
.info summary{cursor:pointer;font-weight:600}
.info dl{display:grid;grid-template-columns:auto 1fr;gap:2px 12px;margin:6px 0 0;font-size:.87em}
.info dt{color:var(--muted)}
.info dd{margin:0;overflow-wrap:anywhere}
.cm{white-space:pre-wrap;word-wrap:break-word;overflow-wrap:break-word;color:var(--muted);font-size:.87em;padding:2px 0 6px}
.rows{display:grid;grid-template-columns:auto 1fr 1fr;column-gap:10px;row-gap:2px;align-items:baseline}
.rows .cm{grid-column:2/-1}
.rn{color:var(--muted);text-align:right;font-variant-numeric:tabular-nums}
.cell{min-width:0}
.mv{display:inline-block;padding:1px 6px;border-radius:4px;cursor:pointer}
.mv.cur{background:var(--accent);color:var(--on-accent)}
.dots{color:var(--muted);padding:1px 6px}
.var{display:inline-block;margin-left:2px;padding:0 5px;border:1px solid var(--line);border-radius:9px;background:none;color:var(--accent);font-size:.73em;line-height:1.5;cursor:pointer;vertical-align:1px}

.sheet-mask{position:fixed;top:0;right:0;bottom:0;left:0;background:var(--shade);z-index:10;display:flex;align-items:flex-end;justify-content:center}
.sheet-mask[hidden]{display:none}
.sheet{width:100%;max-width:400px;background:var(--panel);border-radius:14px 14px 0 0;padding:14px 18px 18px;font-size:15px;box-shadow:0 -4px 24px var(--shade)}
@media (min-width:600px){.sheet-mask{align-items:center}.sheet{border-radius:14px}}
.sheet h2{font-size:16px;margin:0 0 8px}
.sheet .row{display:flex;align-items:center;gap:10px;min-height:40px}
.sheet .row>span{flex:none;width:6.5em;color:var(--muted);font-size:14px}
.sheet input[type=range]{flex:1;min-width:0;accent-color:var(--accent)}
.sheet output{flex:none;width:3.4em;text-align:right;font-variant-numeric:tabular-nums;font-size:14px}
.seg{flex:1;display:flex;border:1px solid var(--line);border-radius:8px;overflow:hidden}
.sheet .row.wrap{flex-wrap:wrap;padding:4px 0}
.sheet .row.wrap .seg{flex:1 1 16em}
.seg button{flex:1;border:0;background:none;padding:6px 2px;font-size:13px;cursor:pointer;white-space:nowrap}
.seg button+button{border-left:1px solid var(--line)}
.seg button[aria-checked="true"]{background:var(--accent);color:var(--on-accent)}
.sheet .actions{display:flex;justify-content:space-between;gap:8px;margin-top:12px}
.sheet .actions button{border:1px solid var(--line);background:none;border-radius:8px;padding:6px 14px;cursor:pointer;font-size:14px}
.sheet .actions .primary{background:var(--accent);border-color:var(--accent);color:var(--on-accent)}
.sheet .actions [hidden]{display:none}

/* 脚本没跑起来（关了 JavaScript、被拦下）时只显示提示；脚本一启动就去掉 html 上的 nojs */
.nojs-note{display:none;padding:24px 16px;line-height:1.6}
.nojs .nojs-note{display:block}
.nojs .app{display:none}
.toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:rgba(0,0,0,.78);color:#fff;padding:6px 14px;border-radius:16px;font-size:13px;pointer-events:none;z-index:20}
.toast[hidden]{display:none}

svg .bg{fill:var(--board)}
svg .gl{stroke:var(--grid);stroke-width:1.4;fill:none}
svg .fr{stroke:var(--grid);stroke-width:3;fill:none}
svg .rv{fill:var(--grid);font-size:24px;font-family:"KaiTi","STKaiti","Kaiti SC","BiauKai",serif;text-anchor:middle;opacity:.75}
svg .disc{fill:var(--piece);stroke:var(--piece-edge);stroke-width:1.5}
svg .ring{fill:none;stroke-width:1.2}
/* 棋子字：水平按字宽居中；垂直方向由页面脚本按字体的实际墨迹设 y（viewer.mjs 的 centerY），
   不用 dominant-baseline —— 它只对字框，华文楷体的笔画在字框里偏下，字看起来就偏下 */
svg .ch{font-family:"KaiTi","STKaiti","Kaiti SC","BiauKai","Noto Serif CJK SC",serif;font-weight:600;text-anchor:middle}
svg .r .ring{stroke:var(--red)} svg .r .ch{fill:var(--red)}
svg .b .ring{stroke:var(--black)} svg .b .ch{fill:var(--black)}
svg .from{fill:none;stroke:var(--mark);stroke-width:2.5;stroke-dasharray:4 3}
svg .to{fill:none;stroke:var(--mark);stroke-width:3}
`;function ze(i){var g=`<!DOCTYPE html>
`+document.documentElement.outerHTML;function p(e,t,c){var u=document.createElement(e);return t&&(u.className=t),c!=null&&(u.textContent=c),u}function O(e,t){return e.replace(/\{(\w+)\}/g,function(c,u){return u in t?String(t[u]):c})}function U(e){return(9-+e.charAt(1))*9+(e.charCodeAt(0)-97)}function R(e,t){if(e.appendChild(p("span","tag",t.tag)),t.where&&e.appendChild(p("span","where",t.where)),t.change.length){var c=p("span","chg");t.change.forEach(function(u,d){d%2?c.appendChild(p("span","mn",u)):u&&c.appendChild(document.createTextNode(u))}),e.appendChild(c)}e.appendChild(p("span","sep"," · ")),e.appendChild(p("span","meta",t.meta)),t.ev&&(e.appendChild(document.createTextNode(" ")),e.appendChild(p("span","ev","("+t.ev+")"))),t.end&&(e.appendChild(document.createTextNode(" ")),e.appendChild(p("span","end",t.end)))}function ee(e){var t=e.split(" "),c=t[1]==="b"?"b":"w",u=[];for(t[0].split("/").forEach(function(v){for(var r=0;r<v.length;r++){var E=v.charAt(r);if(E>="1"&&E<="9")for(var w=0;w<+E;w++)u.push("");else u.push(E)}});u.length<90;)u.push("");u=u.slice(0,90);function d(v){var r=u.slice();return v.forEach(function(E){var w=U(E.slice(0,2)),m=U(E.slice(2,4));r[m]=r[w],r[w]=""}),r}return{cells:d,roundOf:function(v){return c==="b"?Math.floor(v/2)+1:Math.ceil(v/2)},fen:function(v,r){for(var E=d(v),w=[],m=0;m<10;m++){for(var y="",S=0,k=0;k<9;k++){var n=E[m*9+k];if(!n){S++;continue}S&&(y+=S,S=0),y+=n}w.push(S?y+S:y)}return w.join("/")+" "+r}}}function me(e){var t="http://www.w3.org/2000/svg",c=50,u=30,d={K:"帥",A:"仕",B:"相",N:"馬",R:"車",C:"炮",P:"兵",k:"將",a:"士",b:"象",n:"馬",r:"車",c:"砲",p:"卒"};function v(o,h,x){var C=document.createElementNS(t,o);for(var T in h)C.setAttribute(T,h[T]);return x&&x.appendChild(C),C}function r(o){return u+o*c}var E={};function w(o,h){var x=h+"|"+o.textContent;if(x in E)return E[x];var C=h*.35;try{var T=document.createElement("canvas").getContext("2d"),N=getComputedStyle(o);T.font=N.fontSize+" "+N.fontFamily;var B=T.measureText(o.textContent);typeof B.actualBoundingBoxAscent=="number"&&typeof B.actualBoundingBoxDescent=="number"&&(C=(B.actualBoundingBoxAscent-B.actualBoundingBoxDescent)/2)}catch{}return E[x]=C}function m(o){return u+o*c}function y(o,h,x,C,T){v("line",{x1:r(o),y1:m(h),x2:r(x),y2:m(C),class:"gl"},T)}var S=v("svg",{viewBox:"0 0 460 510",role:"img"});v("rect",{x:0,y:0,width:460,height:510,rx:10,class:"bg"},S),v("rect",{x:u-7,y:u-7,width:8*c+14,height:9*c+14,class:"fr"},S);for(var k=v("g",{},S),n=0;n<10;n++)y(0,n,8,n,k);for(var s=0;s<9;s++)s===0||s===8?y(s,0,s,9,k):(y(s,0,s,4,k),y(s,5,s,9,k));y(3,0,5,2,k),y(5,0,3,2,k),y(3,7,5,9,k),y(5,7,3,9,k),[[1,2],[7,2],[1,7],[7,7],[0,3],[2,3],[4,3],[6,3],[8,3],[0,6],[2,6],[4,6],[6,6],[8,6]].forEach(function(o){[-1,1].forEach(function(h){o[0]===0&&h<0||o[0]===8&&h>0||[-1,1].forEach(function(x){var C=r(o[0])+h*4,T=m(o[1])+x*4;v("path",{d:"M"+(C+h*9)+" "+T+"H"+C+"V"+(T+x*9),class:"gl"},k)})})});var a=(m(4)+m(5))/2+8;v("text",{x:r(2),y:a,class:"rv"},S).textContent="楚 河",v("text",{x:r(6),y:a,class:"rv"},S).textContent="漢 界";var f=v("g",{},S);return e.appendChild(S),{draw:function(o,h,x,C,T){for(;f.firstChild;)f.removeChild(f.firstChild);var N=22*C,B=function(he){var be=he%9,ge=Math.floor(he/9);return x?[r(8-be),m(9-ge)]:[r(be),m(ge)]};if(h){var K=B(U(h.slice(0,2)));v("circle",{cx:K[0],cy:K[1],r:9,class:"from"},f)}for(var b=0;b<90;b++)if(d[o[b]]){var $=B(b),z=v("g",{transform:"translate("+$[0]+" "+$[1]+")",class:o[b]===o[b].toUpperCase()?"r":"b"},f);v("circle",{r:N,class:"disc"},z),v("circle",{r:N-3.5*C,class:"ring"},z);var H=v("text",{class:"ch","font-size":27*C},z);H.textContent=d[o[b]],H.setAttribute("y",w(H,27*C))}if(h){var ve=B(U(h.slice(2,4)));v("circle",{cx:ve[0],cy:ve[1],r:N+3,class:"to"},f)}S.setAttribute("aria-label",T)}}}function xe(e,t,c,u){for(var d=t.map(function(){return[]}),v=1;v<t.length;v++)d[t[v].p].push(v);var r={},E={},w={};function m(a,f){if(d[a].length){w[a]=f;var o=E[a];f&&!o.firstChild&&d[a].forEach(function(h){o.appendChild(y(h))}),o.hidden=!f,r[a].firstChild.textContent=f?"▼":"▶",r[a].setAttribute("aria-expanded",f?"true":"false")}}function y(a){var f=p("div","tnode"),o=p("div","trow");o.style.setProperty("--d",t[a].d),o.setAttribute("role","treeitem");var h=p("button","tog"+(d[a].length?"":" leaf"));h.type="button",h.tabIndex=-1,h.addEventListener("mousedown",function(T){T.preventDefault()}),h.addEventListener("click",function(T){T.stopPropagation(),m(a,!w[a])}),o.appendChild(h);var x=p("span","lab");R(x,t[a]),o.appendChild(x),o.addEventListener("click",function(){u(a)});var C=p("div","tkids");return C.setAttribute("role","group"),f.appendChild(o),f.appendChild(C),r[a]=o,E[a]=C,m(a,c||a===0),f}e.appendChild(y(0));for(var S=[],k=[0];k.length;){var n=k.pop();S.push(n);for(var s=d[n].length-1;s>=0;s--)k.push(d[n][s])}return{order:S,show:function(a,f){for(var o=t[a].p,h=[];o>=0;o=t[o].p)h.unshift(o);h.forEach(function(C){m(C,!0)});for(var x in r)r[x].classList.toggle("cur",+x===a);f&&r[a].scrollIntoView&&r[a].scrollIntoView({block:"nearest"})},relabel:function(a){var f=r[a],o=f&&f.querySelector(".lab");o&&(o.textContent="",R(o,t[a]))},setAll:function(a){if(!a){for(var f in r)m(+f,+f==0);return}for(var o=[0];o.length;){var h=o.pop();m(h,!0),d[h].forEach(function(x){o.push(x)})}}}}function we(e,t,c,u){var d={},v=e.parentNode;return{render:function(r,E){var w=i.L[r];if(e.textContent="",R(e,w),w.p>=0){var m=p("button","up",O(i.t.toParent,{line:i.L[w.p].tag}));m.type="button",m.addEventListener("click",u.up),e.appendChild(p("br")),e.appendChild(m)}t.textContent="",d={},r===0&&i.C[0]&&t.appendChild(p("div","cm",i.C[0]));var y=p("div","rows");t.appendChild(y);var S=E.length-w.n.length,k=!1;w.n.forEach(function(n,s){var a=S+s+1,f=i.T[n]==="b";f&&k&&y.appendChild(p("span","cell")),(f||!k)&&(y.appendChild(p("span","rn",c.roundOf(a)+".")),f||y.appendChild(p("span","cell dots","…")));var o=p("span","cell"),h=p("span","mv",i.N[n]);h.tabIndex=0,h.addEventListener("click",function(){u.go(a)}),h.addEventListener("keydown",function(x){x.key==="Enter"&&u.go(a)}),d[a]=h,o.appendChild(h),i.E&&i.E[n]&&o.appendChild(p("span","sc","("+i.E[n]+")")),(i.K[n]||[]).forEach(function(x){var C=p("button","var",i.L[x].tag);C.type="button",C.title=i.L[x].change.join(""),C.addEventListener("click",function(){u.select(x)}),o.appendChild(C)}),y.appendChild(o),k=f,i.C[n]&&(f&&y.appendChild(p("span","cell")),y.appendChild(p("span","rn")),y.appendChild(p("div","cm",i.C[n])),k=!1)})},highlight:function(r,E){for(var w in d)d[w].classList.toggle("cur",+w===r);E!==!1&&(d[r]&&d[r].scrollIntoView?d[r].scrollIntoView({block:"nearest"}):!d[r]&&r===0?v.scrollTop=0:e.scrollIntoView&&e.scrollIntoView({block:"nearest"}));var m=document.activeElement;m&&m.classList&&m.classList.contains("mv")&&m!==d[r]&&(d[r]?d[r].focus({preventScroll:!0}):m.blur())}}}function ye(e,t,c){var u="xiangqiai.treeView",d={fs:[12,24,1,15],board:[60,120,5,100],piece:[80,110,5,100]},v=["auto","three","two","one"],r=m();try{var E=JSON.parse(window.localStorage.getItem(u)||"{}");for(var w in d)typeof E[w]=="number"&&E[w]>=d[w][0]&&E[w]<=d[w][1]&&(r[w]=E[w]);v.indexOf(E.layout)>=0&&(r.layout=E.layout)}catch{}function m(){return{fs:d.fs[3],board:d.board[3],piece:d.piece[3],layout:"auto"}}function y(){try{window.localStorage.setItem(u,JSON.stringify(r))}catch{}}function S(){if(r.layout!=="auto")return r.layout;var b=window.innerWidth,$=window.innerHeight,z=Math.max(120,Math.min(560,($-170)*.9));return b>=520+Math.max(z+32,376)?"three":b>$&&$<560&&b>=560?"side":b>=800?"two":"one"}function k(){var b=S(),$=e.getAttribute("data-layout")!==b;e.style.setProperty("--fs",r.fs+"px"),e.style.setProperty("--board-k",r.board/100),e.setAttribute("data-layout",b),c($)}window.addEventListener("resize",function(){r.layout==="auto"&&e.getAttribute("data-layout")!==S()&&k()});var n=p("div","sheet-mask");n.hidden=!0;var s=p("div","sheet");s.setAttribute("role","dialog"),s.setAttribute("aria-label",t.view),s.appendChild(p("h2","",t.view));var a={};[["fs",t.textSize,"px"],["board",t.boardSize,"%"],["piece",t.pieceSize,"%"]].forEach(function(b){var $=p("label","row");$.appendChild(p("span","",b[1]));var z=p("input");z.type="range",z.min=d[b[0]][0],z.max=d[b[0]][1],z.step=d[b[0]][2];var H=p("output");z.addEventListener("input",function(){r[b[0]]=+z.value,H.textContent=z.value+b[2],k(),y()}),$.appendChild(z),$.appendChild(H),s.appendChild($),a[b[0]]={input:z,output:H,unit:b[2]}});var f=p("div","row wrap");f.appendChild(p("span","",t.layout));var o=p("div","seg");o.setAttribute("role","radiogroup"),o.setAttribute("aria-label",t.layout);var h=v.map(function(b){var $=p("button","",t["layout"+b.charAt(0).toUpperCase()+b.slice(1)]);return $.type="button",$.setAttribute("role","radio"),$.addEventListener("click",function(){r.layout=b,B(),k(),y()}),o.appendChild($),$});f.appendChild(o),s.appendChild(f);var x=p("div","actions"),C=p("button","",t.full);C.type="button",C.hidden=!document.fullscreenEnabled,C.addEventListener("click",function(){document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()});var T=p("button","",t.reset);T.type="button",T.addEventListener("click",function(){r=m(),B(),k(),y()});var N=p("button","primary",t.close);N.type="button",N.addEventListener("click",K),x.appendChild(C),x.appendChild(T),x.appendChild(N),s.appendChild(x),n.appendChild(s),n.addEventListener("click",function(b){b.target===n&&K()}),document.body.appendChild(n);function B(){for(var b in a)a[b].input.value=r[b],a[b].output.textContent=r[b]+a[b].unit;h.forEach(function($,z){$.setAttribute("aria-checked",v[z]===r.layout?"true":"false")})}function K(){n.hidden=!0}return B(),k(),{state:function(){return r},open:function(){B(),n.hidden=!1,N.focus()},isOpen:function(){return!n.hidden},close:K}}function Ce(){var e=document.querySelector(".tools"),t=p("button",null,L.scoreEdit);t.type="button",t.title=L.scoreEditTitle,t.setAttribute("aria-pressed","false"),e.appendChild(t);var c=p("div","score-edit");c.hidden=!0;var u=p("span","se-label"),d=p("input","se-input");d.type="text",d.setAttribute("inputmode","text"),d.setAttribute("autocomplete","off"),d.placeholder=L.scoreHint,c.appendChild(u),c.appendChild(d);var v={};[["set",L.scoreSet],["mate",L.scoreMate],["mated",L.scoreMated],["clear",L.scoreClear],["save",L.scoreSave]].forEach(function(n){var s=p("button","se-"+n[0],n[1]);s.type="button",v[n[0]]=s,c.appendChild(s)}),e.parentNode.insertBefore(c,e.nextSibling);var r=!1;function E(n){var s=String(n||"").replace(/[０-９]/g,function(a){return String.fromCharCode(a.charCodeAt(0)-65248)}).replace(/[＋]/g,"+").replace(/[－−]/g,"-").replace(/\s+/g,"");return/^[+-]?\d{1,6}$/.test(s)?parseInt(s,10):null}function w(n){var s=i.E&&i.E[n]||"",a=s.match(/[+-]?\d+/);return a?/^[+-]?\d+$/.test(s)?s:String(Math.abs(parseInt(a[0],10))):""}function m(n,s){i.E||(i.E=Y.map(function(){return""})),i.E[n]=s,V.forEach(function(a,f){a.n[0]===n&&(a.ev=s,P.relabel(f))}),_.render(l.line,l.path),j(l.pos,!0,!0),r=!0}function y(n){var s=X();if(s>0){if(n==="clear"){m(s,"");return}var a=E(d.value);if(n==="set"){if(a==null||Math.abs(a)>99999){W(L.scoreBad);return}m(s,a>0?"+"+a:String(a));return}if(a=a==null?null:Math.abs(a),!(a>=1&&a<=999)){W(L.mateBad);return}m(s,O(n==="mate"?L.mateIn:L.matedIn,{n:a}))}}function S(){var n=JSON.stringify(i).replace(/</g,"\\u003c").replace(/\u007f/g,"\\u007f").replace(/\u2028/g,"\\u2028").replace(/\u2029/g,"\\u2029"),s=g.replace(/(<script type="application\/json" id="tree-data">)[\s\S]*?(<\/script>)/,function(o,h,x){return h+n+x}),a=(i.title||L.tree).replace(/[\\/:*?"<>|\u0000-\u001f]+/g," ").trim()||"tree",f=document.createElement("a");f.href=URL.createObjectURL(new Blob([s],{type:"text/html;charset=utf-8"})),f.download=a+".html",document.body.appendChild(f),f.click(),f.remove(),setTimeout(function(){URL.revokeObjectURL(f.href)},4e3),r=!1,W(L.scoreSaved)}function k(){if(!c.hidden){var n=X(),s=!(n>0);u.textContent=s?L.scoreStart:O(L.scoreOf,{move:Y[n]}),d.value=s?"":w(n),d.disabled=s,["set","mate","mated","clear"].forEach(function(a){v[a].disabled=s})}}return t.addEventListener("click",function(){c.hidden=!c.hidden,t.setAttribute("aria-pressed",c.hidden?"false":"true"),k()}),["set","mate","mated","clear"].forEach(function(n){v[n].addEventListener("click",function(){y(n)})}),v.save.addEventListener("click",S),d.addEventListener("keydown",function(n){n.key==="Enter"&&y("set")}),window.addEventListener("beforeunload",function(n){r&&(n.preventDefault(),n.returnValue="")}),{refresh:k}}var L=i.t,ie=i.M,Y=i.N,ke=i.C,le=i.S,V=i.L,M=function(e){return document.getElementById(e)},te=M("app"),l={line:0,path:[],pos:0,flip:!1,speak:!1,timer:0},ae=ee(i.fen),Ee=me(M("board")),P=xe(M("tree"),V,i.expandAll,function(e){q(e,!0)}),_=we(M("lineHead"),M("moves"),ae,{go:function(e){j(e)},select:function(e){q(e,!0)},up:Ae}),de="tree",re=null,F=ye(te,L,function(e){ne(),e&&F&&oe(de)});function pe(e){return l.path.slice(0,e).map(function(t){return ie[t]})}function X(){return l.pos>0?l.path[l.pos-1]:0}function ne(){var e=l.pos>0?ie[l.path[l.pos-1]]:"";Ee.draw(ae.cells(pe(l.pos)),e,l.flip,F?F.state().piece/100:1,l.pos>0?Y[l.path[l.pos-1]]:L.startPosition)}function Se(e){var t=V[e],c=[];if(t.n.length)for(var u=i.P[t.n[0]];u>0;u=i.P[u])c.unshift(u);return c.concat(t.n)}function j(e,t,c){e=Math.max(0,Math.min(l.path.length,e));var u=e===l.pos+1;l.pos=e,ne(),M("counter").textContent=e+" / "+l.path.length,_.highlight(e,!c);var d=ke[X()];M("note").textContent=d||"",M("note").hidden=!d,re&&re.refresh(),!t&&u&&l.speak&&Le(l.path[e-1])}function q(e,t){I(),l.line=e,l.path=Se(e),_.render(e,l.path),j(e===0?0:l.path.length-V[e].n.length+1,!0,!t),P.show(e,t)}function Ae(){var e=V[l.line];if(!(e.p<0)){var t=l.path.length-e.n.length;q(e.p,!0),j(t+1,!0)}}var G=window.speechSynthesis;function Le(e){try{G.cancel();var t=new window.SpeechSynthesisUtterance(le[e]||Y[e]);t.lang=i.lang,G.speak(t)}catch{}}function se(e){var t=M("play");t.innerHTML=t.getAttribute(e?"data-pause":"data-play"),t.title=e?L.btnPause:L.btnPlay,t.setAttribute("aria-label",t.title)}function I(){l.timer&&(clearTimeout(l.timer),l.timer=0),se(!1)}function ce(){if(l.timer){I();return}l.pos>=l.path.length&&j(0,!0),se(!0);var e=function(){j(l.pos+1),l.pos>=l.path.length?I():l.timer=setTimeout(e,2e3)};l.timer=setTimeout(e,600)}var ue=0;function W(e){var t=M("toast");t.textContent=e,t.hidden=!1,clearTimeout(ue),ue=setTimeout(function(){t.hidden=!0},1600)}function fe(){return ae.fen(pe(l.pos),i.T[X()])}var D={first:function(){I(),j(0)},back:function(){I(),j(l.pos-1)},forward:function(){I(),j(l.pos+1)},last:function(){I(),j(l.path.length)},play:ce,flip:function(){l.flip=!l.flip,M("flip").setAttribute("aria-pressed",l.flip?"true":"false"),ne()},fen:function(){var e=fe()+" - - 0 1",t=function(){window.prompt(L.copyPrompt,e)};navigator.clipboard&&navigator.clipboard.writeText?navigator.clipboard.writeText(e).then(function(){W(L.copied)},t):t()},cloud:function(){var e=fe().split(" ");window.open("https://www.chessdb.cn/query/?"+e[0]+"%20"+e[1],"_blank","noopener")},speak:function(){if(l.speak=!l.speak,M("speak").setAttribute("aria-pressed",l.speak?"true":"false"),!l.speak)try{G.cancel()}catch{}},view:function(){F.open()},expand:function(){P.setAll(!0),P.show(l.line,!1)},collapse:function(){P.setAll(!1),P.show(l.line,!1)}};Array.prototype.forEach.call(document.querySelectorAll("[data-act]"),function(e){e.addEventListener("click",function(){D[e.getAttribute("data-act")]()})}),(!(G&&window.SpeechSynthesisUtterance)||!le)&&(M("speak").hidden=!0);function oe(e,t){de=e,te.classList.toggle("tab-tree",e==="tree"),te.classList.toggle("tab-moves",e==="moves"),Array.prototype.forEach.call(document.querySelectorAll("[data-tab]"),function(c){c.setAttribute("aria-selected",c.getAttribute("data-tab")===e?"true":"false")}),!t&&(e==="moves"?_.highlight(l.pos):P.show(l.line,!0))}Array.prototype.forEach.call(document.querySelectorAll("[data-tab]"),function(e){e.addEventListener("click",function(){oe(e.getAttribute("data-tab"))})}),document.addEventListener("keydown",function(e){if(!(e.altKey||e.ctrlKey||e.metaKey)){if(F.isOpen()){e.key==="Escape"&&F.close();return}var t=e.target;if(!(t&&/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))){var c=e.key,u=!0;if(c==="ArrowLeft")D.back();else if(c==="ArrowRight")D.forward();else if(c==="Home")D.first();else if(c==="End")D.last();else if(c===" "&&(!t||t.tagName!=="BUTTON"))ce();else if(c==="ArrowUp"||c==="ArrowDown"){var d=P.order.indexOf(l.line)+(c==="ArrowUp"?-1:1);d>=0&&d<P.order.length&&q(P.order[d],!0)}else u=!1;u&&e.preventDefault()}}}),re=Ce(),document.documentElement.classList.remove("nojs"),q(0,!1),oe(V.length>1?"tree":"moves",!0)}function Me(){return("("+String(ze)+')(JSON.parse(document.getElementById("tree-data").textContent));').replace(/<\/script/gi,"<\\/script")}const Be=/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g,A=i=>String(i).replace(Be,"").replace(/[&<>"']/g,g=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[g]),Ne=i=>JSON.stringify(i).replace(/</g,"\\u003c").replace(/\u007f/g,"\\u007f").replace(/\u2028/g,"\\u2028").replace(/\u2029/g,"\\u2029"),Pe={first:'<path d="M6 5h2v14H6zM19 5v14L9 12z"/>',back:'<path d="M16 5v14L6 12z"/>',forward:'<path d="M8 5v14l10-7z"/>',last:'<path d="M5 5v14l10-7zM16 5h2v14h-2z"/>',play:'<path d="M8 5v14l11-7z"/>',pause:'<path d="M7 5h4v14H7zM13 5h4v14h-4z"/>'},Z=i=>`<svg viewBox="0 0 24 24" aria-hidden="true">${Pe[i]}</svg>`;function Q(i,g){return`<button type="button" data-act="${i}" title="${A(g)}" aria-label="${A(g)}">${Z(i)}</button>`}function J(i,g,p,O=!1){return`<button type="button" id="${i}" data-act="${i}" title="${A(p)}"${O?' aria-pressed="false"':""}>${A(g)}</button>`}function je(i){const g=i.t,p=i.title||g.tree,O=i.info.map(([R,ee])=>`<dt>${A(R)}</dt><dd>${A(ee)}</dd>`).join(""),U=`<button type="button" id="play" data-act="play" title="${A(g.btnPlay)}" aria-label="${A(g.btnPlay)}" data-play="${A(Z("play"))}" data-pause="${A(Z("pause"))}">${Z("play")}</button>`;return`<!DOCTYPE html>
<html lang="${A(i.lang)}" class="nojs">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${A(p)}</title>
<style>${Te}</style>
</head>
<body>
<p class="nojs-note">${A(g.noScript)}</p>
<div class="app" id="app" data-layout="three">
<section class="tree-pane" aria-label="${A(g.tree)}">
<div class="pane-head"><h1>${A(p)}</h1><div class="row-btns"><button type="button" data-act="expand">${A(g.expandAll)}</button><button type="button" data-act="collapse">${A(g.collapseAll)}</button></div></div>
<div class="tree" id="tree" role="tree"></div>
</section>
<section class="board-pane">
<div class="board" id="board"></div>
<div class="nav">${Q("first",g.btnStart)}${Q("back",g.btnBack)}<span class="counter" id="counter" aria-live="polite">0 / 0</span>${Q("forward",g.btnForward)}${Q("last",g.btnEnd)}${U}</div>
<div class="tools">${J("flip",g.flip,g.flip,!0)}${J("fen",g.fen,g.fenTitle)}${J("cloud",g.cloud,g.cloudTitle)}${J("speak",g.speak,g.speakTitle,!0)}${J("view",g.view,g.viewTitle)}</div>
<div class="note" id="note" hidden></div>
</section>
<nav class="tabs" role="tablist"><button type="button" role="tab" data-tab="tree">${A(g.tree)}</button><button type="button" role="tab" data-tab="moves">${A(g.moves)}</button></nav>
<section class="moves-pane" aria-label="${A(g.moves)}">
<details class="info"><summary>${A(g.info)}</summary><dl>${O}<dt>${A(g.startPosition)}</dt><dd>${A(i.fen)}</dd></dl></details>
<div class="line-head" id="lineHead"></div>
<div id="moves"></div>
</section>
</div>
<div class="toast" id="toast" hidden></div>
<script type="application/json" id="tree-data">${Ne(i)}<\/script>
<script>${Me()}<\/script>
</body>
</html>
`}function Re(i,g={}){return je($e(i,g))}export{je as renderTreeHtml,Re as treeExportHtml};
