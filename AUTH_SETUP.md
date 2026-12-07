# Authentication setup

Fast Flex Movies includes optional email/password authentication powered by Supabase Auth. The browser only uses a Supabase project URL and the **anon/public key**; never put a `service_role` key in the site.

1. Create a Supabase project and enable Email authentication in **Authentication → Providers**.
2. In **Project Settings → API**, copy the Project URL and anon/public key.
3. Set `supabaseUrl` and `supabaseAnonKey` in `supabase-config.js`.
4. Configure the Supabase site's allowed redirect URLs for your deployed domain, then deploy the static site over HTTPS.
5. Test sign-up, email confirmation, sign-in, and sign-out.

Authentication is optional until configured. Without the Supabase settings, the app continues to work as a movie discovery catalog and displays setup guidance when Sign in is selected. Passwords are handled by Supabase, not stored by this site.

The current watchlist remains in the visitor's browser and does not sync to their account. Cloud watchlist syncing would require a database table with Row Level Security policies scoped to `auth.uid()`. Do not add a service-role key to frontend code.

TMDB provides catalog metadata and artwork, not movie files or streaming rights. Configure playback only for content you own, have licensed, or are otherwise authorized to distribute. See the project README for TMDB proxy and licensed playback setup.
