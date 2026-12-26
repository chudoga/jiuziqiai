const RESEARCH_ARCHIVES_KEY = 'researchArchives';
const RESEARCH_BRANCHES_KEY = 'researchBranches';

function readResearchList(key) {
  const value = store.get(key, []);
  return Array.isArray(value) ? value.filter(x => x && typeof x === 'object') : [];
}
function currentCompleteSave() {
  const session = SessionState.snapshot();
  return {
    format: 'jiuziqi-complete-save',
    formatVersion: 4,
    appVersion: '1.16.4',
    savedAt: new Date().toISOString(),
    ...session,
    bottomColor: board.bottomColor,
    researchMode: { ...researchMode },
    game: board.game.serialize(),
    lastMove: board.lastMove,
    mainLineSave,
    branchReturnSnapshot,
    activeStep,
    branchOriginStep,
    playMillis,
    clock: Array.isArray(clock) ? clock.slice(0, 3) : [0, 0, 0],
    assisted,
    recorded
  };
}
function applyCompleteSave(data) {
  if (!data || typeof data !== 'object' || data.format !== 'jiuziqi-complete-save' ||
      ![1, 2, 3, 4].includes(Number(data.formatVersion)) || typeof data.game !== 'string') {
    throw new Error('完整存档格式或版本不受支持');
  }

  // Validate every serialized game before changing the live session.
  const restored = Game.deserialize(data.game);
  let restoredMain = null, restoredBranch = null;
  if (typeof data.mainLineSave === 'string' && data.mainLineSave) {
    Game.deserialize(data.mainLineSave);
    restoredMain = data.mainLineSave;
  }
  if (typeof data.branchReturnSnapshot === 'string' && data.branchReturnSnapshot) {
    Game.deserialize(data.branchReturnSnapshot);
    restoredBranch = data.branchReturnSnapshot;
  }

  const maxMode = MODES.length - 1;
  const nextMode = Number.isInteger(Number(data.mode))
    ? Math.max(0, Math.min(maxMode, Number(data.mode))) : 0;
  const nextMask = Number.isFinite(Number(data.aiMask)) ? (Math.trunc(Number(data.aiMask)) & 3) : 0;
  const nextPuzzle = Number.isInteger(data.puzzle) && data.puzzle >= 0 && data.puzzle < PUZZLES.length
    ? data.puzzle : -1;
  const requestedResearch = data.researchMode;
  const nextResearch = requestedResearch && requestedResearch.active &&
    ['editing', 'analysis', 'play'].includes(requestedResearch.phase)
    ? { active: true, phase: requestedResearch.phase === 'editing' ? 'analysis' : requestedResearch.phase }
    : { active: false, phase: 'inactive' };

  stopAi();
  if (editorWindowOpen) toggleEditor(false);
  board.game = restored;
  board.editorMode = false;
  $('editorPanel').hidden = true;
  editorWindowOpen = false;
  $('editorVeil').hidden = true;

  const nextSession = {
    mode: nextMode,
    campaign: !!data.campaign && nextMode > 0,
    puzzle: nextPuzzle,
    aiMask: nextMask,
    aiSide: nextMask === 1 ? 1 : nextMask === 2 ? 2 : 0,
    activeStep: Number.isInteger(data.activeStep) ? data.activeStep : -1,
    mainLineSave: restoredMain,
    branchOriginStep: Number.isInteger(data.branchOriginStep) ? data.branchOriginStep : -1,
    researchMode: nextResearch,
    gamePageActive: !!data.gamePageActive && document.body.dataset.page === 'play',
    editorWindowOpen: false
  };
  SessionState.commit(nextSession);
  researchMode = nextResearch;
  board.bottomColor = Number(data.bottomColor) === 2 ? 2 : 1;
  store.set('bottom', board.bottomColor);
  board.lastMove = Number.isInteger(data.lastMove) ? data.lastMove : -1;
  reset();
  mainLineSave = restoredMain;
  branchReturnSnapshot = restoredBranch || restoredMain;
  activeStep = Number.isInteger(data.activeStep) ? data.activeStep : -1;
  branchOriginStep = Number.isInteger(data.branchOriginStep) ? data.branchOriginStep : -1;
  playMillis = Number.isFinite(data.playMillis) && data.playMillis >= 0 ? data.playMillis : 0;
  clock = Array.isArray(data.clock) && data.clock.length >= 3
    ? data.clock.slice(0, 3).map(value => Math.max(0, Number(value) || 0)) : [0, 0, 0];
  assisted = !!data.assisted;
  recorded = !!data.recorded;
  announced = restored.over();
  if (researchMode.active) syncResearchInputs();
  updateResearchDisplay();
  refresh();
  saveWorkspaceState();
}
function saveResearchArchive(name) {
  const list = readResearchList(RESEARCH_ARCHIVES_KEY);
  list.unshift({ id: 'a' + Date.now().toString(36), name: (name || '未命名研究局').trim().slice(0,60),
    savedAt: new Date().toISOString(), payload: currentCompleteSave() });
  store.set(RESEARCH_ARCHIVES_KEY, list.slice(0,20));
  toast('研究存档已保存');
}
function promptSaveResearchArchive() {
  const field = el('input', { type:'text', value:'研究局 ' + new Date().toLocaleString(), placeholder:'输入存档名称' });
  modal('保存研究存档', el('div', {}, el('p',{textContent:'保存当前棋局、完整历史、规则状态与研究主线信息。'}),field), [
    ['保存', () => saveResearchArchive(field.value), true], ['取消']
  ]);
}
function loadResearchArchive(record) {
  try { applyCompleteSave(record.payload); toast('研究存档已加载'); }
  catch (e) { toast('存档无法加载：' + e.message); }
}
function openArchiveManager() {
  const list = readResearchList(RESEARCH_ARCHIVES_KEY);
  const rows = list.length ? list.map((r,i) => el('button', {
    textContent: (i+1) + '. ' + (r.name || '未命名') + ' · ' + (r.savedAt || ''),
    onclick: () => modal(r.name || '研究存档', '选择对该存档执行的操作。', [
      ['加载', () => loadResearchArchive(r), true],
      ['删除', () => confirmBox('确定删除该研究存档吗？', () => {
        const now = readResearchList(RESEARCH_ARCHIVES_KEY); now.splice(i,1); store.set(RESEARCH_ARCHIVES_KEY,now); openArchiveManager();
      })],
      ['取消']
    ])
  })) : [el('p',{textContent:'还没有研究存档。可以先保存当前棋局。'})];
  modal('研究存档管理', el('div',{className:'list'}, ...rows), [
    ['保存当前局', promptSaveResearchArchive, true],
    ['导出完整存档', exportFullSave],
    ['导入完整存档', importFullSave],
    ['关闭']
  ]);
}
function exportFullSave() {
  const data = JSON.stringify(currentCompleteSave(), null, 2);
  const area = el('textarea',{value:data,rows:12,readOnly:true});
  const download = () => {
    try {
      const blob = new Blob([data],{type:'application/json;charset=utf-8'});
      const url = URL.createObjectURL(blob), a = document.createElement('a');
      a.href = url; a.download = 'jiuziqi-1.16.4-save-' + new Date().toISOString().slice(0,10) + '.json';
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url),1000);
      toast('完整存档文件已导出');
    } catch (e) { toast('当前浏览器不支持文件下载，请复制存档文本'); }
  };
  modal('导出完整存档', el('div',{},el('p',{textContent:'该文件包含当前局面、历史记录、模式与研究主线。请妥善保存。'}),area), [
    ['复制文本', () => {
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(data).then(() => toast('已复制完整存档'), () => { area.select(); document.execCommand('copy'); toast('已尝试复制'); });
      else { area.select(); document.execCommand('copy'); toast('已尝试复制'); }
    }, true],
    ['下载 JSON', download], ['关闭']
  ]);
}
function importFullSave() {
  const area = el('textarea',{rows:12,placeholder:'粘贴 jiuziqi-complete-save JSON 存档文本…'});
  modal('导入完整存档', el('div',{},el('p',{textContent:'导入会替换当前对局。建议先导出当前存档作为备份。'}),area), [
    ['验证并导入', () => {
      try { applyCompleteSave(JSON.parse(area.value)); toast('完整存档导入成功'); }
      catch (e) { toast('导入失败：' + (e && e.message ? e.message : '存档数据无效')); }
    }, true], ['取消']
  ]);
}
function saveResearchBranch() {
  const list = readResearchList(RESEARCH_BRANCHES_KEY);
  const field = el('input', {
    type: 'text', value: '分支 ' + (list.length + 1), placeholder: '输入分支名称'
  });
  modal('保存当前研究分支', el('div', {},
    el('p', { textContent: '保存当前局面、完整棋谱、研究状态及主线锚点。' }), field), [
    ['保存分支', () => {
      const payload = currentCompleteSave();
      const name = (field.value || '未命名分支').trim().slice(0, 60) || '未命名分支';
      list.unshift({
        id: 'b' + Date.now().toString(36),
        name,
        savedAt: new Date().toISOString(),
        payload,
        // Keep legacy fields so existing 1.16.4 branch records remain readable.
        save: payload.game,
        parentSave: payload.mainLineSave,
        researchMode: payload.researchMode,
        originStep: payload.branchOriginStep,
        activeStep: payload.activeStep
      });
      store.set(RESEARCH_BRANCHES_KEY, list.slice(0, 30));
      toast('研究分支已保存');
      saveWorkspaceState();
    }, true], ['取消']
  ]);
}
function manageResearchBranches() {
  const list = readResearchList(RESEARCH_BRANCHES_KEY);
  if (!list.length) { toast('尚无已保存的研究分支'); return; }
  const rows = list.map((record, index) => el('button', {
    textContent: (index + 1) + '. ' + (record.name || '未命名分支') + ' · ' + (record.savedAt || ''),
    onclick: () => {
      modal(record.name || '研究分支', '选择加载或删除该分支。', [
        ['加载', () => {
          try {
            if (record.payload) {
              applyCompleteSave(record.payload);
            } else {
              const restored = Game.deserialize(record.save);
              const restoredMain = record.parentSave ? Game.deserialize(record.parentSave) : null;
              stopAi();
              if (editorWindowOpen) toggleEditor(false);
              board.game = restored;
              mainLineSave = restoredMain ? record.parentSave : null;
              branchReturnSnapshot = mainLineSave;
              branchOriginStep = Number.isInteger(record.originStep) ? record.originStep : -1;
              activeStep = Number.isInteger(record.activeStep) ? record.activeStep : -1;
              puzzle = -1;
              researchMode = record.researchMode && record.researchMode.active &&
                ['editing', 'analysis', 'play'].includes(record.researchMode.phase)
                ? { active: true, phase: record.researchMode.phase === 'editing' ? 'analysis' : record.researchMode.phase }
                : { active: false, phase: 'inactive' };
              board.editorMode = false;
              $('editorPanel').hidden = true;
              SessionState.commit({ puzzle: -1, mainLineSave, branchOriginStep, activeStep, researchMode });
              updateResearchDisplay();
              board.lastMove = -1;
              refresh();
              saveWorkspaceState();
            }
            toast('研究分支已加载');
          } catch (error) { toast('该分支数据损坏'); }
        }, true],
        ['删除', () => confirmBox('确定删除该研究分支吗？', () => {
          const current = readResearchList(RESEARCH_BRANCHES_KEY);
          const id = record.id;
          const at = id ? current.findIndex(item => item.id === id) : index;
          if (at >= 0) current.splice(at, 1);
          store.set(RESEARCH_BRANCHES_KEY, current);
          manageResearchBranches();
        })],
        ['取消']
      ]);
    }
  }));
  modal('研究分支管理', el('div', { className: 'list' }, ...rows), [['关闭']]);
}
