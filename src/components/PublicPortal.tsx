import React, { useState, useEffect, useMemo } from 'react';
import {
  Calendar,
  MapPin,
  Megaphone,
  BookOpen,
  Church,
  ChevronRight,
  Search,
  Crosshair,
  Clock,
  Phone,
  Mail,
  ExternalLink,
  Check,
  User as UserIcon,
  Home,
  X,
  Compass,
  Building,
  Heart,
  Users,
  Lock,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { api } from '../api';
import { Congregation, EventItem, Announcement, Department, User, Workspace } from '../types';
import { AuthForm } from './AuthForm';

interface PublicPortalProps {
  currentUser: User | null;
  onOpenLogin?: () => void;
  onGoToDashboard?: () => void;
  onAuthSuccess?: (user: User, workspace?: Workspace) => void;
  onViewOnboarding?: () => void;
  initialTab?: PublicTab;
}

type PublicTab = 'inicio' | 'eventos' | 'congregacoes' | 'sobre' | 'comunicados' | 'conta';

function calculateDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Radio de la Tierra en km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

export const PublicPortal: React.FC<PublicPortalProps> = ({
  currentUser,
  onOpenLogin,
  onGoToDashboard,
  onAuthSuccess,
  onViewOnboarding,
  initialTab = 'inicio',
}) => {
  const [activeTab, setActiveTab] = useState<PublicTab>(initialTab);
  const [congregations, setCongregations] = useState<Congregation[]>([]);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectNotice, setSelectNotice] = useState<string | null>(null);

  // Congregación de referencia guardada en el cliente
  const [selectedCongregationId, setSelectedCongregationId] = useState<number | null>(() => {
    const saved = localStorage.getItem('admadureira_public_congregation_id');
    return saved ? parseInt(saved, 10) : null;
  });

  // Estado del buscador de congregaciones
  const [searchQuery, setSearchQuery] = useState('');
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [locatingUser, setLocatingUser] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);

  // Carga de datos públicos iniciales
  useEffect(() => {
    const loadPublicData = async () => {
      setLoading(true);
      try {
        const [congList, evList, annList, depList] = await Promise.all([
          api.fetchPublicCongregations().catch(() => []),
          api.fetchPublicEvents().catch(() => []),
          api.fetchPublicAnnouncements().catch(() => []),
          api.fetchPublicDepartments().catch(() => []),
        ]);

        setCongregations(congList);
        setEvents(evList);
        setAnnouncements(annList);
        setDepartments(depList);

        // Si no hay congregación de referencia seleccionada, tomar Madrid o la primera
        if (!selectedCongregationId && congList.length > 0) {
          const defaultCong = congList.find((c) => c.city === 'Madrid') || congList[0];
          setSelectedCongregationId(defaultCong.id);
        }
      } catch (err) {
        console.error('Error al cargar contenido público:', err);
      } finally {
        setLoading(false);
      }
    };

    loadPublicData();
  }, []);

  const handleSelectCongregation = (id: number) => {
    setSelectedCongregationId(id);
    localStorage.setItem('admadureira_public_congregation_id', String(id));
    const selected = congregations.find((c) => c.id === id);
    setSelectNotice(`Congregação "${selected?.name || 'Sede'}" selecionada como sua igreja de referência.`);
    setTimeout(() => setSelectNotice(null), 4000);
  };

  const handleRequestLocation = () => {
    if (!navigator.geolocation) {
      setLocationError('Seu navegador não suporta geolocalização.');
      return;
    }

    setLocatingUser(true);
    setLocationError(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserCoords({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
        setLocatingUser(false);
      },
      (err) => {
        setLocatingUser(false);
        setLocationError(
          err.code === 1
            ? 'Permissão de localização negada pelo visitante.'
            : 'Não foi possível obter sua localização geográfica.'
        );
      },
      { timeout: 10000, enableHighAccuracy: false }
    );
  };

  // Congregación de referencia actual
  const currentSelectedCongregation = useMemo(() => {
    return congregations.find((c) => c.id === selectedCongregationId) || congregations[0] || null;
  }, [congregations, selectedCongregationId]);

  // Lista de congregaciones filtradas y ordenadas por distancia
  const processedCongregations = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();

    let list = congregations.map((cong) => {
      let distanceKm: number | null = null;
      if (userCoords) {
        const cLat = typeof cong.lat === 'number' ? cong.lat : (cong.latitude ? parseFloat(String(cong.latitude)) : null);
        const cLng = typeof cong.lng === 'number' ? cong.lng : (cong.longitude ? parseFloat(String(cong.longitude)) : null);
        if (cLat !== null && cLng !== null && !isNaN(cLat) && !isNaN(cLng)) {
          distanceKm = calculateDistanceKm(
            userCoords.lat,
            userCoords.lng,
            cLat,
            cLng
          );
        }
      }
      return {
        ...cong,
        distanceKm,
      };
    });

    if (q) {
      list = list.filter((c) => {
        return (
          c.name.toLowerCase().includes(q) ||
          c.city.toLowerCase().includes(q) ||
          (c.postalCode && c.postalCode.toLowerCase().includes(q)) ||
          (c.address && c.address.toLowerCase().includes(q))
        );
      });
    }

    if (userCoords) {
      list.sort((a, b) => {
        if (a.distanceKm === null) return 1;
        if (b.distanceKm === null) return -1;
        return a.distanceKm - b.distanceKm;
      });
    }

    return list;
  }, [congregations, searchQuery, userCoords]);

  // Eventos de la congregação seleccionada o generales
  const displayedEvents = useMemo(() => {
    if (!selectedCongregationId) return events;
    return events.filter(
      (ev) => !ev.congregationId || ev.congregationId === selectedCongregationId
    );
  }, [events, selectedCongregationId]);

  // Formateador de fecha para eventos estilo "Dom, 09 de Nov • 18:00"
  const formatEventDate = (isoString: string) => {
    try {
      const d = new Date(isoString);
      const days = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
      const months = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
      const dayName = days[d.getDay()];
      const dayNum = String(d.getDate()).padStart(2, '0');
      const monthName = months[d.getMonth()];
      const hours = String(d.getHours()).padStart(2, '0');
      const minutes = String(d.getMinutes()).padStart(2, '0');
      return `${dayName}, ${dayNum} de ${monthName} • ${hours}:${minutes}`;
    } catch {
      return isoString;
    }
  };

  return (
    <div className="min-h-screen bg-[#050507] text-white flex flex-col font-sans select-none antialiased selection:bg-white/20">
      {/* ============================================================ */}
      {/* BARRA SUPERIOR INSTITUCIONAL (Fiel à foto da maqueta)        */}
      {/* ============================================================ */}
      <header className="sticky top-0 z-40 bg-[#050507]/95 backdrop-blur-xl border-b border-white/[0.08]">
        <div className="max-w-xl mx-auto px-4 h-16 flex items-center justify-between">
          {/* Logo eclesiástico: Cruz em círculo + ADM MADUREIRA */}
          <button
            type="button"
            onClick={() => setActiveTab('inicio')}
            className="flex items-center gap-2.5 text-left group"
          >
            <div className="w-10 h-10 rounded-full border border-white/20 bg-black/60 flex items-center justify-center text-white shadow-sm group-hover:border-white/40 transition-all overflow-hidden p-1.5">
              <img
                src="/assets/aistudio/logo_madureira_white_transparent.png"
                alt="Logo AD Madureira"
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <div className="text-[13px] font-black uppercase tracking-wider text-white leading-tight">
                ADM
              </div>
              <div className="text-[13px] font-extrabold tracking-tight text-white leading-tight">
                MADUREIRA
              </div>
            </div>
          </button>

          <div className="flex items-center gap-2">
            {onViewOnboarding && (
              <button
                type="button"
                onClick={onViewOnboarding}
                className="text-[12px] font-semibold text-neutral-300 hover:text-white px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/10 flex items-center gap-1.5 transition-all cursor-pointer shadow-sm active:scale-95"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                <span>Apresentação</span>
              </button>
            )}

            {!currentUser && onOpenLogin && (
              <button
                type="button"
                onClick={onOpenLogin}
                className="h-9 px-3.5 rounded-full bg-white text-black font-semibold text-[12px] flex items-center gap-1.5 hover:bg-neutral-200 transition-colors shadow-sm cursor-pointer"
              >
                <UserIcon className="w-3.5 h-3.5" />
                <span>Iniciar sessão</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* ============================================================ */}
      {/* CONTEÚDO PRINCIPAL (Página integrada sem janelas flutuantes)  */}
      {/* ============================================================ */}
      <main className="flex-1 max-w-xl w-full mx-auto pb-28 pt-2 px-4 space-y-6">
        {/* Aviso elegante quando uma congregação é selecionada */}
        {selectNotice && (
          <div className="bg-emerald-950/40 border border-emerald-500/30 text-emerald-300 px-4 py-3 rounded-2xl text-[13px] flex items-center justify-between gap-3 shadow-lg animate-fadeIn">
            <div className="flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{selectNotice}</span>
            </div>
            <button onClick={() => setSelectNotice(null)} className="text-neutral-400 hover:text-white text-xs">✕</button>
          </div>
        )}

        {/* ============================================================ */}
        {/* ABA 1: INÍCIO (Exatamente como na foto enviada pelo usuário)  */}
        {/* ============================================================ */}
        {activeTab === 'inicio' && (
          <div className="space-y-6 animate-fadeIn">
            {/* 1. Hero Banner com imagem de adoração e tipografia do mockup */}
            <div className="relative rounded-3xl overflow-hidden border border-white/10 bg-[#0e0e12] shadow-2xl">
              <div
                className="absolute inset-0 bg-cover bg-center filter brightness-[0.55]"
                style={{
                  backgroundImage: `url('/assets/aistudio/IMG_6900_3_105a2011.JPG')`,
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#08080a] via-[#08080a]/65 to-transparent" />

              <div className="relative p-6 pt-11 pb-8 space-y-2.5 z-10">
                <div className="text-[11px] font-bold tracking-[0.25em] uppercase text-neutral-400">
                  B E M - V I N D O &nbsp; À
                </div>
                <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight">
                  ADM Madureira
                </h1>
                <p className="text-[15px] text-neutral-300 font-normal leading-relaxed">
                  União, adoração e serviço ao Reino.
                </p>
                <div className="w-12 h-1 bg-white/40 rounded-full mt-3" />
              </div>
            </div>

            {/* 2. Card Integrado: "Encontre uma congregação" (Navega para a página integrada) */}
            <button
              type="button"
              onClick={() => setActiveTab('congregacoes')}
              className="w-full text-left p-4 rounded-2xl bg-[#0e0e12] hover:bg-[#14141a] border border-white/15 hover:border-white/25 transition-all flex items-center justify-between gap-4 group shadow-sm active:scale-[0.99]"
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-11 h-11 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center shrink-0 text-white group-hover:scale-105 transition-transform">
                  <MapPin className="w-5 h-5 text-white" />
                </div>
                <div className="min-w-0">
                  <div className="text-[15px] font-bold text-white tracking-tight truncate">
                    {currentSelectedCongregation ? currentSelectedCongregation.name : 'Encontre uma congregação'}
                  </div>
                  <div className="text-[13px] text-[#8E8E93] truncate">
                    {currentSelectedCongregation
                      ? `${currentSelectedCongregation.city} • Toque para trocar de igreja`
                      : 'Selecione a igreja mais próxima de você.'}
                  </div>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-[#8E8E93] group-hover:text-white shrink-0 transition-colors" />
            </button>

            {/* 3. Seção: Acesso livre (Grid 2x2 idêntico à imagem) */}
            <div className="space-y-3">
              <div>
                <h2 className="text-[20px] font-bold text-white tracking-tight">
                  Acesso livre
                </h2>
                <p className="text-[13px] text-[#8E8E93]">
                  Conteúdos e informações disponíveis para todos.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {/* 1. Eventos */}
                <button
                  type="button"
                  onClick={() => setActiveTab('eventos')}
                  className="p-4 rounded-2xl bg-[#0e0e12] hover:bg-[#14141a] border border-white/10 hover:border-white/20 transition-all text-left flex flex-col justify-between h-[112px] group"
                >
                  <div className="flex items-center justify-between w-full">
                    <Calendar className="w-5 h-5 text-white" />
                    <ChevronRight className="w-4 h-4 text-[#8E8E93] group-hover:text-white transition-colors" />
                  </div>
                  <div>
                    <div className="text-[15px] font-bold text-white tracking-tight">Eventos</div>
                    <div className="text-[12px] text-[#8E8E93] line-clamp-1">
                      Cultos, congressos e atividades.
                    </div>
                  </div>
                </button>

                {/* 2. Comunicados */}
                <button
                  type="button"
                  onClick={() => setActiveTab('comunicados')}
                  className="p-4 rounded-2xl bg-[#0e0e12] hover:bg-[#14141a] border border-white/10 hover:border-white/20 transition-all text-left flex flex-col justify-between h-[112px] group"
                >
                  <div className="flex items-center justify-between w-full">
                    <Megaphone className="w-5 h-5 text-white" />
                    <ChevronRight className="w-4 h-4 text-[#8E8E93] group-hover:text-white transition-colors" />
                  </div>
                  <div>
                    <div className="text-[15px] font-bold text-white tracking-tight">Comunicados</div>
                    <div className="text-[12px] text-[#8E8E93] line-clamp-1">
                      Avisos e informações oficiais.
                    </div>
                  </div>
                </button>

                {/* 3. Congregações */}
                <button
                  type="button"
                  onClick={() => setActiveTab('congregacoes')}
                  className="p-4 rounded-2xl bg-[#0e0e12] hover:bg-[#14141a] border border-white/10 hover:border-white/20 transition-all text-left flex flex-col justify-between h-[112px] group"
                >
                  <div className="flex items-center justify-between w-full">
                    <Church className="w-5 h-5 text-white" />
                    <ChevronRight className="w-4 h-4 text-[#8E8E93] group-hover:text-white transition-colors" />
                  </div>
                  <div>
                    <div className="text-[15px] font-bold text-white tracking-tight">Congregações</div>
                    <div className="text-[12px] text-[#8E8E93] line-clamp-1">
                      Conheça todas as nossas igrejas.
                    </div>
                  </div>
                </button>

                {/* 4. Sobre nós */}
                <button
                  type="button"
                  onClick={() => setActiveTab('sobre')}
                  className="p-4 rounded-2xl bg-[#0e0e12] hover:bg-[#14141a] border border-white/10 hover:border-white/20 transition-all text-left flex flex-col justify-between h-[112px] group"
                >
                  <div className="flex items-center justify-between w-full">
                    <BookOpen className="w-5 h-5 text-white" />
                    <ChevronRight className="w-4 h-4 text-[#8E8E93] group-hover:text-white transition-colors" />
                  </div>
                  <div>
                    <div className="text-[15px] font-bold text-white tracking-tight">Sobre nós</div>
                    <div className="text-[12px] text-[#8E8E93] line-clamp-1">
                      Nossa história, missão e valores.
                    </div>
                  </div>
                </button>
              </div>
            </div>

            {/* 4. Seção: Próximos eventos (Card com foto e estilo idêntico à imagem) */}
            <div className="space-y-3 pt-1">
              <div className="flex items-center justify-between">
                <h2 className="text-[20px] font-bold text-white tracking-tight">
                  Próximos eventos
                </h2>
                <button
                  type="button"
                  onClick={() => setActiveTab('eventos')}
                  className="text-[13px] text-neutral-400 hover:text-white font-medium inline-flex items-center gap-1 transition-colors"
                >
                  <span>Ver todos</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Card fiel à imagem da maqueta */}
              <div
                onClick={() => setActiveTab('eventos')}
                className="rounded-2xl bg-[#0e0e12] border border-white/10 overflow-hidden flex flex-row items-center gap-4 p-3.5 hover:border-white/20 transition-all cursor-pointer shadow-sm group"
              >
                <div className="w-24 sm:w-28 h-24 rounded-xl overflow-hidden relative shrink-0 border border-white/10 bg-neutral-900">
                  <img
                    src="/assets/aistudio/IMG_6901_3_d2d20f41.JPG"
                    alt="Culto Geral"
                    className="w-full h-full object-cover filter brightness-90 group-hover:scale-105 transition-transform"
                  />
                </div>

                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex items-center gap-1.5 text-[12px] text-[#8E8E93] font-medium">
                    <Calendar className="w-3.5 h-3.5 text-white" />
                    <span>Dom, 09 de Nov • 18:00</span>
                  </div>

                  <h3 className="text-[17px] sm:text-[18px] font-bold text-white tracking-tight leading-snug">
                    Culto Geral
                  </h3>

                  <div className="flex items-center gap-1.5 text-[13px] text-neutral-300">
                    <MapPin className="w-3.5 h-3.5 text-[#8E8E93] shrink-0" />
                    <span className="truncate">ADM Madureira Madrid</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* ABA 2: EVENTOS PÚBLICOS (Página Integrada)                   */}
        {/* ============================================================ */}
        {activeTab === 'eventos' && (
          <div className="space-y-5 animate-fadeIn">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <h1 className="text-2xl font-extrabold text-white tracking-tight">
                  Cultos e Atividades
                </h1>
                <p className="text-[13px] text-[#8E8E93] mt-0.5">
                  Programação solene aberta a todos os visitantes e famílias.
                </p>
              </div>
              <button
                onClick={() => setActiveTab('inicio')}
                className="text-[12px] text-neutral-400 hover:text-white px-3 py-1.5 rounded-xl bg-white/5 border border-white/10"
              >
                ← Voltar
              </button>
            </div>

            {/* Filtro por congregação */}
            <div className="flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
              <button
                type="button"
                onClick={() => setSelectedCongregationId(null)}
                className={`px-3.5 py-1.5 rounded-xl text-[13px] font-semibold transition-all shrink-0 ${
                  selectedCongregationId === null
                    ? 'bg-white text-black shadow-sm'
                    : 'bg-[#121216] text-[#8E8E93] hover:text-white border border-white/10'
                }`}
              >
                Todas as Sedes
              </button>
              {congregations.map((cong) => (
                <button
                  key={cong.id}
                  type="button"
                  onClick={() => setSelectedCongregationId(cong.id)}
                  className={`px-3.5 py-1.5 rounded-xl text-[13px] font-semibold transition-all shrink-0 ${
                    selectedCongregationId === cong.id
                      ? 'bg-white text-black shadow-sm'
                      : 'bg-[#121216] text-[#8E8E93] hover:text-white border border-white/10'
                  }`}
                >
                  {cong.city}
                </button>
              ))}
            </div>

            {/* Listado de eventos */}
            <div className="space-y-3.5">
              {displayedEvents.length === 0 ? (
                <div className="p-8 text-center rounded-2xl bg-[#121216] border border-white/10 text-neutral-400 text-sm">
                  Nenhum evento agendado para o filtro selecionado.
                </div>
              ) : (
                displayedEvents.map((ev) => (
                  <div
                    key={ev.id}
                    className="rounded-2xl bg-[#0e0e12] border border-white/10 p-5 space-y-3 hover:border-white/20 transition-all"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-1">
                        <div className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider">
                          {ev.eventType === 'service'
                            ? 'Culto Eclesiástico'
                            : ev.eventType === 'congress'
                            ? 'Congresso Geral'
                            : 'Reunião Solene'}
                        </div>
                        <h3 className="text-[18px] font-bold text-white tracking-tight leading-snug">
                          {ev.title}
                        </h3>
                      </div>
                      <span className="px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-[11px] font-mono text-neutral-300 shrink-0">
                        Capacidade: {ev.maxCapacity}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[13px] text-neutral-300 pt-1">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-white shrink-0" />
                        <span>{formatEventDate(ev.startsAt)}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-white shrink-0" />
                        <span className="truncate">{ev.location}</span>
                      </div>
                      {ev.responsibleName && (
                        <div className="flex items-center gap-2 sm:col-span-2">
                          <Users className="w-4 h-4 text-[#8E8E93] shrink-0" />
                          <span className="text-[#8E8E93]">Direção: {ev.responsibleName}</span>
                        </div>
                      )}
                    </div>

                    {ev.description && (
                      <p className="text-[13px] text-neutral-400 leading-relaxed pt-1 border-t border-white/5">
                        {ev.description}
                      </p>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* ABA 3: CONGREGAÇÕES (Página Integrada — Sem janela flutuante) */}
        {/* ============================================================ */}
        {activeTab === 'congregacoes' && (
          <div className="space-y-5 animate-fadeIn">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <h1 className="text-2xl font-extrabold text-white tracking-tight">
                  Encontre uma Congregação
                </h1>
                <p className="text-[13px] text-[#8E8E93] mt-0.5">
                  Localize os templos por cidade, CEP ou raio de proximidade GPS.
                </p>
              </div>
              <button
                onClick={() => setActiveTab('inicio')}
                className="text-[12px] text-neutral-400 hover:text-white px-3 py-1.5 rounded-xl bg-white/5 border border-white/10"
              >
                ← Voltar
              </button>
            </div>

            {/* Buscador Integrado na Página */}
            <div className="space-y-3">
              <div className="relative">
                <Search className="w-5 h-5 text-[#8E8E93] absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar por nome, cidade ou código postal..."
                  className="w-full bg-[#0e0e12] border border-white/15 rounded-2xl pl-11 pr-4 py-3 text-[14px] text-white placeholder-[#8E8E93] focus:outline-none focus:border-white/40 transition-colors"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3.5 top-3.5 text-[#8E8E93] hover:text-white"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Botão de Localização GPS do dispositivo */}
              <button
                type="button"
                onClick={handleRequestLocation}
                disabled={locatingUser}
                className="w-full py-2.5 px-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white text-[13px] font-semibold flex items-center justify-center gap-2 transition-all disabled:opacity-50"
              >
                <Crosshair className={`w-4 h-4 ${locatingUser ? 'animate-spin text-emerald-400' : 'text-emerald-400'}`} />
                <span>
                  {locatingUser
                    ? 'Determinando localização...'
                    : userCoords
                    ? 'Atualizar Proximidade GPS (Ativo)'
                    : 'Buscar Igrejas Mais Próximas de Mim'}
                </span>
              </button>

              {locationError && (
                <div className="p-3 rounded-xl bg-rose-950/30 border border-rose-500/20 text-rose-300 text-[12px]">
                  {locationError}
                </div>
              )}
            </div>

            {/* Lista Integrada de Templos e Congregações */}
            <div className="space-y-3.5">
              {processedCongregations.map((cong) => {
                const isCurrent = cong.id === selectedCongregationId;

                return (
                  <div
                    key={cong.id}
                    className={`rounded-2xl border p-5 space-y-4 transition-all ${
                      isCurrent
                        ? 'bg-[#121218] border-white/30 shadow-lg'
                        : 'bg-[#0e0e12] border-white/10 hover:border-white/20'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] font-bold text-neutral-400 uppercase tracking-wider">
                            {cong.city}
                          </span>
                          {cong.distanceKm !== null && (
                            <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-semibold">
                              A {cong.distanceKm} km
                            </span>
                          )}
                          {isCurrent && (
                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white text-black">
                              Igreja Selecionada
                            </span>
                          )}
                        </div>
                        <h3 className="text-[17px] font-bold text-white tracking-tight mt-1">
                          {cong.name}
                        </h3>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleSelectCongregation(cong.id)}
                        className={`h-9 px-3.5 rounded-xl text-[12px] font-semibold transition-all shrink-0 flex items-center gap-1.5 ${
                          isCurrent
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                            : 'bg-white text-black hover:bg-neutral-200'
                        }`}
                      >
                        {isCurrent ? <Check className="w-3.5 h-3.5" /> : null}
                        <span>{isCurrent ? 'Referência Ativa' : 'Selecionar'}</span>
                      </button>
                    </div>

                    <div className="space-y-2 text-[13px] text-neutral-300 border-t border-white/5 pt-3">
                      <div className="flex items-start gap-2">
                        <MapPin className="w-4 h-4 text-white shrink-0 mt-0.5" />
                        <span>{cong.address} ({cong.postalCode})</span>
                      </div>

                      {cong.serviceSchedules && (
                        <div className="flex items-start gap-2">
                          <Clock className="w-4 h-4 text-white shrink-0 mt-0.5" />
                          <span>{cong.serviceSchedules}</span>
                        </div>
                      )}

                      {cong.pastorName && (
                        <div className="flex items-center gap-2">
                          <Users className="w-4 h-4 text-[#8E8E93] shrink-0" />
                          <span className="text-[#8E8E93]">Pastor Dirigente: <strong className="text-white">{cong.pastorName}</strong></span>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-2 pt-1 border-t border-white/5">
                      {cong.phone && (
                        <a
                          href={`tel:${cong.phone}`}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 text-[12px] text-neutral-300 hover:text-white transition-colors"
                        >
                          <Phone className="w-3.5 h-3.5" />
                          <span>{cong.phone}</span>
                        </a>
                      )}
                      <a
                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                          cong.name + ' ' + cong.address
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white text-black font-semibold text-[12px] hover:bg-neutral-200 transition-colors ml-auto"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Como chegar</span>
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* ABA 4: COMUNICADOS (Página Integrada)                        */}
        {/* ============================================================ */}
        {activeTab === 'comunicados' && (
          <div className="space-y-5 animate-fadeIn">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <h1 className="text-2xl font-extrabold text-white tracking-tight">
                  Comunicados Oficiais
                </h1>
                <p className="text-[13px] text-[#8E8E93] mt-0.5">
                  Boletins, circulares pastorais e convocações da ADM Madureira.
                </p>
              </div>
              <button
                onClick={() => setActiveTab('inicio')}
                className="text-[12px] text-neutral-400 hover:text-white px-3 py-1.5 rounded-xl bg-white/5 border border-white/10"
              >
                ← Voltar
              </button>
            </div>

            <div className="space-y-3.5">
              {announcements.length === 0 ? (
                <div className="p-8 text-center rounded-2xl bg-[#121216] border border-white/10 text-neutral-400 text-sm">
                  Nenhum comunicado oficial ativo no momento.
                </div>
              ) : (
                announcements.map((ann) => (
                  <div
                    key={ann.id}
                    className="rounded-2xl bg-[#0e0e12] border border-white/10 p-5 space-y-3 hover:border-white/20 transition-all"
                  >
                    <div className="flex items-center justify-between gap-2 border-b border-white/5 pb-2.5">
                      <span className={`text-[10px] uppercase font-bold tracking-wider px-2.5 py-0.5 rounded-full border ${
                        ann.targetScope === 'global'
                          ? 'bg-rose-500/10 text-rose-300 border-rose-500/25'
                          : 'bg-emerald-500/10 text-emerald-300 border-emerald-500/25'
                      }`}>
                        {ann.targetScope === 'global' ? 'CIRCULAR NACIONAL CONAMAD' : 'FILIAL LOCAL'}
                      </span>
                      <span className="text-[11px] text-[#8E8E93] font-mono">
                        {ann.publishedAt ? new Date(ann.publishedAt).toLocaleDateString('pt-BR') : ''}
                      </span>
                    </div>

                    <h3 className="text-[17px] font-bold text-white tracking-tight">
                      {ann.title}
                    </h3>

                    <p className="text-[13px] text-neutral-300 leading-relaxed whitespace-pre-wrap">
                      {ann.content}
                    </p>

                    <div className="pt-2 text-[12px] text-[#8E8E93] border-t border-white/5 flex items-center justify-between">
                      <span>Publicado por: <strong className="text-white">{ann.authorName}</strong></span>
                      <span className="text-[11px] uppercase tracking-wider font-semibold">CONAMAD</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* ABA 5: SOBRE NÓS (Página Integrada)                          */}
        {/* ============================================================ */}
        {activeTab === 'sobre' && (
          <div className="space-y-5 animate-fadeIn">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <h1 className="text-2xl font-extrabold text-white tracking-tight">
                  Sobre a ADM Madureira
                </h1>
                <p className="text-[13px] text-[#8E8E93] mt-0.5">
                  Nossa história, doutrina, missão e convenção eclesiástica.
                </p>
              </div>
              <button
                onClick={() => setActiveTab('inicio')}
                className="text-[12px] text-neutral-400 hover:text-white px-3 py-1.5 rounded-xl bg-white/5 border border-white/10"
              >
                ← Voltar
              </button>
            </div>

            <div className="rounded-2xl bg-[#0e0e12] border border-white/10 p-6 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-white font-bold">
                  ✝
                </div>
                <div>
                  <h3 className="text-[16px] font-bold text-white">
                    Convenção Nacional das Assembleias de Deus no Brasil
                  </h3>
                  <div className="text-[12px] text-[#8E8E93]">
                    Ministério de Madureira • CONAMAD
                  </div>
                </div>
              </div>

              <p className="text-[13px] text-neutral-300 leading-relaxed">
                Fundada sob a unção e firmeza na Palavra de Deus, a Assembleia de Deus Ministério de Madureira é uma das maiores e mais tradicionais denominações evangélicas do mundo. Com milhares de congregações no Brasil e no exterior, mantemos viva a chama pentecostal, a comunhão e o compromisso inabalável com a proclamação do Evangelho de Cristo.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-5 rounded-2xl bg-[#0e0e12] border border-white/10 space-y-2">
                <div className="text-[14px] font-bold text-white">Nossa Fé & Doutrina</div>
                <div className="text-[12px] text-neutral-400 leading-relaxed">
                  Cremos nas Sagradas Escrituras como regra infalível de fé e conduta, na salvação pela graça mediante a fé em Jesus Cristo e no batismo no Espírito Santo.
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-[#0e0e12] border border-white/10 space-y-2">
                <div className="text-[14px] font-bold text-white">Ação Social & Missões</div>
                <div className="text-[12px] text-neutral-400 leading-relaxed">
                  Sustento contínuo a missionários em todos os continentes, distribuição de alimentos e assistência pastoral integral às famílias necessitadas.
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* ABA 6: CONTA / INICIAR SESSÃO (Totalmente Integrada!)        */}
        {/* ============================================================ */}
        {activeTab === 'conta' && (
          <div className="space-y-5 animate-fadeIn">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <h1 className="text-2xl font-extrabold text-white tracking-tight">
                  {currentUser ? 'Minha Conta' : 'Acesso ao Sistema'}
                </h1>
                <p className="text-[13px] text-[#8E8E93] mt-0.5">
                  {currentUser
                    ? 'Você está autenticado no sistema eclesiástico.'
                    : 'Acesse seu painel com suas credenciais de Membro, Pastor ou Secretaria.'}
                </p>
              </div>
              <button
                onClick={() => setActiveTab('inicio')}
                className="text-[12px] text-neutral-400 hover:text-white px-3 py-1.5 rounded-xl bg-white/5 border border-white/10"
              >
                ← Voltar
              </button>
            </div>

            {currentUser ? (
              <div className="rounded-2xl bg-[#0e0e12] border border-white/10 p-6 space-y-5">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-white text-black font-bold flex items-center justify-center text-xl shadow-lg">
                    {currentUser.name.charAt(0)}
                  </div>
                  <div>
                    <div className="text-[17px] font-bold text-white">{currentUser.name}</div>
                    <div className="text-[13px] text-[#8E8E93]">{currentUser.email}</div>
                    <div className="inline-block mt-1 text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                      Perfil: {currentUser.role}
                    </div>
                  </div>
                </div>

                <div className="pt-2 flex flex-col sm:flex-row gap-3">
                  <button
                    onClick={onGoToDashboard}
                    className="h-11 px-5 rounded-xl bg-white text-black font-semibold text-[13px] flex items-center justify-center gap-2 hover:bg-neutral-200 transition-colors shadow-md"
                  >
                    <span>Abrir Meu Painel</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ) : (
              <AuthForm
                compact
                onAuthSuccess={(user, workspace) => {
                  if (onAuthSuccess) {
                    onAuthSuccess(user, workspace);
                  } else if (onOpenLogin) {
                    onOpenLogin();
                  }
                }}
                onCancel={() => setActiveTab('inicio')}
              />
            )}
          </div>
        )}
      </main>

      {/* ============================================================ */}
      {/* BARRA DE NAVEGAÇÃO INFERIOR FIXA (5 Ícones conforme a foto)  */}
      {/* ============================================================ */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-[#050507]/95 backdrop-blur-xl border-t border-white/[0.08]">
        <div className="max-w-xl mx-auto px-4 h-16 flex items-center justify-around">
          {/* 1. Início */}
          <button
            type="button"
            onClick={() => setActiveTab('inicio')}
            className={`flex flex-col items-center justify-center gap-1 transition-all ${
              activeTab === 'inicio' ? 'text-white font-bold' : 'text-[#8E8E93] hover:text-neutral-300'
            }`}
          >
            <Home className="w-5 h-5" />
            <span className="text-[11px] font-semibold">Início</span>
          </button>

          {/* 2. Eventos */}
          <button
            type="button"
            onClick={() => setActiveTab('eventos')}
            className={`flex flex-col items-center justify-center gap-1 transition-all ${
              activeTab === 'eventos' ? 'text-white font-bold' : 'text-[#8E8E93] hover:text-neutral-300'
            }`}
          >
            <Calendar className="w-5 h-5" />
            <span className="text-[11px] font-semibold">Eventos</span>
          </button>

          {/* 3. Congregações */}
          <button
            type="button"
            onClick={() => setActiveTab('congregacoes')}
            className={`flex flex-col items-center justify-center gap-1 transition-all ${
              activeTab === 'congregacoes' ? 'text-white font-bold' : 'text-[#8E8E93] hover:text-neutral-300'
            }`}
          >
            <Church className="w-5 h-5" />
            <span className="text-[11px] font-semibold">Congregações</span>
          </button>

          {/* 4. Sobre */}
          <button
            type="button"
            onClick={() => setActiveTab('sobre')}
            className={`flex flex-col items-center justify-center gap-1 transition-all ${
              activeTab === 'sobre' ? 'text-white font-bold' : 'text-[#8E8E93] hover:text-neutral-300'
            }`}
          >
            <BookOpen className="w-5 h-5" />
            <span className="text-[11px] font-semibold">Sobre</span>
          </button>

          {/* 5. Conta */}
          <button
            type="button"
            onClick={() => setActiveTab('conta')}
            className={`flex flex-col items-center justify-center gap-1 transition-all ${
              activeTab === 'conta' ? 'text-white font-bold' : 'text-[#8E8E93] hover:text-neutral-300'
            }`}
          >
            <UserIcon className="w-5 h-5" />
            <span className="text-[11px] font-semibold">Conta</span>
          </button>
        </div>
      </nav>
    </div>
  );
};
