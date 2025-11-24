//backend/controller/presenceUserController.js
const db = require('../config/db');

// Déterminer le statut de présence en fonction de l'heure d'arrivée
const determineStatus = (arrivalHour, arrivalMinute, period) => {
  const totalMinutes = arrivalHour * 60 + arrivalMinute;

  if (period === 'matin') {
    if (totalMinutes >= 7 * 60 && totalMinutes <= 8 * 60 + 15) {
      return 'present';
    } else if (totalMinutes >= 8 * 60 + 16 && totalMinutes <= 10 * 60) {
      return 'retard';
    }
  } else if (period === 'apresmidi') {
    if (totalMinutes >= 14 * 60 && totalMinutes <= 15 * 60 + 15) {
      return 'present';
    } else if (totalMinutes >= 15 * 60 + 16 && totalMinutes <= 17 * 60) {
      return 'retard';
    }
  }

  return 'absent';
};

// Enregistrer l'arrivée de l'employé
exports.recordArrival = async (req, res) => {
  try {
    const { employeeId, period, currentTime } = req.body;

    console.log('📝 POST /arrival - Données reçues:', { employeeId, period, currentTime });

    if (!employeeId || !period) {
      console.log('❌ Erreur: Données manquantes');
      return res.status(400).json({ error: 'Données manquantes' });
    }

    const date = new Date(currentTime);
    const dateStr = date.toISOString().split('T')[0];
    const timeStr = date.toTimeString().split(' ')[0];
    const hour = date.getHours();
    const minute = date.getMinutes();

    const status = determineStatus(hour, minute, period);

    console.log('📋 Insertion:', { dateStr, timeStr, hour, minute, status });

    // Vérifier si un enregistrement existe déjà
    const checkQuery = `
      SELECT id_presence FROM presence 
      WHERE id_employe = ? AND date_jour = ? AND periode = ?
    `;

    const [existingRecords] = await db.query(checkQuery, [employeeId, dateStr, period]);
    console.log('🔍 Enregistrement existant:', existingRecords.length > 0);

    if (existingRecords.length > 0) {
      console.log('📝 Mise à jour existante');
      const updateQuery = `
        UPDATE presence 
        SET heure_arrivee = ?, statut_presence = ?
        WHERE id_presence = ?
      `;

      await db.query(updateQuery, [timeStr, status, existingRecords[0].id_presence]);

      console.log('✅ Arrivée mise à jour');
      return res.status(200).json({
        success: true,
        message: 'Arrivée enregistrée',
        status,
        arrivalTime: timeStr,
      });
    } else {
      console.log('📝 Nouvelle insertion');
      const insertQuery = `
        INSERT INTO presence 
        (id_employe, date_jour, periode, heure_arrivee, statut_presence) 
        VALUES (?, ?, ?, ?, ?)
      `;

      const result = await db.query(insertQuery, [employeeId, dateStr, period, timeStr, status]);

      console.log('✅ Arrivée enregistrée - ID:', result[0].insertId);
      return res.status(201).json({
        success: true,
        message: 'Arrivée enregistrée',
        status,
        arrivalTime: timeStr,
        id: result[0].insertId,
      });
    }
  } catch (error) {
    console.error('❌ Erreur:', error);
    res.status(500).json({ error: 'Erreur serveur', details: error.message });
  }
};

// Enregistrer le départ de l'employé
exports.recordDeparture = async (req, res) => {
  try {
    const { employeeId, period, currentTime } = req.body;

    console.log('📝 POST /departure - Données reçues:', { employeeId, period, currentTime });

    if (!employeeId || !period) {
      return res.status(400).json({ error: 'Données manquantes' });
    }

    const date = new Date(currentTime);
    const dateStr = date.toISOString().split('T')[0];
    const timeStr = date.toTimeString().split(' ')[0];

    const query = `
      UPDATE presence 
      SET heure_depart = ?
      WHERE id_employe = ? AND date_jour = ? AND periode = ?
    `;

    const result = await db.query(query, [timeStr, employeeId, dateStr, period]);

    if (result[0].affectedRows === 0) {
      console.log('⚠️ Enregistrement non trouvé');
      return res.status(404).json({
        error: 'Enregistrement de présence non trouvé',
      });
    }

    console.log('✅ Départ enregistré');
    res.status(200).json({
      success: true,
      message: 'Départ enregistré',
      departureTime: timeStr,
    });
  } catch (error) {
    console.error('❌ Erreur:', error);
    res.status(500).json({ error: 'Erreur serveur', details: error.message });
  }
};

// Récupérer l'historique de présence
exports.getPresenceHistory = async (req, res) => {
  try {
    const { employeeId } = req.params;

    console.log('📋 GET /history/:employeeId -', employeeId);

    if (!employeeId) {
      return res.status(400).json({ error: 'ID employé manquant' });
    }

    const query = `
      SELECT id_presence, date_jour, periode, heure_arrivee, heure_depart, statut_presence
      FROM presence 
      WHERE id_employe = ?
      ORDER BY date_jour DESC, periode DESC
      LIMIT 100
    `;

    const [results] = await db.query(query, [employeeId]);

    console.log(`✅ ${results.length} enregistrements trouvés`);
    res.status(200).json(results || []);
  } catch (error) {
    console.error('❌ Erreur:', error);
    res.status(500).json({ error: 'Erreur serveur', details: error.message });
  }
};

// Récupérer le record du jour
exports.getTodayRecord = async (req, res) => {
  try {
    const { employeeId } = req.params;

    console.log('📋 GET /today/:employeeId -', employeeId);

    if (!employeeId) {
      return res.status(400).json({ error: 'ID employé manquant' });
    }

    const today = new Date().toISOString().split('T')[0];

    const query = `
      SELECT periode, heure_arrivee, heure_depart, statut_presence
      FROM presence 
      WHERE id_employe = ? AND date_jour = ?
    `;

    const [results] = await db.query(query, [employeeId, today]);

    const todayRecord = {
      matin: null,
      apresmidi: null,
    };

    results.forEach((record) => {
      if (record.periode === 'matin') {
        todayRecord.matin = record;
      } else if (record.periode === 'apresmidi') {
        todayRecord.apresmidi = record;
      }
    });

    console.log('✅ Record du jour:', todayRecord);
    res.status(200).json(todayRecord);
  } catch (error) {
    console.error('❌ Erreur:', error);
    res.status(500).json({ error: 'Erreur serveur', details: error.message });
  }
};

// Récupérer le statut du jour
exports.getTodayStatus = async (req, res) => {
  try {
    const { employeeId } = req.params;

    if (!employeeId) {
      return res.status(400).json({ error: 'ID employé manquant' });
    }

    const today = new Date().toISOString().split('T')[0];

    const query = `
      SELECT periode, statut_presence
      FROM presence 
      WHERE id_employe = ? AND date_jour = ?
      GROUP BY periode
    `;

    const [results] = await db.query(query, [employeeId, today]);

    res.status(200).json(results || []);
  } catch (error) {
    console.error('❌ Erreur:', error);
    res.status(500).json({ error: 'Erreur serveur', details: error.message });
  }
};