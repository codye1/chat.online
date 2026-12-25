import ui from "@styles/ui.module.scss";
import styles from "./Auth.module.scss";
import { useState } from "react";
import clsx from "clsx";
import { Moon, Sun } from "lucide-react";
import IconButton from "@components/IconButton/IconButton";
import useTheme from "@hooks/useTheme";
import Login from "./components/Login";
import Register from "./components/Register";

const Auth = () => {
  const [haveAccount, setHaveAccount] = useState<boolean>(true);
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  return (
    <main className={styles.auth}>
      <div className={clsx(ui.stack, styles.card)}>
        <header className={ui.row}>
          <img src="/favicon.svg" alt="" width={56} height={56} />
          <h1>chat.online</h1>
          <IconButton
            icon={isDark ? Sun : Moon}
            label={isDark ? "Use light mode" : "Use dark mode"}
            className={styles.theme}
            onClick={toggleTheme}
          />
        </header>
        <div className={clsx(ui.buttons, styles.modes)}>
          <button
            type="button"
            aria-pressed={haveAccount}
            className={clsx(ui.grow, styles.mode, haveAccount && styles.active)}
            onClick={() => setHaveAccount(true)}
          >
            Log in
          </button>
          <button
            type="button"
            aria-pressed={!haveAccount}
            className={clsx(
              ui.grow,
              styles.mode,
              !haveAccount && styles.active,
            )}
            onClick={() => setHaveAccount(false)}
          >
            New account
          </button>
        </div>
        {haveAccount ? <Login /> : <Register />}
      </div>
    </main>
  );
};

export default Auth;
