/* AquaTru project page: the moving carousel and the "Full Pages" buttons */
(function(){
  /* "A Day with AquaTru": moves on its own, pauses while hovered or focused */
  var day=document.querySelector('.vl-at-day'), slides=[].slice.call(day.querySelectorAll('img')), cur=0, paused=false;
  function show(i){ var n=slides.length; cur=(i+n)%n; slides.forEach(function(s,k){ var p=(k-cur+n)%n; if(p>n/2)p-=n; s.dataset.pos=p; s.setAttribute('aria-hidden',p!==0); }); }
  var b=day.querySelectorAll('button');
  b[0].onclick=function(){show(cur-1)}; b[1].onclick=function(){show(cur+1)};
  day.addEventListener('mouseenter',function(){paused=true}); day.addEventListener('mouseleave',function(){paused=false});
  day.addEventListener('focusin',function(e){paused=e.target.matches(':focus-visible')}); day.addEventListener('focusout',function(){paused=false});
  show(0);
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches) setInterval(function(){ if(!paused&&!document.hidden) show(cur+1) },3200);
  /* Tabs for the full pages */
  var tabs=[].slice.call(document.querySelectorAll('.vl-at-tabs [role=tab]'));
  function pick(t){ tabs.forEach(function(x){ var on=x===t; x.setAttribute('aria-selected',on); x.tabIndex=on?0:-1; document.getElementById(x.getAttribute('aria-controls')).hidden=!on; }); }
  tabs.forEach(function(t,i){ t.onclick=function(){pick(t)}; t.onkeydown=function(e){ var d={ArrowRight:1,ArrowLeft:-1}[e.key]; if(d){ var n=tabs[(i+d+tabs.length)%tabs.length]; pick(n); n.focus(); } }; });
})();
