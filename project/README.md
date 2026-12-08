# PC Builder

Configurador de PC: cada usuario apunta los componentes que quiere comprar para montar su ordenador y ve cuánto le cuesta en total.

Proyecto final de Web System Development, hecho por Daniel Rodríguez Jurado y Gonzalo Jiménez Torres.

## Funcionalidades

- **Registro** con validación en el cliente y en el servidor.
- **Login con JWT**: el token dura 1 hora y se guarda en el `localStorage` (la sesión sigue al recargar).
- **Cierre de sesión** y **aviso de sesión caducada**.
- **Rutas protegidas**: sin sesión se muestra el login.
- **CRUD de componentes** con el **total del presupuesto** calculado al momento.
- Cada usuario **solo ve sus propios componentes**.

## Tecnologías

| Parte | Tecnologías |
| --- | --- |
| Frontend | React 19 con Vite, React Router, Axios y CSS con Flexbox |
| Backend | Node.js con Express 5, CORS y Zod |
| Base de datos | PostgreSQL (en Docker) con `pg` y consultas parametrizadas |
| Autenticación | `bcrypt` (contraseñas guardadas como hash) y `jsonwebtoken` (JWT) |
| Calidad | ESLint (backend) y Oxlint (frontend) |

## Estructura

```
project/
├── backend/    index.js, db/, models/, controllers/, routes/, middlewares/
└── frontend/   src/: main.jsx, AuthContext.jsx, services/, pages/, components/, styles/
```

## Cómo arrancarlo

Hace falta **Node.js 22.13 o superior** (en la rama 20, la 20.19), **Docker** y **Git**.

```bash
# 0. Descargar el repositorio
git clone https://github.com/danielrj05/web-system-development.git
cd web-system-development

# 1. PostgreSQL (deja esta terminal abierta)
docker run -e POSTGRES_PASSWORD=mysecretpassword -p 5432:5432 postgres

# 2. Backend (otra terminal, desde web-system-development)
cd project/backend
cp .env.example .env
npm install
npm run seed
npm run dev

# 3. Frontend (otra terminal, desde web-system-development)
cd project/frontend
cp .env.example .env
npm install
npm run dev
```

Abre `http://localhost:5173`. El backend escucha en `http://localhost:3001`.

- `npm run seed` crea las tablas y los datos de prueba; se puede repetir. Si vuelves a lanzar `docker run`, la base de datos sale vacía: repite el `seed`.
- En cmd de Windows usa `copy` en vez de `cp` (en PowerShell `cp` funciona).
- Para comprobar el código: `npm run lint` en `backend` y en `frontend`.

**Usuarios de prueba** (contraseña `Demo1234`): `demo` (6 componentes, 945 €) y `demo2` (2 componentes, 295 €).

**Problemas frecuentes**

- *Puerto 5432 ocupado*: para el otro PostgreSQL o usa `-p 5433:5432` y `DB_PORT=5433`.
- *El `seed` falla con `ECONNREFUSED`*: PostgreSQL aún no está listo.
- *El login no conecta*: el backend no está arrancado o Vite ha abierto el 5174 (CORS solo acepta el 5173).

## Páginas del frontend

| Ruta | Qué muestra |
| --- | --- |
| `/` | Login sin sesión; con sesión, la lista de componentes con el total |
| `/register` | Registro (al terminar inicia sesión solo) |
| `/components/:id` | Ficha de un componente ("No encontrado" si no es tuyo) |
| Otra | Página 404 |

## Variables de entorno

Los `.env` no se suben a GitHub; solo los `.env.example`.

| Variable | Para qué sirve | Desarrollo |
| --- | --- | --- |
| `NODE_ENV` | `development` muestra el detalle de los 500; `production`, solo `internal server error` | `development` |
| `PORT` | Puerto del backend | `3001` |
| `DB_HOST` / `DB_PORT` | Dirección y puerto de PostgreSQL | `localhost` / `5432` |
| `DB_USER` / `DB_PASSWORD` / `DB_NAME` | Credenciales y base de datos | `postgres` / `mysecretpassword` / `postgres` |
| `SECRET` | Clave de los JWT (larga y secreta en producción) | `change-me-to-a-long-random-string` |
| `CORS_ORIGIN` | Única dirección del frontend aceptada | `http://localhost:5173` |
| `VITE_API_BASE_URL` (frontend) | Dirección de la API | `http://localhost:3001/api` |

En producción solo cambian los `.env`: `NODE_ENV=production`, otro `SECRET`, otra base de datos y las direcciones publicadas. Se usa `npm start` en el backend y `npm run build` en el frontend. El logger del backend muestra cada petición, con la contraseña siempre como `********`.

## Base de datos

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

- `username` es `UNIQUE` y `quantity` tiene `DEFAULT 1`.
- `user_id` → `users(id)` con `ON DELETE CASCADE`: al borrar un usuario se borran sus componentes.
- Todas las columnas son `NOT NULL` salvo `created_at`.
- Solo se guarda el hash de la contraseña. El precio va en euros enteros para sumar sin redondeos.

## API

Base: `http://localhost:3001/api`. Los errores van en JSON: los de validación (400) son la lista de Zod; el resto, `{ "error": "mensaje" }`. Una ruta que no existe da `404 unknown endpoint`.

### Autenticación

| Ruta | Cuerpo | Respuesta | Errores |
| --- | --- | --- | --- |
| `POST /users` | `{ username, name, password }` | `201 { id, username, name }` | `400` validación o JSON roto · `409 username already taken` |
| `POST /users/login` | `{ username, password }` | `200 { token, username, name }` | `400` · `401 invalid username or password` |

Reglas: usuario de 3 a 30 caracteres, nombre de 1 a 100, contraseña de 8 o más con una mayúscula y un número.

### Componentes

Necesitan la cabecera `Authorization: Bearer <token>`. Sin ella: `401 token missing`; con un token caducado o modificado: `401 token invalid`. El `user_id` siempre sale del token.

| Ruta | Cuerpo | Respuesta | Errores |
| --- | --- | --- | --- |
| `GET /components` | — | `200` lista ordenada por `id` | — |
| `GET /components/:id` | — | `200` componente | `400 invalid id` · `404 component not found` |
| `POST /components` | `{ name, category, price, quantity }` | `201` componente con `id` y `user_id` | `400` |
| `PUT /components/:id` | Los 4 campos | `200` componente actualizado | `400` · `404` |
| `DELETE /components/:id` | — | `204` sin cuerpo | `400` · `404` |

Reglas: `name` de 1 a 100 caracteres (sin espacios de los extremos), `category` de 1 a 50, `price` entero de 1 a 100000 (euros) y `quantity` entero de 1 a 100. Un componente de otro usuario da `404`, igual que uno que no existe.

Ejemplo de componente:

```json
{ "id": 1, "name": "AMD Ryzen 5 7600", "category": "Procesador", "price": 190, "quantity": 1, "user_id": 1, "created_at": "2026-12-07T16:53:24.968Z" }
```

### Ejemplos con curl (bash; en Windows, Git Bash)

```bash
curl -X POST http://localhost:3001/api/users/login \
  -H "Content-Type: application/json" \
  -d '{"username":"demo","password":"Demo1234"}'

TOKEN=pega_aqui_el_token

curl http://localhost:3001/api/components -H "Authorization: Bearer $TOKEN"

curl -X POST http://localhost:3001/api/components \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"name":"Noctua NH-D15","category":"Refrigeración","price":110,"quantity":1}'

curl -X DELETE http://localhost:3001/api/components/1 -H "Authorization: Bearer $TOKEN"
```
