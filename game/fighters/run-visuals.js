'use strict';
// Shared gait for all 16 playable sprites and their costumes. The run atlas
// pose supplies the original anatomy, clothes and equipment. Two overlapping
// lower-body strip chains articulate opposing footfalls independently;
// the upper body stays intact. No simulation mutation or random values.
function runGait(g,f){
  const pace=clamp(Math.abs(f.vx)/(4.6+f.r.stats[1]*.54),.25,1);
  const phase=g.t*(.19+f.r.stats[1]*.026)+f.i*1.7;
  const swing=Math.sin(phase),stride=(1-Math.cos(phase))*.5;
  return {stride,swing,pace,bob:(1-Math.cos(phase*2))*1.9*pace};
}
function runSprite(g,f,x,y){
  const z=f.size*1.267,unit=z/256,key=costume(f.id,f.skin),gait=runGait(g,f);
  const {stride,swing,pace,bob}=gait,hip=142,split=132;
  const origin=-z*.5,top=-z*.992;
  ct.save();ct.translate(x,y);ct.scale(f.face,1);
  // Lean into the run and bounce the intact head, arms and equipment.
  img(key,768,0,256,hip,origin,top-bob,z,hip*unit);
  // Draw the lifting leg behind its planted counterpart, reversing every step.
  const leg=(side)=>{
    const sx=side===-1?0:split-1,sw=side===-1?split+1:256-sx;
    const lift=Math.max(0,side*swing)*30*pace*unit;
    const offset=-side*stride*82*pace*unit;
    // Articulation increases smoothly from hips to ankles, with each row
    // connected vertically to the next. The stance foot stays on the floor.
    for(let row=hip;row<256;row+=9){
      const end=Math.min(256,row+9);
      const p=(row-hip)/(256-hip),q=(end-hip)/(256-hip);
      const dx=offset*p*p,dy=top+row*unit-bob*(1-p)-lift*p*p;
      const next=top+end*unit-bob*(1-q)-lift*q*q;
      img(key,768+sx,row,sw,end-row,origin+sx*unit+dx,dy,sw*unit,Math.max(.5,next-dy+.25));
    }
  };
  const back=swing>=0?1:-1;
  leg(back);leg(-back);
  ct.restore();
}
