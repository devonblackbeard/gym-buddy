import { createContext, useContext } from "react";
import { UserCircle } from "./Icons";

/** Opens the Profile page; provided by the signed-in app shell. */
export const OpenProfileContext = createContext<() => void>(() => {});

/** Top app bar shared by the tab screens: centred title, profile button on the right. */
export function AppBar({ title }: { title: string }) {
  const openProfile = useContext(OpenProfileContext);
  return (
    <header className="app-bar">
      <h1 className="app-bar-title">{title}</h1>
      <button className="icon-btn" onClick={openProfile} aria-label="Profile">
        <UserCircle />
      </button>
    </header>
  );
}
