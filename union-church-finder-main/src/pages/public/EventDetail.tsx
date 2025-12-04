import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { 
  ArrowLeft, 
  Calendar, 
  MapPin,
  Clock,
  Users,
  Loader2, 
  Share2,
  Facebook,
  Twitter,
  Linkedin,
  Copy,
  Check,
  ExternalLink,
  HandHeart
} from "lucide-react";
import { format, differenceInDays } from "date-fns";
import { ptBR } from "date-fns/locale";
import { toast } from "sonner";

interface Event {
  id: string;
  title: string;
  slug: string;
  description: string;
  content: string | null;
  image_url: string | null;
  event_type: string | null;
  location: string | null;
  start_date: string;
  end_date: string;
  registration_url: string | null;
  max_participants: number | null;
  current_participants: number;
  is_featured: boolean;
}

const EventDetail = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const [event, setEvent] = useState<Event | null>(null);
  const [relatedEvents, setRelatedEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const loadEvent = async () => {
      if (!slug) return;

      try {
        // Carregar evento
        const { data, error } = await supabase
          .from('cms_events')
          .select('*')
          .eq('slug', slug)
          .eq('is_published', true)
          .single();

        if (error) throw error;
        setEvent(data);

        // Carregar eventos relacionados
        const { data: related } = await supabase
          .from('cms_events')
          .select('*')
          .eq('is_published', true)
          .neq('id', data.id)
          .gte('end_date', new Date().toISOString())
          .order('start_date', { ascending: true })
          .limit(3);

        setRelatedEvents(related || []);

      } catch (error) {
        console.error('Erro ao carregar evento:', error);
        toast.error('Evento não encontrado');
        navigate('/eventos');
      } finally {
        setLoading(false);
      }
    };

    loadEvent();
  }, [slug, navigate]);

  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';

  const handleShare = (platform: string) => {
    const text = event?.title || '';
    let url = '';

    switch (platform) {
      case 'facebook':
        url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`;
        break;
      case 'twitter':
        url = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(shareUrl)}`;
        break;
      case 'linkedin':
        url = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`;
        break;
      case 'copy':
        navigator.clipboard.writeText(shareUrl);
        setCopied(true);
        toast.success('Link copiado!');
        setTimeout(() => setCopied(false), 2000);
        return;
    }

    if (url) {
      window.open(url, '_blank', 'width=600,height=400');
    }
  };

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
      if (days === 1) return { label: 'Começa amanhã', color: 'bg-amber-500' };
      return { label: `Em ${days} dias`, color: 'bg-blue-500' };
    } else if (now <= endDate) {
      return { label: 'Em andamento', color: 'bg-green-500' };
    } else {
      return { label: 'Encerrado', color: 'bg-gray-500' };
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!event) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center">
        <Calendar className="w-16 h-16 text-muted-foreground mb-4" />
        <h1 className="text-2xl font-bold mb-2">Evento não encontrado</h1>
        <p className="text-muted-foreground mb-4">O evento que você procura não existe ou foi removido.</p>
        <Button onClick={() => navigate('/eventos')}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Ver todos os eventos
        </Button>
      </div>
    );
  }

  const status = getEventStatus(event);
  const isEventActive = new Date() <= new Date(event.end_date);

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
            </nav>
            <Button onClick={() => navigate("/auth")} variant="default">
              Acessar Sistema
            </Button>
          </div>
        </div>
      </header>

      {/* Hero do evento */}
      <div className="bg-gradient-to-br from-assistencia-dark via-assistencia-blue to-assistencia-turquesa">
        <div className="container mx-auto px-4 py-12 md:py-20">
          <Button 
            variant="ghost" 
            className="text-white bg-white/10 hover:text-white hover:bg-white/20 mb-6"
            onClick={() => navigate('/eventos')}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Voltar para eventos
          </Button>

          <div className="max-w-4xl">
            <div className="flex flex-wrap gap-2 mb-4">
              <Badge className={`${getEventTypeColor(event.event_type)} text-white`}>
                {getEventTypeLabel(event.event_type)}
              </Badge>
              <Badge className={`${status.color} text-white`}>
                {status.label}
              </Badge>
              {event.is_featured && (
                <Badge className="bg-amber-500 text-white">
                  Destaque
                </Badge>
              )}
            </div>
            
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-heading font-bold text-white mb-6">
              {event.title}
            </h1>

            <div className="flex flex-wrap gap-6 text-white/90">
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                <span>
                  {format(new Date(event.start_date), "dd 'de' MMMM", { locale: ptBR })}
                  {event.end_date !== event.start_date && (
                    <> a {format(new Date(event.end_date), "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}</>
                  )}
                  {event.end_date === event.start_date && (
                    <> de {format(new Date(event.start_date), "yyyy", { locale: ptBR })}</>
                  )}
                </span>
              </div>
              {event.location && (
                <div className="flex items-center gap-2">
                  <MapPin className="w-5 h-5" />
                  <span>{event.location}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Conteúdo */}
      <div className="container mx-auto px-4 py-12">
        <div className="grid lg:grid-cols-3 gap-12">
          {/* Detalhes principais */}
          <article className="lg:col-span-2">
            {event.image_url && (
              <img 
                src={event.image_url} 
                alt={event.title}
                className="w-full h-64 md:h-96 object-cover rounded-xl mb-8"
              />
            )}

            {event.description && (
              <p className="text-xl text-muted-foreground mb-8 leading-relaxed border-l-4 border-primary pl-4">
                {event.description}
              </p>
            )}

            {event.content && (
              <div className="prose prose-lg max-w-none mb-8">
                {event.content.split('\n\n').map((paragraph, index) => (
                  <p key={index} className="text-foreground leading-relaxed mb-4">
                    {paragraph}
                  </p>
                ))}
              </div>
            )}

            {/* Informações adicionais */}
            <Card className="mb-8">
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold mb-4">Informações do Evento</h3>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="flex items-start gap-3">
                    <Calendar className="w-5 h-5 text-primary mt-0.5" />
                    <div>
                      <p className="font-medium">Data</p>
                      <p className="text-muted-foreground">
                        {format(new Date(event.start_date), "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
                        {event.end_date !== event.start_date && (
                          <> até {format(new Date(event.end_date), "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}</>
                        )}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Clock className="w-5 h-5 text-primary mt-0.5" />
                    <div>
                      <p className="font-medium">Horário</p>
                      <p className="text-muted-foreground">
                        {format(new Date(event.start_date), "HH:mm", { locale: ptBR })}
                      </p>
                    </div>
                  </div>
                  {event.location && (
                    <div className="flex items-start gap-3">
                      <MapPin className="w-5 h-5 text-primary mt-0.5" />
                      <div>
                        <p className="font-medium">Local</p>
                        <p className="text-muted-foreground">{event.location}</p>
                      </div>
                    </div>
                  )}
                  {event.max_participants && (
                    <div className="flex items-start gap-3">
                      <Users className="w-5 h-5 text-primary mt-0.5" />
                      <div>
                        <p className="font-medium">Vagas</p>
                        <p className="text-muted-foreground">
                          {event.current_participants} / {event.max_participants} participantes
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Compartilhar */}
            <div className="pt-8 border-t">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <Share2 className="w-5 h-5" />
                Compartilhar este evento
              </h3>
              <div className="flex flex-wrap gap-3">
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => handleShare('facebook')}
                >
                  <Facebook className="w-4 h-4 mr-2" />
                  Facebook
                </Button>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => handleShare('twitter')}
                >
                  <Twitter className="w-4 h-4 mr-2" />
                  Twitter
                </Button>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => handleShare('linkedin')}
                >
                  <Linkedin className="w-4 h-4 mr-2" />
                  LinkedIn
                </Button>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => handleShare('copy')}
                >
                  {copied ? (
                    <Check className="w-4 h-4 mr-2 text-green-500" />
                  ) : (
                    <Copy className="w-4 h-4 mr-2" />
                  )}
                  Copiar link
                </Button>
              </div>
            </div>
          </article>

          {/* Sidebar */}
          <aside className="space-y-6">
            {/* CTA de inscrição */}
            {isEventActive && (
              <Card className="bg-gradient-to-br from-primary to-primary/80 text-white border-0">
                <CardContent className="p-6">
                  <h3 className="text-xl font-semibold mb-2">Participe deste evento!</h3>
                  <p className="text-white/80 text-sm mb-4">
                    Não perca a oportunidade de fazer parte desta ação social.
                  </p>
                  {event.registration_url ? (
                    <Button 
                      variant="secondary" 
                      className="w-full"
                      onClick={() => window.open(event.registration_url || '', '_blank')}
                    >
                      <ExternalLink className="w-4 h-4 mr-2" />
                      Inscreva-se
                    </Button>
                  ) : (
                    <Button 
                      variant="secondary" 
                      className="w-full"
                      onClick={() => navigate('/cadastro-voluntario')}
                    >
                      <HandHeart className="w-4 h-4 mr-2" />
                      Quero ser voluntário
                    </Button>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Eventos relacionados */}
            {relatedEvents.length > 0 && (
              <div>
                <h3 className="text-lg font-semibold mb-4">Outros Eventos</h3>
                <div className="space-y-4">
                  {relatedEvents.map((item) => (
                    <Card 
                      key={item.id} 
                      className="cursor-pointer hover:shadow-md transition-shadow"
                      onClick={() => navigate(`/eventos/${item.slug}`)}
                    >
                      <CardContent className="p-4">
                        <Badge className={`${getEventTypeColor(item.event_type)} text-white text-xs mb-2`}>
                          {getEventTypeLabel(item.event_type)}
                        </Badge>
                        <h4 className="font-medium line-clamp-2 hover:text-primary transition-colors">
                          {item.title}
                        </h4>
                        <p className="text-sm text-muted-foreground mt-2 flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {format(new Date(item.start_date), "dd MMM yyyy", { locale: ptBR })}
                        </p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            {/* CTA Voluntário */}
            <Card className="bg-gradient-to-br from-green-600 to-emerald-700 text-white border-0">
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold mb-2">Seja um Voluntário</h3>
                <p className="text-white/80 text-sm mb-4">
                  Faça parte da nossa equipe e ajude a transformar vidas.
                </p>
                <Button 
                  variant="secondary" 
                  className="w-full"
                  onClick={() => navigate('/cadastro-voluntario')}
                >
                  Cadastre-se agora
                </Button>
              </CardContent>
            </Card>
          </aside>
        </div>
      </div>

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

export default EventDetail;
