(() => {
  const questions = [
  [
    "Pip, you're on the door. A fresher asks, 'How much does it cost to play?' What do you tell them?",
    "Keep your wallet for the canteen. Pick a player name and the house gives you 500 play chips.",
    "Entry is free. Sign up to get 500 play chips.",
    "I'll check the price tag on the chips."
  ],
  [
    "A player wants to try Make Twenty-One. You've got one example before their turn. Go.",
    "The cards show 3, 5 and 6. That's 14. Seven gets us to 21. Your turn to be the dealer's calculator.",
    "Add the three cards and choose the number that brings the total to 21.",
    "Pick 21 every time. It's right there in the name."
  ],
  [
    "All six seats at Suit Counter are taken. A group asks you to squeeze in one more. Your move?",
    "Six seats, six players. Let's check the live board and get your friend playing at an open table.",
    "Explain the capacity and show the group which tables have seats.",
    "Turn the seat counter sideways. Maybe the six will roll into a nine."
  ],
  [
    "I'm a first-time player at Sequence Club. The table shows 4, 7, 10, 13. How would you teach me?",
    "Follow the footsteps: plus three each time. One more step from 13 lands on 16.",
    "Look for the gap between neighbouring numbers, then apply it once more.",
    "Pick the biggest option. It clearly trained harder."
  ],
  [
    "At Suit Counter, a player counts every red card. How do you correct them without spoiling the round?",
    "Red is the dress code. Hearts are the guest list. Try counting just that shape.",
    "Point out that diamonds are red too and ask them to count only the hearts.",
    "Ask the diamonds to leave the screen until the round is over."
  ],
  [
    "A player asks if a wrong answer will wipe out their chips. What do you say before they play?",
    "Your 500 chips can breathe easy. A correct answer adds 25; a miss leaves your balance alone.",
    "Explain that a correct answer earns 25 chips and a wrong answer earns zero.",
    "Tell them the chips go into hiding until next semester."
  ],
  [
    "Someone scored a correct answer and says the leaderboard hasn't moved. How do you handle it?",
    "Check the receipt before calling a recount: confirm their new balance, then give the board one refresh cycle.",
    "Check the round result and allow a few seconds for the standings to update.",
    "Announce a new champion now and count the chips after the applause."
  ],
  [
    "A player finishes their round and walks away. Someone else wants that seat. What do you ask the first player to do?",
    "Take your chips, leave the chair. Tap Leave seat so the next player can join.",
    "Ask them to use Leave seat and check that the availability count updates.",
    "Put the chair on the leaderboard and see who wins it."
  ]
];
  const root=document.querySelector('#interview-room');
  const area=root.querySelector('.interview-body');
  const record=document.querySelector('#interview-record');
  const launch=document.querySelector('#interview-start');
  let wins=0, losses=0;
  try { const r=JSON.parse(localStorage.getItem('press-interview-record')||'{}');wins=Number(r.wins)||0;losses=Number(r.losses)||0; } catch {}
  function showRecord(){
    record.textContent=wins+' hired / '+losses+' passed';
    commentator.classList.toggle('employee',wins>0);
  }
  function shuffle(list){
    const result=[...list];
    for(let i=result.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[result[i],result[j]]=[result[j],result[i]]}
    return result;
  }
  let confidence, patience, streak, deck, index, phase, timer, deadline;
  const find=s=>area.querySelector(s);
  const candidateMood=()=>confidence>60?'Confident':confidence>30?'Nervous':'Panicking';
  function meters(){
    for(const [id,value] of [['confidence',confidence],['patience',patience]]){
      find('#'+id).value=value;find('#'+id+'-value').textContent=value;
    }
    find('.candidate').dataset.expression=candidateMood();
    find('.candidate small').textContent=candidateMood();
  }
  function finish(){
    clearInterval(timer);phase='finished';
    const hired=patience===0;
    if(hired)wins++;else losses++;
    try{localStorage.setItem('press-interview-record',JSON.stringify({wins,losses}))}catch{}
    showRecord();
    area.innerHTML='<div class="kicker">THE COPPER ACE / DEALER TRIAL</div><h2 tabindex="-1">'+(hired?"YOU’RE HIRED!":"We’ll get back to you…")+'</h2><p>'+(hired?'Quill slides Pip the dealer chip. Pip earned the Employee of the Month badge.':'Quill gathers the cards. A fresh dealer trial is one shuffle away.')+'</p><button class="primary" data-duel="rematch">Rematch</button>';
    find('h2').focus();
  }
  function answer(kind){
    if(phase!=='reply')return;
    if(Date.now()>=deadline)kind='timeout';
    clearInterval(timer);phase='reaction';
    streak=kind==='witty'?streak+1:0;
    const combo=streak===3;
    if(combo)streak=0;
    const hit=kind==='witty'||kind==='safe'?'patience':'confidence';
    const damage=kind==='witty'?(combo?50:25):kind==='safe'?10:20;
    if(hit==='patience')patience=Math.max(0,patience-damage);else confidence=Math.max(0,confidence-damage);
    meters();
    const bar=find('#'+hit);
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches)bar.animate([{transform:'translateX(0)'},{transform:'translateX(-6px)'},{transform:'translateX(5px)'},{transform:'translateX(0)'}],{duration:320});
    const riposte={witty:'Clean deal. I would trust you with a full table.',safe:'Fair call. Let us see how you handle the next hand.',cringe:"That rule is wild, even for a joker.",timeout:'Clock is out. The table needs a call.'};
    find('.choices').replaceChildren();
    find('.duel-clock').textContent=combo?'Three witty replies! Double damage.':kind==='timeout'?'Time ran out':kind+' reply';
    find('.feedback').textContent='Quill: “'+riposte[kind]+'” '+hit+' −'+damage+'.';
    const next=document.createElement('button');next.dataset.duel='next';next.textContent=patience===0||confidence===0?'See decision':'Next question';
    find('.choices').append(next);next.focus();
    if(!patience||!confidence)timer=setTimeout(finish,1800);
  }
  function ask(){
    clearInterval(timer);
    if(!patience||!confidence){finish();return}
    if(index===deck.length){deck=shuffle(questions);index=0}
    const [prompt,...replies]=deck[index++];
    phase='typing';find('.choices').replaceChildren();find('.feedback').textContent='';
    const question=find('.question');question.textContent='';question.focus();
    find('.duel-clock').textContent='Quill is asking…';
    function ready(){
      clearInterval(timer);question.textContent=prompt;phase='reply';deadline=Date.now()+10000;
      for(const choice of shuffle(replies.map((text,i)=>({text,kind:['witty','safe','cringe'][i]})))){
        const b=document.createElement('button');b.dataset.duel=choice.kind;b.textContent=choice.text;find('.choices').append(b);
      }
      function tick(){const ms=deadline-Date.now();find('.duel-clock').textContent=Math.max(0,Math.ceil(ms/1000))+' seconds to reply';if(ms<=0)answer('timeout')}
      tick();timer=setInterval(tick,100);
    }
    if(matchMedia('(prefers-reduced-motion: reduce)').matches){ready();return}
    let chars=0;timer=setInterval(()=>{question.textContent=prompt.slice(0,++chars);if(chars>=prompt.length)ready()},22);
  }
  function start(){
    clearInterval(timer);confidence=100;patience=100;streak=0;deck=shuffle(questions);index=0;
    area.innerHTML='<div class="duel-meters">'+['confidence','patience'].map(id=>'<label>'+id+' <b id="'+id+'-value"></b><progress id="'+id+'" max="100"></progress></label>').join('')+'</div><div class="cast"><span class="candidate"><span class="pip-face"></span><span>Pip &middot; Trainee dealer<small></small></span></span><span><b class="quill" aria-hidden="true"><i class="quill-spines"></i><i class="quill-face"><i class="quill-eye"></i></i></b>Quill &middot; Head dealer</span></div><div class="deal-card"><p class="question" tabindex="-1"></p><p class="duel-clock"></p></div><div class="choices"></div><p class="feedback" role="status"></p>';
    find('.candidate .pip-face').innerHTML=face.innerHTML;
    meters();ask();
  }
  launch.addEventListener('click',()=>{endScene();root.showModal();start()});
  root.addEventListener('click',e=>{
    const action=e.target.closest('[data-duel]')?.dataset.duel;
    if(action==='exit')root.close();
    else if(action==='rematch'&&phase==='finished')start();
    else if(action==='next'&&phase==='reaction')ask();
    else if(['witty','safe','cringe'].includes(action))answer(action);
  });
  root.addEventListener('close',()=>{clearInterval(timer);phase='closed';activity();launch.focus()});
  showRecord();
})();
