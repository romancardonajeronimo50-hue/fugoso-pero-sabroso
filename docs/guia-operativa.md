# Guía operativa de mejora

## 1. Menú

Todo el contenido del menú está centralizado en `js/catalog.js`.
Cada objeto del arreglo representa un plato o experiencia.

Campos principales:

- `title`
- `category`
- `categoryLabel`
- `price`
- `prep`
- `flavor`
- `label`
- `image`
- `description`
- `ingredients`
- `tags`

## 2. Diseño visual

El estilo principal vive en `css/main.css`.

Bloques clave:

- hero cinematográfico;
- tarjetas del menú;
- galería;
- reservas;
- modal de detalle.

## 3. Qué quedó mejor internamente

- El render del menú ya no depende de HTML repetido manualmente.
- Las imágenes quedaron locales dentro del proyecto.
- El formulario tiene validación explícita por campo.
- El modal reutiliza la información del menú sin duplicar contenido.
- La interfaz usa clases más organizadas y con intención semántica.

## 4. Próximos pasos recomendados

1. Conectar el formulario con EmailJS, Formspree o backend propio.
2. Agregar integración real para pedidos por WhatsApp.
3. Pasar el catálogo a JSON o a una API si el menú crece mucho.
4. Añadir estado de horario, disponibilidad y promociones.
5. Crear versión admin para cambiar platos sin editar código.
