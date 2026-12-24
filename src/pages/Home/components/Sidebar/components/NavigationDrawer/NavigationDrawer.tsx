import Avatar from "@components/Avatar/Avatar";
import Drawer from "@components/Drawer/Drawer";
import ui from "@styles/ui.module.scss";
import styles from "./NavigationDrawer.module.scss";
import clsx from "clsx";
import { CircleUser, LogOut, Moon, UsersRound } from "lucide-react";
import { useLogoutMutation } from "@api/slices/authSlice";
import { useAppDispatch, useAppSelector } from "@hooks/hooks";
import { openModal } from "@redux/global";
import useTheme from "@hooks/useTheme";
import getDisplayName from "@utils/helpers/getDisplayName";

interface INavigationDrawer {
  onClickOutside: () => void;
}

const NavigationDrawer = ({ onClickOutside }: INavigationDrawer) => {
  const [logout] = useLogoutMutation();
  const { theme, toggleTheme } = useTheme();
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);

  return (
    <Drawer onClickOutside={onClickOutside}>
      <header className={styles.drawerHeader}>
        <Avatar
          avatarUrl={user.avatarUrl}
          name={getDisplayName(user)}
          size={64}
        />
        <div>
          <h2>{getDisplayName(user)}</h2>
          <p className={ui.caption}>@{user.nickname}</p>
        </div>
      </header>
      <button
        type="button"
        className={ui.panelRow}
        onClick={() => {
          dispatch(
            openModal({
              type: "profileView",
              props: {
                user,
              },
            }),
          );
          onClickOutside();
        }}
      >
        <CircleUser size={22} strokeWidth={1.75} aria-hidden />
        View profile
      </button>
      <button
        type="button"
        className={ui.panelRow}
        onClick={() => {
          dispatch(
            openModal({
              type: "createGroup",
            }),
          );
          onClickOutside();
        }}
      >
        <UsersRound size={22} strokeWidth={1.75} aria-hidden />
        New group
      </button>
      <button
        type="button"
        role="switch"
        aria-checked={theme === "dark"}
        className={ui.panelRow}
        onClick={toggleTheme}
      >
        <Moon size={22} strokeWidth={1.75} aria-hidden />
        Dark mode
        <span className={styles.switch} aria-hidden />
      </button>
      <button
        type="button"
        className={clsx(ui.panelRow, styles.logout)}
        onClick={() => {
          logout();
        }}
      >
        <LogOut size={22} strokeWidth={1.75} aria-hidden />
        Log out
      </button>
    </Drawer>
  );
};

export default NavigationDrawer;
