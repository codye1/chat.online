import { useState, useEffect, useRef, type ReactNode } from "react";
import ui from "@styles/ui.module.scss";
import styles from "./ResizableSection.module.scss";
import vwToPx from "@utils/helpers/vwToPx";
import clsx from "clsx";

interface IResizableSection {
  children: ReactNode;
  maxWidth?: number;
  defaultWidth?: number;
  minWidth?: number;
  className?: string;
}

const ResizableSection = ({
  children,
  maxWidth = vwToPx(100),
  defaultWidth,
  minWidth = vwToPx(20),
  className,
}: IResizableSection) => {
  const [width, setWidth] = useState<number>(
    defaultWidth ?? (maxWidth + minWidth) / 2,
  );
  const cleanupRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    return () => {
      cleanupRef.current?.();
    };
  }, []);

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    e.preventDefault();
    const startX = e.clientX;
    const startWidth = width;

    const handleMouseMove = (e: MouseEvent) => {
      const newWidth = startWidth + (e.clientX - startX);
      setWidth(Math.min(maxWidth, Math.max(minWidth, newWidth)));
    };

    const handleMouseUp = () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
      cleanupRef.current = null;
    };

    cleanupRef.current = () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
  };

  return (
    <section
      className={clsx(styles.resizableSection, className)}
      style={{
        width: `${width}px`,
        minWidth: `${minWidth}px`,
        maxWidth: `${maxWidth}px`,
      }}
    >
      {children}
      <div
        className={clsx(ui.wideOnly, styles.resizer)}
        onMouseDown={handleMouseDown}
      ></div>
    </section>
  );
};

export default ResizableSection;
