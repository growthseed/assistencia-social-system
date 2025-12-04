import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { 
  ArrowRight, 
  Calendar, 
  Loader2, 
  Search,
  MapPin,
  Users,
  Clock
} from "lucide-react";
import { format, differenceInDays } from "date-fns";
import { ptBR } from "date-fns/locale";

interface Event {
  id: string;
  title: string;
  slug: string;
  description: string;
  image_url: string | null;
  event_type: string | null;
  location: string | null;
  start_date: string;
  end_date: string;
  is_featured: boolean;
  max_participants: number | null;
  current_participants: number;
}

const EventsList = () => {
  const navigate = useNavigate();
  const [events, setEvents] = useState<Event[]>([]);
  const [pastEvents, setPastEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [showPast, setShowPast] = useState(false);

  const eventTypes = [
    { value: 'missao', label: 'Missões' },
    { value: 'campanha', label: 'Campanhas' },
    { value: 'evento', label: 'Eventos' }
  ];

  useEffect(() => {
    const loadEvents = async () => {
      try {
        const now = new Date().toISOString();

        // Carregar eventos futuros
        const { data: upcoming, error } = await supabase
          .from('cms_events')
          .select('*')
          .eq('is_published', true)
          .gte('end_date', now)
          .order('start_date', { ascending: true });

        if (error) throw error;
        setEvents(upcoming || []);

        // Carregar eventos passados
        const { data: past } = await supabase
          .from('cms_events')
          .select('*')
          .eq('is_published', true)
          .lt('end_date', now)
          .order('start_date', { ascending: false })
          .limit(10);

        setPastEvents(past || []);

      } catch (error) {
        console.error('Erro ao carregar eventos:', error);
      } finally {
        setLoading(false);
      }
    };

    loadEvents();
  }, []);

  const getEventTypeLabel = (type: string | null) => {
    switch (type) {
      case 'missao': return 'Missão';
      case 'campanha': return 'Campanha';
      default: return 'Evento';
    }
  };

  const getEventTypeColor = (type: string | null) => {
    switch (type) {
      case 'missao': return 'bg-blue-500';
      case 'campanha': return 'bg-green-500';
      default: return 'bg-purple-500';
    }
  };

  const getEventStatus = (event: Event) => {
    const now = new Date();
    const startDate = new Date(event.start_date);
    const endDate = new Date(event.end_date);

    if (now < startDate) {
      const days = differenceInDays(startDate, now);
      if (days === 0) return { label: 'Começa hoje!', color: 'bg-amber-500' };
      if (days === 1) return { label: 'Amanhã', color: 'bg-amber-500' };
      if (days <= 7) return { label: `Em ${days} dias`, color: 'bg-blue-500' };
      return { label: format(startDate, "dd MMM", { locale: ptBR }), color: 'bg-gray-400' };
    } else if (now <= endDate) {
      return { label: 'Acontecendo agora', color: 'bg-green-500 animate-pulse' };
    } else {
      return { label: 'Encerrado', color: 'bg-gray-500' };
    }
  };

  // Filtrar eventos
  const filteredEvents = (showPast ? pastEvents : events).filter(item => {
    const matchesSearch = item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.location?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = !selectedType || item.event_type === selectedType;
    return matchesSearch && matchesType;
  });

  // Separar evento em destaque
  const featuredEvent = !showPast && !searchTerm && !selectedType 
    ? events.find(e => e.is_featured) 
    : null;
  const regularEvents = featuredEvent 
    ? filteredEvents.filter(e => e.id !== featuredEvent.id) 
    : filteredEvents;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur">
        <div className="container mx-auto px-4">
          <div className="flex h-16 items-center justify-between">
            <Link to="/" className="flex items-center gap-3">
              <img 
                src="/images/logo-assistencia-social.png" 
                alt="Bom Samaritano" 
                className="h-10 w-auto"
              />
            </Link>
            <nav className="hidden md:flex items-center gap-6">
              <Link to="/" className="text-sm font-medium text-muted-foreground hover:text-primary">
                Início
              </Link>
              <Link to="/noticias" className="text-sm font-medium text-muted-foreground hover:text-primary">
                Notícias
              </Link>
              <Link to="/eventos" className="text-sm font-medium text-primary">
                Eventos
              </Link>
              <Link to="/cadastro-voluntario" className="text-sm font-medium text-muted-foreground hover:text-primary">
                Seja Voluntário
              </Link>
            </nav>
            <Button onClick={() => navigate("/auth")} variant="default">
              Acessar Sistema
            </Button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <div className="bg-gradient-to-br from-assistencia-dark via-assistencia-blue to-assistencia-turquesa">
        <div className="container mx-auto px-4 py-16">
          <div className="max-w-2xl">
            <h1 className="text-4xl md:text-5xl font-heading font-bold text-white mb-4">
              Eventos e Missões
            </h1>
            <p className="text-white/80 text-lg">
              Confira as próximas ações sociais e participe como voluntário
            </p>
          </div>
        </div>
      </div>

      {/* Filtros */}
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
          {/* Busca */}
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Buscar eventos..." 
              className="pl-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {/* Filtros */}
          <div className="flex flex-wrap gap-2">
            <Button 
              variant={!showPast ? "default" : "outline"}
              size="sm"
              onClick={() => setShowPast(false)}
            >
              Próximos
            </Button>
            <Button 
              variant={showPast ? "default" : "outline"}
              size="sm"
              onClick={() => setShowPast(true)}
            >
              Passados
            </Button>
            <div className="w-px bg-border mx-2" />
            <Button 
              variant={selectedType === null ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedType(null)}
            >
              Todos
            </Button>
            {eventTypes.map((type) => (
              <Button 
                key={type.value}
                variant={selectedType === type.value ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedType(type.value)}
              >
                {type.label}
              </Button>
            ))}
          </div>
        </div>
      </div>

      {/* Conteúdo */}
      <div className="container mx-auto px-4 pb-16">
        {loading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : (
          <>
            {/* Evento em destaque */}
            {featuredEvent && (
              <Card 
                className="mb-12 overflow-hidden cursor-pointer hover:shadow-lg transition-shadow"
                onClick={() => navigate(`/eventos/${featuredEvent.slug}`)}
              >
                <div className="grid md:grid-cols-2 gap-0">
                  <div className="h-64 md:h-auto bg-gradient-to-br from-assistencia-blue/20 to-assistencia-turquesa/30 flex items-center justify-center">
                    {featuredEvent.image_url ? (
                      <img 
                        src={featuredEvent.image_url} 
                        alt={featuredEvent.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Calendar className="w-24 h-24 text-assistencia-blue/40" />
                    )}
                  </div>
                  <CardContent className="p-8 flex flex-col justify-center">
                    <div className="flex flex-wrap gap-2 mb-4">
                      <Badge className="bg-amber-500 text-white">
                        Destaque
                      </Badge>
                      <Badge className={`${getEventTypeColor(featuredEvent.event_type)} text-white`}>
                        {getEventTypeLabel(featuredEvent.event_type)}
                      </Badge>
                      <Badge className={`${getEventStatus(featuredEvent).color} text-white`}>
                        {getEventStatus(featuredEvent).label}
                      </Badge>
                    </div>
                    <h2 className="text-2xl md:text-3xl font-heading font-bold mb-4 hover:text-primary transition-colors">
                      {featuredEvent.title}
                    </h2>
                    <p className="text-muted-foreground mb-4 line-clamp-3">
                      {featuredEvent.description}
                    </p>
                    <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        {format(new Date(featuredEvent.start_date), "dd MMM yyyy", { locale: ptBR })}
                      </span>
                      {featuredEvent.location && (
                        <span className="flex items-center gap-1">
                          <MapPin className="w-4 h-4" />
                          {featuredEvent.location}
                        </span>
                      )}
                    </div>
                  </CardContent>
                </div>
              </Card>
            )}

            {/* Lista de eventos */}
            {regularEvents.length > 0 ? (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {regularEvents.map((event) => {
                  const status = getEventStatus(event);
                  return (
                    <Card 
                      key={event.id} 
                      className="overflow-hidden cursor-pointer hover:shadow-lg transition-all group"
                      onClick={() => navigate(`/eventos/${event.slug}`)}
                    >
                      <div className="h-48 bg-gradient-to-br from-assistencia-blue/20 to-assistencia-turquesa/30 flex items-center justify-center relative">
                        {event.image_url ? (
                          <img 
                            src={event.image_url} 
                            alt={event.title}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <Calendar className="w-16 h-16 text-assistencia-blue/40" />
                        )}
                        <div className="absolute top-3 left-3 flex flex-wrap gap-2">
                          <Badge className={`${getEventTypeColor(event.event_type)} text-white`}>
                            {getEventTypeLabel(event.event_type)}
                          </Badge>
                        </div>
                        <Badge className={`absolute top-3 right-3 ${status.color} text-white`}>
                          {status.label}
                        </Badge>
                      </div>
                      <CardHeader className="pb-2">
                        <CardTitle className="line-clamp-2 group-hover:text-primary transition-colors">
                          {event.title}
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-muted-foreground line-clamp-2 mb-4 text-sm">
                          {event.description}
                        </p>
                        <div className="space-y-2 text-sm text-muted-foreground">
                          <div className="flex items-center gap-2">
                            <Calendar className="w-4 h-4" />
                            <span>
                              {format(new Date(event.start_date), "dd MMM yyyy", { locale: ptBR })}
                              {event.end_date !== event.start_date && (
                                <> - {format(new Date(event.end_date), "dd MMM", { locale: ptBR })}</>
                              )}
                            </span>
                          </div>
                          {event.location && (
                            <div className="flex items-center gap-2">
                              <MapPin className="w-4 h-4" />
                              <span className="line-clamp-1">{event.location}</span>
                            </div>
                          )}
                        </div>
                        <Button variant="link" className="p-0 h-auto mt-4 text-primary">
                          Ver detalhes <ArrowRight className="w-4 h-4 ml-1" />
                        </Button>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-12">
                <Calendar className="w-16 h-16 mx-auto mb-4 text-muted-foreground/50" />
                <p className="text-muted-foreground">
                  {showPast 
                    ? "Nenhum evento passado encontrado" 
                    : "Nenhum evento programado no momento"
                  }
                </p>
              </div>
            )}
          </>
        )}
      </div>

      {/* CTA Voluntário */}
      <section className="py-16 bg-gradient-to-br from-green-600 to-emerald-700 text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-heading font-bold mb-4">
            Quer participar das nossas ações?
          </h2>
          <p className="text-white/80 text-lg mb-8 max-w-2xl mx-auto">
            Cadastre-se como voluntário e faça parte da nossa equipe que transforma vidas
          </p>
          <Button 
            size="lg" 
            onClick={() => navigate("/cadastro-voluntario")} 
            className="bg-white text-green-700 hover:bg-white/90 font-semibold"
          >
            Cadastre-se como Voluntário
            <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-assistencia-dark text-white py-8">
        <div className="container mx-auto px-4 text-center">
          <p className="text-white/60 text-sm">
            © 2025 Bom Samaritano - IASDMR. Todos os direitos reservados.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default EventsList;
