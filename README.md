# Un deseo para tu 2027 · D8 Creative

Edición Navidad 2026, independiente de la versión original. Next.js 16, React 19 y Framer Motion.

## Ejecutar
`npm ci` y `npm run dev`. Producción: `npm run build` / `npm start`.

- Página pública: `/`, desbloqueo el 25/12/2026 a las 00:00 de Argentina (UTC-3).
- Enlace personalizado: `/?para=Rayitos%20y%20Colores`.
- Vista previa inmediata del flujo: `/?para=David&preview=1`. La vista previa usa almacenamiento separado y no escribe en Firebase.
- Toda la pantalla es el sobre: al tocar el sello, las piezas se retiran sin deformarse y se reproduce directamente uno de los cuatro videos, seleccionado al azar. También se elige un deseo aleatorio y se conserva por destinatario en el navegador. Después del deseo, Órbita D8 es un arcade espacial original de 45 segundos, con disparo automático, tres escudos, control táctil y por teclado, y récord local. El mismo navegador conserva su elección por destinatario. Los cuatro MOV originales se conservan; la nueva edición usa copias MP4 H.264 comprimidas a 720 px de ancho, sin pista de audio, y sus PNG originales. La animación puede saltarse.
- La tarjeta PNG se genera localmente; compartir imagen usa Web Share cuando el dispositivo lo admite, o descarga la imagen. WhatsApp comparte el texto y el enlace genérico, sin incluir el nombre privado.
- Firebase es opcional: si se configuran las variables NEXT_PUBLIC_FIREBASE originales y las reglas permiten el acceso anónimo, se guarda la última elección en el campo `deseo2027` de `usuarios/{uid}` sin sobrescribir la edición anterior. En caso de error el flujo continúa con almacenamiento local. No se guarda el nombre del destinatario en Firebase. No hay sincronización entre dispositivos.
- Para volver a probar la selección en la vista previa, usar otro valor de `para` o borrar el almacenamiento local.

## Publicación
Importar esta rama en un despliegue de prueba en Vercel. Configurar NEXT_PUBLIC_SITE_URL con la URL pública final para la imagen al compartir, si corresponde. No sustituir el despliegue de 2025 sin revisar la nueva experiencia. La fecha, colecciones y deseos se editan en `lib/deseos2027.js`.
