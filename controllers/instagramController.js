const axios = require('axios');
const { waitForMediaProcessing } = require('../utils/facebookUtils');

exports.getInstagramPosts = async (req, res) => {
    const { accessToken } = req.query;
    const { pageId } = req.params;
    if (!pageId || !accessToken) {
        return res.status(400).json({ error: "Instagram Account ID and Access Token are required!" });
    }

    try {
        console.log("Fetching Instagram posts...");

        const response = await axios.get(
            `https://graph.facebook.com/v22.0/${pageId}/media`,
            {
                params: {
                    fields: "id,caption,media_type,media_url,permalink,timestamp,comments_count,like_count",
                    access_token: accessToken
                }
            }
        );

        console.log("✅ Instagram posts fetched successfully.", response.data);
        res.json(response.data);

    } catch (error) {
        console.error("❗ Error fetching Instagram posts:", error.response?.data || error.message);
        res.status(500).json({ error: "Failed to fetch Instagram posts", details: error.message });
    }
};

exports.getInstagramInsights = async (req, res) => {
    const { accountId } = req.params;
    const { accessToken, period } = req.query;

    if (!accountId || !accessToken) {
        return res.status(400).json({ error: "Missing accountId or accessToken" });
    }

    try {
        const response = await axios.get(`https://graph.facebook.com/v18.0/${accountId}/insights`, {
            params: {
                metric: "accounts_engaged,comments,follows_and_unfollows,reach,shares,likes,profile_links_taps,reach,replies,shares,total_interactions,views",
                metric_type: "total_value",
                period: period || "lifetime",
                access_token: accessToken,
            },
        });
        console.log("Instagram insights fetched successfully.", response.data);
        res.json(response.data);
    } catch (error) {
        console.error(" Error fetching Instagram insights:", error.response?.data || error.message);
        res.status(500).json({ error: "Failed to fetch insights" });
    }
};

exports.postReel = async (req, res) => {
    const { accessToken, instagramBusinessId, videoUrl, caption } = req.body;

    if (!accessToken || !instagramBusinessId || !videoUrl) {
        return res.status(400).json({ error: "Missing required parameters" });
    }

    try {
        // 🔹 Step 1: Upload video (create media container)
        const uploadResponse = await axios.post(
            `https://graph.facebook.com/v18.0/${instagramBusinessId}/media`,
            {
                media_type: "REELS",
                video_url: videoUrl,
                caption: caption || "",
                access_token: accessToken,
            }
        );

        console.log(" Video uploaded:", uploadResponse.data);

        if (!uploadResponse.data.id) {
            throw new Error("Failed to create video container");
        }

        const videoContainerId = uploadResponse.data.id;

        // 🔹 Step 2: Wait for the media container to be ready
        const isReady = await waitForMediaProcessing(instagramBusinessId, videoContainerId, accessToken);

        if (!isReady) {
            return res.status(500).json({ error: "Media processing timed out" });
        }

        // 🔹 Step 3: Publish the Reel
        const publishResponse = await axios.post(
            `https://graph.facebook.com/v18.0/${instagramBusinessId}/media_publish`,
            {
                creation_id: videoContainerId,
                access_token: accessToken,
            }
        );

        res.json({ success: true, reelId: publishResponse.data.id });
    } catch (error) {
        console.error(" Failed to post reel:", error.message);
        res.status(500).json({
            error: "Failed to post reel",
            details: error.response?.data || error.message,
        });
    }
};

exports.postInstagramPost = async (req, res) => {
    const { accessToken, instagramBusinessId, mediaUrl, caption } = req.body;

    if (!accessToken || !instagramBusinessId || !mediaUrl) {
        return res.status(400).json({ error: "Missing required parameters" });
    }

    try {
        // 🔹 Step 1: Upload the media (photo or video) to create a media container
        const uploadResponse = await axios.post(
            `https://graph.facebook.com/v18.0/${instagramBusinessId}/media`,
            {
                image_url: mediaUrl,
                caption: caption || "",
                access_token: accessToken,
                "media_type": "IMAGE",
            }
        );

        console.log("Media Uploaded:", uploadResponse.data);

        if (!uploadResponse.data.id) {
            throw new Error("Failed to create media container");
        }

        const mediaContainerId = uploadResponse.data.id;

        // 🔹 Step 2: Publish the post (using the media container ID)
        const publishResponse = await axios.post(
            `https://graph.facebook.com/v18.0/${instagramBusinessId}/media_publish`,
            {
                creation_id: mediaContainerId,
                access_token: accessToken,
            }
        );

        console.log(" Post Published:", publishResponse.data);

        res.json({ success: true, postId: publishResponse.data.id });

    } catch (error) {
        console.error(" Failed to post:", error.message);
        res.status(500).json({
            error: "Failed to post",
            details: error.response?.data || error.message,
        });
    }
};

exports.postStory = async (req, res) => {
    const { accessToken, instagramBusinessId, mediaUrl, isVideo, caption } = req.body;

    if (!accessToken || !instagramBusinessId || !mediaUrl) {
        return res.status(400).json({ error: "Missing required parameters" });
    }

    try {
        // 🔹 Étape 1: Upload du média (photo ou vidéo) en tant que Story
        const uploadResponse = await axios.post(
            `https://graph.facebook.com/v18.0/${instagramBusinessId}/media`,
            {
                media_type: "STORIES",
                video_url: isVideo ? mediaUrl : undefined,
                image_url: isVideo ? undefined : mediaUrl,
                caption: caption || "",
                access_token: accessToken,
            }
        );

        console.log(" Story uploaded:", uploadResponse.data);

        if (!uploadResponse.data.id) {
            throw new Error("Failed to create story container");
        }

        const storyContainerId = uploadResponse.data.id;

        // 🔹 Si c'est une vidéo, attendre que l'upload soit terminé avant de publier
        if (isVideo) {
            const isReady = await waitForMediaProcessing(instagramBusinessId, storyContainerId, accessToken);
            if (!isReady) {
                return res.status(500).json({ error: "Story processing timed out" });
            }
        }

        // 🔹 Étape 2: Publier la Story
        const publishResponse = await axios.post(
            `https://graph.facebook.com/v18.0/${instagramBusinessId}/media_publish`,
            {
                creation_id: storyContainerId,
                access_token: accessToken,
            }
        );

        res.json({ success: true, storyId: publishResponse.data.id });
    } catch (error) {
        console.error(" Failed to post story:", error.message);
        res.status(500).json({
            error: "Failed to post story",
            details: error.response?.data || error.message,
        });
    }
};

exports.getMe = async (req, res) => {
    try {
        const { access_token } = req.query;
        if (!access_token) {
            return res.status(400).json({ error: "Missing access_token" });
        }

        const response = await axios.get(`https://graph.instagram.com/me`, {
            params: {
                fields: "id,username,account_type,media_count",
                access_token: access_token,
            },
        });

        res.json(response.data);
    } catch (error) {
        console.error(" Error fetching Instagram User Info: ", error.response?.data || error);
        res.status(500).json({ error: error.response?.data || "Erreur Instagram Me" });
    }
};

exports.getUserMedia = async (req, res) => {
    const { userId } = req.params;
    const accessToken = req.query.access_token;

    if (!accessToken) {
        return res.status(400).json({ error: 'Access token is required' });
    }

    const url = `https://graph.instagram.com/${userId}/media?fields=id,caption,media_type,media_url,permalink,timestamp&access_token=${accessToken}`;

    try {
        const response = await axios.get(url);
        res.json(response.data);
    } catch (error) {
        console.error('Error fetching Instagram media:', error.response?.data || error);
        res.status(500).json({ error: error.response?.data || 'Erreur lors de la récupération des médias Instagram' });
    }
};

exports.getUserInsights = async (req, res) => {
    const { userId } = req.params;
    const accessToken = req.query.accessToken;
    const period = req.query.period || 'day';
    const metrics = req.query.metrics || 'views';

    if (!accessToken) {
        return res.status(400).json({ error: 'Access token is required' });
    }

    const url = `https://graph.instagram.com/v22.0/${userId}/insights?metric=${metrics}&period=${period}&metric_type=total_value&access_token=${accessToken}`;

    try {
        const response = await axios.get(url);
        res.json(response.data);
    } catch (error) {
        console.error('Error fetching Instagram insights:', error.response?.data || error);
        res.status(500).json({ error: error.response?.data || 'Erreur lors de la récupération des insights Instagram' });
    }
};

exports.postToUser = async (req, res) => {
    const { userId } = req.params;
    const { access_token, imageUrl, caption } = req.body;
    if (!access_token || !imageUrl || !caption) {
        return res.status(400).json({ error: 'Tous les champs (accessToken, imageUrl, caption) sont requis' });
    }

    try {
        const mediaContainerResponse = await axios.post(
            `https://graph.instagram.com/${userId}/media`,
            null,
            {
                params: {
                    image_url: imageUrl,
                    caption: caption,
                    access_token: access_token
                }
            }
        );

        const creationId = mediaContainerResponse.data.id;

        // Publier le post via Instagram Graph API
        const publishResponse = await axios.post(
            `https://graph.instagram.com/${userId}/media_publish`,
            null,
            {
                params: {
                    creation_id: creationId,
                    access_token: access_token
                }
            }
        );

        res.json({ success: true, data: publishResponse.data });
    } catch (error) {
        console.error('Erreur lors de la publication Instagram:', error.response?.data || error.message);
        res.status(500).json({ error: error.response?.data || 'Erreur lors de la publication sur Instagram' });
    }
};
