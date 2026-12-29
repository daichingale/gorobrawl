import {
 FIGHTERS,NORMALS,LAUNCHES,NOVA_BEAST,NOVA_BEAST_NORMALS,NOVA_BEAST_FLIGHT,GAME_VERSION,
} from './engine.mjs';

const statsKeys=['speed','acc','jump','air','airAcc','gravity','fall','recover','weight','reach','power','airJumps','airJump'];
const stats=fighter=>Object.fromEntries(statsKeys.map(key=>[key,fighter[key]]));

// Accessible through the private Worker service binding. Names, flavor text
// and unlock rules belong to each game and are deliberately absent.
const fighters=Object.fromEntries(FIGHTERS.map((fighter,i)=>[fighter.role,{
 stats:stats(fighter),normals:NORMALS[i],launches:LAUNCHES[i],
 ...(fighter.role==='morph'?{beast:{stats:stats(NOVA_BEAST),normals:NOVA_BEAST_NORMALS,launches:NOVA_BEAST_FLIGHT}}:{}),
}]));

export function fighterTuningResponse(){
 return Response.json({schema:1,version:GAME_VERSION,fighters},{headers:{'Cache-Control':'private, no-store'}});
}
