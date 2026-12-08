import { useContext, useState } from "react";
import type { Unit } from "../../shared/types";
import { AccountContext } from "../components/Account";
import { UserCircle } from "../components/Icons";
import { api, errorMessage } from "../lib/api";
import { toast } from "../lib/toast";

interface Props {
  unit: Unit;
  onUnitChange: (unit: Unit) => void;
}

/** Profile tab: who's signed in, the weight unit used for logging, and signing out. */
export function ProfileScreen({ unit, onUnitChange }: Props) {
  const account = useContext(AccountContext);
  const [busy, setBusy] = useState(false);
  if (!account) return null;

  const signOut = async () => {
    setBusy(true);
    try {
      await api.signOut();
      account.onSignedOut();
    } catch (e) {
      toast(errorMessage(e));
      setBusy(false);
    }
  };

  return (
    <>
      <header className="topbar">
        <h1 className="title">Profile</h1>
      </header>
      <main className="screen">
        <section className="card profile-card">
          <div className="empty-icon">
            <UserCircle width={36} height={36} />
          </div>
          <span className="field-label">Signed in as</span>
          <span className="account-email">{account.user.email}</span>
        </section>
        <section className="card setting-row">
          <span className="setting-label">Weight units</span>
          <div className="unit-toggle" role="group" aria-label="Weight units">
            {(["lb", "kg"] as const).map((u) => (
              <button key={u} className={u === unit ? "active" : ""} aria-pressed={u === unit} onClick={() => onUnitChange(u)}>
                {u === "lb" ? "lbs" : "kg"}
              </button>
            ))}
          </div>
        </section>
        <button className="btn btn-neutral btn-wide" onClick={signOut} disabled={busy}>
          {busy ? "Signing out…" : "Sign out"}
        </button>
      </main>
    </>
  );
}
