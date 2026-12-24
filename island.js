function createIsland() {
  const size = 5200;
  const shapes = {
    bunker: [258, 172], house: [210, 156], shack: [124, 102], manor: [364, 220],
  };
  const names = {bunker:'Bunker',house:'House',shack:'Shack',manor:'Big house'};
  const cluster = [
    ['house', 2600, 2495], ['shack', 2840, 2650], ['bunker', 2260, 2740], ['manor', 2800, 2220],
    ['bunker', 900, 1040], ['shack', 1140, 1300], ['house', 1680, 800], ['manor', 4100, 930],
    ['house', 3890, 1270], ['shack', 3230, 1520], ['bunker', 4350, 2700], ['house', 1100, 2650],
    ['manor', 1250, 3920], ['shack', 1640, 4090], ['house', 2460, 3650], ['bunker', 2900, 4380],
    ['manor', 4200, 3850], ['house', 3910, 4160], ['shack', 3580, 3180], ['shack', 730, 3310],
  ];
  const buildings = cluster.map(([kind,cx,cy])=>{
    const [w,h]=shapes[kind], x=cx-w/2,y=cy-h/2,thickness=kind==='bunker'?14:9;
    const t=thickness,gap=kind==='manor'?84:68,wing=(w-gap)/2;
    const walls=[];
    const wall=(left,top,width,height)=>walls.push({x:left,y:top,w:width,h:height});
    wall(x,y,wing,t);wall(x+wing+gap,y,wing,t);
    wall(x,y+h-t,wing,t);wall(x+wing+gap,y+h-t,wing,t);
    wall(x,y,t,h);wall(x+w-t,y,t,h);
    if(kind==='manor'){
      for(const offset of [w*.28,w*.72]){
        wall(x+offset,y,8,h*.31);wall(x+offset,y+h*.69,8,h*.31);
      }
    }
    return {kind,name:names[kind],x,y,cx,cy,w,h,walls,gap};
  });
  function nearby(x,y,pad=0){
    return buildings.find(b=>x>=b.x-pad&&x<=b.x+b.w+pad&&y>=b.y-pad&&y<=b.y+b.h+pad);
  }
  function overlaps(x,y,r){
    const b=nearby(x,y,r);if(!b)return false;
    return b.walls.some(w=>{
      const dx=x-Math.max(w.x,Math.min(x,w.x+w.w)),dy=y-Math.max(w.y,Math.min(y,w.y+w.h));
      return dx*dx+dy*dy<r*r;
    });
  }
  function crosses(x,y,u,v,pad=0){
    const dx=u-x,dy=v-y;
    for(const b of buildings){
      if(Math.max(x,u)<b.x-pad||Math.min(x,u)>b.x+b.w+pad||Math.max(y,v)<b.y-pad||Math.min(y,v)>b.y+b.h+pad)continue;
      for(const w of b.walls){
        let lo=0,hi=1;
        for(const [start,delta,min,max] of [[x,dx,w.x-pad,w.x+w.w+pad],[y,dy,w.y-pad,w.y+w.h+pad]]){
          if(Math.abs(delta)<1e-8){if(start<min||start>max){lo=2;break;}continue;}
          const a=(min-start)/delta,c=(max-start)/delta;
          lo=Math.max(lo,Math.min(a,c));hi=Math.min(hi,Math.max(a,c));
        }
        if(lo<=hi)return true;
      }
    }
    return false;
  }
  function slide(p,x,y){
    const nx=overlaps(x,p.y,p.r)?p.x:x;
    return [nx,overlaps(nx,y,p.r)?p.y:y];
  }
  // Follow the perimeter to a doorway when the intended route meets a wall.
  function steer(p,vx,vy){
    if(!vx&&!vy)return [vx,vy];
    const b=nearby(p.x,p.y,52);if(!b)return [vx,vy];
    if(p.waypoint && Math.hypot(p.waypoint.x-p.x,p.waypoint.y-p.y)>10 && p.routeUntil>p.walk){
      const d=Math.hypot(p.waypoint.x-p.x,p.waypoint.y-p.y);
      return [(p.waypoint.x-p.x)/d,(p.waypoint.y-p.y)/d];
    }
    if(!crosses(p.x,p.y,p.x+vx*64,p.y+vy*64,18))return [vx,vy];
    const edgeY=p.y<b.cy?b.y-29:b.y+b.h+29;
    const corners=[{x:b.cx,y:edgeY},{x:b.x-29,y:edgeY},{x:b.x+b.w+29,y:edgeY},
      {x:b.cx,y:b.cy},{x:b.cx,y:b.y+29},{x:b.cx,y:b.y+b.h-29}];
    const options=corners.filter(q=>Math.hypot(q.x-p.x,q.y-p.y)>15&&!crosses(p.x,p.y,q.x,q.y,18));
    if(!options.length)return [vx,vy];
    const q=options[0],d=Math.hypot(q.x-p.x,q.y-p.y);
    p.waypoint=q;p.routeUntil=p.walk+15;
    return [(q.x-p.x)/d,(q.y-p.y)/d];
  }
  const zones=[[0,2600,2600,3680],[65,2560,2640,2220],[128,2720,2500,1450],
    [187,2660,2550,820],[235,2570,2600,410],[280,2600,2600,175],[315,2600,2600,70]]
    .map(([t,x,y,r])=>({t,x,y,r}));
  function stock(addLoot,weightedGun,guns,ammo){
    for(const b of buildings){
      for(const dx of b.kind==='manor'?[-108,0,108]:[0]){
        const id=weightedGun(),family=guns[id].ammo;
        addLoot(b.cx+dx-14,b.cy-10,'gun',id);
        addLoot(b.cx+dx+15,b.cy+12,'ammo',family,ammo[family].drop);
      }
    }
  }
  return {size,buildings,zones,nearby,overlaps,crosses,slide,steer,stock};
}

module.exports = createIsland;
