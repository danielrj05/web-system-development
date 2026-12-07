# PC Builder

Configurador de PC: cada usuario apunta los componentes que quiere comprar para montar su ordenador (procesador, gráfica, RAM...) y ve cuánto le cuesta en total.

Proyecto final de Web System Development, hecho por Daniel Rodríguez Jurado y Gonzalo Jiménez Torres.

## Funcionalidades

- **Registro de usuarios** con validación en el cliente y en el servidor: el usuario debe tener entre 3 y 30 caracteres, y la contraseña al menos 8 caracteres, una mayúscula y un número.
- **Inicio de sesión con JWT**: el token dura 1 hora y se guarda en el `localStorage`, así que la sesión se mantiene al recargar la página.
- **Cierre de sesión** desde la barra de navegación.
- **Aviso de sesión caducada**: si el token caduca o deja de ser válido, la aplicación cierra la sesión y lo avisa en la página de login.
- **Rutas protegidas**: sin sesión, la aplicación muestra el formulario de login en lugar de los datos.
- **Gestión de componentes** (crear, ver, editar y borrar) con el **total del presupuesto** calculado al momento.
- Cada usuario **solo ve sus propios componentes**.
- Mensajes de error claros tanto en el formulario como cuando falla el servidor.

## Tecnologías

| Parte | Tecnologías |
| --- | --- |
| Frontend | React 19 con Vite, React Router (`createBrowserRouter`), Axios y CSS propio con Flexbox |
| Backend | Node.js con Express 5, CORS y validación con Zod |
| Base de datos | PostgreSQL (en Docker) con la librería `pg` y consultas parametrizadas |
| Autenticación | `bcrypt` para cifrar las contraseñas y `jsonwebtoken` (JWT) para los tokens |
| Calidad | ESLint en el backend y Oxlint en el frontend |

## Cómo arrancarlo en local

Hace falta tener instalado **Node.js** (versión 20.6 o superior, por `--env-file`), **Docker** y **Git**.

**0. Descargar el repositorio**

```bash
git clone https://github.com/danielrj05/web-system-development.git
cd web-system-development
```

Los comandos de los pasos siguientes se escriben desde esta carpeta.

**1. Arrancar PostgreSQL con Docker**

```bash
docker run -e POSTGRES_PASSWORD=mysecretpassword -p 5432:5432 postgres
```

Deja esta terminal abierta y abre otra para los pasos siguientes.

**2. Backend**

```bash
cd project/backend
cp .env.example .env
npm install
npm run seed
npm run dev
```

`npm run seed` crea las tablas y mete los datos de prueba. Se puede repetir cuando se quiera: borra las tablas y las vuelve a crear desde cero. El backend queda escuchando en `http://localhost:3001`.

**3. Frontend** (en otra terminal)

```bash
cd project/frontend
cp .env.example .env
npm install
npm run dev
```

Abre `http://localhost:5173` en el navegador.

> En el Símbolo del sistema de Windows (cmd), usa `copy` en lugar de `cp`. En PowerShell, `cp` funciona igual.

### Usuarios de prueba

Después de `npm run seed` hay dos usuarios con datos:

| Usuario | Contraseña | Datos |
| --- | --- | --- |
| `demo` | `Demo1234` | 6 componentes (945 € en total) |
| `demo2` | `Demo1234` | 2 componentes |

## Variables de entorno

Ninguno de los dos `.env` se sube a GitHub (están en el `.gitignore`); solo se suben los `.env.example`.

### Backend (`project/backend/.env`)

| Variable | Para qué sirve | Valor en desarrollo |
| --- | --- | --- |
| `NODE_ENV` | `development` muestra el detalle de los errores 500; `production` solo muestra `internal server error` | `development` |
| `PORT` | Puerto del backend | `3001` |
| `DB_HOST` | Dirección de PostgreSQL | `localhost` |
| `DB_PORT` | Puerto de PostgreSQL | `5432` |
| `DB_USER` | Usuario de PostgreSQL | `postgres` |
| `DB_PASSWORD` | Contraseña de PostgreSQL (la del `docker run`) | `mysecretpassword` |
| `DB_NAME` | Nombre de la base de datos | `postgres` |
| `SECRET` | Clave con la que se firman los tokens JWT. En producción tiene que ser larga, aleatoria y secreta | `change-me-to-a-long-random-string` |
| `CORS_ORIGIN` | Única dirección desde la que el backend acepta peticiones (la del frontend) | `http://localhost:5173` |

### Frontend (`project/frontend/.env`)

| Variable | Para qué sirve | Valor en desarrollo |
| --- | --- | --- |
| `VITE_API_BASE_URL` | Dirección de la API a la que llama el frontend | `http://localhost:3001/api` |

### Desarrollo y producción

Lo que cambia entre los dos entornos está solo en los `.env`, nunca en el código: en producción se usa `NODE_ENV=production`, otro `SECRET` y otra base de datos, y `CORS_ORIGIN` y `VITE_API_BASE_URL` apuntan a las direcciones publicadas. Para arrancarlo en producción se usa `npm start` en el backend y `npm run build` en el frontend.

## Esquema de la base de datos

Dos tablas relacionadas: cada componente pertenece a un usuario y un usuario puede tener muchos componentes (relación 1 a N). Las tablas se crean con [`backend/db/schema.sql`](backend/db/schema.sql) al hacer `npm run seed`.

```
┌────────────────────────────────┐           ┌────────────────────────────────┐
│             users              │           │           components           │
├────────────────────────────────┤           ├────────────────────────────────┤
│ PK  id             serial      │──┐        │ PK  id             serial      │
│     username       varchar(30) │  │        │     name           varchar(100)│
│     name           varchar(100)│  │ 1    N │     category       varchar(50) │
│     password_hash  text        │  │        │     price          integer     │
│     created_at     timestamp   │  │        │     quantity       integer     │
└────────────────────────────────┘  └───────<│ FK  user_id        integer     │
                                             │     created_at     timestamp   │
                                             └────────────────────────────────┘
```

| Restricción | Para qué sirve |
| --- | --- |
| `users.username` es `UNIQUE` | No puede haber dos usuarios con el mismo nombre |
| `components.user_id` es `REFERENCES users(id)` | Un componente siempre pertenece a un usuario que existe |
| `ON DELETE CASCADE` en `user_id` | Si se borra un usuario, se borran también sus componentes |
| `NOT NULL` en todas las columnas salvo `created_at` | No se pueden guardar datos incompletos |
| `quantity` tiene `DEFAULT 1` | Si no se indica la cantidad, se guarda 1 |

La contraseña nunca se guarda tal cual: solo se guarda el hash que genera `bcrypt`. El precio se guarda en euros enteros (`integer`), así el total se suma sin errores de redondeo.

## Documentación de la API

Todas las rutas empiezan por `http://localhost:3001/api`. Los errores siempre se devuelven en JSON: los de validación (400) son la lista de problemas que da Zod, y el resto tienen la forma `{ "error": "mensaje" }`.

### Autenticación

#### `POST /api/users`: registrar un usuario

No necesita token.

Petición:

```json
{
  "username": "gonzalo",
  "name": "Gonzalo",
  "password": "Password1"
}
```

Respuesta `201 Created` (nunca se devuelve la contraseña):

```json
{
  "id": 3,
  "username": "gonzalo",
  "name": "Gonzalo"
}
```

Errores:

| Código | Cuándo | Respuesta |
| --- | --- | --- |
| `400` | Faltan campos o no cumplen las reglas (usuario de 3 a 30 caracteres; nombre de 1 a 100; contraseña de 8 o más con una mayúscula y un número) | Lista de problemas de Zod, por ejemplo `[{ "path": ["password"], "message": "Password must contain an uppercase letter", ... }]` |
| `400` | El cuerpo no es un JSON válido | `{ "error": "malformatted JSON" }` |
| `409` | El nombre de usuario ya existe | `{ "error": "username already taken" }` |

#### `POST /api/users/login`: iniciar sesión

No necesita token.

Petición:

```json
{
  "username": "demo",
  "password": "Demo1234"
}
```

Respuesta `200 OK`:

```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "username": "demo",
  "name": "Demo User"
}
```

El token caduca a la hora. Para usar las rutas protegidas hay que mandarlo en la cabecera:

```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

Errores:

| Código | Cuándo | Respuesta |
| --- | --- | --- |
| `400` | Falta el usuario o la contraseña | Lista de problemas de Zod |
| `401` | El usuario no existe o la contraseña es incorrecta (el mensaje es el mismo para no dar pistas) | `{ "error": "invalid username or password" }` |

#### Errores de las rutas protegidas

Todas las rutas de `/api/components` necesitan el token:

| Código | Cuándo | Respuesta |
| --- | --- | --- |
| `401` | No se manda la cabecera `Authorization: Bearer ...` | `{ "error": "token missing" }` |
| `401` | El token está caducado, modificado o firmado con otra clave | `{ "error": "token invalid" }` |

Cualquier ruta que no exista responde `404` con `{ "error": "unknown endpoint" }`.

#### Ejemplos con curl

```bash
curl -X POST http://localhost:3001/api/users \
  -H "Content-Type: application/json" \
  -d '{"username":"gonzalo","name":"Gonzalo","password":"Password1"}'

curl -X POST http://localhost:3001/api/users/login \
  -H "Content-Type: application/json" \
  -d '{"username":"demo","password":"Demo1234"}'
```

### Componentes

Las 5 rutas necesitan el token (ver [Errores de las rutas protegidas](#errores-de-las-rutas-protegidas)): sin él, todas responden `401`. Cada usuario solo puede ver, editar y borrar **sus** componentes; el `user_id` siempre se saca del token, nunca del cuerpo de la petición.

Reglas de validación (las mismas en el backend con Zod y en el formulario del frontend):

| Campo | Regla |
| --- | --- |
| `name` | Texto de 1 a 100 caracteres (sin contar los espacios del principio y del final) |
| `category` | Texto de 1 a 50 caracteres |
| `price` | Número entero de 1 a 100000 (euros) |
| `quantity` | Número entero de 1 a 100 |

El `id` de la URL tiene que ser un número entero positivo; si no (por ejemplo `/api/components/abc`), la respuesta es `400` con `{ "error": "invalid id" }`. Un componente de otro usuario responde `404`, igual que uno que no existe, para no dar pistas de qué ids existen.

#### `GET /api/components`: listar mis componentes

Respuesta `200 OK`, ordenados por `id`:

```json
[
  {
    "id": 1,
    "name": "AMD Ryzen 5 7600",
    "category": "Procesador",
    "price": 190,
    "quantity": 1,
    "user_id": 1,
    "created_at": "2026-12-07T16:53:24.968Z"
  },
  {
    "id": 2,
    "name": "MSI B650 Gaming Plus",
    "category": "Placa base",
    "price": 160,
    "quantity": 1,
    "user_id": 1,
    "created_at": "2026-12-07T16:53:24.968Z"
  }
]
```

Si el usuario no tiene componentes, devuelve `[]`.

#### `GET /api/components/:id`: ver un componente

Respuesta `200 OK`:

```json
{
  "id": 1,
  "name": "AMD Ryzen 5 7600",
  "category": "Procesador",
  "price": 190,
  "quantity": 1,
  "user_id": 1,
  "created_at": "2026-12-07T16:53:24.968Z"
}
```

Errores:

| Código | Cuándo | Respuesta |
| --- | --- | --- |
| `400` | El id no es un número entero positivo | `{ "error": "invalid id" }` |
| `404` | No existe o es de otro usuario | `{ "error": "component not found" }` |

#### `POST /api/components`: añadir un componente

Petición:

```json
{
  "name": "Noctua NH-D15",
  "category": "Refrigeración",
  "price": 110,
  "quantity": 1
}
```

Respuesta `201 Created`, con el `id` y el `user_id` que le ha puesto el servidor:

```json
{
  "id": 9,
  "name": "Noctua NH-D15",
  "category": "Refrigeración",
  "price": 110,
  "quantity": 1,
  "user_id": 1,
  "created_at": "2026-12-07T16:57:15.105Z"
}
```

Errores:

| Código | Cuándo | Respuesta |
| --- | --- | --- |
| `400` | Algún campo falta o no cumple las reglas | Lista de problemas de Zod (ver ejemplo debajo) |
| `400` | El cuerpo no es un JSON válido | `{ "error": "malformatted JSON" }` |

Ejemplo de `400` al mandar un nombre de solo espacios y un precio con decimales:

```json
[
  {
    "origin": "string",
    "code": "too_small",
    "minimum": 1,
    "inclusive": true,
    "path": ["name"],
    "message": "Too small: expected string to have >=1 characters"
  },
  {
    "expected": "int",
    "format": "safeint",
    "code": "invalid_type",
    "path": ["price"],
    "message": "Invalid input: expected int, received number"
  }
]
```

#### `PUT /api/components/:id`: editar un componente

Se mandan los 4 campos, aunque solo cambie uno. Petición:

```json
{
  "name": "AMD Ryzen 5 7600",
  "category": "Procesador",
  "price": 180,
  "quantity": 1
}
```

Respuesta `200 OK`, con el componente ya actualizado:

```json
{
  "id": 1,
  "name": "AMD Ryzen 5 7600",
  "category": "Procesador",
  "price": 180,
  "quantity": 1,
  "user_id": 1,
  "created_at": "2026-12-07T16:53:24.968Z"
}
```

Errores:

| Código | Cuándo | Respuesta |
| --- | --- | --- |
| `400` | El id no es un número entero positivo | `{ "error": "invalid id" }` |
| `400` | Algún campo falta o no cumple las reglas | Lista de problemas de Zod |
| `404` | No existe o es de otro usuario | `{ "error": "component not found" }` |

#### `DELETE /api/components/:id`: borrar un componente

Respuesta `204 No Content`, sin cuerpo.

Errores:

| Código | Cuándo | Respuesta |
| --- | --- | --- |
| `400` | El id no es un número entero positivo | `{ "error": "invalid id" }` |
| `404` | No existe, es de otro usuario o ya se había borrado | `{ "error": "component not found" }` |

#### Ejemplos con curl

Primero se hace login (ver el ejemplo de [Autenticación](#ejemplos-con-curl)), se copia el `token` de la respuesta y se guarda en una variable para usarlo en cada petición:

```bash
TOKEN=pega_aqui_el_token

curl http://localhost:3001/api/components \
  -H "Authorization: Bearer $TOKEN"

curl http://localhost:3001/api/components/1 \
  -H "Authorization: Bearer $TOKEN"

curl -X POST http://localhost:3001/api/components \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"Noctua NH-D15","category":"Refrigeración","price":110,"quantity":1}'

curl -X PUT http://localhost:3001/api/components/1 \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"AMD Ryzen 5 7600","category":"Procesador","price":180,"quantity":1}'

curl -X DELETE http://localhost:3001/api/components/1 \
  -H "Authorization: Bearer $TOKEN"
```
