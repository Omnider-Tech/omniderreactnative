# @omnider/react-native

Official React Native SDK for the Omnider REST API.

## Requirements

- Node.js **20+**
- React **18+**
- React Native **0.73+**

## Install

```bash
npm install @omnider/react-native
```

## Quick start

```ts
import { OmniderClient } from "@omnider/react-native";

const omnider = new OmniderClient(process.env.OMNIDER_API_KEY ?? "od_...");
```

## Develop

```bash
npm install
npm run build
```

## Package

| Field | Value |
|-------|-------|
| npm | `@omnider/react-native` |
| License | MIT |

## Contacts

| Method | HTTP |
|--------|------|
| `contacts.list` / `List` / `list` | `GET /contacts` |
| `contacts.find` | `GET /contacts/find` |
| `contacts.retrieve` | `GET /contacts/:id` |
| `contacts.create` | `POST /contacts` |
| `contacts.capture` | `POST /contacts/capture` |
| `contacts.update` | `PUT /contacts/:id` |
| `contacts.upsert` | `PUT /contacts/update` |

Auth: `Authorization: Bearer` + `X-API-Token`. Responses are native maps/dicts/objects.
