const farmacia = db.getSiblingDB("farmabajio")

const resultado = farmacia.createCollection("recetas", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["pacienteId", "medicoId", "fecha", "sucursal", "medicamentos"],
      properties: {
        pacienteId: { bsonType: "string", minLength: 1 },
        medicoId:   { bsonType: "string", minLength: 1 },
        fecha:      { bsonType: "date" },
        sucursal:   { enum: ["Aguascalientes", "Zacatecas", "Jalisco"] },
        medicamentos: {
          bsonType: "array",
          minItems: 1,
          items: {
            bsonType: "object",
            required: ["nombre", "dosis"],
            properties: {
              nombre: { bsonType: "string", minLength: 1 },
              dosis:  { bsonType: "string", minLength: 1 }
            }
          }
        }
      }
    }
  },
  validationAction: "error"
})

printjson(resultado)
