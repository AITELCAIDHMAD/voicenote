import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Linking,
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { useGlobalStore } from './zustend';

import Purchases, { PurchasesOffering, PurchasesPackage } from 'react-native-purchases';

const TERMS_URL = 'https://voiceNote.lafloryal.com/terms';
const PRIVACY_URL = 'https://voiceNote.lafloryal.com/privacy';

export default function Paywall({ onClose = () => { } }) {
    const [offerings, setOfferings] = useState<PurchasesOffering | undefined>(undefined);
    const [loading, setLoading] = useState(false);
    const [restoring, setRestoring] = useState(false);
    const [activeEntitlement, setActiveEntitlement] = useState(false);

    const setHasActivePlan = useGlobalStore((state) => state.setHasActivePlan);
    const hasActivePlan = useGlobalStore((state) => state.hasActivePlan);

    useEffect(() => {
        loadOfferings();
        checkStatus();
    }, []);

    // -----------------------------
    // Load RevenueCat products
    // -----------------------------
    const loadOfferings = async () => {
        try {
            const res = await Purchases.getOfferings();
            setOfferings(res?.current as PurchasesOffering | undefined);
        } catch (e) {
            console.log('Offerings error:', e);
        }
    };

    // -----------------------------
    // Check subscription status
    // -----------------------------
    const checkStatus = async () => {
        try {
            const info = await Purchases.getCustomerInfo();
            const isPro = info.entitlements.active['VoiceNote Pro'];
            if (isPro) {
                // If user has active subscription, update global store and close modal
                setHasActivePlan(true);
                onClose();
                Alert.alert('Already Premium', 'You already have an active premium subscription.');
            }
            setActiveEntitlement(!!isPro);
        } catch (e) {
            console.log('Status error:', e);
        }
    };

    // -----------------------------
    // Purchase
    // -----------------------------
    const buyPackage = async (pkg: PurchasesPackage) => {
        try {
            setLoading(true);

            const purchase = await Purchases.purchasePackage(pkg);

            const isPro = purchase.customerInfo.entitlements.active['VoiceNote Pro'];
            setActiveEntitlement(!!isPro);

            setHasActivePlan(true);


            // Always show success message and close modal
            Alert.alert('Success', 'Premium Activated. You can now access all features.');
            onClose();

        } catch (e) {
            // if cancelled, do nothing ("should not show anything")
            if ((e as any).userCancelled) {
                Alert.alert('Purchase cancelled', 'You can try again');
            } else {
                Alert.alert('Error', (e as any).message || 'Purchase failed');
            }
        } finally {
            setLoading(false);
        }
    };

    // -----------------------------
    // Restore purchases
    // -----------------------------
    const restore = async () => {
        try {
            setRestoring(true);

            const info = await Purchases.restorePurchases();
            const isPro = info.entitlements.active['VoiceNote Pro'];

            setActiveEntitlement(!!isPro);

            if (isPro) {
                setHasActivePlan(true);
                Alert.alert('Restored', 'Premium is active on this device');
                onClose();
            } else {
                Alert.alert('No Active Purchase', 'Nothing to restore');
            }
        } catch (e) {
            Alert.alert('Error', 'Restore failed');
        } finally {
            setRestoring(false);
        }
    };






    const openLink = (url: string) => Linking.openURL(url);


    const formatTitle = (title: string) => {
        if (title === 'voiceNote_monthly') {
            return 'Monthly Plan';
        } else if (title === 'voiceNote_yearly') {
            return 'Yearly Plan';
        } else {
            return title;
        }
    };

    return (
        <Modal transparent animationType="fade" visible={true}>
            <View style={styles.backdrop}>
                <View style={styles.container}>
                    <ScrollView>

                        <Text style={styles.title}>One Time Payment</Text>
                        <Text style={styles.subtitle}>
                            Get lifetime access to Voice Note for a one time payment.
                        </Text>

                        {offerings?.availablePackages?.map((pkg: PurchasesPackage) => (
                            <TouchableOpacity
                                key={pkg.identifier}
                                style={styles.card}
                                onPress={() => buyPackage(pkg)}
                                disabled={loading}
                            >
                                <View>
                                    <Text style={styles.planTitle}>
                                        {formatTitle(pkg.product.title)}
                                    </Text>

                                    <Text style={styles.price}>
                                        {pkg.product.priceString}
                                    </Text>


                                </View>

                                {loading && <ActivityIndicator />}
                            </TouchableOpacity>
                        ))}

                        {/* Restore */}
                        <TouchableOpacity
                            style={styles.restore}
                            onPress={restore}
                            disabled={restoring}
                        >
                            <Text style={styles.restoreText}>
                                {restoring ? 'Restoring...' : 'Restore Purchase'}
                            </Text>
                        </TouchableOpacity>

                        {/* Legal */}
                        <Text style={styles.legal}>
                            One time payment. No auto-renewal.
                        </Text>

                        <View style={styles.links}>
                            <Text onPress={() => openLink(TERMS_URL)} style={styles.link}>
                                Terms
                            </Text>
                            <Text> | </Text>
                            <Text onPress={() => openLink(PRIVACY_URL)} style={styles.link}>
                                Privacy
                            </Text>
                        </View>

                        {/* Close */}
                        <TouchableOpacity onPress={onClose}>
                            <Text style={styles.close}>Not Now</Text>
                        </TouchableOpacity>

                    </ScrollView>
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    backdrop: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.6)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    container: {
        backgroundColor: '#f8f9fa',
        width: '90%',
        maxWidth: 400,
        borderRadius: 20,
        padding: 20,
        paddingHorizontal: 25,
        maxHeight: 600,
        elevation: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.10,
        shadowRadius: 8,
    },
    title: {
        fontSize: 22,
        fontWeight: 'bold',
        textAlign: 'center',
    },
    subtitle: {
        textAlign: 'center',
        marginVertical: 10,
        color: '#666',
    },
    card: {
        padding: 18,
        borderRadius: 16,
        backgroundColor: '#fff',
        marginVertical: 10,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        elevation: 3,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.10,
        borderWidth: 1,
        borderColor: '#ececec',
    },
    planTitle: {
        fontWeight: '600',
    },
    price: {
        marginTop: 4,
        fontSize: 16,
    },
    trial: {
        color: 'green',
        marginTop: 4,
        fontSize: 12,
    },
    restore: {
        marginTop: 15,
        padding: 10,
        backgroundColor: '#eee',
        borderRadius: 10,
        alignItems: 'center',
    },
    restoreText: {
        color: '#333',
    },
    legal: {
        marginTop: 10,
        fontSize: 11,
        textAlign: 'center',
        color: '#777',
    },
    links: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginTop: 10,
    },
    link: {
        color: '#2a6',
    },
    close: {
        textAlign: 'center',
        marginTop: 15,
        color: '#999',
    },
});