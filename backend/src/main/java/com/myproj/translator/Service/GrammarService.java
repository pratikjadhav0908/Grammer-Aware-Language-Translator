
package com.myproj.translator.Service;

import tools.jackson.databind.JsonNode;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.web.client.RestClient;

@Service
public class GrammarService {

    private final RestClient restClient =
            RestClient.create("http://localhost:8082");

    public String correctGrammar(String text, String language) {

        MultiValueMap<String, String> request =
                new LinkedMultiValueMap<>();

        request.add("text", text);
        request.add("language", language);

        JsonNode response = restClient.post()
                .uri("/v2/check")
                .contentType(MediaType.APPLICATION_FORM_URLENCODED)
                .body(request)
                .retrieve()
                .body(JsonNode.class);

        if (response == null) {
            return text;
        }

        JsonNode matches = response.path("matches");

        StringBuilder corrected = new StringBuilder(text);

        // Apply replacements from right to left
        for (int i = matches.size() - 1; i >= 0; i--) {

            JsonNode match = matches.get(i);

            int offset = match.path("offset").asInt();
            int length = match.path("length").asInt();

            JsonNode replacements = match.path("replacements");

            if (replacements.isArray() && !replacements.isEmpty()) {

                String suggestion =
                        replacements.get(0).path("value").asText();

                corrected.replace(
                        offset,
                        offset + length,
                        suggestion
                );
            }
        }

        return corrected.toString();
    }
}
