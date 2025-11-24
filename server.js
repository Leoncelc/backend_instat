//backend/server.js
const express = require('express');
const cors = require('cors');
// const bodyParser = require('body-parser'); // body-parser n'est plus nécessaire

const authRoutes = require('./routes/authRoutes');
const serviceRoutes = require('./routes/serviceRoutes');
const employeRoutes = require('./routes/employeRoutes');
const utilisateurRoutes = require('./routes/utilisateurRoutes');
const authUserRoutes = require('./routes/authUserRoutes'); 
const congeUserRoutes = require('./routes/congeUserRoutes');
const congeAdminRoutes = require('./routes/congeAdminRoutes');
const userInfoRoutes = require('./routes/userInfoRoutes');
const permissionUserRoutes = require('./routes/permissionUserRoutes');
const permissionAdminRoutes = require('./routes/permissionAdminRoutes');
const absenceUserRoutes = require('./routes/absenceUserRoutes');
const absenceAdminRoutes = require('./routes/absenceAdminRoutes');
const presenceUserRoutes = require('./routes/presenceUserRoutes');
const presenceAdminRoutes = require('./routes/presenceAdminRoutes');


const app = express();

// Middlewares
app.use(cors());
// ✅ PRATIQUE RECOMMANDEE: Utilisation du middleware intégré d'Express pour parser le JSON
app.use(express.json()); 
// Si body-parser est utilisé pour autre chose, vous pouvez le garder, mais il est redondant avec express.json()
// app.use(bodyParser.json()); 

// Servir les photos
app.use('/uploads', express.static('uploads'));

// Routes
app.use('/api', authRoutes);
app.use('/api/services', serviceRoutes);
app.use('/api/employes', employeRoutes);
app.use('/api/utilisateurs', utilisateurRoutes);
app.use('/api/user', authUserRoutes); 
app.use('/api/conge', congeUserRoutes);
app.use('/api/conge/admin', congeAdminRoutes);
app.use('/api/user', userInfoRoutes);
app.use('/api/permission', permissionUserRoutes);
app.use('/api/permission/admin', permissionAdminRoutes);
app.use('/api/absence', absenceUserRoutes); 
app.use('/api/absence/admin', absenceAdminRoutes);
app.use('/api/presence', presenceUserRoutes);
app.use('/api/presence/admin', presenceAdminRoutes);

// Port
const PORT = 5000;
app.listen(PORT, () => console.log(`🚀 Serveur backend démarré sur le port ${PORT}`));