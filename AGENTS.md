# Agent notes — omniderreactnative

## Amaç

npm paketi **`@omnider/react-native`**: React Native uygulamaları için Omnider REST client. `@omnider/node` ile **aynı API yüzeyi**, ayrı paket (RN peer deps, metro uyumu).

## Bağımsızlık

- `@omnider/node`’u dependency olarak ekleme; kodu kopyala/port et.
- React / React Native yalnızca `peerDependencies`.

## Kimlik

| | |
|--|--|
| npm | `@omnider/react-native` |
| Node (tooling) | `>=20` |
| Peer | `react` >=18, `react-native` >=0.73 |
| Base URI | `https://rest.omnider.com` |

## Superpowers

Orta/büyük işlerde brainstorm → plan → TDD. Küçük fix’te atlanabilir.

## Kaynak gerçek

- `omniderweb2` API reference
- `omniderrest/routes/`

## Hedef klasör yapısı

```
omniderreactnative/
  src/
    index.ts
    client.ts
    http/http-client.ts
    errors.ts
    resources/
      contacts.ts
      conversations.ts
      emails.ts
      …
  dist/
  package.json
  tsconfig.json
  README.md
  AGENTS.md
```

## Responses (v1)

- JSON → **`Record<string, unknown>`** veya hafif interface.
- DTO class hierarchy yok.
- Native `fetch` (RN) kullan; Node-only API’ye bağlanma.

## Resource sırası

Http/Auth/Errors → Contacts → Conversations (+ send) → Emails → kalanlar.

## Kurallar

- UI component yayınlama; sadece API client.
- `npm run build` (`tsc`) yeşil.
- Secure storage (Keychain) bu paketin v1 kapsamı dışı — key’i caller verir.

## Commit

Kullanıcı istemeden commit/push yok.

## Integration tests

- Secrets: gitignored `.env` (see `.env.example`). Never commit tokens.
- Vars: `OMNIDER_BASE_URI`, `OMNIDER_API_TOKEN`, `OMNIDER_REFRESH_TOKEN`.
- Live tests skip when those vars are unset.
