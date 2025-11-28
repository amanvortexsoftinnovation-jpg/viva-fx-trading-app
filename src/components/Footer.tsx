import { ImageWithFallback } from './figma/ImageWithFallback';

export function Footer() {
  return (
    <footer className="bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800 py-6 mt-12">
      <div className="w-full mx-auto px-4">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <ImageWithFallback
              src="https://vortexsoftinnovations.in/wp-content/uploads/2025/04/376adad4-7c14-4a35-8b29-590ff3c1e979.png"
              alt="Vortexsoft Innovations"
              className="h-8 w-auto object-contain dark:brightness-0 dark:invert"
            />
            <div className="text-sm text-gray-600 dark:text-gray-400">
              <p className="font-semibold text-gray-900 dark:text-white">VIVA fx trading</p>
              <p>Powered by Vortexsoft Innovations</p>
            </div>
          </div>

          <div className="flex items-center gap-6 text-xs text-gray-500 dark:text-gray-400">
            <div className="text-center">
              <p className="font-semibold text-gray-900 dark:text-white">100% Pip-Consistent</p>
              <p>0.1% Position Value Rule</p>
            </div>
            <div className="h-8 w-px bg-gray-200 dark:bg-gray-700"></div>
            <div className="text-center">
              <p className="font-semibold text-gray-900 dark:text-white">Advanced Risk Control</p>
              <p>Multi-Layer Protection</p>
            </div>
            <div className="h-8 w-px bg-gray-200 dark:bg-gray-700"></div>
            <div className="text-center">
              <p className="font-semibold text-gray-900 dark:text-white">Professional Platform</p>
              <p>Enterprise-Grade Trading</p>
            </div>
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700 text-center text-xs text-gray-500 dark:text-gray-400">
          <p>© 2024 Vortexsoft Innovations. All rights reserved. | Trading involves risk. Past performance does not guarantee future results.</p>
        </div>
      </div>
    </footer>
  );
}
