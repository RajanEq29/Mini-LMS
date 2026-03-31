import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import * as Network from 'expo-network';

const OfflineBanner = () => {
    const [isConnected, setIsConnected] = useState(true);

    useEffect(() => {
        const checkNetwork = async () => {
            try {
                const networkState = await Network.getNetworkStateAsync();
                setIsConnected(networkState.isConnected ?? true);
            } catch (e) {
                // Assume connected if it fails to check
            }
        };
        checkNetwork();
        const interval = setInterval(checkNetwork, 5000);
        return () => clearInterval(interval);
    }, []);

    if (isConnected) return null;

    return (
        <View style={styles.banner}>
            <Text style={styles.text}>No Internet Connection. You are viewing offline content.</Text>
        </View>
    );
};

const styles = StyleSheet.create({
    banner: {
        backgroundColor: '#ff4444',
        padding: 10,
        alignItems: 'center',
        justifyContent: 'center',
        paddingTop: Platform.OS === 'ios' ? 40 : 10,
    },
    text: {
        color: 'white',
        fontWeight: 'bold',
        fontSize: 14,
    }
});

export default OfflineBanner;
