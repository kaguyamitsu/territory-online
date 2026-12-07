(function(root){'use strict';
const LINES=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
const MODES={
 casual:{id:'casual',name:'Casual',smallLimit:4,bigLimit:4,description:'Small boards keep 4 marks per player. Territories keep 4 captures before the oldest expires.'},
 balanced:{id:'balanced',name:'Balanced',smallLimit:3,bigLimit:4,description:'Small boards keep 3 marks per player. Territories keep 4 captures before the oldest expires.'},
 extreme:{id:'extreme',name:'Extreme',smallLimit:3,bigLimit:3,description:'Small boards keep 3 marks per player. Territories keep 3 captures before the oldest expires.'}
};
for(const id of Object.keys(MODES)){MODES[id].system='classic';MODES['decay-'+id]={...MODES[id],id:'decay-'+id,name:'Decay · '+MODES[id].name,system:'decay',life:9};}
const DEFAULT_MODE='balanced';
const other=p=>p==='X'?'O':'X';const glyph=p=>p==='X'?'×':'○';const loc=i=>`${'ABC'[Math.floor(i/3)]}${i%3+1}`;const pos=i=>`row ${Math.floor(i/3)+1}, column ${i%3+1}`;
const blank=()=>({cells:Array(9).fill(null),marks:{X:[],O:[]},owner:null,draw:false,expires:Array(9).fill(null)});
function modeInfo(mode){return typeof mode==='string'&&Object.hasOwn(MODES,mode.toLowerCase())?MODES[mode.toLowerCase()]:MODES[DEFAULT_MODE];}
function newState(mode=DEFAULT_MODE){const settings=modeInfo(mode);return {boards:Array.from({length:9},blank),owned:{X:[],O:[]},player:'X',first:null,winner:null,winLine:null,draw:false,turn:1,settings,recentMoves:[],events:[{p:null,t:`Game started in ${settings.name} mode. Player X moves first.`}]};}
function lineFor(cells,p){return LINES.find(line=>line.every(i=>cells[i]===p))||null;}
function restricted(first,b,c){return !!first&&(first.b===b||Math.floor(first.c/3)===Math.floor(c/3)||first.c%3===c%3);}
function allowed(st,b,c){return Number.isInteger(b)&&b>=0&&b<9&&Number.isInteger(c)&&c>=0&&c<9&&!st.winner&&!st.draw&&!st.boards[b].owner&&!st.boards[b].draw&&!st.boards[b].cells[c]&&!restricted(st.first,b,c);}
function hasMove(st){return st.boards.some((board,b)=>board.cells.some((_,c)=>allowed(st,b,c)));}
function log(st,p,t){st.events.unshift({p,t});st.events=st.events.slice(0,40);}
function tickDecay(st){if(st.settings.system!=='decay')return;st.boards.forEach((board,b)=>{if(board.owner||board.draw)return;for(let c=0;c<9;c++){const p=board.cells[c];if(p&&board.expires[c]!=null&&board.expires[c]<=st.turn){board.cells[c]=null;board.expires[c]=null;board.marks[p]=board.marks[p].filter(i=>i!==c);log(st,p,`${p} mark at ${loc(b)}, ${pos(c)} decayed.`);}}});}
function advance(st){st.player=other(st.player);st.first=null;st.turn++;tickDecay(st);if(!hasMove(st)){st.draw=true;log(st,null,'Game drawn: no playable cells remain.');}}
function play(st,b,c){if(!allowed(st,b,c))return false;const p=st.player,board=st.boards[b],wasFirst=!st.first,settings=st.settings||modeInfo();board.cells[c]=p;board.marks[p].push(c);if(settings.system==='decay')board.expires[c]=st.turn+settings.life+1;st.recentMoves=[{p,b,c},...(st.recentMoves||[])].slice(0,2);log(st,p,`${p} placed at ${loc(b)}, ${pos(c)}.`);
 if(board.marks[p].length>settings.smallLimit){const old=board.marks[p].shift();board.cells[old]=null;board.expires[old]=null;log(st,p,`${p}’s oldest mark at ${loc(b)}, ${pos(old)} expired.`);}
 if(lineFor(board.cells,p)){board.owner=p;st.owned[p].push(b);log(st,p,`${p} captured territory ${loc(b)}.`);if(st.owned[p].length>settings.bigLimit){const old=st.owned[p].shift();st.boards[old]=blank();log(st,p,`Territory ${loc(old)} expired and reopened.`);}const win=lineFor(st.boards.map(x=>x.owner),p);if(win){st.winner=p;st.winLine=win;log(st,p,`${p} wins with ${win.map(loc).join(' · ')}!`);return true;}}
 if(wasFirst){st.first={b,c};if(!hasMove(st)){log(st,null,`${p} has no legal second move. Turn passes.`);advance(st);}}else{advance(st);}return true;}
function remaining(st,b,c){const expiry=st.boards[b].expires[c];return expiry==null?null:Math.max(0,Math.min(st.settings.life||9,expiry-st.turn));}
function fifoDistance(queue,item,limit){const i=queue.indexOf(item);return i<0?null:limit-queue.length+i+1;}
const api={remaining,fifoDistance,tickDecay,newState,allowed,restricted,play,loc,pos,glyph,other,MODES,modeInfo,DEFAULT_MODE};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.Territory=api;})(globalThis);
