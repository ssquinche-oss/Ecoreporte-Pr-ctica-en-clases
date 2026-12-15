import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { FotoYUbicacion } from '@/components/FotoYUbicacion';
import { ReporteItem } from '@/components/ReporteItem';
import { Colores } from '@/constants/colores';
import { useSesion } from '@/context/SesionContext';
import {
  cambiarEstado,
  CATEGORIAS,
  contarPendientes,
  crearReporte,
  eliminarReporte,
  listarPorCategoria,
  listarReportes,
  validarReporte,
  type Categoria,
  type Reporte,
} from '@/db/reportes';
import { borrarFoto, guardarFotoPermanente } from '@/nativo/camara';
import { notificarReporteGuardado } from '@/nativo/notificaciones';
import type { Ubicacion } from '@/nativo/ubicacion';
import { obtenerPerfil } from '@/storage/perfil';
import { confirmar } from '@/utils/confirmar';

export default function Reportes() {
  const db = useSQLiteContext();
  const { usuario } = useSesion();
  const usuarioId = usuario?.id ?? 0; // 0 no es dueño de ningún reporte
  const [reportes, setReportes] = useState<Reporte[]>([]);
  const [titulo, setTitulo] = useState('');
  const [barrio, setBarrio] = useState('');
  const [categoria, setCategoria] = useState<Categoria>('basura');
  const [mensajeError, setMensajeError] = useState('');
  const [filtro, setFiltro] = useState<Categoria | null>(null);
  const [otroTexto, setOtroTexto] = useState('');
  const [fotoUri, setFotoUri] = useState<string | null>(null); // foto temporal de la cámara
  const [ubicacion, setUbicacion] = useState<Ubicacion | null>(null);

  const cargar = useCallback(async () => {
    setReportes(
      filtro ? await listarPorCategoria(db, usuarioId, filtro) : await listarReportes(db, usuarioId)
    );
  }, [db, usuarioId, filtro]);

  useFocusEffect(
    useCallback(() => {
      cargar();
      obtenerPerfil(usuarioId).then((p) => setBarrio((actual) => actual || p.barrio));
    }, [cargar, usuarioId])
  );

  // Al obtener la ubicación, sugiere el barrio si el campo está vacío
  function alCambiarUbicacion(u: Ubicacion | null) {
    setUbicacion(u);
    setMensajeError('');
    const sugerido = u?.barrio;
    if (sugerido) setBarrio((actual) => actual || sugerido);
  }

  async function guardar() {
    if (categoria === 'otro' && otroTexto.trim() === '') {
      setMensajeError('Escribe cuál es la categoría "Otro".');
      return;
    }
    const tituloFinal = categoria === 'otro' ? `Otro: ${otroTexto.trim()} - ${titulo}` : titulo;
    const datos = { titulo: tituloFinal, categoria, barrio };
    const error = validarReporte(datos);
    if (error) {
      setMensajeError(error);
      return;
    }

    // 1. Copiar la foto a una carpeta permanente
    const fotoGuardada = fotoUri ? guardarFotoPermanente(fotoUri) : null;

    // 2. Guardar en SQLite (solo la ruta de la foto)
    await crearReporte(db, usuarioId, {
      ...datos,
      fotoUri: fotoGuardada,
      latitud: ubicacion?.latitud ?? null,
      longitud: ubicacion?.longitud ?? null,
    });

    // 3. Notificar
    await notificarReporteGuardado(tituloFinal, await contarPendientes(db, usuarioId));

    setTitulo('');
    setOtroTexto('');
    setFotoUri(null);
    setUbicacion(null);
    setMensajeError('');
    await cargar();
  }

  async function resolver(r: Reporte) {
    await cambiarEstado(db, usuarioId, r.id, !r.resuelto);
    await cargar();
  }

  function eliminar(r: Reporte) {
    confirmar('Eliminar reporte', '¿Seguro que quieres borrarlo?', async () => {
      borrarFoto(r.foto_uri); // evita dejar archivos sueltos
      await eliminarReporte(db, usuarioId, r.id);
      await cargar();
    });
  }

  return (
    <FlatList
      style={styles.pantalla}
      contentContainerStyle={styles.contenido}
      keyboardShouldPersistTaps="handled"
      data={reportes}
      keyExtractor={(r) => String(r.id)}
      ListHeaderComponent={
        <View style={styles.formulario}>
          <TextInput
            style={styles.input}
            placeholder="Título del reporte"
            placeholderTextColor={Colores.textoSuave}
            value={titulo}
            onChangeText={setTitulo}
          />
          <TextInput
            style={styles.input}
            placeholder="Barrio"
            placeholderTextColor={Colores.textoSuave}
            value={barrio}
            onChangeText={setBarrio}
          />
          <View style={styles.chips}>
            {CATEGORIAS.map((c) => (
              <Pressable
                key={c.valor}
                onPress={() => setCategoria(c.valor)}
                style={[styles.chip, categoria === c.valor && styles.chipActivo]}
              >
                <Text style={{ color: categoria === c.valor ? '#FFFFFF' : Colores.texto }}>
                  {c.icono} {c.etiqueta}
                </Text>
              </Pressable>
            ))}
          </View>

          {categoria === 'otro' && (
            <TextInput
              style={styles.input}
              placeholder="Otro: escribe cuál es la categoría"
              placeholderTextColor={Colores.textoSuave}
              value={otroTexto}
              onChangeText={setOtroTexto}
            />
          )}

          <FotoYUbicacion
            fotoUri={fotoUri}
            onFoto={setFotoUri}
            ubicacion={ubicacion}
            onUbicacion={alCambiarUbicacion}
            onError={setMensajeError}
          />

          {mensajeError !== '' && <Text style={styles.error}>{mensajeError}</Text>}
          <Pressable style={styles.boton} onPress={guardar}>
            <Text style={styles.botonTexto}>Guardar reporte</Text>
          </Pressable>

          <View style={styles.chips}>
            <Pressable
              onPress={() => setFiltro(null)}
              style={[styles.chip, filtro === null && styles.chipActivo]}
            >
              <Text style={{ color: filtro === null ? '#FFFFFF' : Colores.texto }}>Todas</Text>
            </Pressable>
            {CATEGORIAS.map((c) => (
              <Pressable
                key={'filtro-' + c.valor}
                onPress={() => setFiltro(c.valor)}
                style={[styles.chip, filtro === c.valor && styles.chipActivo]}
              >
                <Text style={{ color: filtro === c.valor ? '#FFFFFF' : Colores.texto }}>
                  {c.icono} {c.etiqueta}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      }
      renderItem={({ item }) => (
        <ReporteItem
          reporte={item}
          onResolver={() => resolver(item)}
          onEliminar={() => eliminar(item)}
        />
      )}
      ListEmptyComponent={<Text style={styles.vacio}>Aún no hay reportes.</Text>}
    />
  );
}

const styles = StyleSheet.create({
  pantalla: { flex: 1, backgroundColor: Colores.fondo },
  contenido: { padding: 16, gap: 10 },
  formulario: { gap: 10, marginBottom: 8 },
  input: {
    borderWidth: 1,
    borderColor: Colores.borde,
    borderRadius: 10,
    padding: 12,
    backgroundColor: Colores.tarjeta,
    color: Colores.texto,
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colores.borde,
    backgroundColor: Colores.tarjeta,
  },
  chipActivo: { backgroundColor: Colores.primario },
  error: { color: Colores.error },
  boton: { backgroundColor: Colores.primario, padding: 14, borderRadius: 10, alignItems: 'center' },
  botonTexto: { color: '#FFFFFF', fontWeight: 'bold' },
  vacio: { textAlign: 'center', color: Colores.textoSuave },
});