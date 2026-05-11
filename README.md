Executive SaaS Metrics Dashboard

Este proyecto es una interfaz de inteligencia de negocios diseñada para Jefes de Ventas (B2B). El objetivo principal es permitir la toma de decisiones accionables en menos de 5 minutos mediante un análisis automático de tendencias y cumplimiento de objetivos.

🚀 Stack Técnico
Framework: React 18+ con Vite.

Lenguaje: TypeScript (Tipado estricto para modelos de datos).

Estilos: Tailwind CSS (Arquitectura Utility-First).

Gráficos: Recharts (Visualización de datos interactiva).

Iconos: Lucide-React.

📋 Requisitos de Ejecución
Este proyecto ha sido desarrollado y testeado exclusivamente bajo el siguiente entorno:

Node.js: v25.x.x (Requisito indispensable para asegurar la compatibilidad de módulos y el motor de ejecución).

Gestor de paquetes: npm.

🛠️ Instalación y Uso
Instalar dependencias:

Bash
npm install
Ejecutar en entorno de desarrollo:

Bash
npm run dev
Construir para producción:

Bash
npm run build

💡 Características Principales
Lógica de Diagnóstico Automático: El sistema no solo renderiza datos; compara los valores actuales contra benchmarks y tendencias históricas para generar alertas de "Peligro" o "Éxito" automáticamente.

Análisis Multivariable: Implementación de visualización de Funnel de conversión (Visitas -> Leads -> Deals -> Wins) para detectar cuellos de botella.

Contextualización de Datasets: El dashboard permite alternar entre diferentes escenarios (Datasets A, B, C y D), adaptando las recomendaciones de "Foco del día" según la salud de cada negocio.

Arquitectura Limpia: Separación clara entre la lógica de procesamiento de datos y los componentes de presentación.