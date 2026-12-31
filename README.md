# placapi-openapi

Especificación **OpenAPI 3.1** y colección de **Postman** de [PlacApi](https://placapi.com),
la API REST de vehículos, personas y empresas de Colombia.

Con la placa y el documento del propietario, [consulta-full](https://placapi.com/docs/consulta-full)
combina RUNT, SOAT, tecnomecánica, multas del SIMIT, impuestos y avalúo FASECOLDA.
Si solo tienes la placa, puedes solicitar la [ficha técnica](https://placapi.com/docs/consulta-placa)
o consultar las [multas](https://placapi.com/docs/multas) por separado.

Para **verificar empresas por NIT**, usa tres consultas independientes.

| Consulta | Método y ruta | Campo para el NIT sin dígito de verificación |
|---|---|---|
| [Registro mercantil del RUES](https://placapi.com/api-rues-colombia) | `POST /api/rues` | `documento` |
| [Estados financieros](https://placapi.com/docs/estados-financieros) | `POST /api/estados-financieros` | `nit` |
| [Contratos del SECOP II](https://placapi.com/docs/contratacion-estatal) | `POST /api/secop` | `documento` |

## INTERPOL Red Notices API

[English guide and sandbox cases](interpol-red-notices.md) · [Colección de pruebas de INTERPOL](interpol-sandbox.postman_collection.json)

La [consulta de notificaciones rojas públicas](https://placapi.com/api-interpol-colombia)
usa `POST /api/notificaciones-internacionales`. La regla `anyOf` permite enviar `nombres`,
`apellidos` o ambos. En Postman selecciona el servidor de pruebas
`https://sandbox.placapi.com/api` como base y utiliza el ejemplo de la colección.
La [referencia REST](https://placapi.com/docs/notificaciones-internacionales) explica
por qué un HTTP 200 con cero coincidencias es distinto de un error de la fuente.

## Datos para integrar PlacApi

| Integración | Detalle |
|---|---|
| Endpoints | [Catálogo vigente](https://placapi.com/docs) |
| Servidor | `https://placapi.com/api` |
| Autenticación | cabecera `x-api-key` |
| Formato | JSON, `POST` en todos los endpoints |
| Límite | 1.000 consultas por minuto por API key |
| Cobro | Según el endpoint y los datos enviados. Ver `x-credits` y la descripción de cada operación |

## Archivos

| Archivo | Qué es |
|---|---|
| [`openapi.json`](openapi.json) | Especificación OpenAPI 3.1 completa, con esquemas de petición y respuesta de cada operación |
| [`postman.json`](postman.json) | Colección de Postman lista para importar |

Los dos se **generan desde el catálogo de la API**. La versión viva siempre está en `https://placapi.com/openapi.json` y
`https://placapi.com/postman.json`.

## Empezar

```bash
curl -X POST 'https://placapi.com/api/consulta' \
  -H 'x-api-key: pk_live_TU_CLAVE' \
  -H 'content-type: application/json' \
  -d '{"placa":"ABC123","docType":"CC","docNumber":"1020304050"}'
```

La API key se genera en <https://placapi.com/integracion>. El registro incluye una consulta de
cortesía para probar sin comprar.

## Generar un cliente

Al ser OpenAPI 3.1 estándar, cualquier generador funciona:

```bash
# TypeScript
npx openapi-typescript https://placapi.com/openapi.json -o placapi.d.ts

# Cualquier lenguaje
npx @openapitools/openapi-generator-cli generate \
  -i https://placapi.com/openapi.json -g python -o ./placapi-python
```

Para Node y TypeScript hay un cliente ya hecho: **[placapi-node](https://github.com/placapi/placapi-node)**.

## Cómo se cobra

- La ficha del RUNT con placa y documento (`consulta`) cuesta 1 crédito, `consulta-full` cuesta 4 (3 si tu cuenta es anterior al 24 de diciembre de 2026) y `consulta-placa` cuesta 10.
- La verificación SARLAFT completa (`sarlaft`) cuesta 7 créditos y el certificado de antecedentes con las cinco consultas (`certificado-antecedentes`), 8.
- Las reglas de cobro sin coincidencias dependen de la operación. En el RUES, cero coincidencias es un resultado válido y cuesta 1 crédito.
- Los créditos se compran por adelantado, **no vencen** y no hay mensualidad.
- Un 502 (`source_error`) **no cobra**: reintentar sí sirve.

Precios vigentes en <https://placapi.com/comprar>.

## Documentación

- Referencia y guías: <https://placapi.com/docs>
- Errores y códigos: <https://placapi.com/docs/errores>
- Fuentes y metodología: <https://placapi.com/fuentes-y-metodologia>
- SLA: <https://placapi.com/sla>
- Para modelos de lenguaje: <https://placapi.com/llms.txt> y <https://placapi.com/llms-full.txt>

## Licencia

Los archivos de especificación de este repositorio se publican bajo **CC0 1.0** (dominio
público): úsalos, genera clientes, publícalos. El servicio que describen tiene sus propios
[términos](https://placapi.com/terminos).

---

Este repositorio contiene **únicamente la especificación pública** de la API. El código del
servicio no es abierto.

### Verificar los ejemplos de INTERPOL

La colección específica de INTERPOL usa exclusivamente `sandbox.placapi.com` y contiene cuatro pruebas con datos ficticios. Define `apiKey` localmente al importarla. El campo `cost` puede mostrar el costo simulado de producción y el saldo no cambia.

Después de sincronizar `postman.json`, ejecuta `node generar-interpol.mjs` para regenerar los casos o `node generar-interpol.mjs --check` para comprobar que están al día.
