const db = require('../config/db');

// ✅ Récupérer toutes les demandes de permission
exports.getAllPermissions = async (req, res) => {
    try {
        const [rows] = await db.query(
            `SELECT 
                p.id_permission,
                p.date_demande_permission, 
                p.date_debut_permission, 
                p.date_fin_permission, 
                p.nombre_jour_permission, 
                p.motif_permission, 
                p.statut, 
                e.nom_employe AS nom, 
                e.prenom_employe AS prenom,
                e.email_employe AS email,
                e.poste AS poste,
                e.photo AS photo
            FROM permission p
            JOIN employe e ON p.id_employe = e.id_employe
            ORDER BY p.date_demande_permission DESC`
        );

        // Transformer le résultat pour avoir des noms de clés cohérents avec le frontend
        const transformedRows = rows.map(row => ({
            id_permission: row.id_permission,
            date_demande: row.date_demande_permission,
            date_debut: row.date_debut_permission,
            date_fin: row.date_fin_permission,
            nombre_jour: row.nombre_jour_permission,
            motif: row.motif_permission,
            statut: row.statut,
            nom: row.nom,
            prenom: row.prenom,
            email: row.email,
            poste: row.poste,
            photo: row.photo,
        }));

        res.json(transformedRows);
    } catch (error) {
        console.error('❌ Erreur getAllPermissions:', error);
        res.status(500).json({ message: 'Erreur serveur lors de la récupération des permissions' });
    }
};

// ✅ Valider une demande de permission (CORRIGÉ)
exports.validerPermission = async (req, res) => {
    try {
        // L'ID est passé via les paramètres de l'URL dans la route /valider/:id_permission
        // On le récupère donc avec req.params
        const idToUpdate = req.params.id_permission; 
        
        if (!idToUpdate) {
            return res.status(400).json({ message: "L'ID de la permission est manquant dans l'URL." });
        }
        
        await db.query('UPDATE permission SET statut = "valider" WHERE id_permission = ?', [idToUpdate]);
        res.json({ message: 'Permission validée avec succès ✅' });
    } catch (error) {
        // Correction : L'erreur se produisait à la ligne 51 car la variable n'existait pas.
        // Maintenant, nous utilisons idToUpdate qui est correctement défini.
        console.error('❌ Erreur validerPermission:', error); 
        res.status(500).json({ message: 'Erreur serveur lors de la validation' });
    }
};

// ✅ Refuser une demande de permission (CORRIGÉ)
exports.refuserPermission = async (req, res) => {
    try {
        // L'ID est passé via les paramètres de l'URL dans la route /refuser/:id_permission
        const idToUpdate = req.params.id_permission; 
        
        if (!idToUpdate) {
            return res.status(400).json({ message: "L'ID de la permission est manquant dans l'URL." });
        }

        await db.query('UPDATE permission SET statut = "refuser" WHERE id_permission = ?', [idToUpdate]);
        res.json({ message: 'Permission refusée avec succès ❌' });
    } catch (error) {
        console.error('❌ Erreur refuserPermission:', error);
        res.status(500).json({ message: 'Erreur serveur lors du refus' });
    }
};