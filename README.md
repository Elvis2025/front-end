# client-manager-react

Front-end en React (Vite + TypeScript) para:
- Crear/obtener/editar/eliminar clientes
- Agregar N direcciones por cliente con un dropdown tipo “accordion” y botón **＋ Agregar**
- Consumir tus endpoints:
  - GET /api/clients
  - POST /api/clients
  - GET /api/addresses/countries
  - GET /api/addresses/states
  - POST /api/addresses/saveaddress (batch)
  - POST /api/addresses/saveclientaddress (batch)
  - GET /api/addresses/clientAddresses

> ⚠️ Editar y eliminar clientes requieren endpoints **PUT/DELETE** que no me pasaste.
> El front los asume como:
> - PUT /api/clients/{id}
> - DELETE /api/clients/{id}
> Si tus rutas son otras, ajusta `src/lib/endpoints.ts`.

## Requisitos
- Node 18+

## Instalación
```bash
npm i
cp .env.example .env
npm run dev
```

## Ajustar URL base de API
En `.env`:
```env
VITE_API_BASE_URL=http://localhost:8080
```

## UX/UI
- Lista principal de clientes + acciones rápidas
- Panel de direcciones (lectura) con stateName/countryName
- Modal para crear/editar, con dropdown para direcciones en batch
