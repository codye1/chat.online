import { useAppDispatch, useAppSelector } from "@hooks/hooks";
import styles from "./Sidebar.module.scss";
import { Menu } from "lucide-react";
import { useState, type ReactNode } from "react";
import NavigationDrawer from "./components/NavigationDrawer/NavigationDrawer";
import IconButton from "@components/IconButton/IconButton";
import Avatar from "@components/Avatar/Avatar";
import getDisplayName from "@utils/helpers/getDisplayName";
import { openModal } from "@redux/global";

/** The binder's spine: menu, folder tabs, own profile. */
const Sidebar = ({ children }: { children: ReactNode }) => {
  const user = useAppSelector((state) => state.auth.user);
  const dispatch = useAppDispatch();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  return (
    <nav className={styles.sidebar} aria-label="Folders">
      <IconButton
        icon={Menu}
        label="Open menu"
        className={styles.menu}
        onClick={() => setIsDrawerOpen(true)}
      />
      {children}
      <button
        type="button"
        className={styles.profile}
        aria-label="View profile"
        title={getDisplayName(user)}
        onClick={() =>
          dispatch(openModal({ type: "profileView", props: { user } }))
        }
      >
        <Avatar
          avatarUrl={user.avatarUrl}
          name={getDisplayName(user)}
          size={44}
        />
      </button>

      {isDrawerOpen && (
        <NavigationDrawer onClickOutside={() => setIsDrawerOpen(false)} />
      )}
    </nav>
  );
};

export default Sidebar;
