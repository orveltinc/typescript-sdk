// The elements the opinion form draws on the host page. Their look lives in form.css.
import { createFrame } from '../shared/iframe.js';

/** The form's iframe, inline in the host's element or inside Orvelt's modal. */
export function buildFormFrame(document: Document, placement: 'inline' | 'modal', styled: boolean) {
  const frame = createFrame(
    document,
    'Orvelt opinion form',
    'allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox',
  );
  frame.className = placement === 'modal' ? 'orvelt-modal__iframe' : 'orvelt-iframe';
  frame.allow = 'microphone';
  // Stay compact before hydration; resize messages then fit the content up to the CSS cap.
  frame.style.height = placement === 'modal' ? '400px' : '700px';
  if (!styled) Object.assign(frame.style, { width: '100%', border: '0', display: 'block' });
  return frame;
}

/**
 * Appends Orvelt's modal dialog to the page; Escape and backdrop clicks close it. `remove` detaches
 * its listeners and the dialog.
 */
export function buildModal(
  document: Document,
  colorScheme: 'light' | 'dark' | 'system',
  onClosed: () => void,
) {
  const modal = document.createElement('dialog');
  modal.className = 'orvelt-modal';
  modal.setAttribute('aria-label', 'Share your opinion');
  // Matches the form's background while it loads.
  modal.style.colorScheme = colorScheme === 'system' ? 'light dark' : colorScheme;
  // Backdrop clicks close it natively; Safari has no closedby yet, so it gets a listener.
  modal.setAttribute('closedby', 'any');
  const lightDismiss =
    typeof HTMLDialogElement === 'undefined' || !('closedBy' in HTMLDialogElement.prototype);
  const onClick = (event: MouseEvent) => {
    // The iframe fills the dialog, so a click on the dialog itself is on the backdrop.
    if (event.target === modal) modal.close();
  };
  modal.addEventListener('close', onClosed);
  if (lightDismiss) modal.addEventListener('click', onClick);
  document.body.append(modal);
  const remove = () => {
    modal.removeEventListener('close', onClosed);
    modal.removeEventListener('click', onClick);
    if (modal.open) modal.close();
    modal.remove();
  };
  return { modal, remove };
}
