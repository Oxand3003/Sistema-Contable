import { NextResponse, type NextRequest } from "next/server";

/**
 * Filtro rápido: sin cookie de sesión no se entra al panel.
 * La validación real de la sesión (y del inquilino) ocurre en el servidor, en cada página y acción.
 */
export function proxy(request: NextRequest) {
  if (!request.cookies.has("cuadra_session")) {
    const url = new URL("/ingresar", request.url);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = { matcher: ["/panel/:path*"] };
