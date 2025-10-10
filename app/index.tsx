import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import * as Battery from 'expo-battery';

interface BatteryInfo {
  level: number | null;
  state: Battery.BatteryState | null;
}

export default function App() {
  const [batteryInfo, setBatteryInfo] = useState<BatteryInfo>({ level: null, state: null });
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Mapeia o estado da bateria (enum) para um texto legível
  const getBatteryStateText = (state: Battery.BatteryState | null): string => {
    if (state === null) {
      return 'Status Desconhecido';
    }

    switch (state) {
      case Battery.BatteryState.CHARGING:
        return '⚡Carregando';
      case Battery.BatteryState.FULL:
        return '✅Carga Total';
      default:
        return '❌Descarregando';
    }
  };

  // Define a cor do nível da bateria com base na porcentagem
  const getBatteryLevelColor = (level: number | null) => {
    if (level === null) return '#333';
    if (level <= 0.20) return '#e53935'; // Vermelho para bateria fraca
    if (level <= 0.50) return '#ffb300'; // Amarelo para nível médio
    return '#4caf50'; // Verde para nível alto
  };

  // Função para buscar o nível e o estado da bateria
  const getBatteryStatus = async () => {
    try {
      const level = await Battery.getBatteryLevelAsync();
      const state = await Battery.getBatteryStateAsync();
      setBatteryInfo({ level, state });
    } catch (error) {
      console.error("Erro ao buscar informações da bateria:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    getBatteryStatus();

    // Adiciona listeners para atualizar as informações em tempo real
    const levelListener = Battery.addBatteryLevelListener(({ batteryLevel }) => {
      setBatteryInfo(prevInfo => ({ ...prevInfo, level: batteryLevel }));
    });

    const stateListener = Battery.addBatteryStateListener(({ batteryState }) => {
      setBatteryInfo(prevInfo => ({ ...prevInfo, state: batteryState }));
    });

    // Função de limpeza para remover os listeners ao desmontar o componente
    return () => {
      levelListener.remove();
      stateListener.remove();
    };
  }, []);

  const { level, state } = batteryInfo;

  if (isLoading) {
    return (
      <View style={styles.container}>
        <Text style={styles.loadingText}>Carregando informações da bateria...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Nível da Bateria</Text>
      <Text
        style={[
          styles.batteryLevel,
          { color: getBatteryLevelColor(level) }
        ]}
      >
        {level !== null ? `${(level * 100).toFixed(0)}%` : '...'}
      </Text>
      
      <View style={styles.infoContainer}>
        <Text style={styles.infoText}>Status da Bateria:</Text>
        <Text style={styles.infoValue}>{getBatteryStateText(state)}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f0f0f0',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  loadingText: {
    fontSize: 18,
    color: '#666',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#333',
  },
  batteryLevel: {
    fontSize: 72,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  infoContainer: {
    marginTop: 20,
    alignItems: 'center',
  },
  infoText: {
    fontSize: 18,
    color: '#555',
  },
  infoValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2196f3',
  },
});

/* */