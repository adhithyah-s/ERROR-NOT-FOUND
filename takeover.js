(() => {
  const scene = document.createElement('dialog');
  scene.className = 'takeover';
  scene.setAttribute('aria-labelledby', 'takeover-title');
  scene.innerHTML = `<article class="rival-edition">
    <header><span>The Copper Ace</span><span>Emergency edition</span></header>
    <div class="rival-copy"><b class="quill" aria-hidden="true"><i class="quill-spines"></i><i class="quill-face"><i class="quill-eye"></i></i></b>
    <small>Quill · Head dealer</small><h2 id="takeover-title">Don’t worry, we fixed it.</h2>
    <p>Pip missed the deadline. We took the whole desk.</p></div>
    <div class="hostage"><div class="pip-cell"><span class="pip-face" aria-hidden="true"></span>
    <button type="button" class="cell-lock" aria-label="Touch the brass lock on Pip’s cage">🔒</button></div>
    <div><strong>Pip · <span>Scared</span></strong><p class="plea" role="status">Please get me out! Psst… that brass lock is barely hanging on.</p></div></div>
    </article>`;
  document.body.append(scene);
  scene.querySelector('.pip-face').innerHTML = face.innerHTML;
  const lock = scene.querySelector('.cell-lock');
  let motions = [];
  let phase = 'waiting';
  let previousFocus;
  scene.addEventListener('cancel', event => event.preventDefault());
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  async function strike() {
    phase = 'breaking';
    previousFocus = document.activeElement;
    endScene();
    clearTimeout(idleTimer);
    clearTimeout(returnTimer);
    scene.showModal();
    const targets = [...document.querySelectorAll('body > header,.time-controls,.edition,.hero > div,.hero figure,.strip,#floor,#board,#hiring,#feedback,footer,dialog[open]:not(.takeover)')];
    motions = targets.map((element,index) => {
      const side = index % 2 ? 1 : -1;
      const frames = reduced() ? [{opacity:1},{opacity:0.12}] : [
        {transform:'none',opacity:1},
        {offset:0.2,transform:`translateX(${side * 7}px) rotate(2deg)`},
        {offset:0.35,transform:`translateX(${-side * 9}px) rotate(-3deg)`},
        {offset:0.6,transform:`translateY(12px) rotate(${side * 8}deg)`,opacity:1},
        {transform:`translate(${side * 60}vw,65vh) rotate(${side * 28}deg)`,opacity:0}
      ];
      return element.animate(frames,{duration:reduced()?250:3200,delay:reduced()?0:Math.min(index,8)*220,fill:'both',easing:'ease-in'});
    });
    await Promise.all(motions.map(motion => motion.finished));
    phase = 'trapped';
    scene.classList.add('occupied');
    lock.focus({preventScroll:true});
  }
  lock.addEventListener('click', async () => {
    if (phase !== 'trapped') return;
    phase = 'restoring';
    scene.classList.remove('occupied');
    for (const motion of motions) motion.reverse();
    await Promise.all(motions.map(motion => motion.finished));
    for (const motion of motions) motion.cancel();
    phase = 'done';
    scene.close();
    previousFocus?.focus({preventScroll:true});
    setMood('happy');
    publish('You picked the lock! I have my desk back. You get the front-page byline.');
    activity();
  });
  const schedule = () => setTimeout(strike, 30000 + Math.floor(Math.random() * 30001));
  document.addEventListener('campus-admitted', schedule, {once:true});
})();
