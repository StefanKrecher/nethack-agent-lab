// Candidate tty adapter, tested only against mock I/O. It DOES NOT open a site or
// run gameplay. Future owner supplies existing authorized tab's documented input
// and fresh rendered terminal text. No raw send is exposed by this object.
import {parseTTY} from './observe.mjs';
import {createGateway,assess,factFingerprint,actionFingerprint} from './guard.mjs';
import {threatEstimator} from './threats.mjs';
const dirs=new Map([['-1,-1','7'],['0,-1','8'],['1,-1','9'],['-1,0','4'],['1,0','6'],['-1,1','1'],['0,1','2'],['1,1','3']]);
const vi={'7':'y','8':'k','9':'u','4':'h','6':'l','1':'b','2':'j','3':'n'};
const supported=new Set(['move','melee','ranged','zap','wield','wear','remove','apply','read','quaff','eat','descend','ascend','enter_special','rest','wait','search','open_door','close_door','kick_door','engrave','inspect']);
const sameCoord=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&a.length===2&&b.length===2&&a[0]===b[0]&&a[1]===b[1];
const firstLine=s=>String(s).split('\n').slice(0,3).join('\n');
function direction(p,q){if(!Array.isArray(p)||!Array.isArray(q)||p.length!==2||q.length!==2)throw Error('TARGET_UNVERIFIED');const dx=q[0]-p[0],dy=q[1]-p[1];if(dx===0&&dy===0||!(dx===0||dy===0||Math.abs(dx)===Math.abs(dy)))throw Error('NOT_STRAIGHT_LINE');const d=dirs.get(`${Math.sign(dx)},${Math.sign(dy)}`);if(!d)throw Error('DIRECTION_INVALID');return d;}
function promptHasLetter(prompt,letter){
  // Menus can show ranges such as [a-l or ?*]. Never select a letter using stale inventory.
  const m=prompt.match(/\[([^\]]+)\]/);if(!m)return false;
  const opts=m[1].split(' or ')[0];for(let i=0;i<opts.length;i++){
    if(opts[i]===letter)return true;
    if(i+2<opts.length&&opts[i+1]==='-'&&opts.at(i).charCodeAt(0)<=letter.charCodeAt(0)&&letter.charCodeAt(0)<=opts[i+2].charCodeAt(0)){return true;}
  }return false;
}
function createTTYAdapter(io,{runId,version,keypad,buildFacts,catalog=null}) {
  if(typeof io?.readText!=='function'||typeof io?.pressKey!=='function'||typeof buildFacts!=='function'||typeof runId!=='string'||!['numeric','vi'].includes(keypad))throw Error('ADAPTER_CONFIG');
  const estimate=catalog?threatEstimator(catalog):null;
  let busy=false;const read=async()=>String(await io.readText()),key=async k=>{await io.pressKey(k);return read();};
  const dirKey=d=>keypad==='vi'?vi[d]:d;
  const observe=async()=>{
    const raw=await read();const heroHint=typeof io.visibleCursor==='function'?await io.visibleCursor():null;const parsed=parseTTY(raw,{heroHint});if(!parsed.ok)return {runId,version,settled:false,frameId:parsed.frameSignature??null,mode:parsed.mode??'unknown',observationError:parsed.reason};
    const frameId=`${runId}:${parsed.frameSignature}:${parsed.status.turn}`;
    const facts=await buildFacts(parsed,{frameId,runId,version});if(!facts||typeof facts!=='object')throw Error('FACTS_NOT_AVAILABLE');
    // Never let facts override raw observed turn, HP, coordinates, mode or session identity.
    const accounted=Array.isArray(facts.threats)&&parsed.monsterGlyphs.every(g=>facts.threats.filter(t=>sameCoord(t.position,[g.x,g.y])&&t.glyph===g.glyph).length===1)&&facts.threats.every(t=>!Array.isArray(t.position)||t.distance===Math.max(Math.abs(t.position[0]-parsed.position[0]),Math.abs(t.position[1]-parsed.position[1]))&&t.evidenceFrame===frameId)&&new Set(facts.threats.filter(t=>Array.isArray(t.position)).map(t=>t.position.join(','))).size===facts.threats.filter(t=>Array.isArray(t.position)).length;
    const warningUnknown=parsed.warnings.length>0||parsed.unknown.length>0||facts.warningUnknown!==false;
    const threats=Array.isArray(facts.threats)?facts.threats.map(t=>estimate?estimate(t,{heroSpeed:facts.effectiveSpeed,heroSpeedVerified:facts.effectiveSpeedVerified}):{...t,maxBurst:null,requiresSpecificAssessment:true}):[];
    return {...facts,runId,version,frameId,mode:parsed.mode,settled:true,position:parsed.position,map:parsed.map,turn:parsed.status.turn,hp:parsed.status.hp,hpMax:parsed.status.hpMax,ac:parsed.status.ac,intelligence:parsed.status.intelligence,status:[...new Set([...(facts.status??[]),...parsed.conditions])],threats,threatsComplete:facts.threatsComplete===true&&accounted,warningUnknown,rawStatus:parsed.rawStatus,terminal:parsed};
  };
  function listed(before,id){const i=before.items.find(x=>x.id===id);if(!i||!/^([a-zA-Z])$/.test(i.letter)||i.observedFrame!==before.frameId||i.runId!==before.runId)throw Error('ITEM_LETTER_UNVERIFIED');return i.letter;}
  async function selectItem(before,a,command){const letter=listed(before,a.itemId);const raw=await key(command),p=firstLine(raw);if(!/What do you want to.*\?/i.test(p)||!promptHasLetter(p,letter))throw Error('ITEM_PROMPT_UNEXPECTED');return key(letter);}
  const withDirection=async(p,d)=>{if(!/In what direction\?/i.test(firstLine(p)))throw Error('DIRECTION_PROMPT_UNEXPECTED');return key(dirKey(d));};
  const targetFor=(before,a)=>{if(Array.isArray(a.target))return a.target;const t=before.threats.find(t=>t.id===a.targetId);if(t&&Array.isArray(t.position))return t.position;throw Error('TARGET_UNVERIFIED');};
  async function dispatch(a,permit){
    if(busy)throw Error('CONCURRENT_DISPATCH');busy=true;
    try{
      if(!supported.has(a.type))throw Error('UNSUPPORTED_ACTION_NO_INPUT');
      const before=await observe();const current=assess(before,a);if(!permit||permit.factFingerprint!==factFingerprint(before)||permit.actionFingerprint!==actionFingerprint(a)||current.verdict!==permit.decision.verdict||JSON.stringify(current.reasons)!==JSON.stringify(permit.decision.reasons)||!before.settled||before.frameId!==a.frameId||before.runId!==a.runId||before.paused!==false||before.authorization!==true||before.mode!=='normal')throw Error('STALE_FACTS_OR_UNAUTHORIZED_NO_INPUT');
      const target=()=>targetFor(before,a),d=()=>direction(before.position,target());
      if(['move','melee'].includes(a.type)){
        const p=target();if(Math.max(Math.abs(p[0]-before.position[0]),Math.abs(p[1]-before.position[1]))!==1)throw Error('NOT_ADJACENT_NO_INPUT');
        if(a.type==='melee'){const t=before.threats.find(t=>t.id===a.targetId);if(!t||t.attitude!=='hostile'||JSON.stringify(t.position)!==JSON.stringify(p))throw Error('TARGET_NOT_HOSTILE_NO_INPUT');}
        else if(before.threats.some(t=>JSON.stringify(t.position)===JSON.stringify(p)))throw Error('OCCUPIED_TILE_NO_INPUT');
        await key(dirKey(d()));return {verifiedCommand:true};
      }
      if(a.type==='ranged'||a.type==='zap'){
        // Precompute target/direction before any input. Self zap only for approved self effects.
        const letter=listed(before,a.itemId);
        const self=a.selfTarget===true;
        if(self&&(a.type==='ranged'||a.defense!=='teleport'))throw Error('SELF_TARGET_NOT_ALLOWED_NO_INPUT');
        if(!self&&a.targetId!==undefined){const t=before.threats.find(t=>t.id===a.targetId);if(!t||t.attitude!=='hostile'||JSON.stringify(t.position)!==JSON.stringify(target()))throw Error('TARGET_CHANGED_NO_INPUT');}
        const downward=a.defense==='dig'&&a.digDirection==='down';
        const dd=self||downward?null:d();
        if(a.type==='ranged'){
          const i=before.items.find(i=>i.id===a.itemId);if(i?.projectileVerified!==true||!Number.isInteger(a.maxProjectileRange)||a.maxProjectileRange<1||a.maxProjectileRange>20||a.lineBehindVerified!==true)throw Error('PROJECTILE_RANGE_UNVERIFIED_NO_INPUT');
          const [sx,sy]=before.position,[tx,ty]=target(),dx=Math.sign(tx-sx),dy=Math.sign(ty-sy);
          for(let n=1;n<=a.maxProjectileRange;n++){const q=[sx+n*dx,sy+n*dy];const c=before.map[q[1]]?.[q[0]];if(!c||['|','-','+',' '].includes(c))break;const occupants=before.threats.filter(t=>sameCoord(t.position,q));if(occupants.some(t=>t.attitude!=='hostile'))throw Error('FRIENDLY_FIRE_NO_INPUT');}
        }
        let raw=await key(a.type==='ranged'?'t':'z');let p=firstLine(raw);if(!/What do you want to.*\?/i.test(p)||!promptHasLetter(p,letter))throw Error('ITEM_PROMPT_UNEXPECTED');raw=await key(letter);
        if(!/In what direction\?/i.test(firstLine(raw)))throw Error('DIRECTION_PROMPT_UNEXPECTED');
        await key(self?'.':downward?'>':dirKey(dd));return {verifiedCommand:true};
      }
      if(['wield','wear','remove','apply','read','quaff','eat'].includes(a.type)){
        // Only non-directional item commands currently supported. Any subsequent target or
        // confirmation remains visible; owner must reconcile, no blind Enter/yes.
        await selectItem(before,a,({wield:'w',wear:'W',remove:'T',apply:'a',read:'r',quaff:'q',eat:'e'})[a.type]);return {verifiedCommand:true};
      }
      if(['descend','ascend','enter_special'].includes(a.type)){
        const direction=a.type==='descend'?'down':a.type==='ascend'?'up':a.entryDirection;
        if(!['up','down'].includes(direction)||before.underfootFrame!==before.frameId||before.underfoot!==(direction==='up'?'upstairs':'downstairs'))throw Error('STAIR_UNVERIFIED_NO_INPUT');
        await key(direction==='up'?'<':'>');return {verifiedCommand:true};
      }
      if(['open_door','close_door','kick_door'].includes(a.type)){
        const p=target();if(Math.max(Math.abs(p[0]-before.position[0]),Math.abs(p[1]-before.position[1]))!==1)throw Error('DOOR_TARGET_NOT_ADJACENT_NO_INPUT');const dd=d();await withDirection(await key(({open_door:'o',close_door:'c',kick_door:'ctrl+d'})[a.type]),dd);return {verifiedCommand:true};
      }
      if(['rest','wait','search'].includes(a.type)){await key(a.type==='search'?'s':'.');return {verifiedCommand:true};}
      if(a.type==='engrave'){
        // This is a conservative subroutine for a clean square only (overwrite/add prompts are
        // deliberately unsupported until separately tested). Type exact literal and verify echo.
        if(before.engravingState!=='none'||typeof io.typeText!=='function'||a.medium!=='dust'&&a.itemId===undefined||a.text!=='Elbereth')throw Error('ENGRAVING_UNSUPPORTED_NO_INPUT');
        const letter=a.medium==='dust'?'-':listed(before,a.itemId);
        let raw=await key('E');if(!/What do you want to write with\?/i.test(firstLine(raw))||!promptHasLetter(firstLine(raw),letter))throw Error('ENGRAVING_ITEM_PROMPT_UNEXPECTED');raw=await key(letter);
        // Only exact innocuous writing messages are paged here; no arbitrary pagination.
        if(/--More--/.test(firstLine(raw))&&/^\s*(?:You write in the dust with your fingertip\.|You engrave in the floor with an? .*wand of digging\.)\s*--More--\s*$/i.test(firstLine(raw).trim()))raw=await key('space');
        if(!/What do you want to (?:write in the dust|engrave in the floor|burn into the floor) here\?/i.test(firstLine(raw)))throw Error('ENGRAVING_TEXT_PROMPT_UNEXPECTED');
        await io.typeText(a.text);const echoed=await read();if(!/What do you want to (?:write in the dust|engrave in the floor|burn into the floor) here\?\s*Elbereth\s*$/im.test(firstLine(echoed)))throw Error('ENGRAVING_ECHO_UNVERIFIED');
        await key('Return');return {verifiedCommand:true};
      }
      if(a.type==='inspect'){
        if(a.query==='look_here'){
          const raw=await key(':');const p=parseTTY(raw,{heroHint:typeof io.visibleCursor==='function'?await io.visibleCursor():null});if(!p.ok||p.status.turn!==before.turn||!p.message)throw Error('LOOK_RESULT_UNVERIFIED');return {verified:true,query:a.query,evidence:p.message};
        }
        if(a.query==='inventory'||a.query==='attributes'){
          const raw=await key(a.query==='inventory'?'i':'ctrl+x');
          const looksMenu=a.query==='inventory'?/(?:Weapons|Armor|Comestibles|Potions|Scrolls|Wands|Tools|Gems|Amulets|Rings)/.test(raw):/attributes:/i.test(raw);
          if(!looksMenu||!/(?:\(end\)|\(1 of 1\))/.test(raw))throw Error('INSPECTION_MENU_UNEXPECTED_OR_MULTIPAGE');
          await key('Escape');return {verified:true,query:a.query,evidence:raw};
        }
        if(a.query==='farlook'){
          if(typeof io.visibleCursor!=='function')throw Error('CURSOR_NOT_AVAILABLE_NO_INPUT');
          let raw=await key(';');if(!/Pick an object/i.test(raw))throw Error('FARLOOK_PROMPT_UNEXPECTED');let cursor=await io.visibleCursor();
          if(cursor?.source!=='visible_cursor'||cursor.settled!==true||!Array.isArray(cursor.position))throw Error('FARLOOK_CURSOR_UNVERIFIED');
          for(let n=0;n<80&&!sameCoord(cursor.position,a.target);n++){
            const p=cursor.position,dx=Math.sign(a.target[0]-p[0]),dy=Math.sign(a.target[1]-p[1]),next=[p[0]+dx,p[1]+dy];
            raw=await key(dirKey(dirs.get(`${dx},${dy}`)));cursor=await io.visibleCursor();if(cursor?.source!=='visible_cursor'||cursor.settled!==true||!sameCoord(cursor.position,next))throw Error('FARLOOK_CURSOR_UNEXPECTED');
            // Live hterm 3.6.7 may replace 'Pick an object' with a species label while
            // the cursor remains in farlook. Avoid sending '.' when mode is uncertain.
            if(!/Pick an object/i.test(raw)){
              const observed=parseTTY(raw),label=observed?.message?.trim();
              if(!sameCoord(cursor.position,a.target)||sameCoord(cursor.position,before.position)||!observed.ok||!sameCoord(observed.position,before.position)||observed.status.turn!==before.turn||observed.status.hp!==before.hp||observed.status.hpMax!==before.hpMax||observed.status.ac!==before.ac||observed.status.statusText!==before.terminal.status.statusText||observed.status.branch!==before.terminal.status.branch||JSON.stringify(observed.map)!==JSON.stringify(before.map)||!label||label.length>100||!/^[A-Za-z][A-Za-z0-9 ()'-.]+$/.test(label)||/^(?:You|The|Really|What|In what|Nothing|Unknown|Never)\b/i.test(label))throw Error('FARLOOK_MODE_CHANGED');
              await key('Escape');return {verified:true,query:a.query,evidence:label,variant:'verified_target_label_cursor'};
            }
          }
          if(!sameCoord(cursor.position,a.target))throw Error('FARLOOK_TARGET_UNREACHED');raw=await key('.');const desc=firstLine(raw).trim();if(!desc||/Pick an object|--More--|\[[ynq]+\]/i.test(desc))throw Error('FARLOOK_RESULT_UNVERIFIED');await key('Escape');return {verified:true,query:a.query,evidence:desc};
        }
        throw Error('INSPECTION_VARIANT_UNSUPPORTED_NO_INPUT');
      }
      throw Error('UNSUPPORTED_ACTION_NO_INPUT');
    }finally{busy=false;}
  }
  return Object.freeze({observe,dispatch,supportedActions:Object.freeze([...supported])});
}

// Public candidate entry point: retain only the guarded submit path and read-only observe.
export function createGuardedTTY(io,config,{review=null}={}){const adapter=createTTYAdapter(io,config);return Object.freeze({observe:adapter.observe,submit:createGateway(adapter,{review}),supportedActions:adapter.supportedActions});}

// Narrow recovery helper: a single, already observed More-page acknowledgement
// tied to an in-flight authorized action. Never accepts arbitrary menu/yes input.
// A new guarded instance requires protocol-level reconciliation, never merely a key retry.
export async function acknowledgeExpectedMore(io,proof){
  if(!proof||proof.authorization!==true||proof.paused!==false||proof.controlVerified!==true||proof.singleOwner!==true||proof.inFlight!==true||typeof proof.expectedRaw!=='string')return {ok:false,reason:'RECOVERY_UNAUTHORIZED'};
  const raw=String(await io.readText()),head=firstLine(raw),parsed=parseTTY(raw);
  if(raw!==proof.expectedRaw||parsed.mode!=='more'||!head.includes('--More--')||/\[[ynq]+\]|What do you want to|In what direction|Really save/i.test(head))return {ok:false,reason:'RECOVERY_PROMPT_MISMATCH'};
  await io.pressKey('space');const result=String(await io.readText());return {ok:true,requiresReconcile:true,raw:result,parsed:parseTTY(result)};
}
