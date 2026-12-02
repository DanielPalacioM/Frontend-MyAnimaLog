# Pendientes y bloqueos de MyAnimaLog (móvil + panel Vet)

Al 1 de diciembre de 2026. Lo que **ya está hecho en el código** está en `CLAUDE.md` (móvil) y en `docs/ESTADO_RUTAS_Y_BRECHAS.md` (panel). Aquí queda solo lo que **falta y depende de alguien más**, con cómo reproducirlo y qué se espera. Cuando un punto se resuelva, se borra de aquí.

> Las pruebas se hicieron contra el gateway `https://pets-api-gateway-20369076707.us-central1.run.app/api` con cuentas de prueba. Los ids de ejemplo son de datos de prueba.

---

## 1. Para backend (en orden de prioridad)

> Versión lista para pasarles, con cómo verificar cada punto y qué colecciones de Postman faltan: **[BACKEND_PENDIENTES.md](BACKEND_PENDIENTES.md)**. Lo de abajo es el resumen.

### 1.1 `CLAIM_BASE_URL` de Veterinary — bloquea el reclamo de mascotas
Los enlaces para que el dueño reclame una mascota salen como `https://myanimalog.invalid/claim/<token>` y no abren nada.
- **Poner:** `CLAIM_BASE_URL=https://project-ea0d4de8-cedf-4542-8fa.web.app/claim` (sin espacios).
- La app ya tiene `/claim/:token` desplegada. El token solo se entrega una vez, así que un enlace mal armado obliga a generar otro.

### 1.2 Esterilización: el gateway no enruta `/api/pets/{id}/clinical-*`
- `GET /api/pets/{id}/clinical-summary`, `GET` y `PUT /api/pets/{id}/clinical-profile` responden **404 `{"error":"Ruta no encontrada"}`** (verificado el 1 dic; en Postman directo a Medical sí existen).
- **Esperado:** regla del gateway hacia **Medical**, **antes** de la regla general `/api/pets/**` (si no, la captura Pets).
- Body del `PUT`: `{ "neuteredStatus": "YES"|"NO"|"UNKNOWN", "neuteredAt"?: "YYYY-MM-DD" }` o `{ "allergyStatus": "NONE_KNOWN"|"UNKNOWN" }`.
- Mientras tanto: el dueño ve "La registra tu veterinaria" y el panel Vet no puede guardarla. `setAllergyStatus` también depende de esta ruta.
- Alternativa: pasar la URL de Medical en Cloud Run (se pone en `environment.medicalUrl` y no hay que tocar nada más).

### 1.3 Medical no reconoce las mascotas compartidas (403)
Un usuario con acceso `VIEWER` o `EDITOR` (Pets lo reconoce: `GET /pets/shared/me` lo lista y `GET /pets/{id}` da 200) recibe `403 {"code":"PET_NOT_OWNED"}` en `GET /vaccines?petId=`, `/visits/pet/{id}`, `/dewormings?petId=`, `/allergies?petId=`.
- Ejemplo: mascota `0b57f00d-5a74-4273-a54f-c708bae68370` (dueño `38892f68-…`), compartida como VIEWER con `87b4fa9a-d714-4548-b349-5dfdb24c91bf`.
- **Esperado:** VIEWER lee todo el historial; EDITOR lee y registra; solo OWNER administra accesos. Medical debe consultar los accesos de Pets, no solo `ownerId`.

### 1.4 `GET /api/lab?visit_id=` responde 500 si la visita no tiene exámenes
- Reproducir: crear una visita (`POST /visits`) y pedir `GET /lab?visit_id=<id>` → `500 INTERNAL_ERROR`. Ejemplo: visita `f111f9d7-b619-41f5-beb2-0c21d60c7f46`.
- **Esperado:** `200 []`. La app lo trata como lista vacía, pero el 500 queda en los logs.

### 1.5 Notificaciones: cualquier usuario puede crear avisos para otro
`POST /api/notifications` con el token de un usuario y `userId` de **otro** responde 201 (probado: palacio → Luis). Cualquiera puede mandar mensajes con el nombre de la app a cualquier cuenta.
- **Esperado:** validar quién envía. La clínica solo debería avisar a dueños vinculados con ella (el panel lo usa para "Avisar" vacunas vencidas); un dueño solo a sí mismo; lo demás por eventos internos.
- También faltan: borrar notificaciones (`DELETE` da 405), "marcar todas" y un campo `data` con `petId`/ruta (hoy la app deduce la mascota por el nombre en el texto). Los avisos `APPOINTMENT_*` no están en el enum de `type`.

### 1.6 Nombre y foto de otros usuarios (cuidadores)
`GET /api/user/profile/{otroId}` responde `403 "You can only access your own profile"`. La app ya no insiste (deja de pedirlo tras el primer 403), pero los cuidadores se ven con foto por defecto.
- **Esperado:** `GET /api/user/{id}/public` → `{ id, fullName, profileImageUrl }` (sin correo ni teléfono), permitido solo si comparten alguna mascota.

### 1.7 Calendar: `employeeName` trae el id del empleado
En `GET /veterinaries/{id}/availability`, `slots[].employeeName` viene con el id. La app no lo muestra.

### 1.8 Medical inestable (503)
Varias veces el 1 dic: `503 EXTERNAL_SERVICE_UNAVAILABLE` / "Medical pet service is currently unavailable" en `/weight`, `/pets/{id}/clinical-*` y el login del User service. Revisar arranque en frío, mínimo de instancias y tiempos de espera entre servicios.

### 1.9 IA
`/api/ai/*` enruta pero el servicio responde 503 (sin desplegar). El chat funciona pero sin servidor.

---

## 2. Pruebas que faltan (necesitan cuentas o entorno)

| # | Prueba | Qué se necesita |
|---|---|---|
| 1 | **Walk-in de punta a punta:** registrar una mascota sin app en el panel → enlace/QR → abrir `/claim/<token>` en la app → reclamar → la clínica sigue viéndola → el dueño revoca. Más las negativas (token usado, vencido, otro usuario). | Una cuenta de **clínica de prueba** activa y la `CLAIM_BASE_URL` (1.1). Guion en `docs/WALKIN_CONTRATO.md` §13. |
| 2 | **Peso (`/weight`):** registrar, ver tendencia, corregir. | Medical estable (1.8). `GET /weight` ya respondió 200. |
| 3 | **Correcciones del panel** (visitas, peso, vacunas, medicamentos, cirugías, laboratorio) y "Ver cambios". | Token de clínica con rol VETERINARIAN y una mascota compartida. La forma de la respuesta de `GET …/corrections` no está documentada: el panel la lee con tolerancia, hay que confirmarla. |
| 4 | **Avisar vacunas vencidas** del Inicio del panel: le debe llegar al dueño. | Clínica + dueño vinculado con una vacuna vencida (ver 1.5 si se restringe el envío). |
| 5 | **Pedir cita con Calendar en el celular** y que el panel la confirme. | El APK (sección 3). |
| 6 | **Rutas oficiales de Pets** (`/pets/me`, `/pets/shared/me`, `/pets/invitations/me`): la app ya las usa; verificar en el celular con datos reales. | Gateway estable. |

---

## 3. APK de prueba (celular) — qué falta decidir o hacer

Ya está en el repo: `capacitor.config.ts` (id `com.myanimalog.app`, `CapacitorHttp` activo para esquivar CORS), carpeta `android/` (permisos de cámara y ubicación) y `.github/workflows/apk.yml`. **Nada de esto se ha subido a GitHub ni compilado fuera de este PC** (aquí no hay Android SDK).

1. **Autorizar el push a `dev`** (o correr el workflow a mano): GitHub arma el APK en 5–8 minutos y queda en *Actions → la ejecución → Artifacts → `MyAnimaLog-debug-apk`*. Si el repo es privado, GitHub da 2.000 minutos gratis al mes.
2. **Primera ejecución:** si falla, lo más probable es la versión de Java/Gradle; el log dice cuál.
3. **Instalar:** pasar el APK al celular y aceptar "instalar apps de origen desconocido".

Lo que **no** va a funcionar en el APK de prueba, y está bien por ahora:
- **Login con Google:** el One Tap web no corre dentro de la app. Se entra con correo y contraseña. Para publicar hace falta un plugin nativo (`@capgo/capacitor-social-login`) y un cliente OAuth "Android" en Google Cloud con el SHA-1 de la llave de firma. Lo hace quien tenga acceso a esa cuenta de Google Cloud.
- **Mapa:** la key está restringida a `localhost:8100` y a Firebase Hosting. Agregar `https://localhost` a las referencias permitidas en Google Cloud (lo hace quien tenga acceso a esa cuenta).
- **Subir archivos** (fotos y documentos) con `CapacitorHttp`: probar; si falla, se ajusta.

Para **publicar** (más adelante): ícono y pantalla de carga (`npx @capacitor/assets generate` con un logo de 1024×1024), llave de firma (guardarla bien: sin ella no se puede actualizar la app), cuenta de Google Play (25 USD, una vez) y, si la cuenta es personal, **prueba cerrada con 12 testers durante 14 días** antes de producción. iOS necesita un Mac y 99 USD al año.

---

## 3b. Cosas de Android que solo se confirman en un teléfono (2 dic)

Se cambiaron en el código pero **no se pudieron probar aquí**; revisar en el APK de prueba:
1. **Barras del sistema:** los botones de Android (atrás, inicio) ya no deben quedar encima del menú de abajo. Si en algún teléfono (Android 15 o superior) siguen encimados, es el `windowOptOutEdgeToEdgeEnforcement` del tema (`android/app/src/main/res/values/styles.xml`).
2. **Letra del sistema:** con "Tamaño de fuente" grande en Ajustes, la app ya no debe agrandar el texto (se fija el zoom del WebView en 100 %; es una decisión: se pierde el aumento de letra por accesibilidad).
3. **Teclado:** al escribir en el login o el registro, comprobar que el campo no queda tapado.
4. **Sesión:** cerrar la app del todo y volver a abrirla: debe entrar directo al Inicio.
5. **Inglés:** un traductor de pantalla cubre toda la app con el diccionario `en-app.ts`; revisar en el celular qué textos siguen en español (mensajes de error del backend y respuestas de la IA no se traducen).

## 4. Decisiones del equipo (no son de código)

- **Push y despliegue:** los commits de móvil y panel están en `dev` local, sin subir a GitHub.
- **Interpretación jurídica:** la Ley 1581 (aviso al reclamar, retención de 90 días del contacto) y la 576 las debe revisar un asesor antes de operar con datos reales. El aviso que muestra la app es un borrador del equipo.
- **Datos de prueba** que quedaron en producción: mascota "QA Pruebita" y "luna" con alergia, desparasitación y notificaciones de prueba ("Prueba QA…"), cuentas de prueba con nombre y teléfono. Se pueden borrar cuando haya endpoint.

---

## 5. Informe de grado (observaciones del tutor)

El tutor tiene razón: el informe (`MyAnimaLog_Informe_Final.docx`) cambió la pregunta y los objetivos para **dejar para después** las entrevistas a clínicas, la prueba con usuarios y la validación de la IA, aunque la ciencia del diseño exige evaluar el artefacto. Lo que hay que recuperar, con una muestra pequeña pero real:

1. **Entrevistas** a 3–5 clínicas de Cartagena (no 8–12). Instrumento: Anexo C.
2. **Prueba de tareas con escala SUS**: 8–15 propietarios y 1 clínica, con el APK y el panel. Protocolo: Tablas 26 a 28.
3. **Validación de la IA**: 1–2 veterinarios califican el banco de 50 preguntas con la rúbrica del Anexo G.
4. **Redactar de nuevo** la pregunta ("¿en qué medida…?") y el objetivo 5 ("evaluar", no "dejar definido"); quitar del informe lo que promete y no se mide ("evalúa con indicadores medibles", "propietarios que participen en la validación").
5. **Inconsistencias a corregir**: la Tabla 1 marca el objetivo 3 como "Cumplido" pero la discusión dice que el versionado está "en ajuste" y los casos CP-01 a CP-16 se correrán "antes del piloto"; la Tabla 3 deja "reserva de citas por el propietario" fuera del MVP y la app ya lo hace.
