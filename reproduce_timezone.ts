
function getTimeZoneInfo(timezone?: string) {
    const now = new Date();
    console.log(`Testing timezone: ${timezone}`);
    console.log(`Current UTC time: ${now.toISOString()}`);

    let targetTimeZone = timezone;
    if (timezone && timezone.startsWith("UTC")) {
        const offsetMatch = timezone.match(/UTC([+-]\d{2}):(\d{2})/);
        if (offsetMatch) {
            const sign = offsetMatch[1][0];
            const hours = parseInt(offsetMatch[1].substring(1), 10);
            const minutes = parseInt(offsetMatch[2], 10);
            let totalOffsetHours = hours + (minutes / 60);

            if (sign === '+') {
                totalOffsetHours = -totalOffsetHours;
            }

            if (Number.isInteger(totalOffsetHours)) {
                const signStr = totalOffsetHours >= 0 ? '+' : '';
                targetTimeZone = `Etc/GMT${signStr}${totalOffsetHours}`;
                console.log(`Converted to integer offset: ${targetTimeZone}`);
            } else {
                targetTimeZone = "UTC";
                console.log(`Non-integer offset, fallback to UTC`);
            }
        } else {
            targetTimeZone = "UTC";
        }
    }

    if (targetTimeZone) {
        try {
            const localTime = new Intl.DateTimeFormat('en-US', {
                timeZone: targetTimeZone,
                hour: '2-digit',
                minute: '2-digit',
                hour12: true
            }).format(now);
            console.log(`Resulting time: ${localTime}`);
        } catch (error) {
            console.error("Timezone error:", error);
        }
    }
}

getTimeZoneInfo("UTC+05:30"); // Sri Lanka
getTimeZoneInfo("UTC-05:00"); // New York approx
