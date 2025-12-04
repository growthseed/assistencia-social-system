import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  FileText, 
  Users, 
  Heart, 
  MapPin, 
  Calendar, 
  ArrowRight, 
  Phone, 
  Mail, 
  ChevronRight, 
  Loader2,
  HandHeart,
  Newspaper,
  Eye
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { CMSBanner, CMSEvent, CMSStatistic } from "@/integrations/supabase/types";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

interface CMSNews {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  image_url: string | null;
  category: string | null;
  published_at: string;
  views_count: number;
}

// Mapeamento de ícones
const iconMap: Record<string, any> = {
  Users,
  Heart,
  MapPin,
  Calendar,
  FileText,
};

const Index = () => {
  const navigate = useNavigate();
  const { isAuthenticated, loading: authLoading } = useAuth();
  
  // Estados do CMS
  const [banners, setBanners] = useState<CMSBanner[]>([]);
  const [events, setEvents] = useState<CMSEvent[]>([]);
  const [news, setNews] = useState<CMSNews[]>([]);
  const [statistics, setStatistics] = useState<CMSStatistic[]>([]);
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [cmsLoading, setCmsLoading] = useState(true);
  const [currentBanner, setCurrentBanner] = useState(0);

  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      navigate('/dashboard');
    }
  }, [isAuthenticated, authLoading, navigate]);

  // Carregar dados do CMS
  useEffect(() => {
    const loadCMSData = async () => {
      try {
        // Carregar banners
        const { data: bannersData } = await supabase
          .from('cms_banners')
          .select('*')
          .eq('is_active', true)
          .order('display_order', { ascending: true });
        
        // Carregar eventos
        const { data: eventsData } = await supabase
          .from('cms_events')
          .select('*')
          .eq('is_published', true)
          .gte('end_date', new Date().toISOString())
          .order('start_date', { ascending: true })
          .limit(3);
        
        // Carregar notícias
        const { data: newsData } = await supabase
          .from('cms_news')
          .select('id, title, slug, excerpt, image_url, category, published_at, views_count')
          .eq('is_published', true)
          .order('published_at', { ascending: false })
          .limit(3);
        
        // Carregar estatísticas
        const { data: statsData } = await supabase
          .from('cms_statistics')
          .select('*')
          .eq('is_active', true)
          .order('display_order', { ascending: true });
        
        // Carregar configurações
        const { data: settingsData } = await supabase
          .from('cms_settings')
          .select('*');
        
        setBanners(bannersData || []);
        setEvents(eventsData || []);
        setNews(newsData || []);
        setStatistics(statsData || []);
        
        // Converter settings para objeto
        const settingsMap: Record<string, string> = {};
        (settingsData || []).forEach(item => {
          const value = item.value;
          settingsMap[item.key] = typeof value === 'string' ? value : String(value);
        });
        setSettings(settingsMap);
        
      } catch (error) {
        console.error('Erro ao carregar CMS:', error);
      } finally {
        setCmsLoading(false);
      }
    };

    loadCMSData();
  }, []);

  // Auto-rotação do banner
  useEffect(() => {
    if (banners.length > 1) {
      const interval = setInterval(() => {
        setCurrentBanner(prev => (prev + 1) % banners.length);
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [banners.length]);

  const formatNumber = (num: number) => {
    if (num >= 1000) {
      return (num / 1000).toFixed(1).replace('.0', '') + 'k+';
    }
    return num.toString() + '+';
  };

  const getEventTypeLabel = (type: string) => {
    switch (type) {
      case 'missao': return 'Missão';
      case 'campanha': return 'Campanha';
      default: return 'Evento';
    }
  };

  const getEventTypeColor = (type: string) => {
    switch (type) {
      case 'missao': return 'bg-blue-500';
      case 'campanha': return 'bg-green-500';
      default: return 'bg-purple-500';
    }
  };

  const getCategoryColor = (category: string | null) => {
    switch (category) {
      case 'missoes': return 'bg-blue-500';
      case 'campanhas': return 'bg-green-500';
      case 'institucional': return 'bg-purple-500';
      default: return 'bg-gray-500';
    }
  };

  const getCategoryLabel = (category: string | null) => {
    switch (category) {
      case 'missoes': return 'Missões';
      case 'campanhas': return 'Campanhas';
      case 'institucional': return 'Institucional';
      default: return 'Geral';
    }
  };

  // Dados de fallback
  const defaultStats = [
    { label: "Famílias Atendidas", value: 1200, icon: "Users" },
    { label: "Igrejas Participantes", value: 103, icon: "MapPin" },
    { label: "Atendimentos/Ano", value: 10000, icon: "Heart" },
    { label: "Missões Realizadas", value: 25, icon: "Calendar" },
  ];

  const displayStats = statistics.length > 0 ? statistics : defaultStats;

  return (
    <div className="min-h-screen bg-background">
      {/* ============================================
          HEADER / NAVEGAÇÃO
          ============================================ */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4">
          <div className="flex h-16 items-center justify-between">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <img 
                src="/images/logo-assistencia-social.png" 
                alt="Bom Samaritano - Assistência Social IASDMR" 
                className="h-10 w-auto"
              />
            </div>

            {/* Menu Desktop */}
            <nav className="hidden md:flex items-center gap-6">
              <a href="#sobre" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
                Sobre
              </a>
              <a href="#missoes" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
                Missões
              </a>
              <a href="#noticias" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
                Notícias
              </a>
              <a href="#voluntario" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
                Seja Voluntário
              </a>
              <a href="#contato" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
                Contato
              </a>
            </nav>

            {/* Botão Login */}
            <Button onClick={() => navigate("/auth")} variant="default">
              Acessar Sistema
            </Button>
          </div>
        </div>
      </header>

      {/* ============================================
          HERO SECTION - Banner Principal
          ============================================ */}
      <section className="relative overflow-hidden">
        {/* Background com gradiente */}
        <div className="absolute inset-0 bg-gradient-to-br from-assistencia-dark via-assistencia-blue to-assistencia-turquesa opacity-90" />
        
        {/* Padrão decorativo */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-10 w-72 h-72 bg-white rounded-full blur-3xl" />
          <div className="absolute bottom-20 right-10 w-96 h-96 bg-assistencia-turquesa rounded-full blur-3xl" />
        </div>

        <div className="relative container mx-auto px-4 py-20 md:py-32">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            {/* Conteúdo do Banner */}
            <div className="text-white space-y-6">
              <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm rounded-full px-4 py-2 text-sm">
                <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                Sistema de Relatórios Ativo
              </div>
              
              {banners.length > 0 ? (
                <>
                  <h1 className="text-4xl md:text-5xl lg:text-6xl font-heading font-bold leading-tight">
                    {banners[currentBanner]?.title || 'Bom Samaritano'}
                  </h1>
                  <p className="text-xl md:text-2xl text-white/90 font-light">
                    {banners[currentBanner]?.subtitle || 'Assistência Social da Igreja Adventista'}
                  </p>
                </>
              ) : (
                <>
                  <h1 className="text-4xl md:text-5xl lg:text-6xl font-heading font-bold leading-tight">
                    Bom Samaritano
                  </h1>
                  <p className="text-xl md:text-2xl text-white/90 font-light">
                    Assistência Social da Igreja Adventista do Sétimo Dia Movimento de Reforma
                  </p>
                </>
              )}
              
              <p className="text-white/80 text-lg max-w-lg">
                Sistema integrado de gestão de relatórios assistenciais. 
                Organize, registre e acompanhe todas as ações sociais da sua igreja.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 pt-4">
                <Button 
                  size="lg" 
                  onClick={() => navigate("/auth")} 
                  className="bg-white text-assistencia-dark hover:bg-white/90 font-semibold text-lg px-8"
                >
                  Acessar Sistema
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
                <Button 
                  size="lg" 
                  variant="outline" 
                  className="border-white text-white bg-white/10 hover:bg-white/20 text-lg px-8"
                  onClick={() => document.getElementById('voluntario')?.scrollIntoView({ behavior: 'smooth' })}
                >
                  Seja Voluntário
                </Button>
              </div>

              {/* Indicadores do Banner */}
              {banners.length > 1 && (
                <div className="flex gap-2 pt-4">
                  {banners.map((_, index) => (
                    <button
                      key={index}
                      onClick={() => setCurrentBanner(index)}
                      className={`w-2 h-2 rounded-full transition-all ${
                        index === currentBanner ? 'bg-white w-6' : 'bg-white/50'
                      }`}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Imagem/Ilustração */}
            <div className="hidden md:flex justify-center">
              <div className="relative">
                <div className="absolute inset-0 bg-white/20 rounded-3xl blur-2xl transform rotate-6" />
                <div className="relative bg-white/10 backdrop-blur-sm rounded-3xl p-8 border border-white/20">
                  <img 
                    src="/images/icon-iasdmr.png" 
                    alt="IASDMR" 
                    className="w-64 h-64 object-contain opacity-90"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Wave decorativa */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0 120L60 110C120 100 240 80 360 70C480 60 600 60 720 65C840 70 960 80 1080 85C1200 90 1320 90 1380 90L1440 90V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0Z" fill="hsl(var(--background))"/>
          </svg>
        </div>
      </section>

      {/* ============================================
          ESTATÍSTICAS
          ============================================ */}
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4">
          {cmsLoading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-8">
              {displayStats.map((stat, index) => {
                const IconComponent = iconMap[stat.icon || 'Heart'] || Heart;
                return (
                  <div 
                    key={index}
                    className="text-center p-6 rounded-2xl bg-gradient-to-br from-assistencia-lavanda/30 to-assistencia-turquesa/20 border border-assistencia-blue/10"
                  >
                    <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-primary/10 text-primary mb-4">
                      <IconComponent className="w-6 h-6" />
                    </div>
                    <div className="text-3xl md:text-4xl font-heading font-bold text-assistencia-dark mb-1">
                      {formatNumber(stat.value)}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {stat.label}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* ============================================
          SEJA VOLUNTÁRIO - Destaque
          ============================================ */}
      <section id="voluntario" className="py-20 bg-gradient-to-br from-green-600 to-emerald-700 text-white">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            {/* Conteúdo */}
            <div className="space-y-6">
              <Badge variant="secondary" className="bg-white/20 text-white hover:bg-white/30">
                <HandHeart className="w-4 h-4 mr-2" />
                Faça a diferença
              </Badge>
              
              <h2 className="text-3xl md:text-4xl font-heading font-bold">
                Seja um Voluntário do Bom Samaritano
              </h2>
              
              <p className="text-white/90 text-lg leading-relaxed">
                Junte-se a centenas de voluntários que dedicam seu tempo e habilidades 
                para ajudar comunidades em todo o Brasil. Sua contribuição pode 
                transformar vidas!
              </p>

              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0 mt-1">
                    <Heart className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-semibold">Atendimentos de Saúde</h4>
                    <p className="text-white/80 text-sm">Médicos, enfermeiros, dentistas e outros profissionais</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0 mt-1">
                    <Users className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-semibold">Apoio Geral</h4>
                    <p className="text-white/80 text-sm">Logística, distribuição, acolhimento e outras atividades</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0 mt-1">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-semibold">Missões pelo Brasil</h4>
                    <p className="text-white/80 text-sm">Participe de missões em diversas regiões do país</p>
                  </div>
                </div>
              </div>

              <Button 
                size="lg" 
                onClick={() => navigate("/cadastro-voluntario")} 
                className="bg-white text-green-700 hover:bg-white/90 font-semibold text-lg px-8 mt-4"
              >
                Cadastre-se como Voluntário
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>

              <p className="text-white/60 text-sm">
                * O cadastro é regido pela Lei nº 9.608/98 - Lei do Voluntariado
              </p>
            </div>

            {/* Card Visual */}
            <div className="hidden md:block">
              <div className="relative">
                <div className="absolute inset-0 bg-white/10 rounded-3xl blur-2xl transform -rotate-3" />
                <Card className="relative bg-white/10 backdrop-blur-sm border-white/20 text-white">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <HandHeart className="w-6 h-6" />
                      Por que ser voluntário?
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center gap-3 p-3 bg-white/10 rounded-lg">
                      <span className="text-2xl font-bold">+500</span>
                      <span className="text-white/80">Voluntários ativos</span>
                    </div>
                    <div className="flex items-center gap-3 p-3 bg-white/10 rounded-lg">
                      <span className="text-2xl font-bold">48</span>
                      <span className="text-white/80">Profissões diferentes</span>
                    </div>
                    <div className="flex items-center gap-3 p-3 bg-white/10 rounded-lg">
                      <span className="text-2xl font-bold">5</span>
                      <span className="text-white/80">Estados atendidos</span>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================
          SOBRE NÓS
          ============================================ */}
      <section id="sobre" className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            {/* Imagem */}
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-secondary/20 rounded-3xl transform -rotate-3" />
              <div className="relative bg-white rounded-3xl p-8 shadow-lg">
                <img 
                  src="/images/logo-assistencia-social.png" 
                  alt="Assistência Social IASDMR" 
                  className="w-full h-auto max-w-md mx-auto"
                />
              </div>
            </div>

            {/* Conteúdo */}
            <div className="space-y-6">
              <span className="text-primary font-semibold">Sobre o Projeto</span>
              <h2 className="text-3xl md:text-4xl font-heading font-bold text-foreground">
                O que é o Bom Samaritano?
              </h2>
              <p className="text-muted-foreground text-lg leading-relaxed">
                {settings.about_text || 
                  'O Bom Samaritano é o braço social da Igreja Adventista do Sétimo Dia Movimento de Reforma, dedicado a levar esperança e assistência às comunidades mais necessitadas.'}
              </p>
              <p className="text-muted-foreground leading-relaxed">
                Através deste sistema, igrejas de todo o Brasil podem registrar suas 
                atividades assistenciais, desde distribuição de cestas básicas até 
                atendimentos de saúde, permitindo um acompanhamento centralizado 
                e gerando relatórios consolidados para associações e uniões.
              </p>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <FileText className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground">Relatórios Estatísticos</h4>
                    <p className="text-sm text-muted-foreground">Registre todas as atividades e atendimentos</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <Heart className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground">Gestão Financeira</h4>
                    <p className="text-sm text-muted-foreground">Controle receitas e despesas</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================
          PRÓXIMAS MISSÕES / EVENTOS
          ============================================ */}
      <section id="missoes" className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <span className="text-primary font-semibold">Calendário</span>
            <h2 className="text-3xl md:text-4xl font-heading font-bold text-foreground mt-2">
              Próximas Missões
            </h2>
            <p className="text-muted-foreground mt-4 max-w-2xl mx-auto">
              Confira as próximas ações sociais programadas pela União e participe 
              como voluntário ou contribuinte.
            </p>
          </div>

          {cmsLoading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : events.length > 0 ? (
            <>
              <div className="grid md:grid-cols-3 gap-6">
                {events.map((event) => (
                  <Card 
                    key={event.id} 
                    className="group overflow-hidden hover:shadow-lg transition-all duration-300 border-0 bg-card cursor-pointer"
                    onClick={() => navigate(`/eventos/${event.slug}`)}
                  >
                    {/* Imagem placeholder */}
                    <div className="h-48 bg-gradient-to-br from-assistencia-blue/20 to-assistencia-turquesa/30 flex items-center justify-center relative">
                      {event.image_url ? (
                        <img src={event.image_url} alt={event.title} className="w-full h-full object-cover" />
                      ) : (
                        <Calendar className="w-16 h-16 text-assistencia-blue/40" />
                      )}
                      {/* Badge de tipo */}
                      <Badge className={`absolute top-3 right-3 ${getEventTypeColor(event.event_type || 'evento')} text-white`}>
                        {getEventTypeLabel(event.event_type || 'evento')}
                      </Badge>
                    </div>
                    
                    <CardHeader>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                        <Calendar className="w-4 h-4" />
                        {format(new Date(event.start_date), "dd MMM yyyy", { locale: ptBR })}
                        {event.end_date && event.end_date !== event.start_date && (
                          <span>- {format(new Date(event.end_date), "dd MMM", { locale: ptBR })}</span>
                        )}
                      </div>
                      <CardTitle className="group-hover:text-primary transition-colors line-clamp-2">
                        {event.title}
                      </CardTitle>
                    </CardHeader>
                    
                    <CardContent>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
                        <MapPin className="w-4 h-4" />
                        {event.location || 'A definir'}
                      </div>
                      <CardDescription className="line-clamp-2">
                        {event.description || 'Mais informações em breve.'}
                      </CardDescription>
                      <Button variant="link" className="px-0 mt-4 text-primary">
                        Saiba mais <ChevronRight className="w-4 h-4 ml-1" />
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
              <div className="text-center mt-8">
                <Button variant="outline" onClick={() => navigate('/eventos')}>
                  Ver todos os eventos
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            </>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <Calendar className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>Nenhum evento programado no momento.</p>
            </div>
          )}
        </div>
      </section>

      {/* ============================================
          NOTÍCIAS
          ============================================ */}
      <section id="noticias" className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <span className="text-primary font-semibold">Fique por dentro</span>
            <h2 className="text-3xl md:text-4xl font-heading font-bold text-foreground mt-2">
              Últimas Notícias
            </h2>
            <p className="text-muted-foreground mt-4 max-w-2xl mx-auto">
              Acompanhe as novidades das ações sociais do Bom Samaritano
            </p>
          </div>

          {cmsLoading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : news.length > 0 ? (
            <>
              <div className="grid md:grid-cols-3 gap-6">
                {news.map((item) => (
                  <Card 
                    key={item.id} 
                    className="group overflow-hidden hover:shadow-lg transition-all duration-300 border-0 bg-card cursor-pointer"
                    onClick={() => navigate(`/noticias/${item.slug}`)}
                  >
                    {/* Imagem */}
                    <div className="h-48 bg-gradient-to-br from-assistencia-blue/20 to-assistencia-turquesa/30 flex items-center justify-center relative">
                      {item.image_url ? (
                        <img src={item.image_url} alt={item.title} className="w-full h-full object-cover" />
                      ) : (
                        <Newspaper className="w-16 h-16 text-assistencia-blue/40" />
                      )}
                      {/* Badge de categoria */}
                      {item.category && (
                        <Badge className={`absolute top-3 right-3 ${getCategoryColor(item.category)} text-white`}>
                          {getCategoryLabel(item.category)}
                        </Badge>
                      )}
                    </div>
                    
                    <CardHeader>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground mb-2">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          {format(new Date(item.published_at), "dd MMM yyyy", { locale: ptBR })}
                        </span>
                        <span className="flex items-center gap-1">
                          <Eye className="w-4 h-4" />
                          {item.views_count}
                        </span>
                      </div>
                      <CardTitle className="group-hover:text-primary transition-colors line-clamp-2">
                        {item.title}
                      </CardTitle>
                    </CardHeader>
                    
                    <CardContent>
                      <CardDescription className="line-clamp-3">
                        {item.excerpt || 'Clique para ler mais...'}
                      </CardDescription>
                      <Button variant="link" className="px-0 mt-4 text-primary">
                        Ler mais <ChevronRight className="w-4 h-4 ml-1" />
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
              <div className="text-center mt-8">
                <Button variant="outline" onClick={() => navigate('/noticias')}>
                  Ver todas as notícias
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            </>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <Newspaper className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>Nenhuma notícia disponível no momento.</p>
            </div>
          )}
        </div>
      </section>

      {/* ============================================
          FUNCIONALIDADES
          ============================================ */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <span className="text-primary font-semibold">Funcionalidades</span>
            <h2 className="text-3xl md:text-4xl font-heading font-bold text-foreground mt-2">
              O que você pode fazer
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <Card className="text-center border-0 shadow-md hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="mx-auto w-16 h-16 bg-gradient-to-br from-primary/20 to-primary/10 rounded-2xl flex items-center justify-center mb-4">
                  <FileText className="w-8 h-8 text-primary" />
                </div>
                <CardTitle>Relatórios Estatísticos</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-base">
                  Registre atividades assistenciais, atendimentos de saúde, 
                  doações e todas as ações sociais da sua igreja.
                </CardDescription>
              </CardContent>
            </Card>

            <Card className="text-center border-0 shadow-md hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="mx-auto w-16 h-16 bg-gradient-to-br from-primary/20 to-primary/10 rounded-2xl flex items-center justify-center mb-4">
                  <Heart className="w-8 h-8 text-primary" />
                </div>
                <CardTitle>Gestão Financeira</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-base">
                  Controle receitas, despesas e acompanhe o saldo financeiro 
                  das atividades assistenciais.
                </CardDescription>
              </CardContent>
            </Card>

            <Card className="text-center border-0 shadow-md hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="mx-auto w-16 h-16 bg-gradient-to-br from-primary/20 to-primary/10 rounded-2xl flex items-center justify-center mb-4">
                  <Users className="w-8 h-8 text-primary" />
                </div>
                <CardTitle>Gestão Hierárquica</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-base">
                  Sistema organizado por igrejas, associações e união 
                  para melhor controle e acompanhamento.
                </CardDescription>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* ============================================
          CTA - Chamada para Ação
          ============================================ */}
      <section className="py-20 bg-gradient-to-br from-assistencia-dark to-assistencia-blue text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-heading font-bold mb-4">
            Pronto para começar?
          </h2>
          <p className="text-white/80 text-lg mb-8 max-w-2xl mx-auto">
            Acesse o sistema e comece a registrar as atividades assistenciais 
            da sua igreja hoje mesmo.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              size="lg" 
              onClick={() => navigate("/auth")} 
              className="bg-white text-assistencia-dark hover:bg-white/90 font-semibold text-lg px-10"
            >
              Acessar Sistema
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
            <Button 
              size="lg" 
              variant="outline"
              onClick={() => navigate("/cadastro-voluntario")} 
              className="border-white text-white bg-white/10 hover:bg-white/20 font-semibold text-lg px-10"
            >
              Cadastrar como Voluntário
              <HandHeart className="ml-2 h-5 w-5" />
            </Button>
          </div>
        </div>
      </section>

      {/* ============================================
          FOOTER
          ============================================ */}
      <footer id="contato" className="bg-assistencia-dark text-white">
        <div className="container mx-auto px-4 py-16">
          <div className="grid md:grid-cols-4 gap-12">
            {/* Logo e Descrição */}
            <div className="md:col-span-2 space-y-4">
              <img 
                src="/images/logo-iasdmr-dourado.png" 
                alt="IASDMR" 
                className="h-16 w-auto brightness-0 invert opacity-90"
              />
              <p className="text-white/70 max-w-md">
                O Bom Samaritano é o sistema oficial de gestão de relatórios 
                de assistência social da Igreja Adventista do Sétimo Dia 
                Movimento de Reforma.
              </p>
              <div className="flex items-center gap-4 pt-4">
                <span className="text-sm text-white/50">Desenvolvido para a</span>
                <span className="text-sm font-semibold">União Central Brasileira</span>
              </div>
            </div>

            {/* Links Rápidos */}
            <div>
              <h4 className="font-heading font-semibold text-lg mb-4">Links Rápidos</h4>
              <ul className="space-y-3">
                <li>
                  <a href="#sobre" className="text-white/70 hover:text-white transition-colors">
                    Sobre o Projeto
                  </a>
                </li>
                <li>
                  <a onClick={() => navigate("/eventos")} className="text-white/70 hover:text-white transition-colors cursor-pointer">
                    Próximas Missões
                  </a>
                </li>
                <li>
                  <a onClick={() => navigate("/noticias")} className="text-white/70 hover:text-white transition-colors cursor-pointer">
                    Notícias
                  </a>
                </li>
                <li>
                  <a onClick={() => navigate("/cadastro-voluntario")} className="text-white/70 hover:text-white transition-colors cursor-pointer">
                    Seja Voluntário
                  </a>
                </li>
                <li>
                  <a onClick={() => navigate("/auth")} className="text-white/70 hover:text-white transition-colors cursor-pointer">
                    Acessar Sistema
                  </a>
                </li>
              </ul>
            </div>

            {/* Contato */}
            <div>
              <h4 className="font-heading font-semibold text-lg mb-4">Contato</h4>
              <ul className="space-y-3">
                <li className="flex items-center gap-3 text-white/70">
                  <Mail className="w-5 h-5" />
                  <span>{settings.contact_email || 'contato@iasdmr.org.br'}</span>
                </li>
                <li className="flex items-center gap-3 text-white/70">
                  <Phone className="w-5 h-5" />
                  <span>{settings.contact_phone || '(11) 0000-0000'}</span>
                </li>
                <li className="flex items-center gap-3 text-white/70">
                  <MapPin className="w-5 h-5" />
                  <span>{settings.contact_address || 'São Paulo, SP - Brasil'}</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Copyright */}
        <div className="border-t border-white/10">
          <div className="container mx-auto px-4 py-6">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              <p className="text-white/50 text-sm">
                © 2025 Bom Samaritano - IASDMR. Todos os direitos reservados.
              </p>
              <div className="flex items-center gap-2">
                <img 
                  src="/images/icon-iasdmr.png" 
                  alt="IASDMR" 
                  className="h-8 w-auto opacity-50"
                />
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
