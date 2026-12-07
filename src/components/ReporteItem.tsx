import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Colores } from '@/constants/colores';
import { CATEGORIAS, type Reporte } from '@/db/reportes';

type Props = {
  reporte: Reporte;
  onResolver: () => void;
  onEliminar: () => void;
};

export function ReporteItem({ reporte, onResolver, onEliminar }: Props) {
  const categoria = CATEGORIAS.find((c) => c.valor === reporte.categoria);

  return (
    <View style={styles.tarjeta}>
      <Text style={styles.icono}>{categoria?.icono ?? '📌'}</Text>
      <View style={styles.info}>
        <Text style={[styles.titulo, reporte.resuelto && styles.tachado]}>{reporte.titulo}</Text>
        <Text style={styles.detalle}>
          {categoria?.etiqueta ?? reporte.categoria} · {reporte.barrio}
        </Text>
      </View>
      <Pressable onPress={onResolver} style={styles.boton}>
        <Text style={[styles.simbolo, { color: Colores.exito }]}>✓</Text>
      </Pressable>
      <Pressable onPress={onEliminar} style={styles.boton}>
        <Text style={[styles.simbolo, { color: Colores.error }]}>✕</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  tarjeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colores.borde,
    backgroundColor: Colores.tarjeta,
  },
  icono: { fontSize: 24 },
  info: { flex: 1 },
  titulo: { fontSize: 16, fontWeight: '600', color: Colores.texto },
  tachado: { textDecorationLine: 'line-through', color: Colores.textoSuave },
  detalle: { color: Colores.textoSuave },
  boton: { padding: 8 },
  simbolo: { fontSize: 22, fontWeight: 'bold' },
});