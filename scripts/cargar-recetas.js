const recetas = db.getSiblingDB("farmabajio").recetas
const sucursales = ["Aguascalientes", "Zacatecas", "Jalisco"]

for (let lote = 0; lote < 10; lote++) {
  const operaciones = []

  for (let i = 0; i < 1000; i++) {
    const numero = lote * 1000 + i + 1
    const id = "REC-PRUEBA-" + String(numero).padStart(5, "0")

    operaciones.push({
      updateOne: {
        filter: { _id: id },
        update: {
          $setOnInsert: {
            pacienteId: "PAC-" + String(i + 1).padStart(4, "0"),
            medicoId: "MED-" + String((numero % 30) + 1).padStart(3, "0"),
            fecha: new Date(Date.UTC(2026, 0, 1 + (numero % 330))),
            sucursal: sucursales[(numero - 1) % 3],
            medicamentos: [
              { nombre: "Medicamento de prueba", dosis: "Dosis de prueba" }
            ]
          }
        },
        upsert: true
      }
    })
  }

  recetas.bulkWrite(operaciones)
  print("Lote " + (lote + 1) + " de 10 completado")
}

print("Recetas generadas por el script: " +
  recetas.countDocuments({ _id: /^REC-PRUEBA-/ }))
print("Total en la coleccion: " + recetas.countDocuments({}))
print("Recetas del paciente PAC-0042: " +
  recetas.countDocuments({ pacienteId: "PAC-0042" }))
