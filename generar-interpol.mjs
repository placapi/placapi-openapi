// Regenera la colección especializada desde la colección pública completa.
// node generar-interpol.mjs --check valida sin modificar archivos.
import assert from "node:assert/strict";
import { readFile, writeFile } from "node:fs/promises";

const file = name => new URL(name, import.meta.url);
const read = name => readFile(file(name), "utf8");
const catalog = JSON.parse(await read("postman.json"));
const slug = "notificaciones-internacionales";
const url = "https://sandbox.placapi.com/api/" + slug;
const operation = catalog.item.find(item => item.request.url.raw === "{{baseUrl}}/" + slug);
const guide = await read("interpol-red-notices.md");
const cases = [
  ["Con coincidencia", 200, "danger"],
  ["Sin coincidencias", 200, "ok"],
  ["Fallo de la fuente", 502, "source_error"],
  ["Consulta no disponible", 503, "fuente_no_disponible"],
];

const item = cases.map(([title, http, expected]) => {
  const example = operation.response.find(r => {
    const data = JSON.parse(r.body);
    return r.code === http && (http === 200 ? data.status : data.code) === expected;
  });
  assert.ok(example, "Falta el ejemplo " + title);
  const body = example.originalRequest.body;
  const fields = JSON.parse(body.raw);
  assert.equal(fields.nombres, "JUAN");
  assert.ok(guide.includes("`" + fields.apellidos + "`"), "Falta el caso en la guía");
  const request = { method: "POST", header: operation.request.header, url, body };
  const exec = [
    `pm.test("HTTP ${http}", () => pm.response.to.have.status(${http}));`,
    'const json = pm.response.json();',
    'pm.test("Sandbox", () => pm.expect(json.sandbox).to.eql(true));',
    `pm.test("Resultado", () => pm.expect(json.${http === 200 ? "status" : "code"}).to.eql("${expected}"));`,
  ];
  if (http === 200) {
    exec.push(`pm.test("Coincidencia", () => pm.expect(json.data.tieneNotificacion).to.eql(${expected === "danger"}));`);
  }
  return {
    name: title,
    request,
    event: [{ listen: "test", script: { type: "text/javascript", exec } }],
    response: [{
      ...example,
      name: title,
      originalRequest: request,
      body: JSON.stringify({ ...JSON.parse(example.body), sandbox: true }, null, 2),
    }],
  };
});

const result = JSON.stringify({
  info: {
    name: "PlacApi · INTERPOL Red Notices API · Sandbox",
    description: "Solo datos de prueba. Define apiKey localmente. Los ejemplos simulan el costo de producción sin consumir saldo. [Referencia REST](https://placapi.com/docs/notificaciones-internacionales) · [Cobertura y precio](https://placapi.com/api-interpol-colombia)",
    schema: catalog.info.schema,
  },
  auth: catalog.auth,
  variable: [{ key: "apiKey", value: "", type: "string" }],
  item,
}, null, 2) + "\n";

const output = "interpol-sandbox.postman_collection.json";
if (process.argv.includes("--check")) {
  assert.ok(await read(output) === result, "Colección desactualizada. Ejecuta node generar-interpol.mjs");
} else {
  await writeFile(file(output), result);
}
