import { useNavigate } from 'react-router-dom';
import { RoleGuard } from '@/components/RoleGuard';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  ArrowLeft,
  Image,
  Newspaper,
  Calendar,
  Settings,
  BarChart3,
  FileText,
  ChevronRight
} from 'lucide-react';

const cmsModules = [
  {
    title: 'Banners',
    description: 'Gerencie os slides do carrossel da página inicial',
    icon: Image,
    href: '/admin/cms/banners',
    color: 'bg-blue-500/10 text-blue-600',
  },
  {
    title: 'Notícias',
    description: 'Crie e gerencie notícias e avisos',
    icon: Newspaper,
    href: '/admin/cms/noticias',
    color: 'bg-green-500/10 text-green-600',
  },
  {
    title: 'Eventos',
    description: 'Gerencie eventos, missões e campanhas',
    icon: Calendar,
    href: '/admin/cms/eventos',
    color: 'bg-purple-500/10 text-purple-600',
  },
  {
    title: 'Estatísticas',
    description: 'Configure os números exibidos na home',
    icon: BarChart3,
    href: '/admin/cms/estatisticas',
    color: 'bg-orange-500/10 text-orange-600',
  },
  {
    title: 'Páginas',
    description: 'Edite páginas estáticas do site',
    icon: FileText,
    href: '/admin/cms/paginas',
    color: 'bg-pink-500/10 text-pink-600',
    comingSoon: true,
  },
  {
    title: 'Configurações',
    description: 'Configurações gerais do site',
    icon: Settings,
    href: '/admin/cms/configuracoes',
    color: 'bg-gray-500/10 text-gray-600',
  },
];

const CMSDashboard = () => {
  const navigate = useNavigate();

  return (
    <RoleGuard requireAdmin>
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8">
          {/* Header */}
          <div className="flex items-center gap-4 mb-8">
            <Button variant="ghost" size="icon" onClick={() => navigate('/dashboard')}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-2xl font-heading font-bold">Gerenciador de Conteúdo</h1>
              <p className="text-muted-foreground">Gerencie todo o conteúdo do site</p>
            </div>
          </div>

          {/* Grid de Módulos */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {cmsModules.map((module) => (
              <Card 
                key={module.title}
                className={`group cursor-pointer hover:shadow-lg transition-all duration-300 ${
                  module.comingSoon ? 'opacity-60' : ''
                }`}
                onClick={() => !module.comingSoon && navigate(module.href)}
              >
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className={`w-12 h-12 rounded-xl ${module.color} flex items-center justify-center`}>
                      <module.icon className="h-6 w-6" />
                    </div>
                    {module.comingSoon ? (
                      <span className="text-xs bg-muted px-2 py-1 rounded-full text-muted-foreground">
                        Em breve
                      </span>
                    ) : (
                      <ChevronRight className="h-5 w-5 text-muted-foreground group-hover:translate-x-1 transition-transform" />
                    )}
                  </div>
                  <CardTitle className="mt-4">{module.title}</CardTitle>
                  <CardDescription>{module.description}</CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>

          {/* Informações */}
          <Card className="mt-8">
            <CardHeader>
              <CardTitle className="text-lg">Sobre o CMS</CardTitle>
            </CardHeader>
            <CardContent className="text-muted-foreground space-y-2">
              <p>
                O Gerenciador de Conteúdo (CMS) permite que você atualize todo o conteúdo 
                visível na página inicial do sistema sem precisar alterar código.
              </p>
              <p>
                Você pode gerenciar banners, notícias, eventos, estatísticas e muito mais.
                Todas as alterações são refletidas imediatamente no site.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </RoleGuard>
  );
};

export default CMSDashboard;
