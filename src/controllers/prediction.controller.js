/*
// Consultar las características del modelo

//AQUI SE IMPLEMENTARA LO QUE SE VA AHACER CUADNO LLAME A /FEASURES
function getFeatures(req, res) {
    res.json({
    message: "Endpoint de características"
    });
}
// Procesar una petición de predicción

//AQUI SE IMPLEMENTARA LO QUE SE VA AHACER CUADNO LLAME A /PREDICT
function predict(req, res) {
    res.json({
    message: "Endpoint de predicción"
    });
}
module.exports = {
    getFeatures,
    predict
};
*/

const predictionService = require("../services/prediction.service");
const Prediction = require("../models/prediction.model");

// Comprobar que el servicio está en funcionamiento
function health(req, res) {
    res.status(200).json({
        status: "ok",
        service: "prediction-service"
    });
}

// Comprobar que el modelo está listo para predecir
function ready(req, res) {
    const modelVersion = predictionService.getModelVersion();

    if (predictionService.isModelReady()) {
        return res.status(200).json({
            ready: true,
            modelVersion: modelVersion
        });
    }

    return res.status(503).json({
        ready: false,
        modelVersion: modelVersion,
        message: "Model is not ready"
    });
}

// Consultar características
function getFeatures(req, res) {
    res.json({
        features: predictionService.getFeatures()
    });
}

// Procesar petición de predicción
async function predict(req, res) {
    try {
        // 503 si el modelo no está listo
        if (!predictionService.isModelReady()) {
            return res.status(503).json({
                error: "Model is not ready"
            });
        }

        const { features, meta } = req.body || {};

        // 400 si falta la referencia a la muestra
        if (!meta || !meta.dataId) {
            return res.status(400).json({
                error: "Falta meta.dataId"
            });
        }

        // Valida las 7 features, normaliza y ejecuta el modelo
        const { prediction, latencyMs } =
            await predictionService.predict(features);

        // Guardar el resultado en MongoDB
        const saved = await Prediction.create({
            dataId: meta.dataId,
            source: meta.source,
            correlationId: meta.correlationId,
            features: features,
            featureCount: features.length,
            prediction: prediction,
            latencyMs: latencyMs,
            modelVersion: predictionService.getModelVersion()
        });

        res.status(201).json({
            predictionId: saved._id,
            prediction: prediction,
            timestamp: saved.createdAt,
            latencyMs: latencyMs
        });

    } catch (error) {
        console.error(error);

        res.status(error.status || 500).json({
            error: error.status === 400
                ? error.message
                : "Error al ejecutar la predicción"
        });
    }
}

module.exports = {
    health,
    ready,
    getFeatures,
    predict
};