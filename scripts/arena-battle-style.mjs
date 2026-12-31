// Shared match chrome. Keep control geometry and player/team colors independent of the theme.
export const battleStyle=`<style>
body.playing,body.expedition-playing{
 background:radial-gradient(ellipse at 50% 20%,#1a2430 0%,#0b101a 55%,#070a10);
 --lime:#f1d28b;--brass:#b4965b;--vellum:#fff4d9;
 --match-font:Georgia,"Yu Mincho","Hiragino Mincho ProN",serif
}
body.playing header .brand{font:600 18px var(--match-font);letter-spacing:.09em;color:var(--vellum)}
body.playing header .brand em{font-style:normal;color:#d6b877}
body.playing header{border-bottom:1px solid #ad915453}
body.playing .version{font:11px var(--match-font);letter-spacing:.04em;color:#cbbfa7}
#game #arenaName,#expBossName,#expTime,#game .clock,#overlayTitle{font-family:var(--match-font);letter-spacing:.07em;color:#f6e5bf}
#game #arenaName{line-height:1.2;text-shadow:0 1px 3px #000}
#game .arena,#expGame .exp-field{border-radius:3px;outline:1px solid #bf9e6166;outline-offset:-1px;box-shadow:0 5px 20px #0007}
#game .gamebar button,#trainingTools :is(button,select),#gameChat :is(button,select,input),#expGame :is(.exp-hud,#expResult) button,#overlay button,#game .help button{
 color:#f4ead3;border:1px solid #857251;border-radius:4px;background:linear-gradient(#232933,#11161e);
 box-shadow:inset 0 1px #fff1;line-height:1.3
}
#game .gamebar button:active,#game .gamebar [aria-expanded=true],#trainingTools button[aria-pressed=true],#game #overlay .primary,#expGame #expNext{
 background:linear-gradient(115deg,#c4a465,#f4e1b0);color:#171715;border-color:#ffe7b0
}
#game #arenaGameOptions button[aria-pressed=false]{color:#c0bac0;border-color:#50525b}
#game #arenaGameOptions[data-open=true],#game #trainingTools,#game .help,#game #gameChat,#expGame #expResult{
 background:linear-gradient(125deg,#1c232dfc,#0e131bfc);border:1px solid #887450;border-radius:4px;color:#eee8da
}
#game #overlay{background:radial-gradient(ellipse,#161d29f7,#080c13db);box-shadow:inset 0 0 0 1px #c4a06488}
#game #overlayTitle,#expGame #expResultTitle{color:#ffe4ab;text-shadow:0 2px 7px black}
#game .hud .player,#game #partyHud div,#game #partyHud:before{
 background:linear-gradient(110deg,#192231ef,#0b1019eb);border-radius:3px;box-shadow:inset 0 1px #cbae7366,inset 0 0 0 1px #cbae732b
}
#game .hud .name,#game .hud .stock{color:#fff4dc;text-shadow:0 1px 2px black}
#game .hud .percent,#game .clock{font-style:normal;font-variant-numeric:tabular-nums;text-shadow:0 1px 3px #000}
#game .clock{letter-spacing:0}
#game .power-meter[data-ready=true]{color:#ffe49b}
#game .power-meter[data-ready=true] i{background:linear-gradient(90deg,#d0a154,#fff2b9);box-shadow:0 0 5px #dea24d77}
#expGame .exp-hp{outline:1px solid #cda66877}
#expGame .exp-hp i{background:linear-gradient(90deg,#a72e3d,#ff9370)}
:is(#game,#expTouch) .stick{
 border-color:#ac9367;background:radial-gradient(circle,transparent 47%,#c4a67742 48% 49%,transparent 50%),
 repeating-conic-gradient(from -1deg,#eaca864d 0deg 2deg,transparent 2deg 45deg),radial-gradient(circle,#263244bd,#0b1119dd);
 box-shadow:inset 0 0 0 4px #0f131b88,inset 0 0 0 5px #bda47155,0 2px 6px #0006
}
:is(#game,#expTouch) .knob{background:radial-gradient(circle at 42% 27%,#a5b1ba,#526071 64%,#293040);border-color:#eed6a1;box-shadow:inset 0 0 0 3px #27303a88,0 4px 5px #030609ac}
:is(#game,#expTouch) .touch-buttons button{
 --face:#3d485a;--edge:#c7bb9a;color:white;border-color:var(--edge);font-weight:750;
 background:radial-gradient(ellipse at 50% 17%,var(--face),color-mix(in srgb,var(--face) 48%,#050810));
 text-shadow:0 1px 2px #000;box-shadow:inset 0 0 0 2px #0a0d1466,inset 0 0 0 3px #fff2,0 2px 5px #0005;white-space:nowrap
}
:is(#game,#expTouch) .touch-buttons :is([data-act$=jump],[data-exp-act=jump]){--face:#286864;--edge:#9cd8be}
:is(#game,#expTouch) .touch-buttons :is([data-act$=guard],[data-exp-act=guard]){--face:#494375;--edge:#beb7ee}
:is(#game,#expTouch) .touch-buttons :is([data-act$=grab],[data-exp-act=grab]){--face:#714935;--edge:#e8bc8d}
:is(#game,#expTouch) .touch-buttons :is([data-act$=special],[data-exp-act=special]){--face:#236995;--edge:#90d9fa}
:is(#game,#expTouch) .touch-buttons button:is([data-act$=attack],[data-exp-act=attack]){
 background:radial-gradient(ellipse at 48% 20%,#fff0bd,#d2a85b);border-color:#ffedc1;color:#20180f;text-shadow:none
}
:is(#game,#expTouch) .touch-buttons button:is([data-act$=heavy],[data-exp-act=heavy]){--face:#9e3243;--edge:#ec9b93}
#game .touch-buttons button[data-ready=true]{--edge:#ffdf81;box-shadow:0 0 8px #ffc86799,inset 0 0 0 2px #ffdf8177}
:is(#game,#expTouch) .touch-buttons button:is(.held,:active){filter:brightness(1.4);box-shadow:inset 0 0 0 2px #fff9}
@media(max-width:760px) and (orientation:portrait){
 #game .gamebar{display:flex;align-items:center;flex-wrap:wrap;gap:5px;margin:6px 0 8px}
 #game #arenaName{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:13px}
 #game .arena-game-tools,#game #arenaGameOptions{display:contents}
 #game .gamebar button{flex:none;font-size:11px;min-height:34px;padding:4px 8px;white-space:nowrap}
 #game #exit{width:34px;font-size:18px;padding:0}
 #game #arenaOptionsToggle{display:block}
 #game #arenaGameOptions:not([data-open=true]) button:not(#arenaTraining,#arenaGameChat,#pause){display:none}
 #game #arenaGameOptions button:not(#arenaTraining,#arenaGameChat,#pause){order:2;flex:1}
 #game .gamebar:has(#arenaGameOptions[data-open=true]) #arenaName{flex-basis:25%}
 #game #trainingTools{gap:7px;padding:9px}
 #trainingTools :is(button,select){min-height:34px}
}
@media(orientation:landscape) and (max-height:550px){
 body.playing #game.show .gamebar button{line-height:1.1}
 body.playing #game.show #arenaGameOptions{max-height:calc(100dvh - 44px);overflow:auto}
 body.playing #game.show .hud .player,body.playing #game.show .clock{background:#0c121de6;border-radius:2px}
 body.playing #game.show #arenaGameOptions[data-open=true]{background:#101622fc;border:1px solid #968059}
}
</style>`;
