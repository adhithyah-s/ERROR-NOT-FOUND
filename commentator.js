const commentator = document.querySelector('.commentator');
const bubble = commentator.querySelector('.bubble');
const lines = {
  click: ['That click made the evening edition.', 'A decisive tap. Stop the presses.'],
  bottom: ['You read the fine print. I admire that.', 'End of page. My deadline lives down here.'],
  input: ['A new byline in the making!', 'Spell it your way. I’ll update the style guide.'],
  image: ['Two aces posed for that portrait.', 'The hearts insisted on good lighting.'],
  copy: ['A clipping for your scrapbook?', 'Taking notes? You can have my pencil.'],
  resize: ['New column width, same deadline.', 'Editorial just moved my desk again.']
};
const turns = {};
let last = -Infinity, fade, queueTimer;
const chaseLines = [];
function publish(text) {
  text=eraLine(text);
  last = Date.now();
  bubble.textContent = text;
  bubble.classList.add('visible');
  clearTimeout(fade);
  fade = setTimeout(() => bubble.classList.remove('visible'), 3000);
}
function drain() {
  clearTimeout(queueTimer);
  if (!chaseLines.length) return;
  const wait = 2000 - (Date.now() - last);
  if (wait > 0) { queueTimer = setTimeout(drain, wait); return; }
  publish(chaseLines.shift());
  if (chaseLines.length) queueTimer = setTimeout(drain, 2000);
}
function comment(action) {
  if (commentator.classList.contains('spotlight') || chaseLines.length || Date.now() - last < 2000) return;
  const i = turns[action] || 0;
  publish(moodRemarks[mood][i % 2] + lines[action][i % lines[action].length]);
  turns[action] = i + 1;
}
document.addEventListener('click', e => { if (e.target.closest('button,a')) comment('click'); });
document.addEventListener('input', () => comment('input'));
document.addEventListener('copy', () => comment('copy'));
document.querySelector('.poster').addEventListener('mouseenter', () => comment('image'));
let atBottom = false;
addEventListener('scroll', () => {
  const bottom = innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
  if (bottom && !atBottom) comment('bottom');
  atBottom = bottom;
}, {passive:true});
addEventListener('resize', () => comment('resize'));
const dialogEl = document.querySelector('dialog');
new MutationObserver(() => (dialogEl.open ? dialogEl : document.body).append(commentator))
  .observe(dialogEl,{attributes:true,attributeFilter:['open']});
const mainPass = document.querySelector('.primary.pass');
const track = document.createElement('div');
track.className = 'chase-track';
mainPass.before(track);
track.append(mainPass);
const taunts = ['Breaking: pass flees interview!', 'It wants a better headline.', 'Last dash before press time.', 'Fine. You win.'];
let tries = 0, armed = true;
document.addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse' || tries >= 4 || dialogEl.open || mainPass.matches(':focus-visible')) return;
  const r = mainPass.getBoundingClientRect();
  const near = e.clientX >= r.left-5 && e.clientX <= r.right+5 && e.clientY >= r.top-5 && e.clientY <= r.bottom+5;
  if (!near) { armed = true; return; }
  if (!armed) return;
  endScene();temporaryMood('annoyed');
  chaseLines.push(taunts[tries++]); drain();
  if (tries < 4) {
    const dx = Math.max(0, track.clientWidth-mainPass.offsetWidth);
    mainPass.style.transform = 'translate('+ (tries % 2 ? dx : 0) +'px,'+ (tries % 2 ? mainPass.offsetHeight+7 : 0) +'px)';
    armed = true;
  } else armed = false;
});

const face = commentator.querySelector('.pip-face');
face.innerHTML = '<i class="owl-head"><i class="owl-eye left"></i><i class="owl-eye right"></i><i class="owl-beak"></i></i>';
const moodLabel = document.createElement('span');
moodLabel.className = 'pip-mood';
moodLabel.setAttribute('aria-live','polite');
commentator.querySelector('strong').append(moodLabel);
const moodNames = {smug:'Smug',happy:'Happy',neutral:'Neutral',sad:'Sad', bored:'Bored', missed:'Missed you', annoyed:'Annoyed'};
let mood, idleTimer, returnTimer, wasHidden = document.hidden;
function setMood(next) {
  if(next !== 'happy' && next !== 'smug' && dialog.open && panel.querySelector('.pass-pip[data-mood=smug]')) return;
  if (mood === next) return;
  mood = next;
  commentator.dataset.mood = next;
  moodLabel.textContent = moodNames[next];
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    face.animate([{transform:'translateY(0) rotateY(-18deg)'},{transform:'translateY(-6px) rotateY(18deg)'},{transform:'translateY(0) rotateY(0)'}],{duration:450});
  }
}

const curtain=document.createElement('div');
curtain.className='pip-curtain';
curtain.setAttribute('aria-hidden','true');
const caption=document.createElement('span');
caption.className='pip-caption';
caption.setAttribute('aria-hidden','true');
commentator.append(caption);
let sceneEnd,sceneSpeech,typeTimer;
function endScene(){
  clearTimeout(sceneSpeech);clearTimeout(sceneEnd);clearTimeout(typeTimer);caption.textContent="";
  commentator.classList.remove('spotlight');
  curtain.classList.remove('lit');
  commentator.setAttribute('aria-label','Pip, campus copy editor');
  commentator.style.transform='';
}
function playScene(next,text){
  if(dialog.open && panel.querySelector('.pass-pip')) return;
  text=eraLine(text);
  if(document.querySelector('#interview-room[open],.takeover[open]'))return;
  endScene();
  clearTimeout(queueTimer);chaseLines.length=0;
  clearTimeout(fade);bubble.classList.remove('visible');
  commentator.parentElement.insertBefore(curtain,commentator);
  const rect=commentator.getBoundingClientRect();
  const matrix=getComputedStyle(commentator).transform;
  const pose=matrix==='none'?new DOMMatrix():new DOMMatrix(matrix);
  const dx=innerWidth/2-(rect.left+rect.width/2)+pose.m41;
  const dy=innerHeight/2-(rect.top+rect.height/2)+pose.m42;
  setMood(next);
  curtain.getBoundingClientRect();
  curtain.classList.add('lit');
  commentator.classList.add('spotlight');
  commentator.style.transform='translate('+dx+'px,'+dy+'px) scale(1.24)';
  sceneSpeech=setTimeout(()=>{
    last=Date.now();
    bubble.textContent=text;
    commentator.setAttribute('aria-label','Pip, '+moodNames[next]+'. '+text);
    let count=matchMedia('(prefers-reduced-motion: reduce)').matches ? text.length : 0;
    function typeNext(){
      caption.textContent=text.slice(0,++count);
      if(count<text.length) typeTimer=setTimeout(typeNext,28);
      else sceneEnd=setTimeout(endScene,2400);
    }
    typeNext();
  },Math.max(480,2000-(Date.now()-last)));
}

function activity() {
  if (document.hidden || document.querySelector('.takeover[open]')) return;
  clearTimeout(idleTimer);
  if (mood === 'bored' && !commentator.classList.contains('spotlight') && !returnTimer) returnTimer = setTimeout(() => {
    returnTimer = null;
    if (mood === 'bored') setMood(ledgerMood);
  },900);
  idleTimer = setTimeout(() => {
    playScene('bored','Fifteen seconds of silence. Shall I interview the furniture? Hover over the cards!');
  },15000);
}
function temporaryMood(next) {
  clearTimeout(returnTimer);
  setMood(next);
  returnTimer = setTimeout(() => {returnTimer = null; if (mood === next) setMood(ledgerMood);},6500);
  activity();
}
for (const event of ['pointermove','pointerdown','keydown','input','copy','click']) document.addEventListener(event,activity,{passive:true});
addEventListener('scroll',activity,{passive:true});
addEventListener('resize',activity);
document.addEventListener('visibilitychange',() => {
  if (document.hidden) {
    endScene();wasHidden=true;clearTimeout(idleTimer);clearTimeout(returnTimer);returnTimer=null;
    clearTimeout(queueTimer);chaseLines.length=0;return;
  }
  if (wasHidden) {
    wasHidden=false;temporaryMood('missed');
    playScene('missed','There you are! I saved your spot on the front page.');
  }
});
const moodRemarks = {
  smug:['From the admissions desk: ', 'One little edit. '],
  neutral:['From the desk: ', 'Duly noted. '],
  sad:['Taking notes for a better edition. ', 'We can improve. '],
  happy:['Love that! ', 'Front-page news! '],
  bored:['At last, a development. ', 'Stop the presses. Something happened. '],
  missed:['Glad you came back! ', 'Much better with you here. '],
  annoyed:['I have a deadline, you know. ', 'My feathers are still ruffled. ']
};
setMood(ledgerMood);
activity();

publish('Pip here! Hover over the playing cards for my take.');
