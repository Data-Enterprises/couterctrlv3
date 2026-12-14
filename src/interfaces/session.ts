// Interfaces
import type { SessionResp } from "../utils/session";

/** Your own session, kept aside while you are signed in as someone, so Back to
 *  my account can return to it without a new sign-in. */
export interface OwnSession {
  username: string;
  apiEnv: "dev" | "prod";
  devToken: string;
  prodToken: string;
  legacyToken: string;
  session: SessionResp;
}
