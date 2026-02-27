# Integración con n8n Webhooks

Este Dashboard está diseñado para consumir la información de operaciones y pagos digitales desde n8n de manera 100% serverless sin un Backend intermedio.

## Diagrama de Flujo (Frontend a n8n)
1. Usuario se loguea usando Google OAuth 2.0 en el dashboard.
2. Dashboard recibe un `access_token` de Google.
3. Dashboard hace peticiones `fetch()` a los `Webhooks` de n8n incluyendo `Authorization: Bearer <token>`.
4. En n8n, puedes recibir el token en la cabecera, pasarlo por la API de Google (u otra lógica) para asegurar que el request es fidedigno o sacar el `email`.
5. n8n consulta la Base de Datos o Google Sheets ("BDVentas" filtrando por el usuario).
6. n8n devuelve el Response JSON validado al Dashboard.

## Configuración

En el proyecto del frontend (React + Vite), copia el archivo `.env.example` a `.env` y ajusta las variables:
```env
VITE_GOOGLE_CLIENT_ID=tu_cliente_de_google.apps.googleusercontent.com
VITE_N8N_WEBHOOK_URL=https://tu-n8n.cloud/webhook
```

## Endpoints en n8n
Debes tener dos nodos `Webhook` configurados en tu n8n con los siguientes paths:

### 1. GET `/datos-dashboard`
- **Method:** `GET`
- **Path:** `/datos-dashboard` o equivalente dependiente de tu config de proxy
- **Query / Header Auth:** Captura `token` de los Query Params o Headers para procesar Google API (opcional param validation).

### 2. POST `/aprobar-pago`
- **Method:** `POST`
- **Path:** `/aprobar-pago`
- **Body:**
```json
{
  "operacionId": "string",
  "accion": "aprobar"
}
```

*Importante: Configura n8n para responder con cabeceras CORS correctas (Access-Control-Allow-Origin: *) si haces peticiones desde otro dominio.*
