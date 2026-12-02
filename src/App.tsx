import { useState } from 'react';
import { IonApp, IonButton, IonIcon, setupIonicReact } from '@ionic/react';
import { moon, star, cloudy } from 'ionicons/icons';

/* CSS base de Ionic */
import '@ionic/react/css/core.css';
import '@ionic/react/css/normalize.css';
import '@ionic/react/css/structure.css';
import '@ionic/react/css/typography.css';
import '@ionic/react/css/padding.css';
import '@ionic/react/css/float-elements.css';
import '@ionic/react/css/text-alignment.css';
import '@ionic/react/css/text-transformation.css';
import '@ionic/react/css/flex-utils.css';
import '@ionic/react/css/display.css';
import './theme/variables.css';

import Registro from './pages/Registro';
import Listado from './pages/Listado';
import Detalle from './pages/Detalle';
import Acerca from './pages/Acerca';

setupIonicReact();

type Vista = 'registro' | 'listado' | 'acerca';

const App: React.FC = () => {
  const [vista, setVista] = useState<Vista>('registro');
  const [detalleId, setDetalleId] = useState<number | null>(null);

  const ir = (v: Vista) => {
    setDetalleId(null);
    setVista(v);
  };

  return (
    <IonApp>
      <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
        <div style={{ flex: 1, position: 'relative' }}>
          {/* Registro siempre montado para no perder lo escrito al cambiar de pestaña */}
          <div style={{ position: 'absolute', inset: 0, display: vista === 'registro' ? 'block' : 'none' }}>
            <Registro />
          </div>
          {vista === 'listado' && detalleId === null && (
            <Listado onAbrir={(id) => setDetalleId(id)} />
          )}
          {vista === 'listado' && detalleId !== null && (
            <Detalle id={detalleId} onVolver={() => setDetalleId(null)} />
          )}
          {vista === 'acerca' && <Acerca />}
        </div>

        {/* Barra de navegación inferior */}
        <div style={{
          display: 'flex', borderTop: '1px solid var(--ion-color-step-150, #ccc)',
          background: 'var(--ion-background-color)',
          paddingBottom: 'env(safe-area-inset-bottom, 0px)',
        }}>
          <IonButton style={{ flex: 1 }} size="small" fill={vista === 'registro' ? 'solid' : 'clear'} onClick={() => ir('registro')}>
            <IonIcon slot="start" icon={moon} /> Registrar
          </IonButton>
          <IonButton style={{ flex: 1 }} size="small" fill={vista === 'listado' ? 'solid' : 'clear'} onClick={() => ir('listado')}>
            <IonIcon slot="start" icon={star} /> Listado
          </IonButton>
          <IonButton style={{ flex: 1 }} size="small" fill={vista === 'acerca' ? 'solid' : 'clear'} onClick={() => ir('acerca')}>
            <IonIcon slot="start" icon={cloudy} /> Acerca de
          </IonButton>
        </div>
      </div>
    </IonApp>
  );
};

export default App;
