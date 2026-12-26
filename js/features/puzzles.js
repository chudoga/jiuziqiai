const PUZZLE_ORDER = PUZZLES.map((p, i) => i).sort((a, b) => PUZZLES[a][2] - PUZZLES[b][2] || a - b);
const puzzleNo = i => PUZZLE_ORDER.indexOf(i) + 1;
let activePuzzleFilter = 'all';

function puzzleProgress(index) {
  return {
    solved: !!store.get('puzzle' + index, false),
    wrong: Math.max(0, Number(store.get('puzzleWrong' + index, 0)) || 0),
    hints: Math.max(0, Number(store.get('puzzleHints' + index, 0)) || 0),
    favorite: !!store.get('puzzleFavorite' + index, false)
  };
}
function savePuzzleSession() {
  if (puzzle < 0 || !board || !board.game) return;
  if (board.game.over() || puzzleFailed()) {
    store.set('puzzleSession', null);
    return;
  }
  store.set('puzzleSession', {
    index: puzzle, game: board.game.serialize(), lastMove: board.lastMove,
    savedAt: new Date().toISOString()
  });
}
function recordPuzzleFailure(index) {
  if (!Number.isInteger(index) || index < 0 || index >= PUZZLES.length) return;
  const progress = puzzleProgress(index);
  store.set('puzzleWrong' + index, progress.wrong + 1);
  store.set('puzzleSession', null);
}
function recordPuzzleHint(index) {
  if (!Number.isInteger(index) || index < 0 || index >= PUZZLES.length) return;
  store.set('puzzleHints' + index, puzzleProgress(index).hints + 1);
}
function resumePuzzleSession() {
  const saved = store.get('puzzleSession', null);
  if (!saved || !Number.isInteger(saved.index) || typeof saved.game !== 'string') {
    toast('没有可继续的练习'); return;
  }
  $('puzzlePage').hidden = true;
  $('app').hidden = false;
  startPuzzle(saved.index, true);
}
function randomPuzzle() {
  const candidates = PUZZLES.map((_, i) => i).filter(i => !puzzleProgress(i).solved);
  const pool = candidates.length ? candidates : PUZZLES.map((_, i) => i);
  if (!pool.length) { toast('题库暂无题目'); return; }
  const index = pool[Math.floor(Math.random() * pool.length)];
  $('puzzlePage').hidden = true;
  startPuzzle(index);
}
function puzzleMenu() {
  if (board.editorMode) toggleEditor(false);
  let dialog;
  const list = el('div', { className: 'list' });
  for (const [title, steps] of [['初级 · 2 步', 2], ['中级 · 3 步', 3], ['高级 · 4 步', 4]]) {
    list.append(el('h3', { textContent: title }));
    PUZZLES.forEach((p, i) => {
      if (p[2] !== steps) return;
      const progress = puzzleProgress(i);
      list.append(el('button', {
        textContent: '第 ' + puzzleNo(i) + ' 题' + (progress.solved ? ' ✓' : '') + (progress.favorite ? ' ★' : ''),
        className: i === puzzle ? 'checked' : '',
        onclick: () => { dialog.close(); startPuzzle(i); },
      }));
    });
  }
  dialog = modal('题库 · 残局挑战(红方先走)', list, [...(puzzle >= 0 ? [['退出残局', exitPuzzle]] : []), ['取消']]);
}

function drawPuzzlePreview(canvas,index){
 canvas.width=240;canvas.height=240;
 const g=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
 g.clearRect(0,0,w,h);
 const pts=Array.from({length:24},(_,i)=>{const [x,y]=gridOf(i);return [20+x*200/6,20+y*200/6];});
 g.strokeStyle='#8D6E63';g.lineWidth=2.2;g.lineCap='round';
 for(let i=0;i<24;i++)for(let j=i+1;j<24;j++)if(adjacent(i,j)){g.beginPath();g.moveTo(...pts[i]);g.lineTo(...pts[j]);g.stroke();}
 const puzzleData=PUZZLES[index];
 for(let i=0;i<24;i++){
  const color=((puzzleData[0]>>i)&1)?1:((puzzleData[1]>>i)&1)?2:0;
  if(!color)continue;
  const [x,y]=pts[i];g.beginPath();g.arc(x,y,8.2,0,Math.PI*2);
  const grad=g.createRadialGradient(x-2.5,y-3,1,x,y,8.5);
  if(color===1){grad.addColorStop(0,'#FF5252');grad.addColorStop(1,'#B71C1C');}
  else{grad.addColorStop(0,'#777');grad.addColorStop(1,'#111');}
  g.fillStyle=grad;g.fill();g.strokeStyle='#fff9';g.lineWidth=1.2;g.stroke();
 }
}
function puzzleMatchesFilter(index) {
 const p=puzzleProgress(index);
 if(activePuzzleFilter==='unsolved')return !p.solved;
 if(activePuzzleFilter==='solved')return p.solved;
 if(activePuzzleFilter==='favorites')return p.favorite;
 if(activePuzzleFilter==='wrong')return p.wrong>0;
 return true;
}
function setPuzzleFilter(filter) {
 activePuzzleFilter=['all','unsolved','solved','favorites','wrong'].includes(filter)?filter:'all';
 store.set('puzzleFilter',activePuzzleFilter);
 document.querySelectorAll('[data-puzzle-filter]').forEach(button=>{
  const selected=button.dataset.puzzleFilter===activePuzzleFilter;
  button.classList.toggle('selected',selected);button.setAttribute('aria-pressed',String(selected));
 });
 renderPuzzleCards();
}
function renderPuzzleCards() {
 const host=$('puzzleCards');host.innerHTML='';
 let visible=0;
 for(const [label,steps] of [['初级 · 2 步',2],['中级 · 3 步',3],['高级 · 4 步',4]]){
  const items=PUZZLES.map((p,i)=>({p,i})).filter(({p,i})=>p[2]===steps&&puzzleMatchesFilter(i));
  if(!items.length)continue;
  const section=document.createElement('section');section.className='puzzle-level';
  const heading=document.createElement('h2');heading.textContent=label;section.append(heading);
  const grid=document.createElement('div');grid.className='puzzle-level-grid';
  items.forEach(({p,i})=>{
   visible++;const progress=puzzleProgress(i);
   const card=document.createElement('article');card.className='puzzle-card';
   const title=document.createElement('b');title.textContent='第 '+puzzleNo(i)+' 题'+(progress.solved?' ✓':'')+(progress.favorite?' ★':'');
   const canvas=document.createElement('canvas');canvas.className='puzzle-preview';
   const info=document.createElement('span');info.textContent='红方先走 · '+steps+' 步取胜'+(progress.wrong?' · 错 '+progress.wrong+' 次':'')+(progress.hints?' · 提示 '+progress.hints+' 次':'');
   const start=document.createElement('button');start.textContent='开始挑战';start.onclick=()=>{$('puzzlePage').hidden=true;$('app').hidden=false;startPuzzle(i);};
   const favorite=document.createElement('button');favorite.className='puzzle-favorite';favorite.textContent=progress.favorite?'★ 已收藏':'☆ 收藏';
   favorite.setAttribute('aria-pressed',String(progress.favorite));favorite.onclick=()=>{
    store.set('puzzleFavorite'+i,!puzzleProgress(i).favorite);renderPuzzleCards();
   };
   card.append(title,canvas,info,start,favorite);grid.append(card);drawPuzzlePreview(canvas,i);
  });
  section.append(grid);host.append(section);
 }
 if(!visible){const empty=document.createElement('p');empty.className='puzzle-empty';empty.textContent='当前分类暂无题目。';host.append(empty);}
 $('puzzleProgress').textContent=PUZZLES.reduce((n,_,i)=>n+(puzzleProgress(i).solved?1:0),0)+' / '+PUZZLES.length+' 已完成';
}
function openPuzzlePage(){
 setActivePage('puzzles');
 if(board.editorMode)toggleEditor(false);$('app').hidden=false;$('playPage').hidden=true;$('puzzlePage').hidden=false;
 const saved=store.get('puzzleSession',null);
 $('puzzleResumeBtn').hidden=!(saved&&Number.isInteger(saved.index)&&typeof saved.game==='string');
 $('puzzleResumeBtn').onclick=resumePuzzleSession;
 $('puzzleRandomBtn').onclick=randomPuzzle;
 document.querySelectorAll('[data-puzzle-filter]').forEach(button=>button.onclick=()=>setPuzzleFilter(button.dataset.puzzleFilter));
 setPuzzleFilter(store.get('puzzleFilter','all'));
}

function startPuzzle(index,resumeSaved=false) {
  if (!Number.isInteger(index) || index < 0 || index >= PUZZLES.length) { toast('题目编号无效'); return; }
  let restored=null;
  if(resumeSaved){
    const saved=store.get('puzzleSession',null);
    if(saved&&saved.index===index&&typeof saved.game==='string'){
      try{restored=Game.deserialize(saved.game);}catch(error){}
    }
    if(!restored){toast('上次练习记录无法恢复，已为你重新开始');resumeSaved=false;}
  }
  if (puzzle < 0) saveGame();
  stopAi();
  SessionState.commit({ puzzle: index, mode: 0, campaign: false, aiSide: 0, aiMask: 0, activeStep: -1, mainLineSave: null, branchOriginStep: -1 });
  board.game = restored || createPuzzle(index);
  board.lastMove = restored ? Number(store.get('puzzleSession',{}).lastMove)||-1 : -1;
  board.bottomColor = 1;
  store.set('lastPuzzle',index);
  reset();
  if(restored){const saved=store.get('puzzleSession',{});board.lastMove=Number.isInteger(saved.lastMove)?saved.lastMove:-1;}
  refresh();
}

function exitPuzzle() {
  stopAi();
  SessionState.commit({ puzzle: -1 });
  board.bottomColor = store.get('bottom');
  board.game = newGame();
  reset();
  loadGame();
  refresh();
}

function askRestart(){if(puzzle>=0)restart();else confirmBox('确定开始新局吗？',restart);}
