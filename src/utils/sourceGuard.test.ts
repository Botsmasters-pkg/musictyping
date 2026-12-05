import { describe, expect, it } from 'vitest';
import { isBlockedInspectShortcut, SOURCE_NOTICE } from './sourceGuard';

function fakeKeyEvent(init: Partial<KeyboardEvent>): KeyboardEvent {
  return {
    key: '',
    ctrlKey: false,
    metaKey: false,
    shiftKey: false,
    altKey: false,
    ...init,
  } as KeyboardEvent;
}

describe('sourceGuard', () => {
  it('exposes the exact contact notice text', () => {
    expect(SOURCE_NOTICE).toBe('If you want source code contact here: @FindToMyName');
  });

  it('blocks inspect and view-source shortcuts without blocking normal typing', () => {
    expect(isBlockedInspectShortcut(fakeKeyEvent({ key: 'F12' }))).toBe(true);
    expect(isBlockedInspectShortcut(fakeKeyEvent({ key: 'u', ctrlKey: true }))).toBe(true);
    expect(isBlockedInspectShortcut(fakeKeyEvent({ key: 'I', ctrlKey: true, shiftKey: true }))).toBe(
      true,
    );
    expect(isBlockedInspectShortcut(fakeKeyEvent({ key: 'J', ctrlKey: true, shiftKey: true }))).toBe(
      true,
    );
    expect(isBlockedInspectShortcut(fakeKeyEvent({ key: 'c', ctrlKey: true, shiftKey: true }))).toBe(
      true,
    );
    expect(isBlockedInspectShortcut(fakeKeyEvent({ key: 'a' }))).toBe(false);
    expect(isBlockedInspectShortcut(fakeKeyEvent({ key: 'Enter' }))).toBe(false);
    expect(isBlockedInspectShortcut(fakeKeyEvent({ key: 'c', ctrlKey: true }))).toBe(false);
  });
});
