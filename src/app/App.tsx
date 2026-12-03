import { QueryProvider } from './provider/QueryProvider';
import { RouterProvider } from './provider/RouterProvider';
import { ErrorBoundary } from '@/components/ui/ErrorBoundary';
import { AppRoutes } from './routes';

function App() {
  return (
    <ErrorBoundary>
      <QueryProvider>
        <RouterProvider>
          <AppRoutes />
        </RouterProvider>
      </QueryProvider>
    </ErrorBoundary>
  );
}

export default App;