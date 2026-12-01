# MyAnimaLog · Pedidos al backend

**Fecha:** 1 de diciembre de 2026 · **De:** frontend (app del dueño y panel de la clínica) · **Para:** equipos de Pets, Medical, Veterinary, User, Calendar, Notifications, IA y gateway.

Todo lo de abajo se **probó contra el gateway** `https://pets-api-gateway-20369076707.us-central1.run.app/api` con cuentas de prueba. Va en orden de prioridad. Cada punto trae cómo reproducirlo, qué se espera y qué hace hoy el frontend mientras tanto. Al final hay una lista de lo que **ya funciona** (para no volver a revisarlo) y las colecciones de Postman que faltan.

---

## P0 — Bloquean una función completa

### 1. `CLAIM_BASE_URL` de Veterinary (reclamo de mascotas, Fase 4B)
- **Hoy:** el enlace que la clínica le entrega al dueño sale como `https://myanimalog.invalid/claim/<token>`. No abre nada.
- **Pedido:** `CLAIM_BASE_URL=https://project-ea0d4de8-cedf-4542-8fa.web.app/claim` (sin espacios, sin barra final). La app ya tiene `/claim/:token` desplegada.
- **Por qué es urgente:** el token **solo se entrega una vez** (Pets guarda solo el hash). Un enlace mal armado obliga a generar otro e invalida el anterior.
- **Verificar:** `POST /api/veterinary/{id}/patients/{petId}/claim-invitation` → `inviteLink` debe empezar con esa URL.

### 2. Esterilización: el gateway no enruta `/api/pets/{id}/clinical-*`
- **Hoy:** `GET /api/pets/{id}/clinical-summary`, `GET` y `PUT /api/pets/{id}/clinical-profile` → **404** `{"error":"Ruta no encontrada"}` (probado el 1 dic; las 3, con token de dueño). En Postman directo a Medical sí existen.
- **Pedido:** regla del gateway hacia **Medical**, **antes** de la regla general `/api/pets/**` (si va después, la captura Pets).
- **Contrato** (colección Medical, D9.2/V10.2): `PUT` con `{ "neuteredStatus": "YES"|"NO"|"UNKNOWN", "neuteredAt"?: "YYYY-MM-DD" }` o `{ "allergyStatus": "NONE_KNOWN"|"UNKNOWN" }`. `GET clinical-summary` → `{ data: { allergies, neutered, prevention, … } }`.
- **Decisión de producto ya tomada:** la esterilización **solo la registra la clínica** (con token de clínica); el dueño solo la ve. Si el dueño intenta el `PUT`, el backend debería responder 403.
- **Frontend hoy:** el dueño ve "La registra tu veterinaria"; el panel no puede guardarla. `allergyStatus` ("sin alergias conocidas") también depende de esta ruta.
- **Alternativa:** pasar la URL de Medical en Cloud Run; se pone en `environment.medicalUrl` y no hay que tocar nada más.

### 3. Medical no reconoce las mascotas compartidas (403 `PET_NOT_OWNED`)
- **Hoy:** un usuario con acceso `VIEWER` o `EDITOR` (Pets lo reconoce: `GET /pets/shared/me` lo lista y `GET /pets/{id}` da 200) recibe `403 {"code":"PET_NOT_OWNED","message":"La mascota no es tuya ni te fue compartida"}` en `GET /vaccines?petId=`, `/visits/pet/{id}`, `/dewormings?petId=`, `/allergies?petId=`.
- **Ejemplo:** mascota `0b57f00d-5a74-4273-a54f-c708bae68370` (dueño `38892f68-f2b6-4228-b2e0-698d832db126`), compartida como VIEWER con `87b4fa9a-d714-4548-b349-5dfdb24c91bf`.
- **Pedido:** VIEWER **lee** todo el historial; EDITOR **lee y registra**; solo OWNER administra accesos. Medical debe consultar los accesos de Pets, no solo `ownerId`.
- **Frontend hoy:** las pantallas de perfiles compartidos muestran "—" en vacunas y visitas.

---

## P1 — Seguridad y estabilidad

### 4. Notificaciones: cualquier usuario crea avisos para otro
- **Reproducir:** `POST /api/notifications` con el token de A y `userId` de B → **201** (probado con dos cuentas de prueba). `originApp` también se acepta libre.
- **Pedido:** validar quién envía. La **clínica** solo a dueños vinculados con ella (el panel lo usa para "Avisar" vacunas vencidas, `type: VACCINE_DUE`); un **dueño** solo a sí mismo; el resto por eventos internos (`X-Internal-Api-Key`).
- **Riesgo:** suplantación y spam con el nombre de la app.

### 5. Servicios caídos o lentos (503) en horas normales
Varias veces el 1 dic: `503 EXTERNAL_SERVICE_UNAVAILABLE` / "Medical pet service is currently unavailable" / "User service is currently unavailable" (incluso en `POST /auth/local`). Se corrigió solo a los minutos.
- **Pedido:** revisar arranque en frío (instancias mínimas ≥ 1 en User, Pets, Medical y Notifications), tiempos de espera entre servicios y reintentos del gateway. Hoy un login puede fallar por esto.

### 6. `GET /api/lab?visit_id=` responde 500 si la visita no tiene exámenes
- **Reproducir:** `POST /visits` (crear una visita) y luego `GET /lab?visit_id=<id>` → `500 INTERNAL_ERROR`. Ejemplo: visita `f111f9d7-b619-41f5-beb2-0c21d60c7f46`.
- **Esperado:** `200 []`. Con exámenes responde 200 bien.
- **Frontend hoy:** lo trata como lista vacía, pero el 500 queda en los logs.

### 7. CORS del gateway y de Calendar para los dominios de la web
La web del dueño y el panel viven en Firebase Hosting (`https://project-ea0d4de8-cedf-4542-8fa.web.app` y `https://myanimalog-vet.web.app`). Hoy el panel llama a Calendar por un *rewrite* de Hosting porque Calendar no manda CORS, y el *preflight* del gateway desde el dominio del panel respondía 403.
- **Pedido:** permitir esos dos orígenes (y `http://localhost:8100`) en el gateway y en Calendar, con `Authorization` y `Content-Type`. No permitir `*` con credenciales.
- **Nota:** `veterinary-service` ya no acepta el header `bypass-tunnel-reminder` en CORS; el frontend ya dejó de mandarlo salvo con túneles `loca.lt`.

---

## P2 — Mejoras que el frontend ya espera

### 8. Datos públicos mínimos de otro usuario (cuidadores)
- **Hoy:** `GET /api/user/profile/{otroId}` → `403 {"message":"You can only access your own profile"}`. Está bien por privacidad; la app dejó de insistir tras el primer 403, pero los cuidadores se ven con foto por defecto.
- **Pedido:** `GET /api/user/{id}/public` → `{ id, fullName, profileImageUrl }` (sin correo ni teléfono), permitido solo si comparten alguna mascota.

### 9. Notificaciones: lo que falta
Hoy el servicio solo tiene **listar**, **crear** y **marcar leída** (`PATCH /notifications/{id}`).
- `DELETE /notifications/{id}` responde 405 (la app no puede borrar), tampoco hay "marcar todas".
- Agregar un campo **`data`** (`{ petId?, appointmentId?, route? }`): hoy la app deduce la mascota buscando su nombre en el texto.
- Agregar al enum de `type`: `APPOINTMENT_REQUESTED|CONFIRMED|REJECTED|RESCHEDULED|CANCELLED|REMINDER|COMPLETED`, `USER_LINKED`, `PET_CLAIMED`.
- Los **inicios de sesión** generan una notificación `GENERAL` ("Nuevo inicio de sesión") por cada login: son ruido (siete seguidas en una cuenta de prueba). Mejor un `type` propio o no crearlas. La app las oculta por texto.

### 10. Calendar: `employeeName` trae el id del empleado
`GET /veterinaries/{id}/availability` → `slots[].employeeName` viene con el id. La app no lo muestra.

### 11. IA: servicio sin desplegar
`/api/ai/*` enruta pero responde 503. El chat de la app funciona, sin respuestas del servidor. Contrato en `docs/IA_CHAT_CONTRATO.md`.

### 12. Datos de prueba que quedaron en producción
Mascotas "QA Pruebita" y "luna" (con alergia, desparasitación, peso y visitas de prueba), notificaciones "Prueba QA…" y cuentas de prueba con nombre y teléfono. Borrarlos cuando haya forma, o decirnos cómo.

---

## Cómo verificar cada punto (para quien lo arregle)

```bash
G=https://pets-api-gateway-20369076707.us-central1.run.app/api
T=<token de dueño>          # POST $G/auth/local {email,password} → .token

# 1  enlace de reclamo (token de CLÍNICA)
curl -X POST "$G/veterinary/<vetId>/patients/<petId>/claim-invitation" -H "Authorization: Bearer <tokenClinica>"   # inviteLink → .../claim/<token>

# 2  esterilización (debe dar 200, hoy 404)
curl "$G/pets/<petId>/clinical-summary" -H "Authorization: Bearer $T"
curl -X PUT "$G/pets/<petId>/clinical-profile" -H "Authorization: Bearer <tokenClinica>" -H 'Content-Type: application/json' -d '{"neuteredStatus":"YES","neuteredAt":"2024-03-01"}'

# 3  acceso compartido (token de un VIEWER; hoy 403 PET_NOT_OWNED)
curl "$G/vaccines?petId=<petCompartida>" -H "Authorization: Bearer <tokenViewer>"

# 4  debe dar 403 (hoy 201)
curl -X POST "$G/notifications" -H "Authorization: Bearer $T" -H 'Content-Type: application/json' -d '{"userId":"<otroUsuario>","title":"x","message":"x","type":"GENERAL","sendAt":"2026-12-01T10:00:00Z"}'

# 6  debe dar 200 [] (hoy 500)
curl "$G/lab?visit_id=<visitaSinExamenes>" -H "Authorization: Bearer $T"
```

---

## Lo que ya funciona (no hace falta revisarlo)
Verificado el 1 dic con cuentas de prueba:
- **Pets:** `GET /pets/me`, `/pets/shared/me`, `/pets/invitations/me`, `PATCH /pets/{id}`. El frontend ya usa las rutas oficiales; las **deprecadas** (`/pets/user/{id}`, `/pets/shared`, `/pets/invitations/pending`, `/invitations/{token}/accept|reject`, `GET …/access/{id}`, `GET …/owner/{id}`) **ya no se usan** y se pueden retirar.
- **Reclamo (Fase 4B):** `POST /pets/claims/preview` y `/accept` responden `CLAIM_TOKEN_INVALID` con un token falso (la ruta existe); `POST /veterinary/{id}/patients/walk-in` pide token de clínica (`CLINIC_CONTEXT_REQUIRED`). Falta probarlos de punta a punta con una clínica real (ver `docs/PENDIENTES_Y_BLOQUEOS.md` §2).
- **Medical:** `/dewormings`, `/allergies` (200). `/weight` respondió 200 (`[]`) y `/vaccines`, `/visits`, `/surgery`, `/lab` con datos; correcciones con `/corrections` y motivo.
- **Veterinary:** el frontend ya usa solo las rutas vigentes (empleados bajo `/{id}/employees…`, vincular con `POST /veterinaries/link`); las deprecadas (`/veterinary/employees…`, `/veterinary/link/code|url`) ya no se usan. Lo que requiere token de clínica **no se probó** de nuestro lado (falta una cuenta de clínica de prueba).
- **Calendar** (verificado el 26 nov): `availability`, `appointment-requests`, `me/appointments`, `cancel`, `reschedule`, `services`.
- **User:** registro con `fullName` y `phone` (E.164), `PUT /user/{id}`, refresh de token, verificación y reenvío de código (`/auth/resend-verification`, ya conectado en la app).

## Colecciones de Postman: qué falta o está viejo
Se comparó cada ruta de cada colección contra lo que usan la app y el panel. Las **rutas que usa el código están todas en las colecciones vigentes** (Pets 77 y Veterinary 109, del 1 dic; Medical 126, del 30 nov; User 22, del 26 nov). Lo que sobra o falta:

| Colección | Estado | Pedido |
|---|---|---|
| **Notifications** | **No existe** | Crear: `GET/POST /notifications`, `PATCH /notifications/{id}`, y las que se agreguen (punto 9). |
| **Calendar** | **Vieja** (la que tenemos no trae `GET /veterinaries/{id}/availability`, publicada el 26 nov, y tiene un `PATCH …/volar` sospechoso) | Enviar la versión actual con `availability`, servicios, solicitudes de cita, `me/appointments`, cancelar y reprogramar. |
| **IA** | Anterior al despliegue | Actualizar cuando el servicio esté arriba (punto 11). |
| **User** | Del 26 nov | Agregar `GET /user/{id}/public` cuando exista (punto 8). |
| **Pets / Veterinary / Medical** | Al día | Solo falta agregar los ejemplos del punto 2 (esterilización por el gateway) cuando se publiquen. |
| Duplicadas | `Medical-Pet-Backend.postman_collection.json` (versión anterior) y `MyAnimaLogVet.postman_collection (1).json` | Retirar para no confundir. |

## Cuando algo de esto se resuelva
Avisar al frontend para quitar los parches: tratar el 500 de `/lab` como vacío, el mensaje "La registra tu veterinaria", el *rewrite* de Calendar en el panel y la foto por defecto de los cuidadores. Todos están anotados en `docs/PENDIENTES_Y_BLOQUEOS.md`.
