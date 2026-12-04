const $=s=>document.querySelector(s),dialog=$('dialog'),panel=$('#panel');let state,selected=null,round,noticeTimer,rendered='';
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let animate;import('https://cdn.jsdelivr.net/npm/motion@12.23.24/+esm').then(m=>animate=m.animate).catch(()=>{});
function enter(el){if(reduced.matches)return;if(animate)animate(el,{opacity:[0,1],y:[7,0]},{duration:.23});else el.animate([{opacity:0,transform:'translateY(7px)'},{opacity:1,transform:'translateY(0)'}],{duration:230,easing:'ease-out'})}
function notice(s){$('#notice').textContent=s;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('#notice').textContent='',3500)}
async function api(path,body){const r=await fetch('/api/'+path,body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{});const d=await r.json();if(!r.ok)throw Error(d.error);return d}
function escapeText(s){return s.replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')}
async function refresh(){const next=await api('state');const key=JSON.stringify(next);state=next;if(key===rendered)return;rendered=key;
$('#tables').innerHTML=state.tables.map((t,i)=>'<article class="row"><span class="suit">'+t.suit+'</span><div><strong>'+t.name+'</strong><p>'+t.open+' of 6 seats open</p></div><button data-table="'+i+'">'+(state.me?.seat===i?'Play':'View table')+'</button></article>').join('');
$('#leaders').innerHTML=state.leaders.map((l,i)=>'<div class="row"><span>'+String(i+1).padStart(2,'0')+'</span><strong>'+escapeText(l.name)+'</strong><output>'+l.chips+'</output></div>').join('')||'<p class="muted">The first player to register opens the standings.</p>';
document.querySelectorAll('.pass').forEach(b=>b.textContent=state.me?state.me.chips+' chips':b.classList.contains('primary')?'Get your player pass':'Player pass');enter($('#leaders'))}
function show(html){panel.innerHTML=html;if(!dialog.open){dialog.showModal();enter(dialog)}}
function pass(){if(state.me){show('<div class="kicker">PLAYER PASS</div><h2>'+escapeText(state.me.name)+'</h2><p>'+state.me.chips+' play chips</p>');return}
show('<div class="kicker">ADMISSIONS</div><h2>Player pass</h2><p>Choose a name for the standings. Your pass starts with 500 play chips.</p><label>Player name<input name="name" required autocomplete="off"></label><button class="primary">Claim pass</button>')}
function table(){let t=state.tables[selected],seated=state.me?.seat===selected;
show('<div class="kicker">GAME TABLE · '+t.open+' OPEN</div><h2>'+t.name+'</h2><p>'+t.rule+' Each correct answer earns 25 chips.</p>'+(seated?'<button type="button" data-action="round" class="primary">Start round</button><button type="button" data-action="leave">Leave seat</button>':'<button type="button" class="primary" data-action="join" '+(!t.open?'disabled':'')+'>Join table</button>'))}
function playerNameRoast(value) {
  const name = value.trim();
  if (!name) return 'An invisible byline! Type a player name so the standings can print it.';
  if ([...name].length < 2) return 'One character is doing a solo act. Give it company: use at least 2 characters.';
  if ([...name].length > 24) return 'That byline needs its own page. Trim it to 24 characters or fewer.';
  if (!/^[-\p{L}\p{N} _]+$/u.test(name)) return 'The punctuation is crashing the party. Use letters, numbers, spaces, dashes or underscores.';
  return '';
}
function passSpeech(text, mood) {
  endScene();
  setMood(mood);
  let speaker = panel.querySelector('.pass-pip');
  if (!speaker) {
    speaker = document.createElement('aside');
    speaker.className = 'pass-pip';
    speaker.innerHTML = '<span class="pip-face" aria-hidden="true"></span><div><strong></strong><p class="pass-bubble" id="pass-feedback" role="status"></p></div>';
    speaker.querySelector('.pip-face').innerHTML = face.innerHTML;
    panel.append(speaker);
  }
  speaker.dataset.mood = mood;
  speaker.querySelector('strong').textContent = 'Pip · ' + moodNames[mood];
  speaker.querySelector('p').textContent = text;
}
panel.noValidate = true;
panel.onsubmit = async event => {
  event.preventDefault();
  const input = panel.elements.namedItem('name');
  if (!input) return;
  function reject(message) {
    passSpeech(message, 'smug');
    input.setAttribute('aria-invalid','true');
    input.setAttribute('aria-describedby','pass-feedback');
    input.focus();
  }
  const roast = playerNameRoast(input.value);
  if (roast) { reject(roast); return; }
  const submit = panel.querySelector('.primary');
  if (submit.disabled) return;
  submit.disabled = true;
  try {
    await api('signup',{name:input.value.trim()});
    await refresh();
    selected === null ? pass() : table();
    passSpeech('Clear, memorable, and ready for the standings. Nicely done! Your pass is ready.', 'happy');
  } catch (error) {
    if (error.message === 'That player name is taken.') reject('That byline already has a fan club. Add a number or try another name.');
    else notice(error.message);
  } finally { submit.disabled = false; }
};
dialog.addEventListener('close', () => { if (mood === 'smug') setMood(ledgerMood); });
document.onclick=async e=>{let b=e.target.closest('button');if(!b)return;try{if(b.id==='close'){dialog.close();return}if(!state)await refresh();if(b.matches('.pass')){selected=null;pass();return}if(b.dataset.table!==undefined){selected=Number(b.dataset.table);table();return}
const action=b.dataset.action;if(!action)return;b.disabled=true;
if(action==='join'&&!state.me){pass();return}
if(action==='join'||action==='leave'){await api(action,{seat:selected});await refresh();table();return}
if(action==='round'){round=await api('round',{});show('<div class="kicker">'+state.tables[selected].name+'</div><p>'+state.tables[selected].rule+'</p><p class="prompt">'+round.prompt+'</p>'+round.choices.map(n=>'<button type="button" data-action="answer" value="'+n+'">'+n+'</button>').join(''));return}
if(action==='answer'){const result=await api('answer',{round:round.round,value:Number(b.value)});await refresh();show('<div class="kicker">ROUND RESULT</div><h2>'+result.message+'</h2><p>Player balance · '+result.chips+' chips</p><button type="button" class="primary" data-action="round">Next round</button><button type="button" data-action="leave">Leave seat</button>')}
}catch(err){b.disabled=false;notice(err.message)}};
refresh().catch(()=>notice('Score desk unavailable. Reconnecting…'));setInterval(()=>{if(!document.hidden)refresh().catch(()=>notice('Connection interrupted. Reconnecting…'))},3000);
