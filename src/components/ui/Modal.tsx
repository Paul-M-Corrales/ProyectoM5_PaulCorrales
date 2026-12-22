import { useId, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useModalBehavior } from "../../hooks/useModalBehavior";
import "../../styles/modal.css";

interface Props {
  title: string;
  onClose: () => void;
  /** Mientras algo se procesa no se puede cerrar (ni con Escape ni con el fondo). */
  locked?: boolean;
  footer?: ReactNode;
  children: ReactNode;
}

export function Modal({ title, onClose, locked = false, footer, children }: Props) {
  const panel = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const close = () => { if (!locked) onClose(); };
  useModalBehavior(panel, close);

  return createPortal(
    <div className="modal-overlay" onMouseDown={(event) => event.target === event.currentTarget && close()}>
      <div ref={panel} role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1} className="modal-panel">
        <div className="modal-head">
          <h2 id={titleId} className="text-2xl">{title}</h2>
          <button type="button" className="modal-close" aria-label="Cerrar" disabled={locked} onClick={close}>×</button>
        </div>
        <div className="modal-body">{children}</div>
        {footer && <div className="modal-foot">{footer}</div>}
      </div>
    </div>,
    document.body,
  );
}
