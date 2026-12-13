import assert from 'node:assert/strict';
import {Lesson} from './model.mjs';
const advance=(g,seconds)=>{for(let i=0;i<Math.round(seconds*100);i++)g.tick(.01);};
const lesson=()=>{const g=new Lesson(()=>.25);g.start();return g;};
// A single hold performs preparation, chewing, and starts the next candy.
let g=lesson();g.hold(true);advance(g,.3);assert.equal(g.candy,'hand');
const remaining=g.actionLeft;g.hold(false);advance(g,.2);assert.equal(g.actionLeft,remaining);
g.hold(true);advance(g,.5);assert.equal(g.candy,'lifting');
const lifting=g.actionLeft;g.hold(false);advance(g,.2);assert.equal(g.actionLeft,lifting);
g.hold(true);advance(g,.7);assert.equal(g.candy,'mouth');
const energy=g.energy,chews=g.chewsLeft;g.hold(false);advance(g,.2);assert.equal(g.chewsLeft,chews);assert.ok(g.energy<energy);
g.hold(true);advance(g,2.5);assert.equal(g.eaten,1);assert.equal(g.candy,'hand');
// Releasing at the warning preserves the candy without a catch.
g=lesson();g.hold(true);advance(g,5);g.hold(false);const candy=g.candy,left=g.actionLeft;advance(g,1.5);assert.equal(g.mode,'playing');assert.equal(g.candy,candy);assert.equal(g.actionLeft,left);
// Holding through the warning still carries the original risk.
g=lesson();g.hold(true);advance(g,8);assert.equal(g.reason,'caught');
g=lesson();advance(g,15);assert.equal(g.reason,'asleep');
// Pause freezes preparation and does not resume holding automatically.
g=lesson();g.hold(true);advance(g,.3);g.pause();const snapshot=[g.energy,g.elapsed,g.actionLeft];advance(g,3);assert.deepEqual([g.energy,g.elapsed,g.actionLeft],snapshot);assert.equal(g.held,false);g.resume();advance(g,.1);assert.equal(g.actionLeft,snapshot[2]);
// A player who holds only while the teacher faces the board can win.
g=lesson();for(let i=0;i<6100&&g.mode==='playing';i++){g.hold(g.phase==='teaching');g.tick(.01);}assert.equal(g.mode,'won');assert.equal(g.elapsed,60);g.start();assert.equal(g.eaten,0);assert.equal(g.candy,'desk');assert.equal(g.held,false);
console.log('PASS: automatic cycle, repeat, release in every stage, warning, caught, sleep, pause, win, restart');
// Feints return to the board; a genuine check can only follow halfway.
g=new Lesson(()=>.9);g.start();g.hold(true);advance(g,5.1);assert.equal(g.phase,'warning');advance(g,.89);assert.equal(g.turbo,false);advance(g,.01);assert.equal(g.turbo,true);assert.equal(g.speed,5);advance(g,.4);assert.equal(g.phase,'teaching');
// Turbo speeds preparation and chewing by 5x without speeding the lesson clock.
for(const stage of ['hand','lifting','mouth']) {
  const normal=lesson(),fast=lesson();
  for(const x of [normal,fast]){x.hold(true);x.candy=stage;x.actionLeft=.7;x.chewsLeft=2.4;}
  fast.streak=6;advance(normal,.1);advance(fast,.1);
  const initial=stage==='mouth'?2.4:.7;
  const remaining=x=>stage==='mouth'?x.chewsLeft:x.actionLeft;
  assert.ok(Math.abs((initial-remaining(fast))/(initial-remaining(normal))-5)<1e-8);
  assert.ok(Math.abs(fast.animationTime/normal.animationTime-5)<1e-8);
  assert.equal(fast.elapsed,normal.elapsed);assert.equal(fast.phaseLeft,normal.phaseLeft);
}
g.hold(false);assert.equal(g.turbo,false);assert.equal(g.streak,0);g.hold(true);advance(g,.1);assert.equal(g.speed,1);
g.streak=6;g.pause();assert.equal(g.streak,0);g.resume();assert.equal(g.turbo,false);
// Even turbo cannot protect a chewing player from a check.
g=lesson();g.hold(true);g.streak=6;g.phase='watching';g.candy='mouth';g.chewsLeft=2.4;g.tick(.01);assert.equal(g.reason,'caught');assert.equal(g.turbo,false);
let seed=12345;const random=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
g=new Lesson(random);g.start();let previous=g.phase,feints=0,checks=0;
for(let i=0;i<6000&&g.mode==='playing';i++) {
  g.hold(g.phase==='teaching');g.tick(.01);
  if(g.phase!==previous){if(g.phase==='watching'){assert.equal(previous,'alert');checks++;}if(previous==='warning'&&g.phase==='teaching')feints++;previous=g.phase;}
}
assert.ok(feints>0);assert.ok(checks>0);
console.log('PASS: random feints and checks, required halfway phase, 6-second turbo threshold, 5x action speed, turbo reset, turbo catch');

// A genuine turn gives a full half-second grace period before catching chewing.
g=lesson();g.phase='warning';g.phaseLeft=.01;g.hold(true);g.candy='mouth';g.chewsLeft=2.4;g.tick(.01);assert.equal(g.phase,'alert');assert.equal(g.phaseLeft,.5);assert.equal(g.mode,'playing');advance(g,.49);assert.equal(g.mode,'playing');assert.equal(g.phase,'alert');g.hold(false);advance(g,.02);assert.equal(g.phase,'watching');assert.equal(g.mode,'playing');
g=lesson();g.phase='alert';g.phaseLeft=.5;g.hold(true);g.candy='mouth';g.chewsLeft=2.4;advance(g,.51);assert.equal(g.reason,'caught');
console.log('PASS: pre-check grace period, release during alert, catch after alert');

// Eating animation uses the same scaled clock and freezes on release or pause.
g=lesson();g.hold(true);advance(g,.2);const animationBefore=g.animationTime;g.streak=6;advance(g,.2);assert.ok(Math.abs(g.animationTime-animationBefore-1)<1e-8);g.hold(false);const animationStopped=g.animationTime;advance(g,.2);assert.equal(g.animationTime,animationStopped);g.pause();advance(g,.2);assert.equal(g.animationTime,animationStopped);g.start();assert.equal(g.animationTime,0);
console.log('PASS: 5x animation clock, release/pause freeze, restart reset');
