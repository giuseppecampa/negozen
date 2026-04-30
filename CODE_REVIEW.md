# Code Review Negozen

Stack: Next.js 16 + React 19 + Prisma 7 + better-auth + Tailwind 4 + next-intl. Multi-tenant SaaS.

Data review: 2026-04-30

---

## Verdetto complessivo

**Qualità complessiva: 8/10**. Codebase **solidamente strutturata**, con convenzioni forti applicate in modo consistente. Type safety quasi perfetta (zero `any`), isolamento multi-tenant robusto, validazione Zod ovunque. Margini di miglioramento concentrati in: gestione `useEffect`, duplicazione pattern UI, hardening sicurezza pre-produzione.

---

## Punti di forza

- **Architettura multi-tenant pulita**: `requireTenant()` / `requireTenantAdmin()` come DAL centralizzato, tutte le query Prisma filtrano sistematicamente per `tenantId`. Zero data leak cross-tenant rilevati.
- **Pattern feature coerente**: ogni feature segue lo stesso layout (`queries.ts`, `actions.ts`, `schema.ts`, `parsers.ts`). Ottimo per onboarding.
- **Caching strategico**: `"use cache"` + `cacheTag()` + `updateTag()` con invalidazione granulare per tag.
- **UI conventions rispettate**: `<Text>` obbligatorio, primitive `ui/` riusate, type props inline, no hardcoded i18n strings.
- **Accessibilità**: Field system con `aria-invalid` / `aria-required`, ruoli espliciti, focus management presente.

---

## Issue critiche 🔴

### 1. OTP loggato in console

- **File**: [src/features/access/auth.ts:34](src/features/access/auth.ts#L34)
- **Problema**: `console.log(code, phoneNumber)` espone l'OTP nei log del server. Chiunque abbia accesso ai log (staging/prod) vede il codice in chiaro.
- **Fix**: rimuovere il `console.log` e integrare un provider SMS reale (Twilio, MessageBird, ecc.).

### 2. `useEffect(form.reset, [])` con deps mancanti

- **File**: [src/features/tenants/components/tenant-update-view.tsx:24](src/features/tenants/components/tenant-update-view.tsx#L24), [src/features/tenants/components/tenant-create-view.tsx](src/features/tenants/components/tenant-create-view.tsx), [src/features/items/components/item-card.tsx:64](src/features/items/components/item-card.tsx#L64)
- **Problema**: reset eseguito senza dipendenze, doppio reset in StrictMode.
- **Fix**: usare `defaultValues` del form, oppure spostare il reset in `onOpenChange` del Dialog/Drawer.

### 3. Nessun rate limiting su endpoint auth

- **File**: [src/app/api/auth/[...all]/route.ts](src/app/api/auth/[...all]/route.ts)
- **Problema**: signup, signin e generazione OTP sono brute-forceabili. OTP a 4 cifre = 10k combinazioni.
- **Fix**: middleware con `@upstash/ratelimit` (o equivalente Redis) su `/api/auth/*` e `/invite/[token]`.

> **Nota**: la transazione in [src/features/orders/actions.ts:49](src/features/orders/actions.ts#L49) **è già corretta** (usa `$transaction(async (tx) => …)`). L'analisi automatica iniziale aveva segnalato un falso positivo.

---

## Issue medie 🟡

### Sicurezza

- **Token invito tenant da `uuid()` Postgres** ([prisma/schema.prisma](prisma/schema.prisma), campo `token` su `TenantInvite`): UUID v4 random ma non CSPRNG-grade. Genera lato server con `crypto.randomBytes(32).toString('hex')`.
- **ILIKE wildcard non escapati** in [src/features/orders/queries.ts:42](src/features/orders/queries.ts#L42): `q` è parametrizzato da Prisma (nessun SQLi reale) ma `%` e `_` nell'input causano match imprevisti. Escape: `q.replace(/[%_\\]/g, '\\$&')` + clausola `ESCAPE '\'`.
- **Security headers mancanti** in [next.config.ts](next.config.ts): aggiungi CSP, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, HSTS.
- **Config cookie better-auth da verificare**: assicurati che la sessione abbia `secure: true, httpOnly: true, sameSite: 'strict'`.
- **Slug non validato in middleware** [src/proxy.ts](src/proxy.ts): valida con `REGEX_SLUG` prima di propagare l'header `x-tenant-slug`.

### UI / React

- `**useEffect` per sync state** in [src/features/orders/components/orders-search-command.tsx:23-25](src/features/orders/components/orders-search-command.tsx#L23-L25): stato locale ridondante con `searchParams.q`. Usa direttamente `searchParams.q`.
- `**useEffect` con scrollIntoView** in [src/features/orders/components/order-admin-card.tsx:37-42](src/features/orders/components/order-admin-card.tsx#L37-L42): logica fragile, ref non in deps. Sposta in callback `startTransition`.
- **className gigante hardcoded** in [src/features/orders/components/orders-search-command.tsx:31](src/features/orders/components/orders-search-command.tsx#L31): estrai in CVA variant dell'input search.

---

## Issue minori 🟢

- **Hardcoded hex color** `dark:bg-[#181818]/80` in [src/components/ui/button.tsx:43](src/components/ui/button.tsx#L43) → usa CSS variable Tailwind.
- **Order status transitions hardcoded** in [src/features/orders/actions.ts:92-97](src/features/orders/actions.ts#L92-L97): ok adesso, considera config esterna se le regole crescono.
- **No soft delete** su `Item` / `Order` / `Tenant`: niente audit trail né recovery. Considera `deletedAt DateTime?`.
- **No password reset flow**: ok se l'auth è solo OTP, ma da confermare come scelta esplicita.
- **Customers query verbose** in [src/features/customers/queries.ts:19-24](src/features/customers/queries.ts#L19-L24): mapping manuale post-fetch invece di `select` Prisma annidato. Allinea al pattern usato in `orders`.
- **Invito tenant solo da PLATFORM_OWNER** ([src/features/tenants/actions.ts:82](src/features/tenants/actions.ts#L82)): scelta architetturale, ma valuta se i tenant admin debbano poter invitare utenti del proprio tenant.

---

## Top 3 refactor consigliati (ROI alto)

### 1. Estrarre componenti generici condivisi

- `EmptyState`, `PaginationControls`, `FeatureSearchCommand`.
- Elimina ~200 righe di duplicazione tra `orders` / `items` / `customers`.
- Costo: ~2h. Beneficio: alto (DX + manutenibilità).

### 2. Bonifica `useEffect`

- 4-5 occorrenze sono derivazioni di stato o sync mascherati.
- Sostituisci con `defaultValues`, `onOpenChange`, valori derivati o `useMemo`.
- Costo: ~1-2h. Beneficio: stabilità (no doppi reset in StrictMode), meno re-render.

---

## Checklist pre-produzione

Da chiudere **prima** del go-live pubblico:

- 🔴 Rimuovere `console.log` OTP + integrare provider SMS reale.
- 🔴 Rate limiting su `/api/auth/*` e `/invite/[token]`.
- 🔴 Bonifica `useEffect(form.reset, [])`.
- 🟡 Token invito tenant via `crypto.randomBytes`.
- 🟡 Security headers in `next.config.ts`.
- 🟡 Verifica config cookie better-auth (`sameSite` / `secure` / `httpOnly`).
- 🟡 Validazione slug in middleware.

Tutto il resto è iterabile post-launch senza rischi.

---

## Cose da NON fare

Per evitare di rompere quello che già funziona bene:

- **Non riorganizzare la struttura `features/`**: il pattern `queries/actions/schema/parsers` è coerente e funziona. Non vale la pena toccarlo.
- **Non sostituire `<Text>` con altre primitive**: la convention è già rispettata, è un asset.
- **Non introdurre soft-delete a tappeto**: solo dove serve audit (Order, Tenant). Mantenere CASCADE dove ha senso semantico.
- **Non rifattorizzare la transazione di `createOrderFromCart`**: è già corretta.
- **Non aggiungere `React.memo` ovunque**: solo su card in liste lunghe e dopo aver misurato.
- **Non astrarre prematuramente** componenti che esistono in 2 posti: aspetta il terzo caso prima di generalizzare (vale per pagination ed empty state — sono già 3, quindi ok).

