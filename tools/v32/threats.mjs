// Base data is public/versioned, never live hidden state. Caller supplies a read-back
// verified, approved catalog; this does not manufacture current speed or weapon data.
const dangerEffects=new Set(['AD_DRST','AD_DRDX','AD_DRCO','AD_DRIN','AD_DRLI','AD_DISE','AD_STON','AD_SLIM','AD_PLYS','AD_CONF','AD_STUN','AD_SLEE','AD_WERE','AD_SPEL','AD_CLRC','AD_SAMU','AD_SITM','AD_SEDU','AD_WRAP','AD_STCK','AD_RUST','AD_CORR','AD_ENCH','AD_DISN','AD_DETH','AD_PEST','AD_FAMN','AD_BLND','AD_ELEC','AD_FIRE','AD_COLD','AD_ACID','AD_DGST']);
const poisonEffects=new Set(['AD_DRST','AD_DRDX','AD_DRCO']);
export function threatEstimator(catalog){
  if(catalog?.version!=='NetHack-3.6.7_Released'||!Array.isArray(catalog.monsters))throw Error('CATALOG_VERSION');
  const table=new Map(catalog.monsters.map(x=>[x.name.toLowerCase(),x]));
  return function estimate(t,{heroSpeed,heroSpeedVerified=false}={}){
    const base=table.get(String(t?.name??'').toLowerCase());
    if(!base||t.identity!=='confirmed')return {...t,baseKnown:false,requiresSpecificAssessment:true,maxBurst:null};
    const effects=[...new Set(base.attacks.filter(a=>dangerEffects.has(a.effect)).map(a=>a.effect))];
    const methods=[...new Set(base.attacks.map(a=>a.method))];
    const activeDice=base.attacks.filter(a=>a.method!=='AT_NONE').reduce((n,a)=>n+a.dice*a.sides,0);
    // Deliberately generous *planning* multiplier, not the exact scheduler. Current speed
    // must be known, otherwise no numeric combined estimate is asserted.
    const declaredSpeed=t.effectiveSpeedVerified===true&&Number.isFinite(t.effectiveSpeed)&&t.effectiveSpeed>=0?t.effectiveSpeed:null;
    const actionEnvelope=heroSpeedVerified===true&&Number.isFinite(heroSpeed)&&heroSpeed>0&&declaredSpeed!==null?Math.max(1,Math.ceil(declaredSpeed/heroSpeed)+1):null;
    const innateEnvelope=actionEnvelope===null?null:activeDice*actionEnvelope;
    const uncertainDamage=methods.some(m=>['AT_MAGC','AT_WEAP','AT_BREA','AT_SPIT','AT_GAZE','AT_ENGL'].includes(m))||effects.some(e=>['AD_SPEL','AD_CLRC','AD_DISE','AD_STON','AD_SLIM','AD_DRIN','AD_DETH','AD_DISN','AD_DGST','AD_DRST','AD_DRCO','AD_DRDX'].includes(e));
    // `maxBurst` is a conservative assessed figure only if external observed/source
    // analysis explicitly supplied it and covered dynamic attacks; otherwise null.
    // Never use innate dice alone as proof of maximum possible damage.
    const maxBurst=Number.isFinite(t.maxBurst)&&t.maxBurst>=0&&t.burstEvidenceVerified===true&&innateEnvelope!==null?Math.max(t.maxBurst,innateEnvelope):null;
    return {...t,baseKnown:true,baseSpeed:base.speed,baseAC:base.ac,baseLevel:base.level,baseMR:base.mr,baseAttacks:base.attacks,sourceLine:base.sourceLine,specialEffects:effects,poisonThreat:effects.some(e=>poisonEffects.has(e)),physicalPlanningEnvelope:innateEnvelope,actionEnvelope,requiresSpecificAssessment:uncertainDamage||maxBurst===null,maxBurst};
  };
}
