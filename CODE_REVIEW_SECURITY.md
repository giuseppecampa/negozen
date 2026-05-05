# Audit di sicurezza — negozen

*Data: 2026-04-30 · Branch: `main` · Stack: Next.js 16 + React 19 + Prisma 7 + better-auth + multi-tenant (Cloudinary, Resend, Telnyx)*

## Sintesi

Il modello tenant-isolation e RBAC è **solido** (filtri `tenantId` consistenti su Prisma, `requireTenantAdmin/Customer` ovunque, schema state-machine ordini, prezzi ricalcolati server-side, schema Zod in modalità strip + adapter esplicito → niente mass-assignment esposto). Ma c'è una **falla critica nell'autenticazione** che da sola compromette l'intera app oggi.

---

## CRITICO

### 1. Account takeover banale via flusso OTP — `src/features/access/auth.ts:31-36`

Tre problemi che si rinforzano:

- `otpLength: 4` → solo 10.000 combinazioni
- `sendOTP: ({ code, phoneNumber }) => { console.log(code, phoneNumber) }` — l'OTP **non viene inviato via SMS** (Telnyx non è cablato), viene solo loggato in stdout
- Nessun rate-limit su `/api/auth/[...all]/route.ts` (`src/app/api/auth/[...all]/route.ts`)

**Exploit**: chiunque acceda ai log Vercel/console legge OTP+telefono in chiaro → impersona qualunque utente. In assenza di accesso ai log, brute-force di 10.000 codici sono pochi minuti senza throttle. Inoltre la privacy policy promette esplicitamente "SMS provider: Telnyx Inc." — discrepanza con quanto realmente implementato.

**Fix**:

- Integrare Telnyx prima di andare in produzione
- Alzare a 6 cifre
- Aggiungere expiry breve (5 min) e backoff esponenziale + lockout su `verify-phone`
- Better-auth supporta tutto questo nativamente

---

### 2. Headers di sicurezza assenti — `next.config.ts:4-15`

Nessun CSP, HSTS, X-Frame-Options, Referrer-Policy, Permissions-Policy. Per un'app multi-tenant con cookie di sessione e contenuti utente (logoUrl, descrizioni item) è una superficie XSS/clickjacking aperta.

**Fix**: aggiungere `headers()` in `next.config.ts` con almeno:

- HSTS (`Strict-Transport-Security: max-age=31536000; includeSubDomains; preload`)
- `X-Frame-Options: DENY`
- `X-Content-Type-Options: nosniff`
- `Referrer-Policy: strict-origin-when-cross-origin`
- Una CSP base (`script-src 'self'`, `img-src 'self' data: res.cloudinary.com raw.githubusercontent.com`)
- `Permissions-Policy: camera=(), microphone=(), geolocation=()`

---

## MEDIO

### 3. Invite accettato automaticamente su GET — `src/app/[locale]/[slug]/invite/[token]/page.tsx:34-36`

```ts
if (await getUser()) {
  await acceptTenantInvite(token).catch(() => {})
}
```

Il render di una pagina (richiesta GET, anche da prefetch/preview link) **promuove l'utente loggato a `TenantMember.ADMIN`** del tenant invitante senza conferma esplicita. Mitigato dal fatto che solo il platform owner può creare invite e che il token UUID è single-use con TTL 7 giorni — ma resta:

- pattern bearer-in-URL: chiunque intercetti la mail/link diventa admin
- nessuna UX di "vuoi davvero accettare?": un crawler/anteprima link/click distratto consuma l'invite
- nessun audit log di chi ha accettato

**Fix**: mostrare una pagina di conferma con bottone POST (server action) e log dell'accettazione (chi, quando, da quale IP/User-Agent).

---

### 4. `localStorage("access-phone")` non azzerato al logout

Il prefisso e numero precompilato restano nel browser dopo logout su un dispositivo condiviso → invio OTP al numero di un altro utente. Con OTP a 4 cifre questo si combina con il problema #1.

**Fix**: in `src/features/access/components/sign-out-button.tsx` chiamare `localStorage.removeItem("access-phone")` prima di `authClient.signOut()`.

---

## BASSO / segnalazioni difensive

- `next.config.ts` ha `images.unoptimized: true` con `// TODO: remove`. Niente sicurezza, ma toglierlo prima della produzione.
- Nessun check di tipo MIME-magic sui file caricati: `f.type` è spoofabile, ma `allowed_formats` di Cloudinary lato server fa il lavoro. Ok come difesa in profondità.

---

## Cose che ho verificato e che vanno bene

- **Tenant isolation**: tutte le query in `src/features/orders/queries.ts`, `src/features/items/queries.ts`, `src/features/cart/actions.ts` filtrano per `tenantId` (e `userId` dove serve). Nessun IDOR identificato.
- **Mass-assignment**: schemi Zod in modalità strip + `tenantAdapter`/`itemAdapter` whitelistano i campi. `additionalFields.role: { input: false }` in better-auth + `databaseHooks.user.create.before` forza `role: TENANT_MEMBER`. Un client non può alzarsi a `PLATFORM_OWNER`.
- **Order state machine**: `ALLOWED_TRANSITIONS` enforced lato server in `src/features/orders/actions.ts:92-110`.
- **Order total**: ricalcolato server-side da prezzi DB, mai dal client.
- **Cloudinary upload folder**: `negozen/${tenant.slug}/items` con `tenant` derivato da `requireTenantAdmin()`, non user-controlled.
- **SQL**: i `$queryRaw` in `orders/queries.ts` usano tagged template `Prisma.sql` con `${...}` parametrizzato — **non sono SQL-injectable** (la template-string interna `%${q}%` viene comunque passata come parametro singolo a Postgres).
- **Secrets**: `.env*` esclusi da git via `.gitignore`, solo `.env.example` tracciato — nessun secret in repo o nella history.
- **No `dangerouslySetInnerHTML`** nel codice.

---

## Falsi positivi rilevati durante l'audit (per riferimento)

Tre agenti automatici hanno segnalato ulteriori issue che, dopo verifica, non sono reali:

- ❌ **SQL injection in Prisma.sql search filter** — `Prisma.sql` parametrizza correttamente, anche con template-string interna.
- ❌ **Mass-assignment in `updateCustomerProfile`** — Zod default è `.strip()`, campi non dichiarati vengono rimossi.
- ❌ **Secrets committati nel repo** — `.gitignore` copre correttamente, history pulita.
- ❌ **Price manipulation in `createOrderFromCart`** — il totale è ricalcolato server-side dai prezzi DB; il cliente non ha leva.
- ❌ **Cloudinary folder tampering via race su tenant.slug** — `tenant.slug` viene da `requireTenantAdmin()`, non manipolabile dal client.
- ❌ **Tenant slug → IDOR cross-tenant** — `requireTenantAdmin/Customer` valida sempre la membership sul tenant risolto dallo slug.

---

## Priorità d'intervento


| Priorità                          | Cosa                                                                                       | Dove                                                                                                                            |
| --------------------------------- | ------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------- |
| 🔴 **Subito (blocca il go-live)** | Cablare Telnyx SMS, rimuovere `console.log`, OTP a 6 cifre, rate-limit + lockout            | `src/features/access/auth.ts`, `src/app/api/auth/[...all]/route.ts`                                                             |
| 🟠 **Questa settimana**           | Security headers + pagina di conferma esplicita per `acceptTenantInvite`                   | `next.config.ts`, `src/app/[locale]/[slug]/invite/[token]/page.tsx`                                                             |
| 🟡 **Quando capita**              | Cancellare `CloudinaryProvider`, clear localStorage al logout, irrobustire `getTenantSlug` | `src/lib/providers/cloudinary.provider.tsx`, `src/features/access/components/sign-out-button.tsx`, `src/lib/utils/ssr.utils.ts` |


