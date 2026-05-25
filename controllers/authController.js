const axios = require('axios');
const qs = require("querystring");
const config = require('../config/env');

exports.facebookCallback = async (req, res) => {
    console.log("🔹 [GET] /auth/facebook/callback : début de la route");
    console.log("🔹 [GET] /auth/facebook/callback : query reçu ->", req.query);

    try {
        const { code } = req.query;

        if (!code) {
            console.log("[GET] /auth/facebook/callback : Aucun code reçu");
            return res.redirect(`myapp://auth?error=Aucun code reçu`);
        }

        console.log("[GET] /auth/facebook/callback : Tentative d'échange du code pour un token");
        const tokenResponse = await axios.get(
            `https://graph.facebook.com/v22.0/oauth/access_token?` +
            `client_id=${config.FACEBOOK.clientID}&` +
            `client_secret=${config.FACEBOOK.clientSecret}&` +
            `code=${code}&` +
            `redirect_uri=${config.FACEBOOK.redirectUri}`
        );

        const accessToken = tokenResponse.data.access_token;
        console.log(" [GET] /auth/facebook/callback : Access token reçu ->", accessToken);

        console.log(" [GET] /auth/facebook/callback : Redirection vers myapp://auth avec le token", accessToken);
        res.redirect(`myapp://auth?token=${accessToken}`);
    } catch (error) {
        console.error(" [GET] /auth/facebook/callback : Erreur attrapée ->", error.message);
        const errorMessage = encodeURIComponent(error.response?.data?.error?.message || error.message);
        res.redirect(`myapp://auth?error=${errorMessage}`);
    }
};

exports.instagramAuth = (req, res) => {
    const authUrl = `https://api.instagram.com/oauth/authorize?client_id=${config.INSTAGRAM.clientID}&redirect_uri=${config.INSTAGRAM.redirectUri}&scope=instagram_business_basic,instagram_business_content_publish,instagram_business_manage_messages,instagram_business_manage_comments&response_type=code`;
    res.redirect(authUrl);
};

exports.instagramCallback = async (req, res) => {
    try {
        const { code } = req.query;
        console.log("🔹 [GET] /auth/instagram/callback : Code reçu ->", code);

        // Exchange Code for Short-lived Access Token
        const tokenUrl = "https://api.instagram.com/oauth/access_token";
        const tokenResponse = await axios.post(
            tokenUrl,
            qs.stringify({
                client_id: config.INSTAGRAM.clientID,
                client_secret: config.INSTAGRAM.clientSecret,
                grant_type: "authorization_code",
                redirect_uri: config.INSTAGRAM.redirectUri,
                code: code,
            }),
            { headers: { "Content-Type": "application/x-www-form-urlencoded" } }
        );

        const { access_token, user_id } = tokenResponse.data;

        // Exchange Short-lived Token for Long-lived Token
        const longLivedTokenResponse = await axios.get(
            `https://graph.instagram.com/access_token`,
            {
                params: {
                    grant_type: "ig_exchange_token",
                    client_secret: config.INSTAGRAM.clientSecret,
                    access_token: access_token,
                },
            }
        );

        const longLivedAccessToken = longLivedTokenResponse.data.access_token;
        console.log("Long-lived Access Token: ", longLivedAccessToken);

        res.redirect(`myapp://auth?token=${longLivedAccessToken}`);
    } catch (error) {
        console.error("Error in Instagram Authentication: ", error.response?.data || error);
        res.status(500).json({ error: error.response?.data || "Erreur Instagram Auth" });
    }
};
