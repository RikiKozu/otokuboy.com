(function(){
'use strict';
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
var still=matchMedia('(prefers-reduced-motion:reduce)').matches;
var esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};

var swimmers=$$('[data-swim]').map(function(c){
 var o={c:c,mode:c.dataset.swim,left:c.dataset.left==='1',img:new Image(),seen:false,ph:Math.random()*6};
 o.img.onload=function(){o.ready=true;draw(o,0)};o.img.src=c.dataset.src;return o});
function draw(o,t){
 var c=o.c,r=c.getBoundingClientRect(),w=c.offsetWidth,h=c.offsetHeight,d=Math.min(devicePixelRatio||1,2),W=Math.min(1800,Math.round(w*d)),H=Math.round(W*h/w);
 if(!w||!o.ready)return;if(c.width!==W||c.height!==H){c.width=W;c.height=H}
 var g=c.getContext('2d'),im=o.img,n=Math.max(60,Math.round(W/7)),pad=.05,iw=W*(1-2*pad),ih=iw*im.height/im.width,top=(H-ih)/2;
 g.clearRect(0,0,W,H);
 function at(i){var x=i/n,u=o.left?x:1-x,a=.012+.1*u*u,wv=Math.sin(5.2*u-t*1.25+o.ph)*a;
  if(o.mode==='up')return {x:pad*W+x*iw,y:wv*iw*.42,s:1};
  return {x:pad*W+x*iw+wv*iw*.42*(o.left?-1:1),y:0,s:1+wv*.55}}
 var p=at(0);
 for(var i=0;i<n;i++){var q=at(i+1),sx=i/n*im.width,sw=im.width/n,s=(p.s+q.s)/2,hh=ih*s;
  g.drawImage(im,sx,0,Math.min(sw+1,im.width-sx),im.height,p.x,top+(ih-hh)/2+(p.y+q.y)/2,Math.max(.5,q.x-p.x)+.8,hh);p=q}}
if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){swimmers.forEach(function(o){if(o.c===e.target)o.seen=e.isIntersecting})})});swimmers.forEach(function(o){io.observe(o.c)})}

function play(v){if(!still&&v._in){var p=v.play();if(p)p.catch(function(){})}}
var vio=new IntersectionObserver(function(es){es.forEach(function(e){e.target._in=e.isIntersecting;e.isIntersecting?play(e.target):e.target.pause()})},{rootMargin:'120px'});$$('video').forEach(function(v){vio.observe(v)});
var mb=$('#motion');function setStill(v){still=v;document.body.classList.toggle('still',v);mb.setAttribute('aria-pressed',v);mb.textContent=v?'動きを再開する':'動きを止める';$$('video').forEach(function(x){v?x.pause():play(x)})}
mb.onclick=function(){setStill(!still)};if(still)setStill(true);
addEventListener('resize',function(){swimmers.forEach(function(o){draw(o,0)})});
window.OD={$:$,$$:$$,esc:esc,still:function(){return still},play:play,tick:function(t){swimmers.forEach(function(o){if(o.seen)draw(o,t)})}};
})();
