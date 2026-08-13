// Scroll reveal
  const revealEls = document.querySelectorAll('.reveal:not(.in)');
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if(entry.isIntersecting){
        entry.target.classList.add('in');
        io.unobserve(entry.target);
      }
    });
  }, {threshold:0.15, rootMargin:'0px 0px -60px 0px'});
  revealEls.forEach(el => io.observe(el));

  // Count-up stats
  const statEls = document.querySelectorAll('.stat-num');
  const countIO = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if(entry.isIntersecting){
        const el = entry.target;
        const target = parseFloat(el.dataset.target);
        const suffix = el.dataset.suffix || '';
        const duration = 1300;
        const start = performance.now();
        function tick(now){
          const p = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - p, 3);
          const val = target < 10 ? (target * eased).toFixed(1).replace(/\.0$/,'') : Math.floor(target * eased);
          el.textContent = val + suffix;
          if(p < 1) requestAnimationFrame(tick);
          else el.textContent = target + suffix;
        }
        requestAnimationFrame(tick);
        countIO.unobserve(el);
      }
    });
  }, {threshold:0.4});
  statEls.forEach(el => countIO.observe(el));

  // Header shadow on scroll
  const header = document.getElementById('site-header');
  window.addEventListener('scroll', () => {
    header.classList.toggle('scrolled', window.scrollY > 20);
  });

  // Hero ambient canvas: soft floating gradient dots (light theme)
  const canvas = document.getElementById('hero-canvas');
  const ctx = canvas.getContext('2d');
  let W, H, points;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const palette = ['rgba(79,70,229,', 'rgba(6,182,212,', 'rgba(236,72,153,'];

  function resize(){
    W = canvas.width = canvas.offsetWidth * devicePixelRatio;
    H = canvas.height = canvas.offsetHeight * devicePixelRatio;
  }
  function initPoints(){
    points = [];
    const count = Math.floor((canvas.offsetWidth * canvas.offsetHeight) / 42000);
    for(let i=0;i<count;i++){
      points.push({
        x: Math.random() * W,
        y: Math.random() * H,
        r: Math.random() * 2.2 + 1,
        vx: (Math.random() - 0.5) * 0.1,
        vy: (Math.random() - 0.5) * 0.1,
        pulse: Math.random() * Math.PI * 2,
        color: palette[i % palette.length]
      });
    }
  }
  function draw(){
    ctx.clearRect(0,0,W,H);
    ctx.strokeStyle = 'rgba(79,70,229,0.05)';
    for(let i=0;i<points.length;i++){
      const p = points[i];
      for(let j=i+1;j<points.length;j++){
        const q = points[j];
        const dx = p.x-q.x, dy = p.y-q.y;
        const dist = Math.sqrt(dx*dx+dy*dy);
        if(dist < 160 * devicePixelRatio){
          ctx.globalAlpha = 1 - dist/(160*devicePixelRatio);
          ctx.beginPath();
          ctx.moveTo(p.x,p.y);
          ctx.lineTo(q.x,q.y);
          ctx.stroke();
        }
      }
    }
    ctx.globalAlpha = 1;
    points.forEach(p=>{
      p.x += p.vx; p.y += p.vy;
      p.pulse += 0.018;
      if(p.x < 0 || p.x > W) p.vx *= -1;
      if(p.y < 0 || p.y > H) p.vy *= -1;
      const glow = 0.5 + Math.sin(p.pulse) * 0.5;
      ctx.fillStyle = p.color + (0.35 + glow*0.35) + ')';
      ctx.beginPath();
      ctx.arc(p.x,p.y,p.r * devicePixelRatio,0,Math.PI*2);
      ctx.fill();
    });
    if(!reduceMotion) requestAnimationFrame(draw);
  }
  function setup(){
    resize();
    initPoints();
    ctx.clearRect(0,0,W,H);
    if(reduceMotion){
      draw();
    } else {
      requestAnimationFrame(draw);
    }
  }
  window.addEventListener('resize', setup);
  setup();

  // Funnel SVG: animated narrowing of applicants
  const funnelSvg = document.getElementById('funnel-svg');
  const ns = 'http://www.w3.org/2000/svg';
  const stages = [
    {y: 40,  count: 24, label: 'ONE OPPORTUNITY POSTED'},
    {y: 160, count: 14, label: 'HUNDREDS OF APPLICANTS'},
    {y: 280, count: 5,  label: 'A FEW GET NOTICED'},
    {y: 380, count: 1,  label: 'ONE GETS HIRED'}
  ];
  const funnelColors = ['#4F46E5','#7C7FEA','#06B6D4','#EC4899'];
  function buildFunnel(){
    funnelSvg.innerHTML = '';
    const width = 560;
    stages.forEach((stage, si) => {
      const label = document.createElementNS(ns,'text');
      label.setAttribute('x', width/2);
      label.setAttribute('y', stage.y - 18);
      label.setAttribute('text-anchor','middle');
      label.setAttribute('class','funnel-stage-label');
      label.textContent = stage.label;
      funnelSvg.appendChild(label);

      const spread = si === 0 ? 40 : Math.min(240, 40 + si*70);
      for(let i=0;i<stage.count;i++){
        const c = document.createElementNS(ns,'circle');
        const x = width/2 + (stage.count === 1 ? 0 : (i/(stage.count-1) - 0.5) * spread);
        c.setAttribute('cx', x);
        c.setAttribute('cy', stage.y);
        const isFinal = si === stages.length - 1;
        c.setAttribute('r', isFinal ? 9 : 4.5);
        c.setAttribute('fill', isFinal ? funnelColors[3] : (si === 0 ? funnelColors[0] : '#D9DCE6'));
        c.style.opacity = 0;
        c.style.transformOrigin = `${x}px ${stage.y}px`;
        c.style.transition = `opacity .5s ease ${(si*0.15 + i*0.02)}s, transform .5s ease ${(si*0.15 + i*0.02)}s`;
        c.style.transform = 'scale(0.4)';
        funnelSvg.appendChild(c);
      }
      if(si < stages.length - 1){
        const line = document.createElementNS(ns,'line');
        line.setAttribute('x1', width/2);
        line.setAttribute('y1', stage.y + 14);
        line.setAttribute('x2', width/2);
        line.setAttribute('y2', stages[si+1].y - 26);
        line.setAttribute('stroke', '#E7E9EF');
        line.setAttribute('stroke-width', '2');
        line.setAttribute('stroke-dasharray', '2 5');
        line.setAttribute('stroke-linecap', 'round');
        funnelSvg.appendChild(line);
      }
    });
  }
  buildFunnel();
  const funnelIO = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if(entry.isIntersecting){
        funnelSvg.querySelectorAll('circle').forEach(c => {
          c.style.opacity = 1;
          c.style.transform = 'scale(1)';
        });
        funnelIO.unobserve(entry.target);
      }
    });
  }, {threshold:0.3});
  funnelIO.observe(funnelSvg);
