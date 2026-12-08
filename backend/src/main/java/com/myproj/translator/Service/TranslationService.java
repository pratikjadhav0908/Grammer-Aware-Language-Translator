package com.myproj.translator.Service;

import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import tools.jackson.databind.JsonNode;

import java.util.Map;

@Service
public class TranslationService {

    private final RestClient restClient =
            RestClient.create("https://api.mymemory.translated.net");

    private final Map<String, String> languageCodes = Map.ofEntries(
            Map.entry("English", "en"),
            Map.entry("Hindi", "hi"),
            Map.entry("Marathi", "mr"),
            Map.entry("Spanish", "es"),
            Map.entry("French", "fr"),
            Map.entry("German", "de"),
            Map.entry("Japanese", "ja"),
            Map.entry("Chinese", "zh-CN"),
            Map.entry("Arabic", "ar"),
            Map.entry("Portuguese", "pt"),
            Map.entry("Russian", "ru")
    );

    public String translateText(
            String text,
            String sourceLanguage,
            String targetLanguage) {

        String sourceCode = languageCodes.get(sourceLanguage);
        String targetCode = languageCodes.get(targetLanguage);

        if (sourceCode == null || targetCode == null) {
            throw new IllegalArgumentException("Unsupported language selected.");
        }

        JsonNode response = restClient.get()
                .uri(uriBuilder -> uriBuilder
                        .path("/get")
                        .queryParam("q", text)
                        .queryParam("langpair", sourceCode + "|" + targetCode)
                        .build())
                .retrieve()
                .body(JsonNode.class);

        if (response == null ||
                response.path("responseStatus").asInt() != 200) {
            throw new RuntimeException("Translation failed. Please try again.");
        }

        return response.path("responseData")
                .path("translatedText")
                .asText();
    }
}