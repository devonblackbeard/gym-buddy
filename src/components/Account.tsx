import { createContext } from "react";
import type { User } from "../../shared/types";

export interface AccountState {
  user: User;
  /** Forget the user locally after the server session is gone. */
  onSignedOut: () => void;
}

/** The signed-in account, provided by App for every signed-in screen. */
export const AccountContext = createContext<AccountState | null>(null);
