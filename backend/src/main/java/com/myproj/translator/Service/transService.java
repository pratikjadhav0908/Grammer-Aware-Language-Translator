
package com.myproj.translator.Service;

import com.myproj.translator.Model.DTO.TranslationRequest;
import com.myproj.translator.Model.data;
import com.myproj.translator.Repo.TransRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class transService {

    @Autowired
    TransRepo repo;
    @Autowired
    TranslationService translationService;
    @Autowired
    GrammarService grammarService;

    public void takeInput(TranslationRequest request) {

        // Check grammar using LanguageTool
        // For now, English is used as the source language.
        var result = grammarService.correctGrammar(
                request.getInput(), "en-US");

        System.out.println(result);

        data history = new data();

        history.setInput(request.getInput());
        history.setIType(request.getIType());
        history.setFType(request.getFType());
        history.setOutput(request.getCorrectedText());
        history.setTranslated(request.getOutput());

        repo.save(history);
    }

    public List<data> historyData() {
        return repo.findAll();
    }

    public Map<String, String> processText(TranslationRequest request) {

        // Step 1: Correct grammar
        String correctedText = grammarService.correctGrammar(
                request.getInput(),
                "en-US"
        );

        // Step 2: Translate corrected text
        String translatedText = translationService.translateText(
                correctedText,
                request.getIType(),
                request.getFType()
        );

        // Step 3: Return both results
        Map<String, String> result = new HashMap<>();

        result.put("correctedText", correctedText);
        result.put("translatedText", translatedText);

        return result;
    }
}
