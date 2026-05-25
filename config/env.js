require('dotenv').config();

const baseUrl = "https://smartcity.serveo.net";

module.exports = {
    PORT: process.env.PORT || 3001,
    BASE_URL: baseUrl,
    FACEBOOK: {
        clientID: process.env.FACEBOOK_CLIENT_ID || "4100741963496964",
        clientSecret: process.env.FACEBOOK_CLIENT_SECRET || "5b40b036dcfe42504dbe0921d13d8263",
        redirectUri: process.env.REDIRECT_URI || `${baseUrl}/auth/facebook/callback`,
    },
    INSTAGRAM: {
        clientID: "770366899251584",
        clientSecret: "990c6e5b094e5b603dba4a552d7c70ef",
        redirectUri: `${baseUrl}/auth/instagram/callback`
    },
    FTP: {
        host: "ftp.djidax.com",
        user: "djidax23@moon.djidax.com",
        password: "537oKj2azFXc",
        port: 21
    },
    GEMINI_API_KEY: "AIzaSyCI8J3GFAEy_b-VyzWYzFowZLY1FECT6yw"
};
