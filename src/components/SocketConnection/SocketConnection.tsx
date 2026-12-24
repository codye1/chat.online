import Spinner from "@components/Spinner/Spinner";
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
      <div className={styles.connectionStatus} role="status">
        <Spinner />
        <p>
          <strong>Connecting</strong>
          {reconnectAttempts > 0 && (
            <span>
              Attempt {reconnectAttempts}
              {secondsUntilNextReconnectAttempt !== null &&
                `, next in ${secondsUntilNextReconnectAttempt} s`}
            </span>
          )}
        </p>
        <button onClick={reconnectNow}>Try now</button>
      </div>
    )
  );
};

export default SocketConnection;
