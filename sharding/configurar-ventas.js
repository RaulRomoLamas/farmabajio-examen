const resultado = db.getSiblingDB("admin").runCommand({
  shardCollection: "farmabajio.ventas",
  key: { folio: "hashed" }
})

if (!resultado.ok) throw new Error(resultado.errmsg)

const configuracion = db.getSiblingDB("config").collections.findOne(
  { _id: "farmabajio.ventas" },
  { _id: 1, key: 1 }
)

printjson(configuracion)
