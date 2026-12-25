import { BrowserRouter } from 'react-router';

import RoutesApp from '@/routes/RoutesApp';
import { MessageHolder } from './components/Form/AppMessage/AppMessage';

const App = () => {
  return (
    <BrowserRouter>
      <MessageHolder />
      <RoutesApp />
    </BrowserRouter>
  );
};

export default App;
