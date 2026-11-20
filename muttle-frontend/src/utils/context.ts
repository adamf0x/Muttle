import { createContext } from "react-router";
import type { User } from "./types";

export const accessTokenContext = createContext<{ token: string } | null>(null);
export const userContext = createContext<{ user: User } | null>(null);