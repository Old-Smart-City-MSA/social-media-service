const axios = require('axios');

async function waitForMediaProcessing(instagramBusinessId, mediaId, accessToken, maxAttempts = 10) {
    let attempt = 0;

    while (attempt < maxAttempts) {
        try {
            console.log(` Checking media status... Attempt ${attempt + 1}/${maxAttempts}`);

            const response = await axios.get(
                `https://graph.facebook.com/v18.0/${mediaId}?fields=status_code&access_token=${accessToken}`
            );

            const status = response.data.status_code;

            if (status === "FINISHED") {
                console.log(" Media is ready!");
                return true;
            }

            if (status === "ERROR") {
                console.log(" Media processing failed.");
                return false;
            }
        } catch (error) {
            console.error("⚠ Error checking media status:", error.message);
        }

        await new Promise((resolve) => setTimeout(resolve, 5000));
        attempt++;
    }

    console.log(" Media processing timed out.");
    return false;
}

module.exports = { waitForMediaProcessing };
