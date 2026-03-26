# Meta 3.3 - Frontend (Tareas Seguras)

Este es el frontend de la aplicación de gestión de tareas desarrollado para la Meta 3.3. Implementa autenticación basada en JWT (Cookies HTTP-Only) y protección CSRF.

## Características
- Autenticación con cookies seguras.
- Protección contra CSRF mediante headers personalizados.
- Interfaz minimalista y funcional.

## Credenciales de Acceso
Para las pruebas, utiliza los siguientes datos:
- **Email**: `usuario@ejemplo.com`
- **Password**: `cualquier_cosa` (está mockeado en el backend)
- **API Key** (se envía en el login): `mi_api_key_secreta_12345`

## Ejecución
1. Instalar dependencias: `npm install`
2. Iniciar servidor de desarrollo: `npm run dev`
