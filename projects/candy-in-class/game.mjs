import {Lesson} from './model.mjs?v=even-feints-1';
const $=id=>document.getElementById(id), game=new Lesson(), canvas=$('classroom'), ctx=canvas.getContext('2d');
let sound=false,audio,last=0,clock=0,lastPhase='',lastMode='',lastHint='',lastTalk=0;const inputs=new Set();
let turn=0;
const lines=['Today’s topic: the fascinating history of…','Now, if we look at page one hundred and twelve…','This will definitely be on the test.','And that brings us to another very important point…','Please write this down. All of it.'];
function tone(freq=440,duration=.1,type='sine',volume=.03){if(!sound)return;try{audio??=new AudioContext();audio.resume();const o=audio.createOscillator(),g=audio.createGain();o.type=type;o.frequency.value=freq;g.gain.setValueAtTime(volume,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+duration);o.connect(g).connect(audio.destination);o.start();o.stop(audio.currentTime+duration);}catch{}}
function release(){inputs.clear();game.hold(false);}
$('sound').onclick=()=>{sound=!sound;$('sound').textContent=sound?'Sound on':'Sound off';$('sound').setAttribute('aria-pressed',sound);tone();};
$('start').onclick=()=>{release();if(game.mode==='paused')game.resume();else {game.start();turn=0;}last=performance.now();tone(600,.15);renderUI();};
function pause(){release();game.pause();renderUI();}
$('pause').onclick=pause;
const chew=$('chew');
chew.addEventListener('pointerdown',e=>{if(e.button!==0||game.mode!=='playing')return;e.preventDefault();chew.setPointerCapture(e.pointerId);inputs.add('pointer');game.hold(true);renderUI();});
for(const ev of ['pointerup','pointercancel','lostpointercapture'])chew.addEventListener(ev,()=>{inputs.delete('pointer');game.hold(inputs.size>0);renderUI();});
chew.addEventListener('contextmenu',e=>e.preventDefault());
window.addEventListener('keydown',e=>{if(e.code==='Space' && game.mode==='playing'){e.preventDefault();inputs.add('keyboard');game.hold(true);}if(e.repeat)return;if(e.code==='KeyP'){if(game.mode==='paused'){game.resume();renderUI();}else pause();}});
window.addEventListener('keyup',e=>{if(e.code==='Space'){inputs.delete('keyboard');game.hold(inputs.size>0);renderUI();}});
window.addEventListener('blur',pause);document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
function renderUI(){
 const active=game.mode==='playing',chewing=active&&game.held&&game.candy==='mouth';
 $('energyText').textContent=Math.ceil(game.energy)+'%';$('energyFill').style.width=game.energy+'%';$('energyFill').style.background=game.energy<25?'#ce755d':'#75a784';$('energyMeter').setAttribute('aria-valuenow',Math.ceil(game.energy));
 const danger=active&&(game.phase==='alert'||game.phase==='watching');
 document.querySelector('.game').dataset.phase=active?game.phase:game.mode;
 document.querySelector('.game').classList.toggle('turbo',game.turbo);
 $('turboStatus').textContent=game.turbo?'⚡ TURBO ×5':`Turbo ${Math.min(6,game.streak).toFixed(1)} / 6s`;
 $('turboFill').style.width=Math.min(100,game.streak/6*100)+'%';
 $('safety').textContent=!active?'Watch the teacher. Time your bites.':game.phase==='alert'?'! About to check — let go NOW!':game.phase==='warning'?'↻ Halfway… a feint or a check?':game.phase==='watching'?'◉ Eyes on you. Don’t chew!':'✦ Looking away. You can chew!';
 $('chewTitle').textContent=danger?'Let go!':game.turbo?'⚡ TURBO ×5':game.held?(chewing?'Yum! Keep holding…':'Getting a candy…'):'Hold to eat';
 $('chewHelp').textContent=danger?'Wait until the teacher looks away':'Release to stop · hold SPACE';
 const seconds=Math.ceil(60-game.elapsed);$('time').textContent=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
 $('pause').disabled=!active;chew.disabled=!active;chew.classList.toggle('chewing',active&&game.held);
 const progress=game.candy==='hand'?(.7-game.actionLeft)/3.8:game.candy==='lifting'?(1.4-game.actionLeft)/3.8:game.candy==='mouth'?(3.8-game.chewsLeft)/3.8:0;
 chew.style.setProperty('--progress',`${progress*360}deg`);
 $('count').textContent=game.eaten+' candies finished';$('drowsy').style.opacity=Math.max(0,(35-game.energy)/50);
 let hint=!active?'One button. Keep your candy a secret.':danger?'Release and wait for the teacher to look away.':game.phase==='warning'?'Could be a feint. Watch for the red warning!':game.held?'Keep holding to enjoy the next candy, too.':'Hold to grab, eat & chew. Release to stop.';
 if(hint!==lastHint){$('hint').textContent=hint;lastHint=hint;}
 const phase=active?game.phase:game.mode;
 if(phase!==lastPhase){lastPhase=phase;const el=$('teacherStatus');el.className='teacher-status '+(active?game.phase:'');el.textContent=active?({teaching:'✎ Writing on the board',warning:'↻ Turning halfway — be ready!',alert:'! About to check — let go!',watching:'● Teacher is watching. Don’t chew!'})[game.phase]:({ready:'Lesson hasn’t started',paused:'Lesson paused',won:'Class dismissed!',lost:'Lesson over'})[game.mode];if(game.phase==='warning'&&active)tone(520,.2,'triangle');if(game.phase==='alert'&&active)tone(980,.25,'square',.02);}
 $('speech').textContent=game.phase==='alert'?'“Wait a second!”':game.phase==='watching'?'“Everyone paying attention?”':game.phase==='warning'?'“Hmm… did I hear something?”':lines[Math.floor(game.elapsed/7)%lines.length];
 $('cover').hidden=active;
 if(game.mode!==lastMode){lastMode=game.mode;if(!active)release();const mode=game.mode;$('instructions').hidden=mode!=='ready';$('modalFine').textContent=mode==='ready'?'Survive until the bell. Don’t fall asleep or get caught.':`${Math.floor(game.elapsed)} seconds survived · ${game.eaten} candies finished`;
 if(mode==='paused'){$('sticker').textContent='TAKE A BREATHER';$('modalTitle').textContent='Lesson paused.';$('modalText').textContent='Your candy and your seat are right where you left them.';$('start').textContent='Back to class →';}
 if(mode==='lost'){$('sticker').textContent=game.reason==='caught'?'BUSTED!':'Z Z Z…';$('modalTitle').textContent=game.reason==='caught'?'Caught chewing!':'You fell asleep!';$('modalText').textContent=game.reason==='caught'?'The teacher spotted your moving mouth. Release the chew button as soon as the red ‘About to check’ warning appears.':'That lecture was a little too relaxing. Chew candy while the teacher is facing the board to refill your energy.';$('start').textContent='Try another lesson →';tone(180,.4,'triangle');}
 if(mode==='won'){$('sticker').textContent='RING RING!';$('modalTitle').textContent='Class dismissed!';$('modalText').textContent='Awake, unnoticed, and a little more sugary. You made it through the entire lesson!';$('start').textContent='Play again →';tone(880,.6);}
 if(mode!=='ready'&&!active)$('start').focus({preventScroll:true});
 }
}
// Original canvas illustration: warm paper, chalkboard, and a very watchful teacher.
function rect(x,y,w,h,c,r=0){ctx.fillStyle=c;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();}
function ellipse(x,y,rx,ry,c){ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill();}
function line(points,c,w=2){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.lineCap='round';ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.stroke();}
function text(t,x,y,size,color,font='sans-serif'){ctx.fillStyle=color;ctx.font=`${size}px ${font}`;ctx.fillText(t,x,y);}
function polygon(points,color){ctx.fillStyle=color;ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill();}
function candyAt(x,y,scale=1){ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);polygon([[-18,-9],[-7,-4],[-7,5],[-18,9],[-15,0]],'#eb8e8c');polygon([[18,-9],[7,-4],[7,5],[18,9],[15,0]],'#eb8e8c');rect(-10,-9,20,18,'#e77979',5);rect(-3,-9,6,18,'#ffe1a0',2);ctx.restore();}
function desk(x,y,s,t,index){ctx.save();ctx.translate(x,y);ctx.scale(s,s);ellipse(0,58,76,12,'#53645219');line([[-65,10],[-65,71]],'#7e826e',6);line([[65,10],[65,71]],'#7e826e',6);polygon([[-71,-15],[58,-15],[78,9],[-83,9]],'#d8b581');rect(-83,9,161,9,'#b28d61',3);rect(-35,-10,50,19,'#fbf1d5',2);line([[-12,-10],[-10,9]],'#d6c5a3',1);
 const bob=Math.sin(t*1.6+index*2)*1.5;ctx.translate(0,bob);const shirt=['#8d9bba','#ba8d7c','#a1ae77','#809c99'][index%4];rect(-30,13,60,57,shirt,15);ellipse(0,2,24,27,['#e2b18b','#bd8763','#edc6a0'][index%3]);ellipse(0,-6,26,25,['#594b41','#3f3f3b','#87674b'][index%3]);if(index%3===0)ellipse(20,10,11,16,'#594b41');line([[-22,30],[-42,10],[-45,0]],shirt,11);ellipse(-45,0,6,5,'#e2b18b');rect(-36,49,72,13,'#a88d6c',4);line([[-28,61],[-28,83]],'#827f69',5);line([[28,61],[28,83]],'#827f69',5);ctx.restore();}
function teacher(t){ctx.save();ctx.translate(582,132);ctx.scale(.67,.67);const f=turn;
 ellipse(0,153,44,8,'#283c3920');rect(-24,88,18,62,'#454c46',4);rect(8,88,18,62,'#454c46',4);rect(-29,144,25,10,'#353d38',4);rect(7,144,25,10,'#353d38',4);rect(-36,12,72,85,'#c29169',14);rect(-8,0,16,20,'#e9b58d',4);
 const write=Math.sin(t*4)*7*(1-f);line([[-30,30],[-49-10*(1-f),24-35*(1-f)],[-42-25*(1-f),40-80*(1-f)+write]],'#c29169',13);ellipse(-42-25*(1-f),40-80*(1-f)+write,7,8,'#efbf94');if(f<.8)line([[-68,-44+write],[-70,-55+write]],'#fff6d9',3);line([[30,28],[44,64],[30,76]],'#c29169',13);ellipse(29,77,7,7,'#efbf94');
 ctx.save();ctx.translate(0,-20);ctx.scale(.7+.3*Math.abs(1-2*f),1);ellipse(0,0,33,39,'#efbf94');ellipse(0,-25,34,20,'#625344');if(f>.25&&f<.75){ellipse(-12,-7,23,33,'#625344');ellipse(14,2,15,29,'#efbf94');polygon([[25,-3],[37,6],[25,10]],'#efbf94');ellipse(23,-2,2.8,3,'#353e35');line([[19,20],[27,20]],'#8d5946',2);line([[14,-10],[28,-10],[28,5],[15,5]],'#514b3f',2);}else if(f<.5){ellipse(-f*18,-4,33,36,'#625344');ellipse(0,20,17,12,'#53483e');}else{ellipse(-27,-10,8,20,'#625344');ctx.strokeStyle='#514b3f';ctx.lineWidth=2;ctx.strokeRect(-25,-8,21,15);ctx.strokeRect(4,-8,21,15);line([[-4,-3],[4,-3]],'#514b3f');ellipse(-14,0,2.8,3.2,'#353e35');ellipse(14,0,2.8,3.2,'#353e35');if(game.phase==='watching')line([[-5,19],[6,19]],'#8d5946',2);else ellipse(0,19,4,2+Math.abs(Math.sin(t*7))*3,'#8d5946');}ctx.restore();
 if(game.phase==='warning')text('?',42,-46,30,'#b37330','Georgia');if(game.phase==='alert'||game.phase==='watching'){text('!',42,-46,30,'#b15142','Georgia');line([[-50,-28],[-62,-33]],'#bb7056',2);line([[50,-28],[62,-33]],'#bb7056',2);}ctx.restore();}
function draw(t){
 const mobile=canvas.clientWidth<650,W=mobile?700:1000,H=mobile?850:700;if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H;}
 ctx.clearRect(0,0,W,H);rect(0,0,W,H,'#e7e5ce');
 // A wide establishing view: the board at the front, four rows before your seat.
 ctx.save();ctx.scale(mobile?.7:1,mobile?.84:1);rect(0,0,1000,220,'#e7e5ce');rect(0,218,1000,482,'#cbd1b5');rect(0,216,1000,7,'#a7b69a');
 for(let i=0;i<7;i++)line([[500+(i-3)*100,222],[(i-3)*280+500,700]],'#afbd9e55',2);for(const y of [267,324,397,478,583])line([[0,y],[1000,y]],'#afbd9e55',2);
 for(const x of [30,161]){rect(x,27,112,161,'#f9f1d9',4);rect(x+7,34,98,147,'#c4dfe0');ellipse(x+30,68,22,9,'#eef3df');ellipse(x+76,126,28,11,'#e3eddd');rect(x+52,34,5,147,'#faf5dd');rect(x+7,104,98,5,'#faf5dd');rect(x-5,185,122,8,'#c8b68c',2);}
 polygon([[35,194],[270,194],[474,460],[0,460]],'#f9edba32');rect(330,22,385,171,'#b4976e',4);rect(339,31,367,152,'#355e4f');text('HISTORY • CHAPTER 08',357,55,10,'#c1d0b7');text('A very important lesson',357,86,18,'#e0e5ca','Georgia');text('1. The beginning',358,116,12,'#bbcdb2','Georgia');text('2. Many, many years later…',358,139,12,'#bbcdb2','Georgia');rect(330,185,385,8,'#927650',2);
 ellipse(806,69,29,29,'#a99975');ellipse(806,69,24,24,'#fff7e0');line([[806,52],[806,69],[817,73]],'#66725b',2);rect(863,110,90,63,'#c4af87',3);rect(870,117,76,48,'#f9efcf');text('BE KIND.',878,137,11,'#817453');text('BE CURIOUS.',878,154,9,'#817453');teacher(t);
 const rows=[{y:246,s:.48,x:[245,412,667,834]},{y:304,s:.61,x:[206,395,688,880]},{y:376,s:.77,x:[155,367,720,935]},{y:457,s:.91,x:[85,325,760,1005]}];
 let index=0;for(const row of rows)for(const x of row.x)desk(x,row.y,row.s,t,index++);
 // Back-of-room boundary separates the nearest desk from the rows ahead.
 ctx.restore();
 const ox=mobile?-115:0,oy=mobile?160:0;ctx.save();ctx.translate(ox,oy);
 // The player sits behind this desk, in the back row. Side cutaway exposes the stash.
 ellipse(554,665,221,22,'#4c604126');rect(677,545,77,89,'#9c7955',10);line([[689,626],[681,676]],'#72664e',9);line([[737,626],[749,676]],'#72664e',9);
 rect(601,596,37,67,'#48657a',9);rect(650,594,36,68,'#48657a',9);rect(591,650,51,18,'#efe6c9',8);rect(647,650,49,18,'#efe6c9',8);
 const chewing=game.mode==='playing'&&game.held&&game.candy==='mouth';const nod=game.energy<30?Math.sin(t*1.7)*6+5:Math.sin(game.animationTime*2)*1.5;const ch=chewing?Math.sin(game.animationTime*17):0;
 rect(586,488,115,125,'#4f9776',25);rect(629,480,25,26,'#e8b28b',5);line([[607,516],[563,531],[542,511]],'#4f9776',23);ellipse(540,510,12,9,'#efbf94');
 // Face in three-quarter view: visible eyelids, cheeks, and mouth.
 ctx.save();ctx.translate(644,452+nod);ctx.rotate(nod*.006);ellipse(10,-7,47,52,'#54473d');ellipse(-27,12,18,24,'#54473d');ellipse(-4,3,41,44+ch,'#efbf94');ellipse(31,10,9,13,'#e5ac85');ellipse(1,-30,41,21,'#54473d');ellipse(29,-11,14,31,'#54473d');ellipse(-32,-19,13,21,'#54473d');
 const blink=Math.sin(t*1.7)> .994 || game.energy<18;for(const x of [-23,4]){if(blink)line([[x-4,0],[x+4,0]],'#524b40',2.5);else ellipse(x,0,3.2,game.energy<35?2:4.5,'#3e483c');}line([[-29,-11],[-19,-13]],'#75604b',2);line([[0,-13],[9,-11]],'#75604b',2);ellipse(-27,15,7+Math.max(0,ch)*2,4,'#df9b81');ellipse(11,15,7+Math.max(0,-ch)*3,4,'#df9b81');
 if(chewing)ellipse(-12,24,6+ch*2,3+Math.abs(ch)*3,'#915744');else line([[-18,24],[-7,24]],'#965e49',2);ctx.restore();
 // Desktop, clearly above the candy shelf.
 line([[324,558],[313,676]],'#7e7c63',11);line([[574,558],[583,676]],'#7e7c63',11);rect(325,568,251,63,'#80664c',4);rect(335,579,229,41,'#534b3c',3);
 polygon([[327,509],[558,509],[600,551],[291,551]],'#e2bf88');rect(291,550,309,14,'#bc9567',4);line([[302,549],[591,549]],'#f7dcad',3);
 ctx.save();ctx.translate(427,532);ctx.rotate(-.03);rect(-62,-16,125,29,'#fff4d9',2);line([[0,-15],[0,13]],'#c9bba1',1);for(let i=0;i<3;i++)line([[-54,-9+i*7],[-9,-9+i*7]],'#b9c5ad',1);text('History…',10,0,9,'#89927b','Georgia');ctx.restore();line([[516,524],[539,541]],'#d69646',5);
 // Candy bag sits inside the dark under-desk shelf, never on the tabletop.
 polygon([[361,585],[426,582],[440,617],[351,617]],'#d29e8b');rect(360,590,66,22,'#edc1a2',4);text('SWEETS',368,605,9,'#805e4e');candyAt(448,603,.7);candyAt(473,598,.6);
 // Arm path: reach DOWN to the shelf, hold secretly, then lift to the mouth.
 let hx=574,hy=583,showCandy=false;const progress=1-game.actionLeft/.7;const ease=v=>v*v*(3-2*v);const lerp=(a,b,p)=>a+(b-a)*ease(p);
 if(game.candy==='hand'){
  if(progress<.55){hx=lerp(574,445,progress/.55);hy=lerp(583,601,progress/.55);}else{const p=(progress-.55)/.45;hx=lerp(445,566,p);hy=lerp(601,574,p);showCandy=true;}
 }else if(game.candy==='lifting'){
  if(progress<.75){hx=lerp(566,629,progress/.75);hy=lerp(574,477+nod,progress/.75);showCandy=true;}else{hx=lerp(629,574,(progress-.75)/.25);hy=lerp(477+nod,583,(progress-.75)/.25);}
 }
 line([[679,517],[697,563],[hx,hy]],'#427f64',20);line([[694,562],[hx,hy]],'#efbf94',13);ellipse(hx,hy,10,9,'#efbf94');if(showCandy)candyAt(hx-8,hy-8,.65);
 if(game.energy<25){text('z',713,417-Math.sin(t)*6,19,'#6a7b85','Georgia');text('Z',735,394-Math.sin(t)*7,26,'#6a7b85','Georgia');}
 if(chewing){text('nom',715,467+Math.sin(game.animationTime*8)*3,13,'#6c8660','Georgia');}
 ctx.restore();
 if(game.mode==='won'){for(let i=0;i<30;i++){rect((i*137)%W,(t*45+i*43)%H,7,12,['#e89880','#e9c45b','#88a36a'][i%3],2);}}
}
function frame(now){const dt=last?(now-last)/1000:0;last=now;clock+=Math.min(dt,.05);if(game.mode==='playing'){turn+=( (game.phase==='teaching'?0:game.phase==='warning'?.5:game.phase==='alert'?.8:1)-turn)*Math.min(1,dt*5);}
 game.tick(dt);if(game.mode==='playing'&&game.phase==='teaching'&&now-lastTalk>900){lastTalk=now;tone(140+Math.sin(clock)*30,.12,'triangle',.012);}renderUI();draw(clock);requestAnimationFrame(frame);}
renderUI();requestAnimationFrame(frame);
