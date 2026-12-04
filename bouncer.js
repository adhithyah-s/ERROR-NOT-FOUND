(() => {
  const door = document.createElement('dialog');
  door.className = 'security-door';
  door.setAttribute('aria-labelledby','door-title');
  door.innerHTML = `<form><div class="door-pip" aria-hidden="true">🦉</div><small>PIP · CAMPUS PRESS SECURITY</small><h2 id="door-title">One question at the door.</h2><label for="door-answer">Every new player gets 500 of me. You can play with me, but you can’t spend me at the canteen. What am I?</label><input id="door-answer" autocomplete="off" placeholder="Your answer" required autofocus><button>Check my answer</button><p role="status" class="door-message">Quill slipped past me once. I’m checking everyone now.</p></form>`;
  document.body.append(door);
  const form = door.querySelector('form');
  const input = form.querySelector('input');
  const button = form.querySelector('button');
  const message = form.querySelector('.door-message');
  const jokes = ['Even Quill had a better fake ID. Try again.', 'That answer belongs at the canteen. Take another guess.', 'Three strikes. My tiny security hat demands a timeout.'];
  let misses = 0;
  door.addEventListener('cancel', event => event.preventDefault());
  door.showModal();
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (button.disabled) return;
    const answer = input.value.toLowerCase().trim().replace(/[.!?]+$/,'').replace(/[-\s]+/g,' ');
    if (/^(?:(?:a|the|500) )?(?:(?:play money|play|casino|starting|game|poker|virtual|fest) )?chips?$/.test(answer)) {
      button.disabled = input.disabled = true;
      message.textContent = 'Welcome to the floor! Your chips are good here.';
      door.classList.add('admitted');
      setTimeout(() => {
        door.close();
        door.remove();
        document.querySelector('.brand')?.focus();
        document.dispatchEvent(new Event('campus-admitted'));
      }, 1100);
      return;
    }
    message.textContent = jokes[misses++];
    input.select();
    if (misses < 3) return;
    button.disabled = input.disabled = true;
    const until = Date.now() + 15000;
    const tick = () => {
      const seconds = Math.max(0,Math.ceil((until-Date.now())/1000));
      button.textContent = 'Door opens in ' + seconds + 's';
      if (seconds) return;
      clearInterval(timer);
      misses = 0;
      button.disabled = input.disabled = false;
      button.textContent = 'Check my answer';
      input.value = '';
      message.textContent = 'Back in line! Hint: they come in stacks of 500.';
      input.focus();
    };
    const timer = setInterval(tick, 200);
    tick();
  });
})();
