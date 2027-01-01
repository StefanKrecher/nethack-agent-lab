// Pure parser for the displayed 80-column NetHack tty view, not hidden game state.
// This is an offline candidate adapter; no browser APIs and no input.
const coord=(x,y)=>[x,y];
const key=(x,y)=>`${x},${y}`;
const inRange=(x,y)=>x>=0&&x<80&&y>=0&&y<21;
const knownFloor=new Set(['.','#','<','>']);
const modeFor = msg => /--More--/.test(msg)?'more':/What do you want to (?:write|engrave)|What do you want to call|For what do you wish/i.test(msg)?'text':/In what direction\?/i.test(msg)?'direction':/\[[ynq]+\]|Really save\?/i.test(msg)?'confirmation':/What do you want to.*\?/i.test(msg)?'item':/\(end\)|Pick an object|Inventory|Select .*\?/i.test(msg)?'menu':msg.includes('?')?'unknown':'normal';
function hash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return (h>>>0).toString(16).padStart(8,'0');}
export function parseTTY(raw,{heroHint=null}={}) {
  if(typeof raw!=='string')return {ok:false,reason:'NOT_TEXT'};
  const lines=raw.replace(/\r/g,'').split('\n');
  const indices=lines.map((l,i)=>/^\s*(?:Dlvl:\s*\d+|(?:Home|Mines|Sokoban|Gehennom|Astral|Earth|Air|Fire|Water|End Game)[^$]*)\s*\$:\d+\s+HP:\d+\(\d+\)\s+Pw:\d+\(\d+\)\s+AC:-?\d+/.test(l)?i:-1).filter(i=>i>=0);
  if(indices.length!==1)return {ok:false,reason:'STATUS_LINE_AMBIGUOUS'};
  const idx=indices[0], attr=lines[idx-1]??'';
  const st=lines[idx].match(/^\s*(.*?)\s*\$:(\d+)\s+HP:(\d+)\((\d+)\)\s+Pw:(\d+)\((\d+)\)\s+AC:(-?\d+)\s+(?:Xp|Exp):(\d+)(?:\/\d+)?\s+T:(\d+)\s*(.*)$/);
  const at=attr.match(/St:([\d/]+)\s+Dx:(\d+)\s+Co:(\d+)\s+In:(\d+)\s+Wi:(\d+)\s+Ch:(\d+)\s+(Lawful|Neutral|Chaotic)/);
  if(!st||!at||idx<22)return {ok:false,reason:'STATUS_OR_MAP_UNSUPPORTED'};
  const start=idx-22, map=lines.slice(start,idx-1).map(l=>l.slice(0,80).padEnd(80,' '));
  if(map.length!==21)return {ok:false,reason:'MAP_HEIGHT'};
  const message=lines.slice(0,start).join('\n').trim(), mode=modeFor(message);
  const candidates=[], player=[],warnings=[],unknown=[];
  for(let y=0;y<21;y++)for(let x=0;x<80;x++){
    const c=map[y][x];if(c==='@')player.push(coord(x,y));
    if(/[A-Za-z&@;:]/.test(c)&&c!=='@')candidates.push({x,y,glyph:c});
    if(/[1-5]/.test(c))warnings.push({x,y,glyph:c});
    if(c==='I')unknown.push({x,y,glyph:c});
  }
  const branch=st[1], dlvl=branch.match(/^Dlvl:\s*(\d+)$/);
  const conditionMap={Satiated:'satiated',Hungry:'hungry',Weak:'weak',Fainting:'fainting',Fainted:'fainted',Starved:'starved',Burdened:'burdened',Stressed:'stressed',Strained:'strained',Overtaxed:'overtaxed',Overloaded:'overloaded',Stone:'stoning',Slime:'sliming',Strngl:'strangled',FoodPois:'food_poisoning',TermIll:'terminal_illness',Blind:'blind',Deaf:'deaf',Stun:'stunned',Conf:'confused',Hallu:'hallucinating',Lev:'levitating',Fly:'flying',Ride:'riding'};
  const tokens=st[10].trim().split(/\s+/).filter(Boolean),conditions=tokens.filter(x=>x in conditionMap).map(x=>conditionMap[x]),unknownConditions=tokens.filter(x=>!(x in conditionMap));
  const hinted=mode==='normal'&&heroHint?.source==='visible_cursor'&&heroHint.settled===true&&player.some(p=>JSON.stringify(p)===JSON.stringify(heroHint.position));
  const hero=player.length===1?player[0]:hinted?heroHint.position:null;
  if(hero&&player.length>1)for(const p of player)if(JSON.stringify(p)!==JSON.stringify(hero))candidates.push({x:p[0],y:p[1],glyph:'@'});
  const status={branch,depth:dlvl?Number(dlvl[1]):null,gold:Number(st[2]),hp:Number(st[3]),hpMax:Number(st[4]),power:Number(st[5]),powerMax:Number(st[6]),ac:Number(st[7]),xl:Number(st[8]),turn:Number(st[9]),statusText:st[10],strength:at[1],dexterity:Number(at[2]),constitution:Number(at[3]),intelligence:Number(at[4]),wisdom:Number(at[5]),charisma:Number(at[6]),alignment:at[7]};
  if(status.hpMax<status.hp||status.hpMax===0||status.xl===0)return {ok:false,reason:'STATUS_INVARIANT'};
  return {ok:mode==='normal'&&hero!==null&&unknownConditions.length===0,reason:mode!=='normal'?'PROMPT_OR_MENU':hero===null?'PLAYER_AMBIGUOUS':unknownConditions.length?'CONDITION_UNKNOWN':null,conditions,unknownConditions,mode,frameSignature:hash(lines.slice(0,idx+1).join('\n')),rawStatus:lines[idx],message,map,status,position:hero,playerCandidates:player,monsterGlyphs:candidates,warnings,unknown,needsIdentification:candidates.length>0||warnings.length>0||unknown.length>0};
}
// Plan through confirmed, currently passable observed tiles only. Hypotheses, glyphs,
// doors '-'/'|' or '+', stale monster footprints, unknown space and known traps excluded.
// Never treats a planned path as authorization to issue input.
export function routeObserved(grid,start,goal,{blocked=[],danger=[],allowDiagonal=true,maxNodes=1680}={}) {
  if(!Array.isArray(grid)||grid.length!==21||grid.some(x=>typeof x!=='string'||x.length!==80)||![start,goal].every(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isInteger)&&inRange(...p))||!Number.isInteger(maxNodes)||maxNodes<1)return {ok:false,reason:'INVALID_MAP'};
  const exclusions=new Set([...blocked,...danger].map(p=>key(...p)));const pass=(x,y)=>inRange(x,y)&&!exclusions.has(key(x,y))&&(key(x,y)===key(...start)||knownFloor.has(grid[y][x]));
  if(!pass(...start)||!pass(...goal))return {ok:false,reason:'UNVERIFIED_ENDPOINT'};
  const dirs=allowDiagonal?[[0,1],[0,-1],[1,0],[-1,0],[1,1],[1,-1],[-1,1],[-1,-1]]:[[0,1],[0,-1],[1,0],[-1,0]];
  const q=[start],seen=new Map([[key(...start),null]]);let n=0;
  while(n<q.length&&n<maxNodes){const p=q[n++];if(key(...p)===key(...goal)){const route=[];let k=key(...p);while(seen.get(k)!==null){route.push(k.split(',').map(Number));k=seen.get(k);}route.reverse();return {ok:true,route,visited:n};}
    for(const [dx,dy] of dirs){const [x,y]=p,t=[x+dx,y+dy],k=key(...t);if(seen.has(k)||!pass(...t))continue;
      // Conservative: never cross a diagonal unless BOTH orthogonal corner cells are known open.
      if(dx&&dy&&(!pass(x+dx,y)||!pass(x,y+dy)))continue;
      seen.set(k,key(...p));q.push(t);
    }
  }return {ok:false,reason:n>=maxNodes?'BOUND':'NO_VERIFIED_ROUTE',visited:n};
}
// One verified step; interrupts on novelty, prompt, HP/stat/status/map or relevant glyph changes.
// Very-fast same-world-turn move is allowed only if position and all other expected evidence match.
export function verifyMove(before,after,expected) {
  if(!before?.ok||!after?.ok||!Array.isArray(expected)||after.status.turn<before.status.turn||after.status.turn>before.status.turn+1||JSON.stringify(after.position)!==JSON.stringify(expected))return {ok:false,reason:'MOVE_RESULT_UNVERIFIED'};
  if(after.message||after.status.hp!==before.status.hp||after.status.hpMax!==before.status.hpMax||after.status.ac!==before.status.ac||after.status.xl!==before.status.xl||after.status.statusText!==before.status.statusText||after.status.branch!==before.status.branch||JSON.stringify(after.monsterGlyphs)!==JSON.stringify(before.monsterGlyphs)||JSON.stringify(after.warnings)!==JSON.stringify(before.warnings))return {ok:false,reason:'REASSESS_CHANGED_CONDITION'};
  for(let y=0;y<21;y++)for(let x=0;x<80;x++)if(key(x,y)!==key(...before.position)&&key(x,y)!==key(...expected)&&before.map[y][x]!==after.map[y][x])return {ok:false,reason:'REASSESS_MAP_CHANGE'};
  return {ok:true};
}
