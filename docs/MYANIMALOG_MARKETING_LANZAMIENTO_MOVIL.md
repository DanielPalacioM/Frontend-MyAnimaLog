# MyAnimaLog · Plan de marketing: lanzamiento móvil primero

Versión 1 · borrador para revisar después de febrero de 2027. Plan solo escrito: no hay ejecución todavía.
Reemplaza, para la fase del dueño, el enfoque de la guía anterior (que arrancaba por la veterinaria). La parte Vet se retoma en la sección 9.

---

## 1. Resumen en una página

- **Qué se lanza:** la app móvil del dueño, gratuita, con anuncios en algunas secciones y un pago para quitarlos. App lista; falta la prueba de seguridad, la prueba cerrada en Play y el registro de empresa y marca.
- **Dónde:** Cartagena de Indias primero, luego el resto de Colombia.
- **Idea central:** "Nunca más pierdas el carné de vacunas ni olvides una fecha, y compártelo con tu familia."
- **Por qué móvil primero:** cuando las veterinarias vean dueños usando la app, se interesan más en la parte Vet. Los dueños son la prueba social.
- **Doble uso:** todo lo que se mida sirve al marketing y a la tesis.
- **Fechas:** por hitos, no por calendario (sección 4).
- **Métrica guía:** mascotas con al menos una vacuna registrada y un recordatorio activo, y retención a 30 días (sección 7).

## 2. Punto de partida (qué sabemos y qué no)

**Lo que tenemos**
- Encuesta propia, 62 respuestas (aprox.). Hallazgos:
  - 61 de 62 consideran útil o muy útil una app que centralice la información de la mascota (31 "muy útil", 30 "útil").
  - 46 de 62 olvidan fechas "a veces" o "frecuentemente".
  - 25 guardan todo en documentos físicos y 13 no gestionan la información de ninguna forma.
  - 56 de 62 comparten el cuidado con otra persona.
  - Lo más importante de organizar: 35 "todo", 19 vacunas.
  - 37 tienen perro, 12 perro y gato, 11 solo gato; 34 tienen una mascota y 28 dos o más.
  - Respuestas abiertas: carné físico perdido, olvido de vacunas y desparasitaciones, querer recordatorios, acceder a la información fuera de casa.
- Entrevistas ya hechas (resultados en poder del equipo; incorporarlos aquí cuando se resuman).
- Producto terminado en lo funcional: perfil, vacunas, desparasitación, calendario, documentos, perfiles compartidos, mapa de veterinarias, IA, notificaciones.

**Límites que hay que declarar (importante para la tesis)**
- Muestra pequeña y por conveniencia; no se sabe cuántas respuestas son de Cartagena. Sirve para orientar el mensaje, no para estimar tamaño de mercado.
- No hay cifras propias de disponibilidad de Android en Colombia; se debe confirmar antes de decidir si iOS es prioridad.
- La app hoy no mide uso (sin analítica). Todo lo de la sección 7 depende de implementarla.
- Cifras públicas de hogares con mascotas en Colombia circulan en prensa (entre 60 y 70 %) pero no coinciden con las oficiales: usarlas solo como orden de magnitud y citar la fuente.

## 3. Decisiones por tomar antes de ejecutar

| # | Decisión | Por qué importa | Quién |
|---|---|---|---|
| 1 | Modelo de ingresos: anuncios + pago para quitarlos, o el freemium anterior (Premium IA, 5 mascotas gratis) | Los documentos anteriores usan el segundo. Cambia el mensaje, la política de privacidad y la ficha de Play | Equipo |
| 2 | Qué pantallas llevan anuncios | No poner anuncios en datos de salud, citas ni mensajes de la IA; la confianza es parte del posicionamiento | Equipo |
| 3 | Tipo de cuenta de Play: personal u organización | Una cuenta personal nueva exige prueba cerrada con 12 testers durante 14 días continuos antes de producción ([ayuda de Google](https://support.google.com/googleplay/android-developer/answer/14151465?hl=en)). Fuentes no oficiales dicen que las de organización están exentas pero piden D-U-N-S: confirmar con Google | Equipo + asesor legal |
| 4 | Matrícula de la empresa (Cámara de Comercio) y registro de la marca (SIC) | La marca debe estar protegida antes de invertir en difusión; también sirve para la cuenta de organización | Equipo + asesor legal |
| 5 | Horas por semana disponibles | Define cuántos canales se pueden sostener. Mientras no se defina, el plan asume poca disponibilidad: 1 canal principal y 2 de apoyo | Equipo |
| 6 | Si la política de términos y privacidad que se está redactando cubre anuncios, analítica y datos de mascotas y de usuarios | Es requisito de Play y de la Ley 1581 | Equipo + asesor legal |

## 4. Hitos (sin fechas fijas)

1. **H0 · Base legal y de medición:** empresa y marca en trámite, política de términos y privacidad publicada en una URL, analítica instalada con consentimiento, decisión de monetización cerrada.
2. **H1 · Seguridad:** pruebas de seguridad hechas y corregidas (previstas para enero).
3. **H2 · Prueba cerrada en Play:** mínimo 12 testers durante 14 días continuos si la cuenta es personal. Reclutar entre quienes respondieron la encuesta y las entrevistas, con margen extra de testers por si alguno se sale y se reinicia el conteo.
4. **H3 · Revisión de Play y publicación:** según fuentes no oficiales, hasta unos 7 días; el equipo estima máximo dos semanas.
5. **H4 · Lanzamiento suave en Cartagena:** primeras 4 a 6 semanas, sin promoción masiva.
6. **H5 · Ampliación:** resto de Colombia si la retención y el uso cumplen los umbrales de la sección 7.

Mientras se pasa por H0 a H3, ya se puede hacer la fase de preparación (sección 6, fase 0) sin esperar la publicación.

## 5. Público y mensajes

**Público principal:** dueños de perros y gatos en Cartagena, 20 a 45 años, que cuidan la mascota junto con familia, pareja o roomies.

**Segmentos**
- *El que ya perdió el carné* (el más fuerte según la encuesta): urgencia clara, mensaje de "todo en un lugar".
- *El que cuida en equipo* (56 de 62): "comparte la mascota con quien la cuida".
- *El que olvida fechas* (46 de 62): recordatorios de vacunas y desparasitación.
- *Dueño nuevo o con mascota recién adoptada:* guía de qué registrar y cuándo vacunar. No dar consejo veterinario: la app dice que la dosis sugerida la valida un veterinario.

**Mensaje central:** "Nunca más pierdas el carné de vacunas ni olvides una fecha, y compártelo con tu familia."

**Apoyos**
1. Todo el historial en tu bolsillo, también cuando no estás en casa.
2. Recordatorios que te avisan antes de que se venza.
3. Comparte la mascota con quien la cuida.
4. Hecho en Colombia, en español.

**No prometer:** diagnósticos, consejo médico, ni que la veterinaria ya usa la app mientras no sea cierto.

## 6. Estrategia por fases

### Fase 0 · Preparación (antes de publicar)
- Perfil de marca en Instagram y TikTok (una sola marca: la de la empresa), con enlace a lista de espera o a la prueba cerrada.
- Reclutar testers de la prueba cerrada (los 12 mínimos) y pedirles feedback; sus comentarios sirven de contenido y de evidencia para la tesis.
- Ficha de Play lista: capturas, descripción, política de privacidad, declaración de datos (Data safety) y de anuncios.
- Material base: 6 a 8 videos cortos de uso real (registrar una vacuna, compartir una mascota, recibir un recordatorio) y un guion de 30 segundos.

### Fase 1 · Lanzamiento suave en Cartagena
- Presencia en lugares donde ya están los dueños: veterinarias, tiendas de mascotas, parques, grupos locales de mascotas en Facebook y WhatsApp, jornadas de vacunación y adopción.
- Código QR a la ficha de Play en volantes y afiches (con permiso de cada lugar).
- Contenido en TikTok e Instagram con enfoque en problemas ("perdí el carné"), no en funciones.
- Pedir reseñas a los primeros usuarios que ya usaron la app una semana.

### Fase 2 · Prueba social
- Historias reales de dueños (con permiso por escrito y sin datos sensibles).
- Medir qué funciona (sección 7) y duplicar lo que da retención, no lo que da solo descargas.
- Preparar el puente a veterinarias: cuántos dueños ya declaran una veterinaria o la buscan en el mapa.

### Fase 3 · Ampliación
- Solo si se cumplen los umbrales (sección 7).
- Otras ciudades empezando por comunidades online; alianzas con veterinarias y tiendas que ya vieron dueños usándola.

## 7. Medición

**Qué hay que instalar:** analítica de uso (por ejemplo Firebase Analytics, ya usan Firebase) con consentimiento y política de privacidad, más los datos de Play Console. Sin esto no hay forma de saber si el plan funciona.

**Eventos mínimos:** registro, mascota creada, vacuna registrada, recordatorio activado, mascota compartida, apertura de la app a los días 1, 7 y 30, uso de la IA, anuncio visto o tocado y compra para quitar anuncios.

| Métrica | Para qué | Umbral para pasar a Fase 3 (a validar con datos reales) |
|---|---|---|
| Registros por semana | Alcance | Se define con la primera línea base |
| % que crea una mascota | Activación | Por definir con línea base |
| % de mascotas con ≥1 vacuna y un recordatorio activo | **Métrica guía** | Por definir con línea base |
| Retención a 30 días | Hábito | Por definir con línea base |
| % de mascotas compartidas | Efecto de red | Por definir con línea base |
| Reseñas y calificación | Confianza | Calificación alta y sin quejas repetidas |
| Ingreso por anuncios y % que paga para quitarlos | Viabilidad | Por definir |

No se ponen umbrales numéricos hoy porque no hay datos propios; se fijan después de las 4 a 6 semanas del lanzamiento suave.

## 8. Contenido y canales

**Canales (según uso en Colombia, DataReportal 2025):** TikTok e Instagram son los principales; WhatsApp para comunidad y atención; Facebook para grupos locales de mascotas.

**Pilares de contenido**
1. **Problema real:** "¿Dónde está el carné de tu perro?" Humor y escenas cotidianas.
2. **Cómo se usa:** videos cortos de 20 a 40 segundos con pantalla real.
3. **Cuidado en equipo:** familias y parejas compartiendo la mascota.
4. **Fechas y recordatorios:** calendario de vacunas y desparasitación en general, con aviso de consultar al veterinario.
5. **Comunidad:** fotos de mascotas de usuarios, con permiso.
6. **Detrás de cámaras:** equipo, proyecto de grado, avance (genera cercanía en Cartagena).

**Ritmo mínimo (poca disponibilidad):** 2 publicaciones por semana en un canal principal y 1 en uno de apoyo; subirlo cuando se defina el tiempo semanal.

**Cuidado con los anuncios dentro de la app:** no mostrarlos junto a datos de salud; comunicar con claridad que quitarlos es opcional.

## 9. Puente hacia las veterinarias

- Mientras se hace el lanzamiento, la investigación con veterinarias sigue (entrevistas y guion ya existentes en la guía anterior).
- La evidencia que se lleva a la clínica: número de dueños activos en Cartagena, cuántos tienen vacunas registradas, cuántos buscan veterinarias en el mapa.
- No hacer promoción masiva a clínicas hasta que el flujo completo (código QR, compartir mascota, clínica registrada, cita) funcione de punta a punta, como decía la guía anterior.
- El panel de la clínica es una web aparte; este plan no lo cubre más allá del puente.

## 10. Investigación y tesis

- La encuesta, las entrevistas y la analítica anónima del lanzamiento suave son la evidencia de la tesis.
- Documentar desde ahora: fecha, método, tamaño de la muestra y límites de cada instrumento.
- Respuestas individuales de la encuesta y de las entrevistas no se publican ni se copian en documentos de marketing; solo cifras agregadas y citas anonimizadas con permiso.

## 11. Riesgos

| Riesgo | Mitigación |
|---|---|
| Rechazo o demora en Play por falta de política, declaraciones o testers | Política publicada antes de H2, Data safety y declaración de anuncios revisadas, testers extra |
| Contradicción entre anuncios y confianza | Sin anuncios en pantallas de salud; opción clara de quitarlos |
| Poca disponibilidad semanal | Un canal principal, material grabado en bloques |
| Muestra pequeña de la encuesta | Declararlo y repetir la medición con la analítica |
| Marca sin proteger | Registro en la SIC antes de invertir en difusión |
| Fallos en el teléfono real (barras del sistema, zoom de texto, teclado, sesión) | Probar el APK en un teléfono antes de la prueba cerrada |
| Dependencias de backend pendientes (IA sin desplegar, resumen clínico en 404, aviso de reclamo) | No anunciarlas hasta que funcionen |

## 12. Próximos pasos inmediatos

1. Cerrar la decisión de monetización (sección 3, #1 y #2).
2. Terminar y publicar la política de términos y privacidad en una URL, cubriendo anuncios, analítica y datos de mascotas.
3. Decidir el tipo de cuenta de Play y empezar el trámite de empresa y marca.
4. Instalar analítica con consentimiento.
5. Definir horas por semana y escoger el canal principal.
6. Resumir los resultados de las entrevistas en una página y sumarlos a la sección 2.
7. Probar el APK en un teléfono.

---

*Fuentes: encuesta propia (agregados); [ayuda oficial de Google Play](https://support.google.com/googleplay/android-developer/answer/14151465?hl=en); DataReportal 2025 (uso de redes en Colombia); prensa colombiana sobre hogares con mascotas (sin coincidencia con cifras oficiales).*
