import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { Geolocation } from '@capacitor/geolocation';
import { VoiceRecorder } from 'capacitor-voice-recorder';
import { MEDIA_DIR } from './db';

// Guarda un archivo en base64 dentro de la carpeta privada de la app y devuelve su ruta relativa
async function guardarBase64(base64: string, nombre: string): Promise<string> {
  const path = `${MEDIA_DIR}/${nombre}`;
  await Filesystem.writeFile({
    path,
    data: base64,
    directory: Directory.Data,
    recursive: true,
  });
  return path;
}

// Lee un archivo guardado y lo devuelve como data URL (para mostrar imagen o reproducir audio)
export async function leerDataUrl(path: string, mime: string): Promise<string | null> {
  try {
    const r = await Filesystem.readFile({ path, directory: Directory.Data });
    const data = typeof r.data === 'string' ? r.data : '';
    return data ? `data:${mime};base64,${data}` : null;
  } catch {
    return null;
  }
}

// Toma una foto (cámara o galería) y la guarda localmente
export async function tomarFoto(): Promise<{ path: string; dataUrl: string } | null> {
  try {
    const foto = await Camera.getPhoto({
      quality: 70,
      width: 1280,
      resultType: CameraResultType.Base64,
      source: CameraSource.Prompt,
    });
    if (!foto.base64String) return null;
    const path = await guardarBase64(foto.base64String, `foto_${Date.now()}.jpg`);
    return { path, dataUrl: `data:image/jpeg;base64,${foto.base64String}` };
  } catch {
    // El usuario canceló o no dio permiso
    return null;
  }
}

// Obtiene la ubicación GPS actual
export async function obtenerUbicacion(): Promise<{ lat: number; lng: number } | null> {
  try {
    const pos = await Geolocation.getCurrentPosition({
      enableHighAccuracy: true,
      timeout: 15000,
    });
    return { lat: pos.coords.latitude, lng: pos.coords.longitude };
  } catch {
    return null;
  }
}

// Inicia la grabación de la nota de voz (devuelve false si no hay permiso)
export async function iniciarGrabacion(): Promise<boolean> {
  try {
    const permiso = await VoiceRecorder.requestAudioRecordingPermission();
    if (!permiso.value) return false;
    await VoiceRecorder.startRecording();
    return true;
  } catch {
    return false;
  }
}

// Detiene la grabación y guarda el audio localmente
export async function detenerGrabacion(): Promise<string | null> {
  try {
    const r = await VoiceRecorder.stopRecording();
    const base64 = r.value.recordDataBase64;
    if (!base64) return null;
    return await guardarBase64(base64, `audio_${Date.now()}.aac`);
  } catch {
    return null;
  }
}
