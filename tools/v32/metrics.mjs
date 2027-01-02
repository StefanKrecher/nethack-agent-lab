// Descriptive metrics only. Unknown/insufficient evidence is null, never zero.
export function summarizeRuns(runs){
  const completed=runs.filter(r=>['dead','ascended','ended'].includes(r.result));const depths=completed.map(r=>r.maxDepth).filter(Number.isInteger).sort((a,b)=>a-b),mid=Math.floor(depths.length/2);
  const med=depths.length?(depths.length%2?depths[mid]:(depths[mid-1]+depths[mid])/2):null;
  const keys=['quest','medusa','castleReached','gehennom','sanctum','amulet','astral','ascension'];
  const milestoneRates=Object.fromEntries(keys.map(k=>{const known=completed.filter(r=>typeof r.milestones?.[k]==='boolean');const achieved=known.filter(r=>r.milestones[k]).length;return [k,{achieved,known:known.length,unknown:completed.length-known.length,rate:known.length?achieved/known.length:null}]}));
  const knownTurns=completed.filter(r=>Number.isInteger(r.turns));
  return {completed:completed.length,successful:completed.filter(r=>r.result==='ascended').length,nonterminal:runs.filter(r=>!completed.includes(r)).length,turnsOfCompletedKnown:knownTurns.reduce((n,r)=>n+r.turns,0),turnsUnknown:completed.length-knownTurns.length,bestDepth:depths.length?depths.at(-1):null,medianDepth:med,milestoneRates};
}
// Event rows: {runId, encounterId, turn, ruleId, eligible:true/false/null,
// verdict, inputSent:true/false/null, violationConfirmed:true/false/null,
// preventedConfirmed:true/false/null, falseBlockConfirmed:true/false/null, resultVerification, observedOutcome}. Multiple actions in one encounter
// contribute at most one eligible encounter to the denominator for a rule.
export function summarizeDecisions(rows){
  const grouped=new Map();for(const e of rows){if(!e||!e.runId||!e.encounterId||!e.ruleId)continue;const key=[e.runId,e.encounterId,e.ruleId].join('|');if(!grouped.has(key))grouped.set(key,[]);grouped.get(key).push(e);}
  const out={};for(const events of grouped.values()){
    const id=events[0].ruleId,r=out[id]??={eligible:0,ineligible:0,unknown:0,blocked:0,preventedConfirmed:0,violationConfirmed:0,violationUnknown:0,falseBlockConfirmed:0,falseBlockUnknown:0,moveMismatchObserved:0};
    if(events.some(e=>e.eligible===true))r.eligible++;else if(events.some(e=>e.eligible===null||e.eligible===undefined)){r.unknown++;continue;}else{r.ineligible++;continue;}
    const blocked=events.filter(e=>e.verdict==='BLOCK'&&e.inputSent===false);if(blocked.length){r.blocked++;if(blocked.some(e=>e.falseBlockConfirmed===true))r.falseBlockConfirmed++;else if(!blocked.every(e=>e.falseBlockConfirmed===false))r.falseBlockUnknown++;}
    if(events.some(e=>e.resultVerification==='MOVE_MISMATCH'))r.moveMismatchObserved++;
    if(events.some(e=>e.preventedConfirmed===true))r.preventedConfirmed++;
    if(events.some(e=>e.violationConfirmed===true))r.violationConfirmed++;else if(!events.every(e=>e.violationConfirmed===false))r.violationUnknown++;
  }
  return out;
}
