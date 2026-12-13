# Environment / access
Do not put actual credentials in public repo. Create .env.example with names only, add .gitignore before credentials. Separate dev/staging/prod Supabase projects and Render services. Configure through providers' dashboards or authorized connectors. 
- GitHub: repo write via user's account; branch/PR workflow as agreed. No force pushes.
- Supabase: project URL, publishable/anon key (mobile), backend server-only secret/service-role and database connection only if justified; auth redirect URLs, SMTP config, Google/Apple OAuth credentials in dashboard; migrations from local dev and reviewed.
- Render: backend web service, build/start commands determined after scaffold; port from PORT, health endpoint, env manager; optional worker/cron cost approve. Do not provision paid resources automatically.
- Expo: EAS project, app identifier/bundle identifier (owner confirms), Google OAuth Android SHA/signing, Apple ID/capabilities, APNs/FCM push credentials, deep links. Store keys in EAS/provider secret vault, not source. Test iOS on Apple hardware/build pipeline.
- Figma: view/export permission to original file; use logo frame 54:223, no copy of credentials.
Example variable names (placeholders): EXPO_PUBLIC_SUPABASE_URL, EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY, EXPO_PUBLIC_API_URL, SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, SUPABASE_SERVICE_ROLE_KEY (server only), DATABASE_URL (server only if needed), PORT, APP_ENV, ALLOWED_ORIGINS, EXPO_ACCESS_TOKEN (server only if enabled), SENTRY_DSN (optional). Never prefix server secret with EXPO_PUBLIC. 

