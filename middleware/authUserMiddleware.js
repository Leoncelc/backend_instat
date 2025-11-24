// Backend/middleware/authUserMiddleware.js
const jwt = require('jsonwebtoken');

const JWT_SECRET = 'ton_secret_ici'; // ← Même secret que dans authUserController.js

function verifyToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  
  console.log('🔍 Authorization Header:', authHeader);
  
  if (!authHeader) {
    return res.status(401).json({ message: 'Token manquant' });
  }

  const token = authHeader.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ message: 'Token invalide' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    
    console.log('✅ Token décodé:', decoded);
    
    req.user = decoded; // contient { id_utilisateur, role }
    next();
  } catch (error) {
    console.error('❌ Erreur JWT:', error.message);
    return res.status(403).json({ message: 'Token invalide ou expiré' });
  }
}

module.exports = verifyToken;