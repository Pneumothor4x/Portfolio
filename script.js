(function(){

  var root=document.documentElement;

  document.getElementById('theme').addEventListener('click',function(){
    var dark=root.dataset.theme?root.dataset.theme==='dark':matchMedia('(prefers-color-scheme:dark)').matches;
    root.dataset.theme=dark?'light':'dark';
  });

  var links=[].slice.call(document.querySelectorAll('.nav ul a[href^="#"]'));
  var io=new IntersectionObserver(function(es){

    es.forEach(function(en){if(en.isIntersecting){links.forEach(function(l){l.classList.toggle('on',l.getAttribute('href')==='#'+en.target.id)})}})
  },{rootMargin:'-40% 0px -55% 0px'});

  document.querySelectorAll('main [id]').forEach(function(s){io.observe(s)});
  
})();