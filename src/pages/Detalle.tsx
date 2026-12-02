import { useEffect, useState } from 'react';
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonButton, IonIcon,
  IonList, IonItem, IonLabel, IonAlert, IonText,
} from '@ionic/react';
import { arrowBack, trash } from 'ionicons/icons';
import { initDB, getObservacion, deleteObservacion, Observacion } from '../services/db';
import { leerDataUrl } from '../services/media';
import { Filesystem, Directory } from '@capacitor/filesystem';
import MapaBasico from '../components/MapaBasico';

interface Props {
  id: number;
  onVolver: () => void;
}

// Formatea la duración guardada en segundos
function formatoDuracion(seg: number | null): string {
  if (seg === null) return 'No indicada';
  if (seg >= 60 && seg % 60 === 0) return `${seg / 60} min`;
  return `${seg} s`;
}

const Detalle: React.FC<Props> = ({ id, onVolver }) => {
  const [obs, setObs] = useState<Observacion | null>(null);
  const [foto, setFoto] = useState<string | null>(null);
  const [audio, setAudio] = useState<string | null>(null);
  const [confirmar, setConfirmar] = useState(false);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        await initDB();
        const o = await getObservacion(id);
        setObs(o);
        if (o?.foto_path) setFoto(await leerDataUrl(o.foto_path, 'image/jpeg'));
        if (o?.audio_path) setAudio(await leerDataUrl(o.audio_path, 'audio/aac'));
      } finally {
        setCargando(false);
      }
    })();
  }, [id]);

  // Elimina la observación y sus archivos
  const eliminar = async () => {
    if (obs?.foto_path) {
      try { await Filesystem.deleteFile({ path: obs.foto_path, directory: Directory.Data }); } catch { /* ya no existe */ }
    }
    if (obs?.audio_path) {
      try { await Filesystem.deleteFile({ path: obs.audio_path, directory: Directory.Data }); } catch { /* ya no existe */ }
    }
    await deleteObservacion(id);
    onVolver();
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonButtons slot="start">
            <IonButton onClick={onVolver}><IonIcon slot="icon-only" icon={arrowBack} /></IonButton>
          </IonButtons>
          <IonTitle>Detalle</IonTitle>
          <IonButtons slot="end">
            <IonButton color="danger" onClick={() => setConfirmar(true)}>
              <IonIcon slot="icon-only" icon={trash} />
            </IonButton>
          </IonButtons>
        </IonToolbar>
      </IonHeader>
      <IonContent className="ion-padding">
        {!cargando && !obs && <IonText color="medium"><p>No se encontró la observación.</p></IonText>}
        {obs && (
          <>
            <h2>{obs.titulo}</h2>
            <IonList>
              <IonItem><IonLabel><p>Fecha y hora</p><h3>{obs.fecha_hora.replace('T', ' ')}</h3></IonLabel></IonItem>
              <IonItem><IonLabel><p>Categoría</p><h3>{obs.categoria}</h3></IonLabel></IonItem>
              <IonItem><IonLabel><p>Condiciones del cielo</p><h3>{obs.condiciones_cielo}</h3></IonLabel></IonItem>
              <IonItem><IonLabel><p>Duración estimada</p><h3>{formatoDuracion(obs.duracion_seg)}</h3></IonLabel></IonItem>
              <IonItem>
                <IonLabel className="ion-text-wrap"><p>Descripción</p><h3>{obs.descripcion}</h3></IonLabel>
              </IonItem>
            </IonList>

            {foto && (
              <img src={foto} alt="Foto de la observación" style={{ width: '100%', borderRadius: 8, marginTop: 12 }} />
            )}

            {audio && (
              <div style={{ marginTop: 12 }}>
                <IonText color="medium"><p>Nota de voz</p></IonText>
                <audio controls src={audio} style={{ width: '100%' }} />
              </div>
            )}

            <MapaBasico lat={obs.lat} lng={obs.lng} ubicacionTexto={obs.ubicacion_texto} />
          </>
        )}

        <IonAlert
          isOpen={confirmar}
          header="Eliminar observación"
          message="Esta acción no se puede deshacer."
          buttons={[
            { text: 'Cancelar', role: 'cancel', handler: () => setConfirmar(false) },
            { text: 'Eliminar', role: 'destructive', handler: () => { setConfirmar(false); eliminar(); } },
          ]}
          onDidDismiss={() => setConfirmar(false)}
        />
      </IonContent>
    </IonPage>
  );
};

export default Detalle;
