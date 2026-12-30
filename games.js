const $=s=>document.querySelector(s), box=$('#game'), info=$('#info');
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const list=s=>s.split(',').map(x=>x.split(':'));
const words=list('🍎:Apple,⚽:Ball,🐱:Cat,🐶:Dog,🥚:Egg,🐟:Fish,🍇:Grapes,🏠:House,🍦:Ice cream,🧃:Juice,🪁:Kite,🦁:Lion,🌙:Moon,👃:Nose,🍊:Orange,🐷:Pig,👑:Queen,🌈:Rainbow,⭐:Star,🌳:Tree,☂️:Umbrella,🎻:Violin,🐋:Whale,🦓:Zebra');
let current=null;
function el(tag,cls,text){const e=document.createElement(tag);e.className=cls;e.textContent=text;return e}

/* Multiple choice. Each question: [prompt, correct answer, wrong answers, fact] */
function quiz(qs){
 let i=0,score=0;const me=current={};
 (function show(){
  if(me!==current)return;
  box.replaceChildren();
  if(i===qs.length){info.textContent='';box.append(el('p','q','🏆'),el('h2','',`You scored ${score} of ${qs.length}!`));return}
  const [p,a,wrong,fact]=qs[i];info.textContent=`Question ${i+1} of ${qs.length} · ⭐ ${score}`;
  const opts=el('div','opts','');let done=false;
  shuffle([a,...wrong]).forEach(o=>{const b=el('button','tile',o);b.onclick=()=>{
   if(done)return;done=true;
   if(o===a){score++;b.classList.add('good')}else{b.classList.add('bad');[...opts.children].find(c=>c.textContent===a).classList.add('good')}
   info.textContent=(o===a?'🎉 Correct! ':'The answer is '+a+'. ')+(fact||'');
   const n=el('button','btn','Next ➡');n.id='next';n.onclick=()=>{i++;show()};box.append(n);
  };opts.append(b)});
  box.append(el('p','q',p),opts);
 })();
}
/* Pairs: memory (hidden) or word match (visible) */
function pairs(items,hidden){
 current={};const me=current;let first=null,busy=false,left=items.length,moves=0;
 const board=el('div','board','');box.replaceChildren(board);info.textContent='Find the matching pairs!';
 shuffle(items.flatMap(([a,b],k)=>[[a,k],[b,k]])).forEach(([text,k])=>{
  const b=el('button','tile',hidden?'❓':text);b.dataset.k=k;b.setAttribute('aria-label',hidden?'Hidden card':text);
  b.onclick=()=>{
   if(busy||b===first||b.classList.contains('good'))return;
   b.textContent=text;b.setAttribute('aria-label',text);b.classList.add('sel');
   if(!first){first=b;return}
   const a=first;first=null;moves++;busy=true;
   const same=a.dataset.k===b.dataset.k;
   if(same){a.className=b.className='tile good';busy=false;if(!--left)info.textContent=`🏆 All matched in ${moves} tries!`}
   else setTimeout(()=>{if(me!==current)return;[a,b].forEach(c=>{c.className='tile';if(hidden){c.textContent='❓';c.setAttribute('aria-label','Hidden card')}});busy=false},800);
  };board.append(b);
 });
}
/* Sliding puzzle: shuffled with legal moves, so always solvable */
function puzzle(){
 current={};let t=[1,2,3,4,5,6,7,8,0],moves=0,solved=false;
 const near=e=>[e-3,e+3,e%3?e-1:-1,e%3<2?e+1:-1].filter(n=>n>=0&&n<9);
 const swap=i=>{const e=t.indexOf(0);[t[e],t[i]]=[t[i],t[e]]};
 do{for(let i=0;i<60;i++){const n=near(t.indexOf(0));swap(n[Math.floor(Math.random()*n.length)])}}while(t.join('')==='123456780');
 (function draw(){
  const board=el('div','board three','');
  t.forEach((v,i)=>{const b=el('button','tile'+(v?'':' blank'),v||'');b.onclick=()=>{
   if(solved||!near(t.indexOf(0)).includes(i))return;
   swap(i);moves++;solved=t.join('')==='123456780';draw();
  };board.append(b)});
  box.replaceChildren(board);info.textContent=solved?`🏆 Solved in ${moves} moves!`:`Moves: ${moves}. Tap a tile next to the gap.`;
 })();
}
const others=(all,a,n)=>shuffle(all.filter(x=>x!==a)).slice(0,n);
const some=(a,n)=>shuffle(a).slice(0,n);
const games={
 alphabet:['Alphabet Fun',()=>quiz(some(words,10).map(([e,w])=>[e,w[0],others([...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'],w[0],3),`${w[0]} is for ${w}.`]))],
 vocab:['Picture Words',()=>quiz(some(words,10).map(([e,w])=>[e,w,others(words.map(x=>x[1]),w,3)]))],
 match:['Word Match',()=>pairs(some(words,6),false)],
 memory:['Memory Cards',()=>pairs(some(words,6).map(([e])=>[e,e]),true)],
 puzzle:['Sliding Puzzle',puzzle],
 logic:['What Comes Next?',()=>quiz(some([
  ['🔴🔵🔴🔵 ?','🔴',['🔵','🟢','🟡']],['⭐🌙⭐🌙 ?','⭐',['🌙','☀️','☁️']],['2, 4, 6, 8, ?','10',['9','12','7']],['🐱🐱🐶🐱🐱 ?','🐶',['🐱','🐭','🐰']],['A, B, C, D, ?','E',['F','A','G']],['10, 9, 8, 7, ?','6',['5','8','11']],['🟩🟨🟥🟩🟨 ?','🟥',['🟩','🟨','🟦']],['1, 2, 4, 8, ?','16',['10','12','9']],['Which does not belong?','🚗',['🍎','🍌','🍇']],['Bird is to nest as bee is to?','Hive',['Web','Den','Pond']]],8))],
 quiz:['Science Quiz',()=>quiz(some(list('Which planet do we live on?:Earth:Mars:Venus:Jupiter,What do plants need to make food?:Sunlight:Sand:Plastic:Darkness,What does water turn into when it freezes?:Ice:Steam:Smoke:Oil,Which animal lays eggs?:Hen:Cat:Dog:Cow,Which body part pumps blood?:Heart:Lungs:Stomach:Brain,What do we breathe in to stay alive?:Oxygen:Helium:Smoke:Steam,What gives Earth daylight?:The Sun:The Moon:Mars:Clouds,How many legs does an insect have?:6:4:8:10,Which part of a plant takes in water?:Roots:Flower:Fruit:Seed,What does a caterpillar become?:Butterfly:Frog:Spider:Bee'),8).map(([p,a,...x])=>[p,a,x]))],
 living:['Living or Not?',()=>quiz(some(list('🌳 Tree:1,🪨 Rock:0,🐕 Dog:1,🚲 Bicycle:0,🌻 Sunflower:1,🥄 Spoon:0,🐠 Fish:1,📱 Phone:0,🍄 Mushroom:1,🧸 Teddy bear:0'),8).map(([p,l])=>[p,l==='1'?'Living':'Non-living',[l==='1'?'Non-living':'Living'],l==='1'?'Living things grow.':'It does not grow by itself.']))]
};
const id=new URLSearchParams(location.search).get('g'), game=games[id];
if(game){$('#title').textContent=game[0];document.title=game[0]+' | Kids Learning Hub';$('#again').onclick=game[1];game[1]()}
else{info.textContent='Choose a game from the menu above.';$('#again').hidden=true}
