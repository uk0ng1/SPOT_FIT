import { BrowserRouter } from 'react-router-dom';
import { AppRoutes } from './routes/AppRoutes';
import { SpotFitProvider } from './context/SpotFitContext';

function App() {
  return (
    <SpotFitProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </SpotFitProvider>
  );
}

export default App;
