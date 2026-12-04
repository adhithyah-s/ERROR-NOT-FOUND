const timeControl=document.querySelector('#time-machine');
const eraNotes={
  '1999':['Hold on, this is loading on dial-up...','Straight from my guestbook:'],
  '2010':['Status update from Pip:','Fresh from my news feed:'],
  '2077':['Holo-feed online.','Transmission from Owl Unit 07:']
};
let eraTurn=0;
function eraLine(text){
  const notes=eraNotes[timeControl.value];
  if(!notes || text==='Fine. You win.')return text;
  return notes[eraTurn++ % notes.length]+' '+text;
}
function setEra(value){
  const era=['1999','2010','2077'].includes(value)?value:'now';
  document.body.classList.remove('era-1999','era-2010','era-2077','era-now');
  document.body.classList.add('era-'+era);
  timeControl.value=era;eraTurn=0;
  const titles={'1999':'Welcome to the Fest Casino Night homepage!','2010':'Web 2.0','2077':'HOLO-FEED / CONNECTED',now:''};
  document.querySelector('#era-sign').textContent=titles[era];
  try{localStorage.setItem('campus-press-era',era)}catch{}
}
let firstEra='now';try{firstEra=localStorage.getItem('campus-press-era')||'now'}catch{}
setEra(firstEra);
timeControl.addEventListener('change',()=>setEra(timeControl.value));
