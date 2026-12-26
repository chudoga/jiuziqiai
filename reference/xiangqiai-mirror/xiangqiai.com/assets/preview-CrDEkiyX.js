import{exerciseBlankRounds as Dt,sectionBlocks as Wt,runParts as ue,buildBook as me}from"model-D6_Z5KoM.js";import{g as _t,b as ve,d as It,a as be}from"glyphInk-CQyKjHho.js";import{tp as Ot,tq as we,gY as ye,gZ as $e,gT as xe,gD as Ce,gy as Se,cQ as qt}from"board-DnhAgRxR.js";import{b as Ne,B as Pe}from"exportQuotaRemainder-BsOHlsFB.js";const nt={"zh-CN":{song:'"SimSun","宋体","Songti SC","STSong","Noto Serif CJK SC","Noto Serif SC","Source Han Serif SC","Source Han Serif CN","AR PL UMing CN",serif',hei:'"SimHei","黑体","Heiti SC","STHeiti","PingFang SC","Microsoft YaHei","Noto Sans CJK SC","Noto Sans SC","Source Han Sans SC","WenQuanYi Zen Hei",sans-serif',kai:'"KaiTi","楷体","STKaiti","Kaiti SC","AR PL UKai CN","SimSun","Songti SC","Noto Serif CJK SC",serif'},"zh-TW":{song:'"PMingLiU","新細明體","MingLiU","Songti TC","LiSong Pro","Noto Serif CJK TC","Noto Serif TC","Source Han Serif TC","AR PL UMing TW","SimSun",serif',hei:'"Microsoft JhengHei","微軟正黑體","Heiti TC","PingFang TC","Noto Sans CJK TC","Noto Sans TC","Source Han Sans TC","WenQuanYi Zen Hei",sans-serif',kai:'"DFKai-SB","標楷體","BiauKai","Kaiti TC","STKaiti","AR PL UKai TW","PMingLiU","Songti TC","Noto Serif CJK TC",serif'}},ke={song:'"Times New Roman","Tinos","Liberation Serif","Noto Serif","DejaVu Serif",'+nt["zh-CN"].song,hei:'"Arial","Helvetica Neue","Liberation Sans","Noto Sans","DejaVu Sans",'+nt["zh-CN"].hei,kai:'"Times New Roman","Tinos","Liberation Serif","Noto Serif","DejaVu Serif",'+nt["zh-CN"].kai},u=t=>`${Math.round(t*100)/100}mm`,Kt=t=>nt[t]||ke;function Lt(t,r){const i=Kt(r),s=!nt[r],{margin:o}=t,g=t.cell,p=y=>u(y*t.space),S=s?.25:.2;return`
/* 没有脚本时直接打印那一长条：每页都留边(分页脚本排好的页自己带边，开始分页时把它改成 0，见 page.mjs) */
@page{size:${t.css};margin:${u(o.top)} ${u(o.right)} ${u(o.bottom)} ${u(o.left)}}
*{box-sizing:border-box}
html{-webkit-text-size-adjust:100%;text-size-adjust:100%;-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{margin:0;background:#7d7d7d;color:#000;font-family:${i.song};font-size:${t.fontPx}px;line-height:${t.lineHeight};font-kerning:none} /* theme-ok: 屏幕上灰底衬出白纸，字固定黑色 */
p,h1,h2,h3,figure{margin:0}
a{color:inherit;text-decoration:none}

.bar{--bar-unit:calc(1px * var(--bar-scale,1));position:sticky;top:0;left:0;z-index:2;display:flex;align-items:center;flex-wrap:wrap;gap:calc(6 * var(--bar-unit)) calc(16 * var(--bar-unit));padding:calc(8 * var(--bar-unit)) calc(16 * var(--bar-unit));background:#262626;color:#fff;font:calc(14 * var(--bar-unit))/1.45 -apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif;box-shadow:0 1px 6px rgba(0,0,0,.45)} /* theme-ok: 打印页工具条固定深色 */
.bar button{flex:none;font:inherit;font-size:calc(17 * var(--bar-unit));font-weight:bold;padding:calc(9 * var(--bar-unit)) calc(22 * var(--bar-unit));border:0;border-radius:calc(7 * var(--bar-unit));background:#fff;color:#000;cursor:pointer} /* theme-ok: 打印按钮白底黑字 */
.bar button:focus-visible{outline:3px solid #9cc4ff;outline-offset:2px} /* theme-ok: 打印页工具条固定配色 */
.bar .hint{flex:1 1 320px;min-width:0;opacity:.88}
.bar .status{flex:none;opacity:.75;font-variant-numeric:tabular-nums}
.bar .mobile-hint{display:none}
.ios-print .bar .ios-hint,.android-print .bar .android-hint{display:block}
.ios-print .bar .hint,.android-print .bar .hint{flex-basis:100%;order:1}
.nojs .bar{display:none}
.nojs-note{display:none}
.nojs .nojs-note{display:block;max-width:${u(t.textWidth)};margin:0 auto;padding:12px 16px;background:#fff3c4;font:14px/1.5 sans-serif} /* theme-ok: 提示条固定浅黄 */

/* 没有脚本：整本按顺序排成一长条(不分页) */
.flow{max-width:${u(t.textWidth+32/96*25.4)};margin:0 auto;padding:16px;background:#fff} /* theme-ok: 纸面固定白色 */
.flow .part+.part{margin-top:12mm}
.flow .toc{font-size:${t.tocFontPx}px}
.js .flow{display:none}
@media (max-width:640px){.flow .fig{float:none!important;margin:3mm auto!important;max-width:100%}}

/* 分好的页：一页就是一张纸，屏幕上居中排成一叠 */
.pages{padding:16px 0 24px}
.nojs .pages{display:none}
.page{position:relative;width:${u(t.width)};height:${u(t.height)};margin:0 auto 18px;background:#fff;overflow:hidden;contain:size layout style;box-shadow:0 2px 12px rgba(0,0,0,.4)} /* theme-ok: 纸面固定白色 */
.hd{position:absolute;left:${u(o.left)};right:${u(o.right)};top:${u(o.top-11)};height:6mm;line-height:6mm;border-bottom:.2mm solid #000;font-size:10px;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis} /* theme-ok: 印刷页眉线固定黑色 */
.ft{position:absolute;left:${u(o.left)};right:${u(o.right)};bottom:${u(Math.max(4,o.bottom-12))};height:6mm;line-height:6mm;text-align:center;font-size:11px}
.bd{position:absolute;left:${u(o.left)};top:${u(o.top)};width:${u(t.textWidth)};height:${u(t.textHeight)};display:flex;gap:${u(t.gap)}}
.col{flex:none;width:${u(t.colWidth)};height:${u(t.textHeight)};contain:size layout style}
/* 注释里一长串不断开的字母、网址也要折行，不能顶出栏外 */
.col,.flow{overflow-wrap:break-word}
.toc-page .col{width:${u(t.textWidth)};font-size:${t.tocFontPx}px}
/* 分栏的书里一栏的页(书前页、章名页这类文字页)：栏宽是整个版心 */
.solo .col{width:${u(t.textWidth)}}
.col>:first-child{margin-top:0!important}

/* 目录：标题、点线、右对齐的页码(页码排完才填，先留好定宽)。标题折行时第二行起缩进两格，点线接在最后一行后面：
   点线是标题后面一个零宽的行内块，点一直画到右边，被 .toc-l 的 overflow 裁在页码栏左边(留一点空隙)；
   页码绝对定位在条目右边留出的那一栏里，和点线不重叠。不能靠白底页码去盖点线：Windows(WebView2 打印)上
   白底和裁剪边差一点，页码右边会露出半个点 */
.toc-h{font-family:${i.hei};font-size:1.6em;line-height:1.4;text-align:center;letter-spacing:.15em;margin:2mm 0 6mm}
.toc-g{font-family:${i.hei};font-weight:bold;margin-top:3mm}
.toc-c{font-family:${i.hei};font-weight:bold;margin-top:2mm}
.toc-e{line-height:1.8}
.toc-e a{display:block;position:relative;padding-right:3.3em}
.toc-l{display:block;overflow:hidden;padding-left:2em;text-indent:-2em}
.lead{display:inline-block;width:0;white-space:nowrap;text-indent:0;letter-spacing:.05em}
.lead::before{content:"\\00a0${"…".repeat(120)}"}
.toc-n{position:absolute;right:0;bottom:0;width:3em;text-indent:0;text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums}
/* 点目录跳过去时标题别藏在屏幕上方的工具条下面 */
.g-h,.tx-h{scroll-margin-top:84px}

/* 文字页(封面、序、章名页)：标题居中，下面是正文段落；章名页标题大一号、往下放一些 */
.tx-h{font-family:${i.hei};font-weight:bold;font-size:1.45em;line-height:1.45;text-align:center;margin:6mm 0 5mm}
.tx-h.chapter{font-size:1.8em;margin-top:30mm;margin-bottom:8mm}
.tx-h:lang(zh){word-break:keep-all;overflow-wrap:anywhere}

/* 一局的标题：中文只在全角空格处断行(「上海 孙勇征」里的空格是不断行空格，见 html.mjs)，实在太长再随便断 */
.g-h:lang(zh),.s-h:lang(zh),.toc-t:lang(zh){word-break:keep-all;overflow-wrap:anywhere}
.g-h{font-family:${i.hei};font-weight:bold;line-height:1.45;clear:both}
.c1 .g-h{font-size:1.45em;text-align:center;margin-top:${p(9)}}
.cn .g-h{font-size:1.15em;margin-top:${p(6)}}
.g-sub{font-family:${i.hei};line-height:1.5}
.c1 .g-sub{font-size:1.1em;text-align:center;margin-top:1mm}
.cn .g-sub{margin-top:.5mm}
.g-meta{font-size:.86em;line-height:1.5;margin-top:.5mm}
.c1 .g-meta{text-align:center}
/* 一局标题的最后一行下面留空用 padding(和浮动的棋图挨着时 margin 折叠不好算) */
.c1 .gap{padding-bottom:${p(2.5)}}
.cn .gap{padding-bottom:${p(1)}}
.goal{margin-top:${p(1.5)}}
.goal b{font-family:${i.hei}}
.c1 .goal{text-indent:2em}

/* 棋图(图 + 图号不拆开)：单栏浮在右边，正文绕排；多栏占满栏宽放在着法上面 */
.fig{break-inside:avoid}
.c1 .fig{float:right;clear:right;width:${u(t.figWidth)};margin:${p(1)} 0 ${p(2)} ${u(t.figGap)}}
.cn .fig{width:${u(t.figWidth)};max-width:100%;margin:${p(2.5)} auto ${p(1.5)}}
.dg svg{display:block;width:100%;height:auto}
.fig figcaption{text-align:center;font-size:.9em;line-height:1.5;margin-top:.5mm}

/* 着法：回合号定宽右对齐；rf 是定宽的行内块(单栏图旁一两个、图下两到四个自动折行)，rb 一行一个 */
.rows{margin-top:${p(1.5)};padding-left:${t.indentEm}em}
.r{white-space:nowrap}
.rf .r{display:inline-block;vertical-align:top;width:${t.roundEm}em}
.rb .r{display:block}
.n{display:inline-block;width:${g.num}em;margin-right:${g.numGap}em;text-align:right}
.m{display:inline-block;width:${g.red}em}
.rf .m+.m{width:${g.black}em}
.rb .m+.m{width:auto}
.m .mk,.run .mk{font-size:.68em;vertical-align:.5em;line-height:1;margin-left:.05em}
/* 结局紧跟最后一步(html.mjs)：红方走的最后一步，结局占黑方那一格(span.m.res，长了格子跟着变宽)；黑方走的最后一步，
   结局单独一格(span.r.rs，回合号空着、对齐红着)排在下一格，这一行排满了就到下一行第一格；分页脚本(page.mjs)看紧跟黑着
   放得下(不折行、不出栏)就挪进最后一回合那格(span.rt) */
.res,.rt{white-space:nowrap}
.rf .r.fin{width:auto;min-width:${t.roundEm}em}
.rf .m+.m.res{width:auto;min-width:${g.black}em}
.rf .r.rs{width:auto}
.rf .rt{margin-left:${S}em}
.rb .rt{margin-left:1em}
/* 连排的着法：一段文字，同注释段落一样段首缩进两格(.paras>p)；西文记法的一步着法不断行(html.mjs 的 span.nw)，
   西文齐左(两端对齐会把一回合里红黑两步之间的空拉得比回合之间还宽)；结局(span.rs)和最后一步之间不断行 */
.paras.run{margin-top:${p(1.5)}}
.nw,.run .rs{white-space:nowrap}
${s?".paras.run>p,.paras.run>p.split{text-align:left;text-align-last:auto}":""}
/* ㊿ 以后的注释标号(html.mjs)：数字外面画圈，同 ①…㊿ */
.ring{display:inline-block;border:.08em solid;border-radius:1em;padding:0 .2em;line-height:1.05;text-indent:0}
.no.ring{margin-right:.15em}
.end{margin-top:${p(.8)};text-indent:2em}

/* 注释：段首缩进两格；跨页接着排的那一段不再缩进，断开处的上一行两端对齐。
   中文栏宽是整字(layout.mjs)，字(连全角数字)一样宽，整行正好排满不用匀开；只有行首不能放的标点挤下一个字的那一行，
   一两格的空匀到整行(单栏每个字间约 1/20 字)，右边照样齐(Word 里行末标点可以伸出栏外，连这一点也不用匀) */
.paras{margin-top:${p(1.2)}}
.paras>p{text-indent:2em;text-align:justify}
/* 注释里的网址这类一长串西文(html.mjs 包的 span)：哪里都能断，紧接着前面的字排，前一行不会只剩几个字被两端对齐拉开；
   一行只有网址时两端对齐的空匀到字母之间，不全堆在网址和后面的标点之间 */
.url{word-break:break-all;text-justify:inter-character}
.paras>p.cont{text-indent:0}
/* 简体书连着的两个标点挤掉半个字(html.mjs 的 squeezeHtml)：字体自己不会挤时，分页脚本在根元素加 sq 才生效(page.mjs 的 squeezeCheck)，
   这时把浏览器自己的挤压关掉；字体自己会挤(思源这类)就用字体的，和以前一样 */
${r==="zh-CN"?`.sq .paras>p{text-spacing-trim:space-all}
.sq .pr{letter-spacing:-.5em}
.sq .pl{margin-left:-.5em}`:""}
.paras>p.split{text-align-last:justify}
/* 中文：一行末尾放不下后面不能拆的一整块(「（162）。」、一长串数字)时，分页脚本(page.mjs 的 tidy)在行尾补的空白，宽度它量好了写上 */
.eol{display:inline-block;height:0;text-indent:0}
.notes .lbl{font-family:${i.hei};font-weight:bold}
.intro{margin-top:${p(2)}}

/* 变化：小标题、接在哪 */
.s-h{font-family:${i.hei};font-weight:bold;line-height:1.5;margin-top:${p(4)}}
.s-h.has-fig{clear:both}
.where{font-family:${i.kai};${s?"font-style:italic;":""}text-indent:2em;margin-top:${p(.5)}}

@media print{
  body{background:#fff} /* theme-ok: 打印时纸面白色 */
  .bar,.nojs-note{display:none!important}
  .pages{padding:0}
  .nojs .flow{max-width:none;padding:0}
  /* WebKit 的打印版心会向下取整，给定高页盒留一点余量，避免溢出形成空白页。 */
  .page{height:calc(${u(t.height)} - 2px);margin:0;box-shadow:none;break-after:page;page-break-after:always}
  .page:last-child{break-after:auto;page-break-after:auto}
}
`}function Te(t,r,i){const s=Kt(r);return`
.ex-row{display:flex;gap:${u(t.cellGap)};margin-top:${u(t.gapY)}}
.ex{flex:none;width:${u(t.cellWidth)};display:flex;flex-direction:column;align-items:center}
.ex-cap{width:100%;min-height:${1.5*t.captionLines}em;font-family:${s.hei};line-height:1.5;text-align:center}
.ex .dg{width:${u(t.figWidth)};margin-top:${u(i.caption)}}
.ex-t{width:${u(t.tableWidth)};margin-top:${u(i.table)};border-collapse:collapse;table-layout:fixed}
.ex-t td{height:${u(t.rowMm)};padding:0;border:.25mm solid #000;text-align:center;vertical-align:middle;font-size:.85em;line-height:1} /* theme-ok: 印刷填空表固定黑线 */
.ex-t td:first-child{width:6mm}
.sheet1 .ex{width:auto;display:grid;grid-template-columns:${u(t.figWidth)} ${u(t.tableWidth)};column-gap:${u(i.beside)};align-items:start}
.sheet1 .ex-cap{grid-column:1/-1;text-align:left}
.sheet1 .ex-t{margin-top:${u(i.caption)}}
/* 分节标题(子棋谱集、章名页)：每节从新的一页排起 */
.ex-h{font-family:${s.hei};font-weight:bold;font-size:1.3em;line-height:1.45;text-align:center;margin:0 0 2mm}
.ex-h:lang(zh){word-break:keep-all;overflow-wrap:anywhere}
/* 答案：每题一段，题号加粗，不缩进 */
.paras.ans>p{text-indent:0;text-align:left;text-align-last:auto}
.paras.ans>p+p{margin-top:1.5mm}
.ans .lbl{font-family:${s.hei};font-weight:bold}
`}function Ae(t){var r=document,i=r.documentElement;i.className=i.className.replace(/\bnojs\b/,"js");var s=navigator.userAgent;/Android/i.test(s)?i.classList.add("android-print"):(/iPhone|iPad|iPod/i.test(s)||navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1)&&i.classList.add("ios-print");var o=r.createElement("style");o.textContent="@page{margin:0}",r.head.appendChild(o);var g=r.getElementById("flow"),p=r.getElementById("pages"),S=r.getElementById("status"),y=r.getElementById("print"),x=/[，。、；：？！）》」』〕】〉…—·,.;:?!)\]}%]/,I=/[（《「『〔【〈([{]/,B=/[A-Za-z0-9\u00C0-\u024F\u1E00-\u1EFF'\u2019-]/;function A(a,e,n){var l=r.createElement(a);return e&&(l.className=e),n!=null&&(l.textContent=n),l}function z(a,e){return String(a).replace("{n}",String(e))}function O(a){for(var e=[[1e3,"m"],[900,"cm"],[500,"d"],[400,"cd"],[100,"c"],[90,"xc"],[50,"l"],[40,"xl"],[10,"x"],[9,"ix"],[5,"v"],[4,"iv"],[1,"i"]],n="",l=0;l<e.length;l++)for(;a>=e[l][0];)n+=e[l][1],a-=e[l][0];return n}var h={part:"",toc:!1,roman:!1,partCols:1,perPage:1,pageNo:0,page:null,cols:[],ci:0,col:null,chain:[]},M=0;function Y(){h.pageNo+=1,M+=1;var a=h.roman?O(h.pageNo):String(h.pageNo),e=A("div","page"+(h.toc?" toc-page":"")+(h.perPage===1&&t.cols>1?" solo":""));e.setAttribute("data-no",a),e.appendChild(A("div","hd",t.title));var n=A("div","bd");h.cols=[];for(var l=0;l<h.perPage;l++)h.cols.push(n.appendChild(A("div","col")));e.appendChild(n),e.appendChild(A("div","ft",z(t.footer,a))),p.appendChild(e),h.page=e,h.ci=0,h.col=h.cols[0]}function G(a){var e=h.part==="front";h.part=a.name,h.toc=a.name==="toc",h.roman=a.name!=="body",h.partCols=a.name==="body"?t.cols:1,h.perPage=h.partCols,h.toc&&e||(h.pageNo=0),h.chain=[],Y()}function X(a){for(var e=!0,n=0;n<h.cols.length;n++)h.cols[n].firstChild&&(e=!1);h.chain=[],!(e&&h.perPage===a)&&(h.perPage=a,e&&(p.removeChild(h.page),h.pageNo-=1,M-=1),Y())}function U(){h.ci+1<h.cols.length?(h.ci+=1,h.col=h.cols[h.ci]):Y()}function W(){return h.col.getBoundingClientRect().top+h.col.clientHeight+.5}function E(a){return a.getBoundingClientRect().bottom<=W()}function rt(a){return h.col.firstChild===(h.chain.length?h.chain[0]:a)}function Pt(a){U();for(var e=0;e<a.length;e++)h.col.appendChild(a[e])}var ht=/(^| )rs( |$)/;function dt(a){var e=a.lastChild;if(!(!e||e.nodeType!==1||!ht.test(e.className)||e.style.display!=="none")){var n=e.previousSibling;n&&n.lastChild&&n.lastChild.className==="rt"&&n.removeChild(n.lastChild),n&&(n.className=n.className.replace(/ fin$/,"")),e.style.display=""}}function ot(a){dt(a);var e=a.lastChild;if(!(!e||e.nodeType!==1||!ht.test(e.className))){var n=e.previousSibling;if(n){var l=n.getBoundingClientRect();if(!(Math.abs(e.getBoundingClientRect().top-l.top)<1)){var c=A("span","rt",e.textContent);n.appendChild(c),n.className+=" fin",e.style.display="none",!(Math.abs(n.getBoundingClientRect().top-l.top)<1&&c.getBoundingClientRect().right<=a.getBoundingClientRect().right+.5)&&dt(a)}}}}function Zt(a,e){dt(a);var n=Array.prototype.slice.call(a.children),l=n.length,c=l;if(l<2)return null;function w(P){for(;c>P;)a.removeChild(n[--c]);for(;c<P;)a.appendChild(n[c++])}for(var m=0,v=l-1;m<v;){var b=m+v+1>>1;w(b),E(a)?m=b:v=b-1}var f=m||(e?1:0);if(f>0&&f<l&&ht.test(n[f].className)&&(f-=1),w(f||l),!f)return null;var C=a.cloneNode(!1);C.className+=" more";for(var N=f;N<l;N++)C.appendChild(n[N]);return C}function te(a,e,n){if(e<=0||e>=a.length)return e;var l=a.charCodeAt(e);if(l>=56320&&l<=57343&&(e-=1),B.test(a.charAt(e))&&B.test(a.charAt(e-1))){var c=a.lastIndexOf(" ",e-1);c>0&&e-c<40&&(e=c+1)}function w(){for(var J=0;J<4&&e>1&&(x.test(a.charAt(e))||I.test(a.charAt(e-1)));J++)e-=1}w();for(var m=0;t.tidy&&m<3&&e>1&&B.test(a.charAt(e))&&B.test(a.charAt(e-1));m++){for(var v=!1,b=0;b<n.length;b++)/(^| )url( |$)/.test(n[b].cls)&&e>n[b].at&&e<n[b].at+n[b].text.length&&(v=!0);for(var f=e;f>0&&B.test(a.charAt(f-1));)f-=1;if(v||f<=0||e-f>=40)break;e=f,w()}for(var C=/[ \u3000\u2003]/,N=0;N<8&&e>0;N++){for(var P=!1,$=0;$<n.length;$++){var k=n[$];if(k.atomic&&(e>k.at&&e<k.at+k.text.length&&(e=k.at,P=!0),k.glue&&(e===k.at||e===k.at-1&&a.charAt(e)==="⁠")&&e>0)){for(;e>0&&!C.test(a.charAt(e-1));)e-=1;P=!0}}var T=/[0-9]+\.\u00A0/g,H;for(T.lastIndex=Math.max(0,e-8);(H=T.exec(a))&&H.index<e;)if(e<=H.index+H[0].length){e=H.index,P=!0;break}if(!P)break}return e}function ee(a){for(var e=[],n=0,l="",c=a.firstChild;c;c=c.nextSibling){var w=c.nodeType===1&&/(^| )(mk|rs)( |$)/.test(c.className),m=w||c.nodeType===1&&/(^| )nw( |$)/.test(c.className),v=c.nodeType===1&&(m||/(^| )(url|pr|pl)( |$)/.test(c.className))?c.className:"";if(c.nodeType===3||v)e.push({at:l.length,text:c.nodeType===3?c.data:c.textContent,cls:v,atomic:m,glue:w}),l+=e[e.length-1].text;else if(e.length===0)n+=1;else return null}if(l.length<2)return null;function b(T,H,J){for(var D=0;D<e.length;D++){var j=e[D],et=j.at+j.text.length;if(j.atomic){j.at>=H&&et<=J&&T.appendChild(A("span",j.cls,j.text));continue}var Q=l.slice(Math.max(H,j.at),Math.min(J,et));Q&&T.appendChild(j.cls?A("span",j.cls,Q):r.createTextNode(Q))}}function f(T){for(;a.childNodes.length>n;)a.removeChild(a.lastChild);b(a,0,T)}for(var C=0,N=l.length-1;C<N;){var P=C+N+1>>1;f(P),E(a)?C=P:N=P-1}var $=te(l,C,e);if($<=0)return f(l.length),null;f($);var k=a.cloneNode(!1);for(a.className+=" split",k.className=(k.className.replace(/\bsplit\b/g,"")+" cont").trim();/[ \u3000\u2003\u00A0\u2060]/.test(l.charAt($));)$+=1;return b(k,$,l.length),a.__tidyNext=l.slice($,$+4),k}function ne(a,e){for(var n=Array.prototype.slice.call(a.children),l=W(),c=0;c<n.length&&n[c].getBoundingClientRect().bottom<=l;)c++;if(c>=n.length)return a;var w=ee(n[c]),m=w?c+1:c;if(m===0){if(!e)return null;m=1}if(m>=n.length&&!w)return a;var v=a.cloneNode(!1);v.className+=" more",w&&v.appendChild(w);for(var b=m;b<n.length;b++)v.appendChild(n[b]);return v}function ae(a){var e=a.getAttribute("data-k"),n=a.getAttribute("data-break");if(n&&X(n==="solo"?1:h.partCols),h.col.appendChild(a),e==="rows"&&ot(a),e==="h"||e==="fig"){!E(a)&&!rt(a)&&Pt(h.chain.concat([a])),h.chain.push(a);return}for(var l=0;l<1e5&&!E(a);l++){var c=rt(a),w=e==="rows"?Zt(a,c):e==="p"?ne(a,c):null;if(w===a)break;if(w){h.chain=[],U(),h.col.appendChild(w),a=w,e==="rows"&&ot(a);continue}if(c)break;Pt(h.chain.concat([a])),e==="rows"&&ot(a)}e==="rows"&&ot(a),h.chain=[]}var kt=.08,ie=/[ \u3000\u2060\t\n\r]/,re=/[\u2E80-\u9FFF\uF900-\uFAFF\uFE30-\uFE4F\uFF00-\uFFEF ]/,oe=/^[（《「『〔【〈([{]*[A-Za-z0-9\u00C0-\u024F\u1E00-\u1EFF]/;function se(a){for(var e=[],n=[],l=0,c=r.createTreeWalker(a,NodeFilter.SHOW_TEXT,null,!1),w;w=c.nextNode();)w.data.length&&(e.push(w),n.push(l),l+=w.data.length);return{texts:e,starts:n,total:l}}function Tt(a,e,n){for(var l=[],c=0;c<a.texts.length;c++){n.selectNodeContents(a.texts[c]);for(var w=n.getClientRects(),m=0;m<w.length;m++){var v=w[m];if(!(!v.width&&!v.height)){for(var b=(v.top+v.bottom)/2,f=null,C=0;C<l.length;C++)if(Math.abs(l[C].mid-b)<e/2){f=l[C];break}f?(f.left=Math.min(f.left,v.left),f.right=Math.max(f.right,v.right)):l.push({mid:b,left:v.left,right:v.right})}}}return l.sort(function(N,P){return N.mid-P.mid}),l}function le(a,e,n,l,c,w){var m=parseFloat(getComputedStyle(a).fontSize)||12,v=e.texts,b=e.starts,f=e.total;function C(q){for(var F=0;F+1<v.length&&b[F+1]<=q;)F++;return{node:v[F],offset:q-b[F]}}function N(q){var F=C(q);return F.node.data.charAt(F.offset)}function P(q){for(var F=q;F<f&&F<q+8;F++){var _=C(F);w.setStart(_.node,_.offset),w.setEnd(_.node,_.offset+1);var K=w.getBoundingClientRect();if(K.height)return(K.top+K.bottom)/2}return 1/0}function $(q){for(var F=0,_=f;F<_;){var K=F+_>>1;P(K)>q?_=K:F=K+1}return F}function k(q,F){for(var _="",K=q;K<f&&_.length<F;K++)_+=N(K);return _}for(var T=/(^| )split( |$)/.test(a.className),H=T?l.length:l.length-1,J=[],D=0;D<H;D++){var j=l[D],et=c[D].right-j.right;if(!(et-kt*m*Math.max(1,Math.round((j.right-j.left)/m)-1)-1<2)){var Q=D?$(l[D-1].mid+n/2):0,Ft=D+1<l.length?$(j.mid+n/2):f,fe=D+1<l.length?k(Ft,4):a.__tidyNext||"";if(oe.test(fe)){for(var V=Ft-1;V>=Q&&ie.test(N(V));)V-=1;if(!(V<Q)){for(var wt=0,yt=0,$t=Q;$t<=V;$t++){var zt=N($t);zt===" "?yt+=1:re.test(zt)&&(wt+=1)}var ge=wt>=2?kt*m*Math.max(1,wt+yt-1):.5*m*yt,Rt=et-ge-1;if(!(Rt<2)){var Bt=C(V);J.push({node:Bt.node,offset:Bt.offset+1,width:Rt,mid:j.mid,edge:c[D].right})}}}}}return J}function ce(a,e){var n=A("span","eol");if(n.style.width=e.width.toFixed(2)+"px",e.offset<e.node.data.length)e.node.parentNode.insertBefore(n,e.node.splitText(e.offset));else{for(var l=e.node;l.parentNode!==a;)l=l.parentNode;a.insertBefore(n,l.nextSibling)}return n}function st(a,e){for(var n=0;n<a.length;n++)a[n].style.textAlign=e,a[n].style.textAlignLast=e}function pe(a){var e=a.querySelectorAll(".paras:not(.run)>p");if(e.length){var n,l=r.createRange(),c=[];for(n=0;n<e.length;n++){var w=getComputedStyle(e[n]),m=parseFloat(w.fontSize)||12,v=se(e[n]);v.total&&c.push({p:e[n],info:v,lh:parseFloat(w.lineHeight)||m*1.6})}for(st(e,"left"),n=0;n<c.length;n++)c[n].height=c[n].p.getBoundingClientRect().height,c[n].natural=Tt(c[n].info,c[n].lh,l);for(st(e,"right"),n=0;n<c.length;n++)c[n].edge=Tt(c[n].info,c[n].lh,l);st(e,"left");var b=[];for(n=0;n<c.length;n++){var f=c[n];if(!(!f.height||f.natural.length!==f.edge.length)){var C=le(f.p,f.info,f.lh,f.natural,f.edge,l);C.length&&b.push({p:f.p,height:f.height,lh:f.lh,fixes:C})}}if(st(e,""),!!b.length){for(n=0;n<b.length;n++){b[n].gaps=[];for(var N=b[n].fixes.length-1;N>=0;N--){var P=b[n].fixes[N];b[n].gaps.push({el:ce(b[n].p,P),mid:P.mid,edge:P.edge})}}for(n=0;n<b.length;n++){for(var $=b[n],k=Math.abs($.p.getBoundingClientRect().height-$.height)<.5,T=0;k&&T<$.gaps.length;T++){var H=$.gaps[T].el.getBoundingClientRect();(Math.abs((H.top+H.bottom)/2-$.gaps[T].mid)>$.lh/2||H.right>$.gaps[T].edge+1)&&(k=!1)}if(!k){for(T=0;T<$.gaps.length;T++)$.gaps[T].el.parentNode.removeChild($.gaps[T].el);$.p.normalize()}}}}}var Z=null,ft=0;function gt(a){if(t.tidy){Z||(Z=p.querySelectorAll(".page"));for(var e=Date.now();ft<Z.length&&(pe(Z[ft++]),!(a&&Date.now()-e>a)););ft<Z.length&&setTimeout(function(){gt(40)},0)}}var tt=[];Array.prototype.forEach.call(g.querySelectorAll("[data-part]"),function(a){tt.push({name:a.getAttribute("data-part")}),Array.prototype.forEach.call(a.children,function(e){tt.push(e)})});var ut=0,mt=!1,vt=!1;function he(){if(!vt){vt=!0,Array.prototype.forEach.call(p.querySelectorAll(".toc-n[data-ref]"),function(c){for(var w=r.getElementById(c.getAttribute("data-ref")),m=w;m&&!(m.classList&&m.classList.contains("page"));)m=m.parentNode;if(m){for(var v=m.getAttribute("data-no");t.tocPad&&/^\d+$/.test(v)&&v.length<t.tocPad;)v="0"+v;c.textContent=v}}),S.textContent=z(t.done,M),i.className+=" paged";var a=r.querySelector('meta[name="viewport"]'),e=i.clientWidth,n=p.firstChild?p.firstChild.offsetWidth+32:0;if(a&&n>e){var l=Math.floor(e/n*1e3)/1e3;a.setAttribute("content","width="+n+", initial-scale="+l),(i.classList.contains("ios-print")||i.classList.contains("android-print"))&&y.parentNode.style.setProperty("--bar-scale",1/l)}gt(40)}}var At=!1;function de(){if(!At&&(At=!0,!(!t.squeeze||!g.querySelector(".paras>p")))){var a=A("div","paras"),e=A("p"),n=A("span","","）。");n.style.whiteSpace="nowrap",e.appendChild(n),a.appendChild(e),p.appendChild(a);var l=getComputedStyle(e),c=parseFloat(l.fontSize)||12,w=n.getBoundingClientRect().width,m=!1;try{var v=r.createElement("canvas").getContext("2d");v.font=l.fontSize+" "+l.fontFamily;var b=v.measureText("。");typeof b.actualBoundingBoxRight=="number"&&(m=(b.actualBoundingBoxRight-b.actualBoundingBoxLeft)/2<c*.4)}catch{m=!1}if(p.removeChild(a),w>c*1.75&&m){i.className+=" sq";return}for(var f=g.querySelectorAll("span.pr, span.pl"),C=[],N=0;N<f.length;N++){var P=f[N],$=P.parentNode;$.replaceChild(r.createTextNode(P.textContent),P),C.indexOf($)<0&&C.push($)}for(var k=0;k<C.length;k++)C[k].normalize()}}function bt(a){if(!vt){de(),g.parentNode&&g.parentNode.removeChild(g);for(var e=Date.now();ut<tt.length;){var n=tt[ut++];if(n.nodeType===1?ae(n):G(n),a&&Date.now()-e>a)break}ut<tt.length?(S.textContent=z(t.progress,M),setTimeout(function(){bt(40)},0)):he()}}function lt(){mt||(mt=!0,bt(40))}function Et(){mt=!0,bt(0),gt(0)}y.addEventListener("click",function(){Et(),window.print()}),window.addEventListener("beforeprint",Et),r.fonts&&r.fonts.ready?(r.fonts.ready.then(lt,lt),setTimeout(lt,3e3)):lt()}function Ee(t){const r=JSON.stringify(t).replace(/</g,"\\u003c").replace(/\u2028/g,"\\u2028").replace(/\u2029/g,"\\u2029");return("("+String(Ae)+")("+r+");").replace(/<\/script/gi,"<\\/script")}const at={"zh-CN":{print:"打印 / 存为 PDF",hint:"打印用 {paper}、无边距，开启背景图形，关闭页眉页脚。",ios:"打印界面右上角点分享 → 存储到「文件」。",android:"在打印机列表选「保存为 PDF」。",app:"用 App 可以一键保存 PDF。",working:"正在排版…",progress:"正在排版… 已排 {n} 页",done:"共 {n} 页",noScript:"用浏览器打开这个文件，才会分好页、填上目录页码，并能打印或存为 PDF。下面先按顺序显示全文。",paper:{a4:"A4",b5:"B5（176×250 毫米）",a5:"A5（148×210 毫米）",big32:"大32开（140×203 毫米）"},footer:"{n}",tocPad:3},"zh-TW":{print:"列印 / 儲存為 PDF",hint:"列印用 {paper}、無邊界，開啟背景圖形，關閉頁首頁尾。",ios:"在列印畫面右上角點分享 → 儲存到「檔案」。",android:"在印表機清單選「另存為 PDF」。",app:"用 App 可以一鍵儲存 PDF。",working:"正在排版…",progress:"正在排版… 已排 {n} 頁",done:"共 {n} 頁",noScript:"用瀏覽器開啟這個檔案，才會分好頁、填上目錄頁碼，並能列印或儲存為 PDF。下面先依序顯示全文。",paper:{a4:"A4",b5:"B5（176×250 公釐）",a5:"A5（148×210 公釐）",big32:"大32開（140×203 公釐）"},footer:"{n}",tocPad:3},"en-US":{print:"Print / Save as PDF",hint:"Print on {paper} with no margins, backgrounds on, and headers and footers off.",ios:"In the print screen, tap Share at the top right → Save to Files.",android:"Choose “Save as PDF” in the printer list.",app:"Save PDFs in one tap in the app.",working:"Laying out pages…",progress:"Laying out pages… {n} so far",done:"Pages: {n}",noScript:"Open this file in a web browser to get real pages, page numbers in the contents and printing or saving as PDF. The full text follows in order.",paper:{a4:"A4",b5:"B5 (176 × 250 mm)",a5:"A5 (148 × 210 mm)",big32:"140 × 203 mm"},footer:"{n}",tocPad:0},"vi-VN":{print:"In / Lưu PDF",hint:"In khổ {paper}, bỏ lề, bật đồ họa nền và tắt đầu trang, chân trang.",ios:"Trong màn hình in, chạm Chia sẻ ở góc trên bên phải → Lưu vào Tệp.",android:"Chọn “Lưu dưới dạng PDF” trong danh sách máy in.",app:"Lưu PDF bằng một chạm trong ứng dụng.",working:"Đang dàn trang…",progress:"Đang dàn trang… đã xong {n} trang",done:"Tổng cộng {n} trang",noScript:"Mở tệp này bằng trình duyệt để có trang in, số trang trong mục lục và in hoặc lưu PDF. Dưới đây là toàn văn theo thứ tự.",paper:{a4:"A4",b5:"B5 (176 × 250 mm)",a5:"A5 (148 × 210 mm)",big32:"140 × 203 mm"},footer:"{n}",tocPad:0}},Fe=/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g,d=t=>String(t==null?"":t).replace(Fe,"").replace(/[&<>"']/g,r=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[r]),pt=(t,r)=>t.replace(/\{(\w+)\}/g,(i,s)=>s in r?String(r[s]):i),it=(t,r)=>r.startsWith("zh")?String(t).replace(/ /g," "):t,R=(t,r,i,s,o="")=>`<${t} class="${r}" data-k="${i}"${o}>${s}</${t}>`;function Ct(t,r,i){const s=It(t.fen,{language:i.lang,red:r.red,black:r.black,sides:i.sides,coords:i.coords!==!1,widthMm:i.figWidth,ink:i.ink,style:i.style,defs:!1}),o=i.columns===1?t.caption:t.ref.trim();return R("figure","fig","fig",`<div class="dg">${s}</div><figcaption>${d(o)}</figcaption>`)}function St(t,r){const i=/^\((\d+)\)$/.exec(String(t));return i?`<span class="${r} ring">${d(i[1])}</span>`:`<span class="${r}">${d(t)}</span>`}const jt=(t,r)=>t==null?"":d(t)+(r?St(r,"mk"):"");function Ut(t,r,i){const s=!i.startsWith("zh");return ue(t,r).map(o=>o.result?`<span class="rs">${d("⁠"+o.lead+o.move)}</span>`:d(o.lead)+(s?`<span class="nw">${d(o.move)}</span>`:d(o.move))+(o.mark?"⁠"+St(o.mark,"mk"):"")).join("")}const ze=(t,r,i)=>R("div","paras run","p",`<p>${Ut(t,r,i)}</p>`);function Re(t){const r=t.map(i=>{const s=i.result&&i.black==null,o=s?`<span class="m res">${d(i.result)}</span>`:`<span class="m">${jt(i.black,i.blackMark)}</span>`;return`<span class="${s?"r fin":"r"}"><span class="n">${d(i.round)}.</span><span class="m">${jt(i.red,i.redMark)}</span>${o}</span>`+(i.result&&!s?`<span class="r rs"><span class="n"></span><span class="m res">${d(i.result)}</span></span>`:"")});return R("div","rows","rows",r.join(""))}const Be=/[!-~]{16,}/g,Yt="。，、；：）」』》〉】〕",Ht="（「『《〈【〔",je=Yt+"！？";function He(t){let r="";for(let i=0;i<t.length;i++){const s=t[i],o=i>0?t[i-1]:"",g=i+1<t.length?t[i+1]:"";Yt.includes(s)&&g&&je.includes(g)?r+=`<span class="pr">${s}</span>`:Ht.includes(s)&&o&&Ht.includes(o)?r+=`<span class="pl">${s}</span>`:r+=d(s)}return r}function Gt(t,r=!1){const i=String(t),s=r?He:d;let o="",g=0;return i.replace(Be,(p,S)=>(o+=s(i.slice(g,S))+`<span class="url">${d(p)}</span>`,g=S+p.length,p)),o+s(i.slice(g))}const Nt=(t,r,i)=>R("div",`paras ${t}`,"p",r.map(s=>`<p>${Gt(s,i)}</p>`).join(""));function Me(t,r,i){const s=[];return t.forEach((o,g)=>{o.paras.forEach((p,S)=>{const y=S>0?"":(g===0?`<b class="lbl">${d(r.notesLabel)}</b>`:"")+St(o.mark,"no");s.push(`<p>${y}${Gt(p,i)}</p>`)})}),R("div","paras notes","p",s.join(""))}function De(t,r,i){return Wt(t,r.mode,r.t).map(s=>s.type==="rows"?r.moves==="run"?ze(s.rows,r.t,r.lang):Re(s.rows):s.type==="note"?Nt("note",s.paras,r.sc):s.type==="end"?R("p","end","line",d(s.text)):s.type==="notes"?Me(s.items,r.t,r.sc):s.type==="figure"?Ct(s.figure,i,r):"").join("")}function Jt(t,r){const i=[R("h2",`tx-h ${t.place}`,"h",d(it(t.heading,r.lang)),` id="${d(t.id)}" data-break="solo"`)];return t.paras.length>0&&i.push(Nt("intro tx",t.paras,r.sc)),i.join(`
`)}function We(t,r,i=!1){const s=r.t,o=[],g=[["g-h",t.heading],["g-sub",t.subtitle],["g-meta",t.meta]].filter(([,p])=>p);return g.forEach(([p,S],y)=>{const x=p==="g-h"?"h2":"p",I=p+(y===g.length-1?" gap":""),B=(p==="g-h"?` id="g${d(t.no)}"`:"")+(y===0&&i?' data-break="page"':"");o.push(R(x,I,"h",d(p==="g-h"?it(S,r.lang):S),B))}),t.sections.forEach(p=>{p.index===0?(t.intro.length>0&&o.push(Nt("intro",t.intro,r.sc)),p.diagram&&o.push(Ct(p.diagram,t,r)),t.goal&&o.push(R("p","goal","h",`<b>${d(s.movesLabel.trimEnd())}</b>${/\s$/.test(s.movesLabel)?" ":""}${d(t.goal)}`))):(o.push(R("h3",p.diagram?"s-h has-fig":"s-h","h",d(p.heading))),p.where&&o.push(R("p","where","h",d(p.where))),p.diagram&&o.push(Ct(p.diagram,t,r))),o.push(De(p,r,t))}),o.join(`
`)}function _e(t){const r=[R("h1","toc-h","h",d(t.t.toc))];let i="";for(const s of t.games){if(s.kind==="text"&&s.place!=="chapter")continue;s.group&&s.group!==i&&r.push(R("p","toc-g","h",d(s.group))),i=s.group;const o=s.kind==="text"?d(s.id):`g${d(s.no)}`;r.push(R("p",s.kind==="text"?"toc-e toc-c":"toc-e","line",`<a href="#${o}"><span class="toc-l"><span class="toc-t">${d(it(s.heading,t.lang))}</span><span class="lead"></span></span><span class="toc-n" data-ref="${o}"></span></a>`))}return r.join(`
`)}function Ie(t,r){let i=!1;return t.map(s=>{const o=s.kind==="text"?Jt(s,r):We(s,r,i);return i=s.kind==="text",o}).join(`
`)}function Xt({lang:t,classes:r,css:i,title:s,paper:o,parts:g,cfg:p,defs:S=""}){const y=at[t];return`<!DOCTYPE html>
<html lang="${d(t)}" class="nojs ${r}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${d(s)}</title>
<style>${i}</style>
</head>
<body>
${S}
<div class="bar"><button type="button" id="print">${d(y.print)}</button><div class="hint">${d(pt(y.hint,{paper:y.paper[o]}))}<span class="mobile-hint ios-hint">${d(y.ios)} ${d(y.app)}</span><span class="mobile-hint android-hint">${d(y.android)} ${d(y.app)}</span></div><span class="status" id="status" aria-live="polite">${d(y.working)}</span></div>
<p class="nojs-note">${d(y.noScript)}</p>
<main class="flow" id="flow">
${g.join(`
`)}
</main>
<div class="pages" id="pages"></div>
<script>${Ee(p)}<\/script>
</body>
</html>
`}function Qt(t,r,i){const s=at[t];return{cols:r,title:i,footer:s.footer,tocPad:s.tocPad,progress:s.progress,done:s.done,tidy:t.startsWith("zh"),squeeze:t==="zh-CN"}}function Oe(t,r){const{t:i,L:s}=r,o=t.goal||pt(i.toMove,{side:t.start==="b"?i.black:i.red}),g=t.sections.length>0?t.sections[0].diagram:null,p=r.sides===!0?{sides:!0,red:t.red,black:t.black}:{sides:!1},S=g?It(g.fen,{language:r.lang,widthMm:s.figWidth,coords:r.coords,...p,ink:r.ink,style:r.style,defs:!1}):"",y=[];for(let x=1;x<=Dt(t,r.rounds);x++)y.push(`<tr><td>${x}</td><td>${x===1&&t.start==="b"?d(i.dots):""}</td><td></td></tr>`);return`<div class="ex"><p class="ex-cap"><b>${d(pt(i.exercise,{n:t.no}))}</b>${d(i.sep+o)}</p><div class="dg">${S}</div><table class="ex-t"><tbody>${y.join("")}</tbody></table></div>`}function qe(t,r){const{t:i,lang:s}=r,o=[];for(const g of t){const p=g.sections[0];if(!p||p.moves.length===0)continue;const S=Wt(p,"after",i).map(x=>x.type==="rows"?Ut(x.rows,i,s):x.type==="end"?d(x.text):"").filter(Boolean).join(d(i.runSep)),y=g.name?d(i.nestOpen+it(g.name,s)+i.nestClose):"";o.push(`<p><b class="lbl">${d(pt(i.exercise,{n:g.no}))}</b>${y}${d(i.sep)}${S}</p>`)}return o.length===0?[]:[R("h2","tx-h","h",d(i.answers),' data-break="page"'),R("div","paras run ans","p",o.join(""))]}function Ke(t,{paper:r,perRow:i,rounds:s,coords:o,sides:g,answers:p,ink:S,style:y}){const x=at[t.lang]?t.lang:"zh-CN",I=t.games.filter(E=>E.kind==="game"),B=I.reduce((E,rt)=>Math.max(E,Dt(rt,s)),1),A=ve({coords:o,labels:g===!0}),z=we({paper:r,perRow:i,rounds:B,ratio:A.height/A.width,lang:x}),O={lang:x,t:t.t,L:z,coords:o,sides:g===!0,rounds:s,ink:S,style:y},h=[];let M=[],Y="";const G=()=>{M.length>0&&h.push(R("div","ex-row","line",M.join(""))),M=[]},X=E=>{G(),h.push(R("h2","ex-h","h",d(it(E,x)),' data-break="page"'))};for(const E of t.games){if(E.kind==="text"){E.place==="chapter"&&E.heading&&X(E.heading);continue}E.group&&E.group!==Y&&X(E.group),Y=E.group,M.push(Oe(E,O)),M.length===z.perRow&&G()}G(),p==="end"&&h.push(...qe(I,O));const U=t.title||t.t.untitled,W=Lt(z,x)+Te(z,x,{caption:ye,table:$e,beside:xe});return Xt({lang:x,classes:`c1 rb sheet${z.perRow===1?" sheet1":""}`,css:W,title:U,paper:z.paper,parts:[`<section class="part body" data-part="body">
${h.join(`
`)}
</section>`],cfg:Qt(x,1,U),defs:_t(y)})}function Vt(t,{paper:r="a4",columns:i=1,notes:s="after",moves:o="rows",density:g="normal",kind:p="book",perRow:S=3,rounds:y="auto",coords:x=!0,sides:I=null,answers:B="none",ink:A=null,style:z=null}={}){if(p==="exercise")return Ke(t,{paper:r,perRow:S,rounds:y,coords:x!==!1,sides:I,answers:B,ink:A,style:z});const O=at[t.lang]?t.lang:"zh-CN",h=Ot({paper:r,columns:i,lang:O,density:g}),M={lang:O,t:t.t,columns:h.columns,figWidth:h.figWidth,mode:s==="inline"?"inline":"after",moves:o==="run"?"run":"rows",sc:O==="zh-CN",ink:A,coords:x!==!1,sides:I==null?null:I===!0,style:z},Y=t.title||t.t.untitled,G=t.games.filter(W=>W.kind==="text"&&W.place==="front"),X=t.games.filter(W=>!(W.kind==="text"&&W.place==="front")),U=[];return G.length>0&&U.push(`<section class="part front" data-part="front">
${G.map(W=>Jt(W,M)).join(`
`)}
</section>`),t.many&&U.push(`<section class="part toc" data-part="toc">
${_e(t)}
</section>`),X.length>0&&U.push(`<section class="part body" data-part="body">
${Ie(X,M)}
</section>`),Xt({lang:O,classes:`${h.columns===1?"c1":"cn"} ${h.flow?"rf":"rb"}`,css:Lt(h,O),title:Y,paper:h.paper,parts:U,cfg:Qt(O,h.columns,Y),defs:_t(z)})}const en=Object.freeze(Object.defineProperty({__proto__:null,PAGE_TEXT:at,bookHtml:Vt},Symbol.toStringTag,{value:"Module"})),Le="rnbakabnr/9/1c5c1/p1p1p1p1p/9/9/P1P1P1P1P/1C5C1/9/RNBAKABNR w - - 0 1",Ue="<style>html,body{background:#fff!important;overflow:hidden}.bar,.nojs-note{display:none!important}.pages{padding:0!important}.page{margin:0!important;box-shadow:none!important}</style>",Mt=(t,r="")=>({move:t,comment:r,next:[],defaultIndex:0}),L=(t,r,i="")=>({move:t,comment:i,next:r,defaultIndex:0});let ct=null;function Ye(){return ct||(ct={root:qt({fen:Le,comment:"",defaultIndex:0,next:[L("h2e2",[L("h9g7",[L("h0g2",[L("i9h9",[L("i0h0",[L("b9c7",[L("c3c4",[L("g6g5",[L("b0c2",[Mt("a9b9")],"挺卒制马，常见下法。")])])],"黑方出马，稳扎稳打。"),L("h7i7",[Mt("c3c4")])])])])])])]}),info:{title:"中炮过河车对屏风马",red:"红方",black:"黑方"}},ct)}const Ge=[["3k5/4aR3/9/9/9/9/9/9/9/5K3 w - - 0 1",["f8e8"],"红胜"],["3k5/9/9/9/9/6B2/2C6/B8/9/3rRK3 w - - 0 1",["e0d0","d9e9","d0d8"],"红胜"],["3ak4/9/9/9/9/9/9/4r4/9/5K3 b - - 0 1",["e2f2"],"黑胜"]];let xt=null;function Je(){return xt||(xt=Ge.map(([t,r,i])=>({root:qt({fen:t,comment:"",defaultIndex:0,next:r.reduceRight((s,o)=>[L(o,s)],[])}),info:{result:i}}))),xt}function Xe(t,r,{title:i="",language:s="zh-CN"}={}){const o=Ce(r),g=Ne(s),p=Pe[g].sep,S=t.map(({root:B,info:A,group:z})=>({root:typeof B.getRoot=="function"?B.getRoot():B,info:A||{},group:Array.isArray(z)?z.filter(Boolean).join(p):z||""})),y=me(S,{language:s,title:i,diagrams:o.diagrams,variations:o.variations,comments:o.notes!=="none",exercise:o.kind==="exercise",arrowLabels:o.arrowLabels,arrowMatch:o.arrowMatch}),x=Ot({paper:o.paper,columns:o.columns,lang:g,density:o.density});return{html:Vt(y,{paper:o.paper,columns:o.columns,moves:o.moves,density:o.density,notes:o.notes==="inline"?"inline":"after",kind:o.kind,perRow:o.perRow,rounds:o.rounds,answers:o.answers,coords:o.kind==="exercise"?o.coords:o.bookCoords,sides:o.kind==="exercise"?o.exerciseSides:o.bookSides,style:Se(o),ink:be(o.styleFont)}).replace(/<meta name="viewport"[^>]*>/,"").replace("</head>",Ue+"</head>"),width:x.width,height:x.height}}const nn=Object.freeze(Object.defineProperty({__proto__:null,bookPreviewHtml:Xe,sampleBookGame:Ye,sampleExerciseGames:Je},Symbol.toStringTag,{value:"Module"}));export{en as h,nn as p};
