require('dotenv').config();
const express = require('express');
const cors = require('cors');
const app = express();
const config = require('./config/env');

app.use(cors({ origin: '*', methods: ['GET', 'POST', 'PUT', 'DELETE'] }));
app.use(express.json());
app.use(express.static('.')); 

const authRoutes = require('./routes/authRoutes');
const facebookRoutes = require('./routes/facebookRoutes');
const instagramRoutes = require('./routes/instagramRoutes');
const mediaRoutes = require('./routes/mediaRoutes');
const aiRoutes = require('./routes/aiRoutes');

app.use('/auth', authRoutes);
app.use('/api', facebookRoutes);
app.use('/api/instagram', instagramRoutes);
app.use('/api', instagramRoutes); 
app.use('/api', mediaRoutes);
app.use('/api', aiRoutes);


app.listen(config.PORT, async () => {
  console.log(` Serveur démarré et en écoute sur le port ${config.PORT}`);
});
