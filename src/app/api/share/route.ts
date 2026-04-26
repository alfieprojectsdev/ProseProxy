import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  let sharedUrl = searchParams.get('url') || searchParams.get('text');

  if (!sharedUrl) {
    return NextResponse.redirect(new URL('/', request.url));
  }

  // Basic cleanup in case the OS passed "Check this out: https://..."
  const urlMatch = sharedUrl.match(/(https?:\/\/[^\s]+)/);
  if (urlMatch) {
    sharedUrl = urlMatch[0];
  }

  // Redirect to the reader page, passing the target URL as a query param
  const redirectUrl = new URL('/read', request.url);
  redirectUrl.searchParams.set('url', sharedUrl);

  return NextResponse.redirect(redirectUrl);
}
