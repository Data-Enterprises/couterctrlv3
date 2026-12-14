// Hooks
import { useState } from "react";
import { useNavigate } from "react-router";
import { useAppDispatch, useAppSelector } from "../hooks";
import { useToast } from "../components/toasts/hooks/useToast";
import { usePickUsers } from "./hooks";

// Redux
import {
  resetAppSlice,
  setApiEnv,
  setFetchingCredentials,
  setOwnSession,
  setProdToken,
} from "../features/appSlice";
import { setUsername } from "../features/userSlice";

// API
import { impersonate } from "../api/login";

// Utils
import {
  applySession,
  impersonateFailureText,
  ownSessionFrom,
  tokenUsable,
} from "../utils/session";

// Components
import Modal from "./Modal";
import UserPicker from "./inputs/UserPicker";

interface SignInAsModalProps {
  onClose: () => void;
}

/**
 * Sign in as someone else. Level 9, from dev mode.
 *
 * Replaced the impersonate checkbox on the sign-in page (22 Oct), which a
 * hardcoded username and password unlocked and which sent an `ov` flag the
 * backend honoured for anyone. This asks the backend from an existing level 9
 * session instead, and the backend checks the level from the database.
 *
 * Success is a sign-out followed by a sign-in as them, not a token swap. The
 * store is emptied the way Sign out empties it, so none of your own searches,
 * stores or page rows survive into their session, and then their session is
 * taken in by the same `applySession` the sign-in page uses. Their stores,
 * groups and last page load exactly as they would for them.
 *
 * It opens on dev and asks prod for their session too, with your prod token,
 * so Mode still switches while you are them. A prod refusal is not fatal: Mode
 * then says to sign out instead. There is no legacy token, so no View switch.
 * Your own session is kept aside for Back to my account. It lasts 60
 * minutes; Sign out ends it and yours.
 */
const SignInAsModal = ({ onClose }: SignInAsModalProps) => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const context = useAppSelector((state) => state.app);
  const user = useAppSelector((state) => state.user);
  const toast = useToast();
  const users = usePickUsers(context.url, context.token, user.username);
  const [username, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  const go = (e: React.FormEvent) => {
    e.preventDefault();
    const who = username.trim();
    if (!who || busy) return;
    setBusy(true);
    setProblem(null);
    // Taken before the store is emptied, which takes your own session with it.
    const own = ownSessionFrom(context, user);
    const prodSession = tokenUsable(context.prodToken)
      ? impersonate(import.meta.env.VITE_API_URL_PROD, context.prodToken, who).then(
          (resp) => (resp.data?.access_token ? (resp.data.access_token as string) : null),
          () => null,
        )
      : Promise.resolve(null);
    Promise.all([impersonate(context.url, context.token, who), prodSession])
      .then(([resp, prodToken]) => {
        const j = resp.data;
        navigate("/");
        dispatch(resetAppSlice());
        dispatch(setFetchingCredentials(true));
        dispatch(setApiEnv("dev"));
        dispatch(setUsername(who));
        applySession(dispatch, j, "dev");
        if (prodToken) dispatch(setProdToken(prodToken));
        dispatch(setOwnSession(own));
        toast.success(`Signed in as ${who}`);
      })
      .catch((err) => {
        setBusy(false);
        setProblem(impersonateFailureText(err, who));
      });
  };

  return (
    <Modal
      isOpen
      onClose={onClose}
      modalClassName="bg-card_bg w-[400px] max-w-[94vw] flex flex-col"
    >
      <form onSubmit={go} className="flex flex-col gap-3 p-4">
        <div>
          <h2 className="text-[17px] font-semibold">Sign in as</h2>
          <p className="text-[12.5px] text-content/95 mt-1">
            You will see the app as they do, starting on dev, for up to an hour.
            Back to my account, in your menu, returns you.
          </p>
        </div>
        <UserPicker
          label="Username"
          value={username}
          onChange={(v) => {
            setName(v);
            setProblem(null);
          }}
          users={users}
          placeholder="Search a name or username"
        />
        {problem && (
          <p role="alert" className="text-[12px] text-brand_danger m-0">
            {problem}
          </p>
        )}
        <div className="flex items-center justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="text-[12.5px] cc-btn-outline"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!username.trim() || busy}
            className="text-[12.5px] font-semibold px-5 py-1.5 rounded-lg bg-brand_navy text-custom-white hover:bg-brand_navy_hover transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {busy ? "Signing in..." : "Sign in as them"}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default SignInAsModal;
