const recetas = db.getSiblingDB("farmabajio").recetas

const recetaValida = {
  pacienteId: "PAC-001",
  medicoId: "MED-001",
  fecha: new Date(),
  sucursal: "Aguascalientes",
  medicamentos: [{ nombre: "Medicamento de prueba", dosis: "Dosis de prueba" }]
}

print("1. Receta completa")
printjson(recetas.insertOne(recetaValida))

function probarRechazo(etiqueta, receta) {
  print(etiqueta)
  try {
    recetas.insertOne(receta)
  } catch (error) {
    if (error.code !== 121) throw error
    print("RECHAZADA por MongoDB | Codigo " + error.code + " | " + error.message)
    return
  }
  throw new Error("MongoDB acepto la receta incompleta. Revisa el validador.")
}

const sinPaciente = { ...recetaValida }
delete sinPaciente.pacienteId
delete sinPaciente._id

const sinMedicamentos = { ...recetaValida, medicamentos: [] }
delete sinMedicamentos._id

probarRechazo("2. Receta sin paciente", sinPaciente)
probarRechazo("3. Receta con lista de medicamentos vacia", sinMedicamentos)
