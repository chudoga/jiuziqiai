const PUZZLE_ORDER = PUZZLES.map((p, i) => i).sort((a, b) => PUZZLES[a][2] - PUZZLES[b][2] || a - b);
const puzzleNo = i => PUZZLE_ORDER.indexOf(i) + 1;

function puzzleMenu() {
  if (board.editorMode) toggleEditor(false);
  let dialog;
  const list = el('div', { className: 'list' });
  for (const [title, steps] of [['初级 · 2 步', 2], ['中级 · 3 步', 3], ['高级 · 4 步', 4]]) {
    list.append(el('h3', { textContent: title }));
    PUZZLES.forEach((p, i) => {
      if (p[2] !== steps) return;
      list.append(el('button', {
        textContent: '第 ' + puzzleNo(i) + ' 题' + (store.get('puzzle' + i, false) ? ' ✓' : ''),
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
function openPuzzlePage(){
 setActivePage('puzzles');
 if(board.editorMode)toggleEditor(false);$('app').hidden=false;$('playPage').hidden=true;$('puzzlePage').hidden=false;
 const host=$('puzzleCards');host.innerHTML='';
 for(const [label,steps] of [['初级 · 2 步',2],['中级 · 3 步',3],['高级 · 4 步',4]]){
  const section=document.createElement('section');section.className='puzzle-level';const heading=document.createElement('h2');heading.textContent=label;section.append(heading);
  const grid=document.createElement('div');grid.className='puzzle-level-grid';
  PUZZLES.forEach((p,i)=>{if(p[2]!==steps)return;const card=document.createElement('article');card.className='puzzle-card';const title=document.createElement('b');title.textContent='第 '+puzzleNo(i)+' 题'+(store.get('puzzle'+i,false)?' ✓':'');const canvas=document.createElement('canvas');canvas.className='puzzle-preview';const info=document.createElement('span');info.textContent='红方先走 · '+steps+' 步取胜';const start=document.createElement('button');start.textContent='开始挑战';start.onclick=()=>{$('puzzlePage').hidden=true;$('app').hidden=false;startPuzzle(i);};card.append(title,canvas,info,start);grid.append(card);drawPuzzlePreview(canvas,i);});
  section.append(grid);host.append(section);
 }
 $('puzzleProgress').textContent=PUZZLES.reduce((n,_,i)=>n+(store.get('puzzle'+i,false)?1:0),0)+' / '+PUZZLES.length+' 已完成';
}

function startPuzzle(index) {
  if (!Number.isInteger(index) || index < 0 || index >= PUZZLES.length) { toast('题目编号无效'); return; }
  if (puzzle < 0) saveGame();
  stopAi();
  SessionState.commit({ puzzle: index, mode: 0, campaign: false, aiSide: 0, aiMask: 0, activeStep: -1, mainLineSave: null, branchOriginStep: -1 });
  board.game = createPuzzle(index);
  board.bottomColor = 1;
  reset();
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

function askRestart(){
  if(puzzle>=0){restart();return;}
  const begin=()=>{
    SessionState.commit({mode:0,campaign:false,puzzle:-1,aiSide:0,aiMask:0,activeStep:-1,mainLineSave:null,branchOriginStep:-1});
    syncMasterAiButtons();
    restart();
    toast('已开始新局：本地双人模式');
  };
  confirmBox('确定开始新局吗？',begin);
}
