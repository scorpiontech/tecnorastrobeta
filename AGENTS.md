# Project engineering rules

- Shared request validation for Edge Functions lives in `supabase/functions/_shared/`, so both public forms enforce the same bounded JSON parsing before external calls.
- React Router uses the patched v7 line with the existing BrowserRouter architecture; security updates must preserve the current routes and navigation behaviour.