//backend/controllers/presenceAdminController.js
const db = require("../config/db");
const moment = require('moment');

// Récupérer l'historique de présence de TOUS les employés avec filtres
exports.getAllPresenceHistory = async (req, res) => {
  try {
    const { start, end, employeId, statut, periode } = req.query;

    console.log('📋 Paramètres reçus:', { start, end, employeId, statut, periode });

    let sql = `
      SELECT 
        p.id_presence,
        p.id_employe,
        p.date_jour,
        p.periode,
        p.heure_arrivee,
        p.heure_depart,
        p.statut_presence,
        e.id_employe,
        e.nom_employe,
        e.prenom_employe
      FROM presence p
      JOIN employe e ON p.id_employe = e.id_employe
      WHERE 1=1
    `;

    const params = [];

    // Filtre par date de début
    if (start) {
      sql += ` AND p.date_jour >= ?`;
      params.push(start);
      console.log('✅ Filtre start appliqué:', start);
    }

    // Filtre par date de fin
    if (end) {
      sql += ` AND p.date_jour <= ?`;
      params.push(end);
      console.log('✅ Filtre end appliqué:', end);
    }

    // Filtre par employé
    if (employeId) {
      sql += ` AND p.id_employe = ?`;
      params.push(employeId);
      console.log('✅ Filtre employeId appliqué:', employeId);
    }

    // Filtre par statut (present, retard, absent)
    if (statut && statut.toLowerCase() !== 'all') {
      sql += ` AND p.statut_presence = ?`;
      params.push(statut.toLowerCase());
      console.log('✅ Filtre statut appliqué:', statut);
    }

    // Filtre par période (matin, apresmidi)
    if (periode && periode.toLowerCase() !== 'all') {
      sql += ` AND p.periode = ?`;
      params.push(periode.toLowerCase());
      console.log('✅ Filtre période appliqué:', periode);
    }

    // Tri : date descendante, puis par nom d'employé
    sql += ` ORDER BY p.date_jour DESC, e.nom_employe ASC`;

    console.log('🔍 SQL final:', sql);
    console.log('📊 Paramètres SQL:', params);

    // Exécuter la requête
    const [rows] = await db.query(sql, params);

    console.log(`✅ ${rows.length} enregistrements trouvés`);

    // Transformer les données pour le frontend
    const transformed = rows.map((r) => ({
      id: r.id_presence,
      id_employe: r.id_employe,
      nom: r.nom_employe,
      prenom: r.prenom_employe,
      date: r.date_jour ? moment(r.date_jour).format('YYYY-MM-DD') : '-',
      periode: r.periode ? (r.periode === 'matin' ? '🌅 Matin' : '🌆 Après-midi') : '-',
      heureArrivee: r.heure_arrivee ? moment(r.heure_arrivee, 'HH:mm:ss').format('HH:mm') : '-',
      heureDepart: r.heure_depart ? moment(r.heure_depart, 'HH:mm:ss').format('HH:mm') : '-',
      statut: r.statut_presence || 'absent',
    }));

    console.log('📦 Données transformées:', transformed.length);

    res.status(200).json(transformed);
  } catch (error) {
    console.error('❌ Erreur getAllPresenceHistory:', error);
    res.status(500).json({
      message: 'Erreur lors de la récupération de l\'historique de présence',
      error: error.message,
    });
  }
};

// Récupérer les statistiques de présence par employé
exports.getPresenceStats = async (req, res) => {
  try {
    const { start, end } = req.query;

    let sql = `
      SELECT 
        e.id_employe,
        e.nom_employe,
        e.prenom_employe,
        COUNT(*) as total,
        SUM(CASE WHEN p.statut_presence = 'present' THEN 1 ELSE 0 END) as presents,
        SUM(CASE WHEN p.statut_presence = 'retard' THEN 1 ELSE 0 END) as retards,
        SUM(CASE WHEN p.statut_presence = 'absent' THEN 1 ELSE 0 END) as absents
      FROM presence p
      JOIN employe e ON p.id_employe = e.id_employe
      WHERE 1=1
    `;

    const params = [];

    if (start) {
      sql += ` AND p.date_jour >= ?`;
      params.push(start);
    }

    if (end) {
      sql += ` AND p.date_jour <= ?`;
      params.push(end);
    }

    sql += ` GROUP BY e.id_employe, e.nom_employe, e.prenom_employe
             ORDER BY e.nom_employe ASC`;

    const [rows] = await db.query(sql, params);

    res.status(200).json(rows);
  } catch (error) {
    console.error('❌ Erreur getPresenceStats:', error);
    res.status(500).json({
      message: 'Erreur lors du calcul des statistiques',
      error: error.message,
    });
  }
};

// Récupérer les emplois disponibles pour le filtre
exports.getEmployees = async (req, res) => {
  try {
    const sql = `
      SELECT id_employe, nom_employe, prenom_employe
      FROM employe
      ORDER BY nom_employe ASC
    `;

    const [rows] = await db.query(sql);

    const transformed = rows.map((r) => ({
      id: r.id_employe,
      nom: r.nom_employe,
      prenom: r.prenom_employe,
      fullName: `${r.nom_employe} ${r.prenom_employe}`,
    }));

    res.status(200).json(transformed);
  } catch (error) {
    console.error('❌ Erreur getEmployees:', error);
    res.status(500).json({
      message: 'Erreur lors de la récupération des employés',
      error: error.message,
    });
  }
};