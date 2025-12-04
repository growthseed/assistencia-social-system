import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { 
  CMSBanner, 
  CMSNews, 
  CMSEvent, 
  CMSStatistic,
  CMSSetting 
} from '@/integrations/supabase/types';

interface UseCMSReturn {
  // Estado
  loading: boolean;
  error: string | null;
  
  // Dados
  banners: CMSBanner[];
  news: CMSNews[];
  featuredNews: CMSNews[];
  events: CMSEvent[];
  featuredEvents: CMSEvent[];
  statistics: CMSStatistic[];
  settings: Record<string, any>;
  
  // Funções
  refreshAll: () => Promise<void>;
  getBanners: () => Promise<CMSBanner[]>;
  getNews: (limit?: number) => Promise<CMSNews[]>;
  getNewsById: (id: string) => Promise<CMSNews | null>;
  getNewsBySlug: (slug: string) => Promise<CMSNews | null>;
  getEvents: (limit?: number, type?: string) => Promise<CMSEvent[]>;
  getEventBySlug: (slug: string) => Promise<CMSEvent | null>;
  getSetting: (key: string) => any;
}

export const useCMS = (): UseCMSReturn => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [banners, setBanners] = useState<CMSBanner[]>([]);
  const [news, setNews] = useState<CMSNews[]>([]);
  const [events, setEvents] = useState<CMSEvent[]>([]);
  const [statistics, setStatistics] = useState<CMSStatistic[]>([]);
  const [settings, setSettings] = useState<Record<string, any>>({});

  // Carregar banners
  const getBanners = useCallback(async (): Promise<CMSBanner[]> => {
    const { data, error } = await supabase
      .from('cms_banners')
      .select('*')
      .eq('is_active', true)
      .order('display_order', { ascending: true });
    
    if (error) throw error;
    return data || [];
  }, []);

  // Carregar notícias
  const getNews = useCallback(async (limit = 10): Promise<CMSNews[]> => {
    const { data, error } = await supabase
      .from('cms_news')
      .select('*')
      .eq('is_published', true)
      .order('published_at', { ascending: false })
      .limit(limit);
    
    if (error) throw error;
    return data || [];
  }, []);

  // Buscar notícia por ID
  const getNewsById = useCallback(async (id: string): Promise<CMSNews | null> => {
    const { data, error } = await supabase
      .from('cms_news')
      .select('*')
      .eq('id', id)
      .single();
    
    if (error) return null;
    
    // Incrementar visualizações
    await supabase.rpc('increment_news_views', { news_id: id });
    
    return data;
  }, []);

  // Buscar notícia por slug
  const getNewsBySlug = useCallback(async (slug: string): Promise<CMSNews | null> => {
    const { data, error } = await supabase
      .from('cms_news')
      .select('*')
      .eq('slug', slug)
      .eq('is_published', true)
      .single();
    
    if (error) return null;
    
    if (data) {
      await supabase.rpc('increment_news_views', { news_id: data.id });
    }
    
    return data;
  }, []);

  // Carregar eventos
  const getEvents = useCallback(async (limit = 10, type?: string): Promise<CMSEvent[]> => {
    let query = supabase
      .from('cms_events')
      .select('*')
      .eq('is_published', true)
      .gte('end_date', new Date().toISOString())
      .order('start_date', { ascending: true })
      .limit(limit);
    
    if (type) {
      query = query.eq('event_type', type);
    }
    
    const { data, error } = await query;
    if (error) throw error;
    return data || [];
  }, []);

  // Buscar evento por slug
  const getEventBySlug = useCallback(async (slug: string): Promise<CMSEvent | null> => {
    const { data, error } = await supabase
      .from('cms_events')
      .select('*')
      .eq('slug', slug)
      .eq('is_published', true)
      .single();
    
    if (error) return null;
    return data;
  }, []);

  // Carregar estatísticas
  const loadStatistics = useCallback(async () => {
    const { data, error } = await supabase
      .from('cms_statistics')
      .select('*')
      .eq('is_active', true)
      .order('display_order', { ascending: true });
    
    if (error) throw error;
    return data || [];
  }, []);

  // Carregar configurações
  const loadSettings = useCallback(async () => {
    const { data, error } = await supabase
      .from('cms_settings')
      .select('*');
    
    if (error) throw error;
    
    const settingsMap: Record<string, any> = {};
    (data || []).forEach(item => {
      settingsMap[item.key] = item.value;
    });
    
    return settingsMap;
  }, []);

  // Obter configuração específica
  const getSetting = useCallback((key: string): any => {
    return settings[key];
  }, [settings]);

  // Carregar todos os dados
  const refreshAll = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const [
        bannersData,
        newsData,
        eventsData,
        statsData,
        settingsData
      ] = await Promise.all([
        getBanners(),
        getNews(6),
        getEvents(6),
        loadStatistics(),
        loadSettings(),
      ]);

      setBanners(bannersData);
      setNews(newsData);
      setEvents(eventsData);
      setStatistics(statsData);
      setSettings(settingsData);
    } catch (err: any) {
      console.error('Erro ao carregar CMS:', err);
      setError(err.message || 'Erro ao carregar dados');
    } finally {
      setLoading(false);
    }
  }, [getBanners, getNews, getEvents, loadStatistics, loadSettings]);

  // Carregar dados iniciais
  useEffect(() => {
    refreshAll();
  }, []);

  // Filtrar notícias e eventos em destaque
  const featuredNews = news.filter(n => n.is_featured);
  const featuredEvents = events.filter(e => e.is_featured);

  return {
    loading,
    error,
    banners,
    news,
    featuredNews,
    events,
    featuredEvents,
    statistics,
    settings,
    refreshAll,
    getBanners,
    getNews,
    getNewsById,
    getNewsBySlug,
    getEvents,
    getEventBySlug,
    getSetting,
  };
};

export default useCMS;
