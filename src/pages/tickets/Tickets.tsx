// Hooks
import { useAppSelector } from "../../hooks";
import { DEV_API_URL } from "../../hooks/useDevApi";

// Components
import { Navigate } from "react-router";
import DevOnlyNotice from "../../components/DevOnlyNotice";
import DevTickets from "./dev/Tickets";

/** The Tickets route: support users only for now (Owners could read every company's tickets), and the dev API only. */
const Tickets = () => {
  const { apiEnv, url } = useAppSelector((state) => state.app);
  const isSupport = useAppSelector((state) => state.user.isSupport);
  // Typed in or a saved last route: anyone else lands on Sales, as an unknown page does.
  if (!isSupport) return <Navigate to="/sales" replace />;
  if (apiEnv !== "dev" || url !== DEV_API_URL) return <DevOnlyNotice />;
  return <DevTickets />;
};

export default Tickets;
