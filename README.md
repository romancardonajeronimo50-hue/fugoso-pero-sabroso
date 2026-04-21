# Fugoso pero Sabroso

Sitio web estático rediseñado para un **restaurante de comidas rápidas e italianas** con una propuesta visual más fuerte, cinematográfica y escalable.

## Creadores

- Jeronimo Román Cardona
- Juan Esteban Rendo Arroyave
- Juan Jose Villamil

## Qué se mejoró

- Se reemplazó por completo el enfoque anterior para llevarlo a una identidad gastronómica coherente.
- Se eliminaron los textos de práctica y tono de plantilla.
- Se integraron fotografías reales dentro del proyecto para que el comprimido quede más sólido y profesional.
- Se reorganizó el contenido visual con una composición más simétrica.
- Se dejó el menú desacoplado en `js/catalog.js` para facilitar cambios futuros.
- Se reforzó el formulario con validación clara y mensajes consistentes.
- Se corrigió la estructura documental para que las rutas internas sean coherentes.

## Tecnologías

- HTML5
- CSS3
- JavaScript ES Modules

## Estructura

```bash
fugoso-pero-sabroso/
├── index.html
├── README.md
├── css/
│   └── main.css
├── js/
│   ├── main.js
│   └── catalog.js
├── docs/
│   ├── guia-operativa.md
│   └── creditos-imagenes.md
└── assets/
    └── img/
        ├── brand/
        │   └── logo-fugoso.svg
        ├── hero/
        │   └── hero-bg.webp
        ├── menu/
        │   ├── burger-signature.webp
        │   ├── pasta-signature.webp
        │   └── pizza-signature.webp
        └── gallery/
            ├── burger-close.webp
            ├── feast.webp
            ├── pasta-close.webp
            ├── pizza-close.webp
            └── storefront.webp
```

## Cómo abrirlo

1. Descomprime la carpeta.
2. Abre `index.html` directamente en el navegador o usa una extensión como Live Server en VS Code.
3. Para editar platos, cambia `js/catalog.js`.
4. Para tocar diseño, trabaja en `css/main.css`.

## Escalabilidad recomendada

Si más adelante lo convierten en proyecto con backend, esta base ya está lista para evolucionar hacia:

- panel de pedidos;
- reservas persistentes;
- carrito;
- conexión con WhatsApp o correo;
- CMS o inventario;
- integración con pasarela de pago.

## Documentación adicional

- `docs/guia-operativa.md`: resumen técnico de cómo seguir mejorándolo.
- `docs/creditos-imagenes.md`: origen de las fotografías usadas.
