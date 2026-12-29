import { beforeEach, describe, expect, it } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';
import { useHomeEngineStore } from '../../src/stores/homeEngineStore';
import { usePlayStore } from '../../src/stores/playStore';
import { useWorkspaceStore } from '../../src/stores/workspaceStore';

describe('separate engine preference domains', () => {
  beforeEach(() => {
    setActivePinia(createPinia());
  });

  it('keeps play-session AI settings isolated from home preferences', () => {
    const home = useHomeEngineStore();
    const play = usePlayStore();

    home.setColorEnabled('red', true);
    play.setAiMask(2);

    expect(home.aiMask).toBe(1);
    expect(play.aiMask).toBe(2);

    play.setAiMask(3);
    expect(home.aiMask).toBe(1);

    home.setColorEnabled('black', true);
    expect(home.aiMask).toBe(3);
    expect(play.aiMask).toBe(3);
  });

  it('transitions through all four independent home AI color states', () => {
    const home = useHomeEngineStore();

    expect(home.aiMask).toBe(0);
    home.setColorEnabled('red', true);
    expect(home.aiMask).toBe(1);
    home.setColorEnabled('black', true);
    expect(home.aiMask).toBe(3);
    home.setColorEnabled('red', false);
    expect(home.aiMask).toBe(2);
    home.setColorEnabled('black', false);
    expect(home.aiMask).toBe(0);
  });

  it('starts with analysis mode disabled and no home AI side selected', () => {
    const home = useHomeEngineStore();
    expect(home.aiMask).toBe(0);
  });

  it('flips the workspace board orientation in both directions', () => {
    const workspace = useWorkspaceStore();

    expect(workspace.boardFlipped).toBe(false);
    workspace.flipBoard();
    expect(workspace.boardFlipped).toBe(true);
    workspace.flipBoard();
    expect(workspace.boardFlipped).toBe(false);
  });

  it('rejects invalid AI masks', () => {
    const home = useHomeEngineStore();
    const play = usePlayStore();

    expect(() => home.setAiMask(4)).toThrow(RangeError);
    expect(() => play.setAiMask(-1)).toThrow(RangeError);
  });
});
