# Gestor de Pagos y Finanzas Personales 📱💰

Una aplicación móvil moderna, rápida y completamente offline para gestionar tus finanzas personales, controlar tus gastos y llevar un seguimiento detallado de tus compras en cuotas.

Construida con **React Native**, **Expo (SDK 57)**, **Expo Router** y **SQLite** nativo.

## ✨ Características Principales

* **Dashboard Interactivo:** Visualiza al instante tu saldo, total de ingresos, gastos del mes y un desglose gráfico de en qué categorías estás gastando tu dinero.
* **Alertas Inteligentes:** Si tienes deudas pendientes por pagar en tus cuotas, el sistema te mostrará una alerta sutil en la pantalla principal.
* **Gestor de Transacciones:** Registra fácilmente tus ingresos y gastos categorizados (Sueldo, Comida, Transporte, Ocio, Computador, etc.).
* **Control Avanzado de Cuotas:** 
  * Añade compras financiadas indicando el número de cuotas, el día de vencimiento y el mes de inicio.
  * Modifica cualquier aspecto de tus cuotas en cualquier momento.
  * Lleva un control visual mediante una barra de progreso que te muestra cuántas cuotas has pagado y cuántas faltan.
  * Fechas de próximo pago auto-calculadas inteligentemente.
* **Eliminación Segura:** Mantén pulsada cualquier transacción o tarjeta para eliminar el registro de tu base de datos de manera limpia.
* **Diseño UI/UX Premium:** Interfaz minimalista, fluida, y con un elegante modo oscuro optimizado para no cansar la vista.
* **100% Offline y Seguro:** Toda tu información financiera se almacena de forma persistente y local en tu dispositivo gracias a la base de datos nativa SQLite. Sin servidores de terceros.

## 🛠️ Tecnologías Usadas

* [React Native](https://reactnative.dev/)
* [Expo](https://expo.dev/) (SDK 57)
* Expo Router (Navegación basada en archivos)
* Expo SQLite (Persistencia de base de datos nativa)
* Zustand (Manejo de estado global ligero)
* Lucide React Native (Iconografía)

## 🚀 Instalación y Uso Local

Asegúrate de tener Node.js instalado en tu sistema.

1. **Clona el repositorio:**
   ```bash
   git clone https://github.com/tu-usuario/app_movil_pagos.git
   cd app_movil_pagos
   ```

2. **Instala las dependencias:**
   ```bash
   npm install
   ```

3. **Inicia el servidor de desarrollo:**
   ```bash
   npx expo start
   ```

4. **Prueba la aplicación:**
   - Descarga la aplicación **Expo Go** en tu dispositivo iOS o Android.
   - Escanea el código QR que aparece en tu terminal.
   - ¡Listo! La base de datos SQLite se inicializará automáticamente.

## 📁 Estructura del Proyecto

* `/src/app/` - Pantallas y navegación usando Expo Router.
* `/src/components/` - Componentes de UI reutilizables (Tarjetas, Botones, Gráficos).
* `/src/db/` - Lógica y esquemas de la base de datos SQLite (`operations.ts`, `database.ts`).
* `/src/store/` - Estado global con Zustand.
* `/src/constants/` - Definición de temas, paleta de colores oscuros, etc.

## 📝 Licencia
Este proyecto es de uso libre y personal.
