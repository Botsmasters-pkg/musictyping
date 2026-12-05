export const SOURCE_NOTICE = 'If you want source code contact here: @FindToMyName';

const BLOCKED_CTRL_SHIFT_KEYS = new Set(['i', 'j', 'c', 'k']);

export function isBlockedInspectShortcut(e: KeyboardEvent): boolean {
  const key = e.key.toLowerCase();
  const ctrlOrMeta = e.ctrlKey || e.metaKey;

  if (e.key === 'F12') return true;
  if (ctrlOrMeta && !e.shiftKey && (key === 'u' || key === 's')) return true;
  if (ctrlOrMeta && e.shiftKey && BLOCKED_CTRL_SHIFT_KEYS.has(key)) return true;
  if (e.metaKey && e.altKey && (key === 'i' || key === 'j' || key === 'c' || key === 'u')) {
    return true;
  }
  return false;
}

export function installSourceGuard(
  onNotice: (message: string) => void,
  onDevToolsStateChange: (isOpen: boolean) => void,
): () => void {
  if (typeof window === 'undefined') return () => {};

  const printConsoleNotice = () => {
    try {
      // eslint-disable-next-line no-console
      console.log(
        `%c🔒 PROTECTED BUILD %c\n${SOURCE_NOTICE}`,
        'background:#8b5cf6;color:#fff;padding:4px 10px;border-radius:6px;font-weight:700;',
        'color:#38bdf8;font-size:14px;font-weight:700;',
      );
    } catch {
      // Ignore if console is disabled
    }
  };

  printConsoleNotice();

  const handleContextMenu = (e: MouseEvent) => {
    e.preventDefault();
    onNotice(SOURCE_NOTICE);
  };

  const handleKeyDown = (e: KeyboardEvent) => {
    if (isBlockedInspectShortcut(e)) {
      e.preventDefault();
      e.stopPropagation();
      onNotice(SOURCE_NOTICE);
    }
  };

  window.addEventListener('contextmenu', handleContextMenu, { capture: true });
  window.addEventListener('keydown', handleKeyDown, { capture: true });

  let checkTimer: number | null = null;
  if (import.meta.env.PROD) {
    checkTimer = window.setInterval(() => {
      const widthGap = window.outerWidth - window.innerWidth > 240;
      const heightGap = window.outerHeight - window.innerHeight > 240;

      let consoleTrapped = false;
      try {
        const probe = new Image();
        Object.defineProperty(probe, 'id', {
          get() {
            consoleTrapped = true;
            return 'protected';
          },
        });
        // eslint-disable-next-line no-console
        console.debug(probe);
      } catch {
        // Ignore
      }

      const detected = widthGap || heightGap || consoleTrapped;
      onDevToolsStateChange(detected);
      if (detected) {
        printConsoleNotice();
      }
    }, 1000);
  }

  return () => {
    window.removeEventListener('contextmenu', handleContextMenu, { capture: true });
    window.removeEventListener('keydown', handleKeyDown, { capture: true });
    if (checkTimer !== null) {
      window.clearInterval(checkTimer);
    }
  };
}
