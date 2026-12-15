import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

export async function configurarNotificaciones(): Promise<boolean> {
  try {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'Reportes',
        importance: Notifications.AndroidImportance.DEFAULT,
      });
    }

    const actual = await Notifications.getPermissionsAsync();
    if (actual.granted) return true;

    const pedido = await Notifications.requestPermissionsAsync();
    return pedido.granted;
  } catch (e) {
    console.warn('No se pudieron configurar las notificaciones:', e);
    return false;
  }
}

export async function notificarReporteGuardado(titulo: string, pendientes: number): Promise<void> {
  try {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Reporte guardado',
        body: `"${titulo}" se guardó. Tienes ${pendientes} reporte(s) pendiente(s).`,
      },
      trigger: null, // inmediata
    });
  } catch (e) {
    console.warn('No se pudo mostrar la notificación:', e);
  }
}