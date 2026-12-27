import { beforeEach, describe, expect, it } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';
import { useHomeEngineStore } from '../../src/stores/homeEngineStore';
import { usePlayStore } from '../../src/stores/playStore';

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

  it('starts with analysis mode disabled and no home AI side selected', () => {
    const home = useHomeEngineStore();
    expect(home.aiMask).toBe(0);
  });

  it('rejects invalid AI masks', () => {
    const home = useHomeEngineStore();
    const play = usePlayStore();

    expect(() => home.setAiMask(4)).toThrow(RangeError);
    expect(() => play.setAiMask(-1)).toThrow(RangeError);
  });
});
