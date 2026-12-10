const mongoose = require('mongoose');

const predictionSchema = new mongoose.Schema({

    // Referencia al documento de prepared_samples
    dataId: { type: String, required: true },

    source: { type: String, default: 'orchestrator' },
    correlationId: { type: String },

    // Features sin normalizar
    features: { type: [Number], required: true },
    featureCount: { type: Number, required: true },

    prediction: { type: Number, required: true },
    latencyMs: { type: Number, required: true },
    modelVersion: { type: String, required: true }

}, {
    timestamps: true,
    collection: 'predictions'
});

module.exports = mongoose.model('Prediction', predictionSchema);