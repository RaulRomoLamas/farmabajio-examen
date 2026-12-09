const recetas = db.getSiblingDB("farmabajio").recetas
const filtro = { pacienteId: "PAC-0042" }

function medirBusqueda(etiqueta) {
  const resultado = recetas.find(filtro).explain("executionStats")
  const datos = resultado.executionStats

  print(etiqueta)
  printjson({
    paciente: filtro.pacienteId,
    recetasEncontradas: datos.nReturned,
    documentosRevisados: datos.totalDocsExamined,
    clavesDeIndiceRevisadas: datos.totalKeysExamined,
    tiempoMs: datos.executionTimeMillis
  })
}

medirBusqueda("1. ANTES DEL INDICE")
print("Indice creado: " + recetas.createIndex({ pacienteId: 1 }))
medirBusqueda("2. DESPUES DEL INDICE")
