const axios = require('axios');
const config = require('../config/env');

exports.generatePost = async (req, res) => {
    console.log("🔹 [POST] /api/generate_post : Début de la génération du post.");

    const { title, description, price } = req.body;

    if (!title || !description || !price) {
        return res.status(400).json({ error: "Titre, description et prix sont obligatoires !" });
    }

    try {
        console.log("🧠 Génération du texte via Google Gemini...");

        const prompt = `
      Génère un post Facebook attrayant pour vendre un produit :
      - Nom du produit : ${title}
      - Description : ${description}
      - Prix : ${price}€

      Utilise un ton engageant, professionnel et ajoute des emojis, language francais, un font professionnel. 
      Donne aussi des caractéristiques techniques si elles sont pertinentes (Processeur, RAM, Stockage, Moniteur, Carte Graphique, etc.), 
      sous forme de liste, sans description.
      `;

        const response = await axios.post(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${config.GEMINI_API_KEY}`,
            {
                contents: [{ parts: [{ text: prompt }] }]
            },
            {
                headers: {
                    "Content-Type": "application/json"
                }
            }
        );

        const generatedText = response.data.candidates[0].content.parts[0].text.trim();

        console.log("✅ Post généré:", generatedText);
        res.json({ post: generatedText });

    } catch (error) {
        console.error("❗ Erreur génération post:", error.response ? error.response.data : error.message);
        res.status(500).json({ error: "Erreur lors de la génération du post", details: error.message });
    }
};
