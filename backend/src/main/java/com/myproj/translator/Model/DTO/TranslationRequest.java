package com.myproj.translator.Model.DTO;

import jakarta.persistence.Column;
import lombok.Data;

@Data
public class TranslationRequest {
    private String input;
    private String iType;
    private String fType;
    private String correctedText;
    private String output;
}
