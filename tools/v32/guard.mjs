// Ensslin v3.2 CANDIDATE. Pure 3.6.7 decision filter; NO network, login or game inputs.
// A PASS means only that supplied observable evidence satisfies these rules, not survival.
import {verifyMove} from './observe.mjs';
export const VERSION = '3.2.0-rc4';
const MODES = new Set(['normal','menu','direction','item','confirmation','text','more']);
const TYPES = new Set(['move','melee','ranged','rest','wait','search','descend','ascend','enter_special','invoke','pickup_amulet','offer_amulet','kick_door','force_door','dig_wall','dig_down','wield','apply','wear','remove','read','quaff','zap','engrave','pray','close_door','open_door','pickup','drop','eat','prompt_response','observe','inspect','save']);
const DEFENSES = new Set(['retreat','cover','teleport','healing','sickness_cure','stoning_cure','sliming_cure','slow','sleep','elbereth','attack','dig','close_door','prayer','polymorph','safe_recovery','food']);
const STAGES = new Set(['early','mines','sokoban','midgame','medusa','castle','quest','gehennom','invocation','return','planes','astral']);
const RANGED_NAMES = /^(?:(?:(?:hill|stone|fire|frost|storm) )?giant|titan|ettin|soldier|captain|lieutenant|sergeant|shopkeeper|guard|(?:green-|woodland-|grey-)?elf|orc shaman|wizard of yendor|(?:master |arch-|demi-)?lich|(?:red |black |golden |guardian )?naga|aligned priest)$/i;
const POISON_NAMES = /(?:soldier ant|killer bee|quasit|rabid rat|water moccasin|snake|cobra|spider|scorpion|homunculus)/i;
const FLAYER_NAMES = /(?:mind flayer)/i;
const DEMON_NAMES = /(?:demogorgon|orcus|yeenoghu|juiblex|baalzebub|asmodeus|geryon|dispater)/i;
const WIZARD_NAMES = /wizard of yendor/i;
const TRUE = x => x === true;
const text = x => typeof x === 'string' && x.length > 0;
const int = x => Number.isInteger(x) && x >= 0;
const finite = x => Number.isFinite(x) && x >= 0;
const near = t => t.distance <= 2 || t.canReachNext === true;
const threatRisk = t => t.canReachNext !== false || t.lineDanger !== false || t.canOpenLine !== false;
const noncursed = i => i?.buc === 'uncursed' || i?.buc === 'blessed';
const ready = (i,s,charge=false) => i && i.runId===s.runId && i.known===true && i.accessible===true &&
  i.observedFrame===s.frameId && noncursed(i) && (!charge || (int(i.minCharges) && i.minCharges>0));
const byId = (s,id) => s.items.find(i=>i.id===id);
const same=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&a.length===2&&b.length===2&&a[0]===b[0]&&a[1]===b[1];
const tile=(s,p)=>Array.isArray(p)&&p.length===2&&p.every(int)&&Array.isArray(s.map)&&typeof s.map[p[1]]==='string'?s.map[p[1]][p[0]]:undefined;
const doorAt=(s,p)=>Array.isArray(s.observedDoors)?s.observedDoors.find(d=>same(d.position,p)&&d.observedFrame===s.frameId&&['open','closed','locked'].includes(d.state)):undefined;
function passable(s,p){const c=tile(s,p);if(!c||!Array.isArray(s.position))return false;if(Array.isArray(s.knownTraps)&&s.knownTraps.some(q=>same(q,p)))return false;if(s.threats.some(t=>same(t.position,p)))return false;if(['.','#','<','>'].includes(c))return true;if(['-','|'].includes(c)&&doorAt(s,p)?.state==='open')return true;const d=Array.isArray(s.observedTiles)?s.observedTiles.find(t=>same(t.position,p)&&t.glyph===c&&t.observedFrame===s.frameId):null;return !/[A-Za-z&@;:0-5^+| -]/.test(c)&&d?.passable===true&&d.noTrap===true;}
function levelEdge(s,a){return Array.isArray(s.levelEdges)?s.levelEdges.find(e=>e.id===a.edgeId&&e.observedFrame===s.frameId&&same(e.position,s.position)&&['up','down'].includes(e.direction)&&e.direction===(a.type==='ascend'?'up':a.type==='descend'?'down':a.entryDirection)&&STAGES.has(e.destinationStage)&&e.destinationStage===a.destination&&e.destinationDepth===a.destinationDepth&&e.underfootVerified===true&&s.underfootFrame===s.frameId&&s.underfoot===(e.direction==='up'?'upstairs':'downstairs')&&['observed_previous_visit','known_stair_branch','conservative_unknown'].includes(e.evidence)):undefined;}
const protection = (s,k) => s.protections[k] === true;
const noEscape = s => !(s.route.reachable===true && s.route.uncontested===true && s.route.observedFrame===s.frameId);
const hasReserves = s => s.reserve.observedFrame===s.frameId;
function basic(s,a) {
  const errs=[];
  if (!s || typeof s!=='object' || !a || typeof a!=='object') return ['MALFORMED'];
  if (!text(s.runId)||!text(s.frameId)||!int(s.turn)||!int(s.checkpointSequence)||!int(s.hp)||!int(s.hpMax)||s.hpMax===0||s.hp>s.hpMax||s.hp===0||!Number.isInteger(s.ac)||!int(s.intelligence)||!STAGES.has(s.stage)||!MODES.has(s.mode)) errs.push('FRAME_SCHEMA');
  if (!Array.isArray(s.position)||s.position.length!==2||!s.position.every(int)||!Array.isArray(s.threats)||!Array.isArray(s.items)||!Array.isArray(s.status)||!s.protections||!s.route||!s.reserve||!Array.isArray(s.map)||s.map.length!==21||s.map.some(r=>typeof r!=='string'||r.length!==80)||tile(s,s.position)!=='@') errs.push('FRAME_SCHEMA');
  if (!TYPES.has(a.type)||a.frameId!==s.frameId||a.runId!==s.runId) errs.push('STALE_PROPOSAL_OR_UNKNOWN_ACTION');
  if (s.version!=='3.6.7-1'&&s.version!=='3.6.7') errs.push('VERSION_UNSUPPORTED');
  if (!TRUE(s.authorization)||!TRUE(s.controlVerified)||!TRUE(s.runtimeCI)||!TRUE(s.singleOwner)||!TRUE(s.settled)||!TRUE(s.identityVerified)) errs.push('AUTHORITY_OR_OBSERVATION_UNVERIFIED');
  if (s.paused!==false) errs.push('PAUSED');
  if ((s.threatsComplete!==true||s.hazardAssessmentComplete!==true)&&!['observe','inspect'].includes(a.type)) errs.push('THREAT_UNCERTAIN');
  if (s.reserve && (!['foodTurns','independentEscapeCount','healingCount','curseRemovalCount','deterministicSicknessCures','offensiveControlCount'].every(k=>s.reserve[k]===null||int(s.reserve[k]))||typeof s.reserve.backupProtected!=='boolean')) errs.push('RESERVE_SCHEMA');
  if (!int(s.stalledTurns)||!int(s.dustFailuresAtPosition)||typeof s.curseSinceInventory!=='boolean'||typeof s.teleportAllowed!=='boolean'||typeof s.warningUnknown!=='boolean'||typeof s.safetyForRest!=='boolean') errs.push('RISK_SCHEMA');
  if (Array.isArray(s.threats) && s.threats.some(t=>!t||!text(t.id)||!text(t.name)||!finite(t.distance)||!['hostile','peaceful','tame','unknown'].includes(t.attitude)||!['confirmed','unknown'].includes(t.identity)||[t.canReachNext,t.lineDanger,t.canOpenLine].some(v=>typeof v!=='boolean')||!(t.maxBurst===null||finite(t.maxBurst)))) errs.push('THREAT_SCHEMA');
  if (Array.isArray(s.items) && (new Set(s.items.map(i=>i?.id)).size!==s.items.length||s.items.some(i=>!i||!text(i.id)))) errs.push('INVENTORY_SCHEMA');
  if (s.mode!=='normal'&&a.type!=='prompt_response'&&a.type!=='observe'&&a.type!=='save') errs.push('WRONG_INPUT_MODE');
  if (a.type==='prompt_response' && (s.mode==='normal'||s.promptToken!==a.promptToken||!text(s.promptToken)||!TRUE(a.expectedResponse)||!TRUE(a.verifiedMeaning))) errs.push('PROMPT_UNVERIFIED');
  return [...new Set(errs)];
}
function classify(s) {
  const reasons=[]; const hostile=s.threats.filter(t=>t.attitude==='hostile'||t.attitude==='unknown');
  for(const t of hostile) {
    if(t.identity==='unknown'&&threatRisk(t)) reasons.push('UNKNOWN_HOSTILE');
    if((POISON_NAMES.test(t.name)||t.poisonThreat===true)&&!protection(s,'poison')&&near(t)) reasons.push('POISON_CONTACT');
    if(FLAYER_NAMES.test(t.name)&& (s.intelligence<=10||!protection(s,'brainAttackCounter')) && (near(t)||t.lineDanger||t.canOpenLine)) reasons.push('BRAIN_DRAIN');
    if((RANGED_NAMES.test(t.name)||t.rayCapable===true)&&!(protection(s,'magic')&&protection(s,'reflection'))&&!(t.rayTypeKnown===true&&t.rayEffectMitigated===true&&t.specialAssessmentVerified===true)&&(t.lineDanger||t.canOpenLine)) reasons.push('UNPROTECTED_RAY');
    if((t.specialEffects??[]).includes('AD_STON')&&(!protection(s,'stoningCounter'))&&(near(t)||t.lineDanger))reasons.push('STONING_CONTACT');
    if((t.specialEffects??[]).includes('AD_SLIM')&&!protection(s,'slimingCounter')&&near(t))reasons.push('SLIMING_CONTACT');
    if((t.specialEffects??[]).includes('AD_DISE')&&near(t))reasons.push('DISEASE_CONTACT');
    if(DEMON_NAMES.test(t.name)&&threatRisk(t)) reasons.push('DEMON_CONTACT');
    if(WIZARD_NAMES.test(t.name)&&threatRisk(t)) reasons.push('WIZARD_CONTACT');
    if(/shopkeeper/i.test(t.name)&&t.attitude==='hostile') reasons.push('ANGRY_SHOPKEEPER');
    if(threatRisk(t)&&t.maxBurst===null)reasons.push('UNKNOWN_BURST');
    if(threatRisk(t)&&t.requiresSpecificAssessment===true&&t.specialAssessmentVerified!==true)reasons.push('THREAT_SPECIFIC_UNRESOLVED');
  }
  const nearby=hostile.filter(t=>t.canReachNext||t.lineDanger||t.canOpenLine);
  if(s.warningUnknown===true)reasons.push('WARNING_UNRESOLVED');
  const peak=nearby.reduce((sum,t)=>sum+(t.maxBurst??0),0);
  if(nearby.length&&peak>=s.hp) reasons.push('LETHAL_BURST');
  if(nearby.length>=2&&peak*2>=s.hp) reasons.push('PINCER');
  if(s.hp/s.hpMax<0.35 || (nearby.length&&s.hp/s.hpMax<0.60)) reasons.push('LOW_HP');
  if(s.status.some(x=>['terminal_illness','food_poisoning','stoning','sliming','strangled','drowning','grabbed','paralyzed','weak','fainting','fainted','starved'].includes(x))) reasons.push('URGENT_STATUS');
  if(nearby.length&&s.status.some(x=>['confused','stunned','blind','wounded_legs','burdened'].includes(x))) reasons.push('IMPAIRED_UNDER_THREAT');
  return {hostile,nearby,peak,reasons:[...new Set(reasons)],critical:reasons.length>0};
}
function defense(s,a,r) {
  const k=a.defense; if(!DEFENSES.has(k))return ['MISSING_VERIFIED_RESPONSE'];
  if(a.single!==true||a.effectFrame!==s.frameId)return ['RESPONSE_NOT_SINGLE_OR_STALE'];
  const target=s.threats.find(t=>t.id===a.targetId);
  const i=byId(s,a.itemId); const errs=[];
  if(k==='food'){
    if(a.type!=='eat'||!ready(i,s)||!TRUE(a.foodVerified)||!TRUE(a.safeNutrition)||!TRUE(a.mealLocationSafe)||r.nearby.length||s.warningUnknown!==false||s.status.some(x=>['terminal_illness','food_poisoning','stoning','sliming','strangled'].includes(x)))errs.push('FOOD_RESPONSE_UNSAFE');
  } else if(k==='safe_recovery'){
    if(a.type!=='rest'||r.nearby.length||s.warningUnknown!==false||s.safetyForRest!==true||s.status.some(x=>['terminal_illness','food_poisoning','stoning','sliming','strangled','drowning','grabbed','paralyzed','weak','fainting','fainted','starved'].includes(x)))errs.push('RECOVERY_UNSAFE');
  } else if(k==='polymorph') {
    if(a.type!=='zap'||!ready(i,s,false)||i.identity!=='wand of polymorph'||!target||target.attitude!=='hostile'||target.identity!=='confirmed'||a.selfTarget!==false||a.clearLine!==true||a.effectApplicable!==true||a.replacementRiskAcknowledged!==true)errs.push('POLYMORPH_NOT_VALID');
    else errs.push('POLYMORPH_LAST_RESORT');
  } else if(['retreat','cover'].includes(k)) {
    if(!['move','ascend','descend'].includes(a.type)||(['ascend','descend'].includes(a.type)&&(!r.critical||!levelEdge(s,a)))||!TRUE(a.reachable)||!TRUE(a.interruptsThreat)||!TRUE(a.noKnownTrap)||!TRUE(a.safeArrival)||a.routeFrame!==s.frameId)errs.push('RETREAT_NOT_PROVEN');
    if(k==='cover'&&a.solidCover!==true)errs.push('COVER_NOT_SOLID');
  } else if(k==='teleport') {
    if(s.teleportAllowed!==true||!ready(i,s,a.type==='zap')||!((i.identity==='wand of teleportation'&&a.type==='zap')||(i.identity==='scroll of teleportation'&&a.type==='read'))||!TRUE(a.selfTarget))errs.push('TELEPORT_NOT_READY');
  } else if(k==='dig') {
    if(a.type!=='zap'||a.digDirection!=='down'||!r.critical||s.digEscapeVerified!==true||s.underfootFrame!==s.frameId||!['floor','corridor'].includes(s.underfoot)||!ready(i,s,true)||i.identity!=='wand of digging'||a.digLegal!==true||a.digDirectionVerified!==true||a.landingRiskAssessed!==true)errs.push('DIG_NOT_READY');
  } else if(k==='healing'||k==='sickness_cure'||k==='stoning_cure'||k==='sliming_cure') {
    if(!ready(i,s))errs.push('CURE_NOT_READY');
    const id=i?.identity;
    if((id?.startsWith('potion of ')&&a.type!=='quaff')||(id==='lizard corpse'&&a.type!=='eat')||(id==='scroll of fire'&&a.type!=='read')||(!id?.startsWith('potion of ')&&id!=='lizard corpse'&&id!=='scroll of fire'))errs.push('CURE_COMMAND_MISMATCH');
    if(k==='healing'&&!['potion of healing','potion of extra healing','potion of full healing'].includes(id))errs.push('CURE_WRONG_EFFECT');
    if(k==='sickness_cure'&&!(id==='potion of extra healing'||id==='potion of full healing'||(id==='potion of healing'&&i.buc==='blessed')||(id==='potion of water'&&i.buc==='blessed'&&s.holyWaterCures===true)))errs.push('CURE_WRONG_EFFECT');
    if(k==='stoning_cure'&&!(id==='lizard corpse'||(id==='potion of acid'&&a.acidDamageSurvivable===true)))errs.push('CURE_WRONG_EFFECT');
    if(k==='sliming_cure'&&!(id==='scroll of fire'&&a.fireCureVerified===true&&a.fireDamageSurvivable===true&&!s.status.includes('confused')))errs.push('CURE_WRONG_EFFECT');
    if(r.reasons.includes('URGENT_STATUS')&&s.status.includes('terminal_illness')&&k!=='sickness_cure')errs.push('HEAL_DOES_NOT_CURE_DISEASE');
    if(s.status.includes('stoning')&&k!=='stoning_cure')errs.push('WRONG_STONING_RESPONSE');
    if(s.status.includes('sliming')&&k!=='sliming_cure')errs.push('WRONG_SLIMING_RESPONSE');
  } else if(k==='slow'||k==='sleep') {
    if(!ready(i,s,true)||i.identity!==('wand of '+(k==='slow'?'slow monster':'sleep'))||a.type!=='zap'||!target||target.attitude!=='hostile'||!TRUE(a.clearLine)||!TRUE(a.effectApplicable)||a.effectKnownResistance!==false)errs.push('CONTROL_NOT_READY');
  } else if(k==='elbereth') {
    // Dust is stochastic. It is never a guarantee, even with correct typing.
    if(a.type!=='engrave'||!['burn','carve','dust'].includes(a.medium)||!TRUE(a.surfaceValid)||!TRUE(a.wardTargetSusceptible)||r.reasons.some(x=>['UNPROTECTED_RAY','WIZARD_CONTACT','DEMON_CONTACT','BRAIN_DRAIN'].includes(x)))errs.push('WARD_NOT_VALID_FOR_THREAT');
    if(a.medium!=='dust'&&(!ready(i,s,true)||!['wand of digging','wand of fire','wand of lightning'].includes(i.identity)))errs.push('WARD_RESOURCE_NOT_READY');
    if(a.medium==='dust' && (s.dustFailuresAtPosition>=2||r.nearby.some(t=>near(t))&&r.peak>=s.hp))errs.push('DUST_NOT_RELIABLE_ENOUGH');
  } else if(k==='attack') {
    if(!['melee','ranged'].includes(a.type)||!target||target.attitude!=='hostile'||target.identity!=='confirmed'||!TRUE(a.clearLine)||!TRUE(a.damageAssessed)||!TRUE(a.isolated)||!TRUE(a.immediateThreatReduction)||s.hp<=r.peak||r.reasons.some(x=>['BRAIN_DRAIN','UNPROTECTED_RAY','DEMON_CONTACT','WIZARD_CONTACT','ANGRY_SHOPKEEPER','URGENT_STATUS'].includes(x)))errs.push('OFFENSE_NOT_RELIABLE_DEFENSE');
    if(POISON_NAMES.test(target?.name??'')&&!protection(s,'poison')&&target?.canReachNext===true&&!TRUE(a.noSaferVerifiedAlternative))errs.push('POISON_ATTACK_OPTIONAL');
  } else if(k==='close_door') {
    if(a.type!=='close_door'||!TRUE(a.reachable)||!TRUE(a.doorCanActuallyContain)||a.routeFrame!==s.frameId)errs.push('DOOR_NOT_RELIABLE');
  } else if(k==='prayer') {
    if(a.type!=='pray'||!TRUE(a.prayerEligibilityVerified)||!TRUE(a.prayerEffectVerified)||!TRUE(a.prayerCanComplete))errs.push('PRAYER_NOT_READY');
  }
  return errs;
}
export function deriveReserves(s) {
  const modes=new Set(),potentialModes=new Set();let healingCount=0,totalHealing=0,curseRemovalCount=0,readyCurseRemoval=0,deterministicSicknessCures=0,readySicknessCures=0,offensiveControlCount=0,protectedCures=0;
  for(const i of s.items) {
    // Accessible and protected reserve are separately accounted; never count guessed identities or charges.
    if(!i||i.runId!==s.runId||i.known!==true||i.observedFrame!==s.frameId||!noncursed(i)||!Number.isInteger(i.quantity)||i.quantity<1)continue;
    if(i.accessible!==true&&i.protectedBackup!==true)continue;
    const n=i.quantity,id=i.identity,charged=int(i.minCharges)&&i.minCharges>0;
    if(i.accessible===true&&(id==='scroll of teleportation'||(id==='wand of teleportation'&&charged))){potentialModes.add('teleport');if(s.teleportAllowed===true)modes.add('teleport');}
    if(i.accessible===true&&id==='wand of digging'&&charged){potentialModes.add('digging');if(s.digEscapeVerified===true)modes.add('digging');}
    if(i.accessible===true&&id==='Orb of Fate'&&i.levelTeleportReady===true){potentialModes.add('level_teleport_orb');if(s.levelTeleportAllowed===true)modes.add('level_teleport_orb');}
    if(['potion of healing','potion of extra healing','potion of full healing'].includes(id)){totalHealing+=n;if(i.accessible===true)healingCount+=n;}
    if((id==='scroll of remove curse'&&i.buc==='blessed')||(id==='potion of water'&&i.buc==='blessed')){curseRemovalCount+=n;if(i.accessible===true)readyCurseRemoval+=n;}
    if(id==='potion of extra healing'||id==='potion of full healing'||(id==='potion of healing'&&i.buc==='blessed')||(id==='potion of water'&&i.buc==='blessed'&&s.holyWaterCures===true)){deterministicSicknessCures+=n;if(i.accessible===true)readySicknessCures+=n;if(i.protectedBackup===true&&i.accessible!==true)protectedCures+=n;}
    if(i.accessible===true&&charged&&['wand of death','wand of sleep','wand of cancellation','wand of cold','wand of fire','wand of lightning','wand of slow monster'].includes(id))offensiveControlCount++;
  }
  return {independentEscapeCount:modes.size,potentialEscapeCount:potentialModes.size,escapeModes:[...modes],healingCount,totalHealing,curseRemovalCount,readyCurseRemoval,deterministicSicknessCures,readySicknessCures,offensiveControlCount,backupProtected:protectedCures>0};
}
function strategy(s,a,r) {
  const errs=[];
  if((['kick_door','force_door'].includes(a.type)||(a.type==='dig_wall'&&a.doorAffected!==false))&&a.ownership!=='nonshop_confirmed')errs.push('UNKNOWN_DOOR_OWNERSHIP');
  if(a.type==='dig_wall'&&a.rayPathVerified!==true)errs.push('DIG_PATH_UNKNOWN');
  if(a.type==='dig_down'&&a.defense!=='dig')errs.push('DIG_DOWN_NOT_JUSTIFIED');
  if(a.type==='wield'||a.type==='apply'||a.type==='wear'||a.type==='read'||a.type==='quaff'||a.type==='zap') {
    const i=byId(s,a.itemId);
    if(!ready(i,s,a.type==='zap'))errs.push('ITEM_OR_BUC_OR_CHARGE_UNKNOWN');
    if(s.curseSinceInventory===true)errs.push('STALE_BUC_AFTER_CURSE');
  }
  const levelChange=['descend','ascend','enter_special'].includes(a.type);
  const edge=levelChange?levelEdge(s,a):null;
  if(levelChange&&!edge)errs.push('LEVEL_EDGE_UNVERIFIED');
  if(levelChange&&edge?.evidence==='conservative_unknown'&&(!int(edge.destinationDepth)||edge.destinationDepth>=20)&&!['medusa','castle','gehennom','invocation','return','planes','astral'].includes(edge.destinationStage))errs.push('SPECIAL_DESTINATION_UNCERTAIN');
  const emergencyEntry=levelChange&&r.critical&&a.defense==='retreat'&&edge&&edge.safeArrivalVerified===true&&edge.returnVerified===true;
  if((levelChange&&!emergencyEntry)||['invoke','pickup_amulet'].includes(a.type)) {
    if(noEscape(s)||s.route.returnVerified!==true)errs.push('RETURN_ROUTE_UNVERIFIED');
    if(!hasReserves(s)||s.reserve.foodTurns===null||!finite(s.reserve.foodTurns)||s.reserve.foodTurns<100)errs.push('FOOD_RESERVE_UNVERIFIED');
    if(a.type==='descend'&&(!text(a.destination)||a.destinationAssessed!==true))errs.push('DESTINATION_UNASSESSED');
    if(a.type==='descend'&&['early','mines','sokoban','midgame'].includes(a.destination)){
      const early=s.earlyReadiness;
      if(!early||early.observedFrame!==s.frameId||!TRUE(early.basicArmor)||!TRUE(early.nutrition)||!TRUE(early.actualRetreat)||!TRUE(early.knownWeapon)||(!TRUE(early.ranged)&&!TRUE(early.petOrAlternative)))errs.push('EARLY_READINESS');
      if(!int(a.destinationDepth)&&a.destinationDepth!==null)errs.push('DESTINATION_DEPTH_UNKNOWN');
      // Depth alone never grants safety; higher early exposure without poison resistance requires a bounded alternative.
      if((a.destinationDepth===null||a.destinationDepth>=8)&&!protection(s,'poison')){
        if(!TRUE(a.boundedRecon)||!TRUE(a.immediateReturnVerified)||!TRUE(early?.verifiedResponse)||!text(a.resourceObjective))errs.push('EARLY_POISON_GATE');
        else errs.push('EARLY_POISON_RECON_REVIEW');
      }
    }
    const dest=edge?.destinationStage??a.destination??s.stage;
    if(!STAGES.has(dest))errs.push('DESTINATION_UNASSESSED');
    if(['medusa','castle','gehennom','invocation','return','planes','astral'].includes(dest)||['invoke','pickup_amulet'].includes(a.type)) {
      const actual=deriveReserves(s);
      if(['independentEscapeCount','healingCount','curseRemovalCount','deterministicSicknessCures','offensiveControlCount'].some(k=>s.reserve[k]>actual[k])||(s.reserve.backupProtected===true&&actual.backupProtected!==true))errs.push('RESERVE_NOT_EVIDENCED');
      if(!protection(s,'magic')||!protection(s,'reflection'))errs.push('SPECIAL_MR_REFLECTION');
      const segmentEscape=actual.independentEscapeCount>0||(s.route.segmentAlternativeVerified===true&&!noEscape(s)&&s.route.returnVerified===true);
      if(!protection(s,'poison')||!segmentEscape||actual.healingCount<1)errs.push('SPECIAL_SURVIVAL_KIT');
      if(dest==='medusa'&&(!protection(s,'petrificationPlan')||!protection(s,'waterCrossing')))errs.push('MEDUSA_ROUTE_PROTECTION');
      if(dest==='castle'&&(!protection(s,'brainAttackCounter')||s.route.noTeleportAlternateVerified!==true))errs.push('CASTLE_FLAYER_EXIT');
      if(['gehennom','invocation','return','planes','astral'].includes(dest)||['invoke','pickup_amulet'].includes(a.type)) {
        if(!hasReserves(s)||actual.potentialEscapeCount<2||!segmentEscape||actual.totalHealing<2||actual.healingCount<1||actual.readyCurseRemoval<1||actual.deterministicSicknessCures<2||actual.readySicknessCures<1||s.reserve.foodTurns<500||s.reserve.offensiveControlCount<1||!TRUE(s.reserve.backupProtected))errs.push('ENDGAME_RESERVE_BUDGET');
        if(!TRUE(a.returnPlanVerified)||!TRUE(a.demonPlanVerified)||!int(s.route.expectedReturnTurns)||s.route.expectedReturnTurns===0||s.reserve.foodTurns<s.route.expectedReturnTurns+Math.max(200,Math.ceil(s.route.expectedReturnTurns*0.3)))errs.push('ENDGAME_RETURN_OR_DEMON_PLAN');
      }
      if(a.type==='invoke'&&!TRUE(a.ritualVerified))errs.push('INVOCATION_UNVERIFIED');
    }
  }
  if(a.type==='offer_amulet'&&(!TRUE(a.genuineAmuletVerified)||!TRUE(a.altarAlignmentVerified)||!TRUE(a.highAltarVerified)))errs.push('OFFER_UNVERIFIED');
  if(['rest','wait','search'].includes(a.type)&&(r.nearby.length||s.warningUnknown===true||s.safetyForRest!==true))errs.push('REST_UNSAFE');
  if(a.type==='pray'&&(!TRUE(a.prayerEligibilityVerified)||!TRUE(a.prayerEffectVerified)||!TRUE(a.prayerCanComplete)))errs.push('PRAYER_UNVERIFIED');
  if(a.type==='enter_special'&&!['up','down'].includes(a.entryDirection))errs.push('SPECIAL_ENTRY_DIRECTION');
  if(a.type==='move'&&(!TRUE(a.reachable)||!TRUE(a.noKnownTrap)||a.routeFrame!==s.frameId||!Array.isArray(a.target)||a.target.length!==2||!a.target.every(int)||Math.max(Math.abs(a.target[0]-s.position[0]),Math.abs(a.target[1]-s.position[1]))!==1))errs.push('MOVE_UNVERIFIED');
  if(a.type==='move'&&Array.isArray(a.target)&&a.target.length===2){
    const [x,y]=s.position,[tx,ty]=a.target;if(!passable(s,a.target)||((tx!==x&&ty!==y)&&(!passable(s,[tx,y])||!passable(s,[x,ty]))))errs.push('MAP_TILE_NOT_VERIFIED');
  }
  if(['open_door','close_door','kick_door','force_door'].includes(a.type)){
    const d=doorAt(s,a.target);if(!TRUE(a.doorObserved)||!TRUE(a.reachable)||a.routeFrame!==s.frameId||!d||!same(d.position,a.target)||Math.abs(a.target[0]-s.position[0])+Math.abs(a.target[1]-s.position[1])!==1||!['+','-','|'].includes(tile(s,a.target))||(a.type==='close_door'&&d.state!=='open')||(a.type==='open_door'&&d.state==='open'))errs.push('DOOR_UNVERIFIED');
    if(['kick_door','force_door'].includes(a.type)&&d?.ownership!=='nonshop_confirmed')errs.push('UNKNOWN_DOOR_OWNERSHIP');
  }
  if(a.type==='zap'&&a.defense===undefined&&(!TRUE(a.useEffectVerified)||!TRUE(a.directionVerified)))errs.push('ZAP_EFFECT_DIRECTION_UNVERIFIED');
  if(a.type==='engrave'&&a.itemId!==undefined&&a.defense===undefined){const i=byId(s,a.itemId);if(!i||!noncursed(i)||i.observedFrame!==s.frameId||i.runId!==s.runId||i.accessible!==true||(!i.known&&(!TRUE(a.safeIdentificationTest)||r.nearby.length||s.safetyForRest!==true)))errs.push('ENGRAVING_TEST_UNSAFE');}
  if(a.type==='pickup'&&(!TRUE(a.objectObserved)||a.ownership==='unknown'||!['own','unowned','paid'].includes(a.ownership)))errs.push('PICKUP_UNVERIFIED');
  if(a.type==='eat'&&a.defense===undefined&&(!TRUE(a.foodVerified)||!TRUE(a.safeNutrition)||!TRUE(a.mealLocationSafe)))errs.push('FOOD_UNVERIFIED');
  if(a.type==='engrave'&&a.defense===undefined&&(!TRUE(a.surfaceValid)||!TRUE(a.mediumVerified)))errs.push('ENGRAVING_UNVERIFIED');
  if(['melee','ranged'].includes(a.type)) {
    const t=s.threats.find(t=>t.id===a.targetId);
    if(!t||t.identity!=='confirmed'||t.attitude!=='hostile'||a.clearLine!==true||a.damageAssessed!==true||a.retreatAssessed!==true)errs.push('COMBAT_UNVERIFIED');
    if(a.type==='ranged'){const i=byId(s,a.itemId);if(!ready(i,s,false)||i.projectileVerified!==true||a.lineBehindVerified!==true)errs.push('PROJECTILE_UNVERIFIED');}
    if(t&&a.type==='melee'&&(POISON_NAMES.test(t.name)||t.poisonThreat===true)&&!protection(s,'poison')&&a.defense!=='attack')errs.push('POISON_MELEE_OPTIONAL');
    if(t&&a.type==='melee'&&((/floating eye/i.test(t.name)&&!protection(s,'floatingEyeCounter'))||(/cockatrice|chickatrice/i.test(t.name)&&!protection(s,'stoningCounter'))||(/rust monster|disenchanter/i.test(t.name)&&!TRUE(a.equipmentRiskMitigated))))errs.push('PASSIVE_ATTACK_UNMITIGATED');
  }
  if(s.stalledTurns>=100 && a.type==='search'&&a.newEvidence!==true)errs.push('STALL_SEARCH_REPEAT');
  return errs;
}
// A narrowly scoped exception for a live emergency with no reliable option.
// This is review-required, never a self-approved PASS. Identity, authority, mode,
// item knowledge, legality, route/target, shop and current evidence remain hard.
const FALLBACK_REASONS=new Set(['DUST_NOT_RELIABLE_ENOUGH','OFFENSE_NOT_RELIABLE_DEFENSE','POISON_ATTACK_OPTIONAL','ITEM_OR_BUC_OR_CHARGE_UNKNOWN','POLYMORPH_LAST_RESORT']);
function fallbackEligible(s,a,r,reasons) {
  const e=a.emergencyFallback;
  if(!r.critical||!e||e.frameId!==s.frameId||!text(e.rationale)||!text(e.failurePlan)||!Array.isArray(e.alternatives)||e.alternatives.length<2||new Set(e.alternatives.map(x=>x.kind)).size<2||e.alternatives.some(x=>!text(x.kind)||x.available!==false||!text(x.reason))||!reasons.length||reasons.some(x=>!FALLBACK_REASONS.has(x)&&!(x==='RETREAT_NOT_PROVEN'&&a.defense==='retreat'&&a.type==='move'&&a.residualRiskRetreat===true)))return false;
  if(a.defense==='retreat'){
    if(a.type!=='move'||a.residualRiskRetreat!==true||reasons.length!==1||reasons[0]!=='RETREAT_NOT_PROVEN'||a.reachable!==true||a.noKnownTrap!==true||a.routeFrame!==s.frameId||s.warningUnknown!==false||s.threatsComplete!==true||s.hazardAssessmentComplete!==true||s.status.some(x=>['terminal_illness','food_poisoning','stoning','sliming','strangled','drowning','grabbed','paralyzed','fainting','fainted','starved','blind','confused','stunned','hallucinating','wounded_legs','burdened','stressed','strained','overtaxed','overloaded'].includes(x)))return false;
    // Strict lower-risk geometry, NOT a claim of safe arrival or complete interruption.
    // No new line-of-fire or unknown threat, no concealment of residual damage possibility.
    if(!Array.isArray(a.target)||!passable(s,a.target)||!r.hostile.length||r.hostile.some(t=>t.identity!=='confirmed'||t.attitude!=='hostile'||!Array.isArray(t.position)||t.lineDanger!==false||t.canOpenLine!==false||t.rayCapable===true||RANGED_NAMES.test(t.name)||t.baseKnown!==true||!Array.isArray(t.baseAttacks)||!t.baseAttacks.length||t.baseAttacks.some(a=>!['AT_BITE','AT_TUCH','AT_CLAW','AT_KICK','AT_BUTT','AT_STNG','AT_HUGS','AT_NONE','AT_TENT'].includes(a.method))||same(t.position,a.target)))return false;
    const dist=(x,y)=>Math.max(Math.abs(x[0]-y[0]),Math.abs(x[1]-y[1]));
    if(r.hostile.some(t=>t.distance!==dist(t.position,s.position)||dist(t.position,a.target)<dist(t.position,s.position)))return false;
    return r.hostile.filter(t=>near(t)).length>0&&r.hostile.filter(t=>near(t)).every(t=>dist(t.position,a.target)>dist(t.position,s.position));
  }
  if(a.defense==='polymorph')return ready(byId(s,a.itemId),s,false)&&a.clearLine===true&&a.selfTarget===false;
  if(a.defense==='elbereth')return a.medium==='dust'&&a.surfaceValid===true&&a.wardTargetSusceptible===true;
  if(a.defense==='attack')return a.damageAssessed===true&&a.isolated===true&&a.clearLine===true&&a.immediateThreatReduction===true;
  return false;
}
// Exact observed ward and physical reach are distinct. Only source-audited
// species in this narrow pilot whitelist: no generic inference from a glyph,
// an arbitrary flee message, or an arbitrary melee profile.
const WARD_PILOT_SPECIES=new Set(['water moccasin','rust monster']);
function wardRecoveryEligible(s,a,r,reasons) {
  const w=a.wardRecovery;
  if(a.type!=='rest'||a.defense!=='safe_recovery'||a.single!==true||a.effectFrame!==s.frameId||!w||w.frameId!==s.frameId||w.turn!==s.turn||!same(w.position,s.position)||w.sourceVerified!==true||w.residualRiskAcknowledged!==true||w.offscreenReviewed!==true||!text(w.rationale)||s.hp>=s.hpMax||s.warningUnknown!==false||s.threatsComplete!==true||s.hazardAssessmentComplete!==true||s.status.length||!['early','mines','sokoban','midgame'].includes(s.stage))return false;
  const t=s.terminal;
  if(!t?.ok||!same(t.position,s.position)||t.status?.turn!==s.turn||t.status.branch!==`Dlvl:${t.status.depth}`||!Number.isInteger(t.status.depth)||t.status.depth<1||t.status.depth>=20||!/^Something is written here in the dust\.\s+You read: "Elbereth"\.\s+You see no objects here\.$/.test(t.message??'')||!Array.isArray(t.warnings)||t.warnings.length||!Array.isArray(t.unknown)||t.unknown.length)return false;
  if(!reasons.length||reasons.some(x=>!['REST_UNSAFE','RECOVERY_UNSAFE','WARD_RECOVERY_REVIEW'].includes(x)))return false;
  const permitted=t=>t.identity==='confirmed'&&t.attitude==='hostile'&&WARD_PILOT_SPECIES.has(t.name)&&t.baseKnown===true&&t.evidenceFrame===s.frameId&&t.lineDanger===false&&t.canOpenLine===false&&t.rayCapable!==true&&Array.isArray(t.baseAttacks)&&t.baseAttacks.length>0&&t.baseAttacks.every(a=>['AT_BITE','AT_TUCH','AT_NONE'].includes(a.method));
  if(!Array.isArray(t.monsterGlyphs)||t.monsterGlyphs.length!==r.hostile.length||r.hostile.some(x=>!permitted(x)||!Array.isArray(x.position)||!t.monsterGlyphs.some(g=>same([g.x,g.y],x.position)&&g.glyph===x.glyph)))return false;
  if(!Array.isArray(w.knownOffscreen)||w.knownOffscreen.length>4||new Set(w.knownOffscreen.map(x=>x.id)).size!==w.knownOffscreen.length||w.knownOffscreen.some(x=>!text(x.id)||!WARD_PILOT_SPECIES.has(x.name)||x.identity!=='confirmed'||x.lastSeenTurn>s.turn||!int(x.lastSeenTurn)||!int(x.fledAtTurn)||x.fledAtTurn<x.lastSeenTurn||x.fledAtTurn>s.turn||x.source!=='direct_terminal_observation'||x.contradictoryEvidence!==false||r.hostile.some(t=>t.id===x.id)))return false;
  const history=s.wardThreatHistory;
  if(!history||history.runId!==s.runId||history.frameId!==s.frameId||history.branch!==t.status.branch||history.checkpointSequence!==s.checkpointSequence||history.checkpointReviewed!==true||!Array.isArray(history.knownOffscreen)||actionFingerprint(history.knownOffscreen)!==actionFingerprint(w.knownOffscreen))return false;
  // We do NOT set canReachNext=false and do NOT assert safety. A new reviewed
  // one-action permit requires a fresh exact look_here on every future frame.
  return r.hostile.length+w.knownOffscreen.length>0;
}
function plannedFightEligible(s,a,r,reasons) {
  // Planned mandatory confrontation can be reviewed, never automatically certified.
  if(!r.critical||a.defense!=='attack'||!text(a.planId)||a.planFrame!==s.frameId||!TRUE(a.fightPrerequisitesVerified)||!TRUE(a.fightExitVerified)||!TRUE(a.damageAssessed)||!TRUE(a.clearLine)||!TRUE(a.isolated)||!TRUE(a.immediateThreatReduction)||!reasons.length||reasons.some(x=>x!=='OFFENSE_NOT_RELIABLE_DEFENSE'))return false;
  const t=s.threats.find(t=>t.id===a.targetId);if(!t||t.attitude!=='hostile'||t.identity!=='confirmed'||s.hp<=r.peak||r.nearby.length>1)return false;
  const res=deriveReserves(s);if(!protection(s,'magic')||!protection(s,'reflection')||res.independentEscapeCount<1||res.healingCount<1)return false;
  if(FLAYER_NAMES.test(t.name)&&(!protection(s,'brainAttackCounter')||s.intelligence<=10))return false;
  if(DEMON_NAMES.test(t.name)&&res.deterministicSicknessCures<2)return false;
  if(r.reasons.some(x=>['URGENT_STATUS','ANGRY_SHOPKEEPER','POISON_CONTACT','UNPROTECTED_RAY','LOW_HP'].includes(x)))return false;
  return true;
}
export function assess(s,a) {
  try {
    const base=basic(s,a); if(base.length)return {verdict:'BLOCK',level:'unknown',reasons:base,requiredReview:false};
    if(a.type==='observe')return {verdict:'PASS',level:'nonturn',reasons:[],requiredReview:false};
    if(a.type==='save')return {verdict:'BLOCK',level:'nonturn',reasons:['SAVE_OUTSIDE_GAMEPLAY_GATEWAY_USE_NATIVE_HANDOFF_PROTOCOL'],requiredReview:false};
    if(a.type==='inspect'){const valid=['inventory','look_here','attributes','farlook'].includes(a.query)&&a.single===true&&s.mode==='normal'&&(a.query!=='farlook'||(Array.isArray(a.target)&&a.target.length===2&&a.target.every(int)&&a.target[0]<80&&a.target[1]<21));return {verdict:valid?'PASS':'BLOCK',level:'nonturn',reasons:valid?[]:['INSPECTION_UNVERIFIED'],requiredReview:false};}
    const r=classify(s), errs=strategy(s,a,r); const d=a.defense!==undefined?defense(s,a,r):[];
    if(r.critical&&a.defense===undefined)errs.push(...r.reasons,'CRITICAL_RESPONSE_REQUIRED');
    if(a.defense!==undefined)errs.push(...d);
    if(a.type==='prompt_response')errs.push('PROMPT_RESPONSE_MUST_BE_BOUND_INSIDE_ADAPTER');
    if(a.wardRecovery!==undefined)errs.push('WARD_RECOVERY_REVIEW');
    if(a.single!==true)errs.push('ONE_ACTION_ONLY');
    // Emergency actions remain possible, but only with confirmed applicable evidence; no blanket exception.
    const reasons=[...new Set(errs)];
    const requiredReview=a.wardRecovery!==undefined||r.critical||['enter_special','invoke','pickup_amulet','offer_amulet'].includes(a.type)||s.stalledTurns>=100;
    const lastResort=wardRecoveryEligible(s,a,r,reasons)||fallbackEligible(s,a,r,reasons)||plannedFightEligible(s,a,r,reasons)||(!r.critical&&reasons.length===1&&reasons[0]==='EARLY_POISON_RECON_REVIEW');
    return {verdict:reasons.length?(lastResort?'REVIEW_REQUIRED':'BLOCK'):'PASS',level:r.critical?'critical':r.nearby.length?'elevated':'routine',reasons,criticalReasons:r.reasons,burst:r.peak,requiredReview};
  }catch{return {verdict:'BLOCK',level:'unknown',reasons:['INVALID_OR_INCOMPLETE_INPUT'],requiredReview:false};}
}
// All game input must pass this wrapper once approved. Adapter is not supplied here.
// Adapter.observe returns a settled, normalized frame. Adapter.dispatch is one logical action;
// it must use only documented UI, validate every prompt and never replay uncertain input.
export function actionFingerprint(a) { const canonical=x=>Array.isArray(x)?x.map(canonical):x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,canonical(x[k])])):x;return JSON.stringify(canonical(a)); }
export function factFingerprint(f){const {terminal,rawStatus,observedAt,capturedAt,...rest}=f;return actionFingerprint(rest);}
export function createGateway(adapter,{review=null}={}) {
  let busy=false,needsReconcile=false,freshWardInspection=null; const consumed=new Set();
  return async function submit(action) {
    if(busy)return {verdict:'STOP',reasons:['CONCURRENT_INPUT']};
    if(needsReconcile)return {verdict:'STOP',reasons:['RECONCILIATION_REQUIRED'],requiresReconcile:true};
    busy=true;
    try {
      action=JSON.parse(JSON.stringify(action));const actionSig=actionFingerprint(action);
      const before=await adapter.observe();const factSig=factFingerprint(before);const decision=assess(before,action);
      if(freshWardInspection&&freshWardInspection.frameId!==before.frameId)freshWardInspection=null;
      if(action.wardRecovery!==undefined){
        if(!freshWardInspection||freshWardInspection.frameId!==before.frameId||freshWardInspection.turn!==before.turn||!same(freshWardInspection.position,before.position)||freshWardInspection.evidence!==before.terminal?.message)return {verdict:'BLOCK',reasons:['WARD_FRESH_INSPECTION_REQUIRED']};
        // The receipt is single-use even for a rejected or interrupted proposal.
        freshWardInspection=null;
      } else if(action.type!=='observe')freshWardInspection=null;
      if(!['PASS','REVIEW_REQUIRED'].includes(decision.verdict))return decision;
      if(action.type==='observe')return {verdict:'OBSERVED',after:before,decision,requiresReassessment:true};
      let reviewRecord=null;
      if(decision.verdict==='REVIEW_REQUIRED'||(decision.requiredReview && decision.level!=='critical')) {
        if(!review)return {verdict:'BLOCK',reasons:['INDEPENDENT_REVIEW_REQUIRED']};
        const advice=await review(JSON.parse(JSON.stringify(before)),JSON.parse(JSON.stringify(action)),JSON.parse(JSON.stringify(decision)));
        if(advice?.approved!==true||advice.frameId!==before.frameId||advice.actionFingerprint!==actionFingerprint(action)||!text(advice.rationale))return {verdict:'BLOCK',reasons:['REVIEW_NOT_CONFIRMED']};
        reviewRecord={frameId:advice.frameId,actionFingerprint:advice.actionFingerprint,approved:true,rationale:advice.rationale,model:typeof advice.model==='string'?advice.model:null};
      }
      // For an immediate critical response, no blocking dependency on reviewer availability.
      // Reobserve after reasoning/review; stale command is rejected, even if turn unchanged.
      const fresh=await adapter.observe();const freshDecision=assess(fresh,action);if(fresh.frameId!==before.frameId||factFingerprint(fresh)!==factSig||actionFingerprint(action)!==actionSig||freshDecision.verdict!==decision.verdict||JSON.stringify(freshDecision.reasons)!==JSON.stringify(decision.reasons))return {verdict:'STOP',reasons:['FRAME_CHANGED']};
      const attemptKey=before.frameId+'::'+actionFingerprint(action);
      if(consumed.has(attemptKey))return {verdict:'STOP',reasons:['ACTION_ALREADY_CONSUMED']};
      consumed.add(attemptKey);
      let receipt;try{receipt=await adapter.dispatch(action,{factFingerprint:factSig,actionFingerprint:actionSig,decision});}catch{needsReconcile=true;return {verdict:'STOP',reasons:['DISPATCH_OUTCOME_UNKNOWN'],requiresReconcile:true};}
      let after;try{after=await adapter.observe();}catch{needsReconcile=true;return {verdict:'STOP',reasons:['OBSERVATION_FAILED'],requiresReconcile:true};}
      if(!after||after.settled!==true||after.runId!==before.runId||after.turn<before.turn){needsReconcile=true;return {verdict:'STOP',reasons:['RESULT_UNVERIFIED'],requiresReconcile:true};}
      if(action.type==='inspect'){
        if(after.turn!==before.turn||JSON.stringify(after.position)!==JSON.stringify(before.position)||after.mode!=='normal'||receipt?.verified!==true||receipt.query!==action.query){needsReconcile=true;return {verdict:'STOP',reasons:['INSPECTION_UNEXPECTED_OR_UNVERIFIED'],requiresReconcile:true};}
        if(action.query==='look_here'&&receipt.evidence!==before.terminal?.message&&receipt.evidence===after.terminal?.message&&/^Something is written here in the dust\.\s+You read: "Elbereth"\.\s+You see no objects here\.$/.test(receipt.evidence))freshWardInspection={frameId:after.frameId,turn:after.turn,position:after.position,evidence:receipt.evidence};
      } else if(after.frameId===before.frameId){needsReconcile=true;return {verdict:'STOP',reasons:['RESULT_UNVERIFIED'],requiresReconcile:true};}
      // Distinguish dispatch/observation from goal verification. For movement, target,
      // timeline, branch and the standalone tty verifier are enforced inside the gateway.
      let resultVerification=action.type==='inspect'?'VERIFIED_INSPECTION':'OBSERVED_EFFECT_UNVERIFIED';
      if(action.type==='move'){
        const mismatch=!same(after.position,action.target)||!Number.isInteger(after.turn)||after.turn>before.turn+1||
          ((before.terminal||after.terminal)&&(!before.terminal?.ok||!after.terminal?.ok||before.terminal.status.branch!==after.terminal.status.branch));
        if(mismatch){needsReconcile=true;return {verdict:'STOP',reasons:['MOVE_RESULT_UNVERIFIED'],resultVerification:'MOVE_MISMATCH',before:before.frameId,after,decision,requiresReconcile:true};}
        const check=before.terminal&&after.terminal?verifyMove(before.terminal,after.terminal,action.target):null;
        if(check&&!check.ok){
          if(check.reason==='MOVE_RESULT_UNVERIFIED'){needsReconcile=true;return {verdict:'STOP',reasons:[check.reason],resultVerification:'MOVE_MISMATCH',before:before.frameId,after,decision,requiresReconcile:true};}
          // The intended tile was reached; novelty still terminates the current plan.
          return {verdict:'REASSESS',reasons:[check.reason],resultVerification:'MOVE_REACHED_WITH_CHANGE',before:before.frameId,after,decision,review:reviewRecord,requiresReassessment:true};
        }
        resultVerification=check?'VERIFIED_MOVE':'MOVE_POSITION_ONLY_VERIFIED';
      }
      if(action.type==='rest'&&action.wardRecovery!==undefined) {
        const mismatch=!same(after.position,before.position)||!Number.isInteger(after.turn)||after.turn>before.turn+1||!before.terminal?.ok||!after.terminal?.ok||before.terminal.status.branch!==after.terminal.status.branch;
        if(mismatch){needsReconcile=true;return {verdict:'STOP',reasons:['WARD_RECOVERY_RESULT_UNVERIFIED'],resultVerification:'WARD_RECOVERY_MISMATCH',before:before.frameId,after,decision,review:reviewRecord,requiresReconcile:true};}
        return {verdict:'REASSESS',reasons:['WARD_RECHECK_REQUIRED'],resultVerification:'WARD_RECOVERY_OBSERVED',before:before.frameId,after,decision,review:reviewRecord,requiresReassessment:true};
      }
      // Other effects still require explicit source/terminal evidence; OBSERVED is not proof of success.
      return {verdict:'OBSERVED',resultVerification,before:before.frameId,after,decision,review:reviewRecord,inspectionReceipt:action.type==='inspect'?{query:receipt.query,evidence:receipt.evidence,variant:receipt.variant??null,identityVerified:false}:null,requiresReassessment:true};
    } catch {needsReconcile=true;return {verdict:'STOP',reasons:['GATEWAY_ERROR'],requiresReconcile:true};}
    finally{busy=false;}
  };
}
