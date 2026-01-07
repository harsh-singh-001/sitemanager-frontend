# SITEMANAGER Frontend

React + TypeScript + Tailwind CSS frontend for the Construction Management System.

## 🚀 Quick Start

### Install Dependencies
```bash
npm install
```

### Run Development Server
```bash
npm run dev
```

The app will be available at http://localhost:5173

### Build for Production
```bash
npm run build
```

## 🛠️ Tech Stack

- **React 18** - UI library
- **TypeScript** - Type safety
- **Vite** - Build tool & dev server
- **Tailwind CSS** - Utility-first CSS
- **React Router** - Client-side routing
- **Axios** - HTTP client
- **React Hook Form** - Form handling
- **Lucide React** - Icons

## 📁 Project Structure

```
frontend/
├── src/
│   ├── components/        # Reusable UI components
│   │   ├── Layout.tsx     # Main layout with nav
│   │   ├── ProjectForm.tsx
│   │   ├── ExpenseForm.tsx
│   │   └── MaterialForm.tsx
│   ├── pages/            # Page components
│   │   ├── Dashboard.tsx  # Dashboard with summary
│   │   ├── Projects.tsx   # Project management
│   │   ├── Expenses.tsx   # Expense tracking
│   │   ├── Materials.tsx  # Material inward
│   │   └── Reports.tsx    # Reports (coming soon)
│   ├── services/         # API service layer
│   │   ├── api.ts        # Axios instance
│   │   ├── projectService.ts
│   │   ├── expenseService.ts
│   │   ├── materialService.ts
│   │   └── dashboardService.ts
│   ├── types/            # TypeScript type definitions
│   │   └── index.ts
│   ├── App.tsx           # Main app component
│   ├── main.tsx          # App entry point
│   └── index.css         # Global styles
├── public/               # Static assets
├── index.html            # HTML template
├── vite.config.ts        # Vite configuration
├── tailwind.config.js    # Tailwind configuration
├── tsconfig.json         # TypeScript configuration
└── package.json          # Dependencies
```

## 🎨 Features

### Dashboard
- Today's expense summary
- Material deliveries count
- Workers present
- Quick action buttons

### Projects
- View all projects
- Filter by status (Active, Completed, On Hold)
- Create new projects
- View budget details

### Expenses
- Record expenses by category
- Filter by project
- View payment details
- Track payment modes

### Materials
- Record material deliveries
- Auto-calculate total amount
- Track payments & pending balance
- Filter by project

## 🔧 Configuration

### API URL
The frontend connects to the backend at `http://127.0.0.1:8000` by default.

To change this, create a `.env` file:
```
VITE_API_URL=http://your-backend-url:8000
```

### Proxy
Vite is configured to proxy `/api` requests to the backend server. See `vite.config.ts`.

## 📱 Mobile-First Design

The UI is optimized for mobile devices:
- Bottom navigation on mobile
- Sidebar navigation on desktop
- Large touch-friendly buttons
- Responsive layouts
- Form optimized for quick entry

## 🎯 TypeScript Types

All API types are defined in `src/types/index.ts` matching the backend Pydantic schemas:
- `Project`, `ProjectCreate`
- `Expense`, `ExpenseCreate`
- `Material`, `MaterialCreate`
- `DashboardSummary`
- Summary types for reports

## 🔌 API Integration

All API calls go through service files in `src/services/`:

```typescript
// Example usage
import { projectService } from './services/projectService'

const projects = await projectService.getAll()
const project = await projectService.create({
  name: 'New Project',
  location: 'Patna',
  budget: 50000000,
})
```

## 🎨 Styling

### Tailwind Utilities
Custom utility classes are defined in `index.css`:
- `.btn` - Button base styles
- `.btn-primary` - Primary button
- `.btn-secondary` - Secondary button
- `.card` - Card container
- `.input` - Form input
- `.label` - Form label

### Theme Colors
Primary color palette defined in `tailwind.config.js`:
- `primary-50` to `primary-900` - Blue shades
- Customizable for brand colors

## 🚧 TODO

- [ ] Add photo upload for receipts
- [ ] Implement reports page with charts
- [ ] Add authentication
- [ ] Add offline mode (PWA)
- [ ] Add search functionality
- [ ] Add date range filters
- [ ] Add export to Excel/PDF
- [ ] Add Hindi language support

## 📝 Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## 🐛 Troubleshooting

### Backend Connection Error
Make sure the backend server is running at `http://127.0.0.1:8000`

### Port Already in Use
Change the port in `vite.config.ts`:
```typescript
server: {
  port: 3000, // Change to your desired port
}
```

## 📄 License

Proprietary - All rights reserved
