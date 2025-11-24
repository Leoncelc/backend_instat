const express = require('express');
const router = express.Router();
const db = require('../config/db');
const PDFDocument = require('pdfkit'); 
const absenceAdminController = require('../controllers/absenceAdminController'); 

// 🔹 Récupérer toutes les demandes
router.get('/', absenceAdminController.getAllAbsences);

// 🔹 Valider une demande
router.put('/valider/:id_absence', absenceAdminController.validerAbsence);

// 🔹 Refuser une demande
router.put('/refuser/:id_absence', absenceAdminController.refuserAbsence);

// 🔹 Générer PDF pour une demande validée
router.get('/pdf/:id_absence', async (req, res) => {
    const { id_absence } = req.params;
    try {
        
        // --- Requête pour obtenir les détails de l'absence ---
        const [rows] = await db.query(
            `SELECT a.*, e.nom_employe, e.prenom_employe, e.email_employe, e.poste 
             FROM absence a 
             JOIN employe e ON a.id_employe = e.id_employe 
             WHERE a.id_absence = ?`,
            [id_absence]
        );

        if (rows.length === 0) return res.status(404).json({ message: "Demande d'absence non trouvée" });
        const demande = rows[0];

        if (demande.statut !== 'valider') {
            return res.status(400).json({ message: 'Seules les demandes validées peuvent être imprimées' });
        }

        // --- Configuration et Variables de Style PDF (Même logique que pour permission) ---
        const doc = new PDFDocument({ size: 'A4', margin: 50 });
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename=demande_absence_${id_absence}.pdf`);

        doc.pipe(res);

        const MARGIN = 50;
        const LABEL_X = MARGIN; 
        const VALUE_X = 250;   
        let currentY = 50;    
        const WIDTH = 595; // Largeur A4

        // Helper pour afficher une ligne clé/valeur alignée
        const drawKeyValuePair = (label, value) => {
            doc.fillColor('#444444') 
               .font('Helvetica-Bold')
               .fontSize(11)
               .text(label, LABEL_X, currentY);

            doc.fillColor('#000000') 
               .font('Helvetica')
               .fontSize(11)
               .text(String(value), VALUE_X, currentY);

            currentY += 20; 
        };

        // Helper pour afficher un titre de section
        const drawSectionTitle = (title) => {
            currentY += 20; 
            doc.fillColor('#1F456E') 
               .font('Helvetica-Bold')
               .fontSize(14)
               .text(title, LABEL_X);
            
            // Ligne de séparation
            doc.strokeColor('#CCCCCC')
                .lineWidth(0.5)
                .moveTo(LABEL_X, doc.y + 3)
                .lineTo(WIDTH - MARGIN, doc.y + 3) 
                .stroke();
            
            currentY = doc.y + 15; 
        };


        // --- 1. Titre Principal ---
        doc.fillColor('#1F456E')
            .font('Helvetica-Bold')
            .fontSize(24)
            .text("DEMANDE D'ABSENCE", { align: 'center' });
        
        currentY = doc.y + 30; 


        // --- 2. Informations du Demandeur ---
        drawSectionTitle('INFORMATIONS DU DEMANDEUR'); 
        
        drawKeyValuePair('Nom complet', `${demande.nom_employe} ${demande.prenom_employe}`);
        drawKeyValuePair('Email', demande.email_employe);
        drawKeyValuePair('Poste', demande.poste);
        drawKeyValuePair('Date de la demande', new Date(demande.date_demande_absence).toLocaleDateString('fr-FR'));
        

        // --- 3. Détails de l'Absence ---
        drawSectionTitle("DÉTAILS DE LA PÉRIODE D'ABSENCE");

        const dateDebut = new Date(demande.date_debut_absence).toLocaleDateString('fr-FR');
        const dateFin = new Date(demande.date_fin_absence).toLocaleDateString('fr-FR');
        
        drawKeyValuePair('Date de début', dateDebut);
        drawKeyValuePair('Date de fin', dateFin);
        drawKeyValuePair('Nombre de jours', `${demande.nombre_jour_absence}`);
        drawKeyValuePair('Motif', demande.motif_absence);


        // --- 4. Statut ---
        currentY += 30; 
        
        const statusColor = demande.statut === 'valider' ? '#388E3C' : '#D32F2F'; // Vert ou Rouge
        const statusText = demande.statut.toUpperCase();
        
        doc.fillColor(statusColor)
            .font('Helvetica-Bold')
            .fontSize(20)
            .text('Statut de la demande : ', LABEL_X, currentY, { continued: true }); 
        
        doc.fillColor(statusColor)
            .font('Helvetica-Bold')
            .fontSize(20)
            .text(statusText, { continued: false }); 
        
        currentY = doc.y + 40; 


        // --- 5. Signature (Alignée à droite) ---
        
        // Positionner le titre de la signature à droite
        doc.fillColor('#000000') 
            .font('Helvetica-Bold')
            .fontSize(12)
            .text("Signature de l'autorité :", MARGIN, currentY, { align: 'right' }); 

        currentY += 40; 
        
        // Message informatif (Bas du document)
        doc.fillColor('#888888')
            .font('Helvetica-Oblique')
            .fontSize(9)
            .text('Document généré automatiquement le ' + new Date().toLocaleDateString('fr-FR') + '.', LABEL_X, doc.page.height - 30);
        
        doc.end();
        
    } catch (err) {
        console.error("❌ Erreur lors de la génération du PDF pour l'absence:", err);
        res.status(500).json({ message: 'Erreur lors de la génération du PDF' });
    }
});

module.exports = router;