/**
 * TICKETWIFI - Configuration Webpack
 * Configuration de build pour Symfony + Webpack Encore
 * Auteur: Prudence ASSOGBA
 */

const Encore = require('@symfony/webpack-encore');
const path = require('path');
const MiniCssExtractPlugin = require('mini-css-extract-plugin');

// Configuration de base Encore
if (!Encore.isRuntimeEnvironmentConfigured()) {
    Encore.configureRuntimeEnvironment(process.env.NODE_ENV || 'dev');
}

// Configuration du répertoire de sortie
Encore
    .setOutputPath('public/build/')
    .setPublicPath('/build')
    
    // Points d'entrée (entry points)
    .addEntry('app', './assets/js/app.js')
    .addEntry('dashboard', './assets/js/dashboard.js')
    .addEntry('login', './assets/js/login.js')
    .addEntry('register', './assets/js/register.js')
    
    // Activation des sources maps en développement
    .enableSourceMaps(!Encore.isProduction())
    
    // Versionning pour la production
    .enableVersioning(Encore.isProduction())
    
    // Support Sass/SCSS
    .enableSassLoader()
    
    // Support PostCSS
    .enablePostCssLoader()
    
    // Configuration Babel
    .configureBabel((config) => {
        config.plugins.push('@babel/plugin-proposal-class-properties');
    })
    
    // Configuration loader Babel
    .configureBabelPresetEnv((config) => {
        config.useBuiltIns = 'usage';
        config.corejs = 3;
    })
    
    // Split chunks pour optimiser le caching
    .splitEntryChunks()
    
    // Nettoyer le répertoire de sortie à chaque build
    .cleanupOutputBeforeBuild()
    
    // Activation du hash pour les fichiers statiques
    .enableIntegrityHashes(Encore.isProduction());

// Configuration custom pour le CSS
Encore.addRule('css', {
    test: /\.css$/,
    use: [
        MiniCssExtractPlugin.loader,
        {
            loader: 'css-loader',
            options: {
                importLoaders: 1
            }
        },
        {
            loader: 'postcss-loader',
            options: {
                postcssOptions: {
                    plugins: [
                        require('autoprefixer')
                    ]
                }
            }
        }
    ]
});

// Configuration du CSS avec variables CSS personnalisées
Encore.addRule('css-variables', {
    test: /main\.css$/,
    use: [
        MiniCssExtractPlugin.loader,
        {
            loader: 'css-loader',
            options: {
                importLoaders: 1
            }
        },
        {
            loader: 'postcss-loader',
            options: {
                postcssOptions: {
                    plugins: [
                        require('autoprefixer'),
                        require('cssnano')({
                            preset: 'default'
                        })
                    ]
                }
            }
        }
    ]
});

// Configuration des fichiers statiques
Encore.addRule('images', {
    test: /\.(png|jpe?g|gif|svg)$/i,
    type: 'asset/resource',
    generator: {
        filename: 'images/[name].[hash:8][ext]'
    }
});

Encore.addRule('fonts', {
    test: /\.(woff2?|ttf|eot)$/i,
    type: 'asset/resource',
    generator: {
        filename: 'fonts/[name].[hash:8][ext]'
    }
});

// Variables d'environnement disponibles dans les templates Twig
Encore.configureDefinePlugin(options => {
    options['process.env.TICKETWIFI_VERSION'] = JSON.stringify(require('./package.json').version);
    options['process.env.TICKETWIFI_API_URL'] = JSON.stringify(process.env.TICKETWIFI_API_URL || '/api/v1');
});

// Configuration du serveur de développement
Encore.configureDevServerOptions(options => {
    options.static = {
        directory: path.join(__dirname, 'public'),
    };
    options.allowedHosts = 'all';
    options.hot = true;
    options.port = 8080;
});

// Configuration du cache webpack
Encore.configureCacheOptions({
    type: 'filesystem',
    cacheDirectory: path.join(__dirname, 'var', '.webpack_cache'),
});

// Configuration de la performance
Encore.configurePerformance((config) => {
    config.maxEntrypointSize = 500000;
    config.maxAssetSize = 500000;
});

// Configuration du build de production
if (Encore.isProduction()) {
    // Optimisations pour la production
    Encore
        .enableTerserPlugin({
            terserOptions: {
                compress: {
                    drop_console: true,
                    drop_debugger: true,
                },
            },
        })
        .enableOptimizeCssAssetsPlugin()
        .configureFilenames({
            js: '[name].[contenthash].js',
            css: '[name].[contenthash].css',
            images: 'images/[name].[contenthash].[ext]',
            fonts: 'fonts/[name].[contenthash].[ext]'
        });
} else {
    // Configuration pour le développement
    Encore.configureFilenames({
        js: '[name].js',
        css: '[name].css',
        images: 'images/[name].[ext]',
        fonts: 'fonts/[name].[ext]'
    });
}

// Export de la configuration
const webpackConfig = Encore.getWebpackConfig();

// Configuration custom du resolve
webpackConfig.resolve = {
    ...webpackConfig.resolve,
    alias: {
        '@': path.resolve(__dirname, 'assets/js'),
        '@css': path.resolve(__dirname, 'assets/css'),
        '@components': path.resolve(__dirname, 'assets/js/components'),
        '@utils': path.resolve(__dirname, 'assets/js/utils')
    },
    extensions: ['.js', '.jsx', '.ts', '.tsx', '.json']
};

// Configuration custom des modules
webpackConfig.module.rules.push({
    test: /\.m?js$/,
    resolve: {
        fullySpecified: false
    }
});

// Configuration des plugins
webpackConfig.plugins.push(
    new MiniCssExtractPlugin({
        filename: '[name].[contenthash:8].css',
        ignoreOrder: false,
    })
);

// Configuration des optimisations
if (Encore.isProduction()) {
    webpackConfig.optimization = {
        ...webpackConfig.optimization,
        splitChunks: {
            chunks: 'all',
            cacheGroups: {
                vendor: {
                    test: /[\\/]node_modules[\\/]/,
                    name: 'vendors',
                    chunks: 'all',
                    priority: 10
                },
                bootstrap: {
                    test: /[\\/]node_modules[\\/](bootstrap|@popperjs)[\\/]/,
                    name: 'bootstrap',
                    chunks: 'all',
                    priority: 20
                },
                chartjs: {
                    test: /[\\/]node_modules[\\/]chart\.js[\\/]/,
                    name: 'chartjs',
                    chunks: 'all',
                    priority: 20
                },
                fontawesome: {
                    test: /[\\/]node_modules[\\/]@fortawesome[\\/]/,
                    name: 'fontawesome',
                    chunks: 'all',
                    priority: 20
                }
            }
        }
    };
}

// Hook pour modifier la configuration finale
webpackConfig.resolveLoader = {
    ...webpackConfig.resolveLoader,
    alias: {
        ...webpackConfig.resolveLoader.alias,
        'sass-loader': path.resolve(__dirname, 'node_modules', 'sass-loader', 'dist', 'cjs.js')
    }
};

module.exports = webpackConfig;