package com.utopiahire.backend.config;

import edu.stanford.nlp.pipeline.StanfordCoreNLP;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.Properties;

/**
 * Configuration for AI/ML components including DJL models and Stanford CoreNLP.
 * Loads models for text generation (resume rewriting) and embeddings (job
 * matching).
 */
@Slf4j
@Configuration
public class AiConfig {

    @Value("${djl.model.embedding.url:djl://ai.djl.huggingface.pytorch/sentence-transformers/all-MiniLM-L6-v2}")
    private String embeddingModelUrl;

    @Value("${djl.model.text.url:djl://ai.djl.huggingface.pytorch/gpt2}")
    private String textGenerationModelUrl;

    /**
     * Configure Stanford CoreNLP pipeline with multilingual support.
     * Includes tokenization, sentence splitting, POS tagging, lemmatization, and
     * NER.
     */
    @Bean(name = "coreNlpPipeline")
    public StanfordCoreNLP stanfordCoreNLP() {
        log.info("Initializing Stanford CoreNLP pipeline...");
        Properties props = new Properties();

        // Core annotators for English (without NER due to JAXB dependencies)
        props.setProperty("annotators", "tokenize,ssplit,pos,lemma");
        props.setProperty("tokenize.language", "en");
        props.setProperty("pos.model", "edu/stanford/nlp/models/pos-tagger/english-left3words-distsim.tagger");

        // Performance tuning
        props.setProperty("threads", "4");
        props.setProperty("parse.maxlen", "100");

        log.info("CoreNLP pipeline initialized successfully");
        return new StanfordCoreNLP(props);
    }

    /**
     * CoreNLP pipeline for Arabic text processing.
     */
    @Bean(name = "coreNlpPipelineArabic")
    public StanfordCoreNLP stanfordCoreNLPArabic() {
        log.info("Initializing Stanford CoreNLP pipeline for Arabic...");
        Properties props = new Properties();
        props.setProperty("annotators", "tokenize,ssplit,pos");
        props.setProperty("tokenize.language", "ar");
        props.setProperty("segment.model",
                "edu/stanford/nlp/models/segmenter/arabic/arabic-segmenter-atb+bn+arztrain.ser.gz");

        log.info("Arabic CoreNLP pipeline initialized successfully");
        return new StanfordCoreNLP(props);
    }

    /**
     * CoreNLP pipeline for French text processing.
     */
    @Bean(name = "coreNlpPipelineFrench")
    public StanfordCoreNLP stanfordCoreNLPFrench() {
        log.info("Initializing Stanford CoreNLP pipeline for French...");
        Properties props = new Properties();
        props.setProperty("annotators", "tokenize,ssplit,pos,lemma");
        props.setProperty("tokenize.language", "fr");
        props.setProperty("pos.model", "edu/stanford/nlp/models/pos-tagger/french-ud.tagger");

        log.info("French CoreNLP pipeline initialized successfully");
        return new StanfordCoreNLP(props);
    }

    /**
     * Note: DJL model loading is done lazily in services to avoid startup delays.
     * Models are loaded on-demand when first needed for processing.
     * Configuration properties are exposed for service-level initialization.
     */

    @Bean(name = "embeddingModelUrl")
    public String getEmbeddingModelUrl() {
        return embeddingModelUrl;
    }

    @Bean(name = "textGenerationModelUrl")
    public String getTextGenerationModelUrl() {
        return textGenerationModelUrl;
    }
}
