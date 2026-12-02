import { useEffect, useState } from 'react';
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonContent, IonItem, IonInput, IonTextarea,
  IonButton, IonIcon, IonAlert, IonToast, IonText,
} from '@ionic/react';
import { camera, save, create, trash } from 'ionicons/icons';
import { initDB, getPerfil, savePerfil, borrarTodo } from '../services/db';
import { tomarFoto, leerDataUrl } from '../services/media';

// Valores por defecto del perfil (se pueden editar)
const NOMBRE = 'Daury';
const APELLIDO = 'De La Cruz Ubiera';
const MATRICULA = '2023-1993';
const FRASE = 'La curiosidad es el primer paso para entender el cielo: mira hacia arriba y nunca dejes de preguntar.';

const Acerca: React.FC = () => {
  const [nombre, setNombre] = useState(NOMBRE);
  const [apellido, setApellido] = useState(APELLIDO);
  const [matricula, setMatricula] = useState(MATRICULA);
  const [frase, setFrase] = useState(FRASE);
  const [fotoPath, setFotoPath] = useState<string | null>(null);
  const [fotoUrl, setFotoUrl] = useState<string | null>(null);
  const [editando, setEditando] = useState(false);
  const [confirmarBorrado, setConfirmarBorrado] = useState(false);
  const [mensaje, setMensaje] = useState('');

  // Carga el perfil guardado; si no existe, abre el modo edición con los valores por defecto
  useEffect(() => {
    (async () => {
      try {
        await initDB();
        const p = await getPerfil();
        if (p) {
          setNombre(p.nombre);
          setApellido(p.apellido);
          setMatricula(p.matricula);
          setFrase(p.frase);
          setFotoPath(p.foto_path);
          if (p.foto_path) setFotoUrl(await leerDataUrl(p.foto_path, 'image/jpeg'));
        } else {
          setEditando(true);
        }
      } catch {
        setEditando(true);
      }
    })();
  }, []);

  const elegirFoto = async () => {
    const f = await tomarFoto();
    if (f) {
      setFotoPath(f.path);
      setFotoUrl(f.dataUrl);
    }
  };

  const guardar = async () => {
    if (!nombre.trim() || !apellido.trim() || !matricula.trim() || !frase.trim()) {
      setMensaje('Completa nombre, apellido, matrícula y frase');
      return;
    }
    try {
      await initDB();
      await savePerfil({
        nombre: nombre.trim(),
        apellido: apellido.trim(),
        matricula: matricula.trim(),
        foto_path: fotoPath,
        frase: frase.trim(),
      });
      setEditando(false);
      setMensaje('Perfil guardado');
    } catch {
      setMensaje('Error al guardar el perfil');
    }
  };

  // Borra toda la información del dispositivo y deja el perfil con valores por defecto
  const ejecutarBorrado = async () => {
    try {
      await initDB();
      await borrarTodo();
      setNombre(NOMBRE);
      setApellido(APELLIDO);
      setMatricula(MATRICULA);
      setFrase(FRASE);
      setFotoPath(null);
      setFotoUrl(null);
      setEditando(true);
      setMensaje('Todos los datos fueron borrados del dispositivo');
    } catch {
      setMensaje('Error al borrar los datos');
    }
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Acerca de</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent className="ion-padding">
        {/* Foto del observador */}
        <div style={{ textAlign: 'center' }}>
          {fotoUrl ? (
            <img src={fotoUrl} alt="Foto del observador"
              style={{ width: 140, height: 140, borderRadius: '50%', objectFit: 'cover' }} />
          ) : (
            <div style={{
              width: 140, height: 140, borderRadius: '50%', margin: '0 auto',
              background: 'var(--ion-color-step-150, #ccc)', display: 'flex',
              alignItems: 'center', justifyContent: 'center',
            }}>
              <IonText color="medium">Sin foto</IonText>
            </div>
          )}
        </div>

        {editando ? (
          <>
            <IonButton expand="block" fill="outline" onClick={elegirFoto} style={{ marginTop: 12 }}>
              <IonIcon slot="start" icon={camera} /> {fotoPath ? 'Cambiar foto' : 'Agregar foto'}
            </IonButton>
            <IonItem>
              <IonInput label="Nombre" labelPlacement="floating" value={nombre}
                onIonInput={(e) => setNombre(e.detail.value ?? '')} />
            </IonItem>
            <IonItem>
              <IonInput label="Apellido" labelPlacement="floating" value={apellido}
                onIonInput={(e) => setApellido(e.detail.value ?? '')} />
            </IonItem>
            <IonItem>
              <IonInput label="Matrícula" labelPlacement="floating" value={matricula}
                onIonInput={(e) => setMatricula(e.detail.value ?? '')} />
            </IonItem>
            <IonItem>
              <IonTextarea label="Frase motivadora" labelPlacement="floating" autoGrow rows={3} value={frase}
                onIonInput={(e) => setFrase(e.detail.value ?? '')} />
            </IonItem>
            <IonButton expand="block" onClick={guardar} style={{ marginTop: 16 }}>
              <IonIcon slot="start" icon={save} /> Guardar perfil
            </IonButton>
          </>
        ) : (
          <>
            <h2 style={{ textAlign: 'center', marginBottom: 4 }}>{nombre} {apellido}</h2>
            <IonText color="medium">
              <p style={{ textAlign: 'center', marginTop: 0 }}>Matrícula: {matricula}</p>
            </IonText>
            <blockquote style={{
              margin: '16px 8px', padding: '8px 16px', fontStyle: 'italic',
              borderLeft: '3px solid var(--ion-color-primary)',
            }}>
              {frase}
            </blockquote>
            <IonButton expand="block" fill="outline" onClick={() => setEditando(true)}>
              <IonIcon slot="start" icon={create} /> Editar perfil
            </IonButton>
          </>
        )}

        {/* Función de seguridad */}
        <IonButton expand="block" color="danger" onClick={() => setConfirmarBorrado(true)} style={{ marginTop: 32 }}>
          <IonIcon slot="start" icon={trash} /> Borrar Todo
        </IonButton>
        <IonText color="medium">
          <p style={{ fontSize: 13 }}>
            Elimina todas las observaciones, fotos, notas de voz y el perfil de este dispositivo.
          </p>
        </IonText>

        <IonAlert
          isOpen={confirmarBorrado}
          header="Borrar Todo"
          message="Se eliminará TODA la información de la app en este dispositivo. Esta acción no se puede deshacer."
          buttons={[
            { text: 'Cancelar', role: 'cancel', handler: () => setConfirmarBorrado(false) },
            { text: 'Borrar Todo', role: 'destructive', handler: () => { setConfirmarBorrado(false); ejecutarBorrado(); } },
          ]}
          onDidDismiss={() => setConfirmarBorrado(false)}
        />
        <IonToast isOpen={!!mensaje} message={mensaje} duration={2500} onDidDismiss={() => setMensaje('')} />
      </IonContent>
    </IonPage>
  );
};

export default Acerca;
