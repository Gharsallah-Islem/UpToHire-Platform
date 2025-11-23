package com.utopiahire.backend.util;

import lombok.extern.slf4j.Slf4j;

/**
 * Utility class for embedding operations including cosine similarity
 * calculation.
 */
@Slf4j
public class EmbeddingUtils {

    /**
     * Calculate cosine similarity between two embedding vectors.
     * Returns a value between -1 and 1, where 1 means identical vectors.
     */
    public static double cosineSimilarity(float[] vectorA, float[] vectorB) {
        if (vectorA == null || vectorB == null) {
            log.warn("Cannot calculate cosine similarity: one or both vectors are null");
            return 0.0;
        }

        if (vectorA.length != vectorB.length) {
            log.warn("Vector length mismatch: {} vs {}", vectorA.length, vectorB.length);
            return 0.0;
        }

        double dotProduct = 0.0;
        double normA = 0.0;
        double normB = 0.0;

        for (int i = 0; i < vectorA.length; i++) {
            dotProduct += vectorA[i] * vectorB[i];
            normA += vectorA[i] * vectorA[i];
            normB += vectorB[i] * vectorB[i];
        }

        if (normA == 0.0 || normB == 0.0) {
            log.warn("Cannot calculate cosine similarity: zero vector");
            return 0.0;
        }

        return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
    }

    /**
     * Calculate Euclidean distance between two vectors.
     */
    public static double euclideanDistance(float[] vectorA, float[] vectorB) {
        if (vectorA == null || vectorB == null || vectorA.length != vectorB.length) {
            return Double.MAX_VALUE;
        }

        double sum = 0.0;
        for (int i = 0; i < vectorA.length; i++) {
            double diff = vectorA[i] - vectorB[i];
            sum += diff * diff;
        }

        return Math.sqrt(sum);
    }

    /**
     * Normalize a vector to unit length.
     */
    public static float[] normalize(float[] vector) {
        if (vector == null || vector.length == 0) {
            return vector;
        }

        double norm = 0.0;
        for (float v : vector) {
            norm += v * v;
        }

        norm = Math.sqrt(norm);

        if (norm == 0.0) {
            return vector;
        }

        float[] normalized = new float[vector.length];
        for (int i = 0; i < vector.length; i++) {
            normalized[i] = (float) (vector[i] / norm);
        }

        return normalized;
    }

    /**
     * Calculate average of multiple embedding vectors.
     */
    public static float[] averageVectors(float[]... vectors) {
        if (vectors == null || vectors.length == 0) {
            return new float[0];
        }

        int dim = vectors[0].length;
        float[] average = new float[dim];

        for (float[] vector : vectors) {
            if (vector != null && vector.length == dim) {
                for (int i = 0; i < dim; i++) {
                    average[i] += vector[i];
                }
            }
        }

        for (int i = 0; i < dim; i++) {
            average[i] /= vectors.length;
        }

        return average;
    }
}
