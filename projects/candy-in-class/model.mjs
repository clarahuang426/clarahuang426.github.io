export class Lesson {
  constructor(random = Math.random) { this.random = random; this.reset(); }
  reset() { this.mode='ready'; this.elapsed=0; this.energy=70; this.phase='teaching'; this.phaseLeft=5; this.candy='desk'; this.chewsLeft=0; this.held=false; this.eaten=0; this.reason=''; }
  start() { this.reset(); this.mode='playing'; }
  pick() { if(this.mode==='playing' && this.candy==='desk') this.candy='hand'; }
  eat() { if(this.mode==='playing' && this.candy==='hand') { this.candy='mouth'; this.chewsLeft=2.4; } }
  hold(value) { this.held=value && this.mode==='playing'; }
  pause() { if(this.mode==='playing') { this.mode='paused'; this.held=false; } }
  resume() { if(this.mode==='paused') this.mode='playing'; }
  finish(reason) { this.reason=reason; this.mode=reason==='bell'?'won':'lost'; this.held=false; }
  tick(dt) {
    if(this.mode!=='playing') return;
    // Small steps preserve phase boundaries even on a slow frame.
    let remaining=Math.min(Math.max(dt,0),.25);
    while(remaining>0 && this.mode==='playing') {
      const d=Math.min(remaining,.01); remaining-=d;
      this.elapsed+=d; this.phaseLeft-=d;
      if(this.phaseLeft<=0) {
        if(this.phase==='teaching') { this.phase='warning'; this.phaseLeft=1.3; }
        else if(this.phase==='warning') { this.phase='watching'; this.phaseLeft=1.8+this.random()*1.2; }
        else { this.phase='teaching'; this.phaseLeft=3.5+this.random()*2; }
      }
      const chewing=this.held && this.candy==='mouth';
      if(chewing && this.phase==='watching') { this.finish('caught'); break; }
      this.energy=Math.max(0,Math.min(100,this.energy+d*(chewing?21:-5.3)));
      if(chewing) { this.chewsLeft-=d; if(this.chewsLeft<=0) {this.candy='desk';this.eaten++;} }
      if(this.energy<=0) this.finish('asleep');
      else if(this.elapsed>=60) {this.elapsed=60;this.finish('bell');}
    }
  }
}
