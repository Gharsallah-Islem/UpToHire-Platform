package com.utopiahire.backend.controller;

import com.utopiahire.backend.service.EmbeddingService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

/**
 * Test controller for debugging embedding service.
 */
@Slf4j
@RestController
@RequestMapping("/api/test")
@RequiredArgsConstructor
public class TestController {

    private final EmbeddingService embeddingService;

    @GetMapping("/embedding-status")
    public ResponseEntity<Map<String, Object>> getEmbeddingStatus() {
        Map<String, Object> status = new HashMap<>();

        try {
            // Test embedding generation
            String testText = "Java Spring Boot developer with React experience";
            float[] embedding = embeddingService.getEmbedding(testText);

            status.put("status", "success");
            status.put("embeddingDimension", embedding.length);
            status.put("testText", testText);
            status.put("firstFewValues", new float[] {
                    embedding[0], embedding[1], embedding[2], embedding[3], embedding[4]
            });

            // Calculate magnitude to check normalization
            float magnitude = 0.0f;
            for (float v : embedding) {
                magnitude += v * v;
            }
            magnitude = (float) Math.sqrt(magnitude);

            status.put("vectorMagnitude", magnitude);
            status.put("isNormalized", Math.abs(magnitude - 1.0f) < 0.01f);

            log.info("Embedding test successful. Dimension: {}, Magnitude: {}",
                    embedding.length, magnitude);

        } catch (Exception e) {
            status.put("status", "error");
            status.put("error", e.getMessage());
            log.error("Embedding test failed", e);
        }

        return ResponseEntity.ok(status);
    }
}
