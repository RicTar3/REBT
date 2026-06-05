# REBT Backend Roadmap

## Estado actual

El backend ya no es un monolito:

- `app.py` solo arranca la app.
- `rebt_server/__init__.py` crea Flask.
- `rebt_server/app_config.py` concentra configuracion y cabeceras.
- `rebt_server/auth.py` concentra login, registro, sesion y CSRF.
- `rebt_server/pages.py` registra pantallas publicas y protegidas.
- `rebt_server/tool_catalog.py` lee el catalogo comun de herramientas.

Eso esta bien como base, pero todavia no existe un backend de producto completo.

Hoy faltan 5 piezas grandes:

1. Persistencia real de trabajo.
2. API para guardar y recuperar datos.
3. Motores de calculo reutilizables fuera del DOM.
4. Tests y migraciones.
5. Contrato comun entre web y Android offline.

## Objetivo del backend

El backend debe servir para esto:

- guardar calculos del usuario autenticado;
- agruparlos por proyecto o contexto;
- sincronizar favoritos y actividad reciente;
- guardar escenarios reutilizables;
- devolver resultados de forma estable a web y Android;
- permitir tests sobre motores de calculo sin depender de HTML o `localStorage`.

## Alcance recomendado del MVP

No hace falta construir todo de una vez.

Primera fase buena:

- proyectos;
- calculos guardados;
- favoritos sincronizados;
- actividad reciente sincronizada;
- escenarios guardados;
- API JSON minima;
- motores puros para `Protecciones` y `Seccion`.

## Modelo de datos propuesto

### 1. `users`

Ya existe y se mantiene como tabla base.

Campos actuales:

- `id`
- `username`
- `password_hash`
- `created_at`

### 2. `projects`

Agrupa trabajo real por cliente, obra o contexto.

Campos:

- `id INTEGER PRIMARY KEY AUTOINCREMENT`
- `user_id INTEGER NOT NULL`
- `name TEXT NOT NULL`
- `site_name TEXT`
- `description TEXT`
- `is_archived INTEGER NOT NULL DEFAULT 0`
- `created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP`
- `updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP`

Indices:

- `INDEX idx_projects_user_id (user_id)`
- `INDEX idx_projects_user_updated (user_id, updated_at DESC)`

### 3. `saved_calculations`

Guarda una ejecucion de una herramienta con sus entradas y salida.

Campos:

- `id INTEGER PRIMARY KEY AUTOINCREMENT`
- `user_id INTEGER NOT NULL`
- `project_id INTEGER`
- `tool_id TEXT NOT NULL`
- `title TEXT NOT NULL`
- `input_payload TEXT NOT NULL`
- `result_payload TEXT NOT NULL`
- `summary_text TEXT`
- `is_pinned INTEGER NOT NULL DEFAULT 0`
- `created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP`
- `updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP`

Notas:

- `input_payload` y `result_payload` se guardan como JSON serializado.
- `tool_id` debe corresponder al catalogo (`Protecciones`, `Seccion`, etc.).

Indices:

- `INDEX idx_saved_calculations_user_id (user_id)`
- `INDEX idx_saved_calculations_project_id (project_id)`
- `INDEX idx_saved_calculations_tool_id (tool_id)`
- `INDEX idx_saved_calculations_user_updated (user_id, updated_at DESC)`

### 4. `saved_scenarios`

Guarda escenarios reutilizables o estados intermedios por herramienta.

Campos:

- `id INTEGER PRIMARY KEY AUTOINCREMENT`
- `user_id INTEGER NOT NULL`
- `project_id INTEGER`
- `tool_id TEXT NOT NULL`
- `name TEXT NOT NULL`
- `state_payload TEXT NOT NULL`
- `context_signature TEXT`
- `created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP`
- `updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP`

Uso esperado:

- escenarios de `KPS6010`;
- combinaciones recurrentes de `Protecciones`;
- estados de `PuestaTierra`;
- presets por tipo de circuito.

### 5. `favorite_tools`

Sincroniza favoritos por cuenta, no por dispositivo.

Campos:

- `user_id INTEGER NOT NULL`
- `tool_id TEXT NOT NULL`
- `sort_order INTEGER NOT NULL DEFAULT 0`
- `created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP`

Clave:

- `PRIMARY KEY (user_id, tool_id)`

### 6. `recent_activity`

Historial ligero para reabrir trabajo reciente.

Campos:

- `id INTEGER PRIMARY KEY AUTOINCREMENT`
- `user_id INTEGER NOT NULL`
- `tool_id TEXT`
- `project_id INTEGER`
- `activity_type TEXT NOT NULL`
- `entity_type TEXT`
- `entity_id INTEGER`
- `meta_payload TEXT`
- `created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP`

Ejemplos de `activity_type`:

- `open_tool`
- `save_calculation`
- `open_saved_calculation`
- `save_scenario`
- `open_project`

## Relaciones minimas

- `projects.user_id -> users.id`
- `saved_calculations.user_id -> users.id`
- `saved_calculations.project_id -> projects.id`
- `saved_scenarios.user_id -> users.id`
- `saved_scenarios.project_id -> projects.id`
- `favorite_tools.user_id -> users.id`
- `recent_activity.user_id -> users.id`
- `recent_activity.project_id -> projects.id`

No hace falta meter `FOREIGN KEY` estrictas en la primera pasada si quieres evitar friccion, pero es recomendable activarlas en SQLite cuando el esquema quede estable.

## API recomendada

Prefijo comun:

- `/api/v1`

### Sesion y usuario

- `GET /api/v1/me`
  Devuelve usuario autenticado y capacidades basicas.

Respuesta:

```json
{
  "authenticated": true,
  "user": {
    "id": 1,
    "username": "ric"
  }
}
```

### Proyectos

- `GET /api/v1/projects`
- `POST /api/v1/projects`
- `GET /api/v1/projects/<project_id>`
- `PATCH /api/v1/projects/<project_id>`
- `DELETE /api/v1/projects/<project_id>`

### Calculos guardados

- `GET /api/v1/calculations`
  Filtros utiles:
  - `tool_id`
  - `project_id`
  - `pinned`

- `POST /api/v1/calculations`
- `GET /api/v1/calculations/<calculation_id>`
- `PATCH /api/v1/calculations/<calculation_id>`
- `DELETE /api/v1/calculations/<calculation_id>`

Payload sugerido para crear:

```json
{
  "tool_id": "Protecciones",
  "project_id": 12,
  "title": "Cuadro planta baja",
  "input_payload": {
    "ib": 32,
    "iz": 40,
    "ik": 4500,
    "scheme": "TT"
  },
  "result_payload": {
    "magnetotermico": "C40",
    "diferencial": "40A 30mA tipo A"
  },
  "summary_text": "Propuesta orientativa para circuito monofasico TT"
}
```

### Escenarios guardados

- `GET /api/v1/scenarios`
- `POST /api/v1/scenarios`
- `GET /api/v1/scenarios/<scenario_id>`
- `PATCH /api/v1/scenarios/<scenario_id>`
- `DELETE /api/v1/scenarios/<scenario_id>`

### Favoritos

- `GET /api/v1/favorites/tools`
- `PUT /api/v1/favorites/tools/<tool_id>`
- `DELETE /api/v1/favorites/tools/<tool_id>`

### Actividad reciente

- `GET /api/v1/recents`
- `POST /api/v1/recents`

Payload minimo:

```json
{
  "tool_id": "Seccion",
  "activity_type": "open_tool"
}
```

### Catalogo

Opcional en fase 1:

- `GET /api/v1/tools/catalog`

No es imprescindible porque ya existe el catalogo estatico, pero puede ser util si luego se quieren flags, orden dinamico o control por version.

## Estructura de carpetas recomendada

```text
rebt_server/
  __init__.py
  app_config.py
  database.py
  tool_catalog.py
  auth/
    __init__.py
    routes.py
    service.py
  pages/
    __init__.py
    routes.py
  api/
    __init__.py
    me.py
    projects.py
    calculations.py
    scenarios.py
    favorites.py
    recents.py
  repositories/
    projects_repo.py
    calculations_repo.py
    scenarios_repo.py
    favorites_repo.py
    recents_repo.py
  services/
    calculations/
      protecciones.py
      seccion.py
      common.py
  validators/
    calculations.py
    projects.py
  migrations/
    001_users.sql
    002_saved_work.sql
tests/
  test_auth.py
  test_projects_repo.py
  test_calculations_repo.py
  test_protecciones_engine.py
  test_seccion_engine.py
```

## Separacion de responsabilidades

### `routes`

Solo reciben request, validan lo justo y devuelven respuesta.

### `repositories`

Acceso a SQLite.

Responsables de:

- `SELECT`
- `INSERT`
- `UPDATE`
- `DELETE`

### `services`

Reglas de negocio y motores de calculo.

Ejemplos:

- transformar input de `Protecciones` en una recomendacion;
- generar `summary_text`;
- normalizar resultados para guardar;
- decidir que guardar en `recent_activity`.

### `validators`

Validacion de payloads JSON y campos obligatorios.

## Motores de calculo: orden correcto

No conviene empezar por `BT10` o `KPS6010`.

Orden mas sano:

1. `Protecciones`
2. `Seccion`
3. `Fusible`
4. `PuestaTierra`
5. `BT10`
6. `KPS6010` si realmente necesita backend compartido

Motivo:

- `Protecciones` y `Seccion` tienen mucho valor profesional;
- son suficientemente concretos para definir contrato;
- sirven para fijar el patron de `input -> engine -> result`.

## Contrato de calculo recomendado

Cada motor deberia exponer algo asi:

```python
def run(input_data: dict) -> dict:
    return {
        "ok": True,
        "summary": "...",
        "result": {...},
        "explanations": [...],
        "warnings": [...]
    }
```

Ventajas:

- el frontend no necesita inventarse formatos por modulo;
- el backend puede guardar siempre `input_payload` y `result_payload`;
- los tests se vuelven directos;
- web y Android pueden consumir el mismo contrato.

## Migraciones

Hoy la BD se crea inline. Para seguir creciendo conviene introducir migraciones SQL simples.

Opcion minima y suficiente:

- carpeta `rebt_server/migrations/`
- tabla interna `schema_migrations`
- aplicar scripts numerados en arranque si faltan

No hace falta meter Alembic en la primera pasada si quieres mantener el proyecto ligero.

## Tests minimos antes de ampliar mas

### Backend

- login correcto e incorrecto
- acceso protegido a `Ajustes`
- CRUD de `projects`
- CRUD de `saved_calculations`

### Motores

- `Protecciones`: recomendaciones basicas y casos limite
- `Seccion`: seccion calculada y caida de tension

### Persistencia

- favorito duplicado no debe crear filas dobles
- recientes deben devolver orden descendente

## Riesgos si no se hace

- seguiras con memoria de trabajo fragmentada entre navegador y Android;
- no habra forma limpia de compartir calculos;
- cada modulo seguira inventando su propio formato;
- sera muy dificil anadir sync o export sin rehacer piezas;
- la parte profesional seguira apoyandose mas en la UI que en un backend fiable.

## Orden recomendado de implementacion

1. Crear migraciones y nuevas tablas.
2. Crear `repositories` para proyectos, favoritos y calculos guardados.
3. Exponer `/api/v1/me`, `/projects`, `/favorites/tools`, `/calculations`.
4. Migrar `tool-access.js` para usar backend cuando haya sesion y `localStorage` como fallback en invitado.
5. Extraer motores puros de `Protecciones` y `Seccion`.
6. Anadir tests.
7. Decidir despues si `KPS6010` necesita persistencia backend o solo local.

## Decision importante

La mejor regla de producto es esta:

- invitado: uso inmediato y datos locales;
- usuario autenticado: sincronizacion, guardado y recuperacion desde backend.

Esa division encaja con el uso real de REBT y evita volver a bloquear herramientas por login.
