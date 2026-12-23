# Prompts reales usados en el desarrollo

Extractos textuales de los pedidos que hice a Claude Code durante las sesiones del 21 y 22/12/2026, tomados del registro de sesión local de Claude Code
(archivo `.jsonl` de la sesión, fuera del repositorio). Solo se retocó lo siguiente: se quitaron las etiquetas de pegado y se reemplazaron dos correos personales por una descripción.
Los pedidos de planificación del 20/12 (arquitectura, identidad, catálogo, testing) se hicieron en una sesión anterior de la que **no conservo el texto original**: de ellos solo existe el resumen de la [bitácora](../bitacora-ia.md) (entradas 1 a 5).
Los números de la última columna remiten a las filas de la tabla del README.

Nota de lectura: varios prompts llevan el encabezado «CHAT DESTINO: PMC — HENRY M5»; son texto que pegué en Claude Code tal como figura aquí.

## Integración real de Firebase

*2026-12-21 21:05:20 (UTC) · fila(s) 5 de la tabla del README*

> PROYECTO: TERCER MANDO — HENRY M5
> CHAT DESTINO: PMC — HENRY M5
>
> Firebase ya está preparado:
>
> - ID del proyecto: tercer-mando.
> - Plan: Spark gratuito.
> - Aplicación web: tercer-mando-web.
> - Authentication: email/password y Google habilitados.
> - Firestore: edición Standard, base (default), región southamerica-east1 (São Paulo), modo producción.
>
> Vercel ya tiene autorización para acceder al repositorio original de GitHub, pero todavía no se creó el proyecto ni se desplegó.
>
> Avanzar con la integración real de Firebase. Guiarme para configurar las variables de entorno necesarias de forma segura, desplegar las reglas e índices, cargar los 121 productos y verificar la autenticación y la persistencia de datos.
>
> No generar gastos, no modificar otros proyectos, no exponer credenciales y no incluir a Claude como coautor.
>
> Por el momento, limitar el alcance a Firebase. AWS S3 y Vercel se configurarán posteriormente.

## Roles, aislamiento de permisos y política de contraseñas

*2026-12-21 21:40:47 (UTC) · fila(s) 5 de la tabla del README*

> PROYECTO: TERCER MANDO — HENRY M5
> CHAT DESTINO: PMC — HENRY M5
>
> El propietario verificó exitosamente:
>
> - Inicio de sesión con Google.
> - Registro mediante correo y contraseña.
> - Visualización del catálogo.
> - Agregar productos al carrito.
> - Finalización de una compra simulada.
>
> Asignar el rol administrador a la cuenta:
> [correo del administrador]
>
> Mantener exclusivamente como customer a:
> [correo del cliente de prueba]
>
> Verificar el aislamiento de permisos entre ambas cuentas.
>
> Corregir la política de contraseñas para exigir un mínimo de 6 caracteres, una mayúscula y un símbolo, aplicando validación en Firebase y en el frontend. Guiar al propietario si es necesario modificar la configuración desde Firebase Console.
>
> Registrar para la posterior etapa de mejoras visuales:
>
> - Toast de confirmación al agregar productos al carrito.
> - Rediseño del perfil de usuario.
> - Mejora visual del detalle, confirmación y seguimiento de compras.
> - Verificación del formato de fechas y horarios para Argentina.
> - Revisión integral de la calidad visual del frontend.
>
> No iniciar todavía el rediseño general. Primero terminar las integraciones de Firebase, AWS S3 y Vercel.
>
> Mantener las restricciones arquitectónicas, el presupuesto de US$ 0 y la prohibición de incluir a Claude como coautor.

## Identidad visual dinámica (login y catálogo)

*2026-12-21 22:12:27 (UTC) · fila(s) 7 de la tabla del README*

> PROYECTO: Tercer Mando — Proyecto Final M5 Henry
> TAREA: Integración de identidad visual dinámica.
>
> Utilizar el arnés PMC y su orquestador.
>
> OBJETIVO
>
> Mejorar visualmente la pantalla de ingreso y el catálogo
> mediante las 14 imágenes originales que ya están guardadas
> en el proyecto.
>
> 1. IMÁGENES DISPONIBLES
>
> Buscar en src/assets y sus subcarpetas las siguientes
> imágenes, verificando sus nombres y extensiones reales:
>
> - login gamer
> - todas
> - teclados
> - mouse
> - auriculares
> - monitores
> - placas-de-video
> - procesadores
> - memorias-ram
> - sillas
> - gabinetes
> - joysticks
> - almacenamiento
> - accesorios
>
> No generar imágenes nuevas ni reemplazar las aprobadas.
>
> 2. PANTALLA DE INGRESO
>
> - Utilizar la imagen login gamer como fondo de pantalla
>   completa.
> - Mantener el formulario centrado en el espacio libre.
> - Aplicar glassmorphism, transparencias y bordes redondeados.
> - Incorporar el icono oficial de Google.
> - Mantener los botones principales naranjas.
> - Aplicar glow y elevación suave en los botones al hacer hover.
> - Garantizar contraste y legibilidad.
> - Adaptar correctamente a dispositivos móviles.
> - No modificar la lógica de autenticación.
>
> 3. CATÁLOGO DINÁMICO
>
> Cada categoría seleccionada debe mostrar su imagen
> correspondiente automáticamente.
>
> La opción Todas las categorías debe mostrar la imagen
> con el jugador de PlayStation y el jugador de PC.
>
> Al seleccionar una categoría específica, debe aparecer
> su imagen correspondiente sin recargar la página.
>
> - Las imágenes deben ocupar los márgenes laterales.
> - El centro debe permanecer reservado para los productos,
>   título, buscador y filtros.
> - No reducir el ancho actual de la grilla.
> - No tapar los productos con imágenes o textos.
> - Mantener el fondo fijo durante el desplazamiento.
> - Incorporar una transición suave entre categorías.
> - Respetar las proporciones originales de las imágenes.
> - No duplicar los textos verticales incluidos en ellas.
> - En pantallas pequeñas, ocultar los fondos laterales
>   cuando no exista espacio suficiente.
> - Respetar prefers-reduced-motion.
>
> 4. ARQUITECTURA
>
> - Crear una solución reutilizable y escalable.
> - Centralizar la relación entre categorías e imágenes.
> - Separar la presentación visual de la lógica del catálogo.
> - Evitar condicionales repetitivos.
> - Utilizar TypeScript correctamente tipado.
> - No duplicar código.
> - Procurar un máximo de 150 líneas por archivo.
> - Límite absoluto de 180 líneas por archivo de código.
>
> 5. RENDIMIENTO
>
> - Optimizar las imágenes a WebP manteniendo su calidad.
> - Conservar las imágenes originales.
> - Evitar descargar las 13 imágenes simultáneamente.
> - Cargar únicamente las imágenes necesarias.
> - Evitar parpadeos durante el cambio de categoría.
> - Implementar un fondo de respaldo si una imagen no carga.
>
> 6. RESTRICCIONES
>
> - No modificar Firebase.
> - No modificar reglas de seguridad.
> - No modificar autenticación, roles ni permisos.
> - No modificar carrito, checkout ni órdenes.
> - No modificar Firestore ni los 121 productos.
> - No modificar otras pantallas.
> - No incorporar dependencias innecesarias.
> - No generar costos adicionales.
> - No incluir a Claude ni otros agentes como coautores
>   de los commits.
> - Mantener la bitácora de utilización de IA.
>
> 7. CRITERIOS DE ACEPTACIÓN
>
> - Las 14 imágenes están correctamente integradas.
> - Las 12 categorías muestran su fondo correspondiente.
> - Todas las categorías muestra el fondo general.
> - Los filtros, búsqueda, ordenamiento y paginación funcionan.
> - El ingreso con correo y Google sigue funcionando.
> - Diseño responsive comprobado.
> - Sin errores de consola.
> - Tests, lint, typecheck y build en verde.
> - Verificación visual mediante navegador real.
> - No realizar el commit hasta mi aprobación visual.
>
> Entregar un informe final de implementación, archivos
> modificados, pruebas ejecutadas y posibles limitaciones.

## Integración real de AWS S3

*2026-12-21 23:22:57 (UTC) · fila(s) 6 de la tabla del README*

> PROYECTO: Tercer Mando — Henry M5
> TAREA: Integración real de AWS S3
>
> Ejecutá esta tarea utilizando PMC.
>
> Infraestructura ya configurada:
> - Bucket: tercer-mando-pmc-productos
> - Región: us-east-2
> - Usuario IAM: tercer-mando-s3
> - Política: TercerMando-S3-Access
> - Credenciales completadas en .env.local.
> - Bucket privado, ACL deshabilitadas y acceso público bloqueado.
> - Plan gratuito de AWS y alerta de gastos configurada.
>
> OBJETIVO
>
> Completar la integración de AWS S3 de forma autónoma,
> sin que tenga que subir ninguna imagen manualmente.
>
> 1. AUDITORÍA PREVIA
> - Revisar la implementación existente de S3.
> - Verificar los nombres de las variables de entorno.
> - Comprobar la conexión real con AWS.
> - Verificar que las credenciales estén ignoradas por Git.
> - No imprimir ni exponer ningún secreto.
> - Preservar los cambios visuales existentes.
>
> 2. MIGRACIÓN DE IMÁGENES
> - Identificar las imágenes de los 121 productos actuales.
> - Verificar la correspondencia entre imágenes y productos.
> - Optimizar las imágenes cuando sea conveniente.
> - Preparar un script reutilizable e idempotente.
> - Ejecutar una simulación previa y validar el inventario.
> - Subir automáticamente las imágenes al bucket S3 real.
> - Verificar cada archivo antes de actualizar Firestore.
> - Actualizar únicamente las referencias de imágenes.
> - No duplicar productos ni modificar precios, stock o categorías.
> - Conservar los archivos originales y créditos fotográficos.
> - Permitir reanudar la carga ante fallos parciales.
>
> 3. PANEL DE ADMINISTRACIÓN
> - Conectar la creación y edición de productos con S3 real.
> - Permitir seleccionar una imagen desde la computadora.
> - Incorporar una vista previa y progreso de carga.
> - Validar formato, tamaño y contenido de los archivos.
> - Mostrar mensajes claros de éxito y error.
> - Verificar el rol administrador desde el servidor.
> - Mantener el bucket privado.
> - No persistir URLs firmadas que puedan vencer.
> - Implementar acceso seguro a imágenes mediante el servidor
>   o URLs de lectura firmadas generadas cuando se necesiten.
>
> 4. SEGURIDAD
> - Mantener las credenciales exclusivamente del lado servidor.
> - No utilizar el prefijo VITE_ para secretos de AWS.
> - No ampliar permisos IAM ni habilitar acceso público.
> - No eliminar objetos de S3.
> - No utilizar credenciales root.
> - Mantener el aislamiento de permisos entre admin y customer.
>
> 5. VERIFICACIÓN
> - Comprobar los 121 productos y sus imágenes.
> - Verificar las 12 categorías.
> - Probar la creación y edición de productos.
> - Comprobar que un customer no pueda subir imágenes.
> - Ejecutar tests, lint, typecheck y build.
> - Realizar pruebas visuales en navegador.
> - Verificar que no existan regresiones funcionales.
>
> 6. DOCUMENTACIÓN
> - Actualizar README y bitácora de IA.
> - Documentar la arquitectura de integración con S3.
> - Explicar las variables necesarias para Vercel.
> - Documentar cualquier limitación pendiente.
>
> RESTRICCIONES
> - Objetivo de gasto adicional: USD 0.
> - No actualizar ningún servicio a un plan pago.
> - No contratar servicios adicionales.
> - Priorizar archivos de hasta 150 líneas, máximo 180.
> - Respetar SRP, TypeScript y la arquitectura existente.
> - No modificar innecesariamente el frontend.
> - No realizar commits, push ni despliegues en Vercel todavía.
> - No incorporar atribuciones de coautoría de Claude.
>
> Ejecutá autónomamente todo lo que esté dentro de este alcance.
> Si encontrás un bloqueo de permisos, seguridad o presupuesto,
> informalo antes de ampliar el alcance.
>
> Al terminar, entregá un informe con resultados comprobables,
> cantidad de imágenes migradas, pruebas realizadas,
> archivos modificados y pendientes reales.

## Correcciones de producción: imágenes y fondos

*2026-12-22 11:43:51 (UTC) · fila(s) 7 y 8 de la tabla del README*

> PROYECTO: Tercer Mando — Henry M5
> TAREA: Correcciones de producción
>
> Utilizá PMC para diagnosticar y corregir los siguientes
> problemas detectados en:
>
> https://proyecto-m5-paul-corrales.vercel.app/
>
> 1. IMÁGENES DEL CATÁLOGO
> - Diagnosticar por qué aparece "Sin imagen".
> - Revisar /api/image, Vercel Functions, variables de entorno,
>   referencias de Firestore y URLs firmadas de AWS S3.
> - Identificar la causa real antes de modificar código.
> - Verificar las imágenes de los 121 productos.
> - Mantener el bucket privado.
> - No volver a subir imágenes innecesariamente.
>
> 2. IMÁGENES DE FONDO
> - Corregir el desplazamiento de los fondos.
> - Respetar las imágenes originales aprobadas.
> - Evitar que el header oculte las letras superiores.
> - Evitar que las tarjetas tapen los textos laterales.
> - Mantener centrado el contenido principal.
> - Revisar login, las 13 vistas del catálogo, carrito,
>   favoritos, checkout, mis compras y perfil.
>
> 3. RESPONSIVE
> - Verificar resoluciones de 1920, 1840, 1440, 1366,
>   1280, 1024, 768 y 390 px.
> - Adaptar los fondos al espacio realmente disponible.
> - Evitar recortes de letras y desbordes horizontales.
> - Mantener la legibilidad y funcionalidad.
>
> 4. QA
> - Comparar localhost con producción.
> - Utilizar qa-browser para las comprobaciones visuales.
> - Ejecutar tests, lint, typecheck y build.
> - Entregar evidencias de antes y después.
>
> RESTRICCIONES
> - No generar gastos adicionales.
> - No exponer credenciales.
> - No ampliar permisos IAM.
> - No modificar la lógica de negocio innecesariamente.
> - Máximo 180 líneas por archivo.
> - No realizar commit ni push hasta mi aprobación.
> - Sin coautoría de Claude.

## Solución oficial de Vercel para ERR_REQUIRE_ESM

*2026-12-22 12:45:19 (UTC) · fila(s) 7 de la tabla del README*

> Apruebo las correcciones visuales y responsive.
>
> Antes de commitear, revisá la solución oficial de Vercel:
>
> https://vercel.com/docs/functions/runtimes/node-js/advanced-node-configuration
>
> Vercel permite habilitar require(esm) mediante:
>
> NODE_OPTIONS=--experimental-require-module
>
> Evaluá esta alternativa para mantener firebase-admin 14,
> jwks-rsa 4 y jose 6 en sus versiones compatibles y soportadas.
>
> jose 4 llegó al fin de su soporte el 30/04/2026.
> No quiero introducir dependencias sin mantenimiento.
>
> Si la alternativa funciona:
>
> - Eliminá el override de jose 4.
> - Conservá todas las correcciones visuales.
> - Adaptá los tests de regresión.
> - Ejecutá tests, lint, typecheck, build y npm audit.
> - Configurá la variable en Vercel, preservando las existentes.
> - Realizá commits semánticos a mi nombre, sin coautoría.
> - Ejecutá git push origin main.
> - Verificá el despliegue automático.
> - Comprobá las cinco funciones API en producción.
> - Verificá las 121 imágenes y los permisos admin/customer.
> - Confirmá que la verificación de tokens continúa funcionando.
>
> No generes gastos adicionales ni modifiques IAM.
>
> Si la solución oficial no funciona, informá el bloqueo
> antes de recurrir a dependencias sin soporte.

## Mejoras finales de UX y formularios

*2026-12-22 13:25:33 (UTC) · fila(s) 9, 10 y 11 de la tabla del README*

> PROYECTO: Tercer Mando
> TAREA: Mejoras finales de UX y correcciones de formularios
>
> Utilizá PMC y preservá toda la funcionalidad existente.
>
> 1. CORRECCIÓN DE STOCK Y PRECIO
> - Permitir borrar completamente el valor mientras se edita.
> - Evitar valores como 01.
> - Convertir a número únicamente al validar y guardar.
> - Permitir stock 0.
> - Rechazar stock negativo, decimal o vacío.
> - Validar correctamente el precio.
> - Usar teclados numéricos apropiados en móvil.
> - Aplicar en creación y edición de productos.
>
> 2. NOTIFICACIONES
> - Implementar un sistema reutilizable de toast notifications.
> - Mostrar confirmación al agregar productos al carrito.
> - Mostrar confirmación al quitar productos del carrito.
> - Mostrar confirmación al agregar o quitar favoritos.
> - Mostrar errores de stock insuficiente.
> - Informar el nombre del producto.
> - Permitir cerrar manualmente la notificación.
> - Desaparición automática aproximadamente a los 3 segundos.
> - Animaciones suaves y estética gamer.
> - Accesibilidad mediante aria-live.
> - Mostrar éxito únicamente cuando la operación sea exitosa.
> - Evitar acumulación excesiva de notificaciones.
>
> 3. HEADER RESPONSIVE
> - NO implementar menú hamburguesa.
> - Conservar las opciones de navegación visibles.
> - Incorporar un ícono de carrito con contador dinámico.
> - Mejorar la distribución de los enlaces en celulares.
> - Reducir la altura innecesaria del header.
> - Conservar la estética y los colores existentes.
>
> 4. MODAL DE CONFIRMACIÓN DE COMPRA
> Antes de generar una orden, mostrar un modal con:
> - Título: Revisá tu compra.
> - Nombre del comprador.
> - Todos los datos de envío ingresados.
> - Productos con imagen, nombre, cantidad y precio.
> - Total de la compra.
> - Aviso de compra de demostración.
> - Botón Modificar mis datos.
> - Botón Confirmar compra.
> - Botón de cierre.
>
> Al modificar los datos, conservar todos los campos
> completados anteriormente.
>
> La orden solo debe generarse al confirmar el modal.
>
> Evitar envíos duplicados mediante bloqueo del botón
> durante el procesamiento y preservar las garantías
> de consistencia del servidor.
>
> Si ocurre un error, conservar el carrito y mostrar
> un mensaje claro.
>
> Garantizar accesibilidad del modal, manejo del foco,
> tecla Escape y adaptación a dispositivos móviles.
>
> 5. CONFIRMACIÓN POSTERIOR
> - Mostrar una notificación de compra registrada.
> - Mostrar número de orden, fecha, total y estado.
> - Ofrecer acceso al detalle de compra.
> - Ofrecer volver al catálogo.
> - No simular un pago aprobado cuando sigue pendiente.
>
> 6. QA
> - Agregar tests de regresión.
> - Probar todos los estados en emuladores.
> - Verificar diseño desktop y móvil.
> - Ejecutar lint, typecheck, tests, build y npm audit.
> - Actualizar la bitácora de IA.
>
> RESTRICCIONES
> - No modificar Firebase, AWS ni IAM innecesariamente.
> - No generar gastos adicionales.
> - No modificar los fondos gamer aprobados.
> - Priorizar archivos de hasta 150 líneas, máximo 180.
> - Respetar SRP y la arquitectura actual.
> - No realizar commit, push ni deploy hasta mi aprobación.
> - Sin coautoría de Claude.

## Revisión previa a publicar: confirmación de compra

*2026-12-22 13:57:18 (UTC) · fila(s) 10 de la tabla del README*

> Apruebo las mejoras implementadas.
>
> Antes de publicar:
>
> 1. Verificá visualmente el modal y la confirmación
>    de compra en escritorio.
>
> 2. Revisá el estado de carga de la confirmación.
>    Si falla la consulta, mostrar un mensaje claro
>    y permitir reintentar sin generar otra orden.
>
> 3. Verificá que un doble clic o un reintento
>    no duplique compras ni descuentos de stock.
>
> 4. Ejecutá los controles finales.
>
> Si todo es correcto:
> - Realizá commits semánticos separados por tema.
> - Utilizá exclusivamente mi identidad de Git.
> - Sin coautoría de Claude.
> - Verificá que no se publiquen credenciales.
> - Ejecutá git push origin main.
> - Supervisá el despliegue automático de Vercel.
> - Informá los resultados y cualquier limitación pendiente.
>
> No generes gastos adicionales.

## Componente de carga de imágenes

*2026-12-22 18:23:10 (UTC) · fila(s) 12 de la tabla del README*

> Mejorar el componente de carga de imágenes del panel
> de administración de Tercer Mando.
>
> Actualmente el selector de archivos funciona, pero
> no se distingue visualmente como un botón.
>
> Implementar:
> - Área de carga con borde discontinuo.
> - Botón naranja "Subir imagen" con ícono.
> - Soporte para arrastrar y soltar archivos.
> - Vista previa de la imagen.
> - Indicador de carga.
> - Confirmación de subida exitosa.
> - Botón "Cambiar imagen".
> - Mensajes de error claros.
> - Hover con iluminación y elevación suave.
> - Adaptación a escritorio y celular.
> - Accesibilidad mediante teclado.
>
> Mantener los formatos permitidos y el límite de 2 MB.
> Aplicar tanto en creación como en edición de productos.
>
> No modificar la integración con AWS S3 ni los permisos,
> porque su funcionamiento ya fue comprobado en producción.
>
> Agregar tests y ejecutar los controles de calidad.
>
> No realizar commit ni push hasta mi aprobación.
> CONTROLES ADICIONALES
>
> - Permitir volver a seleccionar el mismo archivo si falla la carga.
> - Conservar la imagen anterior si falla su reemplazo.
> - Deshabilitar Guardar producto mientras se sube una imagen.
> - Evitar cargas duplicadas.
> - Mantener el límite de 180 líneas por archivo.
> - Investigar la inestabilidad detectada anteriormente en los tests.
> - Verificar el nombre correcto de las cinco rutas API.
> - Actualizar la documentación y la bitácora de IA.
> - No realizar commit, push ni deploy hasta mi aprobación.

## Protección de AWS real durante las pruebas

*2026-12-22 19:07:59 (UTC) · fila(s) 13 de la tabla del README*

> Apruebo el nuevo componente de carga de imágenes.
>
> Antes de realizar los commits y el push:
>
> 1. Garantizá que las pruebas con emuladores no puedan
>    realizar escrituras en AWS S3 real.
>
> 2. Implementá una protección explícita para los
>    entornos de pruebas, sin afectar producción.
>
> 3. Investigá la inicialización de Vitest, el archivo
>    setup y la carga de los matchers de Testing Library.
>
> 4. No ocultes fallos, deshabilites tests ni aumentes
>    tiempos de espera sin justificación técnica.
>
> 5. Ejecutá tres corridas completas consecutivas,
>    guardando los resultados.
>
> 6. No elimines el objeto de prueba de S3.
>
> Si los controles son satisfactorios:
> - Realizá commits semánticos separados por tema.
> - Utilizá exclusivamente mi identidad de Git.
> - Sin coautoría de Claude.
> - Verificá que no se publiquen secretos.
> - Hacé push a main.
> - Supervisá el despliegue automático de Vercel.
>
> Si persiste alguna inestabilidad, informala antes
> de publicar.
>
> No generes gastos adicionales.

## Auditoría final y corrección de la subida

*2026-12-22 23:14:01 (UTC) · fila(s) 14 de la tabla del README*

> # TERCER MANDO — AUDITORÍA FINAL, CORRECCIONES Y DOCUMENTACIÓN DE ENTREGA
>
> ## 1. Contexto y objetivo
>
> Proyecto Integrador del Módulo 5 de Henry Full Stack Developer.
>
> - Proyecto: Tercer Mando.
> - Autor: Paúl Matías Corrales.
> - Repositorio: https://github.com/Paul-M-Corrales/ProyectoM5_PaulCorrales
> - Producción: https://proyecto-m5-paul-corrales.vercel.app/
> - Commit de referencia: `a54a6ad`.
> - Fecha de entrega: 04/01/2027.
>
> El proyecto funciona en producción y su propietario aprobó el diseño y los flujos comerciales principales.
>
> El objetivo de esta intervención es cerrar completamente la etapa de desarrollo, corregir las diferencias con la consigna oficial, verificar la calidad técnica y preparar una documentación profesional para la entrega y posterior defensa académica.
>
> Continuar utilizando PMC Harness y Claude Code como metodología de trabajo.
>
> ## 2. Reglas obligatorias
>
> - Preservar el diseño visual aprobado.
> - No agregar funcionalidades innecesarias.
> - No modificar fondos, tipografías, colores ni distribución sin una justificación funcional.
> - Mantener la arquitectura modular y la separación de responsabilidades.
> - Mantener TypeScript estricto.
> - Preferir archivos de hasta 150 líneas, con un máximo de 180 para el código de aplicación.
> - Presupuesto adicional: USD 0.
> - No exponer credenciales ni secretos.
> - No realizar escrituras de prueba en producción.
> - No borrar objetos de S3.
> - No tocar otros proyectos.
> - No realizar commits, push ni deploy hasta recibir aprobación del propietario.
> - Los futuros commits deberán ser semánticos, con la identidad Git del propietario y sin coautorías automáticas de Claude.
> - Documentar honestamente el uso de IA, sin ocultar su intervención.
>
> ## 3. Corregir el flujo de subida de imágenes a AWS S3
>
> La presentación oficial de Henry exige la subida de imágenes mediante presigned URLs generadas por Vercel Serverless Functions.
>
> La implementación actual recibe el archivo en `/api/upload` y ejecuta PutObject directamente desde el servidor. Las URLs prefirmadas se utilizan para la lectura, pero no para la subida.
>
> Corregir esta diferencia para cumplir literalmente con la consigna.
>
> Consultar la documentación oficial de AWS antes de implementar la solución.
>
> El flujo deberá contemplar:
>
> 1. El administrador selecciona o arrastra una imagen.
> 2. El frontend realiza una validación inicial.
> 3. Una función serverless verifica el token de Firebase y el rol administrativo.
> 4. El servidor genera una clave única y una autorización de subida prefirmada de corta duración.
> 5. El navegador sube el archivo directamente a S3.
> 6. El servidor verifica el objeto subido antes de permitir su utilización definitiva.
> 7. Firestore conserva una referencia estable, no una URL temporal vencible.
>
> Mantener obligatoriamente:
>
> - Bucket privado.
> - Bloqueo del acceso público.
> - Permisos mínimos de IAM.
> - Validación efectiva del contenido del archivo.
> - Formatos JPG, PNG y WebP.
> - Tamaño máximo de 2 MB, aplicado efectivamente y no solamente mediante una validación del navegador.
> - Protección contra sobrescrituras y reutilización indebida de autorizaciones.
> - Vista previa.
> - Barra de progreso.
> - Drag and drop.
> - Botones Subir imagen y Cambiar imagen.
> - Mensajes de éxito y error.
> - Bloqueo del guardado durante la subida.
> - Compatibilidad con las imágenes existentes.
> - Protección contra el uso de AWS real durante tests y emulaciones.
>
> Evaluar las alternativas de presigned PUT y presigned POST, justificando la elección y garantizando las restricciones de tamaño, contenido y autorización.
>
> Si se requieren cambios de CORS o IAM, presentar la configuración exacta y solicitar autorización antes de modificar AWS.
>
> No volver a migrar las 121 imágenes originales.
>
> Agregar pruebas automatizadas de seguridad, permisos y regresión.
>
> [... se omite el resto del pedido (secciones 4 a 10), que figura completo en la sesión ...]
