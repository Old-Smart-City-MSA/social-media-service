const axios = require('axios');

exports.getPages = async (req, res) => {
    console.log("🔹 [GET] /api/pages : début de la route");
    console.log("🔹 [GET] /api/pages : query reçu ->", req.query);

    try {
        const { accessToken } = req.query;

        if (!accessToken) {
            console.log("[GET] /api/pages : Aucun token reçu");
            return res.status(400).json({ error: 'Token manquant' });
        }

        const response = await axios.get(
            `https://graph.facebook.com/v22.0/me/accounts?access_token=${accessToken}`
        );

        console.log("[GET] /api/pages : Réponse de l'API Facebook ->", response.data);
        res.json(response.data);
    } catch (error) {
        console.error("[GET] /api/pages : Erreur lors de la récupération des pages ->", error.message);
        res.status(500).json({
            error: error.response?.data?.error?.message || 'Erreur serveur'
        });
    }
};

exports.postToPage = async (req, res) => {
    try {
        const { pageId } = req.params;
        const { message, mediaUrl, accessToken } = req.body;

        if (!message || !accessToken) {
            return res.status(400).json({ error: 'Paramètres manquants' });
        }

        let attachmentPayload = {};

        if (mediaUrl) {
            console.log("🔹 Upload via URL :", mediaUrl);

            const photoResponse = await axios.post(
                `https://graph.facebook.com/v22.0/${pageId}/photos`,
                new URLSearchParams({
                    url: mediaUrl,
                    published: false,
                    access_token: accessToken
                }).toString(),
                {
                    headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
                }
            );

            await new Promise(resolve => setTimeout(resolve, 2000));
            attachmentPayload = { attached_media: JSON.stringify([{ media_fbid: photoResponse.data.id }]) };
        }

        const postResponse = await axios.post(
            `https://graph.facebook.com/v22.0/${pageId}/feed`,
            new URLSearchParams({
                message,
                ...attachmentPayload,
                access_token: accessToken
            }).toString(),
            {
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
            }
        );

        res.json(postResponse.data);
    } catch (error) {
        console.error('Erreur détaillée:', error.response?.data || error.message);
        res.status(500).json({
            error: error.response?.data?.error?.message || 'Erreur de publication'
        });
    }
};

exports.getPagePosts = async (req, res) => {
    console.log("🔹 [GET] /api/pages/:pageId/posts : début de la route");
    console.log("🔹 [GET] /api/pages/:pageId/posts : query reçu ->", req.query);

    try {
        const { pageId } = req.params;
        const { accessToken } = req.query;

        if (!accessToken) {
            console.log(" [GET] /api/pages/:pageId/posts : Aucun token reçu");
            return res.status(400).json({ error: 'Token manquant' });
        }

        console.log(" [GET] /api/pages/:pageId/posts : Récupération des publications pour la page ->", pageId);

        const postsResponse = await axios.get(
            `https://graph.facebook.com/v22.0/${pageId}/feed`,
            {
                params: {
                    access_token: accessToken,
                    fields: `id,message,attachments,created_time,
                   reactions.summary(total_count),
                   comments.limit(5){message,from{name,id},created_time},permalink_url`,
                }
            }
        );

        res.json(postsResponse.data);
    } catch (error) {
        console.error(" [GET] /api/pages/:pageId/posts : Erreur lors de la récupération des publications ->", error.message);
        res.status(500).json({
            error: error.response?.data?.error?.message || 'Erreur serveur'
        });
    }
};

exports.getPageInsights = async (req, res) => {
    console.log("🔹 [GET] /api/pages/:pageId/insights : début de la route");
    console.log("🔹 Query reçu ->", req.query);

    try {
        const { pageId } = req.params;
        const { accessToken, period = 'day' } = req.query;

        if (!accessToken) {
            console.log(" Aucun token reçu");
            return res.status(400).json({ error: 'Token manquant' });
        }

        console.log(`🔹 Récupération des insights de ${pageId} pour la période: ${period}`);

        const insightsResponse = await axios.get(
            `https://graph.facebook.com/v22.0/${pageId}/insights`,
            {
                params: {
                    metric: `
            page_impressions,
            page_fans,
            page_views_total,
            page_daily_follows,
            page_video_views,
            page_post_engagements,
            page_posts_impressions,
            page_video_view_time,
            page_fan_adds,
            page_fan_removes,
            page_fans_city,
            page_total_actions,
            page_daily_follows_unique,
            page_follows,
            post_clicks,
            post_reactions_like_total,
            post_reactions_love_total,
            post_reactions_wow_total, 
            post_reactions_haha_total,
            post_reactions_sorry_total,
            post_reactions_anger_total,
            page_fans_country,
          `.replace(/\s+/g, ''),
                    period: period,
                    access_token: accessToken,
                },
            }
        );
        console.log("🔹 Réponse API Facebook ->", insightsResponse.data);
        res.json(insightsResponse.data);
    } catch (error) {
        console.error(" Erreur lors de la récupération des insights ->", error.message);
        res.status(500).json({
            error: error.response?.data?.error?.message || 'Erreur serveur'
        });
    }
};

exports.getPostInsights = async (req, res) => {
    const { postId } = req.params;
    const { accessToken } = req.query;

    if (!postId || !accessToken) {
        return res.status(400).json({ error: "Post ID and Access Token are required!" });
    }

    try {
        const response = await axios.get(`https://graph.facebook.com/v18.0/${postId}/insights`, {
            params: {
                metric: "post_impressions,post_clicks,post_reactions_like_total,post_video_views",
                access_token: accessToken
            }
        });

        res.json(response.data);
    } catch (error) {
        console.error(" Error fetching post insights:", error.response?.data || error.message);
        res.status(500).json({ error: "Failed to fetch post insights", details: error.message });
    }
};

exports.postStory = async (req, res) => {
    console.log("🔹 [POST] /api/pages/:pageId/story : Début de la route");

    try {
        const { pageId } = req.params;
        const { imageUrl, accessToken } = req.body;

        if (!imageUrl || !accessToken) {
            console.log(" Paramètres manquants");
            return res.status(400).json({ error: "L'URL de l'image et accessToken sont requis" });
        }

        console.log(`🔹 Étape 1: Upload de l'image pour la page ${pageId} : ${imageUrl}`);

        const uploadResponse = await axios.post(
            `https://graph.facebook.com/v22.0/${pageId}/photos`,
            new URLSearchParams({
                url: imageUrl,
                published: false,
                access_token: accessToken
            }).toString(),
            {
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                }
            }
        );

        const photoId = uploadResponse.data.id;
        console.log("  Étape 1: Image uploadée avec succès - ID :", photoId);

        await new Promise(resolve => setTimeout(resolve, 2000));

        console.log("Étape 2: Publication de la story avec l'ID de la photo...");

        const storyResponse = await axios.post(
            `https://graph.facebook.com/v22.0/${pageId}/photo_stories`,
            new URLSearchParams({
                photo_id: photoId,
                access_token: accessToken
            }).toString(),
            {
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                }
            }
        );

        console.log(" Étape 3: Story publiée avec succès", storyResponse.data);

        res.json({
            success: true,
            story_id: storyResponse.data.post_id,
            photo_id: photoId
        });

    } catch (error) {
        console.error(" Erreur lors de l'upload ou de la publication de la story ->", error.response?.data || error.message);
        res.status(500).json({ error: error.response?.data?.error?.message || 'Erreur de publication de la story' });
    }
};

exports.schedulePost = async (req, res) => {
    console.log("🔹 [POST] /api/pages/:pageId/scheduled_post : Début de la route");

    try {
        const { pageId } = req.params;
        const { message, mediaUrl, scheduledTime, accessToken } = req.body;
        console.log("🔹 Paramètres reçus ->", req.body);

        if (!message || !scheduledTime || !accessToken) {
            console.log(" Paramètres manquants");
            return res.status(400).json({ error: "Message, heure programmée et accessToken sont requis" });
        }

        const scheduledPublishTime = Math.floor(new Date(scheduledTime).getTime() / 1000);
        console.log(` Publication programmée pour : ${scheduledTime} (timestamp: ${scheduledPublishTime})`);

        let attachmentPayload = {};

        if (mediaUrl) {
            console.log(" Étape 1: Upload de l'image avant programmation...");

            const photoResponse = await axios.post(
                `https://graph.facebook.com/v22.0/${pageId}/photos`,
                new URLSearchParams({
                    url: mediaUrl,
                    published: false,
                    access_token: accessToken
                }).toString(),
                {
                    headers: {
                        'Content-Type': 'application/x-www-form-urlencoded'
                    }
                }
            );

            const photoId = photoResponse.data.id;
            console.log("Étape 1: Image uploadée avec succès - ID :", photoId);

            await new Promise(resolve => setTimeout(resolve, 2000));

            attachmentPayload = {
                attached_media: JSON.stringify([{ media_fbid: photoId }])
            };
        }

        console.log("🔹 Étape 3: Programmation du post...");

        const scheduledPostResponse = await axios.post(
            `https://graph.facebook.com/v22.0/${pageId}/feed`,
            new URLSearchParams({
                message,
                scheduled_publish_time: scheduledPublishTime,
                published: false,
                ...attachmentPayload,
                access_token: accessToken
            }).toString(),
            {
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                }
            }
        );

        console.log("Étape 3: Post programmé avec succès", scheduledPostResponse.data);

        res.json({
            success: true,
            scheduled_post_id: scheduledPostResponse.data.id,
            scheduled_time: scheduledTime
        });

    } catch (error) {
        console.error(" Erreur lors de la programmation du post ->", error.response?.data || error.message);
        res.status(500).json({ error: error.response?.data?.error?.message || 'Erreur de programmation' });
    }
};

exports.getScheduledPosts = async (req, res) => {
    console.log("🔹 [GET] /api/pages/:pageId/scheduled_posts : Début de la récupération des posts planifiés.");
    console.log("🔹 Query reçu ->", req.query);

    try {
        const { pageId } = req.params;
        const { accessToken } = req.query;

        if (!accessToken) {
            console.log(" Aucun token reçu");
            return res.status(400).json({ error: 'Token manquant' });
        }

        console.log(`Récupération des posts planifiés pour la page ${pageId}`);

        const response = await axios.get(
            `https://graph.facebook.com/v22.0/${pageId}/scheduled_posts`,
            {
                params: {
                    access_token: accessToken,
                    fields: "id,message,scheduled_publish_time,created_time,attachments,permalink_url"
                },
            }
        );

        console.log(" Réponse API Facebook ->", response.data);
        res.json(response.data);
    } catch (error) {
        console.error(" Erreur lors de la récupération des posts planifiés ->", error.message);
        res.status(500).json({
            error: error.response?.data?.error?.message || 'Erreur serveur'
        });
    }
};

exports.updatePost = async (req, res) => {
    console.log("🔹 [PUT] /api/posts/:postId : Modification d'un post");

    try {
        const { postId } = req.params;
        const { message, imageUrl, accessToken } = req.body;

        if (!message || !accessToken) {
            console.log(" Paramètres manquants");
            return res.status(400).json({ error: 'Le message et le token d\'accès sont requis' });
        }

        console.log(` Modification du post ${postId}`);

        let attachmentPayload = {};

        if (imageUrl) {
            console.log(" Upload de la nouvelle image...");

            const photoResponse = await axios.post(
                `https://graph.facebook.com/v18.0/me/photos`,
                new URLSearchParams({
                    url: imageUrl,
                    published: false,
                    access_token: accessToken
                }).toString(),
                { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
            );

            const photoId = photoResponse.data.id;
            console.log(" Image uploadée avec succès - ID :", photoId);

            await new Promise(resolve => setTimeout(resolve, 2000));

            attachmentPayload = {
                attached_media: JSON.stringify([{ media_fbid: photoId }])
            };
        }

        const editResponse = await axios.post(
            `https://graph.facebook.com/v18.0/${postId}`,
            new URLSearchParams({
                message,
                ...attachmentPayload,
                access_token: accessToken
            }).toString(),
            { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
        );

        console.log(" Post modifié avec succès :", editResponse.data);
        res.json(editResponse.data);

    } catch (error) {
        console.error(" Erreur lors de la modification du post ->", error.response?.data || error.message);
        res.status(500).json({ error: error.response?.data?.error?.message || 'Erreur lors de la modification du post' });
    }
};

exports.deletePost = async (req, res) => {
    console.log("🗑️ [DELETE] /api/posts/:postId : Suppression d'un post");

    try {
        const { postId } = req.params;
        const { accessToken } = req.query;

        if (!accessToken) {
            console.log(" Erreur : Token manquant");
            return res.status(400).json({ error: "Token d'accès requis" });
        }

        console.log(` Suppression du post ${postId} avec le token ${accessToken}`);

        const deleteResponse = await axios.delete(
            `https://graph.facebook.com/v22.0/${postId}`,
            {
                params: {
                    access_token: accessToken
                }
            }
        );

        console.log(" Post supprimé avec succès :", deleteResponse.data);
        res.json({ success: true, message: "Post supprimé avec succès" });

    } catch (error) {
        console.error(" Erreur lors de la suppression du post ->", error.response?.data || error.message);
        res.status(500).json({ error: error.response?.data?.error?.message || "Erreur lors de la suppression du post" });
    }
};
