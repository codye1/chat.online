import type { AppDispatch } from "@redux/store";
import authSlice from "./slices/authSlice";

let inFlight: Promise<boolean> | null = null;

const refresh = async (
  dispatch: AppDispatch,
  rejectedToken?: string | null,
) => {
  // Another request or tab may have refreshed while this one was waiting.
  const token = localStorage.getItem("token");
  if (rejectedToken && token && token !== rejectedToken) return true;

  const result = await dispatch(authSlice.endpoints.refresh.initiate());
  return !result.error;
};

/**
 * Gets a new access token. Each refresh replaces the refresh token, so only one
 * may run at a time: callers share it, and tabs take turns.
 *
 * @param rejectedToken the token the server refused; omit to always refresh
 * @returns whether there is a token worth retrying with
 */
const refreshSession = (
  dispatch: AppDispatch,
  rejectedToken?: string | null,
): Promise<boolean> => {
  if (!inFlight) {
    const run = () => refresh(dispatch, rejectedToken);
    // navigator.locks only exists on https and localhost.
    const runInTurn = async () =>
      navigator.locks
        ? await navigator.locks.request("refresh-session", run)
        : await run();

    inFlight = runInTurn().finally(() => {
      inFlight = null;
    });
  }

  return inFlight;
};

export default refreshSession;
