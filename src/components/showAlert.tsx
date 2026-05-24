import { Alert, Platform } from 'react-native';

interface AlertButton {
    text?: string;
    onPress?: () => void;
    style?: 'default' | 'cancel' | 'destructive';
}

interface ShowAlertOptions {
    title: string;
    message?: string;
    buttons?: AlertButton[];
    cancelable?: boolean;
}

/**
 * Cross-platform alert function that falls back to browser alert/confirm on web
 * and uses Alert.alert on native platforms
 */
export const showAlert = (
    title: string,
    message?: string,
    buttons?: AlertButton[],
    options?: { cancelable?: boolean }
): void => {
    if (Platform.OS === 'web') {
        // Web fallback using browser's native alert/confirm
        const messageText = message ? `${title}\n\n${message}` : title;

        if (!buttons || buttons.length === 0) {
            // Simple alert
            window.alert(messageText);
            return;
        }

        if (buttons.length === 1) {
            // Single button - just show alert
            window.alert(messageText);
            if (buttons[0].onPress) {
                buttons[0].onPress();
            }
            return;
        }

        // Multiple buttons - use confirm
        const result = window.confirm(messageText);

        // Find the appropriate button to trigger
        if (result) {
            // User clicked OK/Yes - trigger the non-cancel button
            const confirmButton = buttons.find(btn => btn.style !== 'cancel');
            if (confirmButton?.onPress) {
                confirmButton.onPress();
            }
        } else {
            // User clicked Cancel/No - trigger the cancel button
            const cancelButton = buttons.find(btn => btn.style === 'cancel');
            if (cancelButton?.onPress) {
                cancelButton.onPress();
            }
        }
    } else {
        // Native platforms - use React Native Alert
        Alert.alert(
            title,
            message,
            buttons,
            { cancelable: options?.cancelable ?? true }
        );
    }
};

/**
 * Simple alert with just OK button
 */
export const showSimpleAlert = (title: string, message?: string): void => {
    showAlert(title, message, [{ text: 'OK' }]);
};

/**
 * Confirmation dialog with custom button labels
 */
export const showConfirm = (
    title: string,
    message?: string,
    onConfirm?: () => void,
    onCancel?: () => void,
    confirmText: string = 'OK',
    cancelText: string = 'Cancel'
): void => {
    showAlert(title, message, [
        {
            text: cancelText,
            style: 'cancel',
            onPress: onCancel,
        },
        {
            text: confirmText,
            onPress: onConfirm,
        },
    ]);
};

/**
 * Destructive confirmation dialog (e.g., for delete actions)
 */
export const showDestructiveConfirm = (
    title: string,
    message?: string,
    onConfirm?: () => void,
    onCancel?: () => void,
    confirmText: string = 'Delete',
    cancelText: string = 'Cancel'
): void => {
    showAlert(title, message, [
        {
            text: cancelText,
            style: 'cancel',
            onPress: onCancel,
        },
        {
            text: confirmText,
            style: 'destructive',
            onPress: onConfirm,
        },
    ]);
};

export default showAlert;
