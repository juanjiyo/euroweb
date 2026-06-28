# EuroBots — Landing de Bots IRC

Web de solicitud de bots IRC profesionales para redes ChatHispano. Permite a fundadores de canales pedir servicios automatizados: noticias, juegos, fútbol y contenido multimedia.

## Servicios

| Bot | Función |
|-----|---------|
| **EuroNoticias** | Noticias en tiempo real categorizadas |
| **EuroJuegos** | Trivia, dados, sistema de puntos y rankings |
| **EuroFutbol** | Resultados en vivo, estadísticas y clasificaciones |
| **EuroTube** | Búsqueda y compartición de contenido de YouTube |

## Stack

- **Next.js 14.2** (App Router)
- **Tailwind CSS** + **Radix UI** + **Framer Motion**
- **MongoDB** (backend)
- **react-hook-form** + **zod** (validación de formularios)

## Comandos

```bash
# Instalar dependencias
yarn install

# Desarrollo (hot reload)
yarn dev

# Producción
yarn build
yarn start

# Exponer con túnel público (ngrok)
ngrok http 3000
```

## Variables de entorno (`.env`)

```env
MONGO_URL=mongodb://localhost:27017
DB_NAME=your_database_name
NEXT_PUBLIC_BASE_URL=https://tu-dominio.com
CORS_ORIGINS=*
```

## Estructura

```
app/
├── layout.js    # Layout principal + metadata
├── page.js      # Landing completa (single page)
└── globals.css  # Estilos globales
```

## Requisitos para solicitar un bot

1. Cumplir la normativa de ChatHispano
2. Ser fundador o sucesor del canal (no administradores)
3. Canal con al menos 3 días registrado y 8 usuarios
4. Media de al menos 5 usuarios activos
5. No disponer de Win-Stats en el canal

## Licencia

Privado — Uso exclusivo del proyecto EuroBots.
