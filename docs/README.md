# TICKETWIFI - Template HTML5/CSS3/JS

*Template responsive et modulaire pour la plateforme SaaS de monétisation WiFi*  
*Auteur: Prudence ASSOGBA*

## 📋 Vue d'ensemble

Ce template HTML5/CSS3/JS a été créé spécifiquement pour la plateforme TicketWiFi, une solution SaaS de gestion et de vente de coupons d'accès WiFi. Le template est conçu pour être intégré dans une application Symfony avec Webpack Encore.

## 🏗️ Architecture du Projet

```
ticketwifi-template/
├── css/
│   ├── main.css                 # Styles principaux compilés
│   └── _variables.scss          # Variables SCSS (optionnel)
├── js/
│   └── main.js                  # JavaScript principal ES6+
├── pages/
│   ├── login.html               # Page de connexion
│   └── register.html            # Page d'inscription
├── components/                  # Composants réutilisables
├── images/                      # Assets images
├── docs/                        # Documentation
├── index.html                   # Landing page
├── dashboard.html               # Tableau de bord principal
├── routers.html                 # Gestion des routeurs
├── rates.html                   # Gestion des tarifs
└── tickets-import.html          # Import de tickets
```

## 🎨 Système de Design

### Palette de Couleurs

```css
/* Couleurs principales */
--primary-green: #22c55e;       /* Vert émeraude (branding) */
--primary-blue: #0891b2;        /* Bleu-vert (accents) */
--accent-yellow: #fef08a;       /* Jaune (promotions) */
--accent-blue-light: #dbeafe;   /* Bleu clair */
--accent-green-light: #dcfce7;  /* Vert clair */

/* Couleurs neutres */
--white: #ffffff;
--gray-50: #f9fafb;
--gray-100: #f3f4f6;
--gray-600: #4b5563;
--gray-800: #1f2937;
--gray-900: #111827;
```

### Typographie

- **Police principale:** Inter (Google Fonts)
- **Fallbacks:** -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto
- **Tailles:** Base 16px, responsive selon le breakpoint

### Composants UI

#### Cartes KPI
```html
<div class="card kpi-card success">
    <div class="kpi-icon primary">
        <i class="fas fa-wallet"></i>
    </div>
    <div class="kpi-value" id="kpi-balance">0 XOF</div>
    <div class="kpi-label">Mon Solde</div>
</div>
```

#### Boutons
```html
<button class="btn btn-primary">
    <i class="fas fa-plus me-2"></i>Ajouter nouveau
</button>
```

#### Formulaires
```html
<div class="form-group">
    <label for="email" class="form-label">Email</label>
    <input type="email" class="form-control" id="email" name="email" required>
</div>
```

## 🔧 Intégration Symfony

### 1. Structure des Contrôleurs

```php
<?php
// src/Controller/DashboardController.php
namespace App\Controller;

use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Annotation\Route;

class DashboardController extends AbstractController
{
    #[Route('/dashboard', name: 'dashboard')]
    public function index(): Response
    {
        // Récupération des données utilisateur
        $user = $this->getUser();
        $kpis = $this->getKPIs($user);
        
        return $this->render('dashboard.html.twig', [
            'user' => $user,
            'kpis' => $kpis,
            'chartData' => $this->getChartData($user),
        ]);
    }
    
    private function getKPIs($user): array
    {
        return [
            'balance' => $user->getBalance(),
            'monthlyRevenue' => $this->getMonthlyRevenue($user),
            'dailyRevenue' => $this->getDailyRevenue($user),
            'ticketsSold' => $this->getTicketsSoldToday($user),
        ];
    }
}
```

### 2. Templates Twig

```twig
{# templates/dashboard.html.twig #}
{% extends 'base.html.twig' %}

{% block title %}Tableau de Bord - TicketWiFi{% endblock %}

{% block stylesheets %}
    {{ encore_entry_link_tags('app') }}
    <link rel="stylesheet" href="{{ asset('css/main.css') }}">
{% endblock %}

{% block javascripts %}
    {{ encore_entry_script_tags('app') }}
    <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
    <script src="{{ asset('js/main.js') }}"></script>
{% endblock %}

{% block body %}
    <div class="main-layout">
        {# Inclusion de la sidebar #}
        {% include 'components/sidebar.html.twig' %}
        
        <main class="main-content">
            {# Header avec profil utilisateur #}
            {% include 'components/header.html.twig' %}
            
            {# Contenu principal #}
            <div class="content-body">
                {# Cartes KPI #}
                <div class="row g-4 mb-4">
                    <div class="col-xl-3 col-md-6">
                        <div class="card kpi-card success">
                            <div class="kpi-icon primary">
                                <i class="fas fa-wallet"></i>
                            </div>
                            <div class="kpi-value">{{ kpis.balance|number_format(0, ',', ' ') }} XOF</div>
                            <div class="kpi-label">Mon Solde</div>
                        </div>
                    </div>
                    {# Autres KPIs... #}
                </div>
                
                {# Graphique des ventes #}
                <div class="card">
                    <div class="card-header">
                        <h5 class="mb-0">
                            <i class="fas fa-chart-line me-2"></i>
                            Courbe évolutive de vos ventes sur les 7 derniers jours
                        </h5>
                    </div>
                    <div class="card-body">
                        <canvas id="sales-chart" height="300"></canvas>
                    </div>
                </div>
            </div>
        </main>
    </div>
    
    <script>
        // Initialisation du graphique avec les données Twig
        const chartData = {{ chartData|json_encode|raw }};
        initializeSalesChart(chartData);
    </script>
{% endblock %}
```

### 3. Configuration Webpack Encore

```javascript
// webpack.config.js
const Encore = require('@symfony/webpack-encore');

if (!Encore.isRuntimeEnvironmentConfigured()) {
    Encore.configureRuntimeEnvironment(process.env.NODE_ENV || 'dev');
}

Encore
    // Répertoire de sortie
    .setOutputPath('public/build/')
    .setPublicPath('/build')
    
    // Fichiers d'entrée
    .addEntry('app', './assets/js/app.js')
    .addEntry('dashboard', './assets/js/dashboard.js')
    
    // Activation des sources maps
    .enableSourceMaps(!Encore.isProduction())
    
    // Optimisation pour la production
    .enableVersioning(Encore.isProduction())
    
    // Support des fichiers CSS
    .enableSassLoader()
    .enablePostCssLoader()
    
    // Configuration Babel
    .configureBabel((config) => {
        config.plugins.push('@babel/plugin-proposal-class-properties');
    });

module.exports = Encore.getWebpackConfig();
```

### 4. Assets JavaScript

```javascript
// assets/js/dashboard.js
import './bootstrap';
import '../css/app.scss';
import Chart from 'chart.js/auto';

// Configuration globale
window.TicketWiFiConfig = {
    currency: 'XOF',
    locale: 'fr-FR',
    api: {
        baseUrl: '/api/v1',
        timeout: 10000
    }
};

// Initialisation du dashboard
document.addEventListener('DOMContentLoaded', function() {
    initializeDashboard();
});

function initializeDashboard() {
    // Initialisation des composants
    initializeKPIs();
    initializeChart();
    initializeTables();
    setupAutoRefresh();
}

function initializeChart() {
    const ctx = document.getElementById('sales-chart');
    if (!ctx) return;

    new Chart(ctx, {
        type: 'line',
        data: {
            labels: window.chartData.labels,
            datasets: [{
                label: 'Ventes (XOF)',
                data: window.chartData.data,
                borderColor: '#22c55e',
                backgroundColor: 'rgba(34, 197, 94, 0.1)',
                borderWidth: 3,
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return value + ' XOF';
                        }
                    }
                }
            }
        }
    });
}
```

### 5. Assets CSS/SCSS

```scss
// assets/scss/app.scss
@import '~bootstrap/scss/bootstrap';
@import 'variables';
@import 'mixins';
@import 'components';

// Variables personnalisées
:root {
    --primary-green: #22c55e;
    --primary-blue: #0891b2;
    --sidebar-width: 280px;
    --header-height: 70px;
}

// Classes utilitaires
.text-primary { color: var(--primary-green) !important; }
.bg-primary { background-color: var(--primary-green) !important; }

// Layout principal
.main-layout {
    display: flex;
    min-height: 100vh;
}

.sidebar {
    width: var(--sidebar-width);
    background: white;
    box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1);
    position: fixed;
    height: 100vh;
    z-index: 1000;
}

.main-content {
    flex: 1;
    margin-left: var(--sidebar-width);
    min-height: 100vh;
}
```

## 🔌 API Integration

### 1. Service API Symfony

```php
<?php
// src/Service/TicketWiFiApiService.php
namespace App\Service;

use Symfony\Component\HttpClient\HttpClient;
use Symfony\Component\DependencyInjection\Attribute\Autowire;
use Symfony\Contracts\HttpClient\HttpClientInterface;

class TicketWiFiApiService
{
    private HttpClientInterface $httpClient;
    
    public function __construct(HttpClientInterface $httpClient)
    {
        $this->httpClient = $httpClient;
    }
    
    public function getDashboardData(string $userId): array
    {
        $response = $this->httpClient->request('GET', "/api/v1/users/{$userId}/dashboard");
        return $response->toArray();
    }
    
    public function getKPIs(string $userId): array
    {
        $response = $this->httpClient->request('GET', "/api/v1/users/{$userId}/kpis");
        return $response->toArray();
    }
    
    public function createRouter(array $data): array
    {
        $response = $this->httpClient->request('POST', '/api/v1/routers', [
            'json' => $data
        ]);
        return $response->toArray();
    }
}
```

### 2. Endpoints API

```php
<?php
// src/Controller/Api/DashboardController.php
namespace App\Controller\Api;

use App\Service\TicketWiFiApiService;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\Routing\Annotation\Route;

#[Route('/api/v1')]
class DashboardController extends AbstractController
{
    private TicketWiFiApiService $apiService;
    
    public function __construct(TicketWiFiApiService $apiService)
    {
        $this->apiService = $apiService;
    }
    
    #[Route('/dashboard/kpis', name: 'api_dashboard_kpis')]
    public function getKPIs(): JsonResponse
    {
        $user = $this->getUser();
        $kpis = $this->apiService->getKPIs($user->getId());
        
        return $this->json($kpis);
    }
    
    #[Route('/dashboard/chart', name: 'api_dashboard_chart')]
    public function getChartData(): JsonResponse
    {
        $user = $this->getUser();
        $data = $this->apiService->getChartData($user->getId());
        
        return $this->json($data);
    }
}
```

## 📱 Responsive Design

### Breakpoints

- **xs:** < 576px (mobile)
- **sm:** ≥ 576px (mobile landscape)
- **md:** ≥ 768px (tablet)
- **lg:** ≥ 992px (desktop)
- **xl:** ≥ 1200px (large desktop)
- **xxl:** ≥ 1400px (extra large desktop)

### Mobile-First Approach

```scss
// Mobile par défaut
.sidebar {
    transform: translateX(-100%);
    transition: transform 0.3s ease;
}

.sidebar.show {
    transform: translateX(0);
}

// Tablet et plus
@media (min-width: 768px) {
    .sidebar {
        transform: translateX(0);
        position: fixed;
    }
    
    .main-content {
        margin-left: 280px;
    }
}
```

## 🚀 Performance

### Optimisations CSS

1. **Variables CSS** pour une maintenance facile
2. **Classes utilitaires** pour éviter la duplication
3. **Critical CSS** pour le chargement initial
4. **Lazy loading** pour les images

### Optimisations JavaScript

1. **Code splitting** par page
2. **Lazy loading** des composants
3. **Debouncing** pour les recherches
4. **Caching** des requêtes API

### Images

```html
<!-- Lazy loading -->
<img src="image.jpg" 
     loading="lazy" 
     alt="Description"
     class="img-fluid">
     
<!-- Responsive images -->
<picture>
    <source media="(min-width: 768px)" srcset="image-desktop.jpg">
    <source media="(min-width: 576px)" srcset="image-tablet.jpg">
    <img src="image-mobile.jpg" alt="Description" class="img-fluid">
</picture>
```

## ♿ Accessibilité

### Standards WCAG 2.1 AA

1. **Contraste** : Ratio minimum 4.5:1
2. **Navigation clavier** : Tous les éléments interactifs
3. **ARIA labels** : Labels descriptifs
4. **Alt text** : Descriptions des images
5. **Focus visible** : Indicateurs visuels

### Exemple d'implémentation

```html
<!-- Bouton accessible -->
<button class="btn btn-primary" 
        aria-label="Ajouter un nouveau routeur"
        title="Ajouter un nouveau routeur">
    <i class="fas fa-plus" aria-hidden="true"></i>
    Ajouter nouveau
</button>

<!-- Formulaire accessible -->
<form role="form" aria-labelledby="login-title">
    <h2 id="login-title">Connexion</h2>
    
    <div class="form-group">
        <label for="email" class="form-label">
            Email <span aria-label="obligatoire">*</span>
        </label>
        <input type="email" 
               class="form-control" 
               id="email" 
               name="email"
               required 
               aria-required="true"
               aria-describedby="email-error">
        <div id="email-error" class="text-danger" role="alert" aria-live="polite"></div>
    </div>
</form>
```

## 🧪 Tests

### Tests JavaScript

```javascript
// tests/functional/dashboard.test.js
import { render, screen, waitFor } from '@testing-library/react';
import Dashboard from '../Dashboard';

describe('Dashboard', () => {
    test('affiche les KPIs correctement', async () => {
        render(<Dashboard user={mockUser} />);
        
        await waitFor(() => {
            expect(screen.getByText('Mon Solde')).toBeInTheDocument();
            expect(screen.getByText('0 XOF')).toBeInTheDocument();
        });
    });
    
    test('met à jour le graphique', async () => {
        const mockChartData = {
            labels: ['Lundi', 'Mardi', 'Mercredi'],
            data: [100, 200, 150]
        };
        
        render(<Dashboard chartData={mockChartData} />);
        
        await waitFor(() => {
            const chart = screen.getByTestId('sales-chart');
            expect(chart).toBeInTheDocument();
        });
    });
});
```

### Tests PHP

```php
<?php
// tests/Controller/DashboardControllerTest.php
namespace App\Tests\Controller;

use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;

class DashboardControllerTest extends WebTestCase
{
    public function testDashboardAccess(): void
    {
        $client = static::createClient();
        
        // Créer un utilisateur et se connecter
        $user = $this->createUser();
        $client->loginUser($user);
        
        $crawler = $client->request('GET', '/dashboard');
        
        $this->assertResponseIsSuccessful();
        $this->assertSelectorTextContains('h1', 'Tableau de Bord');
        
        // Vérifier la présence des éléments KPI
        $this->assertSelectorExists('.kpi-card');
        $this->assertSelectorExists('#sales-chart');
    }
}
```

## 📦 Déploiement

### Build de production

```bash
# Installation des dépendances
npm install

# Build des assets
npm run build

# Nettoyage du cache
php bin/console cache:clear --env=prod

# Warmup du cache
php bin/console cache:warmup --env=prod
```

### Configuration serveur

```nginx
# nginx.conf
server {
    listen 80;
    server_name ticketwifi.com;
    root /var/www/ticketwifi/public;
    index index.php;

    # Gzip compression
    gzip on;
    gzip_types text/css application/javascript image/svg+xml;

    # Cache static assets
    location ~* \.(css|js|png|jpg|jpeg|gif|ico|svg)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # PHP processing
    location ~ \.php$ {
        fastcgi_pass unix:/var/run/php/php8.1-fpm.sock;
        fastcgi_param SCRIPT_FILENAME $realpath_root$fastcgi_script_name;
        include fastcgi_params;
    }

    # Front controller
    location / {
        try_files $uri /index.php$is_args$args;
    }
}
```

## 🔒 Sécurité

### Headers de sécurité

```php
// config/packages/framework.yaml
framework:
    headers:
        content_security_policy: "default-src 'self'; script-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://cdn.jsdelivr.net; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: https:; connect-src 'self' https://api.ticketwifi.com"
        x_frame_options: "SAMEORIGIN"
        x_content_type_options: "nosniff"
        referrer_policy: "strict-origin-when-cross-origin"
```

### Validation des données

```php
<?php
// src/Form/RouterType.php
namespace App\Form;

use Symfony\Component\Form\AbstractType;
use Symfony\Component\Form\Extension\Core\Type\TextType;
use Symfony\Component\Form\Extension\Core\Type\SubmitType;
use Symfony\Component\Form\FormBuilderInterface;
use Symfony\Component\OptionsResolver\OptionsResolver;
use Symfony\Component\Validator\Constraints as Assert;

class RouterType extends AbstractType
{
    public function buildForm(FormBuilderInterface $builder, array $options): void
    {
        $builder
            ->add('name', TextType::class, [
                'constraints' => [
                    new Assert\NotBlank(),
                    new Assert\Length(['min' => 2, 'max' => 100]),
                    new Assert\Regex([
                        'pattern' => '/^[a-zA-Z0-9\s\-_]+$/',
                        'message' => 'Le nom ne peut contenir que des lettres, chiffres, espaces, tirets et underscores.'
                    ])
                ]
            ])
            ->add('ip', TextType::class, [
                'constraints' => [
                    new Assert\NotBlank(),
                    new Assert\Ip()
                ]
            ]);
    }
}
```

## 📚 Documentation API

### Endpoints disponibles

#### Dashboard
- `GET /api/v1/dashboard/kpis` - Récupération des KPIs
- `GET /api/v1/dashboard/chart` - Données du graphique des ventes

#### Routeurs
- `GET /api/v1/routers` - Liste des routeurs
- `POST /api/v1/routers` - Création d'un routeur
- `PUT /api/v1/routers/{id}` - Mise à jour d'un routeur
- `DELETE /api/v1/routers/{id}` - Suppression d'un routeur

#### Tarifs
- `GET /api/v1/rates` - Liste des tarifs
- `POST /api/v1/rates` - Création d'un tarif
- `PUT /api/v1/rates/{id}` - Mise à jour d'un tarif

#### Tickets
- `POST /api/v1/tickets/import` - Import de tickets CSV
- `GET /api/v1/tickets` - Liste des tickets
- `DELETE /api/v1/tickets/{id}` - Suppression d'un ticket

## 🤝 Contribution

1. Fork le repository
2. Créer une branche feature (`git checkout -b feature/AmazingFeature`)
3. Committer les changements (`git commit -m 'Add AmazingFeature'`)
4. Push vers la branche (`git push origin feature/AmazingFeature`)
5. Ouvrir une Pull Request

## 📄 Licence

Ce projet est sous licence MIT. Voir le fichier `LICENSE` pour plus de détails.

## 👤 Auteur

**Prudence ASSOGBA**  
Développeur Full-Stack  
Email: jprud67@gmail.com  
GitHub: [@dahovitech](https://github.com/dahovitech)

---

*Template créé avec ❤️ pour la plateforme TicketWiFi*