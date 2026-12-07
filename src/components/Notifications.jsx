import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../api';

function Notifications() {
  const [notifications, setNotifications] = useState([]);

  // Consulta los avisos no leídos al abrir la pantalla y después cada 10 segundos
  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const data = await apiFetch('/notifications');
        if (active) setNotifications(data);
      } catch (err) {
        // si falla una consulta no molestamos al usuario; se reintenta en 10 segundos
      }
    }

    load();
    const timer = setInterval(load, 10000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, []);

  // Al cerrar un aviso se marca como leído en la API y desaparece
  async function handleClose(notificationId) {
    try {
      await apiFetch(`/notifications/${notificationId}/read`, { method: 'PATCH' });
      setNotifications((current) => current.filter((n) => n.id !== notificationId));
    } catch (err) {
      // si falla, el aviso se queda y se puede volver a cerrar
    }
  }

  if (notifications.length === 0) return null;

  return (
    <div
      role="status"
      style={{ position: 'fixed', bottom: 16, right: 16, maxWidth: 320, display: 'grid', gap: 8 }}
    >
      {notifications.slice(0, 3).map((n) => (
        <div
          key={n.id}
          style={{ background: '#fff', border: '1px solid #999', borderRadius: 8, padding: 12 }}
        >
          <p style={{ margin: 0 }}>{n.message}</p>
          <Link to={`/projects/${n.projectId}`}>Open project</Link>{' '}
          <button onClick={() => handleClose(n.id)}>Close</button>
        </div>
      ))}
      {notifications.length > 3 && <p>+{notifications.length - 3} more</p>}
    </div>
  );
}

export default Notifications;