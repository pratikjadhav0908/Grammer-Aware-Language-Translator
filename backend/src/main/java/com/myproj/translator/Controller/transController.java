
package com.myproj.translator.Controller;

import com.myproj.translator.Model.DTO.TranslationRequest;
import com.myproj.translator.Model.data;
import com.myproj.translator.Service.transService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@CrossOrigin(origins = "http://localhost:5173")
public class transController {

    @Autowired
    transService serv;

    // Process text for grammar correction and translation
    @PostMapping("/process")
    public Map<String, String> processText(
            @RequestBody TranslationRequest request) {

        return serv.processText(request);
    }

    // Save translation in database
    @PostMapping("/history")
    public void saveHist(@RequestBody TranslationRequest request) {
        serv.takeInput(request);
    }

    // Retrieve translation history
    @GetMapping("/history")
    public List<data> getHistory() {
        return serv.historyData();
    }
}
