# farmabajio-examen
## FarmaBajío | Ingeniería de Datos I

**Autor:** Raúl Romo Lamas · UAA · 7.º C

Práctica de MongoDB 8.0 con dos entornos Docker. El primero replica recetas en tres servidores. El segundo distribuye 50,000 ventas entre dos shards usando el hash del folio.

### Requisitos

Docker Desktop con contenedores Linux, Docker Compose y PowerShell. Clonar este repositorio y ejecutar los comandos desde la carpeta `farmabajio-examen`. Para reproducir la comparación antes y después del índice, empezar con volúmenes nuevos.

### 1. Preparar la terminal

Ejecutar este bloque en PowerShell. La función copia un script al contenedor indicado y lo ejecuta con `mongosh`. Usar la misma ventana para los pasos siguientes.

```powershell
$replica = ".\replica\compose.yaml"
$sharding = ".\sharding\compose.yaml"
$uri = "mongodb://mongo1:27017,mongo2:27017,mongo3:27017/farmabajio?replicaSet=rsFarma"

function Ejecutar-Mongo($compose, $servicio, $archivo, $conexion) {
    $nombre = Split-Path $archivo -Leaf
    docker compose -f $compose cp $archivo "${servicio}:/tmp/$nombre"
    if ($LASTEXITCODE -ne 0) { throw "Fallo al copiar $archivo" }

    docker compose -f $compose exec -T $servicio mongosh $conexion --quiet --file "/tmp/$nombre"
    if ($LASTEXITCODE -ne 0) { throw "Fallo al ejecutar $archivo" }
}
```

### 2. Recetas y replicación — secciones II y III

Levantar los tres servidores e inicializar el replica set una vez. Repetir la consulta de estado hasta ver un `PRIMARY` y dos `SECONDARY`.

```powershell
docker compose -f $replica up -d
Ejecutar-Mongo $replica mongo1 .\replica\iniciar.js "mongodb://localhost:27017"
docker compose -f $replica exec -T mongo1 mongosh --quiet --eval "rs.status().members.map(m => ({ servidor: m.name, rol: m.stateStr }))"
```

Ejecutar en este orden. El cuarto script mide la búsqueda antes de crear el índice y la repite después. La comparación original se obtiene en la primera ejecución.

```powershell
Ejecutar-Mongo $replica mongo1 .\scripts\crear-recetas.js $uri
Ejecutar-Mongo $replica mongo1 .\scripts\probar-validacion.js $uri
Ejecutar-Mongo $replica mongo1 .\scripts\cargar-recetas.js $uri
Ejecutar-Mongo $replica mongo1 .\scripts\comparar-indice.js $uri
Ejecutar-Mongo $replica mongo1 .\scripts\probar-replicacion.js $uri
```

Para probar la caída, el siguiente bloque identifica el primario actual, lo detiene y confirma el nuevo primario desde otro contenedor. El tiempo observado incluye el apagado y la confirmación. Después vuelve a encender el servidor original.

```powershell
$anteriorHost = docker compose -f $replica exec -T mongo1 mongosh $uri --quiet --eval "db.hello().primary"
$anterior = ($anteriorHost.Trim() -split ':')[0]
$observador = @("mongo1", "mongo2", "mongo3") | Where-Object { $_ -ne $anterior } | Select-Object -First 1
$reloj = [System.Diagnostics.Stopwatch]::StartNew()
docker compose -f $replica stop $anterior
try {
    $nuevo = docker compose -f $replica exec -T $observador mongosh $uri --quiet --eval "db.hello().primary"
    if ($LASTEXITCODE -ne 0) { throw "No se pudo confirmar el nuevo primario" }
    $reloj.Stop()
    "Primario anterior: $anterior | Nuevo primario: $nuevo | Tiempo observado: $($reloj.Elapsed.TotalSeconds) s"
} finally {
    docker compose -f $replica start $anterior
}
docker compose -f $replica exec -T $observador mongosh --quiet --eval "rs.status().members.map(m => ({ servidor: m.name, rol: m.stateStr }))"
```

### 3. Ventas y sharding — sección IV

Iniciar el servidor de configuración y los dos shards. Cuando el script confirme los tres primarios, arrancar `mongos` y registrar los shards.

```powershell
$local = "mongodb://localhost:27017"
docker compose -f $sharding up -d configsvr shard1 shard2
Ejecutar-Mongo $sharding configsvr .\sharding\iniciar-conjuntos.js $local
docker compose -f $sharding up -d mongos
Ejecutar-Mongo $sharding mongos .\sharding\registrar-shards.js $local
docker compose -f $sharding exec -T mongos mongosh --quiet --eval "db.adminCommand({ listShards: 1 }).shards.map(s => s._id)"
```

Configurar la clave hash antes de cargar las ventas. El segundo script muestra cuántas quedaron en cada shard. El tercero compara los shards consultados por folio y por sucursal.

```powershell
Ejecutar-Mongo $sharding mongos .\sharding\configurar-ventas.js $local
Ejecutar-Mongo $sharding mongos .\scripts\cargar-ventas.js $local
Ejecutar-Mongo $sharding mongos .\scripts\comparar-consultas-ventas.js $local
```
