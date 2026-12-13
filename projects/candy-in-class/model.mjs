export class Lesson {
  constructor(random = Math.random) { this.random = random; this.reset(); }
  reset() { this.mode='ready'; this.elapsed=0; this.energy=70; this.phase='teaching'; this.phaseLeft=5; this.candy='desk'; this.chewsLeft=0; this.actionLeft=0; this.held=false; this.streak=0; this.animationTime=0; this.eaten=0; this.reason=''; }
  start() { this.reset(); this.mode='playing'; }
  get turbo() { return this.held && this.streak>=6; }
  get speed() { return this.turbo?5:1; }
  hold(value) { this.held=value && this.mode==='playing'; if(!this.held)this.streak=0; }
  pause() { if(this.mode==='playing') { this.mode='paused'; this.hold(false); } }
  resume() { if(this.mode==='paused') this.mode='playing'; }
  finish(reason) { this.reason=reason; this.mode=reason==='bell'?'won':'lost'; this.hold(false); }
  tick(dt) {
    if(this.mode!=='playing') return;
    // Small steps preserve phase boundaries even on a slow frame.
    let remaining=Math.min(Math.max(dt,0),.25);
    while(remaining>0 && this.mode==='playing') {
      const d=Math.min(remaining,.01); remaining-=d;
      this.elapsed+=d; this.phaseLeft-=d;
      if(this.phaseLeft<=0) {
        if(this.phase==='teaching') { this.phase='warning'; this.phaseLeft=1.3; }
        else if(this.phase==='warning') {
          // A halfway turn is a feint 50% of the time; checks always follow it.
          this.phase=this.random()<.5?'alert':'teaching';
          this.phaseLeft=this.phase==='alert'?.5:3.5+this.random()*2;
        }
        else if(this.phase==='alert') { this.phase='watching'; this.phaseLeft=1.8+this.random()*1.2; }
        else { this.phase='teaching'; this.phaseLeft=3.5+this.random()*2; }
      }
      if(this.held)this.streak=Math.min(6,this.streak+d+1e-12);
      const actionStep=d*this.speed;
      // Preparation and chewing advance only while the same button is held.
      if(this.held) {
        this.animationTime+=actionStep;
        if(this.candy==='desk') { this.candy='hand'; this.actionLeft=.7; }
        if(this.candy==='hand'||this.candy==='lifting') {
          this.actionLeft=Math.max(0,this.actionLeft-actionStep);
          if(this.actionLeft<=.000001) {
            if(this.candy==='hand') { this.candy='lifting'; this.actionLeft=.7; }
            else { this.candy='mouth'; this.chewsLeft=2.4; }
          }
        }
      }
      const chewing=this.held && this.candy==='mouth';
      if(chewing && this.phase==='watching') { this.finish('caught'); break; }
      this.energy=Math.max(0,Math.min(100,this.energy+d*(chewing?21*this.speed:-5.3)));
      if(chewing) { this.chewsLeft-=actionStep; if(this.chewsLeft<=0) {this.candy='desk';this.eaten++;} }
      if(this.energy<=0) this.finish('asleep');
      else if(this.elapsed>=60) {this.elapsed=60;this.finish('bell');}
    }
  }
}
