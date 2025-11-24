const db = require('../config/db');

// ✅ Récupérer toutes les demandes d'absence
exports.getAllAbsences = async (req, res) => {
    try {
        const [rows] = await db.query(
            `SELECT 
                a.id_absence,
                a.date_demande_absence, 
                a.date_debut_absence, 
                a.date_fin_absence, 
                a.nombre_jour_absence, 
                a.motif_absence, 
                a.statut, 
                e.nom_employe AS nom, 
                e.prenom_employe AS prenom,
                e.email_employe AS email,
                e.poste AS poste,
                e.photo AS photo
            FROM absence a
            JOIN employe e ON a.id_employe = e.id_employe
            ORDER BY a.date_demande_absence DESC`
        );

        // Transformer le résultat pour avoir des noms de clés cohérents
        const transformedRows = rows.map(row => ({
            id_absence: row.id_absence,
            date_demande: row.date_demande_absence,
            date_debut: row.date_debut_absence,
            date_fin: row.date_fin_absence,
            nombre_jour: row.nombre_jour_absence,
            motif: row.motif_absence,
            statut: row.statut,
            nom: row.nom,
            prenom: row.prenom,
            email: row.email,
            poste: row.poste,
            photo: row.photo,
        }));

        res.json(transformedRows);
    } catch (error) {
        console.error('❌ Erreur getAllAbsences:', error);
        res.status(500).json({ message: 'Erreur serveur lors de la récupération des absences' });
    }
};

// ✅ Valider une demande d'absence
exports.validerAbsence = async (req, res) => {
    try {
        const idToUpdate = req.params.id_absence; 
        
        if (!idToUpdate) {
            return res.status(400).json({ message: "L'ID de l'absence est manquant dans l'URL." });
        }
        
        await db.query('UPDATE absence SET statut = "valider" WHERE id_absence = ?', [idToUpdate]);
        res.json({ message: 'Absence validée avec succès ✅' });
    } catch (error) {
        console.error('❌ Erreur validerAbsence:', error); 
        res.status(500).json({ message: 'Erreur serveur lors de la validation' });
    }
};

// ✅ Refuser une demande d'absence
exports.refuserAbsence = async (req, res) => {
    try {
        const idToUpdate = req.params.id_absence; 
        
        if (!idToUpdate) {
            return res.status(400).json({ message: "L'ID de l'absence est manquant dans l'URL." });
        }

        await db.query('UPDATE absence SET statut = "refuser" WHERE id_absence = ?', [idToUpdate]);
        res.json({ message: 'Absence refusée avec succès ❌' });
    } catch (error) {
        console.error('❌ Erreur refuserAbsence:', error);
        res.status(500).json({ message: 'Erreur serveur lors du refus' });
    }
};