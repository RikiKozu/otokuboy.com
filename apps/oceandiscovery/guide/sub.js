(function(){
'use strict';
var $=OD.$,$$=OD.$$,head=$('.top'),drifts=$$('[data-drift]'),last=-1;
function place(){var y=scrollY,vh=innerHeight;head.classList.toggle('on',y>40||!$('.shead,.one'));
 if(!OD.still())drifts.forEach(function(e){var b=e.parentNode.getBoundingClientRect();if(b.bottom>0&&b.top<vh)e.style.transform='translateY('+(-(b.top)*.05).toFixed(1)+'px) scale(1.06)'})}
(function loop(ms){if(scrollY!==last){last=scrollY;place()}OD.tick(ms/1000);requestAnimationFrame(loop)})(0);
var spots=$$('.spot'),pins=$$('[data-pin]');
if(spots.length&&'IntersectionObserver' in window){var o=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting)pins.forEach(function(p){p.classList.toggle('on',p.dataset.pin===e.target.id)})})},{rootMargin:'-35% 0px -60%'});spots.forEach(function(s){o.observe(s)});pins[0].classList.add('on')}
var today=new Date(Date.now()+9*36e5).toISOString().slice(0,10);$$('[data-end]').forEach(function(a){if(a.dataset.end<today)a.hidden=true});
var f=$('#filter');if(f){var cards=$$('#dex .fish'),kata=function(s){return s.normalize('NFKC').toLowerCase().replace(/[ぁ-ゖ]/g,function(c){return String.fromCharCode(c.charCodeAt(0)+96)}).replace(/[\s・]/g,'').replace(/ンベイ/g,'ンベエ')};
 cards.forEach(function(c){c._k=kata(c.dataset.n)});
 var sea=new URLSearchParams(location.search).get('sea');if(sea&&f.sea.querySelector('option[value="'+CSS.escape(sea)+'"]'))f.sea.value=sea;
 var run=function(){var q=kata(f.q.value),s=f.sea.value,r=f.r.value,d=f.d.value,n=0;cards.forEach(function(c){var x=c.dataset,ok=(!q||c._k.indexOf(q)>=0)&&(!s||(' '+x.s+' ').indexOf(' '+s+' ')>=0)&&(!r||x.r===r)&&(!d||!x.d||(' '+x.d+' ').indexOf(' '+d+' ')>=0);c.hidden=!ok;n+=ok});
  $('#count').textContent=n+' 種';$('#none').hidden=n>0;var u=new URL(location);s?u.searchParams.set('sea',s):u.searchParams.delete('sea');history.replaceState(null,'',u)};
 f.addEventListener('input',run);f.addEventListener('submit',function(e){e.preventDefault()});$('#reset').onclick=function(){f.reset();f.sea.value='';run()};run()}
})();
