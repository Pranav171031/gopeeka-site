/* Collection tiles: auto-advancing slideshow with slow zoom and a progress line */
(function(){
  var reduce=matchMedia('(prefers-reduced-motion:reduce)').matches, INTERVAL=5200;
  document.querySelectorAll('.slides').forEach(function(tile,k){
    var im=[].slice.call(tile.querySelectorAll(':scope > img'));
    return; /* slideshow switched off: first photo stays */
    var dots=document.createElement('em');
    dots.className='sl-dots'; dots.setAttribute('aria-hidden','true'); dots.style.setProperty('--dur',INTERVAL+'ms');
    im.forEach(function(){dots.appendChild(document.createElement('i'));});
    tile.appendChild(dots);
    var d=dots.children, n=0;
    function mark(){
      [].forEach.call(d,function(x,i){x.className=i<n?'done':'';});
      void dots.offsetWidth; d[n].className='on';
    }
    mark();
    if(reduce) return;
    function eager(){im.forEach(function(x){x.loading='eager';});}
    if(document.readyState==='complete') eager(); else addEventListener('load',eager);
    function next(){
      if(document.hidden) return;
      var old=im[n]; old.classList.remove('on'); old.classList.add('prev');
      setTimeout(function(){old.classList.remove('prev');},1400);
      n=(n+1)%im.length; im[n].classList.add('on'); mark();
    }
    setTimeout(function(){next(); setInterval(next,INTERVAL);}, INTERVAL+k*1300);
  });
})();
