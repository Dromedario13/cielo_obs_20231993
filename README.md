# cielo_obs_20231993 - Observaciones del Cielo

App móvil (Android) para registrar, sin conexión, fenómenos y eventos visibles en el cielo de República Dominicana.
Tarea 9 y 10 - ITLA.

Autor: Daury De La Cruz Ubiera - Matrícula 2023-1993

## Descarga e instalación

APK: https://github.com/Dromedario13/cielo_obs_20231993/releases/download/v1.0/cielo_obs_20231993.apk

1. Abrir el enlace (o escanear el QR del PDF) desde el teléfono Android.
2. Descargar el APK y abrirlo.
3. Permitir "instalar apps de orígenes desconocidos" si el teléfono lo solicita.
4. Al usar la app, aceptar los permisos de cámara, ubicación y micrófono.

## Funciones

- Registro de observaciones: título, fecha y hora, GPS opcional (o ubicación en texto), duración, categoría, condiciones del cielo, descripción, foto y nota de voz opcionales.
- Listado con filtros por fecha, categoría y lugar.
- Detalle con todos los datos, foto, reproducción de la nota de voz y mapa básico (offline) o texto de ubicación.
- Acerca de: foto, nombre y apellido, matrícula y frase motivadora.
- Botón "Borrar Todo": elimina observaciones, perfil, fotos y audios del dispositivo.
- Funciona 100% sin internet. Todo se guarda en una base de datos SQLite local y en el almacenamiento privado de la app.
- Tema astronómico con paleta de noche (modo oscuro) y de día (modo claro). El ícono muestra el nombre de la app y la matrícula.

## Tecnologías y versiones

- Ionic React + Capacitor 9 (Vite, TypeScript)
- SQLite: @capacitor-community/sqlite 8.1.1
- Plugins: @capacitor/camera 9.0.0, @capacitor/geolocation 9.0.0, @capacitor/filesystem 9.0.0, capacitor-voice-recorder 7.0.6
- Node 24.15.0, JDK 21, Gradle 9.8.2

## Estructura del código

    src/services/db.ts       Base de datos SQLite (tablas observacion y perfil, filtros, Borrar Todo)
    src/services/media.ts    Foto, GPS, nota de voz y lectura de archivos locales
    src/pages/Registro.tsx   Formulario de nueva observación
    src/pages/Listado.tsx    Listado con filtros
    src/pages/Detalle.tsx    Detalle de una observación
    src/pages/Acerca.tsx     Perfil del observador y Borrar Todo
    src/components/MapaBasico.tsx   Mapa offline en SVG
    src/theme/variables.css  Paleta noche/día

## Compilar desde el código

    npm install
    npm run build
    npx cap sync android
    cd android
    gradlew.bat assembleDebug

El APK queda en android/app/build/outputs/apk/debug/app-debug.apk.

Nota: con Gradle 9, el plugin capacitor-voice-recorder requiere cambiar 'proguard-android.txt' por 'proguard-android-optimize.txt' en node_modules/capacitor-voice-recorder/android/build.gradle antes de compilar.