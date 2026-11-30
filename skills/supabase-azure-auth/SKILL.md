---
name: supabase-azure-auth
description: Configure Supabase Auth with Azure AD/Entra ID SSO. Covers app registration, OAuth setup, troubleshooting token exchange errors, and CLI-based diagnosis.
tags: [auth, supabase, azure, sso, oauth, troubleshooting]
version: 1.0.0
---

# Supabase + Azure AD Authentication Setup

## When to Use This Skill

- Setting up Microsoft/Azure AD SSO with Supabase Auth
- Troubleshooting "Unable to exchange external code" errors
- Diagnosing OAuth callback failures
- Configuring Next.js apps with Supabase Auth

## Setup Checklist

### 1. Database Migrations
```bash
supabase db push
# Or with bunx:
bunx supabase db push
```

Required migrations for auth:
- Email domain restriction trigger (optional)
- RLS policies for authenticated users
- Storage policies if using Supabase Storage

### 2. Azure AD App Registration

**Create the App:**
1. Azure Portal → Azure Active Directory → App registrations
2. New registration:
   - Name: `Your App Name`
   - Supported account types: "Accounts in this organizational directory only" (single tenant)
   - Redirect URI: **Leave empty for now** (add via CLI later)

**Critical Settings (often missed):**
```bash
# Use Azure CLI to configure correctly:
az ad app update --id <CLIENT_ID> \
  --web-redirect-uris "https://<PROJECT_REF>.supabase.co/auth/v1/callback" \
  --enable-id-token-issuance true
```

**Verify Configuration:**
```bash
az ad app show --id <CLIENT_ID> \
  --query "{name:displayName, redirectUris:web.redirectUris, implicitGrant:web.implicitGrantSettings}" \
  -o json
```

Expected output:
```json
{
  "implicitGrant": {
    "enableAccessTokenIssuance": false,
    "enableIdTokenIssuance": true  // MUST be true!
  },
  "redirectUris": [
    "https://<PROJECT_REF>.supabase.co/auth/v1/callback"
  ]
}
```

**Create Client Secret:**
1. Certificates & secrets → New client secret
2. Set expiry (24 months recommended)
3. **Copy Value immediately** (shown only once)

### 3. Supabase Auth Configuration

**Via Dashboard:**
- Authentication → Providers → Azure → Enable
- Azure Tenant URL: `https://login.microsoftonline.com/<TENANT_ID>`
- Client ID: `<APPLICATION_CLIENT_ID>`
- Client Secret: `<SECRET_VALUE>`

**Via API (for automation):**
```bash
curl -X PATCH \
  -H "Authorization: Bearer $SUPABASE_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "external_azure_enabled": true,
    "external_azure_url": "https://login.microsoftonline.com/<TENANT_ID>",
    "external_azure_client_id": "<CLIENT_ID>",
    "external_azure_secret": "<CLIENT_SECRET>",
    "site_url": "https://your-app.com"
  }' \
  "https://api.supabase.com/v1/projects/<PROJECT_REF>/config/auth"
```

**Redirect URLs (URL Configuration):**
- Site URL: `https://your-app.com`
- Redirect URLs:
  - `https://your-app.com/auth/callback`
  - `http://localhost:3000/auth/callback` (for dev)

### 4. App Environment Variables

```env
# Required for auth to be enforced
AUTH_ENABLED=true

# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://<PROJECT_REF>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<ANON_KEY>

# Optional: Store Azure credentials for reference
AZURE_AD_CLIENT_ID=<CLIENT_ID>
AZURE_AD_TENANT_ID=<TENANT_ID>
AZURE_AD_CLIENT_SECRET=<SECRET_VALUE>
```

## Common Errors & Fixes

### "Unable to exchange external code"

**Symptoms:** OAuth redirects to Microsoft, user logs in, but callback fails with this error.

**Root Causes (check in order):**

1. **ID Tokens not enabled in Azure AD**
   ```bash
   # Check:
   az ad app show --id <CLIENT_ID> --query "web.implicitGrantSettings"

   # Fix:
   az ad app update --id <CLIENT_ID> --enable-id-token-issuance true
   ```

2. **Redirect URI missing or wrong in Azure AD**
   ```bash
   # Check:
   az ad app show --id <CLIENT_ID> --query "web.redirectUris"

   # Fix:
   az ad app update --id <CLIENT_ID> \
     --web-redirect-uris "https://<PROJECT_REF>.supabase.co/auth/v1/callback"
   ```

3. **Client secret is wrong**
   - Secrets have expiration dates
   - Make sure you copied the "Value" not the "Secret ID"
   - Re-enter in Supabase if unsure

4. **Site URL mismatch in Supabase**
   ```bash
   # Check:
   curl -s -H "Authorization: Bearer $SUPABASE_ACCESS_TOKEN" \
     "https://api.supabase.com/v1/projects/<PROJECT_REF>/config/auth" \
     | grep -o '"site_url":"[^"]*"'

   # Fix:
   curl -X PATCH \
     -H "Authorization: Bearer $SUPABASE_ACCESS_TOKEN" \
     -H "Content-Type: application/json" \
     -d '{"site_url":"https://your-correct-app-url.com"}' \
     "https://api.supabase.com/v1/projects/<PROJECT_REF>/config/auth"
   ```

### Redirect to wrong URL after login

**Cause:** `site_url` in Supabase Auth config doesn't match your app's actual URL.

**Fix:** Update via Supabase Dashboard (URL Configuration) or API as shown above.

### Users can't sign up / "Registration restricted"

**If intentional:** This is correct behavior when you've restricted to specific email domains.

**If unintentional:**
- Check Supabase Dashboard → Authentication → Providers → User Signups
- Ensure "Allow new users to sign up" is enabled
- Check for database triggers that might block signups

## CLI Tools Reference

### Supabase CLI

```bash
# Login (interactive)
supabase login

# Login with token (non-interactive)
export SUPABASE_ACCESS_TOKEN="sbp_..."
supabase link --project-ref <PROJECT_REF>

# Push migrations
supabase db push

# Check migration status
supabase migration list
```

### Supabase Management API

```bash
# Get auth config
curl -s -H "Authorization: Bearer $SUPABASE_ACCESS_TOKEN" \
  "https://api.supabase.com/v1/projects/<PROJECT_REF>/config/auth"

# Update auth config
curl -X PATCH \
  -H "Authorization: Bearer $SUPABASE_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"key": "value"}' \
  "https://api.supabase.com/v1/projects/<PROJECT_REF>/config/auth"
```

### Azure CLI

```bash
# Login
az login                           # Interactive browser
az login --use-device-code         # Device code for non-browser environments

# Install if needed
brew install azure-cli

# App registration commands
az ad app list --display-name "App Name"
az ad app show --id <CLIENT_ID>
az ad app update --id <CLIENT_ID> --enable-id-token-issuance true
az ad app update --id <CLIENT_ID> --web-redirect-uris "https://..."

# Create client secret
az ad app credential reset --id <CLIENT_ID> --append
```

## Next.js Integration

### Auth Callback Route (`/app/auth/callback/route.ts`)
```typescript
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const next = searchParams.get('next') ?? '/'

  if (code) {
    const cookieStore = cookies()
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          get(name: string) { return cookieStore.get(name)?.value },
          set(name: string, value: string, options) { cookieStore.set({ name, value, ...options }) },
          remove(name: string, options) { cookieStore.set({ name, value: '', ...options }) },
        },
      }
    )

    const { error } = await supabase.auth.exchangeCodeForSession(code)
    if (!error) {
      return NextResponse.redirect(`${origin}${next}`)
    }
  }

  return NextResponse.redirect(`${origin}/login?error=auth_callback_error`)
}
```

### Middleware Protection (`/middleware.ts`)
```typescript
import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  // Skip if auth not enabled
  if (process.env.AUTH_ENABLED !== 'true') {
    return NextResponse.next()
  }

  let response = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) { return request.cookies.get(name)?.value },
        set(name: string, value: string, options: CookieOptions) {
          response.cookies.set({ name, value, ...options })
        },
        remove(name: string, options: CookieOptions) {
          response.cookies.set({ name, value: '', ...options })
        },
      },
    }
  )

  const { data: { user } } = await supabase.auth.getUser()

  // Protect dashboard routes
  if (request.nextUrl.pathname.startsWith('/dashboard') && !user) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  return response
}

export const config = {
  matcher: ['/dashboard/:path*', '/api/:path*'],
}
```

## Security Best Practices

1. **Use `getUser()` not `getSession()`** - Server-side verification is more secure
2. **Enable PKCE** - Supabase uses PKCE by default for OAuth flows
3. **Restrict email domains** - Use database triggers to limit signups
4. **Set session timeouts** - Configure in Supabase Auth settings
5. **Use HttpOnly cookies** - `@supabase/ssr` does this automatically

## Troubleshooting Workflow

1. **Check Azure AD config** with `az ad app show`
2. **Check Supabase config** via Management API
3. **Verify redirect URIs match** exactly (no trailing slashes)
4. **Check browser dev tools** for actual error in callback URL
5. **Test with `AUTH_ENABLED=true bun dev`** locally first
