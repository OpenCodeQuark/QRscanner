/**
 * QR Code Type Detector Utility
 * Detects and parses different types of QR code content
 */

/**
 * Detect the type of QR code content and parse it
 * @param {string} value - Raw QR code value
 * @returns {Object} - {type, data, icon}
 */
export function detectQRType(value) {
    if (!value || typeof value !== 'string') {
        return { type: 'text', data: { text: '' }, icon: 'notes' };
    }

    const trimmed = value.trim();

    // Payment QR must be recognized before generic URLs.
    if (/^upi:\/\/pay\?/i.test(trimmed)) {
        return {
            type: 'upi',
            data: { uri: trimmed },
            icon: 'account-balance-wallet',
            action: 'Open UPI App',
        };
    }

    // URL detection
    if (
        /^(https?|ftp):\/\//i.test(trimmed) ||
        /^www\./i.test(trimmed) ||
        /\.(com|org|net|io|co|edu|gov)\b/i.test(trimmed)
    ) {
        return {
            type: 'url',
            data: { url: trimmed },
            icon: 'link',
            action: 'Open',
        };
    }

    // Email detection (mailto:email@example.com or plain email)
    const emailMatch = trimmed.match(/^mailto:(.+)|^([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})$/);
    if (emailMatch) {
        const email = emailMatch[1] || emailMatch[2];
        return {
            type: 'email',
            data: { email },
            icon: 'email',
            action: 'Send Email',
        };
    }

    // Phone number detection (tel: or plain number)
    const phoneMatch = trimmed.match(/^tel:(.+)|^\+?[\d\s\-()]{7,}$/);
    if (phoneMatch) {
        const phone = phoneMatch[1] || trimmed;
        return {
            type: 'phone',
            data: { phone },
            icon: 'phone',
            action: 'Call',
        };
    }

    // SMS detection
    const smsMatch = trimmed.match(/^(sms|smsto):(.+)/i);
    if (smsMatch) {
        const parts = smsMatch[2].split('?');
        return {
            type: 'sms',
            data: {
                phone: parts[0],
                body: parts[1]?.replace('body=', '') || '',
            },
            icon: 'sms',
            action: 'Send SMS',
        };
    }

    // Wi-Fi detection (WIFI:T:WPA;S:NetworkName;P:password;;)
    const wifiMatch = trimmed.match(/^WIFI:T:([^;]+);S:([^;]+);P:([^;]*);([H:true;]*)$/i);
    if (wifiMatch) {
        return {
            type: 'wifi',
            data: {
                security: wifiMatch[1],
                ssid: wifiMatch[2],
                password: wifiMatch[3],
                hidden: wifiMatch[4]?.includes('H:true'),
            },
            icon: 'wifi',
            action: 'Connect',
        };
    }

    // vCard/Contact detection (VCARD or BEGIN:VCARD)
    if (/^(BEGIN:VCARD|VCARD)/i.test(trimmed)) {
        const nameMatch = trimmed.match(/FN:(.+)/i);
        const telMatch = trimmed.match(/TEL.*:(.+)/i);
        const emailMatch = trimmed.match(/EMAIL.*:(.+)/i);

        return {
            type: 'contact',
            data: {
                name: nameMatch?.[1]?.trim() || 'Unknown',
                phone: telMatch?.[1]?.trim(),
                email: emailMatch?.[1]?.trim(),
                raw: trimmed,
            },
            icon: 'person',
            action: 'Add Contact',
        };
    }

    // Calendar event detection (BEGIN:VEVENT)
    if (/^BEGIN:VEVENT/i.test(trimmed)) {
        const summaryMatch = trimmed.match(/SUMMARY:(.+)/i);
        const locationMatch = trimmed.match(/LOCATION:(.+)/i);
        const dtStartMatch = trimmed.match(/DTSTART:(.+)/i);

        return {
            type: 'calendar',
            data: {
                summary: summaryMatch?.[1]?.trim() || 'Event',
                location: locationMatch?.[1]?.trim(),
                dateTime: dtStartMatch?.[1]?.trim(),
                raw: trimmed,
            },
            icon: 'event',
            action: 'Add to Calendar',
        };
    }

    // Geo location (geo:latitude,longitude)
    const geoMatch = trimmed.match(/^geo:([-\d.]+),([-\d.]+)/i);
    if (geoMatch) {
        return {
            type: 'location',
            data: {
                latitude: parseFloat(geoMatch[1]),
                longitude: parseFloat(geoMatch[2]),
            },
            icon: 'location-on',
            action: 'Open Map',
        };
    }

    // Default: Plain text
    return {
        type: 'text',
        data: { text: trimmed },
        icon: 'notes',
        action: 'Copy',
    };
}

/**
 * Get user-friendly label for QR type
 */
export function getTypeLabel(type) {
    const labels = {
        upi: 'UPI Payment',
        url: 'Website Link',
        email: 'Email Address',
        phone: 'Phone Number',
        sms: 'SMS Message',
        wifi: 'Wi-Fi Network',
        contact: 'Contact Card',
        calendar: 'Calendar Event',
        location: 'Location',
        text: 'Plain Text',
    };
    return labels[type] || 'Unknown';
}
