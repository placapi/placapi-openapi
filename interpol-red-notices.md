# INTERPOL Red Notices API for developers in Colombia

[PlacApi](https://placapi.com/api-interpol-colombia) is an independent REST API provider. Its public Red Notices search accepts given names and family names in separate fields. It returns potential matches in JSON. It does not grant access to police-only notices.

Use the [Spanish API reference](https://placapi.com/docs/notificaciones-internacionales) for the full response example and the current [OpenAPI 3.1 specification](https://placapi.com/openapi.json) to generate a client.

## How do I test the search without looking up a real person?

Import the [sandbox-only Postman collection](interpol-sandbox.postman_collection.json) and set the `apiKey` variable locally. Alternatively, set `PLACAPI_API_KEY` in your environment and run this synthetic request from your backend.

```sh
curl --request POST 'https://sandbox.placapi.com/api/notificaciones-internacionales' \
  --header "x-api-key: ${PLACAPI_API_KEY}" \
  --header 'Content-Type: application/json' \
  --data '{"nombres":"JUAN","apellidos":"PEREZ GOMEZ"}'
```

Keep `nombres` set to `JUAN` and change only `apellidos` to replay the cases below. These strings are fixtures for the sandbox only.

| apellidos | HTTP | Interpretation |
|---|---|---|
| `PEREZ GOMEZ` | 200 | `danger` means a potential match. Route it to a human reviewer. |
| `SANDBOX 2001` | 200 | `ok` means zero matches in the public results. |
| `SANDBOX 5020` | 502 | Source error. Leave the review pending. |
| `SANDBOX 5030` | 503 | Service unavailable. Leave the review pending. |

## Which fields does the production endpoint accept?

Send a POST request to `https://placapi.com/api/notificaciones-internacionales`. Provide at least one of `nombres` (given names) or `apellidos` (family names). Use both when available. Each field accepts 2–80 characters in Latin script. A Colombian ID number alone is insufficient. For agents, the corresponding [PlacApi MCP tool](https://github.com/placapi/placapi-mcp) is `internacional_notificaciones_rojas_interpol`.

A fresh successful production search costs one credit even with zero matches. A cache hit costs zero. Check `fetchedAt` before relying on a cached response. [Credit pricing](https://placapi.com/comprar) depends on the purchase size. The sandbox consumes no credits, even when the example displays a production cost.

## What can I conclude from a name match?

On HTTP 200, check `data.tieneNotificacion` and `data.totalCoincidencias`. Review any available dates of birth, nationalities and public notice links under `data.notificaciones`. With a single search field, the total can exceed the number of returned records. An empty array does not rule out restricted notices.

A name match does not establish identity or guilt. Do not automate an adverse decision from the match alone. Confirm that you have a lawful basis and a permitted purpose before processing personal data. PlacApi's [terms](https://placapi.com/terminos) require the data subject's authorization or a legal exception under Colombian Law 1581 of 2012.
