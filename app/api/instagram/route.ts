import { NextResponse } from 'next/server';

/**
 * Instagram caption fetch route.
 * Uses Instagram oEmbed Graph API.
 * Requires either INSTAGRAM_ACCESS_TOKEN (long-lived) OR both INSTAGRAM_APP_ID and INSTAGRAM_CLIENT_TOKEN.
 * If no credentials are present, returns a graceful fallback.
 *
 * Environment variables:
 * - INSTAGRAM_ACCESS_TOKEN (preferred) OR
 * - INSTAGRAM_APP_ID and INSTAGRAM_CLIENT_TOKEN (app_id|client_token pair)
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const postUrl = searchParams.get('url');
  if (!postUrl) {
    return NextResponse.json({ error: 'Missing url parameter' }, { status: 400 });
  }

  const accessToken = process.env.INSTAGRAM_ACCESS_TOKEN;
  const appId = process.env.INSTAGRAM_APP_ID;
  const clientToken = process.env.INSTAGRAM_CLIENT_TOKEN;

  let token: string | undefined;
  if (accessToken) token = accessToken; else if (appId && clientToken) token = `${appId}|${clientToken}`;

  // Without any token Instagram will likely reject the request; return fallback early.
  if (!token) {
    return NextResponse.json({
      caption: null,
      fallback: true,
      message: 'No Instagram credentials configured. Set INSTAGRAM_ACCESS_TOKEN or INSTAGRAM_APP_ID + INSTAGRAM_CLIENT_TOKEN.'
    });
  }

  const oEmbedEndpoint = `https://graph.facebook.com/v16.0/instagram_oembed?url=${encodeURIComponent(postUrl)}&access_token=${encodeURIComponent(token)}&omitscript=true`;

  try {
    const res = await fetch(oEmbedEndpoint, { next: { revalidate: 1800 } }); // cache for 30 min
    if (!res.ok) {
      return NextResponse.json({ error: 'Failed to fetch caption', status: res.status }, { status: 500 });
    }
    const data = await res.json();
    // data.title usually contains the caption text for oEmbed
    return NextResponse.json({ caption: data.title ?? null });
  } catch (e: any) {
    return NextResponse.json({ error: 'Unexpected error', details: e?.message }, { status: 500 });
  }
}
