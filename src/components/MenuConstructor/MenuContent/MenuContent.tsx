import React from "react";
import ui from "@styles/ui.module.scss";
import clsx from "clsx";

interface IMenuContent {
  children: React.ReactNode;
  className?: string;
}

const MenuContent = ({ children, className }: IMenuContent) => {
  return <ul className={clsx(ui.floating, className)}>{children}</ul>;
};

export default MenuContent;
