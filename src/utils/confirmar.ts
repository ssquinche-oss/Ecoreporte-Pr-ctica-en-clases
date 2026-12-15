import { Alert, Platform } from 'react-native';

/** Pide confirmación antes de una acción. En web Alert no muestra botones: usamos window.confirm. */
export function confirmar(titulo: string, mensaje: string, accion: () => void): void {
  if (Platform.OS === 'web') {
    if (window.confirm(`${titulo}\n${mensaje}`)) accion();
    return;
  }
  Alert.alert(titulo, mensaje, [
    { text: 'Cancelar', style: 'cancel' },
    { text: 'Aceptar', style: 'destructive', onPress: accion },
  ]);
}