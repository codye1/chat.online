import {
  KeyboardSensor,
  PointerSensor,
  type DragEndEvent,
} from "@dnd-kit/react";

// Space picks an item up; Enter stays free to open it.
export const dndSensors = [
  PointerSensor,
  KeyboardSensor.configure({
    keyboardCodes: {
      ...KeyboardSensor.defaults.keyboardCodes,
      start: ["Space"],
    },
  }),
];

// Dropping moves the element in the DOM, which takes focus away from it.
export const keepFocusAfterKeyboardDrop = ({ operation }: DragEndEvent) => {
  if (!(operation.activatorEvent instanceof KeyboardEvent)) return;
  const element = operation.source?.element;
  if (!(element instanceof HTMLElement)) return;

  setTimeout(() => {
    if (document.activeElement === document.body) {
      element.focus({ preventScroll: true });
    }
  }, 300);
};
