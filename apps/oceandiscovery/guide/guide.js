(function(){
'use strict';
var $=OD.$,$$=OD.$$,esc=OD.esc,play=OD.play,B='/apps/oceandiscovery/guide';

var water=null;
(function(){var c=$('#water'),g=c.getContext('webgl',{alpha:false});if(!g||OD.still())return;
 fetch('img/hero_bg.webp').then(function(r){return r.blob()}).then(createImageBitmap).then(function(bm){
  var vs='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}',
  fs='precision highp float;uniform sampler2D m;uniform vec2 r,b;uniform float t;'+
   'float n(float x){return .5+.25*sin(x)+.15*sin(x*2.3+1.7)+.1*sin(x*5.1+4.);}'+
   'void main(){vec2 s=gl_FragCoord.xy/r;float k=max(r.x/b.x,r.y/b.y);vec2 v=b*k/r;vec2 u=vec2((s.x-.7)/v.x+.7,1.-(1.-s.y)/v.y);'+
   'float a=smoothstep(.55,1.,u.y);vec2 q=vec2(u.x*3.,(1.-u.y)*14.);'+
   'u+=a*.011*vec2(sin(q.y*2.+t*.9+sin(q.x*3.+t*.5)),.6*sin(q.x*5.-t*.7+q.y*3.));u+=.0014*vec2(sin(u.y*22.+t*.6),0.);'+
   'vec3 col=texture2D(m,vec2(u.x,1.-u.y)).rgb;vec2 d=u-vec2(.97,1.12);d.x*=b.x/b.y;float an=atan(d.x,-d.y);'+
   'float ray=pow(n(an*17.+t*.22)*n(an*31.-t*.31),1.6)*smoothstep(1.35,.1,length(d));col+=vec3(.42,.86,.9)*ray*.62;gl_FragColor=vec4(col,1.);}';
  function sh(ty,s){var o=g.createShader(ty);g.shaderSource(o,s);g.compileShader(o);return o}
  var p=g.createProgram();g.attachShader(p,sh(g.VERTEX_SHADER,vs));g.attachShader(p,sh(g.FRAGMENT_SHADER,fs));g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))return;g.useProgram(p);
  g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.bindAttribLocation(p,0,'p');g.vertexAttribPointer(g.getAttribLocation(p,'p'),2,g.FLOAT,false,0,0);
  g.bindTexture(g.TEXTURE_2D,g.createTexture());g.texImage2D(g.TEXTURE_2D,0,g.RGB,g.RGB,g.UNSIGNED_BYTE,bm);[[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_MIN_FILTER,g.LINEAR]].forEach(function(x){g.texParameteri(g.TEXTURE_2D,x[0],x[1])});
  var U=function(n){return g.getUniformLocation(p,n)},ut=U('t'),ur=U('r');g.uniform2f(U('b'),bm.width,bm.height);
  water=function(t){var w=Math.round(c.offsetWidth*Math.min(devicePixelRatio||1,1.5)),h=Math.round(c.offsetHeight*Math.min(devicePixelRatio||1,1.5));if(c.width!==w||c.height!==h){c.width=w;c.height=h;g.viewport(0,0,w,h)}g.uniform2f(ur,w,h);g.uniform1f(ut,t);g.drawArrays(g.TRIANGLES,0,3)};
  water(0);c.classList.add('on')}).catch(function(){})})();

var pars=$$('[data-par]'),marks=$$('[data-depth]'),depth=$('#depth'),mark=$('#mark'),head=$('.top'),hero=$('.hero'),lastY=-1;
function place(){var y=scrollY,vh=innerHeight,mid=y+vh/2,pts=marks.map(function(e){return [e.getBoundingClientRect().top+y+(e===hero?0:vh*.25),+e.dataset.depth]});
 var d=pts[0][1];for(var i=0;i<pts.length-1;i++)if(mid>=pts[i][0])d=pts[i][1]+(pts[i+1][1]-pts[i][1])*Math.min(1,Math.max(0,(mid-pts[i][0])/(pts[i+1][0]-pts[i][0])));
 if(y<4)d=0;depth.textContent=d.toFixed(1);mark.style.top=(d/40*188)+'px';$('.gauge').classList.toggle('off',d<.05&&y>innerHeight);head.classList.toggle('on',y>hero.offsetHeight-120);
 if(!OD.still())pars.forEach(function(e){var b=e.parentNode.getBoundingClientRect();if(b.bottom>-200&&b.top<vh+200)e.style.transform='translateY('+(b.top*-1*+e.dataset.par).toFixed(1)+'px)'})}
function loop(ms){var t=ms/1000;if(scrollY!==lastY){lastY=scrollY;place()}
 if(!OD.still()){if(water&&scrollY<hero.offsetHeight)water(t);OD.tick(t)}requestAnimationFrame(loop)}
requestAnimationFrame(loop);addEventListener('resize',function(){lastY=-1});

var sv=$('#stepv');$$('[data-step]').forEach(function(b){b.addEventListener('click',function(){$$('[data-step]').forEach(function(x){x.removeAttribute('aria-current')});b.setAttribute('aria-current','true');sv.poster='video/'+b.dataset.step+'.webp';sv.src='video/'+b.dataset.step+'.mp4';play(sv)})});

var S=window.SEAS,front=$('#va'),back=$('#vb'),info=$('#info');
function sea(k,first){var s=S[k];$$('#menu button').forEach(function(b){b.dataset.sea===k?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current')});
 info.innerHTML='<p class="sub">'+esc(s.sub)+'</p><h3>'+esc(s.n)+'</h3><p>'+esc(s.d)+'</p><dl><div><dt>スポット</dt><dd>'+s.c+'</dd></div><div><dt>生きもの</dt><dd>'+s.k+'<small>種</small></dd></div><div><dt>透視度</dt><dd>'+s.v+'<small>m</small></dd></div><div><dt>'+(s.p?'買い切り':'料金')+'</dt><dd>'+(s.p||'<small>無料</small>')+'</dd></div></dl>'+
 '<div class="can">'+s.u.map(function(x){return '<button type="button" data-sp="'+x[0]+'"><img src="img/sp/'+x[0]+'.webp" alt="">'+esc(x[1])+'</button>'}).join('')+'</div>'+
 '<details><summary>スポットの名前を見る</summary><p>'+s.t.map(esc).join('、')+'</p></details>'+('<p class="more" style="margin-top:14px"><a href="'+B+'/seas/'+k+'/">海図とスポットの詳細</a></p>');
 if(first)return;var b=back;b.poster='video/'+k+'.webp';b.src='video/'+k+'.mp4';b._in=true;if(OD.still())b.load();else play(b);b.style.opacity=1;front.style.opacity=0;var old=front;back=front;front=b;setTimeout(function(){if(old!==front)old.pause()},750)}
$('#menu').addEventListener('click',function(e){var b=e.target.closest('[data-sea]');if(b)sea(b.dataset.sea)});sea('oki_main',true);

var lane=$('.lane');function go(d){lane.scrollBy({left:d*lane.clientWidth*.7,behavior:OD.still()?'auto':'smooth'})}
$('#prev').onclick=function(){go(-1)};$('#next').onclick=function(){go(1)};lane.addEventListener('keydown',function(e){if(e.key==='ArrowRight'){go(.4);e.preventDefault()}if(e.key==='ArrowLeft'){go(-.4);e.preventDefault()}});
var drag=null,moved=false;lane.addEventListener('pointerdown',function(e){moved=false;if(e.pointerType==='mouse')drag={x:e.clientX,l:lane.scrollLeft}});addEventListener('pointermove',function(e){if(drag){if(Math.abs(e.clientX-drag.x)>5)moved=true;lane.scrollLeft=drag.l-(e.clientX-drag.x)}});addEventListener('pointerup',function(){drag=null});
lane.addEventListener('dragstart',function(e){e.preventDefault()});

var DB=null,wait=null;function db(){return DB?Promise.resolve(DB):wait||(wait=fetch('species.json').then(function(r){return r.json()}).then(function(j){return DB=j}))}
var kata=function(s){return s.normalize('NFKC').toLowerCase().replace(/[ぁ-ゖ]/g,function(c){return String.fromCharCode(c.charCodeAt(0)+96)}).replace(/[\s・]/g,'').replace(/ンベイ/g,'ンベエ')};
var q=$('#q'),hits=$('#hits'),cur=-1,list=[];
function close(){hits.hidden=true;q.setAttribute('aria-expanded','false');q.removeAttribute('aria-activedescendant');cur=-1}
function find(){var k=kata(q.value);if(!k){close();return Promise.resolve()}return db().then(function(D){k=kata(q.value);if(!k)return close();
 list=D.filter(function(x){return kata(x.n).indexOf(k)>=0||x.s.toLowerCase().indexOf(k)>=0}).sort(function(a,b){return kata(a.n).indexOf(k)-kata(b.n).indexOf(k)||a.n.length-b.n.length}).slice(0,8);cur=-1;
 hits.innerHTML=list.length?list.map(function(x,i){return '<li role="option" id="h'+i+'" data-sp="'+x.i+'">'+(x.g?'<img src="img/sp/'+x.i+'.webp" alt="">':'')+'<span><b>'+esc(x.n)+'</b><small>'+esc(x.a.map(function(a){return S[a].n}).join('、'))+'</small></span></li>'}).join(''):'<li>見つかりませんでした。短い言葉でもう一度さがしてみてください。</li>';
 hits.hidden=false;q.setAttribute('aria-expanded','true')}).catch(function(){hits.innerHTML='<li>図鑑を読みこめませんでした。通信を確かめて、もう一度お試しください。</li>';hits.hidden=false;wait=null})}
q.addEventListener('focus',db);q.addEventListener('input',find);
q.addEventListener('keydown',function(e){if(hits.hidden||!list.length)return;if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();cur=(cur+(e.key==='ArrowDown'?1:-1)+list.length)%list.length;$$('li',hits).forEach(function(l,i){l.setAttribute('aria-selected',i===cur);if(i===cur){l.scrollIntoView({block:'nearest'});q.setAttribute('aria-activedescendant',l.id)}})}if(e.key==='Escape')close()});
$('#find').addEventListener('submit',function(e){e.preventDefault();var pick=cur;find().then(function(){if(q.value&&list.length)open(list[Math.max(0,pick)].i)})});
document.addEventListener('click',function(e){var b=e.target.closest('[data-sp]');if(b){if(moved&&lane.contains(b)){moved=false;return}open(b.dataset.sp)}else if(!e.target.closest('.find'))close()});
var card=$('#card');function open(id){close();db().then(function(D){var x=D.filter(function(y){return y.i===id})[0];if(!x)return;
 var rows=[['大きさ',x.z],['会える海',x.a.map(function(a){return S[a].n}).join('、')],['スポット',x.t.join('、')],['時間',x.w||'いつでも'],['天気',x.k||'どの天気でも'],['季節',x.m||'一年じゅう']].filter(function(r){return r[1]});
 $('#cbody').innerHTML='<div class="cpic">'+(x.g?'<img src="img/sp/'+x.i+'.webp" alt="'+esc(x.n)+'">':'<span>絵は準備中です</span>')+'</div><div class="ctext"><h3 id="c-name">'+esc(x.n)+'</h3><p class="sci">'+esc(x.s)+'</p><p class="st">レア度 ★'+x.r+(x.e?'　特別な出会い':'')+'</p><dl>'+rows.map(function(r){return '<dt>'+r[0]+'</dt><dd>'+esc(r[1])+'</dd>'}).join('')+'</dl><p>'+esc(x.d)+'</p>'+('<a href="'+B+'/species/'+x.i+'/">図鑑のページへ</a>')+'</div>';
 if(!card.open)card.showModal();card.scrollTop=0})}
$('.x').onclick=function(){card.close()};card.addEventListener('click',function(e){if(e.target===card)card.close()});

})();
