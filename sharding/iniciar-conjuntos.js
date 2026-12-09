const conjuntos = [
  { servidor: "configsvr", nombre: "rsConfig", esConfig: true },
  { servidor: "shard1", nombre: "rsShard1" },
  { servidor: "shard2", nombre: "rsShard2" }
]

for (const { servidor, nombre, esConfig } of conjuntos) {
  const host = servidor + ":27017"
  const conexion = new Mongo("mongodb://" + host + "/?directConnection=true")
  const admin = conexion.getDB("admin")
  const configuracion = { _id: nombre, members: [{ _id: 0, host: host }] }

  if (esConfig) configuracion.configsvr = true

  const resultado = admin.runCommand({ replSetInitiate: configuracion })
  if (!resultado.ok && resultado.codeName !== "AlreadyInitialized") {
    throw new Error(host + ": " + resultado.errmsg)
  }

  for (let intento = 0; intento < 60; intento++) {
    if (admin.runCommand({ hello: 1 }).isWritablePrimary) break
    sleep(500)
  }

  const estado = admin.runCommand({ hello: 1 })
  if (!estado.isWritablePrimary || estado.setName !== nombre) {
    throw new Error(host + ": no se pudo confirmar el primario de " + nombre)
  }

  print(estado.setName + " | " + estado.me + " | PRIMARY")
}
