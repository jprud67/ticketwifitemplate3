/**
 * TICKETWIFI - JavaScript Principal
 * Fonctionnalités interactives pour la plateforme SaaS
 * ES6+ Compatible, optimisé pour performance
 * Auteur: Prudence ASSOGBA
 */

// Configuration globale
const TicketWiFiConfig = {
  currency: 'XOF',
  locale: 'fr-FR',
  api: {
    baseUrl: '/api/v1',
    timeout: 10000
  },
  charts: {
    defaultColors: ['#22c55e', '#0891b2', '#f59e0b', '#ef4444'],
    responsive: true
  },
  notifications: {
    duration: 5000,
    position: 'top-right'
  }
};

// Utilitaires helpers
class Utils {
  /**
   * Formatage des montants en devise locale
   */
  static formatCurrency(amount, currency = TicketWiFiConfig.currency) {
    return new Intl.NumberFormat(TicketWiFiConfig.locale, {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 0
    }).format(amount);
  }

  /**
   * Formatage des dates
   */
  static formatDate(date, options = {}) {
    const defaultOptions = {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    };
    return new Intl.DateTimeFormat(TicketWiFiConfig.locale, { ...defaultOptions, ...options })
      .format(new Date(date));
  }

  /**
   * Validation email
   */
  static validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  /**
   * Debounce function
   */
  static debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  }

  /**
   * Génération d'ID unique
   */
  static generateId() {
    return Math.random().toString(36).substr(2, 9);
  }

  /**
   * Animation fadeIn
   */
  static fadeIn(element, duration = 300) {
    element.style.opacity = 0;
    element.style.display = 'block';
    element.style.transition = `opacity ${duration}ms ease`;
    
    requestAnimationFrame(() => {
      element.style.opacity = 1;
    });
  }

  /**
   * Show/Hide loader
   */
  static showLoader(element) {
    element.classList.add('loading');
    element.disabled = true;
  }

  static hideLoader(element) {
    element.classList.remove('loading');
    element.disabled = false;
  }
}

// Système de notifications
class NotificationSystem {
  constructor() {
    this.container = null;
    this.notifications = new Map();
    this.init();
  }

  init() {
    this.createContainer();
  }

  createContainer() {
    this.container = document.createElement('div');
    this.container.id = 'notification-container';
    this.container.className = 'fixed top-4 right-4 z-50 space-y-2';
    document.body.appendChild(this.container);
  }

  show(message, type = 'info', duration = TicketWiFiConfig.notifications.duration) {
    const id = Utils.generateId();
    const notification = this.createNotificationElement(id, message, type);
    
    this.container.appendChild(notification);
    this.notifications.set(id, { element: notification, timeout: null });

    Utils.fadeIn(notification);

    // Auto remove
    const timeout = setTimeout(() => {
      this.remove(id);
    }, duration);
    
    this.notifications.get(id).timeout = timeout;

    return id;
  }

  createNotificationElement(id, message, type) {
    const notification = document.createElement('div');
    notification.className = `
      max-w-sm w-full bg-white shadow-lg rounded-lg pointer-events-auto 
      ring-1 ring-black ring-opacity-5 transform transition-all duration-300
    `;
    
    const typeStyles = {
      success: 'border-l-4 border-green-400',
      warning: 'border-l-4 border-yellow-400',
      error: 'border-l-4 border-red-400',
      info: 'border-l-4 border-blue-400'
    };

    notification.className += ` ${typeStyles[type] || typeStyles.info}`;

    notification.innerHTML = `
      <div class="p-4">
        <div class="flex items-start">
          <div class="flex-shrink-0">
            ${this.getIcon(type)}
          </div>
          <div class="ml-3 w-0 flex-1">
            <p class="text-sm font-medium text-gray-900">${message}</p>
          </div>
          <div class="ml-4 flex-shrink-0 flex">
            <button class="notification-close inline-flex text-gray-400 hover:text-gray-600 focus:outline-none">
              <svg class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd"></path>
              </svg>
            </button>
          </div>
        </div>
      </div>
    `;

    // Event listeners
    const closeButton = notification.querySelector('.notification-close');
    closeButton.addEventListener('click', () => this.remove(id));

    return notification;
  }

  getIcon(type) {
    const icons = {
      success: '<svg class="h-5 w-5 text-green-400" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"></path></svg>',
      warning: '<svg class="h-5 w-5 text-yellow-400" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd"></path></svg>',
      error: '<svg class="h-5 w-5 text-red-400" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd"></path></svg>',
      info: '<svg class="h-5 w-5 text-blue-400" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clip-rule="evenodd"></path></svg>'
    };
    return icons[type] || icons.info;
  }

  remove(id) {
    const notification = this.notifications.get(id);
    if (notification) {
      clearTimeout(notification.timeout);
      
      notification.element.style.opacity = '0';
      notification.element.style.transform = 'translateX(100%)';
      
      setTimeout(() => {
        if (notification.element.parentNode) {
          notification.element.parentNode.removeChild(notification.element);
        }
        this.notifications.delete(id);
      }, 300);
    }
  }

  success(message) {
    return this.show(message, 'success');
  }

  error(message) {
    return this.show(message, 'error');
  }

  warning(message) {
    return this.show(message, 'warning');
  }

  info(message) {
    return this.show(message, 'info');
  }
}

// Gestionnaire de formulaire
class FormManager {
  constructor(form) {
    this.form = form;
    this.fields = {};
    this.errors = new Map();
    this.init();
  }

  init() {
    this.bindEvents();
    this.setupValidation();
  }

  bindEvents() {
    // Validation en temps réel
    const inputs = this.form.querySelectorAll('input, select, textarea');
    inputs.forEach(input => {
      input.addEventListener('blur', () => this.validateField(input));
      input.addEventListener('input', Utils.debounce(() => this.validateField(input), 300));
    });

    // Soumission du formulaire
    this.form.addEventListener('submit', (e) => this.handleSubmit(e));
  }

  setupValidation() {
    this.rules = {};
  }

  addRule(fieldName, rule) {
    if (!this.rules[fieldName]) {
      this.rules[fieldName] = [];
    }
    this.rules[fieldName].push(rule);
  }

  validateField(field) {
    const name = field.name || field.id;
    const value = field.value.trim();
    const fieldRules = this.rules[name] || [];

    let isValid = true;
    let errorMessage = '';

    for (const rule of fieldRules) {
      const result = rule.validator(value);
      if (!result.valid) {
        isValid = false;
        errorMessage = rule.message;
        break;
      }
    }

    this.updateFieldState(field, isValid, errorMessage);
    return isValid;
  }

  updateFieldState(field, isValid, errorMessage) {
    const errorElement = field.parentNode.querySelector('.field-error');
    
    if (isValid) {
      field.classList.remove('is-invalid');
      if (errorElement) {
        errorElement.remove();
      }
    } else {
      field.classList.add('is-invalid');
      if (!errorElement) {
        const errorDiv = document.createElement('div');
        errorDiv.className = 'field-error text-danger text-sm mt-1';
        errorElement = errorDiv;
        field.parentNode.appendChild(errorDiv);
      }
      errorElement.textContent = errorMessage;
    }
  }

  async handleSubmit(e) {
    e.preventDefault();

    const formData = new FormData(this.form);
    const data = Object.fromEntries(formData);

    // Validation complète
    const inputs = this.form.querySelectorAll('input, select, textarea');
    let isFormValid = true;
    
    inputs.forEach(input => {
      if (!this.validateField(input)) {
        isFormValid = false;
      }
    });

    if (!isFormValid) {
      notifications.error('Veuillez corriger les erreurs dans le formulaire');
      return;
    }

    // Soumission
    try {
      Utils.showLoader(this.form.querySelector('[type="submit"]'));
      await this.submitForm(data);
      notifications.success('Formulaire soumis avec succès');
    } catch (error) {
      notifications.error('Erreur lors de la soumission: ' + error.message);
    } finally {
      Utils.hideLoader(this.form.querySelector('[type="submit"]'));
    }
  }

  async submitForm(data) {
    // Implémentation spécifique selon le formulaire
    return new Promise((resolve) => {
      setTimeout(() => resolve(data), 1000);
    });
  }

  setValues(values) {
    Object.entries(values).forEach(([key, value]) => {
      const field = this.form.querySelector(`[name="${key}"], [id="${key}"]`);
      if (field) {
        field.value = value;
      }
    });
  }

  getValues() {
    const formData = new FormData(this.form);
    return Object.fromEntries(formData);
  }
}

// Gestionnaire de données (simulé)
class DataManager {
  constructor() {
    this.cache = new Map();
    this.subscribers = new Map();
  }

  async fetch(endpoint, options = {}) {
    const cacheKey = `${endpoint}_${JSON.stringify(options)}`;
    
    if (this.cache.has(cacheKey)) {
      return this.cache.get(cacheKey);
    }

    try {
      // Simulation d'API call
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const mockData = this.generateMockData(endpoint);
      this.cache.set(cacheKey, mockData);
      return mockData;
    } catch (error) {
      throw new Error(`Erreur lors de la récupération des données: ${error.message}`);
    }
  }

  generateMockData(endpoint) {
    const mockData = {
      '/dashboard/kpis': {
        balance: 0,
        monthlyRevenue: 0,
        dailyRevenue: 0,
        ticketsSold: 0,
        creditRemaining: 0,
        quotaValidity: '28/11/2025 12:48:36'
      },
      '/dashboard/chart': {
        labels: ['Samedi', 'Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi'],
        data: [0, 0, 0, 0, 0, 0, 0]
      },
      '/routers': [],
      '/rates': [],
      '/tickets': []
    };

    return mockData[endpoint] || {};
  }

  subscribe(key, callback) {
    if (!this.subscribers.has(key)) {
      this.subscribers.set(key, []);
    }
    this.subscribers.get(key).push(callback);
  }

  notify(key, data) {
    if (this.subscribers.has(key)) {
      this.subscribers.get(key).forEach(callback => callback(data));
    }
  }
}

// Application principale
class TicketWiFiApp {
  constructor() {
    this.notifications = new NotificationSystem();
    this.dataManager = new DataManager();
    this.forms = new Map();
    this.charts = new Map();
    this.init();
  }

  init() {
    document.addEventListener('DOMContentLoaded', () => {
      this.initializeComponents();
      this.bindGlobalEvents();
      this.loadDashboard();
    });
  }

  initializeComponents() {
    // Initialiser les formulaires
    document.querySelectorAll('form[data-form]').forEach(form => {
      this.forms.set(form.dataset.form, new FormManager(form));
    });

    // Initialiser les tableaux avec DataTables si nécessaire
    this.initializeTables();

    // Initialiser les graphiques
    this.initializeCharts();
  }

  bindGlobalEvents() {
    // Menu mobile toggle
    const sidebarToggle = document.getElementById('sidebar-toggle');
    const sidebar = document.querySelector('.sidebar');
    
    if (sidebarToggle && sidebar) {
      sidebarToggle.addEventListener('click', () => {
        sidebar.classList.toggle('show');
      });
    }

    // Fermer la sidebar sur mobile quand on clique ailleurs
    document.addEventListener('click', (e) => {
      if (window.innerWidth <= 991 && 
          !sidebar.contains(e.target) && 
          !sidebarToggle.contains(e.target)) {
        sidebar.classList.remove('show');
      }
    });

    // Theme toggle
    const themeToggle = document.getElementById('theme-toggle');
    if (themeToggle) {
      themeToggle.addEventListener('click', () => {
        this.toggleTheme();
      });
    }

    // Logout
    const logoutBtn = document.getElementById('logout-btn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', (e) => {
        e.preventDefault();
        this.handleLogout();
      });
    }
  }

  async loadDashboard() {
    try {
      // Charger les KPIs
      const kpis = await this.dataManager.fetch('/dashboard/kpis');
      this.updateKPIs(kpis);

      // Charger le graphique
      const chartData = await this.dataManager.fetch('/dashboard/chart');
      this.updateChart(chartData);

      // Charger le tableau des recettes
      this.updateRevenueTable([]); // Données vides par défaut
    } catch (error) {
      this.notifications.error('Erreur lors du chargement du tableau de bord');
    }
  }

  updateKPIs(kpis) {
    const elements = {
      balance: document.getElementById('kpi-balance'),
      monthlyRevenue: document.getElementById('kpi-monthly-revenue'),
      dailyRevenue: document.getElementById('kpi-daily-revenue'),
      ticketsSold: document.getElementById('kpi-tickets-sold')
    };

    Object.entries(elements).forEach(([key, element]) => {
      if (element) {
        if (key === 'balance' || key.includes('Revenue')) {
          element.textContent = Utils.formatCurrency(kpis[key] || 0);
        } else {
          element.textContent = kpis[key] || 0;
        }
      }
    });
  }

  updateChart(data) {
    const ctx = document.getElementById('sales-chart');
    if (!ctx) return;

    if (this.charts.has('sales-chart')) {
      this.charts.get('sales-chart').destroy();
    }

    // Simuler Chart.js initialization
    console.log('Chart data:', data);
    // chart = new Chart(ctx, {
    //   type: 'line',
    //   data: {
    //     labels: data.labels,
    //     datasets: [{
    //       label: 'Ventes',
    //       data: data.data,
    //       borderColor: '#22c55e',
    //       backgroundColor: 'rgba(34, 197, 94, 0.1)',
    //       fill: true,
    //       tension: 0.4
    //     }]
    //   },
    //   options: {
    //     responsive: TicketWiFiConfig.charts.responsive,
    //     plugins: {
    //       legend: {
    //         display: false
    //       }
    //     },
    //     scales: {
    //       y: {
    //         beginAtZero: true
    //       }
    //     }
    //   }
    // });
    
    // this.charts.set('sales-chart', chart);
  }

  updateRevenueTable(data) {
    const tbody = document.getElementById('revenue-table-body');
    if (!tbody) return;

    tbody.innerHTML = `
      <tr>
        <td colspan="9" class="text-center text-muted">
          No data available in table
        </td>
      </tr>
    `;
  }

  initializeTables() {
    // Initialisation DataTables si nécessaire
    const tables = document.querySelectorAll('.data-table');
    tables.forEach(table => {
      // Configuration DataTables serait ici
      console.log('Table initialized:', table.id);
    });
  }

  initializeCharts() {
    // Les graphiques sont initialisés dans updateChart
  }

  toggleTheme() {
    document.body.classList.toggle('dark-theme');
    localStorage.setItem('theme', document.body.classList.contains('dark-theme') ? 'dark' : 'light');
  }

  async handleLogout() {
    if (confirm('Êtes-vous sûr de vouloir vous déconnecter ?')) {
      // Logique de déconnexion
      localStorage.removeItem('auth_token');
      window.location.href = '/login';
    }
  }

  // API helper
  async api(endpoint, options = {}) {
    try {
      const response = await fetch(`${TicketWiFiConfig.api.baseUrl}${endpoint}`, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`
        },
        ...options
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      this.notifications.error('Erreur API: ' + error.message);
      throw error;
    }
  }
}

// Initialisation globale
const notifications = new NotificationSystem();
const ticketWiFiApp = new TicketWiFiApp();

// Exposer les classes globalement si nécessaire
window.TicketWiFi = {
  notifications,
  dataManager: ticketWiFiApp.dataManager,
  FormManager,
  Utils
};