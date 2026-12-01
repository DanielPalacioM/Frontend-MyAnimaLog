# Walk-in: mascotas registradas por una clínica y reclamo por el dueño

> Implementación en Pets de `docs/integracion/WALKIN_CONTRATO.md`. Este documento usa las rutas
> **reales** del código (pueden diferir del contrato, que es la propuesta original — ver el aviso
> de cada sección). Dirigido al frontend: panel de la clínica y app del dueño.

## 1. Resumen del flujo

1. La clínica registra una mascota sin dueño y los datos de contacto temporal (`POST
   /internal/pets/walk-in`, lo llama **Veterinary**, no el frontend directamente).
2. La clínica genera una invitación de reclamo y entrega el enlace/QR al dueño (`POST
   /internal/pets/{petId}/claim-invitation`, también vía Veterinary).
3. El dueño abre el enlace en la app, ve una vista previa (`POST /pets/claims/preview`) y, si
   inicia sesión (o ya tiene sesión), acepta (`POST /pets/claims/accept`).
4. La mascota pasa a tener dueño; el contacto temporal se borra.

**Las rutas `/internal/**` de Pets no las llama el frontend directamente** — las consume
Veterinary, que expone su propia API pública (`/api/veterinary/{id}/patients/walk-in`, etc., ver
el contrato §6). Esta sección documenta igual el contrato interno de Pets porque Veterinary lo
reenvía casi literal.

## 2. API interna de Pets (`X-Internal-Api-Key`, nunca por el gateway)

### 2.1 Crear la mascota walk-in

```
POST /internal/pets/walk-in
X-Internal-Api-Key: <clave>
Content-Type: application/json
```

```json
{
  "veterinaryId": "9a1c2f3e-4b5d-6e7f-8a9b-0c1d2e3f4a5b",
  "pet": {
    "name": "Luna",
    "species": "Perro",
    "breed": "Criollo",
    "sex": "FEMALE",
    "birthDate": "2022-03-10",
    "height": 42.0,
    "weight": 11.5
  },
  "owner": {
    "fullName": "Laura Pérez",
    "phone": "3001234567",
    "email": "laura@correo.com"
  }
}
```

- `pet.sex`: `MALE` o `FEMALE`. `pet.breed`, `pet.birthDate`, `pet.height`, `pet.weight` son
  opcionales; si vienen, `height`/`weight` deben ser mayores que 0.
- `owner.fullName` es obligatorio (2 a 100 caracteres, letras Unicode/espacios/guion/apóstrofe, sin
  `< >` ni caracteres de control). Al menos uno entre `owner.phone` y `owner.email`.
- `owner.phone` se normaliza a **E.164** (región por defecto Colombia): `"3001234567"` se guarda y
  se devuelve como `"+573001234567"`.

**201 Created**

```json
{
  "petId": "e2f3a4b5-c6d7-4e89-0f1a-2b3c4d5e6f70",
  "claimStatus": "UNCLAIMED",
  "ownerContact": {
    "fullName": "Laura Pérez",
    "phone": "+573001234567",
    "email": "laura@correo.com"
  }
}
```

**Errores**

| Status | `code` | Cuándo |
|---|---|---|
| 400 | — (sin `code`, error de validación estándar) | Falta `veterinaryId`, `pet.name`, `pet.species` o `pet.sex`, o `height`/`weight` ≤ 0 |
| 400 | `INVALID_PHONE` | El teléfono no se pudo normalizar a E.164 |
| 400 | `OWNER_CONTACT_REQUIRED` | Falta `fullName`, o no vino ni `phone` ni `email` |

### 2.2 Generar o reenviar la invitación de reclamo

```
POST /internal/pets/{petId}/claim-invitation
X-Internal-Api-Key: <clave>
Content-Type: application/json
```

```json
{ "veterinaryId": "9a1c2f3e-4b5d-6e7f-8a9b-0c1d2e3f4a5b" }
```

- Solo funciona si `{petId}` fue creada por **esa misma** `veterinaryId` y todavía no está
  reclamada.
- Reenviar (llamar de nuevo) **invalida** el enlace anterior: el token viejo deja de servir.

**200 OK**

```json
{
  "token": "pRkX92f1QvZ8hM3n7bWJYs6TdLcGkA4oFe0uN1iV5xQ",
  "expiresAt": "2026-12-14T15:00:00",
  "claimStatus": "INVITED"
}
```

⚠️ **El `token` solo se devuelve en esta respuesta, una vez.** Nunca se puede recuperar después
(en la base solo se guarda su hash). Armá el enlace del frontend del dueño con
`{CLAIM_BASE_URL}/{token}`.

**Errores**

| Status | `code` | Cuándo |
|---|---|---|
| 400 | — | Falta `veterinaryId` |
| 404 | `PET_NOT_FOUND` | La mascota no existe, **o es de otra clínica** (mismo error a propósito, para no revelarlo) |
| 409 | `ALREADY_CLAIMED` | La mascota ya tiene dueño |

### 2.3 Lectura en lote (`POST /internal/pets/batch`) — campos agregados

El endpoint ya existía (PETS-04); ahora `claimStatus`, `createdByVeterinaryId` y `ownerContact`
traen datos reales de mascotas walk-in, y se agrega `claimInvitationExpiresAt`. Nada existente
cambió de nombre ni de forma.

```json
[
  {
    "id": "e2f3a4b5-c6d7-4e89-0f1a-2b3c4d5e6f70",
    "ownerId": null,
    "name": "Luna",
    "species": "Perro",
    "breed": "Criollo",
    "sex": "FEMALE",
    "birthDate": "2022-03-10",
    "photoUrl": null,
    "createdByVeterinaryId": "9a1c2f3e-4b5d-6e7f-8a9b-0c1d2e3f4a5b",
    "claimStatus": "INVITED",
    "ownerContact": {
      "name": "Laura Pérez",
      "email": "laura@correo.com",
      "phone": "+573001234567"
    },
    "claimInvitationExpiresAt": "2026-12-14T15:00:00"
  }
]
```

- `claimStatus`: `"NONE"` (mascota normal de la app) | `"UNCLAIMED"` | `"INVITED"` | `"CLAIMED"`.
- `ownerContact` solo viene si la mascota **no** está `CLAIMED` (se borra al reclamarse). En
  `"NONE"` siempre es `null`.
- `claimInvitationExpiresAt` solo tiene valor en `"INVITED"`; si ya venció, el string queda igual
  pero la fecha está en el pasado — la interfaz decide mostrarlo como "vencida" comparándola con
  la fecha actual.

### 2.4 Job de limpieza de contactos vencidos

```
POST /internal/jobs/pets/purge-unclaimed-contacts
X-Internal-Api-Key: <clave>
```

Lo llama Cloud Scheduler, no un frontend. Borra el contacto (`owner_contact_*`) de las mascotas
`UNCLAIMED`/`INVITED` creadas hace más de `CLAIM_CONTACT_RETENTION_DAYS` días (90 por defecto).
Nunca toca una mascota `CLAIMED` (su contacto ya se borró al reclamarse).

**200 OK**

```json
{ "purged": 3 }
```

## 3. API pública (token de usuario, por el gateway)

> El contrato original (§5) dice `/api/pets/claims/...` como ejemplo del prefijo del gateway. La
> ruta real **en el código de Pets** es `/pets/claims/...` — el gateway le agrega `/api/pets` y
> se lo quita antes de reenviar, así que desde el frontend la ruta efectiva es
> `{gateway}/api/pets/claims/preview` y `.../accept`. Si no hay gateway configurado, se llama
> directo a `{pets_base_url}/pets/claims/...`.

Ambas rutas exigen `Authorization: Bearer <access_token>` (JWT de usuario) como cualquier otra
ruta de Pets. El token de **reclamo** (el de la invitación) va siempre en el **cuerpo**, nunca en
la URL ni en un query param, para que no quede en logs.

### 3.1 Vista previa

```
POST /pets/claims/preview
Authorization: Bearer <access_token>
Content-Type: application/json

{ "token": "pRkX92f1QvZ8hM3n7bWJYs6TdLcGkA4oFe0uN1iV5xQ" }
```

**200 OK**

```json
{
  "petName": "Luna",
  "species": "Perro",
  "veterinaryName": "Clínica Veterinaria El Bosque"
}
```

`veterinaryName` puede venir en `null` si Veterinary no respondió a tiempo (no bloquea la vista
previa). Nunca trae el contacto del dueño ni ningún dato sensible.

### 3.2 Aceptar el reclamo

```
POST /pets/claims/accept
Authorization: Bearer <access_token>
Content-Type: application/json

{ "token": "pRkX92f1QvZ8hM3n7bWJYs6TdLcGkA4oFe0uN1iV5xQ" }
```

**200 OK**

```json
{
  "petId": "e2f3a4b5-c6d7-4e89-0f1a-2b3c4d5e6f70",
  "petName": "Luna",
  "claimStatus": "CLAIMED"
}
```

El dueño es **siempre** el usuario autenticado (el `sub` del token) — no hay ningún campo para
mandar un `userId` distinto. Después de este 200, la mascota ya aparece en `GET /pets/me` del
dueño y se puede editar/consultar con los endpoints normales de Pets (el dueño es dueño de verdad,
no hace falta nada adicional).

**Errores (3.1 y 3.2)**

| Status | `code` | Cuándo |
|---|---|---|
| 400 | — | Falta `token` en el cuerpo |
| 401 | — | Falta el `Authorization: Bearer` o el token no es válido |
| 404 | `CLAIM_TOKEN_INVALID` | El token no existe, ya venció, ya se usó, o es de otra invitación. **Un solo error para los cuatro casos** — no se puede distinguir cuál fue, a propósito, para que nadie pueda sondear tokens probando variantes. |

**Recomendación de UI para `CLAIM_TOKEN_INVALID`**: mostrar algo genérico como *"Este enlace ya no
es válido. Pedile a la clínica que te envíe uno nuevo."* — no intentar adivinar el motivo.

## 4. Checklist para el frontend

- [ ] Panel de la clínica: formulario de registro walk-in **sin** número de documento del dueño
  (no se recolecta, ver contrato §2.4) — solo nombre y al menos un contacto.
- [ ] Panel de la clínica: botón "generar/reenviar invitación" que muestre el enlace/QR una sola
  vez (el token no se puede volver a consultar).
- [ ] App del dueño: pantalla `/claim/:token` → vista previa (`POST .../preview`) → aviso de
  tratamiento de datos personales (Ley 1581: la clínica conserva nombre y contacto, y se puede
  revocar el acceso después) → aceptar (`POST .../accept`), pidiendo login/registro primero si no
  hay sesión.
- [ ] Si `.../accept` responde `CLAIM_TOKEN_INVALID`, mostrar el mensaje genérico de arriba, no un
  detalle técnico.
- [ ] Al listar pacientes en el panel de la clínica, mostrar el estado (`UNCLAIMED` / `INVITED` con
  su vencimiento / `CLAIMED`) y, mientras no esté `CLAIMED`, el contacto temporal — dejar de
  mostrarlo en cuanto pase a `CLAIMED`.
