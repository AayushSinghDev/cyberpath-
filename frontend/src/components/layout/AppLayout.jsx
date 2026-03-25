import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import styles from './AppLayout.module.css';

export default function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <div className={styles.layout}>
      <Sidebar collapsed={!sidebarOpen} onToggle={() => setSidebarOpen(o => !o)} />
      <main className={`${styles.main} ${!sidebarOpen ? styles.expanded : ''}`}>
        <Outlet />
      </main>
    </div>
  );
}
