# Pruebas manuales en producción

Guía para verificar a mano, en `https://proyecto-m5-paul-corrales.vercel.app`, lo que las pruebas automáticas no cubren: la subida de imágenes desde el navegador y el recorrido completo de compra.
**Estas pruebas escriben datos reales** (objetos en S3, una orden, stock). Cada una indica qué deja y cómo revertirlo desde la propia aplicación; la aplicación no borra objetos de S3.

## A. Subida de imágenes (cuenta administradora)

Conviene editar el producto de prueba que ya existe (**Quantum 650**, categoría Auriculares) en lugar de crear uno nuevo.

1. Ingresá con la cuenta admin → **Admin → Productos** → editar *Quantum 650*.
2. Abrí las herramientas del navegador (F12) → pestaña **Network** (Red) y **Console**.
3. **Subida correcta:** hacé clic en *Cambiar imagen* (o arrastrá un JPG, PNG o WebP de menos de 2 MB).
   - Debe verse la vista previa y el progreso; mientras sube, **Guardar** queda deshabilitado.
   - En Network: una petición `POST /api/upload` (200), un `POST` a `tercer-mando-pmc-productos.s3.us-east-2.amazonaws.com` (**204**) y un `POST /api/upload-confirm` (200).
   - Si el POST a S3 falla con un error de CORS en la consola, el CORS del bucket no está aplicado o no coincide con el dominio.
4. Guardá. Abrí el catálogo y el detalle: la imagen nueva debe mostrarse. En Network, la imagen se pide a `/api/image?key=products%2F<uuid>.<ext>` (clave definitiva, **sin** `uploads/`).
5. **Rechazos esperados** (no suben nada a S3): un archivo de más de 2 MB → «La imagen debe pesar hasta 2 MB.»; un GIF, SVG o PDF → mensaje de formato no permitido; renombrar un `.txt` como `.png` → debe rechazarse.
6. **Reemplazo fallido:** cortá la conexión (Network → *Offline*) y probá subir otra: debe mostrarse el error y **conservar la imagen anterior**.
7. Volver a elegir el mismo archivo después de un error debe permitir reintentar.

Qué queda: un objeto por cada subida válida en `products/uploads/` y su copia en `products/`. Para volver a la foto anterior, subí de nuevo la imagen original desde la aplicación (no hay borrado en S3 por diseño).

## B. Recorrido completo de compra (cuenta cliente)

Elegí un producto barato con stock suficiente y anotá su stock inicial.

1. Sin sesión, agregá el producto al carrito: debe aparecer el aviso y subir el contador.
2. Ingresá con la cuenta cliente: el carrito del invitado se fusiona con el de la cuenta.
3. En **Carrito**, cambiá la cantidad (no debe superar el stock ni 10) y presioná *Finalizar compra*.
4. En **Checkout** completá el envío y presioná *Revisar compra*: se abre el modal «Revisá tu compra» con comprador, envío, productos y total. «Modificar mis datos» vuelve al formulario sin perder lo escrito.
5. Confirmá. Debe aparecer «Compra registrada» con número de orden, total y estado **pendiente**, y el carrito debe quedar vacío. Hacer doble clic en *Confirmar* no debe crear dos órdenes.
6. En **Mis compras** debe verse la orden; abrí su detalle.
7. Volvé a abrir el producto **y el catálogo, sin recargar la página**: el stock debe haber bajado exactamente lo comprado en los dos lugares (tras una compra de 1 unidad con stock 2 debe leerse «Queda 1»; si era la última unidad, «Sin stock» con el botón deshabilitado).
8. Con la cuenta admin, en **Admin → Órdenes**: pasá la orden a *En proceso*. Para revertir la prueba, **cancelá** la orden: el stock vuelve al valor inicial.
9. Opcional: con una orden completada, dejá una reseña (1 a 5) en el producto; solo debe permitirse una por producto.

Qué queda: una orden (cancelada si la revertís) y su historial. Nada de esto toca imágenes ni S3.

## Qué anotar si algo falla

El paso, la hora aproximada, el mensaje en pantalla y, si podés, la petición en rojo de la pestaña Network (sin copiar tokens ni cabeceras `Authorization`).
