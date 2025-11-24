const db = require("../config/db");

// ✅ Obtenir toutes les demandes de permission de l'utilisateur connecté
exports.getPermissionByUser = async (req, res) => {
    try {
        const id_utilisateur = req.user.id_utilisateur; // récupéré depuis le token

        // 🔹 Vérifier si l'utilisateur existe et obtenir son id_employe
        const [userRows] = await db.query(
            "SELECT id_employe FROM utilisateur WHERE id_utilisateur = ?",
            [id_utilisateur]
        );

        if (userRows.length === 0) {
            return res.status(404).json({ message: "Utilisateur non trouvé" });
        }

        const id_employe = userRows[0].id_employe;

        // 🔹 Récupérer les permissions de cet employé avec son statut
        const [rows] = await db.query(
            `SELECT 
                p.id_permission, 
                e.nom_employe, 
                e.prenom_employe, 
                p.date_demande_permission, 
                p.date_debut_permission, 
                p.date_fin_permission, 
                p.nombre_jour_permission, 
                p.motif_permission, 
                p.statut
            FROM permission p
            JOIN employe e ON p.id_employe = e.id_employe
            WHERE p.id_employe = ?
            ORDER BY p.date_demande_permission DESC`,
            [id_employe]
        );

        // ⚡ S'assurer qu'il y a toujours un statut à afficher
        const transformed = rows.map(r => ({
            id_permission: r.id_permission,
            nom_employe: r.nom_employe,
            prenom_employe: r.prenom_employe,
            date_demande: r.date_demande_permission,
            date_debut: r.date_debut_permission,
            date_fin: r.date_fin_permission,
            nombre_jour: r.nombre_jour_permission,
            motif: r.motif_permission,
            statut: r.statut || "en attente" // Par défaut si NULL
        }));

        res.json(transformed);
    } catch (error) {
        console.error("❌ Erreur getPermissionByUser:", error);
        res.status(500).json({ message: "Erreur lors de la récupération des permissions" });
    }
};

// ✅ Ajouter une demande de permission
exports.addPermission = async (req, res) => {
    try {
        const id_utilisateur = req.user.id_utilisateur;
        // Les noms des champs JSON (req.body) doivent être cohérents avec le frontend
        const { date_debut, date_fin, nombre_jour, motif } = req.body; 

        // Récupérer id_employe
        const [userRows] = await db.query(
            "SELECT id_employe FROM utilisateur WHERE id_utilisateur = ?",
            [id_utilisateur]
        );

        if (userRows.length === 0) {
            return res.status(404).json({ message: "Utilisateur non trouvé" });
        }

        const id_employe = userRows[0].id_employe;

        // ✅ Insertion avec statut par défaut 'en attente'
        const [result] = await db.query(
            `INSERT INTO permission 
             (id_employe, date_demande_permission, date_debut_permission, date_fin_permission, nombre_jour_permission, motif_permission, statut)
             VALUES (?, NOW(), ?, ?, ?, ?, 'en attente')`,
            [id_employe, date_debut, date_fin, nombre_jour, motif]
        );

        res.status(201).json({
            id_permission: result.insertId,
            id_employe,
            date_demande: new Date(),
            date_debut,
            date_fin,
            nombre_jour,
            motif,
            statut: "en attente",
        });
    } catch (error) {
        console.error("❌ Erreur addPermission:", error);
        res.status(500).json({ message: "Erreur lors de l'ajout de la permission" });
    }
};

// ✅ Annuler une demande de permission
exports.cancelPermission = async (req, res) => {
    try {
        const id_utilisateur = req.user.id_utilisateur;
        const { id_permission } = req.body;

        const [userRows] = await db.query(
            "SELECT id_employe FROM utilisateur WHERE id_utilisateur = ?",
            [id_utilisateur]
        );

        if (userRows.length === 0) {
            return res.status(404).json({ message: "Utilisateur non trouvé" });
        }

        const id_employe = userRows[0].id_employe;

        // ✅ Supprimer uniquement si statut = 'en attente' et si l'employé est bien le demandeur
        const [deleteResult] = await db.query(
            "DELETE FROM permission WHERE id_permission = ? AND id_employe = ? AND statut = 'en attente'",
            [id_permission, id_employe]
        );

        if (deleteResult.affectedRows === 0) {
            return res.status(400).json({
                message: "Impossible d'annuler cette permission (non trouvée, non votre demande ou déjà validée/refusée)",
            });
        }

        res.json({ message: "Demande de permission annulée avec succès ✅" });
    } catch (error) {
        console.error("❌ Erreur cancelPermission:", error);
        res.status(500).json({ message: "Erreur lors de l'annulation de la permission" });
    }
};