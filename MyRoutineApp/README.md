
# MyRoutineApp - Laboratorio 3

## Información general

- Estudiante: Anthony David Dubón Sarmiento
- Clase: Programación Móvil
- Laboratorio: PUT y DELETE con Supabase
- Rama: laboratorio-3-put-delete

## Tecnologías utilizadas

- React Native
- Expo SDK 57
- TypeScript
- Supabase
- React Navigation

## Configuración del proyecto

1. Ejecutar npm ci.
2. Crear un archivo .env tomando como referencia .env.example.
3. Configurar las variables de conexión de Supabase.
4. Ejecutar npx expo start.

## Funcionalidades implementadas

- Conexión con una base de datos en Supabase.
- Consulta de entrenamientos mediante su ID.
- Visualización de los datos y ejercicios registrados.
- Eliminación de entrenamientos con confirmación.
- Pantalla de edición con datos precargados.
- Validación de campos obligatorios y duración.
- Actualización de entrenamientos en Supabase.
- Actualización automática del listado y detalle.
- Traducciones en español e inglés.
- Manejo de estados de carga y errores.

## Pruebas realizadas

- Consulta de diferentes entrenamientos.
- Validación de campos incorrectos.
- Edición y actualización de registros.
- Cancelación de una eliminación.
- Eliminación definitiva de registros.
- Verificación de los cambios en Supabase.

Las pruebas se realizaron mediante Expo Web.

## Seguridad

El archivo .env se encuentra excluido del repositorio.
La base de datos utiliza permisos abiertos únicamente
para fines académicos y de prueba.
