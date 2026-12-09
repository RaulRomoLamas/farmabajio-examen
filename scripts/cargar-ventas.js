const ventas = db.getSiblingDB("farmabajio").ventas
const sucursales = ["Aguascalientes", "Zacatecas", "Jalisco"]

for (let inicio = 1; inicio <= 50000; inicio += 1000) {
  const operaciones = []

  for (let folio = inicio; folio < inicio + 1000; folio++) {
    const venta = {
      sucursal: sucursales[(folio - 1) % 3],
      fecha: new Date(Date.UTC(2026, 0, 1 + ((folio - 1) % 330))),
      cliente: "CLI-" + String(1 + ((folio - 1) % 2000)).padStart(4, "0"),
      total: (5000 + ((folio * 37) % 95000)) / 100
    }

    operaciones.push({
      updateOne: {
        filter: { folio: folio },
        update: { $setOnInsert: venta },
        upsert: true
      }
    })
  }

  ventas.bulkWrite(operaciones, { ordered: false })
}

print("Ejemplo de venta:")
printjson(ventas.findOne({ folio: 1 }, { _id: 0 }))

print("Ventas por shard:")
const distribucion = db.getSiblingDB("admin").aggregate([
  { $shardedDataDistribution: {} },
  { $match: { ns: "farmabajio.ventas" } }
]).toArray()[0]

for (const shard of distribucion.shards) {
  print(shard.shardName + ": " + shard.numOwnedDocuments)
}

print("Total de ventas: " + ventas.countDocuments({}))
