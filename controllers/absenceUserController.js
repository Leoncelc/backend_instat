const db = require("../config/db");

// ✅ Obtenir toutes les demandes d'absence de l'utilisateur connecté
exports.getAbsenceByUser = async (req, res) => {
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

        // 🔹 Récupérer les absences de cet employé avec son statut
        const [rows] = await db.query(
            `SELECT 
                a.id_absence, 
                e.nom_employe, 
                e.prenom_employe, 
                a.date_demande_absence, 
                a.date_debut_absence, 
                a.date_fin_absence, 
                a.nombre_jour_absence, 
                a.motif_absence, 
                a.statut
            FROM absence a
            JOIN employe e ON a.id_employe = e.id_employe
            WHERE a.id_employe = ?
            ORDER BY a.date_demande_absence DESC`,
            [id_employe]
        );

        // ⚡ S'assurer qu'il y a toujours un statut à afficher
        const transformed = rows.map(r => ({
            id_absence: r.id_absence,
            nom_employe: r.nom_employe,
            prenom_employe: r.prenom_employe,
            date_demande: r.date_demande_absence,
            date_debut: r.date_debut_absence,
            date_fin: r.date_fin_absence,
            nombre_jour: r.nombre_jour_absence,
            motif: r.motif_absence,
            statut: r.statut || "en attente" // Par défaut si NULL
        }));

        res.json(transformed);
    } catch (error) {
        console.error("❌ Erreur getAbsenceByUser:", error);
        res.status(500).json({ message: "Erreur lors de la récupération des absences" });
    }
};

// ✅ Ajouter une demande d'absence
exports.addAbsence = async (req, res) => {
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
            `INSERT INTO absence 
             (id_employe, date_demande_absence, date_debut_absence, date_fin_absence, nombre_jour_absence, motif_absence, statut)
             VALUES (?, NOW(), ?, ?, ?, ?, 'en attente')`,
            [id_employe, date_debut, date_fin, nombre_jour, motif]
        );

        res.status(201).json({
            id_absence: result.insertId,
            id_employe,
            date_demande: new Date(),
            date_debut,
            date_fin,
            nombre_jour,
            motif,
            statut: "en attente",
        });
    } catch (error) {
        console.error("❌ Erreur addAbsence:", error);
        res.status(500).json({ message: "Erreur lors de l'ajout de l'absence" });
    }
};

// ✅ Annuler une demande d'absence
exports.cancelAbsence = async (req, res) => {
    try {
        const id_utilisateur = req.user.id_utilisateur;
        // L'ID est passé dans le corps de la requête (comme dans votre exemple permission)
        const { id_absence } = req.body; 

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
            "DELETE FROM absence WHERE id_absence = ? AND id_employe = ? AND statut = 'en attente'",
            [id_absence, id_employe]
        );

        if (deleteResult.affectedRows === 0) {
            return res.status(400).json({
                message: "Impossible d'annuler cette absence (non trouvée, non votre demande ou déjà validée/refusée)",
            });
        }

        res.json({ message: "Demande d'absence annulée avec succès ✅" });
    } catch (error) {
        console.error("❌ Erreur cancelAbsence:", error);
        res.status(500).json({ message: "Erreur lors de l'annulation de l'absence" });
    }
};