const express = require('express');
const router = express.Router();
const db = require('../config/db');
const PDFDocument = require('pdfkit');

// 🔹 Voir toutes les demandes (CORRIGÉ : Requête SQL sans indentation)
router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query(`
SELECT c.*, e.nom_employe, e.prenom_employe, e.email_employe, e.poste, e.photo
FROM conge c
JOIN employe e ON c.id_employe = e.id_employe
ORDER BY c.date_demande DESC
`);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur lors de la récupération des demandes' });
  }
});

// 🔹 Valider une demande
router.put('/valider/:id_conge', async (req, res) => {
  const { id_conge } = req.params;
  try {
    await db.query('UPDATE conge SET statut = "valider" WHERE id_conge = ?', [id_conge]);
    res.json({ message: 'Demande validée avec succès' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur lors de la validation' });
  }
});

// 🔹 Refuser une demande
router.put('/refuser/:id_conge', async (req, res) => {
  const { id_conge } = req.params;
  try {
    await db.query('UPDATE conge SET statut = "refuser" WHERE id_conge = ?', [id_conge]);
    res.json({ message: 'Demande refusée avec succès' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur lors du refus' });
  }
});

// 🔹 Générer PDF pour une demande validée (SANS SOULIGNEMENT DE LA SIGNATURE)
router.get('/pdf/:id_conge', async (req, res) => {
  const { id_conge } = req.params;
  try {
    
    // --- Requête sur une seule ligne pour éviter ER_PARSE_ERROR ---
    const [rows] = await db.query(
        'SELECT c.*, e.nom_employe, e.prenom_employe, e.email_employe, e.poste FROM conge c JOIN employe e ON c.id_employe = e.id_employe WHERE c.id_conge = ?',
        [id_conge]
    );

    if (rows.length === 0) return res.status(404).json({ message: 'Demande non trouvée' });
    const demande = rows[0];

    if (demande.statut !== 'valider') {
      return res.status(400).json({ message: 'Seules les demandes validées peuvent être imprimées' });
    }

    // --- Configuration et Variables de Style PDF ---
    const doc = new PDFDocument({ size: 'A4', margin: 50 });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=demande_conge_${id_conge}.pdf`);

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
       .text('DEMANDE DE CONGÉ', { align: 'center' });
    
    currentY = doc.y + 30; 


    // --- 2. Informations du Demandeur ---
    drawSectionTitle('INFORMATIONS DU DEMANDEUR'); 
    
    drawKeyValuePair('Nom complet', `${demande.nom_employe} ${demande.prenom_employe}`);
    drawKeyValuePair('Email', demande.email_employe);
    drawKeyValuePair('Poste', demande.poste);
    drawKeyValuePair('Date de la demande', new Date(demande.date_demande).toLocaleDateString('fr-FR'));
    

    // --- 3. Détails du Congé ---
    drawSectionTitle('DÉTAILS DE LA PÉRIODE');

    const dateDebut = new Date(demande.date_debut).toLocaleDateString('fr-FR');
    const dateFin = new Date(demande.date_fin).toLocaleDateString('fr-FR');
    
    drawKeyValuePair('Date de début', dateDebut);
    drawKeyValuePair('Date de fin', dateFin);
    drawKeyValuePair('Nombre de jours', `${demande.nombre_jour}`);
    drawKeyValuePair('Motif', demande.motif);


    // --- 4. Statut (Correction de taille de police) ---
    currentY += 30; 
    
    const statusColor = demande.statut === 'valider' ? '#388E3C' : '#D32F2F'; // Vert ou Rouge
    const statusText = demande.statut.toUpperCase();
    
    doc.fillColor(statusColor)
       .font('Helvetica-Bold')
       .fontSize(20)
       .text('Statut de la demande : ', LABEL_X, currentY, { continued: true }); 
    
    doc.fillColor(statusColor)
       .font('Helvetica-Bold')
       .fontSize(20) // Taille corrigée (20)
       .text(statusText, { continued: false }); 
    
    currentY = doc.y + 40; // Mettre à jour Y après le statut


    // --- 5. Signature (Alignée à droite, SANS LIGNE) ---
    
    // Positionner le titre de la signature à droite
    doc.fillColor('#000000') 
       .font('Helvetica-Bold')
       .fontSize(12)
       .text('Signature de l\'autorité :', MARGIN, currentY, { align: 'right' }); 

    currentY += 40; // Espace après la signature pour laisser de la place au signataire
    
    // Message informatif (Bas du document)
    doc.fillColor('#888888')
       .font('Helvetica-Oblique')
       .fontSize(9)
       .text('Document généré automatiquement le ' + new Date().toLocaleDateString('fr-FR') + '.', LABEL_X, doc.page.height - 30);
    
    doc.end();
    
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur lors de la génération du PDF' });
  }
});

module.exports = router;