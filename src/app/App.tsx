import { RouterProvider } from 'react-router';
import { DataProvider } from './context/DataContext';
import { AppProviders } from './providers/AppProviders';
import { router } from './routes';

export default function App() {
  return (
    <AppProviders>
      <DataProvider>
        <RouterProvider router={router} />
      </DataProvider>
    </AppProviders>
  );
}
