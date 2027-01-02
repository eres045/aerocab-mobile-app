import { useState } from 'react';
import { useRiderAuth } from './context/RiderAuthContext';
import { LoginScreen } from './features/auth/LoginScreen';
import { MapBookingScreen } from './features/booking/MapBookingScreen';
import { HistoryScreen } from './features/history/HistoryScreen';
import { HomeScreen } from './features/home/HomeScreen';
import { OnboardingScreen } from './features/onboarding/OnboardingScreen';
import { ProfileScreen } from './features/profile/ProfileScreen';
import { RideDetailScreen } from './features/ride/RideDetailScreen';
import { SplashScreen } from './features/splash/SplashScreen';
import { AppScreen, RideRecord, VehicleType } from './types/app';

export default function App() {
  const { user } = useRiderAuth();
  const [screen, setScreen] = useState<AppScreen>('splash');
  const [selectedVehicle, setSelectedVehicle] = useState<VehicleType>('Cab');
  const [activeRide, setActiveRide] = useState<RideRecord | null>(null);

  return (
    <div className="flex h-screen w-full items-center justify-center overflow-hidden bg-[#0d1016] sm:p-4">
      <div className="phone-shell relative overflow-hidden bg-black">
        {screen === 'splash' && (
          <SplashScreen onComplete={() => setScreen(user ? 'home' : 'onboarding')} />
        )}
        {screen === 'onboarding' && (
          <OnboardingScreen onStart={() => setScreen(user ? 'home' : 'login')} />
        )}
        {screen === 'login' && (
          <LoginScreen
            onBack={() => setScreen('onboarding')}
            onSuccess={() => setScreen('home')}
          />
        )}
        {screen === 'home' && (
          <HomeScreen
            onSelectVehicle={(t) => {
              setSelectedVehicle(t);
              setScreen('map-booking');
            }}
            onNavigate={(tab) => setScreen(tab)}
            onOpenLogin={() => setScreen('login')}
          />
        )}
        {screen === 'profile' && (
          <ProfileScreen
            onNavigate={(tab) => setScreen(tab)}
            onOpenLogin={() => setScreen('login')}
            onBookPreset={() => setScreen('map-booking')}
          />
        )}
        {screen === 'map-booking' && (
          <MapBookingScreen
            initialVehicle={selectedVehicle}
            onBack={() => setScreen('home')}
            onRequireLogin={() => setScreen('login')}
            onRideCreated={(ride) => {
              setActiveRide(ride);
              setScreen('ride-detail');
            }}
          />
        )}
        {screen === 'ride-detail' && activeRide && (
          <RideDetailScreen
            ride={activeRide}
            onBack={() => setScreen('home')}
            onUpdated={setActiveRide}
          />
        )}
        {screen === 'history' && (
          <HistoryScreen
            onNavigate={(tab) => setScreen(tab)}
            onSelectRide={(ride) => {
              setActiveRide(ride);
              setScreen('ride-detail');
            }}
          />
        )}
      </div>
    </div>
  );
}
