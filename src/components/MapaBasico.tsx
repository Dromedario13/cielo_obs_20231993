import { IonText } from '@ionic/react';

interface Props {
  lat: number | null;
  lng: number | null;
  ubicacionTexto: string | null;
}

// Límites aproximados de República Dominicana
const LNG_MIN = -72.1;
const LAT_MAX = 20.1;
const ESCALA = 76.9; // píxeles por grado

// Contorno aproximado del país (lng, lat), solo ilustrativo
const CONTORNO: [number, number][] = [
  [-71.65, 19.88], [-70.7, 19.8], [-70.0, 19.7], [-69.4, 19.25], [-69.1, 19.3],
  [-68.4, 18.95], [-68.32, 18.6], [-68.95, 18.4], [-69.9, 18.45], [-70.5, 18.2],
  [-71.1, 18.2], [-71.7, 17.75], [-71.75, 18.9], [-71.65, 19.88],
];

const aX = (lng: number) => (lng - LNG_MIN) * ESCALA;
const aY = (lat: number) => (LAT_MAX - lat) * ESCALA;

// Mapa básico sin internet: contorno + punto de la observación
const MapaBasico: React.FC<Props> = ({ lat, lng, ubicacionTexto }) => {
  const tieneGPS = lat !== null && lng !== null;
  const puntos = CONTORNO.map(([x, y]) => `${aX(x).toFixed(1)},${aY(y).toFixed(1)}`).join(' ');
  const px = tieneGPS ? Math.min(Math.max(aX(lng as number), 4), 296) : 0;
  const py = tieneGPS ? Math.min(Math.max(aY(lat as number), 4), 188) : 0;

  return (
    <div style={{ marginTop: 12 }}>
      {tieneGPS && (
        <svg viewBox="0 0 300 192" style={{ width: '100%', borderRadius: 8, background: 'var(--ion-color-step-100, #1b2433)' }}>
          <polygon points={puntos} style={{ fill: 'var(--ion-color-step-250, #3a4660)', stroke: 'var(--ion-color-step-400, #6b7894)', strokeWidth: 1 }} />
          <circle cx={px} cy={py} r={9} style={{ fill: 'rgba(255,200,60,0.30)' }} />
          <circle cx={px} cy={py} r={4} style={{ fill: '#ffc83c' }} />
        </svg>
      )}
      <IonText color="medium">
        <p style={{ marginTop: 6 }}>
          {tieneGPS
            ? `GPS: ${(lat as number).toFixed(5)}, ${(lng as number).toFixed(5)}`
            : 'Sin coordenadas GPS'}
          {ubicacionTexto ? ` · ${ubicacionTexto}` : ''}
        </p>
      </IonText>
    </div>
  );
};

export default MapaBasico;
