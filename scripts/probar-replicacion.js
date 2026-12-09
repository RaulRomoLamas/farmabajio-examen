const miembros = rs.status().members
const primario = miembros.find(m => m.stateStr === "PRIMARY").name
const secundario = miembros.find(m => m.stateStr === "SECONDARY").name
const folios = ["REPL-001", "REPL-002"]
const filtro = { _id: { $in: folios } }
const campos = { _id: 1, pacienteId: 1, sucursal: 1 }

const recetas = db.getSiblingDB("farmabajio").recetas

for (const folio of folios) {
  recetas.updateOne(
    { _id: folio },
    {
      $setOnInsert: {
        pacienteId: "PAC-REPL",
        medicoId: "MED-001",
        fecha: new Date(),
        sucursal: "Aguascalientes",
        medicamentos: [{ nombre: "Medicamento de prueba", dosis: "Dosis de prueba" }]
      }
    },
    { upsert: true }
  )
}

print("1. Recetas guardadas en el PRIMARIO: " + primario)
printjson(recetas.find(filtro, campos).sort({ _id: 1 }).toArray())

const conexion = new Mongo(
  "mongodb://" + secundario + "/?directConnection=true&readPreference=secondary"
)
const copia = conexion.getDB("farmabajio").recetas

// Espera hasta 15 segundos para que el secundario aplique ambas escrituras.
for (let intento = 0; intento < 30; intento++) {
  if (copia.countDocuments(filtro) === 2) break
  sleep(500)
}

print("2. Lectura directa desde el SECUNDARIO: " + secundario)
printjson(copia.find(filtro, campos).sort({ _id: 1 }).toArray())
