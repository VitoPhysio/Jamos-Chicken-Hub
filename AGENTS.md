<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules
- Pricing logic lives in src/features/catalog/pricing.ts; every sale type (weight/unit/package) goes through lineTotal — one rule for web, admin and future Android app.
- Business modules go in src/features/<module>; shared layout in src/components/layout — keeps customer, admin and logic separated per the brief.
- Catalog categories/products come from the database, never hardcoded — owner configures them; public reads go through src/features/catalog server functions with the publishable key and RLS.
- Admin dashboard will live under src/routes/admin/ guarded by a user_roles table — roles never on profiles.
- Ordering lives in src/features/ordering: persistent carts use a random HttpOnly capability cookie whose hash is stored in the database; never expose cart hashes or accept client-supplied ownership.
- Checkout validates current stock and calculates snapshot totals with lineTotal on the server; submit_cart_order commits orders/items and clears the cart atomically. Only service_role can execute it.
- Supabase account pages live under _authenticated with client-side getUser gating; private functions revalidate users and use RLS. A single AuthProvider owns auth transitions and cache invalidation.
- Guest order detail access requires the original cart capability; signed-in access requires matching verified ownership. No email-based guest lookup.

- Order receipt routes are client-rendered because account ownership uses browser bearer sessions; keep responses private/no-store and verify ownership on every fetch.

- Admin order reads use authenticated RLS; super-admin delegation rechecks roles server-side and uses a service-only RPC. Owner bootstrapping requires confirmed email, never client metadata.
- Kit concepts live in src/features/kits as editorial previews linked to Kitchen recipes, not catalog products; live kit sales require confirmed supply and database-backed inventory to avoid selling unapproved packs.
- Catalogue illustrations are resolved in src/features/catalog/illustrations.ts for initial stock-photo URLs only; preserve owner-supplied images and keep cards/detail pages consistent. Site artwork and the logo also have optimized local source files committed beside their asset pointers so GitHub contains the actual images.
