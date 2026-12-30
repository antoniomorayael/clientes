# Trama: app y portal para clientes de internet

Demo de un proveedor de internet ficticio. Reúne la app del cliente, su portal web y el panel con el que la empresa atiende reportes, visitas y cobros.

**[Abrir la demo](https://clientes-ten-opal.vercel.app)** · [Descargar el APK para Android](android/Trama.apk)

![App y portal del cliente, uno junto al otro](docs/portada.jpg)

## Pruébala en un minuto

1. Abre la demo y pulsa **Entrar**. Los datos de la clienta de ejemplo ya están escritos.
2. Elige **Empresa** y pulsa **Usar este acceso** para entrar al panel.
3. En el panel, suspende a Mariana Solís o respóndele un reporte: la app lo muestra al momento.

**Reiniciar** devuelve los datos de ejemplo. Cada visitante trabaja con su propia copia, guardada en su navegador.

| Acceso | Usuario | Contraseña |
|---|---|---|
| Cliente | `mariana@demo.example` | `demo1234` |
| Empresa | `admin@trama.example` | `admin1234` |

## Qué incluye

| Inicio | Red | Cine |
|---|---|---|
| ![Inicio con la factura y el estado del servicio](docs/inicio.jpg) | ![Mapa de dispositivos conectados y velocidad](docs/red.jpg) | ![Cartelera de películas y series](docs/cine.jpg) |

**Cliente**
- Registro con ID de servicio y teléfono, facturas, pago simulado y recibo en PDF.
- Mapa de dispositivos según su señal, prueba de velocidad y control parental.
- Reportes de fallas con conversación, visitas técnicas y avisos.
- Catálogo de cine y acceso a TV.

**Empresa**
- Lista de pendientes del día: reportes, visitas, cambios de plan y pagos vencidos.
- Respuesta de reportes y asignación de técnicos, con cupo por turno.
- Alta de clientes, facturas, cobro en sucursal, suspensión y anuncios.

![Panel de la empresa con los pendientes del día](docs/panel.jpg)

## Cómo está hecha

HTML, CSS y JavaScript sin frameworks, Node.js y SQLite. En Android, Java con WebView.

La lógica del cliente se escribe una sola vez, en [`servidor/nucleo.js`](servidor/nucleo.js), y funciona en tres entornos:

| Entorno | Base de datos | Sincronización |
|---|---|---|
| Servidor local | SQLite de Node.js | Server-Sent Events |
| Web pública | SQLite en WebAssembly, guardada en IndexedDB | BroadcastChannel |
| APK | SQLite del teléfono | No aplica: solo incluye la app del cliente |

En la web pública no hay servidor. [`web/navegador.js`](web/navegador.js) atiende las mismas rutas `/api` dentro del navegador y coordina las pestañas para que no se pierdan cambios.

## Ejecutarla en tu equipo

Necesitas [Node.js](https://nodejs.org) 22.13 o posterior. No hay dependencias que instalar.

```bash
git clone https://github.com/antoniomorayael/clientes.git
cd clientes
node servidor.js
```

Abre `http://localhost:4173`. Para generar la versión web pública en `web/salida`, ejecuta `node web/armar.js`.

El APK funciona en Android 10 o posterior y guarda sus propios datos en el teléfono.

## Límites de la demo

- La empresa, las personas y los datos son ficticios. No uses datos ni contraseñas reales.
- Los pagos, la prueba de velocidad, el escaneo de red y el video son simulados.
- En la web pública, dos personas en equipos distintos no ven los cambios de la otra.

## Componentes de terceros

[sql.js](https://github.com/sql-js/sql.js) ([licencia](web/sqljs/LICENCIA.txt)) y la tipografía Onest ([licencia](prototipo/fuentes/LICENCIA.txt)).
