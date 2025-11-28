# VIVA FX Trading App

A professional forex trading platform powered by Vortexsoft Innovations.

## Features

- Real-time trading terminal with live price updates
- Advanced risk management system
- Pip-based analytics and tracking
- Professional candlestick charts
- Multi-asset support (Forex, Metals, Crypto, Indices)
- Dark mode support

## Tech Stack

- **React 18** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool
- **TailwindCSS** - Styling
- **Recharts** - Charts and visualizations
- **Radix UI** - Accessible components
- **Motion** - Animations

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

```bash
# Navigate to the project directory
cd VivaFxTradingApp-main

# Install dependencies
npm install

# Start development server
npm run dev
```

The app will be available at `http://localhost:3000`

## Deployment

### Deploy to Vercel

1. **Install Vercel CLI** (optional):
   ```bash
   npm i -g vercel
   ```

2. **Deploy via Vercel Dashboard** (recommended):
   - Push your code to GitHub
   - Go to [vercel.com](https://vercel.com)
   - Click "New Project"
   - Import your GitHub repository
   - Vercel will auto-detect Vite configuration
   - Click "Deploy"

3. **Deploy via CLI**:
   ```bash
   vercel
   ```

### Build for Production

```bash
npm run build
```

The production build will be in the `build` directory.

## Project Structure

```
src/
├── components/       # React components
├── lib/             # Utilities and helpers
├── App.tsx          # Main app component
├── main.tsx         # Entry point
└── index.css        # Global styles
```

## License

© 2024 Vortexsoft Innovations. All rights reserved.

## Disclaimer

Trading involves risk. Past performance does not guarantee future results.