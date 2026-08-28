import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { DisasterModeState } from '../types/index.js';
import { api } from '../api/client.js';

interface DisasterContextType {
  disasterState: DisasterModeState;
  isDisasterMode: boolean;
  toggleDisasterMode: (activate: boolean, severity?: DisasterModeState['severityLevel']) => Promise<void>;
  refreshDisasterState: () => Promise<void>;
  isLoading: boolean;
}

const DEFAULT_DISASTER_STATE: DisasterModeState = {
  isActivated: false,
  declaredBy: 'North Eastern Council & State Disaster Management Authority',
  declarationTimestamp: null,
  severityLevel: 'LEVEL 2: DISTRICT EMERGENCY',
  affectedDistricts: [
    'Kalimpong (Sikkim Border)',
    'East Sikkim (Gangtok)',
    'East Jaintia Hills (Meghalaya)',
    'Cachar (Barak Valley, Assam)',
    'Golaghat (Kaziranga Basin, Assam)',
    'Kohima (Nagaland)',
    'Jiribam (Manipur)'
  ],
  emergencyGreenCorridors: [
    'Guwahati - Nagaon - Lumding - Haflong - Silchar Bypass (NH-27/54)',
    'Siliguri - Gorubathan - Lava - Pedong Bypass (Gangtok Access)',
    'Silchar - Jiribam - Noney - Imphal Lifeline (NH-37)'
  ],
  blockedCorridorsCount: 1,
  activeIncidentsCount: 4,
  criticalSupplyDeliveriesInTransit: 2,
  isolatedReliefCampsCount: 2,
  situationBrief: 'Monsoon weather system causing active landslides on NH-10 (Sikkim) and NH-6 (Sonapur pass). Emergency protocols active for medical oxygen and drug convoys.'
};

const DisasterContext = createContext<DisasterContextType | undefined>(undefined);

export const DisasterProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [disasterState, setDisasterState] = useState<DisasterModeState>(DEFAULT_DISASTER_STATE);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const refreshDisasterState = useCallback(async () => {
    try {
      const state = await api.getDisasterStatus();
      if (state) {
        setDisasterState(state);
      }
    } catch (err) {
      console.warn('Could not fetch disaster status from API:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshDisasterState();
    const interval = setInterval(refreshDisasterState, 10000);
    return () => clearInterval(interval);
  }, [refreshDisasterState]);

  const toggleDisasterMode = async (activate: boolean, severity?: DisasterModeState['severityLevel']) => {
    try {
      const updated = await api.toggleDisasterMode(activate, 'Principal Disaster Logistics Commissioner', severity);
      setDisasterState(updated);
    } catch (err) {
      console.error('Failed to toggle disaster mode:', err);
      setDisasterState(prev => ({
        ...prev,
        isActivated: activate,
        declarationTimestamp: activate ? new Date().toISOString() : null,
        severityLevel: severity || prev.severityLevel
      }));
    }
  };

  return (
    <DisasterContext.Provider value={{
      disasterState,
      isDisasterMode: disasterState.isActivated,
      toggleDisasterMode,
      refreshDisasterState,
      isLoading
    }}>
      {children}
    </DisasterContext.Provider>
  );
};

export const useDisaster = () => {
  const ctx = useContext(DisasterContext);
  if (!ctx) throw new Error('useDisaster must be used within a DisasterProvider');
  return ctx;
};
