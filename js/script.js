const $ = (q, ctx=document) => ctx.querySelector(q);
const $$ = (q, ctx=document) => [...ctx.querySelectorAll(q)];

// Mobile navigation
const toggle = $('.nav-toggle');
const links = $('.nav-links');
if(toggle && links){ toggle.addEventListener('click', () => links.classList.toggle('open')); }

// Custom cursor
const cursor = $('.cursor');
const dot = $('.cursor-dot');
if(cursor && dot && matchMedia('(pointer:fine)').matches){
  let x=0,y=0,dx=0,dy=0;
  window.addEventListener('mousemove', e => { x=e.clientX; y=e.clientY; dot.style.left=x+'px'; dot.style.top=y+'px'; });
  function loop(){ dx += (x-dx)*0.16; dy += (y-dy)*0.16; cursor.style.left=dx+'px'; cursor.style.top=dy+'px'; requestAnimationFrame(loop); }
  loop();
  $$('a,button,.node-card,.team-grid article,.service-matrix article,.orbit-products article').forEach(el=>{
    el.addEventListener('mouseenter',()=>cursor.classList.add('active'));
    el.addEventListener('mouseleave',()=>cursor.classList.remove('active'));
  });
}

// Magnetic buttons
$$('.magnet').forEach(btn=>{
  btn.addEventListener('mousemove', e=>{
    const r = btn.getBoundingClientRect();
    const mx = e.clientX - r.left - r.width/2;
    const my = e.clientY - r.top - r.height/2;
    btn.style.transform = `translate(${mx*.18}px, ${my*.18}px)`;
  });
  btn.addEventListener('mouseleave', ()=> btn.style.transform = 'translate(0,0)');
});

// Tilt cards / sections
$$('[data-tilt], .node-card, .service-matrix article, .orbit-products article, .team-grid article, .timeline div').forEach(card=>{
  card.addEventListener('mousemove', e=>{
    const r = card.getBoundingClientRect();
    const x = (e.clientX-r.left)/r.width-.5;
    const y = (e.clientY-r.top)/r.height-.5;
    card.style.transform = `perspective(900px) rotateY(${x*8}deg) rotateX(${-y*8}deg) translateY(-8px)`;
  });
  card.addEventListener('mouseleave', ()=> card.style.transform = '');
});

// Product console tabs
$$('.tab').forEach(tab=>{
  tab.addEventListener('click',()=>{
    $$('.tab').forEach(t=>t.classList.remove('active'));
    $$('.screen-content').forEach(c=>c.classList.remove('active'));
    tab.classList.add('active');
    const target = $('#'+tab.dataset.target);
    if(target){ target.classList.add('active'); if(window.gsap){ gsap.fromTo(target,{opacity:0,y:18},{opacity:1,y:0,duration:.55,ease:'power3.out'}); } }
  });
});

// GSAP scroll storytelling
if(window.gsap){
  gsap.registerPlugin(ScrollTrigger);
  gsap.from('.nav-shell',{y:-40,opacity:0,duration:.8,ease:'power3.out'});
  gsap.from('.hero-copy',{x:-60,opacity:0,duration:1,ease:'power3.out'});
  gsap.from('.hero-orb',{scale:.7,opacity:0,duration:1.2,ease:'elastic.out(1,.7)'});
  $$('.singularity-section, .page-hero, .split-lab > div, .service-matrix article, .orbit-products article, .team-grid article, .timeline div, .contact-shell').forEach(el=>{
    gsap.from(el,{scrollTrigger:{trigger:el,start:'top 82%'}, y:55, opacity:0, duration:.8, ease:'power3.out'});
  });
  gsap.to('.hero-orb',{scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:true}, rotate:20, scale:.86});
  gsap.to('.command-panel',{scrollTrigger:{trigger:'body',start:'top top',end:'bottom bottom',scrub:true}, y:90});
}

// Three.js neural particle field
const canvas = document.getElementById('neural-canvas');
if(canvas && window.THREE){
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(70, innerWidth/innerHeight, .1, 1000);
  camera.position.z = 7;
  const renderer = new THREE.WebGLRenderer({canvas, alpha:true, antialias:true});
  renderer.setSize(innerWidth, innerHeight);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));

  const count = innerWidth < 700 ? 420 : 900;
  const positions = new Float32Array(count*3);
  for(let i=0;i<count;i++){
    positions[i*3]=(Math.random()-.5)*18;
    positions[i*3+1]=(Math.random()-.5)*12;
    positions[i*3+2]=(Math.random()-.5)*12;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions,3));
  const mat = new THREE.PointsMaterial({color:0x2eefff,size:.024,transparent:true,opacity:.82});
  const pts = new THREE.Points(geo,mat);
  scene.add(pts);

  const wireGeo = new THREE.IcosahedronGeometry(2.2,2);
  const wireMat = new THREE.MeshBasicMaterial({color:0x7cff9b,wireframe:true,transparent:true,opacity:.08});
  const wire = new THREE.Mesh(wireGeo, wireMat);
  scene.add(wire);

  let mouseX=0, mouseY=0;
  window.addEventListener('mousemove', e=>{ mouseX=(e.clientX/innerWidth-.5); mouseY=(e.clientY/innerHeight-.5); });
  window.addEventListener('resize',()=>{ camera.aspect=innerWidth/innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth,innerHeight); });
  function animate(){
    pts.rotation.y += .0009; pts.rotation.x += .00035;
    wire.rotation.x += .002; wire.rotation.y += .003;
    scene.rotation.y += (mouseX*.18-scene.rotation.y)*.025;
    scene.rotation.x += (-mouseY*.12-scene.rotation.x)*.025;
    renderer.render(scene,camera); requestAnimationFrame(animate);
  }
  animate();
}
