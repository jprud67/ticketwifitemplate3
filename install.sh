#!/bin/bash

# TICKETWIFI - Script d'installation rapide
# Configuration et setup du template
# Auteur: Prudence ASSOGBA

set -e  # Arrêter en cas d'erreur

echo "🚀 Installation du template TicketWiFi"
echo "======================================"

# Couleurs pour l'output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Fonction pour afficher les messages colorés
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Vérification des prérequis
check_prerequisites() {
    print_status "Vérification des prérequis..."
    
    # Node.js
    if ! command -v node &> /dev/null; then
        print_error "Node.js n'est pas installé. Veuillez l'installer d'abord."
        exit 1
    fi
    
    NODE_VERSION=$(node --version | cut -d'v' -f2)
    REQUIRED_VERSION="16.0.0"
    
    if [ "$(printf '%s\n' "$REQUIRED_VERSION" "$NODE_VERSION" | sort -V | head -n1)" != "$REQUIRED_VERSION" ]; then
        print_error "Node.js version $NODE_VERSION détectée. Version minimum requise: $REQUIRED_VERSION"
        exit 1
    fi
    
    print_success "Node.js $NODE_VERSION détecté"
    
    # npm
    if ! command -v npm &> /dev/null; then
        print_error "npm n'est pas installé"
        exit 1
    fi
    
    print_success "npm $(npm --version) détecté"
    
    # PHP (optionnel)
    if command -v php &> /dev/null; then
        PHP_VERSION=$(php -r "echo PHP_VERSION;")
        print_success "PHP $PHP_VERSION détecté"
    else
        print_warning "PHP non détecté (optionnel pour Symfony)"
    fi
    
    # Git
    if ! command -v git &> /dev/null; then
        print_error "Git n'est pas installé"
        exit 1
    fi
    
    GIT_VERSION=$(git --version | cut -d' ' -f3)
    print_success "Git $GIT_VERSION détecté"
}

# Installation des dépendances Node.js
install_dependencies() {
    print_status "Installation des dépendances Node.js..."
    
    if [ ! -f "package.json" ]; then
        print_error "Fichier package.json non trouvé"
        exit 1
    fi
    
    npm install
    print_success "Dépendances Node.js installées"
}

# Configuration de l'environnement
setup_environment() {
    print_status "Configuration de l'environnement..."
    
    if [ ! -f ".env" ] && [ -f ".env.example" ]; then
        cp .env.example .env
        print_success "Fichier .env créé depuis .env.example"
        
        # Génération d'une clé APP_SECRET aléatoire
        if command -v php &> /dev/null; then
            APP_SECRET=$(php -r "echo bin2hex(random_bytes(32));")
            sed -i.bak "s/APP_SECRET=.*/APP_SECRET=$APP_SECRET/" .env
            print_success "APP_SECRET généré"
        else
            print_warning "PHP non disponible, APP_SECRET non généré"
        fi
    else
        print_warning "Fichier .env déjà existant"
    fi
}

# Build des assets
build_assets() {
    print_status "Build des assets..."
    
    if npm run build; then
        print_success "Assets buildés avec succès"
    else
        print_warning "Build des assets échoué, tentative en mode développement"
        npm run dev
    fi
}

# Configuration des permissions
setup_permissions() {
    print_status "Configuration des permissions..."
    
    # Créer les répertoires nécessaires
    mkdir -p public/build
    mkdir -p var/cache
    mkdir -p var/log
    mkdir -p uploads
    
    # Permissions (Linux/Mac)
    if [[ "$OSTYPE" == "linux-gnu"* ]] || [[ "$OSTYPE" == "darwin"* ]]; then
        chmod -R 755 public var uploads
        print_success "Permissions configurées"
    else
        print_warning "Système non supporté pour la configuration automatique des permissions"
    fi
}

# Configuration Git
setup_git() {
    print_status "Configuration Git..."
    
    # Configuration utilisateur si pas déjà fait
    if ! git config --global user.name > /dev/null 2>&1; then
        print_status "Configuration du nom d'utilisateur Git..."
        read -p "Entrez votre nom: " git_name
        git config --global user.name "$git_name"
    fi
    
    if ! git config --global user.email > /dev/null 2>&1; then
        print_status "Configuration de l'email Git..."
        read -p "Entrez votre email: " git_email
        git config --global user.email "$git_email"
    fi
    
    print_success "Configuration Git terminée"
}

# Création de la structure de dossiers Symfony (optionnel)
setup_symfony_structure() {
    print_status "Configuration de la structure Symfony..."
    
    # Créer les dossiers manquants s'ils n'existent pas
    mkdir -p assets/{js,css,images}
    mkdir -p assets/js/{components,utils}
    mkdir -p config/{packages,routes}
    mkdir -p templates/{components,emails,base}
    mkdir -p src/{Controller,Entity,Repository,Service}
    mkdir -p tests/{Unit,Functional}
    
    print_success "Structure Symfony configurée"
}

# Tests de fonctionnement
run_tests() {
    print_status "Tests de fonctionnement..."
    
    # Test du serveur de développement
    print_status "Démarrage du serveur de développement..."
    
    if npm run serve &> /dev/null & 
        SERVER_PID=$!
        sleep 3
        
        # Test de connectivité
        if curl -s http://localhost:8080 > /dev/null; then
            print_success "Serveur de développement démarré sur http://localhost:8080"
        else
            print_warning "Impossible de se connecter au serveur de développement"
        fi
        
        # Arrêter le serveur
        kill $SERVER_PID 2>/dev/null || true
    else
        print_warning "Impossible de démarrer le serveur de développement"
    fi
    
    # Test des commandes npm
    if npm run build > /dev/null 2>&1; then
        print_success "Commande build fonctionnelle"
    else
        print_warning "Commande build en échec"
    fi
}

# Affichage des informations finales
show_final_info() {
    echo ""
    echo "🎉 Installation terminée avec succès!"
    echo "=================================="
    echo ""
    echo "📁 Fichiers créés/modifiés:"
    echo "  • .env (configuration)"
    echo "  • public/build/ (assets compilés)"
    echo "  • var/cache/ et var/log/ (cache et logs)"
    echo ""
    echo "🚀 Commandes utiles:"
    echo "  npm run dev      - Démarrer en mode développement"
    echo "  npm run build    - Build pour la production"
    echo "  npm run watch    - Watch mode pour le développement"
    echo "  npm run serve    - Serveur de développement"
    echo ""
    echo "📝 Fichiers à vérifier:"
    echo "  • config/packages/framework.yaml"
    echo "  • config/routes/"
    echo "  • templates/"
    echo "  • src/Controller/"
    echo ""
    echo "🔧 Intégration Symfony:"
    echo "  1. Copiez les assets dans assets/"
    echo "  2. Configurez les contrôleurs dans src/Controller/"
    echo "  3. Créez les templates Twig dans templates/"
    echo "  4. Configurez les routes dans config/routes/"
    echo ""
    echo "📚 Documentation complète: docs/README.md"
    echo ""
    print_success "Template TicketWiFi prêt à être utilisé!"
}

# Fonction principale
main() {
    echo "Début de l'installation..."
    echo ""
    
    check_prerequisites
    install_dependencies
    setup_environment
    setup_symfony_structure
    build_assets
    setup_permissions
    setup_git
    run_tests
    show_final_info
}

# Gestion des interruptions
trap 'print_error "Installation interrompue"; exit 1' INT TERM

# Exécution
if [[ "${BASH_SOURCE[0]}" == "${0}" ]]; then
    main "$@"
fi