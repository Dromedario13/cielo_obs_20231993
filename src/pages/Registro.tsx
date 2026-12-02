import { useState } from 'react';
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonContent, IonItem, IonInput,
  IonTextarea, IonSelect, IonSelectOption, IonButton, IonIcon, IonToast, IonText,
} from '@ionic/react';
import { camera, mic, stop, locate, save } from 'ionicons/icons';
import { initDB, insertObservacion } from '../services/db';
import { tomarFoto, obtenerUbicacion, iniciarGrabacion, detenerGrabacion } from '../services/media';

const CATEGORIAS = ['Fenómeno atmosférico', 'Astronomía', 'Aves', 'Aeronave/Objeto artificial', 'Otro'];
const CONDICIONES = ['Despejado', 'Parcialmente nublado', 'Nublado', 'Bruma', 'Lluvia ligera'];

// Fecha y hora local en formato YYYY-MM-DDTHH:mm
function ahoraLocal(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

const Registro: React.FC = () => {
  const [titulo, setTitulo] = useState('');
  const [fechaHora, setFechaHora] = useState(ahoraLocal());
  const [lat, setLat] = useState<number | null>(null);
  const [lng, setLng] = useState<number | null>(null);
  const [ubicacionTexto, setUbicacionTexto] = useState('');
  const [duracion, setDuracion] = useState('');
  const [unidad, setUnidad] = useState<'seg' | 'min'>('seg');
  const [categoria, setCategoria] = useState('');
  const [condiciones, setCondiciones] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [fotoPath, setFotoPath] = useState<string | null>(null);
  const [fotoPreview, setFotoPreview] = useState<string | null>(null);
  const [audioPath, setAudioPath] = useState<string | null>(null);
  const [grabando, setGrabando] = useState(false);
  const [mensaje, setMensaje] = useState('');

  // Deja el formulario limpio para una nueva observación
  const limpiar = () => {
    setTitulo(''); setFechaHora(ahoraLocal()); setLat(null); setLng(null);
    setUbicacionTexto(''); setDuracion(''); setUnidad('seg'); setCategoria('');
    setCondiciones(''); setDescripcion(''); setFotoPath(null); setFotoPreview(null);
    setAudioPath(null);
  };

  const capturarGPS = async () => {
    setMensaje('Obteniendo ubicación...');
    const pos = await obtenerUbicacion();
    if (pos) {
      setLat(pos.lat);
      setLng(pos.lng);
      setMensaje('Ubicación GPS capturada');
    } else {
      setMensaje('Sin GPS: escribe la ubicación como texto');
    }
  };

  const agregarFoto = async () => {
    const f = await tomarFoto();
    if (f) {
      setFotoPath(f.path);
      setFotoPreview(f.dataUrl);
    }
  };

  const alternarGrabacion = async () => {
    if (!grabando) {
      const ok = await iniciarGrabacion();
      if (ok) setGrabando(true);
      else setMensaje('No se pudo iniciar la grabación (revisa el permiso del micrófono)');
    } else {
      const path = await detenerGrabacion();
      setGrabando(false);
      if (path) {
        setAudioPath(path);
        setMensaje('Nota de voz guardada');
      } else {
        setMensaje('No se pudo guardar la nota de voz');
      }
    }
  };

  const guardar = async () => {
    if (!titulo.trim() || !categoria || !condiciones || !descripcion.trim()) {
      setMensaje('Completa título, categoría, condiciones y descripción');
      return;
    }
    if (grabando) {
      setMensaje('Detén la grabación antes de guardar');
      return;
    }
    const d = parseFloat(duracion);
    const duracionSeg = isNaN(d) ? null : Math.round(unidad === 'min' ? d * 60 : d);
    try {
      await initDB();
      await insertObservacion({
        titulo: titulo.trim(),
        fecha_hora: fechaHora,
        lat,
        lng,
        ubicacion_texto: ubicacionTexto.trim() || null,
        duracion_seg: duracionSeg,
        categoria,
        condiciones_cielo: condiciones,
        descripcion: descripcion.trim(),
        foto_path: fotoPath,
        audio_path: audioPath,
      });
      limpiar();
      setMensaje('Observación guardada');
    } catch {
      setMensaje('Error al guardar la observación');
    }
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Nueva observación</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent className="ion-padding">
        <IonItem>
          <IonInput label="Título" labelPlacement="floating" placeholder="Ej.: Halo solar"
            value={titulo} onIonInput={(e) => setTitulo(e.detail.value ?? '')} />
        </IonItem>
        <IonItem>
          <IonInput label="Fecha y hora" labelPlacement="stacked" type="datetime-local"
            value={fechaHora} onIonInput={(e) => setFechaHora(e.detail.value ?? '')} />
        </IonItem>
        <IonItem>
          <IonSelect label="Categoría" labelPlacement="floating" value={categoria}
            onIonChange={(e) => setCategoria(e.detail.value)}>
            {CATEGORIAS.map((c) => <IonSelectOption key={c} value={c}>{c}</IonSelectOption>)}
          </IonSelect>
        </IonItem>
        <IonItem>
          <IonSelect label="Condiciones del cielo" labelPlacement="floating" value={condiciones}
            onIonChange={(e) => setCondiciones(e.detail.value)}>
            {CONDICIONES.map((c) => <IonSelectOption key={c} value={c}>{c}</IonSelectOption>)}
          </IonSelect>
        </IonItem>
        <IonItem>
          <IonInput label="Duración estimada" labelPlacement="floating" type="number" inputmode="decimal"
            value={duracion} onIonInput={(e) => setDuracion(e.detail.value ?? '')} />
          <IonSelect aria-label="Unidad" value={unidad} onIonChange={(e) => setUnidad(e.detail.value)}>
            <IonSelectOption value="seg">segundos</IonSelectOption>
            <IonSelectOption value="min">minutos</IonSelectOption>
          </IonSelect>
        </IonItem>
        <IonItem>
          <IonTextarea label="Descripción" labelPlacement="floating" autoGrow rows={3}
            placeholder="Qué viste, dirección (N/S/E/O) y altura aproximada"
            value={descripcion} onIonInput={(e) => setDescripcion(e.detail.value ?? '')} />
        </IonItem>

        <IonItem>
          <IonInput label="Ubicación (sector/municipio/provincia)" labelPlacement="floating"
            value={ubicacionTexto} onIonInput={(e) => setUbicacionTexto(e.detail.value ?? '')} />
        </IonItem>
        <IonButton expand="block" fill="outline" onClick={capturarGPS}>
          <IonIcon slot="start" icon={locate} /> Capturar GPS
        </IonButton>
        {lat !== null && lng !== null && (
          <IonText color="medium"><p>GPS: {lat.toFixed(5)}, {lng.toFixed(5)}</p></IonText>
        )}

        <IonButton expand="block" fill="outline" onClick={agregarFoto}>
          <IonIcon slot="start" icon={camera} /> {fotoPath ? 'Cambiar foto' : 'Agregar foto'}
        </IonButton>
        {fotoPreview && (
          <img src={fotoPreview} alt="Vista previa" style={{ width: '100%', borderRadius: 8, marginTop: 8 }} />
        )}

        <IonButton expand="block" fill="outline" color={grabando ? 'danger' : 'primary'} onClick={alternarGrabacion}>
          <IonIcon slot="start" icon={grabando ? stop : mic} />
          {grabando ? 'Detener grabación' : audioPath ? 'Regrabar nota de voz' : 'Grabar nota de voz'}
        </IonButton>
        {audioPath && !grabando && (
          <IonText color="success"><p>Nota de voz lista</p></IonText>
        )}

        <IonButton expand="block" onClick={guardar} style={{ marginTop: 16 }}>
          <IonIcon slot="start" icon={save} /> Guardar observación
        </IonButton>

        <IonToast isOpen={!!mensaje} message={mensaje} duration={2200} onDidDismiss={() => setMensaje('')} />
      </IonContent>
    </IonPage>
  );
};

export default Registro;
