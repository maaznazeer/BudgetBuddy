import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Public routes that don't require authentication
  const publicRoutes = ['/auth'];
  const isPublicRoute = publicRoutes.some(route => pathname.startsWith(route));

  // Protected routes that require authentication
  const protectedRoutes = ['/dashboard', '/salary', '/freelance', '/mutual-funds', '/expenses'];
  const isProtectedRoute = protectedRoutes.some(route => pathname.startsWith(route));

  // Get the token from cookies (Firebase Auth token)
  // Note: Firebase Auth doesn't set cookies by default, so we'll rely on client-side redirects
  // This middleware mainly handles route protection logic
  const token = request.cookies.get('__session')?.value || 
                request.cookies.get('authToken')?.value;

  // Root path (/) - always allow, client-side will handle redirects
  if (pathname === '/') {
    return NextResponse.next();
  }

  // Protected routes - client-side will handle authentication checks
  // Middleware here is mainly for structure, actual auth happens in AuthContext
  if (isProtectedRoute) {
    // Allow the request, but client-side AuthContext will redirect if not authenticated
    return NextResponse.next();
  }

  // Public routes (auth page)
  if (isPublicRoute) {
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public files (public folder)
     */
    '/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};

