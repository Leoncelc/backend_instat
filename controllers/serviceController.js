const db = require('../config/db');

// Lister tous les services
exports.getServices = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT id_service, nom_service FROM service');
    console.log('Services récupérés:', rows); // Log pour déboguer
    res.json(rows); // ✅ Renvoyer directement les données sans les transformer
  } catch (error) {
    console.error('Erreur getServices:', error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
};

// Ajouter un service
exports.addService = async (req, res) => {
  const { nom_service } = req.body;
  if (!nom_service) return res.status(400).json({ message: 'Nom du service requis' });

  try {
    const [result] = await db.query('INSERT INTO service (nom_service) VALUES (?)', [nom_service]);
    res.json({ id_service: result.insertId, nom_service: nom_service }); // ✅ Utiliser nom_service
  } catch (error) {
    console.error('Erreur addService:', error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
};

// Modifier un service
exports.updateService = async (req, res) => {
  const { id } = req.params;
  const { nom_service } = req.body;
  if (!nom_service) return res.status(400).json({ message: 'Nom du service requis' });

  try {
    await db.query('UPDATE service SET nom_service = ? WHERE id_service = ?', [nom_service, id]);
    res.json({ id_service: parseInt(id), nom_service: nom_service }); // ✅ Utiliser nom_service
  } catch (error) {
    console.error('Erreur updateService:', error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
};

// Supprimer un service
exports.deleteService = async (req, res) => {
  const { id } = req.params;
  try {
    await db.query('DELETE FROM service WHERE id_service = ?', [id]);
    res.json({ message: 'Service supprimé' });
  } catch (error) {
    console.error('Erreur deleteService:', error);
    res.status(500).json({ message: 'Erreur serveur' });
  }
};