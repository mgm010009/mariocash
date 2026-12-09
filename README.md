# MarioCash

## 👉 [ABRIR MARIOCASH](https://mgm010009.github.io/mariocash/)

En el iPhone: toca el enlace de arriba → «Abrir en Safari» → Compartir → «Añadir a pantalla de inicio».

---

PWA de finanzas personales y planificación de lanzamiento. HTML + CSS + JavaScript puro, sin backend ni dependencias. Los datos se guardan en `localStorage` con la clave `finance_dashboard_v1`.

## Probar en local
```
node serve.js
```
Abre http://localhost:5173. También funciona abriendo `index.html` directamente (sin modo offline).

## Instalar en iPhone / Android
1. Sube la carpeta tal cual a cualquier hosting HTTPS estático (GitHub Pages, Netlify Drop, Vercel, Cloudflare Pages).
2. iPhone: abre la URL en Safari → Compartir → «Añadir a pantalla de inicio».
   Android: Chrome → menú ⋮ → «Instalar aplicación».

Los datos viven en cada dispositivo: usa **Exportar JSON / Importar JSON** para pasarlos de uno a otro.

## Archivos
- `index.html`: estructura y etiquetas PWA/iOS
- `styles.css`: sistema de diseño
- `app.js`: estado, vistas y simulador (fechas sin problemas de zona horaria)
- `plan.js`: cálculo de las metas (cuánto falta y cuánto ganar al día, semana y mes)
- `sw.js`: service worker (funciona sin conexión)
- `manifest.webmanifest`, `icons/`: instalación
