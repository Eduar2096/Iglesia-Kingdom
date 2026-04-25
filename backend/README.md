# Backend Utilities

Esta carpeta centraliza artefactos de backend/Supabase que antes estaban en `frontend/`.

## Estructura

- `scripts/`: utilidades JS para pruebas, verificacion, RLS y tareas administrativas de Supabase.
- `sql/`: scripts SQL de arquitectura y ajustes.

## Nota importante

Estos scripts no forman parte del build de la app React.
Si algun script requiere variables de entorno o dependencias, ejecutalo considerando que el proyecto frontend esta en `../frontend`.
