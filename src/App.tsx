import { BrowserRouter, Navigate, Route, Routes } from 'react-router';
import { Layout } from './components/layout/Layout';
import { AboutPage } from './pages/AboutPage';
import { GamesPage } from './pages/GamesPage';
import { NewGameRoute } from './pages/NewGameRoute';
import { PlayPage } from './pages/PlayPage';
import { api } from './api/client';
import { ServerSettingsSync } from './settings/ServerSettingsSync';
import { SettingsProvider } from './settings/SettingsContext';
import type { AppSettings } from '../shared/appSettings';

function saveOnServer(settings: AppSettings) {
  api.saveSettings(settings).catch(() => {
    // Kept locally; sent again with the next change.
  });
}
import { ReviewPage } from './pages/ReviewPage';
import { SettingsPage } from './pages/SettingsPage';
import { StatsPage } from './pages/StatsPage';
import { TestPage } from './pages/TestPage';

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Navigate to="/new" replace />} />
        <Route path="new" element={<NewGameRoute />} />
        <Route path="play" element={<PlayPage />} />
        <Route path="play/:id" element={<PlayPage />} />
        <Route path="test" element={<TestPage />} />
        <Route path="test/:id" element={<TestPage />} />
        <Route path="review/:id" element={<ReviewPage />} />
        <Route path="games" element={<GamesPage />} />
        <Route path="stats" element={<StatsPage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="about" element={<AboutPage />} />
        <Route path="*" element={<Navigate to="/new" replace />} />
      </Route>
    </Routes>
  );
}

export function App() {
  return (
    <SettingsProvider onChange={saveOnServer}>
      <ServerSettingsSync />
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </SettingsProvider>
  );
}
