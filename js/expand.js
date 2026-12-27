/* "The Full Page(s)": adds an expand button to each scrolling design.
   It opens the design large, in the same overlay as the email images.
   The button appears on hover and is hidden on phones (see css/main.css). */
(function(){
  var box=null, opener=null, oldPad='';
  var icon='<svg aria-hidden="true" viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3h5v5M17 3l-6 6M8 17H3v-5M3 17l6-6"/></svg>';
  [].forEach.call(document.querySelectorAll('.vl-vc-scroll'),function(frame){
    var phone=frame.classList.contains('vl-vc-scroll-mobile');
    var wrap=document.createElement('div'), btn=document.createElement('button');
    wrap.className='vl-vc-frame '+(phone?'vl-vc-frame-mobile':'vl-vc-frame-desktop');
    btn.type='button'; btn.className='vl-vc-expand'; btn.title='Expand'; btn.innerHTML=icon;
    btn.setAttribute('aria-label','Expand: '+frame.getAttribute('aria-label').replace(/, scrollable$/,''));
    frame.parentNode.insertBefore(wrap,frame); wrap.appendChild(frame); wrap.appendChild(btn);
    btn.onclick=function(){open(frame,btn,phone)};
  });
  function open(frame,btn,phone){
    if(box) return;
    opener=btn; box=document.createElement('div');
    box.className='vl-lightbox vl-lightbox-page'+(phone?' vl-lightbox-page-mobile':'');
    box.tabIndex=-1; box.setAttribute('role','dialog'); box.setAttribute('aria-modal','true');
    box.setAttribute('aria-label',frame.getAttribute('aria-label').replace(/, scrollable$/,''));
    box.innerHTML='<button class="vl-lightbox-close" type="button" aria-label="Close">&times;</button><div class="vl-lightbox-inner"></div>';
    var inner=box.lastChild;
    [].forEach.call(frame.querySelectorAll('img'),function(img){
      var big=img.cloneNode(); big.loading='eager';
      /* Keep the slight overlap that hides the seams between pieces */
      big.style.marginTop=(parseFloat(getComputedStyle(img).marginTop)/frame.clientWidth*100)+'%';
      inner.appendChild(big);
    });
    var bar=window.innerWidth-document.documentElement.clientWidth;
    oldPad=document.body.style.paddingRight;
    if(bar>0) document.body.style.paddingRight=((parseFloat(getComputedStyle(document.body).paddingRight)||0)+bar)+'px';
    document.body.classList.add('vl-noscroll');
    document.body.appendChild(box);
    /* Open at the same spot the visitor had scrolled to */
    box.scrollTop=frame.scrollTop?inner.offsetTop+frame.scrollTop/frame.scrollHeight*inner.offsetHeight:0;
    box.onclick=function(e){ if(!inner.contains(e.target)) close(); };
    box.focus({preventScroll:true});
    setTimeout(function(){ if(box) box.classList.add('vl-open') },10);
  }
  function close(){
    if(!box) return;
    var old=box; box=null;
    old.classList.remove('vl-open'); document.body.classList.remove('vl-noscroll'); document.body.style.paddingRight=oldPad;
    setTimeout(function(){ old.remove() },200);
    opener.focus({preventScroll:true});
  }
  document.addEventListener('keydown',function(e){
    if(!box) return;
    if(e.key==='Escape') close();
    /* The close button is the only control, so Tab stays on it */
    if(e.key==='Tab'){ e.preventDefault(); box.querySelector('.vl-lightbox-close').focus(); }
  });
})();
