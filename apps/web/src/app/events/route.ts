import { NextResponse } from "next/server";

/** Évite que l’aperçu IDE sur /events (SSE externe) bloque toute l’app — redirection vers l’accueil. */
export function GET(request: Request) {
  const url = new URL("/", request.url);
  return NextResponse.redirect(url, 307);
}