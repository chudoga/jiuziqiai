'use strict';

/**
 * 1.17 AppState：应用级统一状态入口。
 * 旧模块仍可通过 SessionState/既有变量兼容；新功能应通过 dispatch 修改状态。
 */
const AppState = (() => {
  const listeners = new Set();
  const initial = () => ({
    game: { revision: 0, sessionId: 0, positionKey: null },
    control: { mode: 0, campaign: false, aiMask: 0, aiSide: 0 },
    workspace: { page: 'analysis', gamePageActive: false, editorWindowOpen: false, analysisPanelWidth: 240, enginePanelWidth: 280, activeAnalysisTab: 'notation' },
    analysis: { enabled: false, live: false, activeStep: -1 },
    play: { kind: 'ai', difficulty: 5, color: 'random' },
    puzzle: { index: -1 },
    research: { active: false, phase: 'inactive', mainLineSave: null, branchOriginStep: -1 },
    engine: { generation: 0, activeTaskId: null, purpose: null, sessionId: null, positionKey: null, status: 'idle' }
  });
  let state = initial();

  const clone = value => JSON.parse(JSON.stringify(value));
  const validPhase = value => ['editing', 'analysis', 'play'].includes(value);
  function normalize(next) {
    next.control.mode = Number.isInteger(Number(next.control.mode))
      ? Math.max(0, Math.min(5, Number(next.control.mode))) : 0;
    next.control.aiMask = Number.isFinite(Number(next.control.aiMask))
      ? (Math.trunc(Number(next.control.aiMask)) & 3) : 0;
    next.control.aiSide = next.control.aiMask === 1 ? 1 : next.control.aiMask === 2 ? 2 : 0;
    next.control.campaign = !!next.control.campaign && next.control.mode > 0;
    next.workspace.page = ['analysis', 'play', 'puzzles', 'editor'].includes(next.workspace.page)
      ? next.workspace.page : 'analysis';
    next.workspace.gamePageActive = !!next.workspace.gamePageActive;
    next.workspace.editorWindowOpen = !!next.workspace.editorWindowOpen;
    next.workspace.analysisPanelWidth = Math.max(180, Math.min(360, Number(next.workspace.analysisPanelWidth) || 240));
    next.workspace.enginePanelWidth = Math.max(220, Math.min(380, Number(next.workspace.enginePanelWidth) || 280));
    next.workspace.activeAnalysisTab = ['notation','chart','engine'].includes(next.workspace.activeAnalysisTab) ? next.workspace.activeAnalysisTab : 'notation';
    next.analysis.enabled = !!next.analysis.enabled;
    next.analysis.live = !!next.analysis.live;
    next.analysis.activeStep = Number.isInteger(next.analysis.activeStep)
      ? Math.max(-1, next.analysis.activeStep) : -1;
    next.play.kind = next.play.kind === 'local' ? 'local' : 'ai';
    next.play.difficulty = Math.max(1, Math.min(5, Number(next.play.difficulty) || 5));
    next.play.color = ['red', 'black', 'random'].includes(next.play.color) ? next.play.color : 'random';
    next.puzzle.index = Number.isInteger(next.puzzle.index) ? Math.max(-1, next.puzzle.index) : -1;
    next.research.active = !!next.research.active && validPhase(next.research.phase);
    next.research.phase = next.research.active ? next.research.phase : 'inactive';
    next.research.branchOriginStep = Number.isInteger(next.research.branchOriginStep)
      ? Math.max(-1, next.research.branchOriginStep) : -1;
    if (typeof next.research.mainLineSave !== 'string') next.research.mainLineSave = null;
    next.engine.generation = Math.max(0, Number(next.engine.generation) || 0);
    next.engine.status = ['idle', 'running', 'ready'].includes(next.engine.status) ? next.engine.status : 'idle';
    if (next.engine.sessionId !== null && typeof next.engine.sessionId !== 'string' && !Number.isFinite(next.engine.sessionId)) next.engine.sessionId = null;
    if (typeof next.engine.positionKey !== 'string') next.engine.positionKey = null;
    if (!Number.isInteger(next.game.revision) || next.game.revision < 0) next.game.revision = 0;
    return next;
  }
  function publish() {
    const snapshot = clone(state);
    listeners.forEach(listener => { try { listener(snapshot); } catch (error) {} });
  }
  function hydrate(patch = {}) {
    const next = clone(state);
    for (const domain of Object.keys(next)) {
      if (patch[domain] && typeof patch[domain] === 'object') {
        next[domain] = { ...next[domain], ...patch[domain] };
      }
    }
    state = normalize(next);
    publish();
    return getState();
  }
  function dispatch(action, payload = {}) {
    const data = payload && typeof payload === 'object' ? payload : {};
    switch (action) {
      case 'SYNC_SESSION':
        return hydrate({
          control: { mode: data.mode, campaign: data.campaign, aiMask: data.aiMask },
          workspace: { gamePageActive: data.gamePageActive, editorWindowOpen: data.editorWindowOpen },
          puzzle: { index: data.puzzle },
          research: { active: !!(data.researchMode && data.researchMode.active),
            phase: data.researchMode && data.researchMode.phase,
            mainLineSave: data.mainLineSave, branchOriginStep: data.branchOriginStep },
          analysis: { activeStep: data.activeStep }
        });
      case 'SET_AI_MASK':
        return hydrate({ control: { aiMask: data.mask } });
      case 'SET_ANALYSIS_MODE':
        return hydrate({ analysis: { enabled: data.enabled } });
      case 'SET_LIVE_ANALYSIS':
        return hydrate({ analysis: { live: data.enabled } });
      case 'SET_PLAY_SETTINGS':
        return hydrate({ play: data });
      case 'NAVIGATE_PAGE':
        return hydrate({ workspace: { page: data.page } });
      case 'SET_WORKSPACE_LAYOUT':
        return hydrate({ workspace: { analysisPanelWidth: data.analysisPanelWidth, enginePanelWidth: data.enginePanelWidth } });
      case 'SET_ANALYSIS_TAB':
        return hydrate({ workspace: { activeAnalysisTab: data.tab } });
      case 'SET_PUZZLE':
        return hydrate({ puzzle: { index: data.index } });
      case 'SET_RESEARCH':
        return hydrate({ research: data });
      case 'NEW_GAME':
        return hydrate({ game: { revision: state.game.revision + 1, sessionId: state.game.sessionId + 1, positionKey: null } });
      case 'GAME_POSITION_CHANGED':
        return hydrate({ game: { positionKey: typeof data.positionKey === 'string' ? data.positionKey : null } });
      case 'ENGINE_WORKER_RESET':
        return hydrate({ engine: { generation: data.generation ?? state.engine.generation + 1,
          activeTaskId: null, purpose: null, sessionId: null, positionKey: null, status: 'idle' } });
      case 'ENGINE_TASK_STARTED':
        return hydrate({ engine: { activeTaskId: data.taskId ?? null, purpose: data.purpose ?? null,
          sessionId: data.sessionId ?? null, positionKey: data.positionKey ?? null,
          generation: data.generation ?? state.engine.generation, status: 'running' } });
      case 'ENGINE_TASK_FINISHED':
        if (data.taskId !== undefined && data.taskId !== state.engine.activeTaskId) return getState();
        return hydrate({ engine: { activeTaskId: null, purpose: null, sessionId: null,
          positionKey: null, status: data.workerReady ? 'ready' : 'idle' } });
      case 'RESET':
        state = initial(); publish(); return getState();
      default:
        throw new Error('未知应用状态动作：' + action);
    }
  }
  return Object.freeze({
    getState,
    hydrate,
    dispatch,
    subscribe(listener) {
      if (typeof listener !== 'function') throw new TypeError('listener 必须是函数');
      listeners.add(listener);
      return () => listeners.delete(listener);
    }
  });
  function getState() { return clone(state); }
})();
