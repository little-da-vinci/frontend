/** What the browser keeps for itself (D-17, D-18). */

export function isMenuOpen(): boolean {
  return document.body.classList.contains('menu-open');
}

/** The visitor has pinched in: one finger must be able to look around. */
export function isPinchZoomed(): boolean {
  return (window.visualViewport?.scale ?? 1) > 1.01;
}

export function isTyping(el: Element | null): boolean {
  return Boolean(
    el && ((el as HTMLElement).isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)),
  );
}
