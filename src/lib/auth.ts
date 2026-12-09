interface TokenPayload {
  id?: string;
  _id?: string;
}

export function userIdFromToken(token: string): string {
  try {
    const payload = JSON.parse(
      atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))
    ) as TokenPayload;
    return payload.id || payload._id || "";
  } catch {
    return "";
  }
}
