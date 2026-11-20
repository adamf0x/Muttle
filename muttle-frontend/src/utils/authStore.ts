import type { User } from "./types";

let accessToken: string | null = null;
let user: User | null = null;


export function getAccessToken() {
    return accessToken;
}
export function getUser() { return user; }

export function setAccessToken(token: string | null) {
    accessToken = token;
}

export function setUser(u: User | null) {
    user = u;
}

export function clearAuth() {
  accessToken = null;
  user = null;
}