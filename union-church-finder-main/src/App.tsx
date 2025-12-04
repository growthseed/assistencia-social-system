import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import NotFound from "./pages/NotFound";
import StatisticalReportForm from "./pages/StatisticalReportForm";
import FinancialReportForm from "./pages/FinancialReportForm";

// Admin Pages
import UserManagement from "./pages/admin/UserManagement";
import CMSDashboard from "./pages/admin/CMSDashboard";
import BannerManagement from "./pages/admin/BannerManagement";
import NewsManagement from "./pages/admin/NewsManagement";
import EventManagement from "./pages/admin/EventManagement";
import StatisticsManagement from "./pages/admin/StatisticsManagement";
import SettingsManagement from "./pages/admin/SettingsManagement";

// Reports Pages
import { 
  ReportsList, 
  ReportsDashboard, 
  StatisticalReportView, 
  FinancialReportView 
} from "./pages/reports";

// Profile Page
import { ProfilePage } from "./pages/profile";

// Missions Pages
import { 
  MissionsList, 
  MissionForm, 
  MissionView,
  MissionReportForm,
  ProfessionalsList 
} from "./pages/missions";

// Volunteers Pages
import { 
  VolunteerRegistration, 
  VolunteersList 
} from "./pages/volunteers";

// Public Pages (Notícias e Eventos)
import {
  NewsList,
  NewsDetail,
  EventsList,
  EventDetail
} from "./pages/public";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          {/* Rotas Públicas - Home e Auth */}
          <Route path="/" element={<Index />} />
          <Route path="/auth" element={<Auth />} />
          
          {/* Rotas Públicas - Notícias */}
          <Route path="/noticias" element={<NewsList />} />
          <Route path="/noticias/:slug" element={<NewsDetail />} />
          
          {/* Rotas Públicas - Eventos */}
          <Route path="/eventos" element={<EventsList />} />
          <Route path="/eventos/:slug" element={<EventDetail />} />
          
          {/* Cadastro de Voluntário - Rota Pública */}
          <Route path="/cadastro-voluntario" element={<VolunteerRegistration />} />
          
          {/* Rotas Protegidas - Dashboard */}
          <Route 
            path="/dashboard" 
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            } 
          />
          
          {/* Rotas Protegidas - Perfil */}
          <Route 
            path="/perfil" 
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            } 
          />
          
          {/* Rotas Protegidas - Formulários de Relatórios */}
          <Route 
            path="/relatorio-estatistico" 
            element={
              <ProtectedRoute>
                <StatisticalReportForm />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/relatorio-financeiro" 
            element={
              <ProtectedRoute>
                <FinancialReportForm />
              </ProtectedRoute>
            } 
          />
          
          {/* Rotas Protegidas - Visualização de Relatórios */}
          <Route 
            path="/relatorios" 
            element={
              <ProtectedRoute>
                <ReportsList />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/relatorios/dashboard" 
            element={
              <ProtectedRoute>
                <ReportsDashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/relatorios/estatistico/:id" 
            element={
              <ProtectedRoute>
                <StatisticalReportView />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/relatorios/financeiro/:id" 
            element={
              <ProtectedRoute>
                <FinancialReportView />
              </ProtectedRoute>
            } 
          />
          
          {/* Rotas Protegidas - Missões */}
          <Route 
            path="/missoes" 
            element={
              <ProtectedRoute>
                <MissionsList />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/missoes/nova" 
            element={
              <ProtectedRoute>
                <MissionForm />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/missoes/profissionais" 
            element={
              <ProtectedRoute>
                <ProfessionalsList />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/missoes/:id" 
            element={
              <ProtectedRoute>
                <MissionView />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/missoes/:id/editar" 
            element={
              <ProtectedRoute>
                <MissionForm />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/missoes/:id/relatorio" 
            element={
              <ProtectedRoute>
                <MissionReportForm />
              </ProtectedRoute>
            } 
          />
          
          {/* Rotas Protegidas - Voluntários */}
          <Route 
            path="/voluntarios" 
            element={
              <ProtectedRoute>
                <VolunteersList />
              </ProtectedRoute>
            } 
          />
          
          {/* Rotas de Administração - Usuários */}
          <Route 
            path="/admin/usuarios" 
            element={
              <ProtectedRoute>
                <UserManagement />
              </ProtectedRoute>
            } 
          />
          
          {/* Rotas de Administração - CMS */}
          <Route 
            path="/admin/cms" 
            element={
              <ProtectedRoute>
                <CMSDashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/admin/cms/banners" 
            element={
              <ProtectedRoute>
                <BannerManagement />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/admin/cms/noticias" 
            element={
              <ProtectedRoute>
                <NewsManagement />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/admin/cms/eventos" 
            element={
              <ProtectedRoute>
                <EventManagement />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/admin/cms/estatisticas" 
            element={
              <ProtectedRoute>
                <StatisticsManagement />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/admin/cms/configuracoes" 
            element={
              <ProtectedRoute>
                <SettingsManagement />
              </ProtectedRoute>
            } 
          />
          
          {/* Catch-all - 404 */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
