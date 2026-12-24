import { BrowserRouter } from "react-router-dom";
import Routing from "./router/routing";
import refreshSession from "@api/refreshSession";
import { useAppDispatch } from "@hooks/hooks";
import { useEffect, useRef } from "react";
import Toasts from "@components/Toasts/Toasts";
import ModalManager from "@components/ModalManager/ModalManager";

function App() {
  const dispatch = useAppDispatch();
  const hasRefreshed = useRef(false);

  useEffect(() => {
    if (hasRefreshed.current) return;
    hasRefreshed.current = true;

    refreshSession(dispatch);
  }, [dispatch]);

  return (
    <BrowserRouter>
      <Routing />
      <ModalManager />
      <Toasts />
    </BrowserRouter>
  );
}

export default App;
