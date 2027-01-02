// Offline NetHack Sokoban planning candidate: only an explicitly observed, fully
// classified rectangular board. # wall/void, . floor, @ player, B boulder,
// O unfilled known hole/pit. A push into O consumes both goal and boulder.
// Orthogonal movement only. No threats, RNG, hidden state or game input.
const dirs=[[0,-1,'8'],[0,1,'2'],[-1,0,'4'],[1,0,'6']];
const k=(x,y)=>`${x},${y}`, split=p=>p.split(',').map(Number);
function parse(board){
  if(!Array.isArray(board)||board.length===0||board.some(r=>typeof r!=='string'||r.length!==board[0].length||/[^#.B@O]/.test(r)))throw Error('UNCLASSIFIED_BOARD');
  const floor=new Set(),boxes=new Set(),goals=new Set(),players=[];
  board.forEach((row,y)=>[...row].forEach((c,x)=>{if(c!=='#')floor.add(k(x,y));if(c==='B')boxes.add(k(x,y));if(c==='O')goals.add(k(x,y));if(c==='@')players.push(k(x,y));}));
  if(players.length!==1||boxes.size<goals.size||goals.size===0)throw Error('INVALID_PUZZLE');
  return {floor,boxes,goals,player:players[0]};
}
function reachable(floor,player,boxes,goals){
  const q=[player],parent=new Map([[player,null]]);
  for(let n=0;n<q.length;n++){const p=q[n],[x,y]=split(p);for(const [dx,dy,d] of dirs){const t=k(x+dx,y+dy);if(floor.has(t)&&!boxes.has(t)&&!goals.has(t)&&!parent.has(t)){parent.set(t,{p,d});q.push(t);}}}
  return parent;
}
function walk(parent,end){const seq=[];for(let p=end;parent.get(p)!==null;){const v=parent.get(p);if(!v)throw Error('NO_WALK');seq.push(v.d);p=v.p;}return seq.reverse();}
function canonical(s){return [s.player,[...s.boxes].sort().join(';'),[...s.goals].sort().join(';')].join('|');}
export function solve(board,{maxNodes=50000}={}){
  if(!Number.isInteger(maxNodes)||maxNodes<1)return {ok:false,reason:'INVALID_BOUND'};
  let init;try{init=parse(board);}catch(e){return {ok:false,reason:e.message};}
  const queue=[{player:init.player,boxes:init.boxes,goals:init.goals,prev:-1,push:null}],seen=new Set([canonical(queue[0])]);let index=0;
  while(index<queue.length&&index<maxNodes){const s=queue[index],cur=index++;
    if(s.goals.size===0){const plan=[];let i=cur;while(queue[i].prev>=0){plan.push(queue[i].push);i=queue[i].prev;}return {ok:true,plan:plan.reverse(),visited:index};}
    const reach=reachable(init.floor,s.player,s.boxes,s.goals);
    for(const box of s.boxes){const [x,y]=split(box);for(const [dx,dy,d] of dirs){const behind=k(x-dx,y-dy),dest=k(x+dx,y+dy);
      if(!reach.has(behind)||!init.floor.has(dest)||s.boxes.has(dest))continue;
      const boxes=new Set(s.boxes),goals=new Set(s.goals);boxes.delete(box);if(goals.has(dest))goals.delete(dest);else boxes.add(dest);
      // Sound deadlock pruning only when no surplus box: a non-goal box stuck between two fixed walls can never move again.
      if(boxes.size===goals.size&&boxes.has(dest)){
        const [nx,ny]=split(dest),horizontal=!init.floor.has(k(nx-1,ny))||!init.floor.has(k(nx+1,ny)),vertical=!init.floor.has(k(nx,ny-1))||!init.floor.has(k(nx,ny+1));if(horizontal&&vertical)continue;
      }
      const next={player:box,boxes,goals,prev:cur,push:{walk:walk(reach,behind),push:d,from:split(box),to:split(dest),fillsGoal:s.goals.has(dest)}};const sig=canonical(next);
      if(seen.has(sig))continue;
      if(queue.length>=maxNodes)return {ok:false,reason:'SEARCH_BOUND',visited:index};
      seen.add(sig);queue.push(next);
    }}
  }return {ok:false,reason:index>=maxNodes?'SEARCH_BOUND':'NO_VERIFIED_SOLUTION',visited:index};
}
// Independently simulate every walk and push; no reliance on solver's predecessor chain.
export function validatePlan(board,plan){
  let s;try{s=parse(board);}catch{return false;}if(!Array.isArray(plan))return false;
  const lookup=new Map(dirs.map(([dx,dy,d])=>[d,[dx,dy]]));
  for(const entry of plan){if(!entry||!Array.isArray(entry.walk)||!lookup.has(entry.push))return false;
    for(const d of entry.walk){if(!lookup.has(d))return false;const [dx,dy]=lookup.get(d),[x,y]=split(s.player),next=k(x+dx,y+dy);if(!s.floor.has(next)||s.boxes.has(next)||s.goals.has(next))return false;s.player=next;}
    const [dx,dy]=lookup.get(entry.push),[x,y]=split(s.player),box=k(x+dx,y+dy),dest=k(x+2*dx,y+2*dy);
    if(!s.boxes.has(box)||!s.floor.has(dest)||s.boxes.has(dest)||JSON.stringify(split(box))!==JSON.stringify(entry.from)||JSON.stringify(split(dest))!==JSON.stringify(entry.to)||s.goals.has(dest)!==entry.fillsGoal)return false;
    s.player=box;s.boxes.delete(box);if(s.goals.has(dest))s.goals.delete(dest);else s.boxes.add(dest);
  }return s.goals.size===0;
}
