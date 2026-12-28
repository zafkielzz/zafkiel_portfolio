import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { BootSequence } from './components/BootSequence';
import { AmbientEffects } from './components/AmbientEffects';
import { Dock } from './components/Dock';
import { CommandPalette } from './components/CommandPalette';
import { FooterPanel } from './components/FooterPanel';
import { PageTitle } from './components/PageTitle';

import { HomePage } from './pages/HomePage';
import { ProjectsPage } from './pages/ProjectsPage';
import { ProjectDetailPage } from './pages/ProjectDetailPage';
import { EducationPage } from './pages/EducationPage';
import { SkillsPage } from './pages/SkillsPage';
import { LibraryPage } from './pages/LibraryPage';
import { ContactPage } from './pages/ContactPage';
import { PostDetailPage } from './pages/PostDetailPage';
import { LanguageProvider } from './i18n';

export const App: React.FC = () => {
  const [isCommandOpen, setIsCommandOpen] = useState(false);

  return (
    <LanguageProvider>
    <BrowserRouter>
      <PageTitle />

      {/* Cinematic Boot sequence loader */}
      <BootSequence />

      {/* Trailing glow cursor, scroll progress, back-to-top */}
      <AmbientEffects />

      {/* Floating dock navigation */}
      <Dock onOpenCommand={() => setIsCommandOpen(true)} />

      {/* Command Palette (Cmd + K) */}
      <CommandPalette
        isOpen={isCommandOpen}
        onClose={() => setIsCommandOpen(false)}
      />

      {/* Page Routing */}
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/projects" element={<ProjectsPage />} />
        <Route path="/projects/:slug" element={<ProjectDetailPage />} />
        <Route path="/education" element={<EducationPage />} />
        <Route path="/skills" element={<SkillsPage />} />
        <Route path="/photos" element={<Navigate to="/education" replace />} />
        <Route path="/partners" element={<Navigate to="/skills" replace />} />
        <Route path="/blog" element={<Navigate to="/#blog" replace />} />
        <Route path="/library" element={<LibraryPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/blog/:slug" element={<PostDetailPage />} />
        <Route path="*" element={<HomePage />} />
      </Routes>

      {/* System Technical Footer Panel */}
      <FooterPanel />
    </BrowserRouter>
    </LanguageProvider>
  );
};

export default App;
