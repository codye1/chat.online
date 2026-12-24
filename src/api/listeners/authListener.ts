import type { AppStartListening } from "@api/listenerMiddleware";
import apiSlice from "@api/api";
import type { AuthResponse } from "@api/slices/authSlice";
import authSlice from "@api/slices/authSlice";
import { authUser, logoutUser } from "@redux/auth";
import { resetGlobal } from "@redux/global";
import type { AppDispatch, RootState } from "@redux/store";
import { isAnyOf } from "@reduxjs/toolkit";
import type { ListenerEffectAPI } from "@reduxjs/toolkit";
import socket, {
  syncSocketAuthorizationFromStorage,
} from "@utils/socket/socket";

export const handleAuthSuccess = (
  response: AuthResponse,
  api: ListenerEffectAPI<RootState, AppDispatch>,
) => {
  localStorage.setItem("token", response.accessToken);
  api.dispatch(authUser(response.user));
  syncSocketAuthorizationFromStorage();
  socket.connect();
};

// Chats stay in the store, so the next person to log in here would see them.
const clearSession = (api: ListenerEffectAPI<RootState, AppDispatch>) => {
  localStorage.removeItem("token");
  api.dispatch(logoutUser());
  api.dispatch(resetGlobal());
  api.dispatch(apiSlice.util.resetApiState());
  socket.disconnect();
};

export const addAuthListeners = (startAppListening: AppStartListening) => {
  // LOGIN / SIGNUP / GOOGLE SUCCESS
  startAppListening({
    matcher: isAnyOf(
      authSlice.endpoints.login.matchFulfilled,
      authSlice.endpoints.register.matchFulfilled,
      authSlice.endpoints.googleLogin.matchFulfilled,
    ),
    effect: async (action, api) => {
      handleAuthSuccess(action.payload as AuthResponse, api);
    },
  });

  // LOGOUT SUCCESS
  startAppListening({
    matcher: authSlice.endpoints.logout.matchFulfilled,
    effect: async (_action, api) => {
      clearSession(api);
    },
  });

  // REFRESH SUCCESS / FAILURE
  startAppListening({
    matcher: authSlice.endpoints.refresh.matchFulfilled,
    effect: async (action, api) => {
      handleAuthSuccess(action.payload as AuthResponse, api);
    },
  });

  startAppListening({
    matcher: authSlice.endpoints.refresh.matchRejected,
    effect: async (action, api) => {
      // Only the server can end the session. A lost connection or a restarting
      // server must not log the user out.
      if (action.payload?.status === 401) clearSession(api);
    },
  });
};
