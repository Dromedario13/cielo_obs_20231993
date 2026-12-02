import { useEffect, useState } from 'react';
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonContent, IonList, IonItem, IonLabel,
  IonNote, IonInput, IonSelect, IonSelectOption, IonButton, IonText,
} from '@ionic/react';
import { initDB, getObservaciones, Observacion } from '../services/db';

const CATEGORIAS = ['Fenómeno atmosférico', 'Astronomía', 'Aves', 'Aeronave/Objeto artificial', 'Otro'];

interface Props {
  onAbrir: (id: number) => void;
}

const Listado: React.FC<Props> = ({ onAbrir }) => {
  const [items, setItems] = useState<Observacion[]>([]);
  const [fecha, setFecha] = useState('');
  const [categoria, setCategoria] = useState('todas');
  const [lugar, setLugar] = useState('');
  const [cargando, setCargando] = useState(true);

  // Recarga la lista cada vez que cambia un filtro
  useEffect(() => {
    let activo = true;
    (async () => {
      setCargando(true);
      try {
        await initDB();
        const r = await getObservaciones({
          fecha: fecha || undefined,
          categoria: categoria === 'todas' ? undefined : categoria,
          lugar: lugar || undefined,
        });
        if (activo) setItems(r);
      } catch {
        if (activo) setItems([]);
      } finally {
        if (activo) setCargando(false);
      }
    })();
    return () => { activo = false; };
  }, [fecha, categoria, lugar]);

  const limpiarFiltros = () => {
    setFecha('');
    setCategoria('todas');
    setLugar('');
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Observaciones</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent>
        <div className="ion-padding-horizontal">
          <IonItem>
            <IonInput label="Fecha" labelPlacement="stacked" type="date"
              value={fecha} onIonInput={(e) => setFecha(e.detail.value ?? '')} />
          </IonItem>
          <IonItem>
            <IonSelect label="Categoría" labelPlacement="stacked" value={categoria}
              onIonChange={(e) => setCategoria(e.detail.value)}>
              <IonSelectOption value="todas">Todas</IonSelectOption>
              {CATEGORIAS.map((c) => <IonSelectOption key={c} value={c}>{c}</IonSelectOption>)}
            </IonSelect>
          </IonItem>
          <IonItem>
            <IonInput label="Lugar" labelPlacement="stacked" placeholder="Sector, municipio o provincia"
              value={lugar} onIonInput={(e) => setLugar(e.detail.value ?? '')} />
          </IonItem>
          <IonButton fill="clear" size="small" onClick={limpiarFiltros}>Limpiar filtros</IonButton>
        </div>

        {!cargando && items.length === 0 && (
          <IonText color="medium"><p className="ion-padding">No hay observaciones con esos filtros.</p></IonText>
        )}

        <IonList>
          {items.map((o) => (
            <IonItem key={o.id} button detail onClick={() => o.id && onAbrir(o.id)}>
              <IonLabel>
                <h2>{o.titulo}</h2>
                <p>{o.categoria} · {o.condiciones_cielo}</p>
                <p>{o.ubicacion_texto ?? (o.lat !== null ? 'Ubicación GPS' : 'Sin ubicación')}</p>
              </IonLabel>
              <IonNote slot="end">{o.fecha_hora.replace('T', ' ')}</IonNote>
            </IonItem>
          ))}
        </IonList>
      </IonContent>
    </IonPage>
  );
};

export default Listado;
