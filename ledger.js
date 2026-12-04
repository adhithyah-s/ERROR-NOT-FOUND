const ledgerRows = `III;1796235900;aHR0cHM6Ly9waWNzdW0ucGhvdG9zL3NlZWQvc25zLW93bC8xMjA=;Used it at 2 AM. It judged me silently. Still useful.
IV;1795870800;aHR0cHM6Ly9waWNzdW0ucGhvdG9zL3NlZWQvc25zLW1vbS8xMjA=;My mom found this site. Now she uses it more than me.
V;1796262600;aHR0cHM6Ly9waWNzdW0ucGhvdG9zL3NlZWQvc25zLWJvc3MvMTIw;Found what I needed faster than my excuses.
II;1795967100;aHR0cHM6Ly9waWNzdW0ucGhvdG9zL3NlZWQvc25zLXNwaW4vMTIw;.won sdneirf tseb era I dna rennips gnidaol ehT
V;1796112600;aHR0cHM6Ly9waWNzdW0ucGhvdG9zL3NlZWQvc25zLWVuZW15LzEyMA==;Recommended it to my enemies. Now they're productive.`;
const reactions = {
  1796235900: "Judging? Those are just my night-shift eyes.",
  1795870800: "Two generations at one table. Save your mum a seat.",
  1796262600: "Finally, a scoop that beat the excuse to print.",
  1795967100: "Even a spinning wheel owes you an ending. Fair call.",
  1796112600: "Turning rivals into regulars? Quill wants your secret."
};
const ledgerReviews=ledgerRows.split('\n').map(line=>{
  const [roman,seconds,encoded,raw]=line.split(';');
  const comment=seconds==='1795967100' ? [...raw].reverse().join('') : raw;
  return {stars:['','I','II','III','IV','V'].indexOf(roman),seconds:Number(seconds),photo:atob(encoded),comment};
}).sort((a,b)=>b.seconds-a.seconds);
const ledgerAverage=ledgerReviews.reduce((sum,r)=>sum+r.stars,0)/ledgerReviews.length;
const moodForRating=value=>value>=4?'happy':value>=3?'neutral':'sad';
const ledgerMood=moodForRating(ledgerAverage);
const ledgerDate=new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',day:'numeric',month:'short',year:'numeric',hour:'numeric',minute:'2-digit',hour12:true});
const reviewList=document.querySelector('#review-list');
document.querySelector('#ledger-average').textContent=ledgerAverage.toFixed(1)+' / 5';
document.querySelector('#ledger-meter').value=ledgerAverage;
document.querySelector('#ledger-summary').textContent=ledgerReviews.length+' reviews · Pip feels '+ledgerMood;
const bundledReviewPhotos = {};
function displayReviewPhoto(img,url){
  img.loading='eager';
  img.referrerPolicy='no-referrer';
  const retry=document.createElement('button');
  retry.type='button';retry.textContent='Retry photo';retry.hidden=true;
  Object.assign(retry.style,{position:'absolute',inset:'0',font:'11px sans-serif',padding:'2px',border:0});
  img.parentElement.append(retry);
  const load=()=>{retry.hidden=true;img.hidden=false;img.src=bundledReviewPhotos[url]||url};
  img.onerror=()=>{img.hidden=true;retry.hidden=false};
  retry.onclick=load;
  window.addEventListener('online',()=>{if(retry.hidden===false)load()});
  load();
}
for(const review of ledgerReviews){
  const card=document.createElement('article');
  card.innerHTML='<div class="reader-photo"><span aria-hidden="true">&#9824;</span><img alt="Reader profile photo" loading="lazy"></div><div class="review-copy"><div class="review-rating"></div><time></time><blockquote></blockquote><p class="pip-review"></p></div>';
  const img=card.querySelector('img');
  displayReviewPhoto(img,review.photo);
  const stars=card.querySelector('.review-rating');
  stars.textContent='\u2605'.repeat(review.stars)+'\u2606'.repeat(5-review.stars);
  stars.setAttribute('aria-label',review.stars+' out of 5 stars');
  const date=new Date(review.seconds*1000),time=card.querySelector('time');
  time.dateTime=date.toISOString();time.textContent=ledgerDate.format(date)+' IST';
  card.querySelector('blockquote').textContent=review.comment;
  card.querySelector('.pip-review').textContent='Pip: '+reactions[review.seconds];
  reviewList.append(card);
}
