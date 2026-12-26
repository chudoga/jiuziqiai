'use strict';

const SessionState = {
  snapshot() {
    return {
      mode, campaign, puzzle, aiSide, aiMask, activeStep, mainLineSave,
      branchOriginStep, researchMode: { ...researchMode }, gamePageActive,
      editorWindowOpen
    };
  },

  commit(patch = {}) {
    const has = key => Object.prototype.hasOwnProperty.call(patch, key);
    const maxMode = typeof MODES !== 'undefined' && Array.isArray(MODES) ? MODES.length - 1 : 5;

    if (has('mode')) {
      const value = Number(patch.mode);
      mode = Number.isInteger(value) ? Math.max(0, Math.min(maxMode, value)) : 0;
    }
    if (has('campaign')) campaign = !!patch.campaign && mode > 0;
    if (has('puzzle')) {
      const value = Number(patch.puzzle);
      const maxPuzzle = typeof PUZZLES !== 'undefined' && Array.isArray(PUZZLES) ? PUZZLES.length - 1 : -1;
      puzzle = Number.isInteger(value) && value >= 0 && value <= maxPuzzle ? value : -1;
    }
    if (has('aiMask')) {
      const value = Number(patch.aiMask);
      aiMask = Number.isFinite(value) ? (Math.trunc(value) & 3) : 0;
      aiSide = aiMask === 1 ? 1 : aiMask === 2 ? 2 : 0;
    } else if (has('aiSide')) {
      const value = Number(patch.aiSide);
      aiSide = value === 1 || value === 2 ? value : 0;
    }
    if (has('activeStep')) activeStep = Number.isInteger(patch.activeStep) ? Math.max(-1, patch.activeStep) : -1;
    if (has('branchOriginStep')) branchOriginStep = Number.isInteger(patch.branchOriginStep) ? Math.max(-1, patch.branchOriginStep) : -1;
    if (has('mainLineSave')) {
      mainLineSave = typeof patch.mainLineSave === 'string' && patch.mainLineSave.length <= 2000000
        ? patch.mainLineSave : null;
      if (mainLineSave) {
        try { Game.deserialize(mainLineSave); } catch (error) { mainLineSave = null; }
      }
    }
    if (has('researchMode')) {
      const value = patch.researchMode;
      const phases = ['editing', 'analysis', 'play'];
      researchMode = value && value.active && phases.includes(value.phase)
        ? { active: true, phase: value.phase }
        : { active: false, phase: 'inactive' };
    }
    if (has('gamePageActive')) gamePageActive = !!patch.gamePageActive;
    if (has('editorWindowOpen')) editorWindowOpen = !!patch.editorWindowOpen;

    store.set('mode', mode);
    store.set('campaign', campaign);
    return this.snapshot();
  },

  restore(saved = {}) {
    if (!saved || typeof saved !== 'object') throw new Error('会话状态格式错误');
    return this.commit({
      mode: saved.mode ?? 0,
      campaign: saved.campaign ?? false,
      puzzle: saved.puzzle ?? -1,
      aiMask: saved.aiMask ?? 0,
      aiSide: saved.aiSide ?? 0,
      activeStep: saved.activeStep ?? -1,
      mainLineSave: saved.mainLineSave ?? null,
      branchOriginStep: saved.branchOriginStep ?? -1,
      researchMode: saved.researchMode ?? { active: false, phase: 'inactive' },
      gamePageActive: saved.gamePageActive ?? false,
      editorWindowOpen: saved.editorWindowOpen ?? false
    });
  }
};
