import React from 'react';
import { AppShell } from './components/AppShell';
import { Dashboard } from './components/Dashboard';
import { CreateDelivery } from './components/CreateDelivery';
import { CourierView } from './components/CourierView';
import { DeliveryManagement } from './components/DeliveryManagement';
import { useApp } from './contexts/AppContext';

function App() {
  const { state, actions } = useApp();
  const { currentView } = state.ui;
  const { type: userType } = state.user;

  const renderView = () => {
    switch (currentView) {
      case 'dashboard':
        return <Dashboard userType={userType} onNavigate={actions.setCurrentView} />;
      case 'create-delivery':
        return <CreateDelivery onBack={() => actions.setCurrentView('dashboard')} />;
      case 'courier':
        return <CourierView onBack={() => actions.setCurrentView('dashboard')} />;
      case 'manage-deliveries':
        return <DeliveryManagement onBack={() => actions.setCurrentView('dashboard')} />;
      default:
        return <Dashboard userType={userType} onNavigate={actions.setCurrentView} />;
    }
  };

  return (
    <AppShell 
      currentView={currentView} 
      onNavigate={actions.setCurrentView}
      userType={userType}
      onUserTypeChange={actions.switchUserType}
    >
      {renderView()}
    </AppShell>
  );
}

export default App;
