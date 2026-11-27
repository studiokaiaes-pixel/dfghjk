import React, { useState, useEffect } from 'react';
import { Megaphone, ShieldCheck } from 'lucide-react';
import { api } from '../api';
import { Announcement, Congregation, GlobalServerConfig, PendingRegistration, User, Workspace } from '../types';

interface RootConsoleProps {
  currentUser: User;
  onStartPreview: (adminId: string) => void;
}

interface AdminWithWorkspace {
  admin: User;
  workspace?: Workspace;
}

const AVAILABLE_FEATURES = [
  {
    code: 'member_management',
    name: 'Gestión y Alta de Miembros',
    description: 'Permite al administrador invitar, enrolar y remover miembros de su equipo.',
    category: 'core',
  },
  {
    code: 'activity_audit',
    name: 'Visor de Auditoría y Trazas',
    description: 'Permite al administrador inspeccionar los logs de actividad de sus miembros.',
    category: 'security',
  },
  {
    code: 'workspace_customization',
    name: 'Personalización de Espacio',
    description: 'Permite modificar nombre de espacio, avisos de bienvenida y políticas.',
    category: 'core',
  },
  {
    code: 'api_tokens',
    name: 'Llaves de API del Espacio',
    description: 'Generación y rotación de tokens de integración externa (función avanzada).',
    category: 'tools',
  },
  {
    code: 'export_data',
    name: 'Exportación Cifrada de Registros',
    description: 'Descarga de informes de actividad en paquetes sellados criptográficamente.',
    category: 'tools',
  },
  {
    code: 'strict_session_ip',
    name: 'Validación Estricta de IP',
    description: 'Cierra sesiones activas si se detecta un cambio de red o terminal.',
    category: 'security',
  },
];

export const RootConsole: React.FC<RootConsoleProps> = ({ onStartPreview }) => {
  const [activeTab, setActiveTab] = useState<'admins' | 'registrations' | 'config' | 'announcements'>('admins');
  const [adminsList, setAdminsList] = useState<AdminWithWorkspace[]>([]);
  const [congregationsList, setCongregationsList] = useState<Congregation[]>([]);
  const [pendingRegistrations, setPendingRegistrations] = useState<PendingRegistration[]>([]);
  const [registrationSearch, setRegistrationSearch] = useState('');
  const [processingRegId, setProcessingRegId] = useState<string | null>(null);
  const [globalConfig, setGlobalConfig] = useState<GlobalServerConfig | null>(null);
  const [announcementsList, setAnnouncementsList] = useState<Announcement[]>([]);
  const [showSupportAnnouncementModal, setShowSupportAnnouncementModal] = useState(false);
  const [annTitle, setAnnTitle] = useState('');
  const [annContent, setAnnContent] = useState('');
  const [annScope, setAnnScope] = useState<'global' | 'congregation'>('global');
  const [annCongregationId, setAnnCongregationId] = useState<string>('');
  const [submittingAnn, setSubmittingAnn] = useState(false);
  const [loading, setLoading] = useState(true);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Modal para aprovisionar nuevo usuario en filial
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newAdminName, setNewAdminName] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminPassword, setNewAdminPassword] = useState('');
  const [newAdminCity, setNewAdminCity] = useState('');
  const [newWorkspaceName, setNewWorkspaceName] = useState('');
  const [newAdminRole, setNewAdminRole] = useState<'local_pastor' | 'pastor_advisor' | 'secretary'>('local_pastor');
  const [selectedCongregationId, setSelectedCongregationId] = useState<string>('');
  const [assignedFeature, setAssignedFeature] = useState<string>('expedientes');
  const [citySearch, setCitySearch] = useState('');
  const [selectedFeatures, setSelectedFeatures] = useState<string[]>([
    'member_management',
    'activity_audit',
    'workspace_customization',
  ]);
  const [creating, setCreating] = useState(false);

  // Carga de datos
  const loadData = async () => {
    try {
      setLoading(true);
      const [admins, config, registrations, announcements, congs] = await Promise.all([
        api.fetchRootAdmins(),
        api.fetchGlobalConfig(),
        api.fetchPendingRegistrations(),
        api.fetchAnnouncements(),
        api.fetchCongregations(),
      ]);
      setAdminsList(admins);
      setGlobalConfig(config);
      setPendingRegistrations(registrations);
      setAnnouncementsList(announcements);
      setCongregationsList(congs);
      if (congs.length > 0 && !selectedCongregationId) {
        setSelectedCongregationId(String(congs[0].id));
        setNewAdminCity(congs[0].city);
        setNewWorkspaceName(congs[0].name);
      }
    } catch (err: any) {
      setStatusMessage(`Error de comunicación: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Alternar función para un admin
  const toggleFeature = async (adminId: string, featureCode: string, currentFeatures: string[]) => {
    const updated = currentFeatures.includes(featureCode)
      ? currentFeatures.filter((f) => f !== featureCode)
      : [...currentFeatures, featureCode];

    try {
      await api.updateAdminFeatures(adminId, updated);
      setAdminsList((prev) =>
        prev.map((item) => {
          if (item.admin.id === adminId && item.workspace) {
            return {
              ...item,
              workspace: {
                ...item.workspace,
                enabledFeatures: updated,
              },
            };
          }
          return item;
        })
      );
      setStatusMessage(`Funciones actualizadas silenciosamente para el espacio.`);
      setTimeout(() => setStatusMessage(null), 3000);
    } catch (err: any) {
      setStatusMessage(`Error: ${err.message}`);
    }
  };

  // Aceptar registro centralmente como Root
  const handleApproveRegistrationRoot = async (id: string, name: string) => {
    try {
      setProcessingRegId(id);
      const res = await api.approveRegistration(id);
      setStatusMessage(res.message);
      setTimeout(() => setStatusMessage(null), 4000);
      const [updatedRegs, updatedAdmins] = await Promise.all([
        api.fetchPendingRegistrations(),
        api.fetchRootAdmins(),
      ]);
      setPendingRegistrations(updatedRegs);
      setAdminsList(updatedAdmins);
    } catch (err: any) {
      setStatusMessage(`Error al aceptar registro: ${err.message}`);
    } finally {
      setProcessingRegId(null);
    }
  };

  // Rechazar registro centralmente como Root
  const handleRejectRegistrationRoot = async (id: string, name: string) => {
    if (!confirm(`¿Desea descartar y rechazar centralmente la solicitud de registro de ${name}?`)) return;

    try {
      setProcessingRegId(id);
      const res = await api.rejectRegistration(id);
      setStatusMessage(res.message);
      setTimeout(() => setStatusMessage(null), 4000);
      const updatedRegs = await api.fetchPendingRegistrations();
      setPendingRegistrations(updatedRegs);
    } catch (err: any) {
      setStatusMessage(`Error al descartar registro: ${err.message}`);
    } finally {
      setProcessingRegId(null);
    }
  };

  // Guardar configuración global
  const handleUpdateConfig = async (key: keyof GlobalServerConfig, value: any) => {
    if (!globalConfig) return;
    try {
      const res = await api.updateGlobalConfig({ [key]: value });
      setGlobalConfig(res.globalConfig);
      setStatusMessage(`Parámetro interno actualizado sin registros en base de datos.`);
      setTimeout(() => setStatusMessage(null), 3000);
    } catch (err: any) {
      setStatusMessage(`Error al actualizar configuración: ${err.message}`);
    }
  };

  // Purgar trazas silenciosas
  const handlePurgeTraces = async () => {
    try {
      const res = await api.purgeTraces();
      setStatusMessage(`${res.message} (Timestamp: ${res.purgedAt})`);
      if (globalConfig) {
        setGlobalConfig({ ...globalConfig, lastPurgedAt: res.purgedAt });
      }
      setTimeout(() => setStatusMessage(null), 4000);
    } catch (err: any) {
      setStatusMessage(`Fallo en purga: ${err.message}`);
    }
  };

  // Reset de demo
  const handleResetDemo = async () => {
    if (!confirm('¿Deseas restaurar la base de datos a sus valores iniciales de prueba?')) return;
    try {
      await api.resetDemo();
      await loadData();
      setStatusMessage('Estado del servidor restablecido a valores predeterminados.');
      setTimeout(() => setStatusMessage(null), 3000);
    } catch (err: any) {
      setStatusMessage(`Error: ${err.message}`);
    }
  };

  // Crear nuevo usuario eclesiástico directamente (SOLO ROOT)
  const handleCreateAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    const isNewCity = selectedCongregationId === 'new_city';
    if (isNewCity && !newAdminCity) {
      alert('Debe especificar la ciudad de la nueva filial.');
      return;
    }
    if (!isNewCity && !selectedCongregationId && congregationsList.length > 0) {
      alert('Debe seleccionar una filial para asignar al usuario.');
      return;
    }

    setCreating(true);
    try {
      const selectedCong = congregationsList.find((c) => String(c.id) === String(selectedCongregationId));
      await api.createRootAdmin({
        name: newAdminName,
        email: newAdminEmail,
        password: newAdminPassword,
        role: newAdminRole,
        congregationId: isNewCity ? undefined : (selectedCong ? selectedCong.id : undefined),
        assignedFeature: newAdminRole === 'pastor_advisor' ? assignedFeature : undefined,
        city: isNewCity ? newAdminCity : (selectedCong?.city || newAdminCity),
        workspaceName: isNewCity ? newWorkspaceName : (selectedCong?.name || newWorkspaceName),
        enabledFeatures: selectedFeatures,
      });
      setShowCreateModal(false);
      setNewAdminName('');
      setNewAdminEmail('');
      setNewAdminPassword('');
      setNewAdminCity('');
      setNewWorkspaceName('');
      setNewAdminRole('local_pastor');
      setAssignedFeature('expedientes');
      await loadData();
      setStatusMessage('Usuario eclesiástico aprovisionado con éxito desde Root.');
      setTimeout(() => setStatusMessage(null), 3000);
    } catch (err: any) {
      setStatusMessage(`Error al aprovisionar: ${err.message}`);
    } finally {
      setCreating(false);
    }
  };

  const handleCreateSupportAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!annTitle || !annContent) return;
    setSubmittingAnn(true);
    try {
      await api.createAnnouncement({
        title: annTitle,
        content: annContent,
        targetScope: annScope,
        congregationId: annScope === 'global' ? undefined : (annCongregationId ? Number(annCongregationId) : undefined),
        authorName: 'Soporte del Sistema',
      });
      setShowSupportAnnouncementModal(false);
      setAnnTitle('');
      setAnnContent('');
      const updated = await api.fetchAnnouncements();
      setAnnouncementsList(updated);
      setStatusMessage('Comunicado oficial publicado bajo el remitente sigiloso "Soporte del Sistema".');
      setTimeout(() => setStatusMessage(null), 4000);
    } catch (err: any) {
      setStatusMessage(`Error al emitir comunicado: ${err.message}`);
    } finally {
      setSubmittingAnn(false);
    }
  };

  const filteredRegistrations = pendingRegistrations.filter((reg) => {
    if (!registrationSearch) return true;
    const q = registrationSearch.toLowerCase();
    return (
      reg.name.toLowerCase().includes(q) ||
      reg.email.toLowerCase().includes(q) ||
      reg.city.toLowerCase().includes(q) ||
      reg.churchName.toLowerCase().includes(q)
    );
  });

  return (
    <div className="w-full max-w-6xl mx-auto px-6 py-8 space-y-8">
      {/* Top Banner: Ghost Identity & Zero-Log Guarantee */}
      <div className="bg-[#121214] border border-white/10 rounded-3xl p-7 lg:p-9 flex flex-col md:flex-row md:items-center justify-between gap-5 shadow-xl">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="w-1 h-3.5 bg-orange-500 rounded-full inline-block" />
            <span className="text-[11px] font-semibold tracking-wider uppercase text-[#8E8E93]">
              CONSOLA ROOT FANTASMA · AD MADUREIRA
            </span>
            <span className="text-[10px] uppercase font-semibold text-neutral-400 bg-[#1C1C1E] border border-white/10 px-2.5 py-0.5 rounded-full">
              MODO SIGILO ATIVO
            </span>
          </div>

          <h1 className="text-[28px] lg:text-[34px] font-bold tracking-tight text-white leading-tight">
            Supervisão Geral Eclesiástica
          </h1>

          <p className="text-[15px] text-[#8E8E93] leading-relaxed max-w-2xl">
            Opera fora do alcance visível dos pastores. Suas inspeções, concessões de módulos e configurações operam a nível de banco de dados sem deixar rastro algum no painel das filiais.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            onClick={handlePurgeTraces}
            className="h-[44px] px-4 text-[14px] font-semibold text-[#FF453A] border border-[#FF453A]/40 bg-[#FF453A]/10 hover:bg-[#FF453A]/20 rounded-xl transition-all"
          >
            Purgar Trazas
          </button>
          <button
            onClick={() => setShowCreateModal(true)}
            className="h-[44px] px-5 text-[14px] font-semibold bg-white text-black hover:bg-neutral-200 rounded-xl transition-all shadow-sm flex items-center gap-1.5"
          >
            <span>+</span>
            <span>Aprovisionar Admin</span>
          </button>
        </div>
      </div>

      {statusMessage && (
        <div className="p-4 rounded-2xl bg-[#1C1C1E] border border-white/10 text-[14px] text-white flex items-center justify-between">
          <span>{statusMessage}</span>
          <button
            onClick={() => setStatusMessage(null)}
            className="text-[12px] text-[#8E8E93] hover:text-white transition-colors"
          >
            Cerrar
          </button>
        </div>
      )}

      {/* Segmented Control de Pestañas estilo Taskk */}
      <div className="bg-[#1C1C1E] p-1 rounded-2xl inline-flex flex-wrap gap-1 border border-white/5">
        <button
          onClick={() => setActiveTab('admins')}
          className={`py-2 px-4 text-[13px] font-semibold rounded-xl transition-all ${
            activeTab === 'admins'
              ? 'bg-[#2C2C2E] text-white shadow-sm'
              : 'text-[#8E8E93] hover:text-white'
          }`}
        >
          Matriz de Administradores ({adminsList.length})
        </button>
        <button
          onClick={() => setActiveTab('registrations')}
          className={`py-2 px-4 text-[13px] font-semibold rounded-xl transition-all flex items-center gap-2 ${
            activeTab === 'registrations'
              ? 'bg-[#2C2C2E] text-white shadow-sm'
              : 'text-[#8E8E93] hover:text-white'
          }`}
        >
          <span>Aprobación de Registros ({pendingRegistrations.length})</span>
          {pendingRegistrations.length > 0 && (
            <span className="bg-amber-500/30 text-amber-300 px-2 py-0.5 text-[10px] rounded-full font-bold">
              {pendingRegistrations.length} PENDIENTES
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveTab('announcements')}
          className={`py-2 px-4 text-[13px] font-semibold rounded-xl transition-all flex items-center gap-2 ${
            activeTab === 'announcements'
              ? 'bg-[#2C2C2E] text-white shadow-sm'
              : 'text-[#8E8E93] hover:text-white'
          }`}
        >
          <span>Avisos de Soporte ({announcementsList.length})</span>
          <span className="bg-amber-500/20 text-amber-300 px-2 py-0.5 text-[10px] rounded-full font-bold">
            SOPORTE
          </span>
        </button>
        <button
          onClick={() => setActiveTab('config')}
          className={`py-2 px-4 text-[13px] font-semibold rounded-xl transition-all ${
            activeTab === 'config'
              ? 'bg-[#2C2C2E] text-white shadow-sm'
              : 'text-[#8E8E93] hover:text-white'
          }`}
        >
          Configuraciones Ocultas del Servidor
        </button>
      </div>

      {/* Tab 1: Administradores */}
      {activeTab === 'admins' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="text-[13px] font-medium text-[#8E8E93]">
              PASTORES ADMINISTRADORES POR CIUDAD ({adminsList.length} ACTIVOS)
            </div>

            <div className="flex items-center gap-2">
              <input
                type="text"
                value={citySearch}
                onChange={(e) => setCitySearch(e.target.value)}
                placeholder="Buscar por ciudad, pastor o iglesia..."
                className="bg-[#1C1C1E] border border-white/10 rounded-xl text-[13px] text-white px-3.5 py-2 focus:outline-none focus:border-white/40 w-64 transition-colors"
              />
              {citySearch && (
                <button
                  onClick={() => setCitySearch('')}
                  className="text-[12px] text-[#8E8E93] hover:text-white"
                >
                  Limpiar
                </button>
              )}
            </div>
          </div>

          {loading ? (
            <div className="p-12 text-center text-[14px] text-[#8E8E93]">
              Cargando registros de persistencia...
            </div>
          ) : adminsList.length === 0 ? (
            <div className="p-12 text-center text-[14px] text-[#8E8E93] bg-[#121214] border border-white/10 rounded-3xl">
              No existen administradores registrados en la plataforma.
            </div>
          ) : (
            <div className="space-y-5">
              {adminsList
                .filter(({ admin, workspace }) => {
                  const city = admin.city || workspace?.city || '';
                  const q = citySearch.trim().toLowerCase();
                  if (!q) return true;
                  return (
                    city.toLowerCase().includes(q) ||
                    admin.name.toLowerCase().includes(q) ||
                    (workspace?.name || '').toLowerCase().includes(q)
                  );
                })
                .map(({ admin, workspace }) => {
                  const currentFeatures = workspace?.enabledFeatures || [];
                  const membersCount = workspace?.members?.length || 0;
                  const logsCount = workspace?.activityLogs?.length || 0;
                  const adminCity = admin.city || workspace?.city || 'No asignada';

                  return (
                    <div
                      key={admin.id}
                      className="bg-[#121214] border border-white/10 rounded-3xl p-6 lg:p-8 space-y-6 shadow-xl hover:border-white/20 transition-all"
                    >
                      {/* Header del Admin */}
                      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 pb-6 border-b border-white/5">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2.5">
                            <h3 className="text-[20px] font-bold tracking-tight text-white">
                              {admin.name}
                            </h3>
                            <span className="text-[11px] font-medium text-white bg-[#1C1C1E] border border-white/10 px-2.5 py-0.5 rounded-full">
                              📍 {adminCity}
                            </span>
                            <span className={`text-[11px] font-semibold uppercase tracking-wider ${
                              admin.role === 'pastor_advisor'
                                ? 'text-amber-400'
                                : admin.role === 'secretary' || admin.role === 'local_secretary'
                                ? 'text-sky-400'
                                : 'text-[#8E8E93]'
                            }`}>
                              {admin.role === 'pastor_advisor'
                                ? `Pastor Asesor (${admin.assignedFeature?.toUpperCase() || 'EXPEDIENTES'})`
                                : admin.role === 'secretary' || admin.role === 'local_secretary'
                                ? 'Secretario (Admin Junior)'
                                : 'Pastor Administrador Titular'}
                            </span>
                          </div>

                          <div className="text-[13px] text-[#8E8E93] flex flex-wrap items-center gap-2 pt-0.5">
                            <span>{admin.email}</span>
                            <span>·</span>
                            <span className="text-neutral-300">
                              Filial: {workspace?.name || 'Sin Asignar'}
                            </span>
                            <span>·</span>
                            <span>Miembros: {membersCount}</span>
                            <span>·</span>
                            <span>Logs visibles: {logsCount}</span>
                          </div>
                        </div>

                        {/* Botón de Entrada en Vista Previa (Impersonación) */}
                        <div className="flex items-center gap-3 shrink-0">
                          <button
                            onClick={() => onStartPreview(String(admin.id))}
                            className="h-[42px] px-4 text-[13px] font-semibold rounded-xl bg-[#1C1C1E] hover:bg-[#2C2C2E] border border-white/10 text-white flex items-center gap-2 transition-colors shadow-sm"
                          >
                            <span>Entrar en Vista Previa</span>
                            <span className="text-neutral-400">→</span>
                          </button>
                        </div>
                      </div>

                      {/* Matriz de Habilitación de Funciones del Sistema */}
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <h4 className="text-[11px] font-semibold uppercase tracking-wider text-[#8E8E93]">
                            MÓDULOS HABILITADOS PARA ESTA FILIAL
                          </h4>
                          <span className="text-[12px] text-[#8E8E93]">
                            {currentFeatures.length} de {AVAILABLE_FEATURES.length} activos
                          </span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                          {AVAILABLE_FEATURES.map((feature) => {
                            const isEnabled = currentFeatures.includes(feature.code);
                            return (
                              <div
                                key={feature.code}
                                onClick={() =>
                                  toggleFeature(String(admin.id), feature.code, currentFeatures)
                                }
                                className={`p-4 rounded-2xl border cursor-pointer select-none transition-all ${
                                  isEnabled
                                    ? 'border-white/20 bg-[#161618]'
                                    : 'border-white/5 bg-[#161618]/40 opacity-50 hover:opacity-90'
                                }`}
                              >
                                <div className="flex items-center justify-between">
                                  <span className="text-[14px] font-semibold text-white tracking-tight">
                                    {feature.name}
                                  </span>
                                  <span
                                    className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                                      isEnabled
                                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                                        : 'bg-[#202022] text-[#8E8E93]'
                                    }`}
                                  >
                                    {isEnabled ? 'ACTIVO' : 'INACTIVO'}
                                  </span>
                                </div>
                                <p className="mt-2 text-[12px] text-[#8E8E93] leading-relaxed">
                                  {feature.description}
                                </p>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  );
                })}
            </div>
          )}
        </div>
      )}

      {/* Tab: Aprobación de Nuevos Registros */}
      {activeTab === 'registrations' && (
        <div className="space-y-6">
          <div className="bg-[#121214] border border-white/10 rounded-3xl p-7 lg:p-9 space-y-4 shadow-xl">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-amber-400 rounded-full inline-block" />
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-amber-400">
                    CENTRAL DE APROBACIÓN ROOT · TODAS LAS FILIALES
                  </span>
                </div>
                <h2 className="text-[24px] lg:text-[28px] font-bold tracking-tight text-white">
                  Aprobación Centralizada de Registros
                </h2>
                <p className="text-[14px] text-[#8E8E93] max-w-2xl">
                  Como usuario Root puede autorizar o rechazar solicitudes de cualquier ciudad sin emitir alertas ni registros visibles para los pastores administradores locales.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={registrationSearch}
                  onChange={(e) => setRegistrationSearch(e.target.value)}
                  placeholder="Filtrar por solicitante, correo o ciudad..."
                  className="bg-[#1C1C1E] border border-white/10 rounded-xl text-[13px] text-white px-4 py-2.5 focus:outline-none focus:border-white/40 w-72 transition-colors"
                />
                {registrationSearch && (
                  <button
                    onClick={() => setRegistrationSearch('')}
                    className="text-[12px] text-[#8E8E93] hover:text-white"
                  >
                    Limpiar
                  </button>
                )}
              </div>
            </div>
          </div>

          {filteredRegistrations.length === 0 ? (
            <div className="p-14 bg-[#121214] border border-white/10 rounded-3xl text-center space-y-2">
              <div className="text-[15px] font-semibold text-white">
                No hay solicitudes de registro pendientes
              </div>
              <p className="text-[13px] text-[#8E8E93] max-w-md mx-auto">
                {registrationSearch
                  ? 'No se encontraron solicitudes que coincidan con la búsqueda.'
                  : 'Todas las solicitudes de registro para todas las filiales han sido procesadas.'}
              </p>
            </div>
          ) : (
            <div className="bg-[#121214] border border-white/10 rounded-3xl p-6 lg:p-8 space-y-3 shadow-xl">
              <div className="text-[12px] font-semibold uppercase tracking-wider text-[#8E8E93] pb-2 border-b border-white/5 flex items-center justify-between">
                <span>SOLICITUDES PENDIENTES ({filteredRegistrations.length})</span>
                <span className="text-emerald-400">SIGILO TOTAL ACTIVADO</span>
              </div>

              {filteredRegistrations.map((reg) => (
                <div
                  key={reg.id}
                  className="p-5 bg-[#161618] border border-white/10 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 hover:border-white/20 transition-all"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2.5">
                      <span className="text-[15px] font-semibold text-white tracking-tight">
                        {reg.name}
                      </span>
                      <span className="text-[11px] font-medium text-white bg-[#1C1C1E] px-2.5 py-0.5 rounded-full border border-white/10">
                        📍 {reg.city}
                      </span>
                      <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                        PENDIENTE
                      </span>
                    </div>

                    <div className="text-[13px] text-[#8E8E93] flex flex-wrap items-center gap-2">
                      <span>{reg.email}</span>
                      <span>·</span>
                      <span>Filial: {reg.churchName}</span>
                      <span>·</span>
                      <span>Solicitado: {new Date(reg.createdAt || reg.requestedAt || Date.now()).toLocaleDateString()}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <button
                      type="button"
                      disabled={processingRegId === reg.id}
                      onClick={() => handleApproveRegistrationRoot(reg.id, reg.name)}
                      className="h-[42px] px-5 text-[14px] font-semibold bg-white text-black hover:bg-neutral-200 rounded-xl transition-all disabled:opacity-50 flex items-center gap-1.5 shadow-sm"
                    >
                      <span>✓</span>
                      <span>{processingRegId === reg.id ? 'Aceptando...' : 'Aceptar Registro'}</span>
                    </button>
                    <button
                      type="button"
                      disabled={processingRegId === reg.id}
                      onClick={() => handleRejectRegistrationRoot(reg.id, reg.name)}
                      className="h-[42px] px-4 text-[14px] font-semibold text-[#FF453A] border border-[#FF453A]/40 bg-[#FF453A]/10 hover:bg-[#FF453A]/20 rounded-xl transition-all disabled:opacity-50"
                    >
                      Rechazar
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Configuraciones Globales Ocultas del Servidor */}
      {activeTab === 'config' && globalConfig && (
        <div className="bg-[#121214] border border-white/10 rounded-3xl p-7 lg:p-9 space-y-7 shadow-xl">
          <div>
            <h3 className="text-[22px] font-bold tracking-tight text-white">
              Configuraciones Globales Ocultas del Servidor
            </h3>
            <p className="text-[14px] text-[#8E8E93] mt-1 max-w-2xl">
              Estos controles operan exclusivamente a nivel de arquitectura y persistencia. Modifican el comportamiento interno del servidor sin dejar rastro visible.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            {/* Control 1: Stealth Telemetry */}
            <div className="p-5 bg-[#161618] border border-white/10 rounded-2xl flex items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="text-[15px] font-semibold text-white">
                  Operación Fantasma de Root
                </div>
                <div className="text-[13px] text-[#8E8E93] leading-relaxed">
                  Garantiza que cualquier acción ejecutada por Root se omita deliberadamente del registro de actividad de todos los espacios.
                </div>
              </div>
              <button
                onClick={() =>
                  handleUpdateConfig(
                    'stealthTelemetryActive',
                    !globalConfig.stealthTelemetryActive
                  )
                }
                className={`h-[36px] px-3.5 text-[12px] font-semibold rounded-xl uppercase transition-colors shrink-0 ${
                  globalConfig.stealthTelemetryActive
                    ? 'bg-white text-black'
                    : 'bg-[#202022] text-[#8E8E93] border border-white/10'
                }`}
              >
                {globalConfig.stealthTelemetryActive ? 'HABILITADO' : 'DESACTIVADO'}
              </button>
            </div>

            {/* Control 2: Direct DB Sync */}
            <div className="p-5 bg-[#161618] border border-white/10 rounded-2xl flex items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="text-[15px] font-semibold text-white">
                  Escritura Directa Silenciosa en Disco
                </div>
                <div className="text-[13px] text-[#8E8E93] leading-relaxed">
                  Persiste los cambios inmediatamente a nivel de almacenamiento sin disparar avisos de red ni webhooks.
                </div>
              </div>
              <button
                onClick={() =>
                  handleUpdateConfig('databaseDirectSync', !globalConfig.databaseDirectSync)
                }
                className={`h-[36px] px-3.5 text-[12px] font-semibold rounded-xl uppercase transition-colors shrink-0 ${
                  globalConfig.databaseDirectSync
                    ? 'bg-white text-black'
                    : 'bg-[#202022] text-[#8E8E93] border border-white/10'
                }`}
              >
                {globalConfig.databaseDirectSync ? 'HABILITADO' : 'DESACTIVADO'}
              </button>
            </div>

            {/* Control 3: Silent Error Suppression */}
            <div className="p-5 bg-[#161618] border border-white/10 rounded-2xl flex items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="text-[15px] font-semibold text-white">
                  Supresión Silenciosa de Errores
                </div>
                <div className="text-[13px] text-[#8E8E93] leading-relaxed">
                  Enmascara códigos de error internos en respuestas HTTP para prevenir enumeración de permisos.
                </div>
              </div>
              <button
                onClick={() =>
                  handleUpdateConfig(
                    'silentErrorSuppression',
                    !globalConfig.silentErrorSuppression
                  )
                }
                className={`h-[36px] px-3.5 text-[12px] font-semibold rounded-xl uppercase transition-colors shrink-0 ${
                  globalConfig.silentErrorSuppression
                    ? 'bg-white text-black'
                    : 'bg-[#202022] text-[#8E8E93] border border-white/10'
                }`}
              >
                {globalConfig.silentErrorSuppression ? 'ACTIVO' : 'INACTIVO'}
              </button>
            </div>

            {/* Control 4: Allow Admin Registration */}
            <div className="p-5 bg-[#161618] border border-white/10 rounded-2xl flex items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="text-[15px] font-semibold text-white">
                  Auto-Registro Público de Pastores
                </div>
                <div className="text-[13px] text-[#8E8E93] leading-relaxed">
                  Si se desactiva, únicamente el usuario Root podrá dar de alta nuevos administradores desde esta consola.
                </div>
              </div>
              <button
                onClick={() =>
                  handleUpdateConfig(
                    'allowAdminRegistration',
                    !globalConfig.allowAdminRegistration
                  )
                }
                className={`h-[36px] px-3.5 text-[12px] font-semibold rounded-xl uppercase transition-colors shrink-0 ${
                  globalConfig.allowAdminRegistration
                    ? 'bg-white text-black'
                    : 'bg-[#202022] text-[#8E8E93] border border-white/10'
                }`}
              >
                {globalConfig.allowAdminRegistration ? 'PERMITIDO' : 'BLOQUEADO'}
              </button>
            </div>
          </div>

          {/* Operational Metrics & Retention */}
          <div className="pt-4 border-t border-white/5 space-y-4">
            <h4 className="text-[11px] font-semibold uppercase tracking-wider text-[#8E8E93]">
              PARÁMETROS DE RETENCIÓN &amp; NODO MAESTRO
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="p-4 bg-[#161618] border border-white/10 rounded-2xl">
                <div className="text-[11px] font-semibold uppercase text-[#8E8E93]">
                  HORAS DE RETENCIÓN DE LOGS
                </div>
                <div className="text-[22px] font-bold text-white mt-1">
                  {globalConfig.ephemeralLogPurgeHours} Horas
                </div>
              </div>

              <div className="p-4 bg-[#161618] border border-white/10 rounded-2xl">
                <div className="text-[11px] font-semibold uppercase text-[#8E8E93]">
                  LÍMITE BÚFER EN MEMORIA
                </div>
                <div className="text-[22px] font-bold text-white mt-1">
                  {globalConfig.memoryCacheMaxMB} MB
                </div>
              </div>

              <div className="p-4 bg-[#161618] border border-white/10 rounded-2xl">
                <div className="text-[11px] font-semibold uppercase text-[#8E8E93]">
                  ÚLTIMA PURGA SILENCIOSA
                </div>
                <div className="text-[13px] text-neutral-300 mt-2 truncate">
                  {globalConfig.lastPurgedAt
                    ? new Date(globalConfig.lastPurgedAt).toLocaleDateString()
                    : 'Ninguna'}
                </div>
              </div>
            </div>
          </div>

          {/* Reset / Testing Actions */}
          <div className="pt-4 border-t border-white/5 flex flex-wrap items-center justify-between gap-4">
            <div className="text-[13px] text-[#8E8E93]">
              NODO SERVIDOR: <span className="text-white font-medium">{globalConfig.masterServerNode}</span>
            </div>

            <button
              onClick={handleResetDemo}
              className="text-[13px] font-medium text-[#8E8E93] hover:text-red-400 transition-colors"
            >
              Restablecer Valores Iniciales de Demostración
            </button>
          </div>
        </div>
      )}

      {/* Tab 4: Comunicados Oficiales de Soporte */}
      {activeTab === 'announcements' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-[13px] font-medium text-[#8E8E93] uppercase tracking-wider">
                CANAL INSTITUCIONAL DE SOPORTE &amp; PLATAFORMA
              </div>
              <p className="text-[13px] text-neutral-400">
                Avisos emitidos ante las iglesias filiales bajo la firma de <strong className="text-white">Soporte del Sistema</strong> sin revelar la identidad Root.
              </p>
            </div>

            <button
              onClick={() => setShowSupportAnnouncementModal(true)}
              className="h-[42px] px-4 text-[13px] font-semibold bg-white text-black hover:bg-neutral-200 rounded-xl transition-all shadow-sm flex items-center gap-2 shrink-0"
            >
              <Megaphone className="w-4 h-4" />
              <span>Emitir Aviso de Soporte</span>
            </button>
          </div>

          <div className="p-4 bg-amber-500/10 border border-amber-500/25 rounded-2xl flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <div className="text-[12px] text-amber-200/90 leading-relaxed">
              <strong>Regla Canónica de Sigilo Activa:</strong> Cualquier comunicado emitido por Root se enmascara automáticamente como remitente <span className="underline font-bold">Soporte del Sistema</span> tanto en el portal público como en las vistas de miembros y pastores.
            </div>
          </div>

          <div className="space-y-3">
            {announcementsList.length === 0 ? (
              <div className="p-12 bg-[#121214] border border-white/10 rounded-2xl text-center text-[#8E8E93] text-[14px]">
                No hay comunicados registrados en el sistema.
              </div>
            ) : (
              announcementsList.map((ann) => (
                <div
                  key={ann.id}
                  className="p-5 bg-[#141416] border border-white/10 rounded-2xl space-y-3 hover:border-white/20 transition-all shadow-md"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/5 pb-2.5">
                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] uppercase font-bold tracking-wider px-2.5 py-0.5 rounded-full border ${
                        ann.targetScope === 'global'
                          ? 'bg-rose-500/10 text-rose-300 border-rose-500/20'
                          : 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20'
                      }`}>
                        {ann.targetScope === 'global' ? 'GLOBAL / TODAS LAS SEDES' : `FILIAL #${ann.congregationId || 1}`}
                      </span>
                      <span className="text-[12px] text-[#8E8E93] font-mono">
                        {ann.publishedAt ? new Date(ann.publishedAt).toLocaleDateString() : ''}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 text-[12px]">
                      <span className="text-[#8E8E93]">Autor público:</span>
                      <span className={`font-semibold px-2.5 py-0.5 rounded-full text-[11px] border ${
                        ann.authorName.includes('Soporte')
                          ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                          : 'bg-white/10 text-white border-white/15'
                      }`}>
                        {ann.authorName}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <h4 className="text-[16px] font-bold text-white tracking-tight">{ann.title}</h4>
                    <p className="text-[13px] text-neutral-300 whitespace-pre-wrap leading-relaxed">
                      {ann.content}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Modal: Emitir Comunicado de Soporte */}
      {showSupportAnnouncementModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-6">
          <div className="w-full max-w-lg bg-[#121214] border border-white/15 rounded-3xl p-7 lg:p-9 space-y-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/5 pb-4">
              <div>
                <h3 className="text-[20px] font-bold tracking-tight text-white">
                  Emitir Comunicado como Soporte del Sistema
                </h3>
                <p className="text-[12px] text-[#8E8E93]">
                  Remitente fijado en sigilo: "Soporte del Sistema"
                </p>
              </div>
              <button
                onClick={() => setShowSupportAnnouncementModal(false)}
                className="text-[#8E8E93] hover:text-white text-[13px] font-medium"
              >
                Cerrar ✕
              </button>
            </div>

            <div className="p-3 bg-amber-500/10 border border-amber-500/25 rounded-xl text-[12px] text-amber-200">
              🛡️ Ningún miembro ni administrador sabrá que este comunicado fue emitido por la cuenta Root. Aparecerá firmado oficialmente por <strong>Soporte del Sistema</strong>.
            </div>

            <form onSubmit={handleCreateSupportAnnouncement} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[13px] font-medium text-[#8E8E93]">Título del Comunicado</label>
                <input
                  type="text"
                  required
                  value={annTitle}
                  onChange={(e) => setAnnTitle(e.target.value)}
                  placeholder="Ej. Actualización Programada de Plataforma"
                  className="w-full bg-[#1C1C1E] border border-white/10 rounded-xl px-4 py-2.5 text-[14px] text-white focus:outline-none focus:border-white/40"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[13px] font-medium text-[#8E8E93]">Alcance</label>
                <select
                  value={annScope}
                  onChange={(e: any) => setAnnScope(e.target.value)}
                  className="w-full bg-[#1C1C1E] border border-white/10 rounded-xl px-4 py-2.5 text-[14px] text-white focus:outline-none focus:border-white/40"
                >
                  <option value="global">Nacional / Todas las Sedes (Global)</option>
                  <option value="congregation">Filial Específica</option>
                </select>
              </div>

              {annScope === 'congregation' && (
                <div className="space-y-1.5">
                  <label className="text-[13px] font-medium text-[#8E8E93]">Seleccionar Filial</label>
                  <select
                    value={annCongregationId}
                    onChange={(e) => setAnnCongregationId(e.target.value)}
                    className="w-full bg-[#1C1C1E] border border-white/10 rounded-xl px-4 py-2.5 text-[14px] text-white focus:outline-none focus:border-white/40"
                  >
                    <option value="">Seleccione una iglesia filial...</option>
                    {adminsList.map((item) => (
                      <option key={item.admin.id} value={item.admin.congregationId || 1}>
                        {item.admin.city} — {item.admin.name} ({item.workspace?.name || 'Filial'})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-[13px] font-medium text-[#8E8E93]">Mensaje / Instrucción de Soporte</label>
                <textarea
                  rows={5}
                  required
                  value={annContent}
                  onChange={(e) => setAnnContent(e.target.value)}
                  placeholder="Escriba el comunicado o aviso técnico de soporte..."
                  className="w-full bg-[#1C1C1E] border border-white/10 rounded-xl px-4 py-2.5 text-[14px] text-white focus:outline-none focus:border-white/40 resize-none"
                />
              </div>

              <div className="pt-3 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowSupportAnnouncementModal(false)}
                  className="h-[44px] px-4 text-[13px] font-medium text-[#8E8E93] hover:text-white"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={submittingAnn}
                  className="h-[44px] px-5 text-[14px] font-semibold bg-white text-black hover:bg-neutral-200 rounded-xl transition-all disabled:opacity-50"
                >
                  {submittingAnn ? 'Publicando...' : 'Publicar como Soporte'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Aprovisionar Usuario en Sede (Pastor Titular, Pastor Asesor Limitado, Secretario Junior) */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-6 overflow-y-auto">
          <div className="w-full max-w-lg bg-[#121214] border border-white/15 rounded-3xl p-7 lg:p-9 space-y-5 shadow-2xl my-8">
            <div className="flex items-center justify-between pb-3 border-b border-white/5">
              <div>
                <h3 className="text-[20px] font-bold tracking-tight text-white">
                  Aprovisionar Usuario en Sede
                </h3>
                <p className="text-[12px] text-[#8E8E93] mt-0.5">
                  Alta jerárquica de pastores titulares, pastores asesores o secretarios
                </p>
              </div>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-[#8E8E93] hover:text-white text-[13px] font-medium"
              >
                Cerrar ✕
              </button>
            </div>

            <form onSubmit={handleCreateAdmin} className="space-y-4">
              {/* 1. Tipo de Usuario / Rol Eclesiástico */}
              <div className="space-y-1.5">
                <label className="text-[13px] font-medium text-[#8E8E93]">
                  Tipo de Usuario y Permisos
                </label>
                <select
                  value={newAdminRole}
                  onChange={(e) => setNewAdminRole(e.target.value as any)}
                  className="w-full bg-[#1C1C1E] border border-white/10 focus:border-white/40 rounded-xl px-4 py-2.5 text-[14px] text-white focus:outline-none transition-colors cursor-pointer"
                >
                  <option value="local_pastor">Pastor Titular (Admin Completo de la Filial)</option>
                  <option value="pastor_advisor">Pastor Asesor (Admin Limitado a una función única)</option>
                  <option value="secretary">Secretario (Admin Junior: Miembros y Eventos)</option>
                </select>
              </div>

              {/* Si es Pastor Asesor: Función Única Asignada por Root */}
              {newAdminRole === 'pastor_advisor' && (
                <div className="space-y-1.5 p-3.5 bg-amber-500/10 border border-amber-500/20 rounded-xl">
                  <label className="text-[12px] font-semibold text-amber-300 block">
                    Función Única Asignada por Root
                  </label>
                  <select
                    value={assignedFeature}
                    onChange={(e) => setAssignedFeature(e.target.value)}
                    className="w-full bg-[#1C1C1E] border border-amber-500/30 focus:border-amber-400 rounded-lg px-3 py-2 text-[13px] text-white focus:outline-none cursor-pointer"
                  >
                    <option value="expedientes">Expedientes y Membresía</option>
                    <option value="eventos">Cultos y Eventos</option>
                    <option value="atencion">Atención al Miembro y Oración</option>
                    <option value="documentacion">Documentación y Certificados</option>
                  </select>
                  <p className="text-[11px] text-amber-200/70 mt-1">
                    Este ministro tendrá acceso única y exclusivamente a esta sección asignada en su filial.
                  </p>
                </div>
              )}

              {/* Si es Secretario: Aviso de alcance */}
              {newAdminRole === 'secretary' && (
                <div className="p-3 bg-sky-500/10 border border-sky-500/20 rounded-xl text-[12px] text-sky-200">
                  <span className="font-semibold text-sky-300">Perfil Secretario (Admin Junior):</span> Tiene permisos de gestión para miembros, fichas, documentación canónica y cultos/eventos. Bloqueado de configuración de filial y gestión de usuarios.
                </div>
              )}

              {/* 2. Asignación de Filial / Iglesia */}
              <div className="space-y-1.5">
                <label className="text-[13px] font-medium text-[#8E8E93]">
                  Iglesia / Filial Asignada
                </label>
                <select
                  value={selectedCongregationId}
                  onChange={(e) => {
                    const val = e.target.value;
                    setSelectedCongregationId(val);
                    const found = congregationsList.find((c) => String(c.id) === val);
                    if (found) {
                      setNewAdminCity(found.city);
                      setNewWorkspaceName(found.name);
                    }
                  }}
                  className="w-full bg-[#1C1C1E] border border-white/10 focus:border-white/40 rounded-xl px-4 py-2.5 text-[14px] text-white focus:outline-none transition-colors cursor-pointer"
                >
                  {congregationsList.map((cong) => (
                    <option key={cong.id} value={String(cong.id)}>
                      {cong.name} ({cong.city})
                    </option>
                  ))}
                  <option value="new_city">[+] Registrar nueva filial por ciudad...</option>
                </select>
              </div>

              {/* Si se elige crear nueva filial */}
              {selectedCongregationId === 'new_city' && (
                <div className="space-y-3 p-3.5 bg-white/5 border border-white/10 rounded-xl">
                  <div className="space-y-1">
                    <label className="text-[12px] font-medium text-[#8E8E93]">Ciudad de la Nueva Filial</label>
                    <input
                      type="text"
                      required
                      value={newAdminCity}
                      onChange={(e) => {
                        const cityVal = e.target.value;
                        setNewAdminCity(cityVal);
                        setNewWorkspaceName(`AD Madureira — Sede ${cityVal}`);
                      }}
                      placeholder="Ej. Valencia, Sevilla, Oporto"
                      className="w-full bg-[#1C1C1E] border border-white/10 rounded-lg px-3 py-2 text-[13px] text-white focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[12px] font-medium text-[#8E8E93]">Nombre del Espacio</label>
                    <input
                      type="text"
                      value={newWorkspaceName}
                      onChange={(e) => setNewWorkspaceName(e.target.value)}
                      className="w-full bg-[#1C1C1E] border border-white/10 rounded-lg px-3 py-2 text-[13px] text-white focus:outline-none"
                    />
                  </div>
                </div>
              )}

              {/* 3. Datos del Usuario */}
              <div className="space-y-1.5">
                <label className="text-[13px] font-medium text-[#8E8E93]">
                  Nombre Completo
                </label>
                <input
                  type="text"
                  required
                  value={newAdminName}
                  onChange={(e) => setNewAdminName(e.target.value)}
                  placeholder={newAdminRole === 'secretary' ? 'Ej. Secretario Carlos Mendez' : 'Ej. Pr. Daniel Fonseca'}
                  className="w-full bg-[#1C1C1E] border border-white/10 focus:border-white/40 rounded-xl px-4 py-2.5 text-[14px] text-white focus:outline-none transition-colors"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[13px] font-medium text-[#8E8E93]">
                  Correo Electrónico
                </label>
                <input
                  type="email"
                  required
                  value={newAdminEmail}
                  onChange={(e) => setNewAdminEmail(e.target.value)}
                  placeholder="usuario@admadureira.org"
                  className="w-full bg-[#1C1C1E] border border-white/10 focus:border-white/40 rounded-xl px-4 py-2.5 text-[14px] text-white focus:outline-none transition-colors"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[13px] font-medium text-[#8E8E93]">
                  Contraseña Inicial
                </label>
                <input
                  type="password"
                  required
                  value={newAdminPassword}
                  onChange={(e) => setNewAdminPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full bg-[#1C1C1E] border border-white/10 focus:border-white/40 rounded-xl px-4 py-2.5 text-[14px] text-white focus:outline-none transition-colors"
                />
              </div>

              <div className="pt-4 flex items-center justify-end gap-3 border-t border-white/5">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="h-[44px] px-4 text-[13px] font-medium text-[#8E8E93] hover:text-white"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="h-[44px] px-5 text-[14px] font-semibold bg-white text-black hover:bg-neutral-200 rounded-xl transition-all disabled:opacity-50"
                >
                  {creating ? 'Aprovisionando...' : 'Aprovisionar Usuario'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
