import clsx from "clsx";
import Button from "@components/Button/Button";
import Spinner from "@components/Spinner/Spinner";
import ui from "@styles/ui.module.scss";
import styles from "./SocketConnection.module.scss";
import { useSocketConnection } from "@hooks/useSocketConnection";

const SocketConnection = () => {
  const {
    isConnected,
    reconnectAttempts,
    secondsUntilNextReconnectAttempt,
    reconnectNow,
  } = useSocketConnection();

  return (
    !isConnected && (
      <div
        className={clsx(
          ui.floating,
          ui.notice,
          ui.fade,
          styles.connectionStatus,
        )}
        role="status"
      >
        <Spinner />
        <p className={ui.grow}>
          <strong>Connecting</strong>
          {reconnectAttempts > 0 && (
            <span>
              Attempt {reconnectAttempts}
              {secondsUntilNextReconnectAttempt !== null &&
                `, next in ${secondsUntilNextReconnectAttempt} s`}
            </span>
          )}
        </p>
        <Button variant="quiet" size="small" onClick={reconnectNow}>
          Try now
        </Button>
      </div>
    )
  );
};

export default SocketConnection;
