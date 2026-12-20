/* Deck controls: slide counter, prev / next, arrow keys, the Index overlay and fullscreen. */
(function(){
  var $=function(s,c){return (c||document).querySelector(s)},$$=function(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))};
  var slides=$$('.slide'),n=slides.length,cur=0;
  var cnt=$('#cnt'),prog=$('#prog'),idx=$('#idx'),list=$('#idx-list');
  var pad=function(i){return (i<10?'0':'')+i};

  /* slide numbers in the corner + the Index list */
  slides.forEach(function(s,i){
    var no=document.createElement('span');no.className='no';no.setAttribute('aria-hidden','true');no.textContent=pad(i+1);s.appendChild(no);
    if(list){var li=document.createElement('li'),a=document.createElement('a');a.href='#'+s.id;a.innerHTML='<i>'+pad(i+1)+'</i>';a.appendChild(document.createTextNode(s.dataset.title||s.id));li.appendChild(a);list.appendChild(li)}
  });

  var go=function(i){i=Math.max(0,Math.min(n-1,i));slides[i].scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})};
  var update=function(){
    var mid=innerHeight*.4,c=0;
    for(var i=0;i<n;i++){if(slides[i].getBoundingClientRect().top<=mid)c=i;else break}
    if(innerHeight+scrollY>=document.documentElement.scrollHeight-4)c=n-1;
    cur=c;
    if(cnt)cnt.innerHTML='<b>'+pad(c+1)+'</b> / '+pad(n);
    var max=document.documentElement.scrollHeight-innerHeight;
    if(prog)prog.style.width=(max>0?scrollY/max*100:0)+'%';
    if(list)$$('a',list).forEach(function(a,i){a.classList.toggle('on',i===c)});
  };
  addEventListener('scroll',update,{passive:true});addEventListener('resize',update);update();

  var prev=$('#prev'),next=$('#next'),fs=$('#fs');
  prev&&prev.addEventListener('click',function(){go(cur-1)});
  next&&next.addEventListener('click',function(){go(cur+1)});
  if(fs){
    if(!document.documentElement.requestFullscreen)fs.style.display='none';
    fs.addEventListener('click',function(){if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen().catch(function(){})});
  }

  /* index overlay */
  var open=function(o){idx.classList.toggle('on',o);idx.setAttribute('aria-hidden',!o);document.body.style.overflow=o?'hidden':'';if(o)($('a.on',idx)||$('a',idx)).focus()};
  $$('[data-index]').forEach(function(b){b.addEventListener('click',function(){open(!idx.classList.contains('on'))})});
  if(idx){
    $('.x',idx).addEventListener('click',function(){open(false)});
    idx.addEventListener('click',function(e){if(e.target.closest('a'))open(false)});
  }

  /* keyboard */
  addEventListener('keydown',function(e){
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    var t=e.target.tagName;if(t==='INPUT'||t==='TEXTAREA'||t==='SELECT')return;
    if(e.key==='Escape'&&idx&&idx.classList.contains('on')){open(false);return}
    if($('.lb.on'))return;
    /* slides taller than the screen: let the arrow keys scroll through them before moving on */
    var r=slides[cur].getBoundingClientRect(),tall=r.height>innerHeight*1.05;
    if(tall&&(e.key==='ArrowDown'||e.key==='PageDown')&&r.bottom>innerHeight+80)return;
    if(tall&&(e.key==='ArrowUp'||e.key==='PageUp')&&r.top<-8)return;
    if(e.key==='ArrowRight'||e.key==='ArrowDown'||e.key==='PageDown'){e.preventDefault();go(cur+1)}
    else if(e.key==='ArrowLeft'||e.key==='ArrowUp'||e.key==='PageUp'){e.preventDefault();go(cur-1)}
    else if(e.key==='Home'){e.preventDefault();go(0)}
    else if(e.key==='End'){e.preventDefault();go(n-1)}
  });
})();
