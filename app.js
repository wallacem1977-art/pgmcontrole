/**
 * SysPA - Process Control System Logic
 * To connect to Google Sheets:
 * 1. Create a Google Apps Script project.
 * 2. Paste the Code.gs content there.
 * 3. Deploy as "Web App" (Execute as Me, Access: Anyone).
 * 4. Paste the Web App URL below.
 */

// --- CONFIGURATION ---
const GAS_URL = 'https://script.google.com/macros/s/AKfycbwa3ZS15RXN8AJgkDFDEdrFQviquyJW9rJx7p9-GP0UoIQ_sp6CX70FAyDazY-O-V2Spg/exec'; // TODO: PASTE GOOGLE APPS SCRIPT WEB APP URL HERE

// --- DOM ELEMENTS ---
const elements = {
    // Auth & Layout
    loginScreen: document.getElementById('loginScreen'),
    appScreen: document.getElementById('appScreen'),
    loginForm: document.getElementById('loginForm'),
    btnLogout: document.getElementById('btnLogout'),
    loggedUserName: document.getElementById('loggedUserName'),

    // UI components
    loadingOverlay: document.getElementById('loadingOverlay'),
    toast: document.getElementById('toast'),
    toastMessage: document.getElementById('toastMessage'),
    timeDisplay: document.getElementById('timeDisplay'),
    pageTitle: document.getElementById('pageTitle'),
    themeToggle: document.getElementById('themeToggle'),
    themeIcon: document.getElementById('themeIcon'),
    loginThemeToggle: document.getElementById('loginThemeToggle'),
    loginThemeIcon: document.getElementById('loginThemeIcon'),
    loginThemeLabel: document.getElementById('loginThemeLabel'),

    // Navigation
    navLinks: document.querySelectorAll('.nav-link'),
    viewSections: document.querySelectorAll('.view-section'),

    // Inserção Form
    formInsercao: document.getElementById('formInsercao'),
    radiosApenso: document.querySelectorAll('input[name="insPossuiApenso"]'),
    groupApenso: document.getElementById('groupApenso'),
    insApensoDetails: document.getElementById('insApensoDetails'),

    // Consulta View
    tableProcessos: document.getElementById('tbodyProcessos'),
    btnRefresh: document.getElementById('btnRefresh'),
    searchPA: document.getElementById('searchPA'),
    filterStatus: document.getElementById('filterStatus'),
    filterEnviadoPara: document.getElementById('filterEnviadoPara'),
    modalDetalhesPA: document.getElementById('modalDetalhesPA'),
    btnFecharDetalhesPA: document.getElementById('btnFecharDetalhesPA'),

    // Dashboard Elements
    dashPeriodFilter: document.getElementById('dashPeriodFilter'),
    btnDashRefresh: document.getElementById('btnDashRefresh'),
    btnDashExportPDF: document.getElementById('btnDashExportPDF'),
    btnDashGoAtrasados: document.getElementById('btnDashGoAtrasados'),
    btnDashVerTodosAtrasados: document.getElementById('btnDashVerTodosAtrasados'),
    execPulseBanner: document.getElementById('execPulseBanner'),
    execSummaryText: document.getElementById('execSummaryText'),
    kpiTotalPA: document.getElementById('kpiTotalPA'),
    kpiTotalSub: document.getElementById('kpiTotalSub'),
    kpiAndamento: document.getElementById('kpiAndamento'),
    kpiAndamentoSub: document.getElementById('kpiAndamentoSub'),
    kpiFinalizados: document.getElementById('kpiFinalizados'),
    kpiFinalizadosSub: document.getElementById('kpiFinalizadosSub'),
    kpiTaxaResolucao: document.getElementById('kpiTaxaResolucao'),
    kpiTaxaBadge: document.getElementById('kpiTaxaBadge'),
    kpiTaxaBar: document.getElementById('kpiTaxaBar'),
    kpiTempoMedio: document.getElementById('kpiTempoMedio'),
    kpiTempoSub: document.getElementById('kpiTempoSub'),
    kpiCriticosCard: document.getElementById('kpiCriticosCard'),
    kpiCriticos: document.getElementById('kpiCriticos'),
    kpiCriticosSub: document.getElementById('kpiCriticosSub'),
    dashNetFlowBadge: document.getElementById('dashNetFlowBadge'),
    dashApensosBadge: document.getElementById('dashApensosBadge'),
    doughnutCenterValue: document.getElementById('doughnutCenterValue'),
    doughnutCenterLabel: document.getElementById('doughnutCenterLabel'),
    rankingList: document.getElementById('rankingList'),
    tbodyDashCriticos: document.getElementById('tbodyDashCriticos'),
    chartEvolucao: document.getElementById('chartEvolucao'),
    chartAging: document.getElementById('chartAging'),
    chartStatus: document.getElementById('chartStatus'),

    // Baixa View
    baixaSearchNum: document.getElementById('baixaSearchNum'),
    btnBuscarBaixa: document.getElementById('btnBuscarBaixa'),
    baixaResult: document.getElementById('baixaResult'),
    baixaNotFound: document.getElementById('baixaNotFound'),
    formBaixa: document.getElementById('formBaixa'),
    btnCancelBaixa: document.getElementById('btnCancelBaixa'),
    baixaPendingList: document.getElementById('baixaPendingList'),
    tbodyPendingBaixa: document.getElementById('tbodyPendingBaixa'),

    // Usuários/Nav Roles
    navPrincipalLi: document.getElementById('navPrincipalLi'),
    navDashboardLi: document.getElementById('navDashboardLi'),
    navInsercaoLi: document.getElementById('navInsercaoLi'),
    navBaixaLi: document.getElementById('navBaixaLi'),
    navRelatoriosLi: document.getElementById('navRelatoriosLi'),
    navUsuariosLi: document.getElementById('navUsuariosLi'),
    formNovoUsuario: document.getElementById('formNovoUsuario'),
    tableUsuarios: document.getElementById('tbodyUsuarios'),
    btnRefreshUsuarios: document.getElementById('btnRefreshUsuarios'),
    
    // Perfil Papel Modal
    modalAlterarPapel: document.getElementById('modalAlterarPapel'),
    btnFecharModalPapel: document.getElementById('btnFecharModalPapel'),
    formAlterarPapel: document.getElementById('formAlterarPapel'),
    editPapelUsername: document.getElementById('editPapelUsername'),
    lblEditPapelUsername: document.getElementById('lblEditPapelUsername'),
    editPapelSelect: document.getElementById('editPapelSelect'),

    // Trocar Senha
    btnTrocarSenha: document.getElementById('btnTrocarSenha'),
    modalSenha: document.getElementById('modalSenha'),
    btnFecharModalSenha: document.getElementById('btnFecharModalSenha'),
    formTrocarSenha: document.getElementById('formTrocarSenha'),

    // Edit Observations
    modalEditarObs: document.getElementById('modalEditarObs'),
    btnFecharEditarObs: document.getElementById('btnFecharEditarObs'),
    formEditarObs: document.getElementById('formEditarObs'),
    editObsInicial: document.getElementById('editObsInicial'),
    editObsFinal: document.getElementById('editObsFinal'),
    editNumPA: document.getElementById('editNumPA'),
    editObsRowIndex: document.getElementById('editObsRowIndex'),

    // Edit Full PA (Admin Only)
    modalEditarPA: document.getElementById('modalEditarPA'),
    btnFecharEditarPA: document.getElementById('btnFecharEditarPA'),
    btnCancelarEditarPA: document.getElementById('btnCancelarEditarPA'),
    formEditarPA: document.getElementById('formEditarPA'),
    editPANumOriginal: document.getElementById('editPANumOriginal'),
    editPARowIndex: document.getElementById('editPARowIndex'),
    editPADataEnvio: document.getElementById('editPADataEnvio'),
    editPANumPA: document.getElementById('editPANumPA'),
    editPAEnviadoPara: document.getElementById('editPAEnviadoPara'),
    editPAStatus: document.getElementById('editPAStatus'),
    editPAApensoDetails: document.getElementById('editPAApensoDetails'),
    editGroupApenso: document.getElementById('editGroupApenso'),
    editPAObsInicial: document.getElementById('editPAObsInicial'),
    editPAObsFinal: document.getElementById('editPAObsFinal'),
    
    // Relatórios
    btnExportarPDF: document.getElementById('btnExportarPDF'),
    btnExportarExcel: document.getElementById('btnExportarExcel'),
    tbodyRelatorio: document.getElementById('tbodyRelatorio'),
    filterRelatorioResponsavel: document.getElementById('filterRelatorioResponsavel'),
    btnRefreshRelatorio: document.getElementById('btnRefreshRelatorio'),
    btnLimparFiltroAtrasados: document.getElementById('btnLimparFiltroAtrasados'),
    
    // Resumo Relatórios
    formFiltroResumo: document.getElementById('formFiltroResumo'),
    resumoDataInicio: document.getElementById('resumoDataInicio'),
    resumoDataFim: document.getElementById('resumoDataFim'),
    resumoResultados: document.getElementById('resumoResultados'),
    resumoKpiInseridos: document.getElementById('resumoKpiInseridos'),
    resumoKpiBaixados: document.getElementById('resumoKpiBaixados'),
    btnRefreshResumo: document.getElementById('btnRefreshResumo'),
    btnLimparResumo: document.getElementById('btnLimparResumo'),

    // Submenus
    btnTabRelAtrasados: document.getElementById('btnTabRelAtrasados'),
    btnTabRelResumo: document.getElementById('btnTabRelResumo'),
    cardRelAtrasados: document.getElementById('cardRelAtrasados'),
    cardRelResumo: document.getElementById('cardRelResumo')
};

// --- STATE ---
let currentUser = null;
let processosCache = []; // Cache for consultation view
let chartEvolucaoInstance = null;
let chartAgingInstance = null;
let chartStatusInstance = null;
let lastDashboardReport = null;

// --- PERFORMANCE: CACHE & PAGINATION ---
let lastFetchTime = 0;
const CACHE_TTL_MS = 3 * 60 * 1000; // 3 minutes local cache
let isFetching = false;             // prevent concurrent requests
let currentPage = 1;
const ITEMS_PER_PAGE = 25;

// --- INITIALIZATION ---
document.addEventListener('DOMContentLoaded', () => {
    updateTime();
    setInterval(updateTime, 60000); // Update every minute

    initTheme();

    setupEventListeners();

    // Check if user is already logged in (Mock/Local storage check)
    const savedUser = localStorage.getItem('syspa_user');
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
        showAppScreen();
    } else {
        // If no user, ensure login screen is shown
        elements.loginScreen.classList.remove('hidden');
        elements.appScreen.classList.add('hidden');
    }
});

function updateTime() {
    const now = new Date();
    elements.timeDisplay.textContent = now.toLocaleDateString('pt-BR') + ' ' +
        now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
}

// --- EVENT LISTENERS ---
function setupEventListeners() {
    // Login & Logout
    elements.loginForm.addEventListener('submit', handleLogin);
    elements.btnLogout.addEventListener('click', handleLogout);

    if (elements.themeToggle) {
        elements.themeToggle.addEventListener('click', handleThemeToggle);
    }
    if (elements.loginThemeToggle) {
        elements.loginThemeToggle.addEventListener('click', handleThemeToggle);
    }

    // Novo Usuário
    if (elements.formNovoUsuario) {
        elements.formNovoUsuario.addEventListener('submit', handleCriarUsuario);
    }
    if (elements.btnRefreshUsuarios) {
        elements.btnRefreshUsuarios.addEventListener('click', fetchUsuarios);
    }

    if (elements.btnFecharModalPapel) {
        elements.btnFecharModalPapel.addEventListener('click', () => {
            elements.modalAlterarPapel.classList.remove('show');
        });
    }
    if (elements.formAlterarPapel) {
        elements.formAlterarPapel.addEventListener('submit', handleAlterarPapelSubmit);
    }

    // Trocar Senha Modal
    if (elements.btnTrocarSenha) {
        elements.btnTrocarSenha.addEventListener('click', (e) => {
            e.preventDefault();
            elements.modalSenha.classList.add('show');
        });
    }
    if (elements.btnFecharModalSenha) {
        elements.btnFecharModalSenha.addEventListener('click', () => {
            elements.modalSenha.classList.remove('show');
            elements.formTrocarSenha.reset();
        });
    }
    if (elements.formTrocarSenha) {
        elements.formTrocarSenha.addEventListener('submit', handleTrocarSenha);
    }
    if (elements.btnFecharDetalhesPA) {
        elements.btnFecharDetalhesPA.addEventListener('click', () => {
            elements.modalDetalhesPA.classList.remove('show');
        });
    }
    if (elements.btnFecharEditarObs) {
        elements.btnFecharEditarObs.addEventListener('click', () => {
            elements.modalEditarObs.classList.remove('show');
        });
    }
    if (elements.formEditarObs) {
        elements.formEditarObs.addEventListener('submit', handleSalvarObs);
    }

    // Edit Full PA Modal (Admin Only)
    if (elements.btnFecharEditarPA) {
        elements.btnFecharEditarPA.addEventListener('click', () => {
            elements.modalEditarPA.classList.remove('show');
        });
    }
    if (elements.btnCancelarEditarPA) {
        elements.btnCancelarEditarPA.addEventListener('click', () => {
            elements.modalEditarPA.classList.remove('show');
        });
    }
    if (elements.formEditarPA) {
        elements.formEditarPA.addEventListener('submit', handleSalvarPA);
    }
    // Toggle apenso field in edit modal
    document.querySelectorAll('input[name="editPAPossuiApenso"]').forEach(radio => {
        radio.addEventListener('change', (e) => {
            if (e.target.value === 'Sim') {
                elements.editGroupApenso.classList.remove('hidden');
            } else {
                elements.editGroupApenso.classList.add('hidden');
                elements.editPAApensoDetails.value = '';
            }
        });
    });

    // Relatorios
    if (elements.btnExportarPDF) elements.btnExportarPDF.addEventListener('click', exportarPDF);
    if (elements.btnExportarExcel) elements.btnExportarExcel.addEventListener('click', exportarExcel);
    if (elements.btnRefreshRelatorio) {
        elements.btnRefreshRelatorio.addEventListener('click', async () => {
            await fetchProcessos(true);
            renderRelatorioTable();
        });
    }
    if (elements.btnLimparFiltroAtrasados) {
        elements.btnLimparFiltroAtrasados.addEventListener('click', () => {
            if (elements.filterRelatorioResponsavel) {
                elements.filterRelatorioResponsavel.value = '';
            }
            if (elements.tbodyRelatorio) {
                elements.tbodyRelatorio.innerHTML = `<tr><td colspan="4" class="text-center text-muted py-4">Tabela limpa. Clique em 'Atualizar' para listar novamente.</td></tr>`;
            }
            relatorioData = [];
        });
    }
    if (elements.filterRelatorioResponsavel) {
        elements.filterRelatorioResponsavel.addEventListener('input', () => {
            renderRelatorioTable();
        });
    }
    if (elements.formFiltroResumo) {
        elements.formFiltroResumo.addEventListener('submit', handleGerarResumo);
    }
    if (elements.btnLimparResumo) {
        elements.btnLimparResumo.addEventListener('click', () => {
            elements.formFiltroResumo.reset();
            elements.resumoResultados.style.display = 'none';
        });
    }
    if (elements.btnRefreshResumo) {
        elements.btnRefreshResumo.addEventListener('click', async () => {
            showLoading(true);
            await fetchProcessos(true);
            showLoading(false);
            if (elements.resumoDataInicio.value && elements.resumoDataFim.value) {
                elements.formFiltroResumo.dispatchEvent(new Event('submit', { cancelable: true }));
                showToast("Resumo atualizado com os dados mais recentes!");
            } else {
                showToast("Base de dados atualizada!");
            }
        });
    }
    
    if (elements.btnTabRelAtrasados) {
        elements.btnTabRelAtrasados.addEventListener('click', () => {
            elements.btnTabRelAtrasados.className = 'btn btn-primary';
            elements.btnTabRelResumo.className = 'btn btn-outline';
            elements.cardRelAtrasados.classList.remove('hidden');
            elements.cardRelResumo.classList.add('hidden');
        });
    }
    if (elements.btnTabRelResumo) {
        elements.btnTabRelResumo.addEventListener('click', () => {
            elements.btnTabRelResumo.className = 'btn btn-primary';
            elements.btnTabRelAtrasados.className = 'btn btn-outline';
            elements.cardRelResumo.classList.remove('hidden');
            elements.cardRelAtrasados.classList.add('hidden');
        });
    }

    // Navigation
    elements.navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            if (link.id === 'btnLogout') return;
            e.preventDefault();
            const targetId = link.getAttribute('data-target');
            if (targetId) {
                switchView(targetId, link);
                const sidebar = document.getElementById('appSidebar') || document.querySelector('.sidebar');
                if (sidebar) sidebar.classList.remove('open');
            }
        });
    });

    // Quick-Action Cards on Tela Principal
    document.querySelectorAll('.quick-action-card[data-quick-target]').forEach(card => {
        card.addEventListener('click', () => {
            const targetId = card.getAttribute('data-quick-target');
            const matchingLink = Array.from(elements.navLinks).find(
                l => l.getAttribute('data-target') === targetId
            );
            if (matchingLink) switchView(targetId, matchingLink);
        });
    });

    // Executive Dashboard Controls
    if (elements.dashPeriodFilter) {
        elements.dashPeriodFilter.addEventListener('change', () => updateDashboard());
    }
    if (elements.btnDashRefresh) {
        elements.btnDashRefresh.addEventListener('click', () => fetchProcessos(true));
    }
    if (elements.btnDashExportPDF) {
        elements.btnDashExportPDF.addEventListener('click', exportExecutiveDashboardPDF);
    }
    const openOverdueReport = () => {
        const relLink = Array.from(elements.navLinks).find(l => l.getAttribute('data-target') === 'view-relatorios');
        if (relLink && relLink.closest('li').style.display !== 'none') {
            switchView('view-relatorios', relLink);
            if (elements.btnTabRelAtrasados) elements.btnTabRelAtrasados.click();
        } else {
            const consultaLink = Array.from(elements.navLinks).find(l => l.getAttribute('data-target') === 'view-consulta');
            if (consultaLink) switchView('view-consulta', consultaLink);
        }
    };
    if (elements.btnDashGoAtrasados) elements.btnDashGoAtrasados.addEventListener('click', openOverdueReport);
    if (elements.btnDashVerTodosAtrasados) elements.btnDashVerTodosAtrasados.addEventListener('click', openOverdueReport);
    if (elements.kpiCriticosCard) elements.kpiCriticosCard.addEventListener('click', openOverdueReport);

    // Mobile Sidebar Toggle
    const mobileToggle = document.getElementById('mobileToggle');
    const appSidebar = document.getElementById('appSidebar') || document.querySelector('.sidebar');
    if (mobileToggle && appSidebar) {
        mobileToggle.addEventListener('click', (e) => {
            e.stopPropagation();
            appSidebar.classList.toggle('open');
        });
        document.addEventListener('click', (e) => {
            if (appSidebar.classList.contains('open') &&
                !appSidebar.contains(e.target) &&
                !mobileToggle.contains(e.target)) {
                appSidebar.classList.remove('open');
            }
        });
    }

    // Inserção: Toggle Apenso Field
    elements.radiosApenso.forEach(radio => {
        radio.addEventListener('change', (e) => {
            if (e.target.value === 'Sim') {
                elements.groupApenso.classList.remove('hidden');
                elements.insApensoDetails.setAttribute('required', 'true');
            } else {
                elements.groupApenso.classList.add('hidden');
                elements.insApensoDetails.removeAttribute('required');
                elements.insApensoDetails.value = '';
            }
        });
    });

    // Inserção: Submit Form
    elements.formInsercao.addEventListener('submit', handleInsertPA);

    // Consulta: Filtering & Refresh
    elements.btnRefresh.addEventListener('click', () => fetchProcessos(true)); // force refresh
    elements.searchPA.addEventListener('input', debounce(() => { currentPage = 1; renderTable(); }, 300));
    elements.filterStatus.addEventListener('change', () => { currentPage = 1; renderTable(); });
    if (elements.filterEnviadoPara) elements.filterEnviadoPara.addEventListener('input', debounce(() => { currentPage = 1; renderTable(); }, 300));

    // Pagination buttons
    const btnPrev = document.getElementById('btnPrevPage');
    const btnNext = document.getElementById('btnNextPage');
    if (btnPrev) btnPrev.addEventListener('click', () => { if (currentPage > 1) { currentPage--; renderTable(); } });
    if (btnNext) btnNext.addEventListener('click', () => { currentPage++; renderTable(); });

    // Consulta: Event Delegation for Process Table Actions
    if (elements.tableProcessos) {
        elements.tableProcessos.addEventListener('click', (e) => {
            const btn = e.target.closest('button[data-action]');
            if (!btn || btn.disabled) return;
            const action = btn.getAttribute('data-action');
            const id = btn.getAttribute('data-id');
            const numPA = btn.getAttribute('data-num-pa');
            if (!id && !numPA) return;

            const targetId = id || numPA;

            if (action === 'view-details') {
                viewPADetails(targetId);
            } else if (action === 'edit-pa') {
                openEditarPA(targetId);
            } else if (action === 'edit-obs') {
                openEditarObs(targetId);
            } else if (action === 'copy') {
                copyPA(numPA);
            } else if (action === 'baixa') {
                goToBaixa(targetId);
            }
        });
    }

    // Baixa: Search & Return
    elements.btnBuscarBaixa.addEventListener('click', findPAForBaixa);
    elements.formBaixa.addEventListener('submit', handleBaixaSubmit);
    elements.btnCancelBaixa.addEventListener('click', () => {
        elements.baixaResult.classList.add('hidden');
        elements.baixaSearchNum.value = '';
        if (elements.baixaPendingList) elements.baixaPendingList.classList.remove('hidden');
    });
}

// --- UTILITIES ---
function normalizeSearchTerm(str) {
    if (!str) return '';
    return String(str)
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '') // remove acentos
        .replace(/[./\\ -]/g, '') // remove pontos, barras, hifens e espacos
        .toLowerCase()
        .trim();
}

function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

const SHEETS_EPOCH_JDN = 2415019; // 1899-12-30

function isValidCalendarDate(year, month, day) {
    if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) return false;
    if (year < 2000 || year > 2100 || month < 1 || month > 12 || day < 1 || day > 31) return false;
    const d = new Date(year, month - 1, day);
    return d.getFullYear() === year && (d.getMonth() + 1) === month && d.getDate() === day;
}

function gregorianToJDN(year, month, day) {
    const a = Math.floor((14 - month) / 12);
    const y = year + 4800 - a;
    const m = month + 12 * a - 3;
    return day + Math.floor((153 * m + 2) / 5) + 365 * y + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) - 32045;
}

function parseCompactDDMMYYYY(digitsStr) {
    const s = String(digitsStr).trim();
    if (!/^\d{7,8}$/.test(s)) return null;
    const padded = s.padStart(8, '0');
    const day = parseInt(padded.slice(0, 2), 10);
    const month = parseInt(padded.slice(2, 4), 10);
    const year = parseInt(padded.slice(4, 8), 10);
    return isValidCalendarDate(year, month, day) ? { year, month, day } : null;
}

function decodeSheetsCorruptedDate(dateOrIsoStr) {
    let serial = null;
    if (dateOrIsoStr instanceof Date && !isNaN(dateOrIsoStr)) {
        if (dateOrIsoStr.getFullYear() <= 2100) return null;
        serial = Math.round((dateOrIsoStr.getTime() - Date.UTC(1899, 11, 30)) / 86400000);
    } else {
        const str = String(dateOrIsoStr).trim();
        const match = str.match(/^\+(\d{6})-(\d{2})-(\d{2})/);
        if (!match) return null;
        if (str.includes('T')) {
            const parsed = new Date(str);
            if (!isNaN(parsed)) {
                serial = Math.round((parsed.getTime() - Date.UTC(1899, 11, 30)) / 86400000);
            }
        }
        if (serial === null) {
            const y = parseInt(match[1], 10);
            const m = parseInt(match[2], 10);
            const d = parseInt(match[3], 10);
            serial = gregorianToJDN(y, m, d) - SHEETS_EPOCH_JDN;
        }
    }
    if (serial === null || !Number.isFinite(serial) || serial <= 0) return null;
    return parseCompactDDMMYYYY(String(serial));
}

function parseDateParts(dateVal) {
    if (dateVal === null || dateVal === undefined || dateVal === '') return null;
    if (dateVal instanceof Date) {
        if (isNaN(dateVal)) return null;
        const y = dateVal.getFullYear();
        if (y >= 2000 && y <= 2100) {
            return { year: y, month: dateVal.getMonth() + 1, day: dateVal.getDate() };
        }
        if (y > 2100) {
            return decodeSheetsCorruptedDate(dateVal);
        }
        return null;
    }

    const str = String(dateVal).trim();
    if (!str) return null;

    if (/^\+(\d{6})-(\d{2})-(\d{2})/.test(str)) {
        return decodeSheetsCorruptedDate(str);
    }

    const isoMatch = str.match(/^(\d{4})-(\d{1,2})-(\d{1,2})(?:$|T|\s)/);
    if (isoMatch) {
        const y = parseInt(isoMatch[1], 10);
        const m = parseInt(isoMatch[2], 10);
        const d = parseInt(isoMatch[3], 10);
        return isValidCalendarDate(y, m, d) ? { year: y, month: m, day: d } : null;
    }

    const brMatch = str.match(/^[\s.]*(\d{1,2})\/+(\d{1,2})\/+(\d{4})[\s/]*$/);
    if (brMatch) {
        const d = parseInt(brMatch[1], 10);
        const m = parseInt(brMatch[2], 10);
        const y = parseInt(brMatch[3], 10);
        return isValidCalendarDate(y, m, d) ? { year: y, month: m, day: d } : null;
    }

    const partialSlash1 = str.match(/^(\d{2})(\d{2})\/(\d{4})$/);
    if (partialSlash1) {
        const d = parseInt(partialSlash1[1], 10);
        const m = parseInt(partialSlash1[2], 10);
        const y = parseInt(partialSlash1[3], 10);
        return isValidCalendarDate(y, m, d) ? { year: y, month: m, day: d } : null;
    }

    const partialSlash2 = str.match(/^(\d{2})\/(\d{2})(\d{4})$/);
    if (partialSlash2) {
        const d = parseInt(partialSlash2[1], 10);
        const m = parseInt(partialSlash2[2], 10);
        const y = parseInt(partialSlash2[3], 10);
        return isValidCalendarDate(y, m, d) ? { year: y, month: m, day: d } : null;
    }

    if (/^\d{7,8}$/.test(str)) {
        return parseCompactDDMMYYYY(str);
    }

    // Reject pure numeric strings and malformed slash strings so they never fall through to new Date(ms) or US MM/DD parsing
    if (/^\d+$/.test(str) || str.includes('/')) {
        return null;
    }

    const parsed = new Date(str);
    if (!isNaN(parsed)) {
        const y = parsed.getFullYear();
        const m = parsed.getMonth() + 1;
        const d = parsed.getDate();
        if (isValidCalendarDate(y, m, d)) {
            return { year: y, month: m, day: d };
        }
    }
    return null;
}

function formatDateToInput(dateVal) {
    const parts = parseDateParts(dateVal);
    if (!parts) return '';
    const m = String(parts.month).padStart(2, '0');
    const d = String(parts.day).padStart(2, '0');
    return `${parts.year}-${m}-${d}`;
}

function debounce(fn, delay) {
    let timer;
    return function (...args) {
        clearTimeout(timer);
        timer = setTimeout(() => fn.apply(this, args), delay);
    };
}

// --- THEME LOGIC ---
function applyTheme(theme) {
    const isDark = theme === 'dark';

    if (isDark) {
        document.documentElement.setAttribute('data-theme', 'dark');
    } else {
        document.documentElement.removeAttribute('data-theme');
    }

    [elements.themeIcon, elements.loginThemeIcon].forEach(icon => {
        if (!icon) return;
        icon.classList.toggle('ri-sun-line', isDark);
        icon.classList.toggle('ri-moon-line', !isDark);
    });

    if (elements.loginThemeLabel) {
        elements.loginThemeLabel.textContent = isDark ? 'Modo Claro' : 'Modo Escuro';
    }
}

function initTheme() {
    const savedTheme = localStorage.getItem('syspa_theme');
    applyTheme(savedTheme === 'dark' ? 'dark' : 'light');
}

function handleThemeToggle() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';

    localStorage.setItem('syspa_theme', newTheme);
    applyTheme(newTheme);

    if (typeof updateDashboard === 'function' && elements.appScreen && !elements.appScreen.classList.contains('hidden')) {
        updateDashboard(); // Redraw charts with correct colors
    }
}

// --- CORE UTILITIES ---
function showLoading(show) {
    if (show) elements.loadingOverlay.classList.remove('hidden');
    else elements.loadingOverlay.classList.add('hidden');
}

function showToast(message, type = 'success') {
    elements.toastMessage.textContent = message;
    elements.toast.className = `toast show ${type}`;
    setTimeout(() => {
        elements.toast.classList.remove('show');
    }, 3000);
}

function showAppScreen() {
    elements.loginScreen.classList.add('hidden');
    elements.appScreen.classList.remove('hidden');
    elements.loggedUserName.textContent = currentUser.username;

    const role = currentUser.role ? currentUser.role.toLowerCase() : '';

    let principalLink = Array.from(elements.navLinks).find(l => l.getAttribute('data-target') === 'view-principal');

    if (role === 'administrador') {
        if (elements.navDashboardLi) elements.navDashboardLi.style.display = 'block';
        if (elements.navUsuariosLi) elements.navUsuariosLi.style.display = 'block';
        if (elements.navInsercaoLi) elements.navInsercaoLi.style.display = 'block';
        if (elements.navBaixaLi) elements.navBaixaLi.style.display = 'block';
        if (elements.navRelatoriosLi) elements.navRelatoriosLi.style.display = 'block';
    } else if (role === 'gerencial') {
        if (elements.navDashboardLi) elements.navDashboardLi.style.display = 'block';
        if (elements.navUsuariosLi) elements.navUsuariosLi.style.display = 'none';
        if (elements.navInsercaoLi) elements.navInsercaoLi.style.display = 'block';
        if (elements.navBaixaLi) elements.navBaixaLi.style.display = 'block';
        if (elements.navRelatoriosLi) elements.navRelatoriosLi.style.display = 'block';
        
        const viewUsuarios = document.getElementById('view-usuarios');
        if (viewUsuarios && !viewUsuarios.classList.contains('hidden')) {
             if (principalLink) switchView('view-principal', principalLink);
        }
    } else if (role === 'consulta') {
        if (elements.navDashboardLi) elements.navDashboardLi.style.display = 'none';
        if (elements.navUsuariosLi) elements.navUsuariosLi.style.display = 'none';
        if (elements.navInsercaoLi) elements.navInsercaoLi.style.display = 'none';
        if (elements.navBaixaLi) elements.navBaixaLi.style.display = 'none';
        if (elements.navRelatoriosLi) elements.navRelatoriosLi.style.display = 'none';
        
        const viewDashboard = document.getElementById('view-dashboard');
        const viewUsuarios = document.getElementById('view-usuarios');
        const viewInsercao = document.getElementById('view-insercao');
        const viewBaixa = document.getElementById('view-baixa');
        const viewRelatorios = document.getElementById('view-relatorios');
        
        if ((viewDashboard && !viewDashboard.classList.contains('hidden')) ||
            (viewUsuarios && !viewUsuarios.classList.contains('hidden')) ||
            (viewInsercao && !viewInsercao.classList.contains('hidden')) ||
            (viewBaixa && !viewBaixa.classList.contains('hidden')) ||
            (viewRelatorios && !viewRelatorios.classList.contains('hidden'))) {
             if (principalLink) switchView('view-principal', principalLink);
        }
    } else {
        if (elements.navDashboardLi) elements.navDashboardLi.style.display = 'none';
        if (elements.navUsuariosLi) elements.navUsuariosLi.style.display = 'none';
        if (elements.navInsercaoLi) elements.navInsercaoLi.style.display = 'block';
        if (elements.navBaixaLi) elements.navBaixaLi.style.display = 'block';
        if (elements.navRelatoriosLi) elements.navRelatoriosLi.style.display = 'none';
        
        const viewDashboard = document.getElementById('view-dashboard');
        const viewUsuarios = document.getElementById('view-usuarios');
        const viewRelatorios = document.getElementById('view-relatorios');
        
        if ((viewDashboard && !viewDashboard.classList.contains('hidden')) ||
            (viewUsuarios && !viewUsuarios.classList.contains('hidden')) ||
            (viewRelatorios && !viewRelatorios.classList.contains('hidden'))) {
             if (principalLink) switchView('view-principal', principalLink);
        }
    }

    // Sync quick-action card visibility with role-based nav permissions
    document.querySelectorAll('.quick-action-card[data-quick-target]').forEach(card => {
        const targetId = card.getAttribute('data-quick-target');
        const navLink = Array.from(elements.navLinks).find(l => l.getAttribute('data-target') === targetId);
        const navLi = navLink ? navLink.closest('li') : null;
        const isHidden = navLi && navLi.style.display === 'none';
        card.style.display = isHidden ? 'none' : '';
    });

    // Always start at Principal screen upon login for everyone
    if (principalLink) {
        switchView('view-principal', principalLink);
    }

    // Load initial data
    if (GAS_URL) {
        fetchProcessos();
        if (currentUser.role && currentUser.role.toLowerCase() === 'administrador') {
            fetchUsuarios();
        }
    }
    else {
        showToast("AVISO: URL do Google Script não configurada no app.js!", "error");
        renderMockTable();
    }
}

function switchView(targetId, activeLink) {
    // Update active nav link
    elements.navLinks.forEach(l => l.classList.remove('active'));
    activeLink.classList.add('active');

    // Update title
    elements.pageTitle.textContent = activeLink.querySelector('span').textContent;

    // Switch section display
    elements.viewSections.forEach(sec => {
        if (sec.id === targetId) {
            sec.classList.remove('hidden');
            // Slight delay to trigger CSS animation
            sec.classList.remove('fade-in-up');
            void sec.offsetWidth; // trigger reflow
            sec.classList.add('fade-in-up');
        } else {
            sec.classList.add('hidden');
        }
    });

    // Reset forms when switching away
    if (targetId !== 'view-baixa') {
        elements.baixaResult.classList.add('hidden');
        elements.baixaNotFound.classList.add('hidden');
        elements.baixaSearchNum.value = '';
        if (elements.baixaPendingList) elements.baixaPendingList.classList.remove('hidden');
    }

    if (targetId === 'view-relatorios') {
        renderRelatorioTable();
    }
}


// --- API / ACTIONS ---

async function apiRequest(action, payload = {}) {
    if (!GAS_URL) {
        throw new Error("URL do Backend (Google Apps Script) não está configurada.");
    }

    const requestData = { action, ...payload };

    // We must use x-www-form-urlencoded to avoid CORS preflight options request
    const formParams = new URLSearchParams();
    formParams.append('data', JSON.stringify(requestData));

    try {
        const response = await fetch(GAS_URL, {
            method: 'POST',
            body: formParams
            // we do NOT set 'Content-Type' header manually here, 
            // URLSearchParams automatically sets it to application/x-www-form-urlencoded
        });

        const textResponse = await response.text();

        try {
            return JSON.parse(textResponse);
        } catch (jsonErr) {
            console.error("Servidor não retornou JSON válido:", textResponse);
            throw new Error("Erro na resposta do Google Apps Script. Verifique se publicou como 'Qualquer pessoa'.");
        }
    } catch (err) {
        console.error("Erro fetch completo:", err);
        throw new Error(err.message || "Falha na conexão de rede (Verifique CORS/Bloqueio).");
    }
}

async function handleCriarUsuario(e) {
    e.preventDefault();
    const novoUsuarioInput = document.getElementById('novoUsuarioNome').value.trim();
    const novaSenha = document.getElementById('novoUsuarioSenha').value;
    const papel = document.getElementById('novoUsuarioPapel').value;

    if (!novoUsuarioInput || !novaSenha) {
        showToast("Preencha todos os campos", "error");
        return;
    }
    
    // Normalize username to lowercase
    const novoUsuario = novoUsuarioInput.toLowerCase();

    showLoading(true);
    try {
        if (!GAS_URL) {
            setTimeout(() => {
                showToast("✓ Funcionalidade MOCK - Usuário criado com sucesso!");
                elements.formNovoUsuario.reset();
                showLoading(false);
            }, 600);
            return;
        }

        const payload = {
            novoUsuario,
            novaSenha,
            papel
        };

        const res = await apiRequest('criarUsuario', payload);
        if (res.success) {
            showToast("Usuário criado com sucesso!");
            elements.formNovoUsuario.reset();
            fetchUsuarios();
        } else {
            showToast(res.message || "Erro ao criar usuário", "error");
        }
    } catch (err) {
        console.error(err);
        showToast(err.message, "error");
    } finally {
        showLoading(false);
    }
}

async function handleLogin(e) {
    e.preventDefault();
    const usernameInput = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;

    showLoading(true);

    try {
        // Normalize username to lowercase for login validation
        const username = usernameInput.toLowerCase();

        if (!GAS_URL) {
            // Mock Login
            setTimeout(() => {
                currentUser = { username: username || "Admin", role: "administrador" };
                localStorage.setItem('syspa_user', JSON.stringify(currentUser));
                showAppScreen();
                showLoading(false);
            }, 800);
            return;
        }

        const res = await apiRequest('login', { username, password });
        if (res.success) {
            currentUser = { username: res.user.username, role: res.user.role };
            localStorage.setItem('syspa_user', JSON.stringify(currentUser));
            showAppScreen();
        } else {
            showToast("Usuário ou senha incorretos", "error");
        }
    } catch (err) {
        console.error(err);
        showToast(err.message || "Erro de conexão", "error");
    } finally {
        showLoading(false);
    }
}

function handleLogout() {
    currentUser = null;
    localStorage.removeItem('syspa_user');
    elements.appScreen.classList.add('hidden');
    elements.loginScreen.classList.remove('hidden');
    elements.loginForm.reset();
}

async function handleTrocarSenha(e) {
    e.preventDefault();
    const senhaAtual = document.getElementById('senhaAtual').value;
    const novaSenha = document.getElementById('novaSenha').value;
    const confirmarSenha = document.getElementById('confirmarSenha').value;

    if (novaSenha !== confirmarSenha) {
        showToast("A nova senha e a confirmação não coincidem.", "error");
        return;
    }

    if (novaSenha.length < 6) {
        showToast("A nova senha deve ter pelo menos 6 caracteres.", "error");
        return;
    }

    showLoading(true);
    try {
        if (!GAS_URL) {
            setTimeout(() => {
                showToast("✓ Funcionalidade MOCK - Senha alterada com sucesso!");
                elements.modalSenha.classList.remove('show');
                elements.formTrocarSenha.reset();
                showLoading(false);
            }, 600);
            return;
        }

        const payload = {
            username: currentUser.username,
            senhaAtual,
            novaSenha
        };

        const res = await apiRequest('mudarSenha', payload);
        if (res.success) {
            showToast("Senha alterada com sucesso!");
            elements.modalSenha.classList.remove('show');
            elements.formTrocarSenha.reset();
        } else {
            showToast(res.message || "Erro ao trocar a senha", "error");
        }
    } catch (err) {
        console.error(err);
        showToast(err.message, "error");
    } finally {
        showLoading(false);
    }
}

async function handleInsertPA(e) {
    e.preventDefault();

    const dataEnvio = document.getElementById('insDataEnvio').value;
    const numPA = document.getElementById('insNumPA').value.trim();
    const enviadoPara = document.getElementById('insEnviadoPara').value.trim();
    const possuiApenso = document.querySelector('input[name="insPossuiApenso"]:checked').value;
    const apensoDetails = document.getElementById('insApensoDetails').value.trim();
    const obs = document.getElementById('insObs').value.trim();

    const payload = {
        dataEnvio,
        numPA,
        enviadoPara,
        possuiApenso,
        apensos: possuiApenso === 'Sim' ? apensoDetails : '',
        observacao: obs,
        status: 'Em Andamento',
        registradoPor: currentUser ? currentUser.username : ''
    };

    showLoading(true);
    try {
        if (!GAS_URL) {
            mockInsertResult(payload);
            return;
        }

        const res = await apiRequest('inserir', payload);
        if (res.success) {
            showToast("PA registrado com sucesso!");
            elements.formInsercao.reset();
            elements.groupApenso.classList.add('hidden');
            fetchProcessos(true); // refresh lookup table
        } else {
            showToast(res.message || "Erro ao registrar PA", "error");
        }
    } catch (err) {
        console.error(err);
        showToast(err.message, "error");
    } finally {
        showLoading(false);
    }
}

async function fetchProcessos(forceRefresh = false) {
    if (!GAS_URL) return;

    const now = Date.now();
    // Serve from local cache if data is fresh (within TTL) and no force refresh
    if (!forceRefresh && processosCache.length > 0 && (now - lastFetchTime) < CACHE_TTL_MS) {
        renderTable();
        return;
    }

    // Prevent simultaneous requests
    if (isFetching) return;
    isFetching = true;

    elements.tableProcessos.innerHTML = `<tr><td colspan="6" class="text-center text-muted py-4"><i class="ri-loader-4-line" style="animation:spin 1s linear infinite;"></i> Carregando dados...</td></tr>`;
    try {
        const res = await apiRequest('consultar');
        if (res.success) {
            processosCache = res.data.map((p, idx) => ({
                ...p,
                id: p.id || ('pa_row_' + (p.rowIndex || (idx + 1)) + '_' + (p.numPA || ''))
            })).filter(p => {
                const isValido = p.numPA && String(p.numPA).trim() !== '';
                const temNumero = /\d/.test(String(p.numPA));
                const temData = p.dataEnvio && String(p.dataEnvio).trim() !== '';
                return isValido && temNumero && temData;
            });
            lastFetchTime = Date.now();
            currentPage = 1;
            renderTable();
            updateDashboard();
        } else {
            elements.tableProcessos.innerHTML = `<tr><td colspan="6" class="text-center text-danger py-4">Erro ao carregar dados.</td></tr>`;
        }
    } catch (err) {
        console.error(err);
        elements.tableProcessos.innerHTML = `<tr><td colspan="6" class="text-center text-danger py-4">Erro de conexão.</td></tr>`;
    } finally {
        isFetching = false;
    }
}

function renderTable() {
    const searchTermRaw = (elements.searchPA.value || '').trim();
    const searchTerm = searchTermRaw.toLowerCase();
    const searchNorm = normalizeSearchTerm(searchTermRaw);
    const statusFilter = elements.filterStatus.value;
    const enviadoParaFilter = elements.filterEnviadoPara ? (elements.filterEnviadoPara.value || '').trim().toLowerCase() : '';

    const filtered = processosCache.filter(pa => {
        if (!pa.numPA) return false;

        let matchSearch = true;
        if (searchTerm) {
            const numPaStr = String(pa.numPA).toLowerCase();
            const numPaNorm = normalizeSearchTerm(pa.numPA);
            const matchMain = numPaStr.includes(searchTerm) || (searchNorm.length > 0 && numPaNorm.includes(searchNorm));

            let matchApenso = false;
            if (pa.apensos) {
                const apensoStr = String(pa.apensos).toLowerCase();
                const apensoNorm = normalizeSearchTerm(pa.apensos);
                matchApenso = apensoStr.includes(searchTerm) || (searchNorm.length > 0 && apensoNorm.includes(searchNorm));
            }
            matchSearch = matchMain || matchApenso;
        }

        const matchStatus = statusFilter === 'Todos' ? true : pa.status === statusFilter;
        if (!enviadoParaFilter) return matchSearch && matchStatus;
        const matchEnviadoPara = pa.enviadoPara ? String(pa.enviadoPara).toLowerCase().includes(enviadoParaFilter) : false;
        return matchSearch && matchStatus && matchEnviadoPara;
    });

    if (filtered.length === 0) {
        elements.tableProcessos.innerHTML = `<tr><td colspan="6" class="text-center py-4 text-muted">Nenhum processo encontrado.</td></tr>`;
        updatePagination(0, 0);
        return;
    }

    const isConsulta = currentUser && currentUser.role && currentUser.role.toLowerCase() === 'consulta';
    const isAdmin = currentUser && currentUser.role && 
                    (currentUser.role.toLowerCase() === 'administrador' || currentUser.role.toLowerCase() === 'gerencial');

    // --- Pagination ---
    const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
    if (currentPage > totalPages) currentPage = totalPages;
    const startIdx = (currentPage - 1) * ITEMS_PER_PAGE;
    const pageItems = filtered.slice(startIdx, startIdx + ITEMS_PER_PAGE);

    elements.tableProcessos.innerHTML = pageItems.map(pa => {
        const possuiApensoStr = pa.possuiApenso ? String(pa.possuiApenso).trim().toLowerCase() : '';
        const apensoText = possuiApensoStr === 'sim' ? `<i class="ri-attachment-2" title="${escapeHtml(pa.apensos || '')}"></i> Sim` : 'Não';
        const badgeClass = pa.status === 'Em Andamento' ? 'badge-warning' : 'badge-success';

        // Detectar se o match foi gerado por um apenso para dar destaque visual
        let apensoMatchBadge = '';
        if (searchTermRaw && pa.apensos) {
            const numPaStr = String(pa.numPA).toLowerCase();
            const numPaNorm = normalizeSearchTerm(pa.numPA);
            const matchMain = numPaStr.includes(searchTerm) || (searchNorm.length > 0 && numPaNorm.includes(searchNorm));
            
            const apensoStr = String(pa.apensos).toLowerCase();
            const apensoNorm = normalizeSearchTerm(pa.apensos);
            const matchApenso = apensoStr.includes(searchTerm) || (searchNorm.length > 0 && apensoNorm.includes(searchNorm));

            if (matchApenso && !matchMain) {
                apensoMatchBadge = `<div class="badge-apenso-match" title="Encontrado através deste apenso"><i class="ri-attachment-line"></i> Apenso: ${escapeHtml(pa.apensos)}</div>`;
            }
        }

        // Botão de editar conforme perfil
        let editBtnHtml = '';
        if (isAdmin) {
            editBtnHtml = `<button class="btn btn-outline btn-sm text-primary" data-action="edit-pa" data-id="${escapeHtml(pa.id)}" data-num-pa="${escapeHtml(pa.numPA)}" title="Editar Processo (Admin)"><i class="ri-edit-2-line"></i></button>`;
        } else if (!isConsulta) {
            editBtnHtml = `<button class="btn btn-outline btn-sm" data-action="edit-obs" data-id="${escapeHtml(pa.id)}" data-num-pa="${escapeHtml(pa.numPA)}" title="Editar Observações"><i class="ri-edit-line"></i></button>`;
        } else {
            editBtnHtml = `<button class="btn btn-outline btn-sm" disabled title="Perfil Consulta possui apenas permissão de visualização"><i class="ri-lock-line"></i></button>`;
        }

        return `
        <tr>
            <td>
                <strong>${escapeHtml(pa.numPA)}</strong>
                ${apensoMatchBadge}
            </td>
            <td>${formatDateBR(pa.dataEnvio)}</td>
            <td>${escapeHtml(pa.enviadoPara || '')}</td>
            <td>${apensoText}</td>
            <td><span class="badge ${badgeClass}">${escapeHtml(pa.status || '')}</span></td>
            <td>
                <button class="btn btn-outline btn-sm" data-action="view-details" data-id="${escapeHtml(pa.id)}" data-num-pa="${escapeHtml(pa.numPA)}" title="Ver Detalhes"><i class="ri-eye-line"></i></button>
                ${editBtnHtml}
                <button class="btn btn-outline btn-sm" data-action="copy" data-num-pa="${escapeHtml(pa.numPA)}" title="Copiar N°"><i class="ri-file-copy-line"></i></button>
                ${(!isConsulta && pa.status === 'Em Andamento') ? `<button class="btn btn-primary btn-sm" style="margin-left: 0.25rem;" data-action="baixa" data-id="${escapeHtml(pa.id)}" data-num-pa="${escapeHtml(pa.numPA)}" title="Dar Baixa"><i class="ri-checkbox-circle-line"></i></button>` : ''}
            </td>
        </tr>
        `;
    }).join('');

    updatePagination(filtered.length, totalPages);
    if (typeof renderPendingBaixaTable === 'function') renderPendingBaixaTable();
}

function updatePagination(totalItems, totalPages) {
    const controls = document.getElementById('paginationControls');
    const info = document.getElementById('paginationInfo');
    const pages = document.getElementById('paginationPages');
    const btnPrev = document.getElementById('btnPrevPage');
    const btnNext = document.getElementById('btnNextPage');
    if (!controls) return;

    if (totalItems === 0 || totalPages <= 1) {
        controls.style.display = totalItems > 0 ? 'flex' : 'none';
        if (info) info.textContent = totalItems > 0 ? `${totalItems} registro(s) encontrado(s)` : '';
        if (pages) pages.innerHTML = '';
        if (btnPrev) btnPrev.disabled = true;
        if (btnNext) btnNext.disabled = true;
        return;
    }

    controls.style.display = 'flex';
    const startItem = (currentPage - 1) * ITEMS_PER_PAGE + 1;
    const endItem = Math.min(currentPage * ITEMS_PER_PAGE, totalItems);
    if (info) info.textContent = `Exibindo ${startItem}–${endItem} de ${totalItems} registros`;
    if (btnPrev) btnPrev.disabled = currentPage <= 1;
    if (btnNext) btnNext.disabled = currentPage >= totalPages;

    if (pages) {
        const maxVisible = 5;
        let startPage = Math.max(1, currentPage - Math.floor(maxVisible / 2));
        let endPage = Math.min(totalPages, startPage + maxVisible - 1);
        if (endPage - startPage < maxVisible - 1) startPage = Math.max(1, endPage - maxVisible + 1);

        pages.innerHTML = '';
        for (let p = startPage; p <= endPage; p++) {
            const btn = document.createElement('button');
            btn.className = `btn btn-sm ${p === currentPage ? 'btn-primary' : 'btn-outline'}`;
            btn.textContent = p;
            btn.style.minWidth = '2rem';
            btn.disabled = p === currentPage;
            btn.addEventListener('click', () => { currentPage = p; renderTable(); });
            pages.appendChild(btn);
        }
    }
}

function renderPendingBaixaTable() {
    if (!elements.tbodyPendingBaixa) return;

    const pending = processosCache.filter(pa => pa.status === 'Em Andamento' && pa.numPA);

    if (pending.length === 0) {
        elements.tbodyPendingBaixa.innerHTML = `<tr><td colspan="4" class="text-center py-4 text-muted">Nenhum processo pendente.</td></tr>`;
        return;
    }

    elements.tbodyPendingBaixa.innerHTML = pending.map(pa => `
        <tr>
            <td><strong>${escapeHtml(pa.numPA)}</strong></td>
            <td>${formatDateBR(pa.dataEnvio)}</td>
            <td>${escapeHtml(pa.enviadoPara || '')}</td>
            <td>
                <button class="btn btn-outline btn-sm" onclick="selectPAForBaixa('${escapeHtml(pa.id || pa.numPA)}')">Selecionar</button>
            </td>
        </tr>
    `).join('');
}

window.selectPAForBaixa = function (idOrNum) {
    const pa = processosCache.find(p => p.id === idOrNum || String(p.numPA).trim() === String(idOrNum).trim());
    if (pa && pa.status === 'Em Andamento') {
        setupBaixaForm(pa);
    } else {
        elements.baixaSearchNum.value = (pa ? pa.numPA : idOrNum);
        findPAForBaixa();
    }
}

window.goToBaixa = function (idOrNum) {
    const link = document.querySelector('a[data-target="view-baixa"]');
    if (link) {
        switchView('view-baixa', link);
    }
    selectPAForBaixa(idOrNum);
}

// Format date values to DD/MM/YYYY
function formatDateBR(dateStr) {
    if (dateStr === null || dateStr === undefined || dateStr === '') return '';
    const parts = parseDateParts(dateStr);
    if (!parts) return String(dateStr);
    const d = String(parts.day).padStart(2, '0');
    const m = String(parts.month).padStart(2, '0');
    return `${d}/${m}/${parts.year}`;
}

window.copyPA = function (num) {
    navigator.clipboard.writeText(num);
    showToast(`Número ${num} copiado!`);
}

window.viewPADetails = function (targetId) {
    const pa = processosCache.find(p => p.id === targetId || String(p.numPA).trim() === String(targetId).trim());
    if (!pa) {
        showToast("Processo não encontrado no cache.", "error");
        return;
    }

    // Inserção Details
    document.getElementById('detNumPA').textContent = pa.numPA || '--';
    document.getElementById('detDataEnvio').textContent = formatDateBR(pa.dataEnvio) || '--';
    document.getElementById('detEnviadoPara').textContent = pa.enviadoPara || '--';

    document.getElementById('detPossuiApenso').textContent = pa.possuiApenso || '--';

    const detRegistradoPor = document.getElementById('detRegistradoPor');
    if (detRegistradoPor) {
        const regUser = pa.registradoPor ? String(pa.registradoPor).trim() : '';
        if (regUser && regUser.toLowerCase() !== 'unknown') {
            detRegistradoPor.innerHTML = `<span class="detail-user-chip"><i class="ri-user-add-line"></i> ${escapeHtml(regUser)}</span>`;
        } else {
            detRegistradoPor.innerHTML = `<span class="text-muted">Não registrado</span>`;
        }
    }

    document.getElementById('detApensos').textContent =
        (pa.possuiApenso && String(pa.possuiApenso).trim().toLowerCase() === 'sim' && pa.apensos) ? pa.apensos : 'Nenhum apenso associado.';
        
    document.getElementById('detObsInsercao').textContent = pa.observacaoInsercao || pa.observacao || 'Nenhuma observação informada.';

    // Baixa Details
    const badgeClass = pa.status === 'Em Andamento' ? 'badge-warning' : 'badge-success';
    document.getElementById('detStatus').innerHTML = `<span class="badge ${badgeClass}">${escapeHtml(pa.status || '--')}</span>`;

    document.getElementById('detDataRetorno').textContent = pa.dataRetorno ? formatDateBR(pa.dataRetorno) : '--';
    document.getElementById('detQuemDevolveu').textContent = pa.quemDevolveu || '--';
    document.getElementById('detDestino').textContent = pa.destino || '--';

    const detBaixadoPor = document.getElementById('detBaixadoPor');
    if (detBaixadoPor) {
        const baixaUser = pa.baixadoPor ? String(pa.baixadoPor).trim() : '';
        if (baixaUser && baixaUser.toLowerCase() !== 'unknown') {
            detBaixadoPor.innerHTML = `<span class="detail-user-chip detail-user-chip--baixa"><i class="ri-user-follow-line"></i> ${escapeHtml(baixaUser)}</span>`;
        } else if (pa.status === 'Finalizado' || pa.dataRetorno || pa.quemDevolveu || pa.destino) {
            detBaixadoPor.innerHTML = `<span class="text-muted">Não registrado</span>`;
        } else {
            detBaixadoPor.innerHTML = `<span class="text-muted">--</span>`;
        }
    }

    document.getElementById('detObs').textContent = pa.observacao || pa.obs || 'Nenhuma observação informada.';

    // Setup Copy All Button
    const btnCopiarTudo = document.getElementById('btnCopiarTudo');
    if (btnCopiarTudo) {
        // Reset button click by cloning to avoid duplicate event bounds
        const newBtn = btnCopiarTudo.cloneNode(true);
        btnCopiarTudo.parentNode.replaceChild(newBtn, btnCopiarTudo);

        newBtn.addEventListener('click', () => {
            navigator.clipboard.writeText(pa.numPA);
            showToast(`Número ${pa.numPA} copiado!`);
        });
    }

    elements.modalDetalhesPA.classList.add('show');
}

window.openEditarObs = function (targetId) {
    const pa = processosCache.find(p => p.id === targetId || String(p.numPA).trim() === String(targetId).trim());
    if (!pa) {
        showToast("Processo não encontrado no cache.", "error");
        return;
    }
    if (elements.editNumPA) elements.editNumPA.value = pa.numPA;
    if (elements.editObsRowIndex) elements.editObsRowIndex.value = pa.rowIndex || '';
    if (elements.editObsInicial) elements.editObsInicial.value = pa.observacaoInsercao || '';
    if (elements.editObsFinal) elements.editObsFinal.value = pa.observacao || '';
    elements.editObsRowId = pa.id;
    
    if (elements.modalEditarObs) elements.modalEditarObs.classList.add('show');
}

// --- EDIT FULL PA (ADMIN ONLY) ---
window.openEditarPA = function (targetId) {
    // Security check: only administrators and managers
    if (!currentUser || (currentUser.role.toLowerCase() !== 'administrador' && currentUser.role.toLowerCase() !== 'gerencial')) {
        showToast("Acesso negado. Apenas administradores e gerentes podem editar processos.", "error");
        return;
    }

    const pa = processosCache.find(p => p.id === targetId || String(p.numPA).trim() === String(targetId).trim());
    if (!pa) {
        showToast("Processo não encontrado no cache.", "error");
        return;
    }

    // Populate all fields
    elements.editPANumOriginal.value = pa.numPA;
    elements.editPANumPA.value = pa.numPA;
    if (elements.editPARowIndex) elements.editPARowIndex.value = pa.rowIndex || '';
    elements.editPARowId = pa.id;
    elements.editPAEnviadoPara.value = pa.enviadoPara || '';
    elements.editPAStatus.value = pa.status || 'Em Andamento';
    elements.editPAObsInicial.value = pa.observacaoInsercao || '';
    elements.editPAObsFinal.value = pa.observacao || '';

    // Data envio: robust parsing with formatDateToInput
    elements.editPADataEnvio.value = formatDateToInput(pa.dataEnvio);

    // Apenso radio
    const possuiApenso = pa.possuiApenso ? String(pa.possuiApenso).trim() : 'Não';
    document.querySelectorAll('input[name="editPAPossuiApenso"]').forEach(radio => {
        radio.checked = radio.value === possuiApenso;
    });
    if (possuiApenso.toLowerCase() === 'sim') {
        elements.editGroupApenso.classList.remove('hidden');
        elements.editPAApensoDetails.value = pa.apensos || '';
    } else {
        elements.editGroupApenso.classList.add('hidden');
        elements.editPAApensoDetails.value = '';
    }

    elements.modalEditarPA.classList.add('show');
}

async function handleSalvarPA(e) {
    e.preventDefault();

    // Security check
    if (!currentUser || (currentUser.role.toLowerCase() !== 'administrador' && currentUser.role.toLowerCase() !== 'gerencial')) {
        showToast("Acesso negado.", "error");
        return;
    }

    const numPAOriginal = elements.editPANumOriginal.value;
    const rowIndex = elements.editPARowIndex ? elements.editPARowIndex.value : null;
    const rowId = elements.editPARowId || null;
    const dataEnvio = elements.editPADataEnvio.value;
    const numPA = elements.editPANumPA.value.trim();
    const enviadoPara = elements.editPAEnviadoPara.value.trim();
    const status = elements.editPAStatus.value;
    const possuiApenso = document.querySelector('input[name="editPAPossuiApenso"]:checked').value;
    const apensos = possuiApenso === 'Sim' ? elements.editPAApensoDetails.value.trim() : '';
    const obsInicial = elements.editPAObsInicial.value.trim();
    const obsFinal = elements.editPAObsFinal.value.trim();

    showLoading(true);
    try {
        if (!GAS_URL) {
            // Mock: update local cache
            setTimeout(() => {
                const idx = processosCache.findIndex(p => (rowId && p.id === rowId) || String(p.numPA) === String(numPAOriginal));
                if (idx > -1) {
                    const existingBaixadoPor = processosCache[idx].baixadoPor ? String(processosCache[idx].baixadoPor).trim() : '';
                    const nextBaixadoPor = (status === 'Finalizado' && !existingBaixadoPor && currentUser && currentUser.username)
                        ? currentUser.username
                        : processosCache[idx].baixadoPor;
                    processosCache[idx] = {
                        ...processosCache[idx],
                        numPA, dataEnvio, enviadoPara, status,
                        possuiApenso, apensos,
                        observacaoInsercao: obsInicial,
                        observacao: obsFinal,
                        baixadoPor: nextBaixadoPor
                    };
                }
                showToast("✓ Processo editado com sucesso (Mock)!");
                elements.modalEditarPA.classList.remove('show');
                renderTable();
                updateDashboard();
                showLoading(false);
            }, 500);
            return;
        }

        const usuarioAcao = currentUser ? currentUser.username : '';
        const payload = { rowIndex, numPAOriginal, dataEnvio, numPA, enviadoPara, status, possuiApenso, apensos, obsInicial, obsFinal, usuarioAcao };
        const res = await apiRequest('editarPA', payload);
        if (res.success) {
            showToast("Processo atualizado com sucesso!");
            elements.modalEditarPA.classList.remove('show');
            fetchProcessos(true);
        } else {
            showToast(res.message || "Erro ao editar processo", "error");
        }
    } catch (err) {
        console.error(err);
        showToast(err.message, "error");
    } finally {
        showLoading(false);
    }
}

async function handleSalvarObs(e) {
    e.preventDefault();
    const numPA = elements.editNumPA.value;
    const rowIndex = elements.editObsRowIndex ? elements.editObsRowIndex.value : null;
    const rowId = elements.editObsRowId || null;
    const obsInicial = elements.editObsInicial.value.trim();
    const obsFinal = elements.editObsFinal.value.trim();

    showLoading(true);
    try {
        if (!GAS_URL) {
            setTimeout(() => {
                const idx = processosCache.findIndex(p => (rowId && p.id === rowId) || String(p.numPA) === String(numPA));
                if (idx > -1) {
                    processosCache[idx].observacaoInsercao = obsInicial;
                    processosCache[idx].observacao = obsFinal;
                }
                showToast("✓ Observações alteradas com sucesso (Mock)!");
                elements.modalEditarObs.classList.remove('show');
                renderTable();
                showLoading(false);
            }, 600);
            return;
        }

        const payload = { action: 'editarObservacoes', rowIndex, numPA, obsInicial, obsFinal };
        const res = await apiRequest('editarObservacoes', payload);
        
        if (res.success) {
            showToast("Observações atualizadas com sucesso!");
            elements.modalEditarObs.classList.remove('show');
            fetchProcessos(true); // refresh table
        } else {
            showToast(res.message || "Erro ao atualizar observações", "error");
        }
    } catch (err) {
        console.error(err);
        showToast(err.message, "error");
    } finally {
        showLoading(false);
    }
}

// --- DASHBOARD LOGIC (EXECUTIVE ANALYTICS) ---
function parsePADate(dateVal) {
    const parts = parseDateParts(dateVal);
    if (!parts) return null;
    return new Date(parts.year, parts.month - 1, parts.day);
}

function populateDashYearOptions(validPAs) {
    const select = elements.dashPeriodFilter;
    if (!select) return;

    const currentVal = select.value || 'all';
    const yearsSet = new Set();

    validPAs.forEach(pa => {
        const dEnvio = parsePADate(pa.dataEnvio);
        if (dEnvio) yearsSet.add(dEnvio.getFullYear());
        const dRet = parsePADate(pa.dataRetorno);
        if (dRet) yearsSet.add(dRet.getFullYear());
    });

    // Remove previously injected year options
    Array.from(select.querySelectorAll('option[data-year-option="1"]')).forEach(opt => opt.remove());

    const sortedYears = Array.from(yearsSet).sort((a, b) => b - a);
    sortedYears.forEach(yr => {
        const opt = document.createElement('option');
        opt.value = `year:${yr}`;
        opt.textContent = `Ano ${yr}`;
        opt.setAttribute('data-year-option', '1');
        select.appendChild(opt);
    });

    if (Array.from(select.options).some(o => o.value === currentVal)) {
        select.value = currentVal;
    }
}

function updateDashboard() {
    if (!elements.kpiTotalPA) return;

    const validPAs = (processosCache || []).filter(p => p.numPA && String(p.numPA).trim() !== '');
    populateDashYearOptions(validPAs);

    const period = elements.dashPeriodFilter ? elements.dashPeriodFilter.value : 'all';
    const todayRaw = new Date();
    const today = new Date(todayRaw.getFullYear(), todayRaw.getMonth(), todayRaw.getDate());
    const MS_PER_DAY = 1000 * 60 * 60 * 24;

    const matchesPeriod = (d) => {
        if (!d) return period === 'all';
        if (period === 'all') return true;
        if (period === '30d' || period === '90d' || period === '365d') {
            const limit = period === '30d' ? 30 : (period === '90d' ? 90 : 365);
            const diff = Math.floor((today - d) / MS_PER_DAY);
            return diff >= 0 && diff <= limit;
        }
        if (period.startsWith('year:')) {
            const targetYear = parseInt(period.split(':')[1], 10);
            return d.getFullYear() === targetYear;
        }
        return true;
    };

    const filteredPAs = validPAs.filter(pa => {
        const dEnvio = parsePADate(pa.dataEnvio);
        const dRet = parsePADate(pa.dataRetorno);
        return matchesPeriod(dEnvio) || (pa.status !== 'Em Andamento' && matchesPeriod(dRet));
    });

    const total = filteredPAs.length;

    if (total === 0) {
        elements.kpiTotalPA.textContent = '0';
        elements.kpiAndamento.textContent = '0';
        elements.kpiFinalizados.textContent = '0';
        if (elements.kpiTotalSub) elements.kpiTotalSub.textContent = 'Sem processos no período selecionado';
        if (elements.kpiAndamentoSub) elements.kpiAndamentoSub.textContent = '0% da carteira ativa';
        if (elements.kpiFinalizadosSub) elements.kpiFinalizadosSub.textContent = '0 baixas concluídas';
        if (elements.kpiTaxaResolucao) elements.kpiTaxaResolucao.textContent = '0%';
        if (elements.kpiTaxaBar) elements.kpiTaxaBar.style.width = '0%';
        if (elements.kpiTaxaBadge) {
            elements.kpiTaxaBadge.textContent = 'Sem dados';
            elements.kpiTaxaBadge.className = 'kpi-health-pill kpi-health-pill--warn';
        }
        if (elements.kpiTempoMedio) elements.kpiTempoMedio.textContent = '--';
        if (elements.kpiTempoSub) elements.kpiTempoSub.textContent = 'Meta SLA: ≤ 10 dias';
        if (elements.kpiCriticos) elements.kpiCriticos.textContent = '0';
        if (elements.kpiCriticosSub) elements.kpiCriticosSub.textContent = '0% dos processos em aberto';
        if (elements.dashNetFlowBadge) {
            elements.dashNetFlowBadge.textContent = 'Saldo: 0';
            elements.dashNetFlowBadge.className = 'net-flow-pill net-flow-pill--neutral';
        }
        if (elements.dashApensosBadge) elements.dashApensosBadge.textContent = '0 apensos';
        if (elements.doughnutCenterValue) elements.doughnutCenterValue.textContent = '0%';
        if (elements.execSummaryText) elements.execSummaryText.textContent = 'Nenhum processo registrado para o recorte selecionado.';
        if (elements.execPulseBanner) elements.execPulseBanner.className = 'exec-pulse-banner exec-pulse-banner--warn';
        if (elements.rankingList) elements.rankingList.innerHTML = `<li class="text-center text-muted">Nenhum setor registrado neste recorte.</li>`;
        if (elements.tbodyDashCriticos) elements.tbodyDashCriticos.innerHTML = `<tr><td colspan="5" class="text-center text-muted py-4">Nenhum processo em aberto neste período.</td></tr>`;
        if (chartEvolucaoInstance) { chartEvolucaoInstance.destroy(); chartEvolucaoInstance = null; }
        if (chartAgingInstance) { chartAgingInstance.destroy(); chartAgingInstance = null; }
        if (chartStatusInstance) { chartStatusInstance.destroy(); chartStatusInstance = null; }
        lastDashboardReport = null;
        return;
    }

    // 1. Core Executive Metrics
    const openPAs = [];
    const closedPAs = [];
    const cycleTimes = [];
    let entradas30d = 0;
    let comApenso = 0;
    let agingBuckets = [0, 0, 0, 0]; // 0-5d, 6-10d, 11-30d, +30d

    filteredPAs.forEach(pa => {
        const dEnvio = parsePADate(pa.dataEnvio);
        const dRet = parsePADate(pa.dataRetorno);
        const isOpen = pa.status === 'Em Andamento';

        if (pa.possuiApenso && String(pa.possuiApenso).trim().toLowerCase() === 'sim') {
            comApenso++;
        }

        if (dEnvio) {
            const ageFromSend = Math.floor((today - dEnvio) / MS_PER_DAY);
            if (ageFromSend >= 0 && ageFromSend <= 30) entradas30d++;
        }

        if (isOpen) {
            const ageDays = dEnvio ? Math.max(0, Math.floor((today - dEnvio) / MS_PER_DAY)) : 0;
            openPAs.push({ pa, dEnvio, ageDays });

            if (ageDays <= 5) agingBuckets[0]++;
            else if (ageDays <= 10) agingBuckets[1]++;
            else if (ageDays <= 30) agingBuckets[2]++;
            else agingBuckets[3]++;
        } else {
            closedPAs.push({ pa, dEnvio, dRet });
            if (dEnvio && dRet) {
                const cycleDays = Math.floor((dRet - dEnvio) / MS_PER_DAY);
                if (cycleDays >= 0 && cycleDays < 3650) {
                    cycleTimes.push(cycleDays);
                }
            }
        }
    });

    const emAndamento = openPAs.length;
    const finalizados = closedPAs.length;
    const taxaResolucao = total > 0 ? (finalizados / total) * 100 : 0;
    const criticos10d = agingBuckets[2] + agingBuckets[3];
    const critShare = emAndamento > 0 ? (criticos10d / emAndamento) * 100 : 0;
    const openShare = total > 0 ? (emAndamento / total) * 100 : 0;
    const apensoPct = total > 0 ? (comApenso / total) * 100 : 0;

    // Mean & Median Cycle Time
    let tempoMedio = null;
    let tempoMediano = null;
    if (cycleTimes.length > 0) {
        const sum = cycleTimes.reduce((acc, v) => acc + v, 0);
        tempoMedio = sum / cycleTimes.length;
        const sorted = [...cycleTimes].sort((a, b) => a - b);
        const mid = Math.floor(sorted.length / 2);
        tempoMediano = sorted.length % 2 !== 0 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
    }

    // Update 6 KPI Cards
    elements.kpiTotalPA.textContent = total;
    if (elements.kpiTotalSub) {
        elements.kpiTotalSub.textContent = `${entradas30d} nos últimos 30 dias`;
    }

    elements.kpiAndamento.textContent = emAndamento;
    if (elements.kpiAndamentoSub) {
        elements.kpiAndamentoSub.textContent = `${openShare.toFixed(0)}% aguardando baixa`;
    }

    elements.kpiFinalizados.textContent = finalizados;
    if (elements.kpiFinalizadosSub) {
        elements.kpiFinalizadosSub.textContent = `${cycleTimes.length} com ciclo medido`;
    }

    if (elements.kpiTaxaResolucao) {
        elements.kpiTaxaResolucao.textContent = `${taxaResolucao.toFixed(1).replace('.', ',')}%`;
    }
    if (elements.kpiTaxaBar) {
        elements.kpiTaxaBar.style.width = `${Math.min(100, Math.max(0, taxaResolucao)).toFixed(1)}%`;
    }
    if (elements.kpiTaxaBadge) {
        if (taxaResolucao >= 75) {
            elements.kpiTaxaBadge.textContent = 'Excelente';
            elements.kpiTaxaBadge.className = 'kpi-health-pill kpi-health-pill--good';
        } else if (taxaResolucao >= 50) {
            elements.kpiTaxaBadge.textContent = 'Atenção';
            elements.kpiTaxaBadge.className = 'kpi-health-pill kpi-health-pill--warn';
        } else {
            elements.kpiTaxaBadge.textContent = 'Crítica';
            elements.kpiTaxaBadge.className = 'kpi-health-pill kpi-health-pill--bad';
        }
    }

    if (elements.kpiTempoMedio) {
        elements.kpiTempoMedio.textContent = tempoMedio !== null ? `${tempoMedio.toFixed(1).replace('.', ',')} dias` : '--';
    }
    if (elements.kpiTempoSub) {
        elements.kpiTempoSub.textContent = tempoMediano !== null
            ? `Mediana: ${tempoMediano.toFixed(1).replace('.', ',')}d · Meta ≤ 10d`
            : 'Sem histórico de retorno';
    }

    if (elements.kpiCriticos) {
        elements.kpiCriticos.textContent = criticos10d;
    }
    if (elements.kpiCriticosSub) {
        elements.kpiCriticosSub.textContent = `${critShare.toFixed(0)}% dos em aberto`;
    }

    // Computed Theme Tokens for Chart.js
    const styles = getComputedStyle(document.documentElement);
    const textColor = styles.getPropertyValue('--text-muted').trim() || '#64748B';
    const gridColor = styles.getPropertyValue('--border-color').trim() || '#E2E8F0';
    const surfaceColor = styles.getPropertyValue('--bg-surface-solid').trim() || '#FFFFFF';

    Chart.defaults.color = textColor;
    Chart.defaults.font.family = "'DM Sans', sans-serif";

    // 2. Fluxo Operacional (Entradas vs. Baixas por Mês)
    const mesesNomes = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
    const entriesByMonth = {};
    const exitsByMonth = {};
    const monthKeysSet = new Set();
    let totalEntradasPeriodo = 0;
    let totalBaixasPeriodo = 0;

    filteredPAs.forEach(pa => {
        const dEnvio = parsePADate(pa.dataEnvio);
        if (dEnvio && matchesPeriod(dEnvio)) {
            const key = `${dEnvio.getFullYear()}-${String(dEnvio.getMonth() + 1).padStart(2, '0')}`;
            entriesByMonth[key] = (entriesByMonth[key] || 0) + 1;
            monthKeysSet.add(key);
            totalEntradasPeriodo++;
        }
        if (pa.status !== 'Em Andamento') {
            const dRet = parsePADate(pa.dataRetorno);
            if (dRet && matchesPeriod(dRet)) {
                const key = `${dRet.getFullYear()}-${String(dRet.getMonth() + 1).padStart(2, '0')}`;
                exitsByMonth[key] = (exitsByMonth[key] || 0) + 1;
                monthKeysSet.add(key);
                totalBaixasPeriodo++;
            }
        }
    });

    const sortedKeys = Array.from(monthKeysSet).sort();
    let timelineKeys = [];
    if (sortedKeys.length > 0) {
        if (period.startsWith('year:')) {
            const yr = period.split(':')[1];
            for (let m = 1; m <= 12; m++) {
                timelineKeys.push(`${yr}-${String(m).padStart(2, '0')}`);
            }
        } else {
            const [firstY, firstM] = sortedKeys[0].split('-').map(Number);
            const [lastY, lastM] = sortedKeys[sortedKeys.length - 1].split('-').map(Number);
            let curY = firstY;
            let curM = firstM;
            while (curY < lastY || (curY === lastY && curM <= lastM)) {
                timelineKeys.push(`${curY}-${String(curM).padStart(2, '0')}`);
                curM++;
                if (curM > 12) { curM = 1; curY++; }
            }
            if (timelineKeys.length > 18) {
                timelineKeys = timelineKeys.slice(-18);
            }
        }
    }

    const evolucaoLabels = timelineKeys.map(k => {
        const [y, m] = k.split('-');
        return `${mesesNomes[parseInt(m, 10) - 1]} ${y}`;
    });
    const entradasSeries = timelineKeys.map(k => entriesByMonth[k] || 0);
    const baixasSeries = timelineKeys.map(k => exitsByMonth[k] || 0);

    const netFlow = totalBaixasPeriodo - totalEntradasPeriodo;
    if (elements.dashNetFlowBadge) {
        const prefix = netFlow > 0 ? '+' : '';
        const label = netFlow > 0 ? 'redução de fila' : (netFlow < 0 ? 'acúmulo de fila' : 'equilíbrio');
        elements.dashNetFlowBadge.textContent = `Saldo: ${prefix}${netFlow} (${label})`;
        elements.dashNetFlowBadge.className = 'net-flow-pill ' +
            (netFlow > 0 ? 'net-flow-pill--positive' : (netFlow < 0 ? 'net-flow-pill--negative' : 'net-flow-pill--neutral'));
    }

    if (chartEvolucaoInstance) chartEvolucaoInstance.destroy();
    chartEvolucaoInstance = new Chart(elements.chartEvolucao, {
        type: 'bar',
        data: {
            labels: evolucaoLabels,
            datasets: [
                {
                    label: 'Entradas',
                    data: entradasSeries,
                    backgroundColor: '#2563EB',
                    borderRadius: 6,
                    borderSkipped: false,
                    categoryPercentage: 0.72,
                    barPercentage: 0.82
                },
                {
                    label: 'Baixas Concluídas',
                    data: baixasSeries,
                    backgroundColor: '#10B981',
                    borderRadius: 6,
                    borderSkipped: false,
                    categoryPercentage: 0.72,
                    barPercentage: 0.82
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true,
                    border: { display: false },
                    grid: { color: gridColor, tickLength: 0 },
                    ticks: { stepSize: 1, padding: 8 }
                },
                x: {
                    border: { display: false },
                    grid: { display: false },
                    ticks: { padding: 6 }
                }
            },
            plugins: {
                legend: {
                    position: 'top',
                    align: 'end',
                    labels: {
                        usePointStyle: true,
                        pointStyle: 'circle',
                        boxWidth: 8,
                        padding: 16
                    }
                },
                tooltip: {
                    backgroundColor: '#0F172A',
                    titleColor: '#F8FAFC',
                    bodyColor: '#E2E8F0',
                    padding: 12,
                    cornerRadius: 10
                }
            }
        }
    });

    // 3. Saúde do SLA — Envelhecimento da Carteira em Aberto (Horizontal Bar)
    if (chartAgingInstance) chartAgingInstance.destroy();
    if (elements.chartAging) {
        const agingStatusNames = ['No prazo', 'Em atenção', 'Em atraso', 'Crítico'];
        chartAgingInstance = new Chart(elements.chartAging, {
            type: 'bar',
            data: {
                labels: ['0–5 dias', '6–10 dias', '11–30 dias', '+30 dias'],
                datasets: [{
                    label: 'Processos em aberto',
                    data: agingBuckets,
                    backgroundColor: ['#10B981', '#F59E0B', '#F97316', '#EF4444'],
                    borderRadius: 6,
                    borderSkipped: false,
                    barThickness: 22
                }]
            },
            options: {
                indexAxis: 'y',
                responsive: true,
                maintainAspectRatio: false,
                layout: {
                    padding: { left: 4, right: 12 }
                },
                scales: {
                    x: {
                        beginAtZero: true,
                        border: { display: false },
                        grid: { color: gridColor, tickLength: 0 },
                        ticks: { stepSize: 1 }
                    },
                    y: {
                        border: { display: false },
                        grid: { display: false },
                        ticks: { padding: 8 }
                    }
                },
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        backgroundColor: '#0F172A',
                        titleColor: '#F8FAFC',
                        bodyColor: '#E2E8F0',
                        padding: 10,
                        cornerRadius: 8,
                        callbacks: {
                            title: (ctx) => `${ctx[0].label} (${agingStatusNames[ctx[0].dataIndex]})`,
                            label: (ctx) => `Processos em aberto: ${ctx.parsed.x}`
                        }
                    }
                }
            }
        });
    }

    // 4. Gráfico de Status (Doughnut + Centro)
    if (elements.doughnutCenterValue) {
        elements.doughnutCenterValue.textContent = `${taxaResolucao.toFixed(0)}%`;
    }
    if (elements.dashApensosBadge) {
        elements.dashApensosBadge.textContent = `${comApenso} com apenso (${apensoPct.toFixed(0)}%)`;
    }

    if (chartStatusInstance) chartStatusInstance.destroy();
    chartStatusInstance = new Chart(elements.chartStatus, {
        type: 'doughnut',
        data: {
            labels: ['Em Andamento', 'Finalizado'],
            datasets: [{
                data: [emAndamento, finalizados],
                backgroundColor: ['#F97316', '#10B981'],
                borderColor: surfaceColor,
                borderWidth: 3,
                hoverOffset: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        usePointStyle: true,
                        pointStyle: 'circle',
                        padding: 16
                    }
                }
            },
            cutout: '70%'
        }
    });

    // 5. Gargalos e Eficiência por Setor
    const sectorStats = {};
    filteredPAs.forEach(pa => {
        const setor = (pa.enviadoPara || '').trim() || 'Não informado';
        if (!sectorStats[setor]) {
            sectorStats[setor] = { nome: setor, total: 0, open: 0, closed: 0 };
        }
        sectorStats[setor].total++;
        if (pa.status === 'Em Andamento') sectorStats[setor].open++;
        else sectorStats[setor].closed++;
    });

    const topSectors = Object.values(sectorStats)
        .sort((a, b) => (b.open - a.open) || (b.total - a.total))
        .slice(0, 6);

    if (elements.rankingList) {
        if (topSectors.length === 0) {
            elements.rankingList.innerHTML = `<li class="text-center text-muted">Nenhum setor registrado neste recorte.</li>`;
        } else {
            elements.rankingList.innerHTML = topSectors.map((sec, idx) => {
                const rate = sec.total > 0 ? Math.round((sec.closed / sec.total) * 100) : 0;
                return `
                    <li class="sector-row">
                        <div class="sector-row-top">
                            <div class="ranking-left">
                                <span class="ranking-rank">${idx + 1}</span>
                                <span class="ranking-name" title="${escapeHtml(sec.nome)}">${escapeHtml(sec.nome)}</span>
                            </div>
                            <div class="sector-metrics">
                                <span class="sector-stat-open">${sec.open} aberto(s)</span>
                                <span class="sector-stat-done">${sec.closed} baixa(s)</span>
                                <span class="sector-rate-text">${rate}%</span>
                            </div>
                        </div>
                        <div class="sector-bar-track" title="${rate}% concluídos neste setor">
                            <div class="sector-bar-fill" style="width: ${rate}%;"></div>
                        </div>
                    </li>
                `;
            }).join('');
        }
    }

    // 6. Atenção Executiva — Top 5 Maiores Tempos em Aberto
    const oldestOpen = [...openPAs].sort((a, b) => b.ageDays - a.ageDays).slice(0, 5);
    const isConsulta = currentUser && currentUser.role && currentUser.role.toLowerCase() === 'consulta';

    if (elements.tbodyDashCriticos) {
        if (oldestOpen.length === 0) {
            elements.tbodyDashCriticos.innerHTML = `<tr><td colspan="5" class="text-center text-muted py-4">Excelente: nenhum processo aguardando baixa neste recorte.</td></tr>`;
        } else {
            elements.tbodyDashCriticos.innerHTML = oldestOpen.map(({ pa, ageDays }) => {
                let sevClass = 'badge-success';
                if (ageDays > 30) sevClass = 'badge-danger';
                else if (ageDays > 10) sevClass = 'badge-orange';
                else if (ageDays > 5) sevClass = 'badge-warning';

                const idParam = escapeHtml(pa.id || pa.numPA);
                return `
                    <tr>
                        <td><strong>${escapeHtml(pa.numPA)}</strong></td>
                        <td>${escapeHtml(pa.enviadoPara || '--')}</td>
                        <td>${formatDateBR(pa.dataEnvio) || '--'}</td>
                        <td><span class="badge ${sevClass}">${ageDays} dia(s)</span></td>
                        <td>
                            <button type="button" class="btn btn-outline btn-sm" onclick="viewPADetails('${idParam}')" title="Ver Detalhes"><i class="ri-eye-line"></i></button>
                            ${!isConsulta ? `<button type="button" class="btn btn-primary btn-sm" onclick="goToBaixa('${idParam}')" title="Dar Baixa"><i class="ri-checkbox-circle-line"></i> Baixa</button>` : ''}
                        </td>
                    </tr>
                `;
            }).join('');
        }
    }

    // 7. Executive Pulse Narrative
    const topBottleneck = topSectors.find(s => s.open > 0);
    const avgTxt = tempoMedio !== null ? `com tempo médio de baixa de ${tempoMedio.toFixed(1).replace('.', ',')} dias` : 'sem baixas com data medida';
    const slaTxt = criticos10d > 0
        ? `Há ${criticos10d} processo(s) acima do SLA de 10 dias${topBottleneck ? ` — maior acúmulo em ${topBottleneck.nome} (${topBottleneck.open} em aberto)` : ''}.`
        : 'Todos os processos em andamento estão dentro do SLA de 10 dias.';

    if (elements.execSummaryText) {
        elements.execSummaryText.textContent = `Taxa de resolução de ${taxaResolucao.toFixed(1).replace('.', ',')}%, ${avgTxt}. ${slaTxt}`;
    }
    if (elements.execPulseBanner) {
        let stateClass = 'exec-pulse-banner--ok';
        if (agingBuckets[3] > 0 || critShare >= 50) stateClass = 'exec-pulse-banner--danger';
        else if (criticos10d > 0 || taxaResolucao < 65) stateClass = 'exec-pulse-banner--warn';
        elements.execPulseBanner.className = `exec-pulse-banner ${stateClass}`;
    }

    // Store snapshot for Executive PDF export
    const periodLabel = elements.dashPeriodFilter
        ? elements.dashPeriodFilter.options[elements.dashPeriodFilter.selectedIndex].textContent
        : 'Todo o Período';

    lastDashboardReport = {
        periodLabel,
        total,
        emAndamento,
        finalizados,
        taxaResolucao,
        tempoMedio,
        tempoMediano,
        criticos10d,
        comApenso,
        topSectors,
        oldestOpen
    };
}

function exportExecutiveDashboardPDF() {
    if (!lastDashboardReport || lastDashboardReport.total === 0) {
        showToast("Sem dados no Dashboard para exportar.", "warning");
        return;
    }

    try {
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();
        const r = lastDashboardReport;

        doc.setFontSize(16);
        doc.setTextColor(16, 37, 66);
        doc.text("Resumo Executivo - Controle de Processos (PGM SJM)", 14, 18);

        doc.setFontSize(10);
        doc.setTextColor(100, 116, 139);
        doc.text(`Período: ${r.periodLabel}   |   Gerado em: ${new Date().toLocaleString('pt-BR')}`, 14, 25);

        doc.autoTable({
            startY: 31,
            head: [['Indicador Estratégico', 'Valor Atual', 'Observação']],
            body: [
                ['Total de Processos (PA)', String(r.total), `${r.comApenso} com apenso vinculado`],
                ['Em Andamento', String(r.emAndamento), `${r.criticos10d} acima de 10 dias`],
                ['Finalizados (Baixados)', String(r.finalizados), `Taxa de resolução: ${r.taxaResolucao.toFixed(1)}%`],
                ['Tempo Médio de Baixa', r.tempoMedio !== null ? `${r.tempoMedio.toFixed(1)} dias` : '--', r.tempoMediano !== null ? `Mediana: ${r.tempoMediano.toFixed(1)} dias` : 'Sem histórico de retorno']
            ],
            theme: 'striped',
            headStyles: { fillColor: [29, 78, 216] }
        });

        let nextY = doc.lastAutoTable.finalY + 10;
        doc.setFontSize(12);
        doc.setTextColor(15, 23, 42);
        doc.text("Desempenho e Gargalos por Setor", 14, nextY);

        doc.autoTable({
            startY: nextY + 4,
            head: [['Setor / Destinatário', 'Total', 'Em Aberto', 'Finalizados', '% Conclusão']],
            body: r.topSectors.map(s => [
                s.nome,
                String(s.total),
                String(s.open),
                String(s.closed),
                `${s.total > 0 ? Math.round((s.closed / s.total) * 100) : 0}%`
            ]),
            theme: 'striped',
            headStyles: { fillColor: [79, 70, 229] }
        });

        if (r.oldestOpen.length > 0) {
            nextY = doc.lastAutoTable.finalY + 10;
            doc.setFontSize(12);
            doc.text("Processos Prioritários em Aberto (Top 5)", 14, nextY);

            doc.autoTable({
                startY: nextY + 4,
                head: [['N° do PA', 'Setor', 'Data Envio', 'Tempo em Aberto']],
                body: r.oldestOpen.map(({ pa, ageDays }) => [
                    pa.numPA,
                    pa.enviadoPara || '--',
                    formatDateBR(pa.dataEnvio) || '--',
                    `${ageDays} dia(s)`
                ]),
                theme: 'striped',
                headStyles: { fillColor: [225, 29, 72] }
            });
        }

        doc.save('Resumo_Executivo_SysPA.pdf');
        showToast("Resumo Executivo PDF gerado!");
    } catch (err) {
        console.error(err);
        showToast("Erro ao gerar PDF executivo", "error");
    }
}

// -- Baixa Flow --
function findPAForBaixa() {
    const numToFindRaw = (elements.baixaSearchNum.value || '').trim();
    if (!numToFindRaw) return;
    const numToFind = numToFindRaw.toLowerCase();
    const numToFindNorm = normalizeSearchTerm(numToFindRaw);

    elements.baixaResult.classList.add('hidden');
    elements.baixaNotFound.classList.add('hidden');

    // 1. Procurar primeiro pelo número exato ou normalizado do PA Principal (com status 'Em Andamento')
    let matchedApenso = null;
    let pa = processosCache.find(p => {
        if (p.status !== 'Em Andamento' || !p.numPA) return false;
        const numPaStr = String(p.numPA).toLowerCase();
        const numPaNorm = normalizeSearchTerm(p.numPA);
        return numPaStr === numToFind || (numToFindNorm.length > 0 && numPaNorm === numToFindNorm);
    });

    // 2. Se não encontrar pelo principal, procurar nos Apensos vinculados
    if (!pa) {
        pa = processosCache.find(p => {
            if (p.status !== 'Em Andamento' || !p.apensos) return false;
            const apensoStr = String(p.apensos).toLowerCase();
            const apensoNorm = normalizeSearchTerm(p.apensos);
            return apensoStr.includes(numToFind) || (numToFindNorm.length > 0 && apensoNorm.includes(numToFindNorm));
        });
        if (pa) {
            matchedApenso = numToFindRaw;
        }
    }

    if (pa) {
        setupBaixaForm(pa, matchedApenso);
    } else {
        elements.baixaNotFound.classList.remove('hidden');
    }
}

function setupBaixaForm(pa, matchedApenso = null) {
    const badgeApensoHtml = matchedApenso ? ` <span class="badge-apenso-match" style="margin-left:0.5rem;"><i class="ri-attachment-line"></i> Localizado via apenso: ${escapeHtml(matchedApenso)}</span>` : '';
    document.getElementById('lblBaixaNum').innerHTML = `<strong>${escapeHtml(pa.numPA)}</strong>${badgeApensoHtml}`;
    document.getElementById('lblBaixaDataEnvio').textContent = formatDateBR(pa.dataEnvio);
    document.getElementById('lblBaixaEnviadoPara').textContent = pa.enviadoPara || '';

    // Store id/num/rowIndex for submission
    document.getElementById('baixaIdRow').value = pa.numPA;
    elements.baixaSelectedRowIndex = pa.rowIndex || null;
    elements.baixaSelectedRowId = pa.id || null;

    // Reset Form
    elements.formBaixa.reset();
    document.getElementById('baixaDataRetorno').value = new Date().toISOString().split('T')[0];

    elements.baixaResult.classList.remove('hidden');
    if (elements.baixaPendingList) elements.baixaPendingList.classList.add('hidden');
}

async function handleBaixaSubmit(e) {
    e.preventDefault();

    const numPA = document.getElementById('baixaIdRow').value;
    const rowIndex = elements.baixaSelectedRowIndex || null;
    const rowId = elements.baixaSelectedRowId || null;
    const dataRetorno = document.getElementById('baixaDataRetorno').value;
    const quemDevolveu = document.getElementById('baixaQuemDevolveu').value.trim();
    const destino = document.getElementById('baixaDestino').value.trim();
    const obs = document.getElementById('baixaObs').value.trim();
    const isFinalizar = document.getElementById('baixaFinalizar').checked;

    const payload = {
        rowIndex,
        numPA,
        dataRetorno,
        quemDevolveu,
        destino,
        obs,
        novoStatus: isFinalizar ? 'Finalizado' : 'Em Andamento',
        baixadoPor: currentUser ? currentUser.username : ''
    };

    showLoading(true);
    try {
        if (!GAS_URL) {
            mockBaixaResult(payload, rowId);
            return;
        }

        const res = await apiRequest('darBaixa', payload);
        if (res.success) {
            showToast("Retorno de PA registrado com sucesso!");
            elements.baixaResult.classList.add('hidden');
            elements.baixaSearchNum.value = '';
            if (elements.baixaPendingList) elements.baixaPendingList.classList.remove('hidden');
            fetchProcessos(true); // Refresh table
        } else {
            showToast(res.message || "Erro ao dar baixa", "error");
        }
    } catch (err) {
        console.error(err);
        showToast(err.message, "error");
    } finally {
        showLoading(false);
    }
}


// --- MOCK FUNCTIONALITY FOR UI PREVIEW WITHOUT GAS ---
function mockInsertResult(payload) {
    setTimeout(() => {
        const id = 'mock_' + Date.now();
        processosCache.push({
            ...payload,
            id,
            rowIndex: processosCache.length + 2,
            observacaoInsercao: payload.observacao || '',
            baixadoPor: ''
        });
        showToast("✓ Funcionalidade MOCK - PA registrado localmente!");
        elements.formInsercao.reset();
        elements.groupApenso.classList.add('hidden');
        renderTable();
        updateDashboard(); // Refresh dash
        showLoading(false);
    }, 600);
}

function mockBaixaResult(payload, rowId) {
    setTimeout(() => {
        const idx = processosCache.findIndex(p => (rowId && p.id === rowId) || p.numPA === payload.numPA);
        if (idx > -1) {
            processosCache[idx] = {
                ...processosCache[idx],
                ...payload,
                observacao: payload.obs,
                status: payload.novoStatus,
                baixadoPor: payload.baixadoPor || ''
            };
        }
        showToast("✓ Funcionalidade MOCK - Baixa registrada localmente!");
        elements.baixaResult.classList.add('hidden');
        elements.baixaSearchNum.value = '';
        if (elements.baixaPendingList) elements.baixaPendingList.classList.remove('hidden');
        renderTable();
        updateDashboard(); // Refresh dash
        showLoading(false);
    }, 600);
}

function renderMockTable() {
    if (processosCache.length === 0) {
        processosCache = [
            { id: 'mock_1', rowIndex: 2, numPA: '2026/00010', dataEnvio: '2026-03-01', enviadoPara: 'Setor Jurídico', possuiApenso: 'Não', status: 'Em Andamento', registradoPor: 'admin', baixadoPor: '' },
            { id: 'mock_2', rowIndex: 3, numPA: '2026/00011', dataEnvio: '2026-03-02', enviadoPara: 'RH', possuiApenso: 'Sim', apensos: '2026/00005', status: 'Finalizado', registradoPor: 'joao.silva', baixadoPor: 'maria.souza' },
            { id: 'mock_3', rowIndex: 4, numPA: '2026/00012', dataEnvio: '2026-02-15', enviadoPara: 'Setor Contábil', possuiApenso: 'Não', status: 'Em Andamento', registradoPor: 'maria.souza', baixadoPor: '' },
            { id: 'mock_4', rowIndex: 5, numPA: '2026/00013', dataEnvio: '2026-03-10', enviadoPara: 'Gabinete', possuiApenso: 'Não', status: 'Em Andamento', registradoPor: 'admin', baixadoPor: '' },
            { id: 'mock_5', rowIndex: 6, numPA: '2026/00014', dataEnvio: '2026-01-20', enviadoPara: 'RH', possuiApenso: 'Não', status: 'Finalizado', registradoPor: 'joao.silva', baixadoPor: 'admin' },
            { id: 'mock_6', rowIndex: 7, numPA: '2026/00015', dataEnvio: '2026-02-28', enviadoPara: 'Setor Jurídico', possuiApenso: 'Não', status: 'Finalizado', registradoPor: '', baixadoPor: '' },
        ];
    }
    renderTable();
    updateDashboard(); // render mock data in dash too
}

let usuariosCache = [];

async function fetchUsuarios() {
    if (!GAS_URL) return;

    if (elements.tableUsuarios) {
        elements.tableUsuarios.innerHTML = `<tr><td colspan="3" class="text-center text-muted py-4">Carregando dados...</td></tr>`;
    }
    
    try {
        const res = await apiRequest('listarUsuarios');
        if (res.success) {
            usuariosCache = res.data;
            renderUsuariosTable();
        } else {
            if (elements.tableUsuarios) elements.tableUsuarios.innerHTML = `<tr><td colspan="3" class="text-center text-danger py-4">Erro ao carregar usuários.</td></tr>`;
        }
    } catch (err) {
        console.error(err);
        if (elements.tableUsuarios) elements.tableUsuarios.innerHTML = `<tr><td colspan="3" class="text-center text-danger py-4">Erro de conexão.</td></tr>`;
    }
}

function renderUsuariosTable() {
    if (!elements.tableUsuarios) return;
    
    if (usuariosCache.length === 0) {
        elements.tableUsuarios.innerHTML = `<tr><td colspan="3" class="text-center py-4 text-muted">Nenhum usuário encontrado.</td></tr>`;
        return;
    }

    elements.tableUsuarios.innerHTML = usuariosCache.map(usr => {
        let roleBadgeClass = 'badge-success';
        if (usr.role === 'administrador') roleBadgeClass = 'badge-warning';
        else if (usr.role === 'gerencial') roleBadgeClass = 'badge-primary';
        
        const isSelf = currentUser && currentUser.username.toLowerCase() === usr.username.toLowerCase();
        const isAdminConfig = usr.username.toLowerCase() === 'admin';
        
        let btnDisabled = '';
        let tooltip = 'Excluir Usuário';
        if (isSelf) {
            btnDisabled = 'disabled';
            tooltip = 'Você não pode excluir a si mesmo';
        } else if (isAdminConfig) {
            btnDisabled = 'disabled';
            tooltip = 'O administrador principal não pode ser excluído';
        }

        return `
        <tr>
            <td><strong>${usr.username}</strong></td>
            <td><span class="badge ${roleBadgeClass}">${usr.role}</span></td>
            <td>
                <button class="btn btn-outline btn-sm text-primary" ${btnDisabled} onclick="abrirModalAlterarPapel('${usr.username}', '${usr.role}')" title="${btnDisabled ? tooltip : 'Alterar Perfil'}">
                    <i class="ri-edit-2-line"></i>
                </button>
                <button class="btn btn-outline btn-sm text-danger" ${btnDisabled} onclick="handleExcluirUsuarioBtn('${usr.username}')" title="${tooltip}">
                    <i class="ri-delete-bin-line"></i>
                </button>
            </td>
        </tr>
        `;
    }).join('');
}

window.handleExcluirUsuarioBtn = async function(username) {
    if (!confirm(`Tem certeza que deseja excluir o usuário "${username}"?`)) return;

    showLoading(true);
    try {
        if (!GAS_URL) {
            setTimeout(() => {
                showToast("Funcionalidade MOCK - Usuário excluído!");
                usuariosCache = usuariosCache.filter(u => u.username !== username);
                renderUsuariosTable();
                showLoading(false);
            }, 600);
            return;
        }

        const res = await apiRequest('excluirUsuario', { username });
        if (res.success) {
            showToast("Usuário excluído com sucesso!");
            fetchUsuarios(); // Atualiza a lista
        } else {
            showToast(res.message || "Erro ao excluir usuário", "error");
        }
    } catch (err) {
        console.error(err);
        showToast(err.message, "error");
    } finally {
        showLoading(false);
    }
}

window.abrirModalAlterarPapel = function(username, currentRole) {
    if (username.toLowerCase() === 'admin') {
        showToast("O administrador principal não pode ter seu perfil alterado.", "error");
        return;
    }
    elements.editPapelUsername.value = username;
    elements.lblEditPapelUsername.textContent = username;
    elements.editPapelSelect.value = currentRole.toLowerCase();
    elements.modalAlterarPapel.classList.add('show');
}

async function handleAlterarPapelSubmit(e) {
    e.preventDefault();
    const username = elements.editPapelUsername.value;
    const novoPapel = elements.editPapelSelect.value;

    showLoading(true);
    try {
        if (!GAS_URL) {
            setTimeout(() => {
                showToast("Funcionalidade MOCK - Perfil alterado!");
                const user = usuariosCache.find(u => u.username === username);
                if (user) user.role = novoPapel;
                renderUsuariosTable();
                elements.modalAlterarPapel.classList.remove('show');
                showLoading(false);
            }, 600);
            return;
        }

        const payload = { action: 'alterarPapel', username, novoPapel };
        const res = await apiRequest('alterarPapel', payload);
        
        if (res.success) {
            showToast("Perfil alterado com sucesso!");
            elements.modalAlterarPapel.classList.remove('show');
            fetchUsuarios(); // refresh table
        } else {
            showToast(res.message || "Erro ao alterar perfil", "error");
        }
    } catch (err) {
        console.error(err);
        showToast(err.message, "error");
    } finally {
        showLoading(false);
    }
}

// --- RELATORIOS LOGIC ---
let relatorioData = [];

function renderRelatorioTable() {
    const tbody = elements.tbodyRelatorio;
    if (!tbody) return;

    relatorioData = [];
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    
    // Normalize accents and convert to lowercase for robust searching
    const normalizeText = (str) => str ? String(str).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase() : '';
    
    const filterUser = elements.filterRelatorioResponsavel ? normalizeText(elements.filterRelatorioResponsavel.value) : '';

    const processosAtrasados = [];
    
    for (let i = 0; i < processosCache.length; i++) {
        const pa = processosCache[i];
        if (pa.status !== 'Em Andamento' || !pa.dataEnvio) continue;
        
        // Caching for performance
        if (pa._enviadoParaNormalized === undefined) {
            pa._enviadoParaNormalized = normalizeText(pa.enviadoPara);
        }
        
        if (filterUser && (!pa.enviadoPara || !pa._enviadoParaNormalized.includes(filterUser))) {
            continue;
        }

        if (pa._diasAtraso === undefined) {
            const d = parsePADate(pa.dataEnvio);
            pa._diasAtraso = d ? Math.floor((today - d) / (1000 * 60 * 60 * 24)) : -1;
        }
        
        if (pa._diasAtraso > 10) {
            processosAtrasados.push(pa);
        }
    }

    relatorioData = processosAtrasados.sort((a, b) => b._diasAtraso - a._diasAtraso);

    if (relatorioData.length === 0) {
        tbody.innerHTML = `<tr><td colspan="4" class="text-center py-4 text-muted">Nenhum processo com mais de 10 dias sem baixa.</td></tr>`;
        return;
    }

    tbody.innerHTML = relatorioData.map(pa => `
        <tr>
            <td><strong>${pa.numPA}</strong></td>
            <td>${formatDateBR(pa.dataEnvio)}</td>
            <td>${pa.enviadoPara}</td>
            <td><span class="badge badge-warning">${pa._diasAtraso} dias</span></td>
        </tr>
    `).join('');
}

function exportarPDF() {
    if (relatorioData.length === 0) {
        showToast("Não há dados para exportar.", "warning");
        return;
    }
    try {
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();
        
        doc.setFontSize(16);
        doc.text("Relatorio de PAs - Mais de 10 dias sem baixa", 14, 20);
        
        doc.autoTable({
            startY: 30,
            head: [['N do PA', 'Data Insercao', 'Responsavel', 'Dias sem Baixa']],
            body: relatorioData.map(pa => [
                pa.numPA,
                formatDateBR(pa.dataEnvio),
                pa.enviadoPara,
                `${pa._diasAtraso} dias`
            ]),
            theme: 'striped',
            headStyles: { fillColor: [29, 78, 216] }
        });
        
        doc.save('Relatorio_PAs_Atrasados.pdf');
    } catch(err) {
        console.error(err);
        showToast("Erro ao gerar PDF", "error");
    }
}

function exportarExcel() {
    if (relatorioData.length === 0) {
        showToast("Não há dados para exportar.", "warning");
        return;
    }
    
    try {
        const ws_data = [
            ['N do PA', 'Data Insercao', 'Responsavel', 'Dias sem Baixa']
        ];
        
        relatorioData.forEach(pa => {
            ws_data.push([
                pa.numPA,
                formatDateBR(pa.dataEnvio),
                pa.enviadoPara,
                pa._diasAtraso
            ]);
        });
        
        const ws = XLSX.utils.aoa_to_sheet(ws_data);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Relatorio");
        
        XLSX.writeFile(wb, 'Relatorio_PAs_Atrasados.xlsx');
    } catch(err) {
        console.error(err);
        showToast("Erro ao gerar Excel", "error");
    }
}

function handleGerarResumo(e) {
    e.preventDefault();
    
    const dataInicioStr = elements.resumoDataInicio.value;
    const dataFimStr = elements.resumoDataFim.value;
    
    if (!dataInicioStr || !dataFimStr) {
        showToast("Selecione ambas as datas para o período.", "warning");
        return;
    }
    
    const dInicio = parsePADate(dataInicioStr);
    const dFim = parsePADate(dataFimStr);
    
    let inseridos = 0;
    let baixados = 0;
    
    processosCache.forEach(pa => {
        const dEnvio = parsePADate(pa.dataEnvio);
        const dRetorno = parsePADate(pa.dataRetorno);
        
        // Count inseridos
        if (dEnvio && dInicio && dFim && dEnvio >= dInicio && dEnvio <= dFim) {
            inseridos++;
        }
        
        // Count baixados
        if (pa.status === 'Finalizado' && dRetorno && dInicio && dFim && dRetorno >= dInicio && dRetorno <= dFim) {
            baixados++;
        }
    });
    
    elements.resumoKpiInseridos.textContent = inseridos;
    elements.resumoKpiBaixados.textContent = baixados;
    elements.resumoResultados.style.display = 'grid';
}

