import {ConsentProvider} from './context/ConsentContext';
import {OrderModalProvider} from './context/OrderModalContext';
import {ThemeProvider} from './context/ThemeContext';
import {AppRoutes} from './routes';

export default function App() {
  return (
    <ThemeProvider>
      <ConsentProvider>
        <OrderModalProvider>
          <AppRoutes />
        </OrderModalProvider>
      </ConsentProvider>
    </ThemeProvider>
  );
}
