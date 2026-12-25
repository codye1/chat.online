import { createPortal } from "react-dom";
import ui from "@styles/ui.module.scss";
import styles from "./Modal.module.scss";
import type { ReactNode, KeyboardEvent } from "react";
import { useEffect, useRef } from "react";
import clsx from "clsx";
import { popModal } from "@redux/global";
import { useAppDispatch } from "@hooks/hooks";
import ViewControls from "@components/ViewModalConstructor/ViewControls/ViewControls";

interface IModal {
  children: ReactNode;
  onClickOutside: () => void;
  title?: string;
  closeButton?: boolean;
  backButton?: boolean;
  onEdit?: () => void;
  /** No panel around the content: for media. */
  bare?: boolean;
  wide?: boolean;
}

const Modal = ({
  children,
  onClickOutside,
  title,
  closeButton,
  backButton,
  onEdit,
  bare,
  wide,
}: IModal) => {
  const modalRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const dispatch = useAppDispatch();

  useEffect(() => {
    if (!contentRef.current?.contains(document.activeElement)) {
      openerRef.current = document.activeElement as HTMLElement | null;
    }
    contentRef.current?.focus();

    return () => {
      // Keep the keyboard where it was, unless something else took focus.
      if (document.activeElement === document.body) {
        openerRef.current?.focus({ preventScroll: true });
      }
    };
  }, []);

  // A focused button that gets disabled or removed drops focus on the page,
  // where handleKeyDown below cannot hear it.
  useEffect(() => {
    const handleLostFocus = (e: globalThis.KeyboardEvent) => {
      const topModal = [...document.querySelectorAll('[aria-modal="true"]')].at(
        -1,
      );
      if (
        e.key === "Escape" &&
        document.activeElement === document.body &&
        topModal === modalRef.current
      ) {
        onClickOutside();
      }
    };

    document.addEventListener("keydown", handleLostFocus);
    return () => document.removeEventListener("keydown", handleLostFocus);
  }, [onClickOutside]);

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (e.key === "Escape") {
      onClickOutside();
    }
  };

  return createPortal(
    <div
      ref={modalRef}
      className={clsx(ui.scrim, ui.center, styles.modal)}
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onMouseDown={onClickOutside}
    >
      <div
        ref={contentRef}
        tabIndex={-1}
        className={clsx(
          styles.content,
          !bare && styles.panel,
          wide && styles.wide,
        )}
        onMouseDown={(ev) => ev.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        {(title || closeButton || backButton || onEdit) && (
          <ViewControls
            title={title}
            onClose={closeButton ? onClickOutside : undefined}
            onBack={backButton ? () => dispatch(popModal()) : undefined}
            onEdit={onEdit}
          />
        )}
        {children}
      </div>
    </div>,
    document.body,
  );
};

export default Modal;
