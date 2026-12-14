import { createContext } from "react";
import { User } from "../types/auth";

// the logged user; UserProvider holds it
export const UserContext = createContext<{
  user: User | null;
  login: (user: User) => void;
  logout: () => void;
}>({
  user: null,
  login: () => {},
  logout: () => {},
});
