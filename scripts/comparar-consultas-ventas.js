const ventas = db.getSiblingDB("farmabajio").ventas

function revisarConsulta(filtro) {
  const resultado = ventas.find(filtro).explain("executionStats")
  const ejecucion = resultado.executionStats
  const shards = ejecucion.executionStages.shards.map(s => s.shardName)

  printjson({
    consulta: filtro,
    ventasEncontradas: ejecucion.nReturned,
    cantidadDeShards: shards.length,
    shardsConsultados: shards
  })
}

revisarConsulta({ folio: 1 })
revisarConsulta({ sucursal: "Aguascalientes" })
