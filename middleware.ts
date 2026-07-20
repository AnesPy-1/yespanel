import { NextRequest, NextResponse } from 'next/server'

const ACCESS_COOKIE = 'nova_access_token'

function isTokenValid(token: string | undefined) {
  if (!token) return false
  try {
    const parts = token.split('.')
    if (parts.length < 2) return false
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/')
    const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4)
    const payload = JSON.parse(atob(padded)) as { exp?: number }
    if (!payload.exp) return true
    return payload.exp * 1000 > Date.now()
  } catch {
    return false
  }
}

export function middleware(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl
  const token = request.cookies.get(ACCESS_COOKIE)?.value
  const authenticated = isTokenValid(token)

  const loginUrl = request.nextUrl.clone()
  loginUrl.pathname = '/login'
  if (pathname !== '/login' && pathname !== '/register') {
    loginUrl.searchParams.set('redirect', `${pathname}${searchParams.toString() ? `?${searchParams.toString()}` : ''}`)
  }

  if ((pathname.startsWith('/dashboard') || pathname === '/checkout') && !authenticated) {
    return NextResponse.redirect(loginUrl)
  }

  if ((pathname === '/login' || pathname === '/register') && authenticated) {
    const redirect = request.nextUrl.searchParams.get('redirect') || '/dashboard'
    const target = new URL(redirect, request.url)
    return NextResponse.redirect(target)
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/dashboard/:path*', '/checkout', '/login', '/register'],
}
