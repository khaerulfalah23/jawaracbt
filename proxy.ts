import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';

const PUBLIC_PATHS = [
  '/login',
  '/auth/callback',
  '/auth/reset',
  '/reset-password',
];

const resolveRelation = <T>(value: T | T[] | null | undefined) => {
  if (!value) return null;
  return Array.isArray(value) ? (value[0] ?? null) : value;
};

const getRoleName = async (
  supabase: ReturnType<typeof createServerClient>,
  userId: string,
) => {
  const { data, error } = await supabase
    .from('user_roles')
    .select('role:roles(name)')
    .eq('user_id', userId);

  if (error) {
    return null;
  }

  const roleEntry = resolveRelation(data ?? null);
  const roleMeta = resolveRelation(roleEntry?.role ?? null);
  return roleMeta?.name ?? null;
};

const getPermissions = async (
  supabase: ReturnType<typeof createServerClient>,
) => {
  const { data, error } = await supabase.rpc('get_user_permissions');
  if (error) {
    return [];
  }

  return (data ?? [])
    .map(
      (row: { permission_name?: string | null }) => row.permission_name ?? '',
    )
    .filter(Boolean);
};

export async function proxy(request: NextRequest) {
  const requestHeaders = new Headers(request.headers);
  const cookiesToSet: Array<{
    name: string;
    value: string;
    options: Parameters<NextResponse['cookies']['set']>[2];
  }> = [];

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (cookies) => {
          cookies.forEach(({ name, value, options }) => {
            cookiesToSet.push({ name, value, options });
          });
        },
      },
    },
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const pathname = request.nextUrl.pathname;
  const isPublic = PUBLIC_PATHS.some(
    (p) => pathname === p || pathname.startsWith(p + '/'),
  );

  const applyCookies = (response: NextResponse) => {
    cookiesToSet.forEach(({ name, value, options }) => {
      response.cookies.set(name, value, options);
    });
    return response;
  };

  // Root route
  if (pathname === '/') {
    return applyCookies(
      NextResponse.redirect(
        new URL(user ? '/dashboard/overview' : '/login', request.url),
      ),
    );
  }

  // if not logged in, redirect to login for protected routes
  if (!user && !isPublic) {
    const url = request.nextUrl.clone();
    url.pathname = '/login';
    url.searchParams.set('next', pathname);
    return applyCookies(NextResponse.redirect(url));
  }

  // if logged in, redirect away from login page
  if (user && pathname.startsWith('/login')) {
    return applyCookies(
      NextResponse.redirect(new URL('/dashboard/overview', request.url)),
    );
  }

  if (user?.id) {
    const roleName = await getRoleName(supabase, user.id);
    if (roleName) {
      requestHeaders.set('x-user-role', roleName);
    }

    const permissions = await getPermissions(supabase);
    requestHeaders.set('x-user-permissions', JSON.stringify(permissions));
  }

  return applyCookies(
    NextResponse.next({ request: { headers: requestHeaders } }),
  );
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
